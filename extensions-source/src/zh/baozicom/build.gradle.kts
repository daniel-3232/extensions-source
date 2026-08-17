import io.github.keiyoushi.gradle.api.ContentWarning

plugins {
    alias(kei.plugins.extension)
}

keiyoushi {
    name = "包子漫画"
    versionCode = 1
    contentWarning = ContentWarning.MIXED
    libVersion = "1.6"

    source {
        name = "包子漫画"
        baseUrl = "https://www.baozimh.com"
        lang = "zh"
    }

    deeplink {
        path("/..*")
    }
}
