package eu.kanade.tachiyomi.extension.zh.hipmh

import android.util.Base64
import app.cash.quickjs.QuickJs
import eu.kanade.tachiyomi.network.GET
import eu.kanade.tachiyomi.source.model.FilterList
import eu.kanade.tachiyomi.source.model.MangasPage
import eu.kanade.tachiyomi.source.model.Page
import eu.kanade.tachiyomi.source.model.SChapter
import eu.kanade.tachiyomi.source.model.SManga
import eu.kanade.tachiyomi.source.model.SMangaUpdate
import eu.kanade.tachiyomi.util.asJsoup
import keiyoushi.annotation.Source
import keiyoushi.network.get
import keiyoushi.source.KeiSource
import keiyoushi.utils.parseAs
import keiyoushi.utils.toJsonString
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit
import okhttp3.Dns
import okhttp3.HttpUrl
import okhttp3.HttpUrl.Companion.toHttpUrl
import okhttp3.OkHttpClient
import okhttp3.dnsoverhttps.DnsOverHttps
import org.jsoup.nodes.Document
import org.jsoup.nodes.Element
import java.math.BigInteger
import java.net.InetAddress
import java.util.concurrent.TimeUnit
import kotlin.time.Instant

@Source
abstract class Hipmh : KeiSource() {

    private val apiUrl = "https://hipapi1.s3file.top"
    private val imageBaseUrl = "https://hip-tx-1.s3imgs.top"
    private val coverBaseUrl = "https://cover.s3imgs.top"
    private val decoderJsUrl = "$baseUrl/assets/runtime/chapter-decoder.js"

    private var cachedDecoderJs: String? = null

    // API caps chapter lists at 50/page, so long manga need many pages - fetch them concurrently.
    private val chapterPageLimiter = Semaphore(8)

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

    override fun OkHttpClient.Builder.configureClient() = apply {
        dns(fastDns)
    }

    private val quickJsGlobals = """
        var atob = function(str) {
            var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
            var result = '';
            var i = 0;
            str = str.replace(/[^A-Za-z0-9+/=]/g, '');
            while (i < str.length) {
                var b1 = chars.indexOf(str.charAt(i++));
                var b2 = chars.indexOf(str.charAt(i++));
                var b3 = chars.indexOf(str.charAt(i++));
                var b4 = chars.indexOf(str.charAt(i++));
                if (b1 !== -1) {
                    result += String.fromCharCode((b1 << 2) | (b2 >> 4));
                    if (b3 !== 64 && b3 !== -1) {
                        result += String.fromCharCode(((b2 & 15) << 4) | (b3 >> 2));
                        if (b4 !== 64 && b4 !== -1) {
                            result += String.fromCharCode(((b3 & 3) << 6) | b4);
                        }
                    }
                }
            }
            return result;
        };
        var TextDecoder = function() {
            this.decode = function(bytes) {
                var result = '';
                var i = 0;
                while (i < bytes.length) {
                    var b1 = bytes[i++] & 0xFF;
                    if (b1 < 0x80) {
                        result += String.fromCharCode(b1);
                    } else if (b1 >= 0xC0 && b1 < 0xE0) {
                        var b2 = bytes[i++] & 0xFF;
                        result += String.fromCharCode(((b1 & 0x1F) << 6) | (b2 & 0x3F));
                    } else if (b1 >= 0xE0 && b1 < 0xF0) {
                        var b2 = bytes[i++] & 0xFF;
                        var b3 = bytes[i++] & 0xFF;
                        result += String.fromCharCode(((b1 & 0x0F) << 12) | ((b2 & 0x3F) << 6) | (b3 & 0x3F));
                    } else if (b1 >= 0xF0) {
                        var b2 = bytes[i++] & 0xFF;
                        var b3 = bytes[i++] & 0xFF;
                        var b4 = bytes[i++] & 0xFF;
                        var code = ((b1 & 0x07) << 18) | ((b2 & 0x3F) << 12) | ((b3 & 0x3F) << 6) | (b4 & 0x3F);
                        result += String.fromCharCode(code);
                    }
                }
                return result;
            };
        };
        var document = { createElement: function() { return { onload: null, onerror: null }; }, head: { appendChild: function() {} } };
        var navigator = { sendBeacon: function() {} };
        var window = {};
        var self = window;
    """.trimIndent()

    private fun fetchDecoderJs(): String = cachedDecoderJs ?: run {
        val response = client.newCall(GET(decoderJsUrl, headers)).execute()
        val js = response.body.string()
        cachedDecoderJs = js
        js
    }

