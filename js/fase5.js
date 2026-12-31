/**
 * Modulo Frontend Fase 5 — Suite Pro Completa (v6.0.0 — Governance ASD, Coda Visite & Firma Digitale)
 * ASD Arten Seren Calcio:
 *  1. Hub Comunicazioni & Broadcast WhatsApp (Visite, Saldi, Compleanni, Rubrica/CCN per categoria)
 *  2. Fabbisogno Fornitore aggregato per Taglia + Segna tutti come ORDINATO
 *  3. Pre-iscrizioni Self-Service Genitori (Link pubblico ?preiscrizione=1 + Coda Approvazione 1-clic)
 *  4. Export CSV 1-Clic Commercialista (Ricevute 730) & FIGC/AICS (Rosa per categoria)
 *  5. Gestione Quote Categorie & Cambio Stagione Automatico (+1 Anno FIGC)
 *  6. Ricerca Globale Atleta (Header)
 */
(function () {
  'use strict';

  const U = window.AS_UTILS;
  if (!U) return;

  const DEFAULT_TEMPLATES = {
    visite: 'Ciao {NOME}, ti ricordiamo che il certificato medico di {ATLETA} risulta {DETTAGLIO}. Ti chiediamo gentilmente di inviarci il rinnovo appena possibile. Grazie! ASD Arten Seren',
    saldi: 'Ciao {NOME}, ti ricordiamo che per la stagione sportiva di {ATLETA} risulta un saldo aperto di {DETTAGLIO}. Per qualsiasi informazione siamo a disposizione. Grazie! ASD Arten Seren',
    compleanni: 'Tanti auguri di buon compleanno a {ATLETA} ({DETTAGLIO}) da tutta la famiglia ASD Arten Seren Calcio! 🧡🖤',
    broadcast: 'Ciao {NOME}, comunicazione ASD Arten Seren per la squadra di {ATLETA}: '
  };

  function buildWaLink(tel, text) {
    let clean = String(tel || '').replace(/[^\d+]/g, '');
    if (clean && !clean.startsWith('+') && !clean.startsWith('39') && clean.length >= 9) clean = '39' + clean;
    clean = clean.replace(/^\+/, '');
    const enc = encodeURIComponent(text || '');
    return clean ? ('https://wa.me/' + clean + '?text=' + enc) : ('https://wa.me/?text=' + enc);
  }

  function openExternalUrl(url) {
    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '')) window.location.href = url;
    else window.open(url, '_blank', 'noopener');
  }

  function applyTemplate(tpl, row) {
    return String(tpl || '')
      .replace(/\{NOME\}/gi, row.nomeContatto || row.atleta || '')
      .replace(/\{ATLETA\}/gi, row.atleta || '')
      .replace(/\{DETTAGLIO\}/gi, row.dettaglio || '');
  }

  function downloadCsv(filename, headers, rowsMatrix) {
    const escCsv = (v) => {
      const s = String(v === undefined || v === null ? '' : v);
      return /[";\n\r]/.test(s) ? ('"' + s.replace(/"/g, '""') + '"') : s;
    };
    const lines = [headers.map(escCsv).join(';')].concat(
      rowsMatrix.map((r) => r.map(escCsv).join(';'))
    );
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 200);
  }

  // ===========================================================================
  // 1. HUB COMUNICAZIONI & BROADCAST WHATSAPP
  // ===========================================================================
  async function renderComunicazioni(root, ctx) {
    root.innerHTML = U.skeletonHtml ? U.skeletonHtml(4) : '<div class="card"><div class="muted">Caricamento Hub Comunicazioni...</div></div>';
    if (ctx.mode !== 'LIVE') {
      root.innerHTML = '<div class="alert alert-info">Hub Comunicazioni operativo in modalità LIVE.</div>';
      return;
    }

    const r = await window.AS_API.callApi('fase5.comunicazioniData', { stagione: ctx.stagioneAttiva });
    if (!r.ok || !r.data) {
      root.innerHTML = `<div class="alert alert-err">${U.esc(r.error || 'Errore caricamento comunicazioni.')}</div>`;
      return;
    }

    const data = r.data;
    const isMister = ctx.user && ctx.user.ruolo === 'MISTER';
    const S = {
      tab: 'visite', // visite | saldi | compleanni | broadcast
      catFilter: 'TUTTE',
      templates: Object.assign({}, DEFAULT_TEMPLATES, (ctx.sharedPrefs && ctx.sharedPrefs.msgTemplates) || {})
    };

    const SOLLECITI_KEY = 'as_f5_solleciti_v1';
    function getSollecitiMap() {
      try { return JSON.parse(localStorage.getItem(SOLLECITI_KEY) || '{}') || {}; } catch (_) { return {}; }
    }
    function markSollecitato(tabName, idAtleta) {
      if (!idAtleta) return;
      const map = getSollecitiMap();
      map[tabName + '::' + idAtleta] = U.todayIsoLocal();
      try { localStorage.setItem(SOLLECITI_KEY, JSON.stringify(map)); } catch (_) {}
    }
    function clearSollecitiTab(tabName) {
      const map = getSollecitiMap();
      Object.keys(map).forEach((k) => { if (k.indexOf(tabName + '::') === 0) delete map[k]; });
      try { localStorage.setItem(SOLLECITI_KEY, JSON.stringify(map)); } catch (_) {}
    }
    const cats = Array.from(new Set((data.rubrica || []).map((x) => x.categoria).filter(Boolean))).sort();

    function draw() {
      const list = S.tab === 'visite' ? data.visiteAlert
        : S.tab === 'saldi' ? data.saldiAperti
        : S.tab === 'compleanni' ? data.compleanni
        : (data.rubrica || []).filter((x) => S.catFilter === 'TUTTE' || x.categoria === S.catFilter);

      const tplVal = S.templates[S.tab] || '';

      root.innerHTML = `
        <div class="subtabs">
          <button type="button" class="subtab ${S.tab === 'visite' ? 'active' : ''}" data-ct="visite">Visite (${data.visiteAlert.length})</button>
          ${!isMister ? `<button type="button" class="subtab ${S.tab === 'saldi' ? 'active' : ''}" data-ct="saldi">Saldi (${data.saldiAperti.length})</button>` : ''}
          <button type="button" class="subtab ${S.tab === 'compleanni' ? 'active' : ''}" data-ct="compleanni">Compleanni (${data.compleanni.length})</button>
          <button type="button" class="subtab ${S.tab === 'broadcast' ? 'active' : ''}" data-ct="broadcast">Rubrica &amp; CCN</button>
        </div>

        <div class="card card-accent mt-8">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <label class="label-sm" style="margin:0;">Modello messaggio (usa {NOME}, {ATLETA}, {DETTAGLIO})</label>
            ${S.tab === 'broadcast' ? `
              <select class="select select-sm" id="cCatSel" style="width:auto;min-width:160px;">
                <option value="TUTTE">Tutte le categorie (${data.rubrica.length})</option>
                ${cats.map((c) => `<option value="${U.esc(c)}" ${S.catFilter === c ? 'selected' : ''}>${U.esc(c)}</option>`).join('')}
              </select>
            ` : ''}
          </div>
          <textarea class="input mt-8" id="cTplTxt" rows="3" style="font-size:12.5px;">${U.esc(tplVal)}</textarea>

          <div class="flex gap-8 mt-8" style="flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" id="cCopyPhonesBtn">Copia Numeri (${list.filter((x) => x.telefono).length})</button>
            <button type="button" class="btn btn-secondary btn-sm" id="cCopyEmailsBtn">Copia Email CCN (${list.filter((x) => x.email).length})</button>
            ${!isMister ? '<button type="button" class="btn btn-primary btn-sm" id="cSaveTplAllBtn">Salva modello per tutti</button>' : ''}
          </div>
        </div>

        <div class="card mt-12">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <h3 class="card-title" style="margin:0;">Destinatari (${list.length})</h3>
            ${list.some((row) => getSollecitiMap()[S.tab + '::' + row.idAtleta]) ? '<button type="button" class="btn btn-secondary btn-sm" id="cResetSolBtn" style="font-size:11px;">Azzera segni sollecito</button>' : ''}
          </div>
          ${list.length === 0 ? '<div class="muted" style="font-size:13px;">Nessun destinatario in questa lista.</div>' : (() => {
            const solMap = getSollecitiMap();
            return list.map((row, idx) => {
              const dtSol = solMap[S.tab + '::' + row.idAtleta];
              const dtLbl = dtSol ? (dtSol.slice(8, 10) + '/' + dtSol.slice(5, 7)) : '';
              return `
            <div class="row-item mt-8" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <div style="min-width:0;flex:1;">
                <div style="font-weight:800;font-size:13px;">
                  ${U.esc(row.atleta)} <span class="badge badge-muted">${U.esc(row.categoria)}</span>
                  ${dtLbl ? ` <span class="badge badge-ok" style="font-size:10px;">✓ Sollecitato ${dtLbl}</span>` : ''}
                </div>
                <div class="muted" style="font-size:11.5px;">
                  Contatto: ${U.esc(row.nomeContatto || '—')} · Tel: ${U.esc(row.telefono || 'Mancante')}
                  ${row.dettaglio ? ` · <strong style="color:#FFA347;">${U.esc(row.dettaglio)}</strong>` : ''}
                </div>
              </div>
              <div class="flex gap-8">
                <button type="button" class="btn btn-primary btn-sm" data-c-wa="${idx}" style="background:#25D366;border-color:#25D366;color:#fff;" ${!row.telefono ? 'disabled' : ''}>WhatsApp</button>
              </div>
            </div>`;
            }).join('');
          })()}
        </div>
      `;

      root.querySelectorAll('[data-ct]').forEach((b) => b.addEventListener('click', () => { S.tab = b.dataset.ct; draw(); }));
      const catSel = U.$('cCatSel');
      if (catSel) catSel.addEventListener('change', (e) => { S.catFilter = e.target.value; draw(); });
      U.$('cTplTxt').addEventListener('input', (e) => { S.templates[S.tab] = e.target.value; });

      U.$('cCopyPhonesBtn').addEventListener('click', () => {
        const nums = Array.from(new Set(list.map((x) => x.telefono).filter(Boolean)));
        if (!nums.length) { U.toast('Nessun numero disponibile.'); return; }
        navigator.clipboard.writeText(nums.join(', ')).then(() => U.toast(`Copiati ${nums.length} numeri di telefono!`));
      });
      U.$('cCopyEmailsBtn').addEventListener('click', () => {
        const mails = Array.from(new Set(list.map((x) => x.email).filter(Boolean)));
        if (!mails.length) { U.toast('Nessuna email disponibile.'); return; }
        navigator.clipboard.writeText(mails.join(', ')).then(() => U.toast(`Copiate ${mails.length} email (pronte per CCN)!`));
      });

      const btnSaveTpl = U.$('cSaveTplAllBtn');
      if (btnSaveTpl) btnSaveTpl.addEventListener('click', async () => {
        btnSaveTpl.disabled = true;
        const r = await window.AS_API.callApi('fase5.saveSharedPrefs', { msgTemplates: S.templates });
        btnSaveTpl.disabled = false;
        if (r.ok && ctx.sharedPrefs) ctx.sharedPrefs.msgTemplates = Object.assign({}, S.templates);
        U.toast(r.ok ? r.message : r.error);
      });

      const btnRstSol = U.$('cResetSolBtn');
      if (btnRstSol) btnRstSol.addEventListener('click', () => { clearSollecitiTab(S.tab); draw(); });

      root.querySelectorAll('[data-c-wa]').forEach((b) => b.addEventListener('click', () => {
        const row = list[parseInt(b.dataset.cWa, 10)];
        if (!row) return;
        markSollecitato(S.tab, row.idAtleta);
        const msg = applyTemplate(S.templates[S.tab], row);
        openExternalUrl(buildWaLink(row.telefono, msg));
        draw();
      }));
    }

    draw();
  }

  // ===========================================================================
  // 2. SUITE PRO: FABBISOGNO FORNITORE, PRE-ISCRIZIONI, EXPORT CSV, CAMBIO STAGIONE
  // ===========================================================================
  async function renderStrumentiPro(root, ctx) {
    root.innerHTML = U.skeletonHtml ? U.skeletonHtml(4) : '<div class="card"><div class="muted">Caricamento Strumenti Pro...</div></div>';
    if (ctx.mode !== 'LIVE') {
      root.innerHTML = '<div class="alert alert-info">Strumenti Pro operativi in modalità LIVE.</div>';
      return;
    }

    const isDir = ctx.user && ctx.user.ruolo === 'DIREZIONE';
    const S = {
      tab: 'fabbisogno', // fabbisogno | preiscrizioni | scadenzario | sponsor | export | stagione
      fabbData: null,
      preData: null,
      scadData: null,
      sponData: null,
      stagData: null
    };

    async function loadTabData() {
      if (S.tab === 'fabbisogno' && !S.fabbData) {
        const r = await window.AS_API.callApi('fase5.fabbisognoData', { stagione: ctx.stagioneAttiva });
        if (r.ok) S.fabbData = r.data;
      } else if (S.tab === 'preiscrizioni' && !S.preData) {
        const r = await window.AS_API.callApi('fase5.preiscrizioniList', {});
        if (r.ok) S.preData = r.data;
      } else if (S.tab === 'scadenzario' && !S.scadData) {
        const r = await window.AS_API.callApi('fase5.scadenzarioList', {});
        if (r.ok) S.scadData = r.data;
      } else if (S.tab === 'sponsor' && !S.sponData) {
        const r = await window.AS_API.callApi('fase5.sponsorList', { stagione: ctx.stagioneAttiva });
        if (r.ok) S.sponData = r.data;
      } else if (S.tab === 'stagione' && !S.stagData) {
        const r = await window.AS_API.callApi('fase5.stagioneList', { stagione: ctx.stagioneAttiva });
        if (r.ok) S.stagData = r.data;
      }
    }

    async function draw() {
      await loadTabData();

      root.innerHTML = `
        <div class="subtabs">
          <button type="button" class="subtab ${S.tab === 'fabbisogno' ? 'active' : ''}" data-pt="fabbisogno">Fabbisogno</button>
          <button type="button" class="subtab ${S.tab === 'preiscrizioni' ? 'active' : ''}" data-pt="preiscrizioni">Pre-iscr.</button>

          <button type="button" class="subtab ${S.tab === 'export' ? 'active' : ''}" data-pt="export">Export &amp; 730</button>
          ${isDir ? `<button type="button" class="subtab ${S.tab === 'stagione' ? 'active' : ''}" data-pt="stagione">Stagione</button>` : ''}
        </div>
        <div id="p5Body" class="mt-8"></div>
      `;

      root.querySelectorAll('[data-pt]').forEach((b) => b.addEventListener('click', () => {
        S.tab = b.dataset.pt;
        draw();
      }));

      const body = U.$('p5Body');
      if (S.tab === 'fabbisogno') drawFabbisogno(body);
      else if (S.tab === 'preiscrizioni') drawPreiscrizioni(body);
      else if (S.tab === 'scadenzario') drawScadenzario(body);
      else if (S.tab === 'sponsor') drawSponsor(body);
      else if (S.tab === 'export') drawExport(body);
      else if (S.tab === 'stagione') drawStagione(body);
    }

    // --- A) FABBISOGNO FORNITORE ---
    function drawFabbisogno(body) {
      const f = S.fabbData || { totaleOrdiniRichiesti: 0, totalePezzi: 0, ordiniIds: [], righe: [] };
      body.innerHTML = `
        <div class="card card-accent">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 class="card-title" style="margin:0;">Fabbisogno Fornitore — Da Ordinare</h2>
              <div class="muted" style="font-size:12px;">Aggregazione automatica di tutti gli ordini in stato RICHIESTO per Articolo + Taglia</div>
            </div>
            <div class="flex gap-8" style="flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm" id="f5CopyOrdBtn" ${!f.righe.length ? 'disabled' : ''}>Copia Lista Ordine</button>
              <button type="button" class="btn btn-primary btn-sm" id="f5MarkOrdBtn" ${!f.righe.length ? 'disabled' : ''}>Segna tutti ORDINATO (${f.totaleOrdiniRichiesti})</button>
            </div>
          </div>

          <div class="grid kpi-grid mt-12">
            <div class="kpi"><div class="kpi-label">Ordini in coda</div><div class="kpi-val orange">${f.totaleOrdiniRichiesti}</div></div>
            <div class="kpi"><div class="kpi-label">Totale pezzi</div><div class="kpi-val">${f.totalePezzi}</div></div>
          </div>
        </div>

        <div class="card mt-12">
          <h3 class="card-title">Riepilogo per Articolo e Taglia</h3>
          ${f.righe.length === 0 ? '<div class="muted">Nessun articolo da ordinare al momento.</div>' : `
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Articolo / Kit</th><th>Taglia</th><th style="text-align:right;">Quantità</th></tr></thead>
                <tbody>
                  ${f.righe.map((r) => `<tr><td><strong>${U.esc(r.articolo)}</strong></td><td><span class="badge badge-orange">${U.esc(r.taglia)}</span></td><td style="text-align:right;font-weight:900;font-size:14px;">${r.quantita}</td></tr>`).join('')}
                </tbody>
              </table>
            </div>`}
        </div>
      `;

      const btnCopy = U.$('f5CopyOrdBtn');
      if (btnCopy) btnCopy.addEventListener('click', () => {
        let txt = `ORDINE FORNITORE ASD ARTEN SEREN (${ctx.stagioneAttiva})\n\n`;
        f.righe.forEach((r) => { txt += `- ${r.articolo} | Taglia ${r.taglia}: x${r.quantita}\n`; });
        txt += `\nTotale pezzi: ${f.totalePezzi}`;
        navigator.clipboard.writeText(txt).then(() => U.toast('Lista ordine fornitore copiata!'));
      });

      const btnMark = U.$('f5MarkOrdBtn');
      if (btnMark) btnMark.addEventListener('click', async () => {
        if (!(await U.confirmModal({ title: 'Conferma Ordine Fornitore', message: `Segnare tutti i ${f.totaleOrdiniRichiesti} ordini richiesti come ORDINATO al fornitore?`, confirmText: 'Segna ORDINATO' }))) return;
        btnMark.disabled = true;
        const r = await window.AS_API.callApi('fase5.segnaFabbisognoOrdinato', { stagione: ctx.stagioneAttiva, ordiniIds: f.ordiniIds });
        U.toast(r.ok ? r.message : r.error);
        S.fabbData = null;
        draw();
      });
    }

    // --- B) PRE-ISCRIZIONI GENITORI ---
    function drawPreiscrizioni(body) {
      const list = (S.preData && S.preData.preiscrizioni) || [];
      const inAttesa = list.filter((p) => p.stato === 'DA_APPROVARE');
      const publicUrl = window.location.origin + window.location.pathname + '?preiscrizione=1';
      const publicVisUrl = window.location.origin + window.location.pathname + '?visita=1';

      body.innerHTML = `
        <div class="card card-accent">
          <h2 class="card-title" style="margin:0;">Modulo Self-Service Genitori</h2>
          <div class="muted" style="font-size:12px;margin-top:4px;">Invia questo link ai genitori su WhatsApp o sul sito: compileranno da soli anagrafica e dati del figlio e li troverai qui sotto pronti da approvare in 1 clic.</div>
          <div class="flex gap-8 mt-12" style="flex-wrap:wrap;align-items:center;">
            <input class="input input-sm" id="preLinkInp" value="${U.esc(publicUrl)}" readonly style="flex:1;min-width:200px;font-family:monospace;font-size:11.5px;">
            <button type="button" class="btn btn-primary btn-sm" id="preCopyLinkBtn">Copia Link</button>
            <button type="button" class="btn btn-secondary btn-sm" id="preWaLinkBtn" style="background:#25D366;border-color:#25D366;color:#fff;">Condividi WhatsApp</button>
          </div>
        </div>

        <div class="card mt-12">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h3 class="card-title" style="margin:0;">🩺 Link Self-Service Invio Visita Medica (?visita=1)</h3>
              <div class="muted" style="font-size:11.5px;">Invia questo link ai genitori per far caricare in autonomia foto/PDF del nuovo certificato medico.</div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="copyVisLinkBtn">Copia Link Visite</button>
          </div>
          <div id="visCodaBox" class="mt-8"><div class="muted" style="font-size:12px;">Caricamento coda certificati...</div></div>
        </div>

        <div class="card mt-12">
          <h3 class="card-title">Richieste Pre-iscrizione in Attesa (${inAttesa.length})</h3>
          ${inAttesa.length === 0 ? '<div class="muted">Nessuna nuova pre-iscrizione da approvare.</div>' : inAttesa.map((p) => `
            <div class="row-item mt-8" style="display:block;">
              <div class="flex between" style="align-items:center;gap:8px;flex-wrap:wrap;">
                <div>
                  <strong>${U.esc(p.nomeCompleto)}</strong>
                  <span class="badge badge-orange" style="margin-left:6px;">${U.esc(p.categoriaRichiesta || 'DA ASSEGNARE')}</span>
                  <div class="muted" style="font-size:11.5px;margin-top:2px;">
                    Nato il ${U.fmtDataIta(p.dataNascita)} · CF: ${U.esc(p.codiceFiscale || '—')} · Taglia: ${U.esc(p.taglia || '—')}
                  </div>
                  <div class="muted" style="font-size:11.5px;">
                    Genitore: ${U.esc((p.genCognome + ' ' + p.genNome).trim() || '—')} · Tel: ${U.esc(p.genTelefono || p.telefonoAtleta || '—')}
                  </div>
                </div>
                <div class="flex gap-8">
                  <button type="button" class="btn btn-primary btn-sm" data-pre-ok="${U.esc(p.idPreiscrizione)}">Approva &amp; Iscrivi</button>
                  <button type="button" class="btn btn-danger btn-sm" data-pre-no="${U.esc(p.idPreiscrizione)}">Rifiuta</button>
                </div>
              </div>
            </div>`).join('')}
        </div>
      `;

      U.$('copyVisLinkBtn').addEventListener('click', () => {
        navigator.clipboard.writeText(publicVisUrl).then(() => U.toast('Link caricamento visite copiato!'));
      });
      Promise.all([
        window.AS_API.callApi('v6.visiteCodaList', {}),
        window.AS_API.callApi('atleti.list', {})
      ]).then(([vr, ar]) => {
        const vb = U.$('visCodaBox');
        if (!vb) return;
        const coda = ((vr.ok && vr.data && vr.data.coda) || []).filter((x) => x.stato === 'DA_APPROVARE');
        const atls = (ar.ok && ar.data && ar.data.atleti) || [];
        if (!coda.length) { vb.innerHTML = '<div class="muted" style="font-size:12px;">Nessun certificato medico in attesa di approvazione.</div>'; return; }
        vb.innerHTML = coda.map((c) => `
          <div class="row-item mt-8" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <strong>${U.esc(c.nomeCompleto)}</strong> <span class="badge badge-orange">${U.esc(c.tipoCertificato)}</span>
              <div class="muted" style="font-size:11.5px;">Scad: ${U.fmtDataIta(c.dataScadenza)}${c.linkDrive ? ` · <a href="${U.esc(c.linkDrive)}" target="_blank" rel="noopener" style="color:#FFA347;">Vedi File ↗</a>` : ''}</div>
            </div>
            <div class="flex gap-8" style="align-items:center;flex-wrap:wrap;">
              <select class="select select-sm" id="vcAtl_${U.esc(c.idCoda)}" style="max-width:170px;">
                ${atls.map((a) => `<option value="${U.esc(a.idAtleta)}" ${a.nomeCompleto === c.nomeCompleto ? 'selected' : ''}>${U.esc(a.nomeCompleto)}</option>`).join('')}
              </select>
              <button type="button" class="btn btn-primary btn-sm" data-vc-ok="${U.esc(c.idCoda)}">Approva</button>
              <button type="button" class="btn btn-danger btn-sm" data-vc-no="${U.esc(c.idCoda)}">✕</button>
            </div>
          </div>`).join('');
        vb.querySelectorAll('[data-vc-ok]').forEach((b) => b.addEventListener('click', async () => {
          const idC = b.dataset.vcOk;
          const idA = U.$('vcAtl_' + idC).value;
          b.disabled = true;
          const r = await window.AS_API.callApi('v6.approvaVisitaCoda', { idCoda: idC, idAtleta: idA });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) draw();
          else b.disabled = false;
        }));
        vb.querySelectorAll('[data-vc-no]').forEach((b) => b.addEventListener('click', async () => {
          const r = await window.AS_API.callApi('v6.rifiutaVisitaCoda', { idCoda: b.dataset.vcNo });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) draw();
        }));
      });

      U.$('preCopyLinkBtn').addEventListener('click', () => {
        navigator.clipboard.writeText(publicUrl).then(() => U.toast('Link pre-iscrizione copiato!'));
      });
      U.$('preWaLinkBtn').addEventListener('click', () => {
        const msg = `Ciao! Compila qui la pre-iscrizione online per la stagione ${ctx.stagioneAttiva} dell'ASD Arten Seren Calcio:\n${publicUrl}`;
        openExternalUrl(buildWaLink('', msg));
      });

      body.querySelectorAll('[data-pre-ok]').forEach((b) => b.addEventListener('click', async () => {
        const p = inAttesa.find((x) => x.idPreiscrizione === b.dataset.preOk);
        if (!p) return;
        const cat = await U.promptModal({
          title: 'Approva Pre-iscrizione',
          message: `Conferma la categoria di inserimento per ${p.nomeCompleto}:`,
          label: 'Categoria',
          defaultValue: p.categoriaRichiesta || 'PRIMI CALCI',
          confirmText: 'Approva e Iscrivi'
        });
        if (!cat || !cat.trim()) return;
        b.disabled = true;
        let r = await window.AS_API.callApi('fase5.approvaPreiscrizione', { idPreiscrizione: p.idPreiscrizione, categoria: cat.trim().toUpperCase(), confermaDuplicato: false });
        if (!r.ok && r.code === 'DUPLICATE_FOUND') {
          const force = await U.confirmModal({
            title: 'Possibile Duplicato Rilevato',
            message: (r.error || 'Possibile atleta già presente in archivio.') + '\n\nVuoi creare comunque una nuova scheda atleta?',
            confirmText: 'Crea comunque',
            danger: true
          });
          if (force) {
            r = await window.AS_API.callApi('fase5.approvaPreiscrizione', { idPreiscrizione: p.idPreiscrizione, categoria: cat.toUpperCase(), confermaDuplicato: true });
          } else {
            b.disabled = false;
            return;
          }
        }
        b.disabled = false;
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.preData = null; draw(); }
      }));

      body.querySelectorAll('[data-pre-no]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await U.confirmModal({ title: 'Rifiuta Pre-iscrizione', message: 'Rifiutare e archiviare questa richiesta di pre-iscrizione?', confirmText: 'Rifiuta', danger: true }))) return;
        const r = await window.AS_API.callApi('fase5.rifiutaPreiscrizione', { idPreiscrizione: b.dataset.preNo });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.preData = null; draw(); }
      }));
    }


    // --- B2) SCADENZARIO SOCIETARIO ASD (DAE, BLSD, RASD, SAFEGUARDING, POLIZZE) ---
    function drawScadenzario(body) {
      const list = (S.scadData && S.scadData.scadenze) || [];
      const oggi = U.todayIsoLocal();
      body.innerHTML = `
        <div class="card card-accent">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 class="card-title" style="margin:0;">Scadenzario Societario &amp; Obblighi ASD</h2>
              <div class="muted" style="font-size:12px;">DAE Rasai/Arten, corsi BLSD, RASD, Safeguarding/MOG, Polizze e Cariche sociali</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btnAddScadAsd">+ Nuova Scadenza</button>
          </div>
          <div class="flex gap-8 mt-8" style="flex-wrap:wrap;">
            ${[['DAE', 'Piastre/Batteria DAE Rasai'], ['BLSD', 'Rinnovo Corso BLSD Staff'], ['RASD', 'Aggiornamento Registro RASD'], ['SAFEGUARDING', 'Verifica Modello MOG / Safeguarding'], ['POLIZZA', 'Rinnovo Polizza Assicurativa']]
              .map(([cat, tit]) => `<button type="button" class="btn btn-secondary btn-sm" data-scad-pre-cat="${cat}" data-scad-pre-tit="${tit}" style="font-size:11px;">+ ${cat}</button>`).join('')}
          </div>
        </div>
        <div class="card mt-12">
          <h3 class="card-title">Scadenze Registrate (${list.length})</h3>
          ${list.length === 0 ? '<div class="muted">Nessuna scadenza inserita. Usa i tasti rapidi qui sopra per iniziare.</div>' : list.map((s) => {
            const scaduta = s.dataScadenza && s.dataScadenza < oggi && s.stato !== 'COMPLETATA';
            return `
              <div class="row-item mt-8" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;${s.stato === 'COMPLETATA' ? 'opacity:.6;' : ''}">
                <div>
                  <span class="badge ${scaduta ? 'badge-err' : (s.stato === 'COMPLETATA' ? 'badge-ok' : 'badge-orange')}">${U.esc(s.categoria)}</span>
                  <strong style="margin-left:5px;">${U.esc(s.titolo)}</strong>
                  <div class="muted" style="font-size:11.5px;margin-top:2px;">
                    Scadenza: <strong>${U.fmtDataIta(s.dataScadenza)}</strong>${s.responsabile ? ' · Resp: ' + U.esc(s.responsabile) : ''}${s.note ? ' · ' + U.esc(s.note) : ''}
                  </div>
                </div>
                <div class="flex gap-8">
                  <button type="button" class="btn btn-secondary btn-sm" data-scad-done="${U.esc(s.idScadenza)}">${s.stato === 'COMPLETATA' ? 'Riapri' : '✓ Fatto'}</button>
                  <button type="button" class="btn btn-danger btn-sm" data-scad-del="${U.esc(s.idScadenza)}">✕</button>
                </div>
              </div>`;
          }).join('')}
        </div>
      `;

      function openScadModal(preCat, preTit) {
        const m = U.openModal({
          title: 'Nuova Scadenza Societaria ASD',
          bodyHtml: `
            <div class="grid cols-2">
              <div><label class="label-sm">Categoria</label>
                <select class="select select-sm" id="saCat">
                  ${['DAE', 'BLSD', 'RASD', 'SAFEGUARDING', 'POLIZZA', 'CARICHE', 'GENERALE'].map((c) => `<option value="${c}" ${c === preCat ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
              <div><label class="label-sm">Data Scadenza *</label><input type="date" class="input input-sm" id="saData" value="${oggi}"></div>
              <div style="grid-column:1/-1;"><label class="label-sm">Titolo *</label><input class="input input-sm" id="saTit" value="${U.esc(preTit || '')}"></div>
              <div><label class="label-sm">Responsabile</label><input class="input input-sm" id="saResp" placeholder="es. Segreteria / Presidente"></div>
              <div><label class="label-sm">Note</label><input class="input input-sm" id="saNote"></div>
            </div>`,
          footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="saSaveBtn">Salva Scadenza</button>'
        });
        if (!m) return;
        U.$('saSaveBtn').addEventListener('click', async () => {
          const r = await window.AS_API.callApi('fase5.salvaScadenzaAsd', {
            categoria: U.$('saCat').value, dataScadenza: U.$('saData').value,
            titolo: U.$('saTit').value.trim(), responsabile: U.$('saResp').value.trim(), note: U.$('saNote').value.trim()
          });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { m.close(); S.scadData = null; draw(); }
        });
      }

      U.$('btnAddScadAsd').addEventListener('click', () => openScadModal('GENERALE', ''));
      body.querySelectorAll('[data-scad-pre-cat]').forEach((b) => b.addEventListener('click', () => openScadModal(b.dataset.scadPreCat, b.dataset.scadPreTit)));
      body.querySelectorAll('[data-scad-done]').forEach((b) => b.addEventListener('click', async () => {
        const s = list.find((x) => x.idScadenza === b.dataset.scadDone);
        if (!s) return;
        const r = await window.AS_API.callApi('fase5.salvaScadenzaAsd', Object.assign({}, s, { stato: s.stato === 'COMPLETATA' ? 'ATTIVA' : 'COMPLETATA' }));
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.scadData = null; draw(); }
      }));
      body.querySelectorAll('[data-scad-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await U.confirmModal({ title: 'Elimina Scadenza', message: 'Eliminare questa scadenza societaria?', confirmText: 'Elimina', danger: true }))) return;
        const r = await window.AS_API.callApi('fase5.eliminaScadenzaAsd', { idScadenza: b.dataset.scadDel });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.scadData = null; draw(); }
      }));
    }

    // --- B3) SPONSOR & CONVENZIONI ---
    function drawSponsor(body) {
      const sd = S.sponData || { totalePattuito: 0, totaleIncassato: 0, sponsor: [] };
      const list = sd.sponsor || [];
      body.innerHTML = `
        <div class="card card-accent">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 class="card-title" style="margin:0;">Sponsor &amp; Convenzioni (${U.esc(ctx.stagioneAttiva)})</h2>
              <div class="muted" style="font-size:12px;">Gestione accordi, contropartite e registrazione incassi collegata alla Tesoreria</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btnAddSponsor">+ Nuovo Sponsor</button>
          </div>
          <div class="grid kpi-grid mt-12">
            <div class="kpi"><div class="kpi-label">Pattuito</div><div class="kpi-val orange">${U.euro(sd.totalePattuito)}</div></div>
            <div class="kpi"><div class="kpi-label">Incassato</div><div class="kpi-val" style="color:var(--ok);">${U.euro(sd.totaleIncassato)}</div></div>
          </div>
        </div>
        <div class="card mt-12">
          <h3 class="card-title">Elenco Sponsor (${list.length})</h3>
          ${list.length === 0 ? '<div class="muted">Nessuno sponsor registrato per la stagione corrente.</div>' : list.map((sp) => `
            <div class="row-item mt-8" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <div>
                <strong>${U.esc(sp.azienda)}</strong>
                <span class="badge ${sp.residuo <= 0 && sp.importoPattuito > 0 ? 'badge-ok' : 'badge-warn'}" style="margin-left:5px;">${sp.residuo <= 0 && sp.importoPattuito > 0 ? 'SALDATO' : ('Residuo ' + U.euro(sp.residuo))}</span>
                <div class="muted" style="font-size:11.5px;margin-top:2px;">
                  Pattuito: ${U.euro(sp.importoPattuito)} · Incassato: ${U.euro(sp.importoIncassato)}${sp.referente ? ' · Ref: ' + U.esc(sp.referente) : ''}${sp.contropartite ? ' · ' + U.esc(sp.contropartite) : ''}
                </div>
              </div>
              <div class="flex gap-8">
                ${isDir && sp.residuo > 0 ? `<button type="button" class="btn btn-primary btn-sm" data-sp-inc="${U.esc(sp.idSponsor)}">Incassa</button>` : ''}
                ${isDir ? `<button type="button" class="btn btn-danger btn-sm" data-sp-del="${U.esc(sp.idSponsor)}">✕</button>` : ''}
              </div>
            </div>`).join('')}
        </div>
      `;

      U.$('btnAddSponsor').addEventListener('click', () => {
        const m = U.openModal({
          title: 'Nuovo Sponsor / Convenzione',
          bodyHtml: `
            <div class="grid cols-2">
              <div style="grid-column:1/-1;"><label class="label-sm">Azienda / Ente *</label><input class="input input-sm" id="spAz" style="text-transform:uppercase;"></div>
              <div><label class="label-sm">Referente</label><input class="input input-sm" id="spRef"></div>
              <div><label class="label-sm">Importo pattuito (€)</label><input type="number" step="0.01" min="0" class="input input-sm" id="spImp" value="500"></div>
              <div><label class="label-sm">Telefono</label><input class="input input-sm" id="spTel"></div>
              <div><label class="label-sm">Email</label><input type="email" class="input input-sm" id="spMail"></div>
              <div style="grid-column:1/-1;"><label class="label-sm">Contropartite (es. Maglie, Cartellone Rasai, Borsa Solidale)</label><input class="input input-sm" id="spContr"></div>
            </div>`,
          footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="spSaveBtn">Salva Sponsor</button>'
        });
        if (!m) return;
        U.$('spSaveBtn').addEventListener('click', async () => {
          const r = await window.AS_API.callApi('fase5.salvaSponsor', {
            stagione: ctx.stagioneAttiva, azienda: U.$('spAz').value.trim(), referente: U.$('spRef').value.trim(),
            importoPattuito: parseFloat(U.$('spImp').value) || 0, telefono: U.$('spTel').value.trim(),
            email: U.$('spMail').value.trim(), contropartite: U.$('spContr').value.trim()
          });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { m.close(); S.sponData = null; draw(); }
        });
      });

      body.querySelectorAll('[data-sp-inc]').forEach((b) => b.addEventListener('click', async () => {
        const sp = list.find((x) => x.idSponsor === b.dataset.spInc);
        if (!sp) return;
        const val = await U.promptModal({
          title: `Incassa Sponsor · ${sp.azienda}`,
          message: 'L\'importo verrà registrato automaticamente anche come entrata SPONSOR in Tesoreria.',
          label: 'Importo incassato (€)',
          defaultValue: String(sp.residuo),
          confirmText: 'Registra Incasso'
        });
        if (!val) return;
        const imp = parseFloat(String(val).replace(',', '.'));
        if (!imp || imp <= 0) { U.toast('Importo non valido.'); return; }
        const r = await window.AS_API.callApi('fase5.incassaSponsor', { idSponsor: sp.idSponsor, importo: imp, metodo: 'BONIFICO' });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.sponData = null; draw(); }
      }));

      body.querySelectorAll('[data-sp-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await U.confirmModal({ title: 'Elimina Sponsor', message: 'Rimuovere questo sponsor dall\'elenco?', confirmText: 'Elimina', danger: true }))) return;
        const r = await window.AS_API.callApi('fase5.eliminaSponsor', { idSponsor: b.dataset.spDel });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.sponData = null; draw(); }
      }));
    }

    // --- C) EXPORT CSV 1-CLIC & RIEPILOGHI 730 MASSIVI ---
    function drawExport(body) {
      const annoCur = new Date().getFullYear();
      const cats = (ctx.categorie || []).map((c) => c.categoria);
      body.innerHTML = `
        <div class="grid cols-2">
          <div class="card card-accent">
            <h3 class="card-title">Export Commercialista &amp; 730</h3>
            <div class="muted" style="font-size:12px;">Scarica il file CSV (apribile con Excel) con tutte le ricevute valide dell'anno solare: numero, data, intestatario, CF, importo, metodo e tracciabilità.</div>
            <div class="mt-12">
              <label class="label-sm">Anno solare</label>
              <input type="number" class="input input-sm" id="expAnnoInp" value="${annoCur}" min="2020" max="2035">
            </div>
            <button type="button" class="btn btn-primary mt-12" style="width:100%;" id="expRicBtn">Scarica CSV Ricevute</button>
          </div>

          <div class="card card-accent">
            <h3 class="card-title">Export Rosa FIGC / AICS</h3>
            <div class="muted" style="font-size:12px;">Scarica l'elenco completo degli atleti (anagrafica, CF, matricola FIGC, scadenza visita e contatti) filtrabile per categoria.</div>
            <div class="mt-12">
              <label class="label-sm">Categoria</label>
              <select class="select select-sm" id="expCatSel">
                <option value="TUTTE">Tutte le categorie</option>
                ${cats.map((c) => `<option value="${U.esc(c)}">${U.esc(c)}</option>`).join('')}
              </select>
            </div>
            <button type="button" class="btn btn-primary mt-12" style="width:100%;" id="expRosaBtn">Scarica CSV Rosa Atleti</button>
          </div>
        </div>

        <div class="card card-accent mt-12">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h3 class="card-title" style="margin:0;">📄 Riepiloghi 730 Famiglie (Elenco Annuale)</h3>
              <div class="muted" style="font-size:12px;">Trova tutte le famiglie con pagamenti tracciabili detraibili nell'anno e genera i PDF 730 in sequenza</div>
            </div>
            <div class="flex gap-8" style="align-items:center;">
              <input type="number" class="input input-sm" id="f730AnnoInp" value="${annoCur}" style="width:88px;">
              <button type="button" class="btn btn-primary btn-sm" id="f730LoadBtn">Carica Famiglie</button>
            </div>
          </div>
          <div id="f730ListBox" class="mt-12"></div>
        </div>
      `;

      U.$('expRicBtn').addEventListener('click', async () => {
        const anno = U.$('expAnnoInp').value || String(annoCur);
        const btn = U.$('expRicBtn');
        btn.disabled = true; btn.textContent = 'Preparazione CSV...';
        const r = await window.AS_API.callApi('fase5.exportRicevute', { anno });
        btn.disabled = false; btn.textContent = 'Scarica CSV Ricevute';
        if (!r.ok || !r.data) { U.toast(r.error || 'Errore export.'); return; }
        const rows = r.data.righe || [];
        if (!rows.length) { U.toast('Nessuna ricevuta trovata per il ' + anno + '.'); return; }
        downloadCsv(
          `Ricevute_ArtenSeren_${anno}.csv`,
          ['N. Ricevuta', 'Data', 'Tipo', 'Intestatario', 'CF Intestatario', 'Atleta', 'Importo EUR', 'Metodo', 'Tracciabile', 'Causale'],
          rows.map((x) => [x.numeroRicevuta, x.dataPagamento, x.tipoRicevuta, x.intestatario, x.cfIntestatario, x.atleta, String(x.importo).replace('.', ','), x.metodo, x.tracciabile, x.causale])
        );
        U.toast(`Esportate ${rows.length} ricevute del ${anno}!`);
      });

      U.$('expRosaBtn').addEventListener('click', async () => {
        const cat = U.$('expCatSel').value || 'TUTTE';
        const btn = U.$('expRosaBtn');
        btn.disabled = true; btn.textContent = 'Preparazione CSV...';
        const r = await window.AS_API.callApi('fase5.exportRosa', { stagione: ctx.stagioneAttiva, categoria: cat });
        btn.disabled = false; btn.textContent = 'Scarica CSV Rosa Atleti';
        if (!r.ok || !r.data) { U.toast(r.error || 'Errore export.'); return; }
        const rows = r.data.righe || [];
        if (!rows.length) { U.toast('Nessun atleta trovato.'); return; }
        downloadCsv(
          `Rosa_ArtenSeren_${cat.replace(/\s+/g, '_')}.csv`,
          ['Categoria', 'Cognome', 'Nome', 'Sesso', 'Data Nascita', 'Luogo Nascita', 'Codice Fiscale', 'Matricola FIGC', 'Ente', 'Stato Tess.', 'N. Maglia', 'Taglia', 'Scadenza Visita', 'Stato Visita', 'Telefono', 'Email'],
          rows.map((x) => [x.categoria, x.cognome, x.nome, x.sesso, x.dataNascita, x.luogoNascita, x.codiceFiscale, x.matricolaFigc, x.ente, x.statoTess, x.numeroMaglia, x.taglia, x.scadenzaVisita, x.statoVisita, x.telefonoContatto, x.emailContatto])
        );
        U.toast(`Esportati ${rows.length} atleti!`);
      });

      U.$('f730LoadBtn').addEventListener('click', async () => {
        const anno = U.$('f730AnnoInp').value || String(annoCur);
        const box = U.$('f730ListBox');
        box.innerHTML = U.skeletonHtml ? U.skeletonHtml(2) : '<div class="muted">Ricerca...</div>';
        const r = await window.AS_API.callApi('fase5.famiglie730List', { anno });
        if (!r.ok || !r.data) { box.innerHTML = `<div class="alert alert-err">${U.esc(r.error || 'Errore.')}</div>`; return; }
        const fams = r.data.famiglie || [];
        if (!fams.length) { box.innerHTML = '<div class="muted">Nessuna famiglia con pagamenti detraibili tracciabili nel ' + U.esc(anno) + '.</div>'; return; }
        box.innerHTML = fams.map((f, idx) => `
          <div class="row-item mt-8" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <strong>${U.esc(f.intestatario)}</strong> <span class="mono muted" style="font-size:11px;">${U.esc(f.cfIntestatario || '')}</span>
              <div class="muted" style="font-size:11.5px;">${f.count} ricevute · Totale tracciabile: <strong style="color:var(--ok);">${U.euro(f.totale)}</strong></div>
            </div>
            <div class="flex gap-8" style="flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm" data-gen730-idx="${idx}">Genera PDF</button>
              <button type="button" class="btn btn-primary btn-sm" data-mail730-idx="${idx}">Invia Email 730</button>
            </div>
          </div>`).join('');
        box.querySelectorAll('[data-gen730-idx]').forEach((b) => b.addEventListener('click', async () => {
          const f = fams[parseInt(b.dataset.gen730Idx, 10)];
          if (!f) return;
          b.disabled = true; b.textContent = 'Genero...';
          const res = await window.AS_API.callApi('pagamenti.riepilogoFiscaleFamiglia', {
            idGenitore: f.idGenitore, cfIntestatario: f.cfIntestatario, intestatario: f.intestatario, anno
          }, { timeoutMs: 45000 });
          b.disabled = false;
          if (res.ok && res.data && res.data.linkPdf) {
            b.textContent = '✓ PDF pronto';
            window.open(res.data.linkPdf, '_blank', 'noopener');
          } else {
            b.textContent = 'Genera PDF 730';
          }
          U.toast(res.ok ? res.message : res.error);
        }));
        box.querySelectorAll('[data-mail730-idx]').forEach((b) => b.addEventListener('click', async () => {
          const f = fams[parseInt(b.dataset.mail730Idx, 10)];
          if (!f) return;
          const dest = await U.promptModal({
            title: `Invia Riepilogo 730 (${anno})`,
            message: `Genera e invia il PDF 730 di ${f.intestatario} via email:`,
            label: 'Email destinatario',
            defaultValue: f.email || '',
            inputType: 'email',
            confirmText: 'Genera e Invia'
          });
          if (!dest || !dest.trim()) return;
          b.disabled = true; b.textContent = 'Invio...';
          const res = await window.AS_API.callApi('pagamenti.inviaRiepilogo730Email', {
            idGenitore: f.idGenitore, cfIntestatario: f.cfIntestatario, intestatario: f.intestatario, anno, email: dest.trim()
          }, { timeoutMs: 45000 });
          b.disabled = false;
          b.textContent = res.ok ? '✓ Inviata' : 'Invia Email 730';
          U.toast(res.ok ? res.message : res.error);
        }));
      });
    }

    // --- D) CAMBIO STAGIONE AUTOMATICO (+1 ANNO) & QUOTE CATEGORIE ---
    function drawStagione(body) {
      const sd = S.stagData || { stagioneAttiva: ctx.stagioneAttiva, stagioneVisualizzata: ctx.stagioneAttiva, categorie: [] };
      const m = String(sd.stagioneAttiva || '2026/2027').match(/^(\d{4})\/(\d{4})$/);
      const nextStag = m ? ((parseInt(m[1], 10) + 1) + '/' + (parseInt(m[2], 10) + 1)) : '2027/2028';

      body.innerHTML = `
        <div class="card card-accent">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 class="card-title" style="margin:0;">Cambio Stagione Automatico (+1 Anno FIGC)</h2>
              <div class="muted" style="font-size:12px;">Stagione attiva: <strong>${U.esc(sd.stagioneAttiva)}</strong>. Genera in 1 clic <strong>${U.esc(nextStag)}</strong> spostando automaticamente tutte le annate FIGC e le regole fuori quota di +1 anno.</div>
            </div>
            <div class="flex gap-8" style="flex-wrap:wrap;">
              <button type="button" class="btn btn-primary btn-sm" id="rinnovoMassivoBtn">👥 Conferma Rosa (Rinnovo)</button>
              <button type="button" class="btn btn-secondary btn-sm" id="archOldStagBtn">🗄️ Archivia Passata</button>
              <button type="button" class="btn btn-secondary btn-sm" id="genNextStagBtn">+ Stagione ${U.esc(nextStag)}</button>
            </div>
          </div>
        </div>

        <div class="card mt-12">
          <h3 class="card-title">Quote &amp; Annate Categorie (${U.esc(sd.stagioneVisualizzata)})</h3>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Categoria</th><th>Annate</th><th>Standard €</th><th>1ª Iscr. €</th><th>Sconto Frat. %</th><th></th></tr></thead>
              <tbody>
                ${sd.categorie.map((c) => `
                  <tr>
                    <td><strong>${U.esc(c.categoria)}</strong></td>
                    <td class="mono">${c.annoDa}–${c.annoA}</td>
                    <td><input type="number" class="input input-sm" style="width:76px;" id="qStd_${U.esc(c.idCategoria)}" value="${c.quotaStandard}"></td>
                    <td><input type="number" class="input input-sm" style="width:72px;" id="qPri_${U.esc(c.idCategoria)}" value="${c.quotaPrimaIscrizione}"></td>
                    <td><input type="number" class="input input-sm" style="width:64px;" id="qSco_${U.esc(c.idCategoria)}" value="${c.scontoFratelliPerc}"></td>
                    <td><button type="button" class="btn btn-secondary btn-sm" data-save-cat="${U.esc(c.idCategoria)}">Salva</button></td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      U.$('rinnovoMassivoBtn').addEventListener('click', async () => {
        const m = U.openModal({
          title: `Conferma Rosa · Stagione ${sd.stagioneAttiva}`,
          subtitle: 'Seleziona gli atleti da rinnovare in blocco (categorie calcolate automaticamente dall\'anno di nascita)',
          bodyHtml: '<div id="rmWrap">' + (U.skeletonHtml ? U.skeletonHtml(3) : '<div class="muted">Caricamento candidati...</div>') + '</div>',
          footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="rmExecBtn" disabled>Rinnova selezionati</button>',
          wide: true
        });
        if (!m) return;
        const r = await window.AS_API.callApi('fase5.rinnovoCandidati', { stagioneTarget: sd.stagioneAttiva });
        const wrap = U.$('rmWrap');
        if (!wrap) return;
        if (!r.ok || !r.data) { wrap.innerHTML = `<div class="alert alert-err">${U.esc(r.error || 'Errore.')}</div>`; return; }
        const cands = r.data.candidati || [];
        const catsDisp = r.data.categorieDisponibili || [];
        if (!cands.length) {
          wrap.innerHTML = '<div class="alert alert-ok">Tutti gli atleti attivi risultano già iscritti nella stagione ' + U.esc(sd.stagioneAttiva) + '!</div>';
          return;
        }
        wrap.innerHTML = `
          <div class="flex between mb-12" style="align-items:center;">
            <span class="muted" style="font-size:12px;">Trovati <strong>${cands.length}</strong> atleti non ancora iscritti in ${U.esc(sd.stagioneAttiva)}.</span>
            <button type="button" class="btn btn-secondary btn-sm" id="rmSelAllBtn">Seleziona tutti</button>
          </div>
          <div style="max-height:360px;overflow-y:auto;display:grid;gap:6px;">
            ${cands.map((c, i) => `
              <div class="row-item" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                  <input type="checkbox" class="rm-chk" data-idx="${i}" checked>
                  <span><strong>${U.esc(c.nomeCompleto)}</strong><br><span class="muted" style="font-size:11px;">${U.fmtDataIta(c.dataNascita)} · Prec: ${U.esc(c.categoriaPrecedente)}</span></span>
                </label>
                <select class="select select-sm rm-cat" data-idx="${i}" style="width:auto;min-width:140px;">
                  ${catsDisp.map((ct) => `<option value="${U.esc(ct)}" ${ct === c.categoriaSuggerita ? 'selected' : ''}>${U.esc(ct)}</option>`).join('')}
                </select>
              </div>`).join('')}
          </div>`;
        const execBtn = U.$('rmExecBtn');
        execBtn.disabled = false;
        U.$('rmSelAllBtn').addEventListener('click', () => {
          wrap.querySelectorAll('.rm-chk').forEach((ch) => { ch.checked = true; });
        });
        execBtn.addEventListener('click', async () => {
          const toRenew = [];
          wrap.querySelectorAll('.rm-chk:checked').forEach((ch) => {
            const idx = parseInt(ch.dataset.idx, 10);
            const sel = wrap.querySelector('.rm-cat[data-idx="' + idx + '"]');
            if (cands[idx] && sel) toRenew.push({ idAtleta: cands[idx].idAtleta, categoria: sel.value, tipoQuota: 'STANDARD' });
          });
          if (!toRenew.length) { U.toast('Seleziona almeno un atleta.'); return; }
          execBtn.disabled = true; execBtn.textContent = 'Rinnovo in corso...';
          const res = await window.AS_API.callApi('fase5.eseguiRinnovoMassivo', { stagioneTarget: sd.stagioneAttiva, atleti: toRenew }, { timeoutMs: 55000 });
          execBtn.disabled = false; execBtn.textContent = 'Rinnova selezionati';
          U.toast(res.ok ? res.message : res.error);
          if (res.ok) m.close();
        });
      });

      U.$('archOldStagBtn').addEventListener('click', async () => {
        const stagTarget = await U.promptModal({
          title: 'Archiviazione Stagione Passata',
          message: 'Sposta le sedute e presenze di una stagione conclusa in fogli archivio dedicati per mantenere il database veloce.',
          label: 'Stagione da archiviare (es. 2025/2026)',
          placeholder: '2025/2026',
          confirmText: 'Archivia ora'
        });
        if (!stagTarget || !stagTarget.trim()) return;
        const r = await window.AS_API.callApi('fase5.archiviaStagione', { stagioneTarget: stagTarget.trim() }, { timeoutMs: 45000 });
        U.toast(r.ok ? r.message : r.error);
      });

      U.$('genNextStagBtn').addEventListener('click', async () => {
        const attiva = await U.confirmModal({
          title: `Genera Stagione ${nextStag}`,
          message: `Vuoi generare la nuova stagione ${nextStag} spostando tutte le annate FIGC e le regole fuori quota di +1 anno?`,
          confirmText: 'Continua'
        });
        if (!attiva) return;
        const switchNow = await U.confirmModal({
          title: 'Attivazione Immediata?',
          message: `Vuoi anche impostare SUBITO ${nextStag} come STAGIONE ATTIVA del gestionale?\n(Annulla = la crea soltanto, lasciando attiva ${sd.stagioneAttiva})`,
          confirmText: 'Sì, attiva subito',
          cancelText: 'No, crea soltanto'
        });
        const btn = U.$('genNextStagBtn');
        btn.disabled = true; btn.textContent = 'Generazione...';
        const r = await window.AS_API.callApi('fase5.generaNuovaStagione', { stagioneBase: sd.stagioneAttiva, nuovaStagione: nextStag, attivaSubito: switchNow });
        btn.disabled = false; btn.textContent = 'Genera Stagione ' + nextStag;
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.stagData = null; draw(); }
      });

      body.querySelectorAll('[data-save-cat]').forEach((b) => b.addEventListener('click', async () => {
        const id = b.dataset.saveCat;
        b.disabled = true;
        const r = await window.AS_API.callApi('fase5.salvaCategoriaStagione', {
          idCategoria: id,
          quotaStandard: parseFloat(U.$('qStd_' + id).value) || 0,
          quotaPrimaIscrizione: parseFloat(U.$('qPri_' + id).value) || 0,
          scontoFratelliPerc: parseFloat(U.$('qSco_' + id).value) || 0
        });
        b.disabled = false;
        U.toast(r.ok ? r.message : r.error);
      }));
    }

    draw();
  }


  // ===========================================================================
  // 2B. SEZIONE DEDICATA SOCIETÀ: SCADENZARIO ASD, SPONSOR, STAFF & EVENTI/CAMP
  // ===========================================================================
  async function renderSocieta(root, ctx) {
    root.innerHTML = U.skeletonHtml ? U.skeletonHtml(4) : '<div class="card"><div class="muted">Caricamento Area Società...</div></div>';
    if (ctx.mode !== 'LIVE') {
      root.innerHTML = '<div class="alert alert-info">Area Società operativa in modalità LIVE.</div>';
      return;
    }

    const isDir = ctx.user && ctx.user.ruolo === 'DIREZIONE';
    const S = {
      tab: (ctx.navOpts && ctx.navOpts.tab) || 'scadenzario',
      scadData: null,
      sponData: null,
      staffData: null,
      eventiData: null
    };

    async function loadTab() {
      if (S.tab === 'scadenzario' && !S.scadData) {
        const r = await window.AS_API.callApi('fase5.scadenzarioList', {});
        if (r.ok) S.scadData = r.data;
      } else if (S.tab === 'sponsor' && !S.sponData) {
        const r = await window.AS_API.callApi('fase5.sponsorList', { stagione: ctx.stagioneAttiva });
        if (r.ok) S.sponData = r.data;
      } else if (S.tab === 'staff' && !S.staffData) {
        const r = await window.AS_API.callApi('fase5.staffList', {});
        if (r.ok) S.staffData = r.data;
      } else if (S.tab === 'eventi' && !S.eventiData) {
        const r = await window.AS_API.callApi('fase5.eventiList', { stagione: ctx.stagioneAttiva });
        if (r.ok) S.eventiData = r.data;
      }
    }

    async function draw() {
      await loadTab();
      root.innerHTML = `
        <div class="flex gap-8 mb-12" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary btn-sm" id="socOpenLibroBtn">📖 Libro Soci</button>
          <button type="button" class="btn btn-secondary btn-sm" id="socOpenVerbaliBtn">📝 Archivio Verbali</button>
          <button type="button" class="btn btn-secondary btn-sm" id="socOpenRimborsiBtn">💶 Rimborsi Staff (5k/15k)</button>
        </div>
        <div class="subtabs">
          <button type="button" class="subtab ${S.tab === 'scadenzario' ? 'active' : ''}" data-st="scadenzario">Scadenzario ASD</button>
          <button type="button" class="subtab ${S.tab === 'sponsor' ? 'active' : ''}" data-st="sponsor">Sponsor</button>
          <button type="button" class="subtab ${S.tab === 'staff' ? 'active' : ''}" data-st="staff">Staff &amp; Obblighi</button>
          <button type="button" class="subtab ${S.tab === 'eventi' ? 'active' : ''}" data-st="eventi">Eventi &amp; Camp</button>
        </div>
        <div id="socBody" class="mt-8"></div>
      `;
      if (window.AS_FASE6) {
        U.$('socOpenLibroBtn').addEventListener('click', () => window.AS_FASE6.openLibroSociModal(ctx));
        U.$('socOpenVerbaliBtn').addEventListener('click', () => window.AS_FASE6.openVerbaliModal(ctx));
        U.$('socOpenRimborsiBtn').addEventListener('click', () => window.AS_FASE6.openRimborsiStaffModal(ctx));
      }
      root.querySelectorAll('[data-st]').forEach((b) => b.addEventListener('click', () => { S.tab = b.dataset.st; draw(); }));
      const body = U.$('socBody');
      if (S.tab === 'scadenzario') drawSocScadenzario(body);
      else if (S.tab === 'sponsor') drawSocSponsor(body);
      else if (S.tab === 'staff') drawSocStaff(body);
      else if (S.tab === 'eventi') drawSocEventi(body);
    }

    function drawSocScadenzario(body) {
      const list = (S.scadData && S.scadData.scadenze) || [];
      const oggi = U.todayIsoLocal();
      body.innerHTML = `
        <div class="card card-accent">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 class="card-title" style="margin:0;">Scadenzario Societario &amp; Obblighi ASD</h2>
              <div class="muted" style="font-size:12px;">DAE Rasai/Arten, corsi BLSD, RASD, Safeguarding/MOG, Polizze e Cariche</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="socAddScad">+ Nuova Scadenza</button>
          </div>
          <div class="flex gap-8 mt-8" style="flex-wrap:wrap;">
            ${[['DAE', 'Piastre/Batteria DAE Rasai'], ['BLSD', 'Rinnovo Corso BLSD Staff'], ['RASD', 'Aggiornamento Registro RASD'], ['SAFEGUARDING', 'Verifica Modello MOG / Safeguarding'], ['POLIZZA', 'Rinnovo Polizza Assicurativa']]
              .map(([cat, tit]) => `<button type="button" class="btn btn-secondary btn-sm" data-sp-cat="${cat}" data-sp-tit="${tit}" style="font-size:11px;">+ ${cat}</button>`).join('')}
          </div>
        </div>
        <div class="card mt-12">
          <h3 class="card-title">Scadenze Registrate (${list.length})</h3>
          ${list.length === 0 ? '<div class="muted">Nessuna scadenza inserita.</div>' : list.map((s) => {
            const scaduta = s.dataScadenza && s.dataScadenza < oggi && s.stato !== 'COMPLETATA';
            return `
              <div class="row-item mt-8" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;${s.stato === 'COMPLETATA' ? 'opacity:.6;' : ''}">
                <div>
                  <span class="badge ${scaduta ? 'badge-err' : (s.stato === 'COMPLETATA' ? 'badge-ok' : 'badge-orange')}">${U.esc(s.categoria)}</span>
                  <strong style="margin-left:5px;">${U.esc(s.titolo)}</strong>
                  <div class="muted" style="font-size:11.5px;margin-top:2px;">Scadenza: <strong>${U.fmtDataIta(s.dataScadenza)}</strong>${s.responsabile ? ' · ' + U.esc(s.responsabile) : ''}${s.note ? ' · ' + U.esc(s.note) : ''}</div>
                </div>
                <div class="flex gap-8">
                  <button type="button" class="btn btn-secondary btn-sm" data-sd-done="${U.esc(s.idScadenza)}">${s.stato === 'COMPLETATA' ? 'Riapri' : '✓ Fatto'}</button>
                  <button type="button" class="btn btn-danger btn-sm" data-sd-del="${U.esc(s.idScadenza)}">✕</button>
                </div>
              </div>`;
          }).join('')}
        </div>`;
      function openM(preCat, preTit) {
        const m = U.openModal({
          title: 'Nuova Scadenza Societaria ASD',
          bodyHtml: `
            <div class="grid cols-2">
              <div><label class="label-sm">Categoria</label><select class="select select-sm" id="saCat">${['DAE', 'BLSD', 'RASD', 'SAFEGUARDING', 'POLIZZA', 'CARICHE', 'GENERALE'].map((c) => `<option value="${c}" ${c === preCat ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
              <div><label class="label-sm">Data Scadenza *</label><input type="date" class="input input-sm" id="saData" value="${oggi}"></div>
              <div style="grid-column:1/-1;"><label class="label-sm">Titolo *</label><input class="input input-sm" id="saTit" value="${U.esc(preTit || '')}"></div>
              <div><label class="label-sm">Responsabile</label><input class="input input-sm" id="saResp" placeholder="es. Segreteria / Presidente"></div>
              <div><label class="label-sm">Note</label><input class="input input-sm" id="saNote"></div>
            </div>`,
          footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="saSaveBtn">Salva</button>'
        });
        if (!m) return;
        U.$('saSaveBtn').addEventListener('click', async () => {
          const r = await window.AS_API.callApi('fase5.salvaScadenzaAsd', { categoria: U.$('saCat').value, dataScadenza: U.$('saData').value, titolo: U.$('saTit').value.trim(), responsabile: U.$('saResp').value.trim(), note: U.$('saNote').value.trim() });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { m.close(); S.scadData = null; draw(); }
        });
      }
      U.$('socAddScad').addEventListener('click', () => openM('GENERALE', ''));
      body.querySelectorAll('[data-sp-cat]').forEach((b) => b.addEventListener('click', () => openM(b.dataset.spCat, b.dataset.spTit)));
      body.querySelectorAll('[data-sd-done]').forEach((b) => b.addEventListener('click', async () => {
        const s = list.find((x) => x.idScadenza === b.dataset.sdDone);
        if (!s) return;
        const r = await window.AS_API.callApi('fase5.salvaScadenzaAsd', Object.assign({}, s, { stato: s.stato === 'COMPLETATA' ? 'ATTIVA' : 'COMPLETATA' }));
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.scadData = null; draw(); }
      }));
      body.querySelectorAll('[data-sd-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await U.confirmModal({ title: 'Elimina Scadenza', message: 'Eliminare questa scadenza societaria?', confirmText: 'Elimina', danger: true }))) return;
        const r = await window.AS_API.callApi('fase5.eliminaScadenzaAsd', { idScadenza: b.dataset.sdDel });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.scadData = null; draw(); }
      }));
    }

    function drawSocSponsor(body) {
      const sd = S.sponData || { totalePattuito: 0, totaleIncassato: 0, sponsor: [] };
      const list = sd.sponsor || [];
      body.innerHTML = `
        <div class="card card-accent">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 class="card-title" style="margin:0;">Sponsor &amp; Convenzioni (${U.esc(ctx.stagioneAttiva)})</h2>
              <div class="muted" style="font-size:12px;">Gestione accordi, contropartite e registrazione incassi in Tesoreria</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="socAddSpon">+ Nuovo Sponsor</button>
          </div>
          <div class="grid kpi-grid mt-12">
            <div class="kpi"><div class="kpi-label">Pattuito</div><div class="kpi-val orange">${U.euro(sd.totalePattuito)}</div></div>
            <div class="kpi"><div class="kpi-label">Incassato</div><div class="kpi-val" style="color:var(--ok);">${U.euro(sd.totaleIncassato)}</div></div>
          </div>
        </div>
        <div class="card mt-12">
          <h3 class="card-title">Elenco Sponsor (${list.length})</h3>
          ${list.length === 0 ? '<div class="muted">Nessuno sponsor registrato.</div>' : list.map((sp) => `
            <div class="row-item mt-8" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <div>
                <strong>${U.esc(sp.azienda)}</strong>
                <span class="badge ${sp.residuo <= 0 && sp.importoPattuito > 0 ? 'badge-ok' : 'badge-warn'}" style="margin-left:5px;">${sp.residuo <= 0 && sp.importoPattuito > 0 ? 'SALDATO' : ('Residuo ' + U.euro(sp.residuo))}</span>
                <div class="muted" style="font-size:11.5px;margin-top:2px;">Pattuito: ${U.euro(sp.importoPattuito)} · Incassato: ${U.euro(sp.importoIncassato)}${sp.referente ? ' · Ref: ' + U.esc(sp.referente) : ''}${sp.contropartite ? ' · ' + U.esc(sp.contropartite) : ''}</div>
              </div>
              <div class="flex gap-8">
                ${isDir && sp.residuo > 0 ? `<button type="button" class="btn btn-primary btn-sm" data-spi="${U.esc(sp.idSponsor)}">Incassa</button>` : ''}
                ${isDir ? `<button type="button" class="btn btn-danger btn-sm" data-spd="${U.esc(sp.idSponsor)}">✕</button>` : ''}
              </div>
            </div>`).join('')}
        </div>`;
      U.$('socAddSpon').addEventListener('click', () => {
        const m = U.openModal({
          title: 'Nuovo Sponsor / Convenzione',
          bodyHtml: `
            <div class="grid cols-2">
              <div style="grid-column:1/-1;"><label class="label-sm">Azienda / Ente *</label><input class="input input-sm" id="spAz" style="text-transform:uppercase;"></div>
              <div><label class="label-sm">Referente</label><input class="input input-sm" id="spRef"></div>
              <div><label class="label-sm">Importo pattuito (€)</label><input type="number" step="0.01" min="0" class="input input-sm" id="spImp" value="500"></div>
              <div><label class="label-sm">Telefono</label><input class="input input-sm" id="spTel"></div>
              <div><label class="label-sm">Email</label><input type="email" class="input input-sm" id="spMail"></div>
              <div style="grid-column:1/-1;"><label class="label-sm">Contropartite (es. Maglie, Cartellone Rasai, Borsa Solidale)</label><input class="input input-sm" id="spContr"></div>
            </div>`,
          footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="spSaveBtn">Salva Sponsor</button>'
        });
        if (!m) return;
        U.$('spSaveBtn').addEventListener('click', async () => {
          const r = await window.AS_API.callApi('fase5.salvaSponsor', {
            stagione: ctx.stagioneAttiva, azienda: U.$('spAz').value.trim(), referente: U.$('spRef').value.trim(),
            importoPattuito: parseFloat(U.$('spImp').value) || 0, telefono: U.$('spTel').value.trim(),
            email: U.$('spMail').value.trim(), contropartite: U.$('spContr').value.trim()
          });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { m.close(); S.sponData = null; draw(); }
        });
      });
      body.querySelectorAll('[data-spi]').forEach((b) => b.addEventListener('click', async () => {
        const sp = list.find((x) => x.idSponsor === b.dataset.spi);
        if (!sp) return;
        const val = await U.promptModal({ title: `Incassa Sponsor · ${sp.azienda}`, message: 'Registrato automaticamente anche in Tesoreria (SPONSOR).', label: 'Importo incassato (€)', defaultValue: String(sp.residuo), confirmText: 'Registra' });
        if (!val) return;
        const imp = parseFloat(String(val).replace(',', '.'));
        if (!imp || imp <= 0) { U.toast('Importo non valido.'); return; }
        const r = await window.AS_API.callApi('fase5.incassaSponsor', { idSponsor: sp.idSponsor, importo: imp, metodo: 'BONIFICO' });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.sponData = null; draw(); }
      }));
      body.querySelectorAll('[data-spd]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await U.confirmModal({ title: 'Elimina Sponsor', message: 'Rimuovere questo sponsor?', confirmText: 'Elimina', danger: true }))) return;
        const r = await window.AS_API.callApi('fase5.eliminaSponsor', { idSponsor: b.dataset.spd });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.sponData = null; draw(); }
      }));
    }

    function drawSocStaff(body) {
      const list = (S.staffData && S.staffData.staff) || [];
      const oggi = U.todayIsoLocal();
      const fmtBadge = (lbl, iso) => {
        if (!iso) return `<span class="badge badge-muted">${lbl}: —</span>`;
        const cls = iso < oggi ? 'badge-err' : 'badge-ok';
        return `<span class="badge ${cls}">${lbl}: ${U.fmtDataIta(iso)}</span>`;
      };
      body.innerHTML = `
        <div class="card card-accent">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 class="card-title" style="margin:0;">Anagrafica Staff &amp; Obblighi Riforma Sport</h2>
              <div class="muted" style="font-size:12px;">Patentini, certificati antipedofilia/casellario, BLSD e collaborazioni/rimborsi</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="socAddStaff">+ Nuovo Staff</button>
          </div>
        </div>
        <div class="card mt-12">
          <h3 class="card-title">Allenatori &amp; Dirigenti (${list.length})</h3>
          ${list.length === 0 ? '<div class="muted">Nessun membro staff registrato.</div>' : list.map((st) => `
            <div class="row-item mt-8" style="display:block;">
              <div class="flex between" style="align-items:center;gap:8px;flex-wrap:wrap;">
                <div>
                  <strong>${U.esc(st.nomeCompleto)}</strong> <span class="badge badge-orange">${U.esc(st.ruolo)}</span>
                  <div class="muted" style="font-size:11.5px;margin-top:2px;">${U.esc(st.telefono || '—')}${st.email ? ' · ' + U.esc(st.email) : ''}${st.collaborazione ? ' · ' + U.esc(st.collaborazione) : ''}</div>
                </div>
                <div class="flex gap-8">
                  <button type="button" class="btn btn-secondary btn-sm" data-stf-ed="${U.esc(st.idStaff)}">Modifica</button>
                  ${isDir ? `<button type="button" class="btn btn-danger btn-sm" data-stf-del="${U.esc(st.idStaff)}">✕</button>` : ''}
                </div>
              </div>
              <div class="flex gap-8 mt-8" style="flex-wrap:wrap;">
                ${fmtBadge('Antipedofilia', st.scadAntipedofilia)}
                ${fmtBadge('BLSD', st.scadBlsd)}
                ${fmtBadge('Patentino', st.scadPatentino)}
              </div>
            </div>`).join('')}
        </div>`;

      function openStaffModal(st) {
        const s = st || {};
        const m = U.openModal({
          title: s.idStaff ? `Modifica ${s.nomeCompleto}` : 'Nuovo Membro Staff / Dirigente',
          bodyHtml: `
            <div class="grid cols-2">
              <div style="grid-column:1/-1;"><label class="label-sm">Cognome e Nome *</label><input class="input input-sm" id="sfNom" value="${U.esc(s.nomeCompleto || '')}" style="text-transform:uppercase;"></div>
              <div><label class="label-sm">Ruolo / Qualifica</label><input class="input input-sm" id="sfRuo" value="${U.esc(s.ruolo || 'ALLENATORE')}" style="text-transform:uppercase;"></div>
              <div><label class="label-sm">Collaborazione / Rimborso</label><input class="input input-sm" id="sfCol" value="${U.esc(s.collaborazione || '')}" placeholder="es. Volontario / Co.Co.Co. Sportivo"></div>
              <div><label class="label-sm">Telefono</label><input class="input input-sm" id="sfTel" value="${U.esc(s.telefono || '')}"></div>
              <div><label class="label-sm">Email</label><input type="email" class="input input-sm" id="sfEm" value="${U.esc(s.email || '')}"></div>
              <div><label class="label-sm">Scad. Cert. Antipedofilia</label><input type="date" class="input input-sm" id="sfAnt" value="${U.esc(s.scadAntipedofilia || '')}"></div>
              <div><label class="label-sm">Scad. Corso BLSD</label><input type="date" class="input input-sm" id="sfBls" value="${U.esc(s.scadBlsd || '')}"></div>
              <div><label class="label-sm">Scad. Patentino</label><input type="date" class="input input-sm" id="sfPat" value="${U.esc(s.scadPatentino || '')}"></div>
              <div><label class="label-sm">Note</label><input class="input input-sm" id="sfNot" value="${U.esc(s.note || '')}"></div>
            </div>`,
          footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="sfSaveBtn">Salva</button>'
        });
        if (!m) return;
        U.$('sfSaveBtn').addEventListener('click', async () => {
          const r = await window.AS_API.callApi('fase5.salvaStaff', {
            idStaff: s.idStaff || '', nomeCompleto: U.$('sfNom').value.trim(), ruolo: U.$('sfRuo').value.trim(),
            collaborazione: U.$('sfCol').value.trim(), telefono: U.$('sfTel').value.trim(), email: U.$('sfEm').value.trim(),
            scadAntipedofilia: U.$('sfAnt').value, scadBlsd: U.$('sfBls').value, scadPatentino: U.$('sfPat').value, note: U.$('sfNot').value.trim()
          });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { m.close(); S.staffData = null; draw(); }
        });
      }
      U.$('socAddStaff').addEventListener('click', () => openStaffModal(null));
      body.querySelectorAll('[data-stf-ed]').forEach((b) => b.addEventListener('click', () => openStaffModal(list.find((x) => x.idStaff === b.dataset.stfEd))));
      body.querySelectorAll('[data-stf-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await U.confirmModal({ title: 'Rimuovi Staff', message: 'Rimuovere questa scheda staff?', confirmText: 'Rimuovi', danger: true }))) return;
        const r = await window.AS_API.callApi('fase5.eliminaStaff', { idStaff: b.dataset.stfDel });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.staffData = null; draw(); }
      }));
    }

    function drawSocEventi(body) {
      const list = (S.eventiData && S.eventiData.eventi) || [];
      body.innerHTML = `
        <div class="card card-accent">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 class="card-title" style="margin:0;">Eventi, Camp Estivi &amp; Tornei</h2>
              <div class="muted" style="font-size:12px;">Gestione iscritti, taglie maglietta evento e quote dedicate separate dall'iscrizione annuale</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="socAddEv">+ Nuovo Evento / Camp</button>
          </div>
        </div>
        ${list.length === 0 ? '<div class="card mt-12"><div class="muted">Nessun evento o camp creato.</div></div>' : list.map((ev) => `
          <div class="card mt-12">
            <div class="flex between" style="align-items:center;gap:8px;flex-wrap:wrap;">
              <div>
                <h3 class="card-title" style="margin:0;">${U.esc(ev.titolo)}</h3>
                <div class="muted" style="font-size:11.5px;">${U.fmtDataIta(ev.dataInizio)} · ${U.esc(ev.luogo)} · Quota: <strong>${U.euro(ev.quotaEuro)}</strong> · Iscritti: <strong>${ev.iscrittiCount}</strong> · Incassato: <strong style="color:var(--ok);">${U.euro(ev.incassato)}</strong></div>
              </div>
              <div class="flex gap-8">
                <button type="button" class="btn btn-primary btn-sm" data-ev-add-p="${U.esc(ev.idEvento)}">+ Iscritto</button>
                ${isDir ? `<button type="button" class="btn btn-danger btn-sm" data-ev-del="${U.esc(ev.idEvento)}">✕</button>` : ''}
              </div>
            </div>
            ${ev.iscritti.length ? `
              <div class="mt-8" style="display:grid;gap:6px;">
                ${ev.iscritti.map((p) => `
                  <div class="row-item" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                    <div><strong>${U.esc(p.nome)}</strong>${p.taglia ? ` <span class="badge badge-muted">${U.esc(p.taglia)}</span>` : ''}${p.telefono ? ` <span class="muted" style="font-size:11px;">· ${U.esc(p.telefono)}</span>` : ''}</div>
                    <div class="flex gap-8" style="align-items:center;">
                      <button type="button" class="badge ${p.pagato ? 'badge-ok' : 'badge-warn'}" data-ev-tog="${U.esc(p.idIscrEv)}" style="cursor:pointer;border:none;">${p.pagato ? ('✓ Pagato ' + U.euro(p.quota)) : ('Da pagare ' + U.euro(p.quota))}</button>
                      <button type="button" class="btn btn-danger btn-sm" data-ev-del-p="${U.esc(p.idIscrEv)}" style="padding:2px 7px;">✕</button>
                    </div>
                  </div>`).join('')}
              </div>` : '<div class="muted mt-8" style="font-size:12px;">Nessun partecipante iscritto.</div>'}
          </div>`).join('')}`;

      U.$('socAddEv').addEventListener('click', () => {
        const m = U.openModal({
          title: 'Nuovo Evento / Camp / Torneo',
          bodyHtml: `
            <div class="grid cols-2">
              <div style="grid-column:1/-1;"><label class="label-sm">Titolo Evento *</label><input class="input input-sm" id="evTit" placeholder="es. MASTERCAMP ESTIVO 2027 / FESTA BEFANA" style="text-transform:uppercase;"></div>
              <div><label class="label-sm">Data inizio</label><input type="date" class="input input-sm" id="evDt" value="${U.todayIsoLocal()}"></div>
              <div><label class="label-sm">Quota partecipazione (€)</label><input type="number" step="0.01" min="0" class="input input-sm" id="evQt" value="0"></div>
              <div style="grid-column:1/-1;"><label class="label-sm">Luogo</label><input class="input input-sm" id="evLg" value="Campo Rasai"></div>
              <div style="grid-column:1/-1;"><label class="label-sm">Note</label><input class="input input-sm" id="evNt"></div>
            </div>`,
          footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="evSaveBtn">Crea Evento</button>'
        });
        if (!m) return;
        U.$('evSaveBtn').addEventListener('click', async () => {
          const r = await window.AS_API.callApi('fase5.salvaEvento', {
            stagione: ctx.stagioneAttiva, titolo: U.$('evTit').value.trim(), dataInizio: U.$('evDt').value,
            quotaEuro: parseFloat(U.$('evQt').value) || 0, luogo: U.$('evLg').value.trim(), note: U.$('evNt').value.trim()
          });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { m.close(); S.eventiData = null; draw(); }
        });
      });

      body.querySelectorAll('[data-ev-add-p]').forEach((b) => b.addEventListener('click', () => {
        const ev = list.find((x) => x.idEvento === b.dataset.evAddP);
        if (!ev) return;
        const m = U.openModal({
          title: `Iscrivi a ${ev.titolo}`,
          bodyHtml: `
            <div class="grid cols-2">
              <div style="grid-column:1/-1;"><label class="label-sm">Nome e Cognome partecipante *</label><input class="input input-sm" id="epNom" style="text-transform:uppercase;"></div>
              <div><label class="label-sm">Telefono</label><input class="input input-sm" id="epTel"></div>
              <div><label class="label-sm">Taglia maglietta</label><input class="input input-sm" id="epTag" placeholder="es. XS, S, M" style="text-transform:uppercase;"></div>
              <div><label class="label-sm">Quota (€)</label><input type="number" step="0.01" min="0" class="input input-sm" id="epQt" value="${ev.quotaEuro}"></div>
              <div style="display:flex;align-items:flex-end;"><label class="toggle-pill" style="width:100%;"><input type="checkbox" id="epPag"><span>Già pagato</span></label></div>
            </div>`,
          footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="epSaveBtn">Aggiungi</button>'
        });
        if (!m) return;
        U.$('epSaveBtn').addEventListener('click', async () => {
          const r = await window.AS_API.callApi('fase5.salvaIscrittoEvento', {
            idEvento: ev.idEvento, nome: U.$('epNom').value.trim(), telefono: U.$('epTel').value.trim(),
            taglia: U.$('epTag').value.trim(), quota: parseFloat(U.$('epQt').value) || 0, pagato: U.$('epPag').checked
          });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { m.close(); S.eventiData = null; draw(); }
        });
      }));
      body.querySelectorAll('[data-ev-tog]').forEach((b) => b.addEventListener('click', async () => {
        const r = await window.AS_API.callApi('fase5.salvaIscrittoEvento', { togglePagatoId: b.dataset.evTog });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.eventiData = null; draw(); }
      }));
      body.querySelectorAll('[data-ev-del-p]').forEach((b) => b.addEventListener('click', async () => {
        const r = await window.AS_API.callApi('fase5.salvaIscrittoEvento', { deleteIscrId: b.dataset.evDelP });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.eventiData = null; draw(); }
      }));
      body.querySelectorAll('[data-ev-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await U.confirmModal({ title: 'Elimina Evento', message: 'Eliminare questo evento?', confirmText: 'Elimina', danger: true }))) return;
        const r = await window.AS_API.callApi('fase5.eliminaEvento', { idEvento: b.dataset.evDel });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { S.eventiData = null; draw(); }
      }));
    }

    draw();
  }

  // ===========================================================================
  // 3. MODULO PUBBLICO PRE-ISCRIZIONE SELF-SERVICE (?preiscrizione=1)
  // ===========================================================================
  function renderPublicPreiscrizione() {
    const loginScreen = U.$('loginScreen');
    const appShell = U.$('appShell');
    if (appShell) appShell.classList.add('hidden');
    if (!loginScreen) return;
    loginScreen.classList.remove('hidden');

    loginScreen.innerHTML = `
      <section class="login-card" style="max-width:540px;width:100%;">
        <div class="brand-lockup" style="margin-bottom:14px;">
          <div class="brand-badge">AS</div>
          <div>
            <div class="brand-title">ASD ARTEN SEREN CALCIO</div>
            <div class="brand-sub">Pre-iscrizione Online — Stagione ${U.esc(window.APP_CONFIG.STAGIONE_DEFAULT || '2026/2027')}</div>
          </div>
        </div>
        <div class="muted" style="font-size:12.5px;margin-bottom:14px;">Compila i dati dell'atleta e di un genitore/tutore. La segreteria riceverà la richiesta e ti contatterà per il perfezionamento.</div>

        <form id="pubPreForm">
          <div class="grid cols-2">
            <div class="field"><label>Cognome Atleta *</label><input class="input input-sm" id="ppCog" required style="text-transform:uppercase;"></div>
            <div class="field"><label>Nome Atleta *</label><input class="input input-sm" id="ppNom" required style="text-transform:uppercase;"></div>
            <div class="field"><label>Data di Nascita *</label><input type="date" class="input input-sm" id="ppDn" required></div>
            <div class="field"><label>Sesso</label><select class="select select-sm" id="ppSex"><option value="M">Maschio</option><option value="F">Femmina</option></select></div>
            <div class="field"><label>Luogo di Nascita</label><input class="input input-sm" id="ppLn" style="text-transform:uppercase;"></div>
            <div class="field"><label>Codice Fiscale Atleta</label><input class="input input-sm" id="ppCf" maxlength="16" style="text-transform:uppercase;"></div>
            <div class="field"><label>Indirizzo Residenza</label><input class="input input-sm" id="ppInd"></div>
            <div class="field"><label>Comune</label><input class="input input-sm" id="ppCom" placeholder="es. Feltre / Seren del Grappa"></div>
            <div class="field"><label>Categoria (indicativa)</label>
              <select class="select select-sm" id="ppCat">
                <option value="BABY SCHOOL">Baby School (3-5 anni)</option>
                <option value="PICCOLI AMICI">Piccoli Amici</option>
                <option value="PRIMI CALCI">Primi Calci</option>
                <option value="PULCINI">Pulcini</option>
                <option value="ESORDIENTI">Esordienti</option>
                <option value="GIOVANISSIMI">Giovanissimi</option>
                <option value="ALLIEVI">Allievi</option>
                <option value="PRIMA SQUADRA">Prima Squadra</option>
              </select>
            </div>
            <div class="field"><label>Taglia Abbigliamento</label><input class="input input-sm" id="ppTag" placeholder="es. 3XS, 2XS, XS, S, M, L"></div>
          </div>

          <hr style="border-color:rgba(255,255,255,0.08);margin:12px 0;">
          <div style="font-weight:800;font-size:12.5px;color:#FF8A2B;margin-bottom:8px;">Dati Genitore / Tutore (o contatto atleta se maggiorenne)</div>
          <div class="grid cols-2">
            <div class="field"><label>Cognome Genitore</label><input class="input input-sm" id="ppGCog" style="text-transform:uppercase;"></div>
            <div class="field"><label>Nome Genitore</label><input class="input input-sm" id="ppGNom" style="text-transform:uppercase;"></div>
            <div class="field"><label>Telefono / WhatsApp *</label><input type="tel" class="input input-sm" id="ppGTel" required placeholder="es. 3401234567"></div>
            <div class="field"><label>Email</label><input type="email" class="input input-sm" id="ppGEm"></div>
          </div>

          <div class="field"><label>Note (es. fratello già iscritto, richiesta info...)</label><input class="input input-sm" id="ppNote"></div>
          <div class="field" style="display:grid;gap:6px;">
            <label class="toggle-pill" style="width:100%;justify-content:flex-start;"><input type="checkbox" id="ppGdpr" required><span>Accetto Informativa Privacy GDPR e Regolamento ASD *</span></label>
            <label class="toggle-pill" style="width:100%;justify-content:flex-start;"><input type="checkbox" id="ppFoto" checked><span>Autorizzo foto/video dell'attività sportiva sui canali del club</span></label>
          </div>
          <div class="field">
            <div class="flex between" style="align-items:center;margin-bottom:4px;">
              <label style="margin:0;">Firma digitale Genitore / Atleta (disegna col dito)</label>
              <button type="button" class="btn btn-secondary btn-sm" id="ppClearSign" style="padding:2px 8px;font-size:11px;">Pulisci</button>
            </div>
            <canvas id="ppSignCanvas" width="440" height="110" style="width:100%;height:110px;background:#fff;border-radius:10px;border:1.5px solid #FF6A00;touch-action:none;"></canvas>
          </div>
          <div id="ppMsg" class="alert hidden mb-12"></div>
          <button type="submit" class="btn btn-primary btn-full" id="ppSubBtn">Invia Pre-iscrizione Firmata</button>
        </form>
      </section>
    `;

    let hasSigned = false;
    (function initSignPad() {
      const cvs = U.$('ppSignCanvas');
      if (!cvs) return;
      const ctx2 = cvs.getContext('2d');
      ctx2.lineWidth = 2.4; ctx2.lineCap = 'round'; ctx2.strokeStyle = '#111';
      let drawing = false;
      const pos = (ev) => {
        const rect = cvs.getBoundingClientRect();
        return { x: (ev.clientX - rect.left) * (cvs.width / rect.width), y: (ev.clientY - rect.top) * (cvs.height / rect.height) };
      };
      cvs.addEventListener('pointerdown', (ev) => { drawing = true; hasSigned = true; const p = pos(ev); ctx2.beginPath(); ctx2.moveTo(p.x, p.y); cvs.setPointerCapture(ev.pointerId); });
      cvs.addEventListener('pointermove', (ev) => { if (!drawing) return; const p = pos(ev); ctx2.lineTo(p.x, p.y); ctx2.stroke(); });
      cvs.addEventListener('pointerup', () => { drawing = false; });
      U.$('ppClearSign').addEventListener('click', () => { ctx2.clearRect(0, 0, cvs.width, cvs.height); hasSigned = false; });
    })();

    U.$('pubPreForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = U.$('ppSubBtn');
      const msg = U.$('ppMsg');
      btn.disabled = true; btn.textContent = 'Invio in corso...';
      msg.classList.add('hidden');
      const r = await window.AS_API.callApi('preiscrizione.submit', {
        cognome: U.$('ppCog').value.trim(),
        nome: U.$('ppNom').value.trim(),
        dataNascita: U.$('ppDn').value,
        sesso: U.$('ppSex').value,
        luogoNascita: U.$('ppLn').value.trim(),
        codiceFiscale: U.$('ppCf').value.trim(),
        indirizzo: U.$('ppInd').value.trim(),
        comune: U.$('ppCom').value.trim(),
        categoriaRichiesta: U.$('ppCat').value,
        taglia: U.$('ppTag').value.trim(),
        genCognome: U.$('ppGCog').value.trim(),
        genNome: U.$('ppGNom').value.trim(),
        genTelefono: U.$('ppGTel').value.trim(),
        genEmail: U.$('ppGEm').value.trim(),
        note: (U.$('ppNote').value.trim() + ' [GDPR:OK | FOTO:' + (U.$('ppFoto').checked ? 'SI' : 'NO') + ' | FIRMA:' + (hasSigned ? 'DIGITALE' : 'NO') + ']').trim()
      });
      btn.disabled = false; btn.textContent = 'Invia Pre-iscrizione';
      msg.classList.remove('hidden', 'alert-ok', 'alert-err');
      msg.classList.add(r.ok ? 'alert-ok' : 'alert-err');
      msg.textContent = r.ok ? r.message : (r.error || 'Errore invio.');
      if (r.ok) U.$('pubPreForm').reset();
    });
  }

  // ===========================================================================
  // 4. RICERCA GLOBALE ISTANTANEA ATLETA (HEADER)
  // ===========================================================================
  async function openGlobalSearch(ctx, onNavigateAtleta, onNavigateView) {
    const canExtra = ctx.user && ctx.user.ruolo !== 'MISTER';
    const m = U.openModal({
      title: 'Ricerca Rapida Globale',
      subtitle: canExtra ? 'Cerca Atleti, Famiglie/Genitori o Sponsor da qualsiasi pagina' : 'Cerca per cognome, nome o categoria',
      bodyHtml: `
        <input class="input" id="gsSearchInp" placeholder="Digita nome atleta, genitore o sponsor..." autofocus>
        <div id="gsResults" class="mt-12" style="max-height:340px;overflow-y:auto;">
          <div class="muted" style="font-size:12.5px;">Caricamento archivio...</div>
        </div>
      `,
      footerHtml: ''
    });
    if (!m) return;

    let allAtleti = [], allGenitori = [], allSponsor = [];
    if (ctx.mode === 'LIVE') {
      const calls = [window.AS_API.callApi('atleti.list', { stagione: ctx.stagioneAttiva })];
      if (canExtra) {
        calls.push(
          window.AS_API.callApi('genitori.list', { stagione: ctx.stagioneAttiva }),
          window.AS_API.callApi('fase5.sponsorList', { stagione: ctx.stagioneAttiva })
        );
      }
      const res = await Promise.all(calls);
      if (res[0] && res[0].ok && res[0].data) allAtleti = res[0].data.atleti || [];
      if (canExtra && res[1] && res[1].ok && res[1].data) allGenitori = res[1].data.genitori || [];
      if (canExtra && res[2] && res[2].ok && res[2].data) allSponsor = res[2].data.sponsor || [];
    }

    const resEl = U.$('gsResults');
    const inpEl = U.$('gsSearchInp');

    function renderHits(q) {
      const s = String(q || '').trim().toUpperCase();
      const hitsAtl = (s.length < 1 ? allAtleti.slice(0, 8) : allAtleti.filter((a) => ((a.nomeCompleto || '') + ' ' + (a.categoria || '')).toUpperCase().indexOf(s) !== -1).slice(0, 10));
      const hitsGen = s.length >= 2 ? allGenitori.filter((g) => ((g.nomeCompleto || '') + ' ' + (g.telefono || '')).toUpperCase().indexOf(s) !== -1).slice(0, 6) : [];
      const hitsSp = s.length >= 2 ? allSponsor.filter((sp) => ((sp.azienda || '') + ' ' + (sp.referente || '')).toUpperCase().indexOf(s) !== -1).slice(0, 5) : [];

      if (!hitsAtl.length && !hitsGen.length && !hitsSp.length) {
        resEl.innerHTML = '<div class="muted" style="font-size:12.5px;">Nessun risultato trovato.</div>';
        return;
      }
      resEl.innerHTML =
        hitsAtl.map((a) => `
          <div class="row-item mt-4" data-gs-id="${U.esc(a.idAtleta)}" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;padding:9px 11px;">
            <div>
              <strong style="font-size:13px;">${U.esc(a.nomeCompleto)}</strong>
              <div class="muted" style="font-size:11px;">Atleta · ${U.esc(a.categoria || '—')} · Visita: ${U.esc(a.statoVisita || '—')}</div>
            </div>
            <span class="badge badge-orange">Atleta</span>
          </div>`).join('') +
        hitsGen.map((g) => `
          <div class="row-item mt-4" data-gs-view="genitori" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;padding:9px 11px;">
            <div>
              <strong style="font-size:13px;">${U.esc(g.nomeCompleto)}</strong>
              <div class="muted" style="font-size:11px;">Famiglia · ${g.figliCount || 0} figli · ${U.esc(g.telefono || '—')}</div>
            </div>
            <span class="badge badge-muted">Famiglia</span>
          </div>`).join('') +
        hitsSp.map((sp) => `
          <div class="row-item mt-4" data-gs-view="societa" data-gs-tab="sponsor" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;padding:9px 11px;">
            <div>
              <strong style="font-size:13px;">${U.esc(sp.azienda)}</strong>
              <div class="muted" style="font-size:11px;">Sponsor · Pattuito ${U.euro(sp.importoPattuito)}</div>
            </div>
            <span class="badge badge-ok">Sponsor</span>
          </div>`).join('');

      resEl.querySelectorAll('[data-gs-id]').forEach((row) => row.addEventListener('click', () => {
        const id = row.dataset.gsId;
        m.close();
        if (typeof onNavigateAtleta === 'function') onNavigateAtleta(id);
      }));
      resEl.querySelectorAll('[data-gs-view]').forEach((row) => row.addEventListener('click', () => {
        const vw = row.dataset.gsView;
        const tb = row.dataset.gsTab || '';
        m.close();
        if (typeof onNavigateView === 'function') onNavigateView(vw, tb ? { tab: tb } : null);
      }));
    }

    renderHits('');
    inpEl.addEventListener('input', (e) => renderHits(e.target.value));
    setTimeout(() => inpEl && inpEl.focus(), 120);
  }

  window.AS_FASE5 = {
    renderComunicazioni,
    renderSocieta,
    renderStrumentiPro,
    renderPublicPreiscrizione,
    openGlobalSearch
  };
})();
