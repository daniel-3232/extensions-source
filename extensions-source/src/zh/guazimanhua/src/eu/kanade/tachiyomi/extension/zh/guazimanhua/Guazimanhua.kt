package eu.kanade.tachiyomi.extension.zh.guazimanhua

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
import okhttp3.Dns
import okhttp3.Headers
import okhttp3.HttpUrl
import okhttp3.HttpUrl.Companion.toHttpUrl
import okhttp3.OkHttpClient
import okhttp3.dnsoverhttps.DnsOverHttps
import org.jsoup.nodes.Document
import org.jsoup.nodes.Element
import java.net.InetAddress
import java.net.URLEncoder
import java.util.concurrent.TimeUnit

@Source
abstract class Guazimanhua : KeiSource() {

    override fun Headers.Builder.configureHeaders() = apply {
        set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36")
    }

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

    private fun parseMangaList(document: Document): MangasPage {
        val mangas = document.select("article.card").map { element: Element ->
            SManga.create().apply {
                val link = element.selectFirst("h3 a")!!
                title = link.text().trim()
                setUrlWithoutDomain(link.absUrl("href"))
                thumbnail_url = element.selectFirst("img.cover, .cover-wrap img")!!.absUrl("src")
            }
        }
        val hasNextPage = document.select("nav.pager a").any { it.text() == ">" }
        return MangasPage(mangas, hasNextPage = hasNextPage)
    }

    override suspend fun getPopularManga(page: Int): MangasPage {
        val document = client.get("$baseUrl/category.php?sort=hits&page=$page").asJsoup()
        return parseMangaList(document)
    }

    override suspend fun getLatestUpdates(page: Int): MangasPage {
        val document = client.get("$baseUrl/category.php?sort=update&page=$page").asJsoup()
        return parseMangaList(document)
    }

    override suspend fun getSearchMangaList(page: Int, query: String, filters: FilterList): MangasPage {
        val encoded = URLEncoder.encode(query, "UTF-8")
        val document = client.get("$baseUrl/category.php?keyword=$encoded&page=$page").asJsoup()
        return parseMangaList(document)
    }

    override suspend fun getMangaByUrl(url: HttpUrl): SManga? {
        if (!url.encodedPath.startsWith("/comic.php")) return null
        val manga = SManga.create().apply { setUrlWithoutDomain(url.toString()) }
        return getMangaUpdate(manga, emptyList(), fetchDetails = true, fetchChapters = false).manga
    }

    override suspend fun fetchMangaUpdate(
        manga: SManga,
        chapters: List<SChapter>,
        fetchDetails: Boolean,
        fetchChapters: Boolean,
    ): SMangaUpdate {
        val document = client.get("$baseUrl${manga.url}").asJsoup()
        if (fetchDetails) {
            manga.apply {
                title = document.selectFirst(".comics-detail__title, .mobile-comic-title, h1#cinema-title")
                    ?.text()?.trim().orEmpty()
                thumbnail_url = document.selectFirst(".comics-detail__poster amp-img img, .mobile-comic-cover, img.cinema-cover, img.mobile-comic-cover")
                    ?.absUrl("src")
                    ?: document.selectFirst(".de-info__bg")?.attr("style")
                        ?.let { REGEX_BG_URL.find(it)?.groupValues?.get(1) }
                author = document.selectFirst(".comics-detail__author, .cinema-strip a[href^='/author.php']")
                    ?.text()?.trim()
                genre = document.select(".tag-list .tag, .mobile-comic-tags span").joinToString(", ") { it.text().trim() }
                description = document.selectFirst(".comics-detail__desc, .cinema-info > p, .mobile-comic-desc")
                    ?.text()?.trim()
                val statusText = document.selectFirst(".comics-detail__status, .mobile-comic-meta")?.text()
                    ?: document.select(".tag-list .tag").text()
                status = when {
                    statusText.contains("完结", ignoreCase = true) -> SManga.COMPLETED
                    statusText.contains("连载", ignoreCase = true) -> SManga.ONGOING
                    else -> SManga.UNKNOWN
                }
            }
        }
        val updatedChapters = if (fetchChapters) {
            parseChapterList(document)
        } else {
            chapters
        }
        return SMangaUpdate(manga, updatedChapters)
    }

    private fun parseChapterList(document: Document): List<SChapter> = document.select("[data-chapter-list] a").map { element: Element ->
        SChapter.create().apply {
            setUrlWithoutDomain(element.absUrl("href"))
            name = element.text().trim()
        }
    }.asReversed()

    override suspend fun getPageList(chapter: SChapter): List<Page> {
        val document = client.get("$baseUrl${chapter.url}").asJsoup()
        return document.select("section.reader-images img.reading-image").mapIndexed { index, it ->
            Page(index, imageUrl = it.absUrl("src"))
        }
    }

    companion object {
        private val REGEX_BG_URL = Regex("background-image:url\\('([^']+)'\\)")
    }
}
