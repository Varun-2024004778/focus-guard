package com.focusguard.app

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

/**
 * Stores blocking rules & active focus session state locally in SharedPreferences (100% offline).
 */
class GuardConfigStore(context: Context) {
    private val prefs = context.getSharedPreferences("focus_guard_native", Context.MODE_PRIVATE)

    var isFocusActive: Boolean
        get() = prefs.getBoolean("focus_active", false)
        set(value) = prefs.edit().putBoolean("focus_active", value).apply()

    var strictMode: Boolean
        get() = prefs.getBoolean("strict_mode", true)
        set(value) = prefs.edit().putBoolean("strict_mode", value).apply()

    var focusEndEpochMs: Long
        get() = prefs.getLong("focus_end_ms", 0L)
        set(value) = prefs.edit().putLong("focus_end_ms", value).apply()

    var blockReels: Boolean
        get() = prefs.getBoolean("block_reels", true)
        set(value) = prefs.edit().putBoolean("block_reels", value).apply()

    var blockShorts: Boolean
        get() = prefs.getBoolean("block_shorts", true)
        set(value) = prefs.edit().putBoolean("block_shorts", value).apply()

    var blockTikTok: Boolean
        get() = prefs.getBoolean("block_tiktok", true)
        set(value) = prefs.edit().putBoolean("block_tiktok", value).apply()

    var blockedPackages: Set<String>
        get() = prefs.getStringSet(
            "blocked_packages",
            setOf(
                "com.instagram.android",
                "com.zhiliaoapp.musically",
                "com.ss.android.ugc.trill",
                "com.snapchat.android",
                "com.twitter.android",
                "com.reddit.frontpage"
            )
        ) ?: emptySet()
        set(value) = prefs.edit().putStringSet("blocked_packages", value).apply()

    var blockedDomains: Set<String>
        get() = prefs.getStringSet("blocked_domains", setOf("instagram.com", "x.com", "tiktok.com")) ?: emptySet()
        set(value) = prefs.edit().putStringSet("blocked_domains", value).apply()

    fun incrementBlockedCount(): Int {
        val next = prefs.getInt("blocked_count", 0) + 1
        prefs.edit().putInt("blocked_count", next).apply()
        return next
    }

    fun getBlockedCount(): Int = prefs.getInt("blocked_count", 0)

    fun syncFromWebJson(jsonStr: String) {
        try {
            val obj = JSONObject(jsonStr)
            if (obj.has("blockReels")) blockReels = obj.getBoolean("blockReels")
            if (obj.has("blockShorts")) blockShorts = obj.getBoolean("blockShorts")
            if (obj.has("blockTikTok")) blockTikTok = obj.getBoolean("blockTikTok")
            if (obj.has("strictMode")) strictMode = obj.getBoolean("strictMode")

            if (obj.has("blockedApps")) {
                val arr: JSONArray = obj.getJSONArray("blockedApps")
                val pkgs = mutableSetOf<String>()
                for (i in 0 until arr.length()) {
                    val raw = arr.getString(i).trim()
                    val lower = raw.lowercase()
                    when (lower) {
                        "instagram" -> pkgs.add("com.instagram.android")
                        "youtube" -> pkgs.add("com.google.android.youtube")
                        "tiktok" -> {
                            pkgs.add("com.zhiliaoapp.musically")
                            pkgs.add("com.ss.android.ugc.trill")
                        }
                        "snapchat" -> pkgs.add("com.snapchat.android")
                        "x" -> pkgs.add("com.twitter.android")
                        "reddit" -> pkgs.add("com.reddit.frontpage")
                        else -> if (raw.contains(".") && !UsageStatsHelper.isAlwaysAllowedPackage(raw)) pkgs.add(raw)
                    }
                }
                blockedPackages = pkgs.filterNot { UsageStatsHelper.isAlwaysAllowedPackage(it) }.toSet()
            }

            if (obj.has("blockedSites")) {
                val arr: JSONArray = obj.getJSONArray("blockedSites")
                val sites = mutableSetOf<String>()
                for (i in 0 until arr.length()) {
                    sites.add(arr.getString(i).lowercase())
                }
                blockedDomains = sites
            }
        } catch (_: Exception) {
        }
    }
}
