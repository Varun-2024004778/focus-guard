'use strict';

const fs = require('fs');
const path = require('path');

const DATA_FILE = process.env.DATA_FILE
  ? path.resolve(process.cwd(), process.env.DATA_FILE)
  : path.resolve(__dirname, '..', 'data', 'db.json');

function daysAgoIso(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function createDefaultUser(deviceId) {
  return {
    deviceId,
    displayName: 'You',
    emoji: '🛡️',
    mode: 'timer',
    timerMinutes: 25,
    pomoWork: 25,
    pomoShort: 5,
    pomoLong: 15,
    pomoRound: 1,
    pomoPhase: 'focus',
    subject: 'Study',
    subjects: ['Study', 'Physics', 'Maths', 'Coding', 'Reading', 'Writing', 'Exam Prep'],
    strictMode: true,
    strictRule: 'cooldown',
    theme: 'emerald',
    sound: 'none',
    soundVolume: 0.45,
    dailyGoalMins: 240,
    studyDaysTarget: 25,
    streak: 12,
    blockedCount: 14,
    savedMinutes: 130,
    phoneUnlocks: 34,
    restDates: [],
    dailyRecords: {},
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
    apps: [
      { id: 'instagram', name: 'Instagram', icon: '📸', category: 'distracting', blocked: true, limit: 30, used: 54, opens: 19, domain: 'instagram.com' },
      { id: 'youtube', name: 'YouTube', icon: '▶️', category: 'mixed', blocked: true, limit: 45, used: 42, opens: 11, domain: 'youtube.com' },
      { id: 'tiktok', name: 'TikTok', icon: '🎵', category: 'distracting', blocked: true, limit: 20, used: 28, opens: 14, domain: 'tiktok.com' },
      { id: 'snapchat', name: 'Snapchat', icon: '👻', category: 'distracting', blocked: true, limit: 15, used: 12, opens: 9, domain: 'snapchat.com' },
      { id: 'x', name: 'X (Twitter)', icon: '𝕏', category: 'distracting', blocked: false, limit: 20, used: 16, opens: 8, domain: 'x.com' },
      { id: 'reddit', name: 'Reddit', icon: '👽', category: 'distracting', blocked: false, limit: 25, used: 14, opens: 6, domain: 'reddit.com' },
      { id: 'whatsapp', name: 'WhatsApp', icon: '💬', category: 'mixed', blocked: false, limit: 40, used: 22, opens: 18, domain: 'web.whatsapp.com' },
      { id: 'notion', name: 'Notion', icon: '📝', category: 'productive', blocked: false, limit: 180, used: 38, opens: 5, domain: 'notion.so' },
      { id: 'docs', name: 'Study PDFs', icon: '📚', category: 'productive', blocked: false, limit: 240, used: 64, opens: 4, domain: 'scholar.google.com' }
    ],
    schedules: [
      { id: 's1', name: 'Morning Study', time: '06:00 – 09:00', days: [1, 2, 3, 4, 5, 6], enabled: true, strict: true },
      { id: 's2', name: 'Deep Work Block', time: '14:00 – 17:00', days: [1, 2, 3, 4, 5], enabled: true, strict: false },
      { id: 's3', name: 'Sleep Guard', time: '23:00 – 06:00', days: [0, 1, 2, 3, 4, 5, 6], enabled: true, strict: true }
    ],
    sessions: [
      { id: 'seed1', subject: 'Physics', mins: 45, date: daysAgoIso(0), mode: 'timer' },
      { id: 'seed2', subject: 'Maths', mins: 50, date: daysAgoIso(0), mode: 'pomodoro' },
      { id: 'seed3', subject: 'Study', mins: 120, date: daysAgoIso(1), mode: 'timer' },
      { id: 'seed4', subject: 'Coding', mins: 185, date: daysAgoIso(2), mode: 'pomodoro' },
      { id: 'seed5', subject: 'Reading', mins: 250, date: daysAgoIso(3), mode: 'timer' },
      { id: 'seed6', subject: 'Maths', mins: 240, date: daysAgoIso(4), mode: 'timer' },
      { id: 'seed7', subject: 'Physics', mins: 155, date: daysAgoIso(5), mode: 'pomodoro' },
      { id: 'seed8', subject: 'Study', mins: 90, date: daysAgoIso(6), mode: 'stopwatch' },
      { id: 'seed9', subject: 'Exam Prep', mins: 260, date: daysAgoIso(7), mode: 'pomodoro' },
      { id: 'seed10', subject: 'Physics', mins: 240, date: daysAgoIso(8), mode: 'timer' },
      { id: 'seed11', subject: 'Maths', mins: 190, date: daysAgoIso(9), mode: 'timer' },
      { id: 'seed12', subject: 'Coding', mins: 270, date: daysAgoIso(10), mode: 'pomodoro' },
      { id: 'seed13', subject: 'Study', mins: 140, date: daysAgoIso(12), mode: 'timer' },
      { id: 'seed14', subject: 'Reading', mins: 255, date: daysAgoIso(13), mode: 'timer' },
      { id: 'seed15', subject: 'Physics', mins: 245, date: daysAgoIso(14), mode: 'pomodoro' },
      { id: 'seed16', subject: 'Maths', mins: 110, date: daysAgoIso(15), mode: 'timer' },
      { id: 'seed17', subject: 'Exam Prep', mins: 260, date: daysAgoIso(17), mode: 'timer' },
      { id: 'seed18', subject: 'Study', mins: 240, date: daysAgoIso(18), mode: 'pomodoro' },
      { id: 'seed19', subject: 'Coding', mins: 95, date: daysAgoIso(19), mode: 'timer' },
      { id: 'seed20', subject: 'Physics', mins: 250, date: daysAgoIso(21), mode: 'timer' },
      { id: 'seed21', subject: 'Maths', mins: 170, date: daysAgoIso(22), mode: 'pomodoro' },
      { id: 'seed22', subject: 'Study', mins: 240, date: daysAgoIso(24), mode: 'timer' },
      { id: 'seed23', subject: 'Reading', mins: 130, date: daysAgoIso(26), mode: 'stopwatch' },
      { id: 'seed24', subject: 'Exam Prep', mins: 280, date: daysAgoIso(28), mode: 'pomodoro' }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

class JsonStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.data = this._load();
  }

  _load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.users) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn('[db] Failed to load existing DB, recreating:', err.message);
    }
    const fresh = {
      version: 1,
      users: {}
    };
    this._write(fresh);
    return fresh;
  }

  _write(obj) {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });
    const tmp = `${this.filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
    fs.renameSync(tmp, this.filePath);
  }

  save() {
    this._write(this.data);
  }

  getUser(deviceId) {
    if (!this.data.users[deviceId]) {
      this.data.users[deviceId] = createDefaultUser(deviceId);
      this.save();
    }
    return this.data.users[deviceId];
  }

  resetUser(deviceId) {
    this.data.users[deviceId] = createDefaultUser(deviceId);
    this.save();
    return this.data.users[deviceId];
  }

  computeStats(user) {
    const now = new Date();
    const keyOf = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const todayKey = keyOf(now);

    const todayMins = user.sessions
      .filter((s) => keyOf(new Date(s.date)) === todayKey)
      .reduce((sum, s) => sum + s.mins, 0);

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weekly = [];
    let weekTotalMins = 0;
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dk = keyOf(d);
      const mins = user.sessions
        .filter((s) => keyOf(new Date(s.date)) === dk)
        .reduce((sum, s) => sum + s.mins, 0);
      weekTotalMins += mins;
      weekly.push({ label: dayNames[d.getDay()], mins, today: i === 0 });
    }

    const subMap = {};
    let totalAllMins = 0;
    for (const s of user.sessions) {
      subMap[s.subject] = (subMap[s.subject] || 0) + s.mins;
      totalAllMins += s.mins;
    }
    const subjects = Object.entries(subMap)
      .map(([subject, mins]) => ({
        subject,
        mins,
        pct: totalAllMins ? Math.round((mins / totalAllMins) * 100) : 0
      }))
      .sort((a, b) => b.mins - a.mins);

    return {
      todayMins,
      dailyGoalMins: user.dailyGoalMins,
      goalPct: Math.min(100, Math.round((todayMins / user.dailyGoalMins) * 100)),
      blockedCount: user.blockedCount,
      savedMinutes: user.savedMinutes,
      sessionCount: user.sessions.length,
      streak: user.streak,
      weekTotalMins,
      weekly,
      subjects,
      usage: this.computeUsageInsights(user),
      history30d: this.compute30DayHistory(user)
    };
  }

  _isoDayKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  compute30DayHistory(user) {
    const goalMins = Number(user.dailyGoalMins) || 240;
    const studyDaysTarget = Math.max(1, Math.min(30, Number(user.studyDaysTarget) || 25));
    const restSet = new Set(Array.isArray(user.restDates) ? user.restDates : []);
    const stored = user.dailyRecords && typeof user.dailyRecords === 'object' ? user.dailyRecords : {};
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    // Bucket all sessions by YYYY-MM-DD
    const sessMap = {};
    for (const s of (user.sessions || [])) {
      const dk = this._isoDayKey(new Date(s.date));
      if (!sessMap[dk]) sessMap[dk] = { mins: 0, count: 0 };
      sessMap[dk].mins += Number(s.mins) || 0;
      sessMap[dk].count += 1;
    }

    const days = [];
    let daysStudied = 0;
    let daysGoalHit = 0;
    let restDays = 0;
    let totalFocusMins30d = 0;
    let bestStreak30d = 0;
    let runningStreak = 0;

    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const dk = this._isoDayKey(d);
      const bucket = sessMap[dk] || { mins: 0, count: 0 };
      const saved = stored[dk] || {};
      const focusMins = bucket.mins;
      const isRest = restSet.has(dk);
      const isToday = i === 0;

      let status = 'missed';
      if (focusMins >= goalMins) status = 'hit';
      else if (focusMins > 0) status = 'partial';
      else if (isRest) status = 'rest';

      if (focusMins > 0) {
        daysStudied += 1;
        totalFocusMins30d += focusMins;
        runningStreak += 1;
        if (runningStreak > bestStreak30d) bestStreak30d = runningStreak;
      } else if (!isRest) {
        runningStreak = 0;
      }
      if (status === 'hit') daysGoalHit += 1;
      if (isRest && focusMins === 0) restDays += 1;

      const dayRecord = {
        date: dk,
        dayNum: d.getDate(),
        weekday: dayNames[d.getDay()],
        label: `${monthNames[d.getMonth()]} ${d.getDate()}`,
        focusMins,
        goalMins,
        sessionsCount: bucket.count,
        blockedCount: isToday ? (Number(user.blockedCount) || 0) : (Number(saved.blockedCount) || 0),
        status,
        isRest,
        isToday
      };

      // Persist snapshot for the rolling 30-day record
      stored[dk] = {
        focusMins: dayRecord.focusMins,
        goalMins: dayRecord.goalMins,
        sessionsCount: dayRecord.sessionsCount,
        blockedCount: dayRecord.blockedCount,
        status: dayRecord.status
      };
      days.push(dayRecord);
    }

    // Keep only the last 30 days in dailyRecords
    const validKeys = new Set(days.map((d) => d.date));
    for (const k of Object.keys(stored)) {
      if (!validKeys.has(k)) delete stored[k];
    }
    user.dailyRecords = stored;

    // Current streak from today backwards
    let currentStreak = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].focusMins > 0) currentStreak += 1;
      else if (days[i].isRest || days[i].isToday) continue;
      else break;
    }

    const daysRemaining = Math.max(0, studyDaysTarget - daysStudied);
    const targetProgressPct = Math.min(100, Math.round((daysStudied / studyDaysTarget) * 100));
    const avgDailyMins30d = Math.round(totalFocusMins30d / 30);

    return {
      windowDays: 30,
      studyDaysTarget,
      daysStudied,
      daysGoalHit,
      daysMissed: 30 - daysStudied - restDays,
      restDays,
      daysRemaining,
      targetProgressPct,
      totalFocusMins30d,
      avgDailyMins30d,
      currentStreak,
      bestStreak30d,
      days
    };
  }

  classifyApp(name = '') {
    const n = name.toLowerCase();
    if (/insta|tiktok|snap|reel|short|facebook|twitter|\bx\b|reddit|netflix|prime|hotstar|twitch|game|bgmi|pubg|freefire|clash|roblox|discord|pinterest|tinder/.test(n)) {
      return 'distracting';
    }
    if (/youtube|whatsapp|telegram|chrome|browser|safari|spotify|music/.test(n)) {
      return 'mixed';
    }
    return 'productive';
  }

  computeUsageInsights(user) {
    const apps = (user.apps || []).map((a) => ({
      ...a,
      category: a.category || this.classifyApp(a.name),
      used: Number(a.used) || 0,
      opens: Number(a.opens) || 0,
      limit: Number(a.limit) || 30
    }));

    let distractingMins = 0;
    let mixedMins = 0;
    let productiveMins = 0;
    for (const a of apps) {
      if (a.category === 'distracting') distractingMins += a.used;
      else if (a.category === 'mixed') mixedMins += a.used;
      else productiveMins += a.used;
    }
    const totalScreenMins = distractingMins + mixedMins + productiveMins;
    const weightedDistraction = distractingMins + mixedMins * 0.45;
    const distractionScore = totalScreenMins
      ? Math.min(100, Math.round((weightedDistraction / totalScreenMins) * 100))
      : 0;

    const enriched = apps
      .map((a) => {
        const pctOfLimit = a.limit > 0 ? Math.round((a.used / a.limit) * 100) : 0;
        const pctOfTotal = totalScreenMins > 0 ? Math.round((a.used / totalScreenMins) * 100) : 0;
        const isOverLimit = a.category !== 'productive' && a.used > a.limit;
        const isNearLimit = a.category !== 'productive' && !isOverLimit && pctOfLimit >= 80;
        const reasons = [];
        if (isOverLimit) reasons.push(`Over ${a.limit}m limit by ${a.used - a.limit}m`);
        else if (isNearLimit) reasons.push(`${pctOfLimit}% of ${a.limit}m limit used`);
        if (a.opens >= 12 && a.category !== 'productive') reasons.push(`Opened ${a.opens}× today`);
        if (a.category === 'distracting' && !a.blocked) reasons.push('Currently unblocked');
        return {
          ...a,
          pctOfLimit,
          pctOfTotal,
          isOverLimit,
          isNearLimit,
          reason: reasons.join(' · ') || (a.category === 'productive' ? 'Productive app' : 'Within daily limit')
        };
      })
      .sort((a, b) => b.used - a.used);

    const distractingCandidates = enriched.filter((a) => a.category !== 'productive' && a.used > 0);
    const topDistraction =
      distractingCandidates.find((a) => a.category === 'distracting') || distractingCandidates[0] || null;

    const alerts = enriched
      .filter((a) => a.isOverLimit || a.isNearLimit || (a.category === 'distracting' && a.opens >= 12))
      .map((a) => ({
        appId: a.id,
        name: a.name,
        icon: a.icon,
        severity: a.isOverLimit ? 'high' : 'medium',
        blocked: a.blocked,
        message: `${a.name}: ${a.reason}`
      }));

    let verdict = 'Great discipline — no heavy distractions detected today.';
    if (topDistraction && distractingMins >= 60) {
      verdict = `${topDistraction.name} is your #1 distraction (${topDistraction.used}m today${topDistraction.isOverLimit ? `, ${topDistraction.used - topDistraction.limit}m over limit` : ''}). ${distractingMins}m total went to distracting apps.`;
    } else if (topDistraction && topDistraction.used > 0) {
      verdict = `Watch ${topDistraction.name} (${topDistraction.used}m today). Distracting apps make up ${distractionScore}% of your tracked phone time.`;
    }

    return {
      totalScreenMins,
      distractingMins,
      mixedMins,
      productiveMins,
      distractionScore,
      phoneUnlocks: Number(user.phoneUnlocks) || 0,
      topDistraction,
      alerts,
      verdict,
      apps: enriched
    };
  }
}

module.exports = { JsonStore, DATA_FILE, createDefaultUser };
