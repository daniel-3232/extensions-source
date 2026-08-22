package eu.kanade.tachiyomi.extension.zh.copy3000

import eu.kanade.tachiyomi.source.model.FilterList
import eu.kanade.tachiyomi.source.model.MangasPage
import eu.kanade.tachiyomi.source.model.Page
import eu.kanade.tachiyomi.source.model.SChapter
import eu.kanade.tachiyomi.source.model.SManga
import eu.kanade.tachiyomi.source.model.SMangaUpdate
import keiyoushi.annotation.Source
import keiyoushi.network.get
import keiyoushi.network.rateLimit
import keiyoushi.source.KeiSource
import keiyoushi.utils.parseAs
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import okhttp3.Dns
import okhttp3.Headers
import okhttp3.HttpUrl
import okhttp3.HttpUrl.Companion.toHttpUrl
import okhttp3.OkHttpClient
import okhttp3.dnsoverhttps.DnsOverHttps
import java.net.InetAddress
import java.net.URLEncoder
import java.util.concurrent.TimeUnit
import javax.crypto.Cipher
import javax.crypto.spec.IvParameterSpec
import javax.crypto.spec.SecretKeySpec

@Source
abstract class Copy3000 : KeiSource() {

    // Web frontend used for chapter pages; API calls go to the user-selectable baseUrl mirror
    private val webBaseUrl = "https://www.copy3000.com"

    // AliDNS over HTTPS (IPv4 only) with system-DNS fallback; sidesteps slow/poisoned
    // resolvers and broken IPv6 routes that stall OkHttp (it has no Happy Eyeballs).
    private val fastDns by lazy {
        val doh = DnsOverHttps.Builder()
            .client(OkHttpClient.Builder().callTimeout(2, TimeUnit.SECONDS).build())
            .bootstrapDnsHosts(InetAddress.getByName("223.5.5.5"), InetAddress.getByName("223.6.6.6"))
            .url("https://dns.alidns.com/dns-query".toHttpUrl())
            .includeIPv6(false)
            .build()
        Dns { hostname ->
            try {
                doh.lookup(hostname)
            } catch (e: Exception) {
                Dns.SYSTEM.lookup(hostname)
            }
        }
    }

    override fun Headers.Builder.configureHeaders() = apply {
        set("User-Agent", "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36 Edg/141.0.0.0")
        set("Accept", "application/json")
        set("x-requested-with", "com.manga2020.app")
        set("webp", "1")
        set("authorization", "Token")
        set("platform", "3")
        set("version", "2024.4.28")
    }

    override fun OkHttpClient.Builder.configureClient() = apply {
        rateLimit(4)
        dns(fastDns)
    }

    override fun getMangaUrl(manga: SManga): String = webBaseUrl + manga.url

    override fun getChapterUrl(chapter: SChapter): String = webBaseUrl + chapter.url

    // ============================== Popular Manga ==============================

    override suspend fun getPopularManga(page: Int): MangasPage {
        val limit = 30
        val offset = (page - 1) * limit
        val url = "$baseUrl/api/v3/comics?ordering=-popular&offset=$offset&limit=$limit&platform=3"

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
        val url = "$baseUrl/api/v3/comics?ordering=-datetime_created&offset=$offset&limit=$limit&platform=3"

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
        val url = "$baseUrl/api/v3/search/comic?format=json&limit=$limit&offset=$offset&platform=3&q=$encoded"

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
            val response = client.get("$baseUrl/api/v3/comic2/$pathWord?platform=3")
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
            val response = client.get("$baseUrl/api/v3/comic/$pathWord/group/default/chapters?limit=500&offset=0&platform=3")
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
        val pathWord = chapter.url.removePrefix("/comic/").substringBefore("/chapter/")
        val uuid = chapter.url.substringAfter("/chapter/")
        val response = client.get("$baseUrl/api/v3/comic/$pathWord/chapter/$uuid?platform=3")
        if (!response.isSuccessful) return emptyList()

        val content = parseApiResponse<ChapterContentDto>(response.body.string())
            ?: return emptyList()
        return content.chapter?.contents.orEmpty().mapIndexed { index, item ->
            Page(index, imageUrl = item.url.orEmpty())
        }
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

    @Serializable
    private class ChapterContentDto(
        val chapter: ChapterContentItemDto? = null,
    )

    @Serializable
    private class ChapterContentItemDto {
        val contents: List<ChapterContentUrlDto>? = null
    }

    @Serializable
    private class ChapterContentUrlDto {
        val url: String? = null
    }
}
