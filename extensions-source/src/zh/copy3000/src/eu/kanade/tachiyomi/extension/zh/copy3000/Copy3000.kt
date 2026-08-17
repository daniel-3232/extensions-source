package eu.kanade.tachiyomi.extension.zh.copy3000

import android.util.Base64
import eu.kanade.tachiyomi.source.model.FilterList
import eu.kanade.tachiyomi.source.model.MangasPage
import eu.kanade.tachiyomi.source.model.Page
import eu.kanade.tachiyomi.source.model.SChapter
import eu.kanade.tachiyomi.source.model.SManga
import eu.kanade.tachiyomi.source.model.SMangaUpdate
import eu.kanade.tachiyomi.util.asJsoup
import keiyoushi.annotation.Source
import keiyoushi.lib.cryptoaes.CryptoAES
import keiyoushi.network.get
import keiyoushi.source.KeiSource
import keiyoushi.utils.parseAs
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import okhttp3.HttpUrl
import org.jsoup.nodes.Document
import java.net.URLEncoder

@Source
abstract class Copy3000 : KeiSource() {

    private val aesKey = "op0zzpvv.nmn.00p".toByteArray(Charsets.UTF_8)

    // Decrypt using AES-CBC with PKCS7 padding
    // contentKey format: Base64 encoded (IV + ciphertext in OpenSSL format)
    private fun decryptContentKey(contentKey: String): String = try {
        // Use CryptoAES with password-based decryption (EVP_BytesToKey)
        CryptoAES.decrypt(contentKey, "op0zzpvv.nmn.00p")
    } catch (e: Exception) {
        ""
    }

    // Decrypt /comic/{slug}/chapters endpoint response
    // Format: Base64 encoded, first 4 bytes = unknown, next 16 bytes = IV, rest = ciphertext
    private fun decryptChaptersResponse(encrypted: String): String = try {
        val encryptedBytes = Base64.decode(encrypted, Base64.DEFAULT)
        if (encryptedBytes.size < 20) return ""

        // Skip first 4 bytes, then 16 bytes = IV, rest = ciphertext
        val ivBytes = encryptedBytes.copyOfRange(4, 20)
        val ciphertextBytes = encryptedBytes.copyOfRange(20, encryptedBytes.size)

        // Use reflection to call private decryptAES
        val decryptAESBytes = CryptoAES::class.java.getDeclaredMethod(
            "decryptAES",
            ByteArray::class.java,
            ByteArray::class.java,
            ByteArray::class.java,
        ).apply { isAccessible = true }

        return decryptAESBytes.invoke(null, ciphertextBytes, aesKey, ivBytes) as String
    } catch (e: Exception) {
        ""
    }

    // Decrypt /3y/ endpoint response
    // Format: first 16 chars = IV (Base64), rest = ciphertext (Hex)
    private fun decrypt3yResponse(encrypted: String): String {
        if (encrypted.length < 16) return ""

        val ivB64 = encrypted.substring(0, 16)
        val ciphertextHex = encrypted.substring(16)

        val ivBytes = Base64.decode(ivB64, Base64.DEFAULT)
        val ciphertextBytes = hexToBytes(ciphertextHex)

        // Use reflection to call private decryptAES since ciphertext is hex, not base64
        return try {
            val decryptAESBytes = CryptoAES::class.java.getDeclaredMethod(
                "decryptAES",
                ByteArray::class.java,
                ByteArray::class.java,
                ByteArray::class.java,
            ).apply { isAccessible = true }

            decryptAESBytes.invoke(null, ciphertextBytes, aesKey, ivBytes) as String
        } catch (e: Exception) {
            ""
        }
    }

    private fun hexToBytes(hex: String): ByteArray {
        val len = hex.length
        val data = ByteArray(len / 2)
        var i = 0
        while (i < len) {
            data[i / 2] = (
                (hex[i].toString().toInt(16) shl 4) or
                    hex[i + 1].toString().toInt(16)
                ).toByte()
            i += 2
        }
        return data
    }

