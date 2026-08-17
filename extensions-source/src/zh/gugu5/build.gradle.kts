import io.github.keiyoushi.gradle.api.ContentWarning

plugins {
    alias(kei.plugins.extension)
}

keiyoushi {
    name = "Gugu5"
    versionCode = 1
    contentWarning = ContentWarning.MIXED
    libVersion = "1.6"

    source {
        name = "古古漫画"
        lang = "zh"
        baseUrl = "http://m.yueman1.cc"
    }

    deeplink {
        host("m.yueman1.cc")
        host("www.yueman1.cc")
        path("/manhua/")
        path("/p/")
    }
}
