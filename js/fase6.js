/**
 * Modulo Frontend Fase 6 — "Arten Seren OS" (v6.0.0)
 * File: js/fase6.js
 * Moduli indipendenti & ampliabili:
 *  1. Calendario Unico Societario (Campi + Partite + Eventi + Scadenze ASD) + Export .ics
 *  2. Assistente AI Integrato (Gemini AI + Motore interno 0€ + AI Coach per Mister/DT)
 *  3. Governance ASD: Libro Soci, Archivio Verbali, Rendiconto Modello D, Rimborsi Staff (soglie 5k/15k)
 *  4. Pagamenti Smart: QR Code Bonifico SEPA (EPC) & Piano Rateale Individuale
 *  5. Zero Carta: Pagina pubblica Caricamento Visita Medica (?visita=1) + Coda Approvazione
 */
(function () {
  'use strict';

  const U = window.AS_UTILS;
  if (!U) return;

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 200);
  }

  function buildIcsContent(events) {
    const pad = (s) => String(s || '').replace(/[-:]/g, '');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ASD Arten Seren Calcio//Gestionale v6//IT'];
    (events || []).forEach((ev, idx) => {
      const dt = pad(ev.data || U.todayIsoLocal());
      const t1 = pad(ev.oraInizio || '09:00') + '00';
      const t2 = pad(ev.oraFine || '10:00') + '00';
      lines.push(
        'BEGIN:VEVENT',
        'UID:as-' + dt + '-' + idx + '@artenseren.it',
        'DTSTART:' + dt + 'T' + t1,
        'DTEND:' + dt + 'T' + t2,
        'SUMMARY:' + String(ev.titolo || 'Evento ASD Arten Seren').replace(/\n/g, ' '),
        'LOCATION:' + String(ev.luogo || '').replace(/\n/g, ' '),
        'DESCRIPTION:' + String(ev.dettaglio || '').replace(/\n/g, ' '),
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  // ===========================================================================
  // 1. CALENDARIO UNICO SOCIETARIO + EXPORT .ICS
  // ===========================================================================
  async function renderCalendarioUnico(root, ctx) {
    root.innerHTML = U.skeletonHtml ? U.skeletonHtml(4) : '<div class="card"><div class="muted">Caricamento Calendario Unico...</div></div>';
    if (ctx.mode !== 'LIVE') {
      root.innerHTML = '<div class="alert alert-info">Calendario Unico operativo in modalità LIVE.</div>';
      return;
    }

    let filtroTipo = 'TUTTI';
    let meseSel = '';
    let eventi = [];

    async function load() {
      const r = await window.AS_API.callApi('v6.calendarioUnico', { mese: meseSel });
      if (!r.ok || !r.data) {
        root.innerHTML = `<div class="alert alert-err">${U.esc(r.error || 'Errore caricamento calendario.')}</div>`;
        return;
      }
      eventi = r.data.eventi || [];
      draw();
    }

    function draw() {
      const list = eventi.filter((e) => filtroTipo === 'TUTTI' || e.tipo === filtroTipo);
      const badgeCls = (t) => t === 'PARTITA' ? 'badge-orange' : (t === 'CAMPO' ? 'badge-ok' : (t === 'EVENTO' ? 'badge-warn' : 'badge-err'));

      root.innerHTML = `
        <div class="card card-accent">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 class="card-title" style="margin:0;">📅 Calendario Unico Societario</h2>
              <div class="muted" style="font-size:12px;">Campi Rasai/Arten, Partite, Eventi/Camp e Scadenze ASD in un'unica vista</div>
            </div>
            <div class="flex gap-8" style="align-items:center;flex-wrap:wrap;">
              <input type="month" class="input input-sm" id="calMeseInp" value="${U.esc(meseSel)}" style="width:146px;" title="Filtra mese (vuoto = da oggi in poi)">
              <button type="button" class="btn btn-primary btn-sm" id="calExpAllIcs" ${!list.length ? 'disabled' : ''}>Esporta .ics (${list.length})</button>
            </div>
          </div>
          <div class="chip-row mt-8">
            ${[['TUTTI', `Tutti (${eventi.length})`], ['CAMPO', 'Campi'], ['PARTITA', 'Partite'], ['EVENTO', 'Eventi/Camp'], ['SCADENZA_ASD', 'Scadenze ASD']]
              .map(([k, l]) => `<button type="button" class="chip ${filtroTipo === k ? 'active' : ''}" data-cf="${k}">${l}</button>`).join('')}
          </div>
        </div>

        <div class="card mt-12">
          <h3 class="card-title">Agenda (${list.length})</h3>
          ${list.length === 0 ? '<div class="muted">Nessun appuntamento in questo periodo.</div>' : list.map((ev, idx) => `
            <div class="row-item mt-8" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <div style="min-width:0;flex:1;">
                <span class="badge ${badgeCls(ev.tipo)}">${U.esc(ev.tipo.replace('_', ' '))}</span>
                <span class="badge badge-muted" style="margin-left:4px;">${U.fmtDataIta(ev.data)} · ${U.esc(ev.oraInizio)}</span>
                <div style="font-weight:800;font-size:13.5px;margin-top:4px;">${U.esc(ev.titolo)}</div>
                <div class="muted" style="font-size:11.5px;">${U.esc(ev.luogo)}${ev.dettaglio ? ' · ' + U.esc(ev.dettaglio) : ''}</div>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-ics-one="${idx}">+ Calendario</button>
            </div>`).join('')}
        </div>
      `;

      U.$('calMeseInp').addEventListener('change', (e) => { meseSel = e.target.value || ''; load(); });
      root.querySelectorAll('[data-cf]').forEach((b) => b.addEventListener('click', () => { filtroTipo = b.dataset.cf; draw(); }));
      const bAll = U.$('calExpAllIcs');
      if (bAll) bAll.addEventListener('click', () => {
        downloadFile('Calendario_ArtenSeren.ics', buildIcsContent(list), 'text/calendar;charset=utf-8;');
        U.toast('File .ics scaricato (importabile su Google Calendar / iPhone)!');
      });
      root.querySelectorAll('[data-ics-one]').forEach((b) => b.addEventListener('click', () => {
        const ev = list[parseInt(b.dataset.icsOne, 10)];
        if (!ev) return;
        downloadFile('Evento_ArtenSeren.ics', buildIcsContent([ev]), 'text/calendar;charset=utf-8;');
        U.toast('Evento esportato in formato .ics!');
      }));
    }

    load();
  }

  // ===========================================================================
  // 2. ASSISTENTE AI INTEGRATO (DIREZIONE / SEGRETERIA / AI COACH MISTER)
  // ===========================================================================
  function renderAssistenteAI(root, ctx) {
    const isMister = ctx.user && ctx.user.ruolo === 'MISTER';
    const quickPrompts = isMister
      ? [
          ['Proponi prossima seduta 4 Fasi FIGC', 'coach'],
          ['Idee esercizi 1c1 e transizioni', 'coach'],
          ['Analisi priorità della mia squadra', 'general']
        ]
      : [
          ['Analisi priorità di oggi del club', 'general'],
          ['Scrivi sollecito pagamento WhatsApp', 'general'],
          ['Prepara bozza verbale Consiglio Direttivo', 'general'],
          ['Scrivi proposta sponsor per azienda locale', 'general'],
          ['Proponi seduta 4 Fasi FIGC per Pulcini', 'coach']
        ];

    root.innerHTML = `
      <div class="card card-accent">
        <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <h2 class="card-title" style="margin:0;">🤖 Assistente AI — Arten Seren OS</h2>
            <div class="muted" style="font-size:12px;">Analizza i dati reali del gestionale, scrive comunicazioni e propone sedute FIGC (0 €)</div>
          </div>
          <span class="badge ${ctx.aiConfigured ? 'badge-ok' : 'badge-warn'}">${ctx.aiConfigured ? 'Gemini AI Attivo' : 'Motore Interno (aggiungi GEMINI_API_KEY in Sistema)'}</span>
        </div>

        <div class="chip-row mt-12">
          ${quickPrompts.map(([lbl, md]) => `<button type="button" class="chip" data-ai-q="${U.esc(lbl)}" data-ai-m="${md}">${U.esc(lbl)}</button>`).join('')}
        </div>

        <div class="mt-12">
          <textarea class="input" id="aiPromptInp" rows="3" placeholder="Chiedi qualsiasi cosa: es. 'Riassumi le priorità della settimana' o 'Scrivi un messaggio per convocare i genitori alla riunione'..."></textarea>
        </div>
        <div class="flex gap-8 mt-8">
          <button type="button" class="btn btn-primary btn-sm" id="aiSendBtn">Chiedi all'Assistente</button>
          <button type="button" class="btn btn-secondary btn-sm hidden" id="aiCopyBtn">Copia risposta</button>
        </div>
      </div>

      <div id="aiOutCard" class="card mt-12 hidden">
        <div class="flex between" style="align-items:center;margin-bottom:8px;">
          <strong style="color:#FF8A2B;">Risposta Assistente</strong>
          <span class="badge badge-muted" id="aiEngineTag"></span>
        </div>
        <div id="aiAnswerTxt" style="white-space:pre-wrap;font-size:13px;line-height:1.55;color:#E5E7EB;"></div>
      </div>
    `;

    async function runAsk(promptTxt, mode) {
      if (!promptTxt.trim()) { U.toast('Scrivi una richiesta.'); return; }
      const btn = U.$('aiSendBtn');
      const outC = U.$('aiOutCard');
      const outT = U.$('aiAnswerTxt');
      btn.disabled = true; btn.textContent = 'Elaborazione...';
      outC.classList.remove('hidden');
      outT.innerHTML = U.skeletonHtml ? U.skeletonHtml(2) : 'Elaborazione...';

      const r = await window.AS_API.callApi('v6.aiAsk', { prompt: promptTxt.trim(), mode: mode || (isMister ? 'coach' : 'general') }, { timeoutMs: 45000 });
      btn.disabled = false; btn.textContent = 'Chiedi all\'Assistente';
      if (!r.ok || !r.data) {
        outT.textContent = r.error || 'Errore Assistente AI.';
        return;
      }
      U.$('aiEngineTag').textContent = r.data.engine === 'GEMINI_AI' ? 'Gemini 2.5 Flash' : 'Motore Interno';
      outT.textContent = r.data.answer || '';
      U.$('aiCopyBtn').classList.remove('hidden');
    }

    root.querySelectorAll('[data-ai-q]').forEach((b) => b.addEventListener('click', () => {
      U.$('aiPromptInp').value = b.dataset.aiQ;
      runAsk(b.dataset.aiQ, b.dataset.aiM);
    }));
    U.$('aiSendBtn').addEventListener('click', () => runAsk(U.$('aiPromptInp').value, isMister ? 'coach' : 'general'));
    U.$('aiCopyBtn').addEventListener('click', () => {
      const txt = U.$('aiAnswerTxt').textContent || '';
      if (txt) navigator.clipboard.writeText(txt).then(() => U.toast('Risposta copiata!'));
    });
  }

  // ===========================================================================
  // 3. QR CODE BONIFICO SEPA (STANDARD EPC) & PIANO RATEALE INDIVIDUALE
  // ===========================================================================
  function openQrSepaModal(opts, ctx) {
    const o = opts || {};
    const iban = String((ctx && ctx.societaIban) || '').replace(/\s+/g, '').toUpperCase();
    const imp = Number(o.importo || 0);
    const causale = String(o.causale || ('Quota ' + (o.nomeAtleta || 'ASD Arten Seren'))).slice(0, 120);
    const ben = (window.APP_CONFIG && window.APP_CONFIG.SOCIETA_NOME) || 'ASD ARTEN SEREN CALCIO';

    const epcPayload = [
      'BCD', '002', '1', 'SCT', '', ben.slice(0, 70), iban,
      imp > 0 ? ('EUR' + imp.toFixed(2)) : '', '', '', causale
    ].join('\n');

    const qrImgUrl = iban
      ? ('https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=' + encodeURIComponent(epcPayload))
      : '';

    const bodyHtml = !iban
      ? '<div class="alert alert-warn">IBAN societario non ancora configurato! Inseriscilo in <strong>Sistema → Configurazione → IBAN Societario</strong> per attivare il QR Code SEPA automatico.</div>'
      : `
        <div style="text-align:center;">
          <img src="${qrImgUrl}" alt="QR Code Bonifico SEPA" style="width:210px;height:210px;border-radius:12px;background:#fff;padding:6px;border:2px solid #FF6A00;">
          <div class="muted mt-8" style="font-size:11.5px;">Inquadra dall'app bancaria per compilare automaticamente IBAN, importo e causale.</div>
        </div>
        <div class="form-section mt-12">
          <div class="sum-line"><span>Beneficiario</span><strong>${U.esc(ben)}</strong></div>
          <div class="sum-line"><span>IBAN</span><span class="mono">${U.esc(iban)}</span></div>
          <div class="sum-line"><span>Importo</span><strong class="mono" style="color:var(--orange);">${U.euro(imp)}</strong></div>
          <div class="sum-line"><span>Causale</span><span>${U.esc(causale)}</span></div>
        </div>
      `;

    const m = U.openModal({
      title: 'QR Code Bonifico SEPA (EPC)',
      subtitle: o.nomeAtleta || 'Pagamento tracciabile a 0 €',
      bodyHtml,
      footerHtml: iban ? '<button type="button" class="btn btn-secondary btn-sm" id="qrCopyTxtBtn">Copia dati bonifico</button>' : ''
    });
    if (!m || !iban) return;
    const bCopy = U.$('qrCopyTxtBtn');
    if (bCopy) bCopy.addEventListener('click', () => {
      const txt = `Dati bonifico ${ben}:\nIBAN: ${iban}\nImporto: ${U.euro(imp)}\nCausale: ${causale}`;
      navigator.clipboard.writeText(txt).then(() => U.toast('Dati bonifico copiati!'));
    });
  }

  async function openPianoRatealeModal(atleta, ctx, onSaved) {
    const m = U.openModal({
      title: `Piano Rateale · ${atleta.nomeCompleto}`,
      subtitle: `Residuo attuale: ${U.euro(atleta.residuoFamiglia || 0)}`,
      bodyHtml: '<div id="prWrap">' + (U.skeletonHtml ? U.skeletonHtml(2) : '<div class="muted">Caricamento...</div>') + '</div>',
      footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="prSaveBtn">Salva Piano Rateale</button>',
      wide: true
    });
    if (!m) return;

    const r = await window.AS_API.callApi('v6.pianiRatealiList', { stagione: ctx.stagioneAttiva, idAtleta: atleta.idAtleta });
    const existing = (r.ok && r.data && r.data.piani && r.data.piani[atleta.idAtleta]) || { rate: [], note: '' };
    let rate = Array.isArray(existing.rate) && existing.rate.length ? existing.rate.slice() : [
      { label: 'Rata 1 (Acconto)', scadenza: U.todayIsoLocal(), importo: Math.round((atleta.residuoFamiglia || 0) / 2), pagata: false },
      { label: 'Rata 2 (Saldo)', scadenza: '', importo: Math.round((atleta.residuoFamiglia || 0) / 2), pagata: false }
    ];

    function drawRate() {
      const wrap = U.$('prWrap');
      if (!wrap) return;
      wrap.innerHTML = `
        <div class="flex between mb-8" style="align-items:center;">
          <span class="muted" style="font-size:12px;">Definisci le rate concordate con la famiglia</span>
          <button type="button" class="btn btn-secondary btn-sm" id="prAddRowBtn">+ Aggiungi rata</button>
        </div>
        <div id="prRows" style="display:grid;gap:8px;">
          ${rate.map((rt, i) => `
            <div class="row-item" style="display:grid;grid-template-columns:1.2fr 125px 85px auto auto;gap:6px;align-items:center;">
              <input class="input input-sm pr-lbl" data-i="${i}" value="${U.esc(rt.label || '')}" placeholder="Descrizione">
              <input type="date" class="input input-sm pr-dt" data-i="${i}" value="${U.esc(rt.scadenza || '')}">
              <input type="number" step="0.01" class="input input-sm pr-imp" data-i="${i}" value="${rt.importo || 0}">
              <label style="font-size:11px;display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" class="pr-pag" data-i="${i}" ${rt.pagata ? 'checked' : ''}>Pag.</label>
              <button type="button" class="btn btn-danger btn-sm pr-del" data-i="${i}" style="padding:4px 8px;">✕</button>
            </div>`).join('')}
        </div>
        <div class="mt-12"><label class="label-sm">Note accordo rateale</label><input class="input input-sm" id="prNoteInp" value="${U.esc(existing.note || '')}"></div>
      `;
      U.$('prAddRowBtn').addEventListener('click', () => {
        rate.push({ label: 'Rata ' + (rate.length + 1), scadenza: '', importo: 0, pagata: false });
        drawRate();
      });
      wrap.querySelectorAll('.pr-del').forEach((b) => b.addEventListener('click', () => {
        rate.splice(parseInt(b.dataset.i, 10), 1);
        drawRate();
      }));
    }
    drawRate();

    U.$('prSaveBtn').addEventListener('click', async () => {
      const wrap = U.$('prWrap');
      const outRate = [];
      wrap.querySelectorAll('.pr-lbl').forEach((el) => {
        const i = el.dataset.i;
        outRate.push({
          label: el.value.trim() || ('Rata ' + (Number(i) + 1)),
          scadenza: wrap.querySelector('.pr-dt[data-i="' + i + '"]').value,
          importo: parseFloat(wrap.querySelector('.pr-imp[data-i="' + i + '"]').value) || 0,
          pagata: wrap.querySelector('.pr-pag[data-i="' + i + '"]').checked
        });
      });
      const res = await window.AS_API.callApi('v6.salvaPianoRateale', {
        stagione: ctx.stagioneAttiva, idAtleta: atleta.idAtleta, rate: outRate, note: U.$('prNoteInp').value.trim()
      });
      U.toast(res.ok ? res.message : res.error);
      if (res.ok) { m.close(); if (onSaved) onSaved(); }
    });
  }

  // ===========================================================================
  // 4. GOVERNANCE MODALS: LIBRO SOCI, VERBALI, MODELLO D, RIMBORSI STAFF, CODA VISITE
  // ===========================================================================
  async function openRendicontoModelloDModal(ctx) {
    const annoCur = new Date().getFullYear();
    const m = U.openModal({
      title: 'Rendiconto per Cassa (Modello D — Bilancio ASD)',
      subtitle: 'Riclassificazione ministeriale automatica dalla Tesoreria',
      bodyHtml: `
        <div class="flex gap-8 mb-12" style="align-items:center;">
          <input type="number" class="input input-sm" id="mdAnnoInp" value="${annoCur}" style="width:92px;">
          <button type="button" class="btn btn-primary btn-sm" id="mdLoadBtn">Calcola Bilancio</button>
          <button type="button" class="btn btn-secondary btn-sm hidden" id="mdPrintBtn">Stampa / PDF</button>
        </div>
        <div id="mdBody"></div>`,
      wide: true
    });
    if (!m) return;
    let lastHtml = '';

    async function load() {
      const anno = U.$('mdAnnoInp').value || String(annoCur);
      const box = U.$('mdBody');
      box.innerHTML = U.skeletonHtml ? U.skeletonHtml(3) : '<div class="muted">Calcolo...</div>';
      const r = await window.AS_API.callApi('v6.rendicontoModelloD', { anno });
      if (!r.ok || !r.data) { box.innerHTML = `<div class="alert alert-err">${U.esc(r.error || 'Errore.')}</div>`; return; }
      const d = r.data;
      box.innerHTML = `
        <div class="grid kpi-grid mb-12">
          <div class="kpi"><div class="kpi-label">Entrate ${d.anno}</div><div class="kpi-val" style="color:var(--ok);">${U.euro(d.totaleEntrate)}</div></div>
          <div class="kpi"><div class="kpi-label">Uscite ${d.anno}</div><div class="kpi-val" style="color:var(--err);">${U.euro(d.totaleUscite)}</div></div>
          <div class="kpi"><div class="kpi-label">Avanzo / Disavanzo</div><div class="kpi-val orange">${U.euro(d.avanzoDisavanzo)}</div></div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Sezione Modello D</th><th style="text-align:right;">Entrate</th><th style="text-align:right;">Uscite</th><th style="text-align:right;">Saldo</th></tr></thead>
            <tbody>
              ${d.sezioni.map((s) => `<tr><td><strong>${U.esc(s.label)}</strong></td><td class="mono" style="text-align:right;color:var(--ok);">${U.euro(s.entrate)}</td><td class="mono" style="text-align:right;color:var(--err);">${U.euro(s.uscite)}</td><td class="mono" style="text-align:right;"><strong>${U.euro(s.avanzo)}</strong></td></tr>`).join('')}
            </tbody>
          </table>
        </div>`;
      lastHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:Helvetica,Arial,sans-serif;font-size:12px;margin:24px;}h2{border-bottom:3px solid #FF6A00;padding-bottom:6px;}table{width:100%;border-collapse:collapse;margin-top:12px;}th,td{border:1px solid #ccc;padding:7px;text-align:left;}th{background:#141619;color:#FF8A2B;}</style></head><body><h2>ASD ARTEN SEREN CALCIO — RENDICONTO PER CASSA (MODELLO D) ANNO ${d.anno}</h2><table><thead><tr><th>Sezione</th><th>Entrate</th><th>Uscite</th><th>Avanzo/Disavanzo</th></tr></thead><tbody>${d.sezioni.map((s) => `<tr><td>${U.esc(s.label)}</td><td>${U.euro(s.entrate)}</td><td>${U.euro(s.uscite)}</td><td><strong>${U.euro(s.avanzo)}</strong></td></tr>`).join('')}<tr><td><strong>TOTALE COMPLESSIVO</strong></td><td><strong>${U.euro(d.totaleEntrate)}</strong></td><td><strong>${U.euro(d.totaleUscite)}</strong></td><td><strong>${U.euro(d.avanzoDisavanzo)}</strong></td></tr></tbody></table></body></html>`;
      U.$('mdPrintBtn').classList.remove('hidden');
    }

    U.$('mdLoadBtn').addEventListener('click', load);
    U.$('mdPrintBtn').addEventListener('click', () => {
      const w = window.open('', '_blank');
      if (w) { w.document.write(lastHtml); w.document.close(); setTimeout(() => w.print(), 250); }
    });
    load();
  }

  async function openLibroSociModal(ctx) {
    const isDir = ctx.user && ctx.user.ruolo === 'DIREZIONE';
    const m = U.openModal({
      title: 'Libro Soci Digitale (ASD)',
      subtitle: 'Registro ufficiale soci ordinari, fondatori e benemeriti',
      bodyHtml: '<div id="lsBody">' + (U.skeletonHtml ? U.skeletonHtml(3) : '<div class="muted">Caricamento...</div>') + '</div>',
      footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="lsAddBtn">+ Nuovo Socio</button>',
      wide: true
    });
    if (!m) return;

    async function refresh() {
      const r = await window.AS_API.callApi('v6.libroSociList', {});
      const list = (r.ok && r.data && r.data.soci) || [];
      const box = U.$('lsBody');
      if (!box) return;
      box.innerHTML = list.length === 0 ? '<div class="muted">Nessun socio registrato nel Libro Soci.</div>' : `
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>N.</th><th>Socio / CF</th><th>Tipo / Ammissione</th><th>Stato</th>${isDir ? '<th></th>' : ''}</tr></thead>
          <tbody>
            ${list.map((s) => `<tr>
              <td class="mono"><strong>${U.esc(s.numTessera)}</strong></td>
              <td><strong>${U.esc(s.cognomeNome)}</strong><div class="muted" style="font-size:11px;">${U.esc(s.codiceFiscale || '')}</div></td>
              <td><span class="badge badge-muted">${U.esc(s.tipoSocio)}</span><div class="muted" style="font-size:11px;">Amm: ${U.fmtDataIta(s.dataAmmissione)}${s.deliberaRif ? ' · ' + U.esc(s.deliberaRif) : ''}</div></td>
              <td><span class="badge ${s.stato === 'ATTIVO' ? 'badge-ok' : 'badge-err'}">${U.esc(s.stato)}</span></td>
              ${isDir ? `<td><button type="button" class="btn btn-danger btn-sm" data-ls-del="${U.esc(s.idSocio)}">✕</button></td>` : ''}
            </tr>`).join('')}
          </tbody>
        </table></div>`;
      box.querySelectorAll('[data-ls-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await U.confirmModal({ title: 'Rimuovi Socio', message: 'Rimuovere questo socio dal Libro Soci?', confirmText: 'Rimuovi', danger: true }))) return;
        const res = await window.AS_API.callApi('v6.eliminaSocio', { idSocio: b.dataset.lsDel });
        U.toast(res.ok ? res.message : res.error);
        if (res.ok) refresh();
      }));
    }

    U.$('lsAddBtn').addEventListener('click', () => {
      const m2 = U.openModal({
        title: 'Iscrivi Socio nel Libro Soci',
        bodyHtml: `
          <div class="grid cols-2">
            <div style="grid-column:1/-1;"><label class="label-sm">Cognome e Nome *</label><input class="input input-sm" id="sNom" style="text-transform:uppercase;"></div>
            <div><label class="label-sm">Codice Fiscale</label><input class="input input-sm" id="sCf" maxlength="16" style="text-transform:uppercase;"></div>
            <div><label class="label-sm">Tipo Socio</label><select class="select select-sm" id="sTipo"><option value="ORDINARIO">Ordinario</option><option value="FONDATORE">Fondatore</option><option value="BENEMERITO">Benemerito</option></select></div>
            <div><label class="label-sm">Data ammissione</label><input type="date" class="input input-sm" id="sDt" value="${U.todayIsoLocal()}"></div>
            <div><label class="label-sm">Rif. Delibera Direttivo</label><input class="input input-sm" id="sDel" placeholder="es. Verbale CD n. 4"></div>
          </div>`,
        footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="sSaveBtn">Salva Socio</button>'
      });
      if (!m2) return;
      U.$('sSaveBtn').addEventListener('click', async () => {
        const res = await window.AS_API.callApi('v6.salvaSocio', {
          cognomeNome: U.$('sNom').value.trim(), codiceFiscale: U.$('sCf').value.trim(),
          tipoSocio: U.$('sTipo').value, dataAmmissione: U.$('sDt').value, deliberaRif: U.$('sDel').value.trim()
        });
        U.toast(res.ok ? res.message : res.error);
        if (res.ok) { m2.close(); openLibroSociModal(ctx); }
      });
    });
    refresh();
  }

  async function openVerbaliModal(ctx) {
    const isDir = ctx.user && ctx.user.ruolo === 'DIREZIONE';
    const m = U.openModal({
      title: 'Archivio Verbali (Assemblee & Direttivo)',
      subtitle: 'Registro delibere societarie con stampa PDF intestata',
      bodyHtml: '<div id="vbBody">' + (U.skeletonHtml ? U.skeletonHtml(3) : '<div class="muted">Caricamento...</div>') + '</div>',
      footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="vbAddBtn">+ Nuovo Verbale</button>',
      wide: true
    });
    if (!m) return;

    async function refresh() {
      const r = await window.AS_API.callApi('v6.verbaliList', {});
      const list = (r.ok && r.data && r.data.verbali) || [];
      const box = U.$('vbBody');
      if (!box) return;
      box.innerHTML = list.length === 0 ? '<div class="muted">Nessun verbale archiviato.</div>' : list.map((v, i) => `
        <div class="row-item mt-8" style="display:block;">
          <div class="flex between" style="align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <span class="badge badge-orange">${U.esc(v.tipoOrgano)}</span>
              <strong style="margin-left:5px;">${v.numero ? ('N. ' + U.esc(v.numero) + ' · ') : ''}${U.fmtDataIta(v.data)}</strong>
            </div>
            <div class="flex gap-8">
              <button type="button" class="btn btn-secondary btn-sm" data-vb-prt="${i}">Stampa PDF</button>
              ${isDir ? `<button type="button" class="btn btn-danger btn-sm" data-vb-del="${U.esc(v.idVerbale)}">✕</button>` : ''}
            </div>
          </div>
          <div style="font-size:12.5px;font-weight:700;margin-top:4px;">OdG: ${U.esc(v.ordineDelGiorno)}</div>
          <div class="muted" style="font-size:11.5px;margin-top:2px;white-space:pre-line;">${U.esc(v.testoDelibera).slice(0, 220)}${v.testoDelibera.length > 220 ? '…' : ''}</div>
        </div>`).join('');

      box.querySelectorAll('[data-vb-prt]').forEach((b) => b.addEventListener('click', () => {
        const v = list[parseInt(b.dataset.vbPrt, 10)];
        if (!v) return;
        const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:Helvetica,Arial,sans-serif;font-size:12px;margin:28px;line-height:1.5;}h2{border-bottom:3px solid #FF6A00;padding-bottom:6px;}</style></head><body><h2>ASD ARTEN SEREN CALCIO — VERBALE ${U.esc(v.tipoOrgano)} ${v.numero ? 'N. ' + U.esc(v.numero) : ''}</h2><p><strong>Data:</strong> ${U.fmtDataIta(v.data)}<br><strong>Presenti:</strong> ${U.esc(v.presenti || '—')}</p><p><strong>Ordine del Giorno:</strong><br>${U.esc(v.ordineDelGiorno)}</p><p><strong>Delibere:</strong><br><span style="white-space:pre-line;">${U.esc(v.testoDelibera)}</span></p><div style="display:flex;justify-content:space-between;margin-top:40px;"><div>Il Segretario<br><strong>${U.esc(v.segretario || '')}</strong></div><div>Il Presidente<br><strong>${U.esc(v.presidente || '')}</strong></div></div></body></html>`;
        const w = window.open('', '_blank');
        if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 250); }
      }));
      box.querySelectorAll('[data-vb-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await U.confirmModal({ title: 'Elimina Verbale', message: 'Eliminare questo verbale dall\'archivio?', confirmText: 'Elimina', danger: true }))) return;
        const res = await window.AS_API.callApi('v6.eliminaVerbale', { idVerbale: b.dataset.vbDel });
        U.toast(res.ok ? res.message : res.error);
        if (res.ok) refresh();
      }));
    }

    U.$('vbAddBtn').addEventListener('click', () => {
      const m2 = U.openModal({
        title: 'Nuovo Verbale Societario',
        bodyHtml: `
          <div class="grid cols-2">
            <div><label class="label-sm">Organo</label><select class="select select-sm" id="vOrg"><option value="CONSIGLIO DIRETTIVO">Consiglio Direttivo</option><option value="ASSEMBLEA SOCI">Assemblea Ordinaria Soci</option><option value="ASSEMBLEA STRAORDINARIA">Assemblea Straordinaria</option></select></div>
            <div><label class="label-sm">Data *</label><input type="date" class="input input-sm" id="vDt" value="${U.todayIsoLocal()}"></div>
            <div><label class="label-sm">Numero verbale</label><input class="input input-sm" id="vNum" placeholder="es. 01/2027"></div>
            <div><label class="label-sm">Presenti</label><input class="input input-sm" id="vPre" placeholder="Nomi presenti..."></div>
            <div style="grid-column:1/-1;"><label class="label-sm">Ordine del Giorno *</label><input class="input input-sm" id="vOdg"></div>
            <div style="grid-column:1/-1;"><label class="label-sm">Testo verbale / Delibere *</label><textarea class="input input-sm" id="vTxt" rows="5"></textarea></div>
          </div>`,
        footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="vSaveBtn">Archivia Verbale</button>',
        wide: true
      });
      if (!m2) return;
      U.$('vSaveBtn').addEventListener('click', async () => {
        const res = await window.AS_API.callApi('v6.salvaVerbale', {
          tipoOrgano: U.$('vOrg').value, data: U.$('vDt').value, numero: U.$('vNum').value.trim(),
          presenti: U.$('vPre').value.trim(), ordineDelGiorno: U.$('vOdg').value.trim(), testoDelibera: U.$('vTxt').value.trim()
        });
        U.toast(res.ok ? res.message : res.error);
        if (res.ok) { m2.close(); openVerbaliModal(ctx); }
      });
    });
    refresh();
  }

  async function openRimborsiStaffModal(ctx) {
    const isDir = ctx.user && ctx.user.ruolo === 'DIREZIONE';
    const annoCur = new Date().getFullYear();
    const m = U.openModal({
      title: `Rimborsi & Compensi Staff (${annoCur})`,
      subtitle: 'Monitoraggio soglie Riforma Sport (5.000 € esenzione / 15.000 € IRPEF)',
      bodyHtml: '<div id="rmbBody">' + (U.skeletonHtml ? U.skeletonHtml(3) : '<div class="muted">Caricamento...</div>') + '</div>',
      footerHtml: isDir ? '<button type="button" class="btn btn-primary btn-sm" id="rmbAddBtn">+ Registra Rimborso</button>' : '',
      wide: true
    });
    if (!m) return;

    async function refresh() {
      const r = await window.AS_API.callApi('v6.rimborsiList', { anno: annoCur });
      const d = (r.ok && r.data) || { rimborsi: [], riepilogoStaff: [] };
      const box = U.$('rmbBody');
      if (!box) return;
      box.innerHTML = `
        ${d.riepilogoStaff.length ? `
          <div class="form-section mb-12">
            <div class="form-section-title">Totali Annuali per Collaboratore (${annoCur})</div>
            ${d.riepilogoStaff.map((s) => `
              <div class="sum-line">
                <span><strong>${U.esc(s.nomeStaff)}</strong> (${s.count} mov.)</span>
                <span class="mono"><strong>${U.euro(s.totale)}</strong> ${s.alert15k ? '<span class="badge badge-err">Soglia 15k!</span>' : (s.alert5k ? '<span class="badge badge-warn">Soglia 5k</span>' : '<span class="badge badge-ok">OK</span>')}</span>
              </div>`).join('')}
          </div>` : ''}
        <div style="font-weight:800;font-size:12.5px;margin-bottom:6px;">Elenco Movimenti (${d.rimborsi.length})</div>
        ${d.rimborsi.length === 0 ? '<div class="muted">Nessun rimborso registrato nell\'anno.</div>' : d.rimborsi.map((x) => `
          <div class="row-item mt-8" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <strong>${U.esc(x.nomeStaff)}</strong> <span class="badge badge-muted">${U.esc(x.tipologia)}</span>
              <div class="muted" style="font-size:11.5px;">${U.fmtDataIta(x.data)} · ${U.esc(x.metodo)}${x.descrizione ? ' · ' + U.esc(x.descrizione) : ''}</div>
            </div>
            <div class="flex gap-8" style="align-items:center;">
              <strong class="mono" style="color:var(--orange);">${U.euro(x.importo)}</strong>
              ${isDir ? `<button type="button" class="btn btn-danger btn-sm" data-rmb-del="${U.esc(x.idRimborso)}">✕</button>` : ''}
            </div>
          </div>`).join('')}`;
      box.querySelectorAll('[data-rmb-del]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await U.confirmModal({ title: 'Elimina Rimborso', message: 'Eliminare questa registrazione?', confirmText: 'Elimina', danger: true }))) return;
        const res = await window.AS_API.callApi('v6.eliminaRimborso', { idRimborso: b.dataset.rmbDel });
        U.toast(res.ok ? res.message : res.error);
        if (res.ok) refresh();
      }));
    }

    const bAdd = U.$('rmbAddBtn');
    if (bAdd) bAdd.addEventListener('click', () => {
      const m2 = U.openModal({
        title: 'Nuovo Rimborso / Compenso Staff',
        bodyHtml: `
          <div class="grid cols-2">
            <div style="grid-column:1/-1;"><label class="label-sm">Collaboratore / Mister *</label><input class="input input-sm" id="rbNom" style="text-transform:uppercase;"></div>
            <div><label class="label-sm">Data</label><input type="date" class="input input-sm" id="rbDt" value="${U.todayIsoLocal()}"></div>
            <div><label class="label-sm">Importo (€) *</label><input type="number" step="0.01" min="0.01" class="input input-sm" id="rbImp"></div>
            <div><label class="label-sm">Tipologia</label><select class="select select-sm" id="rbTip"><option value="RIMBORSO_SPESE">Rimborso spese documentato</option><option value="RIMBORSO_KM">Rimborso chilometrico</option><option value="COMPENSO_SPORTIVO">Compenso Co.Co.Co. Sportivo</option></select></div>
            <div><label class="label-sm">Metodo</label><select class="select select-sm" id="rbMet"><option value="BONIFICO">Bonifico</option><option value="CONTANTI">Contanti</option></select></div>
            <div style="grid-column:1/-1;"><label class="label-sm">Descrizione</label><input class="input input-sm" id="rbDesc" placeholder="es. Rimborso trasferte mese di Ottobre"></div>
          </div>`,
        footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="rbSaveBtn">Registra (anche in Tesoreria)</button>'
      });
      if (!m2) return;
      U.$('rbSaveBtn').addEventListener('click', async () => {
        const res = await window.AS_API.callApi('v6.salvaRimborso', {
          nomeStaff: U.$('rbNom').value.trim(), data: U.$('rbDt').value,
          importo: parseFloat(U.$('rbImp').value) || 0, tipologia: U.$('rbTip').value,
          metodo: U.$('rbMet').value, descrizione: U.$('rbDesc').value.trim(), registraTesoreria: true
        });
        U.toast(res.ok ? res.message : res.error);
        if (res.ok) { m2.close(); openRimborsiStaffModal(ctx); }
      });
    });
    refresh();
  }

  // ===========================================================================
  // 5. PAGINA PUBBLICA CARICAMENTO VISITA MEDICA (?visita=1)
  // ===========================================================================
  function renderPublicVisitaUpload() {
    const loginScreen = U.$('loginScreen');
    const appShell = U.$('appShell');
    if (appShell) appShell.classList.add('hidden');
    if (!loginScreen) return;
    loginScreen.classList.remove('hidden');

    loginScreen.innerHTML = `
      <section class="login-card" style="max-width:480px;width:100%;">
        <div class="brand-lockup" style="margin-bottom:14px;">
          <div class="brand-badge">AS</div>
          <div>
            <div class="brand-title">ASD ARTEN SEREN CALCIO</div>
            <div class="brand-sub">Invio Certificato Medico Sportivo</div>
          </div>
        </div>
        <div class="muted" style="font-size:12.5px;margin-bottom:14px;">Carica la foto chiara o il PDF del nuovo certificato medico. La segreteria riceverà il file in modo sicuro e aggiornerà la scadenza.</div>
        <form id="pubVisForm">
          <div class="grid cols-2">
            <div class="field"><label>Cognome Atleta *</label><input class="input input-sm" id="pvCog" required style="text-transform:uppercase;"></div>
            <div class="field"><label>Nome Atleta *</label><input class="input input-sm" id="pvNom" required style="text-transform:uppercase;"></div>
            <div class="field"><label>Tipo Certificato</label><select class="select select-sm" id="pvTip"><option value="NON AGONISTICA">Non Agonistica</option><option value="AGONISTICA">Agonistica</option></select></div>
            <div class="field"><label>Data Scadenza *</label><input type="date" class="input input-sm" id="pvScad" required></div>
          </div>
          <div class="field"><label>Telefono di contatto</label><input type="tel" class="input input-sm" id="pvTel" placeholder="es. 3401234567"></div>
          <div class="field"><label>Foto o PDF Certificato (max 4 MB) *</label><input type="file" class="input input-sm" id="pvFile" accept="image/jpeg,image/png,image/webp,application/pdf" required></div>
          <div id="pvMsg" class="alert hidden mb-12"></div>
          <button type="submit" class="btn btn-primary btn-full" id="pvSubBtn">Invia Certificato Medico</button>
        </form>
      </section>`;

    U.$('pubVisForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = U.$('pvSubBtn');
      const msg = U.$('pvMsg');
      const inp = U.$('pvFile');
      if (!inp.files || !inp.files.length) { U.toast('Seleziona una foto o un PDF.'); return; }
      btn.disabled = true; btn.textContent = 'Compressione e invio...';
      msg.classList.add('hidden');
      try {
        const [fileObj] = await U.prepareAttachmentFiles(inp.files);
        const r = await window.AS_API.callApi('v6.submitVisitaPublic', {
          cognome: U.$('pvCog').value.trim(), nome: U.$('pvNom').value.trim(),
          tipoCertificato: U.$('pvTip').value, dataScadenza: U.$('pvScad').value,
          telefono: U.$('pvTel').value.trim(), file: fileObj
        }, { timeoutMs: 55000 });
        btn.disabled = false; btn.textContent = 'Invia Certificato Medico';
        msg.classList.remove('hidden', 'alert-ok', 'alert-err');
        msg.classList.add(r.ok ? 'alert-ok' : 'alert-err');
        msg.textContent = r.ok ? r.message : (r.error || 'Errore invio.');
        if (r.ok) U.$('pubVisForm').reset();
      } catch (err) {
        btn.disabled = false; btn.textContent = 'Invia Certificato Medico';
        msg.classList.remove('hidden', 'alert-ok');
        msg.classList.add('alert-err');
        msg.textContent = err.message || 'Errore preparazione file.';
      }
    });
  }

  window.AS_FASE6 = {
    renderCalendarioUnico,
    renderAssistenteAI,
    openQrSepaModal,
    openPianoRatealeModal,
    openRendicontoModelloDModal,
    openLibroSociModal,
    openVerbaliModal,
    openRimborsiStaffModal,
    renderPublicVisitaUpload
  };
})();
