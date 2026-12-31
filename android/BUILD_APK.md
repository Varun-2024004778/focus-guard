# Build Focus Guard Offline Android APK ($0 — No Database Needed)

Everything in `android/` runs **100% offline on your phone** — no backend server, no cloud database, no subscriptions, and no Google Play fees.

## What's Inside
- **Offline UI:** Your full Focus Guard mobile app (`assets/www/`) stored locally inside the APK.
- **Real Phone App Usage Tracking:** `UsageStatsHelper.kt` reads actual daily app usage from Android's `UsageStatsManager`.
- **Real App, Reels, Shorts & Website Blocker:** `FocusAccessibilityService.kt` + `BlockActivity.kt` detects Instagram Reels, YouTube Shorts, blocked apps, and blocked domains during focus sessions.
- **30-Day Study Record:** Saved locally on your phone (`localStorage` + `SharedPreferences`).

## Build Your `.apk` in 3 Minutes (Free)
1. Install **Android Studio** (free) on Windows.
2. Open the **`android/`** folder in Android Studio (`File → Open → c:\Users\smdsa\Documents\facus guard\android`).
3. Wait ~1–2 minutes for Gradle sync to finish.
4. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. When it finishes, click **locate** — copy `app-debug.apk` to your phone (USB or WhatsApp/Drive) and tap to install (*Allow from this source*).

## First-Time Permissions on Your Phone
In **Settings → Android System Blocker**, grant:
1. **Usage Access** (so Focus Guard tracks your real phone app usage & tells you what's distracting)
2. **Accessibility Service** → *Focus Guard Blocker* (so it blocks Instagram Reels, YouTube Shorts, and distracting apps/sites)
3. **Display over other apps** (if prompted on some Android skins)
