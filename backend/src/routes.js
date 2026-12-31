'use strict';

const {
  cleanString,
  cleanDomain,
  cleanInt,
  cleanFloat,
  sanitizeDeviceId,
  isValidTimeRange
} = require('./validators');

const VALID_MODES = new Set(['timer', 'pomodoro', 'stopwatch']);
const VALID_CATEGORIES = new Set(['distracting', 'mixed', 'productive']);
const VALID_STRICT_RULES = new Set(['hard', 'cooldown', 'phrase']);
const VALID_THEMES = new Set(['emerald', 'aurora', 'midnight', 'space', 'library']);
const VALID_SOUNDS = new Set(['none', 'lofi', 'ambience', 'white', 'brown', 'rain', 'space', 'binaural']);
const VALID_GUARD_KEYS = new Set([
  'blockReels', 'blockShorts', 'blockTikTok',
  'ytBlockShorts', 'ytBlockHome', 'ytOnlyStudy', 'blockAdult'
]);

function handleApi(method, pathname, query, body, headers, store) {
  const deviceId = sanitizeDeviceId(headers['x-device-id']);
  const user = store.getUser(deviceId);
  const touch = () => { user.updatedAt = new Date().toISOString(); store.save(); };

  // Health
  if (method === 'GET' && pathname === '/api/health') {
    return {
      status: 200,
      data: {
        ok: true,
        service: 'focus-guard-backend',
        version: '1.0.0',
        freeForever: true,
        paymentsEnabled: false,
        uptimeSec: Math.round(process.uptime()),
        usersCount: Object.keys(store.data.users).length
      }
    };
  }

  // Profile / Full User State
  if (method === 'GET' && pathname === '/api/profile') {
    return { status: 200, data: { profile: user, stats: store.computeStats(user) } };
  }

  if (method === 'PATCH' && pathname === '/api/profile') {
    const b = body || {};
    if (b.mode !== undefined && VALID_MODES.has(b.mode)) user.mode = b.mode;
    if (b.timerMinutes !== undefined) user.timerMinutes = cleanInt(b.timerMinutes, 1, 240, user.timerMinutes);
    if (b.pomoWork !== undefined) user.pomoWork = cleanInt(b.pomoWork, 5, 120, user.pomoWork);
    if (b.pomoShort !== undefined) user.pomoShort = cleanInt(b.pomoShort, 1, 30, user.pomoShort);
    if (b.pomoLong !== undefined) user.pomoLong = cleanInt(b.pomoLong, 5, 60, user.pomoLong);
    if (b.pomoRound !== undefined) user.pomoRound = cleanInt(b.pomoRound, 1, 4, user.pomoRound);
    if (b.pomoPhase === 'focus' || b.pomoPhase === 'short' || b.pomoPhase === 'long') user.pomoPhase = b.pomoPhase;
    if (b.subject !== undefined) {
      const sub = cleanString(b.subject, 24);
      if (sub) {
        user.subject = sub;
        if (!user.subjects.includes(sub)) user.subjects.push(sub);
      }
    }
    if (typeof b.strictMode === 'boolean') user.strictMode = b.strictMode;
    if (b.strictRule !== undefined && VALID_STRICT_RULES.has(b.strictRule)) user.strictRule = b.strictRule;
    if (b.theme !== undefined && VALID_THEMES.has(b.theme)) user.theme = b.theme;
    if (b.sound !== undefined && VALID_SOUNDS.has(b.sound)) user.sound = b.sound;
    if (b.soundVolume !== undefined) user.soundVolume = cleanFloat(b.soundVolume, 0, 1, user.soundVolume);
    if (b.dailyGoalMins !== undefined) user.dailyGoalMins = cleanInt(b.dailyGoalMins, 30, 720, user.dailyGoalMins);
    if (b.studyDaysTarget !== undefined) user.studyDaysTarget = cleanInt(b.studyDaysTarget, 1, 30, user.studyDaysTarget || 25);
    if (b.displayName !== undefined) {
      const dn = cleanString(b.displayName, 24);
      if (dn) user.displayName = dn;
    }
    if (b.emoji !== undefined) {
      const em = cleanString(b.emoji, 8);
      if (em) user.emoji = em;
    }
    touch();
    return { status: 200, data: { profile: user, stats: store.computeStats(user) } };
  }

  // Subjects
  if (method === 'POST' && pathname === '/api/subjects') {
    const name = cleanString((body || {}).name, 24);
    if (!name) return { status: 400, data: { error: 'Subject name is required' } };
    if (!user.subjects.includes(name)) user.subjects.push(name);
    user.subject = name;
    touch();
    return { status: 201, data: { subject: user.subject, subjects: user.subjects } };
  }

  // Export & Reset
  if (method === 'GET' && pathname === '/api/export') {
    return { status: 200, data: user };
  }
  if (method === 'POST' && pathname === '/api/reset') {
    const fresh = store.resetUser(deviceId);
    return { status: 200, data: { profile: fresh, stats: store.computeStats(fresh) } };
  }

  // Sessions
  if (method === 'GET' && pathname === '/api/sessions') {
    const limit = cleanInt(query.limit, 1, 200, 50);
    const subjectFilter = cleanString(query.subject || '', 24).toLowerCase();
    let list = user.sessions;
    if (subjectFilter) list = list.filter((s) => s.subject.toLowerCase() === subjectFilter);
    return { status: 200, data: { sessions: list.slice(0, limit), total: list.length } };
  }

  if (method === 'POST' && pathname === '/api/sessions') {
    const b = body || {};
    const rawMins = Number(b.mins);
    if (!Number.isFinite(rawMins) || rawMins < 1 || rawMins > 720) {
      return { status: 400, data: { error: 'mins must be between 1 and 720' } };
    }
    const mins = Math.round(rawMins);
    const subject = cleanString(b.subject || user.subject, 24) || 'Study';
    const mode = VALID_MODES.has(b.mode) ? b.mode : user.mode;
    const entry = {
      id: 's_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      subject,
      mins,
      date: b.date && !Number.isNaN(Date.parse(b.date)) ? new Date(b.date).toISOString() : new Date().toISOString(),
      mode
    };
    user.sessions.unshift(entry);
    user.savedMinutes += Math.round(mins * 0.45);
    if (!user.subjects.includes(subject)) user.subjects.push(subject);
    touch();
    return { status: 201, data: { session: entry, stats: store.computeStats(user) } };
  }

  const sessionMatch = pathname.match(/^\/api\/sessions\/([^/]+)$/);
  if (sessionMatch) {
    const id = decodeURIComponent(sessionMatch[1]);
    const idx = user.sessions.findIndex((s) => s.id === id);
    if (idx === -1) return { status: 404, data: { error: 'Session not found' } };
    if (method === 'PATCH') {
      const b = body || {};
      if (b.subject !== undefined) {
        const sub = cleanString(b.subject, 24);
        if (sub) user.sessions[idx].subject = sub;
      }
      if (b.mins !== undefined) user.sessions[idx].mins = cleanInt(b.mins, 1, 720, user.sessions[idx].mins);
      touch();
      return { status: 200, data: { session: user.sessions[idx], stats: store.computeStats(user) } };
    }
    if (method === 'DELETE') {
      const [removed] = user.sessions.splice(idx, 1);
      touch();
      return { status: 200, data: { deleted: removed.id, stats: store.computeStats(user) } };
    }
  }

  // Stats
  if (method === 'GET' && pathname === '/api/stats') {
    const stats = store.computeStats(user);
    store.save();
    return { status: 200, data: stats };
  }

  // 30-Day Study Record & Target Tracker
  if (method === 'GET' && pathname === '/api/history/30d') {
    const history = store.compute30DayHistory(user);
    store.save();
    return { status: 200, data: history };
  }

  if (method === 'PATCH' && pathname === '/api/history/target') {
    const b = body || {};
    if (b.studyDaysTarget !== undefined) {
      user.studyDaysTarget = cleanInt(b.studyDaysTarget, 1, 30, user.studyDaysTarget || 25);
    }
    if (typeof b.toggleRestDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.toggleRestDate)) {
      if (!Array.isArray(user.restDates)) user.restDates = [];
      const idx = user.restDates.indexOf(b.toggleRestDate);
      if (idx === -1) user.restDates.push(b.toggleRestDate);
      else user.restDates.splice(idx, 1);
    }
    const history = store.compute30DayHistory(user);
    touch();
    return { status: 200, data: history };
  }

  // Phone App Usage & Distraction Detection
  if (method === 'GET' && pathname === '/api/usage') {
    return { status: 200, data: store.computeUsageInsights(user) };
  }

  if (method === 'POST' && pathname === '/api/usage/log') {
    const b = body || {};
    const addMins = cleanInt(b.mins, 0, 720, 0);
    const addOpens = cleanInt(b.opens, 0, 200, addMins > 0 ? 1 : 0);
    let app = b.appId ? user.apps.find((a) => a.id === String(b.appId)) : null;

    if (!app) {
      const name = cleanString(b.name, 28);
      if (!name) return { status: 400, data: { error: 'appId or app name is required' } };
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('app-' + Date.now());
      app = user.apps.find((a) => a.id === slug || a.name.toLowerCase() === name.toLowerCase());
      if (!app) {
        const category = VALID_CATEGORIES.has(b.category) ? b.category : store.classifyApp(name);
        app = {
          id: slug,
          name,
          icon: cleanString(b.icon, 4) || (category === 'distracting' ? '📱' : category === 'mixed' ? '🌐' : '📘'),
          category,
          blocked: category === 'distracting',
          limit: cleanInt(b.limit, 5, 360, category === 'productive' ? 180 : 30),
          used: 0,
          opens: 0,
          domain: cleanDomain(b.domain || (slug + '.com'))
        };
        user.apps.push(app);
      }
    }

    app.used = Math.min(720, (Number(app.used) || 0) + addMins);
    app.opens = Math.min(500, (Number(app.opens) || 0) + addOpens);
    if (addOpens > 0) user.phoneUnlocks = (Number(user.phoneUnlocks) || 0) + addOpens;
    if (b.category && VALID_CATEGORIES.has(b.category)) app.category = b.category;
    touch();
    return { status: 201, data: { app, usage: store.computeUsageInsights(user) } };
  }

  // Batch sync endpoint for native Android UsageStatsManager / iOS collector
  if (method === 'POST' && pathname === '/api/usage/sync') {
    const b = body || {};
    if (b.phoneUnlocks !== undefined) {
      user.phoneUnlocks = cleanInt(b.phoneUnlocks, 0, 5000, user.phoneUnlocks || 0);
    }
    if (Array.isArray(b.apps)) {
      for (const incoming of b.apps.slice(0, 100)) {
        const name = cleanString(incoming.name || incoming.id, 32);
        if (!name) continue;
        const slug = cleanString(incoming.id || name, 32).toLowerCase().replace(/[^a-z0-9]+/g, '-');
        let app = user.apps.find((a) => a.id === slug || a.name.toLowerCase() === name.toLowerCase());
        if (!app) {
          const category = VALID_CATEGORIES.has(incoming.category) ? incoming.category : store.classifyApp(name);
          app = {
            id: slug,
            name,
            icon: cleanString(incoming.icon, 4) || '📱',
            category,
            blocked: category === 'distracting',
            limit: cleanInt(incoming.limit, 5, 360, category === 'productive' ? 180 : 30),
            used: 0,
            opens: 0,
            domain: cleanDomain(incoming.domain || (slug + '.com'))
          };
          user.apps.push(app);
        }
        if (incoming.used !== undefined) app.used = cleanInt(incoming.used, 0, 1440, app.used);
        if (incoming.opens !== undefined) app.opens = cleanInt(incoming.opens, 0, 1000, app.opens);
        if (incoming.category && VALID_CATEGORIES.has(incoming.category)) app.category = incoming.category;
      }
    }
    touch();
    return { status: 200, data: store.computeUsageInsights(user) };
  }

  // Guards
  if (method === 'GET' && pathname === '/api/guards') {
    return {
      status: 200,
      data: {
        guards: user.guards,
        apps: user.apps,
        ytChannels: user.ytChannels,
        blockedSites: user.blockedSites,
        schedules: user.schedules,
        blockedCount: user.blockedCount
      }
    };
  }

  if (method === 'PATCH' && pathname === '/api/guards/toggles') {
    const b = body || {};
    for (const [k, v] of Object.entries(b)) {
      if (VALID_GUARD_KEYS.has(k) && typeof v === 'boolean') {
        user.guards[k] = v;
      }
    }
    touch();
    return { status: 200, data: { guards: user.guards } };
  }

  if (method === 'POST' && pathname === '/api/guards/block-event') {
    user.blockedCount += 1;
    touch();
    return { status: 200, data: { blockedCount: user.blockedCount } };
  }

  const appMatch = pathname.match(/^\/api\/guards\/apps\/([^/]+)$/);
  if (appMatch && method === 'PATCH') {
    const appId = decodeURIComponent(appMatch[1]);
    const app = user.apps.find((a) => a.id === appId);
    if (!app) return { status: 404, data: { error: 'App not found' } };
    const b = body || {};
    if (typeof b.blocked === 'boolean') app.blocked = b.blocked;
    if (b.limit !== undefined) app.limit = cleanInt(b.limit, 5, 360, app.limit);
    if (b.used !== undefined) app.used = cleanInt(b.used, 0, 720, app.used);
    if (b.opens !== undefined) app.opens = cleanInt(b.opens, 0, 1000, app.opens || 0);
    if (b.category !== undefined && VALID_CATEGORIES.has(b.category)) app.category = b.category;
    touch();
    return { status: 200, data: { app, apps: user.apps } };
  }

  // YouTube study channels
  if (method === 'POST' && pathname === '/api/guards/channels') {
    const name = cleanString((body || {}).name, 48);
    if (!name) return { status: 400, data: { error: 'Channel name is required' } };
    if (!user.ytChannels.includes(name)) user.ytChannels.push(name);
    touch();
    return { status: 201, data: { ytChannels: user.ytChannels } };
  }
  const chMatch = pathname.match(/^\/api\/guards\/channels\/(.+)$/);
  if (chMatch && method === 'DELETE') {
    const target = decodeURIComponent(chMatch[1]);
    user.ytChannels = user.ytChannels.filter((c) => c !== target);
    touch();
    return { status: 200, data: { ytChannels: user.ytChannels } };
  }

  // Blocked sites
  if (method === 'POST' && pathname === '/api/guards/sites') {
    const domain = cleanDomain((body || {}).domain);
    if (!domain || !domain.includes('.')) return { status: 400, data: { error: 'Valid domain is required (e.g. reddit.com)' } };
    if (!user.blockedSites.includes(domain)) user.blockedSites.push(domain);
    touch();
    return { status: 201, data: { blockedSites: user.blockedSites } };
  }
  const siteMatch = pathname.match(/^\/api\/guards\/sites\/(.+)$/);
  if (siteMatch && method === 'DELETE') {
    const target = decodeURIComponent(siteMatch[1]);
    user.blockedSites = user.blockedSites.filter((s) => s !== target);
    touch();
    return { status: 200, data: { blockedSites: user.blockedSites } };
  }

  // Schedules
  if (method === 'POST' && pathname === '/api/guards/schedules') {
    const b = body || {};
    const name = cleanString(b.name, 36) || 'Focus Block';
    const time = isValidTimeRange(b.time) ? b.time.trim() : '18:00 – 20:00';
    const days = Array.isArray(b.days) ? b.days.map(Number).filter((d) => d >= 0 && d <= 6) : [1, 2, 3, 4, 5, 6];
    const sched = {
      id: 'sc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      name,
      time,
      days: days.length ? [...new Set(days)].sort() : [1, 2, 3, 4, 5],
      enabled: b.enabled !== false,
      strict: Boolean(b.strict)
    };
    user.schedules.push(sched);
    touch();
    return { status: 201, data: { schedule: sched, schedules: user.schedules } };
  }
  const schedMatch = pathname.match(/^\/api\/guards\/schedules\/([^/]+)$/);
  if (schedMatch) {
    const id = decodeURIComponent(schedMatch[1]);
    const idx = user.schedules.findIndex((s) => s.id === id);
    if (idx === -1) return { status: 404, data: { error: 'Schedule not found' } };
    if (method === 'PATCH') {
      const b = body || {};
      const sc = user.schedules[idx];
      if (b.name !== undefined) { const n = cleanString(b.name, 36); if (n) sc.name = n; }
      if (b.time !== undefined && isValidTimeRange(b.time)) sc.time = b.time.trim();
      if (typeof b.enabled === 'boolean') sc.enabled = b.enabled;
      if (typeof b.strict === 'boolean') sc.strict = b.strict;
      if (Array.isArray(b.days)) sc.days = [...new Set(b.days.map(Number).filter((d) => d >= 0 && d <= 6))].sort();
      touch();
      return { status: 200, data: { schedule: sc, schedules: user.schedules } };
    }
    if (method === 'DELETE') {
      user.schedules.splice(idx, 1);
      touch();
      return { status: 200, data: { deleted: id, schedules: user.schedules } };
    }
  }

  return { status: 404, data: { error: `Unknown endpoint: ${method} ${pathname}` } };
}

module.exports = { handleApi };
