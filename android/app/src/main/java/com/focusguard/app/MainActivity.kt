package com.focusguard.app

import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.webkit.WebViewAssetLoader

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var store: GuardConfigStore

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        store = GuardConfigStore(this)

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.cacheMode = WebSettings.LOAD_DEFAULT
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest
                ): WebResourceResponse? {
                    return assetLoader.shouldInterceptRequest(request.url)
                }
            }
            addJavascriptInterface(NativeBridge(), "FocusGuardNative")
        }

        setContentView(webView)
        webView.loadUrl("https://appassets.androidplatform.net/assets/www/index.html")

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) webView.goBack() else moveTaskToBack(true)
            }
        })
    }

    inner class NativeBridge {
        @JavascriptInterface
        fun isNativeAndroid(): Boolean = true

        @JavascriptInterface
        fun hasUsagePermission(): Boolean = UsageStatsHelper.hasUsagePermission(this@MainActivity)

        @JavascriptInterface
        fun isAccessibilityEnabled(): Boolean {
            val expected = "$packageName/${FocusAccessibilityService::class.java.canonicalName}"
            val enabled = Settings.Secure.getString(
                contentResolver,
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
            ) ?: return false
            return enabled.split(':').any {
                it.equals(expected, ignoreCase = true) ||
                    it.contains(FocusAccessibilityService::class.java.simpleName)
            }
        }

        @JavascriptInterface
        fun hasOverlayPermission(): Boolean = Settings.canDrawOverlays(this@MainActivity)

        @JavascriptInterface
        fun openUsageSettings() {
            startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        }

        @JavascriptInterface
        fun openAccessibilitySettings() {
            startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        }

        @JavascriptInterface
        fun openOverlaySettings() {
            val intent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:$packageName")
            ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            startActivity(intent)
        }

        @JavascriptInterface
        fun getTodayUsageJson(): String = UsageStatsHelper.getTodayUsageJson(this@MainActivity)

        @JavascriptInterface
        fun getInstalledAppsJson(): String = UsageStatsHelper.getInstalledAppsJson(this@MainActivity)

        @JavascriptInterface
        fun getBlockedCount(): Int = store.getBlockedCount()

        @JavascriptInterface
        fun syncGuardRules(jsonStr: String) = store.syncFromWebJson(jsonStr)

        @JavascriptInterface
        fun startFocusService(subject: String, strict: Boolean, durationMins: Int) {
            store.isFocusActive = true
            store.strictMode = strict
            store.focusEndEpochMs = if (durationMins > 0) {
                System.currentTimeMillis() + (durationMins * 60_000L)
            } else {
                0L
            }
            val svc = Intent(this@MainActivity, FocusTimerService::class.java).apply {
                action = FocusTimerService.ACTION_START
                putExtra("subject", subject)
            }
            startForegroundService(svc)
        }

        @JavascriptInterface
        fun stopFocusService() {
            store.isFocusActive = false
            val svc = Intent(this@MainActivity, FocusTimerService::class.java).apply {
                action = FocusTimerService.ACTION_STOP
            }
            startService(svc)
        }
    }
}
