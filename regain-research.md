# Regain App (`regainapp.ai`) — Complete Data & Focus Guard Blueprint

Collected on **December 31, 2026** from `https://regainapp.ai/` (all accessible pages, CSS stylesheet, and feature mockup screenshots) plus public Google Play / Apple App Store listings.

> **Important Note on Originality:** Use this document as product/feature/UX research for **Focus Guard**. All brand assets, copy, mascot, legal policies, and source code for Focus Guard must be original.

---

## 1. Site Map & Pages Collected

| Route | Title | HTTP | Notes |
| --- | --- | --- | --- |
| `/` | Regain — Study Timer for Focus | 200 | Main marketing landing page (Next.js static build) |
| `/about/` | About — Regain | 200 | Company vision & founder background |
| `/careers/` | Careers — Regain App | 200 | Values, benefits, and open engineering/video roles |
| `/support/` | Support — Regain App | 200 | Platform picker (iOS vs Android support) |
| `/support/ios/` | iOS Support — Regain App | 200 | Screen Time setup, how-to, billing, restore purchases, refunds |
| `/desktop/` | Download Regain | 200 | macOS, Windows, and Linux desktop downloads & APT repo |
| `/legal/privacy-policy/` | Privacy Policy — Regain | 200 | Android privacy policy (updated Dec 23, 2026) + ChatGPT/Claude integration |
| `/legal/privacy-policy-ios/` | Privacy Policy (iOS) — Regain App | 200 | iOS privacy policy (updated Oct 12, 2026) + exact SDK/tech stack disclosures |
| `/legal/terms-of-use/` | Terms of Use — Regain | 200 | Android terms (updated Nov 05, 2025) |
| `/legal/terms-of-use-ios/` | Terms of Use (iOS) — Regain App | 200 | iOS terms (updated Jun 30, 2026) |
| `/legal/refund-policy/` | Payment, Cancellations, and Refunds Policy | 200 | Exact INR subscription pricing & refund rules (updated Dec 04, 2025) |
| `/legal/cookie-policy/` | Cookie Policy — Regain | 200 | Website analytics cookies (`_ga`, Google Analytics) |

*Note: `/robots.txt`, `/sitemap.xml`, and `/pricing/` returned 404; `/features/` returned 403 (asset directory).*

---

## 2. Company, Identifiers & Contact Data

