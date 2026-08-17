import io.github.keiyoushi.gradle.api.ContentWarning

plugins {
    alias(kei.plugins.extension)
}

keiyoushi {
    name = "Guazi Manhua"
    versionCode = 1
    contentWarning = ContentWarning.MIXED
    libVersion = "1.6"

    source {
        name = "瓜子漫画"
        lang = "zh"
        baseUrl = "https://www.guazimanhua.com"
    }

    deeplink {
        host("guazimanhua.com")
        host("www.guazimanhua.com")
        path("/comic.php")
    }
}
