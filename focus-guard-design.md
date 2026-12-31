# Focus Guard — Complete Mobile App Design & Architecture Spec

**Tagline:** *Guard your focus. Own your time.*  
**Cost Model:** **100% Free Forever** — No subscriptions, no Pro tier, no ads, no payment SDKs, no hidden locks. Every single feature is unlocked for everyone from day one.  
**Privacy Model:** Offline-first & local-only by default. Optional sign-in only if you want Focus Groups / cross-device sync.

---

## 1. Brand Identity (Original — Distinct from Regain)

| Element | Focus Guard Spec |
| --- | --- |
| **App Name** | **Focus Guard** |
| **Brand Metaphor** | Calm nocturnal shield sentinel — protective, firm when locked, peaceful when studying |
| **Mascot / Icon** | Original **Shield-Lantern Guardian** (minimal geometric emerald shield with subtle glowing owl-like visor eyes, clean dark glass base) |
| **Voice & Tone** | Calm, encouraging, zero guilt-shaming, clear and direct |
| **Anti-Monetization Promise** | Zero paywall modals, zero "Upgrade to Pro" badges, zero trials, zero billing libraries |

---

## 2. Design System & Tokens

### Colors (Dark-First OLED Aesthetic)
| Token | Hex | Usage |
| --- | --- | --- |
| `--bg` | `#050705` | OLED true-dark canvas |
| `--bg-glow` | `radial-gradient(circle at 50% -10%, #143d18 0%, #050705 58%)` | Ambient emerald canopy glow on active screens |
| `--surface` | `#121613` | Cards, list rows, input containers |
| `--surface-elevated` | `#1b211c` | Active cards, bottom sheets, segmented controls |
| `--surface-high` | `#262e28` | Pressed states, secondary pills |
| `--brand` | `#7ce063` | Primary emerald accent (active rings, toggles, progress, streak fire) |
| `--brand-soft` | `rgba(124, 224, 99, 0.14)` | Accent pill backgrounds, focus highlights |
| `--brand-dark` | `#123614` | Deep emerald fills & glow anchors |
| `--text` | `#f7fcf6` | Primary crisp off-white text |
| `--text-muted` | `#8f9b90` | Secondary labels & metadata |
| `--text-subtle` | `#5d685f` | Hints, inactive icons, timestamps |
| `--cta-bg` | `#f7fcf6` | High-contrast primary pill button |
| `--cta-fg` | `#090d09` | Text/icon inside primary pill button |
| `--warn` | `#f5b82e` | Strict Mode lock indicator / streak gold / 1st place |
| `--danger` | `#ff5f56` | Blocked overlay warning / emergency exit warning |
| `--border` | `rgba(247, 252, 246, 0.08)` | Hairline borders |
| `--border-strong` | `rgba(247, 252, 246, 0.16)` | Active/focused borders |

### Typography
- **Display / Headings / Big Timers:** `Space Grotesk` or `Clash Display` (Bold, `-0.025em` tracking)
- **Body / UI Controls:** `Instrument Sans` / `Inter` / system UI (`400`, `500`, `600`, `700`)
- **Timer Readouts & Stats:** `tabular-nums` so digits never jitter while counting down

### Geometry & Motion
- **Border Radius:** Cards `20px`, Buttons/Pills `999px`, Bottom Sheet `28px`, App Icon `26%` squircle
- **Safe Areas:** Respect notch/Dynamic Island top inset and gesture bar bottom inset (`env(safe-area-inset-*)`)
- **Thumb Zone:** Primary Start/Stop CTA always sits in the bottom 25% of the screen (`min-height: 54px`)
- **Motion:** Spring transitions (`cubic-bezier(0.22, 1, 0.36, 1)`) for sheets/tabs; gentle breathing pulse on active Strict Mode ring; audio waveform bars synced to playback state.

---

## 3. Information Architecture (5-Tab Mobile Navigation)

```text
Bottom Tab Bar (5 tabs, frosted glass #0a0e0b/85% + hairline top border)
├── 1. Focus      (Home: Timer / Pomodoro / Stopwatch, Subject tag, Strict Mode, Themes & Sounds)
├── 2. Guard      (App Blocker, Reels & Shorts Blocker, YouTube Study Mode, Website Blocker, Schedules)
├── 3. Groups     (Study Rooms, Live Counter, Leaderboards, Create/Join Room with Invite Code)
├── 4. Stats      (Daily Screen Time, Focus vs Distracted, Unlocks, Weekly Chart, Streaks, Daily Goal)
└── 5. Settings   (Permissions Health, Strict Mode Rules, Themes, Backup/Export JSON, Privacy, About)
```

*During an **Active Strict Mode session**, the bottom tab bar hides to eliminate navigation distractions — only the timer, audio toggle, subtle shield pill, and locked stop button remain.*

