/**
 * Modulo Frontend Fase 4 — Area Campo & Mister (v4.0.0)
 * ASD Arten Seren Calcio — Tema Stadium Night + Mobile-First
 *
 * 4 Sezioni integrate (Zero doppio login: usa la sessione attiva del gestionale):
 *  1. Seduta & Appello (categorie, 2 colonne Rosa + Fuori Quota, intensità, 4 Fasi FIGC)
 *  2. Statistiche (Squadra vs Target FIGC + Classifica presenze Giocatore + Storico sedute)
 *  3. Convocabili & Disciplinare (incrocio automatico Squalificati/Diffidati + 1-clic WhatsApp Convocazioni + Email)
 *  4. Campo Condiviso (8 settori Rasai/Arten, 3 tasti rapidi Metà A/B/Intero, ricorrenze, scambio spazio mister)
 */
(function () {
  'use strict';

  const U = window.AS_UTILS;
  if (!U) return;

  const FASI_ORDER = ['attivazione', 'analitica', 'situazionale', 'partita'];

  function injectFase4Css() {
    if (document.getElementById('asFase4Css')) return;
    const st = document.createElement('style');
    st.id = 'asFase4Css';
    st.textContent = `
      .f4-tabs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 12px; }
      .f4-tab {
        padding: 9px 6px; border-radius: 11px; border: 1px solid var(--border);
        background: var(--bg-input); color: #9BA1A6; font-size: 11.5px; font-weight: 800;
        cursor: pointer; text-align: center; transition: all .15s ease;
      }
      .f4-tab.active {
        background: linear-gradient(135deg, #FF6A00, #FF8524); color: #0B0D11;
        border-color: #FF6A00; box-shadow: 0 4px 14px rgba(255, 106, 0, 0.35);
      }
      .f4-cat-pills { display: flex; flex-wrap: wrap; gap: 6px; }
      .f4-cat-pill {
        padding: 6px 11px; border-radius: 999px; border: 1px solid var(--border);
        background: var(--bg-input); color: #CBD5E1; font-size: 11.5px; font-weight: 800; cursor: pointer;
      }
      .f4-cat-pill.active { background: #FF6A00; color: #0B0D11; border-color: #FF6A00; }
      .f4-roll-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; margin-top: 8px; }
      .f4-roll-tile {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
        padding: 8px 9px; border-radius: 11px; border: 1px solid rgba(255,255,255,0.08);
        background: rgba(255,255,255,0.03); cursor: pointer; min-width: 0; user-select: none;
      }
      .f4-roll-tile.fq { background: rgba(255, 106, 0, 0.09); border-color: rgba(255, 106, 0, 0.42); }
      .f4-roll-tile.assente { background: rgba(239, 68, 68, 0.16) !important; border-color: rgba(239, 68, 68, 0.65) !important; }
      .f4-roll-tile.assente .f4-roll-name { color: #FCA5A5; text-decoration: line-through; }
      .f4-roll-name { font-size: 12px; font-weight: 800; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .f4-roll-sub { font-size: 10px; color: #9BA1A6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .f4-fq-tag { display: inline-block; background: #FF6A00; color: #0B0D11; font-size: 9px; font-weight: 900; padding: 1px 4px; border-radius: 4px; margin-right: 4px; }
      .f4-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
      .f4-dot.VALIDA { background: #22C55E; } .f4-dot.IN_SCADENZA { background: #F59E0B; } .f4-dot.SCADUTA, .f4-dot.MANCANTE { background: #EF4444; }
      .f4-int-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
      .f4-int-btn { padding: 8px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg-input); color: #9BA1A6; font-weight: 800; font-size: 12px; cursor: pointer; text-align: center; }
      .f4-int-btn.active { background: #FF6A00; color: #0B0D11; border-color: #FF6A00; }
      .f4-fase-card { border: 1px solid var(--border); border-radius: 12px; background: rgba(255,255,255,0.02); margin-bottom: 8px; overflow: hidden; }
      .f4-fase-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 10px 12px; cursor: pointer; }
      .f4-fase-body { padding: 8px 12px 12px; border-top: 1px solid var(--border); display: grid; gap: 6px; }
      .f4-chip-ex { padding: 8px 10px; border-radius: 10px; border: 1px solid var(--border); background: rgba(255,255,255,0.03); cursor: pointer; }
      .f4-chip-ex.active { background: rgba(255, 106, 0, 0.16); border-color: #FF6A00; }
      .f4-step { display: inline-flex; align-items: center; gap: 4px; }
      .f4-step button { width: 26px; height: 26px; border-radius: 50%; border: 1px solid var(--border); background: var(--bg-input); color: #fff; font-weight: 800; cursor: pointer; }
      .f4-step input { width: 48px; text-align: center; padding: 3px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg-input); color: #fff; font-weight: 800; font-size: 13px; }
      .f4-pitch-quick { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 8px; }
      .f4-pitch-wrap { background: #0D3520; border: 1.5px solid #1E5438; border-radius: 14px; padding: 10px; }
      .f4-pitch-grid {
        position: relative; border: 2px solid rgba(255,255,255,0.72); border-radius: 10px;
        display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(2, 92px); gap: 7px; padding: 7px;
        background: repeating-linear-gradient(90deg, #14663C, #14663C 12.5%, #115532 12.5%, #115532 25%);
      }
      @media (max-width: 640px) {
        .f4-pitch-grid { grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(4, 82px); }
      }
      .f4-block {
        border-radius: 10px; padding: 6px; cursor: pointer; display: flex; flex-direction: column;
        justify-content: space-between; align-items: center; text-align: center;
        border: 1.5px solid rgba(255,255,255,0.4); user-select: none; transition: transform .1s ease;
      }
      .f4-block.libero { background: rgba(22, 163, 74, 0.86); color: #fff; }
      .f4-block.cambio { background: rgba(234, 179, 8, 0.94); color: #0B0D11; }
      .f4-block.occupato { background: rgba(220, 38, 38, 0.90); color: #fff; }
      .f4-block.sel { outline: 3px solid #FF6A00; box-shadow: 0 0 0 4px rgba(255, 106, 0, 0.45); transform: scale(1.02); }
      .f4-conv-card {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 11px; border-radius: 11px; border: 1px solid rgba(255,255,255,0.08);
        background: rgba(255,255,255,0.025); margin-bottom: 6px;
      }
      .f4-conv-card.selected-conv { border-color: rgba(255,106,0,0.55); background: rgba(255,106,0,0.08); }
      .f4-bar-row { display: grid; grid-template-columns: 90px 1fr 48px; align-items: center; gap: 8px; font-size: 12px; margin-bottom: 6px; }
      .f4-bar-track { height: 8px; border-radius: 999px; background: rgba(255,255,255,0.08); overflow: hidden; }
      .f4-bar-fill { height: 100%; border-radius: 999px; background: #FF6A00; }
    `;
    document.head.appendChild(st);
  }

  function timeToMin(hhmm) {
    const p = String(hhmm || '00:00').split(':');
    return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
  }

  async function renderAreaCampo(root, ctx) {
    injectFase4Css();
    root.innerHTML = '<div class="card"><div class="muted">Caricamento Area Campo &amp; Mister...</div></div>';

    if (ctx.mode !== 'LIVE') {
      root.innerHTML = '<div class="alert alert-info">L\'Area Campo &amp; Mister è operativa in modalità LIVE collegata a Google Sheets.</div>';
      return;
    }

    const rInit = await window.AS_API.callApi('campo4.init', {});
    if (!rInit.ok || !rInit.data) {
      root.innerHTML = `<div class="alert alert-err">${U.esc(rInit.error || 'Errore caricamento Area Campo.')}</div>`;
      return;
    }

    const init = rInit.data;
    const isSup = init.isSupervisore;
    const oggi = init.oggiIso || U.todayIsoLocal();

    // Stato unificato dei 4 tab
    const S = {
      tab: 'seduta', // seduta | stats | convocabili | campo
      // Seduta
      catsSel: init.mieCategorie.length ? [init.mieCategorie[0]] : (init.tutteCategorie.length ? [init.tutteCategorie[0]] : []),
      dataSeduta: oggi,
      intensita: 'MEDIA',
      noteSeduta: '',
      editIdScheda: '',
      appello: [],
      assentiIds: new Set(),
      fasiSel: { attivazione: [], analitica: [], situazionale: [], partita: [] },
      fasiMin: { attivazione: 20, analitica: 25, situazionale: 35, partita: 25 },
      fasiOpen: { attivazione: true, analitica: false, situazionale: false, partita: false },
      // Stats
      statsMode: 'squadra',
      filtroMister: 'TUTTI',
      filtroCatStats: 'TUTTE',
      allenamentiData: null,
      // Convocabili
      convCat: (init.mieCategorie[0] || init.tutteCategorie[0] || 'PRIMA SQUADRA'),
      convData: oggi,
      convTipo: 'PARTITA',
      convDataObj: null,
      convSelezionati: new Set(),
      // Campo
      campoData: oggi,
      campoId: 'RASAI',
      campoOraInizio: '17:30',
      campoOraFine: '19:00',
      campoCat: (init.mieCategorie[0] || init.tutteCategorie[0] || 'PRIMA SQUADRA'),
      campoTipo: 'ALLENAMENTO',
      campoNote: '',
      campoBlocchiSel: [],
      campoRicorrente: false,
      campoTabLista: 'giorno',
      campoDataObj: null
    };

    function applyIdealMinFromCat() {
      const cat = S.catsSel[0];
      const mod = (init.modelliCategoria && init.modelliCategoria[cat]) || null;
      if (mod && mod.targetMin && !S.editIdScheda) {
        FASI_ORDER.forEach((k) => { S.fasiMin[k] = mod.targetMin[k] || 20; });
      }
    }
    applyIdealMinFromCat();

    async function loadAppello(preserveAssenti) {
      if (!S.catsSel.length) { S.appello = []; return; }
      const r = await window.AS_API.callApi('campo4.giocatoriAppello', { categorie: S.catsSel, dataSeduta: S.dataSeduta });
      if (r.ok && r.data) {
        S.appello = r.data.giocatori || [];
        if (!preserveAssenti) S.assentiIds = new Set();
      }
    }

    async function loadStats() {
      const r = await window.AS_API.callApi('campo4.allenamentiData', {
        filtroMister: S.filtroMister,
        filtroCategoria: S.filtroCatStats
      });
      if (r.ok && r.data) S.allenamentiData = r.data;
    }

    async function loadConvocabili() {
      const r = await window.AS_API.callApi('campo4.convocabili', {
        categoria: S.convCat,
        dataEvento: S.convData
      });
      if (r.ok && r.data) {
        S.convDataObj = r.data;
        S.convSelezionati = new Set((r.data.rosaDisponibili || []).map((g) => g.idAtleta));
      }
    }

    async function loadCampo() {
      const r = await window.AS_API.callApi('campo4.campoGiorno', {
        dataCampo: S.campoData,
        campo: S.campoId
      });
      if (r.ok && r.data) {
        S.campoDataObj = r.data;
        S.campoBlocchiSel = [];
      }
    }

    function drawShell() {
      root.innerHTML = `
        <div class="f4-tabs">
          <button type="button" class="f4-tab ${S.tab === 'seduta' ? 'active' : ''}" data-f4-tab="seduta">⚽ Seduta</button>
          <button type="button" class="f4-tab ${S.tab === 'stats' ? 'active' : ''}" data-f4-tab="stats">📊 Statistiche</button>
          <button type="button" class="f4-tab ${S.tab === 'convocabili' ? 'active' : ''}" data-f4-tab="convocabili">📋 Convocabili</button>
          <button type="button" class="f4-tab ${S.tab === 'campo' ? 'active' : ''}" data-f4-tab="campo">🏟️ Campo</button>
        </div>
        <div id="f4Body"></div>
      `;
      root.querySelectorAll('[data-f4-tab]').forEach((b) => b.addEventListener('click', async () => {
        S.tab = b.dataset.f4Tab;
        drawShell();
        if (S.tab === 'stats' && !S.allenamentiData) await loadStats();
        if (S.tab === 'convocabili' && !S.convDataObj) await loadConvocabili();
        if (S.tab === 'campo' && !S.campoDataObj) await loadCampo();
        drawBody();
      }));
      drawBody();
    }

    function drawBody() {
      const body = U.$('f4Body');
      if (!body) return;
      if (S.tab === 'seduta') renderTabSeduta(body);
      else if (S.tab === 'stats') renderTabStats(body);
      else if (S.tab === 'convocabili') renderTabConvocabili(body);
      else if (S.tab === 'campo') renderTabCampo(body);
    }

    // =========================================================================
    // TAB 1: SEDUTA & APPELLO
    // =========================================================================
    function renderTabSeduta(body) {
      const totApp = S.appello.length;
      const presApp = S.appello.filter((g) => !S.assentiIds.has(g.idAtleta)).length;
      const totMinEff = FASI_ORDER.reduce((sum, k) => sum + (S.fasiSel[k].length ? (Number(S.fasiMin[k]) || 0) : 0), 0);
      const catsList = isSup ? init.tutteCategorie : init.mieCategorie;

      body.innerHTML = `
        <div class="card card-accent">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 class="card-title" style="margin:0;">${S.editIdScheda ? 'Modifica Seduta' : 'Nuova Seduta Allenamento'}</h2>
              <div class="muted" style="font-size:12px;">Appello rapido + 4 Fasi FIGC (${totMinEff} min effettivi)</div>
            </div>
            ${S.editIdScheda ? '<button type="button" class="btn btn-secondary btn-sm" id="f4CancelEdit">Annulla modifica</button>' : ''}
          </div>

          <div class="mt-12">
            <label class="label-sm">Categorie allenate (tocca per selezionare)</label>
            <div class="f4-cat-pills mt-4">
              ${catsList.map((c) => `<button type="button" class="f4-cat-pill ${S.catsSel.includes(c) ? 'active' : ''}" data-f4-cat="${U.esc(c)}">${U.esc(c)}</button>`).join('')}
            </div>
          </div>

          <div class="grid cols-2 mt-12">
            <div>
              <label class="label-sm">Data seduta</label>
              <input type="date" class="input input-sm" id="f4DataSed" max="${oggi}" value="${U.esc(S.dataSeduta)}">
            </div>
            <div>
              <label class="label-sm">Presenti / Rosa</label>
              <div class="input input-sm" style="display:flex;align-items:center;justify-content:center;font-weight:800;color:#4ADE80;">
                ${presApp} / ${totApp} (${totApp ? Math.round((presApp / totApp) * 100) : 0}%)
              </div>
            </div>
          </div>
        </div>

        <div class="card mt-12">
          <div class="flex between" style="align-items:center;">
            <h3 class="card-title" style="margin:0;">Appello Giocatori (tocca solo gli assenti)</h3>
            <span class="muted" style="font-size:11px;">FQ = Fuori Quota</span>
          </div>
          <div class="f4-roll-grid">
            ${S.appello.length === 0 ? '<div class="muted" style="grid-column:1/-1;font-size:12.5px;">Nessun atleta idoneo trovato per le categorie selezionate.</div>' : S.appello.map((g) => {
              const isAss = S.assentiIds.has(g.idAtleta);
              return `
                <div class="f4-roll-tile ${g.isFuoriQuota ? 'fq' : ''} ${isAss ? 'assente' : ''}" data-f4-ass="${U.esc(g.idAtleta)}">
                  <div style="min-width:0;">
                    <div class="f4-roll-name">${g.isFuoriQuota ? '<span class="f4-fq-tag">FQ</span>' : ''}${U.esc(g.cognome)} ${U.esc(g.nome)}</div>
                    <div class="f4-roll-sub">${isAss ? 'ASSENTE' : (g.numeroMaglia ? '#' + U.esc(g.numeroMaglia) + ' · ' : '') + U.esc(g.categoriaPrincipale)}</div>
                  </div>
                  <span class="f4-dot ${U.esc(g.statoVisita)}" title="Visita: ${U.esc(g.statoVisita)}"></span>
                </div>`;
            }).join('')}
          </div>
        </div>

        <div class="card mt-12">
          <label class="label-sm">Intensità seduta</label>
          <div class="f4-int-row mt-4">
            ${['BASSA', 'MEDIA', 'ALTA'].map((lv) => `<button type="button" class="f4-int-btn ${S.intensita === lv ? 'active' : ''}" data-f4-int="${lv}">${lv}</button>`).join('')}
          </div>

          <div class="mt-12">
            <label class="label-sm">4 Fasi FIGC (seleziona i temi svolti)</label>
            ${FASI_ORDER.map((k) => {
              const fase = init.catalogo[k];
              const isOpen = S.fasiOpen[k];
              const countSel = S.fasiSel[k].length;
              return `
                <div class="f4-fase-card mt-8">
                  <div class="f4-fase-head" data-f4-toggle="${k}">
                    <div>
                      <strong style="font-size:13px;">${U.esc(fase.label)}</strong>
                      <span class="muted" style="font-size:11px;margin-left:6px;">${countSel ? countSel + ' scelti' : ''}</span>
                    </div>
                    <div class="f4-step" onclick="event.stopPropagation()">
                      <button type="button" data-f4-min-dec="${k}">−</button>
                      <input type="number" min="0" max="180" value="${S.fasiMin[k]}" data-f4-min-inp="${k}">
                      <button type="button" data-f4-min-inc="${k}">+</button>
                    </div>
                  </div>
                  ${isOpen ? `
                  <div class="f4-fase-body">
                    ${fase.opzioni.map((op) => {
                      const active = S.fasiSel[k].includes(op.nome);
                      return `
                        <div class="f4-chip-ex ${active ? 'active' : ''}" data-f4-ex-k="${k}" data-f4-ex-n="${U.esc(op.nome)}">
                          <div style="font-weight:800;font-size:12.5px;">${U.esc(op.nome)}</div>
                          <div class="muted" style="font-size:11px;">${U.esc(op.esempi)}</div>
                        </div>`;
                    }).join('')}
                  </div>` : ''}
                </div>`;
            }).join('')}
          </div>

          <div class="mt-12">
            <label class="label-sm">Note post-allenamento (opzionale)</label>
            <input class="input input-sm" id="f4NoteSed" value="${U.esc(S.noteSeduta)}" placeholder="es. Buon ritmo, da rivedere transizioni...">
          </div>

          <button type="button" class="btn btn-primary mt-12" style="width:100%;" id="f4SaveSedBtn">
            ${S.editIdScheda ? 'Aggiorna Seduta' : 'Salva Seduta & Presenze'}
          </button>
        </div>
      `;

      // Events
      const btnCan = U.$('f4CancelEdit');
      if (btnCan) btnCan.addEventListener('click', () => {
        S.editIdScheda = '';
        S.fasiSel = { attivazione: [], analitica: [], situazionale: [], partita: [] };
        S.noteSeduta = '';
        S.assentiIds = new Set();
        drawBody();
      });

      body.querySelectorAll('[data-f4-cat]').forEach((b) => b.addEventListener('click', async () => {
        const c = b.dataset.f4Cat;
        const idx = S.catsSel.indexOf(c);
        if (idx >= 0) S.catsSel.splice(idx, 1);
        else S.catsSel.push(c);
        applyIdealMinFromCat();
        await loadAppello(false);
        drawBody();
      }));

      U.$('f4DataSed').addEventListener('change', async (e) => {
        S.dataSeduta = e.target.value || oggi;
        await loadAppello(false);
        drawBody();
      });

      body.querySelectorAll('[data-f4-ass]').forEach((tile) => tile.addEventListener('click', () => {
        const id = tile.dataset.f4Ass;
        if (S.assentiIds.has(id)) S.assentiIds.delete(id);
        else S.assentiIds.add(id);
        drawBody();
      }));

      body.querySelectorAll('[data-f4-int]').forEach((b) => b.addEventListener('click', () => {
        S.intensita = b.dataset.f4Int;
        drawBody();
      }));

      body.querySelectorAll('[data-f4-toggle]').forEach((h) => h.addEventListener('click', () => {
        const k = h.dataset.f4Toggle;
        S.fasiOpen[k] = !S.fasiOpen[k];
        drawBody();
      }));

      body.querySelectorAll('[data-f4-min-dec]').forEach((b) => b.addEventListener('click', () => {
        const k = b.dataset.f4MinDec;
        S.fasiMin[k] = Math.max(0, (Number(S.fasiMin[k]) || 0) - 5);
        drawBody();
      }));

      body.querySelectorAll('[data-f4-min-inc]').forEach((b) => b.addEventListener('click', () => {
        const k = b.dataset.f4MinInc;
        S.fasiMin[k] = Math.min(180, (Number(S.fasiMin[k]) || 0) + 5);
        drawBody();
      }));

      body.querySelectorAll('[data-f4-min-inp]').forEach((inp) => inp.addEventListener('change', () => {
        const k = inp.dataset.f4MinInp;
        S.fasiMin[k] = Math.max(0, Math.min(180, parseInt(inp.value, 10) || 0));
        drawBody();
      }));

      body.querySelectorAll('[data-f4-ex-k]').forEach((ch) => ch.addEventListener('click', () => {
        const k = ch.dataset.f4ExK;
        const n = ch.dataset.f4ExN;
        const arr = S.fasiSel[k];
        const idx = arr.indexOf(n);
        if (idx >= 0) arr.splice(idx, 1); else arr.push(n);
        drawBody();
      }));

      U.$('f4NoteSed').addEventListener('input', (e) => { S.noteSeduta = e.target.value; });

      U.$('f4SaveSedBtn').addEventListener('click', async () => {
        if (!S.catsSel.length) { U.toast('Seleziona almeno una categoria.'); return; }
        const totEx = FASI_ORDER.reduce((s, k) => s + S.fasiSel[k].length, 0);
        if (!totEx) { U.toast('Seleziona almeno un tema in una delle 4 fasi FIGC.'); return; }
        const btn = U.$('f4SaveSedBtn');
        btn.disabled = true; btn.textContent = 'Salvataggio...';
        const r = await window.AS_API.callApi('campo4.salvaSeduta', {
          idSchedaModifica: S.editIdScheda,
          data: S.dataSeduta,
          categorie: S.catsSel,
          presenti: presApp,
          convocabili: totApp,
          intensita: S.intensita,
          fase1: S.fasiSel.attivazione, min1: S.fasiMin.attivazione,
          fase2: S.fasiSel.analitica, min2: S.fasiMin.analitica,
          fase3: S.fasiSel.situazionale, min3: S.fasiMin.situazionale,
          fase4: S.fasiSel.partita, min4: S.fasiMin.partita,
          note: S.noteSeduta,
          assentiIds: Array.from(S.assentiIds)
        });
        btn.disabled = false;
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) {
          S.editIdScheda = '';
          S.fasiSel = { attivazione: [], analitica: [], situazionale: [], partita: [] };
          S.noteSeduta = '';
          S.assentiIds = new Set();
          await loadStats();
          S.tab = 'stats';
          drawShell();
        }
      });
    }

    // =========================================================================
    // TAB 2: STATISTICHE & STORICO SEDUTE
    // =========================================================================
    function renderTabStats(body) {
      const d = S.allenamentiData || { storico: [], suggerimento: '', stats: { totaleSedute: 0, minutiTotali: 0, durataMediaSeduta: 0, mediaPresenzePerc: 0, ripartizionePerc: {}, classificaPresenze: [], topEsercizi: [] } };
      const st = d.stats;
      const mod = st.modelloTarget || { targetPerc: { attivazione: 20, analitica: 25, situazionale: 30, partita: 25 } };

      body.innerHTML = `
        ${isSup ? `
        <div class="card card-accent" style="margin-bottom:12px;">
          <div class="grid cols-2">
            <div>
              <label class="label-sm">Filtra Mister (Direzione)</label>
              <select class="select select-sm" id="f4DtMister">
                <option value="TUTTI">Tutti gli allenatori</option>
                ${init.misterList.map((m) => `<option value="${U.esc(m.id)}" ${S.filtroMister === m.id ? 'selected' : ''}>${U.esc(m.nomeCompleto)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="label-sm">Filtra Categoria</label>
              <select class="select select-sm" id="f4DtCat">
                <option value="TUTTE">Tutte le categorie</option>
                ${init.tutteCategorie.map((c) => `<option value="${U.esc(c)}" ${S.filtroCatStats === c ? 'selected' : ''}>${U.esc(c)}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>` : ''}

        <div class="subtabs">
          <button type="button" class="subtab ${S.statsMode === 'squadra' ? 'active' : ''}" data-sm="squadra">Squadra &amp; FIGC</button>
          <button type="button" class="subtab ${S.statsMode === 'giocatore' ? 'active' : ''}" data-sm="giocatore">Classifica Presenze (${(st.classificaPresenze || []).length})</button>
        </div>

        ${S.statsMode === 'squadra' ? `
          <div class="alert alert-info mt-8" style="font-size:12.5px;">${U.esc(d.suggerimento)}</div>
          <div class="grid kpi-grid mt-12">
            <div class="kpi"><div class="kpi-label">Sedute</div><div class="kpi-val">${st.totaleSedute}</div></div>
            <div class="kpi"><div class="kpi-label">Minuti totali</div><div class="kpi-val orange">${st.minutiTotali}'</div></div>
            <div class="kpi"><div class="kpi-label">Media seduta</div><div class="kpi-val">${st.durataMediaSeduta}'</div></div>
            <div class="kpi"><div class="kpi-label">Presenze medie</div><div class="kpi-val" style="color:var(--ok);">${st.mediaPresenzePerc}%</div></div>
          </div>

          <div class="card mt-12">
            <h3 class="card-title">Ripartizione 4 Fasi FIGC (Ultime ${st.seduteMesocicloCount || 0} sedute)</h3>
            ${[['Attivazione', st.ripartizionePerc.attivazione || 0, mod.targetPerc.attivazione],
               ['Analitica', st.ripartizionePerc.analitica || 0, mod.targetPerc.analitica],
               ['Situazionale', st.ripartizionePerc.situazionale || 0, mod.targetPerc.situazionale],
               ['Partita', st.ripartizionePerc.partita || 0, mod.targetPerc.partita]]
              .map(([lbl, real, targ]) => `
                <div class="f4-bar-row">
                  <span><strong>${lbl}</strong><div class="muted" style="font-size:10px;">Target ${targ}%</div></span>
                  <div class="f4-bar-track"><div class="f4-bar-fill" style="width:${Math.min(100, real)}%;"></div></div>
                  <strong class="mono">${real}%</strong>
                </div>`).join('')}
          </div>

          <div class="card mt-12">
            <h3 class="card-title">Storico Sedute (${d.storico.length})</h3>
            ${d.storico.length === 0 ? '<div class="muted">Nessuna seduta registrata.</div>' : d.storico.map((s) => `
              <div class="row-item mt-8" style="display:block;">
                <div class="flex between" style="align-items:center;gap:8px;flex-wrap:wrap;">
                  <div>
                    <span class="badge badge-orange">${U.fmtDataIta(s.data)}</span>
                    <strong style="margin-left:6px;">${U.esc(s.categoria)}</strong>
                    <span class="muted" style="font-size:11.5px;margin-left:6px;">${s.durataTotale}' · ${U.esc(s.intensita)} · ${s.presenti}/${s.convocabili}</span>
                  </div>
                  <div class="flex gap-8">
                    <button type="button" class="btn btn-secondary btn-sm" data-f4-edit="${U.esc(s.idScheda)}">Modifica</button>
                    <button type="button" class="btn btn-danger btn-sm" data-f4-del="${U.esc(s.idScheda)}">Elimina</button>
                  </div>
                </div>
                ${s.assentiNomi.length ? `<div style="font-size:11.5px;color:#F87171;margin-top:4px;">Assenti: ${U.esc(s.assentiNomi.join(', '))}</div>` : ''}
                ${s.note ? `<div class="muted" style="font-size:11.5px;margin-top:2px;">"${U.esc(s.note)}"</div>` : ''}
              </div>`).join('')}
          </div>
        ` : `
          <div class="card mt-12">
            <h3 class="card-title">Classifica Presenze Individuali</h3>
            ${(st.classificaPresenze || []).length === 0 ? '<div class="muted">Registra almeno una seduta con appello.</div>' : st.classificaPresenze.map((g, idx) => `
              <div class="f4-conv-card">
                <div>
                  <strong>${idx + 1}. ${U.esc(g.nome)}</strong>
                  <div class="muted" style="font-size:11.5px;">${g.presenti}/${g.totale} sedute · ${g.minuti}' accumulati</div>
                </div>
                <span class="badge ${g.percentuale >= 80 ? 'badge-ok' : (g.percentuale >= 65 ? 'badge-warn' : 'badge-err')}">${g.percentuale}%</span>
              </div>`).join('')}
          </div>
        `}
      `;

      if (isSup) {
        U.$('f4DtMister').addEventListener('change', async (e) => { S.filtroMister = e.target.value; await loadStats(); drawBody(); });
        U.$('f4DtCat').addEventListener('change', async (e) => { S.filtroCatStats = e.target.value; await loadStats(); drawBody(); });
      }
      body.querySelectorAll('[data-sm]').forEach((b) => b.addEventListener('click', () => { S.statsMode = b.dataset.sm; drawBody(); }));
      body.querySelectorAll('[data-f4-edit]').forEach((b) => b.addEventListener('click', async () => {
        const s = d.storico.find((x) => x.idScheda === b.dataset.f4Edit);
        if (!s) return;
        S.editIdScheda = s.idScheda;
        S.dataSeduta = s.data;
        S.catsSel = s.categorie.slice();
        S.intensita = s.intensita;
        S.noteSeduta = s.note;
        S.assentiIds = new Set(s.assentiIds || []);
        S.fasiSel = {
          attivazione: s.fase1 ? s.fase1.split(', ').filter(Boolean) : [],
          analitica: s.fase2 ? s.fase2.split(', ').filter(Boolean) : [],
          situazionale: s.fase3 ? s.fase3.split(', ').filter(Boolean) : [],
          partita: s.fase4 ? s.fase4.split(', ').filter(Boolean) : []
        };
        S.fasiMin = { attivazione: s.min1, analitica: s.min2, situazionale: s.min3, partita: s.min4 };
        await loadAppello(true);
        S.tab = 'seduta';
        drawShell();
      }));
      body.querySelectorAll('[data-f4-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!confirm('Eliminare questa scheda allenamento?')) return;
        const r = await window.AS_API.callApi('campo4.eliminaSeduta', { idScheda: b.dataset.f4Del });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { await loadStats(); drawBody(); }
      }));
    }

    // =========================================================================
    // TAB 3: CONVOCABILI + DISCIPLINARE + 1-CLIC WHATSAPP CONVOCAZIONI
    // =========================================================================
    function renderTabConvocabili(body) {
      const c = S.convDataObj || { rosaDisponibili: [], fuoriQuotaDisponibili: [], nonDisponibili: [], disciplinare: [] };
      const catsList = isSup ? init.tutteCategorie : init.mieCategorie;

      body.innerHTML = `
        <div class="card card-accent">
          <div class="grid cols-2">
            <div>
              <label class="label-sm">Categoria</label>
              <select class="select select-sm" id="f4ConvCat">
                ${catsList.map((cat) => `<option value="${U.esc(cat)}" ${S.convCat === cat ? 'selected' : ''}>${U.esc(cat)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="label-sm">Data partita / evento</label>
              <input type="date" class="input input-sm" id="f4ConvData" value="${U.esc(S.convData)}">
            </div>
          </div>
          <div class="grid kpi-grid mt-12">
            <div class="kpi"><div class="kpi-label">Disponibili</div><div class="kpi-val" style="color:var(--ok);">${c.rosaDisponibili.length}</div></div>
            <div class="kpi"><div class="kpi-label">Fuori Quota</div><div class="kpi-val orange">${c.fuoriQuotaDisponibili.length}</div></div>
            <div class="kpi"><div class="kpi-label">Non Disp.</div><div class="kpi-val" style="color:var(--err);">${c.nonDisponibili.length}</div></div>
            <div class="kpi"><div class="kpi-label">Convocati</div><div class="kpi-val">${S.convSelezionati.size}</div></div>
          </div>
          <div class="flex gap-8 mt-12" style="flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" id="f4BtnWaConv" style="background:#25D366;border-color:#25D366;color:#fff;">📲 Lista Convocati WhatsApp</button>
            <button type="button" class="btn btn-secondary btn-sm" id="f4BtnMailConv">📧 Invia Report Email</button>
          </div>
        </div>

        <div class="card mt-12">
          <h3 class="card-title">Disponibili — ${U.esc(S.convCat)} (tocca per convocare/escludere)</h3>
          ${c.rosaDisponibili.length === 0 ? '<div class="muted">Nessun giocatore disponibile.</div>' : c.rosaDisponibili.map((g) => {
            const sel = S.convSelezionati.has(g.idAtleta);
            return `
              <div class="f4-conv-card ${sel ? 'selected-conv' : ''}" data-f4-csel="${U.esc(g.idAtleta)}" style="cursor:pointer;">
                <div>
                  <strong>${sel ? '☑ ' : '☐ '}${U.esc(g.nomeCompleto)}</strong>
                  ${g.diffidato ? ' <span class="badge badge-warn">⚠️ DIFFIDATO</span>' : ''}
                  <div class="muted" style="font-size:11px;">${U.esc(g.enteTesseramento)} · Visita: ${g.statoVisita === 'IN_SCADENZA' ? 'In scad. ' + U.fmtDataIta(g.scadenzaVisita) : 'OK'}</div>
                </div>
                <span class="badge ${sel ? 'badge-ok' : 'badge-muted'}">${sel ? 'CONVOCATO' : 'ESCLUSO'}</span>
              </div>`;
          }).join('')}

          ${c.fuoriQuotaDisponibili.length ? `
          <h3 class="card-title mt-12" style="color:var(--orange);">Fuori Quota Utilizzabili (${c.fuoriQuotaDisponibili.length})</h3>
          ${c.fuoriQuotaDisponibili.map((g) => {
            const sel = S.convSelezionati.has(g.idAtleta);
            return `
              <div class="f4-conv-card ${sel ? 'selected-conv' : ''}" data-f4-csel="${U.esc(g.idAtleta)}" style="cursor:pointer;">
                <div>
                  <strong>${sel ? '☑ ' : '☐ '}${U.esc(g.nomeCompleto)}</strong> <span class="f4-fq-tag">FQ</span>
                  <div class="muted" style="font-size:11px;">${U.esc(g.categoriaPrincipale)} · ${U.esc(g.motivoFuoriQuota)}</div>
                </div>
                <span class="badge ${sel ? 'badge-orange' : 'badge-muted'}">${sel ? 'CONVOCATO' : 'AGGIUNGI'}</span>
              </div>`;
          }).join('')}` : ''}

          ${c.nonDisponibili.length ? `
          <h3 class="card-title mt-12" style="color:var(--err);">Non Disponibili (${c.nonDisponibili.length})</h3>
          ${c.nonDisponibili.map((g) => `
            <div class="f4-conv-card" style="border-color:rgba(239,68,68,0.35);background:rgba(239,68,68,0.08);">
              <div>
                <strong style="color:#FCA5A5;">${U.esc(g.nomeCompleto)}</strong>
                <div style="font-size:11.5px;color:#F87171;">${U.esc(g.motivoNonDisponibile)}</div>
              </div>
              <span class="badge badge-err">STOP</span>
            </div>`).join('')}` : ''}
        </div>

        <div class="card mt-12">
          <div class="flex between" style="align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <h3 class="card-title" style="margin:0;">🟨🟥 Disciplinare (Ammoniti, Diffidati &amp; Squalificati)</h3>
              <div class="muted" style="font-size:11.5px;">Gli squalificati vengono esclusi automaticamente dai Convocabili</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="f4AddDiscBtn">+ Aggiungi / Aggiorna</button>
          </div>
          <div class="mt-12">
            ${(c.disciplinare || []).length === 0 ? '<div class="muted" style="font-size:12.5px;">Nessuna ammonizione o squalifica registrata.</div>' : c.disciplinare.map((d) => `
              <div class="f4-conv-card">
                <div>
                  <strong>${U.esc(d.nominativo)}</strong> <span class="badge badge-muted">${U.esc(d.tipoSoggetto)}</span>
                  <div class="muted" style="font-size:11.5px;">🟨 ${d.ammonizioni} · 🟥 ${d.espulsioni} · Squalifica: <strong>${d.giornateSqualifica} gg</strong> ${d.noteComunicato ? '· ' + U.esc(d.noteComunicato) : ''}</div>
                </div>
                <div class="flex gap-8" style="align-items:center;">
                  <span class="badge ${d.statoConvocabilita === 'NON_CONVOCABILE' ? 'badge-err' : (d.statoConvocabilita === 'DIFFIDATO' ? 'badge-warn' : 'badge-ok')}">${U.esc(d.statoConvocabilita)}</span>
                  <button type="button" class="btn btn-danger btn-sm" data-f4-del-disc="${U.esc(d.idSanzione)}">✕</button>
                </div>
              </div>`).join('')}
          </div>
        </div>
      `;

      U.$('f4ConvCat').addEventListener('change', async (e) => { S.convCat = e.target.value; await loadConvocabili(); drawBody(); });
      U.$('f4ConvData').addEventListener('change', async (e) => { S.convData = e.target.value || oggi; await loadConvocabili(); drawBody(); });

      body.querySelectorAll('[data-f4-csel]').forEach((card) => card.addEventListener('click', () => {
        const id = card.dataset.f4Csel;
        if (S.convSelezionati.has(id)) S.convSelezionati.delete(id);
        else S.convSelezionati.add(id);
        drawBody();
      }));

      U.$('f4BtnWaConv').addEventListener('click', () => {
        const tutti = c.rosaDisponibili.concat(c.fuoriQuotaDisponibili);
        const scelti = tutti.filter((g) => S.convSelezionati.has(g.idAtleta));
        if (!scelti.length) { U.toast('Seleziona almeno un giocatore convocato.'); return; }
        const bodyHtml = `
          <div class="grid cols-2">
            <div><label class="label-sm">Avversario / Evento</label><input class="input input-sm" id="waAvv" placeholder="es. Arten Seren vs ..."></div>
            <div><label class="label-sm">Campo</label><input class="input input-sm" id="waCampo" value="Campo Rasai"></div>
            <div><label class="label-sm">Ora ritrovo</label><input class="input input-sm" id="waRitrovo" value="14:00"></div>
            <div><label class="label-sm">Ora partita</label><input class="input input-sm" id="waPartita" value="15:00"></div>
          </div>
        `;
        const m = U.openModal({
          title: 'Prepara Lista Convocati WhatsApp',
          subtitle: `${scelti.length} giocatori selezionati · ${S.convCat}`,
          bodyHtml,
          footerHtml: '<button type="button" class="btn btn-secondary btn-sm" id="waCopyBtn">Copia testo</button><button type="button" class="btn btn-primary btn-sm" id="waOpenBtn" style="background:#25D366;border-color:#25D366;">Apri WhatsApp</button>'
        });
        if (!m) return;
        const buildMsg = () => {
          const avv = U.$('waAvv').value.trim();
          const campo = U.$('waCampo').value.trim();
          const ritr = U.$('waRitrovo').value.trim();
          const part = U.$('waPartita').value.trim();
          let txt = `⚽ *CONVOCAZIONI ${S.convCat}* — ${U.fmtDataIta(S.convData)}\n`;
          if (avv) txt += `🆚 ${avv}\n`;
          if (campo) txt += `📍 ${campo}\n`;
          txt += `⏰ Ritrovo: ${ritr} | Partita: ${part}\n\n`;
          scelti.forEach((g, i) => { txt += `${i + 1}. ${g.nomeCompleto}${g.isFuoriQuota ? ' (FQ)' : ''}\n`; });
          txt += `\nConfermare presenza. Forza Arten Seren! 🧡🖤`;
          return txt;
        };
        U.$('waCopyBtn').addEventListener('click', () => {
          navigator.clipboard.writeText(buildMsg()).then(() => U.toast('Lista convocati copiata!'));
        });
        U.$('waOpenBtn').addEventListener('click', () => {
          const url = 'https://wa.me/?text=' + encodeURIComponent(buildMsg());
          if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '')) window.location.href = url;
          else window.open(url, '_blank', 'noopener');
          m.close();
        });
      });

      U.$('f4BtnMailConv').addEventListener('click', async () => {
        const to = prompt('Email a cui inviare il report convocabili:', (ctx.user && ctx.user.email) || '');
        if (!to) return;
        const r = await window.AS_API.callApi('campo4.inviaMailConvocabili', { categoria: S.convCat, dataEvento: S.convData, tipoEvento: S.convTipo, email: to });
        U.toast(r.ok ? r.message : r.error);
      });

      U.$('f4AddDiscBtn').addEventListener('click', () => {
        const bodyHtml = `
          <div class="grid cols-2">
            <div style="grid-column:1/-1;"><label class="label-sm">Cognome e Nome *</label><input class="input input-sm" id="dNom" style="text-transform:uppercase;" placeholder="es. ROSSI MARIO"></div>
            <div><label class="label-sm">Tipo</label><select class="select select-sm" id="dTipo"><option value="GIOCATORE">Giocatore</option><option value="DIRIGENTE">Dirigente / Mister</option></select></div>
            <div><label class="label-sm">Stato</label><select class="select select-sm" id="dStato"><option value="DISPONIBILE">Disponibile</option><option value="DIFFIDATO">Diffidato</option><option value="NON_CONVOCABILE">Squalificato (Non convocabile)</option></select></div>
            <div><label class="label-sm">Ammonizioni 🟨</label><input type="number" min="0" class="input input-sm" id="dAmm" value="1"></div>
            <div><label class="label-sm">Giornate squalifica 🟥</label><input type="number" min="0" class="input input-sm" id="dSq" value="0"></div>
            <div style="grid-column:1/-1;"><label class="label-sm">Note comunicato</label><input class="input input-sm" id="dNote" placeholder="es. CU n. 24 LND Treviso"></div>
          </div>
        `;
        const m = U.openModal({ title: 'Aggiungi Voce Disciplinare', bodyHtml, footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="dSaveBtn">Salva</button>' });
        if (!m) return;
        U.$('dSaveBtn').addEventListener('click', async () => {
          const r = await window.AS_API.callApi('primaSquadra.saveDisciplinare', {
            nominativo: U.$('dNom').value.trim(),
            tipoSoggetto: U.$('dTipo').value,
            statoConvocabilita: U.$('dStato').value,
            ammonizioni: parseInt(U.$('dAmm').value, 10) || 0,
            giornateSqualifica: parseInt(U.$('dSq').value, 10) || 0,
            noteComunicato: U.$('dNote').value.trim()
          });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { m.close(); await loadConvocabili(); drawBody(); }
        });
      });

      body.querySelectorAll('[data-f4-del-disc]').forEach((b) => b.addEventListener('click', async () => {
        if (!confirm('Rimuovere questa voce disciplinare?')) return;
        const r = await window.AS_API.callApi('primaSquadra.deleteDisciplinare', { idSanzione: b.dataset.f4DelDisc });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { await loadConvocabili(); drawBody(); }
      }));
    }

    // =========================================================================
    // TAB 4: CAMPO CONDIVISO (8 SETTORI + 3 TASTI RAPIDI + RICORRENZA)
    // =========================================================================
    function renderTabCampo(body) {
      const cd = S.campoDataObj || { prenotazioniGiorno: [], storicoPrenotazioni: [], richieste: [] };
      const isPassata = S.campoData < oggi;
      const startSel = timeToMin(S.campoOraInizio);
      const endSel = timeToMin(S.campoOraFine);
      const catsList = isSup ? init.tutteCategorie : init.mieCategorie;

      let blocksHtml = '';
      for (let b = 1; b <= 8; b++) {
        let cls = 'libero', lbl = 'LIBERO', sub = '#' + b;
        cd.prenotazioniGiorno.forEach((p) => {
          if (!p.blocchi.includes(b)) return;
          const ps = timeToMin(p.oraInizio), pe = timeToMin(p.oraFine);
          if (startSel < pe && endSel > ps) {
            cls = 'occupato'; lbl = p.categoria || 'OCCUPATO'; sub = `${p.oraInizio}-${p.oraFine}`;
          }
        });
        if (cls === 'libero' && !isPassata) {
          cd.prenotazioniGiorno.forEach((p) => {
            const ps = timeToMin(p.oraInizio), pe = timeToMin(p.oraFine);
            if ((startSel >= pe && startSel - pe <= 30) || (ps >= endSel && ps - endSel <= 30)) {
              cls = 'cambio'; lbl = 'CAMBIO'; sub = '≤30 min';
            }
          });
        }
        const isSel = !isPassata && S.campoBlocchiSel.includes(b);
        blocksHtml += `
          <div class="f4-block ${cls} ${isSel ? 'sel' : ''}" data-f4-blk="${b}">
            <div style="font-size:10px;font-weight:900;opacity:.85;">#${b}</div>
            <div style="font-size:11.5px;font-weight:900;line-height:1.1;">${U.esc(lbl)}</div>
            <div style="font-size:9.5px;font-weight:700;">${U.esc(sub)}</div>
          </div>`;
      }

      body.innerHTML = `
        <div class="card card-accent">
          <div class="flex gap-8" style="align-items:center;">
            <button type="button" class="btn btn-secondary btn-sm" id="f4PrevDay">◀</button>
            <input type="date" class="input input-sm" id="f4CampoData" value="${U.esc(S.campoData)}" style="flex:1;">
            <button type="button" class="btn btn-secondary btn-sm" id="f4TodayDay">Oggi</button>
            <button type="button" class="btn btn-secondary btn-sm" id="f4NextDay">▶</button>
          </div>

          <div class="grid cols-2 mt-8">
            <select class="select select-sm" id="f4CampoSel">
              ${(init.campi || []).map((cp) => `<option value="${U.esc(cp.id)}" ${S.campoId === cp.id ? 'selected' : ''}>${U.esc(cp.nome)}</option>`).join('')}
            </select>
            <select class="select select-sm" id="f4CampoCat">
              ${catsList.map((c) => `<option value="${U.esc(c)}" ${S.campoCat === c ? 'selected' : ''}>${U.esc(c)}</option>`).join('')}
            </select>
            <input type="time" class="input input-sm" id="f4OraIn" value="${U.esc(S.campoOraInizio)}">
            <input type="time" class="input input-sm" id="f4OraOut" value="${U.esc(S.campoOraFine)}">
          </div>

          <div class="grid cols-2 mt-8">
            <select class="select select-sm" id="f4CampoTipo">
              <option value="ALLENAMENTO" ${S.campoTipo === 'ALLENAMENTO' ? 'selected' : ''}>Allenamento</option>
              <option value="PARTITA" ${S.campoTipo === 'PARTITA' ? 'selected' : ''}>Partita (avviso -1h)</option>
              <option value="EVENTO" ${S.campoTipo === 'EVENTO' ? 'selected' : ''}>Torneo / Evento</option>
            </select>
            <input class="input input-sm" id="f4CampoNote" value="${U.esc(S.campoNote)}" placeholder="Note / materiale...">
          </div>

          <div class="mt-12">
            <div class="f4-pitch-quick">
              <button type="button" class="btn btn-secondary btn-sm" data-f4-qblk="1,2,3,4">Metà A (1–4)</button>
              <button type="button" class="btn btn-secondary btn-sm" data-f4-qblk="5,6,7,8">Metà B (5–8)</button>
              <button type="button" class="btn btn-secondary btn-sm" data-f4-qblk="1,2,3,4,5,6,7,8">Intero (1–8)</button>
            </div>
            <div class="f4-pitch-wrap">
              <div class="f4-pitch-grid">${blocksHtml}</div>
            </div>
            <div class="muted mt-8" style="font-size:12px;">
              Selezionati: <strong>${S.campoBlocchiSel.length ? '#' + S.campoBlocchiSel.slice().sort((a, b) => a - b).join(', #') : 'Nessuno'}</strong>
            </div>
          </div>

          <button type="button" class="btn btn-primary mt-12" style="width:100%;" id="f4SavePrenBtn" ${isPassata ? 'disabled' : ''}>
            ${isPassata ? 'Data passata (sola lettura)' : 'Conferma Prenotazione Campo'}
          </button>
        </div>

        <div class="card mt-12">
          <div class="flex between" style="align-items:center;">
            <h3 class="card-title" style="margin:0;">Prenotazioni del ${U.fmtDataIta(S.campoData)}</h3>
            <button type="button" class="btn btn-secondary btn-sm" id="f4ReqSpazioBtn">Chiedi spazio</button>
          </div>
          <div class="mt-8">
            ${cd.prenotazioniGiorno.length === 0 ? '<div class="muted" style="font-size:12.5px;">Campo libero per tutta la giornata.</div>' : cd.prenotazioniGiorno.map((p) => `
              <div class="f4-conv-card">
                <div>
                  <span class="badge ${p.tipoAttivita === 'PARTITA' ? 'badge-warn' : 'badge-ok'}">${U.esc(p.oraInizio)}–${U.esc(p.oraFine)}</span>
                  <strong style="margin-left:6px;">${U.esc(p.categoria)}</strong> (${U.esc(p.nomeMister)})
                  <div class="muted" style="font-size:11.5px;">Settori: <strong>${p.blocchi.join(', ')}</strong>${p.note ? ' · ' + U.esc(p.note) : ''}</div>
                </div>
                ${!isPassata ? `<button type="button" class="btn btn-danger btn-sm" data-f4-del-pren="${U.esc(p.idPrenotazione)}">Annulla</button>` : ''}
              </div>`).join('')}
          </div>
        </div>

        ${cd.richieste.length ? `
        <div class="card mt-12">
          <h3 class="card-title">Richieste Spazio &amp; Avvisi tra Mister</h3>
          ${cd.richieste.map((r) => `
            <div class="row-item mt-8" style="display:block;">
              <div class="flex between" style="align-items:center;">
                <strong>${r.tipoRichiesta === 'AVVISO_PARTITA' ? '⚠️ Avviso Partita' : '🤝 Richiesta Spazio'} (${U.fmtDataIta(r.data)})</strong>
                <span class="badge ${r.stato === 'IN ATTESA' ? 'badge-warn' : 'badge-ok'}">${U.esc(r.stato)}</span>
              </div>
              <div style="font-size:12.5px;margin-top:4px;">${U.esc(r.messaggio)}</div>
              <div class="muted" style="font-size:11px;margin-top:2px;">Da: ${U.esc(r.misterRichiedente)} · ${U.esc(r.oraInizio)}–${U.esc(r.oraFine)}</div>
              ${r.stato === 'IN ATTESA' ? `
                <div class="flex gap-8 mt-8">
                  <button type="button" class="btn btn-primary btn-sm" data-f4-req-ok="${U.esc(r.idRichiesta)}">Accetta / Ricevuto</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-f4-req-no="${U.esc(r.idRichiesta)}">Rifiuta</button>
                </div>` : ''}
            </div>`).join('')}
        </div>` : ''}
      `;

      const shiftDay = async (delta) => {
        const d = new Date(S.campoData + 'T00:00:00');
        d.setDate(d.getDate() + delta);
        S.campoData = d.toISOString().slice(0, 10);
        await loadCampo();
        drawBody();
      };
      U.$('f4PrevDay').addEventListener('click', () => shiftDay(-1));
      U.$('f4NextDay').addEventListener('click', () => shiftDay(1));
      U.$('f4TodayDay').addEventListener('click', async () => { S.campoData = oggi; await loadCampo(); drawBody(); });
      U.$('f4CampoData').addEventListener('change', async (e) => { S.campoData = e.target.value || oggi; await loadCampo(); drawBody(); });
      U.$('f4CampoSel').addEventListener('change', async (e) => { S.campoId = e.target.value; await loadCampo(); drawBody(); });
      U.$('f4CampoCat').addEventListener('change', (e) => { S.campoCat = e.target.value; });
      U.$('f4OraIn').addEventListener('change', (e) => { S.campoOraInizio = e.target.value; drawBody(); });
      U.$('f4OraOut').addEventListener('change', (e) => { S.campoOraFine = e.target.value; drawBody(); });
      U.$('f4CampoTipo').addEventListener('change', (e) => { S.campoTipo = e.target.value; });
      U.$('f4CampoNote').addEventListener('input', (e) => { S.campoNote = e.target.value; });

      body.querySelectorAll('[data-f4-qblk]').forEach((b) => b.addEventListener('click', () => {
        if (isPassata) return;
        S.campoBlocchiSel = b.dataset.f4Qblk.split(',').map(Number);
        drawBody();
      }));

      body.querySelectorAll('[data-f4-blk]').forEach((el) => el.addEventListener('click', () => {
        if (isPassata) return;
        const n = parseInt(el.dataset.f4Blk, 10);
        const idx = S.campoBlocchiSel.indexOf(n);
        if (idx >= 0) S.campoBlocchiSel.splice(idx, 1); else S.campoBlocchiSel.push(n);
        drawBody();
      }));

      U.$('f4SavePrenBtn').addEventListener('click', async () => {
        if (!S.campoBlocchiSel.length) { U.toast('Seleziona almeno un settore del campo.'); return; }
        const btn = U.$('f4SavePrenBtn');
        btn.disabled = true; btn.textContent = 'Salvataggio...';
        const r = await window.AS_API.callApi('campo4.salvaPrenotazione', {
          data: S.campoData, campo: S.campoId, blocchi: S.campoBlocchiSel,
          oraInizio: S.campoOraInizio, oraFine: S.campoOraFine,
          tipoAttivita: S.campoTipo, categoria: S.campoCat, note: S.campoNote
        });
        btn.disabled = false;
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { await loadCampo(); drawBody(); }
      });

      body.querySelectorAll('[data-f4-del-pren]').forEach((b) => b.addEventListener('click', async () => {
        if (!confirm('Annullare questa prenotazione?')) return;
        const r = await window.AS_API.callApi('campo4.annullaPrenotazione', { idPrenotazione: b.dataset.f4DelPren });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { await loadCampo(); drawBody(); }
      }));

      U.$('f4ReqSpazioBtn').addEventListener('click', () => {
        const msg = prompt('Messaggio per i colleghi mister (es. "Mi servirebbero i settori 1-4 dalle 18:00 alle 19:00"):');
        if (!msg) return;
        window.AS_API.callApi('campo4.inviaRichiesta', {
          data: S.campoData, campo: S.campoId, blocchiRichiesti: S.campoBlocchiSel,
          oraInizio: S.campoOraInizio, oraFine: S.campoOraFine,
          categoriaRichiedente: S.campoCat, messaggio: msg
        }).then(async (r) => { U.toast(r.ok ? r.message : r.error); if (r.ok) { await loadCampo(); drawBody(); } });
      });

      body.querySelectorAll('[data-f4-req-ok]').forEach((b) => b.addEventListener('click', async () => {
        const r = await window.AS_API.callApi('campo4.rispondiRichiesta', { idRichiesta: b.dataset.f4ReqOk, esito: 'ACCETTATA' });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { await loadCampo(); drawBody(); }
      }));

      body.querySelectorAll('[data-f4-req-no]').forEach((b) => b.addEventListener('click', async () => {
        const r = await window.AS_API.callApi('campo4.rispondiRichiesta', { idRichiesta: b.dataset.f4ReqNo, esito: 'RIFIUTATA' });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { await loadCampo(); drawBody(); }
      }));
    }

    await loadAppello(false);
    drawShell();
  }

  window.AS_FASE4 = { renderAreaCampo };
})();