- **Company:** EPowerX Labs Private Limited (d/b/a Regain)
- **Address:** Plot No. 77, JBR Tech Park, 6th Rd, Whitefield, EPIP Zone, Bengaluru, Karnataka 560066, India
- **Founder Background:** Previously built *Where Is My Train* (#1 travel app on Indian Play Store, 250M+ downloads; had a team of 7 with 30M users when acquired by Google — Google's first product acquisition in India).
- **Mission:** Empower individuals to achieve their full potential in the digital-first, information-overload era by avoiding distractions and staying focused.
- **Core Product Values (from Careers page):**
  - Make something people want (depth of love over breadth of likes)
  - Leverage (small high-output team)
  - Quality of a feature > Quantity of features
  - Go-getters > Frustrated geniuses
  - Being humble
- **Platform Identifiers:**
  - Android Package: `ai.regainapp`
  - Apple App Store ID: `id6756349667`
  - iOS App Group: `group.ai.regainapp.shared`
- **Emails & Phone:**
  - Support: `help@regainapp.ai`
  - Billing/Refunds: `subscriptions@regainapp.ai`
  - Privacy: `privacy@regainapp.ai`
  - Careers: `careers@regainapp.ai`
  - Cookies: `nizam@regainapp.ai`
  - Phone: `+91 6362690964`

---

## 3. Marketing Landing Page Structure & Copy (`/`)

Exact section-by-section flow:

1. **Sticky Header:** Brand wordmark (`Regain`) + primary CTA button (`Get the app`).
2. **Hero Section:**
   - Headline: `No.1 Focus App for Students`
   - Store badges: `Download on the App Store` + `Get it on Google Play`
   - Trust laurels: `Trusted by 3M+ students` & `Rated 4.6 stars`
   - Background visual: dark starry night sky + mountain silhouette (`mountain-v5.png`, `stars-raster-v2.png`)
   - Meta description: *"Regain is the focus timer that helps you study more and scroll less — block distractions, study with friends, and make every hour count. Trusted by 3M+ students."*
3. **Target Audience Marquee:** `Loved by students preparing for` — **JEE, NEET, Boards, UPSC, CA, CAT, GATE** (each with custom icon/badge).
4. **Core Impact Section:**
   - Headline: `Block distracting apps. Students save 3+ hours a day`
   - Visual: Hand holding phone showing `"Instagram is Blocked"` with mascot; caption highlights screen time dropping from `4h 58m` to `1h 27m`.
5. **6 Core Feature Showcases:** (`Here’s how Regain helps you get your focus back`)
   1. **Strict Mode** — *"No way out until you're done"*
      - *"Start a session and Regain holds the line. You can't quit early or uninstall the app until your focus time ends."*
   2. **YouTube Study Mode** — *"Keep YouTube for learning"*
      - *"Choose the channels you study from. Everything else, including Shorts, stays blocked so a lecture never turns into an hour of scrolling."*
   3. **Website Blocking** — *"Browse with a purpose"*
      - *"Distracting sites and adult content stay closed while you focus. Open only the sites you actually study from."*
   4. **Pomodoro** — *"Focus in rounds, rest on time"*
      - *"Work in 25-minute rounds with short breaks built in. Regain tracks each round so you finish your session without burning out."*
   5. **Focus Groups** — *"Focus with friends"*
      - *"Turn focus time into friendly competition. Join a group, climb the leaderboard, and keep each other motivated to show up every day."*
   6. **Themes & Music** — *"Make focus feel good"*
      - *"Pick a theme that matches your mood and play science-backed focus sounds, from rain to lo-fi, right inside your session."*
6. **Creator Social Proof Strip:** *"You’ve probably heard of us already — Creators across India talk about Regain. Tap to watch."*
   - `@thetalesof_taraa` — 4.2M views (Instagram)
   - `@focuswithamrita` — 510K views (Instagram)
   - `@theprepphase` — 95K views (Instagram)
   - `@studywithawexyz` — 49K views (Instagram)
   - `@swatiify_` — 39K views (Instagram)
   - `@ghostsilk.archives` — 4.7K views (Instagram)
7. **Reviews Section:**
   - Headline: `Loved by 3M+ students`
   - Subhead: `4.6 ★ average across 136K reviews on Google Play`
   - 3 featured cards:
     - **Nida Warsi** (★★★★★): *"BRO WHO EVER MADE TS APP MWAHHHH cuss... thank you! It helped me study consistently for a whole month after a very long time. 🔥!!!!!!!!"*
     - **Akshat Rawat** (★★★★★): *"This is the best app I have ever seen. It helps me to stay focused on my studies and avoid scrolling, you should try it highly recommended for students."*
     - **Priyam** (★★★★★): *"I'm a NEET aspirant and this app really helps me. It's totally worth it for strict mode and distraction free study sessions."*
8. **FAQ Accordion (`Questions, answered`):**
   1. **Is Regain free?** Yes — core app is free (focus timer, app blocking, screen time insights). Regain Pro unlocks premium themes and additional strict-blocking options.
   2. **Which platforms does Regain support?** Android (Google Play) and iPhone (App Store) — plus Desktop (`/desktop/`).
   3. **What makes Strict Mode different from other blockers?** Can't end early or uninstall until the timer runs out.
   4. **Can I block just Reels and Shorts without blocking the whole app?** Yes — keep Instagram/YouTube usable for messages & search while blocking infinite-scroll feeds.
   5. **What are Focus Groups?** Study groups with friends or students preparing for the same exam, with shared leaderboards.
9. **Final CTA Banner:** `Ready to focus, and take back your time?` — `Free to download on iOS and Android` + dual store badges.
10. **Footer:** `A PRODUCT OF EPOWERX LABS PRIVATE LIMITED` + links: `About | Careers | Support | Contact | Privacy | Terms | Refunds | Cookies` + `© 2026 Regain`.

---

## 4. Complete Product Feature Inventory (App + Desktop + AI)

### A. Focus Timers
- **Countdown Timer:** Custom duration, subject tagging (e.g., `Study`, `Physics`, `Mathematics`).
- **Stopwatch Mode:** Open-ended focus session tracking.
- **Pomodoro Timer:** Configurable focus rounds (default `25:00`), short breaks, long breaks, visual round progress arc.
- **Session Management:** Rename/log past sessions, progress rings, daily goals, streaks.

### B. Blocking & Self-Control Engine
- **Strict Mode:** Pill indicator (`Strict Mode on`), locked stop button (`Stop Focus 🔒`), blocks early exit, settings tampering, and uninstall attempts until timer finishes.
- **Targeted Short-Form Feed Blocker:** Blocks Instagram Reels, YouTube Shorts, Snapchat/Facebook feeds while leaving core utility (DMs, search) accessible.
- **YouTube Study Mode:** 3 toggles shown in UI mockup:
  - `Block Shorts`
  - `Block homepage`
  - `Only study channel` (channel whitelist)
- **App Blocker & Daily App Limits:** Block selected apps during sessions or enforce daily usage caps with Strict Mode lock.
- **Website & Adult Content Blocker:** Cross-browser URL/domain blocking with custom block screen overlay (`This website is Blocked` + `<18` shield graphic).
- **Smart Schedules & Automation:** Time-based schedules (study hours, bedtime/night mode) and optional location-based triggers (e.g., auto-focus at library/work).

### C. Social & Gamification
- **Multiplayer Focus Rooms / Focus Groups:** Exam- or interest-based rooms (e.g., `Entrance Exam`).
- **Live Active Counter:** e.g., `520,203 focusing` badge with pulsing green dot.
- **Leaderboard UI:** Top-3 circular avatar podium with medal badges & cumulative hours (`23h 20m`, `19h 15m`, `16h 15m`), followed by ranked rows (`#4`, `#5`, `#6`, etc.) showing study durations in brand green.
- **Push Notifications:** Group activity/accountability reminders via FCM/APNs.

### D. Ambient Experience (Themes & Audio)
- **Focus Sound Picker** (with animated audio waveform visualizer):
  - `No Music`
  - `Lofi Beats`
  - `Deep Focus Ambience`
  - `White Noise`
  - `Space`
  - `Binaural`
- **Visual Themes:** Dynamic/immersive full-screen session backgrounds (e.g., green aurora theme on Pomodoro mockup).

### E. Screen Time Analytics & Insights
- Daily/weekly screen time per app
- Phone unlock count
- Productive vs. distracted time breakdown
- Daily goal progress & focus streak tracking

### F. AI Assistant Integration (MCP / Connected Assistant)
Discovered in Android Privacy Policy (§18):
- Optional connection to **ChatGPT or Claude** via Google account sign-in.
- Assistants can **read**: weekly per-app screen time, today's app usage times, phone unlock count, schedules, focus streak, daily goal, total focus time, Pro status, and focus group names/rank/active count (never other members' personal data).
- Assistants can **write**: add/edit/delete blocking schedules, or start a focus session.
- **Safety guardrails**: cannot stop an active session, edit a running schedule, or change other settings.
- Data summary retained max 2 days on server and deleted immediately on disconnect.