    // Parse manga list from JSON embedded in HTML
    private fun parseMangaListFromJson(jsonString: String): List<SManga> {
        // Replace HTML entities: &#x27; -> " and &quot; -> "
        // The JSON in HTML uses single quotes as string delimiters, but we need double quotes for valid JSON
        // Jsoup may decode HTML entities in attributes, so handle both cases
        var cleanJson = jsonString
            .replace("&#x27;", "\"")
            .replace("&quot;", "\"")
            .replace("&#39;", "\"")

        // If Jsoup decoded entities, the JSON will have single quotes which is invalid
        // Try parsing as-is first, then try replacing single quotes
        return try {
            cleanJson.parseAs<List<MangaDto>>()
        } catch (e: Exception) {
            // Try replacing single quotes with double quotes
            cleanJson = cleanJson.replace("'", "\"")
            try {
                cleanJson.parseAs<List<MangaDto>>()
            } catch (e2: Exception) {
                emptyList()
            }
        }.map { manga ->
            SManga.create().apply {
                title = manga.name ?: ""
                thumbnail_url = manga.cover
                setUrlWithoutDomain("/comic/${manga.pathWord}")
                author = manga.author?.joinToString(", ") { it.name ?: "" }
            }
        }
    }

    // Parse search results from JSON API
    private fun parseSearchResults(jsonString: String): List<SManga> {
        return try {
            val response = jsonString.parseAs<SearchResponseDto>()
            val results = response.results?.list ?: return emptyList()
            results.map { manga ->
                SManga.create().apply {
                    title = manga.name ?: ""
                    thumbnail_url = manga.cover
                    setUrlWithoutDomain("/comic/${manga.pathWord}")
                    author = manga.author?.joinToString(", ") { it.name ?: "" }
                }
            }
        } catch (e: Exception) {
            emptyList()
        }
    }

    override suspend fun getPopularManga(page: Int): MangasPage {
        val limit = 50
        val offset = (page - 1) * limit
        val url = "$baseUrl/api/v3/comics?ordering=-popular&offset=$offset&limit=$limit&platform=2"

        val response = client.get(url)
        if (!response.isSuccessful) {
            return MangasPage(emptyList(), hasNextPage = false)
        }

        val jsonString = response.body.string()
        val apiResponse = jsonString.parseAs<CopyApiResponse<ComicListResultsDto>>()
        val results = apiResponse.results ?: return MangasPage(emptyList(), hasNextPage = false)

        val mangas = results.list.map { manga ->
            SManga.create().apply {
                title = manga.name ?: ""
                thumbnail_url = manga.cover
                setUrlWithoutDomain("/comic/${manga.pathWord}")
                author = manga.author?.joinToString(", ") { it.name ?: "" }
            }
        }

        val hasNextPage = (offset + limit) < results.total
        return MangasPage(mangas, hasNextPage = hasNextPage)
    }

    override suspend fun getLatestUpdates(page: Int): MangasPage {
        val limit = 50
        val offset = (page - 1) * limit
        val url = "$baseUrl/api/v3/comics?ordering=-datetime_created&offset=$offset&limit=$limit&platform=2"

        val response = client.get(url)
        if (!response.isSuccessful) {
            return MangasPage(emptyList(), hasNextPage = false)
        }

        val jsonString = response.body.string()
        val apiResponse = jsonString.parseAs<CopyApiResponse<ComicListResultsDto>>()
        val results = apiResponse.results ?: return MangasPage(emptyList(), hasNextPage = false)

        val mangas = results.list.map { manga ->
            SManga.create().apply {
                title = manga.name ?: ""
                thumbnail_url = manga.cover
                setUrlWithoutDomain("/comic/${manga.pathWord}")
                author = manga.author?.joinToString(", ") { it.name ?: "" }
            }
        }

        val hasNextPage = (offset + limit) < results.total
        return MangasPage(mangas, hasNextPage = hasNextPage)
    }

    override suspend fun getSearchMangaList(page: Int, query: String, filters: FilterList): MangasPage {
        if (page > 1) return MangasPage(emptyList(), hasNextPage = false)

        val encoded = URLEncoder.encode(query, "UTF-8")
        val response = client.get("$baseUrl/api/kb/web/searchci/comics?offset=0&platform=2&limit=12&q=$encoded&q_type=")
        if (!response.isSuccessful) {
            return MangasPage(emptyList(), hasNextPage = false)
        }

        val jsonString = response.body.string()

        val mangas = parseSearchResults(jsonString)
        return MangasPage(mangas, hasNextPage = false)
    }

    override suspend fun getMangaByUrl(url: HttpUrl): SManga? {
        if (!url.encodedPath.startsWith("/comic/")) return null
        val manga = SManga.create().apply { setUrlWithoutDomain(url.encodedPath) }
        return getMangaUpdate(manga, emptyList(), fetchDetails = true, fetchChapters = false).manga
    }