    private fun decodeImages(imagesStr: String): List<String> {
        val decoderJs = fetchDecoderJs()
        val modifiedJs = decoderJs.replace(
            Regex("""=\s*async\s+(\w+)=>(\w+)\((\w+)\)"""),
            """=function($1){return $2($3)}""",
        )

        val imagesJson = imagesStr.toJsonString()

        return QuickJs.create().use { quickJs ->
            quickJs.evaluate(quickJsGlobals)
            quickJs.evaluate(modifiedJs)
            val result = quickJs.evaluate("JSON.stringify(window.__cimg.r($imagesJson))") as String
            result.parseAs()
        }
    }

    private fun shuffleImages(images: List<String>, orderId: Int, sid: Int): List<String> {
        val d = images.size
        if (d <= 0) return images

        val dConst = BigInteger.valueOf(2654435761L)
        val rConst = BigInteger.valueOf(2246822507L)

        val m = orderId.toLong() and 0xFFFFFFFFL
        val g = sid.toLong() and 0xFFFFFFFFL

        val l = BigInteger.valueOf(g) * dConst
        val v = BigInteger.valueOf(d.toLong()) * rConst
        var b = l.xor(v).mod(BigInteger.valueOf(d.toLong())).toInt()
        if (b < 0) b += d

        val h = m.xor(b.toLong()).toInt()
        if (h < 0 || h >= d) return images

        val result = images.toMutableList()
        result.removeAt(h)
        return result
    }

    private fun convertToApiHid(frontendHid: String): String {
        val separatorIndex = frontendHid.indexOf('-')
        if (separatorIndex < 0) return frontendHid

        val part1 = frontendHid.substring(0, separatorIndex)
        val part2 = frontendHid.substring(separatorIndex + 1)

        val decoded = Base64.decode(part1, Base64.URL_SAFE)
        val decodedStr = String(decoded, Charsets.UTF_8)
        val chapterId = decodedStr.substringAfter("c:").toInt()

        val encoded = Base64.encodeToString(
            "c:$chapterId".toByteArray(Charsets.UTF_8),
            Base64.URL_SAFE or Base64.NO_PADDING or Base64.NO_WRAP,
        )

        return "$encoded-$part2"
    }

    private fun parseMangaList(document: Document): MangasPage {
        val mangas = document.select("a.manga-card-link").map { element: Element ->
            SManga.create().apply {
                setUrlWithoutDomain(element.absUrl("href").removePrefix(baseUrl))
                title = element.selectFirst("h3.manga-card-title")?.text()?.trim().orEmpty()
                thumbnail_url = element.selectFirst("img.manga-card-image")?.absUrl("src").orEmpty()
            }
        }
        return MangasPage(mangas, hasNextPage = false)
    }

    override suspend fun getPopularManga(page: Int): MangasPage {
        if (page > 1) return MangasPage(emptyList(), hasNextPage = false)
        val document = client.get("$baseUrl/popularity").asJsoup()
        return parseMangaList(document)
    }

    override suspend fun getLatestUpdates(page: Int): MangasPage {
        if (page > 1) return MangasPage(emptyList(), hasNextPage = false)
        val document = client.get("$baseUrl/new-releases").asJsoup()
        return parseMangaList(document)
    }

    override suspend fun getSearchMangaList(page: Int, query: String, filters: FilterList): MangasPage {
        val encoded = java.net.URLEncoder.encode(query, "UTF-8")
        val response = client.get("$apiUrl/v1/search?q=$encoded&page=$page&page_size=20")
        val searchResponse = response.parseAs<SearchResponse>()
        val data = searchResponse.data ?: return MangasPage(emptyList(), hasNextPage = false)

        val mangas = data.data.map { item ->
            SManga.create().apply {
                title = item.title
                thumbnail_url = if (item.verticalImageUrl.startsWith("http")) {
                    item.verticalImageUrl
                } else {
                    "$coverBaseUrl${item.verticalImageUrl}"
                }
                setUrlWithoutDomain("/works/${item.id}")
            }
        }

        return MangasPage(mangas, data.page < data.totalPages)
    }

    override suspend fun getMangaByUrl(url: HttpUrl): SManga? {
        if (!url.encodedPath.startsWith("/works/")) return null
        val manga = SManga.create().apply { setUrlWithoutDomain(url.encodedPath) }
        return getMangaUpdate(manga, emptyList(), fetchDetails = true, fetchChapters = false).manga
    }

