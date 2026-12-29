/**
 * Modulo Frontend v5.2.1 — Dashboard Pro (Header compatto a icone + Popup Zoom Partite + Promemoria + Radar)
 * Ordine Dashboard (dall'alto verso il basso):
 *  1. Compleanni (Oggi & Prossimi 7 giorni)
 *  2. Prima Squadra - 3^ Categoria (Widget Tuttocampo: PC affiancati, Mobile icone compatte + Popup ingrandimento)
 *  3. Le 7 cartelle KPI con i dati dei giocatori
 *  4. Azioni rapide
 *  5. Azioni Richieste & Promemoria (modificabili con scadenza)
 *  6. Radar FIGC / LND Veneto, Belluno, Treviso & Bandi (in fondo)
 */
(function () {
  const U = window.AS_UTILS;
  if (!U) return;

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

  function extractWidgetUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    const m = s.match(/src=["']([^"']+)["']/i);
    if (m && m[1]) return m[1].trim();
    if (/^https?:\/\//i.test(s)) return s;
    return '';
  }

  const ICON_MATCH = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7l3 2.5-1.2 3.5h-3.6L9 9.5 12 7z"/><path d="M12 3v4M20.5 9.5L15 9.5M17.5 19.2L13.8 13M6.5 19.2L10.2 13M3.5 9.5L9 9.5"/></svg>';
  const ICON_CLASS = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h16"/><rect x="5" y="11" width="3.5" height="9" rx="1"/><rect x="10.25" y="6" width="3.5" height="14" rx="1"/><rect x="15.5" y="13" width="3.5" height="7" rx="1"/></svg>';
  const ICON_GEAR = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';

  function injectDashProStyles() {
    if (document.getElementById('dashProResponsiveCss')) return;
    const st = document.createElement('style');
    st.id = 'dashProResponsiveCss';
    st.textContent = `
      /* Fix iPhone PWA: niente scroll orizzontale + safe-area Dynamic Island / Notch */
      html, body { overflow-x: hidden !important; max-width: 100% !important; overscroll-behavior-x: none; }
      #viewRoot, .main, .app-shell, .content { overflow-x: hidden !important; max-width: 100% !important; }
      .topbar, header.topbar {
        padding-top: calc(env(safe-area-inset-top, 0px) + 10px) !important;
        height: auto !important;
        min-height: calc(56px + env(safe-area-inset-top, 0px)) !important;
      }
      .tc-widget-grid > *, .tc-col-partite > * { min-width: 0 !important; max-width: 100% !important; }

      .tc-icon-bar { display: flex; align-items: center; gap: 6px; }
      .tc-icon-btn {
        display: inline-flex; align-items: center; justify-content: center;
        width: 34px; height: 34px; border-radius: 9px;
        border: 1px solid var(--border); background: var(--bg-input);
        color: var(--text-muted, #9BA1A6); cursor: pointer; transition: all .15s ease;
      }
      .tc-icon-btn:hover { color: #fff; border-color: var(--orange); }
      .tc-icon-btn.active { background: var(--orange); color: #fff; border-color: var(--orange); }
      .tc-icon-tab { display: none; }
      .tc-widget-grid { display: grid; grid-template-columns: minmax(270px, 0.85fr) 1.45fr; gap: 12px; align-items: start; }
      .tc-col-partite { display: grid; gap: 12px; }
      .tc-box { width: 100%; border-radius: 10px; overflow: hidden; border: 1px solid var(--border); background: #fff; }
      .tc-col-partite .tc-box { background: #141619; cursor: pointer; transition: border-color .15s ease; }
      .tc-col-partite .tc-box:hover { border-color: var(--orange); }
      .tc-box-lbl { background: var(--bg-input); color: var(--text-muted, #9BA1A6); font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 5px 10px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
      .tc-frame-wrap-match { width: 100%; height: 204px; overflow: hidden; background: #141619; position: relative; }
      .tc-frame-match { width: calc(113.7% + 10px); height: 255px; border: 0; display: block; transform: translate(-8px, -8px) scale(0.88); transform-origin: 0 0; pointer-events: none; overflow: hidden; }
      .tc-frame-wrap-class { width: 100%; height: 720px; overflow: hidden; background: #fff; }
      .tc-frame-class { width: 100%; height: 720px; border: 0; display: block; }
      .tc-zoom-wrap { width: 100%; height: 260px; overflow: hidden; border-radius: 10px; background: #141619; border: 1px solid var(--border); }
      .tc-zoom-frame { width: calc(104% + 12px); height: 280px; border: 0; display: block; transform: translate(-8px, -8px) scale(0.97); transform-origin: 0 0; }
      @media (max-width: 767px) {
        .tc-icon-tab { display: inline-flex; }
        .tc-widget-grid { grid-template-columns: 1fr; }
        .tc-widget-grid[data-mob-tab="partite"] .tc-col-classifica { display: none; }
        .tc-widget-grid[data-mob-tab="classifica"] .tc-col-partite { display: none; }
        .tc-col-partite { grid-template-columns: 1fr 1fr; gap: 8px; }
        .tc-col-partite .tc-box-lbl { font-size: 9.5px; padding: 4px 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .tc-frame-wrap-match { height: 112px; }
        .tc-frame-match { width: calc(210% + 16px); height: 255px; transform: translate(-6px, -6px) scale(0.48); transform-origin: 0 0; }
        .tc-frame-wrap-class { height: 700px; }
        .tc-frame-class { width: 106.4%; height: 745px; transform: scale(0.94); transform-origin: 0 0; }
        .tc-zoom-wrap { height: 235px; }
        .tc-zoom-frame { width: calc(113.7% + 10px); height: 270px; transform: translate(-8px, -8px) scale(0.88); transform-origin: 0 0; }
      }
    `;
    document.head.appendChild(st);
  }

  async function mountDashboardPro(viewRoot) {
    if (!viewRoot || viewRoot.querySelector('#dashPrimaSquadraWrap')) return;
    injectDashProStyles();

    const psWrap = document.createElement('div');
    psWrap.id = 'dashPrimaSquadraWrap';
    psWrap.className = 'mt-12';
    psWrap.style.marginBottom = '14px';

    const prmWrap = document.createElement('div');
    prmWrap.id = 'dashPromemoriaWrap';
    prmWrap.className = 'mt-12';

    const radWrap = document.createElement('div');
    radWrap.id = 'dashRadarWrap';
    radWrap.className = 'mt-12';

    const children = Array.from(viewRoot.children);
    const compleanniEl = children.find((el) => /compleann/i.test(el.textContent || ''));
    const kpiEl = children.find((el) => el.classList && el.classList.contains('kpi-grid'));
    const azioniRapideEl = children.find((el) => /azioni rapide/i.test(el.textContent || ''));

    // Ordine: 1. Compleanni -> 2. Prima Squadra -> 3. KPI -> 4. Azioni rapide -> 5. Promemoria -> 6. Radar
    if (compleanniEl) {
      viewRoot.prepend(compleanniEl);
      compleanniEl.insertAdjacentElement('afterend', psWrap);
    } else if (kpiEl) {
      viewRoot.insertBefore(psWrap, kpiEl);
    } else {
      viewRoot.prepend(psWrap);
    }

    if (kpiEl) psWrap.insertAdjacentElement('afterend', kpiEl);
    if (azioniRapideEl && kpiEl) kpiEl.insertAdjacentElement('afterend', azioniRapideEl);

    viewRoot.appendChild(prmWrap);
    viewRoot.appendChild(radWrap);

    let psData = {
      info: {
        campionato: 'Prima Squadra - 3^ Categoria',
        linkClassifica: '',
        ultimoRisultato: '',
        prossimaPartita: ''
      }
    };
    let promemoria = [];
    let radar = [];
    let mobTab = 'partite';
    let canConfigWidget = false;

    async function loadAll() {
      if (!isLiveMode()) {
        canConfigWidget = true;
        draw();
        return;
      }
      const [rMe, rPs, rPrm, rRad] = await Promise.all([
        window.AS_API.callApi('auth.me', {}),
        window.AS_API.callApi('primaSquadra.get', {}),
        window.AS_API.callApi('promemoria.list', {}),
        window.AS_API.callApi('radar.list', {})
      ]);
      const ruolo = (rMe && rMe.ok && rMe.user && rMe.user.ruolo) ? String(rMe.user.ruolo).toUpperCase() : '';
      canConfigWidget = (ruolo === 'DIREZIONE' || ruolo === 'SEGRETERIA');
      if (rPs.ok && rPs.data) psData = rPs.data;
      if (rPrm.ok && rPrm.data) promemoria = rPrm.data.promemoria || [];
      if (rRad.ok && rRad.data) radar = rRad.data.notizie || [];
      draw();
    }

    function openMatchZoomModal(title, url) {
      if (!url) return;
      const bodyHtml = `
        <div class="tc-zoom-wrap">
          <iframe src="${U.esc(url)}" class="tc-zoom-frame" scrolling="no" referrerpolicy="no-referrer-when-downgrade"></iframe>
        </div>
      `;
      U.openModal({
        title,
        subtitle: 'Prima Squadra - 3^ Categoria',
        bodyHtml,
        footerHtml: `<a href="${U.esc(url)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Apri su Tuttocampo ↗</a>`,
        wide: true
      });
    }

    function draw() {
      const info = psData.info || {};
      const urlClassifica = extractWidgetUrl(info.linkClassifica || '');
      const urlUltima = extractWidgetUrl(info.ultimoRisultato || '');
      const urlProssima = extractWidgetUrl(info.prossimaPartita || '');
      const hasAnyWidget = Boolean(urlClassifica || urlUltima || urlProssima);

      if (!urlUltima && !urlProssima && urlClassifica) mobTab = 'classifica';

      const aperti = promemoria.filter((p) => p.stato !== 'FATTO');
      const fatti = promemoria.filter((p) => p.stato === 'FATTO').slice(0, 4);

      // --- 2. PRIMA SQUADRA: HEADER COMPATTO A ICONE + WIDGET TUTTOCAMPO ---
      psWrap.innerHTML = `
        <div class="card card-accent" id="dashPrimaSquadraCard">
          <div class="flex between" style="gap:8px;align-items:center;">
            <div style="min-width:0;">
              <h2 class="card-title" style="margin:0;">Prima Squadra - 3^ Categoria</h2>
              <div class="muted" style="font-size:12px;">Risultati, prossima partita e classifica live</div>
            </div>
            <div class="tc-icon-bar">
              ${hasAnyWidget ? `
                <button type="button" class="tc-icon-btn tc-icon-tab ${mobTab === 'partite' ? 'active' : ''}" data-tc-tab="partite" title="Partite" aria-label="Partite">${ICON_MATCH}</button>
                <button type="button" class="tc-icon-btn tc-icon-tab ${mobTab === 'classifica' ? 'active' : ''}" data-tc-tab="classifica" title="Classifica" aria-label="Classifica">${ICON_CLASS}</button>
              ` : ''}
              ${canConfigWidget ? `<button type="button" class="tc-icon-btn" id="btnEditPsWidget" title="Configura Widget" aria-label="Configura Widget">${ICON_GEAR}</button>` : ''}
            </div>
          </div>

          <div class="mt-12">
            ${!hasAnyWidget
              ? `<div class="alert alert-info">
                   <strong>Widget non ancora collegati.</strong><br>
                   ${canConfigWidget ? 'Clicca sull\'icona ingranaggio in alto a destra per incollare i codici widget di Ultima partita, Prossima partita e Classifica.' : 'I widget della Prima Squadra non sono ancora stati configurati dalla Direzione.'}
                 </div>`
              : `
                <div class="tc-widget-grid" id="tcWidgetGrid" data-mob-tab="${mobTab}">
                  <div class="tc-col-partite">
                    ${urlUltima
                      ? `<div class="tc-box" data-zoom-match="ultima" title="Tocca per ingrandire">
                           <div class="tc-box-lbl"><span>Ultima partita</span><span style="opacity:.6;">⤢</span></div>
                           <div class="tc-frame-wrap-match"><iframe src="${U.esc(urlUltima)}" class="tc-frame-match" loading="lazy" scrolling="no" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
                         </div>`
                      : ''}
                    ${urlProssima
                      ? `<div class="tc-box" data-zoom-match="prossima" title="Tocca per ingrandire">
                           <div class="tc-box-lbl"><span>Prossima partita</span><span style="opacity:.6;">⤢</span></div>
                           <div class="tc-frame-wrap-match"><iframe src="${U.esc(urlProssima)}" class="tc-frame-match" loading="lazy" scrolling="no" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
                         </div>`
                      : ''}
                    ${(!urlUltima && !urlProssima)
                      ? `<div class="muted" style="font-size:12.5px;padding:12px;border:1px dashed var(--border);border-radius:10px;">Nessun widget Partite impostato.</div>`
                      : ''}
                  </div>

                  <div class="tc-col-classifica">
                    ${urlClassifica
                      ? `<div class="tc-box">
                           <div class="tc-box-lbl"><span>Classifica</span></div>
                           <div class="tc-frame-wrap-class"><iframe src="${U.esc(urlClassifica)}" class="tc-frame-class" loading="lazy" scrolling="yes" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
                         </div>`
                      : `<div class="muted" style="font-size:12.5px;padding:12px;border:1px dashed var(--border);border-radius:10px;">Nessun widget Classifica impostato.</div>`}
                  </div>
                </div>
              `}
          </div>
        </div>
      `;

      // --- 5. BOX GIALLA: AZIONI RICHIESTE & PROMEMORIA ---
      prmWrap.innerHTML = `
        <div class="card" style="border:1.5px solid #F59E0B;background:rgba(245,158,11,0.08);">
          <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
            <div>
              <h2 class="card-title" style="margin:0;color:#FBBF24;">⚠️ Azioni Richieste &amp; Promemoria (${aperti.length})</h2>
              <div class="muted" style="font-size:12px;">Scadenze societarie, iscrizioni tornei, bilanci e attività da completare</div>
            </div>
            ${canConfigWidget ? `<button type="button" class="btn btn-primary btn-sm" id="btnAddPromemoria">+ Aggiungi promemoria</button>` : ''}
          </div>
          <div class="grid mt-12" style="gap:8px;">
            ${aperti.length === 0 ? `<div class="muted" style="font-size:13px;">${canConfigWidget ? 'Nessun promemoria aperto. Usa "+ Aggiungi promemoria" per inserire una scadenza o attività.' : 'Nessun promemoria aperto.'}</div>` : aperti.map((p) => {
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
                  ${canConfigWidget ? `<div class="flex gap-8">
                    <button type="button" class="btn btn-secondary btn-sm" data-done-prm="${U.esc(p.idPromemoria)}">✓ Fatto</button>
                    <button type="button" class="btn btn-danger btn-sm" data-del-prm="${U.esc(p.idPromemoria)}">Elimina</button>
                  </div>` : ''}
                </div>`;
            }).join('')}
            ${fatti.length ? `
              <details class="mt-4">
                <summary class="muted" style="font-size:12px;cursor:pointer;">Completati di recente (${fatti.length})</summary>
                <div class="grid mt-8" style="gap:6px;">
                  ${fatti.map((p) => `
                    <div class="row-item" style="opacity:.65;justify-content:space-between;align-items:center;">
                      <span style="text-decoration:line-through;font-size:12.5px;">${U.esc(p.titolo)}</span>
                      ${canConfigWidget ? `<div class="flex gap-8">
                        <button type="button" class="btn btn-secondary btn-sm" data-done-prm="${U.esc(p.idPromemoria)}">Riapri</button>
                        <button type="button" class="btn btn-danger btn-sm" data-del-prm="${U.esc(p.idPromemoria)}">✕</button>
                      </div>` : ''}
                    </div>`).join('')}
                </div>
              </details>` : ''}
          </div>
        </div>
      `;

      // --- 6. RADAR IN FONDO ALLA PAGINA ---
      radWrap.innerHTML = `
        <div class="card">
          <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
            <div>
              <h2 class="card-title" style="margin:0;">📡 Radar FIGC / LND Veneto, Belluno, Treviso &amp; Bandi</h2>
              <div class="muted" style="font-size:12px;">Controllo automatico giornaliero comunicati, iscrizioni campionati e bandi sportivi</div>
            </div>
            ${canConfigWidget ? `<button type="button" class="btn btn-secondary btn-sm" id="btnRefreshRadar">Aggiorna ora</button>` : ''}
          </div>
          <div class="grid mt-12" style="gap:8px;">
            ${radar.length === 0 ? `<div class="muted" style="font-size:13px;">${canConfigWidget ? 'Nessuna segnalazione caricata. Clicca "Aggiorna ora" per interrogare i portali LND/FIGC e Bandi.' : 'Nessuna segnalazione caricata al momento.'}</div>` : radar.map((n) => `
              <div class="row-item" style="display:block;">
                <div class="flex between" style="gap:8px;flex-wrap:wrap;align-items:center;">
                  <div>
                    <span class="badge ${n.categoria === 'BANDI' ? 'badge-ok' : 'badge-orange'}">${U.esc(n.fonte)}</span>
                    <span class="muted" style="font-size:11.5px;margin-left:6px;">${U.fmtDataIta(n.dataPubblicazione)}</span>
                    ${n.scadenzaRilevata ? `<span class="badge badge-warn" style="margin-left:6px;">Scad. rilevata: ${U.fmtDataIta(n.scadenzaRilevata)}</span>` : ''}
                  </div>
                  <div class="flex gap-8">
                    ${n.linkUrl ? `<a href="${U.esc(n.linkUrl)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Apri documento</a>` : ''}
                    ${canConfigWidget ? `<button type="button" class="btn btn-primary btn-sm" data-pin-rad="${U.esc(n.idNews)}">+ In Azioni</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-arch-rad="${U.esc(n.idNews)}" title="Archivia">✕</button>` : ''}
                  </div>
                </div>
                <div style="font-weight:700;margin-top:6px;">${U.esc(n.titolo)}</div>
                <div class="muted" style="font-size:12.5px;margin-top:3px;line-height:1.4;">${U.esc(n.sintesi)}</div>
              </div>`).join('')}
          </div>
        </div>
      `;

      // --- SWITCH TAB MOBILE (ICONE PARTITE / CLASSIFICA) ---
      psWrap.querySelectorAll('[data-tc-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          mobTab = btn.dataset.tcTab;
          const grid = U.$('tcWidgetGrid');
          if (grid) grid.setAttribute('data-mob-tab', mobTab);
          psWrap.querySelectorAll('[data-tc-tab]').forEach((b) => {
            b.classList.toggle('active', b.dataset.tcTab === mobTab);
          });
        });
      });

      // --- POPUP ZOOM PARTITE AL CLIC ---
      psWrap.querySelectorAll('[data-zoom-match]').forEach((box) => {
        box.addEventListener('click', () => {
          const tipo = box.dataset.zoomMatch;
          if (tipo === 'ultima' && urlUltima) openMatchZoomModal('Ultima partita', urlUltima);
          if (tipo === 'prossima' && urlProssima) openMatchZoomModal('Prossima partita', urlProssima);
        });
      });

      // --- MODALE CONFIGURA WIDGET (SOLO DIREZIONE / SEGRETERIA) ---
      const btnEditW = U.$('btnEditPsWidget');
      if (btnEditW && canConfigWidget) {
        btnEditW.addEventListener('click', () => {
          const bodyHtml = `
            <div class="grid" style="gap:10px;">
              <div>
                <label class="label-sm">1. Widget Ultima Partita / Risultati (incolla &lt;iframe&gt; o link)</label>
                <textarea class="input input-sm" id="psUltRaw" rows="2" placeholder="Incolla qui il codice widget Risultati / Ultima partita">${U.esc(urlUltima)}</textarea>
              </div>
              <div>
                <label class="label-sm">2. Widget Prossima Partita (incolla &lt;iframe&gt; o link)</label>
                <textarea class="input input-sm" id="psProsRaw" rows="2" placeholder="Incolla qui il codice widget Prossima partita">${U.esc(urlProssima)}</textarea>
              </div>
              <div>
                <label class="label-sm">3. Widget Classifica (incolla &lt;iframe&gt; o link)</label>
                <textarea class="input input-sm" id="psClassRaw" rows="2" placeholder="Incolla qui il codice widget Classifica">${U.esc(urlClassifica)}</textarea>
              </div>
              <div class="muted" style="font-size:11.5px;">Puoi incollare l'intero codice HTML copiato da Tuttocampo: lo script estrae automaticamente l'indirizzo corretto.</div>
            </div>
          `;
          const m = U.openModal({
            title: 'Configura Widget Prima Squadra',
            bodyHtml,
            footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="psSaveBtn">Salva Widget</button>',
            wide: true
          });
          if (!m) return;
          U.$('psSaveBtn').addEventListener('click', async () => {
            const uUlt = extractWidgetUrl(U.$('psUltRaw').value);
            const uPros = extractWidgetUrl(U.$('psProsRaw').value);
            const uClass = extractWidgetUrl(U.$('psClassRaw').value);
            if (!uUlt && !uPros && !uClass) {
              U.toast('Incolla almeno un codice <iframe> o link valido.');
              return;
            }
            const r = await window.AS_API.callApi('primaSquadra.saveInfo', {
              campionato: 'Prima Squadra - 3^ Categoria',
              ultimoRisultato: uUlt,
              prossimaPartita: uPros,
              linkClassifica: uClass
            });
            U.toast(r.ok ? 'Widget salvati!' : r.error);
            if (r.ok) { psData = r.data; m.close(); draw(); }
          });
        });
      }

      // --- EVENTI PROMEMORIA ---
      const btnAddPrm = U.$('btnAddPromemoria');
      if (btnAddPrm) btnAddPrm.addEventListener('click', () => {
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

      prmWrap.querySelectorAll('[data-done-prm]').forEach((b) => b.addEventListener('click', async () => {
        const r = await window.AS_API.callApi('promemoria.toggleDone', { idPromemoria: b.dataset.donePrm });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { promemoria = r.data.promemoria || []; draw(); }
      }));

      prmWrap.querySelectorAll('[data-del-prm]').forEach((b) => b.addEventListener('click', async () => {
        const r = await window.AS_API.callApi('promemoria.delete', { idPromemoria: b.dataset.delPrm });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { promemoria = r.data.promemoria || []; draw(); }
      }));

      // --- EVENTI RADAR ---
      const btnRefRad = U.$('btnRefreshRadar');
      if (btnRefRad) btnRefRad.addEventListener('click', async () => {
        const btn = U.$('btnRefreshRadar');
        btn.disabled = true; btn.textContent = 'Ricerca in corso...';
        const r = await window.AS_API.callApi('radar.refresh', {}, { timeoutMs: 45000 });
        btn.disabled = false; btn.textContent = 'Aggiorna ora';
        U.toast(r.ok ? r.message : r.error);
        if (r.ok && r.data) { radar = r.data.notizie || []; draw(); }
      });

      radWrap.querySelectorAll('[data-pin-rad]').forEach((b) => b.addEventListener('click', async () => {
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

      radWrap.querySelectorAll('[data-arch-rad]').forEach((b) => b.addEventListener('click', async () => {
        const r = await window.AS_API.callApi('radar.archivia', { idNews: b.dataset.archRad });
        if (r.ok && r.data) { radar = r.data.notizie || []; draw(); }
      }));
    }

    loadAll();
  }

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
