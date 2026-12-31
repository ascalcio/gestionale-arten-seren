/**
 * Client API CORS-safe verso Google Apps Script (POST text/plain) — v6.0.0
 * Include Cache istantanea in sessionStorage (0 ms cambio pagina) con invalidazione automatica
 * su ogni azione di scrittura e aggiornamento in sottofondo (stale-while-revalidate).
 */
(function () {
  const TOKEN_KEY = 'as_gestionale_token_v2';
  const USER_KEY = 'as_gestionale_user_v2';
  const PERMS_KEY = 'as_gestionale_perms_v2';
  const CACHE_PREFIX = 'as_cache_v5::';

  const CACHEABLE_ACTIONS = new Set([
    'dashboard.get',
    'config.getPublic',
    'atleti.list',
    'visite.list',
    'genitori.list',
    'listino.list',
    'ordiniMateriale.list',
    'pagamenti.situazioneIscrizioni',
    'pagamenti.listGlobaleTotali',
    'economia.analytics',
    'tesoreria.get',
    'promemoria.list',
    'radar.list',
    'primaSquadra.get',
    'campo4.init',
    'campo4.allenamentiData',
    'campo4.convocabili',
    'campo4.campoGiorno',
    'campo4.partiteList',
    'fase5.comunicazioniData',
    'fase5.fabbisognoData',
    'fase5.stagioneList',
    'fase5.preiscrizioniList',
    'fase5.scadenzarioList',
    'fase5.sponsorList',
    'campo4.valutazioniList',
    'campo4.libreriaList',
    'campo4.infortuniList',
    'fase5.staffList',
    'fase5.eventiList',
    'fase5.inventarioList',
    'fase5.rinnovoCandidati',
    'v6.libroSociList',
    'v6.verbaliList',
    'v6.rimborsiList',
    'v6.visiteCodaList',
    'v6.pianiRatealiList',
    'v6.calendarioUnico'
  ]);

  const CACHE_TTL_MS = 180000; // 3 minuti di validita per apertura istantanea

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
    clearCache();
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(PERMS_KEY);
    clearCache();
  }

  function makeCacheKey(action, payload) {
    try {
      return CACHE_PREFIX + action + '::' + JSON.stringify(payload || {});
    } catch (_) {
      return CACHE_PREFIX + action;
    }
  }

  function readCache(key) {
    try {
      const raw = sessionStorage.getItem(key);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (!obj || (Date.now() - obj.ts) > CACHE_TTL_MS) {
        sessionStorage.removeItem(key);
        return null;
      }
      return obj.res;
    } catch (_) {
      return null;
    }
  }

  function writeCache(key, res) {
    try {
      sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), res: res }));
    } catch (_) {
      // sessionStorage pieno: svuota cache e riprova
      clearCache();
      try { sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), res: res })); } catch (__) {}
    }
  }

  function clearCache(prefixAction) {
    try {
      const keysToRemove = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const k = sessionStorage.key(i);
        if (!k || k.indexOf(CACHE_PREFIX) !== 0) continue;
        if (!prefixAction || k.indexOf(CACHE_PREFIX + prefixAction) === 0) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => sessionStorage.removeItem(k));
    } catch (_) {}
  }

  async function fetchRaw(action, payload, opts) {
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

  async function callApi(action, payload, opts) {
    if (!isLiveMode()) {
      return { ok: false, error: 'Backend Apps Script non configurato (API_URL vuoto).' };
    }

    const isRead = CACHEABLE_ACTIONS.has(action);
    const forceFresh = Boolean(opts && opts.forceFresh);

    const NON_MUTATING = new Set([
      'health.ping', 'auth.me', 'config.getAdmin', 'utenti.list', 'audit.list',
      'atleti.get', 'atleti.checkDuplicates', 'documenti.list', 'categorie.list',
      'pagamenti.listAtleta', 'quote.simulatoreFamiglia', 'quote.simulatoreMateriale',
      'campo4.giocatoriAppello', 'campo4.storicoGiocatore',
      'fase5.exportRicevute', 'fase5.exportRosa', 'fase5.famiglie730List', 'app.bootstrap', 'v6.rendicontoModelloD', 'v6.aiAsk'
    ]);
    // Solo le vere operazioni di scrittura invalidano la cache (aprire una scheda non svuota più le liste!)
    if (!isRead && !NON_MUTATING.has(action)) {
      clearCache();
    }

    if (isRead && !forceFresh) {
      const cKey = makeCacheKey(action, payload);
      const cached = readCache(cKey);
      if (cached && cached.ok) {
        // Stale-while-revalidate: aggiorna silenziosamente in sottofondo
        fetchRaw(action, payload, opts).then((fresh) => {
          if (fresh && fresh.ok) {
            writeCache(cKey, fresh);
            if (opts && typeof opts.onRefresh === 'function') opts.onRefresh(fresh);
          }
        }).catch(() => {});
        return cached;
      }
      const fresh = await fetchRaw(action, payload, opts);
      if (fresh && fresh.ok) writeCache(cKey, fresh);
      return fresh;
    }

    const fresh = await fetchRaw(action, payload, opts);
    if (isRead && fresh && fresh.ok) {
      writeCache(makeCacheKey(action, payload), fresh);
    }
    return fresh;
  }

  function seedCache(action, payload, data) {
    if (!CACHEABLE_ACTIONS.has(action)) return;
    writeCache(makeCacheKey(action, payload || {}), { ok: true, data: data });
  }

  window.AS_API = { isLiveMode, getSession, saveSession, clearSession, clearCache, seedCache, callApi };
})();
