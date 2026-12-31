/* Focus Guard — Interactive Installable Mobile App (100% Free Forever) */
(() => {
  'use strict';

  const STORAGE_KEY = 'focus_guard_state_v1';
  const RING_CIRCUMFERENCE = 2 * Math.PI * 110; // r=110 -> 691.15
  const GOAL_CIRCUMFERENCE = 2 * Math.PI * 33;  // r=33 -> 207.35

  const DEFAULT_APPS = [
    { id: 'instagram', name: 'Instagram', icon: '📸', blocked: true, limit: 30, used: 24, domain: 'instagram.com' },
    { id: 'youtube', name: 'YouTube', icon: '▶️', blocked: true, limit: 45, used: 38, domain: 'youtube.com' },
    { id: 'tiktok', name: 'TikTok', icon: '🎵', blocked: true, limit: 20, used: 18, domain: 'tiktok.com' },
    { id: 'snapchat', name: 'Snapchat', icon: '👻', blocked: true, limit: 15, used: 6, domain: 'snapchat.com' },
    { id: 'x', name: 'X (Twitter)', icon: '𝕏', blocked: false, limit: 20, used: 9, domain: 'x.com' },
    { id: 'reddit', name: 'Reddit', icon: '👽', blocked: false, limit: 25, used: 12, domain: 'reddit.com' }
  ];

  const DEFAULT_SCHEDULES = [
    { id: 's1', name: 'Morning Study', time: '06:00 – 09:00', days: [1,2,3,4,5,6], enabled: true, strict: true },
    { id: 's2', name: 'Deep Work Block', time: '14:00 – 17:00', days: [1,2,3,4,5], enabled: true, strict: false },
    { id: 's3', name: 'Sleep Guard', time: '23:00 – 06:00', days: [0,1,2,3,4,5,6], enabled: true, strict: true }
  ];

  const ROOM_DATA = {
    'Entrance Exams': {
      code: 'FG2026', live: 1482,
      members: [
        { name: 'Aarav', emoji: '🧑‍💻', mins: 1400 },
        { name: 'Meera', emoji: '👩‍🎓', mins: 1155 },
        { name: 'Kabir', emoji: '🧑‍🎓', mins: 975 },
        { name: 'Riya', emoji: '📚', mins: 810 },
        { name: 'Ethan', emoji: '🎧', mins: 640 },
        { name: 'Zoya', emoji: '✨', mins: 520 }
      ]
    },
    'University': {
      code: 'UNI404', live: 864,
      members: [
        { name: 'Daniel', emoji: '🎓', mins: 1220 },
        { name: 'Ananya', emoji: '☕', mins: 1080 },
        { name: 'Leo', emoji: '🦉', mins: 890 },
        { name: 'Priya', emoji: '📖', mins: 740 },
        { name: 'Noah', emoji: '🧠', mins: 615 }
      ]
    },
    'Coding': {
      code: 'DEV99X', live: 539,
      members: [
        { name: 'Sana', emoji: '💻', mins: 1340 },
        { name: 'Vikram', emoji: '⚡', mins: 1120 },
        { name: 'Maya', emoji: '🚀', mins: 910 },
        { name: 'Arjun', emoji: '🛠️', mins: 760 },
        { name: 'Kai', emoji: '🌙', mins: 590 }
      ]
    },
    'JEE / NEET': {
      code: 'TOP100', live: 2109,
      members: [
        { name: 'Ishaan', emoji: '🔥', mins: 1580 },
        { name: 'Diya', emoji: '🎯', mins: 1390 },
        { name: 'Rohan', emoji: '📐', mins: 1245 },
        { name: 'Neha', emoji: '🧪', mins: 980 },
        { name: 'Aditya', emoji: '🌿', mins: 840 }
      ]
    }
  };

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

  function createDefaultState() {
    return {
      mode: 'timer',
      timerMinutes: 25,
      pomoWork: 25,
      pomoShort: 5,
      pomoLong: 15,
      pomoRound: 1, // 1..4
      pomoPhase: 'focus', // focus | short | long
      subject: 'Study',
      subjects: ['Study', 'Physics', 'Maths', 'Coding', 'Reading', 'Writing', 'Exam Prep'],
      strictMode: true,
      strictRule: 'cooldown', // hard | cooldown | phrase
      theme: 'emerald',
      sound: 'none',
      soundVolume: 0.45,
      dailyGoalMins: 240,
      streak: 12,
      blockedCount: 14,
      savedMinutes: 130,
      activeRoom: 'Entrance Exams',
      customRooms: {},
      guards: {
        blockReels: true,
        blockShorts: true,
        blockTikTok: true,
        ytBlockShorts: true,
        ytBlockHome: true,
        ytOnlyStudy: true,
        blockAdult: true
      },
      ytChannels: ['Khan Academy', 'MIT OCW', '3Blue1Brown', 'FreeCodeCamp'],
      blockedSites: ['instagram.com', 'x.com', 'tiktok.com'],
      apps: JSON.parse(JSON.stringify(DEFAULT_APPS)),
      schedules: JSON.parse(JSON.stringify(DEFAULT_SCHEDULES)),
      sessions: [
        { id: 'seed1', subject: 'Physics', mins: 45, date: daysAgoIso(0), mode: 'timer' },
        { id: 'seed2', subject: 'Maths', mins: 50, date: daysAgoIso(0), mode: 'pomodoro' },
        { id: 'seed3', subject: 'Study', mins: 60, date: daysAgoIso(1), mode: 'timer' },
        { id: 'seed4', subject: 'Coding', mins: 75, date: daysAgoIso(2), mode: 'pomodoro' },
        { id: 'seed5', subject: 'Reading', mins: 40, date: daysAgoIso(3), mode: 'timer' },
        { id: 'seed6', subject: 'Maths', mins: 90, date: daysAgoIso(4), mode: 'timer' },
        { id: 'seed7', subject: 'Physics', mins: 55, date: daysAgoIso(5), mode: 'pomodoro' },
        { id: 'seed8', subject: 'Study', mins: 35, date: daysAgoIso(6), mode: 'stopwatch' }
      ]
    };
  }

  function daysAgoIso(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString();
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return { ...createDefaultState(), ...parsed, guards: { ...createDefaultState().guards, ...(parsed.guards || {}) } };
    } catch {
      return createDefaultState();
    }
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* ignore storage quota */ }
  }

  // Session runtime state
  let session = {
    active: false,
    remainingSec: state.timerMinutes * 60,
    totalSec: state.timerMinutes * 60,
    elapsedSec: 0,
    intervalId: null,
    startedAt: null,
    cooldownTimerId: null
  };

  // PWA install prompt cache
  let deferredInstallPrompt = null;

  // ===================== DOM SHORTCUTS =====================
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ===================== TOAST =====================
  let toastTimeout;
  function showToast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // ===================== CLOCK =====================
  function updateStatusClock() {
    const now = new Date();
    const h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    const hh = h % 12 || 12;
    $('#statusClock').textContent = `${hh}:${m}`;
  }
  updateStatusClock();
  setInterval(updateStatusClock, 15000);

  // ===================== WEB AUDIO SYNTHESIZER (100% OFFLINE) =====================
  const AudioEngine = {
    ctx: null,
    gain: null,
    nodes: [],
    timers: [],
    current: 'none',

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
      this.nodes.forEach((n) => {
        try { if (n.stop) n.stop(); } catch {}
        try { if (n.disconnect) n.disconnect(); } catch {}
      });
      this.nodes = [];
      this.current = 'none';
      this.updateWaveUI();
    },

    setVolume(v) {
      state.soundVolume = v;
      if (this.gain && this.ctx) {
        this.gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
      }
      saveState();
    },

    makeNoiseBuffer(type) {
      const len = this.ctx.sampleRate * 3;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'brown') {
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 3.2;
        } else {
          data[i] = white * 0.45;
        }
      }
      return buf;
    },

    play(soundId) {
      this.stop();
      state.sound = soundId;
      saveState();
      if (soundId === 'none') {
        this.updateWaveUI();
        return;
      }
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
        src.connect(filter);
        filter.connect(this.gain);
        src.start();
        this.nodes.push(src, filter);

        if (soundId === 'rain') {
          const lfo = this.ctx.createOscillator();
          const lfoGain = this.ctx.createGain();
          lfo.frequency.value = 0.14;
          lfoGain.gain.value = 280;
          lfo.connect(lfoGain);
          lfoGain.connect(filter.frequency);
          lfo.start();
          this.nodes.push(lfo, lfoGain);
        }
      } else if (soundId === 'binaural') {
        const left = this.ctx.createOscillator();
        const right = this.ctx.createOscillator();
        const merger = this.ctx.createChannelMerger(2);
        const subGain = this.ctx.createGain();
        subGain.gain.value = 0.32;
        left.frequency.value = 200;
        right.frequency.value = 240; // 40Hz gamma focus beat
        left.connect(merger, 0, 0);
        right.connect(merger, 0, 1);
        merger.connect(subGain);
        subGain.connect(this.gain);
        left.start(); right.start();
        this.nodes.push(left, right, merger, subGain);
      } else if (soundId === 'ambience' || soundId === 'space') {
        const freqs = soundId === 'space' ? [65.4, 98, 130.8, 196] : [110, 164.8, 220, 277.2];
        const subGain = this.ctx.createGain();
        subGain.gain.value = 0.14;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = soundId === 'space' ? 420 : 650;
        subGain.connect(filter);
        filter.connect(this.gain);
        freqs.forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.value = f;
          osc.detune.value = (idx - 1.5) * 4;
          osc.connect(subGain);
          osc.start();
          this.nodes.push(osc);
        });
        this.nodes.push(subGain, filter);
      } else if (soundId === 'lofi') {
        // Warm soft vinyl crackle + gentle chord progression
        const vinyl = this.ctx.createBufferSource();
        vinyl.buffer = this.makeNoiseBuffer('brown');
        vinyl.loop = true;
        const vg = this.ctx.createGain();
        vg.gain.value = 0.16;
        vinyl.connect(vg);
        vg.connect(this.gain);
        vinyl.start();
        this.nodes.push(vinyl, vg);

        const chords = [
          [261.63, 329.63, 392.00, 493.88], // Cmaj7
          [220.00, 261.63, 329.63, 392.00], // Am7
          [174.61, 220.00, 261.63, 329.63], // Fmaj7
          [196.00, 246.94, 293.66, 349.23]  // G7
        ];
        let step = 0;
        const playChord = () => {
          if (!this.ctx || this.current !== 'lofi') return;
          const t = this.ctx.currentTime;
          chords[step % chords.length].forEach((freq) => {
            const osc = this.ctx.createOscillator();
            const env = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            env.gain.setValueAtTime(0.0001, t);
            env.gain.linearRampToValueAtTime(0.06, t + 0.35);
            env.gain.exponentialRampToValueAtTime(0.0001, t + 3.1);
            osc.connect(env);
            env.connect(this.gain);
            osc.start(t);
            osc.stop(t + 3.2);
          });
          step++;
        };
        playChord();
        this.timers.push(setInterval(playChord, 3200));
      }
      this.updateWaveUI();
    },

    chime() {
      if (!this.ensureCtx()) return;
      const t = this.ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        env.gain.setValueAtTime(0.001, t + i * 0.14);
        env.gain.linearRampToValueAtTime(0.14, t + i * 0.14 + 0.03);
        env.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.14 + 0.75);
        osc.connect(env);
        env.connect(this.ctx.destination);
        osc.start(t + i * 0.14);
        osc.stop(t + i * 0.14 + 0.8);
      });
    },

    updateWaveUI() {
      const info = SOUND_LIST.find((s) => s.id === state.sound) || SOUND_LIST[0];
      $('#miniAudioLabel').textContent = info.name;
      const isPlaying = this.current !== 'none';
      $('#miniWave').classList.toggle('paused', !isPlaying);
    }
  };

  // ===================== HELPERS =====================
  function formatClock(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    if (hrs > 0) return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function formatHoursMins(mins) {
    const m = Math.round(mins);
    const h = Math.floor(m / 60);
    const rem = m % 60;
    if (h === 0) return `${rem}m`;
    if (rem === 0) return `${h}h`;
    return `${h}h ${rem}m`;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  }

  function dateKey(iso) {
    const d = new Date(iso);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  }

  function getTodayFocusMinutes() {
    const tk = todayKey();
    return state.sessions.filter((s) => dateKey(s.date) === tk).reduce((a, b) => a + b.mins, 0);
  }

  // ===================== THEME =====================
  function applyTheme(themeId) {
    state.theme = themeId;
    document.documentElement.setAttribute('data-theme', themeId);
    saveState();
  }
  applyTheme(state.theme);

  // ===================== NAVIGATION =====================
  function switchTab(tabId) {
    $$('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === `screen-${tabId}`));
    $('#viewport').scrollTop = 0;
    if (tabId === 'stats') renderStats();
    if (tabId === 'groups') renderGroups();
    if (tabId === 'guard') renderGuard();
  }

  $$('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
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

  function renderHome() {
    $('#streakDays').textContent = `${state.streak}d streak`;
    $('#currentSubject').textContent = state.subject;
    $('#strictToggle').classList.toggle('on', state.strictMode);
    $('#strictToggle').setAttribute('aria-pressed', String(state.strictMode));

    $$('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === state.mode));
    $('#presetRow').style.display = state.mode === 'timer' ? 'flex' : 'none';
    $('#pomoPresetRow').style.display = state.mode === 'pomodoro' ? 'flex' : 'none';

    renderPomoDots($('#pomoDots'), state.mode === 'pomodoro');

    const ring = $('#homeRing');
    if (state.mode === 'stopwatch') {
      $('#homeTimerLabel').textContent = 'Stopwatch';
      $('#homeTimerDigits').textContent = '00:00';
      ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE * 0.25);
    } else if (state.mode === 'pomodoro') {
      $('#homeTimerLabel').textContent = `Pomodoro · Round ${state.pomoRound}/4`;
      $('#homeTimerDigits').textContent = formatClock(state.pomoWork * 60);
      ring.style.strokeDashoffset = '0';
    } else {
      $('#homeTimerLabel').textContent = 'Timer';
      $('#homeTimerDigits').textContent = formatClock(state.timerMinutes * 60);
      ring.style.strokeDashoffset = '0';
    }

    $$('#presetRow .chip').forEach((c) => {
      c.classList.toggle('active', Number(c.dataset.mins) === state.timerMinutes);
    });
    $$('#pomoPresetRow .chip').forEach((c) => {
      const [w] = c.dataset.pomo.split(',').map(Number);
      c.classList.toggle('active', w === state.pomoWork);
    });

    const blockedApps = state.apps.filter((a) => a.blocked).length;
    const feeds = (state.guards.blockReels || state.guards.blockShorts) ? 'Reels & Shorts' : 'Feeds open';
    $('#guardSummaryText').textContent = `🛡️ ${blockedApps} apps · ${feeds} · ${state.blockedSites.length} sites`;
  }

  $$('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      saveState();
      renderHome();
    });
  });

  $$('#presetRow .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.timerMinutes = Number(chip.dataset.mins);
      saveState();
      renderHome();
    });
  });

  $$('#pomoPresetRow .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const [w, s, l] = chip.dataset.pomo.split(',').map(Number);
      state.pomoWork = w; state.pomoShort = s; state.pomoLong = l;
      state.pomoRound = 1; state.pomoPhase = 'focus';
      saveState();
      renderHome();
    });
  });

  $('#strictToggle').addEventListener('click', () => {
    state.strictMode = !state.strictMode;
    saveState();
    renderHome();
    showToast(state.strictMode ? '🔒 Strict Mode armed' : 'Strict Mode turned off');
  });

  // ===================== ACTIVE FOCUS SESSION =====================
  function startFocusSession() {
    session.active = true;
    session.elapsedSec = 0;
    session.startedAt = new Date().toISOString();

    if (state.mode === 'timer') {
      session.totalSec = state.timerMinutes * 60;
      session.remainingSec = session.totalSec;
    } else if (state.mode === 'pomodoro') {
      const phaseMins = state.pomoPhase === 'focus' ? state.pomoWork : (state.pomoPhase === 'short' ? state.pomoShort : state.pomoLong);
      session.totalSec = phaseMins * 60;
      session.remainingSec = session.totalSec;
    } else {
      session.totalSec = 3600;
      session.remainingSec = 0;
    }

    if (state.sound !== 'none' && AudioEngine.current === 'none') {
      AudioEngine.play(state.sound);
    }

    updateActiveOverlayUI();
    $('#activeOverlay').classList.add('open');
    $('#activeOverlay').setAttribute('aria-hidden', 'false');

    clearInterval(session.intervalId);
    session.intervalId = setInterval(tickSession, 1000);
  }

  function tickSession() {
    if (!session.active) return;
    session.elapsedSec++;
    if (state.mode === 'stopwatch') {
      session.remainingSec = session.elapsedSec;
    } else {
      session.remainingSec--;
      if (session.remainingSec <= 0) {
        onTimerCompleted();
        return;
      }
    }
    updateActiveOverlayUI();
  }

  function updateActiveOverlayUI() {
    const isStrict = state.strictMode;
    $('#activeStrictPill').classList.toggle('locked', isStrict);
    $('#activeStrictIcon').textContent = isStrict ? '🔒' : '🛡️';
    $('#activeStrictText').textContent = isStrict ? 'Strict Mode on' : 'Flexible Mode';
    $('#stopBtnLabel').textContent = isStrict ? 'Stop Focus 🔒' : 'Stop Focus';
    $('#activeSubjectLabel').textContent = state.subject;

    renderPomoDots($('#activePomoDots'), state.mode === 'pomodoro');
    const ring = $('#activeRing');

    if (state.mode === 'stopwatch') {
      $('#activePhaseLabel').textContent = 'Stopwatch';
      $('#activeTimerDigits').textContent = formatClock(session.elapsedSec);
      const frac = (session.elapsedSec % 3600) / 3600;
      ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - frac));
    } else {
      const label = state.mode === 'pomodoro'
        ? (state.pomoPhase === 'focus' ? `Round ${state.pomoRound}/4` : (state.pomoPhase === 'short' ? 'Short Break' : 'Long Break'))
        : 'Timer';
      $('#activePhaseLabel').textContent = label;
      $('#activeTimerDigits').textContent = formatClock(session.remainingSec);
      const frac = Math.max(0, Math.min(1, 1 - session.remainingSec / session.totalSec));
      ring.style.strokeDashoffset = String(RING_CIRCUMFERENCE * frac);
    }
    AudioEngine.updateWaveUI();
  }

  function logSession(completed) {
    const mins = Math.max(1, Math.round(session.elapsedSec / 60));
    if (session.elapsedSec >= 30 || completed) {
      state.sessions.unshift({
        id: 's_' + Date.now(),
        subject: state.subject,
        mins,
        date: new Date().toISOString(),
        mode: state.mode
      });
      state.savedMinutes += Math.round(mins * 0.45);
      saveState();
      showToast(`✓ Logged ${mins}m of ${state.subject}`);
    }
  }

  function stopFocusSession(completed = false) {
    clearInterval(session.intervalId);
    clearInterval(session.cooldownTimerId);
    session.active = false;
    $('#activeOverlay').classList.remove('open');
    $('#activeOverlay').setAttribute('aria-hidden', 'true');
    if (completed || session.elapsedSec >= 30) {
      logSession(completed);
    }
    renderHome();
  }

  function onTimerCompleted() {
    AudioEngine.chime();
    if (navigator.vibrate) navigator.vibrate([120, 80, 120]);

    if (state.mode === 'pomodoro') {
      if (state.pomoPhase === 'focus') {
        logSession(true);
        session.elapsedSec = 0;
        if (state.pomoRound >= 4) {
          state.pomoPhase = 'long';
          session.totalSec = state.pomoLong * 60;
          showToast('🎉 4 rounds done! Long break started.');
        } else {
          state.pomoPhase = 'short';
          session.totalSec = state.pomoShort * 60;
          showToast('✨ Focus round done! Short break.');
        }
      } else {
        if (state.pomoPhase === 'long') state.pomoRound = 1;
        else state.pomoRound++;
        state.pomoPhase = 'focus';
        session.totalSec = state.pomoWork * 60;
        showToast(`🚀 Round ${state.pomoRound} — back to focus!`);
      }
      session.remainingSec = session.totalSec;
      saveState();
      updateActiveOverlayUI();
    } else {
      stopFocusSession(true);
      showToast('🎉 Focus session complete! Great work.');
    }
  }

  $('#startFocusBtn').addEventListener('click', startFocusSession);
  $('#activeAudioBtn').addEventListener('click', openSoundsSheet);

  $('#stopFocusBtn').addEventListener('click', () => {
    if (!state.strictMode) {
      openSheet(`
        <div class="sheet-handle"></div>
        <div class="sheet-header"><h3>End session?</h3><button class="btn-sm" data-close-sheet>Cancel</button></div>
        <p class="card-sub">You've focused for <strong>${formatClock(session.elapsedSec)}</strong> so far.</p>
        <div style="display:flex;gap:10px;margin-top:6px;">
          <button class="btn-secondary" data-close-sheet>Keep Going</button>
          <button class="btn-primary" id="confirmEndBtn" style="min-height:44px;font-size:14px;">End Session</button>
        </div>
      `);
      $('#confirmEndBtn').addEventListener('click', () => { closeSheet(); stopFocusSession(false); });
      return;
    }

    // Strict Mode safety behavior
    if (state.strictRule === 'hard') {
      openSheet(`
        <div class="sheet-handle"></div>
        <div class="sheet-header"><h3>🔒 Strict Mode Locked</h3><button class="btn-sm" data-close-sheet>Close</button></div>
        <p class="card-sub" style="font-size:13.5px;">Hard Lock is active. Stay strong — <strong>${formatClock(session.remainingSec)}</strong> remaining.</p>
        <p class="card-sub">Emergency calls, SMS &amp; maps remain accessible on native devices.</p>
        <button class="btn-primary" data-close-sheet style="margin-top:6px;">Back to Focus</button>
      `);
    } else if (state.strictRule === 'cooldown') {
      let wait = 15;
      openSheet(`
        <div class="sheet-handle"></div>
        <div class="sheet-header"><h3>🔒 Hold the line</h3><button class="btn-sm" data-close-sheet>Stay</button></div>
        <p class="card-sub" style="font-size:13.5px;">Take a breath. If this is an emergency, wait for the countdown to unlock exit.</p>
        <div style="text-align:center;font-family:var(--font-display);font-size:40px;font-weight:700;color:var(--warn);padding:8px 0;" class="tabular" id="coolNum">${wait}s</div>
        <button class="btn-primary" id="coolExitBtn" disabled style="opacity:0.45;">Unlock in ${wait}s</button>
      `);
      clearInterval(session.cooldownTimerId);
      session.cooldownTimerId = setInterval(() => {
        wait--;
        const numEl = $('#coolNum');
        const btnEl = $('#coolExitBtn');
        if (!numEl || !btnEl) { clearInterval(session.cooldownTimerId); return; }
        if (wait <= 0) {
          clearInterval(session.cooldownTimerId);
          numEl.textContent = 'Ready';
          btnEl.disabled = false;
          btnEl.style.opacity = '1';
          btnEl.textContent = 'End Session';
          btnEl.onclick = () => { closeSheet(); stopFocusSession(false); };
        } else {
          numEl.textContent = `${wait}s`;
          btnEl.textContent = `Unlock in ${wait}s`;
        }
      }, 1000);
    } else {
      const targetPhrase = 'I need a real break';
      openSheet(`
        <div class="sheet-handle"></div>
        <div class="sheet-header"><h3>🔒 Emergency Exit</h3><button class="btn-sm" data-close-sheet>Stay</button></div>
        <p class="card-sub">Type <strong>"${targetPhrase}"</strong> to unlock early:</p>
        <input class="input-field" id="phraseInput" placeholder="Type exact phrase..." autocomplete="off" />
        <button class="btn-primary" id="phraseExitBtn" disabled style="opacity:0.45;min-height:46px;">End Session</button>
      `);
      const inp = $('#phraseInput');
      const btn = $('#phraseExitBtn');
      inp.addEventListener('input', () => {
        const ok = inp.value.trim().toLowerCase() === targetPhrase.toLowerCase();
        btn.disabled = !ok;
        btn.style.opacity = ok ? '1' : '0.45';
      });
      btn.addEventListener('click', () => { closeSheet(); stopFocusSession(false); });
    }
  });

  // ===================== REUSABLE BOTTOM SHEET =====================
  function openSheet(html) {
    $('#sheetContent').innerHTML = html;
    $('#sheetBackdrop').classList.add('open');
    $$('[data-close-sheet]', $('#sheetContent')).forEach((el) => {
      el.addEventListener('click', closeSheet);
    });
  }

  function closeSheet() {
    clearInterval(session.cooldownTimerId);
    $('#sheetBackdrop').classList.remove('open');
  }

  $('#sheetBackdrop').addEventListener('click', (e) => {
    if (e.target === $('#sheetBackdrop')) closeSheet();
  });

  // Subjects Sheet
  $('#openSubjectsBtn').addEventListener('click', () => {
    const chips = state.subjects.map((sub) =>
      `<button class="chip ${sub === state.subject ? 'active' : ''}" data-pick-sub="${escapeHtml(sub)}">${escapeHtml(sub)}</button>`
    ).join('');
    openSheet(`
      <div class="sheet-handle"></div>
      <div class="sheet-header"><h3>Tag Session</h3><button class="btn-sm" data-close-sheet>Done</button></div>
      <div class="preset-row" style="justify-content:flex-start;">${chips}</div>
      <form class="inline-form" id="addSubForm">
        <input class="input-field" id="subInput" placeholder="New subject (e.g. Organic Chem)" maxlength="24" />
        <button class="btn-sm brand" type="submit">Add</button>
      </form>
    `);
    $$('[data-pick-sub]').forEach((b) => {
      b.addEventListener('click', () => {
        state.subject = b.dataset.pickSub;
        saveState();
        renderHome();
        closeSheet();
      });
    });
    $('#addSubForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $('#subInput').value.trim();
      if (!val) return;
      if (!state.subjects.includes(val)) state.subjects.push(val);
      state.subject = val;
      saveState();
      renderHome();
      closeSheet();
    });
  });

  // Sounds Sheet
  function openSoundsSheet() {
    const rows = SOUND_LIST.map((s) => {
      const active = state.sound === s.id;
      return `
        <button class="sound-row ${active ? 'active' : ''}" data-sound-id="${s.id}">
          <div class="sound-icon">${s.icon}</div>
          <div style="flex:1;">
            <div style="font-size:14px;font-weight:600;">${s.name}</div>
            <div style="font-size:12px;color:var(--text-muted);">${s.desc}</div>
          </div>
          ${active && s.id !== 'none' ? `<div class="waveform"><i></i><i></i><i></i><i></i></div>` : ''}
        </button>
      `;
    }).join('');
    openSheet(`
      <div class="sheet-handle"></div>
      <div class="sheet-header"><h3>Focus Sounds <span class="free-pill" style="margin-left:6px;">FREE</span></h3><button class="btn-sm" data-close-sheet>Done</button></div>
      <div style="display:flex;align-items:center;gap:10px;padding:2px 2px 6px;">
        <span style="font-size:12px;color:var(--text-muted);">Vol</span>
        <input type="range" id="soundVolSlider" min="0" max="1" step="0.05" value="${state.soundVolume}" />
      </div>
      <div class="list-stack" style="gap:8px;">${rows}</div>
    `);
    $('#soundVolSlider').addEventListener('input', (e) => AudioEngine.setVolume(Number(e.target.value)));
    $$('[data-sound-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioEngine.play(btn.dataset.soundId);
        openSoundsSheet();
        showToast(btn.dataset.soundId === 'none' ? 'Audio muted' : `Playing ${SOUND_LIST.find(x => x.id === btn.dataset.soundId).name}`);
      });
    });
  }
  $('#openSoundsBtn').addEventListener('click', openSoundsSheet);

  // Themes Sheet
  $('#openThemesBtn').addEventListener('click', () => {
    const cards = THEMES.map((t) => `
      <button class="theme-card ${state.theme === t.id ? 'active' : ''}" data-pick-theme="${t.id}">
        <div class="theme-swatch" style="background:${t.bg};"></div>
        <div style="font-size:13px;font-weight:600;">${t.name}</div>
      </button>
    `).join('');
    openSheet(`
      <div class="sheet-handle"></div>
      <div class="sheet-header"><h3>Focus Themes <span class="free-pill" style="margin-left:6px;">ALL FREE</span></h3><button class="btn-sm" data-close-sheet>Done</button></div>
      <div class="theme-grid">${cards}</div>
    `);
    $$('[data-pick-theme]').forEach((b) => {
      b.addEventListener('click', () => {
        applyTheme(b.dataset.pickTheme);
        closeSheet();
        showToast(`Theme: ${THEMES.find(x => x.id === b.dataset.pickTheme).name}`);
      });
    });
  });

  // ===================== GUARD TAB =====================
  function renderGuard() {
    $$('[data-guard-toggle]').forEach((sw) => {
      const k = sw.dataset.guardToggle;
      sw.classList.toggle('on', Boolean(state.guards[k]));
    });

    // YouTube channels
    $('#ytChannelsList').innerHTML = state.ytChannels.map((ch, idx) => `
      <span class="tag-chip">${escapeHtml(ch)} <button data-rm-ch="${idx}" aria-label="Remove ${escapeHtml(ch)}">×</button></span>
    `).join('');
    $$('[data-rm-ch]').forEach((b) => {
      b.addEventListener('click', () => {
        state.ytChannels.splice(Number(b.dataset.rmCh), 1);
        saveState();
        renderGuard();
      });
    });

    // Blocked apps list
    $('#blockedAppsList').innerHTML = state.apps.map((app, i) => `
      ${i > 0 ? '<div class="divider"></div>' : ''}
      <div class="card-row">
        <div style="display:flex;align-items:center;gap:11px;min-width:0;">
          <div class="card-icon-badge" style="font-size:20px;">${app.icon}</div>
          <div style="min-width:0;">
            <p class="card-title">${escapeHtml(app.name)}</p>
            <p class="card-sub tabular">${app.used}m / ${app.limit}m daily · <button style="color:var(--brand);font-size:12px;" data-cycle-limit="${app.id}">Edit limit</button></p>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button class="switch ${app.blocked ? 'on' : ''}" data-toggle-app="${app.id}" aria-label="Block ${app.name}"></button>
        </div>
      </div>
    `).join('');

    $$('[data-toggle-app]').forEach((b) => {
      b.addEventListener('click', () => {
        const app = state.apps.find((x) => x.id === b.dataset.toggleApp);
        if (!app) return;
        app.blocked = !app.blocked;
        saveState();
        renderGuard();
        renderHome();
      });
    });

    $$('[data-cycle-limit]').forEach((b) => {
      b.addEventListener('click', () => {
        const app = state.apps.find((x) => x.id === b.dataset.cycleLimit);
        if (!app) return;
        const steps = [15, 20, 30, 45, 60, 90];
        const nextIdx = (steps.indexOf(app.limit) + 1) % steps.length;
        app.limit = steps[nextIdx];
        saveState();
        renderGuard();
        showToast(`${app.name} limit set to ${app.limit}m/day`);
      });
    });

    // Blocked sites
    $('#blockedSitesList').innerHTML = state.blockedSites.map((site, idx) => `
      <span class="tag-chip">${escapeHtml(site)} <button data-rm-site="${idx}" aria-label="Remove ${escapeHtml(site)}">×</button></span>
    `).join('');
    $$('[data-rm-site]').forEach((b) => {
      b.addEventListener('click', () => {
        state.blockedSites.splice(Number(b.dataset.rmSite), 1);
        saveState();
        renderGuard();
        renderHome();
      });
    });

    // Auto Schedules
    const dayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    $('#schedulesList').innerHTML = state.schedules.map((sc) => `
      <div class="card">
        <div class="card-row">
          <div>
            <p class="card-title">${escapeHtml(sc.name)} ${sc.strict ? '<span style="color:var(--warn);font-size:12px;">🔒</span>' : ''}</p>
            <p class="card-sub tabular">${escapeHtml(sc.time)}</p>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button class="switch ${sc.enabled ? 'on' : ''}" data-toggle-sched="${sc.id}"></button>
            <button class="btn-sm danger" data-del-sched="${sc.id}" style="padding:4px 8px;">×</button>
          </div>
        </div>
        <div class="day-pills">
          ${dayLetters.map((d, idx) => `<span class="day-pill ${sc.days.includes(idx) ? 'on' : ''}">${d}</span>`).join('')}
        </div>
      </div>
    `).join('');

    $$('[data-toggle-sched]').forEach((b) => {
      b.addEventListener('click', () => {
        const sc = state.schedules.find((x) => x.id === b.dataset.toggleSched);
        if (sc) { sc.enabled = !sc.enabled; saveState(); renderGuard(); }
      });
    });
    $$('[data-del-sched]').forEach((b) => {
      b.addEventListener('click', () => {
        state.schedules = state.schedules.filter((x) => x.id !== b.dataset.delSched);
        saveState();
        renderGuard();
      });
    });
  }

  $$('[data-guard-toggle]').forEach((sw) => {
    sw.addEventListener('click', () => {
      const k = sw.dataset.guardToggle;
      state.guards[k] = !state.guards[k];
      saveState();
      renderGuard();
      renderHome();
    });
  });

  $('#addChannelForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('#channelInput').value.trim();
    if (!v) return;
    if (!state.ytChannels.includes(v)) state.ytChannels.push(v);
    $('#channelInput').value = '';
    saveState();
    renderGuard();
    showToast(`Whitelisted ${v}`);
  });

  $('#addSiteForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('#siteInput').value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (!v) return;
    if (!state.blockedSites.includes(v)) state.blockedSites.push(v);
    $('#siteInput').value = '';
    saveState();
    renderGuard();
    renderHome();
    showToast(`Blocked ${v}`);
  });

  $('#addScheduleBtn').addEventListener('click', () => {
    openSheet(`
      <div class="sheet-handle"></div>
      <div class="sheet-header"><h3>New Schedule</h3><button class="btn-sm" data-close-sheet>Cancel</button></div>
      <input class="input-field" id="scName" placeholder="Name (e.g. Evening Revision)" />
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <input class="input-field" id="scStart" type="time" value="18:00" />
        <input class="input-field" id="scEnd" type="time" value="20:30" />
      </div>
      <div class="card-row" style="padding:4px 0;">
        <span style="font-size:13.5px;">Lock with Strict Mode</span>
        <button class="switch on" id="scStrict"></button>
      </div>
      <button class="btn-primary" id="saveSchedBtn" style="min-height:46px;">Save Schedule</button>
    `);
    let scStrict = true;
    $('#scStrict').addEventListener('click', (e) => {
      scStrict = !scStrict;
      e.currentTarget.classList.toggle('on', scStrict);
    });
    $('#saveSchedBtn').addEventListener('click', () => {
      const name = $('#scName').value.trim() || 'Focus Block';
      const time = `${$('#scStart').value} – ${$('#scEnd').value}`;
      state.schedules.push({ id: 'sc_' + Date.now(), name, time, days: [1,2,3,4,5,6], enabled: true, strict: scStrict });
      saveState();
      renderGuard();
      closeSheet();
      showToast(`Added "${name}"`);
    });
  });

  // Preview Block Overlay
  $('#previewBlockBtn').addEventListener('click', () => {
    state.blockedCount++;
    saveState();
    const targetApp = state.apps.find((a) => a.blocked) || state.apps[0];
    $('#blockTargetBar').textContent = `${targetApp.domain}/reels`;
    $('#blockOverlayTitle').textContent = `${targetApp.name} is Guarded`;
    $('#blockResistCount').textContent = String(state.blockedCount);
    $('#blockOverlay').classList.add('open');
    $('#blockOverlay').setAttribute('aria-hidden', 'false');
  });
  $('#closeBlockBtn').addEventListener('click', () => {
    $('#blockOverlay').classList.remove('open');
    $('#blockOverlay').setAttribute('aria-hidden', 'true');
  });
  $('#blockDmsOnlyBtn').addEventListener('click', () => {
    $('#blockOverlay').classList.remove('open');
    $('#blockOverlay').setAttribute('aria-hidden', 'true');
    showToast('Opened DMs only — Reels stayed blocked');
  });

  // ===================== GROUPS TAB =====================
  function getAllRooms() {
    return { ...ROOM_DATA, ...state.customRooms };
  }

  function renderGroups() {
    const rooms = getAllRooms();
    if (!rooms[state.activeRoom]) state.activeRoom = Object.keys(rooms)[0];
    const room = rooms[state.activeRoom];

    $('#liveFocusingCount').textContent = `${room.live.toLocaleString()} focusing now`;
    $('#activeRoomName').textContent = state.activeRoom;
    $('#activeRoomCode').textContent = room.code;

    $('#roomTabs').innerHTML = Object.keys(rooms).map((name) => `
      <button class="chip ${name === state.activeRoom ? 'active' : ''}" data-room="${escapeHtml(name)}">${escapeHtml(name)}</button>
    `).join('');
    $$('[data-room]').forEach((b) => {
      b.addEventListener('click', () => { state.activeRoom = b.dataset.room; saveState(); renderGroups(); });
    });

    const myWeekMins = state.sessions.reduce((a, s) => a + s.mins, 0);
    const ranked = [
      ...room.members.map((m) => ({ ...m, isMe: false })),
      { name: 'You', emoji: '🛡️', mins: myWeekMins, isMe: true }
    ].sort((a, b) => b.mins - a.mins);

    const top3 = ranked.slice(0, 3);
    const order = [
      { idx: 1, cls: 'second', medal: '2' },
      { idx: 0, cls: 'first', medal: '1' },
      { idx: 2, cls: 'third', medal: '3' }
    ];
    $('#podium').innerHTML = order.map(({ idx, cls, medal }) => {
      const m = top3[idx];
      if (!m) return '<div></div>';
      return `
        <div class="podium-slot ${cls}">
          <div class="avatar-circle" style="background:var(--surface-elevated);">
            <span>${m.emoji}</span>
            <span class="rank-medal">${medal}</span>
          </div>
          <span class="podium-name">${escapeHtml(m.name)}</span>
          <span class="podium-hours tabular">${formatHoursMins(m.mins)}</span>
        </div>
      `;
    }).join('');

    $('#leaderList').innerHTML = ranked.slice(3).map((m, i) => `
      <div class="leader-row ${m.isMe ? 'me' : ''}">
        <span class="leader-rank tabular">${i + 4}</span>
        <div class="leader-avatar">${m.emoji}</div>
        <span style="font-size:14px;font-weight:${m.isMe ? '700' : '500'};">${escapeHtml(m.name)}${m.isMe ? ' <span class="free-pill" style="margin-left:4px;">LIVE</span>' : ''}</span>
        <span class="leader-time tabular">${formatHoursMins(m.mins)}</span>
      </div>
    `).join('');
  }

  $('#copyCodeBtn').addEventListener('click', () => {
    const code = $('#activeRoomCode').textContent;
    if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
    showToast(`Copied invite code: ${code}`);
  });

  $('#createRoomBtn').addEventListener('click', () => {
    openSheet(`
      <div class="sheet-handle"></div>
      <div class="sheet-header"><h3>Create Study Group</h3><button class="btn-sm" data-close-sheet>Close</button></div>
      <p class="card-sub">Invite friends with a free 6-character code — no account needed.</p>
      <input class="input-field" id="newRoomName" placeholder="Group name (e.g. Finals Squad)" maxlength="24" />
      <button class="btn-primary" id="saveRoomBtn" style="min-height:46px;">Create Group</button>
    `);
    $('#saveRoomBtn').addEventListener('click', () => {
      const name = $('#newRoomName').value.trim();
      if (!name) return;
      const code = Math.random().toString(36).substring(2, 8).toUpperCase();
      state.customRooms[name] = {
        code, live: 3,
        members: [
          { name: 'Alex', emoji: '📚', mins: 420 },
          { name: 'Sam', emoji: '☕', mins: 290 }
        ]
      };
      state.activeRoom = name;
      saveState();
      renderGroups();
      closeSheet();
      showToast(`Created "${name}" (${code})`);
    });
  });

  // ===================== STATS TAB =====================
  function renderStats() {
    const todayMins = getTodayFocusMinutes();
    const goalMins = state.dailyGoalMins;
    const pct = Math.min(100, Math.round((todayMins / goalMins) * 100));

    $('#goalBadgeText').textContent = formatHoursMins(goalMins);
    $('#statsTodayText').textContent = formatHoursMins(todayMins);
    $('#statsGoalPct').textContent = `${pct}% of ${formatHoursMins(goalMins)} daily goal`;
    $('#goalRingPct').textContent = `${pct}%`;
    $('#goalRingCircle').style.strokeDashoffset = String(GOAL_CIRCUMFERENCE * (1 - pct / 100));

    $('#statBlockedCount').textContent = String(state.blockedCount);
    $('#statSavedTime').textContent = formatHoursMins(state.savedMinutes);
    $('#statSessionCount').textContent = String(state.sessions.length);

    // Weekly bar chart (last 7 days)
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const days = [];
    let weekSum = 0;
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dk = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const mins = state.sessions.filter((s) => dateKey(s.date) === dk).reduce((a, b) => a + b.mins, 0);
      weekSum += mins;
      days.push({ label: dayNames[d.getDay()], mins, today: i === 0 });
    }
    const maxMins = Math.max(60, ...days.map((d) => d.mins));
    $('#weekTotalLabel').textContent = `${formatHoursMins(weekSum)} total`;
    $('#weeklyChart').innerHTML = days.map((d) => {
      const h = d.mins > 0 ? Math.max(8, Math.round((d.mins / maxMins) * 100)) : 4;
      return `
        <div class="bar-col ${d.today ? 'today' : ''}" title="${d.label}: ${formatHoursMins(d.mins)}">
          <div class="bar-track"><div class="bar-fill" style="height:${h}%;"></div></div>
          <span class="bar-day">${d.label}</span>
        </div>
      `;
    }).join('');

    // Subject breakdown
    const subMap = {};
    let totalAll = 0;
    state.sessions.forEach((s) => {
      subMap[s.subject] = (subMap[s.subject] || 0) + s.mins;
      totalAll += s.mins;
    });
    const subEntries = Object.entries(subMap).sort((a, b) => b[1] - a[1]);
    $('#subjectBreakdown').innerHTML = subEntries.length ? subEntries.map(([sub, mins]) => {
      const p = totalAll ? Math.round((mins / totalAll) * 100) : 0;
      return `
        <div class="subj-row">
          <div class="subj-meta"><span>${escapeHtml(sub)}</span><span class="tabular" style="color:var(--text-muted);">${formatHoursMins(mins)} (${p}%)</span></div>
          <div class="subj-track"><div class="subj-fill" style="width:${p}%;"></div></div>
        </div>
      `;
    }).join('') : '<p class="card-sub">Start a focus session to see your subject breakdown.</p>';

    // History list
    $('#sessionHistory').innerHTML = state.sessions.slice(0, 8).map((s) => {
      const dt = new Date(s.date);
      const when = dateKey(s.date) === todayKey() ? 'Today' : dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      return `
        <div class="card card-row" style="padding:12px 14px;">
          <div>
            <p class="card-title" style="font-size:14px;">${escapeHtml(s.subject)} · <span style="color:var(--brand);" class="tabular">${formatHoursMins(s.mins)}</span></p>
            <p class="card-sub" style="margin-top:2px;">${when} · ${escapeHtml(s.mode)}</p>
          </div>
          <button class="btn-sm danger" data-del-sess="${s.id}" style="padding:4px 9px;">Delete</button>
        </div>
      `;
    }).join('');
    $$('[data-del-sess]').forEach((b) => {
      b.addEventListener('click', () => {
        state.sessions = state.sessions.filter((x) => x.id !== b.dataset.delSess);
        saveState();
        renderStats();
      });
    });
  }

  $('#editGoalBtn').addEventListener('click', () => {
    openSheet(`
      <div class="sheet-handle"></div>
      <div class="sheet-header"><h3>Daily Focus Goal</h3><button class="btn-sm" data-close-sheet>Close</button></div>
      <div style="text-align:center;font-family:var(--font-display);font-size:34px;font-weight:700;color:var(--brand);" class="tabular" id="goalPreview">${formatHoursMins(state.dailyGoalMins)}</div>
      <input type="range" id="goalRange" min="60" max="600" step="30" value="${state.dailyGoalMins}" />
      <button class="btn-primary" id="saveGoalBtn" style="min-height:46px;">Save Goal</button>
    `);
    $('#goalRange').addEventListener('input', (e) => {
      $('#goalPreview').textContent = formatHoursMins(Number(e.target.value));
    });
    $('#saveGoalBtn').addEventListener('click', () => {
      state.dailyGoalMins = Number($('#goalRange').value);
      saveState();
      renderStats();
      closeSheet();
      showToast(`Goal updated to ${formatHoursMins(state.dailyGoalMins)}`);
    });
  });

  // ===================== SETTINGS TAB =====================
  function renderSettings() {
    $$('#strictRuleChips .chip').forEach((c) => {
      c.classList.toggle('active', c.dataset.rule === state.strictRule);
    });
  }
  $$('#strictRuleChips .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.strictRule = chip.dataset.rule;
      saveState();
      renderSettings();
      showToast(`Strict exit rule: ${chip.textContent}`);
    });
  });

  $('#exportDataBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focus-guard-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded');
  });

  $('#resetDataBtn').addEventListener('click', () => {
    openSheet(`
      <div class="sheet-handle"></div>
      <div class="sheet-header"><h3>Reset Local Data?</h3><button class="btn-sm" data-close-sheet>Cancel</button></div>
      <p class="card-sub">This clears your focus history, custom schedules, and tags on this device.</p>
      <button class="btn-primary" id="confirmResetBtn" style="background:var(--danger);color:#fff;min-height:46px;">Reset Everything</button>
    `);
    $('#confirmResetBtn').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      state = createDefaultState();
      applyTheme(state.theme);
      renderHome(); renderGuard(); renderGroups(); renderStats(); renderSettings();
      closeSheet();
      showToast('All local data reset');
    });
  });

  // ===================== PWA INSTALL HANDLER =====================
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    $('#desktopInstallBtn').style.display = 'inline-flex';
  });

  async function triggerInstall() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') showToast('🎉 Focus Guard installed!');
      deferredInstallPrompt = null;
      $('#desktopInstallBtn').style.display = 'none';
    } else {
      openSheet(`
        <div class="sheet-handle"></div>
        <div class="sheet-header"><h3>Install on Your Phone</h3><button class="btn-sm" data-close-sheet>Got it</button></div>
        <p class="card-sub" style="font-size:13.5px;line-height:1.55;">
          <strong>Android (Chrome):</strong> Tap the <strong>⋮ menu</strong> → <strong>Add to Home screen</strong> / <strong>Install app</strong>.<br/><br/>
          <strong>iPhone (Safari):</strong> Tap the <strong>Share icon</strong> → <strong>Add to Home Screen</strong>.<br/><br/>
          100% free — works offline right from your home screen.
        </p>
      `);
    }
  }
  $('#desktopInstallBtn').addEventListener('click', triggerInstall);
  $('#settingsInstallBtn').addEventListener('click', triggerInstall);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // ===================== INITIAL RENDER =====================
  renderHome();
  renderGuard();
  renderGroups();
  renderStats();
  renderSettings();
  AudioEngine.updateWaveUI();
})();
