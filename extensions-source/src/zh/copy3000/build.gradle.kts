import io.github.keiyoushi.gradle.api.ContentWarning

plugins {
    alias(kei.plugins.extension)
}

keiyoushi {
    name = "copy3000"
    versionCode = 1
    contentWarning = ContentWarning.SAFE
    libVersion = "1.6"

    source {
        name = "Copy3000"
        baseUrl = "https://www.copy3000.com"
        lang = "zh"
    }

    deeplink {
        path("/..*")
    }

    dependencies {
        implementation(project(":lib:cryptoaes"))
    }
}