    override suspend fun fetchMangaUpdate(
        manga: SManga,
        chapters: List<SChapter>,
        fetchDetails: Boolean,
        fetchChapters: Boolean,
    ): SMangaUpdate {
        // The works hid encodes "m:<id>", so the API manga id can be decoded straight
        // from the URL - this skips a site round trip on chapter-only updates.
        val derivedMid = runCatching {
            String(Base64.decode(manga.url.removePrefix("/works/").substringBefore('-'), Base64.URL_SAFE), Charsets.UTF_8)
                .removePrefix("m:")
                .takeIf { it.isNotEmpty() && it.all(Char::isDigit) }
        }.getOrNull()

        val document = if (fetchDetails || derivedMid == null) {
            client.get("$baseUrl${manga.url}").asJsoup()
        } else {
            null
        }
        val chapterConfig = document?.selectFirst("#chapters-config")
        val mid = derivedMid ?: chapterConfig?.attr("data-manga-id").orEmpty()

        if (fetchDetails && document != null) {
            manga.apply {
                title = chapterConfig?.attr("data-title")
                    ?: document.selectFirst("h1")?.text()?.trim()
                    ?: document.selectFirst("meta[property=og\\:title]")?.attr("content")?.substringBeforeLast(" - ")
                    ?: document.title().substringAfterLast("-").trim()
                thumbnail_url = chapterConfig?.attr("data-cover")?.takeIf { it.isNotBlank() }
                    ?: document.selectFirst("meta[property=og\\:image]")?.attr("content")?.takeIf { it.isNotBlank() }
                    ?: document.selectFirst("img[alt]")?.attr("src").orEmpty()
                thumbnail_url = thumbnail_url?.takeIf { it.isNotBlank() }.orEmpty()
                if (thumbnail_url?.startsWith("/") == true) thumbnail_url = "$coverBaseUrl$thumbnail_url"

                author = document.select("a[href^=/author/]").joinToString(", ") { it.attr("title").trim() }

                description = document.selectFirst("meta[property=og\\:description]")?.attr("content")
                    ?: document.selectFirst("meta[name=description]")?.attr("content").orEmpty()
                genre = document.select("a[href^=/genre/]").joinToString(", ") { it.text().trim() }

                val statusHref = document.selectFirst("a[href^=/completed], a[href^=/ongoing], a[href^=/hiatus]")
                    ?.attr("href").orEmpty()
                status = when {
                    statusHref.contains("completed") -> SManga.COMPLETED
                    statusHref.contains("ongoing") -> SManga.ONGOING
                    statusHref.contains("hiatus") -> SManga.ON_HIATUS
                    else -> SManga.UNKNOWN
                }
            }
        }

        val allChapters = if (fetchChapters) {
            val firstData = client.get("$apiUrl/v1/manga/chapters?mid=$mid&page=1&per_page=50&order=desc")
                .parseAs<ChapterListResponse>()
                .data

            if (firstData == null || firstData.items.isEmpty()) {
                emptyList()
            } else {
                val remainingPages = coroutineScope {
                    (2..firstData.totalPages).map { page ->
                        async {
                            chapterPageLimiter.withPermit {
                                client.get("$apiUrl/v1/manga/chapters?mid=$mid&page=$page&per_page=50&order=desc")
                                    .parseAs<ChapterListResponse>()
                                    .data?.items.orEmpty()
                            }
                        }
                    }.awaitAll()
                }

                (listOf(firstData.items) + remainingPages).flatten().map { item ->
                    SChapter.create().apply {
                        setUrlWithoutDomain("/chapter/${item.hid}")
                        name = item.title.trim()
                        date_upload = parseDate(item.updatedAt)
                    }
                }
            }
        } else {
            chapters
        }

        return SMangaUpdate(manga, allChapters)
    }

    private fun parseDate(dateStr: String): Long = try {
        Instant.parse(dateStr).toEpochMilliseconds()
    } catch (e: Exception) {
        0L
    }

    override suspend fun getPageList(chapter: SChapter): List<Page> {
        val frontendHid = chapter.url.removePrefix("/chapter/")
        val apiHid = convertToApiHid(frontendHid)

        val response = client.get("$apiUrl/v2/chapter?hid=$apiHid")
        val chapterData = response.parseAs<ChapterImageResponse>().data
            ?: throw Exception("Failed to fetch chapter images")

        val decodedImages = decodeImages(chapterData.images)
        val shuffledImages = shuffleImages(decodedImages, chapterData.orderId, chapterData.sid)

        return shuffledImages.mapIndexed { index, imagePath ->
            val imageUrl = when {
                imagePath.startsWith("http://") || imagePath.startsWith("https://") || imagePath.startsWith("//") ->
                    imagePath
                imagePath.startsWith("/") -> "$imageBaseUrl$imagePath"
                else -> "$imageBaseUrl/$imagePath"
            }
            Page(index, imageUrl = imageUrl)
        }
    }
}