    override suspend fun fetchMangaUpdate(
        manga: SManga,
        chapters: List<SChapter>,
        fetchDetails: Boolean,
        fetchChapters: Boolean,
    ): SMangaUpdate {
        val response = client.get("$baseUrl${manga.url}")
        if (!response.isSuccessful) {
            return SMangaUpdate(manga, chapters)
        }

        val document = response.asJsoup()

        if (fetchDetails) {
            manga.apply {
                // Title: h6 or meta tag
                title = document.selectFirst("h6, meta[property=og:title]")?.let { elem ->
                    if (elem.tagName() == "h6") {
                        elem.text().trim()
                    } else {
                        elem.attr("content")
                    }
                }.orEmpty()

                // Thumbnail: lazyload img or meta tag
                thumbnail_url = document.selectFirst("img.lazyload, meta[property=og:image]")?.let { elem ->
                    if (elem.tagName() == "img") {
                        elem.absUrl("data-src").ifEmpty { elem.absUrl("src") }
                    } else {
                        elem.attr("content")
                    }
                }

                // Author: after "作者：" span
                author = document.select("span:contains(作者：) + span.comicParticulars-right-txt a").joinToString(", ") { it.text().trim() }

                // Genre/Tags: .comicParticulars-tag a
                genre = document.select(".comicParticulars-tag a").joinToString(", ") { it.text().trim() }

                // Description: .theBoxModel-comic-detail-content
                description = document.selectFirst(".theBoxModel-comic-detail-content")?.text()?.trim().orEmpty()

                // Status: after "狀態：" span
                status = document.selectFirst("span:contains(狀態：) + span.comicParticulars-right-txt")?.text()?.trim()?.let { statusText ->
                    when {
                        statusText.contains("完結", ignoreCase = true) -> SManga.COMPLETED
                        statusText.contains("連載", ignoreCase = true) -> SManga.ONGOING
                        else -> SManga.UNKNOWN
                    }
                } ?: SManga.UNKNOWN
            }
        }

        val updatedChapters = if (fetchChapters) {
            val slug = manga.url.removePrefix("/comic/")
            // Try /comic/{slug}/chapters endpoint first
            val chapterResponse = client.get("$baseUrl/comic/$slug/chapters")
            if (!chapterResponse.isSuccessful) {
                // Fallback: try /3y/ endpoint
                val chapterResponse3y = client.get("$baseUrl/3y/$slug")
                if (!chapterResponse3y.isSuccessful) {
                    // Fallback: try to extract chapters from manga detail page
                    parseChaptersFromDetailPage(document)
                } else {
                    val body3y = chapterResponse3y.body.string()
                    // Check if it's a maintenance page (HTML)
                    if (body3y.startsWith("<!DOCTYPE") || body3y.startsWith("<html")) {
                        parseChaptersFromDetailPage(document)
                    } else {
                        val decrypted = decrypt3yResponse(body3y)
                        parseChapterList(decrypted)
                    }
                }
            } else {
                val body = chapterResponse.body.string()
                // Parse JSON response
                try {
                    val json = body.parseAs<ChaptersResponseDto>()
                    val results = json.results ?: ""
                    if (results.isNotEmpty()) {
                        // Decrypt the results field
                        val decrypted = decryptChaptersResponse(results)
                        parseChapterList(decrypted)
                    } else {
                        // Fallback: try /3y/ endpoint
                        val chapterResponse3y = client.get("$baseUrl/3y/$slug")
                        if (chapterResponse3y.isSuccessful) {
                            val body3y = chapterResponse3y.body.string()
                            if (!body3y.startsWith("<!DOCTYPE") && !body3y.startsWith("<html")) {
                                val decrypted = decrypt3yResponse(body3y)
                                parseChapterList(decrypted)
                            }
                        }
                        parseChaptersFromDetailPage(document)
                    }
                } catch (e: Exception) {
                    // Fallback: try /3y/ endpoint
                    val chapterResponse3y = client.get("$baseUrl/3y/$slug")
                    if (chapterResponse3y.isSuccessful) {
                        val body3y = chapterResponse3y.body.string()
                        if (!body3y.startsWith("<!DOCTYPE") && !body3y.startsWith("<html")) {
                            val decrypted = decrypt3yResponse(body3y)
                            parseChapterList(decrypted)
                        }
                    }
                    parseChaptersFromDetailPage(document)
                }
            }
        } else {
            chapters
        }

        return SMangaUpdate(manga, updatedChapters)
    }

