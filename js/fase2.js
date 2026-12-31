/**
 * Modulo Frontend Fase 2 — Allineato 100% a 04_AnagraficheFase2.gs (v5.5.0-fase2)
 * ASD Arten Seren Calcio: Anagrafiche, Iscrizioni, Visite Mediche, Famiglie & Documenti Drive privati.
 * Aggiornamento v2.1.2:
 *  - Cittadinanza e Nazione di nascita (con supporto estero EE).
 *  - Provenienza (Nuovo iscritto -> auto Prima Iscrizione; Confermato/Trasferimento -> auto Standard).
 *  - Tesseramento FIGC/LND vs AICS (auto AICS sotto i 5 anni) + Matricola/N. Tessera se Tesserato.
 *  - Genitori (1 o 2): indirizzo opzionale per ricevute + flag Autorizzato al ritiro & Contatto emergenza.
 *  - Taglia abbigliamento + visita medica opzionale contestuale all'iscrizione.
 *  - Sezione "Contatti atleta" nascosta automaticamente per i minorenni.
 */
(function () {
  const U = window.AS_UTILS;

  const COMUNI_AUTO = {
    'FELTRE': { cap: '32032', prov: 'BL' },
    'SEREN DEL GRAPPA': { cap: '32030', prov: 'BL' },
    'FONZASO': { cap: '32030', prov: 'BL' },
    'PEDAVENA': { cap: '32034', prov: 'BL' },
    'ARSIE': { cap: '32030', prov: 'BL' },
    'ARSIÈ': { cap: '32030', prov: 'BL' },
    'LAMON': { cap: '32033', prov: 'BL' },
    'SOVRAMONTE': { cap: '32030', prov: 'BL' },
    'CESIOMAGGIORE': { cap: '32030', prov: 'BL' },
    'SANTA GIUSTINA': { cap: '32035', prov: 'BL' },
    'SAN GREGORIO NELLE ALPI': { cap: '32030', prov: 'BL' },
    'SETTEVILLE': { cap: '32038', prov: 'BL' },
    'QUERO VAS': { cap: '32038', prov: 'BL' },
    'ALANO DI PIAVE': { cap: '32031', prov: 'BL' },
    'BORGO VALBELLUNA': { cap: '32026', prov: 'BL' },
    'MEL': { cap: '32026', prov: 'BL' },
    'LENTIAI': { cap: '32026', prov: 'BL' },
    'TRICHIANA': { cap: '32028', prov: 'BL' },
    'SEDICO': { cap: '32036', prov: 'BL' },
    'SOSPIROLO': { cap: '32037', prov: 'BL' },
    'BELLUNO': { cap: '32100', prov: 'BL' },
    'LIMANA': { cap: '32020', prov: 'BL' },
    'PONTE NELLE ALPI': { cap: '32014', prov: 'BL' },
    'LONGARONE': { cap: '32013', prov: 'BL' },
    'AGORDO': { cap: '32021', prov: 'BL' },
    'CORTINA D\'AMPEZZO': { cap: '32043', prov: 'BL' },
    'PIEVE DI CADORE': { cap: '32044', prov: 'BL' },
    'PRIMIERO SAN MARTINO DI CASTROZZA': { cap: '38054', prov: 'TN' },
    'IMER': { cap: '38050', prov: 'TN' },
    'MEZZANO': { cap: '38050', prov: 'TN' },
    'CANAL SAN BOVO': { cap: '38050', prov: 'TN' },
    'CASTELLO TESINO': { cap: '38053', prov: 'TN' },
    'VALDOBBIADENE': { cap: '31049', prov: 'TV' },
    'SEGUSINO': { cap: '31040', prov: 'TV' },
    'PEDEROBBA': { cap: '31040', prov: 'TV' },
    'MONTEBELLUNA': { cap: '31044', prov: 'TV' },
    'TREVISO': { cap: '31100', prov: 'TV' },
    'BASSANO DEL GRAPPA': { cap: '36061', prov: 'VI' },
    'VALBRENTA': { cap: '36020', prov: 'VI' },
    'CISMON DEL GRAPPA': { cap: '36020', prov: 'VI' },
    'PADOVA': { cap: '35100', prov: 'PD' },
    'VENEZIA': { cap: '30100', prov: 'VE' },
    'VERONA': { cap: '37100', prov: 'VR' },
    'VICENZA': { cap: '36100', prov: 'VI' },
    'TRENTO': { cap: '38122', prov: 'TN' }
  };

  const COMUNI_DATALIST_HTML = Object.keys(COMUNI_AUTO)
    .sort()
    .map((c) => `<option value="${c}">`)
    .join('');

  const TAGLIE_LIST = ['', '4XS', '3XS', '2XS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'];

  const DEMO_GENITORI = [
    { idGenitore: 'GEN-000001', cognome: 'BELLINI', nome: 'MARCO', nomeCompleto: 'BELLINI MARCO', codiceFiscale: 'BLLMRC82A12D530X', telefono: '3331112233', email: 'marco.bellini@demo.local', parentela: 'PADRE', autorizzatoRitiro: true, contattoEmergenza: true },
    { idGenitore: 'GEN-000002', cognome: 'FONTANA', nome: 'ELENA', nomeCompleto: 'FONTANA ELENA', codiceFiscale: 'FNTLNE85C55D530Z', telefono: '3474445566', email: 'elena.fontana@demo.local', parentela: 'MADRE', autorizzatoRitiro: true, contattoEmergenza: true }
  ];

  const DEMO_ATLETI = [
    {
      idAtleta: 'ATL-000001', cognome: 'BELLINI', nome: 'TOMMASO', nomeCompleto: 'BELLINI TOMMASO',
      dataNascita: '2016-04-12', luogoNascita: 'FELTRE', provinciaNascita: 'BL', nazioneNascita: 'ITALIA', cittadinanza: 'ITALIANA',
      indirizzo: 'VIA ROMA 12', comune: 'SEREN DEL GRAPPA', cap: '32030', provinciaResidenza: 'BL',
      sesso: 'M', minorenne: true, codiceFiscale: 'BLLTMS16D12D530A', tagliaAbbigliamento: '2XS',
      provenienza: 'CONFERMATO', enteTesseramento: 'FIGC/LND', matricolaFigc: '123456',
      categoria: 'PULCINI', statoTesseramento: 'TESSERATO', telefono: '', email: '',
      statoVisita: 'VALIDA', scadenzaVisita: '2027-06-30', tipoVisita: 'NON AGONISTICA',
      tipoQuota: 'STANDARD', quotaBase: 250, scontoFratelliImporto: 125, importoDovutoFamiglia: 125,
      genitoriContatti: [DEMO_GENITORI[0]], note: 'Fratello di Matteo (sconto 50% sulla quota più bassa).'
    },
    {
      idAtleta: 'ATL-000002', cognome: 'ZANELLA', nome: 'LUCA', nomeCompleto: 'ZANELLA LUCA',
      dataNascita: '2004-06-15', luogoNascita: 'FELTRE', provinciaNascita: 'BL', nazioneNascita: 'ITALIA', cittadinanza: 'ITALIANA',
      indirizzo: 'VIA GARIBALDI 5', comune: 'FELTRE', cap: '32032', provinciaResidenza: 'BL',
      sesso: 'M', minorenne: false, codiceFiscale: 'ZNLLCU04H15D530D', tagliaAbbigliamento: 'L',
      provenienza: 'CONFERMATO', enteTesseramento: 'FIGC/LND', matricolaFigc: '654321',
      categoria: 'PRIMA SQUADRA', statoTesseramento: 'TESSERATO', telefono: '3409998877', email: 'luca.zanella@demo.local',
      statoVisita: 'VALIDA', scadenzaVisita: '2027-08-15', tipoVisita: 'AGONISTICA',
      tipoQuota: 'GRATUITA', quotaBase: 0, scontoFratelliImporto: 0, importoDovutoFamiglia: 0,
      genitoriContatti: [], note: 'Maggiorenne: telefono personale obbligatorio.'
    }
  ];

  const DEMO_DOCS = [
    { idDocumento: 'DOC-000001', idAtleta: 'ATL-000001', tipoDocumento: 'CERTIFICATO_MEDICO', nomeFile: 'Certificato_Bellini_Tommaso.pdf', dataCaricamento: '2026-07-02', linkDrive: '', stato: 'ATTIVO' }
  ];

  const CALL_SVG_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';

  function cleanTelHref(tel) {
    const digits = String(tel || '').replace(/[^\d+]/g, '');
    if (!digits) return '';
    return 'tel:' + digits;
  }

  function isMobileDevice() {
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  }

  const WA_SVG_ICON = '<svg viewBox="0 0 32 32" width="15" height="15" fill="currentColor" style="display:block;" aria-hidden="true"><path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.458 1.71 6.398L3.1 28.9l6.678-1.752a12.75 12.75 0 0 0 6.226 1.616h.006c7.058 0 12.796-5.74 12.796-12.8 0-3.42-1.332-6.634-3.75-9.052A12.715 12.715 0 0 0 16.004 3.2zm0 23.384h-.004a10.6 10.6 0 0 1-5.404-1.48l-.388-.23-3.964 1.04 1.058-3.864-.252-.4a10.56 10.56 0 0 1-1.622-5.65c0-5.854 4.764-10.618 10.624-10.618 2.836 0 5.502 1.106 7.506 3.112a10.55 10.55 0 0 1 3.106 7.51c-.002 5.856-4.766 10.62-10.66 10.62zm5.822-7.952c-.318-.16-1.886-.93-2.178-1.036-.292-.106-.504-.16-.716.16-.212.318-.824 1.036-1.01 1.248-.186.212-.372.238-.69.08-.318-.16-1.344-.496-2.56-1.58-.946-.844-1.586-1.888-1.772-2.206-.186-.318-.02-.49.14-.648.144-.142.318-.372.478-.558.16-.186.212-.318.318-.53.106-.212.054-.398-.026-.558-.08-.16-.716-1.726-.982-2.364-.258-.622-.522-.538-.716-.548-.186-.01-.398-.012-.61-.012-.212 0-.558.08-.85.398-.292.318-1.116 1.09-1.116 2.656s1.142 3.08 1.302 3.292c.16.212 2.248 3.432 5.446 4.812.76.328 1.354.524 1.816.672.764.242 1.458.208 2.008.126.612-.092 1.886-.77 2.152-1.514.266-.744.266-1.382.186-1.514-.08-.132-.292-.212-.61-.372z"/></svg>';

  function injectCompactListCss() {
    if (document.getElementById('asCompactListCss')) return;
    const st = document.createElement('style');
    st.id = 'asCompactListCss';
    st.textContent = `
      .as-clist { display: flex; flex-direction: column; gap: 7px; }
      .as-crow {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 10px 12px; border-radius: 11px;
        background: rgba(255, 255, 255, 0.028);
        border: 1px solid rgba(255, 255, 255, 0.08);
        cursor: pointer; transition: background .15s ease, border-color .15s ease, transform .1s ease;
        min-width: 0;
      }
      .as-crow-stack { flex-direction: column; align-items: stretch; gap: 7px; }
      .as-crow-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; }
      .as-badges-wrap { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
      .as-crow:active { transform: scale(0.99); }
      .as-crow:hover { background: rgba(255, 255, 255, 0.05); border-color: rgba(255, 106, 0, 0.35); }
      .as-crow.as-row-loading {
        background: rgba(255, 106, 0, 0.14) !important;
        border-color: #FF6A00 !important;
        box-shadow: 0 0 14px rgba(255, 106, 0, 0.25);
      }
      .as-crow.as-row-loading .as-cname { color: #FF7A1A !important; }
      .as-crow-main { min-width: 0; flex: 1; }
      .as-cname-line { display: flex; align-items: center; gap: 6px; min-width: 0; }
      .as-cname {
        font-size: 14px; font-weight: 800; color: #FFFFFF;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        transition: color .15s ease;
      }
      .as-cload-tag {
        display: none; font-size: 10px; font-weight: 700; color: #FF8A2B;
        text-transform: uppercase; letter-spacing: 0.4px; flex-shrink: 0;
      }
      .as-crow.as-row-loading .as-cload-tag { display: inline-block; }
      .as-cmeta {
        display: flex; align-items: center; gap: 5px; flex-wrap: wrap;
        margin-top: 3px; font-size: 11px; color: #9BA1A6;
      }
      .as-cat-pill {
        display: inline-flex; align-items: center;
        font-size: 10px; font-weight: 700; text-transform: uppercase;
        padding: 1.5px 6px; border-radius: 6px;
        background: rgba(255, 106, 0, 0.14); color: #FFA347;
        border: 1px solid rgba(255, 106, 0, 0.30);
      }
      .as-fq-pill {
        display: inline-flex; align-items: center;
        font-size: 10px; font-weight: 700; text-transform: uppercase;
        padding: 1.5px 6px; border-radius: 6px;
        background: rgba(59, 130, 246, 0.16); color: #93C5FD;
        border: 1px solid rgba(59, 130, 246, 0.35);
      }
      .as-crow-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
      .as-sem {
        display: inline-flex; align-items: center; gap: 4px;
        font-size: 10.5px; font-weight: 700; padding: 3px 7px; border-radius: 999px;
        white-space: nowrap; line-height: 1.1;
      }
      .as-sem-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
      .as-sem-ok { background: rgba(34, 197, 94, 0.14); color: #4ADE80; border: 1px solid rgba(34, 197, 94, 0.32); }
      .as-sem-ok .as-sem-dot { background: #22C55E; box-shadow: 0 0 6px #22C55E; }
      .as-sem-warn { background: rgba(245, 158, 11, 0.16); color: #FBBF24; border: 1px solid rgba(245, 158, 11, 0.35); }
      .as-sem-warn .as-sem-dot { background: #F59E0B; box-shadow: 0 0 6px #F59E0B; }
      .as-sem-err { background: rgba(239, 68, 68, 0.15); color: #F87171; border: 1px solid rgba(239, 68, 68, 0.35); }
      .as-sem-err .as-sem-dot { background: #EF4444; box-shadow: 0 0 6px #EF4444; }
      .as-action-btns {
        display: inline-flex; align-items: center; gap: 7px; flex-shrink: 0;
        position: relative; z-index: 4;
      }
      .as-wa-btn, .as-call-btn {
        display: inline-flex; align-items: center; justify-content: center;
        width: 34px; height: 34px; border-radius: 999px;
        color: #fff; text-decoration: none; flex-shrink: 0;
        position: relative; z-index: 5; touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }
      .as-wa-btn {
        background: #25D366;
        box-shadow: 0 2px 8px rgba(37, 211, 102, 0.35);
      }
      .as-call-btn {
        background: #2563EB;
        box-shadow: 0 2px 8px rgba(37, 99, 235, 0.38);
      }
      .as-wa-btn:active, .as-call-btn:active { transform: scale(0.92); }
      .as-toolbar-row {
        display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 8px;
      }
      .as-sort-sel {
        background: var(--bg-input); color: #E5E7EB; border: 1px solid var(--border);
        border-radius: 8px; padding: 5px 8px; font-size: 12px; font-weight: 600;
      }
      .as-cat-group {
        border: 1px solid rgba(255, 106, 0, 0.22);
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.015);
        overflow: hidden;
      }
      .as-cat-group + .as-cat-group { margin-top: 8px; }
      .as-cat-group > summary {
        list-style: none; cursor: pointer; user-select: none;
        display: flex; align-items: center; justify-content: space-between;
        padding: 9px 12px; font-size: 12.5px; font-weight: 800; letter-spacing: 0.4px;
        text-transform: uppercase; color: #FFA347;
        background: rgba(255, 106, 0, 0.08);
      }
      .as-cat-group > summary::-webkit-details-marker { display: none; }
      .as-cat-group-body { padding: 8px; display: flex; flex-direction: column; gap: 7px; }
      .chip.chip-urgent.active {
        background: rgba(239, 68, 68, 0.22) !important;
        border-color: #EF4444 !important;
        color: #FCA5A5 !important;
      }
      .as-fgrid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(126px, 1fr)); gap: 7px;
      }
      .as-fpill {
        display: flex; align-items: center; gap: 8px;
        padding: 8px 11px; border-radius: 10px;
        border: 1px solid rgba(255,255,255,0.08);
        background: linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.015) 100%);
        color: #9BA1A6; font-size: 11px; font-weight: 800; letter-spacing: 0.4px;
        text-transform: uppercase; cursor: pointer; text-align: left; transition: all .16s ease;
        min-width: 0;
      }
      .as-fpill:hover { border-color: rgba(255, 106, 0, 0.35); color: #E5E7EB; }
      .as-fpill span:last-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .as-fdot {
        width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0;
        background: rgba(255,255,255,0.18); transition: all .16s ease;
      }
      .as-fpill.active {
        background: linear-gradient(135deg, rgba(255, 106, 0, 0.22) 0%, rgba(255, 106, 0, 0.07) 100%);
        color: #FFFFFF; border-color: rgba(255, 106, 0, 0.65);
        box-shadow: 0 0 14px rgba(255, 106, 0, 0.20), inset 2.5px 0 0 #FF6A00;
      }
      .as-fpill.active .as-fdot { background: #FF6A00; box-shadow: 0 0 8px #FF6A00, 0 0 3px #FFA347; }
      .as-fpill.active.vis-ok {
        background: linear-gradient(135deg, rgba(34, 197, 94, 0.20) 0%, rgba(34, 197, 94, 0.06) 100%);
        border-color: rgba(34, 197, 94, 0.65);
        box-shadow: 0 0 14px rgba(34, 197, 94, 0.18), inset 2.5px 0 0 #22C55E;
      }
      .as-fpill.active.vis-ok .as-fdot { background: #22C55E; box-shadow: 0 0 8px #22C55E; }
      .as-fpill.active.vis-warn {
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.22) 0%, rgba(245, 158, 11, 0.07) 100%);
        border-color: rgba(245, 158, 11, 0.65);
        box-shadow: 0 0 14px rgba(245, 158, 11, 0.18), inset 2.5px 0 0 #F59E0B;
      }
      .as-fpill.active.vis-warn .as-fdot { background: #F59E0B; box-shadow: 0 0 8px #F59E0B; }
      .as-fpill.active.vis-err {
        background: linear-gradient(135deg, rgba(239, 68, 68, 0.22) 0%, rgba(239, 68, 68, 0.07) 100%);
        border-color: rgba(239, 68, 68, 0.65);
        box-shadow: 0 0 14px rgba(239, 68, 68, 0.18), inset 2.5px 0 0 #EF4444;
      }
      .as-fpill.active.vis-err .as-fdot { background: #EF4444; box-shadow: 0 0 8px #EF4444; }
    `;
    document.head.appendChild(st);
  }

  function getVisitaSemaforo(a) {
    const scad = a.scadenzaVisita || '';
    if (!scad) return { cls: 'as-sem-err', label: 'Visita mancante', full: 'Assente' };
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const d = new Date(scad + 'T00:00:00');
    if (isNaN(d.getTime())) return { cls: 'as-sem-err', label: 'Visita mancante', full: 'Assente' };
    const gg = Math.round((d - t) / 86400000);
    if (gg < 0) return { cls: 'as-sem-err', label: 'Visita scaduta', full: 'Scaduta' };
    if (gg < 30) return { cls: 'as-sem-err', label: `Visita (${gg}gg)`, full: `${gg}gg` };
    if (gg <= 60) return { cls: 'as-sem-warn', label: `Visita (${gg}gg)`, full: `${gg}gg` };
    return { cls: 'as-sem-ok', label: 'Visita valida', full: U.fmtDataIta(scad) };
  }

  function getTesseramentoSemaforo(a) {
    const ente = a.enteTesseramento === 'AICS' ? 'AICS' : 'FIGC';
    if (a.statoTesseramento === 'TESSERATO') return { cls: 'as-sem-ok', label: `Tesserato ${ente}` };
    if (a.statoTesseramento === 'IN_CORSO') return { cls: 'as-sem-warn', label: `Tess. in corso` };
    return { cls: 'as-sem-err', label: `Da tesserare ${ente}` };
  }

  function getMaterialeSemaforo(ordiniAtl) {
    const attivi = (ordiniAtl || []).filter((o) => o.statoOrdine !== 'ANNULLATO');
    if (attivi.length === 0) return null;
    const tuttiCons = attivi.every((o) => o.statoOrdine === 'CONSEGNATO');
    if (tuttiCons) return { cls: 'as-sem-ok', label: 'Materiale consegnato' };
    return { cls: 'as-sem-warn', label: 'Materiale ordinato' };
  }

  function getPagamentoGlobaleSemaforo(a, ordiniAtl, pagExtraAtl) {
    const dovIsc = Number(a.importoDovutoFamiglia || 0);
    const resIsc = Number(a.residuoFamiglia !== undefined ? a.residuoFamiglia : dovIsc);
    const pagIsc = Number(a.importoPagato !== undefined ? a.importoPagato : Math.max(0, dovIsc - resIsc));

    let dovMat = 0, resMat = 0, pagMat = 0;
    (ordiniAtl || []).filter((o) => o.statoOrdine !== 'ANNULLATO').forEach((o) => {
      const d = Number(o.importoDovutoFamiglia !== undefined ? o.importoDovutoFamiglia : (o.importoDovuto || o.residuoFamiglia || 0));
      const r = Number(o.residuoFamiglia || 0);
      dovMat += d;
      resMat += r;
      pagMat += Math.max(0, d - r);
    });

    let resExt = 0, pagExt = 0;
    (pagExtraAtl || []).forEach((p) => {
      if (p.stato !== 'ANNULLATO') pagExt += Number(p.importoPagato || 0);
    });

    const totDov = dovIsc + dovMat + resExt;
    const totRes = resIsc + resMat + resExt;
    const totPag = pagIsc + pagMat + pagExt;

    if (totDov <= 0 || totRes <= 0) return { cls: 'as-sem-ok', label: 'Pagamenti OK', totRes: 0 };
    if (totPag > 0 && totRes > 0) return { cls: 'as-sem-warn', label: `Pagamenti parziali`, totRes };
    return { cls: 'as-sem-err', label: `Pagamenti da saldare`, totRes };
  }

  function getAtletaTel(a) {
    const minor = a.minorenne !== undefined ? a.minorenne : U.isMinorenne(a.dataNascita);
    const g0 = (a.genitoriContatti || [])[0];
    return minor
      ? (g0 ? g0.telefono : (a.telefonoWhatsApp || a.telefonoGenitore || a.telefono || ''))
      : (a.telefono || a.telefonoWhatsApp || (g0 ? g0.telefono : '') || '');
  }

  function getDocIdAlert(a) {
    const scad = a.scadenzaDocumento || '';
    if (!scad) return null;
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const d = new Date(scad + 'T00:00:00');
    if (isNaN(d.getTime())) return null;
    const gg = Math.round((d - t) / 86400000);
    if (gg < 0) return { cls: 'as-sem-err', label: 'Doc ID scaduto' };
    if (gg <= 30) return { cls: 'as-sem-warn', label: `Doc ID (${gg}gg)` };
    return null;
  }

  function getCompletezzaAtleta(a) {
    const df = a.documentiFlags || {};
    const mancanti = [];
    let ok = 0;
    if (a.codiceFiscale && String(a.codiceFiscale).length === 16) ok++; else mancanti.push('Codice Fiscale');
    if (df.hasModuloFirmato) ok++; else mancanti.push('Modulo firmato');
    if (a.statoVisita === 'VALIDA' || a.statoVisita === 'IN_SCADENZA') ok++; else mancanti.push('Visita medica valida');
    if (a.statoTesseramento === 'TESSERATO') ok++; else mancanti.push('Tesseramento');
    if (df.hasDocumentoIdentita || a.numeroDocumento) ok++; else mancanti.push('Documento identità');
    const cls = ok === 5 ? 'as-sem-ok' : (ok >= 3 ? 'as-sem-warn' : 'as-sem-err');
    return { ok, tot: 5, mancanti, cls, title: mancanti.length ? ('Manca: ' + mancanti.join(', ')) : 'Scheda completa al 100%' };
  }

  function addMonthsIso(isoBase, months) {
    const base = isoBase && /^\d{4}-\d{2}-\d{2}/.test(isoBase) ? new Date(isoBase.slice(0, 10) + 'T00:00:00') : new Date();
    if (isNaN(base.getTime())) return U.todayIsoLocal();
    const d = new Date(base.getTime());
    d.setMonth(d.getMonth() + (months || 12));
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function buildVisitaWaUrl(a) {
    const tel = getAtletaTel(a);
    if (!tel) return '';
    const nome = a.nomeCompleto || `${a.cognome || ''} ${a.nome || ''}`.trim();
    const scad = a.scadenzaVisita || '';
    let msg = `Ciao, messaggio dalla segreteria ASD Arten Seren Calcio riguardo alla visita medica di ${nome}.`;
    if (!scad) {
      msg = `Ciao, ti ricordiamo che manca ancora il certificato medico sportivo di ${nome} per gli allenamenti con ASD Arten Seren Calcio. Appena pronto puoi inviarci una foto qui.`;
    } else {
      const t = new Date(); t.setHours(0, 0, 0, 0);
      const d = new Date(scad + 'T00:00:00');
      const gg = isNaN(d.getTime()) ? -1 : Math.round((d - t) / 86400000);
      if (gg < 0) {
        msg = `Ciao, ti avvisiamo che il certificato medico sportivo di ${nome} è scaduto il ${U.fmtDataIta(scad)}. Per poter continuare allenamenti e partite con ASD Arten Seren Calcio serve il rinnovo: appena fatto puoi mandarci una foto qui.`;
      } else if (gg <= 60) {
        msg = `Ciao, ti ricordiamo che il certificato medico sportivo di ${nome} scadrà il ${U.fmtDataIta(scad)} (tra ${gg} giorni). Ti consigliamo di prenotare il rinnovo per tempo. Grazie, ASD Arten Seren Calcio.`;
      }
    }
    return U.makeWhatsAppUrl(tel, msg);
  }

  function hasAtletaUrgenza(a, hideEco) {
    const vs = getVisitaSemaforo(a);
    if (vs.cls === 'as-sem-err') return true;
    if (a.statoTesseramento === 'DA_TESSERARE' || a.statoTesseramento === 'IN_CORSO') return true;
    if (!hideEco && Number(a.residuoFamiglia || 0) > 0) return true;
    return false;
  }

  function sortAtletiList(list, sortBy) {
    const arr = list.slice();
    if (sortBy === 'VISITA') {
      arr.sort((a, b) => {
        const da = a.scadenzaVisita || '0000-00-00';
        const db = b.scadenzaVisita || '0000-00-00';
        if (da !== db) return da.localeCompare(db);
        return (`${a.cognome} ${a.nome}`).localeCompare(`${b.cognome} ${b.nome}`, 'it');
      });
    } else if (sortBy === 'RESIDUO') {
      arr.sort((a, b) => {
        const ra = Number(a.residuoFamiglia || 0);
        const rb = Number(b.residuoFamiglia || 0);
        if (rb !== ra) return rb - ra;
        return (`${a.cognome} ${a.nome}`).localeCompare(`${b.cognome} ${b.nome}`, 'it');
      });
    } else {
      arr.sort((a, b) => (`${a.cognome || ''} ${a.nome || ''}`).localeCompare(`${b.cognome || ''} ${b.nome || ''}`, 'it'));
    }
    return arr;
  }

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
    injectCompactListCss();
    let atleti = [];
    let ordiniAll = [];
    try {
      if (ctx.mode === 'LIVE' && !isMister(ctx)) {
        const [aList, oRes] = await Promise.all([
          fetchAtleti(ctx),
          window.AS_API.callApi('ordiniMateriale.list', {})
        ]);
        atleti = aList;
        if (oRes && oRes.ok && oRes.data) ordiniAll = oRes.data.ordini || [];
      } else {
        atleti = await fetchAtleti(ctx);
      }
    }
    catch (err) { root.innerHTML = `<div class="alert alert-err">${U.esc(err.message)}</div>`; return; }

    const ordiniByAtl = {};
    ordiniAll.forEach((o) => {
      if (!o.idAtleta || o.isEsterno) return;
      if (!ordiniByAtl[o.idAtleta]) ordiniByAtl[o.idAtleta] = [];
      ordiniByAtl[o.idAtleta].push(o);
    });

    const filterState = { q: '', cat: (ctx.navOpts && ctx.navOpts.cat) || 'TUTTE', vis: (ctx.navOpts && ctx.navOpts.vis) || 'TUTTE', onlyUrgent: Boolean(ctx.navOpts && ctx.navOpts.onlyUrgent), sortBy: 'NOME', groupByCat: false };
    const cats = ['TUTTE'].concat(Array.from(new Set(atleti.map((a) => a.categoria).filter(Boolean))));

    function renderAtletaRowHtml(a) {
      const tel = getAtletaTel(a);
      const waUrl = U.makeWhatsAppUrl(tel, `Ciao, messaggio da ASD Arten Seren Calcio riguardo a ${a.nome} ${a.cognome}.`);
      const visSem = getVisitaSemaforo(a);
      const tessSem = getTesseramentoSemaforo(a);
      const ordAtl = ordiniByAtl[a.idAtleta] || [];
      const matSem = getMaterialeSemaforo(ordAtl);
      const pagSem = getPagamentoGlobaleSemaforo(a, ordAtl, []);
      const comp = !isMister(ctx) ? getCompletezzaAtleta(a) : null;
      const docAlert = !isMister(ctx) ? getDocIdAlert(a) : null;
      const fqLabel = a.categoriaFuoriQuota ? `Fuori Quota: ${a.categoriaFuoriQuota}` : (a.fuoriQuota ? 'Fuori Quota' : '');
      return `
        <div class="as-crow as-crow-stack" data-open-atl="${U.esc(a.idAtleta)}">
          <div class="as-crow-top">
            <div class="as-crow-main">
              <div class="as-cname-line">
                <span class="as-cname">${U.esc(a.cognome)} ${U.esc(a.nome)}</span>
                <span class="as-cload-tag">Apertura…</span>
              </div>
              <div class="as-cmeta">
                <span class="as-cat-pill">${U.esc(a.categoria || '—')}</span>
                ${fqLabel ? `<span class="as-fq-pill">${U.esc(fqLabel)}</span>` : ''}
              </div>
            </div>
            ${(tel || waUrl) ? `<div class="as-action-btns" onclick="event.stopPropagation()">
              ${cleanTelHref(tel) ? `<a href="${cleanTelHref(tel)}" class="as-call-btn" title="Chiama" data-call-nome="${U.esc(a.cognome + ' ' + a.nome)}" data-call-tel="${U.esc(tel)}" onclick="return window.AS_UTILS.confirmCall(event, this.dataset.callNome, this.dataset.callTel);">${CALL_SVG_ICON}</a>` : ''}
              ${waUrl ? `<a href="${waUrl}" ${isMobileDevice() ? '' : 'target="_blank" rel="noopener"'} class="as-wa-btn" title="Invia WhatsApp" onclick="event.stopPropagation()">${WA_SVG_ICON}</a>` : ''}
            </div>` : ''}
          </div>
          <div class="as-badges-wrap">
            <span class="as-sem ${visSem.cls}"><span class="as-sem-dot"></span>${U.esc(visSem.label)}</span>
            <span class="as-sem ${tessSem.cls}"><span class="as-sem-dot"></span>${U.esc(tessSem.label)}</span>
            ${!isMister(ctx) ? `<span class="as-sem ${pagSem.cls}"><span class="as-sem-dot"></span>${U.esc(pagSem.label)}</span>` : ''}
            ${matSem ? `<span class="as-sem ${matSem.cls}"><span class="as-sem-dot"></span>${U.esc(matSem.label)}</span>` : ''}
            ${comp ? `<span class="as-sem ${comp.cls}" title="${U.esc(comp.title)}">${comp.ok === 5 ? '✓' : '📋'} ${comp.ok}/${comp.tot}</span>` : ''}
            ${docAlert ? `<span class="as-sem ${docAlert.cls}"><span class="as-sem-dot"></span>${U.esc(docAlert.label)}</span>` : ''}
          </div>
        </div>`;
    }

    const hideEco = isMister(ctx);
    const nUrgenze = atleti.filter((a) => hasAtletaUrgenza(a, hideEco)).length;
    const nVal = atleti.filter((a) => a.statoVisita === 'VALIDA').length;
    const nAtt = atleti.filter((a) => a.statoVisita === 'IN_SCADENZA' || a.statoVisita === 'SCADUTA').length;
    const nDaTess = atleti.filter((a) => a.statoTesseramento === 'DA_TESSERARE' || a.statoTesseramento === 'IN_CORSO').length;

    root.innerHTML = `
      <div class="grid kpi-grid">
        <div class="kpi"><div class="kpi-label">Atleti</div><div class="kpi-val" id="atlKpiCount">${atleti.length}</div><div class="kpi-sub">su ${atleti.length} totali</div></div>
        <div class="kpi"><div class="kpi-label">Da tesserare</div><div class="kpi-val orange">${nDaTess}</div><div class="kpi-sub">FIGC / AICS in attesa</div></div>
        <div class="kpi"><div class="kpi-label">Visite valide</div><div class="kpi-val" style="color:var(--ok);">${nVal}</div><div class="kpi-sub">Idoneità attiva</div></div>
        <div class="kpi"><div class="kpi-label">Visite attenzione</div><div class="kpi-val" style="color:var(--warn);">${nAtt}</div><div class="kpi-sub">Scadute o in scad.</div></div>
      </div>

      <div class="card mt-12">
        <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
          <input type="search" id="atlSearch" class="input" style="max-width:340px;" autocomplete="off" placeholder="Cerca cognome, nome, categoria, matricola..." value="${U.esc(filterState.q)}">
          ${canWrite(ctx) ? `<button type="button" class="btn btn-primary btn-sm" id="btnNewAtleta">+ Nuova Iscrizione</button>` : ''}
        </div>
        <div class="as-toolbar-row">
          <button type="button" class="chip chip-urgent ${filterState.onlyUrgent ? 'active' : ''}" id="btnOnlyUrgent">🔴 Solo problemi (${nUrgenze})</button>
          <button type="button" class="chip ${filterState.groupByCat ? 'active' : ''}" id="btnGroupCat">📂 Per squadra</button>
          <select id="atlSortSel" class="as-sort-sel" aria-label="Ordina atleti">
            <option value="NOME" ${filterState.sortBy === 'NOME' ? 'selected' : ''}>Ordina: A–Z</option>
            <option value="VISITA" ${filterState.sortBy === 'VISITA' ? 'selected' : ''}>Ordina: Scadenza visita</option>
            ${!hideEco ? `<option value="RESIDUO" ${filterState.sortBy === 'RESIDUO' ? 'selected' : ''}>Ordina: Residuo €</option>` : ''}
          </select>
        </div>
        <div class="mt-8">
          <div class="muted" style="font-size:10.5px;font-weight:700;text-transform:uppercase;margin-bottom:5px;">Filtra categoria</div>
          <div class="as-fgrid">
            ${cats.map((c) => `<button type="button" class="as-fpill ${filterState.cat === c ? 'active' : ''}" data-f-cat="${U.esc(c)}"><span class="as-fdot"></span><span>${U.esc(c)}</span></button>`).join('')}
          </div>
        </div>
        <div class="mt-8">
          <div class="muted" style="font-size:10.5px;font-weight:700;text-transform:uppercase;margin-bottom:5px;">Stato visita medica</div>
          <div class="as-fgrid">
            ${[['TUTTE','Tutte visite',''],['VALIDA','Valide','vis-ok'],['IN_SCADENZA','In scadenza','vis-warn'],['SCADUTA','Scadute','vis-err'],['MANCANTE','Mancanti','vis-err']]
              .map(([k, lbl, vcls]) => `<button type="button" class="as-fpill ${vcls} ${filterState.vis === k ? 'active' : ''}" data-f-vis="${k}"><span class="as-fdot"></span><span>${lbl}</span></button>`).join('')}
          </div>
        </div>
      </div>

      <div class="card mt-12" style="padding:10px;" id="atlListCard"></div>
    `;

    function updateAtletiList() {
      const q = filterState.q.trim().toLowerCase();
      let filtrati = atleti.filter((a) => {
        if (filterState.onlyUrgent && !hasAtletaUrgenza(a, hideEco)) return false;
        if (filterState.cat !== 'TUTTE' && a.categoria !== filterState.cat) return false;
        if (filterState.vis !== 'TUTTE' && a.statoVisita !== filterState.vis) return false;
        if (q) {
          const hay = `${a.cognome} ${a.nome} ${a.categoria} ${a.codiceFiscale || ''} ${a.matricolaFigc || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      filtrati = sortAtletiList(filtrati, filterState.sortBy);

      const kpiCnt = U.$('atlKpiCount');
      if (kpiCnt) kpiCnt.textContent = String(filtrati.length);
      const bUrg = U.$('btnOnlyUrgent');
      if (bUrg) bUrg.classList.toggle('active', filterState.onlyUrgent);
      const bGrp = U.$('btnGroupCat');
      if (bGrp) bGrp.classList.toggle('active', filterState.groupByCat);
      root.querySelectorAll('[data-f-cat]').forEach((b) => b.classList.toggle('active', b.dataset.fCat === filterState.cat));
      root.querySelectorAll('[data-f-vis]').forEach((b) => b.classList.toggle('active', b.dataset.fVis === filterState.vis));

      const listCard = U.$('atlListCard');
      if (!listCard) return;
      let listHtml = '<div class="muted">Nessun atleta trovato.</div>';
      if (filtrati.length > 0) {
        if (filterState.groupByCat) {
          const byCat = {};
          filtrati.forEach((a) => {
            const k = a.categoria || 'SENZA CATEGORIA';
            if (!byCat[k]) byCat[k] = [];
            byCat[k].push(a);
          });
          listHtml = Object.keys(byCat).map((catName) => `
            <details class="as-cat-group" open>
              <summary>
                <span>${U.esc(catName)}</span>
                <span class="badge badge-orange">${byCat[catName].length}</span>
              </summary>
              <div class="as-cat-group-body">
                ${byCat[catName].map(renderAtletaRowHtml).join('')}
              </div>
            </details>
          `).join('');
        } else {
          listHtml = `<div class="as-clist">${filtrati.map(renderAtletaRowHtml).join('')}</div>`;
        }
      }
      listCard.innerHTML = listHtml;

      listCard.querySelectorAll('[data-open-atl]').forEach((rowEl) => rowEl.addEventListener('click', async (e) => {
        if (e.target && e.target.closest('a, button, .as-action-btns, .as-wa-btn, .as-call-btn')) return;
        const a = atleti.find((x) => x.idAtleta === rowEl.dataset.openAtl);
        if (!a) return;
        rowEl.classList.add('as-row-loading');
        try {
          await openAtletaDetailModal(a, ctx, () => renderAtleti(root, ctx));
        } finally {
          rowEl.classList.remove('as-row-loading');
        }
      }));
    }

    const inp = U.$('atlSearch');
    inp.addEventListener('input', () => { filterState.q = inp.value; updateAtletiList(); });
    U.$('btnOnlyUrgent').addEventListener('click', () => { filterState.onlyUrgent = !filterState.onlyUrgent; updateAtletiList(); });
    U.$('btnGroupCat').addEventListener('click', () => { filterState.groupByCat = !filterState.groupByCat; updateAtletiList(); });
    U.$('atlSortSel').addEventListener('change', () => { filterState.sortBy = U.$('atlSortSel').value; updateAtletiList(); });
    root.querySelectorAll('[data-f-cat]').forEach((b) => b.addEventListener('click', () => { filterState.cat = b.dataset.fCat; updateAtletiList(); }));
    root.querySelectorAll('[data-f-vis]').forEach((b) => b.addEventListener('click', () => { filterState.vis = b.dataset.fVis; updateAtletiList(); }));
    const btnNew = U.$('btnNewAtleta');
    if (btnNew) btnNew.addEventListener('click', () => openIscrizioneModal(null, ctx, () => renderAtleti(root, ctx)));

    updateAtletiList();
  }

  // ---- Modale Iscrizione completa (collegata a atleti.save) ----
  function openIscrizioneModal(atleta, ctx, onSaved) {
    const isEdit = Boolean(atleta);
    const a = atleta || {
      idAtleta: '', cognome: '', nome: '', dataNascita: '', sesso: 'M', codiceFiscale: '',
      luogoNascita: '', provinciaNascita: '', natoEstero: false, nazioneNascita: 'ITALIA', cittadinanza: 'ITALIANA',
      indirizzo: '', comune: '', cap: '', provinciaResidenza: '', tagliaAbbigliamento: '',
      provenienza: 'NUOVO ISCRITTO', enteTesseramento: 'FIGC/LND', matricolaFigc: '', numeroTessera: '',
      categoria: (ctx.categorie[0] || {}).categoria || 'PULCINI',
      statoTesseramento: 'DA_TESSERARE', telefono: '', email: '', tipoQuota: 'PRIMA_ISCRIZIONE',
      borsaSolidaleAttiva: false, scontoFratelliManuale: false, scontoFratelliPerc: 50, scontoNote: '', numeroMaglia: '', ruolo: '', fuoriQuota: false, categoriaFuoriQuota: '', tipoDocumento: '', numeroDocumento: '', scadenzaDocumento: '', note: '', genitoriContatti: [], scadenzaVisita: '', tipoVisita: 'NON AGONISTICA'
    };
    const g0 = (a.genitoriContatti || [])[0] || {
      idGenitore: '', cognome: '', nome: '', codiceFiscale: '', telefono: '', email: '',
      indirizzo: '', comune: '', cap: '', parentela: 'MADRE', autorizzatoRitiro: true, contattoEmergenza: true
    };
    const g1 = (a.genitoriContatti || [])[1] || null;

    const catOpts = (ctx.categorie || []).map((c) =>
      `<option value="${U.esc(c.categoria)}" ${c.categoria === a.categoria ? 'selected' : ''}>${U.esc(c.categoria)}</option>`
    ).join('');

    const parentelaOpts = (sel) => ['MADRE', 'PADRE', 'TUTORE', 'ALTRO']
      .map((p) => `<option value="${p}" ${sel === p ? 'selected' : ''}>${p}</option>`).join('');

    const tagliaOpts = TAGLIE_LIST.map((t) =>
      `<option value="${t}" ${t === (a.tagliaAbbigliamento || '') ? 'selected' : ''}>${t || '— Seleziona —'}</option>`
    ).join('');

    const bodyHtml = `
      <datalist id="comuniAutoList">${COMUNI_DATALIST_HTML}</datalist>
      <form id="iscForm">
        <!-- 1. ANAGRAFICA & RESIDENZA -->
        <div class="form-section">
          <div class="form-section-title">1. Dati anagrafici &amp; Residenza</div>
          <div class="grid cols-2">
            <div><label class="label-sm">Cognome *</label><input class="input input-sm" id="fCognome" value="${U.esc(a.cognome)}" style="text-transform:uppercase;" required></div>
            <div><label class="label-sm">Nome *</label><input class="input input-sm" id="fNome" value="${U.esc(a.nome)}" style="text-transform:uppercase;" required></div>
            <div><label class="label-sm">Data di nascita *</label><input class="input input-sm" type="date" id="fDataNasc" value="${U.esc(a.dataNascita)}" required></div>
            <div><label class="label-sm">Sesso</label>
              <select class="select select-sm" id="fSesso">
                <option value="M" ${a.sesso === 'M' ? 'selected' : ''}>M</option>
                <option value="F" ${a.sesso === 'F' ? 'selected' : ''}>F</option>
              </select>
            </div>
            <div>
              <label class="label-sm">Luogo di nascita *</label>
              <input class="input input-sm" id="fLuogoNasc" list="comuniAutoList" value="${U.esc(a.luogoNascita || '')}" placeholder="es. FELTRE" style="text-transform:uppercase;">
            </div>
            <div>
              <label class="label-sm">Prov. nascita (o EE se estero)</label>
              <input class="input input-sm" id="fProvNasc" value="${U.esc(a.provinciaNascita || '')}" maxlength="2" placeholder="BL" style="text-transform:uppercase;">
            </div>
            <div>
              <label class="label-sm">Nazione di nascita</label>
              <input class="input input-sm" id="fNazioneNasc" value="${U.esc(a.nazioneNascita || 'ITALIA')}" style="text-transform:uppercase;">
            </div>
            <div>
              <label class="label-sm">Cittadinanza</label>
              <input class="input input-sm" id="fCittadinanza" value="${U.esc(a.cittadinanza || 'ITALIANA')}" style="text-transform:uppercase;">
            </div>
            <div>
              <label class="label-sm">Codice Fiscale</label>
              <input class="input input-sm" id="fCf" value="${U.esc(a.codiceFiscale || '')}" maxlength="16" style="text-transform:uppercase;">
              <div id="fCfHint" class="muted" style="font-size:11px;margin-top:3px;"></div>
            </div>
            <div>
              <label class="label-sm">Taglia abbigliamento</label>
              <select class="select select-sm" id="fTaglia">${tagliaOpts}</select>
            </div>
            <div style="grid-column:1 / -1;">
              <label class="label-sm">Indirizzo di residenza (Via/Piazza e civico)</label>
              <input class="input input-sm" id="fIndirizzo" value="${U.esc(a.indirizzo || '')}" placeholder="es. VIA ROMA 41" style="text-transform:uppercase;">
            </div>
            <div>
              <label class="label-sm">Comune di residenza (autocompila CAP/Prov.)</label>
              <input class="input input-sm" id="fComune" list="comuniAutoList" value="${U.esc(a.comune || '')}" placeholder="es. SEREN DEL GRAPPA" style="text-transform:uppercase;">
            </div>
            <div class="grid cols-2" style="gap:8px;">
              <div><label class="label-sm">CAP</label><input class="input input-sm" id="fCap" value="${U.esc(a.cap || '')}" maxlength="5" inputmode="numeric" placeholder="32030"></div>
              <div><label class="label-sm">Prov.</label><input class="input input-sm" id="fProvRes" value="${U.esc(a.provinciaResidenza || '')}" maxlength="2" placeholder="BL" style="text-transform:uppercase;"></div>
            </div>
            <div>
              <label class="label-sm">Documento d'identità (opz.)</label>
              <select class="select select-sm" id="fTipoDoc">
                <option value="" ${!a.tipoDocumento ? 'selected' : ''}>— Nessuno —</option>
                <option value="CARTA IDENTITA" ${a.tipoDocumento === 'CARTA IDENTITA' ? 'selected' : ''}>Carta d'Identità</option>
                <option value="PASSAPORTO" ${a.tipoDocumento === 'PASSAPORTO' ? 'selected' : ''}>Passaporto</option>
                <option value="PATENTE" ${a.tipoDocumento === 'PATENTE' ? 'selected' : ''}>Patente</option>
              </select>
            </div>
            <div class="grid cols-2" style="gap:8px;">
              <div><label class="label-sm">N. Documento</label><input class="input input-sm" id="fNumDoc" value="${U.esc(a.numeroDocumento || '')}" placeholder="es. CA12345AB" style="text-transform:uppercase;"></div>
              <div><label class="label-sm">Scadenza Doc.</label><input class="input input-sm" type="date" id="fScadDoc" value="${U.esc(a.scadenzaDocumento || '')}"></div>
            </div>
          </div>
        </div>

        <!-- 2. ISCRIZIONE, PROVENIENZA & TESSERAMENTO FIGC / AICS -->
        <div class="form-section">
          <div class="form-section-title">2. Iscrizione, Quota &amp; Tesseramento FIGC / AICS</div>
          <div class="grid cols-2">
            <div>
              <label class="label-sm">Provenienza (determina la quota)</label>
              <select class="select select-sm" id="fProvenienza">
                <option value="NUOVO ISCRITTO" ${a.provenienza === 'NUOVO ISCRITTO' ? 'selected' : ''}>Nuovo iscritto (1ª iscrizione)</option>
                <option value="CONFERMATO" ${a.provenienza === 'CONFERMATO' ? 'selected' : ''}>Confermato (già con noi)</option>
                <option value="TRASFERIMENTO" ${a.provenienza === 'TRASFERIMENTO' ? 'selected' : ''}>Trasferimento (altra società)</option>
              </select>
            </div>
            <div><label class="label-sm">Categoria (calcolata da anno nascita)</label><select class="select select-sm" id="fCat">${catOpts}</select></div>
            <div>
              <label class="label-sm">Tipo quota applicata</label>
              <select class="select select-sm" id="fTipoQuota">
                <option value="PRIMA_ISCRIZIONE" ${a.tipoQuota === 'PRIMA_ISCRIZIONE' ? 'selected' : ''}>Prima Iscrizione (no sconto fratelli)</option>
                <option value="STANDARD" ${a.tipoQuota === 'STANDARD' ? 'selected' : ''}>Quota Standard</option>
                <option value="META_STAGIONE" ${a.tipoQuota === 'META_STAGIONE' ? 'selected' : ''}>Metà Stagione</option>
                <option value="GRATUITA" ${a.tipoQuota === 'GRATUITA' ? 'selected' : ''}>Gratuita</option>
              </select>
            </div>
            <div style="display:flex;align-items:flex-end;">
              <label class="toggle-pill" style="width:100%;">
                <input type="checkbox" id="fBorsa" ${a.borsaSolidaleAttiva ? 'checked' : ''}>
                <span>Borsa Solidale (totale)</span>
              </label>
            </div>
            <div>
              <label class="label-sm">Ente tesseramento (auto AICS &lt; 5 anni)</label>
              <select class="select select-sm" id="fEnteTess">
                <option value="FIGC/LND" ${a.enteTesseramento !== 'AICS' ? 'selected' : ''}>FIGC / LND</option>
                <option value="AICS" ${a.enteTesseramento === 'AICS' ? 'selected' : ''}>AICS (under 5 anni)</option>
              </select>
            </div>
            <div>
              <label class="label-sm">Stato tesseramento</label>
              <select class="select select-sm" id="fStatoTess">
                <option value="DA_TESSERARE" ${a.statoTesseramento === 'DA_TESSERARE' ? 'selected' : ''}>Da tesserare</option>
                <option value="IN_CORSO" ${a.statoTesseramento === 'IN_CORSO' ? 'selected' : ''}>In corso</option>
                <option value="TESSERATO" ${a.statoTesseramento === 'TESSERATO' ? 'selected' : ''}>Tesserato</option>
              </select>
            </div>
            <div id="boxMatricola" class="${a.statoTesseramento === 'TESSERATO' ? '' : 'hidden'}" style="grid-column:1 / -1;">
              <label class="label-sm">Numero Matricola FIGC / Tessera AICS</label>
              <input class="input input-sm" id="fMatricola" value="${U.esc(a.matricolaFigc || a.numeroTessera || '')}" placeholder="es. 1234567">
            </div>
            <div>
              <label class="label-sm">N. Maglia (per Distinta Gara)</label>
              <input class="input input-sm" id="fMaglia" inputmode="numeric" maxlength="3" value="${U.esc(a.numeroMaglia || '')}" placeholder="es. 10">
            </div>
            <div>
              <label class="label-sm">Ruolo (opz.)</label>
              <select class="select select-sm" id="fRuolo">
                ${['', 'PORTIERE', 'DIFENSORE', 'CENTROCAMPISTA', 'ATTACCANTE'].map((r) => `<option value="${r}" ${(a.ruolo || '') === r ? 'selected' : ''}>${r || '— Non indicato —'}</option>`).join('')}
              </select>
            </div>
            <div style="display:flex;align-items:flex-end;">
              <label class="toggle-pill" style="width:100%;">
                <input type="checkbox" id="fFuoriQuota" ${a.fuoriQuota ? 'checked' : ''}>
                <span>Autorizzato Fuori Quota</span>
              </label>
            </div>
            <div>
              <label class="label-sm">Categoria Fuori Quota (opz.)</label>
              <select class="select select-sm" id="fCatFq">
                <option value="">— Nessuna —</option>
                ${(ctx.categorie || []).map((c) => `<option value="${U.esc(c.categoria)}" ${c.categoria === (a.categoriaFuoriQuota || '') ? 'selected' : ''}>${U.esc(c.categoria)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div id="fFqBox" class="alert alert-info mt-8 hidden"></div>
          <div class="mt-12" style="padding:10px;border:1px solid rgba(255,255,255,0.08);border-radius:10px;background:rgba(255,255,255,0.025);">
            <label class="toggle-pill" style="width:100%;">
              <input type="checkbox" id="fScontoManuale" ${a.scontoFratelliManuale ? 'checked' : ''}>
              <span>Applica sconto manuale (es. arrivo a metà stagione)</span>
            </label>
            <div id="boxScontoManuale" class="${a.scontoFratelliManuale ? '' : 'hidden'} mt-8">
              <div class="grid cols-2">
                <div>
                  <label class="label-sm">Percentuale sconto (%)</label>
                  <input type="number" min="0" max="100" step="1" class="input input-sm" id="fScontoPerc" value="${a.scontoFratelliManuale && a.scontoFratelliPerc !== undefined && a.scontoFratelliPerc !== '' ? Number(a.scontoFratelliPerc) : 50}">
                  <div class="flex gap-8 mt-4" style="flex-wrap:wrap;">
                    ${[25, 50, 75, 100].map((p) => `<button type="button" class="btn btn-secondary btn-sm" data-sc-preset="${p}" style="padding:3px 8px;font-size:11px;">${p}%</button>`).join('')}
                  </div>
                </div>
                <div>
                  <label class="label-sm">Motivo / note sconto</label>
                  <input class="input input-sm" id="fScontoNote" value="${U.esc(a.scontoNote || '')}" placeholder="es. Arrivo a metà stagione">
                </div>
              </div>
            </div>
            <div id="fQuotaPreview" class="muted mt-8" style="font-size:12px;"></div>
          </div>
        </div>

        <!-- 3A. CONTATTI ATLETA (SOLO MAGGIORENNE) -->
        <div class="form-section" id="secContattiAtleta">
          <div class="form-section-title">3. Contatti atleta (Maggiorenne)</div>
          <div class="grid cols-2">
            <div><label class="label-sm">Telefono atleta *</label><input class="input input-sm" id="fTel" value="${U.esc(a.telefono || '')}" inputmode="tel"></div>
            <div><label class="label-sm">Email atleta</label><input class="input input-sm" type="email" id="fEmail" value="${U.esc(a.email || '')}"></div>
          </div>
        </div>

        <!-- 3B. GENITORI / TUTORI (SOLO MINORENNE) -->
        <div class="form-section" id="secGenitore">
          <div class="form-section-title">
            <span>3. Genitori / Tutori (Minorenne)</span>
            <button type="button" class="btn btn-secondary btn-sm" id="btnToggleGen2">${g1 ? 'Rimuovi 2° genitore' : '+ Aggiungi 2° genitore'}</button>
          </div>
          <div class="muted" style="font-size:12px;margin-bottom:8px;"><strong>Genitore / Tutore 1 (referente principale &amp; intestatario ricevute)</strong></div>
          <div class="grid cols-2">
            <div><label class="label-sm">Cognome *</label><input class="input input-sm" id="g1Cognome" value="${U.esc(g0.cognome || '')}" style="text-transform:uppercase;"></div>
            <div><label class="label-sm">Nome *</label><input class="input input-sm" id="g1Nome" value="${U.esc(g0.nome || '')}" style="text-transform:uppercase;"></div>
            <div><label class="label-sm">Parentela</label><select class="select select-sm" id="g1Parentela">${parentelaOpts(g0.parentela || 'MADRE')}</select></div>
            <div><label class="label-sm">Telefono *</label><input class="input input-sm" id="g1Tel" value="${U.esc(g0.telefono || '')}" inputmode="tel"></div>
            <div><label class="label-sm">Email</label><input class="input input-sm" type="email" id="g1Email" value="${U.esc(g0.email || '')}"></div>
            <div><label class="label-sm">Codice Fiscale (deduplica fratelli)</label><input class="input input-sm" id="g1Cf" value="${U.esc(g0.codiceFiscale || '')}" maxlength="16" style="text-transform:uppercase;"></div>
            <div style="grid-column:1 / -1;"><label class="label-sm">Indirizzo genitore (compilare solo se diverso dal figlio)</label><input class="input input-sm" id="g1Indirizzo" value="${U.esc(g0.indirizzo || '')}" placeholder="Lascia vuoto se uguale al figlio" style="text-transform:uppercase;"></div>
            <div><label class="label-sm">Comune genitore (opz.)</label><input class="input input-sm" id="g1Comune" list="comuniAutoList" value="${U.esc(g0.comune || '')}" style="text-transform:uppercase;"></div>
            <div><label class="label-sm">CAP genitore (opz.)</label><input class="input input-sm" id="g1Cap" value="${U.esc(g0.cap || '')}" maxlength="5" inputmode="numeric"></div>
          </div>
          <div class="flex gap-8 mt-8" style="flex-wrap:wrap;">
            <label class="toggle-pill"><input type="checkbox" id="g1Ritiro" ${g0.autorizzatoRitiro !== false ? 'checked' : ''}><span>Autorizzato al ritiro</span></label>
            <label class="toggle-pill"><input type="checkbox" id="g1Emerg" ${g0.contattoEmergenza !== false ? 'checked' : ''}><span>Contatto emergenza</span></label>
          </div>

          <div id="boxGen2" class="${g1 ? '' : 'hidden'}" style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--border);">
            <div class="muted" style="font-size:12px;margin-bottom:8px;"><strong>Genitore / Tutore 2 (opzionale)</strong></div>
            <div class="grid cols-2">
              <div><label class="label-sm">Cognome</label><input class="input input-sm" id="g2Cognome" value="${U.esc((g1 && g1.cognome) || '')}" style="text-transform:uppercase;"></div>
              <div><label class="label-sm">Nome</label><input class="input input-sm" id="g2Nome" value="${U.esc((g1 && g1.nome) || '')}" style="text-transform:uppercase;"></div>
              <div><label class="label-sm">Parentela</label><select class="select select-sm" id="g2Parentela">${parentelaOpts((g1 && g1.parentela) || 'PADRE')}</select></div>
              <div><label class="label-sm">Telefono</label><input class="input input-sm" id="g2Tel" value="${U.esc((g1 && g1.telefono) || '')}" inputmode="tel"></div>
              <div><label class="label-sm">Email</label><input class="input input-sm" type="email" id="g2Email" value="${U.esc((g1 && g1.email) || '')}"></div>
              <div><label class="label-sm">Codice Fiscale</label><input class="input input-sm" id="g2Cf" value="${U.esc((g1 && g1.codiceFiscale) || '')}" maxlength="16" style="text-transform:uppercase;"></div>
            </div>
            <div class="flex gap-8 mt-8" style="flex-wrap:wrap;">
              <label class="toggle-pill"><input type="checkbox" id="g2Ritiro" ${!g1 || g1.autorizzatoRitiro !== false ? 'checked' : ''}><span>Autorizzato al ritiro</span></label>
              <label class="toggle-pill"><input type="checkbox" id="g2Emerg" ${!g1 || g1.contattoEmergenza !== false ? 'checked' : ''}><span>Contatto emergenza</span></label>
            </div>
          </div>
        </div>

        <!-- 4. VISITA MEDICA (OPZIONALE) & NOTE -->
        <div class="form-section">
          <div class="form-section-title">4. Visita medica (opzionale) &amp; Note</div>
          <div class="grid cols-2">
            <div>
              <label class="label-sm">Tipo certificato</label>
              <select class="select select-sm" id="fTipoVis">
                <option value="NON AGONISTICA" ${a.tipoVisita !== 'AGONISTICA' ? 'selected' : ''}>Non agonistica</option>
                <option value="AGONISTICA" ${a.tipoVisita === 'AGONISTICA' ? 'selected' : ''}>Agonistica</option>
              </select>
            </div>
            <div>
              <label class="label-sm">Scadenza visita medica</label>
              <input class="input input-sm" type="date" id="fScadVis" value="${U.esc(a.scadenzaVisita || '')}">
            </div>
            <div style="grid-column:1 / -1;">
              <label class="label-sm">Note</label>
              <textarea class="input input-sm" id="fNote" rows="2">${U.esc(a.note || '')}</textarea>
            </div>
          </div>
        </div>
      </form>
    `;

    const footerHtml = `
      <button type="button" class="btn btn-secondary btn-sm" id="mCancelBtn">Annulla</button>
      <button type="button" class="btn btn-primary btn-sm" id="mSaveBtn">${isEdit ? 'Salva modifiche' : 'Registra iscrizione'}</button>
    `;

    const modal = U.openModal({
      title: isEdit ? `Modifica ${a.cognome} ${a.nome}` : 'Nuova Iscrizione Atleta',
      subtitle: 'Anagrafica, quota stagionale, sconto manuale e documenti',
      bodyHtml, footerHtml, wide: true
    });
    if (!modal) return;

    // Autocompilazione Provincia/CAP da Comune
    function autoFillComune(comuneId, capId, provId) {
      const hit = COMUNI_AUTO[U.$(comuneId).value.trim().toUpperCase()];
      if (!hit) return;
      if (capId && U.$(capId)) U.$(capId).value = hit.cap;
      if (provId && U.$(provId)) U.$(provId).value = hit.prov;
    }
    ['change', 'blur'].forEach((ev) => {
      U.$('fComune').addEventListener(ev, () => autoFillComune('fComune', 'fCap', 'fProvRes'));
      U.$('fLuogoNasc').addEventListener(ev, () => autoFillComune('fLuogoNasc', null, 'fProvNasc'));
      U.$('g1Comune').addEventListener(ev, () => autoFillComune('g1Comune', 'g1Cap', null));
    });

    // Provenienza -> Tipo Quota automatico (modificabile comunque a mano)
    U.$('fProvenienza').addEventListener('change', () => {
      const p = U.$('fProvenienza').value;
      if (p === 'NUOVO ISCRITTO') U.$('fTipoQuota').value = 'PRIMA_ISCRIZIONE';
      else U.$('fTipoQuota').value = 'STANDARD';
      if (typeof refreshQuotaPreview === 'function') refreshQuotaPreview();
    });

    // Stato tesseramento -> mostra/nascondi matricola
    U.$('fStatoTess').addEventListener('change', () => {
      U.$('boxMatricola').classList.toggle('hidden', U.$('fStatoTess').value !== 'TESSERATO');
    });

    // Toggle 2° genitore
    let showGen2 = Boolean(g1);
    U.$('btnToggleGen2').addEventListener('click', () => {
      showGen2 = !showGen2;
      U.$('boxGen2').classList.toggle('hidden', !showGen2);
      U.$('btnToggleGen2').textContent = showGen2 ? 'Rimuovi 2° genitore' : '+ Aggiungi 2° genitore';
      if (!showGen2) ['g2Cognome', 'g2Nome', 'g2Tel', 'g2Email', 'g2Cf'].forEach((id) => { U.$(id).value = ''; });
    });

    function refreshAgeAndFq() {
      const dob = U.$('fDataNasc').value;
      const minor = U.isMinorenne(dob);
      const eta = U.calcEta(dob);
      U.$('secContattiAtleta').style.display = minor ? 'none' : 'block';
      U.$('secGenitore').style.display = minor ? 'block' : 'none';

      // Auto-selezione ente AICS se < 5 anni (solo in nuova iscrizione)
      if (!isEdit && eta !== null) {
        U.$('fEnteTess').value = eta < 5 ? 'AICS' : 'FIGC/LND';
      }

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
      if (sug && !isEdit) {
        U.$('fCat').value = sug.categoria;
        if (sug.tipoVisita) U.$('fTipoVis').value = sug.tipoVisita;
      }
      refreshAgeAndFq();
      if (typeof refreshQuotaPreview === 'function') refreshQuotaPreview();
    });
    U.$('fCat').addEventListener('change', refreshAgeAndFq);
    U.$('fSesso').addEventListener('change', refreshAgeAndFq);
    U.$('fCf').addEventListener('input', () => {
      const h = U.validateCodiceFiscaleHint(U.$('fCf').value);
      U.$('fCfHint').textContent = h.msg;
      U.$('fCfHint').style.color = h.ok ? 'var(--ok)' : 'var(--warn)';
    });
    refreshAgeAndFq();

    function refreshQuotaPreview() {
      const catNome = U.$('fCat').value;
      const catCfg = (ctx.categorie || []).find((c) => c.categoria === catNome) || {};
      const tq = U.$('fTipoQuota').value;
      const qBase = tq === 'GRATUITA' ? 0
        : tq === 'PRIMA_ISCRIZIONE' ? Number(catCfg.quotaPrimaIscrizione || 0)
        : tq === 'META_STAGIONE' ? Number(Number(catCfg.quotaMetaStagione || 0) > 0 ? catCfg.quotaMetaStagione : (catCfg.quotaStandard || 0))
        : Number(catCfg.quotaStandard || 0);
      const man = U.$('fScontoManuale').checked;
      U.$('boxScontoManuale').classList.toggle('hidden', !man);
      const perc = man ? Math.max(0, Math.min(100, parseFloat(String(U.$('fScontoPerc').value || '0').replace(',', '.')) || 0)) : 0;
      const impSc = man ? Math.round((qBase * perc / 100) * 100) / 100 : 0;
      const dopoSc = Math.max(0, Math.round((qBase - impSc) * 100) / 100);
      const dov = U.$('fBorsa').checked ? 0 : dopoSc;
      U.$('fQuotaPreview').innerHTML =
        `Stima quota → Base: <strong class="mono">${U.euro(qBase)}</strong>` +
        (impSc > 0 ? ` · Sconto manuale (-${perc}%): <strong class="mono" style="color:#FFA347;">-${U.euro(impSc)}</strong>` : '') +
        (U.$('fBorsa').checked ? ' · <strong style="color:#4ADE80;">Borsa Solidale</strong>' : '') +
        ` → Dovuto: <strong class="mono" style="color:#FFFFFF;">${U.euro(dov)}</strong>`;
    }
    ['fCat', 'fTipoQuota', 'fScontoManuale', 'fBorsa'].forEach((id) => U.$(id).addEventListener('change', refreshQuotaPreview));
    U.$('fScontoPerc').addEventListener('input', refreshQuotaPreview);
    modal.body.querySelectorAll('[data-sc-preset]').forEach((b) => b.addEventListener('click', () => {
      U.$('fScontoManuale').checked = true;
      U.$('fScontoPerc').value = b.dataset.scPreset;
      refreshQuotaPreview();
    }));
    refreshQuotaPreview();

    U.$('mCancelBtn').addEventListener('click', modal.close);
    U.$('mSaveBtn').addEventListener('click', async () => {
      const dob = U.$('fDataNasc').value;
      const minor = U.isMinorenne(dob);
      const genitoriArr = [];

      if (minor) {
        genitoriArr.push({
          idGenitore: g0.idGenitore || '',
          cognome: U.$('g1Cognome').value.trim().toUpperCase(),
          nome: U.$('g1Nome').value.trim().toUpperCase(),
          parentela: U.$('g1Parentela').value,
          telefono: U.$('g1Tel').value.trim(),
          email: U.$('g1Email').value.trim(),
          codiceFiscale: U.$('g1Cf').value.trim().toUpperCase(),
          indirizzo: U.$('g1Indirizzo').value.trim().toUpperCase(),
          comune: U.$('g1Comune').value.trim().toUpperCase(),
          cap: U.$('g1Cap').value.trim(),
          isReferente: true,
          autorizzatoRitiro: U.$('g1Ritiro').checked,
          contattoEmergenza: U.$('g1Emerg').checked
        });
        if (showGen2) {
          const g2Cog = U.$('g2Cognome').value.trim().toUpperCase();
          const g2Nom = U.$('g2Nome').value.trim().toUpperCase();
          const g2Tel = U.$('g2Tel').value.trim();
          const g2Mail = U.$('g2Email').value.trim();
          const g2Cf = U.$('g2Cf').value.trim().toUpperCase();
          if (g2Cog || g2Nom || g2Tel || g2Mail || g2Cf) {
            if (!g2Cog || !g2Nom) { U.toast('Per il 2° genitore inserisci almeno cognome e nome.'); return; }
            genitoriArr.push({
              idGenitore: (g1 && g1.idGenitore) || '',
              cognome: g2Cog, nome: g2Nom,
              parentela: U.$('g2Parentela').value,
              telefono: g2Tel, email: g2Mail, codiceFiscale: g2Cf,
              isReferente: false,
              autorizzatoRitiro: U.$('g2Ritiro').checked,
              contattoEmergenza: U.$('g2Emerg').checked
            });
          }
        }
      }

      const provNasc = U.$('fProvNasc').value.trim().toUpperCase();
      const nazNasc = U.$('fNazioneNasc').value.trim().toUpperCase() || 'ITALIA';
      const statoTess = U.$('fStatoTess').value;
      const matVal = statoTess === 'TESSERATO' ? U.$('fMatricola').value.trim() : '';
      const scadVis = U.$('fScadVis').value;

      const payload = {
        idAtleta: a.idAtleta || '',
        cognome: U.$('fCognome').value.trim().toUpperCase(),
        nome: U.$('fNome').value.trim().toUpperCase(),
        dataNascita: dob,
        sesso: U.$('fSesso').value,
        luogoNascita: U.$('fLuogoNasc').value.trim().toUpperCase(),
        provinciaNascita: provNasc,
        natoEstero: provNasc === 'EE' || nazNasc !== 'ITALIA',
        nazioneNascita: nazNasc,
        cittadinanza: U.$('fCittadinanza').value.trim().toUpperCase() || 'ITALIANA',
        codiceFiscale: U.$('fCf').value.trim().toUpperCase(),
        tagliaAbbigliamento: U.$('fTaglia').value,
        provenienza: U.$('fProvenienza').value,
        matricolaFigc: matVal,
        indirizzo: U.$('fIndirizzo').value.trim().toUpperCase(),
        comune: U.$('fComune').value.trim().toUpperCase(),
        cap: U.$('fCap').value.trim(),
        provinciaResidenza: U.$('fProvRes').value.trim().toUpperCase(),
        telefono: minor ? '' : U.$('fTel').value.trim(),
        email: minor ? '' : U.$('fEmail').value.trim(),
        tipoDocumento: U.$('fTipoDoc').value,
        numeroDocumento: U.$('fNumDoc').value.trim().toUpperCase(),
        scadenzaDocumento: U.$('fScadDoc').value,
        note: U.$('fNote').value.trim(),
        genitori: genitoriArr,
        replaceGenitoriLinks: isEdit,
        iscrizione: {
          categoria: U.$('fCat').value,
          tipoQuota: U.$('fTipoQuota').value,
          enteTesseramento: U.$('fEnteTess').value,
          statoTesseramento: statoTess,
          numeroTessera: matVal,
          numeroMaglia: U.$('fMaglia').value.trim(),
          ruolo: U.$('fRuolo').value,
          fuoriQuota: U.$('fFuoriQuota').checked,
          categoriaFuoriQuota: U.$('fFuoriQuota').checked ? U.$('fCatFq').value : '',
          borsaSolidaleAttiva: U.$('fBorsa').checked,
          scontoFratelliManuale: U.$('fScontoManuale').checked,
          scontoFratelliPerc: U.$('fScontoManuale').checked
            ? Math.max(0, Math.min(100, parseFloat(String(U.$('fScontoPerc').value || '0').replace(',', '.')) || 0))
            : undefined,
          scontoNote: U.$('fScontoManuale').checked ? U.$('fScontoNote').value.trim() : ''
        },
        visita: scadVis ? { tipoCertificato: U.$('fTipoVis').value, dataScadenza: scadVis } : null
      };

      if (!payload.cognome || !payload.nome || !payload.dataNascita) { U.toast('Compila cognome, nome e data di nascita.'); return; }
      if (!minor && !payload.telefono) { U.toast('Per un atleta maggiorenne il telefono è obbligatorio.'); return; }
      if (minor && (!genitoriArr[0].cognome || !genitoriArr[0].nome || !genitoriArr[0].telefono)) {
        U.toast('Per un minorenne inserisci cognome, nome e telefono del 1° genitore/tutore.'); return;
      }

      const btn = U.$('mSaveBtn');
      btn.disabled = true; btn.textContent = 'Salvataggio...';

      if (ctx.mode === 'LIVE') {
        const res = await window.AS_API.callApi('atleti.save', payload);
        btn.disabled = false; btn.textContent = isEdit ? 'Salva modifiche' : 'Registra iscrizione';
        if (!res.ok) { U.toast(res.error || 'Errore salvataggio.'); return; }
        U.toast(res.message || 'Iscrizione salvata su Google Sheets.');
      } else {
        if (isEdit) Object.assign(a, payload, payload.iscrizione, { genitoriContatti: genitoriArr, scadenzaVisita: scadVis });
        else DEMO_ATLETI.unshift(Object.assign({ idAtleta: `ATL-${String(DEMO_ATLETI.length + 1).padStart(6, '0')}`, nomeCompleto: `${payload.cognome} ${payload.nome}`, minorenne: minor, statoVisita: scadVis ? U.determinaStatoVisitaLocal(scadVis, 30) : 'MANCANTE', scadenzaVisita: scadVis, genitoriContatti: genitoriArr }, payload, payload.iscrizione));
        U.toast('Iscrizione salvata (anteprima locale).');
      }
      modal.close();
      if (onSaved) onSaved();
    });
  }

  // ---- Scheda atleta a tab (carica dettaglio completo via atleti.get in LIVE) ----
  async function openAtletaDetailModal(aSummary, ctx, onChanged) {
    let detail = { atleta: aSummary, documenti: DEMO_DOCS.filter((d) => d.idAtleta === aSummary.idAtleta), fratelli: [] };
    let ordiniAtl = [];
    if (ctx.mode === 'LIVE') {
      const calls = [window.AS_API.callApi('atleti.get', { idAtleta: aSummary.idAtleta })];
      if (!isMister(ctx)) calls.push(window.AS_API.callApi('ordiniMateriale.list', {}));
      const [res, oRes] = await Promise.all(calls);
      if (res && res.ok && res.data) detail = res.data;
      if (oRes && oRes.ok && oRes.data) {
        ordiniAtl = (oRes.data.ordini || []).filter((o) => o.idAtleta === aSummary.idAtleta && o.statoOrdine !== 'ANNULLATO');
      }
    }
    const a = detail.atleta || aSummary;
    const docs = (detail.documenti || []).filter((d) => d.stato !== 'ARCHIVIATO' && d.stato !== 'SOSTITUITO');
    const minor = a.minorenne !== undefined ? a.minorenne : U.isMinorenne(a.dataNascita);
    const residenzaStr = [a.indirizzo, a.cap, a.comune, a.provinciaResidenza ? `(${a.provinciaResidenza})` : ''].filter(Boolean).join(' ');
    const nascitaStr = [U.fmtDataIta(a.dataNascita), a.luogoNascita, a.provinciaNascita ? `(${a.provinciaNascita})` : ''].filter(Boolean).join(' · ');

    const genitoriHtml = (a.genitoriContatti || []).map((g) => `
      <div class="sum-line">
        <span>${U.esc(g.parentela || 'Genitore')}${g.autorizzatoRitiro ? ' · Ritiro' : ''}${g.contattoEmergenza ? ' · Emerg.' : ''}</span>
        <span><strong>${U.esc(g.nomeCompleto || (g.cognome + ' ' + g.nome))}</strong> · ${U.esc(g.telefono || '—')}</span>
      </div>`).join('');

    const bodyHtml = `
      <div class="subtabs">
        <button type="button" class="subtab active" data-tab="ana">Anagrafica</button>
        ${!isMister(ctx) ? `<button type="button" class="subtab" data-tab="eco">Pagamenti &amp; Materiale</button>` : ''}
        ${!isMister(ctx) ? `<button type="button" class="subtab" data-tab="mod">Modulo</button>` : ''}
        <button type="button" class="subtab" data-tab="vis">Visita</button>
        ${!isMister(ctx) ? `<button type="button" class="subtab" data-tab="doc">Documenti (${docs.length})</button>` : ''}
      </div>

      <div id="tabAna" class="tab-pane">
        <div class="sum-line"><span>Categoria</span><span class="badge badge-orange">${U.esc(a.categoria || '—')}</span></div>
        <div class="sum-line"><span>Nascita</span><span>${U.esc(nascitaStr)} (${minor ? 'Minorenne' : 'Maggiorenne'})</span></div>
        ${!isMister(ctx) ? `<div class="sum-line"><span>Codice Fiscale</span><span class="mono">${U.esc(a.codiceFiscale || '—')}</span></div>` : ''}
        ${!isMister(ctx) && residenzaStr ? `<div class="sum-line"><span>Residenza</span><span>${U.esc(residenzaStr)}</span></div>` : ''}
        ${a.tagliaAbbigliamento ? `<div class="sum-line"><span>Taglia abbigliamento</span><span>${U.esc(a.tagliaAbbigliamento)}</span></div>` : ''}
        ${(a.numeroMaglia || a.ruolo) ? `<div class="sum-line"><span>Maglia / Ruolo</span><span>${a.numeroMaglia ? '#' + U.esc(a.numeroMaglia) : '—'}${a.ruolo ? ' · ' + U.esc(a.ruolo) : ''}</span></div>` : ''}
        ${!isMister(ctx) && (a.numeroDocumento || a.scadenzaDocumento) ? `<div class="sum-line"><span>Documento identità</span><span>${U.esc([a.tipoDocumento, a.numeroDocumento].filter(Boolean).join(' ') || 'Documento')}${a.scadenzaDocumento ? ' · scad. ' + U.fmtDataIta(a.scadenzaDocumento) : ''}</span></div>` : ''}
        <div class="sum-line"><span>Tesseramento (${U.esc(a.enteTesseramento || 'FIGC/LND')})</span>${U.badgeTessHtml(a.statoTesseramento)}</div>
        ${!isMister(ctx) && (a.matricolaFigc || a.numeroTessera) ? `<div class="sum-line"><span>Matricola / Tessera</span><span class="mono">${U.esc(a.matricolaFigc || a.numeroTessera)}</span></div>` : ''}
        ${minor ? (genitoriHtml || '<div class="sum-line"><span>Genitori</span><span class="muted">—</span></div>')
                : `<div class="sum-line"><span>Contatto</span><span>${U.esc(a.telefono || '—')}${a.email ? ' · ' + U.esc(a.email) : ''}</span></div>`}
        ${!isMister(ctx) && Number(a.scontoFratelliImporto || 0) > 0 ? `<div class="sum-line"><span>Sconto applicato (${a.scontoFratelliManuale ? 'Manuale' : 'Fratelli'} -${U.esc(a.scontoFratelliPerc || 0)}%)</span><span class="mono" style="color:var(--orange);">-${U.euro(a.scontoFratelliImporto)}${a.scontoNote ? ' · ' + U.esc(a.scontoNote) : ''}</span></div>` : ''}
        ${!isMister(ctx) ? `<div class="sum-line"><span>Quota dovuta famiglia</span><strong class="mono">${U.euro(a.importoDovutoFamiglia || 0)}</strong></div>` : ''}
        ${(detail.fratelli && detail.fratelli.length) ? `<div class="alert alert-info mt-8">Fratelli collegati: ${detail.fratelli.map((f) => U.esc(f.nomeCompleto)).join(', ')}</div>` : ''}
      </div>

            ${!isMister(ctx) ? (() => {
        const modFirmato = docs.find((d) => d.tipoDocumento === 'MODULO_ISCRIZIONE_FIRMATO');
        const modPdf = docs.find((d) => d.tipoDocumento === 'MODULO_ISCRIZIONE_PDF');
        const modStatoBadge = modFirmato
          ? '<span class="badge badge-ok">Firmato e archiviato</span>'
          : modPdf
          ? '<span class="badge badge-warn">In sospeso (in attesa firma)</span>'
          : '<span class="badge badge-err">Da generare</span>';
        const gRef = (a.genitoriContatti || [])[0];
        const emailSug = minor && gRef ? (gRef.email || '') : (a.email || '');
        return `
        <div id="tabMod" class="tab-pane hidden">
          <div class="sum-line"><span>Stato modulo iscrizione</span>${modStatoBadge}</div>
          <div class="flex gap-8 mt-12" style="flex-wrap:wrap;">
            ${canWrite(ctx) ? `<button type="button" class="btn btn-primary btn-sm" id="btnGenPreviewMod">Genera &amp; Anteprima Modulo</button>` : ''}
            ${modPdf && modPdf.linkDrive ? `<a href="${U.esc(modPdf.linkDrive)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Apri ultimo PDF su Drive</a>` : ''}
            ${modFirmato && modFirmato.linkDrive ? `<a href="${U.esc(modFirmato.linkDrive)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Apri Modulo Firmato</a>` : ''}
          </div>
          <div id="modStatusBox" class="hidden mt-12"></div>
          <div id="modPreviewArea" class="hidden mt-12">
            <div class="flex gap-8 mb-12" style="flex-wrap:wrap;">
              <button type="button" class="btn btn-primary btn-sm" id="btnPrintMod">Stampa Modulo</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btnEmailMod" data-mail-sug="${U.esc(emailSug)}">Invia via Email al genitore</button>
              <a href="#" target="_blank" rel="noopener" class="btn btn-secondary btn-sm hidden" id="lnkDriveMod">Apri PDF Drive</a>
              <span class="badge badge-warn" style="align-self:center;">Salvato in sospeso su Drive</span>
            </div>
            <iframe id="modPreviewFrame" style="width:100%;height:380px;border:1px solid var(--border);border-radius:10px;background:#fff;"></iframe>
          </div>
          ${canWrite(ctx) ? `
          <div class="upload-box mt-12">
            <label class="label-sm"><strong>Chiudi pratica:</strong> carica il modulo firmato (PDF o foto)</label>
            <input type="file" id="modSignedFileInp" accept="image/jpeg,image/png,image/webp,application/pdf" class="input input-sm">
            <button type="button" class="btn btn-primary btn-sm" id="btnUploadSignedMod">Salva Modulo Firmato</button>
          </div>` : ''}
        </div>`;
      })() : ''}

      ${!isMister(ctx) ? (() => {
        const pagG = getPagamentoGlobaleSemaforo(a, ordiniAtl, []);
        const matS = getMaterialeSemaforo(ordiniAtl);
        return `
        <div id="tabEco" class="tab-pane hidden">
          <div class="sum-line"><span>Situazione complessiva</span><span class="as-sem ${pagG.cls}"><span class="as-sem-dot"></span>${U.esc(pagG.label)}${pagG.totRes > 0 ? ` (${U.euro(pagG.totRes)})` : ''}</span></div>
          <div class="sum-line"><span>Quota iscrizione dovuta</span><strong class="mono">${U.euro(a.importoDovutoFamiglia || 0)}</strong></div>
          <div class="sum-line"><span>Residuo iscrizione</span><strong class="mono" style="color:${Number(a.residuoFamiglia || 0) > 0 ? 'var(--warn)' : 'var(--ok)'};">${U.euro(a.residuoFamiglia || 0)}</strong></div>
          <div class="sum-line"><span>Stato materiale</span>${matS ? `<span class="as-sem ${matS.cls}"><span class="as-sem-dot"></span>${U.esc(matS.label)}</span>` : '<span class="muted">Nessun ordine</span>'}</div>
          ${ordiniAtl.length > 0 ? `
            <div class="mt-8" style="display:flex;flex-direction:column;gap:6px;">
              ${ordiniAtl.map((o) => `
                <div class="row-item" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <div>
                    <div style="font-weight:700;font-size:13px;">${U.esc(o.descrizione)} (x${o.quantita})</div>
                    <div class="muted" style="font-size:11.5px;">Taglia: ${U.esc(o.taglie || '—')} · Stato: <strong>${U.esc(o.statoOrdine)}</strong></div>
                  </div>
                  <div class="mono" style="font-size:12px;">
                    ${o.residuoFamiglia > 0 ? `<strong style="color:var(--warn);">Residuo ${U.euro(o.residuoFamiglia)}</strong>` : '<span class="badge badge-ok">Saldato</span>'}
                  </div>
                </div>`).join('')}
            </div>` : ''}
        </div>`;
      })() : ''}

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

    const canCampo = ctx.user && (ctx.user.ruolo === 'DIREZIONE' || ctx.user.ruolo === 'MISTER');
    const footerHtml = canWrite(ctx)
      ? `<button type="button" class="btn btn-secondary btn-sm" id="btnGenModuloPdf">Modulo PDF</button>
         <button type="button" class="btn btn-secondary btn-sm" id="btnQuickOrdAtl">+ Ordine Kit</button>
         <button type="button" class="btn btn-secondary btn-sm" id="btnRegPagAtl">Pagamento</button>
         ${canCampo ? '<button type="button" class="btn btn-secondary btn-sm" id="btnStoricoCampoAtl">Storico Campo</button>' : ''}
         <button type="button" class="btn btn-primary btn-sm" id="btnEditAtl">Modifica</button>`
      : (canCampo ? '<button type="button" class="btn btn-secondary btn-sm" id="btnStoricoCampoAtl">Storico Campo</button>' : '');
    const modal = U.openModal({ title: `${a.cognome} ${a.nome}`, subtitle: `${a.idAtleta} · ${a.categoria || 'Senza categoria'}`, bodyHtml, footerHtml, wide: true });
    if (!modal) return;

    modal.body.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modal.body.querySelectorAll('[data-tab]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        modal.body.querySelectorAll('.tab-pane').forEach((p) => p.classList.add('hidden'));
        U.$({ ana: 'tabAna', eco: 'tabEco', mod: 'tabMod', vis: 'tabVis', doc: 'tabDoc' }[btn.dataset.tab]).classList.remove('hidden');
      });
    });

    const bEdit = U.$('btnEditAtl');
    if (bEdit) bEdit.addEventListener('click', () => { modal.close(); openIscrizioneModal(a, ctx, onChanged); });

    const bQuickOrd = U.$('btnQuickOrdAtl');
    if (bQuickOrd) bQuickOrd.addEventListener('click', async () => {
      if (ctx.mode !== 'LIVE') { U.toast('Disponibile in modalità LIVE.'); return; }
      const lRes = await window.AS_API.callApi('listino.list', {});
      const listino = (lRes.ok && lRes.data && lRes.data.listino) || [];
      if (!listino.length) { U.toast('Listino vuoto.'); return; }
      modal.close();
      const mOrd = U.openModal({
        title: `Nuovo Ordine Kit · ${a.nomeCompleto}`,
        subtitle: `${a.categoria || ''} · Taglia salvata: ${a.tagliaAbbigliamento || '—'}`,
        bodyHtml: `
          <div class="grid cols-2">
            <div style="grid-column:1/-1;"><label class="label-sm">Articolo / Kit *</label>
              <select class="select select-sm" id="qoVoce">${listino.map((x) => `<option value="${U.esc(x.idVoce)}">${U.esc(x.nomeVoce)} (${U.euro(x.prezzoVendita)})</option>`).join('')}</select>
            </div>
            <div><label class="label-sm">Quantità</label><input type="number" min="1" value="1" class="input input-sm" id="qoQta"></div>
            <div><label class="label-sm">Taglia</label><input class="input input-sm" id="qoTag" value="${U.esc(a.tagliaAbbigliamento || '')}" style="text-transform:uppercase;"></div>
            <div style="grid-column:1/-1;"><label class="toggle-pill"><input type="checkbox" id="qoBorsa"><span>Copri con Borsa Solidale Materiale</span></label></div>
          </div>`,
        footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="qoSaveBtn">Salva Ordine</button>'
      });
      if (!mOrd) return;
      U.$('qoSaveBtn').addEventListener('click', async () => {
        const btn = U.$('qoSaveBtn'); btn.disabled = true; btn.textContent = 'Salvataggio...';
        const r = await window.AS_API.callApi('ordiniMateriale.save', {
          isEsterno: false, idAtleta: a.idAtleta,
          items: [{ idVoce: U.$('qoVoce').value, quantita: Math.max(1, parseInt(U.$('qoQta').value, 10) || 1), taglia: U.$('qoTag').value.trim().toUpperCase() }],
          borsaSolidaleAttiva: U.$('qoBorsa').checked
        });
        btn.disabled = false; btn.textContent = 'Salva Ordine';
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { mOrd.close(); if (onChanged) onChanged(); }
      });
    });

    const bStorCampo = U.$('btnStoricoCampoAtl');
    if (bStorCampo) bStorCampo.addEventListener('click', async () => {
      if (ctx.mode !== 'LIVE') { U.toast('Disponibile in modalità LIVE.'); return; }
      modal.close();
      const ms = U.openModal({
        title: `Storico Campo · ${a.nomeCompleto}`,
        subtitle: 'Presenze allenamenti & minutaggio partite',
        bodyHtml: U.skeletonHtml ? U.skeletonHtml(3) : '<div class="muted">Caricamento...</div>',
        wide: true
      });
      if (!ms) return;
      const r = await window.AS_API.callApi('campo4.storicoGiocatore', { idAtleta: a.idAtleta });
      if (!r.ok || !r.data) { ms.body.innerHTML = `<div class="alert alert-err">${U.esc(r.error || 'Errore caricamento.')}</div>`; return; }
      const rep = r.data.riepilogo || {};
      const seds = r.data.sedute || [];
      const parts = r.data.partite || [];
      ms.body.innerHTML = `
        <div class="grid kpi-grid">
          <div class="kpi"><div class="kpi-label">Presenze</div><div class="kpi-val" style="color:${rep.percPresenze >= 80 ? 'var(--ok)' : 'var(--warn)'};">${rep.percPresenze || 0}%</div><div class="kpi-sub">${rep.presenti || 0}/${rep.totaleSedute || 0} sedute</div></div>
          <div class="kpi"><div class="kpi-label">Assenze</div><div class="kpi-val">${rep.assenze || 0}</div><div class="kpi-sub">Inf: ${rep.infortuni || 0} · Mal: ${rep.malattie || 0}</div></div>
          <div class="kpi"><div class="kpi-label">Partite</div><div class="kpi-val orange">${rep.partiteGiocate || 0}</div><div class="kpi-sub">${rep.minutiPartite || 0}' tot</div></div>
          <div class="kpi"><div class="kpi-label">Impegno</div><div class="kpi-val" style="font-size:16px;"><span style="color:#4ADE80;">+${rep.topCount || 0}</span> / <span style="color:#F87171;">−${rep.bassoCount || 0}</span></div></div>
        </div>
        <div class="form-section mt-12">
          <div class="form-section-title">Ultimi Allenamenti (${seds.length})</div>
          ${seds.length === 0 ? '<div class="muted" style="font-size:12px;">Nessuna seduta registrata.</div>' : seds.slice(0, 12).map((s) => `<div class="sum-line"><span>${U.fmtDataIta(s.data)} · ${U.esc(s.categoria || '')}</span><span class="badge ${s.stato === 'PRESENTE' ? 'badge-ok' : 'badge-err'}">${s.stato === 'PRESENTE' ? 'PRESENTE' : ('ASSENTE' + (s.motivo ? ' · ' + s.motivo : ''))}</span></div>`).join('')}
        </div>
        <div class="form-section mt-12">
          <div class="form-section-title">Ultime Partite (${parts.length})</div>
          ${parts.length === 0 ? '<div class="muted" style="font-size:12px;">Nessuna partita registrata.</div>' : parts.slice(0, 10).map((p) => `<div class="sum-line"><span>${U.fmtDataIta(p.data)} · vs ${U.esc(p.avversario)} (${U.esc(p.risultato)})</span><strong class="mono">${p.minutiTotali || 0}' · ${U.esc(p.impegno)}</strong></div>`).join('')}
        </div>`;
    });
    let lastGeneratedModDocId = '';
    async function runGeneratePreviewModulo() {
      const stBox = U.$('modStatusBox');
      const showStatus = (cls, html) => {
        if (!stBox) return;
        stBox.className = `alert ${cls} mt-12`;
        stBox.innerHTML = html;
      };
      if (ctx.mode !== 'LIVE') {
        showStatus('alert-warn', 'Anteprima e PDF disponibili solo in modalità LIVE.');
        U.toast('Anteprima e PDF disponibili in modalità LIVE.');
        return;
      }
      const btn = U.$('btnGenPreviewMod');
      if (btn) { btn.disabled = true; btn.textContent = 'Genero anteprima e PDF...'; }
      showStatus('alert-info', 'Generazione modulo PDF e anteprima in corso (attendi qualche secondo)...');
      try {
        const r = await window.AS_API.callApi('moduli.generaPdf', { idAtleta: a.idAtleta }, { timeoutMs: 45000 });
        if (btn) { btn.disabled = false; btn.textContent = 'Genera & Anteprima Modulo'; }
        if (!r || !r.ok) {
          const errMsg = (r && r.error) ? r.error : 'Errore sconosciuto nella generazione del modulo.';
          showStatus('alert-err', `<strong>Errore:</strong> ${U.esc(errMsg)}`);
          U.toast(errMsg);
          return;
        }
        const d = r.data || {};
        lastGeneratedModDocId = d.idDocumento || '';
        const area = U.$('modPreviewArea');
        const frame = U.$('modPreviewFrame');
        const lnk = U.$('lnkDriveMod');
        if (lnk && d.linkDrive) {
          lnk.href = d.linkDrive;
          lnk.classList.remove('hidden');
        }
        if (area && frame && d.htmlPreview) {
          frame.srcdoc = d.htmlPreview;
          area.classList.remove('hidden');
          showStatus('alert-ok', U.esc(r.message || 'Modulo generato e salvato in sospeso su Drive.'));
        } else {
          showStatus('alert-warn', `PDF salvato su Drive, ma l'anteprima HTML non è arrivata dal server. Pubblica una <strong>Nuova versione</strong> su Google Apps Script (Distribuisci &rarr; Gestisci distribuzioni &rarr; matita &rarr; Nuova versione).${d.linkDrive ? ` <a href="${U.esc(d.linkDrive)}" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;font-weight:700;">Apri comunque il PDF su Drive</a>` : ''}`);
        }
        U.toast(r.message || 'Modulo generato.');
      } catch (err) {
        if (btn) { btn.disabled = false; btn.textContent = 'Genera & Anteprima Modulo'; }
        showStatus('alert-err', `<strong>Errore imprevisto:</strong> ${U.esc(err.message || String(err))}`);
      }
    }

    const bModPdf = U.$('btnGenModuloPdf');
    if (bModPdf) bModPdf.addEventListener('click', () => {
      const modTabBtn = modal.body.querySelector('[data-tab="mod"]');
      if (modTabBtn) modTabBtn.click();
      runGeneratePreviewModulo();
    });

    const bGenPrev = U.$('btnGenPreviewMod');
    if (bGenPrev) bGenPrev.addEventListener('click', runGeneratePreviewModulo);

    const bPrintMod = U.$('btnPrintMod');
    if (bPrintMod) bPrintMod.addEventListener('click', () => {
      const frame = U.$('modPreviewFrame');
      if (frame && frame.contentWindow) {
        frame.contentWindow.focus();
        frame.contentWindow.print();
      }
    });

    const bEmailMod = U.$('btnEmailMod');
    if (bEmailMod) bEmailMod.addEventListener('click', async () => {
      if (!lastGeneratedModDocId) { U.toast('Genera prima il modulo.'); return; }
      const to = await U.promptModal({
        title: 'Invia Modulo di Iscrizione PDF',
        message: 'Inserisci l\'indirizzo email del genitore o dell\'atleta.',
        label: 'Email destinatario',
        defaultValue: bEmailMod.dataset.mailSug || '',
        inputType: 'email',
        confirmText: 'Invia Email'
      });
      if (!to || !to.trim()) return;
      bEmailMod.disabled = true; bEmailMod.textContent = 'Invio in corso...';
      const r = await window.AS_API.callApi('moduli.inviaEmail', { idDocumento: lastGeneratedModDocId, email: to });
      bEmailMod.disabled = false; bEmailMod.textContent = 'Invia via Email al genitore';
      U.toast(r.ok ? r.message : r.error);
    });

    const bUpSigned = U.$('btnUploadSignedMod');
    if (bUpSigned) bUpSigned.addEventListener('click', async () => {
      const inp = U.$('modSignedFileInp');
      if (!inp.files || !inp.files.length) { U.toast('Seleziona il PDF o la foto del modulo firmato.'); return; }
      bUpSigned.disabled = true; bUpSigned.textContent = 'Caricamento...';
      try {
        const [fileObj] = await U.prepareAttachmentFiles(inp.files);
        if (ctx.mode === 'LIVE') {
          const res = await window.AS_API.callApi('documenti.upload', {
            idAtleta: a.idAtleta, tipoDocumento: 'MODULO_ISCRIZIONE_FIRMATO',
            fileName: fileObj.fileName, mimeType: fileObj.mimeType, base64Data: fileObj.base64Data
          });
          if (!res.ok) { U.toast(res.error); bUpSigned.disabled = false; bUpSigned.textContent = 'Salva Modulo Firmato'; return; }
          U.toast('Modulo firmato salvato su Drive privato!');
        }
        modal.close();
        if (onChanged) onChanged();
      } catch (err) {
        U.toast(err.message);
        bUpSigned.disabled = false; bUpSigned.textContent = 'Salva Modulo Firmato';
      }
    });
    const bPag = U.$('btnRegPagAtl');
    if (bPag && window.AS_FASE3) bPag.addEventListener('click', () => {
      modal.close();
      const genList = (a.genitoriContatti || []).map((g) => ({
        idGenitore: g.idGenitore || '',
        nomeCompleto: g.nomeCompleto || `${g.cognome || ''} ${g.nome || ''}`.trim(),
        parentela: g.parentela || 'GENITORE',
        codiceFiscale: g.codiceFiscale || '',
        indirizzoCompleto: g.indirizzo ? [g.indirizzo, g.cap, g.comune].filter(Boolean).join(' ') : residenzaStr,
        telefono: g.telefono || '',
        email: g.email || '',
        isReferente: Boolean(g.isReferente)
      }));
      const gRef = genList[0] || null;
      window.AS_FASE3.openRegistraPagamentoModal({
        idAtleta: a.idAtleta, idIscrizione: a.idIscrizione, nomeAtleta: a.nomeCompleto,
        importoSuggerito: a.residuoFamiglia > 0 ? a.residuoFamiglia : a.importoDovutoFamiglia,
        intestatario: minor && gRef ? gRef.nomeCompleto : a.nomeCompleto,
        cfIntestatario: minor && gRef ? gRef.codiceFiscale : a.codiceFiscale,
        indirizzoIntestatario: minor && gRef ? gRef.indirizzoCompleto : residenzaStr,
        email: minor && gRef ? gRef.email : a.email,
        genitori: genList,
        atletaDati: {
          nomeCompleto: a.nomeCompleto,
          codiceFiscale: a.codiceFiscale || '',
          indirizzoCompleto: residenzaStr,
          email: a.email || '',
          telefono: a.telefono || '',
          minorenne: minor
        }
      }, ctx, onChanged);
    });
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
        <div>
          <label class="label-sm">Data scadenza *</label>
          <input type="date" class="input input-sm" id="vScad" value="${U.esc(a.scadenzaVisita || '')}">
          <div class="flex gap-8 mt-4" style="flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" id="vPlus12Oggi" style="padding:3px 8px;font-size:11px;">+12 mesi da oggi</button>
            ${a.scadenzaVisita ? `<button type="button" class="btn btn-secondary btn-sm" id="vPlus12Scad" style="padding:3px 8px;font-size:11px;">+12 mesi da scad.</button>` : ''}
          </div>
        </div>
      </div>
      <div class="mt-8"><label class="label-sm">Allegato certificato foto/PDF (opzionale, max 4 MB)</label><input type="file" class="input input-sm" id="vFile" accept="image/jpeg,image/png,image/webp,application/pdf"></div>
    `;
    const modal = U.openModal({ title: `Visita medica · ${a.nomeCompleto || (a.cognome + ' ' + a.nome)}`, bodyHtml, footerHtml: `<button type="button" class="btn btn-primary btn-sm" id="vSaveBtn">Salva visita</button>` });
    if (!modal) return;
    const b12Oggi = U.$('vPlus12Oggi');
    if (b12Oggi) b12Oggi.addEventListener('click', () => { U.$('vScad').value = addMonthsIso(U.todayIsoLocal(), 12); });
    const b12Scad = U.$('vPlus12Scad');
    if (b12Scad) b12Scad.addEventListener('click', () => { U.$('vScad').value = addMonthsIso(a.scadenzaVisita, 12); });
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
    injectCompactListCss();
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

    const filter = { stato: (ctx.navOpts && ctx.navOpts.stato) || 'TUTTE', sortBy: 'VISITA' };
    function draw() {
      let list = visite.filter((a) => {
        if (filter.stato === 'TUTTE') return true;
        if (filter.stato === 'PROBLEMI') return a.statoVisita === 'SCADUTA' || a.statoVisita === 'MANCANTE';
        return a.statoVisita === filter.stato;
      });
      list = sortAtletiList(list, filter.sortBy);
      root.innerHTML = `
        <div class="grid kpi-grid">
          <div class="kpi"><div class="kpi-label">Scadute</div><div class="kpi-val" style="color:var(--err);">${conteggi.scadute}</div></div>
          <div class="kpi"><div class="kpi-label">In scadenza</div><div class="kpi-val" style="color:var(--warn);">${conteggi.inScadenza}</div></div>
          <div class="kpi"><div class="kpi-label">Mancanti</div><div class="kpi-val muted">${conteggi.mancanti}</div></div>
          <div class="kpi"><div class="kpi-label">Valide</div><div class="kpi-val" style="color:var(--ok);">${conteggi.valide}</div></div>
        </div>
        <div class="card mt-12">
          <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">
            <span class="muted" style="font-size:10.5px;font-weight:700;text-transform:uppercase;">Filtra stato visita</span>
            <select id="visSortSel" class="as-sort-sel" aria-label="Ordina visite">
              <option value="VISITA" ${filter.sortBy === 'VISITA' ? 'selected' : ''}>Ordina: Scadenza</option>
              <option value="NOME" ${filter.sortBy === 'NOME' ? 'selected' : ''}>Ordina: A–Z</option>
            </select>
          </div>
          <div class="as-fgrid">
            ${[['TUTTE','Tutte',''],['PROBLEMI','Scad. + Manc.','vis-err'],['SCADUTA','Scadute','vis-err'],['IN_SCADENZA','In scadenza','vis-warn'],['MANCANTE','Mancanti','vis-err'],['VALIDA','Valide','vis-ok']]
              .map(([k, l, vcls]) => `<button type="button" class="as-fpill ${vcls} ${filter.stato === k ? 'active' : ''}" data-vs="${k}"><span class="as-fdot"></span><span>${l}</span></button>`).join('')}
          </div>
        </div>
        <div class="card mt-12" style="padding:10px;">
          ${list.length === 0 ? '<div class="muted">Nessun atleta in questo stato.</div>' : `
          <div class="as-clist">
            ${list.map((a) => {
              const vs = getVisitaSemaforo(a);
              const waVis = buildVisitaWaUrl(a);
              return `
                <div class="as-crow" data-rin="${U.esc(a.idAtleta)}">
                  <div class="as-crow-main">
                    <div class="as-cname-line">
                      <span class="as-cname">${U.esc(a.nomeCompleto)}</span>
                      <span class="as-cload-tag">Apertura…</span>
                    </div>
                    <div class="as-cmeta">
                      <span class="as-cat-pill">${U.esc(a.categoria || '—')}</span>
                      ${a.tipoVisita ? `<span>${U.esc(a.tipoVisita)}</span>` : ''}
                    </div>
                  </div>
                  <div class="as-crow-right">
                    <span class="as-sem ${vs.cls}"><span class="as-sem-dot"></span>${U.esc(vs.full)}</span>
                    ${canWrite(ctx) ? `<button type="button" class="btn btn-secondary btn-sm" data-quick-vis12="${U.esc(a.idAtleta)}" title="Rinnova visita +12 mesi da oggi" style="padding:4px 8px;font-size:11px;font-weight:800;">+12m</button>` : ''}
                    ${(getAtletaTel(a) || waVis) ? `<div class="as-action-btns" onclick="event.stopPropagation()">
                      ${cleanTelHref(getAtletaTel(a)) ? `<a href="${cleanTelHref(getAtletaTel(a))}" class="as-call-btn" title="Chiama" data-call-nome="${U.esc(a.nomeCompleto || (a.cognome + ' ' + a.nome))}" data-call-tel="${U.esc(getAtletaTel(a))}" onclick="return window.AS_UTILS.confirmCall(event, this.dataset.callNome, this.dataset.callTel);">${CALL_SVG_ICON}</a>` : ''}
                      ${waVis ? `<a href="${waVis}" ${isMobileDevice() ? '' : 'target="_blank" rel="noopener"'} class="as-wa-btn" title="Promemoria visita su WhatsApp" onclick="event.stopPropagation()">${WA_SVG_ICON}</a>` : ''}
                    </div>` : ''}
                  </div>
                </div>`;
            }).join('')}
          </div>`}
        </div>
      `;
      U.$('visSortSel').addEventListener('change', () => { filter.sortBy = U.$('visSortSel').value; draw(); });
      root.querySelectorAll('[data-vs]').forEach((b) => b.addEventListener('click', () => { filter.stato = b.dataset.vs; draw(); }));
      root.querySelectorAll('[data-quick-vis12]').forEach((btn) => btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const a = visite.find((x) => x.idAtleta === btn.dataset.quickVis12);
        if (!a) return;
        const newScad = addMonthsIso(U.todayIsoLocal(), 12);
        const ok = await U.confirmModal({
          title: 'Rinnovo Rapido Visita (+12 mesi)',
          message: `Aggiornare la scadenza della visita (${a.tipoVisita || 'NON AGONISTICA'}) di ${a.nomeCompleto} al ${U.fmtDataIta(newScad)}?`,
          confirmText: 'Rinnova al ' + U.fmtDataIta(newScad)
        });
        if (!ok) return;
        btn.disabled = true;
        if (ctx.mode === 'LIVE') {
          const res = await window.AS_API.callApi('visite.save', {
            idAtleta: a.idAtleta,
            tipoCertificato: a.tipoVisita || 'NON AGONISTICA',
            dataScadenza: newScad,
            allegati: []
          });
          U.toast(res.ok ? (res.message || 'Visita rinnovata!') : res.error);
          if (res.ok) renderVisite(root, ctx);
          else btn.disabled = false;
        } else {
          a.scadenzaVisita = newScad;
          a.statoVisita = U.determinaStatoVisitaLocal(newScad, ctx.giorniAlertVisita || 30);
          U.toast('Visita rinnovata (anteprima).');
          draw();
        }
      }));
      root.querySelectorAll('[data-rin]').forEach((rowEl) => rowEl.addEventListener('click', (e) => {
        if (e.target && e.target.closest('a, button, .as-action-btns, .as-wa-btn, .as-call-btn')) return;
        if (!canWrite(ctx)) return;
        const a = visite.find((x) => x.idAtleta === rowEl.dataset.rin);
        if (!a) return;
        rowEl.classList.add('as-row-loading');
        setTimeout(() => {
          openVisitaModal(a, ctx, () => renderVisite(root, ctx));
          rowEl.classList.remove('as-row-loading');
        }, 60);
      }));
    }
    draw();
  }

  // =========================================================================
  // VISTA 3: FAMIGLIE & GENITORI (SCHEDA NUCLEO FAMILIARE + 730 PDF)
  // =========================================================================
  function openNucleoFamiliareModal(g, ctx, onChanged) {
    const figli = g.figli || [];
    const figliAperti = figli.filter((f) => Number(f.residuoFamiglia || 0) > 0 && f.idIscrizione);
    const totDov = Number(g.totaleDovuto || figli.reduce((s, f) => s + Number(f.importoDovutoFamiglia || 0) + Number(f.materialeDovuto || 0), 0));
    const totPag = Number(g.totalePagato || figli.reduce((s, f) => s + Number(f.importoPagato || 0) + Number(f.materialePagato || 0), 0));
    const totRes = Number(g.totaleResiduo !== undefined ? g.totaleResiduo : figli.reduce((s, f) => s + Number(f.residuoFamiglia || 0) + Number(f.materialeResiduo || 0), 0));
    const totResIsc = Number(g.totaleResiduoIscrizioni !== undefined ? g.totaleResiduoIscrizioni : figli.reduce((s, f) => s + Number(f.residuoFamiglia || 0), 0));
    const totResMat = Number(g.totaleResiduoMateriale !== undefined ? g.totaleResiduoMateriale : figli.reduce((s, f) => s + Number(f.materialeResiduo || 0), 0));
    const indStr = [g.indirizzo, g.cap, g.comune].filter(Boolean).join(' ');
    const curYear = new Date().getFullYear();
    const anniOpts = [curYear, curYear - 1, curYear - 2].map((y) => `<option value="${y}">${y}</option>`).join('');

    const bodyHtml = `
      <div class="sum-line"><span>Codice Fiscale</span><span class="mono">${U.esc(g.codiceFiscale || '—')}</span></div>
      <div class="sum-line"><span>Contatti</span><span>${U.esc(g.telefono || '—')}${g.email ? ' · ' + U.esc(g.email) : ''}</span></div>
      ${indStr ? `<div class="sum-line"><span>Indirizzo</span><span>${U.esc(indStr)}</span></div>` : ''}
      <div class="sum-line"><span>Saldo Unico Nucleo (Iscr. + Kit)</span><span class="mono">${U.euro(totDov)} · <span style="color:var(--ok);">${U.euro(totPag)}</span> · <strong style="color:${totRes > 0 ? 'var(--warn)' : 'var(--ok)'};">${U.euro(totRes)}</strong></span></div>
      ${totResMat > 0 ? `<div class="sum-line"><span>Dettaglio residuo aperto</span><span class="mono muted">Iscrizioni: ${U.euro(totResIsc)} · Materiale/Kit: ${U.euro(totResMat)}</span></div>` : ''}

      <div class="form-section mt-12">
        <div class="form-section-title">Figli collegati (${figli.length})</div>
        ${figli.length === 0 ? '<div class="muted" style="font-size:12px;">Nessun atleta collegato.</div>' : figli.map((f) => `
          <div class="row-item mt-8" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <strong>${U.esc(f.nomeCompleto)}</strong>
              <span class="badge badge-orange" style="margin-left:4px;">${U.esc(f.categoria || '—')}</span>
              ${f.scontoFratelliApplicato ? ' <span class="badge badge-ok">Sconto applicato</span>' : ''}
              <div class="muted" style="font-size:11.5px;">Iscrizione: ${U.euro(f.importoDovutoFamiglia || 0)} (pag. ${U.euro(f.importoPagato || 0)})${Number(f.materialeDovuto || 0) > 0 ? ` · Materiale: ${U.euro(f.materialeDovuto)} (res. ${U.euro(f.materialeResiduo || 0)})` : ''}</div>
            </div>
            <div class="mono" style="text-align:right;">
              ${(Number(f.residuoFamiglia || 0) + Number(f.materialeResiduo || 0)) > 0 ? `<strong style="color:var(--warn);">Residuo ${U.euro(Number(f.residuoFamiglia || 0) + Number(f.materialeResiduo || 0))}</strong>` : '<span class="badge badge-ok">Saldato</span>'}
            </div>
          </div>`).join('')}
      </div>

      ${canWrite(ctx) && figliAperti.length > 0 ? `
      <div class="form-section mt-12">
        <div class="form-section-title">Registra Pagamento Quote Iscrizione Famiglia (${figliAperti.length} ${figliAperti.length === 1 ? 'quota aperta' : 'quote aperte'} · ${U.euro(totResIsc)})</div>
        <div class="grid cols-2">
          <div><label class="label-sm">Data pagamento</label><input type="date" class="input input-sm" id="famPagData" value="${U.todayIsoLocal()}"></div>
          <div><label class="label-sm">Metodo di pagamento</label>
            <select class="select select-sm" id="famPagMet">
              <option value="BONIFICO">Bonifico bancario</option>
              <option value="POS">POS / Carta</option>
              <option value="SATISPAY">Satispay</option>
              <option value="ASSEGNO">Assegno</option>
              <option value="CONTANTI">Contanti</option>
            </select>
          </div>
        </div>
        <div class="muted mt-4" style="font-size:11.5px;">Salda in un clic tutti i figli con residuo aperto generando una ricevuta PDF ufficiale intestata a <strong>${U.esc(g.nomeCompleto)}</strong> per ciascun atleta.</div>
        <button type="button" class="btn btn-primary btn-sm mt-8" id="btnFamPagaTutto">Registra Saldo Quote Iscrizione (${U.euro(totResIsc)})</button>
        <div id="famPagOut" class="mt-8 hidden"></div>
      </div>` : ''}

      <div class="form-section mt-12">
        <div class="form-section-title">📄 Riepilogo Fiscale Annuale (Mod. 730 / Redditi)</div>
        <div class="flex gap-8" style="align-items:center;flex-wrap:wrap;">
          <select class="select select-sm" id="fam730Anno" style="width:110px;">${anniOpts}</select>
          <button type="button" class="btn btn-primary btn-sm" id="btnFamGen730">Genera PDF Riepilogo 730</button>
        </div>
        <div class="muted mt-4" style="font-size:11.5px;">Raccoglie in un unico PDF tutte le ricevute tracciabili detraibili (iscrizioni + erogazioni liberali) emesse nell'anno solare selezionato.</div>
        <div id="fam730Out" class="mt-8 hidden"></div>
      </div>
    `;

    const m = U.openModal({
      title: `Nucleo Familiare · ${g.nomeCompleto}`,
      subtitle: `${figli.length} ${figli.length === 1 ? 'figlio' : 'figli'} · ${g.idGenitore}`,
      bodyHtml,
      wide: true
    });
    if (!m) return;

    const btnPaga = U.$('btnFamPagaTutto');
    if (btnPaga) btnPaga.addEventListener('click', async () => {
      if (ctx.mode !== 'LIVE') { U.toast('Disponibile solo in modalità LIVE.'); return; }
      const okFam = await U.confirmModal({
        title: 'Conferma Saldo Quote Famiglia',
        message: `Registrare il saldo di ${U.euro(totResIsc)} per ${figliAperti.length} iscrizioni intestate a ${g.nomeCompleto}?`,
        confirmText: 'Registra e Genera PDF'
      });
      if (!okFam) return;
      btnPaga.disabled = true; btnPaga.textContent = 'Generazione ricevute...';
      const dataPag = U.$('famPagData').value || U.todayIsoLocal();
      const met = U.$('famPagMet').value;
      const created = [];
      let errLast = '';
      for (const f of figliAperti) {
        const res = await window.AS_API.callApi('pagamenti.registraSingolo', {
          idAtleta: f.idAtleta,
          idIscrizione: f.idIscrizione,
          tipoRicevuta: 'ISCRIZIONE_SOCIETA',
          dataPagamento: dataPag,
          dataEmissione: dataPag,
          importoPagato: Number(f.residuoFamiglia),
          metodoPagamento: met,
          intestatario: g.nomeCompleto,
          cfIntestatario: g.codiceFiscale || '',
          indirizzoIntestatario: indStr,
          causale: `Quota iscrizione stagione ${ctx.stagioneAttiva || '2026/2027'} — ${f.nomeCompleto}`
        }, { timeoutMs: 45000 });
        if (res.ok && res.data) created.push({ nome: f.nomeCompleto, num: res.data.numeroRicevuta, url: res.data.linkPdf });
        else errLast = res.error || 'Errore pagamento ' + f.nomeCompleto;
      }
      btnPaga.disabled = false;
      const out = U.$('famPagOut');
      if (created.length) {
        btnPaga.classList.add('hidden');
        out.className = 'alert alert-ok mt-8';
        out.innerHTML = `<strong>Generate ${created.length} ricevute!</strong><div class="flex gap-8 mt-8" style="flex-wrap:wrap;">` +
          created.map((c) => c.url ? `<a href="${U.esc(c.url)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">PDF ${U.esc(c.num)}</a>` : `<span>${U.esc(c.num)}</span>`).join('') +
          `</div>${errLast ? `<div style="margin-top:6px;color:var(--err);">${U.esc(errLast)}</div>` : ''}`;
        U.toast(`Saldate ${created.length} iscrizioni della famiglia!`);
        if (onChanged) onChanged();
      } else {
        out.className = 'alert alert-err mt-8';
        out.textContent = errLast || 'Nessuna ricevuta generata.';
        btnPaga.textContent = `Registra Saldo Quote Iscrizione (${U.euro(totResIsc)})`;
      }
    });

    const btn730 = U.$('btnFamGen730');
    if (btn730) btn730.addEventListener('click', async () => {
      if (ctx.mode !== 'LIVE') { U.toast('Disponibile solo in modalità LIVE.'); return; }
      const anno = U.$('fam730Anno').value;
      btn730.disabled = true; btn730.textContent = 'Generazione PDF 730...';
      const r = await window.AS_API.callApi('pagamenti.riepilogoFiscaleFamiglia', {
        idGenitore: g.idGenitore,
        cfIntestatario: g.codiceFiscale || '',
        intestatario: g.nomeCompleto,
        anno
      }, { timeoutMs: 45000 });
      btn730.disabled = false; btn730.textContent = 'Genera PDF Riepilogo 730';
      const out = U.$('fam730Out');
      if (!r.ok || !r.data) {
        out.className = 'alert alert-warn mt-8';
        out.textContent = r.error || 'Nessun dato trovato per l\'anno selezionato.';
        return;
      }
      U.toast(r.message || 'Riepilogo 730 generato!');
      out.className = 'alert alert-ok mt-8';
      out.innerHTML = `
        <div><strong>${U.esc(r.message)}</strong></div>
        <div class="flex gap-8 mt-8" style="flex-wrap:wrap;">
          ${r.data.linkPdf ? `<a href="${U.esc(r.data.linkPdf)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Apri PDF su Drive</a>` : ''}
          ${r.data.htmlPreview ? `<button type="button" class="btn btn-secondary btn-sm" id="btnPrint730">Stampa / Salva</button>` : ''}
        </div>`;
      const bp = U.$('btnPrint730');
      if (bp && r.data.htmlPreview) bp.addEventListener('click', () => {
        const w = window.open('', '_blank');
        if (w) { w.document.write(r.data.htmlPreview); w.document.close(); setTimeout(() => w.print(), 300); }
      });
    });
  }

  async function renderGenitori(root, ctx) {
    let genitori = [];
    try { genitori = await fetchGenitori(ctx); }
    catch (e) { root.innerHTML = `<div class="alert alert-err">${U.esc(e.message)}</div>`; return; }

    root.innerHTML = `
      <div class="card">
        <div class="flex between" style="flex-wrap:wrap;gap:8px;align-items:center;">
          <h2 class="card-title" style="margin:0;">Famiglie &amp; Genitori deduplicati (${genitori.length})</h2>
          <div class="flex gap-8" style="flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" id="btnGoSimFam">Simulatore Quote</button>
            ${canWrite(ctx) ? `<button type="button" class="btn btn-secondary btn-sm" id="btnRecalcFam">Ricalcola sconti fratelli</button>` : ''}
          </div>
        </div>
        <div class="table-wrap mt-12">
          <table class="data-table">
            <thead><tr><th>Genitore / Tutore</th><th>Contatti</th><th>Figli &amp; Saldo Famiglia</th><th>Azione</th></tr></thead>
            <tbody>
              ${genitori.map((g) => {
                const wa = U.makeWhatsAppUrl(g.telefono, `Ciao ${g.nome}, messaggio dalla segreteria ASD Arten Seren Calcio.`);
                const nomi = (g.figli || []).map((f) => f.nomeCompleto).join(', ');
                const resFam = Number(g.totaleResiduo || 0);
                return `
                <tr>
                  <td><strong>${U.esc(g.nomeCompleto)}</strong><div class="muted" style="font-size:11.5px;">${U.esc(g.codiceFiscale || '')}</div></td>
                  <td>${U.esc(g.telefono || '—')} ${wa ? `<a href="${wa}" target="_blank" rel="noopener" class="btn-wa-icon" title="Apri WhatsApp" style="display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:999px;background:#25D366;color:#fff;text-decoration:none;vertical-align:middle;margin-left:4px;">${WA_SVG_ICON}</a>` : ''}<div class="muted" style="font-size:11.5px;">${U.esc(g.email || '')}</div></td>
                  <td>
                    ${(g.figliCount || 0) >= 2 ? `<span class="badge badge-orange">${g.figliCount} fratelli</span> ` : ''}${U.esc(nomi || '—')}
                    <div class="mono" style="font-size:11.5px;margin-top:3px;">${resFam > 0 ? `<strong style="color:var(--warn);">Residuo totale: ${U.euro(resFam)}</strong>${Number(g.totaleResiduoMateriale || 0) > 0 ? ` <span class="muted">(Iscr. ${U.euro(g.totaleResiduoIscrizioni || 0)} + Kit ${U.euro(g.totaleResiduoMateriale)})</span>` : ''}` : '<span style="color:var(--ok);">Tutto saldato</span>'}</div>
                  </td>
                  <td><button type="button" class="btn btn-secondary btn-sm" data-open-fam="${U.esc(g.idGenitore)}">Scheda / 730</button></td>
                </tr>`;
              }).join('') || '<tr><td colspan="4" class="muted">Nessun genitore registrato.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
    root.querySelectorAll('[data-open-fam]').forEach((b) => b.addEventListener('click', () => {
      const g = genitori.find((x) => x.idGenitore === b.dataset.openFam);
      if (g) openNucleoFamiliareModal(g, ctx, () => renderGenitori(root, ctx));
    }));
    const bSimF = U.$('btnGoSimFam');
    if (bSimF) bSimF.addEventListener('click', () => { if (window.AS_NAVIGATE) window.AS_NAVIGATE('simulatore'); });
    const bRec = U.$('btnRecalcFam');
    if (bRec) bRec.addEventListener('click', async () => {
      if (ctx.mode === 'LIVE') {
        const res = await window.AS_API.callApi('iscrizioni.recalcolaFamiglia', {});
        U.toast(res.ok ? (res.message || 'Quote famiglia ricalcolate.') : res.error);
        if (res.ok) renderGenitori(root, ctx);
      } else {
        U.toast('Ricalcolo sconti fratelli simulato (anteprima locale).');
      }
    });
  }

  window.AS_FASE2 = { renderAtleti, renderVisite, renderGenitori };
})();
