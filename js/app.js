/**
 * App shell PWA — v6.0.0 ("Arten Seren OS") (ASD Arten Seren Calcio).
 * Include: Login sicuro, menu dinamico per ruolo (DIREZIONE / SEGRETERIA / MISTER),
 * Dashboard live, Simulatore Sconto Fratelli & Borsa Solidale (esempio reale verificabile),
 * Gestione Utenti/PIN & Config/Audit (solo DIREZIONE) e guida installazione telefono.
 */
(function () {
  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="7" x2="16" y2="7"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="16" r="1"/><circle cx="15" cy="16" r="1"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><circle cx="17" cy="9" r="2.5"/><path d="M18.5 14.5c2 .6 3.5 2.2 3.5 4.5"/></svg>',
    field: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><line x1="12" y1="5" x2="12" y2="19"/><circle cx="12" cy="12" r="2.5"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 3.5v5.5c0 4.8-3.4 8-8 9-4.6-1-8-4.2-8-9V6.5L12 3z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.4 8.4 0 0 1-12 7.5L3 20l1.3-4.6A8.4 8.4 0 1 1 21 11.5z"/></svg>',
    tools: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>'
  };

  const CATEGORIE_FALLBACK = [
    { categoria: 'BABY SCHOOL', quotaStandard: 25, quotaPrimaIscrizione: 25, quotaMetaStagione: 0, scontoFratelliPerc: 0 },
    { categoria: 'PICCOLI AMICI', quotaStandard: 50, quotaPrimaIscrizione: 50, quotaMetaStagione: 0, scontoFratelliPerc: 0 },
    { categoria: 'PRIMI CALCI', quotaStandard: 250, quotaPrimaIscrizione: 50, quotaMetaStagione: 0, scontoFratelliPerc: 50 },
    { categoria: 'PULCINI', quotaStandard: 250, quotaPrimaIscrizione: 50, quotaMetaStagione: 0, scontoFratelliPerc: 50 },
    { categoria: 'ESORDIENTI', quotaStandard: 250, quotaPrimaIscrizione: 50, quotaMetaStagione: 0, scontoFratelliPerc: 50 },
    { categoria: 'GIOVANISSIMI', quotaStandard: 350, quotaPrimaIscrizione: 50, quotaMetaStagione: 0, scontoFratelliPerc: 50 },
    { categoria: 'ALLIEVI', quotaStandard: 350, quotaPrimaIscrizione: 50, quotaMetaStagione: 0, scontoFratelliPerc: 50 },
    { categoria: 'PRIMA SQUADRA', quotaStandard: 0, quotaPrimaIscrizione: 0, quotaMetaStagione: 0, scontoFratelliPerc: 0 }
  ];

  const MATERIALE_FALLBACK = [
    { id: 'KIT-000001', nome: 'KIT START ABBIGLIAMENTO COMPLETO', prezzo: 120, gratuitoPrimaSquadra: true },
    { id: 'ART-000013', nome: 'SCALDA COLLO', prezzo: 15, gratuitoPrimaSquadra: false }
  ];

  const state = {
    mode: 'LIVE', // 'LIVE' o 'DEMO'
    user: null,
    perms: null,
    activeView: 'dashboard',
    configLoaded: false,
    categorie: CATEGORIE_FALLBACK,
    regoleFuoriQuota: [],
    giorniAlertVisita: 30,
    societaIban: '',
    aiConfigured: false,
    sharedPrefs: { scadenzaRataAttiva: '', msgTemplates: {} },
    stagioneAttiva: window.APP_CONFIG.STAGIONE_DEFAULT || '2026/2027',
    simFratelli: [
      { ref: 'FR-1', nome: 'Fratello A (esempio)', categoria: 'GIOVANISSIMI', tipoQuota: 'STANDARD', borsaSolidaleAttiva: false, borsaSolidaleModalita: 'TOTALE', borsaSolidaleImporto: 0 },
      { ref: 'FR-2', nome: 'Fratello B (esempio)', categoria: 'PULCINI', tipoQuota: 'STANDARD', borsaSolidaleAttiva: false, borsaSolidaleModalita: 'TOTALE', borsaSolidaleImporto: 0 }
    ],
    simMat: { idVoce: 'KIT-000001', categoria: 'PULCINI', quantita: 1, borsaSolidaleAttiva: false, borsaSolidaleModalita: 'TOTALE', borsaSolidaleImporto: 0 }
  };

  function $(id) { return document.getElementById(id); }

  function euro(n) {
    const v = Number(n || 0);
    return v.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  }

  function esc(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  function buildPerms(ruolo) {
    return {
      vediTotaliEconomici: ruolo === 'DIREZIONE',
      vediTesoreria: ruolo === 'DIREZIONE',
      modificaPrezziListino: ruolo === 'DIREZIONE',
      annullaRicevute: ruolo === 'DIREZIONE',
      gestisciUtentiConfig: ruolo === 'DIREZIONE',
      gestisciAudit: ruolo === 'DIREZIONE',
      gestisciAnagraficaIscrizioni: ruolo === 'DIREZIONE' || ruolo === 'SEGRETERIA',
      applicaScontiEBorsa: ruolo === 'DIREZIONE' || ruolo === 'SEGRETERIA',
      gestisciOrdiniMateriale: ruolo === 'DIREZIONE' || ruolo === 'SEGRETERIA',
      creaInviaModificaRicevute: ruolo === 'DIREZIONE' || ruolo === 'SEGRETERIA',
      vediAllenamentiECampi: ruolo === 'DIREZIONE' || ruolo === 'MISTER',
      approvaRichiesteCampo: ruolo === 'DIREZIONE'
    };
  }

  function updateBanner() {
    const b = $('statusBanner');
    if (!navigator.onLine) {
      b.textContent = 'Sei offline — visualizzi la shell locale della PWA';
      b.classList.add('offline');
      b.classList.remove('hidden');
      return;
    }
    b.classList.remove('offline');
    if (!window.AS_API.isLiveMode()) {
      b.textContent = 'Modalità anteprima locale (dati fittizi) — collega API_URL in js/config.js per il database reale';
      b.classList.remove('hidden');
    } else {
      b.classList.add('hidden');
    }
  }

  function getMenuForRole(ruolo) {
    const items = [
      { id: 'dashboard', group: 'Operativo', label: 'Home', fullLabel: 'Dashboard', icon: ICONS.home },
      { id: 'calendario', group: 'Operativo', label: 'Agenda', fullLabel: 'Calendario Unico', icon: ICONS.field },
      { id: 'atleti', group: 'Operativo', label: 'Atleti', fullLabel: 'Atleti & Iscrizioni', icon: ICONS.users },
      { id: 'visite', group: 'Operativo', label: 'Visite', fullLabel: 'Visite Mediche', icon: ICONS.heart }
    ];
    if (ruolo === 'DIREZIONE' || ruolo === 'SEGRETERIA') {
      items.push({ id: 'genitori', group: 'Operativo', label: 'Famiglie', fullLabel: 'Famiglie & Genitori', icon: ICONS.users });
      items.push({ id: 'pagamenti', group: 'Economia', label: 'Pagamenti', fullLabel: 'Pagamenti & Incassi', icon: ICONS.calc });
      items.push({ id: 'economia', group: 'Economia', label: 'Ricevute', fullLabel: 'Ricevute & Tesoreria', icon: ICONS.shield });
      items.push({ id: 'materiale', group: 'Economia', label: 'Kit', fullLabel: 'Materiale & Inventario', icon: ICONS.shield });
    }
    if (ruolo === 'DIREZIONE' || ruolo === 'MISTER') {
      items.push({ id: 'campo', group: 'Area Campo', label: 'Campo', fullLabel: 'Allenamenti, Partite & Campi', icon: ICONS.field });
    }
    items.push({ id: 'comunicazioni', group: 'Area Campo', label: 'Avvisi', fullLabel: 'Hub Comunicazioni', icon: ICONS.chat });
    if (ruolo === 'DIREZIONE' || ruolo === 'SEGRETERIA') {
      items.push({ id: 'societa', group: 'Società & Direzione', label: 'Società', fullLabel: 'Società, Sponsor & Eventi', icon: ICONS.shield });
      items.push({ id: 'strumenti', group: 'Società & Direzione', label: 'Pro', fullLabel: 'Strumenti Pro & Stagione', icon: ICONS.tools });
    }
    if (ruolo === 'DIREZIONE') {
      items.push({ id: 'utenti', group: 'Società & Direzione', label: 'Utenti', fullLabel: 'Utenti, Ruoli & PIN', icon: ICONS.shield });
      items.push({ id: 'sistema', group: 'Società & Direzione', label: 'Sistema', fullLabel: 'Config & Audit Log', icon: ICONS.shield });
    }
    items.push({ id: 'ai', group: 'Società & Direzione', label: 'AI', fullLabel: 'Assistente AI', icon: ICONS.chat });
    items.push({ id: 'profilo', group: 'Società & Direzione', label: 'Profilo', fullLabel: 'Profilo & Installa App', icon: ICONS.user });
    return items;
  }

  function renderGroupedMenuHtml(items, attrName) {
    let lastGroup = '';
    return items.map((it) => {
      let hdr = '';
      if (it.group && it.group !== lastGroup) {
        lastGroup = it.group;
        hdr = `<div style="font-size:10px;font-weight:800;letter-spacing:.7px;text-transform:uppercase;color:#FF8A2B;opacity:.78;padding:9px 8px 3px;">${esc(it.group)}</div>`;
      }
      return `${hdr}<button type="button" class="side-btn ${state.activeView === it.id ? 'active' : ''}" ${attrName}="${it.id}">${it.icon}<span>${esc(it.fullLabel)}</span></button>`;
    }).join('');
  }

  function renderNav() {
    const items = getMenuForRole(state.user.ruolo);
    $('sideNav').innerHTML = renderGroupedMenuHtml(items, 'data-view');

    const hasMore = items.length > 5;
    const bottomItems = hasMore ? items.slice(0, 4) : items;
    const moreItems = hasMore ? items.slice(4) : [];
    const bottomHtml = bottomItems.map((it) =>
      `<button type="button" class="bnav-btn ${state.activeView === it.id ? 'active' : ''}" data-view="${it.id}">${it.icon}<span>${esc(it.label)}</span></button>`
    ).join('') + (hasMore ? `<button type="button" class="bnav-btn" id="bnavMoreBtn">${ICONS.more}<span>Altro</span></button>` : '');
    $('bottomNav').innerHTML = bottomHtml;

    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.view));
    });
    const moreBtn = $('bnavMoreBtn');
    if (moreBtn) {
      moreBtn.addEventListener('click', () => {
        const dr = $('drawerRoot');
        dr.innerHTML = `<div class="drawer-backdrop" id="drBack"><div class="drawer-sheet"><div class="drawer-title">Altre sezioni</div>${renderGroupedMenuHtml(moreItems, 'data-dr-view')}</div></div>`;
        dr.classList.remove('hidden');
        $('drBack').addEventListener('click', (e) => { if (e.target.id === 'drBack') { dr.classList.add('hidden'); dr.innerHTML = ''; } });
        dr.querySelectorAll('[data-dr-view]').forEach((b) => b.addEventListener('click', () => {
          dr.classList.add('hidden'); dr.innerHTML = ''; navigate(b.dataset.drView);
        }));
      });
    }
  }

  function enterApp(user, perms, mode) {
    state.user = user;
    state.perms = perms || buildPerms(user.ruolo);
    state.mode = mode;
    state.activeView = 'dashboard';

    $('loginScreen').classList.add('hidden');
    $('appShell').classList.remove('hidden');
    $('sideRoleTag').textContent = user.qualifica || user.ruolo;
    $('topbarRoleBadge').textContent = user.ruolo === 'DIREZIONE' && user.qualifica.includes('TECNIC') ? 'DIREZIONE / DT' : user.ruolo;

    renderNav();
    navigate('dashboard');

    if (mode === 'LIVE' && !state.configLoaded) {
      window.AS_API.callApi('config.getPublic', {}).then((res) => {
        if (res && res.ok && res.data && Array.isArray(res.data.categorie) && res.data.categorie.length > 0) {
          state.categorie = res.data.categorie;
          state.stagioneAttiva = res.data.stagioneAttiva || state.stagioneAttiva;
          if (Array.isArray(res.data.regoleFuoriQuota)) state.regoleFuoriQuota = res.data.regoleFuoriQuota;
          if (res.data.giorniAlertVisita) state.giorniAlertVisita = Number(res.data.giorniAlertVisita);
          if (res.data.societaIban !== undefined) state.societaIban = res.data.societaIban;
          if (res.data.aiConfigured !== undefined) state.aiConfigured = Boolean(res.data.aiConfigured);
          if (res.data.sharedPrefs) state.sharedPrefs = res.data.sharedPrefs;
          state.configLoaded = true;
          if (state.user) {
            $('topbarMeta').textContent = `Stagione ${state.stagioneAttiva} · ${state.user.nomeCompleto}`;
          }
          if (state.activeView === 'simulatore') {
            renderSimulatore($('viewRoot'));
          }
        }
      }).catch(() => {});
    }
  }

  function exitApp() {
    if (state.mode === 'LIVE') {
      window.AS_API.callApi('auth.logout', {});
      window.AS_API.clearSession();
    }
    state.user = null;
    state.perms = null;
    state.configLoaded = false;
    state.categorie = CATEGORIE_FALLBACK;
    $('appShell').classList.add('hidden');
    $('loginScreen').classList.remove('hidden');
    $('loginPin').value = '';
    $('loginError').classList.add('hidden');
  }

  async function navigate(viewId, navOpts) {
    state.activeView = viewId;
    renderNav();
    const menu = getMenuForRole(state.user.ruolo);
    const cur = menu.find((m) => m.id === viewId);
    $('topbarTitle').textContent = cur ? cur.fullLabel : (viewId === 'simulatore' ? 'Simulatore Quote & Fratelli' : 'Dashboard');
    $('topbarMeta').textContent = `Stagione ${state.stagioneAttiva} · ${state.user.nomeCompleto}`;

    const root = $('viewRoot');
    root.innerHTML = window.AS_UTILS && window.AS_UTILS.skeletonHtml ? window.AS_UTILS.skeletonHtml(4) : '<div class="card muted">Caricamento...</div>';

    const f2Ctx = { mode: state.mode, user: state.user, perms: state.perms, categorie: state.categorie, regoleFuoriQuota: state.regoleFuoriQuota, giorniAlertVisita: state.giorniAlertVisita, stagioneAttiva: state.stagioneAttiva, societaIban: state.societaIban, aiConfigured: state.aiConfigured, sharedPrefs: state.sharedPrefs, navOpts: navOpts || null };
    if (viewId === 'dashboard') return renderDashboard(root);
    if (viewId === 'calendario' && window.AS_FASE6) return window.AS_FASE6.renderCalendarioUnico(root, f2Ctx);
    if (viewId === 'ai' && window.AS_FASE6) return window.AS_FASE6.renderAssistenteAI(root, f2Ctx);
    if (viewId === 'atleti' && window.AS_FASE2) return window.AS_FASE2.renderAtleti(root, f2Ctx);
    if (viewId === 'visite' && window.AS_FASE2) return window.AS_FASE2.renderVisite(root, f2Ctx);
    if (viewId === 'genitori' && window.AS_FASE2) return window.AS_FASE2.renderGenitori(root, f2Ctx);
    if (viewId === 'pagamenti' && window.AS_FASE3) return window.AS_FASE3.renderPagamenti(root, Object.assign({}, f2Ctx, { stagioneAttiva: state.stagioneAttiva }));
    if (viewId === 'economia' && window.AS_FASE3) return window.AS_FASE3.renderEconomia(root, Object.assign({}, f2Ctx, { stagioneAttiva: state.stagioneAttiva }));
    if (viewId === 'materiale' && window.AS_FASE3) return window.AS_FASE3.renderMateriale(root, Object.assign({}, f2Ctx, { stagioneAttiva: state.stagioneAttiva }));
    if (viewId === 'simulatore') return renderSimulatore(root);
    if (viewId === 'campo' && window.AS_FASE4) return window.AS_FASE4.renderAreaCampo(root, Object.assign({}, f2Ctx, { stagioneAttiva: state.stagioneAttiva }));
    if (viewId === 'comunicazioni' && window.AS_FASE5) return window.AS_FASE5.renderComunicazioni(root, Object.assign({}, f2Ctx, { stagioneAttiva: state.stagioneAttiva }));
    if (viewId === 'societa' && window.AS_FASE5) return window.AS_FASE5.renderSocieta(root, Object.assign({}, f2Ctx, { stagioneAttiva: state.stagioneAttiva }));
    if (viewId === 'strumenti' && window.AS_FASE5) return window.AS_FASE5.renderStrumentiPro(root, Object.assign({}, f2Ctx, { stagioneAttiva: state.stagioneAttiva }));
    if (viewId === 'utenti') return renderUtenti(root);
    if (viewId === 'sistema') return renderSistema(root);
    if (viewId === 'roadmap') return renderRoadmapRuolo(root);
    if (viewId === 'profilo') return renderProfilo(root);
  }

  // ---------------- DASHBOARD OPERATIVA ----------------
  async function renderDashboard(root) {
    let data = null;
    if (state.mode === 'LIVE') {
      const res = await window.AS_API.callApi('dashboard.get', {});
      if (!res.ok) {
        if (res.code === 'UNAUTHORIZED') { exitApp(); toast('Sessione scaduta.'); return; }
        root.innerHTML = `<div class="alert alert-err">${esc(res.error)}</div>`;
        return;
      }
      data = res.data;
      state.stagioneAttiva = data.stagioneAttiva || state.stagioneAttiva;
      $('topbarMeta').textContent = `Stagione ${state.stagioneAttiva} · ${state.user.nomeCompleto}`;
    } else {
      data = mockDashboard(state.user.ruolo);
    }

    const k = data.kpi;
    const comp = data.compleanni || { oggi: [], prossimi7: [] };
    const visScadAss = (k.visite.scadute || 0) + (k.visite.mancanti || 0);

    // Box Compleanni (oggi + prossimi 7 giorni)
    const compOggiHtml = comp.oggi.length
      ? comp.oggi.map((c) => `<span class="badge badge-orange" style="font-size:12px;">🎂 OGGI: ${esc(c.nomeCompleto)} (${c.eta} anni · ${esc(c.categoria || '—')})</span>`).join(' ')
      : '<span class="muted" style="font-size:13px;">Nessun compleanno oggi.</span>';

    const compProxHtml = comp.prossimi7.length
      ? comp.prossimi7.map((c) => `<span class="badge badge-muted" style="font-size:11.5px;">${esc(c.giornoMese)} · ${esc(c.nomeCompleto)} (${c.eta} anni)</span>`).join(' ')
      : '<span class="muted" style="font-size:12.5px;">Nessun altro compleanno nei prossimi 7 giorni.</span>';

    const compleanniCard = `
      <div class="card card-accent mb-12">
        <div class="flex between" style="flex-wrap:wrap;gap:6px;margin-bottom:8px;">
          <h2 class="card-title" style="margin:0;">Compleanni (Oggi &amp; Prossimi 7 giorni)</h2>
          <span class="badge badge-orange">${comp.oggi.length} oggi · ${comp.prossimi7.length} in 7 gg</span>
        </div>
        <div class="flex gap-8" style="flex-wrap:wrap;margin-bottom:8px;">${compOggiHtml}</div>
        <div class="flex gap-8" style="flex-wrap:wrap;">${compProxHtml}</div>
      </div>
    `;

    let kpiCards = '';
    if (state.user.ruolo === 'MISTER') {
      kpiCards = `
        <div class="kpi" data-go="atleti" style="cursor:pointer;"><div class="kpi-label">Atleti rosa</div><div class="kpi-val">${k.atletiSquadra}</div><div class="kpi-sub">${esc((state.user.categorie || []).join(' · ') || 'Categorie assegnate')}</div></div>
        <div class="kpi" data-go="visite" data-go-filter="PROBLEMI" style="cursor:pointer;border-color:rgba(239,68,68,0.45);"><div class="kpi-label">Visite scadute / assenti</div><div class="kpi-val" style="color:var(--err);">${visScadAss}</div><div class="kpi-sub">${k.visite.scadute} scadute · ${k.visite.mancanti} assenti</div></div>
        <div class="kpi" data-go="visite" data-go-filter="IN_SCADENZA" style="cursor:pointer;"><div class="kpi-label">Visite in scadenza (&lt;30gg)</div><div class="kpi-val" style="color:var(--warn);">${k.visite.inScadenza}</div><div class="kpi-sub">${k.visite.valide} valide</div></div>
        <div class="kpi" data-go="campo" style="cursor:pointer;"><div class="kpi-label">Sedute mese</div><div class="kpi-val orange">${k.seduteMese}</div><div class="kpi-sub">${k.prenotazioniOggi} prenotazioni campo oggi</div></div>
      `;
    } else {
      kpiCards = `
        <div class="kpi" data-go="atleti" style="cursor:pointer;"><div class="kpi-label">Atleti attivi</div><div class="kpi-val">${k.atletiAttivi}</div><div class="kpi-sub">Iscritti ASD Arten Seren</div></div>
        <div class="kpi" data-go="atleti" data-go-filter="${(k.iscrizioniAttese || 0) > 0 ? 'DA_TESSERARE' : ''}" style="cursor:pointer;"><div class="kpi-label">Tesserati FIGC / AICS</div><div class="kpi-val" style="color:var(--ok);">${k.tesseratiCount || 0}</div><div class="kpi-sub">${k.iscrizioniAttese || 0} ancora da tesserare</div></div>
        <div class="kpi" data-go="visite" data-go-filter="PROBLEMI" style="cursor:pointer;border-color:rgba(239,68,68,0.55);"><div class="kpi-label">Visite scadute / assenti</div><div class="kpi-val" style="color:var(--err);">${visScadAss}</div><div class="kpi-sub">${k.visite.scadute} scadute · ${k.visite.mancanti} assenti</div></div>
        <div class="kpi" data-go="visite" data-go-filter="IN_SCADENZA" style="cursor:pointer;border-color:rgba(245,158,11,0.45);"><div class="kpi-label">Visite in scadenza (&lt;30gg)</div><div class="kpi-val" style="color:var(--warn);">${k.visite.inScadenza}</div><div class="kpi-sub">${k.visite.valide} visite valide</div></div>
        <div class="kpi" data-go="pagamenti" data-go-filter="DA_PAGARE" style="cursor:pointer;"><div class="kpi-label">Iscrizioni da pagare</div><div class="kpi-val orange">${k.iscrizioniDaPagare || 0}</div><div class="kpi-sub">Clicca per elenco pagamenti</div></div>
        <div class="kpi" data-go="materiale" data-go-filter="DA_CONSEGNARE" style="cursor:pointer;"><div class="kpi-label">Materiale da consegnare</div><div class="kpi-val">${k.materialeDaConsegnare || 0}</div><div class="kpi-sub">Ordini aperti (soci + esterni)</div></div>
        <div class="kpi" data-go="materiale" data-go-filter="DA_PAGARE" style="cursor:pointer;"><div class="kpi-label">Materiale da pagare</div><div class="kpi-val" style="color:var(--warn);">${k.materialeDaPagare || 0}</div><div class="kpi-sub">Ordini con residuo aperto</div></div>
      `;
    }

    const scadImm = Array.isArray(data.scadenzeImminenti) ? data.scadenzeImminenti : [];
    const scadImmCard = scadImm.length ? `
      <div class="card card-accent mt-12">
        <div class="flex between" style="flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px;">
          <h3 class="card-title" style="margin:0;">🔔 Scadenze Imminenti (prossimi 30 gg)</h3>
          <span class="badge badge-warn">${scadImm.length} da verificare</span>
        </div>
        <div class="grid" style="gap:6px;">
          ${scadImm.map((s) => `
            <div class="row-item" data-go="${esc(s.targetView || 'societa')}" style="cursor:pointer;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <div>
                <span class="badge ${s.scaduta ? 'badge-err' : 'badge-orange'}">${esc(s.tipo)}</span>
                <strong style="margin-left:5px;font-size:13px;">${esc(s.titolo)}</strong>
                <div class="muted" style="font-size:11px;">${esc(s.dettaglio || '')}</div>
              </div>
              <span class="badge ${s.scaduta ? 'badge-err' : 'badge-warn'}">${s.scaduta ? ('Scaduta ' + Math.abs(s.giorni) + 'gg fa') : (s.giorni === 0 ? 'Oggi' : ('Tra ' + s.giorni + 'gg'))}</span>
            </div>`).join('')}
        </div>
      </div>` : '';

    const campoOggiList = Array.isArray(data.campoOggi) ? data.campoOggi : [];
    const canOpenCampo = state.user.ruolo === 'DIREZIONE' || state.user.ruolo === 'MISTER';
    const campoOggiCard = `
      <div class="card mt-12" id="dashCampoOggiCard">
        <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
          <div>
            <h3 class="card-title" style="margin:0;">🏟️ Campo Oggi (Rasai &amp; Arten)</h3>
            <div class="muted" style="font-size:12px;">${campoOggiList.length ? (campoOggiList.length + ' turni prenotati per oggi') : 'Nessuna prenotazione attiva oggi'}</div>
          </div>
          <div class="flex gap-8" style="flex-wrap:wrap;">
            ${campoOggiList.length ? `<button type="button" class="btn btn-secondary btn-sm" id="dashWaCampoOggi" style="border-color:#25D366;color:#4ADE80;">Condividi WhatsApp</button>` : ''}
            ${canOpenCampo ? `<button type="button" class="btn btn-secondary btn-sm" id="dashGoCampo">Apri Campi</button>` : ''}
          </div>
        </div>
        ${campoOggiList.length ? `
        <div class="grid mt-8" style="gap:6px;">
          ${campoOggiList.map((c) => `
            <div class="row-item" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <div>
                <span class="badge ${c.campo === 'RASAI' ? 'badge-orange' : 'badge-muted'}">${esc(c.campo)}</span>
                <span class="badge ${c.tipoAttivita === 'PARTITA' ? 'badge-warn' : 'badge-ok'}" style="margin-left:4px;">${esc(c.oraInizio)}–${esc(c.oraFine)}</span>
                <strong style="margin-left:6px;">${esc(c.categoria)}</strong>
              </div>
              <div class="muted" style="font-size:11.5px;">Settori: <strong>${esc(c.blocchi || '—')}</strong>${c.nomeMister ? ' · ' + esc(c.nomeMister) : ''}</div>
            </div>`).join('')}
        </div>` : ''}
      </div>
    `;

    root.innerHTML = `
      ${compleanniCard}
      <div class="grid kpi-grid">${kpiCards}</div>
      ${scadImmCard}
      <div class="card mt-16">
        <div class="flex between" style="flex-wrap:wrap;gap:8px;">
          <div>
            <h3 class="card-title">Azioni rapide</h3>
            <p class="muted" style="margin:0;font-size:13px;">Totali incassi, Borse Solidali, Grafici e Tesoreria sono nella sezione <strong>Ricevute &amp; Tesoreria</strong>.</p>
          </div>
        </div>
        <div class="flex gap-8 mt-12" style="flex-wrap:wrap;">
          ${(state.user.ruolo === 'DIREZIONE' || state.user.ruolo === 'SEGRETERIA')
            ? `<button type="button" class="btn btn-primary btn-sm" id="dashGoEco">Ricevute, Pagamenti &amp; Grafici</button>
               <button type="button" class="btn btn-secondary btn-sm" id="dashGoMat">Materiale &amp; Kit</button>` : ''}
          ${state.user.ruolo === 'DIREZIONE'
            ? `<button type="button" class="btn btn-secondary btn-sm" id="dashGoUsers">Utenti &amp; PIN</button>` : ''}
          <button type="button" class="btn btn-secondary btn-sm" id="dashGoInstall">Installa su telefono</button>
        </div>
      </div>
      ${campoOggiCard}
    `;

    root.querySelectorAll('[data-go]').forEach((el) => el.addEventListener('click', () => {
      const target = el.dataset.go;
      const flt = el.dataset.goFilter || '';
      if (target === 'visite' && flt) navigate('visite', { stato: flt });
      else if (target === 'pagamenti' && flt) navigate('pagamenti', { filtro: flt });
      else if (target === 'materiale' && flt) navigate('materiale', { filtroOrd: flt });
      else if (target === 'atleti' && flt === 'DA_TESSERARE') navigate('atleti', { onlyUrgent: true });
      else navigate(target);
    }));
    const bGoCampo = $('dashGoCampo');
    if (bGoCampo) bGoCampo.addEventListener('click', () => navigate('campo'));
    const bWaCampo = $('dashWaCampoOggi');
    if (bWaCampo) bWaCampo.addEventListener('click', () => {
      const oggiIta = window.AS_UTILS ? window.AS_UTILS.fmtDataIta(window.AS_UTILS.todayIsoLocal()) : '';
      let txt = `*PROGRAMMA CAMPI OGGI (${oggiIta}) — ASD ARTEN SEREN*\n\n`;
      campoOggiList.forEach((c) => {
        txt += `• *${c.campo}* ${c.oraInizio}-${c.oraFine} · ${c.categoria} (${c.tipoAttivita}) — Settori: ${c.blocchi || '—'}\n`;
      });
      const url = 'https://wa.me/?text=' + encodeURIComponent(txt);
      if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '')) window.location.href = url;
      else window.open(url, '_blank', 'noopener');
    });
    const bEco = $('dashGoEco'); if (bEco) bEco.addEventListener('click', () => navigate('economia'));
    const bMat = $('dashGoMat'); if (bMat) bMat.addEventListener('click', () => navigate('materiale'));
    const bUsr = $('dashGoUsers'); if (bUsr) bUsr.addEventListener('click', () => navigate('utenti'));
    $('dashGoInstall').addEventListener('click', () => navigate('profilo'));
  }

  function mockDashboard(ruolo) {
    if (ruolo === 'MISTER') {
      return { stagioneAttiva: '2026/2027', campoOggi: [], kpi: { atletiSquadra: 14, visite: { valide: 11, inScadenza: 2, scadute: 1 }, seduteMese: 6, prenotazioniOggi: 2 } };
    }
    const base = { atletiAttivi: 94, iscrizioniAttese: 8, moduliMancanti: 11, ordiniAperti: 15, visite: { valide: 79, inScadenza: 9, scadute: 6 } };
    if (ruolo === 'SEGRETERIA') return { stagioneAttiva: '2026/2027', kpi: base };
    return {
      stagioneAttiva: '2026/2027',
      rasdConfigurato: true,
      kpi: Object.assign({}, base, {
        prenotazioniOggi: 3,
        richiesteCampoAttese: 2,
        economia: { incassatoStagione: 14250, residuoFamiglie: 2875, borseSolidaliErogate: 740, saldoTesoreria: 18420 }
      })
    };
  }

  // ---------------- SIMULATORE SCONTO FRATELLI & BORSA SOLIDALE ----------------
  function calcFamigliaLocal(fratelli) {
    const items = fratelli.map((f, idx) => {
      const cat = state.categorie.find((c) => c.categoria === f.categoria) || state.categorie[3] || state.categorie[0];
      const base = f.tipoQuota === 'PRIMA_ISCRIZIONE' ? Number(cat.quotaPrimaIscrizione)
        : f.tipoQuota === 'GRATUITA' ? 0
        : Number(cat.quotaStandard);
      const perc = Number(cat.scontoFratelliPerc || 0);
      const elig = f.tipoQuota !== 'PRIMA_ISCRIZIONE' && f.tipoQuota !== 'GRATUITA' && base > 0 && perc > 0;
      return Object.assign({}, f, { idx, base, perc, elig });
    });

    const idonei = items.filter((x) => x.elig);
    let targetIdx = -1;
    let alertTre = false;
    if (idonei.length >= 2) {
      const ord = idonei.slice().sort((a, b) => a.base !== b.base ? a.base - b.base : b.idx - a.idx);
      targetIdx = ord[0].idx;
      if (idonei.length >= 3) alertTre = true;
    }

    let totBase = 0, totSc = 0, totBorsa = 0, totDov = 0;
    const righe = items.map((it) => {
      const sc = it.idx === targetIdx ? Math.round((it.base * it.perc / 100) * 100) / 100 : 0;
      const dopoSc = Math.max(0, Math.round((it.base - sc) * 100) / 100);
      const borsa = it.borsaSolidaleAttiva
        ? (it.borsaSolidaleModalita === 'PARZIALE' ? Math.min(dopoSc, Math.max(0, Number(it.borsaSolidaleImporto || 0))) : dopoSc)
        : 0;
      const dov = Math.max(0, Math.round((dopoSc - borsa) * 100) / 100);
      totBase += it.base; totSc += sc; totBorsa += borsa; totDov += dov;
      return Object.assign({}, it, { sconto: sc, dopoSc, borsa, dovuto: dov });
    });

    return { righe, alertTre, totBase, totSc, totBorsa, totDov };
  }

  function renderSimulatore(root) {
    const res = calcFamigliaLocal(state.simFratelli);
    const matItem = MATERIALE_FALLBACK.find((m) => m.id === state.simMat.idVoce) || MATERIALE_FALLBACK[0];
    const subMat = matItem.prezzo * Math.max(1, Number(state.simMat.quantita || 1));
    const gratPS = state.simMat.categoria === 'PRIMA SQUADRA' && matItem.gratuitoPrimaSquadra;
    const borsaMat = !gratPS && state.simMat.borsaSolidaleAttiva
      ? (state.simMat.borsaSolidaleModalita === 'PARZIALE' ? Math.min(subMat, Math.max(0, Number(state.simMat.borsaSolidaleImporto || 0))) : subMat)
      : 0;
    const dovMat = gratPS ? 0 : Math.max(0, subMat - borsaMat);

    const catOptions = (selected) => state.categorie.map((c) => {
      const excl = Number(c.scontoFratelliPerc || 0) <= 0 && Number(c.quotaStandard || 0) > 0;
      return `<option value="${esc(c.categoria)}" ${c.categoria === selected ? 'selected' : ''}>${esc(c.categoria)} (${euro(c.quotaStandard)}${excl ? ' · no sconto frat.' : ''})</option>`;
    }).join('');

    const rowsHtml = state.simFratelli.map((f, idx) => {
      const r = res.righe[idx];
      const badge = r.tipoQuota === 'PRIMA_ISCRIZIONE'
        ? '<span class="badge badge-muted">No sconto (Prima iscr.)</span>'
        : (r.tipoQuota !== 'GRATUITA' && r.base > 0 && r.perc <= 0)
        ? '<span class="badge badge-muted">No sconto (Cat. esclusa)</span>'
        : r.sconto > 0
        ? `<span class="badge badge-orange">Sconto -${r.perc}%</span>`
        : '<span class="badge badge-muted">Quota piena</span>';

      return `
        <div class="sim-row">
          <div class="flex between" style="flex-wrap:wrap;gap:6px;">
            <div class="flex gap-8" style="align-items:center;">
              <strong>${esc(f.nome)}</strong>${badge}
            </div>
            ${state.simFratelli.length > 1 ? `<button type="button" class="btn btn-danger btn-sm" data-rm-fr="${idx}">Rimuovi</button>` : ''}
          </div>
          <div class="grid cols-2">
            <div>
              <label class="muted" style="font-size:12px;">Categoria</label>
              <select class="select" data-fr-cat="${idx}">${catOptions(f.categoria)}</select>
            </div>
            <div>
              <label class="muted" style="font-size:12px;">Tipo quota</label>
              <select class="select" data-fr-tipo="${idx}">
                <option value="STANDARD" ${f.tipoQuota === 'STANDARD' ? 'selected' : ''}>Quota Standard</option>
                <option value="PRIMA_ISCRIZIONE" ${f.tipoQuota === 'PRIMA_ISCRIZIONE' ? 'selected' : ''}>Prima Iscrizione (no sconto fratelli)</option>
                <option value="GRATUITA" ${f.tipoQuota === 'GRATUITA' ? 'selected' : ''}>Gratuita</option>
              </select>
            </div>
          </div>
          <div class="flex between" style="flex-wrap:wrap;gap:10px;align-items:center;">
            <label class="toggle-pill">
              <input type="checkbox" data-fr-borsa="${idx}" ${f.borsaSolidaleAttiva ? 'checked' : ''}>
              <span>Borsa Solidale (azzera iscrizione)</span>
            </label>
            <div class="mono" style="font-size:13.5px;">
              Base: <strong>${euro(r.base)}</strong> · Sconto: <strong class="orange">-${euro(r.sconto)}</strong>
              ${r.borsa > 0 ? ` · Borsa: <strong style="color:var(--ok);">-${euro(r.borsa)}</strong>` : ''}
              → <strong>${euro(r.dovuto)}</strong>
            </div>
          </div>
        </div>
      `;
    }).join('');

    root.innerHTML = `
      <div class="card">
        <div class="flex between" style="flex-wrap:wrap;gap:8px;">
          <div>
            <h2 class="card-title">Regola Sconto Fratelli &amp; Borsa Solidale</h2>
            <p class="muted" style="margin:0;font-size:13px;">
              Nessuno sconto su <strong>Prima Iscrizione</strong>, <strong>Baby School</strong> e <strong>Piccoli Amici</strong> (quote già ridotte). Tra fratelli idonei, lo sconto (50%) va <strong>solo alla quota più bassa</strong>. La Borsa Solidale si applica dopo lo sconto e non genera ricevuta fiscale di pagamento.
            </p>
          </div>
          <div class="flex gap-8">
            <button type="button" class="btn btn-secondary btn-sm" id="btnInvertiOrdine">Inverti ordine</button>
            <button type="button" class="btn btn-primary btn-sm" id="btnAddFr">+ Fratello</button>
          </div>
        </div>

        <div class="grid mt-12">${rowsHtml}</div>

        ${res.alertTre ? `<div class="alert alert-warn mt-12"><strong>3+ fratelli idonei:</strong> lo sconto è stato assegnato automaticamente alla sola quota più bassa. In produzione verrà segnalato per verifica Direzione.</div>` : ''}

        <div class="result-summary mt-12">
          <div class="sum-line"><span>Totale quote base</span><span class="mono">${euro(res.totBase)}</span></div>
          <div class="sum-line"><span>Sconto fratelli applicato</span><span class="mono orange">-${euro(res.totSc)}</span></div>
          <div class="sum-line"><span>Copertura Borsa Solidale</span><span class="mono" style="color:var(--ok);">-${euro(res.totBorsa)}</span></div>
          <div class="sum-line total"><span>Totale dovuto famiglia</span><span class="mono">${euro(res.totDov)}</span></div>
        </div>
      </div>

      <div class="card mt-12">
        <h3 class="card-title">Simulazione Materiale / Kit (Borsa Solidale separata)</h3>
        <div class="grid cols-2 mt-8">
          <div>
            <label class="muted" style="font-size:12px;">Articolo / Kit (prezzi in sola lettura per Segreteria)</label>
            <select class="select" id="simMatVoce">
              ${MATERIALE_FALLBACK.map((m) => `<option value="${m.id}" ${m.id === state.simMat.idVoce ? 'selected' : ''}>${esc(m.nome)} (${euro(m.prezzo)})</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="muted" style="font-size:12px;">Categoria atleta</label>
            <select class="select" id="simMatCat">
              ${state.categorie.map((c) => `<option value="${esc(c.categoria)}" ${c.categoria === state.simMat.categoria ? 'selected' : ''}>${esc(c.categoria)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="flex between mt-12" style="flex-wrap:wrap;gap:10px;align-items:center;">
          <label class="toggle-pill">
            <input type="checkbox" id="simMatBorsa" ${state.simMat.borsaSolidaleAttiva ? 'checked' : ''} ${gratPS ? 'disabled' : ''}>
            <span>Borsa Solidale Materiale</span>
          </label>
          <div class="mono">
            ${gratPS
              ? '<span class="badge badge-ok">Gratuito Prima Squadra (non consuma fondo solidale)</span>'
              : `Subtotale ${euro(subMat)} ${borsaMat > 0 ? `· Borsa -${euro(borsaMat)}` : ''} → <strong>${euro(dovMat)}</strong>`}
          </div>
        </div>
      </div>
    `;

    $('btnAddFr').addEventListener('click', () => {
      const n = state.simFratelli.length + 1;
      state.simFratelli.push({ ref: `FR-${n}`, nome: `Fratello ${String.fromCharCode(64 + n)}`, categoria: 'PULCINI', tipoQuota: 'STANDARD', borsaSolidaleAttiva: false, borsaSolidaleModalita: 'TOTALE', borsaSolidaleImporto: 0 });
      renderSimulatore(root);
    });
    $('btnInvertiOrdine').addEventListener('click', () => {
      state.simFratelli.reverse();
      renderSimulatore(root);
      toast('Ordine inserimento invertito: lo sconto resta sempre sulla quota più bassa.');
    });
    root.querySelectorAll('[data-rm-fr]').forEach((b) => {
      b.addEventListener('click', () => {
        state.simFratelli.splice(Number(b.dataset.rmFr), 1);
        renderSimulatore(root);
      });
    });
    root.querySelectorAll('[data-fr-cat]').forEach((s) => {
      s.addEventListener('change', () => {
        state.simFratelli[Number(s.dataset.frCat)].categoria = s.value;
        renderSimulatore(root);
      });
    });
    root.querySelectorAll('[data-fr-tipo]').forEach((s) => {
      s.addEventListener('change', () => {
        state.simFratelli[Number(s.dataset.frTipo)].tipoQuota = s.value;
        renderSimulatore(root);
      });
    });
    root.querySelectorAll('[data-fr-borsa]').forEach((c) => {
      c.addEventListener('change', () => {
        state.simFratelli[Number(c.dataset.frBorsa)].borsaSolidaleAttiva = c.checked;
        renderSimulatore(root);
      });
    });
    $('simMatVoce').addEventListener('change', (e) => { state.simMat.idVoce = e.target.value; renderSimulatore(root); });
    $('simMatCat').addEventListener('change', (e) => { state.simMat.categoria = e.target.value; renderSimulatore(root); });
    $('simMatBorsa').addEventListener('change', (e) => { state.simMat.borsaSolidaleAttiva = e.target.checked; renderSimulatore(root); });
  }

  // ---------------- UTENTI, RUOLI & PIN (SOLO DIREZIONE) ----------------
  async function renderUtenti(root) {
    let utenti = [];
    if (state.mode === 'LIVE') {
      const res = await window.AS_API.callApi('utenti.list', {});
      if (!res.ok) { root.innerHTML = `<div class="alert alert-err">${esc(res.error)}</div>`; return; }
      utenti = res.data;
    } else {
      utenti = [
        { id: 'USR-0001', email: 'direzione@esempio.it', cognome: 'ROSSI', nome: 'MARIO', ruolo: 'DIREZIONE', qualifica: 'DIRETTORE TECNICO', categoria1: '', stato: 'ATTIVO', pinImpostato: true },
        { id: 'USR-0002', email: 'segreteria@esempio.it', cognome: 'BIANCHI', nome: 'ANNA', ruolo: 'SEGRETERIA', qualifica: 'SEGRETERIA', categoria1: '', stato: 'ATTIVO', pinImpostato: true },
        { id: 'USR-0003', email: 'mister@esempio.it', cognome: 'VERDI', nome: 'LUCA', ruolo: 'MISTER', qualifica: 'ALLENATORE', categoria1: 'PULCINI', stato: 'ATTIVO', pinImpostato: true }
      ];
    }

    const catOpt = [''].concat(state.categorie.map((c) => c.categoria)).map((c) =>
      `<option value="${esc(c)}">${c || '— Nessuna —'}</option>`
    ).join('');

    root.innerHTML = `
      <div class="card">
        <h2 class="card-title">Nuovo utente</h2>
        <form id="newUserForm" class="grid cols-2 mt-8">
          <div><label class="muted" style="font-size:12px;">Email</label><input class="input" id="uEmail" type="email" required></div>
          <div><label class="muted" style="font-size:12px;">PIN iniziale (min. 6 cifre)</label><input class="input" id="uPin" type="password" inputmode="numeric" minlength="6" required></div>
          <div><label class="muted" style="font-size:12px;">Cognome</label><input class="input" id="uCognome" required></div>
          <div><label class="muted" style="font-size:12px;">Nome</label><input class="input" id="uNome" required></div>
          <div>
            <label class="muted" style="font-size:12px;">Ruolo</label>
            <select class="select" id="uRuolo">
              <option value="MISTER">MISTER</option>
              <option value="SEGRETERIA">SEGRETERIA</option>
              <option value="DIREZIONE">DIREZIONE (include DT)</option>
            </select>
          </div>
          <div><label class="muted" style="font-size:12px;">Qualifica</label><input class="input" id="uQualifica" placeholder="es. ALLENATORE / DIRETTORE TECNICO"></div>
          <div><label class="muted" style="font-size:12px;">Categoria 1 (Mister)</label><select class="select" id="uCat1">${catOpt}</select></div>
          <div><label class="muted" style="font-size:12px;">Categoria 2 (opzionale)</label><select class="select" id="uCat2">${catOpt}</select></div>
          <div style="grid-column:1 / -1;">
            <button type="submit" class="btn btn-primary btn-sm">Crea utente</button>
          </div>
        </form>
      </div>

      <div class="card mt-12">
        <h3 class="card-title">Elenco utenti attivi (${utenti.length})</h3>
        <div class="table-wrap mt-8">
          <table class="data-table">
            <thead><tr><th>Utente</th><th>Ruolo</th><th>Categorie</th><th>Stato</th><th>Azioni</th></tr></thead>
            <tbody>
              ${utenti.map((u) => `
                <tr>
                  <td><strong>${esc(u.cognome)} ${esc(u.nome)}</strong><br><span class="muted" style="font-size:11.5px;">${esc(u.email)} · ${esc(u.id)}</span></td>
                  <td><span class="badge badge-orange">${esc(u.ruolo)}</span><br><span class="muted" style="font-size:11px;">${esc(u.qualifica || '')}</span></td>
                  <td>${esc([u.categoria1, u.categoria2].filter(Boolean).join(', ') || '—')}</td>
                  <td><span class="badge ${u.stato === 'ATTIVO' ? 'badge-ok' : 'badge-err'}">${esc(u.stato)}</span></td>
                  <td>
                    <button type="button" class="btn btn-secondary btn-sm" data-reset-pin="${esc(u.id)}">Reset PIN</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    $('newUserForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (state.mode !== 'LIVE') { toast('Modalità anteprima: collega API_URL per salvare utenti reali.'); return; }
      const res = await window.AS_API.callApi('utenti.save', {
        email: $('uEmail').value,
        pin: $('uPin').value,
        cognome: $('uCognome').value,
        nome: $('uNome').value,
        ruolo: $('uRuolo').value,
        qualifica: $('uQualifica').value,
        categoria1: $('uCat1').value,
        categoria2: $('uCat2').value
      });
      if (!res.ok) { toast(res.error); return; }
      toast('Utente creato.');
      renderUtenti(root);
    });

    root.querySelectorAll('[data-reset-pin]').forEach((b) => {
      b.addEventListener('click', async () => {
        const nuovoPin = await window.AS_UTILS.promptModal({
          title: 'Reset PIN Utente',
          message: 'Inserisci il nuovo PIN numerico (minimo 6 cifre).',
          label: 'Nuovo PIN',
          placeholder: 'es. 123456',
          inputmode: 'numeric',
          confirmText: 'Aggiorna PIN'
        });
        if (!nuovoPin || !nuovoPin.trim()) return;
        if (state.mode !== 'LIVE') { toast('Modalità anteprima: reset PIN simulato.'); return; }
        const res = await window.AS_API.callApi('utenti.resetPin', { idUtente: b.dataset.resetPin, nuovoPin: nuovoPin.trim() });
        toast(res.ok ? res.message : res.error);
      });
    });
  }

  // ---------------- CONFIG & AUDIT LOG (SOLO DIREZIONE) ----------------
  async function renderSistema(root) {
    let cfg = [], logs = [];
    if (state.mode === 'LIVE') {
      const [cRes, lRes] = await Promise.all([
        window.AS_API.callApi('config.getAdmin', {}),
        window.AS_API.callApi('audit.list', { limit: 30 })
      ]);
      if (cRes.ok) cfg = cRes.data;
      if (lRes.ok) logs = lRes.data;
    } else {
      cfg = [
        { chiave: 'STAGIONE_ATTIVA', valore: '2026/2027', descrizione: 'Stagione corrente' },
        { chiave: 'SOCIETA_RASD', valore: 'DA_INSERIRE', descrizione: 'Numero iscrizione Registro RASD' },
        { chiave: 'SCONTO_FRATELLI_MODALITA', valore: 'SOLO_PIU_BASSO', descrizione: 'Applica sconto solo alla quota piu bassa' }
      ];
      logs = [{ dataOra: new Date().toISOString(), nomeUtente: 'DEMO', ruolo: 'DIREZIONE', azione: 'PREVIEW', entita: 'SISTEMA', idRiferimento: 'FASE1' }];
    }

    const rasdVal = (cfg.find((x) => x.chiave === 'SOCIETA_RASD') || {}).valore || '';
    const stagVal = (cfg.find((x) => x.chiave === 'STAGIONE_ATTIVA') || {}).valore || '2026/2027';
    const borsaBudgetVal = (cfg.find((x) => x.chiave === 'BORSA_SOLIDALE_BUDGET') || {}).valore || '0';
    const ibanVal = (cfg.find((x) => x.chiave === 'SOCIETA_IBAN') || {}).valore || '';
    const geminiVal = (cfg.find((x) => x.chiave === 'GEMINI_API_KEY') || {}).valore || '';

    root.innerHTML = `
      <div class="card">
        <h2 class="card-title">Configurazione societaria</h2>
        <form id="cfgForm" class="grid cols-2 mt-8">
          <div><label class="muted" style="font-size:12px;">Stagione attiva</label><input class="input" id="cfgStag" value="${esc(stagVal)}"></div>
          <div><label class="muted" style="font-size:12px;">Numero iscrizione RASD</label><input class="input" id="cfgRasd" value="${esc(rasdVal)}"></div>
          <div><label class="muted" style="font-size:12px;">Budget Borsa Solidale stagione (€)</label><input class="input" id="cfgBorsaBudget" type="number" step="10" min="0" value="${esc(borsaBudgetVal)}" placeholder="es. 2000"></div>
          <div><label class="muted" style="font-size:12px;">IBAN Societario (per QR Code SEPA)</label><input class="input" id="cfgIban" value="${esc(ibanVal)}" placeholder="IT00X0000000000000000000000" style="text-transform:uppercase;"></div>
          <div style="grid-column:1 / -1;"><label class="muted" style="font-size:12px;">Chiave API Google Gemini (opzionale, gratuita su aistudio.google.com)</label><input class="input" id="cfgGeminiKey" type="password" value="${esc(geminiVal)}" placeholder="Lascia vuoto per usare il motore interno"></div>
          <div style="grid-column:1 / -1;"><button type="submit" class="btn btn-primary btn-sm">Salva configurazione</button></div>
        </form>
      </div>

      <div class="card card-accent mt-12">
        <h3 class="card-title">Manutenzione, Backup Drive &amp; Riepilogo del Lunedì</h3>
        <p class="muted" style="margin:0;font-size:12.5px;">
          Esegui subito una copia di sicurezza del database su Google Drive (mantiene automaticamente le ultime 5 copie in <em>Backup_Database</em>) oppure invia ora l'email di riepilogo settimanale.
        </p>
        <div class="flex gap-8 mt-12" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" id="sysBackupNowBtn">💾 Backup Database su Drive ora</button>
          <button type="button" class="btn btn-secondary btn-sm" id="sysLunediNowBtn">📧 Invia Riepilogo del Lunedì ora</button>
        </div>
        <div id="sysToolOut" class="mt-8 hidden"></div>
      </div>

      <div class="card mt-12">
        <h3 class="card-title">Audit Log (ultimi movimenti sensibili)</h3>
        <div class="table-wrap mt-8">
          <table class="data-table">
            <thead><tr><th>Data/Ora</th><th>Utente</th><th>Azione</th><th>Entità</th></tr></thead>
            <tbody>
              ${logs.map((l) => `
                <tr>
                  <td class="mono">${esc(String(l.dataOra).replace('T', ' ').slice(0, 16))}</td>
                  <td>${esc(l.nomeUtente)}<br><span class="muted" style="font-size:11px;">${esc(l.ruolo)}</span></td>
                  <td><span class="badge badge-muted">${esc(l.azione)}</span></td>
                  <td>${esc(l.entita)} · ${esc(l.idRiferimento)}</td>
                </tr>
              `).join('') || '<tr><td colspan="4" class="muted">Nessun evento registrato.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    $('cfgForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (state.mode !== 'LIVE') { toast('Modalità anteprima: collega API_URL per salvare.'); return; }
      const res = await window.AS_API.callApi('config.update', {
        items: [
          { chiave: 'STAGIONE_ATTIVA', valore: $('cfgStag').value },
          { chiave: 'SOCIETA_RASD', valore: $('cfgRasd').value },
          { chiave: 'BORSA_SOLIDALE_BUDGET', valore: $('cfgBorsaBudget').value || '0' },
          { chiave: 'SOCIETA_IBAN', valore: $('cfgIban').value.trim().toUpperCase() },
          { chiave: 'GEMINI_API_KEY', valore: $('cfgGeminiKey').value.trim() }
        ]
      });
      toast(res.ok ? res.message : res.error);
      if (res.ok) renderSistema(root);
    });

    const bBk = $('sysBackupNowBtn');
    if (bBk) bBk.addEventListener('click', async () => {
      if (state.mode !== 'LIVE') { toast('Disponibile solo in modalità LIVE.'); return; }
      bBk.disabled = true; bBk.textContent = 'Backup in corso...';
      const r = await window.AS_API.callApi('fase5.backupDrive', {}, { timeoutMs: 45000 });
      bBk.disabled = false; bBk.textContent = '💾 Backup Database su Drive ora';
      toast(r.ok ? r.message : r.error);
      const out = $('sysToolOut');
      if (out && r.ok && r.data) {
        out.className = 'alert alert-ok mt-8';
        out.innerHTML = `${esc(r.message)} ${r.data.url ? `<a href="${esc(r.data.url)}" target="_blank" rel="noopener" style="color:inherit;font-weight:800;text-decoration:underline;margin-left:6px;">Apri su Drive ↗</a>` : ''}`;
      }
    });

    const bLun = $('sysLunediNowBtn');
    if (bLun) bLun.addEventListener('click', async () => {
      if (state.mode !== 'LIVE') { toast('Disponibile solo in modalità LIVE.'); return; }
      bLun.disabled = true; bLun.textContent = 'Invio email...';
      const r = await window.AS_API.callApi('fase5.inviaRiepilogoLunediOra', {}, { timeoutMs: 45000 });
      bLun.disabled = false; bLun.textContent = '📧 Invia Riepilogo del Lunedì ora';
      toast(r.ok ? r.message : r.error);
      const out = $('sysToolOut');
      if (out) {
        out.className = r.ok ? 'alert alert-ok mt-8' : 'alert alert-err mt-8';
        out.textContent = r.ok ? r.message : (r.error || 'Errore invio.');
      }
    });
  }

  function renderCampoRoadmap(root) {
    root.innerHTML = `
      <div class="card card-accent">
        <h2 class="card-title">Area Campo &amp; Allenamenti (in arrivo in Fase 2)</h2>
        <p class="muted" style="margin:0;font-size:13.5px;">
          Questo modulo è visibile esclusivamente a <strong>DIREZIONE / DT</strong> e <strong>MISTER</strong> (bloccato alla Segreteria).
        </p>
        <div class="grid cols-2 mt-12">
          <div class="row-item"><strong>Appello presenze rapido</strong><span class="muted" style="font-size:12.5px;">Solo categorie assegnate + fuori quota convocabili, con semaforo visita (senza PDF né CF).</span></div>
          <div class="row-item"><strong>Sedute 4 fasi FIGC</strong><span class="muted" style="font-size:12.5px;">Attivazione, analitica, situazionale e partita confrontate coi target metodologici per età.</span></div>
          <div class="row-item"><strong>Campo Rasai &amp; Campo Arten</strong><span class="muted" style="font-size:12.5px;">Griglia touch a 8 riquadri, ricorrenze mensili e richieste scambio spazio.</span></div>
          <div class="row-item"><strong>Elenco giocatori &amp; genitori</strong><span class="muted" style="font-size:12.5px;">Contatti telefonici/emergenze/ritiro in sola lettura (zero importi, zero sconti, zero Borsa Solidale).</span></div>
        </div>
      </div>
    `;
  }

  function renderRoadmapRuolo(root) {
    root.innerHTML = `
      <div class="card card-accent">
        <h2 class="card-title">Prossimi moduli abilitati per il tuo profilo</h2>
        <p class="muted" style="margin:0;font-size:13.5px;">
          Profilo attuale: <strong>${esc(state.user.ruolo)}</strong>. In Fase 3 e Fase 4 saranno sbloccati qui anagrafiche, iscrizioni, visite mediche, materiale, invio e modifica ricevute.
        </p>
        <div class="alert alert-info mt-12">
          Nota sicurezza: modifica prezzi di listino, totali incassati societari, bilancio/tesoreria, annullamenti ricevute e gestione utenti restano riservati alla sola <strong>Direzione</strong>.
        </div>
      </div>
    `;
  }

  function renderProfilo(root) {
    root.innerHTML = `
      <div class="card">
        <h2 class="card-title">Il tuo profilo</h2>
        <div class="sum-line"><span>Nome</span><strong>${esc(state.user.nomeCompleto)}</strong></div>
        <div class="sum-line"><span>Ruolo</span><span class="badge badge-orange">${esc(state.user.ruolo)}</span></div>
        <div class="sum-line"><span>Qualifica</span><span>${esc(state.user.qualifica || '—')}</span></div>
        <div class="sum-line"><span>Email</span><span>${esc(state.user.email)}</span></div>
        <div class="sum-line"><span>Versione App</span><span class="badge badge-muted mono">v${esc((window.APP_CONFIG && window.APP_CONFIG.APP_VERSION) || '5.3.0')}</span></div>
      </div>

      <div class="card mt-12">
        <h3 class="card-title">Installa come App sul telefono (0 €)</h3>
        <div class="grid cols-2 mt-8">
          <div class="row-item">
            <strong>Android (Chrome)</strong>
            <span class="muted" style="font-size:13px;">Apri il link HTTPS dell'app, tocca i 3 puntini in alto a destra e seleziona <em>Installa app</em> oppure <em>Aggiungi a schermata Home</em>.</span>
          </div>
          <div class="row-item">
            <strong>iPhone (Safari)</strong>
            <span class="muted" style="font-size:13px;">Apri il link in Safari, tocca l'icona <em>Condividi</em> (quadrato con freccia) e scegli <em>Aggiungi alla schermata Home</em>.</span>
          </div>
        </div>
      </div>

      <div class="card mt-12">
        <h3 class="card-title">Cambia PIN personale</h3>
        <form id="changePinForm" class="grid cols-2 mt-8">
          <div><label class="muted" style="font-size:12px;">PIN attuale</label><input class="input" id="cpOld" type="password" inputmode="numeric" required></div>
          <div><label class="muted" style="font-size:12px;">Nuovo PIN (min. 6 cifre)</label><input class="input" id="cpNew" type="password" inputmode="numeric" minlength="6" required></div>
          <div style="grid-column:1 / -1;"><button type="submit" class="btn btn-primary btn-sm">Aggiorna PIN</button></div>
        </form>
        <button type="button" id="profLogoutBtn" class="btn btn-danger btn-full mt-12">Esci dall'account</button>
      </div>
    `;

    $('changePinForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (state.mode !== 'LIVE') { toast('Modalità anteprima: collega API_URL per cambiare PIN.'); return; }
      const res = await window.AS_API.callApi('auth.changeOwnPin', { vecchioPin: $('cpOld').value, nuovoPin: $('cpNew').value });
      toast(res.ok ? res.message : res.error);
      if (res.ok) $('changePinForm').reset();
    });
    $('profLogoutBtn').addEventListener('click', exitApp);
  }

  // ---------------- BOOTSTRAP ----------------
  function showUpdateAvailableBanner() {
    if (document.getElementById('asSwUpdateBar')) return;
    const bar = document.createElement('div');
    bar.id = 'asSwUpdateBar';
    bar.className = 'as-update-bar';
    bar.innerHTML = '<span>Nuova versione disponibile</span><button type="button" class="btn btn-primary btn-sm" id="asSwReloadBtn">Aggiorna ora</button>';
    document.body.appendChild(bar);
    const btn = $('asSwReloadBtn');
    if (btn) btn.addEventListener('click', () => window.location.reload());
  }

  function init() {
    window.AS_NAVIGATE = navigate;
    const verEl = $('sideVersionTag');
    if (verEl) verEl.textContent = 'v' + ((window.APP_CONFIG && window.APP_CONFIG.APP_VERSION) || '6.0.0');

    const refBtn = $('globalRefreshBtn');
    if (refBtn) {
      refBtn.addEventListener('click', () => {
        if (window.AS_API && window.AS_API.clearCache) window.AS_API.clearCache();
        toast('Aggiornamento dati...');
        if (state.user && state.activeView) navigate(state.activeView);
      });
    }

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      let hadController = Boolean(navigator.serviceWorker.controller);
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadController) showUpdateAvailableBanner();
        hadController = true;
      });
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
        .then((reg) => {
          reg.addEventListener('updatefound', () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener('statechange', () => {
              if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                showUpdateAvailableBanner();
              }
            });
          });
        })
        .catch(() => {});
    }
    window.addEventListener('online', updateBanner);
    window.addEventListener('offline', updateBanner);
    updateBanner();

    $('pinToggleBtn').addEventListener('click', () => {
      const inp = $('loginPin');
      const isPwd = inp.type === 'password';
      inp.type = isPwd ? 'text' : 'password';
      $('pinToggleBtn').textContent = isPwd ? 'NASCONDI' : 'MOSTRA';
    });

    $('sideLogoutBtn').addEventListener('click', exitApp);

    if (!window.AS_API.isLiveMode()) {
      $('demoBox').classList.remove('hidden');
      document.querySelectorAll('[data-demo-role]').forEach((b) => {
        b.addEventListener('click', () => {
          const r = b.dataset.demoRole;
          const u = r === 'DIREZIONE'
            ? { id: 'DEMO-1', email: 'direzione@demo.local', nomeCompleto: 'DIREZIONE DEMO', ruolo: 'DIREZIONE', qualifica: 'DIREZIONE / DT', categorie: [] }
            : r === 'SEGRETERIA'
            ? { id: 'DEMO-2', email: 'segreteria@demo.local', nomeCompleto: 'SEGRETERIA DEMO', ruolo: 'SEGRETERIA', qualifica: 'SEGRETERIA', categorie: [] }
            : { id: 'DEMO-3', email: 'mister@demo.local', nomeCompleto: 'MISTER DEMO', ruolo: 'MISTER', qualifica: 'ALLENATORE', categorie: ['PULCINI'] };
          enterApp(u, buildPerms(r), 'DEMO');
        });
      });
    }

    $('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = $('loginError');
      errEl.classList.add('hidden');
      if (!window.AS_API.isLiveMode()) {
        errEl.textContent = 'API_URL non ancora impostato in js/config.js. Usa uno dei pulsanti Anteprima qui sotto oppure completa il deploy.';
        errEl.classList.remove('hidden');
        return;
      }
      const btn = $('loginSubmitBtn');
      btn.disabled = true;
      btn.textContent = 'Accesso in corso...';
      const res = await window.AS_API.callApi('auth.login', {
        email: $('loginEmail').value.trim(),
        pin: $('loginPin').value.trim()
      });
      btn.disabled = false;
      btn.textContent = 'Accedi';

      if (!res.ok) {
        errEl.textContent = res.error || 'Accesso rifiutato.';
        errEl.classList.remove('hidden');
        return;
      }
      window.AS_API.saveSession(res.token, res.user, res.permissions);
      enterApp(res.user, res.permissions, 'LIVE');
    });

    // Modalita pubblica Pre-iscrizione Self-Service (?preiscrizione=1)
    try {
      const qs = new URLSearchParams(window.location.search);
      if (qs.get('preiscrizione') === '1' && window.AS_FASE5 && window.AS_FASE5.renderPublicPreiscrizione) {
        window.AS_FASE5.renderPublicPreiscrizione();
        return;
      }
      if (qs.get('visita') === '1' && window.AS_FASE6 && window.AS_FASE6.renderPublicVisitaUpload) {
        window.AS_FASE6.renderPublicVisitaUpload();
        return;
      }
    } catch (_) {}

    // Ricerca globale atleta dall'header
    const gsBtn = $('globalSearchBtn');
    if (gsBtn) {
      gsBtn.addEventListener('click', () => {
        if (!state.user || !window.AS_FASE5) return;
        window.AS_FASE5.openGlobalSearch(
          { mode: state.mode, user: state.user, stagioneAttiva: state.stagioneAttiva },
          (idAtleta) => {
            navigate('atleti');
            setTimeout(() => {
              const row = document.querySelector('[data-open-atl="' + idAtleta + '"], [data-open-atleta="' + idAtleta + '"], [data-atleta-id="' + idAtleta + '"]');
              if (row) row.click();
            }, 450);
          },
          (viewTarget, opts) => navigate(viewTarget, opts)
        );
      });
    }

    // Ripristina sessione attiva se live con chiamata unica app.bootstrap (riduce i tempi di avvio)
    const saved = window.AS_API.getSession();
    if (window.AS_API.isLiveMode() && saved) {
      window.AS_API.callApi('app.bootstrap', {}).then((res) => {
        if (res.ok && res.data && res.data.user) {
          const bd = res.data;
          if (bd.configPublic) {
            window.AS_API.seedCache('config.getPublic', {}, bd.configPublic);
            if (Array.isArray(bd.configPublic.categorie) && bd.configPublic.categorie.length > 0) {
              state.categorie = bd.configPublic.categorie;
              state.stagioneAttiva = bd.configPublic.stagioneAttiva || state.stagioneAttiva;
              if (Array.isArray(bd.configPublic.regoleFuoriQuota)) state.regoleFuoriQuota = bd.configPublic.regoleFuoriQuota;
              if (bd.configPublic.giorniAlertVisita) state.giorniAlertVisita = Number(bd.configPublic.giorniAlertVisita);
              if (bd.configPublic.societaIban !== undefined) state.societaIban = bd.configPublic.societaIban;
              if (bd.configPublic.aiConfigured !== undefined) state.aiConfigured = Boolean(bd.configPublic.aiConfigured);
              if (bd.configPublic.sharedPrefs) state.sharedPrefs = bd.configPublic.sharedPrefs;
              state.configLoaded = true;
            }
          }
          if (bd.dashboard) window.AS_API.seedCache('dashboard.get', {}, bd.dashboard);
          if (bd.primaSquadra) window.AS_API.seedCache('primaSquadra.get', {}, bd.primaSquadra);
          if (bd.promemoria) window.AS_API.seedCache('promemoria.list', {}, bd.promemoria);
          if (bd.radar) window.AS_API.seedCache('radar.list', {}, bd.radar);
          enterApp(bd.user, bd.permissions, 'LIVE');
        } else {
          window.AS_API.clearSession();
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