    private fun parseMangaListFromHtml(document: Document): MangasPage {
        val mangas = document.select("a[href^=/comic/]").map { element ->
            SManga.create().apply {
                val href = element.attr("href")
                setUrlWithoutDomain(href)
                title = element.selectFirst("img")?.attr("alt")
                    ?: element.selectFirst("p")?.text()
                    ?: element.text()
                thumbnail_url = element.selectFirst("img")?.absUrl("src")
                    ?: element.selectFirst("img")?.absUrl("data-src")
            }
        }
        return MangasPage(mangas, hasNextPage = false)
    }

    private fun parseChaptersFromDetailPage(document: Document): List<SChapter> {
        // Try to find chapter links in the manga detail page
        val chapterLinks = document.select("a[href*=/chapter/]")
        return chapterLinks.map { element ->
            SChapter.create().apply {
                val href = element.attr("href")
                setUrlWithoutDomain(href)
                name = element.selectFirst("p, span, .chapter-title")?.text() ?: element.text()
            }
        }.reversed()
    }

    private fun parseChapterList(json: String): List<SChapter> = try {
        val data = json.parseAs<ChapterListDto>()
        data.chapters?.map { chapter ->
            SChapter.create().apply {
                name = chapter.title ?: ""
                setUrlWithoutDomain("/chapter/${chapter.pathWord ?: chapter.uuid}")
                date_upload = 0L
            }
        }?.reversed() ?: emptyList()
    } catch (e: Exception) {
        emptyList()
    }

    override suspend fun getPageList(chapter: SChapter): List<Page> {
        val document = client.get("$baseUrl${chapter.url}").asJsoup()

        // Extract contentKey from script tags
        val contentKey = document.selectFirst("script:contains(contentKey)")?.html()
            ?.let { script ->
                val keyMatch = Regex("contentKey\\s*=\\s*['\"]([^'\"]+)['\"]").find(script)
                keyMatch?.groupValues?.get(1)
            }

        if (!contentKey.isNullOrEmpty()) {
            // Decrypt the contentKey
            val decrypted = decryptContentKey(contentKey)

            // Parse the decrypted content (should be JSON array of image URLs)
            return try {
                val imageUrls = decrypted.parseAs<List<String>>()
                imageUrls.mapIndexed { index, url ->
                    Page(index, imageUrl = url)
                }
            } catch (e: Exception) {
                // Fallback: extract images from HTML
                extractImagesFromHtml(document)
            }
        }

        // Fallback: extract images from HTML
        return extractImagesFromHtml(document)
    }

    private fun extractImagesFromHtml(document: Document): List<Page> = document.select(".comic-contain__item img, .comic-contain__item amp-img").mapIndexed { index, element ->
        val imageUrl = element.attr("data-src").ifEmpty { element.attr("src") }
        Page(index, imageUrl = imageUrl)
    }

    // DTOs
    @Serializable
    private class CopyApiResponse<T>(
        val code: Int = 200,
        val message: String? = null,
        val results: T? = null,
    )

    @Serializable
    private class ComicListResultsDto(
        val list: List<MangaDto> = emptyList(),
        val total: Int = 0,
        val limit: Int = 50,
        val offset: Int = 0,
    )

    @Serializable
    private class MangaDto {
        @SerialName("path_word")
        val pathWord: String? = null
        val name: String? = null
        val cover: String? = null
        val status: Int? = null
        val author: List<AuthorDto>? = null
    }

    @Serializable
    private class AuthorDto {
        val name: String? = null

        @SerialName("path_word")
        val pathWord: String? = null
    }

    private class SearchResponseDto {
        val code: Int? = null
        val message: String? = null
        val results: SearchResultsDto? = null
    }

    private class SearchResultsDto {
        val total: Int? = null
        val list: List<MangaDto>? = null
    }

    private class ChaptersResponseDto {
        val code: Int? = null
        val message: String? = null
        val results: String? = null
    }

    private class ChapterListDto {
        val chapters: List<ChapterDto>? = null
    }

    private class ChapterDto {
        val title: String? = null

        @SerialName("path_word")
        val pathWord: String? = null
        val uuid: String? = null

        @SerialName("datetime_created")
        val datetimeCreated: String? = null
    }
}
