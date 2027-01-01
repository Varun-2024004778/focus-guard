package com.focusguard.app

import android.app.AppOpsManager
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.os.Build
import android.os.Process
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar

/**
 * Reads real daily app usage from Android's UsageStatsManager (100% on-device).
 */
object UsageStatsHelper {

    private val alwaysAllowedPackages = setOf(
        "com.android.systemui",
        "com.android.settings",
        "com.android.phone",
        "com.android.dialer",
        "com.google.android.dialer",
        "com.google.android.apps.messaging",
        "com.google.android.apps.maps",
        // UPI, Payments & Banking apps
        "com.phonepe.app",
        "com.phonepe.app.business",
        "com.google.android.apps.nbu.paisa.user",
        "com.google.android.apps.walletnfcrel",
        "net.one97.paytm",
        "com.paytm.merchants",
        "in.org.npci.upiapp",
        "com.dreamplug.androidapp",
        "com.mobikwik_new",
        "com.freecharge.android",
        "com.fampay.in",
        "money.jupiter",
        "com.epifi.paisa",
        "com.sbi.lotusintouch",
        "com.sbi.sbifreedomplus",
        "com.snapwork.hdfc",
        "com.csam.icici.bank.imobile",
        "com.axis.mobile",
        "com.msf.kbank.mobile",
        "com.canarabank.mobility",
        "com.bankofbaroda.mconnect",
        "com.paypal.android.p2pmobile"
    )

    private val alwaysAllowedPackagePattern = Regex(
        "(dialer|telecom|incallui|messaging|\\.mms$|contacts|phonepe|paytm|paisa|upi|yono|netbanking|mobilebanking|hdfc|icici|axisbank|kotak|canarabank|onlinesbi|\\.bank$|\\.bank\\.|wallet)"
    )

    fun isAlwaysAllowedPackage(pkg: String): Boolean {
        val p = pkg.lowercase()
        return alwaysAllowedPackages.contains(p) || alwaysAllowedPackagePattern.containsMatchIn(p)
    }

    fun isPaymentUrl(url: String): Boolean {
        val u = url.lowercase()
        return Regex(
            "(pay\\.google\\.com|phonepe\\.com|paytm\\.com|onlinesbi|yonosbi|razorpay\\.com|cashfree\\.com|billdesk\\.com|ccavenue\\.com|payu\\.|hdfcbank|icicibank|axisbank|kotak|upi)"
        ).containsMatchIn(u)
    }

    fun hasUsagePermission(context: Context): Boolean {
        val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = appOps.unsafeCheckOpNoThrow(
            AppOpsManager.OPSTR_GET_USAGE_STATS,
            Process.myUid(),
            context.packageName
        )
        return mode == AppOpsManager.MODE_ALLOWED
    }

    fun classifyPackage(appName: String, pkg: String, appCategory: Int = -1): String {
        val text = "$appName $pkg".lowercase()
        return when {
            Regex("insta|facebook|katana|orca|threads|tiktok|musically|trill|snap|reddit|twitter|netflix|hotstar|jiocinema|primevideo|sonyliv|zee5|mxplayer|twitch|pinterest|moj|josh|sharechat|roposo|tinder|bumble|game|bgmi|pubg|freefire|codm|roblox|clash|ludo|blockblast|discord|9gag|quora").containsMatchIn(text) -> "distracting"
            appCategory == ApplicationInfo.CATEGORY_GAME ||
                appCategory == ApplicationInfo.CATEGORY_SOCIAL ||
                appCategory == ApplicationInfo.CATEGORY_VIDEO -> "distracting"
            Regex("youtube|whatsapp|telegram|chrome|browser|opera|brave|firefox|edge|spotify|music|gaana|wynk|jiosaavn|amazon|flipkart|myntra|ajio|swiggy|zomato").containsMatchIn(text) -> "mixed"
            else -> "productive"
        }
    }

