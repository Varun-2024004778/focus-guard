package com.focusguard.app

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo

/**
 * Detects foreground distracting apps, Instagram Reels, YouTube Shorts, and blocked URLs.
 * Runs 100% locally on-device with zero network transmission.
 */
class FocusAccessibilityService : AccessibilityService() {

    private lateinit var store: GuardConfigStore
    private var lastTriggerMs = 0L

    private val browserPackages = setOf(
        "com.android.chrome",
        "com.brave.browser",
        "org.mozilla.firefox",
        "com.microsoft.emmx",
        "com.sec.android.app.sbrowser"
    )

    override fun onServiceConnected() {
        super.onServiceConnected()
        store = GuardConfigStore(this)
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null || !::store.isInitialized) return
        val pkg = event.packageName?.toString() ?: return
        if (pkg == packageName) return

        // Always allow phone dialer, SMS, system UI, maps, and payment/banking apps
        if (UsageStatsHelper.isAlwaysAllowedPackage(pkg)) return

        // Only block distractions while a focus timer session is active
        if (!store.isFocusActive) return
        if (store.focusEndEpochMs > 0L && System.currentTimeMillis() > store.focusEndEpochMs) {
            store.isFocusActive = false
            return
        }

        // 1. Short-form feed blocking (Reels / Shorts) during active focus session
        if (pkg == "com.instagram.android" && store.blockReels) {
            if (hasNodeWithIdOrText(rootInActiveWindow, "clips_viewer", "Reels")) {
                launchBlockScreen("Instagram Reels", "Reels blocked — DMs & search stay usable")
                return
            }
        }

        if (pkg == "com.google.android.youtube" && store.blockShorts) {
            if (hasNodeWithIdOrText(rootInActiveWindow, "reel_recycler", "Shorts")) {
                launchBlockScreen("YouTube Shorts", "Shorts blocked — study videos stay open")
                return
            }
        }

        // 2. Full app blocking during active focus session
        if (store.blockedPackages.contains(pkg)) {
            val friendly = try {
                val info = packageManager.getApplicationInfo(pkg, 0)
                packageManager.getApplicationLabel(info).toString()
            } catch (_: Exception) {
                pkg.substringAfterLast('.').replaceFirstChar { it.uppercase() }
            }
            launchBlockScreen("$friendly is Guarded", "Focus session is active")
            return
        }

        // 3. Browser URL blocking (never block payment/UPI/banking pages)
        if (browserPackages.contains(pkg)) {
            val urlText = findUrlBarText(rootInActiveWindow)?.lowercase() ?: return
            if (UsageStatsHelper.isPaymentUrl(urlText)) return
            for (domain in store.blockedDomains) {
                if (urlText.contains(domain)) {
                    launchBlockScreen("$domain is Blocked", "Distracting site guarded during focus")
                    return
                }
            }
        }
    }

    override fun onInterrupt() {}

    private fun launchBlockScreen(title: String, reason: String) {
        val now = System.currentTimeMillis()
        if (now - lastTriggerMs < 1200L) return
        lastTriggerMs = now

        val count = store.incrementBlockedCount()
        val intent = Intent(this, BlockActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            putExtra("title", title)
            putExtra("reason", reason)
            putExtra("count", count)
        }
        startActivity(intent)
    }

    private fun hasNodeWithIdOrText(root: AccessibilityNodeInfo?, viewIdHint: String, descHint: String): Boolean {
        if (root == null) return false
        val id = root.viewIdResourceName ?: ""
        val desc = root.contentDescription?.toString() ?: ""
        if (id.contains(viewIdHint, ignoreCase = true) || desc.equals(descHint, ignoreCase = true)) {
            return true
        }
        for (i in 0 until root.childCount) {
            if (hasNodeWithIdOrText(root.getChild(i), viewIdHint, descHint)) return true
        }
        return false
    }

    private fun findUrlBarText(root: AccessibilityNodeInfo?): String? {
        if (root == null) return null
        val id = root.viewIdResourceName ?: ""
        if (id.contains("url_bar") || id.contains("mozac_browser_toolbar_url_view")) {
            return root.text?.toString()
        }
        for (i in 0 until root.childCount) {
            val res = findUrlBarText(root.getChild(i))
            if (res != null) return res
        }
        return null
    }
}