### G. Desktop Companion App (`/desktop/`)
- **Tagline:** *"Focus on your computer the way you do on your phone."*
- **Supported OS:**
  - **macOS:** macOS 14+ (Apple silicon & Intel)
  - **Windows:** Windows 10/11 (64-bit & ARM64)
  - **Linux:** Ubuntu 22.04+, Fedora 36+, Debian 12+ (x86-64 & ARM64) via `.AppImage`, `.deb`, and APT repository (`https://regainapp.ai/apt`).

---

## 5. Observed App UI Screens (from Feature Mockups)

1. **Strict Mode Timer Screen:** Pure dark gradient (`#050505` with subtle deep-green radial glow at top) → pill `🔒 Strict Mode on` → large circular thin-stroke progress ring with dot indicator, `Study ▾` selector, `Timer` label, bold `24:39` → mascot studying with book → wide pill white CTA button `Stop Focus 🔒`.
2. **YouTube Study Mode Screen:** Dark green-tinted header → red YouTube icon curved-arrow → green YouTube icon → heading `"Turn your Youtube into Study tool"` (`Study tool` in `#83d65c`) → 3 stacked dark rounded cards (`#171817`) with icon + label (`Block Shorts`, `Block homepage`, `Only study channel`).
3. **Website Blocked Overlay Screen:** Fake minimal browser bar (`*****.com`) → deep black background → mascot holding `UNDER 18` shield → `"This website is Blocked"`.
4. **Pomodoro Screen:** Full-bleed green aurora night photo background → arched 4-round dot connector at top (active round lit in `#83d65c`, smaller dots for short breaks) → translucent circular timer container with crisp white ring → `Pomodoro` + `25:00`.
5. **Focus Group Leaderboard Screen:** Dark green radial top glow → pill badge `● 520,203 focusing` → bold title `Entrance Exam` → triangular top-3 podium with illustrated avatars, gold/silver/bronze badges, and rounded hour pills → clean dark rows `#4 Ethan 16h`, `#5 Emily Lewis 13h 35m`, `#6 Olivia 10h`.
6. **Focus Music Picker Screen:** Dark subtle purple-tinted ambience glow → circular thumbnail list (`No Music`, `Lofi Beats`, `Deep Focus Ambience`, `White Noise`, `Space`, `Binaural`) → animated horizontal bar waveform directly beneath the active selection.

