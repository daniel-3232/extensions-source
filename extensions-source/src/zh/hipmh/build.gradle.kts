import io.github.keiyoushi.gradle.api.ContentWarning

plugins {
    alias(kei.plugins.extension)
}

keiyoushi {
    name = "嬉皮漫画"
    versionCode = 1
    contentWarning = ContentWarning.SAFE
    libVersion = "1.6"

    source {
        name = "嬉皮漫画"
        baseUrl = "https://m.hipmh.com"
        lang = "zh"
    }

    deeplink {
        path("/..*")
    }
}

dependencies {
    implementation("com.squareup.okhttp3:okhttp-dnsoverhttps:5.4.0")
}

dependencies {
    implementation("com.squareup.okhttp3:okhttp-dnsoverhttps:5.4.0")
}
