/* Focus Guard Frontend — API-Connected Mobile App (Offline-First, 100% Free) */
(() => {
  'use strict';

  const API = window.FocusGuardAPI;
  const CFG = window.FOCUS_GUARD_CONFIG;
  const STORAGE_KEY = 'focus_guard_cache_v2';
  const RING_CIRCUMFERENCE = 2 * Math.PI * 110;
  const GOAL_CIRCUMFERENCE = 2 * Math.PI * 33;

  const SOUND_LIST = [
    { id: 'none', name: 'No Music', desc: 'Pure silence', icon: '🔇' },
    { id: 'lofi', name: 'Lofi Beats', desc: 'Warm mellow chord loop', icon: '🎧' },
    { id: 'ambience', name: 'Deep Focus Ambience', desc: 'Soft harmonic air pad', icon: '🌌' },
    { id: 'white', name: 'White Noise', desc: 'Smooth filtered static', icon: '📻' },
    { id: 'brown', name: 'Brown Noise', desc: 'Deep velvet rumble', icon: '🌊' },
    { id: 'rain', name: 'Rain Window', desc: 'Gentle soothing rainfall', icon: '🌧️' },
    { id: 'space', name: 'Space', desc: 'Cosmic sub-frequency drift', icon: '🪐' },
    { id: 'binaural', name: 'Binaural 40Hz', desc: 'Headphones gamma focus', icon: '🧠' }
  ];

  const THEMES = [
    { id: 'emerald', name: 'Obsidian Emerald', bg: 'linear-gradient(135deg,#050705,#143d18,#7ce063)' },
    { id: 'aurora', name: 'Aurora Forest', bg: 'linear-gradient(135deg,#030a07,#187a4e,#63f0a6)' },
    { id: 'midnight', name: 'Midnight Rain', bg: 'linear-gradient(135deg,#05080d,#143652,#67c7ff)' },
    { id: 'space', name: 'Deep Space', bg: 'linear-gradient(135deg,#07050c,#2f1a55,#b28cff)' },
    { id: 'library', name: 'Warm Library', bg: 'linear-gradient(135deg,#090604,#4a2d12,#f5b85b)' }
  ];

  function createFallbackState() {
    return {
      mode: 'timer', timerMinutes: 25, pomoWork: 25, pomoShort: 5, pomoLong: 15,
      pomoRound: 1, pomoPhase: 'focus', subject: 'Study',
      subjects: ['Study', 'Physics', 'Maths', 'Coding', 'Reading', 'Writing', 'Exam Prep'],
      strictMode: true, strictRule: 'cooldown', theme: 'emerald', sound: 'none',
      soundVolume: 0.45, dailyGoalMins: 240, studyDaysTarget: 25, restDates: [], streak: 0, blockedCount: 0, savedMinutes: 0, phoneUnlocks: 0,
      guards: {
        blockReels: true, blockShorts: true, blockTikTok: true,
        ytBlockShorts: true, ytBlockHome: true, ytOnlyStudy: true, blockAdult: true
      },
      ytChannels: ['Khan Academy', 'MIT OCW', '3Blue1Brown', 'FreeCodeCamp'],
      blockedSites: ['instagram.com', 'x.com', 'tiktok.com'],
      apps: [
        { id: 'instagram', name: 'Instagram', icon: '📸', category: 'distracting', blocked: true, limit: 30, used: 0, opens: 0, domain: 'instagram.com' },
        { id: 'youtube', name: 'YouTube', icon: '▶️', category: 'mixed', blocked: true, limit: 45, used: 0, opens: 0, domain: 'youtube.com' },
        { id: 'tiktok', name: 'TikTok', icon: '🎵', category: 'distracting', blocked: true, limit: 20, used: 0, opens: 0, domain: 'tiktok.com' },
        { id: 'snapchat', name: 'Snapchat', icon: '👻', category: 'distracting', blocked: true, limit: 15, used: 0, opens: 0, domain: 'snapchat.com' },
        { id: 'x', name: 'X (Twitter)', icon: '𝕏', category: 'distracting', blocked: false, limit: 20, used: 0, opens: 0, domain: 'x.com' },
        { id: 'reddit', name: 'Reddit', icon: '👽', category: 'distracting', blocked: false, limit: 25, used: 0, opens: 0, domain: 'reddit.com' },
        { id: 'whatsapp', name: 'WhatsApp', icon: '💬', category: 'mixed', blocked: false, limit: 40, used: 0, opens: 0, domain: 'web.whatsapp.com' },
        { id: 'notion', name: 'Notion', icon: '📝', category: 'productive', blocked: false, limit: 180, used: 0, opens: 0, domain: 'notion.so' },
        { id: 'docs', name: 'Study PDFs', icon: '📚', category: 'productive', blocked: false, limit: 240, used: 0, opens: 0, domain: 'scholar.google.com' }
      ],
      schedules: [
        { id: 's1', name: 'Morning Study', time: '06:00 – 09:00', days: [1,2,3,4,5,6], enabled: true, strict: true },
        { id: 's2', name: 'Deep Work Block', time: '14:00 – 17:00', days: [1,2,3,4,5], enabled: true, strict: false },
        { id: 's3', name: 'Sleep Guard', time: '23:00 – 06:00', days: [0,1,2,3,4,5,6], enabled: true, strict: true }
      ],
      sessions: []
    };
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createFallbackState();
      const parsed = JSON.parse(raw);
      return { ...createFallbackState(), ...parsed, guards: { ...createFallbackState().guards, ...(parsed.guards || {}) } };
    } catch { return createFallbackState(); }
  }

  let state = loadCache();
  let serverStats = null;

  function saveCache() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // API Online/Offline Indicator
  function renderApiStatus(online) {
    const side = $('#sideApiBadge');
    const pill = $('#settingsSyncPill');
    const isStaticSite = !['localhost', '127.0.0.1'].includes(window.location.hostname);
    if (online) {
      if (side && !isStaticSite) { side.textContent = '● API Live'; side.style.color = 'var(--brand)'; }
      if (pill) { pill.textContent = 'API Live'; pill.style.color = 'var(--brand)'; pill.style.background = 'var(--brand-soft)'; }
    } else {
      if (side && !isStaticSite) { side.textContent = '● Offline mode (local cache)'; side.style.color = 'var(--warn)'; }
      if (pill) { pill.textContent = 'Offline'; pill.style.color = 'var(--warn)'; pill.style.background = 'var(--warn-soft)'; }
    }
  }
  API.onStatusChange(renderApiStatus);

  async function syncProfileFromServer() {
    try {
      const data = await API.getProfile();
      if (data && data.profile) {
        state = { ...createFallbackState(), ...data.profile };
        serverStats = data.stats || null;
        saveCache();
        applyTheme(state.theme, false);
        renderHome(); renderGuard(); renderStats(); renderSettings();
      }
    } catch {
      renderApiStatus(false);
    }
  }

  async function patchProfile(patch) {
    Object.assign(state, patch);
    saveCache();
    try {
      const res = await API.updateProfile(patch);
      if (res && res.profile) { state = { ...state, ...res.profile }; serverStats = res.stats || serverStats; saveCache(); }
    } catch { /* keep optimistic state offline */ }
  }

  let toastTimeout;
  function showToast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function updateStatusClock() {
    const now = new Date();
    const h = now.getHours() % 12 || 12;
    const m = String(now.getMinutes()).padStart(2, '0');
    $('#statusClock').textContent = `${h}:${m}`;
  }
  updateStatusClock();
  setInterval(updateStatusClock, 15000);

  // ===================== WEB AUDIO SYNTHESIZER (OFFLINE) =====================
  const AudioEngine = {
    ctx: null, gain: null, nodes: [], timers: [], current: 'none',
    ensureCtx() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.gain = this.ctx.createGain();
        this.gain.gain.value = state.soundVolume;
        this.gain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    },
    stop() {
      this.timers.forEach((id) => clearInterval(id));
      this.timers = [];
      this.nodes.forEach((n) => { try { if (n.stop) n.stop(); } catch {} try { if (n.disconnect) n.disconnect(); } catch {} });
      this.nodes = [];
      this.current = 'none';
      this.updateWaveUI();
    },
    setVolume(v) {
      state.soundVolume = v;
      if (this.gain && this.ctx) this.gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
      saveCache();
    },
    makeNoiseBuffer(type) {
      const len = this.ctx.sampleRate * 3;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (type === 'brown') { data[i] = (lastOut + 0.02 * w) / 1.02; lastOut = data[i]; data[i] *= 3.2; }
        else data[i] = w * 0.45;
      }
      return buf;
    },
    play(soundId) {
      this.stop();
      patchProfile({ sound: soundId });
      if (soundId === 'none') { this.updateWaveUI(); return; }
      if (!this.ensureCtx()) return;
      this.current = soundId;
      if (soundId === 'white' || soundId === 'brown' || soundId === 'rain') {
        const src = this.ctx.createBufferSource();
        src.buffer = this.makeNoiseBuffer(soundId === 'brown' ? 'brown' : 'white');
        src.loop = true;
        const filter = this.ctx.createBiquadFilter();
        filter.type = soundId === 'rain' ? 'bandpass' : 'lowpass';
        filter.frequency.value = soundId === 'white' ? 1800 : soundId === 'brown' ? 320 : 950;
        filter.Q.value = soundId === 'rain' ? 0.6 : 0.9;
        src.connect(filter); filter.connect(this.gain); src.start();
        this.nodes.push(src, filter);
        if (soundId === 'rain') {
          const lfo = this.ctx.createOscillator(), lg = this.ctx.createGain();
          lfo.frequency.value = 0.14; lg.gain.value = 280;
          lfo.connect(lg); lg.connect(filter.frequency); lfo.start();
          this.nodes.push(lfo, lg);
        }
      } else if (soundId === 'binaural') {
        const l = this.ctx.createOscillator(), r = this.ctx.createOscillator();
        const m = this.ctx.createChannelMerger(2), sg = this.ctx.createGain();
        sg.gain.value = 0.32; l.frequency.value = 200; r.frequency.value = 240;
        l.connect(m, 0, 0); r.connect(m, 0, 1); m.connect(sg); sg.connect(this.gain);
        l.start(); r.start(); this.nodes.push(l, r, m, sg);
      } else if (soundId === 'ambience' || soundId === 'space') {
        const freqs = soundId === 'space' ? [65.4, 98, 130.8, 196] : [110, 164.8, 220, 277.2];
        const sg = this.ctx.createGain(); sg.gain.value = 0.14;
        const flt = this.ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = soundId === 'space' ? 420 : 650;
        sg.connect(flt); flt.connect(this.gain);
        freqs.forEach((f, i) => {
          const o = this.ctx.createOscillator();
          o.type = i % 2 === 0 ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = (i - 1.5) * 4;
          o.connect(sg); o.start(); this.nodes.push(o);
        });
        this.nodes.push(sg, flt);
      } else if (soundId === 'lofi') {
        const vinyl = this.ctx.createBufferSource(); vinyl.buffer = this.makeNoiseBuffer('brown'); vinyl.loop = true;
        const vg = this.ctx.createGain(); vg.gain.value = 0.16;
        vinyl.connect(vg); vg.connect(this.gain); vinyl.start(); this.nodes.push(vinyl, vg);
        const chords = [[261.63,329.63,392,493.88],[220,261.63,329.63,392],[174.61,220,261.63,329.63],[196,246.94,293.66,349.23]];
        let step = 0;
        const playChord = () => {
          if (!this.ctx || this.current !== 'lofi') return;
          const t = this.ctx.currentTime;
          chords[step % chords.length].forEach((f) => {
            const o = this.ctx.createOscillator(), env = this.ctx.createGain();
            o.type = 'triangle'; o.frequency.value = f;
            env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(0.06, t + 0.35);
            env.gain.exponentialRampToValueAtTime(0.0001, t + 3.1);
            o.connect(env); env.connect(this.gain); o.start(t); o.stop(t + 3.2);
          });
          step++;
        };
        playChord(); this.timers.push(setInterval(playChord, 3200));
      }
      this.updateWaveUI();
    },
    chime() {
      if (!this.ensureCtx()) return;
      const t = this.ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const o = this.ctx.createOscillator(), env = this.ctx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        env.gain.setValueAtTime(0.001, t + i * 0.14); env.gain.linearRampToValueAtTime(0.14, t + i * 0.14 + 0.03);
        env.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.14 + 0.75);
        o.connect(env); env.connect(this.ctx.destination); o.start(t + i * 0.14); o.stop(t + i * 0.14 + 0.8);
      });
    },
    updateWaveUI() {
      const info = SOUND_LIST.find((s) => s.id === state.sound) || SOUND_LIST[0];
      const lbl = $('#miniAudioLabel');
      if (lbl) lbl.textContent = info.name;
      const wave = $('#miniWave');
      if (wave) wave.classList.toggle('paused', this.current === 'none');
    }
  };

  function formatClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }
  function formatHoursMins(mins) {
    const m = Math.round(mins), h = Math.floor(m / 60), rem = m % 60;
    if (h === 0) return `${rem}m`; if (rem === 0) return `${h}h`; return `${h}h ${rem}m`;
  }
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  }
  function todayKey() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; }
  function dateKey(iso) { const d = new Date(iso); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; }

  function applyTheme(themeId, sync = true) {
    state.theme = themeId;
    document.documentElement.setAttribute('data-theme', themeId);
    saveCache();
    if (sync) patchProfile({ theme: themeId });
  }
  applyTheme(state.theme, false);

  // Navigation
  function switchTab(tabId) {
    $$('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === `screen-${tabId}`));
    $('#viewport').scrollTop = 0;
    if (tabId === 'stats') refreshStats();
    if (tabId === 'guard') renderGuard();
    if (tabId === 'settings') renderSettings();
  }
  $$('.nav-item').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
  $('#jumpToGuardBtn').addEventListener('click', () => switchTab('guard'));
  $('#streakPill').addEventListener('click', () => switchTab('stats'));

  // ===================== FOCUS HOME =====================
  function renderPomoDots(container, show) {
    container.classList.toggle('visible', show);
    if (!show) return;
    let html = '';
    for (let i = 1; i <= 4; i++) {
      const cls = i < state.pomoRound ? 'done' : (i === state.pomoRound && state.pomoPhase === 'focus' ? 'current' : '');
      html += `<span class="p-dot focus-node ${cls}"></span>`;
      if (i < 4) {
        const bCls = i < state.pomoRound ? 'done' : (i === state.pomoRound && state.pomoPhase === 'short' ? 'current' : '');
        html += `<span class="p-dot break-node ${bCls}"></span>`;
      }
    }
    container.innerHTML = html;
  }

  function computeLiveStreak() {
    const studiedDays = new Set(state.sessions.map((s) => dateKey(s.date)));
    let streak = 0;
    const d = new Date();
    // If today has no session yet, check if yesterday started a streak
    const todayK = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    if (!studiedDays.has(todayK)) d.setDate(d.getDate() - 1);
    while (true) {
      const k = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      if (!studiedDays.has(k)) break;
      streak++;
      d.setDate(d.getDate() - 1);
    }
    state.streak = streak;
    return streak;
  }

  function renderHome() {
    $('#streakDays').textContent = `${computeLiveStreak()}d streak`;
    $('#currentSubject').textContent = state.subject;
    $('#strictToggle').classList.toggle('on', state.strictMode);
    $('#strictToggle').setAttribute('aria-pressed', String(state.strictMode));
    $$('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === state.mode));
    $('#presetRow').style.display = state.mode === 'timer' ? 'flex' : 'none';
    $('#pomoPresetRow').style.display = state.mode === 'pomodoro' ? 'flex' : 'none';
    renderPomoDots($('#pomoDots'), state.mode === 'pomodoro');

    const ring = $('#homeRing');
    if (state.mode === 'stopwatch') {
      $('#homeTimerLabel').textContent = 'Stopwatch'; $('#homeTimerDigits').textContent = '00:00';
      ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE * 0.25);
    } else if (state.mode === 'pomodoro') {
      $('#homeTimerLabel').textContent = `Pomodoro · Round ${state.pomoRound}/4`;
      $('#homeTimerDigits').textContent = formatClock(state.pomoWork * 60); ring.style.strokeDashoffset = '0';
    } else {
      $('#homeTimerLabel').textContent = 'Timer'; $('#homeTimerDigits').textContent = formatClock(state.timerMinutes * 60);
      ring.style.strokeDashoffset = '0';
    }
    const presetMins = [15, 25, 45, 60, 90];
    const isCustom = !presetMins.includes(state.timerMinutes);
    $$('#presetRow .chip[data-mins]').forEach((c) => c.classList.toggle('active', Number(c.dataset.mins) === state.timerMinutes));
    const customBtn = $('#customTimerBtn');
    if (customBtn) {
      customBtn.classList.toggle('active', isCustom);
      customBtn.textContent = isCustom ? `${state.timerMinutes}m` : 'Custom';
    }
    const homeGoalText = $('#homeGoalText');
    if (homeGoalText) homeGoalText.textContent = `Goal: ${formatHoursMins(state.dailyGoalMins)}`;
    $$('#pomoPresetRow .chip').forEach((c) => c.classList.toggle('active', Number(c.dataset.pomo.split(',')[0]) === state.pomoWork));
    const blockedApps = state.apps.filter((a) => a.blocked).length;
    const feeds = (state.guards.blockReels || state.guards.blockShorts) ? 'Reels & Shorts' : 'Feeds open';
    $('#guardSummaryText').textContent = `🛡️ ${blockedApps} apps · ${feeds} · ${state.blockedSites.length} sites`;
  }

  $$('.seg-btn').forEach((b) => b.addEventListener('click', () => { patchProfile({ mode: b.dataset.mode }); renderHome(); }));
  $$('#presetRow .chip[data-mins]').forEach((c) => c.addEventListener('click', () => { patchProfile({ timerMinutes: Number(c.dataset.mins) }); renderHome(); }));
  const customTimerBtn = $('#customTimerBtn');
  if (customTimerBtn) {
    customTimerBtn.addEventListener('click', () => {
      openSheet(`<div class="sheet-handle"></div><div class="sheet-header"><h3>Custom Focus Time</h3><button class="btn-sm" data-close-sheet>Close</button></div><div style="text-align:center;font-family:var(--font-display);font-size:34px;font-weight:700;color:var(--brand);" class="tabular" id="customTimerPreview">${state.timerMinutes}m</div><input type="range" id="customTimerRange" min="5" max="240" step="5" value="${state.timerMinutes}" /><button class="btn-primary" id="saveCustomTimerBtn" style="min-height:46px;">Set Focus Time</button>`);
      $('#customTimerRange').addEventListener('input', (e) => { $('#customTimerPreview').textContent = `${e.target.value}m`; });
      $('#saveCustomTimerBtn').addEventListener('click', () => {
        const m = Number($('#customTimerRange').value);
        patchProfile({ timerMinutes: m });
        renderHome();
        closeSheet();
        showToast(`Focus timer set: ${m}m`);
      });
    });
  }
  $$('#pomoPresetRow .chip').forEach((c) => c.addEventListener('click', () => {
    const [w, s, l] = c.dataset.pomo.split(',').map(Number);
    patchProfile({ pomoWork: w, pomoShort: s, pomoLong: l, pomoRound: 1, pomoPhase: 'focus' });
    renderHome();
  }));
  $('#strictToggle').addEventListener('click', () => {
    patchProfile({ strictMode: !state.strictMode }); renderHome();
    showToast(state.strictMode ? '🔒 Strict Mode armed' : 'Strict Mode turned off');
  });

  // ===================== ACTIVE FOCUS SESSION =====================
  let session = { active: false, remainingSec: 0, totalSec: 1500, elapsedSec: 0, intervalId: null, cooldownTimerId: null };

  function startFocusSession() {
    session.active = true; session.elapsedSec = 0;
    if (state.mode === 'timer') { session.totalSec = state.timerMinutes * 60; session.remainingSec = session.totalSec; }
    else if (state.mode === 'pomodoro') {
      const m = state.pomoPhase === 'focus' ? state.pomoWork : (state.pomoPhase === 'short' ? state.pomoShort : state.pomoLong);
      session.totalSec = m * 60; session.remainingSec = session.totalSec;
    } else { session.totalSec = 3600; session.remainingSec = 0; }
    if (state.sound !== 'none' && AudioEngine.current === 'none') AudioEngine.play(state.sound);
    updateActiveOverlayUI();
    $('#activeOverlay').classList.add('open'); $('#activeOverlay').setAttribute('aria-hidden', 'false');
    clearInterval(session.intervalId);
    session.intervalId = setInterval(tickSession, 1000);
  }

  function tickSession() {
    if (!session.active) return;
    session.elapsedSec++;
    if (state.mode === 'stopwatch') session.remainingSec = session.elapsedSec;
    else { session.remainingSec--; if (session.remainingSec <= 0) { onTimerCompleted(); return; } }
    updateActiveOverlayUI();
  }

  function updateActiveOverlayUI() {
    $('#activeStrictPill').classList.toggle('locked', state.strictMode);
    $('#activeStrictIcon').textContent = state.strictMode ? '🔒' : '🛡️';
    $('#activeStrictText').textContent = state.strictMode ? 'Strict Mode on' : 'Flexible Mode';
    $('#stopBtnLabel').textContent = state.strictMode ? 'Stop Focus 🔒' : 'Stop Focus';
    $('#activeSubjectLabel').textContent = state.subject;
    renderPomoDots($('#activePomoDots'), state.mode === 'pomodoro');
    const ring = $('#activeRing');
    if (state.mode === 'stopwatch') {
      $('#activePhaseLabel').textContent = 'Stopwatch'; $('#activeTimerDigits').textContent = formatClock(session.elapsedSec);
      ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - (session.elapsedSec % 3600) / 3600));
    } else {
      $('#activePhaseLabel').textContent = state.mode === 'pomodoro'
        ? (state.pomoPhase === 'focus' ? `Round ${state.pomoRound}/4` : (state.pomoPhase === 'short' ? 'Short Break' : 'Long Break')) : 'Timer';
      $('#activeTimerDigits').textContent = formatClock(session.remainingSec);
      ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE * Math.max(0, Math.min(1, 1 - session.remainingSec / session.totalSec)));
    }
    AudioEngine.updateWaveUI();
  }

  async function logSession(completed) {
    if (session.elapsedSec < 30 && !completed) return;
    const mins = Math.max(1, Math.round(session.elapsedSec / 60));
    const localEntry = { id: 'local_' + Date.now(), subject: state.subject, mins, date: new Date().toISOString(), mode: state.mode };
    state.sessions.unshift(localEntry);
    state.savedMinutes += Math.round(mins * 0.45);
    saveCache();
    showToast(`✓ Logged ${mins}m of ${state.subject}`);
    try {
      const res = await API.logSession({ subject: state.subject, mins, mode: state.mode });
      if (res && res.session) {
        const i = state.sessions.findIndex((s) => s.id === localEntry.id);
        if (i !== -1) state.sessions[i] = res.session;
        serverStats = res.stats || serverStats;
        saveCache();
      }
    } catch { /* offline fallback kept */ }
  }

  function stopFocusSession(completed = false) {
    clearInterval(session.intervalId); clearInterval(session.cooldownTimerId);
    session.active = false;
    $('#activeOverlay').classList.remove('open'); $('#activeOverlay').setAttribute('aria-hidden', 'true');
    if (window.FocusGuardNative && window.FocusGuardNative.stopFocusService) {
      try { window.FocusGuardNative.stopFocusService(); } catch {}
    }
    logSession(completed);
    renderHome();
  }

  function onTimerCompleted() {
    AudioEngine.chime();
    if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
    if (state.mode === 'pomodoro') {
      if (state.pomoPhase === 'focus') {
        logSession(true); session.elapsedSec = 0;
        if (state.pomoRound >= 4) { patchProfile({ pomoPhase: 'long' }); session.totalSec = state.pomoLong * 60; showToast('🎉 4 rounds done! Long break.'); }
        else { patchProfile({ pomoPhase: 'short' }); session.totalSec = state.pomoShort * 60; showToast('✨ Round done! Short break.'); }
      } else {
        const nextRound = state.pomoPhase === 'long' ? 1 : state.pomoRound + 1;
        patchProfile({ pomoRound: nextRound, pomoPhase: 'focus' }); session.totalSec = state.pomoWork * 60;
        showToast(`🚀 Round ${nextRound} — focus!`);
      }
      session.remainingSec = session.totalSec; updateActiveOverlayUI();
    } else {
      stopFocusSession(true); showToast('🎉 Focus session complete!');
    }
  }

  $('#startFocusBtn').addEventListener('click', startFocusSession);
  const activeAudioBtn = $('#activeAudioBtn');
  if (activeAudioBtn) activeAudioBtn.addEventListener('click', openSoundsSheet);
  $('#stopFocusBtn').addEventListener('click', () => {
    if (!state.strictMode) {
      openSheet(`
        <div class="sheet-handle"></div>
        <div class="sheet-header"><h3>End session?</h3><button class="btn-sm" data-close-sheet>Cancel</button></div>
        <p class="card-sub">Focused for <strong>${formatClock(session.elapsedSec)}</strong>.</p>
        <div style="display:flex;gap:10px;margin-top:6px;">
          <button class="btn-secondary" data-close-sheet>Keep Going</button>
          <button class="btn-primary" id="confirmEndBtn" style="min-height:44px;font-size:14px;">End</button>
        </div>
      `);
      $('#confirmEndBtn').addEventListener('click', () => { closeSheet(); stopFocusSession(false); });
      return;
    }
    if (state.strictRule === 'hard') {
      openSheet(`<div class="sheet-handle"></div><div class="sheet-header"><h3>🔒 Strict Mode Locked</h3><button class="btn-sm" data-close-sheet>Close</button></div><p class="card-sub">Hard Lock active — <strong>${formatClock(session.remainingSec)}</strong> left. Emergency calls &amp; SMS remain allowed natively.</p><button class="btn-primary" data-close-sheet>Back to Focus</button>`);
    } else if (state.strictRule === 'cooldown') {
      let wait = 5;
      openSheet(`<div class="sheet-handle"></div><div class="sheet-header"><h3>🔒 Hold the line</h3><button class="btn-sm" data-close-sheet>Stay</button></div><p class="card-sub">Wait for countdown to unlock emergency exit.</p><div style="text-align:center;font-family:var(--font-display);font-size:40px;font-weight:700;color:var(--warn);padding:8px 0;" class="tabular" id="coolNum">${wait}s</div><button class="btn-primary" id="coolExitBtn" disabled style="opacity:0.45;">Unlock in ${wait}s</button>`);
      clearInterval(session.cooldownTimerId);
      session.cooldownTimerId = setInterval(() => {
        wait--;
        const n = $('#coolNum'), b = $('#coolExitBtn');
        if (!n || !b) { clearInterval(session.cooldownTimerId); return; }
        if (wait <= 0) {
          clearInterval(session.cooldownTimerId); n.textContent = 'Ready'; b.disabled = false; b.style.opacity = '1'; b.textContent = 'End Session';
          b.onclick = () => { closeSheet(); stopFocusSession(false); };
        } else { n.textContent = `${wait}s`; b.textContent = `Unlock in ${wait}s`; }
      }, 1000);
    } else {
      const phrase = 'I need a real break';
      openSheet(`<div class="sheet-handle"></div><div class="sheet-header"><h3>🔒 Emergency Exit</h3><button class="btn-sm" data-close-sheet>Stay</button></div><p class="card-sub">Type <strong>"${phrase}"</strong>:</p><input class="input-field" id="phraseInput" autocomplete="off" /><button class="btn-primary" id="phraseExitBtn" disabled style="opacity:0.45;min-height:46px;">End Session</button>`);
      $('#phraseInput').addEventListener('input', (e) => {
        const ok = e.target.value.trim().toLowerCase() === phrase.toLowerCase();
        $('#phraseExitBtn').disabled = !ok; $('#phraseExitBtn').style.opacity = ok ? '1' : '0.45';
      });
      $('#phraseExitBtn').addEventListener('click', () => { closeSheet(); stopFocusSession(false); });
    }
  });

  // ===================== SHEETS =====================
  function openSheet(html) {
    $('#sheetContent').innerHTML = html;
    $('#sheetBackdrop').classList.add('open');
    $$('[data-close-sheet]', $('#sheetContent')).forEach((el) => el.addEventListener('click', closeSheet));
  }
  function closeSheet() { clearInterval(session.cooldownTimerId); $('#sheetBackdrop').classList.remove('open'); }
  $('#sheetBackdrop').addEventListener('click', (e) => { if (e.target === $('#sheetBackdrop')) closeSheet(); });

  $('#openSubjectsBtn').addEventListener('click', () => {
    const chips = state.subjects.map((sub) => `<button class="chip ${sub === state.subject ? 'active' : ''}" data-pick-sub="${escapeHtml(sub)}">${escapeHtml(sub)}</button>`).join('');
    openSheet(`<div class="sheet-handle"></div><div class="sheet-header"><h3>Tag Session</h3><button class="btn-sm" data-close-sheet>Done</button></div><div class="preset-row" style="justify-content:flex-start;">${chips}</div><form class="inline-form" id="addSubForm"><input class="input-field" id="subInput" placeholder="New subject" maxlength="24" /><button class="btn-sm brand" type="submit">Add</button></form>`);
    $$('[data-pick-sub]').forEach((b) => b.addEventListener('click', () => { patchProfile({ subject: b.dataset.pickSub }); renderHome(); closeSheet(); }));
    $('#addSubForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const val = $('#subInput').value.trim(); if (!val) return;
      if (!state.subjects.includes(val)) state.subjects.push(val);
      state.subject = val; saveCache(); renderHome(); closeSheet();
      try { await API.addSubject(val); } catch {}
    });
  });

  function openSoundsSheet() {
    const rows = SOUND_LIST.map((s) => `
      <button class="sound-row ${state.sound === s.id ? 'active' : ''}" data-sound-id="${s.id}">
        <div class="sound-icon">${s.icon}</div>
        <div style="flex:1;"><div style="font-size:14px;font-weight:600;">${s.name}</div><div style="font-size:12px;color:var(--text-muted);">${s.desc}</div></div>
        ${state.sound === s.id && s.id !== 'none' ? `<div class="waveform"><i></i><i></i><i></i><i></i></div>` : ''}
      </button>
    `).join('');
    openSheet(`<div class="sheet-handle"></div><div class="sheet-header"><h3>Focus Sounds <span class="free-pill" style="margin-left:6px;">FREE</span></h3><button class="btn-sm" data-close-sheet>Done</button></div><div style="display:flex;align-items:center;gap:10px;padding:2px 2px 6px;"><span style="font-size:12px;color:var(--text-muted);">Vol</span><input type="range" id="soundVolSlider" min="0" max="1" step="0.05" value="${state.soundVolume}" /></div><div class="list-stack" style="gap:8px;">${rows}</div>`);
    $('#soundVolSlider').addEventListener('input', (e) => AudioEngine.setVolume(Number(e.target.value)));
    $$('[data-sound-id]').forEach((btn) => btn.addEventListener('click', () => {
      AudioEngine.play(btn.dataset.soundId); openSoundsSheet();
    }));
  }
  const openSoundsBtn = $('#openSoundsBtn');
  if (openSoundsBtn) openSoundsBtn.addEventListener('click', openSoundsSheet);

  $('#openThemesBtn').addEventListener('click', () => {
    const cards = THEMES.map((t) => `<button class="theme-card ${state.theme === t.id ? 'active' : ''}" data-pick-theme="${t.id}"><div class="theme-swatch" style="background:${t.bg};"></div><div style="font-size:13px;font-weight:600;">${t.name}</div></button>`).join('');
    openSheet(`<div class="sheet-handle"></div><div class="sheet-header"><h3>Focus Themes <span class="free-pill" style="margin-left:6px;">ALL FREE</span></h3><button class="btn-sm" data-close-sheet>Done</button></div><div class="theme-grid">${cards}</div>`);
    $$('[data-pick-theme]').forEach((b) => b.addEventListener('click', () => { applyTheme(b.dataset.pickTheme); closeSheet(); }));
  });

  // ===================== GUARD TAB =====================
  function renderGuard() {
    $$('[data-guard-toggle]').forEach((sw) => sw.classList.toggle('on', Boolean(state.guards[sw.dataset.guardToggle])));

    const guardableApps = state.apps.filter((app) => !app.alwaysAllowed);
    $('#blockedAppsList').innerHTML = guardableApps.map((app, i) => `
      ${i > 0 ? '<div class="divider"></div>' : ''}
      <div class="card-row">
        <div style="display:flex;align-items:center;gap:11px;min-width:0;">
          <div class="card-icon-badge" style="font-size:20px;">${app.icon}</div>
          <div><p class="card-title">${escapeHtml(app.name)}</p><p class="card-sub tabular">${app.used}m / ${app.limit}m · <button style="color:var(--brand);font-size:12px;" data-cycle-limit="${app.id}">Edit limit</button></p></div>
        </div>
        <button class="switch ${app.blocked ? 'on' : ''}" data-toggle-app="${app.id}"></button>
      </div>
    `).join('');

    $$('[data-toggle-app]').forEach((b) => b.addEventListener('click', async () => {
      const app = state.apps.find((x) => x.id === b.dataset.toggleApp); if (!app) return;
      app.blocked = !app.blocked; saveCache(); renderGuard(); renderHome();
      try { await API.updateApp(app.id, { blocked: app.blocked }); } catch {}
    }));
    $$('[data-cycle-limit]').forEach((b) => b.addEventListener('click', async () => {
      const app = state.apps.find((x) => x.id === b.dataset.cycleLimit); if (!app) return;
      const steps = [15, 20, 30, 45, 60, 90];
      app.limit = steps[(steps.indexOf(app.limit) + 1) % steps.length];
      saveCache(); renderGuard(); showToast(`${app.name} limit: ${app.limit}m/day`);
      try { await API.updateApp(app.id, { limit: app.limit }); } catch {}
    }));

    $('#blockedSitesList').innerHTML = state.blockedSites.map((site) => `<span class="tag-chip">${escapeHtml(site)} <button data-rm-site="${escapeHtml(site)}">×</button></span>`).join('');
    $$('[data-rm-site]').forEach((b) => b.addEventListener('click', async () => {
      const site = b.dataset.rmSite;
      state.blockedSites = state.blockedSites.filter((s) => s !== site); saveCache(); renderGuard(); renderHome();
      try { await API.removeSite(site); } catch {}
    }));

    const dayLetters = ['S','M','T','W','T','F','S'];
    $('#schedulesList').innerHTML = state.schedules.map((sc) => `
      <div class="card">
        <div class="card-row">
          <div><p class="card-title">${escapeHtml(sc.name)} ${sc.strict ? '<span style="color:var(--warn);font-size:12px;">🔒</span>' : ''}</p><p class="card-sub tabular">${escapeHtml(sc.time)}</p></div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button class="switch ${sc.enabled ? 'on' : ''}" data-toggle-sched="${sc.id}"></button>
            <button class="btn-sm danger" data-del-sched="${sc.id}" style="padding:4px 8px;">×</button>
          </div>
        </div>
        <div class="day-pills">${dayLetters.map((d, idx) => `<span class="day-pill ${sc.days.includes(idx) ? 'on' : ''}">${d}</span>`).join('')}</div>
      </div>
    `).join('');
    $$('[data-toggle-sched]').forEach((b) => b.addEventListener('click', async () => {
      const sc = state.schedules.find((x) => x.id === b.dataset.toggleSched); if (!sc) return;
      sc.enabled = !sc.enabled; saveCache(); renderGuard();
      try { await API.updateSchedule(sc.id, { enabled: sc.enabled }); } catch {}
    }));
    $$('[data-del-sched]').forEach((b) => b.addEventListener('click', async () => {
      const id = b.dataset.delSched;
      state.schedules = state.schedules.filter((x) => x.id !== id); saveCache(); renderGuard();
      try { await API.deleteSchedule(id); } catch {}
    }));
  }

  $$('[data-guard-toggle]').forEach((sw) => sw.addEventListener('click', async () => {
    const k = sw.dataset.guardToggle;
    state.guards[k] = !state.guards[k]; saveCache(); renderGuard(); renderHome();
    try { await API.updateGuardToggles({ [k]: state.guards[k] }); } catch {}
  }));

  $('#addSiteForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = $('#siteInput').value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (!v) return;
    if (!state.blockedSites.includes(v)) state.blockedSites.push(v);
    $('#siteInput').value = ''; saveCache(); renderGuard(); renderHome(); showToast(`Blocked ${v}`);
    try { await API.addSite(v); } catch {}
  });
  $('#addScheduleBtn').addEventListener('click', () => {
    openSheet(`<div class="sheet-handle"></div><div class="sheet-header"><h3>New Schedule</h3><button class="btn-sm" data-close-sheet>Cancel</button></div><input class="input-field" id="scName" placeholder="Name (e.g. Evening Revision)" /><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"><input class="input-field" id="scStart" type="time" value="18:00" /><input class="input-field" id="scEnd" type="time" value="20:30" /></div><div class="card-row"><span style="font-size:13.5px;">Lock with Strict Mode</span><button class="switch on" id="scStrict"></button></div><button class="btn-primary" id="saveSchedBtn" style="min-height:46px;">Save Schedule</button>`);
    let scStrict = true;
    $('#scStrict').addEventListener('click', (e) => { scStrict = !scStrict; e.currentTarget.classList.toggle('on', scStrict); });
    $('#saveSchedBtn').addEventListener('click', async () => {
      const name = $('#scName').value.trim() || 'Focus Block';
      const time = `${$('#scStart').value} – ${$('#scEnd').value}`;
      const payload = { name, time, days: [1,2,3,4,5,6], enabled: true, strict: scStrict };
      closeSheet();
      try {
        const res = await API.addSchedule(payload);
        state.schedules = res.schedules; saveCache(); renderGuard();
      } catch {
        state.schedules.push({ id: 'sc_' + Date.now(), ...payload }); saveCache(); renderGuard();
      }
      showToast(`Added "${name}"`);
    });
  });

  $('#previewBlockBtn').addEventListener('click', async () => {
    state.blockedCount++; saveCache();
    const targetApp = state.apps.find((a) => a.blocked) || state.apps[0];
    $('#blockTargetBar').textContent = `${targetApp.domain}/reels`;
    $('#blockOverlayTitle').textContent = `${targetApp.name} is Guarded`;
    $('#blockResistCount').textContent = String(state.blockedCount);
    $('#blockOverlay').classList.add('open'); $('#blockOverlay').setAttribute('aria-hidden', 'false');
    try { const r = await API.recordBlockEvent(); state.blockedCount = r.blockedCount; $('#blockResistCount').textContent = String(state.blockedCount); saveCache(); } catch {}
  });
  $('#closeBlockBtn').addEventListener('click', () => { $('#blockOverlay').classList.remove('open'); $('#blockOverlay').setAttribute('aria-hidden', 'true'); });
  $('#blockDmsOnlyBtn').addEventListener('click', () => { $('#blockOverlay').classList.remove('open'); $('#blockOverlay').setAttribute('aria-hidden', 'true'); showToast('DMs only — Reels stayed blocked'); });

  function computeLocalUsage() {
    const apps = (state.apps || []).map((a) => ({
      ...a,
      category: a.category || (/insta|tiktok|snap|x|reddit|netflix|game|bgmi/i.test(a.name) ? 'distracting' : /youtube|whatsapp|chrome/i.test(a.name) ? 'mixed' : 'productive'),
      used: Number(a.used) || 0,
      opens: Number(a.opens) || 0,
      limit: Number(a.limit) || 30
    }));
    let distractingMins = 0, mixedMins = 0, productiveMins = 0;
    apps.forEach((a) => {
      if (a.category === 'distracting') distractingMins += a.used;
      else if (a.category === 'mixed') mixedMins += a.used;
      else productiveMins += a.used;
    });
    const totalScreenMins = distractingMins + mixedMins + productiveMins;
    const distractionScore = totalScreenMins ? Math.min(100, Math.round(((distractingMins + mixedMins * 0.45) / totalScreenMins) * 100)) : 0;
    const enriched = apps.map((a) => {
      const pctOfLimit = a.limit ? Math.round((a.used / a.limit) * 100) : 0;
      const isOverLimit = a.category !== 'productive' && a.used > a.limit;
      const isNearLimit = a.category !== 'productive' && !isOverLimit && pctOfLimit >= 80;
      const reasons = [];
      if (isOverLimit) reasons.push(`Over ${a.limit}m limit by ${a.used - a.limit}m`);
      else if (isNearLimit) reasons.push(`${pctOfLimit}% of ${a.limit}m limit`);
      if (a.opens >= 12 && a.category !== 'productive') reasons.push(`Opened ${a.opens}×`);
      if (a.category === 'distracting' && !a.blocked) reasons.push('Unblocked');
      return { ...a, pctOfLimit, isOverLimit, isNearLimit, reason: reasons.join(' · ') || (a.category === 'productive' ? 'Productive app' : 'Within limit') };
    }).sort((a, b) => b.used - a.used);
    const cands = enriched.filter((a) => a.category !== 'productive' && a.used > 0);
    const topDistraction = cands.find((a) => a.category === 'distracting') || cands[0] || null;
    let verdict = 'Great discipline — no heavy distractions today.';
    if (topDistraction && distractingMins >= 60) {
      verdict = `${topDistraction.name} is your #1 distraction (${topDistraction.used}m today${topDistraction.isOverLimit ? `, ${topDistraction.used - topDistraction.limit}m over limit` : ''}). ${distractingMins}m total went to distracting apps.`;
    } else if (topDistraction) {
      verdict = `Watch ${topDistraction.name} (${topDistraction.used}m today). Distracting apps are ${distractionScore}% of tracked time.`;
    }
    return { totalScreenMins, distractingMins, mixedMins, productiveMins, distractionScore, phoneUnlocks: Number(state.phoneUnlocks) || 0, topDistraction, verdict, apps: enriched };
  }

  function renderUsage(usageData) {
    const u = usageData || computeLocalUsage();
    const isCalm = u.distractionScore < 35;
    $('#distractionCard').classList.toggle('calm', isCalm);
    $('#distractionScoreBadge').classList.toggle('calm', isCalm);
    $('#distractionScoreVal').textContent = String(u.distractionScore);
    $('#distractionHeadline').textContent = u.topDistraction
      ? `Top distraction: ${u.topDistraction.icon || '📱'} ${u.topDistraction.name}`
      : 'No distractions detected';
    $('#distractionVerdict').textContent = u.verdict;
    $('#unlocksCount').textContent = String(u.phoneUnlocks || 0);

    const tot = Math.max(1, u.totalScreenMins);
    $('#splitDist').style.width = `${Math.round((u.distractingMins / tot) * 100)}%`;
    $('#splitMix').style.width = `${Math.round((u.mixedMins / tot) * 100)}%`;
    $('#splitProd').style.width = `${Math.round((u.productiveMins / tot) * 100)}%`;
    $('#splitLegend').innerHTML = `
      <span><i style="background:var(--danger);"></i>Distracting ${formatHoursMins(u.distractingMins)}</span>
      <span><i style="background:var(--warn);"></i>Mixed ${formatHoursMins(u.mixedMins)}</span>
      <span><i style="background:var(--brand);"></i>Productive ${formatHoursMins(u.productiveMins)}</span>
    `;

    const guardTopBtn = $('#guardTopDistractionBtn');
    if (u.topDistraction && !u.topDistraction.blocked) {
      guardTopBtn.style.display = 'inline-flex';
      guardTopBtn.textContent = `Guard ${u.topDistraction.name}`;
      guardTopBtn.onclick = async () => {
        const app = state.apps.find((a) => a.id === u.topDistraction.id);
        if (app) { app.blocked = true; saveCache(); renderGuard(); renderHome(); }
        try { await API.updateApp(u.topDistraction.id, { blocked: true }); } catch {}
        showToast(`🛡️ ${u.topDistraction.name} is now guarded`);
        refreshStats();
      };
    } else if (u.topDistraction && u.topDistraction.blocked) {
      guardTopBtn.style.display = 'inline-flex';
      guardTopBtn.textContent = `🛡️ ${u.topDistraction.name} Guarded`;
      guardTopBtn.onclick = () => switchTab('guard');
    } else {
      guardTopBtn.style.display = 'none';
    }

    const topDistracting = u.apps
      .filter((a) => !a.alwaysAllowed && a.used > 0 && (a.category === 'distracting' || a.category === 'mixed'))
      .sort((a, b) => {
        if (a.category !== b.category) return a.category === 'distracting' ? -1 : 1;
        return (Number(b.used) || 0) - (Number(a.used) || 0);
      })
      .slice(0, 5);

    $('#usageAppsList').innerHTML = topDistracting.length
      ? topDistracting.map((a, idx) => {
      const fillPct = Math.min(100, a.pctOfLimit);
      const fillCls = a.isOverLimit ? 'over' : a.category;
      return `
        <div class="usage-row ${a.isOverLimit ? 'over' : ''}">
          <div class="card-row" style="gap:8px;">
            <div style="display:flex;align-items:center;gap:9px;min-width:0;">
              <span style="font-size:12px;font-weight:700;color:var(--brand);min-width:20px;">#${idx + 1}</span>
              <span style="font-size:19px;">${a.icon || '📱'}</span>
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <strong style="font-size:13.5px;">${escapeHtml(a.name)}</strong>
                  <button class="cat-pill ${a.category}" data-cycle-cat="${a.id}" title="Tap to reclassify">${a.category}</button>
                </div>
                <div style="font-size:11.5px;color:${a.isOverLimit ? 'var(--danger)' : 'var(--text-muted)'};margin-top:2px;">${escapeHtml(a.reason)} · ${a.opens}× opens</div>
              </div>
            </div>
            <div style="text-align:right;flex-shrink:0;">
              <div class="tabular" style="font-size:13px;font-weight:700;color:${a.isOverLimit ? 'var(--danger)' : 'var(--text)'};">${formatHoursMins(a.used)}</div>
              <div class="tabular" style="font-size:10.5px;color:var(--text-subtle);">/ ${formatHoursMins(a.limit)}</div>
            </div>
          </div>
          <div class="usage-track"><div class="usage-fill ${fillCls}" style="width:${fillPct}%;"></div></div>
          <div style="display:flex;justify-content:flex-end;gap:6px;">
            <button class="btn-sm ${a.blocked ? 'brand' : 'danger'}" data-quick-block="${a.id}" style="font-size:11px;padding:4px 9px;">${a.blocked ? 'Guarded' : 'Block'}</button>
          </div>
        </div>
      `;
    }).join('')
      : '<div class="card"><p class="card-sub" style="margin:0;">No distracting app usage detected today yet. Grant Usage Access in Settings to analyze your phone usage.</p></div>';

    $$('[data-log-10]').forEach((b) => b.addEventListener('click', async () => {
      const id = b.dataset.log10;
      const app = state.apps.find((a) => a.id === id);
      if (app) { app.used = (Number(app.used) || 0) + 10; app.opens = (Number(app.opens) || 0) + 1; state.phoneUnlocks = (Number(state.phoneUnlocks) || 0) + 1; saveCache(); }
      try { const res = await API.logUsage({ appId: id, mins: 10, opens: 1 }); if (res && res.usage) { serverStats = { ...(serverStats || {}), usage: res.usage }; renderUsage(res.usage); return; } } catch {}
      renderUsage();
    }));

    $$('[data-quick-block]').forEach((b) => b.addEventListener('click', async () => {
      const app = state.apps.find((a) => a.id === b.dataset.quickBlock); if (!app) return;
      app.blocked = !app.blocked; saveCache(); renderGuard(); renderHome();
      try { await API.updateApp(app.id, { blocked: app.blocked }); } catch {}
      showToast(app.blocked ? `🛡️ ${app.name} blocked` : `${app.name} unblocked`);
      renderUsage();
    }));

    $$('[data-cycle-cat]').forEach((b) => b.addEventListener('click', async () => {
      const app = state.apps.find((a) => a.id === b.dataset.cycleCat); if (!app) return;
      const order = ['distracting', 'mixed', 'productive'];
      app.category = order[(order.indexOf(app.category || 'distracting') + 1) % 3];
      saveCache(); renderGuard();
      try { await API.updateApp(app.id, { category: app.category }); } catch {}
      showToast(`${app.name} → ${app.category}`);
      renderUsage();
    }));
  }

  $('#addTrackedAppBtn').addEventListener('click', () => {
    openSheet(`
      <div class="sheet-handle"></div>
      <div class="sheet-header"><h3>Track Phone App</h3><button class="btn-sm" data-close-sheet>Close</button></div>
      <input class="input-field" id="trkName" placeholder="App name (e.g. Netflix, BGMI, Chrome)" maxlength="28" />
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <input class="input-field" id="trkMins" type="number" min="0" max="720" value="25" placeholder="Used mins" />
        <input class="input-field" id="trkLimit" type="number" min="5" max="360" value="30" placeholder="Limit mins" />
      </div>
      <select class="input-field" id="trkCat" style="background:var(--surface-elevated);">
        <option value="distracting">Distracting</option>
        <option value="mixed">Mixed</option>
        <option value="productive">Productive</option>
      </select>
      <button class="btn-primary" id="saveTrackBtn" style="min-height:46px;">Add &amp; Analyze</button>
    `);
    $('#saveTrackBtn').addEventListener('click', async () => {
      const name = $('#trkName').value.trim(); if (!name) return;
      const mins = Math.max(0, Number($('#trkMins').value) || 0);
      const limit = Math.max(5, Number($('#trkLimit').value) || 30);
      const category = $('#trkCat').value;
      closeSheet();
      try {
        const res = await API.logUsage({ name, mins, opens: mins > 0 ? 3 : 0, limit, category });
        if (res && res.usage) {
          state.apps = res.usage.apps; state.phoneUnlocks = res.usage.phoneUnlocks;
          serverStats = { ...(serverStats || {}), usage: res.usage }; saveCache();
          renderGuard(); renderHome(); renderUsage(res.usage);
          showToast(`Tracking ${name} (${category})`);
          return;
        }
      } catch {}
      const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      state.apps.push({ id, name, icon: category === 'distracting' ? '📱' : category === 'mixed' ? '🌐' : '📘', category, blocked: category === 'distracting', limit, used: mins, opens: mins > 0 ? 3 : 0, domain: `${id}.com` });
      saveCache(); renderGuard(); renderHome(); renderUsage();
      showToast(`Tracking ${name} (${category})`);
    });
  });

  function isoDayKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function computeLocal30DayHistory() {
    const goalMins = Number(state.dailyGoalMins) || 240;
    const studyDaysTarget = Math.max(1, Math.min(30, Number(state.studyDaysTarget) || 25));
    const restSet = new Set(Array.isArray(state.restDates) ? state.restDates : []);
    const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const sessMap = {};
    (state.sessions || []).forEach((s) => {
      const dk = isoDayKey(new Date(s.date));
      if (!sessMap[dk]) sessMap[dk] = { mins: 0, count: 0 };
      sessMap[dk].mins += Number(s.mins) || 0;
      sessMap[dk].count += 1;
    });
    const days = [];
    let daysStudied = 0, daysGoalHit = 0, totalFocusMins30d = 0, bestStreak30d = 0, run = 0;
    for (let i = 29; i >= 0; i--) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
      const dk = isoDayKey(d);
      const b = sessMap[dk] || { mins: 0, count: 0 };
      const isRest = restSet.has(dk);
      let status = 'missed';
      if (b.mins >= goalMins) status = 'hit';
      else if (b.mins > 0) status = 'partial';
      else if (isRest) status = 'rest';
      if (b.mins > 0) { daysStudied++; totalFocusMins30d += b.mins; run++; if (run > bestStreak30d) bestStreak30d = run; }
      else if (!isRest) run = 0;
      if (status === 'hit') daysGoalHit++;
      days.push({ date: dk, dayNum: d.getDate(), weekday: dayNames[d.getDay()], label: `${monthNames[d.getMonth()]} ${d.getDate()}`, focusMins: b.mins, goalMins, sessionsCount: b.count, blockedCount: i === 0 ? (Number(state.blockedCount) || 0) : 0, status, isRest, isToday: i === 0 });
    }
    return {
      windowDays: 30, studyDaysTarget, daysStudied, daysGoalHit,
      daysRemaining: Math.max(0, studyDaysTarget - daysStudied),
      targetProgressPct: Math.min(100, Math.round((daysStudied / studyDaysTarget) * 100)),
      totalFocusMins30d, avgDailyMins30d: Math.round(totalFocusMins30d / 30), bestStreak30d, days
    };
  }

  function render30DayHistory(histData) {
    const h = histData || computeLocal30DayHistory();
    $('#h30Subtitle').textContent = `Target: ${h.studyDaysTarget} of 30 days · ${h.targetProgressPct}% complete`;
    $('#h30Studied').textContent = `${h.daysStudied}/30`;
    $('#h30GoalHit').textContent = String(h.daysGoalHit);
    $('#h30Remaining').textContent = h.daysRemaining === 0 ? 'Done!' : `${h.daysRemaining}d`;
    $('#h30Avg').textContent = formatHoursMins(h.avgDailyMins30d);
    $('#h30ProgressFill').style.width = `${h.targetProgressPct}%`;
    $('#h30TotalMins').textContent = formatHoursMins(h.totalFocusMins30d);
    $('#h30BestStreak').textContent = `${h.bestStreak30d}d`;

    $('#h30Grid').innerHTML = h.days.map((d) => `
      <button class="h30-cell ${d.status} ${d.isToday ? 'today' : ''}" data-day-idx="${d.date}" title="${d.label}: ${formatHoursMins(d.focusMins)} (${d.status})">
        <span>${d.dayNum}</span>
        <small>${d.focusMins > 0 ? (d.focusMins >= 60 ? `${Math.round(d.focusMins / 60)}h` : `${d.focusMins}m`) : (d.isRest ? 'rest' : '·')}</small>
      </button>
    `).join('');

    $$('[data-day-idx]').forEach((btn) => btn.addEventListener('click', () => {
      const rec = h.days.find((x) => x.date === btn.dataset.dayIdx);
      if (!rec) return;
      const statusLabel = rec.status === 'hit' ? '✅ Goal Hit' : rec.status === 'partial' ? '🟢 Partial Study' : rec.status === 'rest' ? '😴 Rest Day' : '— Missed';
      openSheet(`
        <div class="sheet-handle"></div>
        <div class="sheet-header"><h3>${rec.weekday}, ${rec.label}${rec.isToday ? ' (Today)' : ''}</h3><button class="btn-sm" data-close-sheet>Close</button></div>
        <div class="card" style="padding:12px 14px;">
          <div class="card-row"><span class="card-sub" style="margin:0;">Status</span><strong>${statusLabel}</strong></div>
          <div class="divider"></div>
          <div class="card-row"><span class="card-sub" style="margin:0;">Focus Time</span><strong class="tabular" style="color:var(--brand);">${formatHoursMins(rec.focusMins)} / ${formatHoursMins(rec.goalMins)}</strong></div>
          <div class="divider"></div>
          <div class="card-row"><span class="card-sub" style="margin:0;">Sessions Logged</span><strong class="tabular">${rec.sessionsCount}</strong></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <button class="btn-secondary" id="toggleRestDayBtn">${rec.isRest ? 'Unmark Rest Day' : 'Mark Rest Day'}</button>
          <button class="btn-primary" id="quickLogDayBtn" style="min-height:44px;font-size:14px;">+30m Study</button>
        </div>
      `);
      $('#toggleRestDayBtn').addEventListener('click', async () => {
        if (!Array.isArray(state.restDates)) state.restDates = [];
        const i = state.restDates.indexOf(rec.date);
        if (i === -1) state.restDates.push(rec.date); else state.restDates.splice(i, 1);
        saveCache(); closeSheet();
        try { const updated = await API.updateHistoryTarget({ toggleRestDate: rec.date }); serverStats = { ...(serverStats || {}), history30d: updated }; render30DayHistory(updated); return; } catch {}
        render30DayHistory();
      });
      $('#quickLogDayBtn').addEventListener('click', async () => {
        const dt = new Date(rec.date + 'T12:00:00').toISOString();
        const entry = { subject: state.subject, mins: 30, date: dt, mode: 'timer' };
        closeSheet();
        try {
          const res = await API.logSession(entry);
          if (res && res.session) { state.sessions.unshift(res.session); serverStats = res.stats; saveCache(); renderStats(); showToast(`+30m logged for ${rec.label}`); return; }
        } catch {}
        state.sessions.unshift({ id: 'loc_' + Date.now(), ...entry }); serverStats = null; saveCache(); renderStats();
        showToast(`+30m logged for ${rec.label}`);
      });
    }));
  }

  $('#edit30TargetBtn').addEventListener('click', () => {
    const cur = Number(state.studyDaysTarget) || 25;
    openSheet(`
      <div class="sheet-handle"></div>
      <div class="sheet-header"><h3>30-Day Study Target</h3><button class="btn-sm" data-close-sheet>Close</button></div>
      <p class="card-sub">How many days out of the last 30 do you commit to studying?</p>
      <div style="text-align:center;font-family:var(--font-display);font-size:36px;font-weight:700;color:var(--brand);" class="tabular" id="h30TargetPreview">${cur} / 30 days</div>
      <input type="range" id="h30TargetRange" min="1" max="30" step="1" value="${cur}" />
      <button class="btn-primary" id="save30TargetBtn" style="min-height:46px;">Save Target</button>
    `);
    $('#h30TargetRange').addEventListener('input', (e) => { $('#h30TargetPreview').textContent = `${e.target.value} / 30 days`; });
    $('#save30TargetBtn').addEventListener('click', async () => {
      const target = Number($('#h30TargetRange').value);
      state.studyDaysTarget = target; saveCache(); closeSheet();
      try { const updated = await API.updateHistoryTarget({ studyDaysTarget: target }); serverStats = { ...(serverStats || {}), history30d: updated }; render30DayHistory(updated); showToast(`Target set: ${target}/30 days`); return; } catch {}
      render30DayHistory(); showToast(`Target set: ${target}/30 days`);
    });
  });

  // ===================== STATS TAB =====================
  async function refreshStats() {
    try {
      const [st, ses] = await Promise.all([API.getStats(), API.getSessions('?limit=120')]);
      serverStats = st;
      if (ses && ses.sessions) state.sessions = ses.sessions;
      if (st && st.usage) { state.apps = st.usage.apps; state.phoneUnlocks = st.usage.phoneUnlocks; }
      if (st && st.history30d) { state.studyDaysTarget = st.history30d.studyDaysTarget; }
      saveCache();
    } catch { /* fallback local compute */ }
    renderStats();
  }

  function renderStats() {
    let stats = serverStats;
    if (!stats) {
      const tk = todayKey();
      const todayMins = state.sessions.filter((s) => dateKey(s.date) === tk).reduce((a, b) => a + b.mins, 0);
      const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
      const weekly = []; let wt = 0;
      for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const dk = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        const mins = state.sessions.filter((s) => dateKey(s.date) === dk).reduce((a, b) => a + b.mins, 0);
        wt += mins; weekly.push({ label: dayNames[d.getDay()], mins, today: i === 0 });
      }
      const sm = {}; let tot = 0;
      state.sessions.forEach((s) => { sm[s.subject] = (sm[s.subject] || 0) + s.mins; tot += s.mins; });
      const liveBlocked = Number(state.blockedCount) || 0;
      const liveSaved = state.sessions.reduce((sum, s) => sum + Math.round((Number(s.mins) || 0) * 0.45), 0) + (liveBlocked * 5);
      stats = {
        todayMins, dailyGoalMins: state.dailyGoalMins, goalPct: Math.min(100, Math.round((todayMins / state.dailyGoalMins) * 100)),
        blockedCount: liveBlocked, savedMinutes: liveSaved, sessionCount: state.sessions.length,
        weekTotalMins: wt, weekly,
        subjects: Object.entries(sm).map(([subject, mins]) => ({ subject, mins, pct: tot ? Math.round((mins / tot) * 100) : 0 })).sort((a, b) => b.mins - a.mins)
      };
    }

    $('#goalBadgeText').textContent = formatHoursMins(stats.dailyGoalMins);
    $('#statsTodayText').textContent = formatHoursMins(stats.todayMins);
    $('#statsGoalPct').textContent = `${stats.goalPct}% of ${formatHoursMins(stats.dailyGoalMins)} daily goal`;
    $('#goalRingPct').textContent = `${stats.goalPct}%`;
    $('#goalRingCircle').style.strokeDashoffset = String(GOAL_CIRCUMFERENCE * (1 - stats.goalPct / 100));
    $('#statBlockedCount').textContent = String(stats.blockedCount);
    $('#statSavedTime').textContent = formatHoursMins(stats.savedMinutes);
    $('#statSessionCount').textContent = String(stats.sessionCount);
    $('#weekTotalLabel').textContent = `${formatHoursMins(stats.weekTotalMins)} total`;

    const maxM = Math.max(60, ...stats.weekly.map((d) => d.mins));
    $('#weeklyChart').innerHTML = stats.weekly.map((d) => `
      <div class="bar-col ${d.today ? 'today' : ''}"><div class="bar-track"><div class="bar-fill" style="height:${d.mins > 0 ? Math.max(8, Math.round((d.mins / maxM) * 100)) : 4}%;"></div></div><span class="bar-day">${d.label}</span></div>
    `).join('');

    $('#subjectBreakdown').innerHTML = stats.subjects.length ? stats.subjects.map((s) => `
      <div class="subj-row"><div class="subj-meta"><span>${escapeHtml(s.subject)}</span><span class="tabular" style="color:var(--text-muted);">${formatHoursMins(s.mins)} (${s.pct}%)</span></div><div class="subj-track"><div class="subj-fill" style="width:${s.pct}%;"></div></div></div>
    `).join('') : '<p class="card-sub">Start a focus session to track progress.</p>';

    render30DayHistory(stats.history30d || null);
    renderUsage(stats.usage || null);

    $('#sessionHistory').innerHTML = state.sessions.slice(0, 8).map((s) => {
      const when = dateKey(s.date) === todayKey() ? 'Today' : new Date(s.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      return `<div class="card card-row" style="padding:12px 14px;"><div><p class="card-title" style="font-size:14px;">${escapeHtml(s.subject)} · <span style="color:var(--brand);" class="tabular">${formatHoursMins(s.mins)}</span></p><p class="card-sub" style="margin-top:2px;">${when} · ${escapeHtml(s.mode)}</p></div><button class="btn-sm danger" data-del-sess="${s.id}" style="padding:4px 9px;">Delete</button></div>`;
    }).join('');
    $$('[data-del-sess]').forEach((b) => b.addEventListener('click', async () => {
      const id = b.dataset.delSess;
      state.sessions = state.sessions.filter((x) => x.id !== id); serverStats = null; saveCache(); renderStats();
      try { const res = await API.deleteSession(id); serverStats = res.stats; renderStats(); } catch {}
    }));
  }

  function openDailyGoalSheet() {
    openSheet(`<div class="sheet-handle"></div><div class="sheet-header"><h3>Daily Focus Goal</h3><button class="btn-sm" data-close-sheet>Close</button></div><div style="text-align:center;font-family:var(--font-display);font-size:34px;font-weight:700;color:var(--brand);" class="tabular" id="goalPreview">${formatHoursMins(state.dailyGoalMins)}</div><input type="range" id="goalRange" min="60" max="600" step="30" value="${state.dailyGoalMins}" /><button class="btn-primary" id="saveGoalBtn" style="min-height:46px;">Save Goal</button>`);
    $('#goalRange').addEventListener('input', (e) => { $('#goalPreview').textContent = formatHoursMins(Number(e.target.value)); });
    $('#saveGoalBtn').addEventListener('click', async () => {
      const g = Number($('#goalRange').value);
      await patchProfile({ dailyGoalMins: g });
      serverStats = null; renderHome(); renderStats(); closeSheet(); showToast(`Goal: ${formatHoursMins(g)}`);
    });
  }
  $('#editGoalBtn').addEventListener('click', openDailyGoalSheet);
  const homeGoalBtn = $('#homeGoalBtn');
  if (homeGoalBtn) homeGoalBtn.addEventListener('click', openDailyGoalSheet);

  // ===================== SETTINGS TAB =====================
  function renderSettings() {
    $$('#strictRuleChips .chip').forEach((c) => c.classList.toggle('active', c.dataset.rule === state.strictRule));
    const apiInput = $('#apiUrlInput');
    if (apiInput) apiInput.value = CFG.API_BASE_URL;
    const devLbl = $('#deviceIdLabel');
    if (devLbl) devLbl.textContent = API.getDeviceId();
  }
  $$('#strictRuleChips .chip').forEach((chip) => chip.addEventListener('click', () => {
    patchProfile({ strictRule: chip.dataset.rule }); renderSettings(); showToast(`Exit rule: ${chip.textContent}`);
  }));
  const apiForm = $('#apiUrlForm');
  if (apiForm) {
    apiForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const updated = CFG.setApiUrl($('#apiUrlInput').value);
      showToast(`API set: ${updated}`);
      await syncProfileFromServer();
    });
  }

  $('#exportDataBtn').addEventListener('click', async () => {
    let payload = state;
    try { payload = await API.exportData(); } catch {}
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `focus-guard-backup-${new Date().toISOString().slice(0,10)}.json`; a.click();
    URL.revokeObjectURL(url); showToast('Backup JSON downloaded');
  });

  $('#resetDataBtn').addEventListener('click', () => {
    openSheet(`<div class="sheet-handle"></div><div class="sheet-header"><h3>Reset Data?</h3><button class="btn-sm" data-close-sheet>Cancel</button></div><p class="card-sub">Resets your Focus Guard profile &amp; sessions to defaults.</p><button class="btn-primary" id="confirmResetBtn" style="background:var(--danger);color:#fff;min-height:46px;">Reset</button>`);
    $('#confirmResetBtn').addEventListener('click', async () => {
      try {
        const res = await API.resetData();
        state = { ...createFallbackState(), ...res.profile }; serverStats = res.stats;
      } catch { state = createFallbackState(); serverStats = null; }
      saveCache(); applyTheme(state.theme, false);
      renderHome(); renderGuard(); renderStats(); renderSettings(); closeSheet();
      showToast('Data reset to defaults');
    });
  });

  // PWA Install
  let deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstallPrompt = e; $('#desktopInstallBtn').style.display = 'inline-flex'; });
  async function triggerInstall() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') showToast('🎉 Focus Guard installed!');
      deferredInstallPrompt = null; $('#desktopInstallBtn').style.display = 'none';
    } else {
      openSheet(`<div class="sheet-handle"></div><div class="sheet-header"><h3>Install on Your Phone</h3><button class="btn-sm" data-close-sheet>Got it</button></div><p class="card-sub" style="font-size:13.5px;line-height:1.55;"><strong>Android (Chrome):</strong> Tap <strong>⋮</strong> → <strong>Add to Home screen</strong>.<br/><br/><strong>iPhone (Safari):</strong> Tap <strong>Share</strong> → <strong>Add to Home Screen</strong>.<br/><br/>100% free &amp; works offline.</p>`);
    }
  }
  const desktopInstallBtn = $('#desktopInstallBtn');
  if (desktopInstallBtn) desktopInstallBtn.addEventListener('click', triggerInstall);
  const settingsInstallBtn = $('#settingsInstallBtn');
  if (settingsInstallBtn) settingsInstallBtn.addEventListener('click', triggerInstall);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((r) => r.unregister().catch(() => {}));
      }).catch(() => {});
    });
  }

  window.addEventListener('fg:apps-updated', () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.apps)) state.apps = parsed.apps;
      }
      renderGuard();
      renderHome();
    } catch {}
  });

  window.addEventListener('fg:usage-updated', () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.apps)) state.apps = parsed.apps;
        if (typeof parsed.blockedCount === 'number') state.blockedCount = parsed.blockedCount;
        if (typeof parsed.phoneUnlocks === 'number') state.phoneUnlocks = parsed.phoneUnlocks;
      }
      if ($('#screen-stats').classList.contains('active')) renderStats();
    } catch {}
  });

  // Initial render (instant from cache, then live-sync from backend)
  renderHome(); renderGuard(); renderStats(); renderSettings(); AudioEngine.updateWaveUI();
  syncProfileFromServer();
})();
