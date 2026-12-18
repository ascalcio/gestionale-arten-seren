/**
 * Modulo Frontend Fase 2 — Allineato 100% a 04_AnagraficheFase2.gs (v2.1.0-fase2)
 * ASD Arten Seren Calcio: Anagrafiche, Iscrizioni, Visite Mediche, Famiglie & Documenti Drive privati.
 */
(function () {
  const U = window.AS_UTILS;

  const DEMO_GENITORI = [
    { idGenitore: 'GEN-000001', cognome: 'BELLINI', nome: 'MARCO', nomeCompleto: 'BELLINI MARCO', codiceFiscale: 'BLLMRC82A12D530X', telefono: '3331112233', email: 'marco.bellini@demo.local', parentela: 'PADRE' },
    { idGenitore: 'GEN-000002', cognome: 'FONTANA', nome: 'ELENA', nomeCompleto: 'FONTANA ELENA', codiceFiscale: 'FNTLNE85C55D530Z', telefono: '3474445566', email: 'elena.fontana@demo.local', parentela: 'MADRE' }
  ];

  const DEMO_ATLETI = [
    {
      idAtleta: 'ATL-000001', cognome: 'BELLINI', nome: 'TOMMASO', nomeCompleto: 'BELLINI TOMMASO',
      dataNascita: '2016-04-12', sesso: 'M', minorenne: true, codiceFiscale: 'BLLTMS16D12D530A',
      categoria: 'PULCINI', statoTesseramento: 'TESSERATO', telefono: '', email: '',
      statoVisita: 'VALIDA', scadenzaVisita: '2027-06-30', tipoVisita: 'NON AGONISTICA',
      tipoQuota: 'STANDARD', quotaBase: 250, scontoFratelliImporto: 125, importoDovutoFamiglia: 125,
      genitoriContatti: [DEMO_GENITORI[0]], note: 'Fratello di Matteo (sconto 50% sulla quota più bassa).'
    },
    {
      idAtleta: 'ATL-000002', cognome: 'BELLINI', nome: 'MATTEO', nomeCompleto: 'BELLINI MATTEO',
      dataNascita: '2013-09-20', sesso: 'M', minorenne: true, codiceFiscale: 'BLLMTT13P20D530B',
      categoria: 'GIOVANISSIMI', statoTesseramento: 'TESSERATO', telefono: '', email: '',
      statoVisita: 'IN_SCADENZA', scadenzaVisita: '2027-01-10', tipoVisita: 'AGONISTICA',
      tipoQuota: 'STANDARD', quotaBase: 350, scontoFratelliImporto: 0, importoDovutoFamiglia: 350,
      genitoriContatti: [DEMO_GENITORI[0]], note: ''
    },
    {
      idAtleta: 'ATL-000003', cognome: 'ZANELLA', nome: 'LUCA', nomeCompleto: 'ZANELLA LUCA',
      dataNascita: '2004-06-15', sesso: 'M', minorenne: false, codiceFiscale: 'ZNLLCU04H15D530D',
      categoria: 'PRIMA SQUADRA', statoTesseramento: 'TESSERATO', telefono: '3409998877', email: 'luca.zanella@demo.local',
      statoVisita: 'VALIDA', scadenzaVisita: '2027-08-15', tipoVisita: 'AGONISTICA',
      tipoQuota: 'GRATUITA', quotaBase: 0, scontoFratelliImporto: 0, importoDovutoFamiglia: 0,
      genitoriContatti: [], note: 'Maggiorenne: telefono personale obbligatorio.'
    }
  ];

  const DEMO_DOCS = [
    { idDocumento: 'DOC-000001', idAtleta: 'ATL-000001', tipoDocumento: 'CERTIFICATO_MEDICO', nomeFile: 'Certificato_Bellini_Tommaso.pdf', dataCaricamento: '2026-07-02', linkDrive: '', stato: 'ATTIVO' }
  ];

  function isMister(ctx) { return ctx.user && ctx.user.ruolo === 'MISTER'; }
  function canWrite(ctx) { return ctx.user && (ctx.user.ruolo === 'DIREZIONE' || ctx.user.ruolo === 'SEGRETERIA'); }

  async function fetchAtleti(ctx) {
    if (ctx.mode === 'LIVE') {
      const res = await window.AS_API.callApi('atleti.list', {});
      if (!res.ok) throw new Error(res.error || 'Errore caricamento atleti.');
      return (res.data && Array.isArray(res.data.atleti)) ? res.data.atleti : [];
    }
    let list = DEMO_ATLETI.map((a) => Object.assign({}, a, { statoVisita: U.determinaStatoVisitaLocal(a.scadenzaVisita, ctx.giorniAlertVisita || 30) }));
    if (isMister(ctx) && Array.isArray(ctx.user.categorie) && ctx.user.categorie.length > 0) {
      const allowed = new Set(ctx.user.categorie.map((c) => String(c).toUpperCase()));
      list = list.filter((a) => allowed.has(String(a.categoria).toUpperCase()));
    }
    return list;
  }

  async function fetchGenitori(ctx) {
    if (ctx.mode === 'LIVE') {
      const res = await window.AS_API.callApi('genitori.list', {});
      if (!res.ok) throw new Error(res.error || 'Errore caricamento genitori.');
      return (res.data && Array.isArray(res.data.genitori)) ? res.data.genitori : [];
    }
    return DEMO_GENITORI.map((g) => {
      const figli = DEMO_ATLETI.filter((a) => (a.genitoriContatti || []).some((x) => x.idGenitore === g.idGenitore));
      return Object.assign({}, g, { figliCount: figli.length, figli: figli.map((f) => ({ idAtleta: f.idAtleta, nomeCompleto: f.nomeCompleto, categoria: f.categoria })) });
    });
  }

  // =========================================================================
  // VISTA 1: ATLETI & ISCRIZIONI
  // =========================================================================
  async function renderAtleti(root, ctx) {
    let atleti = [];
    try { atleti = await fetchAtleti(ctx); }
    catch (err) { root.innerHTML = `<div class="alert alert-err">${U.esc(err.message)}</div>`; return; }

    const filterState = { q: '', cat: 'TUTTE', vis: 'TUTTE' };
    const cats = ['TUTTE'].concat(Array.from(new Set(atleti.map((a) => a.categoria).filter(Boolean))));

    function draw() {
      const q = filterState.q.trim().toLowerCase();
      const filtrati = atleti.filter((a) => {
        if (filterState.cat !== 'TUTTE' && a.categoria !== filterState.cat) return false;
        if (filterState.vis !== 'TUTTE' && a.statoVisita !== filterState.vis) return false;
        if (q) {
          const hay = `${a.cognome} ${a.nome} ${a.categoria} ${a.codiceFiscale || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const nVal = atleti.filter((a) => a.statoVisita === 'VALIDA').length;
      const nAtt = atleti.filter((a) => a.statoVisita === 'IN_SCADENZA' || a.statoVisita === 'SCADUTA').length;

      root.innerHTML = `
        <div class="grid kpi-grid">
          <div class="kpi"><div class="kpi-label">Atleti</div><div class="kpi-val">${filtrati.length}</div><div class="kpi-sub">su ${atleti.length} totali</div></div>
          <div class="kpi"><div class="kpi-label">Visite valide</div><div class="kpi-val" style="color:var(--ok);">${nVal}</div><div class="kpi-sub">Idoneità attiva</div></div>
          <div class="kpi"><div class="kpi-label">Da rinnovare</div><div class="kpi-val" style="color:var(--warn);">${nAtt}</div><div class="kpi-sub">Scadute o in scad.</div></div>
        </div>

        <div class="card mt-12">
          <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
            <input type="search" id="atlSearch" class="input" style="max-width:340px;" placeholder="Cerca cognome, nome, categoria..." value="${U.esc(filterState.q)}">
            ${canWrite(ctx) ? `<button type="button" class="btn btn-primary btn-sm" id="btnNewAtleta">+ Nuova Iscrizione</button>` : ''}
          </div>
          <div class="chip-row mt-8">
            ${cats.map((c) => `<button type="button" class="chip ${filterState.cat === c ? 'active' : ''}" data-f-cat="${U.esc(c)}">${U.esc(c)}</button>`).join('')}
          </div>
          <div class="chip-row mt-8">
            ${[['TUTTE','Tutte visite'],['VALIDA','Valide'],['IN_SCADENZA','In scadenza'],['SCADUTA','Scadute'],['MANCANTE','Mancanti']]
              .map(([k, lbl]) => `<button type="button" class="chip ${filterState.vis === k ? 'active' : ''}" data-f-vis="${k}">${lbl}</button>`).join('')}
          </div>
        </div>

        <div class="card mt-12">
          ${filtrati.length === 0 ? '<div class="muted">Nessun atleta trovato.</div>' : `
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Atleta</th><th>Categoria</th><th>Contatto</th><th>Visita</th><th>Stato</th></tr></thead>
              <tbody>
                ${filtrati.map((a) => {
                  const minor = a.minorenne !== undefined ? a.minorenne : U.isMinorenne(a.dataNascita);
                  const g0 = (a.genitoriContatti || [])[0];
                  const tel = minor ? (g0 ? g0.telefono : a.telefono) : a.telefono;
                  const waUrl = U.makeWhatsAppUrl(tel, `Ciao, messaggio da ASD Arten Seren Calcio riguardo a ${a.nome} ${a.cognome}.`);
                  return `
                  <tr class="click-row" data-open-atl="${U.esc(a.idAtleta)}">
                    <td>
                      <strong>${U.esc(a.cognome)} ${U.esc(a.nome)}</strong>
                      <div class="muted" style="font-size:11.5px;">${U.fmtDataIta(a.dataNascita)} · ${minor ? 'Minorenne' : 'Maggiorenne'}</div>
                    </td>
                    <td><span class="badge badge-orange">${U.esc(a.categoria || '—')}</span></td>
                    <td>
                      ${tel ? `<span>${U.esc(tel)}</span>` : '<span class="muted">—</span>'}
                      ${waUrl ? ` <a href="${waUrl}" target="_blank" rel="noopener" class="badge badge-ok" style="text-decoration:none;" onclick="event.stopPropagation()">WA</a>` : ''}
                    </td>
                    <td>${U.badgeVisitaHtml(a.statoVisita, a.scadenzaVisita)}</td>
                    <td>${U.badgeTessHtml(a.statoTesseramento)}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>`}
        </div>
      `;

      const inp = U.$('atlSearch');
      inp.addEventListener('input', () => { filterState.q = inp.value; draw(); });
      root.querySelectorAll('[data-f-cat]').forEach((b) => b.addEventListener('click', () => { filterState.cat = b.dataset.fCat; draw(); }));
      root.querySelectorAll('[data-f-vis]').forEach((b) => b.addEventListener('click', () => { filterState.vis = b.dataset.fVis; draw(); }));
      root.querySelectorAll('[data-open-atl]').forEach((tr) => tr.addEventListener('click', () => {
        const a = atleti.find((x) => x.idAtleta === tr.dataset.openAtl);
        if (a) openAtletaDetailModal(a, ctx, () => renderAtleti(root, ctx));
      }));
      const btnNew = U.$('btnNewAtleta');
      if (btnNew) btnNew.addEventListener('click', () => openIscrizioneModal(null, ctx, () => renderAtleti(root, ctx)));
    }

    draw();
  }

  // ---- Modale Iscrizione 4 sezioni (collegata a atleti.save) ----
  function openIscrizioneModal(atleta, ctx, onSaved) {
    const isEdit = Boolean(atleta);
    const a = atleta || {
      idAtleta: '', cognome: '', nome: '', dataNascita: '', sesso: 'M', codiceFiscale: '',
      categoria: (ctx.categorie[0] || {}).categoria || 'PULCINI',
      statoTesseramento: 'DA_TESSERARE', telefono: '', email: '', tipoQuota: 'STANDARD',
      borsaSolidaleAttiva: false, note: '', genitoriContatti: []
    };
    const g0 = (a.genitoriContatti || [])[0] || { idGenitore: '', cognome: '', nome: '', codiceFiscale: '', telefono: '', email: '', parentela: 'GENITORE' };

    const catOpts = (ctx.categorie || []).map((c) =>
      `<option value="${U.esc(c.categoria)}" ${c.categoria === a.categoria ? 'selected' : ''}>${U.esc(c.categoria)}</option>`
    ).join('');

    const bodyHtml = `
      <form id="iscForm">
        <div class="form-section">
          <div class="form-section-title">1. Dati anagrafici atleta</div>
          <div class="grid cols-2">
            <div><label class="label-sm">Cognome *</label><input class="input input-sm" id="fCognome" value="${U.esc(a.cognome)}" required></div>
            <div><label class="label-sm">Nome *</label><input class="input input-sm" id="fNome" value="${U.esc(a.nome)}" required></div>
            <div><label class="label-sm">Data di nascita *</label><input class="input input-sm" type="date" id="fDataNasc" value="${U.esc(a.dataNascita)}" required></div>
            <div><label class="label-sm">Sesso</label>
              <select class="select select-sm" id="fSesso">
                <option value="M" ${a.sesso === 'M' ? 'selected' : ''}>M</option>
                <option value="F" ${a.sesso === 'F' ? 'selected' : ''}>F</option>
              </select>
            </div>
            <div style="grid-column:1 / -1;">
              <label class="label-sm">Codice Fiscale</label>
              <input class="input input-sm" id="fCf" value="${U.esc(a.codiceFiscale || '')}" maxlength="16" style="text-transform:uppercase;">
              <div id="fCfHint" class="muted" style="font-size:11.5px;margin-top:4px;"></div>
            </div>
          </div>
        </div>

        <div class="form-section">
          <div class="form-section-title">2. Categoria &amp; Quota stagione</div>
          <div class="grid cols-2">
            <div><label class="label-sm">Categoria</label><select class="select select-sm" id="fCat">${catOpts}</select></div>
            <div><label class="label-sm">Tipo quota</label>
              <select class="select select-sm" id="fTipoQuota">
                <option value="STANDARD" ${a.tipoQuota === 'STANDARD' ? 'selected' : ''}>Quota Standard</option>
                <option value="PRIMA_ISCRIZIONE" ${a.tipoQuota === 'PRIMA_ISCRIZIONE' ? 'selected' : ''}>Prima Iscrizione (no sconto fratelli)</option>
                <option value="GRATUITA" ${a.tipoQuota === 'GRATUITA' ? 'selected' : ''}>Gratuita</option>
              </select>
            </div>
            <div><label class="label-sm">Stato tesseramento</label>
              <select class="select select-sm" id="fStatoTess">
                <option value="DA_TESSERARE" ${a.statoTesseramento === 'DA_TESSERARE' ? 'selected' : ''}>Da tesserare</option>
                <option value="IN_CORSO" ${a.statoTesseramento === 'IN_CORSO' ? 'selected' : ''}>In corso</option>
                <option value="TESSERATO" ${a.statoTesseramento === 'TESSERATO' ? 'selected' : ''}>Tesserato</option>
              </select>
            </div>
            <div style="display:flex;align-items:flex-end;">
              <label class="toggle-pill" style="width:100%;">
                <input type="checkbox" id="fBorsa" ${a.borsaSolidaleAttiva ? 'checked' : ''}>
                <span>Borsa Solidale (totale)</span>
              </label>
            </div>
          </div>
          <div id="fFqBox" class="alert alert-info mt-8 hidden"></div>
        </div>

        <div class="form-section">
          <div class="form-section-title">3. Contatti atleta (<span id="lblAgeMode">Minorenne</span>)</div>
          <div class="grid cols-2">
            <div><label class="label-sm" id="lblAtlTel">Telefono atleta</label><input class="input input-sm" id="fTel" value="${U.esc(a.telefono || '')}"></div>
            <div><label class="label-sm">Email atleta</label><input class="input input-sm" type="email" id="fEmail" value="${U.esc(a.email || '')}"></div>
          </div>
        </div>

        <div class="form-section" id="secGenitore">
          <div class="form-section-title">4. Genitore / Tutore (obbligatorio per minorenni)</div>
          <div class="grid cols-2">
            <div><label class="label-sm">Cognome genitore *</label><input class="input input-sm" id="gCognome" value="${U.esc(g0.cognome || '')}"></div>
            <div><label class="label-sm">Nome genitore *</label><input class="input input-sm" id="gNome" value="${U.esc(g0.nome || '')}"></div>
            <div><label class="label-sm">Telefono genitore *</label><input class="input input-sm" id="gTel" value="${U.esc(g0.telefono || '')}"></div>
            <div><label class="label-sm">Email genitore</label><input class="input input-sm" type="email" id="gEmail" value="${U.esc(g0.email || '')}"></div>
            <div style="grid-column:1 / -1;"><label class="label-sm">Codice Fiscale genitore (deduplica fratelli)</label><input class="input input-sm" id="gCf" value="${U.esc(g0.codiceFiscale || '')}" maxlength="16" style="text-transform:uppercase;"></div>
          </div>
        </div>

        <div><label class="label-sm">Note</label><textarea class="input input-sm" id="fNote" rows="2">${U.esc(a.note || '')}</textarea></div>
      </form>
    `;

    const footerHtml = `
      <button type="button" class="btn btn-secondary btn-sm" id="mCancelBtn">Annulla</button>
      <button type="button" class="btn btn-primary btn-sm" id="mSaveBtn">${isEdit ? 'Salva modifiche' : 'Registra iscrizione'}</button>
    `;

    const modal = U.openModal({
      title: isEdit ? `Modifica ${a.cognome} ${a.nome}` : 'Nuova Iscrizione Atleta',
      subtitle: 'PDF Modulo di Iscrizione previsto in Fase 3',
      bodyHtml, footerHtml, wide: true
    });
    if (!modal) return;

    function refreshAgeAndFq() {
      const dob = U.$('fDataNasc').value;
      const minor = U.isMinorenne(dob);
      U.$('lblAgeMode').textContent = minor ? 'Minorenne: facoltativi' : 'Maggiorenne: telefono obbligatorio';
      U.$('lblAtlTel').textContent = minor ? 'Telefono atleta (opz.)' : 'Telefono atleta *';
      U.$('secGenitore').style.display = minor ? 'block' : 'none';

      const fq = U.checkFuoriQuotaClient(dob, U.$('fSesso').value, U.$('fCat').value, ctx.categorie, ctx.regoleFuoriQuota);
      const box = U.$('fFqBox');
      if (fq.text) {
        box.textContent = fq.text;
        box.className = `alert ${fq.warning ? 'alert-warn' : 'alert-info'} mt-8`;
      } else {
        box.classList.add('hidden');
      }
    }

    U.$('fDataNasc').addEventListener('change', () => {
      const sug = U.findSuggestedCategory(U.$('fDataNasc').value, ctx.categorie);
      if (sug && !isEdit) U.$('fCat').value = sug.categoria;
      refreshAgeAndFq();
    });
    U.$('fCat').addEventListener('change', refreshAgeAndFq);
    U.$('fSesso').addEventListener('change', refreshAgeAndFq);
    U.$('fCf').addEventListener('input', () => {
      const h = U.validateCodiceFiscaleHint(U.$('fCf').value);
      U.$('fCfHint').textContent = h.msg;
      U.$('fCfHint').style.color = h.ok ? 'var(--ok)' : 'var(--warn)';
    });
    refreshAgeAndFq();

    U.$('mCancelBtn').addEventListener('click', modal.close);
    U.$('mSaveBtn').addEventListener('click', async () => {
      const dob = U.$('fDataNasc').value;
      const minor = U.isMinorenne(dob);
      const payload = {
        idAtleta: a.idAtleta || '',
        cognome: U.$('fCognome').value.trim().toUpperCase(),
        nome: U.$('fNome').value.trim().toUpperCase(),
        dataNascita: dob,
        sesso: U.$('fSesso').value,
        codiceFiscale: U.$('fCf').value.trim().toUpperCase(),
        telefono: U.$('fTel').value.trim(),
        email: U.$('fEmail').value.trim(),
        note: U.$('fNote').value.trim(),
        genitori: minor ? [{
          idGenitore: g0.idGenitore || '',
          cognome: U.$('gCognome').value.trim().toUpperCase(),
          nome: U.$('gNome').value.trim().toUpperCase(),
          telefono: U.$('gTel').value.trim(),
          email: U.$('gEmail').value.trim(),
          codiceFiscale: U.$('gCf').value.trim().toUpperCase(),
          parentela: g0.parentela || 'GENITORE'
        }] : [],
        iscrizione: {
          categoria: U.$('fCat').value,
          tipoQuota: U.$('fTipoQuota').value,
          statoTesseramento: U.$('fStatoTess').value,
          borsaSolidaleAttiva: U.$('fBorsa').checked
        }
      };

      if (!payload.cognome || !payload.nome || !payload.dataNascita) { U.toast('Compila cognome, nome e data di nascita.'); return; }
      if (!minor && !payload.telefono) { U.toast('Per un atleta maggiorenne il telefono è obbligatorio.'); return; }
      if (minor && (!payload.genitori[0].cognome || !payload.genitori[0].nome || !payload.genitori[0].telefono)) {
        U.toast('Per un minorenne inserisci cognome, nome e telefono del genitore/tutore.'); return;
      }

      const btn = U.$('mSaveBtn');
      btn.disabled = true;
      btn.textContent = 'Salvataggio...';

      if (ctx.mode === 'LIVE') {
        const res = await window.AS_API.callApi('atleti.save', payload);
        btn.disabled = false;
        btn.textContent = isEdit ? 'Salva modifiche' : 'Registra iscrizione';
        if (!res.ok) { U.toast(res.error || 'Errore salvataggio.'); return; }
        U.toast(res.message || 'Iscrizione salvata su Google Sheets.');
      } else {
        if (isEdit) Object.assign(a, payload, payload.iscrizione);
        else DEMO_ATLETI.unshift(Object.assign({ idAtleta: `ATL-${String(DEMO_ATLETI.length + 1).padStart(6, '0')}`, nomeCompleto: `${payload.cognome} ${payload.nome}`, minorenne: minor, statoVisita: 'MANCANTE', scadenzaVisita: '', genitoriContatti: payload.genitori }, payload, payload.iscrizione));
        U.toast('Iscrizione salvata (anteprima locale).');
      }
      modal.close();
      if (onSaved) onSaved();
    });
  }

  // ---- Scheda atleta a tab (carica dettaglio completo via atleti.get in LIVE) ----
  async function openAtletaDetailModal(aSummary, ctx, onChanged) {
    let detail = { atleta: aSummary, documenti: DEMO_DOCS.filter((d) => d.idAtleta === aSummary.idAtleta), fratelli: [] };
    if (ctx.mode === 'LIVE') {
      const res = await window.AS_API.callApi('atleti.get', { idAtleta: aSummary.idAtleta });
      if (res.ok && res.data) detail = res.data;
    }
    const a = detail.atleta || aSummary;
    const docs = (detail.documenti || []).filter((d) => d.stato !== 'ARCHIVIATO' && d.stato !== 'SOSTITUITO');
    const minor = a.minorenne !== undefined ? a.minorenne : U.isMinorenne(a.dataNascita);

    const bodyHtml = `
      <div class="subtabs">
        <button type="button" class="subtab active" data-tab="ana">Anagrafica</button>
        <button type="button" class="subtab" data-tab="vis">Visite</button>
        ${!isMister(ctx) ? `<button type="button" class="subtab" data-tab="doc">Documenti Drive (${docs.length})</button>` : ''}
      </div>

      <div id="tabAna" class="tab-pane">
        <div class="sum-line"><span>Categoria</span><span class="badge badge-orange">${U.esc(a.categoria || '—')}</span></div>
        <div class="sum-line"><span>Data di nascita</span><span>${U.fmtDataIta(a.dataNascita)} (${minor ? 'Minorenne' : 'Maggiorenne'})</span></div>
        ${!isMister(ctx) ? `<div class="sum-line"><span>Codice Fiscale</span><span class="mono">${U.esc(a.codiceFiscale || '—')}</span></div>` : ''}
        <div class="sum-line"><span>Tesseramento</span>${U.badgeTessHtml(a.statoTesseramento)}</div>
        <div class="sum-line"><span>Contatto</span><span>${U.esc((minor && (a.genitoriContatti || [])[0] ? `${a.genitoriContatti[0].nomeCompleto} · ${a.genitoriContatti[0].telefono}` : a.telefono) || '—')}</span></div>
        ${!isMister(ctx) ? `<div class="sum-line"><span>Quota dovuta famiglia</span><strong class="mono">${U.euro(a.importoDovutoFamiglia || 0)}</strong></div>` : ''}
        ${(detail.fratelli && detail.fratelli.length) ? `<div class="alert alert-info mt-8">Fratelli collegati: ${detail.fratelli.map((f) => U.esc(f.nomeCompleto)).join(', ')}</div>` : ''}
      </div>

      <div id="tabVis" class="tab-pane hidden">
        <div class="sum-line"><span>Stato attuale</span>${U.badgeVisitaHtml(a.statoVisita, a.scadenzaVisita)}</div>
        ${a.tipoVisita ? `<div class="sum-line"><span>Tipo</span><span>${U.esc(a.tipoVisita)}</span></div>` : ''}
        ${canWrite(ctx) ? `<button type="button" class="btn btn-primary btn-sm mt-12" id="btnQuickVisita">Registra / Rinnova visita</button>` : ''}
      </div>

      ${!isMister(ctx) ? `
      <div id="tabDoc" class="tab-pane hidden">
        ${docs.length === 0 ? '<div class="muted">Nessun documento caricato.</div>' : docs.map((d) => `
          <div class="row-item mt-8">
            <div class="flex between">
              <strong>${U.docLabel(d.tipoDocumento)}</strong>
              ${d.linkDrive ? `<a href="${U.esc(d.linkDrive)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Apri Drive</a>` : '<span class="badge badge-muted">Locale</span>'}
            </div>
            <div class="muted" style="font-size:12px;">${U.esc(d.nomeFile)}</div>
          </div>`).join('')}
        ${canWrite(ctx) ? `
        <div class="upload-box mt-12">
          <label class="label-sm">Tipo documento</label>
          <select class="select select-sm" id="docTipoSel">
            <option value="MODULO_ISCRIZIONE_FIRMATO">Modulo iscrizione firmato</option>
            <option value="CERTIFICATO_MEDICO">Certificato medico</option>
            <option value="DOCUMENTO_IDENTITA">Documento d'identità</option>
            <option value="ALTRO">Altro documento</option>
          </select>
          <input type="file" id="docFileInp" accept="image/jpeg,image/png,image/webp,application/pdf" class="input input-sm">
          <button type="button" class="btn btn-primary btn-sm" id="btnUploadDoc">Carica su Drive privato</button>
        </div>` : ''}
      </div>` : ''}
    `;

    const footerHtml = canWrite(ctx) ? `<button type="button" class="btn btn-secondary btn-sm" id="btnEditAtl">Modifica dati</button>` : '';
    const modal = U.openModal({ title: `${a.cognome} ${a.nome}`, subtitle: `${a.idAtleta} · ${a.categoria || 'Senza categoria'}`, bodyHtml, footerHtml, wide: true });
    if (!modal) return;

    modal.body.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modal.body.querySelectorAll('[data-tab]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        modal.body.querySelectorAll('.tab-pane').forEach((p) => p.classList.add('hidden'));
        U.$({ ana: 'tabAna', vis: 'tabVis', doc: 'tabDoc' }[btn.dataset.tab]).classList.remove('hidden');
      });
    });

    const bEdit = U.$('btnEditAtl');
    if (bEdit) bEdit.addEventListener('click', () => { modal.close(); openIscrizioneModal(a, ctx, onChanged); });
    const bVis = U.$('btnQuickVisita');
    if (bVis) bVis.addEventListener('click', () => { modal.close(); openVisitaModal(a, ctx, onChanged); });
    const bUp = U.$('btnUploadDoc');
    if (bUp) bUp.addEventListener('click', async () => {
      const inp = U.$('docFileInp');
      if (!inp.files || !inp.files.length) { U.toast('Seleziona una foto o un PDF.'); return; }
      bUp.disabled = true; bUp.textContent = 'Caricamento...';
      try {
        const [fileObj] = await U.prepareAttachmentFiles(inp.files);
        const tipoDoc = U.$('docTipoSel').value;
        if (ctx.mode === 'LIVE') {
          const res = await window.AS_API.callApi('documenti.upload', {
            idAtleta: a.idAtleta, tipoDocumento: tipoDoc,
            fileName: fileObj.fileName, mimeType: fileObj.mimeType, base64Data: fileObj.base64Data
          });
          if (!res.ok) { U.toast(res.error); bUp.disabled = false; bUp.textContent = 'Carica su Drive privato'; return; }
          U.toast(res.message || 'Documento caricato su Drive privato.');
        } else {
          DEMO_DOCS.unshift({ idDocumento: `DOC-${Date.now()}`, idAtleta: a.idAtleta, tipoDocumento: tipoDoc, nomeFile: fileObj.fileName, dataCaricamento: U.todayIsoLocal(), stato: 'ATTIVO' });
          U.toast('Documento simulato caricato.');
        }
        modal.close();
        if (onChanged) onChanged();
      } catch (err) {
        U.toast(err.message);
        bUp.disabled = false; bUp.textContent = 'Carica su Drive privato';
      }
    });
  }

  function openVisitaModal(a, ctx, onSaved) {
    const bodyHtml = `
      <div class="grid cols-2">
        <div><label class="label-sm">Tipo certificato</label>
          <select class="select select-sm" id="vTipo">
            <option value="NON AGONISTICA" ${a.tipoVisita !== 'AGONISTICA' ? 'selected' : ''}>Non agonistica</option>
            <option value="AGONISTICA" ${a.tipoVisita === 'AGONISTICA' ? 'selected' : ''}>Agonistica</option>
          </select>
        </div>
        <div><label class="label-sm">Data scadenza *</label><input type="date" class="input input-sm" id="vScad" value="${U.esc(a.scadenzaVisita || '')}"></div>
      </div>
      <div class="mt-8"><label class="label-sm">Allegato certificato foto/PDF (opzionale, max 4 MB)</label><input type="file" class="input input-sm" id="vFile" accept="image/jpeg,image/png,image/webp,application/pdf"></div>
    `;
    const modal = U.openModal({ title: `Visita medica · ${a.nomeCompleto || (a.cognome + ' ' + a.nome)}`, bodyHtml, footerHtml: `<button type="button" class="btn btn-primary btn-sm" id="vSaveBtn">Salva visita</button>` });
    if (!modal) return;
    U.$('vSaveBtn').addEventListener('click', async () => {
      const scad = U.$('vScad').value;
      if (!scad) { U.toast('Inserisci la data di scadenza.'); return; }
      const btn = U.$('vSaveBtn'); btn.disabled = true; btn.textContent = 'Salvataggio...';
      try {
        let allegati = [];
        const f = U.$('vFile').files;
        if (f && f.length) allegati = await U.prepareAttachmentFiles(f);
        if (ctx.mode === 'LIVE') {
          const res = await window.AS_API.callApi('visite.save', {
            idAtleta: a.idAtleta, tipoCertificato: U.$('vTipo').value, dataScadenza: scad, allegati
          });
          if (!res.ok) { U.toast(res.error); btn.disabled = false; btn.textContent = 'Salva visita'; return; }
          U.toast(res.message || 'Visita medica salvata.');
        } else {
          a.scadenzaVisita = scad;
          a.statoVisita = U.determinaStatoVisitaLocal(scad, ctx.giorniAlertVisita || 30);
          U.toast('Visita aggiornata (anteprima locale).');
        }
        modal.close();
        if (onSaved) onSaved();
      } catch (err) { U.toast(err.message); btn.disabled = false; btn.textContent = 'Salva visita'; }
    });
  }

  // =========================================================================
  // VISTA 2: VISITE MEDICHE
  // =========================================================================
  async function renderVisite(root, ctx) {
    let visite = [], conteggi = { scadute: 0, inScadenza: 0, mancanti: 0, valide: 0 };
    try {
      if (ctx.mode === 'LIVE') {
        const res = await window.AS_API.callApi('visite.list', {});
        if (!res.ok) throw new Error(res.error);
        visite = (res.data && res.data.visite) || [];
        conteggi = (res.data && res.data.conteggi) || conteggi;
      } else {
        visite = await fetchAtleti(ctx);
        conteggi = {
          scadute: visite.filter((x) => x.statoVisita === 'SCADUTA').length,
          inScadenza: visite.filter((x) => x.statoVisita === 'IN_SCADENZA').length,
          mancanti: visite.filter((x) => x.statoVisita === 'MANCANTE').length,
          valide: visite.filter((x) => x.statoVisita === 'VALIDA').length
        };
      }
    } catch (e) { root.innerHTML = `<div class="alert alert-err">${U.esc(e.message)}</div>`; return; }

    const filter = { stato: 'TUTTE' };
    function draw() {
      const list = visite.filter((a) => filter.stato === 'TUTTE' || a.statoVisita === filter.stato);
      root.innerHTML = `
        <div class="grid kpi-grid">
          <div class="kpi"><div class="kpi-label">Scadute</div><div class="kpi-val" style="color:var(--err);">${conteggi.scadute}</div></div>
          <div class="kpi"><div class="kpi-label">In scadenza</div><div class="kpi-val" style="color:var(--warn);">${conteggi.inScadenza}</div></div>
          <div class="kpi"><div class="kpi-label">Mancanti</div><div class="kpi-val muted">${conteggi.mancanti}</div></div>
          <div class="kpi"><div class="kpi-label">Valide</div><div class="kpi-val" style="color:var(--ok);">${conteggi.valide}</div></div>
        </div>
        <div class="card mt-12">
          <div class="chip-row">
            ${[['TUTTE','Tutte'],['SCADUTA','Scadute'],['IN_SCADENZA','In scadenza'],['MANCANTE','Mancanti'],['VALIDA','Valide']]
              .map(([k, l]) => `<button type="button" class="chip ${filter.stato === k ? 'active' : ''}" data-vs="${k}">${l}</button>`).join('')}
          </div>
        </div>
        <div class="card mt-12">
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Atleta</th><th>Categoria</th><th>Stato visita</th><th>Azioni</th></tr></thead>
              <tbody>
                ${list.map((a) => `
                  <tr>
                    <td><strong>${U.esc(a.nomeCompleto)}</strong></td>
                    <td><span class="badge badge-orange">${U.esc(a.categoria || '—')}</span></td>
                    <td>${U.badgeVisitaHtml(a.statoVisita, a.scadenzaVisita)}</td>
                    <td>${canWrite(ctx) ? `<button type="button" class="btn btn-secondary btn-sm" data-rin="${U.esc(a.idAtleta)}">Aggiorna</button>` : '<span class="muted">Sola lettura</span>'}</td>
                  </tr>`).join('') || '<tr><td colspan="4" class="muted">Nessun atleta in questo stato.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      `;
      root.querySelectorAll('[data-vs]').forEach((b) => b.addEventListener('click', () => { filter.stato = b.dataset.vs; draw(); }));
      root.querySelectorAll('[data-rin]').forEach((b) => b.addEventListener('click', () => {
        const a = visite.find((x) => x.idAtleta === b.dataset.rin);
        if (a) openVisitaModal(a, ctx, () => renderVisite(root, ctx));
      }));
    }
    draw();
  }

  // =========================================================================
  // VISTA 3: FAMIGLIE & GENITORI
  // =========================================================================
  async function renderGenitori(root, ctx) {
    let genitori = [];
    try { genitori = await fetchGenitori(ctx); }
    catch (e) { root.innerHTML = `<div class="alert alert-err">${U.esc(e.message)}</div>`; return; }

    root.innerHTML = `
      <div class="card">
        <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
          <h2 class="card-title" style="margin:0;">Famiglie &amp; Genitori deduplicati (${genitori.length})</h2>
          ${canWrite(ctx) ? `<button type="button" class="btn btn-secondary btn-sm" id="btnRecalcFam">Ricalcola sconti fratelli</button>` : ''}
        </div>
        <div class="table-wrap mt-12">
          <table class="data-table">
            <thead><tr><th>Genitore / Tutore</th><th>Contatti</th><th>Figli collegati</th></tr></thead>
            <tbody>
              ${genitori.map((g) => {
                const wa = U.makeWhatsAppUrl(g.telefono, `Ciao ${g.nome}, messaggio dalla segreteria ASD Arten Seren Calcio.`);
                const nomi = (g.figli || []).map((f) => f.nomeCompleto).join(', ');
                return `
                <tr>
                  <td><strong>${U.esc(g.nomeCompleto)}</strong><div class="muted" style="font-size:11.5px;">${U.esc(g.codiceFiscale || '')}</div></td>
                  <td>${U.esc(g.telefono || '—')} ${wa ? `<a href="${wa}" target="_blank" rel="noopener" class="badge badge-ok" style="text-decoration:none;">WA</a>` : ''}<div class="muted" style="font-size:11.5px;">${U.esc(g.email || '')}</div></td>
                  <td>${(g.figliCount || 0) >= 2 ? `<span class="badge badge-orange">${g.figliCount} fratelli</span> ` : ''}${U.esc(nomi || '—')}</td>
                </tr>`;
              }).join('') || '<tr><td colspan="3" class="muted">Nessun genitore registrato.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
    const bRec = U.$('btnRecalcFam');
    if (bRec) bRec.addEventListener('click', async () => {
      if (ctx.mode === 'LIVE') {
        const res = await window.AS_API.callApi('iscrizioni.recalcolaFamiglia', {});
        U.toast(res.ok ? (res.message || 'Quote famiglia ricalcolate.') : res.error);
      } else {
        U.toast('Ricalcolo sconti fratelli simulato (anteprima locale).');
      }
    });
  }

  window.AS_FASE2 = { renderAtleti, renderVisite, renderGenitori };
})();
