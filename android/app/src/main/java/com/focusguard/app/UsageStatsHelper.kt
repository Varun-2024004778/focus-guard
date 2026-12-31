package com.focusguard.app

import android.app.AppOpsManager
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.os.Process
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar

/**
 * Reads real daily app usage from Android's UsageStatsManager (100% on-device).
 */
object UsageStatsHelper {

    fun hasUsagePermission(context: Context): Boolean {
        val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = appOps.unsafeCheckOpNoThrow(
            AppOpsManager.OPSTR_GET_USAGE_STATS,
            Process.myUid(),
            context.packageName
        )
        return mode == AppOpsManager.MODE_ALLOWED
    }

    fun classifyPackage(appName: String, pkg: String): String {
        val text = "$appName $pkg".lowercase()
        return when {
            Regex("insta|tiktok|musically|snap|reddit|twitter|netflix|hotstar|twitch|game|bgmi|pubg|freefire|discord").containsMatchIn(text) -> "distracting"
            Regex("youtube|whatsapp|telegram|chrome|browser|spotify|music").containsMatchIn(text) -> "mixed"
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

        val stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, startMs, endMs)
        val merged = mutableMapOf<String, Long>()
        for (s in stats) {
            if (s.totalTimeInForeground > 60_000L && s.packageName != context.packageName) {
                merged[s.packageName] = (merged[s.packageName] ?: 0L) + s.totalTimeInForeground
            }
        }

        val appsArr = JSONArray()
        merged.entries
            .sortedByDescending { it.value }
            .take(25)
            .forEach { (pkg, ms) ->
                val label = try {
                    val info: ApplicationInfo = pm.getApplicationInfo(pkg, 0)
                    pm.getApplicationLabel(info).toString()
                } catch (_: PackageManager.NameNotFoundException) {
                    pkg.substringAfterLast('.')
                }
                val mins = (ms / 60_000L).toInt().coerceAtLeast(1)
                val cat = classifyPackage(label, pkg)
                appsArr.put(
                    JSONObject()
                        .put("id", pkg)
                        .put("name", label)
                        .put("category", cat)
                        .put("used", mins)
                        .put("limit", if (cat == "productive") 180 else 30)
                        .put("opens", (mins / 4).coerceAtLeast(1))
                        .put("domain", "$pkg.app")
                )
            }

        return JSONObject()
            .put("permissionGranted", true)
            .put("apps", appsArr)
            .toString()
    }
}
