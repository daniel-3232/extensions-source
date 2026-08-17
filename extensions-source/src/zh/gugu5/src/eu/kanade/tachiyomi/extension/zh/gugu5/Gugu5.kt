package eu.kanade.tachiyomi.extension.zh.gugu5

import android.util.Base64
import eu.kanade.tachiyomi.source.model.FilterList
import eu.kanade.tachiyomi.source.model.MangasPage
import eu.kanade.tachiyomi.source.model.Page
import eu.kanade.tachiyomi.source.model.SChapter
import eu.kanade.tachiyomi.source.model.SManga
import eu.kanade.tachiyomi.source.model.SMangaUpdate
import keiyoushi.annotation.Source
import keiyoushi.network.get
import keiyoushi.source.KeiSource
import okhttp3.HttpUrl
import org.jsoup.Jsoup
import org.jsoup.nodes.Document
import org.jsoup.nodes.Element
import java.nio.charset.Charset

@Source
abstract class Gugu5 : KeiSource() {
    // yueman1 serves gb2312 bytes with no charset in Content-Type, so we must decode
    // explicitly as GBK (gb2312 superset) to keep Chinese readable.
    private suspend fun fetchHtml(url: String): Document {
        val html = client.get(url).use { response ->
            response.body.bytes()
        }
        return Jsoup.parse(String(html, Charset.forName("gbk")), url)
    }

    private suspend fun fetchBody(url: String): String {
        val bytes = client.get(url).use { it.body.bytes() }
        return String(bytes, Charset.forName("gbk"))
    }

    // qTcms list pages use two layouts:
    //  A) <itemBox><itemImg><a><img></a></itemImg><itemTxt><a class=title>T</a>...</itemTxt><a class=coll>latest</a>
    //  B) <ul class=col_3_1><li><a class=ImgA><img></a><a class=txtA>T</a><span.info></span></li>
    private fun parseMangaList(document: Document): MangasPage {
        val titles = document.select("a.title")
        val mangas = if (titles.isNotEmpty()) {
            titles.map { element: Element ->
                SManga.create().apply {
                    setUrlWithoutDomain(element.absUrl("href"))
                    title = element.ownText()
                    thumbnail_url = element.parent()?.parent()?.selectFirst("img[src]")?.absUrl("src")
                }
            }
        } else {
            document.select("a.ImgA[href]").map { element: Element ->
                SManga.create().apply {
                    setUrlWithoutDomain(element.absUrl("href"))
                    title = element.parent()?.selectFirst("a.txtA")?.text() ?: ""
                    thumbnail_url = element.selectFirst("img[src]")?.absUrl("src")
                }
            }
        }
        return MangasPage(mangas, hasNextPage = false)
    }

    override suspend fun getPopularManga(page: Int): MangasPage {
        if (page > 1) return MangasPage(emptyList(), hasNextPage = false)
        val document = fetchHtml("$baseUrl/manhua/o/m_waphit.html")
        return parseMangaList(document)
    }

    override suspend fun getLatestUpdates(page: Int): MangasPage {
        if (page > 1) return MangasPage(emptyList(), hasNextPage = false)
        val document = fetchHtml("$baseUrl/manhua/o/m_waprecent.html")
        return parseMangaList(document)
    }

    override suspend fun getSearchMangaList(page: Int, query: String, filters: FilterList): MangasPage {
        if (page > 1) return MangasPage(emptyList(), hasNextPage = false)
        val key = escapeKey(query)
        // yueman1 search is a JS endpoint returning `var success_data={...};`
        val url = "http://www.yueman1.cc/template/skin4_20110501/images/m/html/?a=3&key=$key"
        val body = fetchBody(url)
        val mangas = SEARCH_ITEM.findAll(body).map {
            val (name, url, types, status, cover) = it.destructured
            SManga.create().apply {
                setUrlWithoutDomain(url)
                title = name
                genre = types
                this.status = when {
                    status.contains("完结", ignoreCase = true) -> SManga.COMPLETED
                    status.contains("连载", ignoreCase = true) -> SManga.ONGOING
                    else -> SManga.UNKNOWN
                }
                thumbnail_url = cover
            }
        }.toList()
        return MangasPage(mangas, hasNextPage = false)
    }

