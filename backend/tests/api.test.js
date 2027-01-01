'use strict';

const assert = require('assert');
const http = require('http');
const os = require('os');
const path = require('path');
const fs = require('fs');
const { JsonStore } = require('../src/db');
const { handleApi } = require('../src/routes');

const tmpFile = path.join(os.tmpdir(), `fg-test-${Date.now()}.json`);
const store = new JsonStore(tmpFile);
const headers = { 'x-device-id': 'test-device-1' };

function call(method, pathname, body = {}, query = {}, hdrs = headers) {
  return handleApi(method, pathname, query, body, hdrs, store);
}

try {
  // 1. Health
  const h = call('GET', '/api/health');
  assert.strictEqual(h.status, 200);
  assert.strictEqual(h.data.freeForever, true);
  assert.strictEqual(h.data.paymentsEnabled, false);

  // 2. Profile & update
  const p0 = call('GET', '/api/profile');
  assert.strictEqual(p0.status, 200);
  assert.strictEqual(p0.data.profile.subject, 'Study');

  const p1 = call('PATCH', '/api/profile', { theme: 'aurora', dailyGoalMins: 300, strictMode: false });
  assert.strictEqual(p1.status, 200);
  assert.strictEqual(p1.data.profile.theme, 'aurora');
  assert.strictEqual(p1.data.profile.dailyGoalMins, 300);
  assert.strictEqual(p1.data.profile.strictMode, false);

  // 3. Log, edit, delete session
  const s1 = call('POST', '/api/sessions', { subject: 'Algorithms', mins: 45, mode: 'pomodoro' });
  assert.strictEqual(s1.status, 201);
  const sid = s1.data.session.id;

  const sList = call('GET', '/api/sessions', {}, { subject: 'Algorithms' });
  assert.strictEqual(sList.data.sessions.length, 1);

  const sEdit = call('PATCH', `/api/sessions/${sid}`, { mins: 60 });
  assert.strictEqual(sEdit.status, 200);
  assert.strictEqual(sEdit.data.session.mins, 60);

  const sDel = call('DELETE', `/api/sessions/${sid}`);
  assert.strictEqual(sDel.status, 200);

  // 4. Guards & schedules
  const gt = call('PATCH', '/api/guards/toggles', { blockReels: false, ytOnlyStudy: true });
  assert.strictEqual(gt.data.guards.blockReels, false);

  const ch = call('POST', '/api/guards/channels', { name: 'Fireship' });
  assert.strictEqual(ch.status, 201);
  assert.ok(ch.data.ytChannels.includes('Fireship'));

  const chDel = call('DELETE', '/api/guards/channels/Fireship');
  assert.ok(!chDel.data.ytChannels.includes('Fireship'));

  const st = call('POST', '/api/guards/sites', { domain: 'https://www.youtube.com/shorts' });
  assert.strictEqual(st.status, 201);
  assert.ok(st.data.blockedSites.includes('youtube.com'));

  const sc = call('POST', '/api/guards/schedules', { name: 'Evening Lab', time: '18:00 – 20:00', strict: true });
  assert.strictEqual(sc.status, 201);
  const scDel = call('DELETE', `/api/guards/schedules/${sc.data.schedule.id}`);
  assert.strictEqual(scDel.status, 200);

  const be = call('POST', '/api/guards/block-event');
  assert.strictEqual(be.status, 200);

  // 5. Phone usage tracking & distraction detection
  const uLog = call('POST', '/api/usage/log', { name: 'Netflix', mins: 45, opens: 5 });
  assert.strictEqual(uLog.status, 201);
  assert.strictEqual(uLog.data.app.category, 'distracting');

  const u0 = call('GET', '/api/usage');
  assert.strictEqual(u0.status, 200);
  assert.ok(u0.data.totalScreenMins > 0);
  assert.ok(u0.data.topDistraction);
  assert.ok(u0.data.verdict.includes(u0.data.topDistraction.name));

  const uSync = call('POST', '/api/usage/sync', { phoneUnlocks: 42, apps: [{ id: 'bgmi', name: 'BGMI', used: 90, opens: 6 }] });
  assert.strictEqual(uSync.status, 200);
  assert.strictEqual(uSync.data.phoneUnlocks, 42);
  assert.strictEqual(uSync.data.topDistraction.name, 'BGMI');

  const uCat = call('PATCH', '/api/guards/apps/bgmi', { category: 'distracting', blocked: true });
  assert.strictEqual(uCat.status, 200);
  assert.strictEqual(uCat.data.app.blocked, true);

  // 6. 30-day study record & target tracking
  const s30 = call('POST', '/api/sessions', { subject: 'Study', mins: 60, mode: 'timer' });
  assert.strictEqual(s30.status, 201);
  const h30 = call('GET', '/api/history/30d');
  assert.strictEqual(h30.status, 200);
  assert.strictEqual(h30.data.days.length, 30);
  assert.ok(h30.data.daysStudied > 0);
  assert.strictEqual(typeof h30.data.daysRemaining, 'number');

  const sampleRestDate = h30.data.days[0].date;
  const hUpd = call('PATCH', '/api/history/target', { studyDaysTarget: 28, toggleRestDate: sampleRestDate });
  assert.strictEqual(hUpd.status, 200);
  assert.strictEqual(hUpd.data.studyDaysTarget, 28);

  // 7. Export & reset
  const ex = call('GET', '/api/export');
  assert.strictEqual(ex.status, 200);
  const rs = call('POST', '/api/reset');
  assert.strictEqual(rs.data.profile.theme, 'emerald');

  // 7. Invalid route & validation
  assert.strictEqual(call('POST', '/api/sessions', { mins: 0 }).status, 400);
  assert.strictEqual(call('GET', '/api/nope').status, 404);

  console.log('ALL BACKEND API TESTS PASSED!');
} finally {
  if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
}
