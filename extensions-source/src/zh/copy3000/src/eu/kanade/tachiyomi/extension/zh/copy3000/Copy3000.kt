package eu.kanade.tachiyomi.extension.zh.copy3000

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
import keiyoushi.network.rateLimit
import keiyoushi.source.KeiSource
import keiyoushi.utils.parseAs
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import okhttp3.Headers
import okhttp3.HttpUrl
import okhttp3.OkHttpClient
import org.jsoup.nodes.Document
import java.net.URLEncoder
import javax.crypto.Cipher
import javax.crypto.spec.IvParameterSpec
import javax.crypto.spec.SecretKeySpec

@Source
abstract class Copy3000 : KeiSource() {

    // Web frontend used for chapter pages; API calls go to the user-selectable baseUrl mirror
    private val webBaseUrl = "https://www.copy3000.com"

    override fun Headers.Builder.configureHeaders() = apply {
        set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36")
        set("Accept", "application/json, text/plain, */*")
        set("Accept-Language", "zh-CN,zh;q=0.9,en;q=0.8")
        set("platform", "2")
        set("version", "2.1.1")
    }

    override fun OkHttpClient.Builder.configureClient() = apply {
        rateLimit(2)
    }

    override fun getMangaUrl(manga: SManga): String = webBaseUrl + manga.url

    override fun getChapterUrl(chapter: SChapter): String = webBaseUrl + chapter.url

    // ============================== Popular Manga ==============================

    override suspend fun getPopularManga(page: Int): MangasPage {
        val limit = 30
        val offset = (page - 1) * limit
        val url = "$baseUrl/api/v3/comics?ordering=-popular&offset=$offset&limit=$limit&platform=2"

        val response = client.get(url)
        if (!response.isSuccessful) {
            return MangasPage(emptyList(), hasNextPage = false)
        }

        val comicListResults = parseApiResponse<ComicListResultsDto>(response.body.string())
            ?: return MangasPage(emptyList(), hasNextPage = false)

        val mangas = comicListResults.list.map { manga ->
            SManga.create().apply {
                title = manga.name.orEmpty()
                thumbnail_url = manga.cover
                setUrlWithoutDomain("/comic/${manga.pathWord.orEmpty()}")
                author = manga.author?.mapNotNull { it.name }?.joinToString(", ")
            }
        }

        val hasNextPage = (comicListResults.offset + comicListResults.limit) < comicListResults.total
        return MangasPage(mangas, hasNextPage = hasNextPage)
    }

    // ============================== Latest Updates ==============================

    override suspend fun getLatestUpdates(page: Int): MangasPage {
        val limit = 30
        val offset = (page - 1) * limit
        val url = "$baseUrl/api/v3/comics?ordering=-datetime_created&offset=$offset&limit=$limit&platform=2"

        val response = client.get(url)
        if (!response.isSuccessful) {
            return MangasPage(emptyList(), hasNextPage = false)
        }

        val comicListResults = parseApiResponse<ComicListResultsDto>(response.body.string())
            ?: return MangasPage(emptyList(), hasNextPage = false)

        val mangas = comicListResults.list.map { manga ->
            SManga.create().apply {
                title = manga.name.orEmpty()
                thumbnail_url = manga.cover
                setUrlWithoutDomain("/comic/${manga.pathWord.orEmpty()}")
                author = manga.author?.mapNotNull { it.name }?.joinToString(", ")
            }
        }

        val hasNextPage = (comicListResults.offset + comicListResults.limit) < comicListResults.total
        return MangasPage(mangas, hasNextPage = hasNextPage)
    }

    // ============================== Search Manga ==============================

    override suspend fun getSearchMangaList(page: Int, query: String, filters: FilterList): MangasPage {
        val limit = 20
        val offset = (page - 1) * limit
        val encoded = URLEncoder.encode(query, "UTF-8")
        val url = "$baseUrl/api/kb/web/searchs/comics?offset=$offset&platform=2&limit=$limit&q=$encoded&q_type="

        val response = client.get(url)
        if (!response.isSuccessful) {
            return MangasPage(emptyList(), hasNextPage = false)
        }

        val comicListResults = parseApiResponse<ComicListResultsDto>(response.body.string())
            ?: return MangasPage(emptyList(), hasNextPage = false)

        val mangas = comicListResults.list.map { manga ->
            SManga.create().apply {
                title = manga.name.orEmpty()
                thumbnail_url = manga.cover
                setUrlWithoutDomain("/comic/${manga.pathWord.orEmpty()}")
                author = manga.author?.mapNotNull { it.name }?.joinToString(", ")
            }
        }

        val hasNextPage = (comicListResults.offset + comicListResults.limit) < comicListResults.total
        return MangasPage(mangas, hasNextPage = hasNextPage)
    }

    // ============================== Manga Details & Chapters ==============================

