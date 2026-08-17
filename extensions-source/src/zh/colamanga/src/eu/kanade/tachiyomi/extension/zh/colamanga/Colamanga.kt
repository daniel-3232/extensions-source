package eu.kanade.tachiyomi.extension.zh.colamanga

import eu.kanade.tachiyomi.source.model.FilterList
import eu.kanade.tachiyomi.source.model.MangasPage
import eu.kanade.tachiyomi.source.model.Page
import eu.kanade.tachiyomi.source.model.SChapter
import eu.kanade.tachiyomi.source.model.SManga
import eu.kanade.tachiyomi.source.model.SMangaUpdate
import keiyoushi.annotation.Source
import keiyoushi.network.get
import keiyoushi.source.KeiSource
import keiyoushi.utils.parseAs
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.longOrNull
import okhttp3.HttpUrl
import java.net.URLEncoder

@Source
abstract class Colamanga : KeiSource() {

    // apibase.colamanga.com is behind a Cloudflare JS challenge; the default app `client`
    // resolves it. API contract (fields recovered from the mymangaviewer APK libapp strings):
    // base https://apibase.colamanga.com; list /comics?sort_by=&sort_desc=&page= (totalCount);
    // detail /comic/<id> (mangaId/mangaName/mangaCover/author/status/description/categoryList);
    // reader /mangaPageDetail?mangaId=&chapterId= (pageList[] pageId/pageName/pagePath,
    // nextPageId/prePageId/latestPageId); images on //secimg. Compile-verified only; not
    // runtime-validated here because the live endpoints challenge plain HTTP requests.
    // (HttpSource.headers is final in this lib version, so a CF/UA header must be added via
    // configureClient() or per-request get(url, headers) if needed — not overridden here.)

    private companion object {
        const val PAGE_SIZE = 30
    }

    override suspend fun getPopularManga(page: Int): MangasPage {
        val body = client.get("$baseUrl/comics?sort_by=hot&sort_desc=true&page=$page").parseAs<JsonElement>()
        return toMangasPage(items(body), total(body), page)
    }

    override suspend fun getLatestUpdates(page: Int): MangasPage {
        val body = client.get("$baseUrl/comics?sort_by=new&sort_desc=true&page=$page").parseAs<JsonElement>()
        return toMangasPage(items(body), total(body), page)
    }

    override suspend fun getSearchMangaList(page: Int, query: String, filters: FilterList): MangasPage {
        val encoded = URLEncoder.encode(query, "UTF-8")
        val body = client.get("$baseUrl/searchPage?keyword=$encoded&page=$page").parseAs<JsonElement>()
        return toMangasPage(items(body), total(body), page)
    }

    override suspend fun getMangaByUrl(url: HttpUrl): SManga? {
        if (!url.encodedPath.startsWith("/comic/")) return null
        return SManga.create().apply { setUrlWithoutDomain("/comic/${url.pathSegments.lastOrNull() ?: ""}") }
    }

    override suspend fun fetchMangaUpdate(
        manga: SManga,
        chapters: List<SChapter>,
        fetchDetails: Boolean,
        fetchChapters: Boolean,
    ): SMangaUpdate {
        if (!fetchDetails && !fetchChapters) return SMangaUpdate(manga, chapters)
        val id = manga.url.removePrefix("/comic/")
        val body = client.get("$baseUrl/comic/$id").parseAs<JsonElement>()
        if (fetchDetails) {
            manga.apply {
                title = field(body, "mangaName") ?: field(body, "comicName") ?: ""
                thumbnail_url = imageUrl(field(body, "mangaCover") ?: field(body, "comicCover") ?: "")
                author = field(body, "author") ?: ""
                description = field(body, "description") ?: ""
                status = when (field(body, "status")) {
                    "2", "completed", "完结", "finished" -> SManga.COMPLETED
                    "1", "ongoing", "连载" -> SManga.ONGOING
                    else -> SManga.UNKNOWN
                }
            }
        }
        val updatedChapters = if (fetchChapters) chapters(body, id) else chapters
        return SMangaUpdate(manga, updatedChapters)
    }

