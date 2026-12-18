/**
 * Client API CORS-safe verso Google Apps Script (POST text/plain).
 * Mantiene il token in localStorage e gestisce timeout esteso per upload foto/PDF.
 */
(function () {
  const TOKEN_KEY = 'as_gestionale_token_v2';
  const USER_KEY = 'as_gestionale_user_v2';
  const PERMS_KEY = 'as_gestionale_perms_v2';

  function isLiveMode() {
    return Boolean(window.APP_CONFIG && /^https:\/\/script\.google\.com\/.+\/exec/.test(window.APP_CONFIG.API_URL));
  }

  function getSession() {
    try {
      const token = localStorage.getItem(TOKEN_KEY) || '';
      const user = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
      const perms = JSON.parse(localStorage.getItem(PERMS_KEY) || 'null');
      if (!token || !user) return null;
      return { token, user, perms };
    } catch (_) {
      return null;
    }
  }

  function saveSession(token, user, perms) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(PERMS_KEY, JSON.stringify(perms));
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(PERMS_KEY);
  }

  async function callApi(action, payload, opts) {
    if (!isLiveMode()) {
      return { ok: false, error: 'Backend Apps Script non configurato (API_URL vuoto).' };
    }
    const session = getSession();
    const body = JSON.stringify({
      action: action,
      token: session ? session.token : '',
      payload: payload || {}
    });

    const isUpload = action === 'documenti.upload' || (action === 'visite.save' && payload && Array.isArray(payload.allegati) && payload.allegati.length > 0);
    const timeoutMs = (opts && opts.timeoutMs) ? opts.timeoutMs : (isUpload ? 55000 : 28000);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(window.APP_CONFIG.API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: body,
        signal: controller.signal
      });
      const json = await res.json();
      if (json && json.code === 'UNAUTHORIZED') {
        clearSession();
      }
      return json;
    } catch (err) {
      if (err.name === 'AbortError') {
        return { ok: false, error: isUpload ? 'Upload troppo lento o file troppo pesante. Riprova con connessione stabile o foto più leggera.' : 'Connessione lenta o server non raggiungibile. Riprova tra qualche secondo.' };
      }
      return { ok: false, error: 'Impossibile contattare il server. Controlla la rete o API_URL.' };
    } finally {
      clearTimeout(timer);
    }
  }

  window.AS_API = { isLiveMode, getSession, saveSession, clearSession, callApi };
})();
