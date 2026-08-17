import io.github.keiyoushi.gradle.api.ContentWarning

plugins {
    alias(kei.plugins.extension)
}

keiyoushi {
    name = "BaoziCom"
    versionCode = 1
    contentWarning = ContentWarning.MIXED
    libVersion = "1.6"

    source {
        name = "BaoziCom"
        baseUrl = "https://www.baozimh.com"
        lang = "zh"
    }

    deeplink {
        path("/..*")
    }
}
