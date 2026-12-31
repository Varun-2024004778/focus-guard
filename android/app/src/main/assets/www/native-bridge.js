/* Focus Guard Native Android Bridge (runs only inside the Android APK WebView) */
(function () {
  const N = window.FocusGuardNative;
  if (!N || !N.isNativeAndroid || !N.isNativeAndroid()) return;

  function syncRulesFromCache() {
    try {
      const raw = localStorage.getItem('focus_guard_cache_v2');
      if (!raw) return;
      const s = JSON.parse(raw);
      const blockedApps = (s.apps || []).filter((a) => a.blocked).map((a) => a.id);
      N.syncGuardRules(
        JSON.stringify({
          blockReels: Boolean(s.guards && s.guards.blockReels),
          blockShorts: Boolean(s.guards && s.guards.blockShorts),
          blockTikTok: Boolean(s.guards && s.guards.blockTikTok),
          strictMode: Boolean(s.strictMode),
          blockedApps,
          blockedSites: s.blockedSites || []
        })
      );
    } catch {}
  }

  window.addEventListener('DOMContentLoaded', () => {
    syncRulesFromCache();

    // Update Settings badge & permission actions inside APK
    const syncPill = document.getElementById('settingsSyncPill');
    if (syncPill) {
      syncPill.textContent = 'Offline APK';
      syncPill.style.color = 'var(--brand)';
      syncPill.style.background = 'var(--brand-soft)';
    }

    const startBtn = document.getElementById('startFocusBtn');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        try {
          const raw = localStorage.getItem('focus_guard_cache_v2');
          const s = raw ? JSON.parse(raw) : {};
          syncRulesFromCache();
          N.startFocusService(s.subject || 'Study', Boolean(s.strictMode), Number(s.timerMinutes) || 25);
        } catch {}
      });
    }

    const stopBtn = document.getElementById('stopFocusBtn');
    if (stopBtn) {
      stopBtn.addEventListener('click', () => {
        setTimeout(() => {
          const active = document.getElementById('activeOverlay');
          if (active && !active.classList.contains('open')) {
            try { N.stopFocusService(); } catch {}
          }
        }, 400);
      });
    }

    // Periodically sync guard toggles and pull real Android UsageStatsManager data
    setInterval(() => {
      syncRulesFromCache();
      try {
        if (N.hasUsagePermission()) {
          const payload = JSON.parse(N.getTodayUsageJson());
          if (payload && payload.permissionGranted && Array.isArray(payload.apps) && payload.apps.length) {
            const raw = localStorage.getItem('focus_guard_cache_v2');
            if (raw) {
              const s = JSON.parse(raw);
              s.apps = payload.apps.map((na) => {
                const prev = (s.apps || []).find((x) => x.id === na.id);
                return { ...na, blocked: prev ? prev.blocked : na.category === 'distracting', limit: prev ? prev.limit : na.limit };
              });
              localStorage.setItem('focus_guard_cache_v2', JSON.stringify(s));
            }
          }
        }
      } catch {}
    }, 5000);

    // Wire Settings -> Android System Blocker row to open real OS permissions
    const permRows = document.querySelectorAll('#screen-settings .card-title');
    permRows.forEach((el) => {
      if (el.textContent.includes('Android System Blocker')) {
        const badge = el.parentElement.parentElement.querySelector('span');
        if (badge) {
          badge.style.cursor = 'pointer';
          badge.textContent = N.hasUsagePermission() ? 'Permissions ✓' : 'Grant Access ›';
          badge.onclick = () => {
            if (!N.hasUsagePermission()) N.openUsageSettings();
            else N.openAccessibilitySettings();
          };
        }
      }
    });
  });
})();
