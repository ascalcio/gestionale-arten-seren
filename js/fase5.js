/**
 * Modulo Frontend Fase 5 — Suite Pro Completa (v5.4.0 — Scadenzario ASD, Sponsor, 730 Massivo & Archiviazione)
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
      templates: Object.assign({}, DEFAULT_TEMPLATES)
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
          <button type="button" class="subtab ${S.tab === 'scadenzario' ? 'active' : ''}" data-pt="scadenzario">Scadenzario ASD</button>
          <button type="button" class="subtab ${S.tab === 'sponsor' ? 'active' : ''}" data-pt="sponsor">Sponsor</button>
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
          <h3 class="card-title">Richieste in Attesa (${inAttesa.length})</h3>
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
            <button type="button" class="btn btn-secondary btn-sm" data-gen730-idx="${idx}">Genera PDF 730</button>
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
              <button type="button" class="btn btn-secondary btn-sm" id="archOldStagBtn">🗄️ Archivia Stagione Passata</button>
              <button type="button" class="btn btn-primary btn-sm" id="genNextStagBtn">Genera Stagione ${U.esc(nextStag)}</button>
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
          <div id="ppMsg" class="alert hidden mb-12"></div>
          <button type="submit" class="btn btn-primary btn-full" id="ppSubBtn">Invia Pre-iscrizione</button>
        </form>
      </section>
    `;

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
        note: U.$('ppNote').value.trim()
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
  async function openGlobalSearch(ctx, onNavigateAtleta) {
    const m = U.openModal({
      title: 'Ricerca Rapida Atleta',
      subtitle: 'Cerca per cognome, nome o categoria da qualsiasi pagina',
      bodyHtml: `
        <input class="input" id="gsSearchInp" placeholder="Digita almeno 2 lettere (es. Rossi)..." autofocus>
        <div id="gsResults" class="mt-12" style="max-height:320px;overflow-y:auto;">
          <div class="muted" style="font-size:12.5px;">Caricamento elenco atleti...</div>
        </div>
      `,
      footerHtml: ''
    });
    if (!m) return;

    let allAtleti = [];
    if (ctx.mode === 'LIVE') {
      const r = await window.AS_API.callApi('atleti.list', { stagione: ctx.stagioneAttiva });
      if (r.ok && r.data) allAtleti = r.data.atleti || [];
    }

    const resEl = U.$('gsResults');
    const inpEl = U.$('gsSearchInp');

    function renderHits(q) {
      const s = String(q || '').trim().toUpperCase();
      const hits = s.length < 1
        ? allAtleti.slice(0, 12)
        : allAtleti.filter((a) => ((a.nomeCompleto || '') + ' ' + (a.categoria || '')).toUpperCase().indexOf(s) !== -1).slice(0, 18);

      if (!hits.length) {
        resEl.innerHTML = '<div class="muted" style="font-size:12.5px;">Nessun atleta trovato.</div>';
        return;
      }
      resEl.innerHTML = hits.map((a) => `
        <div class="row-item mt-4" data-gs-id="${U.esc(a.idAtleta)}" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;padding:9px 11px;">
          <div>
            <strong style="font-size:13px;">${U.esc(a.nomeCompleto)}</strong>
            <div class="muted" style="font-size:11px;">${U.esc(a.categoria || '—')} · Visita: ${U.esc(a.statoVisita || '—')}</div>
          </div>
          <span class="badge badge-orange">Apri</span>
        </div>
      `).join('');

      resEl.querySelectorAll('[data-gs-id]').forEach((row) => row.addEventListener('click', () => {
        const id = row.dataset.gsId;
        m.close();
        if (typeof onNavigateAtleta === 'function') onNavigateAtleta(id);
      }));
    }

    renderHits('');
    inpEl.addEventListener('input', (e) => renderHits(e.target.value));
    setTimeout(() => inpEl && inpEl.focus(), 120);
  }

  window.AS_FASE5 = {
    renderComunicazioni,
    renderStrumentiPro,
    renderPublicPreiscrizione,
    openGlobalSearch
  };
})();
