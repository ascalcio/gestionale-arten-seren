/**
 * Modulo Frontend v2.5 — Dashboard Pro
 *  1. Prima Squadra: Risultati, Classifica, Prossima Partita & Disciplinare (Giocatori + Dirigenti)
 *  2. Azioni Richieste / Promemoria modificabili con scadenza
 *  3. Radar Giornaliero FIGC / LND Veneto, Belluno, Treviso + Bandi ASD
 * Si aggancia automaticamente alla Dashboard senza modificare app.js!
 */
(function () {
  const U = window.AS_UTILS;
  if (!U) return;

  function canEditDash(ctx) {
    const r = (ctx && ctx.user && ctx.user.ruolo) || '';
    return r === 'DIREZIONE' || r === 'SEGRETERIA' || r === 'MISTER';
  }

  function isLiveMode() {
    return window.APP_CONFIG && Boolean(window.APP_CONFIG.API_URL);
  }

  function daysDiffFromToday(iso) {
    if (!iso) return null;
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return null;
    return Math.round((d - t) / 86400000);
  }

  async function mountDashboardPro(viewRoot) {
    if (!viewRoot || viewRoot.querySelector('#dashProRoot')) return;

    const topWrap = document.createElement('div');
    topWrap.id = 'dashProRoot';
    topWrap.className = 'grid mt-12';
    topWrap.style.gap = '14px';

    // Inserisce in alto nella Dashboard subito dopo la griglia KPI (se presente), altrimenti in cima
    const firstCard = viewRoot.querySelector('.card');
    if (firstCard && firstCard.parentNode === viewRoot) {
      viewRoot.insertBefore(topWrap, firstCard);
    } else {
      viewRoot.prepend(topWrap);
    }

    let psData = {
      info: {
        campionato: 'Terza Categoria — Girone Belluno',
        posizione: '—', punti: '0', giocate: '0',
        ultimoRisultato: 'Da aggiornare',
        prossimaPartita: 'Da definire', prossimaDataOra: '', prossimaCampo: '', linkClassifica: ''
      },
      disciplinare: []
    };
    let promemoria = [];
    let radar = [];

    async function loadAll() {
      if (!isLiveMode()) {
        draw();
        return;
      }
      const [rPs, rPrm, rRad] = await Promise.all([
        window.AS_API.callApi('primaSquadra.get', {}),
        window.AS_API.callApi('promemoria.list', {}),
        window.AS_API.callApi('radar.list', {})
      ]);
      if (rPs.ok && rPs.data) psData = rPs.data;
      if (rPrm.ok && rPrm.data) promemoria = rPrm.data.promemoria || [];
      if (rRad.ok && rRad.data) radar = rRad.data.notizie || [];
      draw();
    }

    function draw() {
      const info = psData.info || {};
      const disc = psData.disciplinare || [];
      const nonConv = disc.filter((d) => d.statoConvocabilita === 'NON_CONVOCABILE' || d.giornateSqualifica > 0);
      const diffidati = disc.filter((d) => d.statoConvocabilita === 'DIFFIDATO' && d.giornateSqualifica <= 0);
      const aperti = promemoria.filter((p) => p.stato !== 'FATTO');
      const fatti = promemoria.filter((p) => p.stato === 'FATTO').slice(0, 4);

      topWrap.innerHTML = `
        <!-- 1. PRIMA SQUADRA: RISULTATI, CLASSIFICA, PROSSIMA PARTITA & DISCIPLINARE -->
        <div class="card card-accent" id="dashPrimaSquadraCard">
          <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
            <div>
              <h2 class="card-title" style="margin:0;">⚽ Prima Squadra — ${U.esc(info.campionato || 'Terza Categoria')}</h2>
              <div class="muted" style="font-size:12px;">Risultati, classifica, prossima gara e situazione disciplinare (giocatori &amp; dirigenti)</div>
            </div>
            <div class="flex gap-8" style="flex-wrap:wrap;">
              ${info.linkClassifica ? `<a href="${U.esc(info.linkClassifica)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Classifica online</a>` : ''}
              <button type="button" class="btn btn-secondary btn-sm" id="btnEditPsInfo">Aggiorna dati</button>
              <button type="button" class="btn btn-primary btn-sm" id="btnAddDisc">+ Sanzione / Squalifica</button>
            </div>
          </div>

          <div class="grid cols-3 mt-12" style="gap:10px;">
            <div class="row-item" style="display:block;">
              <div class="muted" style="font-size:11px;text-transform:uppercase;font-weight:700;">Ultimo Risultato</div>
              <div style="font-size:15px;font-weight:800;margin-top:4px;">${U.esc(info.ultimoRisultato || 'Da aggiornare')}</div>
            </div>
            <div class="row-item" style="display:block;">
              <div class="muted" style="font-size:11px;text-transform:uppercase;font-weight:700;">Classifica</div>
              <div style="font-size:15px;font-weight:800;margin-top:4px;color:var(--orange);">${U.esc(info.posizione || '—')}ª pos. · ${U.esc(info.punti || '0')} pt <span class="muted" style="font-size:12px;font-weight:500;">(${U.esc(info.giocate || '0')} G)</span></div>
            </div>
            <div class="row-item" style="display:block;">
              <div class="muted" style="font-size:11px;text-transform:uppercase;font-weight:700;">Prossima Partita</div>
              <div style="font-size:14px;font-weight:800;margin-top:4px;">${U.esc(info.prossimaPartita || 'Da definire')}</div>
              <div class="muted" style="font-size:11.5px;margin-top:2px;">${U.esc([info.prossimaDataOra, info.prossimaCampo].filter(Boolean).join(' · '))}</div>
            </div>
          </div>

          <div class="mt-12" style="border-top:1px solid var(--border);padding-top:10px;">
            <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:6px;">
              <strong style="font-size:13px;">Disciplinare &amp; Non Convocabili (Giocatori e Dirigenti)</strong>
              <div class="flex gap-8">
                <span class="badge ${nonConv.length ? 'badge-err' : 'badge-ok'}">${nonConv.length} non convocabili</span>
                ${diffidati.length ? `<span class="badge badge-warn">${diffidati.length} diffidati</span>` : ''}
              </div>
            </div>
            ${disc.length === 0 ? '<div class="muted mt-8" style="font-size:12.5px;">Nessun ammonito, espulso o squalificato registrato al momento.</div>' : `
            <div class="table-wrap mt-8">
              <table class="data-table">
                <thead><tr><th>Nominativo / Ruolo</th><th>Amm. / Esp.</th><th>Squalifica / Stato</th><th>Note</th><th></th></tr></thead>
                <tbody>
                  ${disc.map((d) => `
                    <tr>
                      <td>
                        <strong>${U.esc(d.nominativo)}</strong>
                        <span class="badge ${d.tipoSoggetto === 'DIRIGENTE' ? 'badge-orange' : 'badge-muted'}" style="margin-left:4px;">${U.esc(d.tipoSoggetto)}</span>
                      </td>
                      <td class="mono">🟨 ${d.ammonizioni} &nbsp; 🟥 ${d.espulsioni}</td>
                      <td>
                        ${d.statoConvocabilita === 'NON_CONVOCABILE' || d.giornateSqualifica > 0
                          ? `<span class="badge badge-err">NON CONVOCABILE${d.giornateSqualifica > 0 ? ` (${d.giornateSqualifica} gg)` : ''}</span>`
                          : d.statoConvocabilita === 'DIFFIDATO'
                          ? '<span class="badge badge-warn">DIFFIDATO</span>'
                          : '<span class="badge badge-ok">Disponibile</span>'}
                      </td>
                      <td class="muted" style="font-size:12px;">${U.esc(d.noteComunicato || '—')}</td>
                      <td>
                        <button type="button" class="btn btn-danger btn-sm" data-del-disc="${U.esc(d.idSanzione)}" title="Rimuovi">✕</button>
                      </td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>`}
          </div>
        </div>

        <!-- 2. BOX GIALLA: AZIONI RICHIESTE & PROMEMORIA UTENTI -->
        <div class="card" style="border:1.5px solid #F59E0B;background:rgba(245,158,11,0.08);">
          <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
            <div>
              <h2 class="card-title" style="margin:0;color:#FBBF24;">⚠️ Azioni Richieste &amp; Promemoria (${aperti.length})</h2>
              <div class="muted" style="font-size:12px;">Scadenze societarie, iscrizioni tornei, bilanci e attività da completare</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btnAddPromemoria">+ Aggiungi promemoria</button>
          </div>
          <div class="grid mt-12" style="gap:8px;">
            ${aperti.length === 0 ? '<div class="muted" style="font-size:13px;">Nessun promemoria aperto. Usa "+ Aggiungi promemoria" per inserire una scadenza o attività.</div>' : aperti.map((p) => {
              const gg = daysDiffFromToday(p.scadenza);
              const badgeScad = p.scadenza
                ? `<span class="badge ${gg !== null && gg <= 7 ? 'badge-err' : 'badge-warn'}">Scad: ${U.fmtDataIta(p.scadenza)}${gg !== null && gg < 0 ? ' (SCADUTO)' : ''}</span>`
                : '';
              return `
                <div class="row-item" style="justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                  <div>
                    <div style="font-weight:700;">${U.esc(p.titolo)} ${badgeScad}</div>
                    ${p.note ? `<div class="muted" style="font-size:12px;margin-top:2px;">${U.esc(p.note)}</div>` : ''}
                    ${p.linkDoc ? `<div class="mt-4"><a href="${U.esc(p.linkDoc)}" target="_blank" rel="noopener" style="font-size:12px;color:var(--orange);">Apri documento allegato ↗</a></div>` : ''}
                  </div>
                  <div class="flex gap-8">
                    <button type="button" class="btn btn-secondary btn-sm" data-done-prm="${U.esc(p.idPromemoria)}">✓ Fatto</button>
                    <button type="button" class="btn btn-danger btn-sm" data-del-prm="${U.esc(p.idPromemoria)}">Elimina</button>
                  </div>
                </div>`;
            }).join('')}
            ${fatti.length ? `
              <details class="mt-4">
                <summary class="muted" style="font-size:12px;cursor:pointer;">Completati di recente (${fatti.length})</summary>
                <div class="grid mt-8" style="gap:6px;">
                  ${fatti.map((p) => `
                    <div class="row-item" style="opacity:.65;justify-content:space-between;align-items:center;">
                      <span style="text-decoration:line-through;font-size:12.5px;">${U.esc(p.titolo)}</span>
                      <div class="flex gap-8">
                        <button type="button" class="btn btn-secondary btn-sm" data-done-prm="${U.esc(p.idPromemoria)}">Riapri</button>
                        <button type="button" class="btn btn-danger btn-sm" data-del-prm="${U.esc(p.idPromemoria)}">✕</button>
                      </div>
                    </div>`).join('')}
                </div>
              </details>` : ''}
          </div>
        </div>

        <!-- 3. RADAR GIORNALIERO: FIGC / LND VENETO, BELLUNO, TREVISO & BANDI -->
        <div class="card">
          <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
            <div>
              <h2 class="card-title" style="margin:0;">📡 Radar FIGC / LND Veneto, Belluno, Treviso &amp; Bandi</h2>
              <div class="muted" style="font-size:12px;">Controllo automatico giornaliero comunicati, iscrizioni campionati e bandi sportivi</div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="btnRefreshRadar">Aggiorna ora</button>
          </div>
          <div class="grid mt-12" style="gap:8px;">
            ${radar.length === 0 ? '<div class="muted" style="font-size:13px;">Nessuna segnalazione caricata. Clicca "Aggiorna ora" per interrogare i portali LND/FIGC e Bandi.</div>' : radar.map((n) => `
              <div class="row-item" style="display:block;">
                <div class="flex between" style="gap:8px;flex-wrap:wrap;align-items:center;">
                  <div>
                    <span class="badge ${n.categoria === 'BANDI' ? 'badge-ok' : 'badge-orange'}">${U.esc(n.fonte)}</span>
                    <span class="muted" style="font-size:11.5px;margin-left:6px;">${U.fmtDataIta(n.dataPubblicazione)}</span>
                    ${n.scadenzaRilevata ? `<span class="badge badge-warn" style="margin-left:6px;">Scad. rilevata: ${U.fmtDataIta(n.scadenzaRilevata)}</span>` : ''}
                  </div>
                  <div class="flex gap-8">
                    ${n.linkUrl ? `<a href="${U.esc(n.linkUrl)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Apri documento</a>` : ''}
                    <button type="button" class="btn btn-primary btn-sm" data-pin-rad="${U.esc(n.idNews)}">+ In Azioni</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-arch-rad="${U.esc(n.idNews)}" title="Archivia">✕</button>
                  </div>
                </div>
                <div style="font-weight:700;margin-top:6px;">${U.esc(n.titolo)}</div>
                <div class="muted" style="font-size:12.5px;margin-top:3px;line-height:1.4;">${U.esc(n.sintesi)}</div>
              </div>`).join('')}
          </div>
        </div>
      `;

      // --- EVENTI PRIMA SQUADRA ---
      U.$('btnEditPsInfo').addEventListener('click', () => {
        const bodyHtml = `
          <div class="grid cols-2">
            <div style="grid-column:1 / -1;"><label class="label-sm">Campionato / Girone</label><input class="input input-sm" id="psCamp" value="${U.esc(info.campionato || '')}"></div>
            <div><label class="label-sm">Posizione in classifica</label><input class="input input-sm" id="psPos" value="${U.esc(info.posizione || '')}" placeholder="es. 3"></div>
            <div><label class="label-sm">Punti</label><input class="input input-sm" id="psPti" value="${U.esc(info.punti || '')}" placeholder="es. 24"></div>
            <div><label class="label-sm">Partite giocate</label><input class="input input-sm" id="psGio" value="${U.esc(info.giocate || '')}" placeholder="es. 12"></div>
            <div><label class="label-sm">Ultimo risultato</label><input class="input input-sm" id="psUlt" value="${U.esc(info.ultimoRisultato || '')}" placeholder="es. Arten Seren - Belluno 2-1"></div>
            <div style="grid-column:1 / -1;"><label class="label-sm">Prossima partita</label><input class="input input-sm" id="psPros" value="${U.esc(info.prossimaPartita || '')}" placeholder="es. Feltre vs Arten Seren"></div>
            <div><label class="label-sm">Data e ora prossima gara</label><input class="input input-sm" id="psDataOra" value="${U.esc(info.prossimaDataOra || '')}" placeholder="es. Dom 14/01 ore 14:30"></div>
            <div><label class="label-sm">Campo / Impianto</label><input class="input input-sm" id="psCampo" value="${U.esc(info.prossimaCampo || '')}" placeholder="es. Campo Sportivo Rasai"></div>
            <div style="grid-column:1 / -1;"><label class="label-sm">Link classifica / Tuttocampo (opz.)</label><input class="input input-sm" id="psLink" value="${U.esc(info.linkClassifica || '')}" placeholder="https://..."></div>
          </div>
        `;
        const m = U.openModal({ title: 'Aggiorna Prima Squadra', bodyHtml, footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="psSaveBtn">Salva</button>', wide: true });
        if (!m) return;
        U.$('psSaveBtn').addEventListener('click', async () => {
          const r = await window.AS_API.callApi('primaSquadra.saveInfo', {
            campionato: U.$('psCamp').value.trim(),
            posizione: U.$('psPos').value.trim(),
            punti: U.$('psPti').value.trim(),
            giocate: U.$('psGio').value.trim(),
            ultimoRisultato: U.$('psUlt').value.trim(),
            prossimaPartita: U.$('psPros').value.trim(),
            prossimaDataOra: U.$('psDataOra').value.trim(),
            prossimaCampo: U.$('psCampo').value.trim(),
            linkClassifica: U.$('psLink').value.trim()
          });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { psData = r.data; m.close(); draw(); }
        });
      });

      U.$('btnAddDisc').addEventListener('click', () => {
        const bodyHtml = `
          <div class="grid cols-2">
            <div><label class="label-sm">Ruolo *</label>
              <select class="select select-sm" id="dsTipo"><option value="GIOCATORE">Giocatore</option><option value="DIRIGENTE">Dirigente / Mister</option></select>
            </div>
            <div><label class="label-sm">Stato convocabilità *</label>
              <select class="select select-sm" id="dsStato">
                <option value="NON_CONVOCABILE">NON CONVOCABILE (Squalificato)</option>
                <option value="DIFFIDATO">Diffidato</option>
                <option value="DISPONIBILE">Disponibile (solo ammonito)</option>
              </select>
            </div>
            <div style="grid-column:1 / -1;"><label class="label-sm">Cognome e Nome *</label><input class="input input-sm" id="dsNome" style="text-transform:uppercase;"></div>
            <div><label class="label-sm">Ammonizioni totali (🟨)</label><input type="number" min="0" value="0" class="input input-sm" id="dsAmm"></div>
            <div><label class="label-sm">Espulsioni totali (🟥)</label><input type="number" min="0" value="0" class="input input-sm" id="dsEsp"></div>
            <div><label class="label-sm">Giornate squalifica residue</label><input type="number" min="0" value="1" class="input input-sm" id="dsSq"></div>
            <div><label class="label-sm">Note / Comunicato Ufficiale</label><input class="input input-sm" id="dsNote" placeholder="es. C.U. n. 24"></div>
          </div>
        `;
        const m = U.openModal({ title: 'Aggiungi Sanzione / Non Convocabile', bodyHtml, footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="dsSaveBtn">Salva</button>' });
        if (!m) return;
        U.$('dsSaveBtn').addEventListener('click', async () => {
          const r = await window.AS_API.callApi('primaSquadra.saveDisciplinare', {
            tipoSoggetto: U.$('dsTipo').value,
            nominativo: U.$('dsNome').value.trim().toUpperCase(),
            ammonizioni: Number(U.$('dsAmm').value || 0),
            espulsioni: Number(U.$('dsEsp').value || 0),
            giornateSqualifica: Number(U.$('dsSq').value || 0),
            statoConvocabilita: U.$('dsStato').value,
            noteComunicato: U.$('dsNote').value.trim()
          });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { psData = r.data; m.close(); draw(); }
        });
      });

      topWrap.querySelectorAll('[data-del-disc]').forEach((b) => b.addEventListener('click', async () => {
        const r = await window.AS_API.callApi('primaSquadra.deleteDisciplinare', { idSanzione: b.dataset.delDisc });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { psData = r.data; draw(); }
      }));

      // --- EVENTI PROMEMORIA ---
      U.$('btnAddPromemoria').addEventListener('click', () => {
        const bodyHtml = `
          <div class="grid cols-2">
            <div style="grid-column:1 / -1;"><label class="label-sm">Cosa ricordare *</label><input class="input input-sm" id="prmTitolo" placeholder="es. Iscrivere 2ª squadra Pulcini al campionato"></div>
            <div><label class="label-sm">Scadenza (opzionale)</label><input type="date" class="input input-sm" id="prmScad"></div>
            <div><label class="label-sm">Priorità</label>
              <select class="select select-sm" id="prmPrio"><option value="NORMALE">Normale</option><option value="ALTA">Alta</option></select>
            </div>
            <div style="grid-column:1 / -1;"><label class="label-sm">Note / dettagli</label><input class="input input-sm" id="prmNote" placeholder="es. Verificare modulo su portale LND"></div>
          </div>
        `;
        const m = U.openModal({ title: 'Nuovo Promemoria / Azione Richiesta', bodyHtml, footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="prmSaveBtn">Aggiungi</button>' });
        if (!m) return;
        U.$('prmSaveBtn').addEventListener('click', async () => {
          const r = await window.AS_API.callApi('promemoria.save', {
            titolo: U.$('prmTitolo').value.trim(),
            scadenza: U.$('prmScad').value,
            priorita: U.$('prmPrio').value,
            note: U.$('prmNote').value.trim()
          });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { promemoria = r.data.promemoria || []; m.close(); draw(); }
        });
      });

      topWrap.querySelectorAll('[data-done-prm]').forEach((b) => b.addEventListener('click', async () => {
        const r = await window.AS_API.callApi('promemoria.toggleDone', { idPromemoria: b.dataset.donePrm });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { promemoria = r.data.promemoria || []; draw(); }
      }));

      topWrap.querySelectorAll('[data-del-prm]').forEach((b) => b.addEventListener('click', async () => {
        const r = await window.AS_API.callApi('promemoria.delete', { idPromemoria: b.dataset.delPrm });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { promemoria = r.data.promemoria || []; draw(); }
      }));

      // --- EVENTI RADAR ---
      U.$('btnRefreshRadar').addEventListener('click', async () => {
        const btn = U.$('btnRefreshRadar');
        btn.disabled = true; btn.textContent = 'Ricerca in corso...';
        const r = await window.AS_API.callApi('radar.refresh', {}, { timeoutMs: 45000 });
        btn.disabled = false; btn.textContent = 'Aggiorna ora';
        U.toast(r.ok ? r.message : r.error);
        if (r.ok && r.data) { radar = r.data.notizie || []; draw(); }
      });

      topWrap.querySelectorAll('[data-pin-rad]').forEach((b) => b.addEventListener('click', async () => {
        const n = radar.find((x) => x.idNews === b.dataset.pinRad);
        if (!n) return;
        const r = await window.AS_API.callApi('promemoria.save', {
          titolo: `[${n.fonte}] ${n.titolo}`,
          note: n.sintesi,
          scadenza: n.scadenzaRilevata || '',
          fonte: n.fonte,
          linkDoc: n.linkUrl
        });
        U.toast(r.ok ? 'Aggiunto alle Azioni richieste!' : r.error);
        if (r.ok) { promemoria = r.data.promemoria || []; draw(); }
      }));

      topWrap.querySelectorAll('[data-arch-rad]').forEach((b) => b.addEventListener('click', async () => {
        const r = await window.AS_API.callApi('radar.archivia', { idNews: b.dataset.archRad });
        if (r.ok && r.data) { radar = r.data.notizie || []; draw(); }
      }));
    }

    loadAll();
  }

  // Aggancio automatico quando l'utente apre la Dashboard
  function initObserver() {
    const viewRoot = document.getElementById('viewRoot');
    const titleEl = document.getElementById('topbarTitle');
    if (!viewRoot || !titleEl) return;

    const checkAndMount = () => {
      if ((titleEl.textContent || '').trim().toLowerCase() === 'dashboard' && viewRoot.children.length > 0) {
        mountDashboardPro(viewRoot);
      }
    };

    const obs = new MutationObserver(checkAndMount);
    obs.observe(viewRoot, { childList: true });
    obs.observe(titleEl, { childList: true, characterData: true, subtree: true });
    setTimeout(checkAndMount, 400);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initObserver);
  else initObserver();
})();