    override suspend fun getMangaByUrl(url: HttpUrl): SManga? {
        if (url.encodedPath.substringAfterLast("/").matches(Regex("\\d+\\.html")) != true) return null
        val manga = SManga.create().apply { setUrlWithoutDomain(url.toString()) }
        return getMangaUpdate(manga, emptyList(), fetchDetails = true, fetchChapters = false).manga
    }

    override suspend fun fetchMangaUpdate(
        manga: SManga,
        chapters: List<SChapter>,
        fetchDetails: Boolean,
        fetchChapters: Boolean,
    ): SMangaUpdate {
        val document = fetchHtml("$baseUrl${manga.url}")
        if (fetchDetails) {
            manga.apply {
                val script = document.selectFirst("script:containsData(initIntroData)")?.data()
                title = INTRO_TITLE.find(script ?: "")?.groupValues?.get(1)
                    ?: document.selectFirst("title")?.text()?.substringBefore(" - ")?.trim().orEmpty()
                thumbnail_url = document.selectFirst("#Cover img")?.absUrl("src")
                genre = document.select("div.sub_r p.txtItme").firstOrNull {
                    it.text().contains("，") || it.text().contains(",")
                }?.text()
                description = document.selectFirst("p.txtDesc")?.text()
                    ?.removePrefix("介绍:")?.removePrefix("简介:")?.removePrefix("介:")?.trim()
            }
        }
        val updatedChapters = if (fetchChapters) {
            parseChapterList(document)
        } else {
            chapters
        }
        return SMangaUpdate(manga, updatedChapters)
    }

    private fun parseChapterList(document: Document): List<SChapter> {
        val script = document.selectFirst("script:containsData(initIntroData)")?.data()
            ?: return emptyList()
        return CHAPTER_ITEM.findAll(script).map {
            val (name, url) = it.destructured
            SChapter.create().apply {
                setUrlWithoutDomain(url)
                this.name = name
            }
        }.toList().asReversed()
    }

    override suspend fun getPageList(chapter: SChapter): List<Page> {
        val document = fetchHtml("$baseUrl${chapter.url}")
        val script = document.selectFirst("script:containsData(qTcms_S_m_murl_e)")?.data()
            ?: return emptyList()
        val encoded = IMG_LIST.find(script)?.groupValues?.get(1) ?: return emptyList()
        val decoded = String(Base64.decode(encoded, Base64.DEFAULT), Charsets.UTF_8)
        return decoded.split("\$qingtiandy\$")
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .mapIndexed { index, imageUrl -> Page(index, imageUrl = imageUrl) }
    }

    // qTcms encodes the search key via JS escape() → %uXXXX for non-ASCII.
    private fun escapeKey(query: String): String = buildString {
        for (c in query) {
            when {
                c in 'A'..'Z' || c in 'a'..'z' || c in '0'..'9' || "@*_+./-".contains(c) -> append(c)
                else -> append("%u").append(c.code.toString(16).uppercase().padStart(4, '0'))
            }
        }
    }

    companion object {
        private val SEARCH_ITEM = Regex(
            """(?s)"name"\s*:\s*"([^"]*)"[^}]*?"url"\s*:\s*"([^"]*)"[^}]*?""" +
                """"types"\s*:\s*"([^"]*)"[^}]*?"status"\s*:\s*"([^"]*)"[^}]*?""" +
                """"cover"\s*:\s*"([^"]*)"""",
        )
        private val INTRO_TITLE = Regex("""initIntroData\(\[\s*\{\s*"title"\s*:\s*"([^"]*)"""")
        private val CHAPTER_ITEM = Regex("""(?s)"chapter_name"\s*:\s*"([^"]*)"[^}]*?"h"\s*:\s*"([^"]*)"""")
        private val IMG_LIST = Regex("""qTcms_S_m_murl_e\s*=\s*"([^"]*)"""")
    }
}
