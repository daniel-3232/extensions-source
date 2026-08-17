package eu.kanade.tachiyomi.extension.zh.hipmh

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
class SearchResponse(
    val code: Int = 0,
    val data: SearchData? = null,
)

@Serializable
class SearchData(
    val data: List<SearchManga> = emptyList(),
    val page: Int = 0,
    @SerialName("total_pages") val totalPages: Int = 0,
    val total: Int = 0,
)

@Serializable
class SearchManga(
    val id: String = "",
    val title: String = "",
    @SerialName("vertical_image_url") val verticalImageUrl: String = "",
    val slug: String = "",
    val status: String = "",
    @SerialName("updated_at") val updatedAt: String = "",
)

@Serializable
class ChapterListResponse(
    val code: Int = 0,
    val data: ChapterListData? = null,
)

@Serializable
class ChapterListData(
    val items: List<ChapterItem> = emptyList(),
    @SerialName("total_pages") val totalPages: Int = 0,
    val total: Int = 0,
)

@Serializable
class ChapterItem(
    val hid: String = "",
    val title: String = "",
    @SerialName("chapter_number") val chapterNumber: Int = 0,
    @SerialName("updated_at") val updatedAt: String = "",
)

@Serializable
class ChapterImageResponse(
    val code: Int = 0,
    val data: ChapterImageData? = null,
)

@Serializable
class ChapterImageData(
    val images: String = "",
    @SerialName("order_id") val orderId: Int = 0,
    val sid: Int = 0,
    @SerialName("chapter_number") val chapterNumber: Int = 0,
    val line: Int = 0,
)
