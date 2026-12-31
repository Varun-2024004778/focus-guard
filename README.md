# Focus Guard

100% free-forever study timer, Pomodoro, Strict Mode, YouTube Study Mode, focus sounds, study groups, and screen-time tracker — with **separated Frontend & Backend**.

## Folder Structure
```text
├── backend/              # Standalone Node.js REST API (port 4000, zero npm deps!)
│   ├── src/
│   │   ├── server.js     # HTTP server + CORS + JSON body parser
│   │   ├── routes.js     # All /api/* endpoints
│   │   ├── db.js         # Persistent atomic JSON datastore (backend/data/db.json)
│   │   └── validators.js # Input validation & sanitization
│   ├── tests/api.test.js # Backend unit test suite
│   ├── package.json
│   └── README.md
├── frontend/             # Installable mobile PWA (HTML/CSS/JS + offline sounds)
│   ├── index.html
│   ├── styles.css
│   ├── config.js         # Configurable API base URL
│   ├── api.js            # REST API client (with offline fallback)
│   ├── app.js            # UI, timers, audio engine & API sync
│   ├── manifest.json     # PWA manifest for mobile Home Screen install
│   ├── sw.js             # Offline service worker
│   └── assets/           # Original Focus Guard icon & mascot
├── focus-guard-design.md # Full mobile UX/UI spec + native Android/iOS blueprint
└── regain-research.md    # Research collected from regainapp.ai
```

## Quick Start (2 Terminals)

**Terminal 1 — Start Backend API:**
```powershell
cd backend
npm start
# Health check: http://localhost:4000/api/health
```

**Terminal 2 — Serve Frontend PWA:**
```powershell
cd frontend
npx serve -l 3000
# Open http://localhost:3000 on PC
# Or open http://<YOUR-PC-WIFI-IP>:3000 on your mobile phone!
```

## Test Backend
```powershell
cd backend
npm test
```

## Install on Your Mobile
1. Open the frontend URL on Chrome (Android) or Safari (iOS).
2. Tap **Add to Home Screen** (or **Install app**).
3. In **Settings → API Server URL**, point your phone to `http://<YOUR-PC-WIFI-IP>:4000/api` (or any free cloud host where you deploy `backend/`).
