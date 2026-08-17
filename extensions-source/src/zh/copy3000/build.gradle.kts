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
        baseUrl {
            mirrors(
                "Line 1 (api.copy2000.online)" to "https://api.copy2000.online",
                "Line 2 (api.mangacopy.com)" to "https://api.mangacopy.com",
                "Line 3 (www.copy20.com)" to "https://www.copy20.com",
                "Line 4 (api.copymanga.tv)" to "https://api.copymanga.tv",
                "Line 5 (api.copymanga.org)" to "https://api.copymanga.org",
            )
        }
        lang = "zh"
    }

    deeplink {
        host("www.copy3000.com")
        path("/..*")
    }

    dependencies {
        implementation(project(":lib:cryptoaes"))
    }
}
