/**
 * Modulo Frontend Fase 3.5 — 4 Tipi Ricevute PDF, Pagamenti Iscrizioni, Materiale (Soci + Esterni) & Grafici Tesoreria
 * ASD Arten Seren Calcio (v6.0.0-fase3.12)
 */
(function () {
  const U = window.AS_UTILS;

  function isDirezione(ctx) { return ctx.user && ctx.user.ruolo === 'DIREZIONE'; }

  const TIPI_RIC_UI = {
    ISCRIZIONE_SOCIETA: {
      label: 'Iscrizione alla società (Quota stagionale)',
      causaleDefault: (st) => `Quota iscrizione stagione ${st}`,
      norma: 'Art. 148 c.3 TUIR / D.Lgs. 36/2021 · Fuori campo IVA · Detraibile 19% (5-18 anni) se tracciabile.'
    },
    TORNEO_ATTIVITA: {
      label: 'Iscrizione a torneo / camp / attività',
      causaleDefault: () => 'Quota partecipazione torneo / attività sportiva: ',
      norma: 'Art. 148 c.3 TUIR / D.Lgs. 36/2021 · Corrispettivo specifico per manifestazione/attività · Fuori campo IVA.'
    },
    ACQUISTO_MATERIALE: {
      label: 'Acquisto materiale / abbigliamento sportivo',
      causaleDefault: () => 'Contributo fornitura materiale / abbigliamento sportivo societario',
      norma: 'D.Lgs. 36/2021 / L. 398/91 · Materiale sportivo societario (non detraibile art. 15 TUIR). Valida anche per esterni.'
    },
    EROGAZIONE_LIBERALE: {
      label: 'Erogazione liberale (Donazione)',
      causaleDefault: () => 'Erogazione liberale a sostegno attività sportiva dilettantistica ASD Arten Seren Calcio',
      norma: 'Art. 15 c.1 lett. i-ter TUIR / Art. 100 TUIR · Iscritta RASD · OBBLIGO pagamento tracciabile (no contanti).'
    }
  };

  // =========================================================================
  // HELPER SCELTA GENITORE / INTESTATARIO & INVIO EMAIL CON COPIA (CC)
  // =========================================================================
  function normalizeGenitoriOpts(list) {
    return (Array.isArray(list) ? list : [])
      .filter((g) => g && (g.nomeCompleto || g.cognome || g.nome))
      .map((g) => ({
        idGenitore: g.idGenitore || '',
        nomeCompleto: String(g.nomeCompleto || `${g.cognome || ''} ${g.nome || ''}`).trim().toUpperCase(),
        parentela: String(g.parentela || 'GENITORE').toUpperCase(),
        codiceFiscale: String(g.codiceFiscale || '').toUpperCase(),
        indirizzoCompleto: String(g.indirizzoCompleto || [g.indirizzo, g.cap, g.comune].filter(Boolean).join(' ') || '').toUpperCase(),
        telefono: String(g.telefono || ''),
        email: String(g.email || '').toLowerCase().trim(),
        isReferente: Boolean(g.isReferente)
      }));
  }

  async function fetchContattiAtletaLive(idAtleta, ctx) {
    if (!ctx || ctx.mode !== 'LIVE' || !idAtleta || idAtleta === 'ESTERNO') return null;
    try {
      const r = await window.AS_API.callApi('atleti.get', { idAtleta });
      if (!r || !r.ok || !r.data || !r.data.atleta) return null;
      const a = r.data.atleta;
      const resAtl = [a.indirizzo, a.cap, a.comune, a.provinciaResidenza ? `(${a.provinciaResidenza})` : ''].filter(Boolean).join(' ');
      const genitori = normalizeGenitoriOpts((a.genitoriContatti || []).map((g) => Object.assign({}, g, {
        indirizzoCompleto: g.indirizzo ? [g.indirizzo, g.cap, g.comune].filter(Boolean).join(' ') : resAtl
      })));
      return {
        genitori,
        atletaDati: {
          nomeCompleto: String(a.nomeCompleto || '').toUpperCase(),
          codiceFiscale: String(a.codiceFiscale || '').toUpperCase(),
          indirizzoCompleto: String(resAtl || '').toUpperCase(),
          email: String(a.email || '').toLowerCase().trim(),
          telefono: String(a.telefono || ''),
          minorenne: Boolean(a.minorenne)
        }
      };
    } catch (_) {
      return null;
    }
  }

  function buildIntestatarioEntries(genitori, atletaDati, currentIntest) {
    const entries = [];
    normalizeGenitoriOpts(genitori).forEach((g, idx) => {
      entries.push({
        key: `GEN_${idx}`,
        label: `${g.parentela}: ${g.nomeCompleto}${g.email ? ' (' + g.email + ')' : ' (no email)'}`,
        nomeCompleto: g.nomeCompleto,
        codiceFiscale: g.codiceFiscale,
        indirizzoCompleto: g.indirizzoCompleto,
        email: g.email
      });
    });
    if (atletaDati && atletaDati.nomeCompleto) {
      entries.push({
        key: 'ATLETA',
        label: `ATLETA: ${atletaDati.nomeCompleto}${atletaDati.email ? ' (' + atletaDati.email + ')' : ''}`,
        nomeCompleto: String(atletaDati.nomeCompleto).toUpperCase(),
        codiceFiscale: String(atletaDati.codiceFiscale || '').toUpperCase(),
        indirizzoCompleto: String(atletaDati.indirizzoCompleto || '').toUpperCase(),
        email: String(atletaDati.email || '').toLowerCase().trim()
      });
    }
    const curUp = String(currentIntest || '').trim().toUpperCase();
    const matched = entries.find((e) => e.nomeCompleto && e.nomeCompleto === curUp);
    return { entries, matchedKey: matched ? matched.key : '' };
  }

  function openInviaRicevutaEmailModal(pag, ctx, onDone) {
    if (!pag || !pag.idPagamento) { U.toast('Ricevuta non trovata.'); return; }
    let genitori = normalizeGenitoriOpts(pag.genitori || []);
    let atletaDati = pag.atletaDati || null;
    const preEmails = new Set(
      String(pag.email || '').split(/[,;\s]+/).map((x) => x.trim().toLowerCase()).filter(Boolean)
    );

    const bodyHtml = `
      <div class="alert alert-info mb-12" style="font-size:12px;">
        Ricevuta <strong>${U.esc(pag.numeroRicevuta || '')}</strong>
        ${pag.intestatario ? ` · Intestata a: <strong>${U.esc(pag.intestatario)}</strong>` : ''}<br>
        <span class="muted">Inviare copia anche all'altro genitore <strong>non modifica</strong> nome e codice fiscale stampati sul PDF. L'invio via email segna automaticamente la ricevuta come <strong>Inviata</strong>.</span>
      </div>
      ${pag.linkPdf ? `<div class="mb-12"><a href="${U.esc(pag.linkPdf)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Apri PDF su Drive ↗</a></div>` : ''}
      <div id="emContactsWrap">
        <div class="muted" style="font-size:12px;">${genitori.length || (atletaDati && atletaDati.email) ? '' : (pag.idAtleta && pag.idAtleta !== 'ESTERNO' ? 'Caricamento contatti famiglia...' : '')}</div>
      </div>
      <div class="mt-12">
        <label class="label-sm">Altro indirizzo email (opzionale, separa più email con virgola)</label>
        <input type="text" class="input input-sm" id="emExtraInp" placeholder="es. altro.genitore@email.it" value="">
      </div>
      <div class="mt-12">
        <label class="label-sm">Se selezioni più destinatari:</label>
        <select class="select select-sm" id="emModeSel">
          <option value="CC">Primo in "A:", altri in Copia Conoscenza ("CC:")</option>
          <option value="TO">Tutti in "A:" (destinatari principali)</option>
        </select>
      </div>
      <div id="emErrorBox" class="alert alert-err mt-12 hidden"></div>
    `;

    const m = U.openModal({
      title: `Invia / Copia Ricevuta ${pag.numeroRicevuta || ''}`,
      subtitle: 'Scegli uno o entrambi i genitori oppure inserisci un indirizzo manuale',
      bodyHtml,
      footerHtml: '<button type="button" class="btn btn-secondary btn-sm" id="emCancelBtn">Chiudi</button><button type="button" class="btn btn-primary btn-sm" id="emSendBtn">Invia PDF via Email</button>'
    });
    if (!m) return;

    function renderCheckboxes() {
      const wrap = U.$('emContactsWrap');
      if (!wrap) return;
      const items = [];
      const seen = new Set();
      genitori.forEach((g) => {
        if (!g.email || seen.has(g.email)) return;
        seen.add(g.email);
        const isIntest = pag.intestatario && g.nomeCompleto === String(pag.intestatario).trim().toUpperCase();
        items.push({
          label: `${g.parentela}: ${g.nomeCompleto}${isIntest ? ' (Intestatario)' : ''}`,
          email: g.email,
          checked: preEmails.size > 0 ? preEmails.has(g.email) : isIntest
        });
      });
      if (atletaDati && atletaDati.email && !seen.has(atletaDati.email)) {
        seen.add(atletaDati.email);
        items.push({
          label: `ATLETA: ${atletaDati.nomeCompleto}`,
          email: atletaDati.email,
          checked: preEmails.has(atletaDati.email)
        });
      }
      // If preEmails has an address not in contacts, place it in extra input
      const unmatched = Array.from(preEmails).filter((e) => !seen.has(e));
      const extraInp = U.$('emExtraInp');
      if (extraInp && !extraInp.value && unmatched.length) {
        extraInp.value = unmatched.join(', ');
      }

      if (!items.length) {
        wrap.innerHTML = '<div class="muted" style="font-size:12px;">Nessuna email salvata in anagrafica: inserisci l\'indirizzo qui sotto.</div>';
        return;
      }
      // Ensure at least first checked if none preselected
      if (!items.some((x) => x.checked) && (!extraInp || !extraInp.value.trim())) {
        items[0].checked = true;
      }
      wrap.innerHTML = `
        <label class="label-sm">Destinatari salvati in anagrafica (puoi spuntarli entrambi):</label>
        <div class="grid" style="gap:7px;">
          ${items.map((it) => `
            <label class="toggle-pill" style="width:100%;justify-content:flex-start;padding:9px 12px;">
              <input type="checkbox" class="em-chk" value="${U.esc(it.email)}" ${it.checked ? 'checked' : ''}>
              <span style="text-align:left;"><strong>${U.esc(it.label)}</strong><br><span class="muted" style="font-size:11.5px;">${U.esc(it.email)}</span></span>
            </label>`).join('')}
        </div>`;
    }

    renderCheckboxes();
    if (!genitori.length && pag.idAtleta && pag.idAtleta !== 'ESTERNO') {
      fetchContattiAtletaLive(pag.idAtleta, ctx).then((res) => {
        if (!res || !U.$('emContactsWrap')) return;
        genitori = res.genitori || [];
        atletaDati = atletaDati || res.atletaDati;
        renderCheckboxes();
      });
    }

    U.$('emCancelBtn').addEventListener('click', m.close);
    U.$('emSendBtn').addEventListener('click', async () => {
      const checked = Array.from(m.body.querySelectorAll('.em-chk:checked')).map((c) => c.value.trim().toLowerCase());
      const extras = String(U.$('emExtraInp').value || '').split(/[,;\s]+/).map((x) => x.trim().toLowerCase()).filter(Boolean);
      const allUnique = Array.from(new Set(checked.concat(extras)));
      const errBox = U.$('emErrorBox');
      const reMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const invalid = allUnique.filter((e) => !reMail.test(e));
      if (!allUnique.length) {
        errBox.textContent = 'Seleziona almeno un destinatario o inserisci un\'email.';
        errBox.classList.remove('hidden');
        return;
      }
      if (invalid.length) {
        errBox.textContent = 'Indirizzo email non valido: ' + invalid.join(', ');
        errBox.classList.remove('hidden');
        return;
      }
      errBox.classList.add('hidden');

      const mode = U.$('emModeSel').value;
      const toStr = mode === 'CC' ? allUnique[0] : allUnique.join(',');
      const ccStr = mode === 'CC' ? allUnique.slice(1).join(',') : '';

      const btn = U.$('emSendBtn');
      btn.disabled = true; btn.textContent = 'Invio in corso...';
      const r = await window.AS_API.callApi('pagamenti.inviaRicevuta', {
        idPagamento: pag.idPagamento,
        email: toStr,
        cc: ccStr
      });
      btn.disabled = false; btn.textContent = 'Invia PDF via Email';
      if (!r.ok) {
        errBox.textContent = r.error || 'Errore invio email.';
        errBox.classList.remove('hidden');
        return;
      }
      U.toast(r.message || 'Ricevuta inviata via email.');
      m.close();
      if (onDone) onDone();
    });
  }

  // =========================================================================
  // MODALE REGISTRA PAGAMENTO & 4 TIPI RICEVUTE PDF
  // =========================================================================
  function openRegistraPagamentoModal(opts, ctx, onSaved) {
    const o = opts || {};
    const stag = ctx.stagioneAttiva || '2026/2027';
    const tipoInit = o.tipoRicevuta || (o.idOrdine ? 'ACQUISTO_MATERIALE' : 'ISCRIZIONE_SOCIETA');
    let genitori = normalizeGenitoriOpts(o.genitori || []);
    let atletaDati = o.atletaDati || (o.idAtleta && o.idAtleta !== 'ESTERNO' && o.nomeAtleta ? {
      nomeCompleto: o.nomeAtleta,
      codiceFiscale: o.cfAtleta || '',
      indirizzoCompleto: o.indirizzoAtleta || '',
      email: o.emailAtleta || '',
      minorenne: Boolean(o.minorenne)
    } : null);

    const hasAthleteRef = Boolean(o.idAtleta && o.idAtleta !== 'ESTERNO');

    const bodyHtml = `
      <div class="grid cols-2">
        <div style="grid-column:1 / -1;">
          <label class="label-sm">Tipologia ricevuta (testo e normativa automatici) *</label>
          <select class="select select-sm" id="pTipoRic">
            ${Object.keys(TIPI_RIC_UI).map((k) => `<option value="${k}" ${k === tipoInit ? 'selected' : ''}>${U.esc(TIPI_RIC_UI[k].label)}</option>`).join('')}
          </select>
          <div id="pNormaBox" class="alert alert-info mt-8" style="font-size:12px;">${U.esc(TIPI_RIC_UI[tipoInit].norma)}</div>
        </div>
        <div>
          <label class="label-sm">Data pagamento</label>
          <input type="date" class="input input-sm" id="pData" value="${U.todayIsoLocal()}">
        </div>
        <div>
          <label class="label-sm">Data emissione ricevuta</label>
          <input type="date" class="input input-sm" id="pDataEmissione" value="${U.todayIsoLocal()}">
        </div>
        <div class="muted" style="grid-column:1 / -1;font-size:11px;margin-top:-6px;">La data di emissione resta impostata ad oggi finché non la modifichi manualmente (entrambe le date sono liberamente retrodatabili).</div>
        <div>
          <label class="label-sm">Importo pagato (€) *</label>
          <input type="number" step="0.01" min="0.01" class="input input-sm" id="pImporto" value="${o.importoSuggerito ? Number(o.importoSuggerito).toFixed(2) : ''}" placeholder="es. 250.00">
        </div>
        <div>
          <label class="label-sm">Metodo di pagamento</label>
          <select class="select select-sm" id="pMetodo">
            <option value="BONIFICO">Bonifico bancario</option>
            <option value="POS">POS / Carta</option>
            <option value="SATISPAY">Satispay</option>
            <option value="ASSEGNO">Assegno bancario</option>
            <option value="CONTANTI">Contanti (non tracciabile)</option>
          </select>
        </div>
        <div id="pGenWrap" class="${hasAthleteRef ? '' : 'hidden'}" style="grid-column:1 / -1;">
          <label class="label-sm">Intestatario rapido (scegli genitore / atleta / altro)</label>
          <select class="select select-sm" id="pGenSelect"></select>
        </div>
        <div>
          <label class="label-sm">Email per invio ricevuta (opz.)</label>
          <input type="email" class="input input-sm" id="pEmail" value="${U.esc(o.email || '')}">
        </div>
        <div>
          <label class="label-sm">Codice Fiscale / P.IVA intestatario</label>
          <input class="input input-sm" id="pCf" value="${U.esc(o.cfIntestatario || '')}" maxlength="16" style="text-transform:uppercase;">
        </div>
        <div style="grid-column:1 / -1;">
          <label class="label-sm">Intestatario ricevuta (Genitore, Atleta o Esterno/Azienda) *</label>
          <input class="input input-sm" id="pIntest" value="${U.esc(o.intestatario || '')}" style="text-transform:uppercase;">
        </div>
        <div style="grid-column:1 / -1;">
          <label class="label-sm">Indirizzo intestatario</label>
          <input class="input input-sm" id="pIndirizzo" value="${U.esc(o.indirizzoIntestatario || '')}" style="text-transform:uppercase;">
        </div>
        <div style="grid-column:1 / -1;">
          <label class="label-sm">Causale (es. nome torneo, articolo o rata)</label>
          <input class="input input-sm" id="pCausale" value="${U.esc(o.causale || TIPI_RIC_UI[tipoInit].causaleDefault(stag))}">
        </div>
      </div>
      <div id="pResultBox" class="mt-12 hidden"></div>
    `;

    const footerHtml = `
      <button type="button" class="btn btn-secondary btn-sm" id="pCancelBtn">Chiudi</button>
      <button type="button" class="btn btn-primary btn-sm" id="pSaveBtn">Registra e Genera PDF</button>
    `;

    const modal = U.openModal({
      title: 'Registra Pagamento & Ricevuta PDF',
      subtitle: o.nomeAtleta ? `Riferimento: ${o.nomeAtleta}` : 'Emissione ricevuta PDF + aggiornamento automatico Tesoreria',
      bodyHtml, footerHtml, wide: true
    });
    if (!modal) return;

    let currentEntries = [];
    function refreshParentSelector(autoApplyIfDefault) {
      const wrap = U.$('pGenWrap');
      const sel = U.$('pGenSelect');
      if (!wrap || !sel) return;
      const res = buildIntestatarioEntries(genitori, atletaDati, U.$('pIntest').value);
      currentEntries = res.entries;
      if (!currentEntries.length) {
        wrap.classList.add('hidden');
        return;
      }
      wrap.classList.remove('hidden');
      sel.innerHTML = currentEntries.map((e) => `<option value="${U.esc(e.key)}" ${e.key === res.matchedKey ? 'selected' : ''}>${U.esc(e.label)}</option>`).join('') +
        `<option value="CUSTOM" ${!res.matchedKey ? 'selected' : ''}>Altro / Esterno / Azienda (compila a mano)</option>`;
      if (autoApplyIfDefault && !res.matchedKey && o.idOrdine && genitori.length > 0 && (!atletaDati || atletaDati.minorenne)) {
        const g0 = currentEntries[0];
        sel.value = g0.key;
        U.$('pIntest').value = g0.nomeCompleto;
        U.$('pCf').value = g0.codiceFiscale;
        U.$('pIndirizzo').value = g0.indirizzoCompleto;
        U.$('pEmail').value = g0.email;
      }
    }

    U.$('pGenSelect').addEventListener('change', () => {
      const key = U.$('pGenSelect').value;
      if (key === 'CUSTOM') return;
      const hit = currentEntries.find((e) => e.key === key);
      if (!hit) return;
      U.$('pIntest').value = hit.nomeCompleto;
      U.$('pCf').value = hit.codiceFiscale;
      U.$('pIndirizzo').value = hit.indirizzoCompleto;
      U.$('pEmail').value = hit.email;
    });

    refreshParentSelector(Boolean(o.idOrdine));
    if (hasAthleteRef && !genitori.length && ctx.mode === 'LIVE') {
      fetchContattiAtletaLive(o.idAtleta, ctx).then((res) => {
        if (!res || !U.$('pGenSelect')) return;
        genitori = res.genitori || [];
        atletaDati = res.atletaDati || atletaDati;
        refreshParentSelector(Boolean(o.idOrdine));
      });
    }

    function syncTipoRicevutaUi() {
      const t = U.$('pTipoRic').value;
      const cfg = TIPI_RIC_UI[t] || TIPI_RIC_UI.ISCRIZIONE_SOCIETA;
      const nBox = U.$('pNormaBox');
      if (t === 'EROGAZIONE_LIBERALE') {
        nBox.className = 'alert alert-warn mt-8';
        nBox.style.fontSize = '12px';
        nBox.innerHTML = o.idOrdine
          ? `${U.esc(cfg.norma)}<br><strong>Modalità Materiale → Erogazione Liberale:</strong> l'ordine risulterà comunque <strong>SALDATO</strong>, in Tesoreria l'entrata andrà sotto <strong>EROGAZIONI</strong> e sul PDF non compariranno riferimenti ad articoli o atleta.`
          : U.esc(cfg.norma);
        U.$('pCausale').value = cfg.causaleDefault(stag);
        if (U.$('pMetodo').value === 'CONTANTI') {
          U.$('pMetodo').value = 'BONIFICO';
          U.toast('Metodo impostato su Bonifico (obbligo tracciabilità per Erogazione Liberale).');
        }
      } else {
        nBox.className = 'alert alert-info mt-8';
        nBox.style.fontSize = '12px';
        nBox.textContent = cfg.norma;
        if (t === 'ACQUISTO_MATERIALE' && o.causale) U.$('pCausale').value = o.causale;
        else if (!o.causale || U.$('pCausale').value.indexOf('Erogazione liberale') === 0) U.$('pCausale').value = cfg.causaleDefault(stag);
      }
    }
    U.$('pTipoRic').addEventListener('change', syncTipoRicevutaUi);
    syncTipoRicevutaUi();

    U.$('pCancelBtn').addEventListener('click', modal.close);
    U.$('pSaveBtn').addEventListener('click', async () => {
      const imp = parseFloat(U.$('pImporto').value);
      const intest = U.$('pIntest').value.trim().toUpperCase();
      const tipo = U.$('pTipoRic').value;
      const met = U.$('pMetodo').value;
      if (!imp || imp <= 0) { U.toast('Inserisci un importo valido.'); return; }
      if (!intest) { U.toast('Inserisci l\'intestatario della ricevuta.'); return; }
      if (tipo === 'EROGAZIONE_LIBERALE' && met === 'CONTANTI') {
        U.toast('Per le Erogazioni Liberali è obbligatorio un mezzo tracciabile (no contanti).'); return;
      }

      const btn = U.$('pSaveBtn');
      btn.disabled = true; btn.textContent = 'Generazione PDF...';

      if (ctx.mode !== 'LIVE') {
        U.toast('Pagamento simulato (anteprima locale).');
        modal.close();
        if (onSaved) onSaved();
        return;
      }

      const res = await window.AS_API.callApi('pagamenti.registraSingolo', {
        idAtleta: o.idAtleta || '',
        idIscrizione: o.idIscrizione || '',
        idOrdine: o.idOrdine || '',
        tipoRicevuta: tipo,
        dataPagamento: U.$('pData').value,
        dataEmissione: U.$('pDataEmissione').value,
        importoPagato: imp,
        metodoPagamento: met,
        intestatario: intest,
        cfIntestatario: U.$('pCf').value.trim().toUpperCase(),
        indirizzoIntestatario: U.$('pIndirizzo').value.trim().toUpperCase(),
        causale: U.$('pCausale').value.trim()
      }, { timeoutMs: 45000 });

      btn.disabled = false; btn.textContent = 'Registra e Genera PDF';
      if (!res.ok) { U.toast(res.error || 'Errore registrazione pagamento.'); return; }

      U.toast(res.message || 'Ricevuta generata.');
      const d = res.data || {};
      const box = U.$('pResultBox');
      const emailVal = U.$('pEmail').value.trim();
      box.className = 'alert alert-ok mt-12';
      box.innerHTML = `
        <div><strong>Ricevuta ${U.esc(d.numeroRicevuta)} generata!</strong></div>
        <div class="muted" style="font-size:11.5px;margin-top:4px;">Inviando via email la ricevuta viene segnata automaticamente come <strong>Inviata</strong>.</div>
        <div class="flex gap-8 mt-8" style="flex-wrap:wrap;">
          ${d.linkPdf ? `<a href="${U.esc(d.linkPdf)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Apri PDF su Drive</a>` : ''}
          ${d.idPagamento ? `<button type="button" class="btn btn-secondary btn-sm" id="pSendMailBtn">Invia / Copia via Email</button>` : ''}
          ${d.idPagamento ? `<button type="button" class="btn btn-secondary btn-sm" id="pMarkSentBtn" title="Usare solo per consegna a mano o WhatsApp senza inviare email">Consegnata a mano / WA</button>` : ''}
        </div>
      `;
      btn.classList.add('hidden');
      if (onSaved) onSaved();

      const smBtn = U.$('pSendMailBtn');
      if (smBtn) smBtn.addEventListener('click', () => {
        openInviaRicevutaEmailModal({
          idPagamento: d.idPagamento,
          idAtleta: o.idAtleta || '',
          numeroRicevuta: d.numeroRicevuta,
          intestatario: intest,
          linkPdf: d.linkPdf || '',
          email: emailVal,
          genitori,
          atletaDati
        }, ctx, onSaved);
      });

      const msBtn = U.$('pMarkSentBtn');
      if (msBtn) msBtn.addEventListener('click', async () => {
        const r2 = await window.AS_API.callApi('pagamenti.segnaInviata', { idPagamento: d.idPagamento });
        U.toast(r2.ok ? r2.message : r2.error);
        if (r2.ok) {
          msBtn.disabled = true;
          msBtn.textContent = '✓ Consegnata';
          if (onSaved) onSaved();
        }
      });
    });
  }

  // =========================================================================
  // MODALE MODIFICA / RETRODATAZIONE RICEVUTA + STORNO PAGAMENTO
  // =========================================================================
  function openModificaRicevutaModal(pag, ctx, onSaved) {
    if (!pag || !pag.idPagamento) { U.toast('Ricevuta non trovata.'); return; }
    const dataPagInit = pag.dataPagamento || U.todayIsoLocal();
    const dataEmisInit = pag.dataEmissione || dataPagInit;
    const metInit = pag.metodoPagamento || 'BONIFICO';
    const isErog = pag.tipoRicevuta === 'EROGAZIONE_LIBERALE';
    let genitori = normalizeGenitoriOpts(pag.genitori || []);
    let atletaDati = pag.atletaDati || null;
    let selectedEmail = String(pag.email || '');
    const hasAthleteRef = Boolean(pag.idAtleta && pag.idAtleta !== 'ESTERNO');

    const bodyHtml = `
      <div class="alert alert-info mb-12" style="font-size:12px;">
        Modifica la ricevuta <strong>${U.esc(pag.numeroRicevuta || '')}</strong> (genera una nuova versione PDF su Drive e aggiorna automaticamente data e metodo in Tesoreria). Puoi inserire anche date di mesi fa per retrodatarla.
      </div>
      <div class="grid cols-2">
        <div>
          <label class="label-sm">Data pagamento (retrodatabile)</label>
          <input type="date" class="input input-sm" id="mrDataPag" value="${U.esc(dataPagInit)}">
        </div>
        <div>
          <label class="label-sm">Data emissione ricevuta (retrodatabile)</label>
          <input type="date" class="input input-sm" id="mrDataEmis" value="${U.esc(dataEmisInit)}">
        </div>
        <div>
          <label class="label-sm">Metodo di pagamento</label>
          <select class="select select-sm" id="mrMetodo">
            ${[['BONIFICO','Bonifico bancario'],['POS','POS / Carta'],['SATISPAY','Satispay'],['ASSEGNO','Assegno bancario'],['CONTANTI','Contanti (non tracciabile)']]
              .map(([k, l]) => `<option value="${k}" ${metInit === k ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="label-sm">Codice Fiscale / P.IVA</label>
          <input class="input input-sm" id="mrCf" value="${U.esc(pag.cfIntestatario || '')}" maxlength="16" style="text-transform:uppercase;">
        </div>
        <div id="mrGenWrap" class="${hasAthleteRef ? '' : 'hidden'}" style="grid-column:1 / -1;">
          <label class="label-sm">Cambia intestatario rapido (genitore / atleta / altro)</label>
          <select class="select select-sm" id="mrGenSelect"></select>
        </div>
        <div style="grid-column:1 / -1;">
          <label class="label-sm">Intestatario ricevuta *</label>
          <input class="input input-sm" id="mrIntest" value="${U.esc(pag.intestatario || '')}" style="text-transform:uppercase;">
        </div>
        <div style="grid-column:1 / -1;">
          <label class="label-sm">Indirizzo intestatario</label>
          <input class="input input-sm" id="mrInd" value="${U.esc(pag.indirizzoIntestatario || '')}" style="text-transform:uppercase;">
        </div>
        <div style="grid-column:1 / -1;">
          <label class="label-sm">Causale</label>
          <input class="input input-sm" id="mrCausale" value="${U.esc(pag.causale || '')}">
        </div>
      </div>
      <div id="mrResultBox" class="mt-12 hidden"></div>
    `;

    const modal = U.openModal({
      title: `Modifica / Retrodata ${pag.numeroRicevuta || 'Ricevuta'}`,
      subtitle: isErog ? 'Erogazione liberale — obbligo mezzo tracciabile' : 'Rigenerazione PDF + aggiornamento Tesoreria',
      bodyHtml,
      footerHtml: '<button type="button" class="btn btn-secondary btn-sm" id="mrCancelBtn">Chiudi</button><button type="button" class="btn btn-primary btn-sm" id="mrSaveBtn">Rigenera PDF aggiornato</button>',
      wide: true
    });
    if (!modal) return;

    let currentEntries = [];
    function refreshMrSelector() {
      const wrap = U.$('mrGenWrap');
      const sel = U.$('mrGenSelect');
      if (!wrap || !sel) return;
      const res = buildIntestatarioEntries(genitori, atletaDati, U.$('mrIntest').value);
      currentEntries = res.entries;
      if (!currentEntries.length) {
        wrap.classList.add('hidden');
        return;
      }
      wrap.classList.remove('hidden');
      sel.innerHTML = currentEntries.map((e) => `<option value="${U.esc(e.key)}" ${e.key === res.matchedKey ? 'selected' : ''}>${U.esc(e.label)}</option>`).join('') +
        `<option value="CUSTOM" ${!res.matchedKey ? 'selected' : ''}>Altro / Esterno / Azienda (compila a mano)</option>`;
    }

    U.$('mrGenSelect').addEventListener('change', () => {
      const key = U.$('mrGenSelect').value;
      if (key === 'CUSTOM') return;
      const hit = currentEntries.find((e) => e.key === key);
      if (!hit) return;
      U.$('mrIntest').value = hit.nomeCompleto;
      U.$('mrCf').value = hit.codiceFiscale;
      U.$('mrInd').value = hit.indirizzoCompleto;
      selectedEmail = hit.email || '';
    });

    refreshMrSelector();
    if (hasAthleteRef && !genitori.length && ctx.mode === 'LIVE') {
      fetchContattiAtletaLive(pag.idAtleta, ctx).then((res) => {
        if (!res || !U.$('mrGenSelect')) return;
        genitori = res.genitori || [];
        atletaDati = res.atletaDati || atletaDati;
        refreshMrSelector();
      });
    }

    U.$('mrCancelBtn').addEventListener('click', modal.close);
    U.$('mrSaveBtn').addEventListener('click', async () => {
      const met = U.$('mrMetodo').value;
      const intest = U.$('mrIntest').value.trim().toUpperCase();
      if (!intest) { U.toast('Inserisci l\'intestatario.'); return; }
      if (isErog && met === 'CONTANTI') { U.toast('Per le Erogazioni Liberali è obbligatorio un metodo tracciabile.'); return; }

      const btn = U.$('mrSaveBtn');
      btn.disabled = true; btn.textContent = 'Rigenerazione PDF...';
      const r = await window.AS_API.callApi('pagamenti.modificaRicevuta', {
        idPagamento: pag.idPagamento,
        dataPagamento: U.$('mrDataPag').value,
        dataEmissione: U.$('mrDataEmis').value,
        metodoPagamento: met,
        intestatario: intest,
        cfIntestatario: U.$('mrCf').value.trim().toUpperCase(),
        indirizzoIntestatario: U.$('mrInd').value.trim().toUpperCase(),
        causale: U.$('mrCausale').value.trim()
      }, { timeoutMs: 45000 });
      btn.disabled = false; btn.textContent = 'Rigenera PDF aggiornato';
      if (!r.ok) { U.toast(r.error || 'Errore aggiornamento ricevuta.'); return; }

      U.toast(r.message || 'Ricevuta aggiornata.');
      const d = r.data || {};
      const box = U.$('mrResultBox');
      box.className = 'alert alert-ok mt-12';
      box.innerHTML = `
        <div><strong>Ricevuta ${U.esc(d.numeroRicevuta || pag.numeroRicevuta)} aggiornata (v${d.versione || 2})!</strong></div>
        <div class="flex gap-8 mt-8" style="flex-wrap:wrap;">
          ${d.linkPdf ? `<a href="${U.esc(d.linkPdf)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Apri nuovo PDF su Drive</a>` : ''}
          <button type="button" class="btn btn-secondary btn-sm" id="mrSendMailBtn">Invia / Copia via Email</button>
        </div>
      `;
      btn.classList.add('hidden');
      if (onSaved) onSaved();

      const sm = U.$('mrSendMailBtn');
      if (sm) sm.addEventListener('click', () => {
        openInviaRicevutaEmailModal({
          idPagamento: pag.idPagamento,
          idAtleta: pag.idAtleta || '',
          numeroRicevuta: d.numeroRicevuta || pag.numeroRicevuta,
          intestatario: intest,
          linkPdf: d.linkPdf || pag.linkPdf || '',
          email: selectedEmail,
          genitori,
          atletaDati
        }, ctx, onSaved);
      });
    });
  }

  async function triggerStornoPagamento(idPagamento, numeroRicevuta, ctx, onDone) {
    if (!isDirezione(ctx)) { U.toast('Solo la Direzione può stornare/annullare una ricevuta.'); return; }
    const motivo = await U.promptModal({
      title: `Storna / Annulla ${numeroRicevuta || 'Ricevuta'}`,
      message: 'L\'iscrizione o l\'ordine tornerà subito "da pagare" e potrai emettere una nuova ricevuta.',
      label: 'Motivo dello storno (obbligatorio)',
      placeholder: 'es. Errore importo / intestatario',
      confirmText: 'Storna Ricevuta',
      danger: true
    });
    if (!motivo || !motivo.trim()) return;
    const r = await window.AS_API.callApi('pagamenti.annulla', { idPagamento, motivo: motivo.trim() });
    U.toast(r.ok ? r.message : r.error);
    if (r.ok && onDone) onDone();
  }

  async function openSchedaRicevuteOrdineModal(ord, ctx, onChanged) {
    const idLookup = ord.isEsterno ? 'ESTERNO' : ord.idAtleta;
    const m = U.openModal({
      title: `Ricevute ordine · ${ord.nomeAtleta}`,
      subtitle: `${ord.descrizione} (x${ord.quantita})`,
      bodyHtml: '<div id="ordRicList"><div class="muted" style="font-size:12.5px;">Caricamento ricevute...</div></div>',
      footerHtml: ord.residuoFamiglia > 0
        ? '<button type="button" class="btn btn-primary btn-sm" id="ordRicNewPagBtn">+ Incassa residuo</button>'
        : '',
      wide: true
    });
    if (!m) return;

    const bNew = U.$('ordRicNewPagBtn');
    if (bNew) bNew.addEventListener('click', () => {
      m.close();
      const gOrd = normalizeGenitoriOpts(ord.genitoriContatti || []);
      const g0 = gOrd[0] || null;
      openRegistraPagamentoModal({
        idAtleta: ord.idAtleta, idOrdine: ord.idOrdine, nomeAtleta: ord.nomeAtleta,
        tipoRicevuta: 'ACQUISTO_MATERIALE',
        intestatario: ord.minorenne && g0 ? g0.nomeCompleto : ord.nomeAtleta,
        cfIntestatario: ord.minorenne && g0 ? g0.codiceFiscale : (ord.cfAtleta || ''),
        indirizzoIntestatario: ord.minorenne && g0 ? g0.indirizzoCompleto : (ord.indirizzoAtleta || ''),
        email: ord.minorenne && g0 ? g0.email : (ord.email || ''),
        genitori: gOrd,
        atletaDati: !ord.isEsterno ? { nomeCompleto: ord.nomeAtleta, codiceFiscale: ord.cfAtleta || '', indirizzoCompleto: ord.indirizzoAtleta || '', email: ord.emailAtleta || '', minorenne: Boolean(ord.minorenne) } : null,
        importoSuggerito: ord.residuoFamiglia,
        causale: `Materiale sportivo: ${ord.descrizione} (x${ord.quantita})`
      }, ctx, onChanged);
    });

    const pRes = await window.AS_API.callApi('pagamenti.listAtleta', { idAtleta: idLookup });
    const box = U.$('ordRicList');
    if (!box) return;
    const allRows = (pRes.ok && pRes.data && pRes.data.pagamenti) || [];
    const rows = allRows.filter((p) => p.idOrdine === ord.idOrdine);
    if (!rows.length) {
      box.innerHTML = '<div class="muted" style="font-size:12.5px;">Nessuna ricevuta collegata a questo ordine.</div>';
      return;
    }
    box.innerHTML = rows.map((p) => `
      <div class="row-item mt-8" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;${p.stato === 'ANNULLATO' ? 'opacity:.6;' : ''}">
        <div>
          <strong class="mono">${U.esc(p.numeroRicevuta)}</strong>
          <span class="badge ${p.stato === 'ANNULLATO' ? 'badge-err' : 'badge-ok'}" style="margin-left:4px;">${U.esc(p.stato)}</span>
          ${p.tipoRicevuta === 'EROGAZIONE_LIBERALE' ? ' <span class="badge badge-warn">Erog. Lib.</span>' : ''}
          <div class="muted" style="font-size:11px;">
            Pag: ${U.fmtDataIta(p.dataPagamento)}${p.dataEmissione && p.dataEmissione !== p.dataPagamento ? ' · Emis: ' + U.fmtDataIta(p.dataEmissione) : ''} · ${U.euro(p.importoPagato)} · ${U.esc(p.metodoPagamento)}
          </div>
        </div>
        <div class="flex gap-8" style="flex-wrap:wrap;">
          ${p.linkPdf ? `<a href="${U.esc(p.linkPdf)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">PDF</a>` : ''}
          ${p.stato !== 'ANNULLATO' ? `<button type="button" class="btn btn-secondary btn-sm" data-or-mod="${U.esc(p.idPagamento)}">Modifica / Data</button>` : ''}
          ${p.stato !== 'ANNULLATO' ? `<button type="button" class="btn btn-secondary btn-sm" data-or-mail="${U.esc(p.idPagamento)}">Invia / Copia</button>` : ''}
          ${p.stato !== 'ANNULLATO' && isDirezione(ctx) ? `<button type="button" class="btn btn-danger btn-sm" data-or-storno="${U.esc(p.idPagamento)}" data-or-num="${U.esc(p.numeroRicevuta)}">Storna</button>` : ''}
        </div>
      </div>`).join('');

    box.querySelectorAll('[data-or-mod]').forEach((btn) => btn.addEventListener('click', () => {
      const p = rows.find((x) => x.idPagamento === btn.dataset.orMod);
      if (!p) return;
      m.close();
      openModificaRicevutaModal(Object.assign({}, p, {
        email: ord.email || '',
        genitori: ord.genitoriContatti || [],
        atletaDati: !ord.isEsterno ? { nomeCompleto: ord.nomeAtleta, codiceFiscale: ord.cfAtleta || '', indirizzoCompleto: ord.indirizzoAtleta || '', email: ord.emailAtleta || '', minorenne: Boolean(ord.minorenne) } : null
      }), ctx, onChanged);
    }));
    box.querySelectorAll('[data-or-mail]').forEach((btn) => btn.addEventListener('click', () => {
      const p = rows.find((x) => x.idPagamento === btn.dataset.orMail);
      if (!p) return;
      openInviaRicevutaEmailModal(Object.assign({}, p, {
        email: ord.email || '',
        genitori: ord.genitoriContatti || [],
        atletaDati: !ord.isEsterno ? { nomeCompleto: ord.nomeAtleta, codiceFiscale: ord.cfAtleta || '', indirizzoCompleto: ord.indirizzoAtleta || '', email: ord.emailAtleta || '', minorenne: Boolean(ord.minorenne) } : null
      }), ctx, onChanged);
    }));
    box.querySelectorAll('[data-or-storno]').forEach((btn) => btn.addEventListener('click', () => {
      triggerStornoPagamento(btn.dataset.orStorno, btn.dataset.orNum, ctx, () => { m.close(); if (onChanged) onChanged(); });
    }));
  }

  function openChecklistKitModal(ord, ctx, onSaved) {
    const items = Array.isArray(ord.articoliInclusi) ? ord.articoliInclusi : [];
    if (!items.length) { U.toast('Questo articolo non ha una lista pezzi interna.'); return; }
    const doneSet = new Set((ord.pezziConsegnati || []).map((x) => String(x).toUpperCase()));

    const bodyHtml = `
      <div class="flex between mb-12" style="align-items:center;flex-wrap:wrap;gap:8px;">
        <span class="muted" style="font-size:12px;">Spunta i capi già consegnati a <strong>${U.esc(ord.nomeAtleta)}</strong></span>
        <button type="button" class="btn btn-secondary btn-sm" id="chkAllKitBtn">Seleziona tutti (${items.length})</button>
      </div>
      <div class="grid" style="gap:7px;" id="chkKitList">
        ${items.map((nome, idx) => `
          <label class="toggle-pill" style="width:100%;justify-content:flex-start;padding:9px 12px;">
            <input type="checkbox" class="chk-kit-item" value="${U.esc(nome)}" ${doneSet.has(String(nome).toUpperCase()) ? 'checked' : ''}>
            <span style="font-weight:700;">${idx + 1}. ${U.esc(nome)}</span>
          </label>`).join('')}
      </div>
      <div class="mt-12">
        <label class="toggle-pill" style="width:100%;">
          <input type="checkbox" id="chkCloseOrd" checked>
          <span>Se tutti i pezzi sono spuntati, imposta automaticamente l'ordine su <strong>CONSEGNATO</strong></span>
        </label>
      </div>
    `;

    const m = U.openModal({
      title: `Checklist Kit · ${ord.nomeAtleta}`,
      subtitle: `${ord.descrizione} · Taglia ${ord.taglie || '—'}`,
      bodyHtml,
      footerHtml: '<button type="button" class="btn btn-secondary btn-sm" id="chkCancelBtn">Chiudi</button><button type="button" class="btn btn-primary btn-sm" id="chkSaveBtn">Salva Checklist</button>'
    });
    if (!m) return;

    U.$('chkCancelBtn').addEventListener('click', m.close);
    U.$('chkAllKitBtn').addEventListener('click', () => {
      m.body.querySelectorAll('.chk-kit-item').forEach((c) => { c.checked = true; });
    });
    U.$('chkSaveBtn').addEventListener('click', async () => {
      const checked = Array.from(m.body.querySelectorAll('.chk-kit-item:checked')).map((c) => c.value);
      const allDone = checked.length === items.length && U.$('chkCloseOrd').checked;
      const btn = U.$('chkSaveBtn');
      btn.disabled = true; btn.textContent = 'Salvataggio...';
      const r = await window.AS_API.callApi('ordiniMateriale.updateChecklist', {
        idOrdine: ord.idOrdine,
        pezziConsegnati: checked,
        segnaConsegnato: allDone
      });
      btn.disabled = false; btn.textContent = 'Salva Checklist';
      U.toast(r.ok ? r.message : r.error);
      if (r.ok) { m.close(); if (onSaved) onSaved(); }
    });
  }

  // =========================================================================
  // VISTA: ABBIGLIAMENTO / MATERIALE (SOCI + ESTERNI) & LISTINO
  // =========================================================================
  async function renderMateriale(root, ctx) {
    let ordini = [], listino = [], atleti = [], inventario = [];
    if (ctx.mode === 'LIVE') {
      const [oRes, lRes, aRes, invRes] = await Promise.all([
        window.AS_API.callApi('ordiniMateriale.list', {}),
        window.AS_API.callApi('listino.list', {}),
        window.AS_API.callApi('atleti.list', {}),
        window.AS_API.callApi('fase5.inventarioList', {})
      ]);
      if (!oRes.ok) { root.innerHTML = `<div class="alert alert-err">${U.esc(oRes.error)}</div>`; return; }
      ordini = (oRes.data && oRes.data.ordini) || [];
      listino = (lRes.ok && lRes.data && lRes.data.listino) || [];
      atleti = (aRes.ok && aRes.data && aRes.data.atleti) || [];
      inventario = (invRes && invRes.ok && invRes.data && invRes.data.inventario) || [];
    } else {
      listino = [{ idVoce: 'KIT-000001', nomeVoce: 'KIT START ABBIGLIAMENTO COMPLETO', prezzoVendita: 120, gratuitoPrimaSquadra: true }];
    }

    let tab = 'ordini';
    let filtroOrd = (ctx.navOpts && ctx.navOpts.filtroOrd) || 'TUTTI';

    function draw() {
      const daCons = ordini.filter((o) => o.statoOrdine !== 'CONSEGNATO' && o.statoOrdine !== 'ANNULLATO').length;
      const daPag = ordini.filter((o) => o.residuoFamiglia > 0 && o.statoOrdine !== 'ANNULLATO').length;
      const inStampa = ordini.filter((o) => o.statoOrdine === 'IN_STAMPA').length;

      root.innerHTML = `
        <div class="subtabs">
          <button type="button" class="subtab ${tab === 'ordini' ? 'active' : ''}" data-mt="ordini">Ordini (${ordini.length})</button>
          <button type="button" class="subtab ${tab === 'listino' ? 'active' : ''}" data-mt="listino">Listino (${listino.length})</button>
          <button type="button" class="subtab ${tab === 'inventario' ? 'active' : ''}" data-mt="inventario">Inventario Campo (${inventario.length})</button>
        </div>
        <div id="matTabRoot"></div>
      `;
      root.querySelectorAll('[data-mt]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.mt; draw(); }));

      const pane = U.$('matTabRoot');
      if (tab === 'ordini') {
        const filtrati = ordini.filter((o) => {
          if (filtroOrd === 'DA_CONSEGNARE') return o.statoOrdine !== 'CONSEGNATO' && o.statoOrdine !== 'ANNULLATO';
          if (filtroOrd === 'IN_STAMPA') return o.statoOrdine === 'IN_STAMPA';
          if (filtroOrd === 'DA_PAGARE') return o.residuoFamiglia > 0 && o.statoOrdine !== 'ANNULLATO';
          if (filtroOrd === 'CONSEGNATI') return o.statoOrdine === 'CONSEGNATO';
          if (filtroOrd === 'ESTERNI') return o.isEsterno;
          return true;
        });

        pane.innerHTML = `
          <div class="card">
            <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
              <div>
                <h2 class="card-title" style="margin:0;">Ordini Materiale (Soci + Esterni)</h2>
                <div class="muted" style="font-size:12px;">${daCons} da consegnare · ${daPag} da incassare</div>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="btnNewOrdine">+ Nuovo Ordine</button>
            </div>
            <div class="chip-row mt-8">
              ${[['TUTTI','Tutti'],['DA_CONSEGNARE',`Da consegnare (${daCons})`],['IN_STAMPA',`In stampa (${inStampa})`],['DA_PAGARE',`Da pagare (${daPag})`],['CONSEGNATI','Consegnati'],['ESTERNI','Esterni']]
                .map(([k, l]) => `<button type="button" class="chip ${filtroOrd === k ? 'active' : ''}" data-fo="${k}">${l}</button>`).join('')}
            </div>
            <div class="table-wrap mt-12">
              <table class="data-table">
                <thead><tr><th>Acquirente</th><th>Articolo / Taglia</th><th>Stato consegna</th><th>Dovuto / Residuo</th><th>Azioni</th></tr></thead>
                <tbody>
                  ${filtrati.map((o) => `
                    <tr>
                      <td>
                        <strong>${U.esc(o.nomeAtleta)}</strong>
                        ${o.isEsterno ? ' <span class="badge badge-muted">Esterno</span>' : ''}
                        <div class="muted" style="font-size:11px;">${U.esc(o.isEsterno ? (o.telefono || 'Acquirente esterno') : o.categoria)} · ${U.fmtDataIta(o.dataOrdine)}</div>
                      </td>
                      <td>
                        ${U.esc(o.descrizione)} (x${o.quantita})
                        <div class="muted" style="font-size:11px;">Taglia: ${U.esc(o.taglie || '—')}</div>
                        ${Array.isArray(o.articoliInclusi) && o.articoliInclusi.length > 0 && o.statoOrdine !== 'ANNULLATO'
                          ? `<button type="button" class="btn btn-secondary btn-sm mt-4" data-chk-ord="${U.esc(o.idOrdine)}" style="padding:2px 7px;font-size:10.5px;">📦 ${(o.pezziConsegnati || []).length}/${o.articoliInclusi.length} pezzi Kit</button>`
                          : ''}
                      </td>
                      <td>
                        <select class="select select-sm" data-stato-ord="${U.esc(o.idOrdine)}" style="min-width:130px;">
                          ${[['RICHIESTO','RICHIESTO'],['ORDINATO','ORDINATO'],['ARRIVATO','ARRIVATO'],['IN_STAMPA','IN STAMPA / PERS.'],['CONSEGNATO','CONSEGNATO'],['ANNULLATO','ANNULLATO']].map(([s, lbl]) => `<option value="${s}" ${o.statoOrdine === s ? 'selected' : ''}>${lbl}</option>`).join('')}
                        </select>
                      </td>
                      <td class="mono">
                        ${o.gratuitoPrimaSquadra ? '<span class="badge badge-ok">Gratuito 1ª Sq.</span>'
                          : o.borsaSolidaleAttiva && o.importoDovutoFamiglia <= 0 ? '<span class="badge badge-ok">Borsa Solidale</span>'
                          : `<strong>${U.euro(o.importoDovutoFamiglia)}</strong><div class="muted" style="font-size:11px;">Residuo: ${U.euro(o.residuoFamiglia)}</div>`}
                      </td>
                      <td>
                        <div class="flex gap-8" style="flex-wrap:wrap;align-items:center;">
                          ${o.residuoFamiglia > 0 && o.statoOrdine !== 'ANNULLATO'
                            ? `<button type="button" class="btn btn-secondary btn-sm" data-pag-ord="${U.esc(o.idOrdine)}">Incassa</button>`
                            : '<span class="badge badge-ok">Saldato</span>'}
                          ${!o.gratuitoPrimaSquadra && o.statoOrdine !== 'ANNULLATO' && (Number(o.importoPagato || 0) > 0 || o.residuoFamiglia <= 0)
                            ? `<button type="button" class="btn btn-secondary btn-sm" data-ric-ord="${U.esc(o.idOrdine)}">Ricevute</button>`
                            : ''}
                        </div>
                      </td>
                    </tr>`).join('') || '<tr><td colspan="5" class="muted">Nessun ordine trovato.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        `;

        pane.querySelectorAll('[data-fo]').forEach((b) => b.addEventListener('click', () => { filtroOrd = b.dataset.fo; draw(); }));

        U.$('btnNewOrdine').addEventListener('click', () => {
          const voceOptionsHtml = listino.map((m) => `<option value="${U.esc(m.idVoce)}" data-prz="${m.prezzoVendita}">${U.esc(m.nomeVoce)} (${U.euro(m.prezzoVendita)})</option>`).join('');
          const bodyHtml = `
            <div class="grid cols-2">
              <div style="grid-column:1 / -1;">
                <label class="toggle-pill" style="width:100%;">
                  <input type="checkbox" id="oIsEsterno">
                  <span>Acquirente ESTERNO alla società (genitore, tifoso, sponsor...)</span>
                </label>
              </div>
              <div id="oBoxAtleta" style="grid-column:1 / -1;">
                <label class="label-sm">Atleta *</label>
                <select class="select select-sm" id="oAtleta">
                  ${atleti.map((a) => `<option value="${U.esc(a.idAtleta)}">${U.esc(a.nomeCompleto)} (${U.esc(a.categoria || '—')})</option>`).join('')}
                </select>
              </div>
              <div id="oBoxEsterno" class="hidden" style="grid-column:1 / -1;">
                <div class="grid cols-2">
                  <div><label class="label-sm">Nome e Cognome esterno *</label><input class="input input-sm" id="oNomeEst" style="text-transform:uppercase;"></div>
                  <div><label class="label-sm">Telefono esterno</label><input class="input input-sm" id="oTelEst" inputmode="tel"></div>
                </div>
              </div>
              <div style="grid-column:1 / -1;">
                <div class="flex between" style="align-items:center;margin-bottom:6px;">
                  <label class="label-sm" style="margin:0;">Articoli / Kit ordinati *</label>
                  <button type="button" class="btn btn-secondary btn-sm" id="oAddItemBtn">+ Aggiungi articolo</button>
                </div>
                <div id="oItemsList" class="grid" style="gap:8px;"></div>
                <div class="flex between mt-8" style="font-size:13px;padding:8px 10px;background:var(--bg-input);border-radius:8px;">
                  <span class="muted">Totale indicativo articoli:</span>
                  <strong class="mono" id="oTotalePreview" style="color:var(--orange);">0,00 €</strong>
                </div>
              </div>
              <div id="oBoxBorsa" style="grid-column:1 / -1;">
                <label class="toggle-pill"><input type="checkbox" id="oBorsa"><span>Copri con Borsa Solidale Materiale</span></label>
              </div>
            </div>
          `;
          const m = U.openModal({ title: 'Nuovo Ordine Materiale (Multi-articolo)', bodyHtml, footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="oSaveBtn">Salva ordine</button>', wide: true });
          if (!m) return;

          const itemsContainer = U.$('oItemsList');
          function recalcPreview() {
            let tot = 0;
            itemsContainer.querySelectorAll('.o-item-row').forEach((row) => {
              const sel = row.querySelector('.o-voce');
              const opt = sel && sel.options[sel.selectedIndex];
              const prz = opt ? parseFloat(opt.dataset.prz || '0') : 0;
              const qta = Math.max(1, parseInt(row.querySelector('.o-qta').value || '1', 10));
              tot += prz * qta;
            });
            U.$('oTotalePreview').textContent = U.euro(tot);
          }

          function addItemRow() {
            const row = document.createElement('div');
            row.className = 'o-item-row';
            row.style.cssText = 'display:grid;grid-template-columns:1fr 72px 96px 34px;gap:6px;align-items:center;';
            row.innerHTML = `
              <select class="select select-sm o-voce">${voceOptionsHtml}</select>
              <input type="number" min="1" value="1" class="input input-sm o-qta" title="Quantità">
              <input class="input input-sm o-taglia" placeholder="Taglia" style="text-transform:uppercase;">
              <button type="button" class="btn btn-danger btn-sm o-del-row" title="Rimuovi" style="padding:6px 0;">✕</button>
            `;
            row.querySelector('.o-voce').addEventListener('change', recalcPreview);
            row.querySelector('.o-qta').addEventListener('input', recalcPreview);
            row.querySelector('.o-del-row').addEventListener('click', () => {
              if (itemsContainer.querySelectorAll('.o-item-row').length <= 1) {
                U.toast('Deve esserci almeno un articolo.'); return;
              }
              row.remove();
              recalcPreview();
            });
            itemsContainer.appendChild(row);
            recalcPreview();
          }

          addItemRow();
          U.$('oAddItemBtn').addEventListener('click', addItemRow);

          U.$('oIsEsterno').addEventListener('change', () => {
            const ext = U.$('oIsEsterno').checked;
            U.$('oBoxAtleta').classList.toggle('hidden', ext);
            U.$('oBoxEsterno').classList.toggle('hidden', !ext);
            U.$('oBoxBorsa').classList.toggle('hidden', ext);
          });
          U.$('oSaveBtn').addEventListener('click', async () => {
            const items = [];
            itemsContainer.querySelectorAll('.o-item-row').forEach((row) => {
              const idVoce = row.querySelector('.o-voce').value;
              if (idVoce) {
                items.push({
                  idVoce,
                  quantita: Math.max(1, parseInt(row.querySelector('.o-qta').value || '1', 10)),
                  taglia: row.querySelector('.o-taglia').value.trim().toUpperCase()
                });
              }
            });
            if (!items.length) { U.toast('Seleziona almeno un articolo.'); return; }
            if (ctx.mode !== 'LIVE') { U.toast('Ordine simulato.'); m.close(); return; }
            const ext = U.$('oIsEsterno').checked;
            const btn = U.$('oSaveBtn');
            btn.disabled = true; btn.textContent = 'Salvataggio...';
            const r = await window.AS_API.callApi('ordiniMateriale.save', {
              isEsterno: ext,
              idAtleta: ext ? 'ESTERNO' : U.$('oAtleta').value,
              nomeEsterno: ext ? U.$('oNomeEst').value.trim().toUpperCase() : '',
              telEsterno: ext ? U.$('oTelEst').value.trim() : '',
              items,
              borsaSolidaleAttiva: ext ? false : U.$('oBorsa').checked
            });
            btn.disabled = false; btn.textContent = 'Salva ordine';
            U.toast(r.ok ? r.message : r.error);
            if (r.ok) { m.close(); renderMateriale(root, ctx); }
          });
        });

        pane.querySelectorAll('[data-stato-ord]').forEach((sel) => sel.addEventListener('change', async () => {
          if (ctx.mode !== 'LIVE') return;
          const ord = ordini.find((x) => x.idOrdine === sel.dataset.statoOrd);
          const prev = ord ? ord.statoOrdine : '';
          const r = await window.AS_API.callApi('ordiniMateriale.updateStato', { idOrdine: sel.dataset.statoOrd, statoOrdine: sel.value });
          U.toast(r.ok ? r.message : r.error);
          if (ord) {
            if (r.ok) { ord.statoOrdine = sel.value; draw(); }
            else { sel.value = prev; }
          }
        }));

        pane.querySelectorAll('[data-pag-ord]').forEach((b) => b.addEventListener('click', () => {
          const ord = ordini.find((x) => x.idOrdine === b.dataset.pagOrd);
          if (!ord) return;
          const gOrd = normalizeGenitoriOpts(ord.genitoriContatti || []);
          const g0 = gOrd[0] || null;
          openRegistraPagamentoModal({
            idAtleta: ord.idAtleta, idOrdine: ord.idOrdine, nomeAtleta: ord.nomeAtleta,
            tipoRicevuta: 'ACQUISTO_MATERIALE',
            intestatario: ord.minorenne && g0 ? g0.nomeCompleto : ord.nomeAtleta,
            cfIntestatario: ord.minorenne && g0 ? g0.codiceFiscale : (ord.cfAtleta || ''),
            indirizzoIntestatario: ord.minorenne && g0 ? g0.indirizzoCompleto : (ord.indirizzoAtleta || ''),
            email: ord.minorenne && g0 ? g0.email : (ord.email || ''),
            genitori: gOrd,
            atletaDati: !ord.isEsterno ? { nomeCompleto: ord.nomeAtleta, codiceFiscale: ord.cfAtleta || '', indirizzoCompleto: ord.indirizzoAtleta || '', email: ord.emailAtleta || '', minorenne: Boolean(ord.minorenne) } : null,
            importoSuggerito: ord.residuoFamiglia,
            causale: `Materiale sportivo: ${ord.descrizione} (x${ord.quantita})`
          }, ctx, () => renderMateriale(root, ctx));
        }));
        pane.querySelectorAll('[data-ric-ord]').forEach((b) => b.addEventListener('click', () => {
          const ord = ordini.find((x) => x.idOrdine === b.dataset.ricOrd);
          if (!ord) return;
          openSchedaRicevuteOrdineModal(ord, ctx, () => renderMateriale(root, ctx));
        }));
        pane.querySelectorAll('[data-chk-ord]').forEach((b) => b.addEventListener('click', () => {
          const ord = ordini.find((x) => x.idOrdine === b.dataset.chkOrd);
          if (!ord) return;
          openChecklistKitModal(ord, ctx, () => renderMateriale(root, ctx));
        }));
      } else if (tab === 'inventario') {
        const daReint = inventario.filter((x) => x.stato === 'DA_REINTEGRARE').length;
        pane.innerHTML = `
          <div class="card">
            <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
              <div>
                <h2 class="card-title" style="margin:0;">Inventario Materiale Tecnico (Rasai &amp; Arten)</h2>
                <div class="muted" style="font-size:12px;">Palloni, casacche, coni, borse mediche e divise gara · ${daReint} da reintegrare</div>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="btnAddInvItem">+ Aggiungi Materiale</button>
            </div>
            <div class="table-wrap mt-12">
              <table class="data-table">
                <thead><tr><th>Materiale</th><th>Sede / Squadra</th><th>Q.tà</th><th>Stato</th><th>Azioni</th></tr></thead>
                <tbody>
                  ${inventario.map((it) => `
                    <tr>
                      <td><strong>${U.esc(it.articolo)}</strong>${it.note ? `<div class="muted" style="font-size:11px;">${U.esc(it.note)}</div>` : ''}</td>
                      <td><span class="badge badge-muted">${U.esc(it.sede)}</span> <span class="muted" style="font-size:11.5px;">${U.esc(it.squadra)}</span></td>
                      <td class="mono"><strong>${it.quantita}</strong></td>
                      <td><span class="badge ${it.stato === 'DA_REINTEGRARE' ? 'badge-err' : 'badge-ok'}">${it.stato === 'DA_REINTEGRARE' ? 'Da reintegrare' : 'OK'}</span></td>
                      <td>
                        <div class="flex gap-8" style="flex-wrap:wrap;">
                          <button type="button" class="btn btn-secondary btn-sm" data-inv-tog="${U.esc(it.idItem)}">${it.stato === 'DA_REINTEGRARE' ? 'Segna OK' : 'Reintegra'}</button>
                          <button type="button" class="btn btn-danger btn-sm" data-inv-del="${U.esc(it.idItem)}">✕</button>
                        </div>
                      </td>
                    </tr>`).join('') || '<tr><td colspan="5" class="muted">Nessun materiale registrato in inventario.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        `;
        U.$('btnAddInvItem').addEventListener('click', () => {
          const m = U.openModal({
            title: 'Aggiungi Materiale Tecnico',
            bodyHtml: `
              <div class="grid cols-2">
                <div style="grid-column:1/-1;"><label class="label-sm">Articolo *</label><input class="input input-sm" id="invArt" placeholder="es. Palloni n.4 Givova, Casacche fluo, Borsa medica..." style="text-transform:uppercase;"></div>
                <div><label class="label-sm">Sede</label><select class="select select-sm" id="invSede"><option value="RASAI">Campo Rasai</option><option value="ARTEN">Campo Arten</option><option value="SEDE">Sede / Magazzino</option></select></div>
                <div><label class="label-sm">Squadra</label><input class="input input-sm" id="invSq" value="TUTTE" style="text-transform:uppercase;"></div>
                <div><label class="label-sm">Quantità</label><input type="number" min="0" value="10" class="input input-sm" id="invQta"></div>
                <div><label class="label-sm">Stato</label><select class="select select-sm" id="invSt"><option value="OK">OK</option><option value="DA_REINTEGRARE">Da reintegrare</option></select></div>
                <div style="grid-column:1/-1;"><label class="label-sm">Note</label><input class="input input-sm" id="invNote"></div>
              </div>`,
            footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="invSaveBtn">Salva</button>'
          });
          if (!m) return;
          U.$('invSaveBtn').addEventListener('click', async () => {
            const r = await window.AS_API.callApi('fase5.salvaInventario', {
              articolo: U.$('invArt').value.trim(), sede: U.$('invSede').value, squadra: U.$('invSq').value.trim(),
              quantita: parseInt(U.$('invQta').value, 10) || 0, stato: U.$('invSt').value, note: U.$('invNote').value.trim()
            });
            U.toast(r.ok ? r.message : r.error);
            if (r.ok) { m.close(); renderMateriale(root, ctx); }
          });
        });
        pane.querySelectorAll('[data-inv-tog]').forEach((b) => b.addEventListener('click', async () => {
          const it = inventario.find((x) => x.idItem === b.dataset.invTog);
          if (!it) return;
          const nextSt = it.stato === 'DA_REINTEGRARE' ? 'OK' : 'DA_REINTEGRARE';
          const r = await window.AS_API.callApi('fase5.salvaInventario', { idItem: it.idItem, stato: nextSt });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) renderMateriale(root, ctx);
        }));
        pane.querySelectorAll('[data-inv-del]').forEach((b) => b.addEventListener('click', async () => {
          if (!(await U.confirmModal({ title: 'Rimuovi Articolo', message: 'Eliminare questo articolo dall\'inventario campo?', confirmText: 'Elimina', danger: true }))) return;
          const r = await window.AS_API.callApi('fase5.eliminaInventario', { idItem: b.dataset.invDel });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) renderMateriale(root, ctx);
        }));
      } else {
        pane.innerHTML = `
          <div class="card">
            <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
              <h2 class="card-title" style="margin:0;">Listino Materiale ${isDirezione(ctx) ? '(Modificabile — Direzione)' : '(Sola lettura — Segreteria)'}</h2>
              ${isDirezione(ctx) ? '<button type="button" class="btn btn-primary btn-sm" id="btnNewListinoVoce">+ Nuovo Kit / Prodotto</button>' : ''}
            </div>
            <div class="table-wrap mt-8">
              <table class="data-table">
                <thead><tr><th>Articolo / Kit</th><th>Prezzo</th><th>1ª Squadra</th>${isDirezione(ctx) ? '<th>Azione</th>' : ''}</tr></thead>
                <tbody>
                  ${listino.map((m) => `
                    <tr>
                      <td>
                        <strong>${U.esc(m.nomeVoce)}</strong>
                        <div class="muted" style="font-size:11px;">
                          ${U.esc(m.idVoce)} · ${U.esc(m.tipoVoce)}${Array.isArray(m.articoliInclusi) && m.articoliInclusi.length ? ` · <span style="color:#FFA347;">${m.articoliInclusi.length} capi inclusi</span>` : ''}
                        </div>
                      </td>
                      <td class="mono"><strong>${U.euro(m.prezzoVendita)}</strong></td>
                      <td>${m.gratuitoPrimaSquadra ? '<span class="badge badge-ok">Gratuito</span>' : '<span class="muted">A pagamento</span>'}</td>
                      ${isDirezione(ctx) ? `<td><button type="button" class="btn btn-secondary btn-sm" data-edit-prz="${U.esc(m.idVoce)}">Modifica</button></td>` : ''}
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;
        const btnNewVoce = U.$('btnNewListinoVoce');
        if (btnNewVoce) {
          btnNewVoce.addEventListener('click', () => {
            const bodyHtml = `
              <div class="grid cols-2">
                <div>
                  <label class="label-sm">Tipologia *</label>
                  <select class="select select-sm" id="lvTipo">
                    <option value="PRODOTTO">Prodotto singolo (es. Maglietta, Calzini, Felpa)</option>
                    <option value="KIT">Kit completo</option>
                  </select>
                </div>
                <div>
                  <label class="label-sm">Prezzo di vendita (€) *</label>
                  <input type="number" step="0.01" min="0" class="input input-sm" id="lvPrezzo" placeholder="es. 25.00">
                </div>
                <div style="grid-column:1 / -1;">
                  <label class="label-sm">Nome kit o prodotto *</label>
                  <input class="input input-sm" id="lvNome" placeholder="es. FELPA RAPPRESENTANZA ARTEN SEREN" style="text-transform:uppercase;">
                </div>
                <div>
                  <label class="label-sm">Destinatari</label>
                  <select class="select select-sm" id="lvDest">
                    <option value="TUTTI">Tutti (Soci + Esterni)</option>
                    <option value="SETTORE_GIOVANILE">Settore Giovanile</option>
                    <option value="PRIMA_SQUADRA">Prima Squadra</option>
                    <option value="ESTERNI">Esterni / Tifosi</option>
                  </select>
                </div>
                <div style="display:flex;align-items:flex-end;">
                  <label class="toggle-pill" style="width:100%;">
                    <input type="checkbox" id="lvGratuito">
                    <span>Gratuito per 1ª Squadra</span>
                  </label>
                </div>
                <div id="lvKitWrap" class="hidden" style="grid-column:1 / -1;">
                  <label class="label-sm">Capi inclusi nel Kit (uno per riga o separati da virgola — per checklist consegna)</label>
                  <textarea class="input input-sm" id="lvCapi" rows="3" placeholder="es. MAGLIETTA ALLENAMENTO&#10;PANTALONCINO&#10;CALZINI&#10;FELPA&#10;KWAY&#10;BORSONE"></textarea>
                </div>
                <div style="grid-column:1 / -1;">
                  <label class="label-sm">Note (opzionali)</label>
                  <input class="input input-sm" id="lvNote" placeholder="es. Givova nero/arancio fluo">
                </div>
              </div>
            `;
            const m = U.openModal({
              title: 'Nuovo Kit / Prodotto nel Listino',
              subtitle: 'Verrà salvato nel database e sarà subito selezionabile negli ordini',
              bodyHtml,
              footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="lvSaveBtn">Salva nel Listino</button>'
            });
            if (!m) return;
            U.$('lvTipo').addEventListener('change', () => {
              U.$('lvKitWrap').classList.toggle('hidden', U.$('lvTipo').value !== 'KIT');
            });
            U.$('lvSaveBtn').addEventListener('click', async () => {
              const nome = U.$('lvNome').value.trim().toUpperCase();
              const prezzo = parseFloat(String(U.$('lvPrezzo').value).replace(',', '.'));
              if (!nome) { U.toast('Inserisci il nome del kit o prodotto.'); return; }
              if (isNaN(prezzo) || prezzo < 0) { U.toast('Inserisci un prezzo valido.'); return; }
              if (ctx.mode !== 'LIVE') { U.toast('Prodotto aggiunto (anteprima locale).'); m.close(); return; }
              const btn = U.$('lvSaveBtn');
              btn.disabled = true; btn.textContent = 'Salvataggio...';
              const r = await window.AS_API.callApi('listino.updatePrezzo', {
                isNew: true,
                tipoVoce: U.$('lvTipo').value,
                nomeVoce: nome,
                prezzoVendita: prezzo,
                destinatari: U.$('lvDest').value,
                gratuitoPrimaSquadra: U.$('lvGratuito').checked,
                articoliInclusi: U.$('lvTipo').value === 'KIT' ? U.$('lvCapi').value : '',
                note: U.$('lvNote').value.trim()
              });
              btn.disabled = false; btn.textContent = 'Salva nel Listino';
              U.toast(r.ok ? r.message : r.error);
              if (r.ok) { m.close(); renderMateriale(root, ctx); }
            });
          });
        }

        pane.querySelectorAll('[data-edit-prz]').forEach((b) => b.addEventListener('click', () => {
          const item = listino.find((x) => x.idVoce === b.dataset.editPrz);
          if (!item) return;
          const isKit = item.tipoVoce === 'KIT';
          const capiInit = (item.articoliInclusi || []).join('\n');
          const bodyHtml = `
            <div class="grid cols-2">
              <div style="grid-column:1 / -1;">
                <label class="label-sm">Nome articolo / kit *</label>
                <input class="input input-sm" id="edLvNome" value="${U.esc(item.nomeVoce)}" style="text-transform:uppercase;">
              </div>
              <div>
                <label class="label-sm">Prezzo di vendita (€) *</label>
                <input type="number" step="0.01" min="0" class="input input-sm" id="edLvPrezzo" value="${Number(item.prezzoVendita || 0).toFixed(2)}">
              </div>
              <div style="display:flex;align-items:flex-end;">
                <label class="toggle-pill" style="width:100%;">
                  <input type="checkbox" id="edLvGrat" ${item.gratuitoPrimaSquadra ? 'checked' : ''}>
                  <span>Gratuito per 1ª Squadra</span>
                </label>
              </div>
              ${isKit ? `
              <div style="grid-column:1 / -1;">
                <label class="label-sm">Capi inclusi nel Kit (uno per riga — usati nella checklist consegna)</label>
                <textarea class="input input-sm" id="edLvCapi" rows="5" placeholder="MAGLIETTA ALLENAMENTO&#10;PANTALONCINO&#10;CALZINI...">${U.esc(capiInit)}</textarea>
              </div>` : ''}
              <div style="grid-column:1 / -1;">
                <label class="label-sm">Note</label>
                <input class="input input-sm" id="edLvNote" value="${U.esc(item.note || '')}">
              </div>
            </div>
          `;
          const m = U.openModal({
            title: `Modifica ${item.idVoce}`,
            subtitle: item.tipoVoce,
            bodyHtml,
            footerHtml: '<button type="button" class="btn btn-secondary btn-sm" id="edLvCancel">Annulla</button><button type="button" class="btn btn-primary btn-sm" id="edLvSave">Salva modifiche</button>'
          });
          if (!m) return;
          U.$('edLvCancel').addEventListener('click', m.close);
          U.$('edLvSave').addEventListener('click', async () => {
            const prezzo = parseFloat(String(U.$('edLvPrezzo').value).replace(',', '.'));
            if (isNaN(prezzo) || prezzo < 0) { U.toast('Inserisci un prezzo valido.'); return; }
            const btn = U.$('edLvSave');
            btn.disabled = true; btn.textContent = 'Salvataggio...';
            const payload = {
              idVoce: item.idVoce,
              nomeVoce: U.$('edLvNome').value.trim().toUpperCase(),
              prezzoVendita: prezzo,
              gratuitoPrimaSquadra: U.$('edLvGrat').checked,
              note: U.$('edLvNote').value.trim()
            };
            if (isKit && U.$('edLvCapi')) payload.articoliInclusi = U.$('edLvCapi').value;
            const r = await window.AS_API.callApi('listino.updatePrezzo', payload);
            btn.disabled = false; btn.textContent = 'Salva modifiche';
            U.toast(r.ok ? r.message : r.error);
            if (r.ok) { m.close(); renderMateriale(root, ctx); }
          });
        }));
      }
    }
    draw();
  }

  // =========================================================================
  // HELPER GRAFICI PURE SVG/HTML (TEMA DARK NERO/ARANCIONE)
  // =========================================================================
  function renderBarBreakdown(title, items) {
    const maxVal = Math.max(1, ...items.map((x) => x.val));
    const tot = items.reduce((s, x) => s + x.val, 0);
    return `
      <div class="card">
        <h3 class="card-title">${U.esc(title)}</h3>
        <div class="grid mt-8" style="gap:10px;">
          ${items.map((it) => {
            const pct = tot > 0 ? Math.round((it.val / tot) * 100) : 0;
            const w = Math.max(2, Math.round((it.val / maxVal) * 100));
            return `
              <div>
                <div class="flex between" style="font-size:12.5px;margin-bottom:4px;">
                  <span><strong>${U.esc(it.label)}</strong></span>
                  <span class="mono">${U.euro(it.val)} <span class="muted">(${pct}%)</span></span>
                </div>
                <div style="height:9px;background:var(--bg-input);border-radius:999px;overflow:hidden;">
                  <div style="height:100%;width:${it.val > 0 ? w : 0}%;background:${it.color || 'var(--orange)'};border-radius:999px;"></div>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  // =========================================================================
  // VISTA: PAGAMENTI, RICEVUTE & TESORERIA (CON GRAFICI DIREZIONE)
  // =========================================================================
  async function renderEconomia(root, ctx) {
    const isDir = isDirezione(ctx);
    let iscList = [], pagData = { totaleIncassato: 0, pagamenti: [] }, tesData = { entrate: 0, uscite: 0, saldo: 0, movimenti: [] }, analytics = null;

    if (ctx.mode === 'LIVE') {
      const calls = [window.AS_API.callApi('pagamenti.situazioneIscrizioni', {})];
      if (isDir) {
        calls.push(
          window.AS_API.callApi('pagamenti.listGlobaleTotali', {}),
          window.AS_API.callApi('tesoreria.get', {}),
          window.AS_API.callApi('economia.analytics', {})
        );
      }
      const results = await Promise.all(calls);
      if (results[0].ok && results[0].data) iscList = results[0].data.iscrizioni || [];
      if (isDir) {
        if (results[1].ok && results[1].data) pagData = results[1].data;
        if (results[2].ok && results[2].data) tesData = results[2].data;
        if (results[3].ok && results[3].data) analytics = results[3].data;
      }
    }

    let tab = isDir ? 'riepilogo' : 'iscrizioni';
    let filtroIsc = 'TUTTE';

    function draw() {
      const daPagareCnt = iscList.filter((x) => x.residuoFamiglia > 0).length;
      const ricDaInvCnt = iscList.filter((x) => x.idUltimoPagamento && !x.ricevutaInviata).length;

      root.innerHTML = `
        <div class="subtabs">
          ${isDir ? `<button type="button" class="subtab ${tab === 'riepilogo' ? 'active' : ''}" data-et="riepilogo">Riepilogo &amp; Grafici</button>` : ''}
          <button type="button" class="subtab ${tab === 'iscrizioni' ? 'active' : ''}" data-et="iscrizioni">Pagamenti Iscrizioni (${daPagareCnt} da pagare)</button>
          ${isDir ? `<button type="button" class="subtab ${tab === 'ricevute' ? 'active' : ''}" data-et="ricevute">Ricevute emesse (${pagData.pagamenti.length})</button>` : ''}
          ${isDir ? `<button type="button" class="subtab ${tab === 'tesoreria' ? 'active' : ''}" data-et="tesoreria">Tesoreria (${tesData.movimenti.length})</button>` : ''}
        </div>
        <div id="ecoPane"></div>
      `;

      root.querySelectorAll('[data-et]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.et; draw(); }));
      const pane = U.$('ecoPane');

      // --- TAB 1: RIEPILOGO & GRAFICI (SOLO DIREZIONE) ---
      if (tab === 'riepilogo' && isDir) {
        const t = (analytics && analytics.totali) || { entrateTotali: 0, usciteTotali: 0, saldoTesoreria: 0, residuoTotale: 0, residuoIscrizioni: 0, residuoMateriale: 0, borseSolidaliErogate: 0 };
        const pf = (analytics && analytics.perFonte) || {};
        const pm = (analytics && analytics.perMetodo) || {};
        const mesi = (analytics && analytics.perMese) || [];
        const mig = (analytics && analytics.miglioramenti) || {};

        const fonteItems = [
          { label: 'Quote iscrizione', val: pf.QUOTE_ISCRIZIONE || 0, color: '#FF6A00' },
          { label: 'Materiale / Kit', val: pf.MATERIALE || 0, color: '#38BDF8' },
          { label: 'Sponsor', val: pf.SPONSOR || 0, color: '#22C55E' },
          { label: 'Tornei & Attività', val: pf.TORNEI_ATTIVITA || 0, color: '#A855F7' },
          { label: 'Erogazioni / Donazioni', val: pf.EROGAZIONI || 0, color: '#F59E0B' },
          { label: 'Altro', val: pf.ALTRO || 0, color: '#9BA1A6' }
        ];
        const metodoItems = [
          { label: 'Bonifico', val: pm.BONIFICO || 0, color: '#22C55E' },
          { label: 'POS / Carta', val: pm.POS || 0, color: '#38BDF8' },
          { label: 'Satispay', val: pm.SATISPAY || 0, color: '#FF6A00' },
          { label: 'Assegno', val: pm.ASSEGNO || 0, color: '#A855F7' },
          { label: 'Contanti', val: pm.CONTANTI || 0, color: '#F59E0B' },
          { label: 'Altro', val: pm.ALTRO || 0, color: '#9BA1A6' }
        ];

        const maxMese = Math.max(1, ...mesi.map((m) => Math.max(m.entrate, m.uscite)));

        pane.innerHTML = `
          <div class="grid kpi-grid">
            <div class="kpi"><div class="kpi-label">Incassato stagione</div><div class="kpi-val" style="color:var(--ok);font-size:21px;">${U.euro(t.entrateTotali)}</div><div class="kpi-sub">Uscite: ${U.euro(t.usciteTotali)}</div></div>
            <div class="kpi"><div class="kpi-label">Saldo Tesoreria</div><div class="kpi-val orange" style="font-size:21px;">${U.euro(t.saldoTesoreria)}</div><div class="kpi-sub">Quote + Kit + Sponsor + Donazioni</div></div>
            <div class="kpi"><div class="kpi-label">Da incassare</div><div class="kpi-val" style="color:var(--warn);font-size:21px;">${U.euro(t.residuoTotale)}</div><div class="kpi-sub">Iscr: ${U.euro(t.residuoIscrizioni)} · Kit: ${U.euro(t.residuoMateriale)}</div></div>
            <div class="kpi"><div class="kpi-label">Borse Solidali</div><div class="kpi-val" style="font-size:21px;">${U.euro(t.borseSolidaliErogate)}</div><div class="kpi-sub">${Number(t.borsaSolidaleBudget || 0) > 0 ? (`Disponibili: ${U.euro(t.borsaSolidaleResiduo || 0)} su ${U.euro(t.borsaSolidaleBudget)}`) : 'Imposta budget in Sistema'}</div></div>
          </div>

          ${Number(t.borsaSolidaleBudget || 0) > 0 ? (() => {
            const pctB = Math.min(100, Math.round(((t.borseSolidaliErogate || 0) / t.borsaSolidaleBudget) * 100));
            return `
            <div class="card mt-12">
              <div class="flex between" style="align-items:center;font-size:12.5px;margin-bottom:6px;flex-wrap:wrap;gap:6px;">
                <strong>Fondo Borsa Solidale (Stagione)</strong>
                <span class="mono">Erogato: <strong style="color:var(--orange);">${U.euro(t.borseSolidaliErogate)}</strong> / Budget: <strong>${U.euro(t.borsaSolidaleBudget)}</strong> · Residuo: <strong style="color:var(--ok);">${U.euro(t.borsaSolidaleResiduo)}</strong> (${pctB}%)</span>
              </div>
              <div style="height:10px;background:var(--bg-input);border-radius:999px;overflow:hidden;">
                <div style="height:100%;width:${pctB}%;background:${pctB >= 90 ? 'var(--err)' : 'var(--orange)'};border-radius:999px;"></div>
              </div>
            </div>`;
          })() : ''}
          <div class="flex between mt-8" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <span class="muted" style="font-size:11.5px;">I totali e i grafici sono calcolati <strong>al netto delle ricevute stornate</strong>.</span>
            <button type="button" class="btn btn-primary btn-sm" id="btnOpenModelloD">📊 Rendiconto per Cassa (Modello D)</button>
          </div>

          <div class="grid cols-2 mt-12">
            ${renderBarBreakdown('Dove incassiamo di più (per fonte)', fonteItems)}
            ${renderBarBreakdown('In che modo incassiamo (metodi)', metodoItems)}
          </div>

          <div class="card mt-12">
            <h3 class="card-title">In che periodo incassiamo (Entrate vs Uscite per mese)</h3>
            ${mesi.length === 0 ? '<div class="muted mt-8">Nessun movimento registrato nella stagione.</div>' : `
            <div class="grid mt-8" style="gap:10px;">
              ${mesi.map((m) => `
                <div>
                  <div class="flex between" style="font-size:12.5px;margin-bottom:3px;">
                    <strong class="mono">${U.esc(m.mese)}</strong>
                    <span class="mono"><span style="color:var(--ok);">+${U.euro(m.entrate)}</span> · <span style="color:var(--err);">-${U.euro(m.uscite)}</span></span>
                  </div>
                  <div style="display:grid;gap:3px;">
                    <div style="height:7px;background:var(--bg-input);border-radius:999px;overflow:hidden;"><div style="height:100%;width:${Math.round((m.entrate / maxMese) * 100)}%;background:var(--ok);"></div></div>
                    <div style="height:7px;background:var(--bg-input);border-radius:999px;overflow:hidden;"><div style="height:100%;width:${Math.round((m.uscite / maxMese) * 100)}%;background:var(--err);"></div></div>
                  </div>
                </div>`).join('')}
            </div>`}
          </div>

          <div class="card card-accent mt-12">
            <h3 class="card-title">Dove migliorare</h3>
            <div class="grid cols-2 mt-8">
              <div class="row-item"><strong>Recupero quote iscrizione</strong><span class="muted" style="font-size:12.5px;">${mig.iscrizioniDaPagareCount || 0} atleti hanno ancora un residuo (${U.euro(mig.residuoIscrizioni || 0)}).</span></div>
              <div class="row-item"><strong>Recupero materiale/kit</strong><span class="muted" style="font-size:12.5px;">${mig.materialeDaPagareCount || 0} ordini materiale da saldare (${U.euro(mig.residuoMateriale || 0)}).</span></div>
              <div class="row-item"><strong>Ricevute da inviare</strong><span class="muted" style="font-size:12.5px;">${mig.ricevuteNonInviateCount || 0} ricevute emesse non risultano ancora inviate/consegnate.</span></div>
              <div class="row-item"><strong>Tracciabilità pagamenti</strong><span class="muted" style="font-size:12.5px;">${mig.percContanti || 0}% degli incassi è in contanti (spingere Bonifico/POS/Satispay per detrazioni famiglie).</span></div>
            </div>
          </div>
        `;
        const bMd = U.$('btnOpenModelloD');
        if (bMd && window.AS_FASE6) bMd.addEventListener('click', () => window.AS_FASE6.openRendicontoModelloDModal(ctx));
        return;
      }

      // --- TAB 2: SITUAZIONE PAGAMENTI ISCRIZIONI (DIREZIONE + SEGRETERIA) ---
      if (tab === 'iscrizioni') {
        const filtrati = iscList.filter((r) => {
          if (filtroIsc === 'DA_PAGARE') return r.residuoFamiglia > 0;
          if (filtroIsc === 'SALDATE') return r.residuoFamiglia <= 0;
          if (filtroIsc === 'DA_INVIARE') return r.idUltimoPagamento && !r.ricevutaInviata;
          return true;
        });

        pane.innerHTML = `
          <div class="card">
            <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
              <div>
                <h2 class="card-title" style="margin:0;">Situazione Pagamenti Iscrizioni</h2>
                <div class="muted" style="font-size:12px;">${daPagareCnt} da saldare · ${ricDaInvCnt} ricevute emesse da inviare</div>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="btnNewRicLibera">+ Nuova Ricevuta (Torneo / Erogazione / Kit)</button>
            </div>
            <div class="chip-row mt-8">
              ${[['TUTTE',`Tutte (${iscList.length})`],['DA_PAGARE',`Da pagare (${daPagareCnt})`],['SALDATE','Saldate / Coperte'],['DA_INVIARE',`Ricevuta da inviare (${ricDaInvCnt})`]]
                .map(([k, l]) => `<button type="button" class="chip ${filtroIsc === k ? 'active' : ''}" data-fi="${k}">${l}</button>`).join('')}
            </div>
            <div class="table-wrap mt-12">
              <table class="data-table">
                <thead><tr><th>Atleta</th><th>Dovuto / Pagato</th><th>Residuo</th><th>Ricevuta</th><th>Azioni</th></tr></thead>
                <tbody>
                  ${filtrati.map((r) => `
                    <tr>
                      <td><strong>${U.esc(r.nomeCompleto)}</strong><div class="muted" style="font-size:11px;">${U.esc(r.categoria)}</div></td>
                      <td class="mono">${U.euro(r.importoDovutoFamiglia)}<div class="muted" style="font-size:11px;">Pagato: ${U.euro(r.importoPagato)}</div></td>
                      <td class="mono">${r.residuoFamiglia > 0 ? `<strong style="color:var(--warn);">${U.euro(r.residuoFamiglia)}</strong>` : '<span class="badge badge-ok">Saldato</span>'}</td>
                      <td>
                        ${r.numeroRicevuta
                          ? `<div class="mono" style="font-size:12px;">${U.esc(r.numeroRicevuta)}</div>${r.ricevutaInviata ? '<span class="badge badge-ok">Inviata</span>' : `<span class="badge badge-warn">${(r.ricevuteNonInviateCount || 0) > 1 ? `Da inviare (${r.ricevuteNonInviateCount})` : 'Da inviare'}</span>`}`
                          : '<span class="muted">Nessuna</span>'}
                      </td>
                      <td>
                        <div class="flex gap-8" style="flex-wrap:wrap;">
                          ${r.residuoFamiglia > 0 ? `<button type="button" class="btn btn-primary btn-sm" data-inc-isc="${U.esc(r.idIscrizione)}">Incassa</button>` : ''}
                          ${r.linkPdf ? `<a href="${U.esc(r.linkPdf)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">PDF</a>` : ''}
                          ${r.idUltimoPagamento ? `<button type="button" class="btn btn-secondary btn-sm" data-mod-isc="${U.esc(r.idUltimoPagamento)}">Modifica / Data</button>` : ''}
                          ${r.idUltimoPagamento ? `<button type="button" class="btn btn-secondary btn-sm" data-inv-isc="${U.esc(r.idUltimoPagamento)}">${r.ricevutaInviata ? 'Reinvia / Copia' : 'Invia Email'}</button>` : ''}
                          ${isDir && r.idUltimoPagamento ? `<button type="button" class="btn btn-danger btn-sm" data-storno-isc="${U.esc(r.idUltimoPagamento)}" data-num-isc="${U.esc(r.numeroRicevuta || '')}">Storna</button>` : ''}
                        </div>
                      </td>
                    </tr>`).join('') || '<tr><td colspan="5" class="muted">Nessuna iscrizione trovata.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        `;

        pane.querySelectorAll('[data-fi]').forEach((b) => b.addEventListener('click', () => { filtroIsc = b.dataset.fi; draw(); }));
        U.$('btnNewRicLibera').addEventListener('click', () => openRegistraPagamentoModal({}, ctx, () => renderEconomia(root, ctx)));
        pane.querySelectorAll('[data-inc-isc]').forEach((b) => b.addEventListener('click', () => {
          const r = iscList.find((x) => x.idIscrizione === b.dataset.incIsc);
          if (!r) return;
          openRegistraPagamentoModal({
            idAtleta: r.idAtleta, idIscrizione: r.idIscrizione, nomeAtleta: r.nomeCompleto,
            tipoRicevuta: 'ISCRIZIONE_SOCIETA',
            importoSuggerito: r.residuoFamiglia,
            intestatario: r.intestatarioSuggerito, cfIntestatario: r.cfSuggerito,
            indirizzoIntestatario: r.indirizzoSuggerito, email: r.emailSuggerita,
            genitori: r.genitoriContatti || [],
            atletaDati: { nomeCompleto: r.nomeCompleto, codiceFiscale: r.cfAtleta || '', indirizzoCompleto: r.indirizzoAtleta || '', email: r.emailAtleta || '', minorenne: Boolean(r.minorenne) }
          }, ctx, () => renderEconomia(root, ctx));
        }));
        pane.querySelectorAll('[data-inv-isc]').forEach((b) => b.addEventListener('click', () => {
          const r = iscList.find((x) => x.idUltimoPagamento === b.dataset.invIsc);
          if (!r) return;
          openInviaRicevutaEmailModal({
            idPagamento: r.idUltimoPagamento,
            idAtleta: r.idAtleta,
            numeroRicevuta: r.numeroRicevuta,
            intestatario: r.intestatarioUltimoPagamento || r.intestatarioSuggerito,
            linkPdf: r.linkPdf || '',
            email: r.emailSuggerita || '',
            genitori: r.genitoriContatti || [],
            atletaDati: { nomeCompleto: r.nomeCompleto, codiceFiscale: r.cfAtleta || '', indirizzoCompleto: r.indirizzoAtleta || '', email: r.emailAtleta || '', minorenne: Boolean(r.minorenne) }
          }, ctx, () => renderEconomia(root, ctx));
        }));
        pane.querySelectorAll('[data-mod-isc]').forEach((b) => b.addEventListener('click', () => {
          const r = iscList.find((x) => x.idUltimoPagamento === b.dataset.modIsc);
          if (!r) return;
          openModificaRicevutaModal({
            idPagamento: r.idUltimoPagamento, numeroRicevuta: r.numeroRicevuta,
            tipoRicevuta: r.tipoRicevutaUltimoPagamento || 'ISCRIZIONE_SOCIETA',
            dataPagamento: r.dataUltimoPagamento, dataEmissione: r.dataEmissioneUltimoPagamento,
            metodoPagamento: r.metodoUltimoPagamento || 'BONIFICO',
            intestatario: r.intestatarioUltimoPagamento || r.intestatarioSuggerito,
            cfIntestatario: r.cfUltimoPagamento || r.cfSuggerito,
            indirizzoIntestatario: r.indirizzoUltimoPagamento || r.indirizzoSuggerito,
            causale: r.causaleUltimoPagamento || '',
            idAtleta: r.idAtleta,
            linkPdf: r.linkPdf || '',
            email: r.emailSuggerita || '',
            genitori: r.genitoriContatti || [],
            atletaDati: { nomeCompleto: r.nomeCompleto, codiceFiscale: r.cfAtleta || '', indirizzoCompleto: r.indirizzoAtleta || '', email: r.emailAtleta || '', minorenne: Boolean(r.minorenne) }
          }, ctx, () => renderEconomia(root, ctx));
        }));
        pane.querySelectorAll('[data-storno-isc]').forEach((b) => b.addEventListener('click', () => {
          triggerStornoPagamento(b.dataset.stornoIsc, b.dataset.numIsc, ctx, () => renderEconomia(root, ctx));
        }));
        return;
      }

      // --- TAB 3: REGISTRO RICEVUTE EMESSE (SOLO DIREZIONE) ---
      if (tab === 'ricevute' && isDir) {
        pane.innerHTML = `
          <div class="card">
            <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
              <h2 class="card-title" style="margin:0;">Registro Ricevute PDF (Totale: ${U.euro(pagData.totaleIncassato)})</h2>
              <button type="button" class="btn btn-primary btn-sm" id="btnNewRicDir">+ Nuova Ricevuta</button>
            </div>
            <div class="table-wrap mt-12">
              <table class="data-table">
                <thead><tr><th>Numero / Tipo</th><th>Intestatario / Atleta</th><th>Importo</th><th>Invio / Stato</th><th>Azioni</th></tr></thead>
                <tbody>
                  ${pagData.pagamenti.map((p) => `
                    <tr>
                      <td><strong class="mono">${U.esc(p.numeroRicevuta)}</strong><div class="muted" style="font-size:11px;">${U.fmtDataIta(p.dataPagamento)} · ${U.esc(p.metodoPagamento)}</div></td>
                      <td><strong>${U.esc(p.intestatario)}</strong><div class="muted" style="font-size:11px;">${U.esc(p.nomeAtleta || p.causale)}</div></td>
                      <td class="mono"><strong>${U.euro(p.importoPagato)}</strong></td>
                      <td>
                        <span class="badge ${p.stato === 'ANNULLATO' ? 'badge-err' : 'badge-ok'}">${U.esc(p.stato)}</span>
                        ${p.stato !== 'ANNULLATO' ? (p.ricevutaInviata ? ' <span class="badge badge-ok">Inviata</span>' : ' <span class="badge badge-warn">Da inviare</span>') : ''}
                      </td>
                      <td>
                        <div class="flex gap-8" style="flex-wrap:wrap;">
                          ${p.linkPdf ? `<a href="${U.esc(p.linkPdf)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">PDF</a>` : ''}
                          ${p.stato !== 'ANNULLATO' ? `<button type="button" class="btn btn-secondary btn-sm" data-mod-ric="${U.esc(p.idPagamento)}">Modifica / Data</button>` : ''}
                          ${p.stato !== 'ANNULLATO' ? `<button type="button" class="btn btn-secondary btn-sm" data-mail-ric="${U.esc(p.idPagamento)}">Invia / Copia</button>` : ''}
                          ${p.stato !== 'ANNULLATO' && !p.ricevutaInviata ? `<button type="button" class="btn btn-secondary btn-sm" data-ok-inv="${U.esc(p.idPagamento)}" title="Solo per consegna a mano o WhatsApp senza inviare email">Consegnata a mano</button>` : ''}
                          ${p.stato !== 'ANNULLATO' ? `<button type="button" class="btn btn-danger btn-sm" data-ann-ric="${U.esc(p.idPagamento)}" data-ann-num="${U.esc(p.numeroRicevuta)}">Storna / Annulla</button>` : ''}
                        </div>
                      </td>
                    </tr>`).join('') || '<tr><td colspan="5" class="muted">Nessuna ricevuta emessa.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        `;
        U.$('btnNewRicDir').addEventListener('click', () => openRegistraPagamentoModal({}, ctx, () => renderEconomia(root, ctx)));
        pane.querySelectorAll('[data-mail-ric]').forEach((b) => b.addEventListener('click', () => {
          const p = pagData.pagamenti.find((x) => x.idPagamento === b.dataset.mailRic);
          if (!p) return;
          openInviaRicevutaEmailModal(p, ctx, () => renderEconomia(root, ctx));
        }));
        pane.querySelectorAll('[data-ok-inv]').forEach((b) => b.addEventListener('click', async () => {
          const r = await window.AS_API.callApi('pagamenti.segnaInviata', { idPagamento: b.dataset.okInv });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) renderEconomia(root, ctx);
        }));
        pane.querySelectorAll('[data-mod-ric]').forEach((b) => b.addEventListener('click', () => {
          const p = pagData.pagamenti.find((x) => x.idPagamento === b.dataset.modRic);
          if (p) openModificaRicevutaModal(p, ctx, () => renderEconomia(root, ctx));
        }));
        pane.querySelectorAll('[data-ann-ric]').forEach((b) => b.addEventListener('click', () => {
          triggerStornoPagamento(b.dataset.annRic, b.dataset.annNum, ctx, () => renderEconomia(root, ctx));
        }));
        return;
      }

      // --- TAB 4: TESORERIA (SOLO DIREZIONE) ---
      if (tab === 'tesoreria' && isDir) {
        pane.innerHTML = `
          <div class="card">
            <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
              <h2 class="card-title" style="margin:0;">Movimenti Tesoreria (Saldo: ${U.euro(tesData.saldo)})</h2>
              <button type="button" class="btn btn-primary btn-sm" id="btnNewTes">+ Nuovo Movimento (Sponsor / Spesa / Donazione)</button>
            </div>
            <div class="table-wrap mt-12">
              <table class="data-table">
                <thead><tr><th>Data</th><th>Tipo / Categoria</th><th>Descrizione</th><th>Importo</th></tr></thead>
                <tbody>
                  ${tesData.movimenti.map((m) => `
                    <tr>
                      <td class="mono">${U.fmtDataIta(m.data)}</td>
                      <td><span class="badge ${m.tipo === 'USCITA' ? 'badge-err' : 'badge-ok'}">${U.esc(m.tipo)}</span><div class="muted" style="font-size:11px;">${U.esc(m.categoriaContabile)}</div></td>
                      <td>${U.esc(m.descrizione)}</td>
                      <td class="mono" style="color:${m.tipo === 'USCITA' ? 'var(--err)' : 'var(--ok)'};"><strong>${m.tipo === 'USCITA' ? '-' : '+'}${U.euro(m.importo)}</strong></td>
                    </tr>`).join('') || '<tr><td colspan="4" class="muted">Nessun movimento registrato.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        `;
        U.$('btnNewTes').addEventListener('click', () => {
          const bodyHtml = `
            <div class="grid cols-2">
              <div><label class="label-sm">Tipo</label><select class="select select-sm" id="tTipo"><option value="ENTRATA">Entrata</option><option value="USCITA">Uscita</option></select></div>
              <div><label class="label-sm">Data</label><input type="date" class="input input-sm" id="tData" value="${U.todayIsoLocal()}"></div>
              <div><label class="label-sm">Importo (€) *</label><input type="number" step="0.01" min="0.01" class="input input-sm" id="tImp"></div>
              <div><label class="label-sm">Categoria</label>
                <select class="select select-sm" id="tCat">
                  <option value="SPONSOR">Sponsor</option>
                  <option value="EROGAZIONI">Donazione / Erogazione</option>
                  <option value="TORNEI_ATTIVITA">Tornei &amp; Eventi</option>
                  <option value="MATERIALE">Materiale / Fornitori</option>
                  <option value="CAMPI">Affitto / Manutenzione Campi</option>
                  <option value="GENERALE">Generale</option>
                </select>
              </div>
              <div><label class="label-sm">Metodo</label>
                <select class="select select-sm" id="tMet">
                  <option value="BONIFICO">Bonifico</option>
                  <option value="POS">POS / Carta</option>
                  <option value="CONTANTI">Contanti</option>
                </select>
              </div>
              <div style="grid-column:1 / -1;"><label class="label-sm">Descrizione *</label><input class="input input-sm" id="tDesc"></div>
            </div>
          `;
          const m = U.openModal({ title: 'Nuovo Movimento Tesoreria', bodyHtml, footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="tSaveBtn">Registra</button>' });
          if (!m) return;
          U.$('tSaveBtn').addEventListener('click', async () => {
            const r = await window.AS_API.callApi('tesoreria.save', {
              tipo: U.$('tTipo').value, data: U.$('tData').value,
              importo: parseFloat(U.$('tImp').value), categoriaContabile: U.$('tCat').value,
              metodo: U.$('tMet').value, descrizione: U.$('tDesc').value
            });
            U.toast(r.ok ? r.message : r.error);
            if (r.ok) { m.close(); renderEconomia(root, ctx); }
          });
        });
      }
    }
    draw();
  }

  
  // =========================================================================
  // VISTA DEDICATA: PAGAMENTI (Operativa — Quote Iscrizioni + Materiale)
  // =========================================================================
  const CALL_SVG_F3 = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';

  function cleanTelHrefF3(tel) {
    const digits = String(tel || '').replace(/[^\d+]/g, '');
    return digits ? 'tel:' + digits : '';
  }

  function isMobileDeviceF3() {
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  }

  const WA_SVG_F3 = '<svg viewBox="0 0 32 32" width="15" height="15" fill="currentColor" style="display:block;" aria-hidden="true"><path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.458 1.71 6.398L3.1 28.9l6.678-1.752a12.75 12.75 0 0 0 6.226 1.616h.006c7.058 0 12.796-5.74 12.796-12.8 0-3.42-1.332-6.634-3.75-9.052A12.715 12.715 0 0 0 16.004 3.2zm0 23.384h-.004a10.6 10.6 0 0 1-5.404-1.48l-.388-.23-3.964 1.04 1.058-3.864-.252-.4a10.56 10.56 0 0 1-1.622-5.65c0-5.854 4.764-10.618 10.624-10.618 2.836 0 5.502 1.106 7.506 3.112a10.55 10.55 0 0 1 3.106 7.51c-.002 5.856-4.766 10.62-10.66 10.62zm5.822-7.952c-.318-.16-1.886-.93-2.178-1.036-.292-.106-.504-.16-.716.16-.212.318-.824 1.036-1.01 1.248-.186.212-.372.238-.69.08-.318-.16-1.344-.496-2.56-1.58-.946-.844-1.586-1.888-1.772-2.206-.186-.318-.02-.49.14-.648.144-.142.318-.372.478-.558.16-.186.212-.318.318-.53.106-.212.054-.398-.026-.558-.08-.16-.716-1.726-.982-2.364-.258-.622-.522-.538-.716-.548-.186-.01-.398-.012-.61-.012-.212 0-.558.08-.85.398-.292.318-1.116 1.09-1.116 2.656s1.142 3.08 1.302 3.292c.16.212 2.248 3.432 5.446 4.812.76.328 1.354.524 1.816.672.764.242 1.458.208 2.008.126.612-.092 1.886-.77 2.152-1.514.266-.744.266-1.382.186-1.514-.08-.132-.292-.212-.61-.372z"/></svg>';

  async function renderPagamenti(root, ctx) {
    let tab = 'giocatori';
    let iscList = [], ordini = [], pagamentiAll = [];
    if (ctx.mode === 'LIVE') {
      const calls = [
        window.AS_API.callApi('pagamenti.situazioneIscrizioni', {}),
        window.AS_API.callApi('ordiniMateriale.list', {})
      ];
      if (isDirezione(ctx)) calls.push(window.AS_API.callApi('pagamenti.listGlobaleTotali', {}));
      const [iRes, oRes, pRes] = await Promise.all(calls);
      if (iRes && iRes.ok && iRes.data) iscList = iRes.data.iscrizioni || [];
      if (oRes && oRes.ok && oRes.data) ordini = (oRes.data.ordini || []).filter((o) => o.statoOrdine !== 'ANNULLATO');
      if (pRes && pRes.ok && pRes.data) pagamentiAll = (pRes.data.pagamenti || []).filter((p) => p.stato !== 'ANNULLATO');
    }

    let filtro = (ctx.navOpts && ctx.navOpts.filtro) || 'DA_PAGARE';
    let sortBy = 'RESIDUO';
    let qSearch = '';
    const SCAD_KEY = 'as_f3_scad_rata_v1';
    let scadenzaRataIso = (ctx.sharedPrefs && ctx.sharedPrefs.scadenzaRataAttiva) || (function () {
      try { return localStorage.getItem(SCAD_KEY) || ''; } catch (_) { return ''; }
    })();

    function semStato(dovuto, pagato, residuo, prefix) {
      const d = Number(dovuto || 0), p = Number(pagato || 0), r = Number(residuo || 0);
      if (d <= 0 || r <= 0) return { cls: 'as-sem-ok', label: `${prefix}: Pagato` };
      if (p > 0) return { cls: 'as-sem-warn', label: `${prefix}: Parziale` };
      return { cls: 'as-sem-err', label: `${prefix}: Da pagare` };
    }

    // Costruisce la scheda unificata per ogni giocatore (Iscrizione + Materiale + Extra + Ricevute)
    const giocatori = iscList.map((isc) => {
      const ordAtl = ordini.filter((o) => !o.isEsterno && o.idAtleta === isc.idAtleta);
      const pagAtl = pagamentiAll.filter((p) => p.idAtleta === isc.idAtleta);
      const extraPags = pagAtl.filter((p) => p.tipoRicevuta === 'TORNEO_ATTIVITA' || p.tipoRicevuta === 'EROGAZIONE_LIBERALE');

      let dovMat = 0, resMat = 0, pagMat = 0;
      ordAtl.forEach((o) => {
        const d = Number(o.importoDovutoFamiglia !== undefined ? o.importoDovutoFamiglia : (o.importoDovuto || o.residuoFamiglia || 0));
        const r = Number(o.residuoFamiglia || 0);
        dovMat += d; resMat += r; pagMat += Math.max(0, d - r);
      });

      const resIsc = Number(isc.residuoFamiglia || 0);
      const pagIsc = Number(isc.importoPagato || 0);
      const dovIsc = Number(isc.importoDovutoFamiglia || 0);

      // Ricevute da inviare (Iscrizione + Materiale + Extra)
      const ricDaInviare = [];
      if (pagAtl.length > 0) {
        pagAtl.forEach((p) => { if (!p.ricevutaInviata) ricDaInviare.push(p); });
      } else if (isc.idUltimoPagamento && !isc.ricevutaInviata) {
        ricDaInviare.push({ idPagamento: isc.idUltimoPagamento, numeroRicevuta: isc.numeroRicevuta, tipoRicevuta: 'ISCRIZIONE_SOCIETA', linkPdf: isc.linkPdf });
      }

      const totResiduo = resIsc + resMat;
      return {
        isc,
        ordAtl,
        pagAtl,
        extraPags,
        dovIsc, pagIsc, resIsc,
        dovMat, pagMat, resMat,
        totResiduo,
        ricDaInviare,
        semIsc: semStato(dovIsc, pagIsc, resIsc, 'Iscrizione'),
        semMat: ordAtl.length > 0 ? semStato(dovMat, pagMat, resMat, 'Materiale') : null,
        semExtra: extraPags.length > 0 ? { cls: 'as-sem-ok', label: `Extra (${extraPags.length}): Pagato` } : null
      };
    });

    const ordiniEsterni = ordini.filter((o) => o.isEsterno);

    function openSchedaPagamentiGiocatore(g) {
      const r = g.isc;
      const tel = r.telefonoSuggerito || r.telefono || '';
      const waMsg = g.totResiduo > 0
        ? `Ciao, ti ricordiamo che per ${r.nomeCompleto} (${r.categoria || 'ASD Arten Seren Calcio'}) risulta un residuo complessivo di ${U.euro(g.totResiduo)}. Restiamo a disposizione in segreteria!`
        : `Ciao, ti confermiamo che tutti i pagamenti di ${r.nomeCompleto} risultano saldati. Grazie, ASD Arten Seren Calcio!`;

      const bodyHtml = `
        <div class="sum-line"><span>Categoria</span><span class="badge badge-orange">${U.esc(r.categoria || '—')}</span></div>
        <div class="sum-line"><span>Totale residuo complessivo</span><strong class="mono" style="font-size:15px;color:${g.totResiduo > 0 ? 'var(--warn)' : 'var(--ok)'};">${U.euro(g.totResiduo)}</strong></div>

        <div class="form-section mt-12">
          <div class="form-section-title">1. Quota Iscrizione</div>
          <div class="sum-line"><span>Stato</span><span class="as-sem ${g.semIsc.cls}"><span class="as-sem-dot"></span>${U.esc(g.semIsc.label)}</span></div>
          <div class="sum-line"><span>Dovuto / Pagato / Residuo</span><span class="mono">${U.euro(g.dovIsc)} · <span style="color:var(--ok);">${U.euro(g.pagIsc)}</span> · <strong style="color:${g.resIsc > 0 ? 'var(--warn)' : 'var(--ok)'};">${U.euro(g.resIsc)}</strong></span></div>
          <div class="flex gap-8 mt-8" style="flex-wrap:wrap;">
            ${g.resIsc > 0 ? `<button type="button" class="btn btn-primary btn-sm" id="popIncIsc">+ Incassa Iscrizione</button>` : ''}
            ${r.linkPdf ? `<a href="${U.esc(r.linkPdf)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">PDF Iscrizione</a>` : ''}
            ${r.idUltimoPagamento ? `<button type="button" class="btn btn-secondary btn-sm" data-pop-inv="${U.esc(r.idUltimoPagamento)}">${r.ricevutaInviata ? 'Reinvia / Copia Email' : 'Invia Ricevuta Email'}</button>` : ''}
          </div>
        </div>

        <div class="form-section mt-12">
          <div class="form-section-title">2. Materiale / Kit (${g.ordAtl.length})</div>
          ${g.ordAtl.length === 0 ? '<div class="muted" style="font-size:12.5px;">Nessun ordine materiale registrato.</div>' : g.ordAtl.map((o) => `
            <div class="row-item mt-8" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <div>
                <div style="font-weight:700;font-size:13px;">${U.esc(o.descrizione)} (x${o.quantita})</div>
                <div class="muted" style="font-size:11.5px;">Consegna: <strong>${U.esc(o.statoOrdine)}</strong> · Residuo: <strong class="mono">${U.euro(o.residuoFamiglia)}</strong></div>
              </div>
              <div>
                ${o.residuoFamiglia > 0
                  ? `<button type="button" class="btn btn-primary btn-sm" data-pop-inc-mat="${U.esc(o.idOrdine)}">Incassa ${U.euro(o.residuoFamiglia)}</button>`
                  : '<span class="badge badge-ok">Saldato</span>'}
              </div>
            </div>`).join('')}
        </div>

        <div class="form-section mt-12">
          <div class="form-section-title">
            <span>3. Extra / Tornei / Camp (${g.extraPags.length})</span>
            <button type="button" class="btn btn-secondary btn-sm" id="popNewExtraBtn">+ Nuovo Extra / Torneo</button>
          </div>
          ${g.extraPags.length === 0 ? '<div class="muted" style="font-size:12.5px;">Nessun pagamento extra/torneo registrato.</div>' : g.extraPags.map((p) => `
            <div class="row-item mt-8" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <div>
                <div style="font-weight:700;font-size:13px;">${U.esc(p.causale || p.tipoRicevuta)}</div>
                <div class="muted" style="font-size:11.5px;">${U.fmtDataIta(p.dataPagamento)} · <strong class="mono">${U.euro(p.importoPagato)}</strong> · ${p.ricevutaInviata ? '<span style="color:var(--ok);">Ricevuta inviata</span>' : '<span style="color:var(--warn);">Ricevuta da inviare</span>'}</div>
              </div>
              <div class="flex gap-8">
                ${p.linkPdf ? `<a href="${U.esc(p.linkPdf)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">PDF</a>` : ''}
                <button type="button" class="btn btn-secondary btn-sm" data-pop-inv="${U.esc(p.idPagamento)}">${p.ricevutaInviata ? 'Reinvia / Copia' : 'Invia Email'}</button>
              </div>
            </div>`).join('')}
        </div>

        <div class="form-section mt-12">
          <div class="form-section-title">
            <span>4. Ricevute Emesse (Storico, Retrodata &amp; Storno)</span>
          </div>
          <div id="popRicList"><div class="muted" style="font-size:12px;">Caricamento ricevute...</div></div>
        </div>

        <div class="flex gap-8 mt-12" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary btn-sm" id="popWaAllBtn" style="border-color:#25D366;color:#4ADE80;">Promemoria WhatsApp</button>
          ${g.totResiduo > 0 ? '<button type="button" class="btn btn-primary btn-sm" id="popQrSepaBtn">📱 QR Bonifico SEPA</button>' : ''}
          <button type="button" class="btn btn-secondary btn-sm" id="popPianoRateBtn">📆 Piano Rateale</button>
        </div>
      `;

      const m = U.openModal({
        title: r.nomeCompleto,
        subtitle: `Situazione Pagamenti & Ricevute · ${r.categoria || ''}`,
        bodyHtml,
        wide: true
      });
      if (!m) return;

      const bIsc = U.$('popIncIsc');
      if (bIsc) bIsc.addEventListener('click', () => {
        m.close();
        openRegistraPagamentoModal({
          idAtleta: r.idAtleta, idIscrizione: r.idIscrizione, nomeAtleta: r.nomeCompleto,
          tipoRicevuta: 'ISCRIZIONE_SOCIETA', importoSuggerito: r.residuoFamiglia,
          intestatario: r.intestatarioSuggerito, cfIntestatario: r.cfSuggerito,
          indirizzoIntestatario: r.indirizzoSuggerito, email: r.emailSuggerita,
          genitori: r.genitoriContatti || [],
          atletaDati: { nomeCompleto: r.nomeCompleto, codiceFiscale: r.cfAtleta || '', indirizzoCompleto: r.indirizzoAtleta || '', email: r.emailAtleta || '', minorenne: Boolean(r.minorenne) }
        }, ctx, () => renderPagamenti(root, ctx));
      });

      m.body.querySelectorAll('[data-pop-inc-mat]').forEach((btn) => btn.addEventListener('click', () => {
        const ord = g.ordAtl.find((x) => x.idOrdine === btn.dataset.popIncMat);
        if (!ord) return;
        m.close();
        openRegistraPagamentoModal({
          idAtleta: ord.idAtleta, idOrdine: ord.idOrdine, nomeAtleta: r.nomeCompleto,
          tipoRicevuta: 'ACQUISTO_MATERIALE', intestatario: r.intestatarioSuggerito || r.nomeCompleto,
          cfIntestatario: r.cfSuggerito, indirizzoIntestatario: r.indirizzoSuggerito, email: r.emailSuggerita || '',
          genitori: r.genitoriContatti || ord.genitoriContatti || [],
          atletaDati: { nomeCompleto: r.nomeCompleto, codiceFiscale: r.cfAtleta || '', indirizzoCompleto: r.indirizzoAtleta || '', email: r.emailAtleta || '', minorenne: Boolean(r.minorenne) },
          importoSuggerito: ord.residuoFamiglia, causale: `Materiale sportivo: ${ord.descrizione} (x${ord.quantita})`
        }, ctx, () => renderPagamenti(root, ctx));
      }));

      const bExt = U.$('popNewExtraBtn');
      if (bExt) bExt.addEventListener('click', () => {
        m.close();
        openRegistraPagamentoModal({
          idAtleta: r.idAtleta, nomeAtleta: r.nomeCompleto,
          tipoRicevuta: 'TORNEO_ATTIVITA', intestatario: r.intestatarioSuggerito || r.nomeCompleto,
          cfIntestatario: r.cfSuggerito, indirizzoIntestatario: r.indirizzoSuggerito, email: r.emailSuggerita || '',
          genitori: r.genitoriContatti || [],
          atletaDati: { nomeCompleto: r.nomeCompleto, codiceFiscale: r.cfAtleta || '', indirizzoCompleto: r.indirizzoAtleta || '', email: r.emailAtleta || '', minorenne: Boolean(r.minorenne) }
        }, ctx, () => renderPagamenti(root, ctx));
      });

      m.body.querySelectorAll('[data-pop-inv]').forEach((btn) => btn.addEventListener('click', () => {
        const pid = btn.dataset.popInv;
        const pFound = g.pagAtl.find((x) => x.idPagamento === pid);
        const pagObj = pFound ? Object.assign({}, pFound, {
          genitori: r.genitoriContatti || [],
          atletaDati: { nomeCompleto: r.nomeCompleto, codiceFiscale: r.cfAtleta || '', indirizzoCompleto: r.indirizzoAtleta || '', email: r.emailAtleta || '', minorenne: Boolean(r.minorenne) }
        }) : {
          idPagamento: pid,
          idAtleta: r.idAtleta,
          numeroRicevuta: r.numeroRicevuta,
          intestatario: r.intestatarioUltimoPagamento || r.intestatarioSuggerito,
          linkPdf: r.linkPdf || '',
          email: r.emailSuggerita || '',
          genitori: r.genitoriContatti || [],
          atletaDati: { nomeCompleto: r.nomeCompleto, codiceFiscale: r.cfAtleta || '', indirizzoCompleto: r.indirizzoAtleta || '', email: r.emailAtleta || '', minorenne: Boolean(r.minorenne) }
        };
        openInviaRicevutaEmailModal(pagObj, ctx, () => renderPagamenti(root, ctx));
      }));

      const bQr = U.$('popQrSepaBtn');
      if (bQr && window.AS_FASE6) bQr.addEventListener('click', () => window.AS_FASE6.openQrSepaModal({ nomeAtleta: r.nomeCompleto, importo: g.totResiduo, causale: `Quota stagione ${ctx.stagioneAttiva || '2026/2027'} - ${r.nomeCompleto}` }, ctx));
      const bPr = U.$('popPianoRateBtn');
      if (bPr && window.AS_FASE6) bPr.addEventListener('click', () => window.AS_FASE6.openPianoRatealeModal(r, ctx, () => renderPagamenti(root, ctx)));
      const bWa = U.$('popWaAllBtn');
      if (bWa) bWa.addEventListener('click', async () => {
        const phone = tel || await U.promptModal({
          title: 'Promemoria WhatsApp',
          message: 'Nessun numero salvato in anagrafica. Inserisci il numero WhatsApp:',
          label: 'Telefono',
          placeholder: 'es. 3401234567',
          inputmode: 'tel',
          confirmText: 'Apri WhatsApp'
        });
        if (!phone) return;
        const url = U.makeWhatsAppUrl(phone, waMsg);
        if (url) {
          if (isMobileDeviceF3()) window.location.href = url;
          else window.open(url, '_blank', 'noopener');
        }
      });

      if (ctx.mode === 'LIVE') {
        window.AS_API.callApi('pagamenti.listAtleta', { idAtleta: r.idAtleta }).then((pRes) => {
          const box = U.$('popRicList');
          if (!box) return;
          const rows = (pRes.ok && pRes.data && pRes.data.pagamenti) || [];
          if (!rows.length) { box.innerHTML = '<div class="muted" style="font-size:12px;">Nessuna ricevuta emessa.</div>'; return; }
          box.innerHTML = rows.map((p) => `
            <div class="row-item mt-8" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;${p.stato === 'ANNULLATO' ? 'opacity:.6;' : ''}">
              <div>
                <strong class="mono">${U.esc(p.numeroRicevuta)}</strong>
                <span class="badge ${p.stato === 'ANNULLATO' ? 'badge-err' : 'badge-ok'}" style="margin-left:4px;">${U.esc(p.stato)}</span>
                ${p.tipoRicevuta === 'EROGAZIONE_LIBERALE' ? ' <span class="badge badge-warn">Erog. Lib.</span>' : ''}
                <div class="muted" style="font-size:11px;">
                  Pag: ${U.fmtDataIta(p.dataPagamento)}${p.dataEmissione && p.dataEmissione !== p.dataPagamento ? ' · Emis: ' + U.fmtDataIta(p.dataEmissione) : ''} · ${U.euro(p.importoPagato)} · ${U.esc(p.metodoPagamento)}
                </div>
              </div>
              <div class="flex gap-8" style="flex-wrap:wrap;">
                ${p.linkPdf ? `<a href="${U.esc(p.linkPdf)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">PDF</a>` : ''}
                ${p.stato !== 'ANNULLATO' ? `<button type="button" class="btn btn-secondary btn-sm" data-pr-mod="${U.esc(p.idPagamento)}">Modifica / Data</button>` : ''}
                ${p.stato !== 'ANNULLATO' ? `<button type="button" class="btn btn-secondary btn-sm" data-pr-mail="${U.esc(p.idPagamento)}">Invia / Copia</button>` : ''}
                ${p.stato !== 'ANNULLATO' && isDirezione(ctx) ? `<button type="button" class="btn btn-danger btn-sm" data-pr-storno="${U.esc(p.idPagamento)}" data-pr-num="${U.esc(p.numeroRicevuta)}">Storna</button>` : ''}
              </div>
            </div>`).join('');
          box.querySelectorAll('[data-pr-mod]').forEach((btn) => btn.addEventListener('click', () => {
            const p = rows.find((x) => x.idPagamento === btn.dataset.prMod);
            if (!p) return;
            m.close();
            openModificaRicevutaModal(Object.assign({}, p, {
              email: r.emailSuggerita || '',
              genitori: r.genitoriContatti || [],
              atletaDati: { nomeCompleto: r.nomeCompleto, codiceFiscale: r.cfAtleta || '', indirizzoCompleto: r.indirizzoAtleta || '', email: r.emailAtleta || '', minorenne: Boolean(r.minorenne) }
            }), ctx, () => renderPagamenti(root, ctx));
          }));
          box.querySelectorAll('[data-pr-storno]').forEach((btn) => btn.addEventListener('click', () => {
            triggerStornoPagamento(btn.dataset.prStorno, btn.dataset.prNum, ctx, () => { m.close(); renderPagamenti(root, ctx); });
          }));
          box.querySelectorAll('[data-pr-mail]').forEach((btn) => btn.addEventListener('click', () => {
            const p = rows.find((x) => x.idPagamento === btn.dataset.prMail);
            if (!p) return;
            openInviaRicevutaEmailModal(Object.assign({}, p, {
              email: r.emailSuggerita || '',
              genitori: r.genitoriContatti || [],
              atletaDati: { nomeCompleto: r.nomeCompleto, codiceFiscale: r.cfAtleta || '', indirizzoCompleto: r.indirizzoAtleta || '', email: r.emailAtleta || '', minorenne: Boolean(r.minorenne) }
            }), ctx, () => renderPagamenti(root, ctx));
          }));
        });
      }
    }

    function draw() {
      const oggiIso = U.todayIsoLocal();
      const isOverdue = (g) => g.totResiduo > 0 && Boolean(scadenzaRataIso && oggiIso > scadenzaRataIso);
      const nDaPagare = giocatori.filter((g) => g.totResiduo > 0).length;
      const nInRitardo = giocatori.filter(isOverdue).length;
      const nRicDaInv = giocatori.filter((g) => g.ricDaInviare.length > 0).length;
      const nEstDaPag = ordiniEsterni.filter((o) => o.residuoFamiglia > 0).length;

      root.innerHTML = `
        <div class="subtabs">
          <button type="button" class="subtab ${tab === 'giocatori' ? 'active' : ''}" data-pt="giocatori">Atleti &amp; Famiglie (${nDaPagare} da saldare)</button>
          <button type="button" class="subtab ${tab === 'esterni' ? 'active' : ''}" data-pt="esterni">Esterni / Kit (${nEstDaPag})</button>
        </div>
        <div id="pagPane"></div>
      `;
      root.querySelectorAll('[data-pt]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.pt; draw(); }));
      const pane = U.$('pagPane');

      if (tab === 'giocatori') {
        pane.innerHTML = `
          <div class="card">
            <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
              <input type="search" id="pagSearch" class="input input-sm" style="max-width:240px;" autocomplete="off" placeholder="Cerca atleta..." value="${U.esc(qSearch)}">
              <div class="flex gap-8" style="align-items:center;flex-wrap:wrap;">
                <label class="muted" style="font-size:11px;display:inline-flex;align-items:center;gap:5px;">
                  <span>Scad. rata:</span>
                  <input type="date" id="pagScadRata" class="input input-sm" style="width:136px;padding:4px 6px;" value="${U.esc(scadenzaRataIso)}" title="Imposta data scadenza rata per evidenziare i ritardi">
                </label>
                <button type="button" class="btn btn-secondary btn-sm" id="btnGoSimPag">Simulatore Quote</button>
                <button type="button" class="btn btn-primary btn-sm" id="btnPagLibero">+ Ricevuta Extra</button>
              </div>
            </div>
            <div class="flex between mt-8" style="flex-wrap:wrap;gap:8px;align-items:center;">
              <div class="chip-row">
                ${[['DA_PAGARE',`Da pagare (${nDaPagare})`],['IN_RITARDO',`In ritardo (${nInRitardo})`],['DA_INVIARE',`Ricevute da inviare (${nRicDaInv})`],['SALDATI','Tutto saldato'],['TUTTI',`Tutti (${giocatori.length})`]]
                  .map(([k, l]) => `<button type="button" class="chip ${filtro === k ? 'active' : ''}" data-pfi="${k}">${l}</button>`).join('')}
              </div>
              <select id="pagSortSel" class="as-sort-sel" aria-label="Ordina">
                <option value="RESIDUO" ${sortBy === 'RESIDUO' ? 'selected' : ''}>Ordina: Residuo €</option>
                <option value="NOME" ${sortBy === 'NOME' ? 'selected' : ''}>Ordina: A–Z</option>
              </select>
            </div>

            <div class="as-clist mt-12" id="pagListContainer"></div>
          </div>
        `;

        function updatePagList() {
          const q = qSearch.trim().toLowerCase();
          const list = giocatori.filter((g) => {
            if (filtro === 'DA_PAGARE' && g.totResiduo <= 0) return false;
            if (filtro === 'IN_RITARDO' && !isOverdue(g)) return false;
            if (filtro === 'DA_INVIARE' && g.ricDaInviare.length === 0) return false;
            if (filtro === 'SALDATI' && g.totResiduo > 0) return false;
            if (q && !(`${g.isc.nomeCompleto} ${g.isc.categoria}`).toLowerCase().includes(q)) return false;
            return true;
          });
          list.sort((a, b) => {
            if (sortBy === 'RESIDUO' && b.totResiduo !== a.totResiduo) return b.totResiduo - a.totResiduo;
            return String(a.isc.nomeCompleto || '').localeCompare(String(b.isc.nomeCompleto || ''), 'it');
          });
          pane.querySelectorAll('[data-pfi]').forEach((b) => b.classList.toggle('active', b.dataset.pfi === filtro));
          const box = U.$('pagListContainer');
          if (!box) return;
          box.innerHTML = list.length === 0 ? '<div class="muted">Nessun giocatore in questo filtro.</div>' : list.map((g) => {
            const r = g.isc;
            const tel = r.telefonoSuggerito || r.telefono || '';
            const waUrl = tel ? U.makeWhatsAppUrl(tel, `Ciao, ti ricordiamo che per ${r.nomeCompleto} risulta un residuo di ${U.euro(g.totResiduo)}. Grazie, ASD Arten Seren Calcio.`) : '';
            return `
              <div class="as-crow as-crow-stack" data-open-pag="${U.esc(r.idIscrizione)}">
                <div class="as-crow-top">
                  <div class="as-crow-main">
                    <div class="as-cname-line">
                      <span class="as-cname">${U.esc(r.nomeCompleto)}</span>
                      <span class="as-cload-tag">Apertura…</span>
                    </div>
                    <div class="as-cmeta">
                      <span class="as-cat-pill">${U.esc(r.categoria || '—')}</span>
                      ${g.totResiduo > 0 ? `<strong class="mono" style="color:#FBBF24;">Residuo tot: ${U.euro(g.totResiduo)}</strong>` : '<span style="color:#4ADE80;font-weight:700;">Tutto saldato</span>'}
                    </div>
                  </div>
                  <div class="as-action-btns" onclick="event.stopPropagation()">
                    ${g.totResiduo > 0 ? `<button type="button" class="btn btn-primary btn-sm" data-quick-inc="${U.esc(r.idIscrizione)}" style="padding:5px 9px;font-size:11px;">Incassa</button>` : ''}
                    ${cleanTelHrefF3(tel) ? `<a href="${cleanTelHrefF3(tel)}" class="as-call-btn" title="Chiama" data-call-nome="${U.esc(r.nomeCompleto)}" data-call-tel="${U.esc(tel)}" onclick="return window.AS_UTILS.confirmCall(event, this.dataset.callNome, this.dataset.callTel);">${CALL_SVG_F3}</a>` : ''}
                    ${waUrl ? `<a href="${waUrl}" ${isMobileDeviceF3() ? '' : 'target="_blank" rel="noopener"'} class="as-wa-btn" title="Promemoria WhatsApp" onclick="event.stopPropagation()">${WA_SVG_F3}</a>` : ''}
                  </div>
                </div>
                <div class="as-badges-wrap">
                  <span class="as-sem ${g.semIsc.cls}"><span class="as-sem-dot"></span>${U.esc(g.semIsc.label)}</span>
                  ${g.semMat ? `<span class="as-sem ${g.semMat.cls}"><span class="as-sem-dot"></span>${U.esc(g.semMat.label)}</span>` : ''}
                  ${g.semExtra ? `<span class="as-sem ${g.semExtra.cls}"><span class="as-sem-dot"></span>${U.esc(g.semExtra.label)}</span>` : ''}
                  ${isOverdue(g) ? `<span class="as-sem as-sem-err"><span class="as-sem-dot"></span>Rata scaduta (${U.fmtDataIta(scadenzaRataIso)})</span>` : ''}
                  ${g.ricDaInviare.length > 0 ? `<span class="as-sem as-sem-warn"><span class="as-sem-dot"></span>📩 ${g.ricDaInviare.length} ricevut${g.ricDaInviare.length === 1 ? 'a' : 'e'} da inviare</span>` : ''}
                </div>
              </div>`;
          }).join('');

          box.querySelectorAll('[data-quick-inc]').forEach((btn) => btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const g = giocatori.find((x) => x.isc.idIscrizione === btn.dataset.quickInc);
            if (!g) return;
            const r = g.isc;
            if (g.resIsc > 0) {
              openRegistraPagamentoModal({
                idAtleta: r.idAtleta, idIscrizione: r.idIscrizione, nomeAtleta: r.nomeCompleto,
                tipoRicevuta: 'ISCRIZIONE_SOCIETA', importoSuggerito: g.resIsc,
                intestatario: r.intestatarioSuggerito, cfIntestatario: r.cfSuggerito,
                indirizzoIntestatario: r.indirizzoSuggerito, email: r.emailSuggerita,
                genitori: r.genitoriContatti || [],
                atletaDati: { nomeCompleto: r.nomeCompleto, codiceFiscale: r.cfAtleta || '', indirizzoCompleto: r.indirizzoAtleta || '', email: r.emailAtleta || '', minorenne: Boolean(r.minorenne) }
              }, ctx, () => renderPagamenti(root, ctx));
            } else {
              const ord = g.ordAtl.find((o) => Number(o.residuoFamiglia || 0) > 0);
              if (ord) {
                openRegistraPagamentoModal({
                  idAtleta: ord.idAtleta, idOrdine: ord.idOrdine, nomeAtleta: r.nomeCompleto,
                  tipoRicevuta: 'ACQUISTO_MATERIALE', intestatario: r.intestatarioSuggerito || r.nomeCompleto,
                  cfIntestatario: r.cfSuggerito, indirizzoIntestatario: r.indirizzoSuggerito, email: r.emailSuggerita || '',
                  genitori: r.genitoriContatti || ord.genitoriContatti || [],
                  atletaDati: { nomeCompleto: r.nomeCompleto, codiceFiscale: r.cfAtleta || '', indirizzoCompleto: r.indirizzoAtleta || '', email: r.emailAtleta || '', minorenne: Boolean(r.minorenne) },
                  importoSuggerito: ord.residuoFamiglia, causale: `Materiale sportivo: ${ord.descrizione} (x${ord.quantita})`
                }, ctx, () => renderPagamenti(root, ctx));
              } else {
                openSchedaPagamentiGiocatore(g);
              }
            }
          }));
          box.querySelectorAll('[data-open-pag]').forEach((rowEl) => rowEl.addEventListener('click', (e) => {
            if (e.target && e.target.closest('a, button, .as-action-btns, .as-wa-btn, .as-call-btn')) return;
            const g = giocatori.find((x) => x.isc.idIscrizione === rowEl.dataset.openPag);
            if (!g) return;
            rowEl.classList.add('as-row-loading');
            setTimeout(() => {
              openSchedaPagamentiGiocatore(g);
              rowEl.classList.remove('as-row-loading');
            }, 60);
          }));
        }

        U.$('pagSearch').addEventListener('input', () => { qSearch = U.$('pagSearch').value; updatePagList(); });
        const bSimP = U.$('btnGoSimPag');
        if (bSimP) bSimP.addEventListener('click', () => { if (window.AS_NAVIGATE) window.AS_NAVIGATE('simulatore'); });
        U.$('pagScadRata').addEventListener('change', async () => {
          scadenzaRataIso = U.$('pagScadRata').value || '';
          try { localStorage.setItem(SCAD_KEY, scadenzaRataIso); } catch (_) {}
          if (ctx.sharedPrefs) ctx.sharedPrefs.scadenzaRataAttiva = scadenzaRataIso;
          if (ctx.mode === 'LIVE') {
            window.AS_API.callApi('fase5.saveSharedPrefs', { scadenzaRataAttiva: scadenzaRataIso }).then((r) => {
              if (r && r.ok) U.toast('Scadenza rata sincronizzata per tutti i dispositivi!');
            });
          }
          draw();
        });
        U.$('pagSortSel').addEventListener('change', () => { sortBy = U.$('pagSortSel').value; updatePagList(); });
        pane.querySelectorAll('[data-pfi]').forEach((b) => b.addEventListener('click', () => { filtro = b.dataset.pfi; updatePagList(); }));
        U.$('btnPagLibero').addEventListener('click', () => openRegistraPagamentoModal({}, ctx, () => renderPagamenti(root, ctx)));
        updatePagList();
      } else {
        pane.innerHTML = `
          <div class="card">
            <h2 class="card-title">Ordini Materiale Esterni (${ordiniEsterni.length})</h2>
            <div class="as-clist mt-12">
              ${ordiniEsterni.length === 0 ? '<div class="muted">Nessun ordine materiale di esterni.</div>' : ordiniEsterni.map((o) => {
                const sem = semStato(o.importoDovutoFamiglia !== undefined ? o.importoDovutoFamiglia : (o.importoDovuto || o.residuoFamiglia), o.importoPagato || 0, o.residuoFamiglia, 'Materiale');
                return `
                  <div class="as-crow" data-open-est="${U.esc(o.idOrdine)}">
                    <div class="as-crow-main">
                      <div class="as-cname-line"><span class="as-cname">${U.esc(o.nomeAtleta)}</span></div>
                      <div class="as-cmeta"><span>${U.esc(o.descrizione)} (x${o.quantita})</span></div>
                    </div>
                    <div class="as-crow-right">
                      <span class="as-sem ${sem.cls}"><span class="as-sem-dot"></span>${o.residuoFamiglia > 0 ? U.euro(o.residuoFamiglia) : 'Pagato'}</span>
                    </div>
                  </div>`;
              }).join('')}
            </div>
          </div>
        `;
        pane.querySelectorAll('[data-open-est]').forEach((rowEl) => rowEl.addEventListener('click', () => {
          const ord = ordiniEsterni.find((x) => x.idOrdine === rowEl.dataset.openEst);
          if (!ord) return;
          if (ord.residuoFamiglia <= 0) {
            openSchedaRicevuteOrdineModal(ord, ctx, () => renderPagamenti(root, ctx));
            return;
          }
          openRegistraPagamentoModal({
            idAtleta: ord.idAtleta, idOrdine: ord.idOrdine, nomeAtleta: ord.nomeAtleta,
            tipoRicevuta: 'ACQUISTO_MATERIALE', intestatario: ord.nomeAtleta, email: ord.email || '',
            importoSuggerito: ord.residuoFamiglia, causale: `Materiale sportivo: ${ord.descrizione} (x${ord.quantita})`
          }, ctx, () => renderPagamenti(root, ctx));
        }));
      }
    }
    draw();
  }

  window.AS_FASE3 = { openRegistraPagamentoModal, openModificaRicevutaModal, openInviaRicevutaEmailModal, renderPagamenti, renderMateriale, renderEconomia };
})();