---

## 4. Complete Screen-by-Screen Design (10 Screens)

### Screen 1 — Onboarding & Goal Setup (First Launch Only)
- **Step 1:** Welcome hero — Focus Guard emblem, *"Guard your focus. 100% free forever."* + privacy badge (*"No account needed. No ads. No subscriptions."*).
- **Step 2:** Select primary goal chips: `JEE / NEET`, `University / Exams`, `Boards`, `Deep Work`, `Stop Doomscrolling`, `Coding`.
- **Step 3:** Daily Focus Goal slider (`1h` to `10h`, default `4h`) + pick top 3 distracting apps to guard.
- **Step 4:** Guided Permission Health Checklist (platform-specific):
  - **Android:** Usage Access, Accessibility Service (for Reels/Shorts/URL detection), Display Over Other Apps, Battery Optimization Exempt, Notifications, Optional Device Admin (uninstall guard).
  - **iOS:** Apple Screen Time (`FamilyControls`), Notifications.
- Each permission card shows a live green `✓ Granted` or amber `Enable` pill + plain-English privacy explanation (*"Processed strictly on your phone — never uploaded"*).

### Screen 2 — Focus Home (Default Tab)
- **Top bar:** Streak pill (`🔥 12d`) on left; **Themes** icon & **Sounds** icon buttons on right.
- **Mode Segmented Control:** `Timer` | `Pomodoro` | `Stopwatch`
- **Subject Tag Pill:** `Study ▾` (opens bottom sheet with customizable tags: Study, Physics, Maths, Coding, Reading, Writing, Exam Prep + add custom).
- **Center Hero:** Large circular progress ring (`260px` diameter) with thin `3px` stroke, luminous emerald arc, glowing endpoint dot, and bold `tabular-nums` clock (`25:00`, `45:00`, `60:00` quick presets below).
- **Strict Mode Toggle Card:** Shield icon + `Strict Mode` + concise caption (`Locks exit & uninstall until timer ends`) + emerald toggle switch.
- **Quick Guard Summary Pill:** Shows what's protected (`4 apps • Shorts • 12 sites`) — tapping jumps to Guard tab.
- **Primary Bottom CTA:** High-contrast white pill button `Start Focus` (with play icon).

