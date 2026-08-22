import io.github.keiyoushi.gradle.api.ContentWarning

plugins {
    alias(kei.plugins.extension)
}

keiyoushi {
    name = "拷贝漫画"
    versionCode = 1
    contentWarning = ContentWarning.SAFE
    libVersion = "1.6"

    source {
        name = "拷贝漫画"
        baseUrl {
            mirrors(
                "Line 1 (api.2024manga.com)" to "https://api.2024manga.com",
                "Line 2 (mapi.hotmangasg.com)" to "https://mapi.hotmangasg.com",
                "Line 3 (mapi.hotmangasd.com)" to "https://mapi.hotmangasd.com",
                "Line 4 (mapi.hotmangasf.com)" to "https://mapi.hotmangasf.com",
                "Line 5 (mapi.elfgjfghkk.club)" to "https://mapi.elfgjfghkk.club",
                "Line 6 (mapi.fgjfghkkcenter.club)" to "https://mapi.fgjfghkkcenter.club",
                "Line 7 (mapi.fgjfghkk.club)" to "https://mapi.fgjfghkk.club",
            )
        }
        lang = "zh"
    }

    deeplink {
        host("www.copy3000.com")
        path("/..*")
    }
}

dependencies {
    // isTransitive: okhttp/stdlib are provided by the app at runtime; bundling them
    // duplicates classes and breaks the extension's entry point after R8.
    implementation("com.squareup.okhttp3:okhttp-dnsoverhttps:5.4.0") {
        isTransitive = false
    }
}
