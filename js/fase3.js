/**
 * Modulo Frontend Fase 3 — Economia, Ricevute PDF, Modulo Iscrizione PDF, Materiale & Tesoreria
 * ASD Arten Seren Calcio (v2.2.0-fase3)
 */
(function () {
  const U = window.AS_UTILS;

  function isDirezione(ctx) { return ctx.user && ctx.user.ruolo === 'DIREZIONE'; }

  // =========================================================================
  // MODALE REGISTRA PAGAMENTO & EMISSIONE RICEVUTA PDF (riutilizzabile)
  // =========================================================================
  function openRegistraPagamentoModal(opts, ctx, onSaved) {
    const o = opts || {};
    const bodyHtml = `
      <div class="grid cols-2">
        <div>
          <label class="label-sm">Tipo ricevuta</label>
          <select class="select select-sm" id="pTipoRic">
            <option value="STANDARD">Ricevuta Standard (Quota / Kit)</option>
            <option value="EROGAZIONE_LIBERALE">Erogazione Liberale</option>
          </select>
        </div>
        <div>
          <label class="label-sm">Data pagamento</label>
          <input type="date" class="input input-sm" id="pData" value="${U.todayIsoLocal()}">
        </div>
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
            <option value="CONTANTI">Contanti (non tracciabile)</option>
          </select>
        </div>
        <div style="grid-column:1 / -1;">
          <label class="label-sm">Intestatario ricevuta (Genitore o Atleta maggiorenne) *</label>
          <input class="input input-sm" id="pIntest" value="${U.esc(o.intestatario || '')}" style="text-transform:uppercase;">
        </div>
        <div>
          <label class="label-sm">Codice Fiscale intestatario</label>
          <input class="input input-sm" id="pCf" value="${U.esc(o.cfIntestatario || '')}" maxlength="16" style="text-transform:uppercase;">
        </div>
        <div>
          <label class="label-sm">Email per invio ricevuta (opz.)</label>
          <input type="email" class="input input-sm" id="pEmail" value="${U.esc(o.email || '')}">
        </div>
        <div style="grid-column:1 / -1;">
          <label class="label-sm">Indirizzo intestatario</label>
          <input class="input input-sm" id="pIndirizzo" value="${U.esc(o.indirizzoIntestatario || '')}" style="text-transform:uppercase;">
        </div>
        <div style="grid-column:1 / -1;">
          <label class="label-sm">Causale</label>
          <input class="input input-sm" id="pCausale" value="${U.esc(o.causale || ('Quota iscrizione stagione ' + (ctx.stagioneAttiva || '2026/2027')))}">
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
      subtitle: o.nomeAtleta ? `Atleta: ${o.nomeAtleta}` : 'Emissione ricevuta fiscale + sincronizzazione Tesoreria',
      bodyHtml, footerHtml, wide: true
    });
    if (!modal) return;

    U.$('pCancelBtn').addEventListener('click', modal.close);
    U.$('pSaveBtn').addEventListener('click', async () => {
      const imp = parseFloat(U.$('pImporto').value);
      const intest = U.$('pIntest').value.trim().toUpperCase();
      if (!imp || imp <= 0) { U.toast('Inserisci un importo valido.'); return; }
      if (!intest) { U.toast('Inserisci l\'intestatario della ricevuta.'); return; }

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
        tipoRicevuta: U.$('pTipoRic').value,
        dataPagamento: U.$('pData').value,
        importoPagato: imp,
        metodoPagamento: U.$('pMetodo').value,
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
        <div class="flex gap-8 mt-8" style="flex-wrap:wrap;">
          ${d.linkPdf ? `<a href="${U.esc(d.linkPdf)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Apri PDF su Drive</a>` : ''}
          ${d.idPagamento ? `<button type="button" class="btn btn-secondary btn-sm" id="pSendMailBtn">Invia PDF via Email</button>` : ''}
        </div>
      `;
      btn.classList.add('hidden');
      if (onSaved) onSaved();

      const smBtn = U.$('pSendMailBtn');
      if (smBtn) {
        smBtn.addEventListener('click', async () => {
          const to = emailVal || prompt('Inserisci l\'indirizzo email a cui inviare la ricevuta PDF:');
          if (!to) return;
          smBtn.disabled = true; smBtn.textContent = 'Invio...';
          const mRes = await window.AS_API.callApi('pagamenti.inviaRicevuta', { idPagamento: d.idPagamento, email: to });
          smBtn.disabled = false; smBtn.textContent = 'Invia PDF via Email';
          U.toast(mRes.ok ? mRes.message : mRes.error);
        });
      }
    });
  }

  // =========================================================================
  // VISTA: ABBIGLIAMENTO / MATERIALE & LISTINO
  // =========================================================================
  async function renderMateriale(root, ctx) {
    let ordini = [], listino = [], atleti = [];
    if (ctx.mode === 'LIVE') {
      const [oRes, lRes, aRes] = await Promise.all([
        window.AS_API.callApi('ordiniMateriale.list', {}),
        window.AS_API.callApi('listino.list', {}),
        window.AS_API.callApi('atleti.list', {})
      ]);
      if (!oRes.ok) { root.innerHTML = `<div class="alert alert-err">${U.esc(oRes.error)}</div>`; return; }
      ordini = (oRes.data && oRes.data.ordini) || [];
      listino = (lRes.ok && lRes.data && lRes.data.listino) || [];
      atleti = (aRes.ok && aRes.data && aRes.data.atleti) || [];
    } else {
      listino = [{ idVoce: 'KIT-000001', nomeVoce: 'KIT START ABBIGLIAMENTO COMPLETO', prezzoVendita: 120, gratuitoPrimaSquadra: true }];
    }

    let tab = 'ordini';
    function draw() {
      root.innerHTML = `
        <div class="subtabs">
          <button type="button" class="subtab ${tab === 'ordini' ? 'active' : ''}" data-mt="ordini">Ordini Materiale (${ordini.length})</button>
          <button type="button" class="subtab ${tab === 'listino' ? 'active' : ''}" data-mt="listino">Listino Prezzi (${listino.length})</button>
        </div>
        <div id="matTabRoot"></div>
      `;
      root.querySelectorAll('[data-mt]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.mt; draw(); }));

      const pane = U.$('matTabRoot');
      if (tab === 'ordini') {
        pane.innerHTML = `
          <div class="card">
            <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
              <h2 class="card-title" style="margin:0;">Ordini Abbigliamento &amp; Kit</h2>
              <button type="button" class="btn btn-primary btn-sm" id="btnNewOrdine">+ Nuovo Ordine</button>
            </div>
            <div class="table-wrap mt-12">
              <table class="data-table">
                <thead><tr><th>Atleta</th><th>Articolo / Taglia</th><th>Stato</th><th>Dovuto / Residuo</th><th>Azioni</th></tr></thead>
                <tbody>
                  ${ordini.map((o) => `
                    <tr>
                      <td><strong>${U.esc(o.nomeAtleta)}</strong><div class="muted" style="font-size:11px;">${U.esc(o.categoria)} · ${U.fmtDataIta(o.dataOrdine)}</div></td>
                      <td>${U.esc(o.descrizione)} (x${o.quantita})<div class="muted" style="font-size:11px;">Taglia: ${U.esc(o.taglie || '—')}</div></td>
                      <td>
                        <select class="select select-sm" data-stato-ord="${U.esc(o.idOrdine)}" style="min-width:130px;">
                          ${['RICHIESTO','ORDINATO','ARRIVATO','CONSEGNATO','ANNULLATO'].map((s) => `<option value="${s}" ${o.statoOrdine === s ? 'selected' : ''}>${s}</option>`).join('')}
                        </select>
                      </td>
                      <td class="mono">
                        ${o.gratuitoPrimaSquadra ? '<span class="badge badge-ok">Gratuito 1ª Sq.</span>'
                          : o.borsaSolidaleAttiva && o.importoDovutoFamiglia <= 0 ? '<span class="badge badge-ok">Borsa Solidale</span>'
                          : `<strong>${U.euro(o.importoDovutoFamiglia)}</strong><div class="muted" style="font-size:11px;">Residuo: ${U.euro(o.residuoFamiglia)}</div>`}
                      </td>
                      <td>
                        ${o.residuoFamiglia > 0 ? `<button type="button" class="btn btn-secondary btn-sm" data-pag-ord="${U.esc(o.idOrdine)}">Incassa</button>` : '<span class="badge badge-ok">OK</span>'}
                      </td>
                    </tr>`).join('') || '<tr><td colspan="5" class="muted">Nessun ordine materiale registrato.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        `;

        U.$('btnNewOrdine').addEventListener('click', () => {
          const bodyHtml = `
            <div class="grid cols-2">
              <div style="grid-column:1 / -1;">
                <label class="label-sm">Atleta *</label>
                <select class="select select-sm" id="oAtleta">
                  ${atleti.map((a) => `<option value="${U.esc(a.idAtleta)}">${U.esc(a.nomeCompleto)} (${U.esc(a.categoria || '—')})</option>`).join('')}
                </select>
              </div>
              <div style="grid-column:1 / -1;">
                <label class="label-sm">Articolo / Kit *</label>
                <select class="select select-sm" id="oVoce">
                  ${listino.map((m) => `<option value="${U.esc(m.idVoce)}">${U.esc(m.nomeVoce)} (${U.euro(m.prezzoVendita)})</option>`).join('')}
                </select>
              </div>
              <div><label class="label-sm">Quantità</label><input type="number" min="1" value="1" class="input input-sm" id="oQta"></div>
              <div><label class="label-sm">Taglia</label><input class="input input-sm" id="oTaglia" placeholder="es. S / M / 2XS" style="text-transform:uppercase;"></div>
              <div style="grid-column:1 / -1;">
                <label class="toggle-pill"><input type="checkbox" id="oBorsa"><span>Copri con Borsa Solidale Materiale</span></label>
              </div>
            </div>
          `;
          const m = U.openModal({ title: 'Nuovo Ordine Materiale', bodyHtml, footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="oSaveBtn">Salva ordine</button>' });
          if (!m) return;
          U.$('oSaveBtn').addEventListener('click', async () => {
            if (ctx.mode !== 'LIVE') { U.toast('Ordine simulato.'); m.close(); return; }
            const r = await window.AS_API.callApi('ordiniMateriale.save', {
              idAtleta: U.$('oAtleta').value, idVoce: U.$('oVoce').value,
              quantita: Number(U.$('oQta').value || 1), taglia: U.$('oTaglia').value.trim().toUpperCase(),
              borsaSolidaleAttiva: U.$('oBorsa').checked
            });
            U.toast(r.ok ? r.message : r.error);
            if (r.ok) { m.close(); renderMateriale(root, ctx); }
          });
        });

        pane.querySelectorAll('[data-stato-ord]').forEach((sel) => sel.addEventListener('change', async () => {
          if (ctx.mode !== 'LIVE') return;
          const r = await window.AS_API.callApi('ordiniMateriale.updateStato', { idOrdine: sel.dataset.statoOrd, statoOrdine: sel.value });
          U.toast(r.ok ? r.message : r.error);
        }));

        pane.querySelectorAll('[data-pag-ord]').forEach((b) => b.addEventListener('click', () => {
          const ord = ordini.find((x) => x.idOrdine === b.dataset.pagOrd);
          if (!ord) return;
          openRegistraPagamentoModal({
            idAtleta: ord.idAtleta, idOrdine: ord.idOrdine, nomeAtleta: ord.nomeAtleta,
            importoSuggerito: ord.residuoFamiglia, causale: `Materiale sportivo: ${ord.descrizione}`
          }, ctx, () => renderMateriale(root, ctx));
        }));
      } else {
        pane.innerHTML = `
          <div class="card">
            <h2 class="card-title">Listino Materiale ${isDirezione(ctx) ? '(Modificabile — Direzione)' : '(Sola lettura — Segreteria)'}</h2>
            <div class="table-wrap mt-8">
              <table class="data-table">
                <thead><tr><th>Articolo / Kit</th><th>Prezzo</th><th>1ª Squadra</th>${isDirezione(ctx) ? '<th>Azione</th>' : ''}</tr></thead>
                <tbody>
                  ${listino.map((m) => `
                    <tr>
                      <td><strong>${U.esc(m.nomeVoce)}</strong><div class="muted" style="font-size:11px;">${U.esc(m.idVoce)} · ${U.esc(m.tipoVoce)}</div></td>
                      <td class="mono"><strong>${U.euro(m.prezzoVendita)}</strong></td>
                      <td>${m.gratuitoPrimaSquadra ? '<span class="badge badge-ok">Gratuito</span>' : '<span class="muted">A pagamento</span>'}</td>
                      ${isDirezione(ctx) ? `<td><button type="button" class="btn btn-secondary btn-sm" data-edit-prz="${U.esc(m.idVoce)}">Modifica €</button></td>` : ''}
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;
        pane.querySelectorAll('[data-edit-prz]').forEach((b) => b.addEventListener('click', async () => {
          const item = listino.find((x) => x.idVoce === b.dataset.editPrz);
          const nuovo = prompt(`Nuovo prezzo (€) per ${item.nomeVoce}:`, item.prezzoVendita);
          if (nuovo === null) return;
          const r = await window.AS_API.callApi('listino.updatePrezzo', { idVoce: item.idVoce, prezzoVendita: parseFloat(nuovo.replace(',', '.')) });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) renderMateriale(root, ctx);
        }));
      }
    }
    draw();
  }

  // =========================================================================
  // VISTA: RICEVUTE, PAGAMENTI & TESORERIA (Totali & Tesoreria SOLO DIREZIONE)
  // =========================================================================
  async function renderEconomia(root, ctx) {
    if (!isDirezione(ctx)) {
      root.innerHTML = `
        <div class="card card-accent">
          <h2 class="card-title">Emissione Ricevute &amp; Pagamenti (Segreteria)</h2>
          <p class="muted" style="font-size:13.5px;">Puoi emettere una nuova ricevuta libera/erogazione qui sotto oppure registrare pagamenti direttamente dalla scheda del singolo atleta (menu <strong>Atleti</strong>).</p>
          <button type="button" class="btn btn-primary btn-sm mt-8" id="btnRicLibera">+ Nuova Ricevuta / Erogazione PDF</button>
        </div>
        <div class="alert alert-info mt-12">Totali incassati societari, bilancio Tesoreria e annullamento ricevute sono riservati alla sola <strong>Direzione</strong>.</div>
      `;
      U.$('btnRicLibera').addEventListener('click', () => openRegistraPagamentoModal({}, ctx, null));
      return;
    }

    let pagData = { totaleIncassato: 0, pagamenti: [] }, tesData = { entrate: 0, uscite: 0, saldo: 0, movimenti: [] };
    if (ctx.mode === 'LIVE') {
      const [pRes, tRes] = await Promise.all([
        window.AS_API.callApi('pagamenti.listGlobaleTotali', {}),
        window.AS_API.callApi('tesoreria.get', {})
      ]);
      if (pRes.ok && pRes.data) pagData = pRes.data;
      if (tRes.ok && tRes.data) tesData = tRes.data;
    }

    let tab = 'ricevute';
    function draw() {
      root.innerHTML = `
        <div class="grid kpi-grid">
          <div class="kpi"><div class="kpi-label">Incassato ricevute</div><div class="kpi-val" style="color:var(--ok);font-size:21px;">${U.euro(pagData.totaleIncassato)}</div></div>
          <div class="kpi"><div class="kpi-label">Entrate Tesoreria</div><div class="kpi-val" style="color:var(--ok);font-size:21px;">${U.euro(tesData.entrate)}</div></div>
          <div class="kpi"><div class="kpi-label">Uscite Tesoreria</div><div class="kpi-val" style="color:var(--err);font-size:21px;">${U.euro(tesData.uscite)}</div></div>
          <div class="kpi"><div class="kpi-label">Saldo Tesoreria</div><div class="kpi-val orange" style="font-size:21px;">${U.euro(tesData.saldo)}</div></div>
        </div>

        <div class="subtabs mt-12">
          <button type="button" class="subtab ${tab === 'ricevute' ? 'active' : ''}" data-et="ricevute">Ricevute emesse (${pagData.pagamenti.length})</button>
          <button type="button" class="subtab ${tab === 'tesoreria' ? 'active' : ''}" data-et="tesoreria">Tesoreria (${tesData.movimenti.length})</button>
        </div>
        <div id="ecoPane"></div>
      `;
      root.querySelectorAll('[data-et]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.et; draw(); }));
      const pane = U.$('ecoPane');

      if (tab === 'ricevute') {
        pane.innerHTML = `
          <div class="card">
            <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
              <h2 class="card-title" style="margin:0;">Registro Ricevute PDF</h2>
              <button type="button" class="btn btn-primary btn-sm" id="btnNewRicDir">+ Nuova Ricevuta / Erogazione</button>
            </div>
            <div class="table-wrap mt-12">
              <table class="data-table">
                <thead><tr><th>Numero / Data</th><th>Intestatario / Atleta</th><th>Importo</th><th>Stato</th><th>Azioni</th></tr></thead>
                <tbody>
                  ${pagData.pagamenti.map((p) => `
                    <tr>
                      <td><strong class="mono">${U.esc(p.numeroRicevuta)}</strong>${p.versione > 1 ? ` <span class="badge badge-muted">v${p.versione}</span>` : ''}<div class="muted" style="font-size:11px;">${U.fmtDataIta(p.dataPagamento)} · ${U.esc(p.metodoPagamento)}</div></td>
                      <td><strong>${U.esc(p.intestatario)}</strong><div class="muted" style="font-size:11px;">${U.esc(p.nomeAtleta || p.causale)}</div></td>
                      <td class="mono"><strong>${U.euro(p.importoPagato)}</strong></td>
                      <td><span class="badge ${p.stato === 'ANNULLATO' ? 'badge-err' : 'badge-ok'}">${U.esc(p.stato)}</span></td>
                      <td>
                        <div class="flex gap-8" style="flex-wrap:wrap;">
                          ${p.linkPdf ? `<a href="${U.esc(p.linkPdf)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">PDF</a>` : ''}
                          ${p.stato !== 'ANNULLATO' ? `<button type="button" class="btn btn-secondary btn-sm" data-mail-ric="${U.esc(p.idPagamento)}">Email</button>` : ''}
                          ${p.stato !== 'ANNULLATO' ? `<button type="button" class="btn btn-danger btn-sm" data-ann-ric="${U.esc(p.idPagamento)}">Annulla</button>` : ''}
                        </div>
                      </td>
                    </tr>`).join('') || '<tr><td colspan="5" class="muted">Nessuna ricevuta emessa.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        `;
        U.$('btnNewRicDir').addEventListener('click', () => openRegistraPagamentoModal({}, ctx, () => renderEconomia(root, ctx)));
        pane.querySelectorAll('[data-mail-ric]').forEach((b) => b.addEventListener('click', async () => {
          const to = prompt('Indirizzo email destinatario:');
          if (!to) return;
          const r = await window.AS_API.callApi('pagamenti.inviaRicevuta', { idPagamento: b.dataset.mailRic, email: to });
          U.toast(r.ok ? r.message : r.error);
        }));
        pane.querySelectorAll('[data-ann-ric]').forEach((b) => b.addEventListener('click', async () => {
          const motivo = prompt('Motivo annullamento ricevuta (obbligatorio, tracciato in Audit Log):');
          if (!motivo) return;
          const r = await window.AS_API.callApi('pagamenti.annulla', { idPagamento: b.dataset.annRic, motivo });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) renderEconomia(root, ctx);
        }));
      } else {
        pane.innerHTML = `
          <div class="card">
            <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
              <h2 class="card-title" style="margin:0;">Movimenti Tesoreria</h2>
              <button type="button" class="btn btn-primary btn-sm" id="btnNewTes">+ Nuovo Movimento</button>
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
              <div><label class="label-sm">Tipo</label><select class="select select-sm" id="tTipo"><option value="USCITA">Uscita</option><option value="ENTRATA">Entrata</option></select></div>
              <div><label class="label-sm">Data</label><input type="date" class="input input-sm" id="tData" value="${U.todayIsoLocal()}"></div>
              <div><label class="label-sm">Importo (€) *</label><input type="number" step="0.01" min="0.01" class="input input-sm" id="tImp"></div>
              <div><label class="label-sm">Categoria</label><input class="input input-sm" id="tCat" placeholder="es. CAMPI / SPONSOR / MATERIALE" style="text-transform:uppercase;"></div>
              <div style="grid-column:1 / -1;"><label class="label-sm">Descrizione *</label><input class="input input-sm" id="tDesc"></div>
            </div>
          `;
          const m = U.openModal({ title: 'Nuovo Movimento Tesoreria', bodyHtml, footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="tSaveBtn">Registra</button>' });
          if (!m) return;
          U.$('tSaveBtn').addEventListener('click', async () => {
            const r = await window.AS_API.callApi('tesoreria.save', {
              tipo: U.$('tTipo').value, data: U.$('tData').value,
              importo: parseFloat(U.$('tImp').value), categoriaContabile: U.$('tCat').value, descrizione: U.$('tDesc').value
            });
            U.toast(r.ok ? r.message : r.error);
            if (r.ok) { m.close(); renderEconomia(root, ctx); }
          });
        });
      }
    }
    draw();
  }

  window.AS_FASE3 = { openRegistraPagamentoModal, renderMateriale, renderEconomia };
})();