### Screen 3 — Active Focus Session (Strict Mode On)
- **Full-screen dark emerald radial canvas** (bottom nav hidden).
- **Top status pill:** `🔒 Strict Mode ON` (amber lock tint).
- **Center ring:** Live ticking circular countdown (`24:39`), subject label (`Study`), subtle breathing shield glow.
- **Mascot / Sentinel area:** Calm Focus Guard shield character in "study/watchful" state.
- **Mini audio bar:** Compact pill showing current sound (e.g., `Lofi Beats` + animated waveform + play/mute + picker trigger).
- **Locked Stop Button:** White pill `Stop Focus 🔒`
  - **When Strict Mode is OFF:** Tapping asks quick confirmation (`End session?` → `Keep Going` / `End`).
  - **When Strict Mode is ON:** Tapping opens a calm lock sheet: *"Strict Mode is holding the line. Remaining: 24:39."*
    - **Safety design (solving Regain users' #1 complaint!):** Optional **Emergency Break** toggle configured *before* the session starts (e.g., disabled by default for hard lock, OR allowed once per session with a 60-second cool-down / typing challenge / 5-minute max break so users never accidentally lock themselves out during a real emergency like calling family!). Phone dialer, SMS, and emergency apps are **always whitelisted**.

### Screen 4 — Pomodoro Theme Mode (Full-Bleed Aurora / Ambient)
- Full-bleed atmospheric wallpaper (selectable free themes: `Aurora Forest`, `Midnight Obsidian`, `Rain Window`, `Deep Space`, `Warm Library`).
- Top arched **4-round progress tracker** (4 larger round nodes for focus blocks connected by 3 smaller break nodes; active node glowing `#7ce063`).
- Translucent glass timer circle (`Pomodoro` / `Short Break` / `Long Break`, bold `25:00`).
- Configurable intervals (e.g., `25/5/15`, `50/10/20`, or custom) — **all free**.
- Session round auto-advances with gentle chime + haptic pulse.

### Screen 5 — Focus Sounds Bottom Sheet (Free Built-In Library)
- All tracks free & playable offline:
  1. `No Music`
  2. `Lofi Beats` (warm mellow chord loop / soft pulse)
  3. `Deep Focus Ambience` (drone + air texture)
  4. `White / Brown Noise` (smooth procedural noise)
  5. `Space` (subtle cosmic sub-pad)
  6. `Binaural 40Hz` (headphones focus tone)
  7. `Rain` (gentle filtered rainfall)
- Selected item shows **live animated bar waveform** + individual volume slider + sleep/fade-out option.

### Screen 6 — Guard Hub (`Block` Tab)
Structured in clean dark cards (`#121613`):
1. **App Blocker** — App list picker with toggle switches + per-app daily usage limit (e.g., `Instagram: 30m/day`), optional `Lock limit in Strict Mode`.
2. **Short-Form Feed Blocker** *(Signature Feature)*:
   - `Block Instagram Reels` (keeps DMs & search usable)
   - `Block YouTube Shorts` (keeps videos & search usable)
   - `Block TikTok / Snapchat Spotlight / Facebook Reels`
3. **YouTube Study Mode Card** — Visual arrow `YouTube → Study Tool`:
   - Toggle: `Block Shorts`
   - Toggle: `Block Homepage Feed`
   - Toggle: `Block Comments & Recommendations`
   - Toggle: `Only Study Channels` → Manage Whitelisted Channels list (e.g., Physics Wallah, Khan Academy, MIT OCW, 3Blue1Brown, FreeCodeCamp + add any channel handle/URL).
4. **Website & Adult Content Blocker**:
   - Toggle: `Block Adult Content (18+ Filter)`
   - Toggle: `Block Social Web Sites`
   - Custom Blocked Domains list (`reddit.com`, `x.com`, `twitch.tv`, `+ Add domain`)
   - Custom Allowed Study Sites whitelist (`wikipedia.org`, `scholar.google.com`, `+ Add site`)
5. **Auto Schedules**:
   - Pre-built templates: `Morning Study (6:00–9:00)`, `Deep Work (10:00–13:00)`, `Sleep Guard (23:00–6:00)`
   - Day-of-week pills (`M T W T F S S`), time range, assigned block profile, optional Strict Lock.
   - Optional Location Trigger (*"Auto-lock when arriving at Library/College"* — Android geofencing).

### Screen 7 — System Block Overlay (Appears Over Blocked App/Site)
- Instant full-screen dark OLED shield (`#050705`) when opening a blocked app, Reel, Short, or website.
- Focus Guard shield mascot holding a calm stop/shield gesture (or `18+` badge for adult sites).
- Clear headline: **`Instagram is Guarded`** / **`Reels Blocked`** / **`This Website is Blocked`**
- Subline showing context: `Focus session ends in 18:42` or `Daily limit reached (30m / 30m)`.
- Action buttons:
  - Primary pill: **`Back to Focus`** (returns straight to Focus Guard timer)
  - Subtle secondary link: `Open DMs only` (only shown when Feed-Only mode is active and user tapped Reels!)
- Shows today's saved-time micro-stat: *"You've resisted 7 distractions today."*

### Screen 8 — Focus Groups & Leaderboards (`Groups` Tab)
- Optional local-only fallback (no login required to use app; nickname + emoji avatar unlocks groups when backend is connected).
- Top live pill: `● 1,248 focusing now` (emerald pulsing dot).
- Room switcher pills: `Entrance Exams`, `JEE/NEET`, `University`, `Coding`, `UPSC`, `Friends`.
- **Create / Join Private Group:** 6-character invite code so classmates can study together for free.
- **Top-3 Podium:** Circular avatars with gold/silver/bronze shield badges and hour pills (`23h 20m`, `19h 15m`, `16h 15m`).
- **Ranked List:** `#4`–`#50` with highlighted row for `"You"` + subtle `🟢 Focusing` dot next to active members.
- Tabs: `Today` | `This Week` | `Streak`.

### Screen 9 — Screen Time Insights & Stats (`Stats` Tab)
- **Hero Summary Card:**
  - `Focus Today` (`3h 45m` / `4h` daily goal ring)
  - `Distractions Blocked` (`14`)
  - `Screen Time Saved` (`~2h 10m` vs baseline)
- **Quick Metric Pills:** `🔥 12-day Streak` | `🔓 28 Unlocks` | `✓ 6 Sessions`
- **Weekly Bar Chart:** Mon–Sun comparing **Focused Time** (`#7ce063`) vs **Distracting App Time** (`#384039`).
- **Subject Breakdown:** Horizontal progress bars (`Physics 45%`, `Maths 30%`, `Revision 25%`).
- **Top App Usage List:** App icon + name + today's time + quick `Limit` pill.
- **Recent Session Log:** Rename, tag, or delete past sessions.

### Screen 10 — Settings, Privacy & Data Control (`Settings` Tab)
- **Permissions Health Check:** Green/Amber status for every required OS permission with 1-tap fix link.
- **Emergency Whitelist:** Phone, Messages, Contacts, Maps, Calendar, and user-chosen essential apps (always unblocked).
- **Strict Mode Preferences:** Uninstall protection toggle, cooldown challenge type (`None — Hard Lock`, `60s Wait`, `Type Phrase`), allow emergency phone calls (always ON).
- **Appearance:** 5 free full-screen focus themes + OLED pure black toggle + haptics toggle.
- **Data Portability (100% Yours):** `Export All Data (JSON)`, `Import Backup`, `Reset Stats`.
- **Zero-Cost Guarantee:** Transparent page explaining Focus Guard is free forever, offline-first, and collects zero personal data for sale or ads.

---

## 5. Free Native Build & Install Blueprint (No App Store Fees!)

> **Important Technical Truth:** A website or PWA **cannot** block other apps like Instagram or YouTube Shorts on Android/iOS due to OS security sandboxes. To get **true app/Reels/Shorts/uninstall blocking** directly on your phone for **$0**, follow the native path below:

### Option A — Android Native APK (Recommended — 100% Free, Zero Fees!)
- **Tech Stack:** Kotlin + Jetpack Compose + Material 3 + Room (local SQLite) + AndroidX WorkManager + Foreground Service + MediaPlayer/ExoPlayer.
- **Core System APIs:**
  1. `UsageStatsManager` → Per-app screen time, daily limits, unlock events (`ACTION_USER_PRESENT`).
  2. `AccessibilityService` → Real-time detection of foreground package name, Instagram Reels / YouTube Shorts / YouTube homepage node IDs, and browser URL bars (Chrome, Brave, Firefox, Edge).
  3. `WindowManager` (`SYSTEM_ALERT_WINDOW`) → Instant Focus Guard overlay blocking screen.
  4. `DevicePolicyManager` (optional Device Admin) → Blocks uninstall during active Strict Mode (user explicitly enables & disables cleanly).
  5. `AlarmManager` / `WorkManager` → Accurate schedule triggers & midnight daily-limit resets.
  6. `GeofencingClient` (optional) → Location-based auto-focus schedules.
- **How to install free:** Build debug/release `.apk` in Android Studio (free) → transfer via USB or GitHub Releases → enable *"Install unknown apps"* → install directly on your Android phone. **$0 forever.**

### Option B — iOS Native App (Apple Screen Time APIs)
- **Tech Stack:** Swift + SwiftUI + GRDB.swift (SQLite) + `FamilyControls` + `DeviceActivity` + `ManagedSettings` (opaque tokens stored in App Group).
- **Honest Limitation on iOS:**
  - Apple allows free sideloading via Xcode for personal use (7-day re-sign cycle), OR requires a paid Apple Developer account ($99/yr) for TestFlight/App Store and Apple's `FamilyControls` entitlement approval.
  - Apple's Screen Time API **blocks entire apps & web domains**, not fine-grained sub-feeds like *only* Instagram Reels inside the native Instagram app (Safari content blocker extensions can hide Shorts/Reels on web!).
- **Recommended zero-cost workaround for iPhone:** Use the installable **Focus Guard PWA** for timer/Pomodoro/sounds/stats/tracking + Safari Focus Guard content blocker for Shorts/Reels/distracting sites.

### Option C — Instant Installable PWA (Works Today on Android & iPhone)
Built in `./focus-guard-app/` so you can **preview the full design right now** and **install it on your phone home screen immediately** with zero SDK setup:
- Full dark OLED design matching this spec
- Working Countdown Timer, Pomodoro (with 4-round aurora dot tracker), Stopwatch
- Working Strict Mode lock (with optional emergency unlock countdown challenge)
- Built-in Web Audio synthesizer (no external MP3s needed!): `Lofi Beats`, `Deep Focus Ambience`, `White Noise`, `Brown Noise`, `Rain`, `Space`, `Binaural 40Hz`
- Interactive **Guard Hub** (App Blocker toggles, Reels/Shorts toggles, YouTube Study Mode + channel whitelist, Website Blocker + custom domains, Auto Schedules) + live **Blocked Screen Preview**
- Interactive **Focus Groups & Leaderboard** (switch rooms, create/join room code)
- Interactive **Stats Dashboard** (live tracked sessions persisted in `localStorage`, weekly chart, subject breakdown, streak counter, JSON export)
- PWA `manifest.json` + `sw.js` service worker + original generated app icon for offline Home Screen installation!

---

## 6. Improvements Over Regain (Lessons from User Reviews)

1. **Everything Unlocked Free:** Users' #1 complaint about Regain was locking Strict Mode, Pomodoro customizations, and themes behind Pro paywalls. Focus Guard makes **100% free**.
2. **Safe Strict Mode:** Users' #2 complaint was getting accidentally trapped in a multi-hour Strict Mode lock. Focus Guard keeps **Emergency Calls/SMS always whitelisted** and offers an optional pre-configured safety cooldown/phrase exit.
3. **True Data Ownership:** Offline-first local SQLite/JSON with 1-tap backup export and no mandatory accounts or ad-measurement SDKs.
