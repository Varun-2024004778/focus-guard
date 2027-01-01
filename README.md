# Focus Guard

Android-first study timer, Pomodoro, Stopwatch, Strict Mode, real-time phone usage tracker, and app/Reels/Shorts blocker — with an offline **Android APK** (`focus-guard.apk`), a **web frontend** (`frontend/`), a zero-dependency **Node.js backend** (`backend/`), and **Vercel** deployment support.

## Key Features
- **Focus Modes:** Timer (presets + custom 5m–240m duration), 4-round Pomodoro, and Stopwatch with a customizable **Daily Focus Goal**.
- **Real Android Blocker (`android/`):** Blocks selected installed apps (**+ Choose Apps**), Instagram Reels, YouTube Shorts, and distracting domains **only while a focus session is active**.
- **Floating Timer Popup:** Shows a draggable `MM:SS · Subject` overlay while a session is running, and stops automatically when the session ends or the app is closed from Recents.
- **Always Allowed Safety:** Phone Calls, SMS, Maps, and UPI/payment/banking apps & pages (PhonePe, Google Pay, Paytm, BHIM, SBI YONO, etc.) are never blocked.
- **Real-Time Stats & Top 5 Distracting Apps:** Tracks streaks, focus hours, 30-day study record, and your **Top 5 Distracting Apps** from real `UsageStatsManager` data.

## Folder Structure
```text
├── android/                  # Native Android project (Kotlin + WebView, builds focus-guard.apk)
│   ├── app/src/main/java/    # FocusAccessibilityService, FocusTimerService, UsageStatsHelper, etc.
│   ├── app/src/main/assets/www/
│   └── BUILD_APK.md          # Android Studio / Gradle APK build guide
├── api/
│   └── [...path].js          # Vercel Serverless Function adapter for /api/*
├── backend/                  # Standalone Node.js REST API (port 4000, zero npm deps)
│   ├── src/                  # server.js, routes.js, db.js, validators.js
│   ├── tests/api.test.js     # Backend API unit test suite
│   └── package.json
├── frontend/                 # Web frontend + focus-guard.apk download page (port 3000)
│   ├── index.html
│   ├── styles.css
│   ├── config.js
│   ├── api.js
│   ├── app.js
│   ├── dev-server.js         # Local dev server (serves /focus-guard.apk from latest debug build)
│   ├── focus-guard.apk       # Latest APK copy for static hosting / Vercel download
│   ├── sw.js
│   └── assets/
├── vercel.json               # Vercel outputDirectory ("frontend") + APK download headers
└── README.md
```

## Build the Android APK (`focus-guard.apk`)
1. From `android/`, run:
   ```powershell
   cd android
   .\gradlew.bat assembleDebug
   ```
   *(Or open `android/` in Android Studio and use **Build → Build Bundle(s) / APK(s) → Build APK(s)**.)*
2. Output APK: `android/app/build/outputs/apk/debug/focus-guard.apk`.
3. Install on your Android phone and grant **Accessibility Service**, **Usage Access**, and **Display over other apps** under **Settings → Android System Blocker**.

## Run Locally (Backend + Frontend)

**Terminal 1 — Start Backend API (`port 4000`):**
```powershell
cd backend
npm start
# Health check: http://localhost:4000/api/health
```

**Terminal 2 — Start Frontend (`port 3000`):**
```powershell
cd frontend
node dev-server.js
# Open http://localhost:3000
```

## Test Backend
```powershell
cd backend
npm test
```

## Deploy on Vercel
- `vercel.json` serves `frontend/` as the static root, routes `/api/*` through `api/[...path].js`, and configures `/focus-guard.apk` download headers.
- Push to GitHub and import into Vercel (Framework Preset: **Other**), or run `npx vercel --prod` from the project root.
- If you rebuild `android/app/build/outputs/apk/debug/focus-guard.apk`, copy it to `frontend/focus-guard.apk` before deploying to Vercel so the hosted **Download** button serves the new build.
