import io.github.keiyoushi.gradle.api.ContentWarning

plugins {
    alias(kei.plugins.extension)
}

keiyoushi {
    name = "Colamanga"
    versionCode = 1
    contentWarning = ContentWarning.MIXED
    libVersion = "1.6"

    source {
        name = "Colamanga 哔嘀漫画"
        lang = "zh"
        baseUrl = "https://apibase.colamanga.com"
    }
}
