import io.github.keiyoushi.gradle.api.ContentWarning

plugins {
    alias(kei.plugins.extension)
}

keiyoushi {
    name = "瓜子漫画"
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

dependencies {
    implementation("com.squareup.okhttp3:okhttp-dnsoverhttps:5.4.0")
}
