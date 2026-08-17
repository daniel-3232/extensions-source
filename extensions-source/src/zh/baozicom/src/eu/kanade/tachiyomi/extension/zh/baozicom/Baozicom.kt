package eu.kanade.tachiyomi.extension.zh.baozicom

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
import okhttp3.HttpUrl
import org.jsoup.nodes.Document
import org.jsoup.nodes.Element
import java.net.URLEncoder

@Source
abstract class Baozicom : KeiSource() {

    private fun parseMangaList(document: Document): MangasPage {
        val mangas = document.select("a.comics-card__poster").map { element: Element ->
            SManga.create().apply {
                val comicLink = element.selectFirst("a") ?: element
                setUrlWithoutDomain(comicLink.absUrl("href"))
                title = element.selectFirst("h3")?.text()?.trim().orEmpty()
                thumbnail_url = element.selectFirst("amp-img img, img")?.absUrl("src")
                    ?: element.attributes().get("src")
                    ?: element.selectFirst("amp-img")?.attr("src")
            }
        }
        return MangasPage(mangas, hasNextPage = false)
    }

    override suspend fun getPopularManga(page: Int): MangasPage {
        if (page > 1) return MangasPage(emptyList(), hasNextPage = false)
        val document = client.get("$baseUrl/classify").asJsoup()
        return parseMangaList(document)
    }

    override suspend fun getLatestUpdates(page: Int): MangasPage {
        if (page > 1) return MangasPage(emptyList(), hasNextPage = false)
        val document = client.get("$baseUrl/list/new").asJsoup()
        return parseMangaList(document)
    }

    override suspend fun getSearchMangaList(page: Int, query: String, filters: FilterList): MangasPage {
        if (page > 1) return MangasPage(emptyList(), hasNextPage = false)
        val encoded = URLEncoder.encode(query, "UTF-8")
        val document = client.get("$baseUrl/search?q=$encoded").asJsoup()
        return parseMangaList(document)
    }

    override suspend fun getMangaByUrl(url: HttpUrl): SManga? {
        if (!url.encodedPath.startsWith("/comic/")) return null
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
                title = document.selectFirst(".comics-detail__title")?.text()?.trim().orEmpty()
                thumbnail_url = document.selectFirst(".comics-detail__poster amp-img img")
                    ?.absUrl("src")
                    ?: document.selectFirst(".de-info__bg")?.attr("style")
                        ?.let { style ->
                            REGEX_BG_URL.find(style)?.groupValues?.get(1)
                        }
                author = document.selectFirst(".comics-detail__author")?.text()?.trim()
                genre = document.select(".tag-list .tag").joinToString(", ") { it.text().trim() }
                description = document.selectFirst(".comics-detail__desc")?.text()?.trim()
                val statusText = document.selectFirst(".comics-detail__status")?.text()
                    ?: document.select(".tag-list .tag").text()
                status = when {
                    statusText.contains("完結", ignoreCase = true) -> SManga.COMPLETED
                    statusText.contains("連載", ignoreCase = true) -> SManga.ONGOING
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

    private fun parseChapterList(document: Document): List<SChapter> = document.select("a.comics-chapters__item").map { element: Element ->
        SChapter.create().apply {
            setUrlWithoutDomain(element.absUrl("href"))
            name = element.selectFirst("span")?.text()?.trim().orEmpty()
        }
    }.asReversed()

    override suspend fun getPageList(chapter: SChapter): List<Page> {
        val document = client.get("$baseUrl${chapter.url}").asJsoup()
        return document.select(".comic-contain__item amp-img").mapIndexed { index, element ->
            val imageUrl = element.attr("data-src").ifEmpty { element.attr("src") }
            Page(index, imageUrl = imageUrl)
        }
    }

    companion object {
        private val REGEX_BG_URL = Regex("background-image:url\\('([^']+)'\\)")
    }
}
