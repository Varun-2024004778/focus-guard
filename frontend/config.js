/* Focus Guard Frontend Config — Change API URL here or inside Settings tab */
(function () {
  const saved = localStorage.getItem('focus_guard_api_url');
  const host = window.location.hostname;
  const port = window.location.port;
  const isLocal = host === 'localhost' || host === '127.0.0.1';
  const inferred =
    !isLocal && window.location.protocol.startsWith('http')
      ? (port === '3000' ? `${window.location.protocol}//${host}:4000/api` : `${window.location.origin}/api`)
      : 'http://localhost:4000/api';

  window.FOCUS_GUARD_CONFIG = {
    API_BASE_URL: saved || inferred,
    setApiUrl(url) {
      const cleaned = String(url || '').trim().replace(/\/+$/, '');
      if (cleaned) {
        localStorage.setItem('focus_guard_api_url', cleaned);
        window.FOCUS_GUARD_CONFIG.API_BASE_URL = cleaned;
      } else {
        localStorage.removeItem('focus_guard_api_url');
        window.FOCUS_GUARD_CONFIG.API_BASE_URL = inferred;
      }
      return window.FOCUS_GUARD_CONFIG.API_BASE_URL;
    }
  };
})();