    override suspend fun fetchMangaUpdate(
        manga: SManga,
        chapters: List<SChapter>,
        fetchDetails: Boolean,
        fetchChapters: Boolean,
    ): SMangaUpdate {
        val pathWord = manga.url.removePrefix("/comic/")

        if (fetchDetails) {
            val response = client.get("$baseUrl/api/v3/comic2/$pathWord?platform=2")
            if (response.isSuccessful) {
                val details = parseApiResponse<MangaDetailsDto>(response.body.string())?.comic
                if (details != null) {
                    manga.apply {
                        title = details.name.orEmpty()
                        thumbnail_url = details.cover
                        author = details.author?.mapNotNull { it.name }?.joinToString(", ")
                        description = details.brief
                        status = when (details.status) {
                            0 -> SManga.ONGOING
                            1 -> SManga.COMPLETED
                            else -> SManga.UNKNOWN
                        }
                    }
                }
            }
        }

        val updatedChapters = if (fetchChapters) {
            val response = client.get("$baseUrl/api/v3/comic/$pathWord/group/default/chapters?limit=500&offset=0&platform=2")
            if (response.isSuccessful) {
                parseApiResponse<ChapterListResultsDto>(response.body.string())?.list?.map { chapter ->
                    SChapter.create().apply {
                        name = chapter.name.orEmpty()
                        setUrlWithoutDomain("/comic/${chapter.comicPathWord}/chapter/${chapter.uuid}")
                    }
                } ?: emptyList()
            } else {
                emptyList()
            }
        } else {
            chapters
        }

        return SMangaUpdate(manga, updatedChapters)
    }

    override suspend fun getMangaByUrl(url: HttpUrl): SManga? {
        if (!url.encodedPath.startsWith("/comic/")) return null
        val manga = SManga.create().apply { setUrlWithoutDomain(url.encodedPath) }
        return getMangaUpdate(manga, emptyList(), fetchDetails = true, fetchChapters = false).manga
    }

    // ============================== Page List ==============================

    override suspend fun getPageList(chapter: SChapter): List<Page> {
        val document = client.get("$webBaseUrl${chapter.url}").asJsoup()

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
                extractImagesFromHtml(document)
            }
        }

        return extractImagesFromHtml(document)
    }

    private fun extractImagesFromHtml(document: Document): List<Page> = document.select(".comicContent-list li img, .comic-contain__item img, .comic-contain__item amp-img").mapIndexed { index, element ->
        val imageUrl = element.attr("data-src").ifEmpty { element.attr("src") }
        Page(index, imageUrl = imageUrl)
    }

    // ============================== Decryption & Helpers ==============================

    private inline fun <reified T> parseApiResponse(jsonString: String): T? {
        return try {
            val rootElement = jsonString.parseAs<JsonObject>()
            val resultsElement = rootElement["results"] ?: return null

            when (resultsElement) {
                is JsonObject -> resultsElement.parseAs<T>()
                is JsonPrimitive -> {
                    val decryptedJson = decryptAes(resultsElement.content)
                    decryptedJson.parseAs<T>()
                }
                else -> null
            }
        } catch (e: Exception) {
            null
        }
    }

    private fun decryptAes(encryptedHex: String, keyStr: String = "op0zzpvv.nmn.00p"): String = try {
        val keyBytes = keyStr.toByteArray(Charsets.UTF_8).copyOf(16)
        val cipher = Cipher.getInstance("AES/CBC/PKCS5Padding")
        val secretKey = SecretKeySpec(keyBytes, "AES")
        val iv = IvParameterSpec(keyBytes)
        cipher.init(Cipher.DECRYPT_MODE, secretKey, iv)
        val decodedBytes = hexStringToByteArray(encryptedHex)
        String(cipher.doFinal(decodedBytes), Charsets.UTF_8)
    } catch (e: Exception) {
        ""
    }

    private fun hexStringToByteArray(s: String): ByteArray {
        val len = s.length
        val data = ByteArray(len / 2)
        var i = 0
        while (i < len) {
            data[i / 2] = ((Character.digit(s[i], 16) shl 4) + Character.digit(s[i + 1], 16)).toByte()
            i += 2
        }
        return data
    }

    // Decrypt contentKey using CryptoAES (EVP_BytesToKey)
    private fun decryptContentKey(contentKey: String): String = try {
        CryptoAES.decrypt(contentKey, "op0zzpvv.nmn.00p")
    } catch (e: Exception) {
        ""
    }

    // ============================== DTOs ==============================

    @Serializable
    private class ComicListResultsDto(
        val list: List<MangaDto> = emptyList(),
        val total: Int = 0,
        val limit: Int = 30,
        val offset: Int = 0,
    )

    @Serializable
    private class MangaDto {
        val name: String? = null

        @SerialName("path_word")
        val pathWord: String? = null
        val cover: String? = null
        val author: List<AuthorDto>? = null
    }

    @Serializable
    private class MangaDetailsDto(
        val comic: ComicDetailItemDto? = null,
    )

    @Serializable
    private class ComicDetailItemDto {
        val name: String? = null
        val cover: String? = null
        val brief: String? = null
        val status: Int? = null
        val author: List<AuthorDto>? = null
    }

    @Serializable
    private class AuthorDto {
        val name: String? = null

        @SerialName("path_word")
        val pathWord: String? = null
    }

    @Serializable
    private class ChapterListResultsDto(
        val list: List<ChapterDto> = emptyList(),
        val total: Int = 0,
        val limit: Int = 500,
        val offset: Int = 0,
    )

    @Serializable
    private class ChapterDto {
        val name: String? = null
        val uuid: String? = null

        @SerialName("comic_path_word")
        val comicPathWord: String? = null
    }
}
