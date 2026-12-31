/* Focus Guard REST API Client (Offline-Friendly, Zero Auth Fees) */
(function () {
  const DEVICE_KEY = 'focus_guard_device_id';

  function getDeviceId() {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = 'dev_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  }

  let statusListener = null;
  let lastOnline = false;

  function setOnline(flag) {
    lastOnline = flag;
    if (typeof statusListener === 'function') statusListener(flag);
  }

  async function request(method, path, body) {
    const base = window.FOCUS_GUARD_CONFIG.API_BASE_URL.replace(/\/+$/, '');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3500);
    try {
      const opts = {
        method,
        headers: {
          'Content-Type': 'application/json',
          'X-Device-Id': getDeviceId()
        },
        signal: ctrl.signal
      };
      if (body !== undefined) opts.body = JSON.stringify(body);
      const res = await fetch(`${base}${path}`, opts);
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setOnline(true); // Server responded, just a 4xx/5xx error
        const err = new Error(data.error || `HTTP ${res.status}`);
        err.status = res.status;
        throw err;
      }
      setOnline(true);
      return data;
    } catch (err) {
      clearTimeout(timer);
      if (err && typeof err.status === 'number') throw err;
      setOnline(false);
      throw err;
    }
  }

  window.FocusGuardAPI = {
    getDeviceId,
    isOnline: () => lastOnline,
    onStatusChange(fn) { statusListener = fn; },

    health: () => request('GET', '/health'),
    getProfile: () => request('GET', '/profile'),
    updateProfile: (patch) => request('PATCH', '/profile', patch),
    addSubject: (name) => request('POST', '/subjects', { name }),
    exportData: () => request('GET', '/export'),
    resetData: () => request('POST', '/reset'),

    getSessions: (query = '') => request('GET', `/sessions${query}`),
    logSession: (payload) => request('POST', '/sessions', payload),
    deleteSession: (id) => request('DELETE', `/sessions/${encodeURIComponent(id)}`),
    getStats: () => request('GET', '/stats'),

    get30DayHistory: () => request('GET', '/history/30d'),
    updateHistoryTarget: (payload) => request('PATCH', '/history/target', payload),

    getUsage: () => request('GET', '/usage'),
    logUsage: (payload) => request('POST', '/usage/log', payload),
    syncUsage: (payload) => request('POST', '/usage/sync', payload),

    getGuards: () => request('GET', '/guards'),
    updateGuardToggles: (patch) => request('PATCH', '/guards/toggles', patch),
    updateApp: (id, patch) => request('PATCH', `/guards/apps/${encodeURIComponent(id)}`, patch),
    recordBlockEvent: () => request('POST', '/guards/block-event'),
    addChannel: (name) => request('POST', '/guards/channels', { name }),
    removeChannel: (name) => request('DELETE', `/guards/channels/${encodeURIComponent(name)}`),
    addSite: (domain) => request('POST', '/guards/sites', { domain }),
    removeSite: (domain) => request('DELETE', `/guards/sites/${encodeURIComponent(domain)}`),
    addSchedule: (payload) => request('POST', '/guards/schedules', payload),
    updateSchedule: (id, patch) => request('PATCH', `/guards/schedules/${encodeURIComponent(id)}`, patch),
    deleteSchedule: (id) => request('DELETE', `/guards/schedules/${encodeURIComponent(id)}`)
  };
})();