---

## 6. Design System & Tokens (from `regainapp.ai` CSS)

### Color Palette
| Token | Value | Role |
| --- | --- | --- |
| `--background` | `#050505` | Primary obsidian page background |
| `--surface` | `#171817` | Primary card / row surface |
| `--surface-high` | `#20211f` | Elevated card / active surface |
| `--surface-higher` | `#323332` | Highest elevation / modals |
| `--brand` | `#83d65c` | Primary accent (lime/leaf green) |
| `--brand-dark` | `#113601` | Deep green glow / tint |
| `--foreground` | `#fcfffa` | Crisp off-white primary text |
| `--cta` / `--cta-fg` | `#fcfffa` / `#0d0d0d` | High-contrast pill CTA button |
| `--muted` | `#888a87` | Secondary/caption text |
| `--color-amber-400` | `#fcbb00` | Star ratings / gold podium accent |
| `--line` / `--line-strong` | `#fcfffa14` / `#fcfffa24` | Hairline translucent borders |
| `--ghost` / `--ghost-hover` | `#fcfffa0f` / `#fcfffa1f` | Subtle ghost pills & buttons |

### Typography
- **Display / Headings:** `Clash Display` (Bold) — tight tracking (`-0.025em`), bold geometric presence.
- **Body / UI:** `Instrument Sans` (400 / 500 / 600 / 700).
- **Mono / Timers / Code:** `SFMono-Regular`, `Roboto Mono`, `Cascadia Code`, `monospace` with `tabular-nums`.