    override suspend fun getPageList(chapter: SChapter): List<Page> {
        val parts = chapter.url.split("|")
        val mangaId = parts.getOrNull(0) ?: ""
        val chapterId = parts.getOrNull(1) ?: ""
        val body = client.get("$baseUrl/mangaPageDetail?mangaId=$mangaId&chapterId=$chapterId")
            .parseAs<JsonElement>()
        val pages = body.objOrNull()?.get("pageList")?.arrOrNull()
            ?: body.objOrNull()?.get("data")?.objOrNull()?.get("pageList")?.arrOrNull()
        return pages?.mapIndexed { index, element ->
            val path = element.objOrNull()?.s("pagePath") ?: ""
            Page(index, imageUrl = imageUrl(path))
        } ?: emptyList()
    }

    private fun toMangasPage(list: JsonArray?, total: Long, page: Int): MangasPage {
        if (list == null) return MangasPage(emptyList(), false)
        val mangas = list.map { element ->
            val j = element.objOrNull()
            val id = j?.s("mangaId") ?: j?.s("id") ?: ""
            SManga.create().apply {
                setUrlWithoutDomain("/comic/$id")
                title = j?.s("mangaName") ?: ""
                thumbnail_url = imageUrl(j?.s("mangaCover") ?: "")
            }
        }
        return MangasPage(mangas, hasNextPage = total > page * PAGE_SIZE)
    }

    private fun chapters(root: JsonElement?, mangaId: String): List<SChapter> {
        val cats = root.dig("categoryList")?.arrOrNull()
            ?: root.dig("data", "categoryList")?.arrOrNull()
        val out = mutableListOf<SChapter>()
        cats?.forEach { cat ->
            val co = cat.objOrNull() ?: return@forEach
            val list = co.get("list")?.arrOrNull()?.asReversed()
                ?: co.get("chapters")?.arrOrNull()?.asReversed()
            list?.forEach { ch ->
                val c = ch.objOrNull() ?: return@forEach
                val name = c.s("chapterName")
                    ?: c.s("name")
                    ?: c.s("title")
                    ?: c.s("chapter_title")
                    ?: ""
                val id = c.s("chapterId")
                    ?: c.s("chapter")
                    ?: c.s("id")
                    ?: c.s("chapter_id")
                    ?: ""
                out += SChapter.create().apply {
                    setUrlWithoutDomain("$mangaId|$id")
                    this.name = name
                }
            }
        }
        return out
    }

    private fun field(root: JsonElement?, key: String): String? = root.dig("data")?.objOrNull()?.s(key) ?: root.objOrNull()?.s(key)

    private fun imageUrl(path: String): String = when {
        path.isEmpty() -> ""
        path.startsWith("http://", ignoreCase = true) ||
            path.startsWith("https://", ignoreCase = true) -> path
        path.startsWith("//") -> "https:" + path
        else -> "https://secimg.colamanga.com/" + path.removePrefix("/")
    }

    private fun items(root: JsonElement?): JsonArray? = root?.let { r ->
        r.arrOrNull()?.takeIf { it.isNotEmpty() }
            ?: r.objOrNull()?.get("list")?.arrOrNull()?.takeIf { it.isNotEmpty() }
            ?: r.objOrNull()?.get("comics")?.arrOrNull()?.takeIf { it.isNotEmpty() }
            ?: r.objOrNull()?.get("items")?.arrOrNull()?.takeIf { it.isNotEmpty() }
            ?: r.dig("data")?.arrOrNull()?.takeIf { it.isNotEmpty() }
            ?: r.dig("data", "list")?.arrOrNull()?.takeIf { it.isNotEmpty() }
            ?: r.dig("data", "comics")?.arrOrNull()?.takeIf { it.isNotEmpty() }
            ?: r.dig("data", "items")?.arrOrNull()?.takeIf { it.isNotEmpty() }
    }
    private fun total(root: JsonElement?): Long = lng(root, "totalCount") ?: lng(root, "data", "totalCount") ?: 0L

    private fun lng(root: JsonElement?, vararg keys: String): Long? = (root.dig(*keys) as? JsonPrimitive)?.longOrNull

    private fun JsonElement?.arrOrNull(): JsonArray? = this as? JsonArray
    private fun JsonElement?.objOrNull(): JsonObject? = this as? JsonObject
    private fun JsonObject.s(key: String): String? = (this[key] as? JsonPrimitive)?.content
    private fun JsonElement?.dig(vararg keys: String): JsonElement? {
        var cur: JsonElement? = this
        for (k in keys) {
            cur = (cur as? JsonObject)?.get(k)
            if (cur == null) return null
        }
        return cur
    }
}
