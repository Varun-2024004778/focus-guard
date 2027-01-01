/* Focus Guard Native Android Bridge (runs only inside the Android APK WebView) */
(function () {
  const N = window.FocusGuardNative;
  if (!N || !N.isNativeAndroid || !N.isNativeAndroid()) return;

  const STORAGE_KEY = 'focus_guard_cache_v2';

  const DEFAULT_PKG_BY_SHORT = {
    instagram: 'com.instagram.android',
    youtube: 'com.google.android.youtube',
    tiktok: 'com.zhiliaoapp.musically',
    snapchat: 'com.snapchat.android',
    x: 'com.twitter.android',
    reddit: 'com.reddit.frontpage',
    whatsapp: 'com.whatsapp'
  };

  function getCache() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setCache(obj) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    } catch {}
  }

  function syncRulesFromCache() {
    try {
      const s = getCache();
      if (!s) return;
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

  function mergeUsageIntoCache() {
    try {
      if (!N.hasUsagePermission()) return;
      const payload = JSON.parse(N.getTodayUsageJson());
      if (!payload || !payload.permissionGranted || !Array.isArray(payload.apps)) return;
      const s = getCache();
      if (!s) return;

      const existing = Array.isArray(s.apps) ? [...s.apps] : [];
      const prevByPkg = new Map();
      existing.forEach((a) => {
        const key = DEFAULT_PKG_BY_SHORT[a.id] || a.id;
        prevByPkg.set(key, a);
      });

      const nextApps = [];
      const seenPkgs = new Set();

      payload.apps.forEach((na) => {
        seenPkgs.add(na.id);
        const prev = prevByPkg.get(na.id);
        const safe = Boolean(na.alwaysAllowed);
        nextApps.push({
          ...na,
          icon: na.category === 'distracting' ? '📱' : na.category === 'mixed' ? '🌐' : '📘',
          blocked: safe ? false : (prev ? Boolean(prev.blocked) : false),
          limit: prev && prev.limit ? prev.limit : na.limit,
          category: safe ? 'productive' : (prev && prev.category ? prev.category : na.category)
        });
      });

      // Keep apps explicitly blocked by the user via + Choose Apps even if 0m used today
      existing.forEach((a) => {
        const key = DEFAULT_PKG_BY_SHORT[a.id] || a.id;
        if (!seenPkgs.has(key) && a.blocked && !a.alwaysAllowed && key.includes('.')) {
          seenPkgs.add(key);
          nextApps.push({ ...a, id: key, used: 0, opens: 0 });
        }
      });

      if (nextApps.length > 0) {
        s.apps = nextApps;
      }
      if (N.getBlockedCount) {
        s.blockedCount = N.getBlockedCount();
      }
      s.phoneUnlocks = s.apps.reduce((sum, a) => sum + (Number(a.opens) || 0), 0);
      setCache(s);
      window.dispatchEvent(new CustomEvent('fg:usage-updated'));
    } catch {}
  }

  function openInstalledAppsPicker() {
    const sheet = document.getElementById('sheetContent');
    const backdrop = document.getElementById('sheetBackdrop');
    if (!sheet || !backdrop) return;

    let installed = [];
    try {
      installed = JSON.parse(N.getInstalledAppsJson() || '[]');
    } catch {}

    const s = getCache() || { apps: [] };
    const blockedSet = new Set(
      (s.apps || [])
        .filter((a) => a.blocked)
        .map((a) => DEFAULT_PKG_BY_SHORT[a.id] || a.id)
    );

    const renderList = (query) => {
      const q = (query || '').trim().toLowerCase();
      const filtered = installed.filter(
        (a) => !q || a.name.toLowerCase().includes(q) || a.id.toLowerCase().includes(q)
      );
      const container = document.getElementById('nativeAppPickerList');
      if (!container) return;
      container.innerHTML = filtered.length
        ? filtered
            .map(
              (a) => `
          <div class="card-row" style="padding:10px 0;border-bottom:1px solid var(--border);">
            <div style="min-width:0;padding-right:10px;">
              <p class="card-title" style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${a.name.replace(/</g, '&lt;')}</p>
              <p class="card-sub" style="font-size:11px;margin:2px 0 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${a.id}</p>
            </div>
            <button class="switch ${blockedSet.has(a.id) ? 'on' : ''}" data-pick-pkg="${a.id}" data-pick-name="${a.name.replace(/"/g, '&quot;')}" data-pick-cat="${a.category}"></button>
          </div>`
            )
            .join('')
        : '<p class="card-sub">No matching apps found.</p>';

      container.querySelectorAll('[data-pick-pkg]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const pkg = btn.dataset.pickPkg;
          const name = btn.dataset.pickName || pkg;
          const cat = btn.dataset.pickCat || 'distracting';
          const isNowBlocked = !blockedSet.has(pkg);
          if (isNowBlocked) blockedSet.add(pkg);
          else blockedSet.delete(pkg);
          btn.classList.toggle('on', isNowBlocked);

          const cur = getCache() || { apps: [] };
          cur.apps = Array.isArray(cur.apps) ? cur.apps : [];
          let target = cur.apps.find((x) => (DEFAULT_PKG_BY_SHORT[x.id] || x.id) === pkg);
          if (target) {
            target.id = pkg;
            target.name = name;
            target.blocked = isNowBlocked;
          } else {
            cur.apps.unshift({
              id: pkg,
              name,
              icon: cat === 'distracting' ? '📱' : cat === 'mixed' ? '🌐' : '📘',
              category: cat,
              blocked: isNowBlocked,
              limit: cat === 'productive' ? 180 : 30,
              used: 0,
              opens: 0,
              domain: `${pkg}.app`
            });
          }
          setCache(cur);
          syncRulesFromCache();
          window.dispatchEvent(new CustomEvent('fg:apps-updated'));
        });
      });
    };

    sheet.innerHTML = `
      <div class="sheet-handle"></div>
      <div class="sheet-header">
        <h3>Choose Apps to Block</h3>
        <button class="btn-sm" id="nativePickerDoneBtn">Done</button>
      </div>
      <input class="input-field" id="nativeAppSearch" placeholder="Search installed apps..." style="margin-bottom:10px;" />
      <div id="nativeAppPickerList" style="max-height:52vh;overflow-y:auto;"></div>
    `;

    backdrop.classList.add('open');
    renderList('');

    document.getElementById('nativeAppSearch').addEventListener('input', (e) => renderList(e.target.value));
    document.getElementById('nativePickerDoneBtn').addEventListener('click', () => {
      backdrop.classList.remove('open');
      window.dispatchEvent(new CustomEvent('fg:apps-updated'));
    });
  }

  function updatePermissionBadges() {
    const hasUsage = N.hasUsagePermission();
    const hasAccess = N.isAccessibilityEnabled ? N.isAccessibilityEnabled() : true;
    const hasOverlay = N.hasOverlayPermission ? N.hasOverlayPermission() : true;

    const permRows = document.querySelectorAll('#screen-settings .card-title');
    permRows.forEach((el) => {
      if (el.textContent.includes('Android System Blocker')) {
        const card = el.parentElement.parentElement;
        const badge = card.querySelector('span');
        const sub = card.querySelector('.card-sub');
        if (sub) {
          sub.textContent = `Accessibility: ${hasAccess ? 'ON' : 'OFF'} · Usage: ${hasUsage ? 'ON' : 'OFF'} · Overlay: ${hasOverlay ? 'ON' : 'OFF'}`;
        }
        if (badge) {
          badge.style.cursor = 'pointer';
          if (hasAccess && hasUsage && hasOverlay) {
            badge.textContent = 'All Ready ✓';
            badge.style.color = 'var(--brand)';
          } else if (!hasAccess) {
            badge.textContent = 'Enable Blocker ›';
            badge.style.color = 'var(--warn)';
          } else if (!hasUsage) {
            badge.textContent = 'Grant Usage ›';
            badge.style.color = 'var(--warn)';
          } else {
            badge.textContent = 'Allow Overlay ›';
            badge.style.color = 'var(--warn)';
          }
          badge.onclick = () => {
            if (!hasAccess) N.openAccessibilitySettings();
            else if (!hasUsage) N.openUsageSettings();
            else if (!hasOverlay) N.openOverlaySettings();
            else N.openAccessibilitySettings();
          };
        }
      }
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    // Hide the simulated web status bar inside the native Android APK so it uses the phone's real status bar
    const fakeBar = document.querySelector('.app-status-bar');
    if (fakeBar) fakeBar.style.display = 'none';
    const fakeNotch = document.querySelector('.phone-notch');
    if (fakeNotch) fakeNotch.style.display = 'none';
    const viewport = document.getElementById('viewport');
    if (viewport) viewport.style.paddingTop = '12px';

    // Hide web/PWA auto-tracking instruction note inside the native APK
    const statsNote = document.querySelector('#screen-stats .note-box');
    if (statsNote) statsNote.style.display = 'none';

    mergeUsageIntoCache();
    syncRulesFromCache();
    updatePermissionBadges();

    const syncPill = document.getElementById('settingsSyncPill');
    if (syncPill) {
      syncPill.textContent = 'Offline APK';
      syncPill.style.color = 'var(--brand)';
      syncPill.style.background = 'var(--brand-soft)';
    }

    // Add "Choose Phone Apps" button next to Preview Block in Guard -> Blocked Apps
    const previewBtn = document.getElementById('previewBlockBtn');
    if (previewBtn && previewBtn.parentElement && !document.getElementById('choosePhoneAppsBtn')) {
      const btn = document.createElement('button');
      btn.id = 'choosePhoneAppsBtn';
      btn.className = 'btn-sm brand';
      btn.style.cssText = 'font-size:11px;padding:4px 9px;margin-left:auto;margin-right:6px;';
      btn.textContent = '+ Choose Apps';
      btn.addEventListener('click', openInstalledAppsPicker);
      previewBtn.parentElement.insertBefore(btn, previewBtn);
    }

    const startBtn = document.getElementById('startFocusBtn');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        try {
          const s = getCache() || {};
          syncRulesFromCache();
          const mins = s.mode === 'stopwatch' ? 0 : (Number(s.timerMinutes) || 25);
          N.startFocusService(s.subject || 'Study', Boolean(s.strictMode), mins);
        } catch {}
      });
    }

    const activeOverlay = document.getElementById('activeOverlay');
    if (activeOverlay) {
      let wasOpen = activeOverlay.classList.contains('open');
      new MutationObserver(() => {
        const isOpen = activeOverlay.classList.contains('open');
        if (wasOpen && !isOpen) {
          try { N.stopFocusService(); } catch {}
        }
        wasOpen = isOpen;
      }).observe(activeOverlay, { attributes: true, attributeFilter: ['class'] });
    }

    // Sync immediately whenever user toggles any app, site, or guard switch
    document.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('#screen-guard, #strictToggle')) {
        setTimeout(syncRulesFromCache, 80);
      }
    });
    document.addEventListener('submit', () => setTimeout(syncRulesFromCache, 80));

    setInterval(() => {
      mergeUsageIntoCache();
      syncRulesFromCache();
      updatePermissionBadges();
    }, 5000);
  });
})();