### Styling Characteristics
- Border radii: `--radius-lg` (`0.5rem`), `--radius-xl` (`0.75rem`), `--radius-2xl` (`1rem`), `--radius-3xl` (`1.5rem`), full pill buttons.
- Effects: Soft backdrop blur (`blur(8px)`), radial pointer/ambient glows (`--glow-radius: 240px`), deep drop shadows (`0 40px 80px #000c`).

---

## 7. Pricing & Monetization Model

| Tier | Billing | Price (INR, Play Store) | Approx USD | Notes |
| --- | --- | --- | --- | --- |
| **Free** | — | ₹0 | $0 | Core focus timer, stopwatch, basic app blocking, basic screen time insights |
| **Pro (Monthly)** | Auto-renew (30 days) | ₹199 *(promo ₹84–₹199)* | ~$2.99–$4.99 | Strict Mode extras, Pomodoro customizations, premium themes & focus music |
| **Pro (Annual)** | Auto-renew (365 days) | ₹999 *(promo ₹299–₹999)* | ~$19.99–$29.99 | Best-value yearly plan; no lifetime license offered |

- **Android refunds:** 24-hour window; reviewed & refunded within 7 days via Google Play / email.
- **iOS billing & refunds:** Managed strictly via Apple App Store + RevenueCat (`Restore Purchases`, refunds via `reportaproblem.apple.com`).

---

## 8. Technical Architecture Reference (for Building **Focus Guard**)

### Android Implementation
- **Blocking & Feed Detection:** `AccessibilityService` API (detect active foreground package, detect Instagram Reels / YouTube Shorts view nodes, read browser URL bar for website blocking, trigger overlay block screen).
- **Screen Time Tracking:** `UsageStatsManager` (`Usage Access` permission) + unlock broadcast receiver.
- **Overlay UI:** `SYSTEM_ALERT_WINDOW` (`Display over other apps`).
- **Strict Mode Lock:** Foreground service + boot receiver + Device Admin API / accessibility guard on Settings & uninstall confirmation dialogs (within Google Play policy compliance!).
- **Optional Location Schedules:** Geofencing (`ACCESS_FINE_LOCATION` / `ACCESS_BACKGROUND_LOCATION`).

### iOS Implementation
- **App & Website Blocking:** Apple Screen Time APIs (`FamilyControls`, `DeviceActivity`, `ManagedSettings`) storing opaque `ApplicationToken` / `WebDomainToken` inside an App Group container.
- **Local Persistence:** SQLite (`GRDB.swift` or SwiftData/Room) for focus sessions, schedules, streaks.
- **Subscriptions:** `RevenueCat` SDK + StoreKit 2 + `Restore Purchases`.
- **Auth (Optional):** Core features work offline without login; Sign in with Apple / Google optional for cross-device sync & leaderboards.

### Desktop Implementation (Mac / Windows / Linux)
- **Framework:** Tauri (Rust, lightweight) or Electron.
- **Blocking:** Hosts-file / local proxy / browser extension for websites + active process/window monitor to close or overlay distracting apps during focus sessions.

### Web App / Companion Dashboard (MVP-Friendly Option)
- **Stack:** Next.js / React + TypeScript + Tailwind CSS (matching Focus Guard's dark green `#050505` + `#83d65c` design system), Web Audio API synthesizer for **Lofi / White Noise / Space / Binaural / Rain** focus sounds, Pomodoro & Strict Mode timer with fullscreen lock + tab-visibility alerts, YouTube Study Mode embed whitelist, Focus Groups & Leaderboard backed by localStorage (or Supabase/Firebase), Screen Time & Focus Analytics charts, plus Focus Guard marketing landing page & Chrome/Edge extension for real website/Shorts/Reels blocking!

### Backend Services (When Scaling)
- Auth: Google OAuth + Sign in with Apple
- Realtime Focus Groups & Leaderboards: Firebase Firestore / Supabase / WebSockets
- Push Notifications: FCM + APNs
- Optional AI Assistant (MCP Server): OAuth-protected read/write tools for study stats & schedule management