    fun getTodayUsageJson(context: Context): String {
        if (!hasUsagePermission(context)) {
            return JSONObject().put("permissionGranted", false).put("apps", JSONArray()).toString()
        }

        val usm = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
        val pm = context.packageManager

        val cal = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        val startMs = cal.timeInMillis
        val endMs = System.currentTimeMillis()

        val merged = mutableMapOf<String, Long>()
        val openStarts = mutableMapOf<String, Long>()
        val opensMap = mutableMapOf<String, Int>()

        val events = usm.queryEvents(startMs, endMs)
        val ev = UsageEvents.Event()
        while (events.hasNextEvent()) {
            events.getNextEvent(ev)
            val pkg = ev.packageName ?: continue
            if (pkg == context.packageName) continue
            when (ev.eventType) {
                UsageEvents.Event.MOVE_TO_FOREGROUND -> {
                    if (!openStarts.containsKey(pkg)) {
                        openStarts[pkg] = ev.timeStamp
                        opensMap[pkg] = (opensMap[pkg] ?: 0) + 1
                    }
                }
                UsageEvents.Event.MOVE_TO_BACKGROUND -> {
                    val start = openStarts.remove(pkg) ?: continue
                    val delta = (ev.timeStamp - start).coerceAtLeast(0L)
                    merged[pkg] = (merged[pkg] ?: 0L) + delta
                }
            }
        }
        for ((pkg, start) in openStarts) {
            val delta = (endMs - start).coerceIn(0L, 4 * 3600_000L)
            merged[pkg] = (merged[pkg] ?: 0L) + delta
        }

        if (merged.isEmpty()) {
            val stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, startMs, endMs)
            for (s in stats) {
                if (s.totalTimeInForeground > 60_000L && s.packageName != context.packageName) {
                    merged[s.packageName] = (merged[s.packageName] ?: 0L) + s.totalTimeInForeground
                }
            }
        }

        val appsArr = JSONArray()
        merged.entries
            .filter { (pkg, ms) ->
                ms >= 60_000L &&
                    !pkg.contains("launcher", ignoreCase = true) &&
                    pm.getLaunchIntentForPackage(pkg) != null
            }
            .sortedByDescending { it.value }
            .take(30)
            .forEach { (pkg, ms) ->
                var appCat = -1
                val label = try {
                    val info: ApplicationInfo = pm.getApplicationInfo(pkg, 0)
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        appCat = info.category
                    }
                    pm.getApplicationLabel(info).toString()
                } catch (_: PackageManager.NameNotFoundException) {
                    pkg.substringAfterLast('.')
                }
                val mins = (ms / 60_000L).toInt().coerceAtLeast(1)
                val cat = classifyPackage(label, pkg, appCat)
                val safe = isAlwaysAllowedPackage(pkg)
                val opens = (opensMap[pkg] ?: (mins / 4)).coerceAtLeast(1)
                appsArr.put(
                    JSONObject()
                        .put("id", pkg)
                        .put("name", label)
                        .put("category", if (safe) "productive" else cat)
                        .put("alwaysAllowed", safe)
                        .put("used", mins)
                        .put("limit", if (cat == "productive" || safe) 180 else 30)
                        .put("opens", opens)
                        .put("domain", "$pkg.app")
                )
            }

        return JSONObject()
            .put("permissionGranted", true)
            .put("apps", appsArr)
            .toString()
    }

    fun getInstalledAppsJson(context: Context): String {
        val pm = context.packageManager
        val mainIntent = android.content.Intent(android.content.Intent.ACTION_MAIN, null).apply {
            addCategory(android.content.Intent.CATEGORY_LAUNCHER)
        }
        val resolved = pm.queryIntentActivities(mainIntent, 0)
        val seen = mutableSetOf<String>()
        val list = mutableListOf<Triple<String, String, String>>()

        for (ri in resolved) {
            val pkg = ri.activityInfo?.packageName ?: continue
            if (pkg == context.packageName || isAlwaysAllowedPackage(pkg) || !seen.add(pkg)) continue
            val label = try {
                ri.loadLabel(pm).toString().ifBlank { pkg.substringAfterLast('.') }
            } catch (_: Exception) {
                pkg.substringAfterLast('.')
            }
            list.add(Triple(pkg, label, classifyPackage(label, pkg)))
        }

        list.sortBy { it.second.lowercase() }
        val arr = JSONArray()
        for ((pkg, label, cat) in list) {
            arr.put(
                JSONObject()
                    .put("id", pkg)
                    .put("name", label)
                    .put("category", cat)
                    .put("limit", if (cat == "productive") 180 else 30)
            )
        }
        return arr.toString()
    }
}
