/**
 * Modulo Frontend Fase 4 — Area Campo & Mister (v6.0.0 — Stadium Night Pro Edition (AI Coach, Marcatori & Cartellini Auto-Disciplinare))
 * ASD Arten Seren Calcio:
 *  - Icone Duotone Neon + 16 disegni tattici neon per le 4 Fasi FIGC e 12 sotto-fasi
 *  - Selettore categorie dark-glass con LED neon
 *  - Barra live 4-segmenti durata seduta vs Ideale FIGC + tasto "Duplica ultima seduta"
 *  - Motivo assenza rapido nell'Appello (Infortunato / Malato / Altro) collegato ai Convocabili
 *  - Grafico a doppia barra Target FIGC vs Effettivo nelle Statistiche
 *  - Campo 8 settori orientabile (Orizzontale PC / Verticale Mobile) + Timeline 15:00–22:00 + Ricorrenza settimanale
 */
(function () {
  'use strict';

  const U = window.AS_UTILS;
  if (!U) return;

  const FASI_ORDER = ['attivazione', 'analitica', 'situazionale', 'partita'];
  const FASI_COLORS = {
    attivazione: '#38BDF8',
    analitica: '#FBBF24',
    situazionale: '#FF6A00',
    partita: '#22C55E'
  };

  // ===========================================================================
  // ICONE DUOTONE NEON (STILE STADIUM NIGHT)
  // ===========================================================================
  const UI_ICONS = {
    seduta: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.14"/><path d="M12 7.5l3.2 2.3-1.2 3.7h-4l-1.2-3.7L12 7.5z"/><path d="M12 3v4.5M15.2 9.8l4.2-1.4M14 13.5l2.6 3.6M10 13.5l-2.6 3.6M8.8 9.8L4.6 8.4"/></svg>',
    stats: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><rect x="5" y="12" width="3.2" height="8" rx="1" fill="currentColor" fill-opacity="0.16"/><rect x="10.4" y="8" width="3.2" height="12" rx="1" fill="currentColor" fill-opacity="0.22"/><rect x="15.8" y="4.5" width="3.2" height="15.5" rx="1" fill="currentColor" fill-opacity="0.30"/></svg>',
    convocabili: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3.5" width="14" height="17" rx="2.2" fill="currentColor" fill-opacity="0.13"/><path d="M9 3.5h6v2.5H9z" fill="currentColor" fill-opacity="0.25"/><path d="M8.5 10.5l1.5 1.5 3-3M8.5 15.5h7"/></svg>',
    campo: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2" fill="currentColor" fill-opacity="0.12"/><path d="M12 4.5v15"/><circle cx="12" cy="12" r="2.6"/><path d="M3 9h2.5v6H3M21 9h-2.5v6H21"/></svg>',
    whatsapp: '<svg viewBox="0 0 32 32" width="15" height="15" fill="currentColor"><path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.458 1.71 6.398L3.1 28.9l6.678-1.752a12.75 12.75 0 0 0 6.226 1.616h.006c7.058 0 12.796-5.74 12.796-12.8 0-3.42-1.332-6.634-3.75-9.052A12.715 12.715 0 0 0 16.004 3.2zm0 23.384h-.004a10.6 10.6 0 0 1-5.404-1.48l-.388-.23-3.964 1.04 1.058-3.864-.252-.4a10.56 10.56 0 0 1-1.622-5.65c0-5.854 4.764-10.618 10.624-10.618 2.836 0 5.502 1.106 7.506 3.112a10.55 10.55 0 0 1 3.106 7.51c-.002 5.856-4.766 10.62-10.66 10.62zm5.822-7.952c-.318-.16-1.886-.93-2.178-1.036-.292-.106-.504-.16-.716.16-.212.318-.824 1.036-1.01 1.248-.186.212-.372.238-.69.08-.318-.16-1.344-.496-2.56-1.58-.946-.844-1.586-1.888-1.772-2.206-.186-.318-.02-.49.14-.648.144-.142.318-.372.478-.558.16-.186.212-.318.318-.53.106-.212.054-.398-.026-.558-.08-.16-.716-1.726-.982-2.364-.258-.622-.522-.538-.716-.548-.186-.01-.398-.012-.61-.012-.212 0-.558.08-.85.398-.292.318-1.116 1.09-1.116 2.656s1.142 3.08 1.302 3.292c.16.212 2.248 3.432 5.446 4.812.76.328 1.354.524 1.816.672.764.242 1.458.208 2.008.126.612-.092 1.886-.77 2.152-1.514.266-.744.266-1.382.186-1.514-.08-.132-.292-.212-.61-.372z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.2" fill="currentColor" fill-opacity="0.14"/><path d="M4 7l8 6 8-6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2" fill="currentColor" fill-opacity="0.14"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    repeat: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    cards: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="9" height="13" rx="1.6" fill="#F59E0B" fill-opacity="0.28" stroke="#FBBF24"/><rect x="11" y="7" width="9" height="13" rx="1.6" fill="#EF4444" fill-opacity="0.28" stroke="#F87171"/></svg>',
    warn: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3L21 19H3L12 3z" fill="currentColor" fill-opacity="0.18"/><path d="M12 9v4M12 16.5h.01"/></svg>',
    swap: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10l-4 4 4 4M3 14h14M17 14l4-4-4-4M21 10H7"/></svg>',
    checkOn: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#FF7A1A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="#FF6A00" fill-opacity="0.22"/><path d="M8 12.2l2.6 2.6 5.4-5.6"/></svg>',
    checkOff: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#64748B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/></svg>',
    chevLeft: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    chevRight: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    partite: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12v4a6 6 0 0 1-12 0V4z" fill="currentColor" fill-opacity="0.16"/><path d="M6 6H3.5a2 2 0 0 0 0 4H6M18 6h2.5a2 2 0 0 1 0 4H18"/><path d="M12 14v5M8.5 19h7"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="currentColor" fill-opacity="0.14"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>'
  };

  // ===========================================================================
  // 16 DISEGNI TATTICI NEON PER LE 4 FASI FIGC + LE 12 SOTTO-FASI
  // ===========================================================================
  const FASE_ICONS = {
    attivazione: '<svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="#FF8A2B" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4c2.8 3.2 5.5 6.1 5.5 10.2a5.5 5.5 0 1 1-11 0c0-2.1.9-3.9 2.2-5.6.3 1.4 1.3 2.4 2.3 2.4 0-2.5.4-4.8 1-7z" fill="#FF6A00" fill-opacity="0.22"/><path d="M11.5 17.5a2.5 2.5 0 0 0 5 0" stroke="#FFD0A6"/></svg>',
    analitica: '<svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="#FF8A2B" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="14" r="9.5" fill="#FF6A00" fill-opacity="0.14"/><circle cx="14" cy="14" r="5" stroke="#FFA347"/><circle cx="14" cy="14" r="1.6" fill="#FF6A00"/><path d="M14 2.5v3M14 22.5v3M2.5 14h3M22.5 14h3"/></svg>',
    situazionale: '<svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="#FF8A2B" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="21" height="19" rx="3" fill="#FF6A00" fill-opacity="0.12"/><circle cx="9" cy="10" r="2" fill="#FF6A00"/><circle cx="19" cy="18" r="2" fill="#FF6A00"/><path d="M11 10.5c3.5 0 4.5 3.5 6 6.5" stroke="#FFD0A6" stroke-dasharray="2.5 2"/><path d="M17.5 9.5l2.5 2.5m0-2.5l-2.5 2.5"/></svg>',
    partita: '<svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="#FF8A2B" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="22" height="16" rx="2.5" fill="#FF6A00" fill-opacity="0.14"/><path d="M14 6v16"/><circle cx="14" cy="14" r="3" stroke="#FFD0A6"/><path d="M3 10.5h3.5v7H3M25 10.5h-3.5v7H25"/></svg>'
  };

  const SUB_ICONS = {
    ATT_COORD: '<svg viewBox="0 0 28 28" width="22" height="22" fill="none" stroke="#FFA347" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22L12 6M16 22l6-16" stroke="#FF6A00"/><path d="M7.5 18h10M9 14h10M10.5 10h10" stroke="#FFD0A6"/></svg>',
    ATT_COGN: '<svg viewBox="0 0 28 28" width="22" height="22" fill="none" stroke="#FFA347" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 3.5L7.5 15h6l-1 9.5 8-11.5h-6l1-9.5z" fill="#FF6A00" fill-opacity="0.22"/></svg>',
    ATT_PALLA: '<svg viewBox="0 0 28 28" width="22" height="22" fill="none" stroke="#FFA347" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="10.5" r="5" fill="#FF6A00" fill-opacity="0.22"/><path d="M4 21c3.5-4.5 7-2 10.5-6.5" stroke="#FFD0A6" stroke-dasharray="2.5 2"/><path d="M5 14h4"/></svg>',
    ANA_1C1: '<svg viewBox="0 0 28 28" width="22" height="22" fill="none" stroke="#FFA347" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="9" r="2.5" fill="#FF6A00" fill-opacity="0.28"/><circle cx="20" cy="9" r="2.5" stroke="#94A3B8"/><path d="M5 21c.5-3.5 2-5 3-5s2.5 1.5 3 5M17 21c.5-3.5 2-5 3-5s2.5 1.5 3 5"/><circle cx="14" cy="19.5" r="2.2" fill="#FF6A00"/></svg>',
    ANA_TRASM: '<svg viewBox="0 0 28 28" width="22" height="22" fill="none" stroke="#FFA347" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="6.5" r="2.5" fill="#FF6A00" fill-opacity="0.3"/><circle cx="6.5" cy="20.5" r="2.5" fill="#FF6A00" fill-opacity="0.3"/><circle cx="21.5" cy="20.5" r="2.5" fill="#FF6A00" fill-opacity="0.3"/><path d="M12.5 9L8 18M15.5 9l4.5 9M9.5 20.5h9" stroke="#FFD0A6" stroke-dasharray="2.5 2"/></svg>',
    ANA_TIRO: '<svg viewBox="0 0 28 28" width="22" height="22" fill="none" stroke="#FFA347" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12V6h18v6" stroke="#FF6A00" stroke-width="2.1"/><path d="M9 6v5M14 6v5M19 6v5" opacity=".45"/><circle cx="9.5" cy="21" r="2.5" fill="#FF6A00"/><path d="M11.5 19L18 11.5m0 0h-3.5m3.5 0v3.5" stroke="#FFD0A6"/></svg>',
    SIT_POSS: '<svg viewBox="0 0 28 28" width="22" height="22" fill="none" stroke="#FFA347" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="14" r="3" fill="#FF6A00" fill-opacity="0.35"/><path d="M14 4.5a9.5 9.5 0 0 1 8.6 5.5M23.5 14a9.5 9.5 0 0 1-5.5 8.6M14 23.5a9.5 9.5 0 0 1-8.6-5.5M4.5 14a9.5 9.5 0 0 1 5.5-8.6" stroke="#FFD0A6"/></svg>',
    SIT_POS: '<svg viewBox="0 0 28 28" width="22" height="22" fill="none" stroke="#FFA347" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="20" height="20" rx="2.5" fill="#FF6A00" fill-opacity="0.10"/><path d="M14 4v20M4 14h20" opacity=".45"/><circle cx="9" cy="9" r="1.8" fill="#FF6A00"/><circle cx="19" cy="9" r="1.8" fill="#FF6A00"/><circle cx="19" cy="19" r="1.8" fill="#FF6A00"/></svg>',
    SIT_TRANS: '<svg viewBox="0 0 28 28" width="22" height="22" fill="none" stroke="#FFA347" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 22V6m0 0l-3.5 3.5M9 6l3.5 3.5" stroke="#4ADE80"/><path d="M19 6v16m0 0l-3.5-3.5M19 22l3.5-3.5" stroke="#FF6A00"/></svg>',
    PAR_TEMA: '<svg viewBox="0 0 28 28" width="22" height="22" fill="none" stroke="#FFA347" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="6" width="21" height="16" rx="2" fill="#FF6A00" fill-opacity="0.10"/><rect x="10" y="6" width="8" height="16" fill="#FF6A00" fill-opacity="0.26" stroke="#FF6A00" stroke-dasharray="2.5 2"/></svg>',
    PAR_LIB: '<svg viewBox="0 0 28 28" width="22" height="22" fill="none" stroke="#FFA347" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="6" width="21" height="16" rx="2" fill="#FF6A00" fill-opacity="0.12"/><path d="M14 6v16"/><circle cx="14" cy="14" r="2.8" fill="#FF6A00" fill-opacity="0.3"/></svg>',
    PAR_INATT: '<svg viewBox="0 0 28 28" width="22" height="22" fill="none" stroke="#FFA347" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 23V6l7 3-7 3" fill="#FF6A00" fill-opacity="0.28"/><path d="M9 21c3-7 8-9 14-8m0 0l-2.5-2.5M23 13l-2.8 2.2" stroke="#FFD0A6" stroke-dasharray="2.5 2"/></svg>'
  };

  function injectFase4Css() {
    if (document.getElementById('asFase4Css')) return;
    const st = document.createElement('style');
    st.id = 'asFase4Css';
    st.textContent = `
      .f4-tabs { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; margin-bottom: 12px; }
      .f4-draft-pill {
        display: inline-flex; align-items: center; gap: 6px; padding: 4px 9px; border-radius: 999px;
        background: rgba(56, 189, 248, 0.14); border: 1px solid rgba(56, 189, 248, 0.45);
        color: #7DD3FC; font-size: 10.5px; font-weight: 800;
      }
      /* PARTITE (5ª SCHEDA) */
      .f4-sb-card {
        background: linear-gradient(135deg, rgba(255,106,0,0.16) 0%, rgba(15,23,42,0.85) 55%, rgba(255,106,0,0.10) 100%);
        border: 1.5px solid rgba(255,106,0,0.45); border-radius: 14px; padding: 14px 12px; text-align: center;
      }
      .f4-sb-row { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 8px; }
      .f4-sb-team { font-size: 13px; font-weight: 900; color: #fff; text-transform: uppercase; letter-spacing: .3px; }
      .f4-sb-team.us { color: #FF8A2B; }
      .f4-sb-score { font-size: 26px; font-weight: 900; color: #fff; font-family: var(--mono, monospace); line-height: 1; }
      .f4-sb-sub { font-size: 11px; color: #CBD5E1; margin-top: 6px; font-weight: 700; }
      .f4-tempi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 7px; margin-top: 10px; }
      .f4-tempo-box {
        padding: 8px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.09);
        background: rgba(255,255,255,0.03); text-align: center;
      }
      .f4-tempo-inputs { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 5px; }
      .f4-tempo-inputs input { width: 46px; text-align: center; padding: 4px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg-input); color: #fff; font-weight: 900; font-size: 14px; }
      .f4-p-row {
        padding: 9px 10px; border-radius: 11px; border: 1px solid rgba(255,255,255,0.08);
        background: rgba(255,255,255,0.025); margin-bottom: 7px;
      }
      .f4-p-row.sel { border-color: rgba(255,106,0,0.5); background: rgba(255,106,0,0.07); }
      .f4-p-mins { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; margin-top: 7px; }
      .f4-p-min-inp { width: 44px; text-align: center; padding: 4px 2px; border-radius: 7px; border: 1px solid var(--border); background: var(--bg-input); color: #fff; font-weight: 800; font-size: 12px; }
      .f4-imp-grp { display: inline-flex; gap: 4px; }
      .f4-imp-btn {
        padding: 4px 7px; border-radius: 7px; border: 1px solid rgba(255,255,255,0.12);
        background: rgba(0,0,0,0.3); color: #9BA1A6; font-size: 10px; font-weight: 800; cursor: pointer;
      }
      .f4-imp-btn.active[data-imp="TOP"] { background: #16A34A; color: #fff; border-color: #86EFAC; }
      .f4-imp-btn.active[data-imp="NORMALE"] { background: #475569; color: #fff; border-color: #94A3B8; }
      .f4-imp-btn.active[data-imp="BASSO"] { background: #DC2626; color: #fff; border-color: #FCA5A5; }
      .f4-hbar-row { display: grid; grid-template-columns: 120px 1fr 48px; align-items: center; gap: 8px; margin-bottom: 7px; font-size: 11.5px; }
      .f4-hbar-track { height: 10px; border-radius: 999px; background: rgba(255,255,255,0.08); overflow: hidden; }
      .f4-hbar-fill { height: 100%; border-radius: 999px; transition: width .2s ease; }
      .f4-tab {
        display: inline-flex; align-items: center; justify-content: center; gap: 5px;
        padding: 9px 6px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08);
        background: rgba(255,255,255,0.03); color: #9BA1A6; font-size: 11.5px; font-weight: 800;
        cursor: pointer; text-align: center; transition: all .18s ease;
      }
      .f4-tab.active {
        background: radial-gradient(95% 90% at 50% 50%, rgba(255, 106, 0, 0.28) 0%, rgba(255, 106, 0, 0.10) 100%);
        color: #FF8A2B; border-color: rgba(255, 106, 0, 0.55);
        box-shadow: 0 0 16px rgba(255, 106, 0, 0.22), inset 0 1px 0 rgba(255, 163, 71, 0.35);
      }
      .f4-tab.active svg { filter: drop-shadow(0 0 6px rgba(255, 106, 0, 0.85)); }
      @media (max-width: 520px) {
        .f4-tab { flex-direction: column; gap: 3px; font-size: 10.5px; padding: 7px 3px; }
      }

      /* CATEGORIE DARK-GLASS MODERNE */
      .f4-cat-pills { display: grid; grid-template-columns: repeat(auto-fill, minmax(126px, 1fr)); gap: 7px; }
      .f4-cat-pill {
        display: flex; align-items: center; gap: 8px;
        padding: 8px 11px; border-radius: 10px;
        border: 1px solid rgba(255,255,255,0.08);
        background: linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.015) 100%);
        color: #9BA1A6; font-size: 11px; font-weight: 800; letter-spacing: 0.4px;
        text-transform: uppercase; cursor: pointer; text-align: left; transition: all .16s ease;
      }
      .f4-cat-pill:hover { border-color: rgba(255, 106, 0, 0.35); color: #E5E7EB; }
      .f4-cat-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; background: rgba(255,255,255,0.18); transition: all .16s ease; }
      .f4-cat-pill.active {
        background: linear-gradient(135deg, rgba(255, 106, 0, 0.22) 0%, rgba(255, 106, 0, 0.07) 100%);
        color: #FFFFFF; border-color: rgba(255, 106, 0, 0.65);
        box-shadow: 0 0 14px rgba(255, 106, 0, 0.20), inset 2.5px 0 0 #FF6A00;
      }
      .f4-cat-pill.active .f4-cat-dot { background: #FF6A00; box-shadow: 0 0 8px #FF6A00, 0 0 3px #FFA347; }

      /* BARRA LIVE 4-SEGMENTI SEDUTA */
      .f4-live-bar-wrap { margin-top: 10px; }
      .f4-live-bar-head { display: flex; justify-content: space-between; align-items: center; font-size: 11.5px; margin-bottom: 5px; }
      .f4-live-bar {
        display: flex; height: 9px; border-radius: 999px; overflow: hidden;
        background: rgba(255,255,255,0.08); gap: 2px;
      }
      .f4-live-seg { height: 100%; transition: width .22s ease; }
      .f4-live-leg { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px; font-size: 10px; color: #9BA1A6; font-weight: 700; }
      .f4-live-leg span { display: inline-flex; align-items: center; gap: 4px; }
      .f4-live-leg i { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }

      /* APPELLO + MOTIVI ASSENZA RAPIDI */
      .f4-roll-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; margin-top: 8px; }
      .f4-roll-tile {
        display: flex; flex-direction: column; gap: 5px;
        padding: 8px 9px; border-radius: 11px; border: 1px solid rgba(255,255,255,0.08);
        background: rgba(255,255,255,0.03); cursor: pointer; min-width: 0; user-select: none;
      }
      .f4-roll-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; min-width: 0; }
      .f4-roll-tile.fq { background: rgba(255, 106, 0, 0.09); border-color: rgba(255, 106, 0, 0.42); }
      .f4-roll-tile.assente { background: rgba(239, 68, 68, 0.14) !important; border-color: rgba(239, 68, 68, 0.60) !important; }
      .f4-roll-tile.assente .f4-roll-name { color: #FCA5A5; text-decoration: line-through; }
      .f4-roll-name { font-size: 12px; font-weight: 800; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .f4-roll-sub { font-size: 10px; color: #9BA1A6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .f4-motivo-row { display: flex; gap: 4px; flex-wrap: wrap; }
      .f4-motivo-chip {
        padding: 2px 6px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.14);
        background: rgba(0,0,0,0.3); color: #CBD5E1; font-size: 9.5px; font-weight: 800; cursor: pointer;
      }
      .f4-motivo-chip.active { background: #EF4444; color: #fff; border-color: #FCA5A5; }
      .f4-motivo-chip.active[data-m-val="MALATO"] { background: #F59E0B; color: #0B0D11; border-color: #FEF08A; }
      .f4-motivo-chip.active[data-m-val="ALTRO"] { background: #64748B; color: #fff; border-color: #94A3B8; }

      .f4-fq-tag { display: inline-block; background: #FF6A00; color: #0B0D11; font-size: 9px; font-weight: 900; padding: 1px 4px; border-radius: 4px; margin-right: 4px; }
      .f4-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
      .f4-dot.VALIDA { background: #22C55E; } .f4-dot.IN_SCADENZA { background: #F59E0B; } .f4-dot.SCADUTA, .f4-dot.MANCANTE { background: #EF4444; }
      .f4-int-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
      .f4-int-btn { padding: 8px; border-radius: 10px; border: 1px solid var(--border); background: var(--bg-input); color: #9BA1A6; font-weight: 800; font-size: 12px; cursor: pointer; text-align: center; }
      .f4-int-btn.active { background: #FF6A00; color: #0B0D11; border-color: #FF6A00; }

      /* 4 FASI FIGC CON DISEGNI NEON */
      .f4-fase-card { border: 1px solid rgba(255,255,255,0.09); border-radius: 13px; background: rgba(255,255,255,0.025); margin-bottom: 8px; overflow: hidden; }
      .f4-fase-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 10px 12px; cursor: pointer; }
      .f4-fase-title-wrap { display: flex; align-items: center; gap: 9px; min-width: 0; }
      .f4-neon-badge {
        width: 28px; height: 28px; flex-shrink: 0;
        display: inline-flex; align-items: center; justify-content: center;
        background: transparent; border: none;
        filter: drop-shadow(0 0 7px rgba(255, 106, 0, 0.55));
      }
      .f4-sub-badge {
        width: 30px; height: 30px; border-radius: 9px; flex-shrink: 0;
        display: inline-flex; align-items: center; justify-content: center;
        background: rgba(255, 106, 0, 0.09); border: 1px solid rgba(255, 106, 0, 0.25);
      }
      .f4-fase-body { padding: 8px 12px 12px; border-top: 1px solid rgba(255,255,255,0.07); display: grid; gap: 7px; }
      .f4-chip-ex {
        display: flex; align-items: center; gap: 10px;
        padding: 8px 10px; border-radius: 11px; border: 1px solid rgba(255,255,255,0.08);
        background: rgba(255,255,255,0.025); cursor: pointer; transition: all .15s ease;
      }
      .f4-chip-ex.active { background: rgba(255, 106, 0, 0.16); border-color: #FF6A00; box-shadow: 0 0 12px rgba(255, 106, 0, 0.20); }
      .f4-chip-ex.active .f4-sub-badge { background: rgba(255, 106, 0, 0.24); border-color: #FF8A2B; filter: drop-shadow(0 0 6px rgba(255, 106, 0, 0.65)); }
      .f4-step { display: inline-flex; align-items: center; gap: 4px; flex-shrink: 0; }
      .f4-step button { width: 26px; height: 26px; border-radius: 50%; border: 1px solid var(--border); background: var(--bg-input); color: #fff; font-weight: 800; cursor: pointer; }
      .f4-step input { width: 46px; text-align: center; padding: 3px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg-input); color: #fff; font-weight: 800; font-size: 13px; }

      /* GRAFICO DOPPIA BARRA TARGET FIGC VS EFFETTIVO (STATISTICHE) */
      .f4-paired-chart {
        display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;
        height: 152px; align-items: flex-end; padding: 22px 6px 6px;
        border-bottom: 1px solid rgba(255,255,255,0.08); margin-top: 6px;
      }
      .f4-pcol { display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end; }
      .f4-pbars { display: flex; align-items: flex-end; gap: 5px; height: 102px; }
      .f4-pbar-t {
        width: 16px; border-radius: 5px 5px 0 0; position: relative;
        background: linear-gradient(180deg, #FF8A2B 0%, #FF6A00 100%);
        box-shadow: 0 0 10px rgba(255, 106, 0, 0.35);
      }
      .f4-pbar-r {
        width: 16px; border-radius: 5px 5px 0 0; position: relative;
        background: linear-gradient(180deg, #94A3B8 0%, #475569 100%);
      }
      .f4-pval { position: absolute; top: -15px; left: 50%; transform: translateX(-50%); font-size: 9.5px; font-weight: 800; white-space: nowrap; }
      .f4-plbl { font-size: 10.5px; font-weight: 700; color: #9BA1A6; margin-top: 6px; text-align: center; }

      /* CAMPO DA CALCIO 8 SETTORI: ORIZZONTALE PC / VERTICALE MOBILE */
      .f4-pitch-quick { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 8px; }
      .f4-pitch-wrap {
        background: linear-gradient(180deg, #0A2E1B 0%, #072214 100%);
        border: 1.5px solid #1E6B42; border-radius: 16px; padding: 12px;
        box-shadow: inset 0 0 28px rgba(0, 0, 0, 0.45);
      }
      .f4-pitch-legend {
        display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px;
        font-size: 10.5px; font-weight: 700; color: rgba(255,255,255,0.82); margin-bottom: 8px;
      }
      .f4-pitch-stage {
        position: relative; border: 2.5px solid rgba(255, 255, 255, 0.88); border-radius: 8px;
        overflow: hidden; background: repeating-linear-gradient(90deg, #136339 0%, #136339 12.5%, #0F5330 12.5%, #0F5330 25%); padding: 10px;
      }
      .f4-pitch-lines { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
      .f4-line-mid { position: absolute; top: 0; bottom: 0; left: 50%; width: 2px; background: rgba(255,255,255,0.75); transform: translateX(-50%); }
      .f4-line-circle { position: absolute; top: 50%; left: 50%; width: 78px; height: 78px; border: 2px solid rgba(255,255,255,0.75); border-radius: 50%; transform: translate(-50%, -50%); }
      .f4-line-spot { position: absolute; top: 50%; left: 50%; width: 6px; height: 6px; background: rgba(255,255,255,0.9); border-radius: 50%; transform: translate(-50%, -50%); }
      .f4-box-a { position: absolute; left: 0; top: 20%; bottom: 20%; width: 13%; border: 2px solid rgba(255,255,255,0.72); border-left: 0; }
      .f4-box-b { position: absolute; right: 0; top: 20%; bottom: 20%; width: 13%; border: 2px solid rgba(255,255,255,0.72); border-right: 0; }
      .f4-pitch-grid { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(2, 104px); gap: 8px; }

      @media (max-width: 680px) {
        .f4-pitch-stage { background: repeating-linear-gradient(180deg, #136339 0%, #136339 12.5%, #0F5330 12.5%, #0F5330 25%); padding: 9px; }
        .f4-line-mid { left: 0; right: 0; top: 50%; bottom: auto; width: auto; height: 2px; transform: translateY(-50%); }
        .f4-line-circle { width: 68px; height: 68px; }
        .f4-box-a { top: 0; bottom: auto; left: 22%; right: 22%; width: auto; height: 11%; border: 2px solid rgba(255,255,255,0.72); border-top: 0; }
        .f4-box-b { bottom: 0; top: auto; left: 22%; right: 22%; width: auto; height: 11%; border: 2px solid rgba(255,255,255,0.72); border-bottom: 0; }
        .f4-pitch-grid { grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(4, 86px); gap: 8px; }
      }

      .f4-block {
        border-radius: 10px; padding: 7px 6px; cursor: pointer;
        display: flex; flex-direction: column; justify-content: space-between; align-items: center; text-align: center;
        border: 1.5px solid rgba(255,255,255,0.48); user-select: none; backdrop-filter: blur(2px);
        transition: transform .12s ease, box-shadow .15s ease;
      }
      .f4-block.libero { background: rgba(16, 128, 67, 0.58); color: #FFFFFF; }
      .f4-block.cambio { background: rgba(234, 179, 8, 0.82); color: #0B0D11; border-color: #FEF08A; }
      .f4-block.occupato { background: rgba(220, 38, 38, 0.80); color: #FFFFFF; border-color: #FCA5A5; }
      .f4-block.sel {
        outline: 3px solid #FF6A00; background: rgba(255, 106, 0, 0.78) !important;
        color: #0B0D11 !important; border-color: #FFD0A6 !important;
        box-shadow: 0 0 18px rgba(255, 106, 0, 0.65); transform: scale(1.02);
      }
      .f4-blk-num { font-size: 11px; font-weight: 900; padding: 1px 7px; border-radius: 999px; background: rgba(0,0,0,0.35); color: #FFFFFF; }
      .f4-block.sel .f4-blk-num { background: #0B0D11; color: #FF8A2B; }

      /* DOPPIA SCELTA CAMPO RASAI / ARTEN */
      .f4-campo-toggle { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-top: 8px; }
      .f4-campo-opt {
        display: flex; align-items: center; justify-content: center; gap: 7px;
        padding: 10px 8px; border-radius: 11px; border: 1px solid rgba(255,255,255,0.10);
        background: rgba(255,255,255,0.03); color: #9BA1A6; font-size: 12.5px; font-weight: 800;
        cursor: pointer; transition: all .16s ease;
      }
      .f4-campo-opt.active {
        background: linear-gradient(135deg, rgba(255, 106, 0, 0.24), rgba(255, 106, 0, 0.08));
        color: #FFFFFF; border-color: #FF6A00;
        box-shadow: 0 0 14px rgba(255, 106, 0, 0.25);
      }

      /* BARRA ORIZZONTALE GIORNI (SCROLLABLE) */
      .f4-day-strip-wrap { display: flex; align-items: center; gap: 6px; margin-top: 12px; }
      .f4-day-strip {
        display: flex; gap: 6px; overflow-x: auto; padding: 3px 2px 5px;
        scrollbar-width: none; -webkit-overflow-scrolling: touch; flex: 1;
      }
      .f4-day-strip::-webkit-scrollbar { display: none; }
      .f4-day-card {
        flex: 0 0 auto; min-width: 50px; padding: 7px 6px; border-radius: 11px;
        border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.03);
        color: #9BA1A6; display: flex; flex-direction: column; align-items: center; gap: 2px;
        cursor: pointer; transition: all .15s ease; user-select: none;
      }
      .f4-day-card .wd { font-size: 9.5px; font-weight: 800; text-transform: uppercase; letter-spacing: .3px; }
      .f4-day-card .dn { font-size: 15px; font-weight: 900; color: #E5E7EB; line-height: 1.1; }
      .f4-day-card.today { border-color: rgba(255, 106, 0, 0.45); }
      .f4-day-card.active {
        background: linear-gradient(135deg, #FF6A00, #FF8524); color: #0B0D11;
        border-color: #FFA347; box-shadow: 0 0 14px rgba(255, 106, 0, 0.40);
      }
      .f4-day-card.active .dn { color: #0B0D11; }
      .f4-cal-pick {
        position: relative; width: 40px; height: 48px; flex-shrink: 0; border-radius: 11px;
        border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.04);
        color: #FFA347; display: flex; align-items: center; justify-content: center; overflow: hidden;
      }
      .f4-cal-pick input[type="date"] {
        position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%;
      }

      /* TIMELINE ORARIA INTERATTIVA 15:00 - 22:00 (SCATTI 15 MIN) */
      .f4-tl-wrap { margin-top: 10px; padding: 10px; border-radius: 12px; background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.08); }
      .f4-tl-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 7px; font-size: 12px; }
      .f4-tl-time-pill {
        font-family: var(--mono, monospace); font-size: 13px; font-weight: 900;
        color: #FF8A2B; background: rgba(255, 106, 0, 0.14); border: 1px solid rgba(255, 106, 0, 0.45);
        padding: 3px 10px; border-radius: 999px;
      }
      .f4-tl-axis { display: flex; justify-content: space-between; font-size: 9.5px; font-weight: 700; color: #9BA1A6; margin-bottom: 5px; user-select: none; }
      .f4-tl-slider {
        position: relative; height: 44px; border-radius: 10px; background: rgba(0,0,0,0.45);
        border: 1px solid rgba(255,255,255,0.10); touch-action: none; user-select: none; margin-bottom: 8px;
      }
      .f4-tl-ticks {
        position: absolute; inset: 0; pointer-events: none;
        background-image: repeating-linear-gradient(90deg, rgba(255,255,255,0.09) 0, rgba(255,255,255,0.09) 1px, transparent 1px, transparent 14.2857%);
      }
      .f4-tl-range {
        position: absolute; top: 4px; bottom: 4px; border-radius: 8px;
        background: linear-gradient(90deg, rgba(255,106,0,0.42), rgba(255,138,43,0.42));
        border: 2px solid #FF7A1A; box-shadow: 0 0 12px rgba(255,106,0,0.32);
        cursor: grab; touch-action: none;
      }
      .f4-tl-range:active { cursor: grabbing; }
      .f4-tl-handle {
        position: absolute; top: -2px; bottom: -2px; width: 22px;
        display: flex; align-items: center; justify-content: center;
        background: #FF6A00; border: 2px solid #FFF; border-radius: 7px;
        cursor: ew-resize; touch-action: none; z-index: 4;
        box-shadow: 0 2px 8px rgba(0,0,0,0.5);
      }
      .f4-tl-handle::after { content: ''; width: 2px; height: 14px; background: #0B0D11; border-radius: 2px; }
      .f4-tl-handle-l { left: -11px; }
      .f4-tl-handle-r { right: -11px; }
      .f4-tl-track { position: relative; min-height: 26px; border-radius: 8px; background: rgba(0,0,0,0.30); padding: 4px 0; overflow: hidden; }
      .f4-tl-row { position: relative; height: 20px; margin-bottom: 4px; }
      .f4-tl-row:last-child { margin-bottom: 0; }
      .f4-tl-bar {
        position: absolute; top: 0; height: 20px; border-radius: 6px; padding: 0 6px;
        display: flex; align-items: center; font-size: 10px; font-weight: 800; color: #fff;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        background: linear-gradient(90deg, rgba(220,38,38,0.85), rgba(185,28,28,0.85));
        border: 1px solid rgba(252,165,165,0.45);
      }
      .f4-tl-bar.partita { background: linear-gradient(90deg, #D97706, #B45309); border-color: #FDE68A; }

      /* SWITCH RICORRENZA SETTIMANALE */
      .f4-ric-box { margin-top: 10px; padding: 10px 12px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.025); }
      .f4-days-row { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 8px; }
      .f4-day-pill {
        padding: 5px 9px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.12);
        background: var(--bg-input); color: #9BA1A6; font-size: 11px; font-weight: 800; cursor: pointer;
      }
      .f4-day-pill.active { background: #FF6A00; color: #0B0D11; border-color: #FF6A00; }

      .f4-conv-card {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 11px; border-radius: 11px; border: 1px solid rgba(255,255,255,0.08);
        background: rgba(255,255,255,0.025); margin-bottom: 6px;
      }
      .f4-conv-card.selected-conv { border-color: rgba(255,106,0,0.55); background: rgba(255,106,0,0.08); }
      .f4-btn-ic { display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
    `;
    document.head.appendChild(st);
  }

  function timeToMin(hhmm) {
    const p = String(hhmm || '00:00').split(':');
    return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
  }

  function minToTime(mins) {
    const m = Math.max(0, Math.min(1439, Math.round(mins)));
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }

  function addDaysIso(iso, days) {
    const d = new Date(iso + 'T00:00:00');
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  async function renderAreaCampo(root, ctx) {
    injectFase4Css();
    root.innerHTML = U.skeletonHtml ? U.skeletonHtml(4) : '<div class="card"><div class="muted">Caricamento Area Campo &amp; Mister...</div></div>';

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

    const S = {
      tab: 'seduta',
      catsSel: [],
      dataSeduta: oggi,
      intensita: 'MEDIA',
      noteSeduta: '',
      editIdScheda: '',
      appello: [],
      appelloNonDisp: [],
      assentiIds: new Set(),
      assentiMotivi: {},
      fasiSel: { attivazione: [], analitica: [], situazionale: [], partita: [] },
      fasiMin: { attivazione: 20, analitica: 25, situazionale: 35, partita: 25 },
      fasiOpen: { attivazione: true, analitica: false, situazionale: false, partita: false },
      statsMode: 'squadra',
      filtroMister: 'TUTTI',
      filtroCatStats: 'TUTTE',
      allenamentiData: null,
      convCat: (init.mieCategorie[0] || init.tutteCategorie[0] || 'PRIMA SQUADRA'),
      convData: oggi,
      convTipo: 'PARTITA',
      convDataObj: null,
      convSelezionati: new Set(),
      campoData: oggi,
      campoId: 'RASAI',
      campoOraInizio: '17:30',
      campoOraFine: '19:00',
      campoCat: (init.mieCategorie[0] || init.tutteCategorie[0] || 'PRIMA SQUADRA'),
      campoTipo: 'ALLENAMENTO',
      campoNote: '',
      campoBlocchiSel: [],
      campoRicorrente: false,
      campoRicDa: oggi,
      campoRicA: addDaysIso(oggi, 30),
      campoRicGiorni: [2, 4], // Mar, Gio default
      campoDataObj: null,
      // 5ª Scheda: Partite
      partSubTab: 'nuova', // nuova | storico | stagione
      partEditId: '',
      partCat: (init.mieCategorie[0] || init.tutteCategorie[0] || 'PRIMA SQUADRA'),
      partData: oggi,
      partAvversario: '',
      partLuogo: 'CASA',
      partMezzo: 'AUTO_GENITORI',
      partRitrovo: '',
      partPassaggi: '',
      partMarcatori: '',
      partCartellini: '',
      partNote: '',
      partTempi: [{ nostri: 0, avversario: 0 }, { nostri: 0, avversario: 0 }, { nostri: 0, avversario: 0 }, { nostri: 0, avversario: 0 }],
      partPool: [],
      partNonDisp: [],
      partConvMap: {}, // idAtleta -> { sel, minutiTempi:[], impegno:'NORMALE' }
      partiteData: null,
      partDetailId: '',
      hasOfflineDraft: false
    };

    const DRAFT_KEY = 'as_f4_seduta_draft_v2_' + ((ctx.user && ctx.user.id) || 'u');
    function saveSedutaDraft() {
      if (S.editIdScheda) return;
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({
          ts: Date.now(),
          catsSel: S.catsSel,
          dataSeduta: S.dataSeduta,
          intensita: S.intensita,
          noteSeduta: S.noteSeduta,
          assentiIds: Array.from(S.assentiIds),
          assentiMotivi: S.assentiMotivi,
          fasiSel: S.fasiSel,
          fasiMin: S.fasiMin
        }));
        S.hasOfflineDraft = true;
      } catch (_) {}
    }
    function clearSedutaDraft() {
      try { localStorage.removeItem(DRAFT_KEY); } catch (_) {}
      S.hasOfflineDraft = false;
    }
    (function restoreDraft() {
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (!raw) return;
        const d = JSON.parse(raw);
        if (!d || (Date.now() - (d.ts || 0)) > 72 * 3600000) { localStorage.removeItem(DRAFT_KEY); return; }
        if (Array.isArray(d.catsSel) && d.catsSel.length) S.catsSel = d.catsSel;
        if (d.dataSeduta) S.dataSeduta = d.dataSeduta;
        if (d.intensita) S.intensita = d.intensita;
        if (typeof d.noteSeduta === 'string') S.noteSeduta = d.noteSeduta;
        if (Array.isArray(d.assentiIds)) S.assentiIds = new Set(d.assentiIds);
        if (d.assentiMotivi && typeof d.assentiMotivi === 'object') S.assentiMotivi = d.assentiMotivi;
        if (d.fasiSel && typeof d.fasiSel === 'object') S.fasiSel = d.fasiSel;
        if (d.fasiMin && typeof d.fasiMin === 'object') S.fasiMin = d.fasiMin;
        S.hasOfflineDraft = true;
      } catch (_) {}
    })();

    function getModelloCorrente() {
      const cat = S.catsSel[0];
      return (init.modelliCategoria && init.modelliCategoria[cat]) || { durataIdeale: 90, targetMin: { attivazione: 20, analitica: 25, situazionale: 25, partita: 20 } };
    }

    function applyIdealMinFromCat() {
      const mod = getModelloCorrente();
      if (mod && mod.targetMin && !S.editIdScheda) {
        FASI_ORDER.forEach((k) => { S.fasiMin[k] = mod.targetMin[k] || 20; });
      }
    }
    applyIdealMinFromCat();

    const ROSTER_CACHE_KEY = 'as_f4_offline_roster_v1';
    const PENDING_SED_KEY = 'as_f4_pending_sedute_v1';
    function getPendingSedute() {
      try { return JSON.parse(localStorage.getItem(PENDING_SED_KEY) || '[]') || []; } catch (_) { return []; }
    }
    function setPendingSedute(arr) {
      try { localStorage.setItem(PENDING_SED_KEY, JSON.stringify(arr || [])); } catch (_) {}
    }
    function saveOfflineRoster(catsKey, data) {
      try {
        const all = JSON.parse(localStorage.getItem(ROSTER_CACHE_KEY) || '{}') || {};
        all[catsKey] = { ts: Date.now(), giocatori: data.giocatori || [], nonDisponibili: data.nonDisponibili || [] };
        localStorage.setItem(ROSTER_CACHE_KEY, JSON.stringify(all));
      } catch (_) {}
    }
    function loadOfflineRoster(catsKey) {
      try {
        const all = JSON.parse(localStorage.getItem(ROSTER_CACHE_KEY) || '{}') || {};
        return all[catsKey] || null;
      } catch (_) { return null; }
    }

    async function loadAppello(preserveAssenti) {
      if (!S.catsSel.length) { S.appello = []; S.appelloNonDisp = []; return; }
      const catsKey = S.catsSel.slice().sort().join('+');
      const r = await window.AS_API.callApi('campo4.giocatoriAppello', { categorie: S.catsSel, dataSeduta: S.dataSeduta });
      if (r.ok && r.data) {
        S.appello = r.data.giocatori || [];
        S.appelloNonDisp = r.data.nonDisponibili || [];
        saveOfflineRoster(catsKey, r.data);
        if (!preserveAssenti) { S.assentiIds = new Set(); S.assentiMotivi = {}; }
      } else {
        const cached = loadOfflineRoster(catsKey);
        if (cached && Array.isArray(cached.giocatori)) {
          S.appello = cached.giocatori;
          S.appelloNonDisp = cached.nonDisponibili || [];
          U.toast('Modalità offline: caricata l\'ultima rosa salvata sul dispositivo.');
        }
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

    async function loadPartite() {
      const r = await window.AS_API.callApi('campo4.partiteList', { categoria: 'TUTTE' });
      if (r.ok && r.data) S.partiteData = r.data;
    }

    async function loadPartitaPool(preserveConv) {
      const r = await window.AS_API.callApi('campo4.convocabili', {
        categoria: S.partCat,
        dataEvento: S.partData
      });
      if (r.ok && r.data) {
        const pool = (r.data.rosaDisponibili || []).concat(r.data.fuoriQuotaDisponibili || []);
        S.partPool = pool;
        S.partNonDisp = r.data.nonDisponibili || [];
        if (!preserveConv) {
          const numT = S.partCat === 'PRIMA SQUADRA' ? 2 : 4;
          const defMin = S.partCat === 'PRIMA SQUADRA' ? 45 : 15;
          const map = {};
          pool.forEach((g) => {
            map[g.idAtleta] = {
              sel: !g.isFuoriQuota,
              minutiTempi: Array.from({ length: numT }, () => (!g.isFuoriQuota ? defMin : 0)),
              impegno: 'NORMALE'
            };
          });
          S.partConvMap = map;
        }
      }
    }


    // ---- Conferme Convocati (localStorage per categoria + dataEvento) ----
    function getConvStatoKey() { return 'as_f4_conv_stato_v1::' + S.convCat + '::' + S.convData; }
    function getConvStatiMap() {
      try { return JSON.parse(localStorage.getItem(getConvStatoKey()) || '{}') || {}; } catch (_) { return {}; }
    }
    function cycleConvStato(idAtleta) {
      const map = getConvStatiMap();
      const cur = map[idAtleta] || 'CONFERMATO';
      const next = cur === 'CONFERMATO' ? 'IN_DUBBIO' : (cur === 'IN_DUBBIO' ? 'ASSENTE' : 'CONFERMATO');
      map[idAtleta] = next;
      try { localStorage.setItem(getConvStatoKey(), JSON.stringify(map)); } catch (_) {}
      return next;
    }

    async function openLibreriaEserciziModal() {
      const m = U.openModal({
        title: 'Libreria Esercizi Societaria',
        subtitle: 'Archivio condiviso DT & Mister per le 4 Fasi FIGC',
        bodyHtml: '<div id="f4LibWrap">' + (U.skeletonHtml ? U.skeletonHtml(3) : '<div class="muted">Caricamento...</div>') + '</div>',
        footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="f4AddEsBtn">+ Nuovo Esercizio</button>',
        wide: true
      });
      if (!m) return;
      let faseFlt = 'tutte';
      let esercizi = [];
      async function refreshLib() {
        const r = await window.AS_API.callApi('campo4.libreriaList', {});
        esercizi = (r.ok && r.data && r.data.esercizi) || [];
        drawLib();
      }
      function drawLib() {
        const wrap = U.$('f4LibWrap');
        if (!wrap) return;
        const list = esercizi.filter((e) => faseFlt === 'tutte' || e.fase === faseFlt);
        wrap.innerHTML = `
          <div class="chip-row mb-12">
            ${[['tutte','Tutte'],['attivazione','1. Attivazione'],['analitica','2. Analitica'],['situazionale','3. Situazionale'],['partita','4. Partita']]
              .map(([k, l]) => `<button type="button" class="chip ${faseFlt === k ? 'active' : ''}" data-lf="${k}">${l}</button>`).join('')}
          </div>
          ${list.length === 0 ? '<div class="muted" style="font-size:12.5px;">Nessun esercizio salvato in questa fase. Clicca "+ Nuovo Esercizio" per aggiungerlo.</div>' : list.map((e) => `
            <div class="row-item mt-8" style="display:block;">
              <div class="flex between" style="align-items:center;gap:8px;flex-wrap:wrap;">
                <div>
                  <strong>${U.esc(e.titolo)}</strong>
                  <span class="badge badge-orange" style="margin-left:5px;">${U.esc(e.fase.toUpperCase())}</span>
                  <span class="badge badge-muted" style="margin-left:4px;">${U.esc(e.fasciaEta)} · ${e.durataMin}'</span>
                </div>
                <div class="flex gap-8">
                  ${e.linkRisorsa ? `<a href="${U.esc(e.linkRisorsa)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Apri link ↗</a>` : ''}
                  <button type="button" class="btn btn-danger btn-sm" data-del-es="${U.esc(e.idEsercizio)}">✕</button>
                </div>
              </div>
              ${e.descrizione ? `<div class="muted" style="font-size:12px;margin-top:4px;">${U.esc(e.descrizione)}</div>` : ''}
              <div class="muted" style="font-size:10.5px;margin-top:3px;">Autore: ${U.esc(e.autore || 'Staff')}</div>
            </div>`).join('')}
        `;
        wrap.querySelectorAll('[data-lf]').forEach((b) => b.addEventListener('click', () => { faseFlt = b.dataset.lf; drawLib(); }));
        wrap.querySelectorAll('[data-del-es]').forEach((b) => b.addEventListener('click', async () => {
          if (!(await U.confirmModal({ title: 'Elimina Esercizio', message: 'Rimuovere questo esercizio dalla libreria?', confirmText: 'Elimina', danger: true }))) return;
          const r = await window.AS_API.callApi('campo4.eliminaEsercizio', { idEsercizio: b.dataset.delEs });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) refreshLib();
        }));
      }
      U.$('f4AddEsBtn').addEventListener('click', () => {
        const m2 = U.openModal({
          title: 'Nuovo Esercizio in Libreria',
          bodyHtml: `
            <div class="grid cols-2">
              <div style="grid-column:1/-1;"><label class="label-sm">Titolo esercizio *</label><input class="input input-sm" id="esTit" placeholder="es. Torello 4c2 con transizione"></div>
              <div><label class="label-sm">Fase FIGC</label>
                <select class="select select-sm" id="esFase">
                  <option value="attivazione">1. Attivazione</option>
                  <option value="analitica">2. Analitica</option>
                  <option value="situazionale">3. Situazionale</option>
                  <option value="partita">4. Partita</option>
                </select>
              </div>
              <div><label class="label-sm">Durata (min)</label><input type="number" min="5" max="90" class="input input-sm" id="esDur" value="15"></div>
              <div style="grid-column:1/-1;"><label class="label-sm">Fascia d'età / Categoria</label><input class="input input-sm" id="esEta" value="TUTTE" placeholder="es. PULCINI / ESORDIENTI"></div>
              <div style="grid-column:1/-1;"><label class="label-sm">Descrizione / Varianti</label><textarea class="input input-sm" id="esDesc" rows="3"></textarea></div>
              <div style="grid-column:1/-1;"><label class="label-sm">Link schema / video (opz.)</label><input class="input input-sm" id="esLnk" placeholder="https://..."></div>
            </div>`,
          footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="esSaveBtn">Salva Esercizio</button>'
        });
        if (!m2) return;
        U.$('esSaveBtn').addEventListener('click', async () => {
          const r = await window.AS_API.callApi('campo4.salvaEsercizio', {
            titolo: U.$('esTit').value.trim(),
            fase: U.$('esFase').value,
            durataMin: parseInt(U.$('esDur').value, 10) || 15,
            fasciaEta: U.$('esEta').value.trim(),
            descrizione: U.$('esDesc').value.trim(),
            linkRisorsa: U.$('esLnk').value.trim()
          });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { m2.close(); openLibreriaEserciziModal(); }
        });
      });
      refreshLib();
    }

    async function openInfortuniModal() {
      const m = U.openModal({
        title: 'Registro Infortuni & Rientro',
        subtitle: 'Monitoraggio stop e date previste di rientro in gruppo',
        bodyHtml: '<div id="f4InfWrap">' + (U.skeletonHtml ? U.skeletonHtml(3) : '<div class="muted">Caricamento...</div>') + '</div>',
        footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="f4AddInfBtn">+ Registra Infortunio</button>',
        wide: true
      });
      if (!m) return;
      async function refreshInf() {
        const r = await window.AS_API.callApi('campo4.infortuniList', {});
        const list = (r.ok && r.data && r.data.infortuni) || [];
        const wrap = U.$('f4InfWrap');
        if (!wrap) return;
        const attivi = list.filter((x) => x.stato !== 'RIENTRATO');
        const chiusi = list.filter((x) => x.stato === 'RIENTRATO').slice(0, 8);
        wrap.innerHTML = `
          <div style="font-weight:800;font-size:12.5px;color:#FCA5A5;margin-bottom:6px;">Attualmente Fermi (${attivi.length})</div>
          ${attivi.length === 0 ? '<div class="muted" style="font-size:12.5px;">Nessun giocatore infortunato al momento.</div>' : attivi.map((x) => `
            <div class="f4-conv-card" style="border-color:rgba(239,68,68,0.4);background:rgba(239,68,68,0.08);">
              <div>
                <strong>${U.esc(x.nomeAtleta)}</strong> <span class="badge badge-muted">${U.esc(x.categoria)}</span>
                <div style="font-size:11.5px;color:#FCA5A5;">${U.esc(x.tipoInfortunio)} · Stop dal ${U.fmtDataIta(x.dataStop)}${x.dataRientroPrevista ? ' · Rientro prev: ' + U.fmtDataIta(x.dataRientroPrevista) : ''}</div>
                ${x.note ? `<div class="muted" style="font-size:11px;">${U.esc(x.note)}</div>` : ''}
              </div>
              <button type="button" class="btn btn-primary btn-sm" data-chiudi-inf="${U.esc(x.idInfortunio)}">✓ Rientrato</button>
            </div>`).join('')}
          ${chiusi.length ? `
            <details class="mt-12"><summary class="muted" style="font-size:12px;cursor:pointer;">Storico rientrati (${chiusi.length})</summary>
              <div class="mt-8">${chiusi.map((x) => `<div class="f4-conv-card" style="opacity:.7;"><div><strong>${U.esc(x.nomeAtleta)}</strong> · ${U.esc(x.tipoInfortunio)}</div><span class="badge badge-ok">Rientrato ${U.fmtDataIta(x.dataRientroEffettiva)}</span></div>`).join('')}</div>
            </details>` : ''}
        `;
        wrap.querySelectorAll('[data-chiudi-inf]').forEach((b) => b.addEventListener('click', async () => {
          const r2 = await window.AS_API.callApi('campo4.chiudiInfortunio', { idInfortunio: b.dataset.chiudiInf });
          U.toast(r2.ok ? r2.message : r2.error);
          if (r2.ok) refreshInf();
        }));
      }
      U.$('f4AddInfBtn').addEventListener('click', async () => {
        const aRes = await window.AS_API.callApi('atleti.list', {});
        const atls = (aRes.ok && aRes.data && aRes.data.atleti) || [];
        const m2 = U.openModal({
          title: 'Nuovo Infortunio / Stop',
          bodyHtml: `
            <div class="grid cols-2">
              <div style="grid-column:1/-1;"><label class="label-sm">Atleta *</label>
                <select class="select select-sm" id="infAtl">${atls.map((a) => `<option value="${U.esc(a.idAtleta)}" data-cat="${U.esc(a.categoria || '')}">${U.esc(a.nomeCompleto)} (${U.esc(a.categoria || '—')})</option>`).join('')}</select>
              </div>
              <div style="grid-column:1/-1;"><label class="label-sm">Tipo infortunio *</label><input class="input input-sm" id="infTipo" placeholder="es. Distorsione caviglia, risentimento muscolare..."></div>
              <div><label class="label-sm">Data stop</label><input type="date" class="input input-sm" id="infStop" value="${oggi}"></div>
              <div><label class="label-sm">Rientro previsto (opz.)</label><input type="date" class="input input-sm" id="infPrev"></div>
              <div style="grid-column:1/-1;"><label class="label-sm">Note</label><input class="input input-sm" id="infNote"></div>
            </div>`,
          footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="infSaveBtn">Salva</button>'
        });
        if (!m2) return;
        U.$('infSaveBtn').addEventListener('click', async () => {
          const sel = U.$('infAtl');
          const cat = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].dataset.cat : '';
          const r = await window.AS_API.callApi('campo4.salvaInfortunio', {
            idAtleta: sel.value, categoria: cat,
            tipoInfortunio: U.$('infTipo').value.trim(),
            dataStop: U.$('infStop').value,
            dataRientroPrevista: U.$('infPrev').value,
            note: U.$('infNote').value.trim()
          });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { m2.close(); openInfortuniModal(); }
        });
      });
      refreshInf();
    }

    async function openValutazioniModal() {
      const m = U.openModal({
        title: 'Valutazioni Periodiche (DT & Mister)',
        subtitle: 'Schede tecniche trimestrali per composizione rose future',
        bodyHtml: '<div id="f4ValWrap">' + (U.skeletonHtml ? U.skeletonHtml(3) : '<div class="muted">Caricamento...</div>') + '</div>',
        footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="f4AddValBtn">+ Nuova Valutazione</button>',
        wide: true
      });
      if (!m) return;
      async function refreshVal() {
        const r = await window.AS_API.callApi('campo4.valutazioniList', {});
        const list = (r.ok && r.data && r.data.valutazioni) || [];
        const wrap = U.$('f4ValWrap');
        if (!wrap) return;
        wrap.innerHTML = list.length === 0 ? '<div class="muted" style="font-size:12.5px;">Nessuna valutazione registrata in stagione.</div>' : list.map((v) => `
          <div class="row-item mt-8" style="display:block;">
            <div class="flex between" style="align-items:center;gap:8px;flex-wrap:wrap;">
              <div>
                <strong>${U.esc(v.nomeAtleta)}</strong>
                <span class="badge badge-orange" style="margin-left:5px;">${U.esc(v.periodo)}</span>
                <span class="badge badge-muted" style="margin-left:4px;">${U.esc(v.categoria)}</span>
              </div>
              <button type="button" class="btn btn-danger btn-sm" data-del-val="${U.esc(v.idValutazione)}">✕</button>
            </div>
            <div class="muted" style="font-size:11.5px;margin-top:4px;">
              Impegno: <strong>${v.impegno}/5</strong> · Tecnica: <strong>${v.tecnica}/5</strong> · Tattica: <strong>${v.tattica}/5</strong> · Comport.: <strong>${v.comportamento}/5</strong>
              ${v.ruoloConsigliato ? ' · Ruolo: <strong>' + U.esc(v.ruoloConsigliato) + '</strong>' : ''}
            </div>
            ${v.note ? `<div style="font-size:12px;margin-top:3px;">"${U.esc(v.note)}"</div>` : ''}
          </div>`).join('');
        wrap.querySelectorAll('[data-del-val]').forEach((b) => b.addEventListener('click', async () => {
          if (!(await U.confirmModal({ title: 'Elimina Valutazione', message: 'Eliminare questa scheda di valutazione?', confirmText: 'Elimina', danger: true }))) return;
          const r2 = await window.AS_API.callApi('campo4.eliminaValutazione', { idValutazione: b.dataset.delVal });
          U.toast(r2.ok ? r2.message : r2.error);
          if (r2.ok) refreshVal();
        }));
      }
      U.$('f4AddValBtn').addEventListener('click', async () => {
        const aRes = await window.AS_API.callApi('atleti.list', {});
        const atls = (aRes.ok && aRes.data && aRes.data.atleti) || [];
        const selScore = (id) => `<select class="select select-sm" id="${id}">${[1,2,3,4,5].map((n) => `<option value="${n}" ${n===4?'selected':''}>${n} / 5</option>`).join('')}</select>`;
        const m2 = U.openModal({
          title: 'Nuova Valutazione Periodica',
          bodyHtml: `
            <div class="grid cols-2">
              <div style="grid-column:1/-1;"><label class="label-sm">Atleta *</label>
                <select class="select select-sm" id="valAtl">${atls.map((a) => `<option value="${U.esc(a.idAtleta)}" data-cat="${U.esc(a.categoria || '')}">${U.esc(a.nomeCompleto)} (${U.esc(a.categoria || '—')})</option>`).join('')}</select>
              </div>
              <div><label class="label-sm">Periodo</label><select class="select select-sm" id="valPer"><option value="AUTUNNO">Autunno</option><option value="INVERNO">Inverno</option><option value="PRIMAVERA">Primavera</option><option value="FINE_STAGIONE">Fine Stagione</option></select></div>
              <div><label class="label-sm">Ruolo consigliato</label><input class="input input-sm" id="valRuolo" placeholder="es. Esterno / Mezzala"></div>
              <div><label class="label-sm">Impegno</label>${selScore('valImp')}</div>
              <div><label class="label-sm">Tecnica</label>${selScore('valTec')}</div>
              <div><label class="label-sm">Tattica / Letture</label>${selScore('valTat')}</div>
              <div><label class="label-sm">Comportamento</label>${selScore('valCom')}</div>
              <div style="grid-column:1/-1;"><label class="label-sm">Note crescita / obiettivi</label><textarea class="input input-sm" id="valNote" rows="2"></textarea></div>
            </div>`,
          footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="valSaveBtn">Salva Valutazione</button>'
        });
        if (!m2) return;
        U.$('valSaveBtn').addEventListener('click', async () => {
          const sel = U.$('valAtl');
          const cat = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].dataset.cat : '';
          const r = await window.AS_API.callApi('campo4.salvaValutazione', {
            idAtleta: sel.value, categoria: cat, periodo: U.$('valPer').value,
            ruoloConsigliato: U.$('valRuolo').value.trim(),
            impegno: parseInt(U.$('valImp').value, 10), tecnica: parseInt(U.$('valTec').value, 10),
            tattica: parseInt(U.$('valTat').value, 10), comportamento: parseInt(U.$('valCom').value, 10),
            note: U.$('valNote').value.trim()
          });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { m2.close(); openValutazioniModal(); }
        });
      });
      refreshVal();
    }

    function drawShell() {
      root.innerHTML = `
        <div class="f4-tabs">
          <button type="button" class="f4-tab ${S.tab === 'seduta' ? 'active' : ''}" data-f4-tab="seduta">${UI_ICONS.seduta}<span>Seduta</span></button>
          <button type="button" class="f4-tab ${S.tab === 'stats' ? 'active' : ''}" data-f4-tab="stats">${UI_ICONS.stats}<span>Statistiche</span></button>
          <button type="button" class="f4-tab ${S.tab === 'convocabili' ? 'active' : ''}" data-f4-tab="convocabili">${UI_ICONS.convocabili}<span>Convocabili</span></button>
          <button type="button" class="f4-tab ${S.tab === 'campo' ? 'active' : ''}" data-f4-tab="campo">${UI_ICONS.campo}<span>Campo</span></button>
          <button type="button" class="f4-tab ${S.tab === 'partite' ? 'active' : ''}" data-f4-tab="partite">${UI_ICONS.partite}<span>Partite</span></button>
        </div>
        <div id="f4Body"></div>
      `;
      root.querySelectorAll('[data-f4-tab]').forEach((b) => b.addEventListener('click', async () => {
        S.tab = b.dataset.f4Tab;
        drawShell();
        if (S.tab === 'stats' && !S.allenamentiData) await loadStats();
        if (S.tab === 'convocabili' && !S.convDataObj) await loadConvocabili();
        if (S.tab === 'campo' && !S.campoDataObj) await loadCampo();
        if (S.tab === 'partite') {
          if (!S.partiteData) await loadPartite();
          if (!S.partPool.length) await loadPartitaPool(false);
        }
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
      else if (S.tab === 'partite') renderTabPartite(body);
    }

    // =========================================================================
    // TAB 1: SEDUTA & APPELLO (BARRA LIVE 4-SEGMENTI + DUPLICA + MOTIVI ASSENZA)
    // =========================================================================
    function renderTabSeduta(body) {
      const totApp = S.appello.length;
      const presApp = S.appello.filter((g) => !S.assentiIds.has(g.idAtleta)).length;
      const mod = getModelloCorrente();
      const idealeMin = Number(mod.durataIdeale || 90);
      const totMinEff = FASI_ORDER.reduce((sum, k) => sum + (S.fasiSel[k].length ? (Number(S.fasiMin[k]) || 0) : 0), 0);
      const denomBar = Math.max(idealeMin, totMinEff, 1);
      const catsList = isSup ? init.tutteCategorie : init.mieCategorie;
      const pendingList = getPendingSedute();

      body.innerHTML = `
        ${pendingList.length ? `
        <div class="alert alert-warn mb-12" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span><strong>📡 ${pendingList.length} sedut${pendingList.length === 1 ? 'a' : 'e'} salvat${pendingList.length === 1 ? 'a' : 'e'} offline</strong> in attesa di invio al database.</span>
          <button type="button" class="btn btn-primary btn-sm" id="f4SyncPendingBtn">Invia ora</button>
        </div>` : ''}
        <div class="card card-accent">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <h2 class="card-title" style="margin:0;">${S.editIdScheda ? 'Modifica Seduta' : 'Nuova Seduta Allenamento'}</h2>
              <div class="muted" style="font-size:12px;">Appello rapido + 4 Fasi FIGC</div>
            </div>
            <div class="flex gap-8">
              ${S.hasOfflineDraft && !S.editIdScheda ? `<span class="f4-draft-pill">Bozza offline <button type="button" id="f4ClearDraftBtn" style="background:none;border:none;color:#fff;cursor:pointer;font-weight:900;padding:0 2px;">✕</button></span>` : ''}
              <button type="button" class="btn btn-secondary btn-sm" id="f4AiCoachBtn">🤖 AI Coach</button>
              <button type="button" class="btn btn-secondary btn-sm" id="f4OpenLibBtn">📚 Libreria</button>
              ${!S.editIdScheda ? `<button type="button" class="btn btn-secondary btn-sm f4-btn-ic" id="f4DupLastBtn">${UI_ICONS.copy}<span>Duplica ultima</span></button>` : ''}
              ${S.editIdScheda ? '<button type="button" class="btn btn-secondary btn-sm" id="f4CancelEdit">Annulla</button>' : ''}
            </div>
          </div>

          <div class="f4-live-bar-wrap">
            <div class="f4-live-bar-head">
              <span class="muted">Avanzamento seduta (4 Fasi FIGC)</span>
              <strong class="mono" style="color:${totMinEff > 0 ? '#FFA347' : '#9BA1A6'};">${totMinEff} / ${idealeMin} min ideali</strong>
            </div>
            <div class="f4-live-bar">
              ${FASI_ORDER.map((k) => {
                const m = S.fasiSel[k].length ? (Number(S.fasiMin[k]) || 0) : 0;
                const w = m > 0 ? Math.max(2, Math.round((m / denomBar) * 100)) : 0;
                return `<div class="f4-live-seg" style="width:${w}%;background:${FASI_COLORS[k]};"></div>`;
              }).join('')}
            </div>
            <div class="f4-live-leg">
              <span><i style="background:${FASI_COLORS.attivazione};"></i>Attivaz.</span>
              <span><i style="background:${FASI_COLORS.analitica};"></i>Analitica</span>
              <span><i style="background:${FASI_COLORS.situazionale};"></i>Situaz.</span>
              <span><i style="background:${FASI_COLORS.partita};"></i>Partita</span>
            </div>
          </div>

          <div class="mt-12">
            <label class="label-sm">Categorie allenate (tocca per selezionare)</label>
            <div class="f4-cat-pills mt-4">
              ${catsList.map((c) => `<button type="button" class="f4-cat-pill ${S.catsSel.includes(c) ? 'active' : ''}" data-f4-cat="${U.esc(c)}"><span class="f4-cat-dot"></span><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${U.esc(c)}</span></button>`).join('')}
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
            <h3 class="card-title" style="margin:0;">Appello Giocatori (tocca gli assenti)</h3>
            <span class="muted" style="font-size:11px;">FQ = Fuori Quota</span>
          </div>
          <div class="f4-roll-grid">
            ${S.appello.length === 0 ? `<div class="muted" style="grid-column:1/-1;font-size:12.5px;">${S.catsSel.length ? 'Nessun atleta idoneo trovato per le categorie selezionate.' : 'Seleziona una o più categorie qui sopra per caricare l\'appello giocatori.'}</div>` : S.appello.map((g) => {
              const isAss = S.assentiIds.has(g.idAtleta);
              const mot = S.assentiMotivi[g.idAtleta] || '';
              return `
                <div class="f4-roll-tile ${g.isFuoriQuota ? 'fq' : ''} ${isAss ? 'assente' : ''}" data-f4-ass="${U.esc(g.idAtleta)}">
                  <div class="f4-roll-top">
                    <div style="min-width:0;">
                      <div class="f4-roll-name">${g.isFuoriQuota ? '<span class="f4-fq-tag">FQ</span>' : ''}${U.esc(g.cognome)} ${U.esc(g.nome)}</div>
                      <div class="f4-roll-sub">${isAss ? (mot || 'ASSENTE') : (g.numeroMaglia ? '#' + U.esc(g.numeroMaglia) + ' · ' : '') + U.esc(g.categoriaPrincipale)}</div>
                    </div>
                    <span class="f4-dot ${U.esc(g.statoVisita)}" title="Visita: ${U.esc(g.statoVisita)}"></span>
                  </div>
                  ${isAss ? `
                  <div class="f4-motivo-row" onclick="event.stopPropagation()">
                    ${[['INFORTUNATO', 'Inf.'], ['MALATO', 'Mal.'], ['ALTRO', 'Altro']].map(([val, lbl]) => `
                      <button type="button" class="f4-motivo-chip ${mot === val ? 'active' : ''}" data-m-id="${U.esc(g.idAtleta)}" data-m-val="${val}">${lbl}</button>
                    `).join('')}
                  </div>` : ''}
                </div>`;
            }).join('')}
          </div>
          ${S.appelloNonDisp && S.appelloNonDisp.length ? `
          <div class="mt-12" style="padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);">
            <h4 class="card-title" style="color:var(--err);font-size:13px;margin-bottom:8px;">Non Disponibili / Non Convocabili (${S.appelloNonDisp.length})</h4>
            ${S.appelloNonDisp.map((g) => `
              <div class="f4-conv-card" style="border-color:rgba(239,68,68,0.35);background:rgba(239,68,68,0.08);">
                <div style="min-width:0;">
                  <strong style="color:#FCA5A5;">${U.esc(g.nomeCompleto)}</strong>
                  ${g.tipoAtleta && g.tipoAtleta !== 'Rosa' ? ` <span class="badge badge-muted" style="font-size:9.5px;">${U.esc(g.tipoAtleta)}</span>` : ''}
                  <div style="font-size:11.5px;color:#F87171;">${U.esc(g.motivoNonDisponibile || 'Non disponibile')}</div>
                </div>
                <span class="badge badge-err">STOP</span>
              </div>`).join('')}
          </div>` : ''}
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
                    <div class="f4-fase-title-wrap">
                      <span class="f4-neon-badge">${FASE_ICONS[k] || ''}</span>
                      <div style="min-width:0;">
                        <div style="font-weight:800;font-size:13px;color:#fff;">${U.esc(fase.label)}</div>
                        <div class="muted" style="font-size:11px;">${countSel ? countSel + ' temi selezionati' : 'Tocca per aprire'}</div>
                      </div>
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
                          <span class="f4-sub-badge">${SUB_ICONS[op.id] || ''}</span>
                          <div style="min-width:0;">
                            <div style="font-weight:800;font-size:12.5px;color:#fff;">${U.esc(op.nome)}</div>
                            <div class="muted" style="font-size:11px;">${U.esc(op.esempi)}</div>
                          </div>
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

      const btnSyncP = U.$('f4SyncPendingBtn');
      if (btnSyncP) btnSyncP.addEventListener('click', async () => {
        const q = getPendingSedute();
        if (!q.length) return;
        btnSyncP.disabled = true; btnSyncP.textContent = 'Invio...';
        const rem = [];
        let okCnt = 0;
        for (const item of q) {
          const r = await window.AS_API.callApi('campo4.salvaSeduta', item);
          if (r && r.ok) okCnt++;
          else rem.push(item);
        }
        setPendingSedute(rem);
        U.toast(okCnt ? (`Sincronizzate ${okCnt} sedute offline!`) : 'Rete ancora assente: riprova più tardi.');
        if (okCnt) await loadStats();
        drawBody();
      });

      const btnClrDr = U.$('f4ClearDraftBtn');
      if (btnClrDr) btnClrDr.addEventListener('click', () => {
        clearSedutaDraft();
        S.fasiSel = { attivazione: [], analitica: [], situazionale: [], partita: [] };
        S.noteSeduta = '';
        S.assentiIds = new Set();
        S.assentiMotivi = {};
        U.toast('Bozza offline cancellata.');
        drawBody();
      });

      const btnAiC = U.$('f4AiCoachBtn');
      if (btnAiC) btnAiC.addEventListener('click', () => { if (window.AS_NAVIGATE) window.AS_NAVIGATE('ai'); });
      const btnOpenLib = U.$('f4OpenLibBtn');
      if (btnOpenLib) btnOpenLib.addEventListener('click', openLibreriaEserciziModal);

      // Duplica ultima seduta (1 clic)
      const btnDup = U.$('f4DupLastBtn');
      if (btnDup) btnDup.addEventListener('click', async () => {
        btnDup.disabled = true;
        if (!S.allenamentiData) await loadStats();
        btnDup.disabled = false;
        const storico = (S.allenamentiData && S.allenamentiData.storico) || [];
        if (!storico.length) { U.toast('Nessuna seduta precedente trovata da duplicare.'); return; }
        const last = storico[0];
        S.editIdScheda = '';
        S.dataSeduta = oggi;
        S.intensita = last.intensita || 'MEDIA';
        S.fasiSel = {
          attivazione: last.fase1 ? last.fase1.split(', ').filter(Boolean) : [],
          analitica: last.fase2 ? last.fase2.split(', ').filter(Boolean) : [],
          situazionale: last.fase3 ? last.fase3.split(', ').filter(Boolean) : [],
          partita: last.fase4 ? last.fase4.split(', ').filter(Boolean) : []
        };
        S.fasiMin = {
          attivazione: last.min1 || 20,
          analitica: last.min2 || 25,
          situazionale: last.min3 || 35,
          partita: last.min4 || 25
        };
        S.fasiOpen = { attivazione: true, analitica: true, situazionale: true, partita: true };
        U.toast('Struttura dell\'ultima seduta (' + U.fmtDataIta(last.data) + ') duplicata! Aggiorna solo gli assenti.');
        drawBody();
      });

      const btnCan = U.$('f4CancelEdit');
      if (btnCan) btnCan.addEventListener('click', () => {
        S.editIdScheda = '';
        S.fasiSel = { attivazione: [], analitica: [], situazionale: [], partita: [] };
        S.noteSeduta = '';
        S.assentiIds = new Set();
        S.assentiMotivi = {};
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
        if (S.assentiIds.has(id)) {
          S.assentiIds.delete(id);
          delete S.assentiMotivi[id];
        } else {
          S.assentiIds.add(id);
        }
        drawBody();
      }));

      body.querySelectorAll('[data-m-id]').forEach((btnM) => btnM.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btnM.dataset.mId;
        const val = btnM.dataset.mVal;
        if (S.assentiMotivi[id] === val) delete S.assentiMotivi[id];
        else S.assentiMotivi[id] = val;
        drawBody();
      }));

      body.querySelectorAll('[data-f4-int]').forEach((b) => b.addEventListener('click', () => {
        S.intensita = b.dataset.f4Int;
        saveSedutaDraft();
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
        saveSedutaDraft();
        drawBody();
      }));

      U.$('f4NoteSed').addEventListener('input', (e) => { S.noteSeduta = e.target.value; saveSedutaDraft(); });

      U.$('f4SaveSedBtn').addEventListener('click', async () => {
        if (!S.catsSel.length) { U.toast('Seleziona almeno una categoria.'); return; }
        const totEx = FASI_ORDER.reduce((s, k) => s + S.fasiSel[k].length, 0);
        if (!totEx) { U.toast('Seleziona almeno un tema in una delle 4 fasi FIGC.'); return; }
        const btn = U.$('f4SaveSedBtn');
        btn.disabled = true; btn.textContent = 'Salvataggio...';
        const sedPayload = {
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
          assentiIds: Array.from(S.assentiIds),
          assentiMotivi: S.assentiMotivi
        };
        const r = await window.AS_API.callApi('campo4.salvaSeduta', sedPayload);
        btn.disabled = false;
        if (!r.ok && (!navigator.onLine || (r.error && r.error.indexOf('contattare il server') !== -1))) {
          const pend = getPendingSedute();
          pend.push(sedPayload);
          setPendingSedute(pend);
          clearSedutaDraft();
          U.toast('Sei offline! Seduta salvata sul telefono: premi "Invia ora" appena torna il segnale.');
          drawBody();
          return;
        }
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) {
          S.editIdScheda = '';
          S.fasiSel = { attivazione: [], analitica: [], situazionale: [], partita: [] };
          S.noteSeduta = '';
          S.assentiIds = new Set();
          S.assentiMotivi = {};
          clearSedutaDraft();
          S.convDataObj = null;
          await loadStats();
          S.tab = 'stats';
          drawShell();
        }
      });
    }

    // =========================================================================
    // TAB 2: STATISTICHE (GRAFICO A DOPPIA BARRA TARGET FIGC VS EFFETTIVO)
    // =========================================================================
    function renderTabStats(body) {
      const d = S.allenamentiData || { storico: [], suggerimento: '', stats: { totaleSedute: 0, minutiTotali: 0, durataMediaSeduta: 0, mediaPresenzePerc: 0, ripartizionePerc: {}, classificaPresenze: [], topEsercizi: [] } };
      const st = d.stats;
      const mod = st.modelloTarget || { targetPerc: { attivazione: 20, analitica: 25, situazionale: 30, partita: 25 } };

      const colsPaired = [
        ['Attivazione', mod.targetPerc.attivazione || 20, st.ripartizionePerc.attivazione || 0],
        ['Analitica', mod.targetPerc.analitica || 25, st.ripartizionePerc.analitica || 0],
        ['Situazionale', mod.targetPerc.situazionale || 30, st.ripartizionePerc.situazionale || 0],
        ['Partita', mod.targetPerc.partita || 25, st.ripartizionePerc.partita || 0]
      ];
      const maxP = Math.max(45, ...colsPaired.map((c) => Math.max(c[1], c[2])));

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

        <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:8px;">
          <div class="subtabs" style="margin:0;">
            <button type="button" class="subtab ${S.statsMode === 'squadra' ? 'active' : ''}" data-sm="squadra">Squadra &amp; FIGC</button>
            <button type="button" class="subtab ${S.statsMode === 'giocatore' ? 'active' : ''}" data-sm="giocatore">Classifica Presenze (${(st.classificaPresenze || []).length})</button>
          </div>
          <div class="flex gap-8" style="flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" id="f4BtnValMod">⭐ Valutazioni</button>
            <button type="button" class="btn btn-secondary btn-sm" id="f4BtnInfMod">🏥 Infortuni</button>
            <button type="button" class="btn btn-secondary btn-sm f4-btn-ic" id="f4BtnReportPdf">${UI_ICONS.pdf}<span>Report PDF</span></button>
          </div>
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
            <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:6px;">
              <h3 class="card-title" style="margin:0;">Target FIGC vs Effettivo (Ultime ${st.seduteMesocicloCount || 0} sedute)</h3>
              <div style="display:flex;gap:10px;font-size:11px;font-weight:700;">
                <span style="color:#FF8A2B;">■ Target FIGC</span>
                <span style="color:#94A3B8;">■ Effettivo</span>
              </div>
            </div>
            <div class="f4-paired-chart">
              ${colsPaired.map(([lbl, targ, real]) => {
                const hT = Math.max(8, Math.round((targ / maxP) * 100));
                const hR = Math.max(4, Math.round((real / maxP) * 100));
                return `
                  <div class="f4-pcol">
                    <div class="f4-pbars">
                      <div class="f4-pbar-t" style="height:${hT}%;"><span class="f4-pval" style="color:#FFA347;">${targ}%</span></div>
                      <div class="f4-pbar-r" style="height:${hR}%;"><span class="f4-pval" style="color:#CBD5E1;">${real}%</span></div>
                    </div>
                    <div class="f4-plbl">${lbl}</div>
                  </div>`;
              }).join('')}
            </div>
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
            <div class="muted" style="font-size:11.5px;margin-bottom:8px;">Tocca un giocatore per vedere storico allenamenti, assenze/infortuni e minutaggio partite.</div>
            ${(st.classificaPresenze || []).length === 0 ? '<div class="muted">Registra almeno una seduta con appello.</div>' : st.classificaPresenze.map((g, idx) => `
              <div class="f4-conv-card" data-f4-player="${U.esc(g.idAtleta)}" style="cursor:pointer;">
                <div>
                  <strong>${idx + 1}. ${U.esc(g.nome)}</strong>
                  <div class="muted" style="font-size:11.5px;">${g.presenti}/${g.totale} sedute · ${g.minuti}' accumulati</div>
                </div>
                <div class="flex gap-8" style="align-items:center;">
                  <span class="badge ${g.percentuale >= 80 ? 'badge-ok' : (g.percentuale >= 65 ? 'badge-warn' : 'badge-err')}">${g.percentuale}%</span>
                  <span class="muted" style="font-weight:900;">›</span>
                </div>
              </div>`).join('')}
          </div>
        `}
      `;

      if (isSup) {
        U.$('f4DtMister').addEventListener('change', async (e) => { S.filtroMister = e.target.value; await loadStats(); drawBody(); });
        U.$('f4DtCat').addEventListener('change', async (e) => { S.filtroCatStats = e.target.value; await loadStats(); drawBody(); });
      }
      body.querySelectorAll('[data-sm]').forEach((b) => b.addEventListener('click', () => { S.statsMode = b.dataset.sm; drawBody(); }));
      const btnValM = U.$('f4BtnValMod');
      if (btnValM) btnValM.addEventListener('click', openValutazioniModal);
      const btnInfM = U.$('f4BtnInfMod');
      if (btnInfM) btnInfM.addEventListener('click', openInfortuniModal);
      const btnRepPdf = U.$('f4BtnReportPdf');
      if (btnRepPdf) btnRepPdf.addEventListener('click', async () => {
        if (!S.partiteData) await loadPartite();
        const catLbl = st.categoriaRiferimento || S.filtroCatStats || 'TUTTE';
        const presRows = (st.classificaPresenze || []).map((g, i) => `<tr><td>${i + 1}</td><td><strong>${U.esc(g.nome)}</strong></td><td style="text-align:center;">${g.presenti}/${g.totale}</td><td style="text-align:center;">${g.minuti}'</td><td style="text-align:right;font-weight:800;">${g.percentuale}%</td></tr>`).join('');
        const exRows = (st.topEsercizi || []).map((e) => `<tr><td>${U.esc(e.nome)}</td><td style="text-align:center;">${e.count}x</td><td style="text-align:right;">${e.minutiStimati}'</td></tr>`).join('');
        const ps = (S.partiteData && S.partiteData.statsStagione) || { giocate: 0, vinte: 0, pareggiate: 0, perse: 0, golFatti: 0, golSubiti: 0, giocatori: [] };
        const pRows = (ps.giocatori || []).slice(0, 25).map((g) => `<tr><td><strong>${U.esc(g.nome)}</strong></td><td style="text-align:center;">${g.partite}</td><td style="text-align:center;">${g.minutiTotali}'</td><td style="text-align:center;">${g.mediaMinuti}'</td><td style="text-align:right;">+${g.topCount} / −${g.bassoCount}</td></tr>`).join('');
        const reportHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
          body{font-family:Helvetica,Arial,sans-serif;font-size:11px;color:#111;margin:20px;}
          .hdr{border-bottom:3px solid #FF6A00;padding-bottom:8px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:flex-end;}
          .soc{font-size:16px;font-weight:900;} .sub{font-size:10.5px;color:#555;}
          .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px;}
          .kpi{border:1px solid #ddd;border-radius:6px;padding:8px;text-align:center;background:#fafafa;}
          .kpi .l{font-size:9.5px;color:#555;text-transform:uppercase;} .kpi .v{font-size:16px;font-weight:900;color:#FF6A00;margin-top:2px;}
          h3{font-size:12px;background:#141619;color:#FF8A2B;padding:5px 9px;margin:12px 0 6px;border-left:4px solid #FF6A00;}
          table{width:100%;border-collapse:collapse;margin-bottom:8px;} th,td{border:1px solid #ddd;padding:5px 6px;font-size:10.5px;text-align:left;}
          th{background:#f3f4f6;font-weight:800;}
        </style></head><body>
          <div class="hdr"><div><div class="soc">ASD ARTEN SEREN CALCIO — REPORT STATO SQUADRA</div><div class="sub">Categoria: <strong>${U.esc(catLbl)}</strong> · Stagione ${U.esc(init.stagioneAttiva || '')} · Generato il ${U.fmtDataIta(oggi)}</div></div></div>
          <div class="kpis">
            <div class="kpi"><div class="l">Sedute</div><div class="v">${st.totaleSedute}</div></div>
            <div class="kpi"><div class="l">Minuti Totali</div><div class="v">${st.minutiTotali}'</div></div>
            <div class="kpi"><div class="l">Media Seduta</div><div class="v">${st.durataMediaSeduta}'</div></div>
            <div class="kpi"><div class="l">Presenze Medie</div><div class="v">${st.mediaPresenzePerc}%</div></div>
          </div>
          <h3>1. Equilibrio 4 Fasi FIGC (Target vs Effettivo — ultime ${st.seduteMesocicloCount || 0} sedute)</h3>
          <table><thead><tr><th>Fase</th><th>Target FIGC</th><th>Effettivo</th><th>Scostamento</th></tr></thead><tbody>
            ${colsPaired.map(([lbl, targ, real]) => `<tr><td><strong>${lbl}</strong></td><td>${targ}%</td><td>${real}%</td><td>${real - targ >= 0 ? '+' : ''}${real - targ}%</td></tr>`).join('')}
          </tbody></table>
          <h3>2. Classifica Presenze Allenamenti (${(st.classificaPresenze || []).length} atleti)</h3>
          ${presRows ? `<table><thead><tr><th style="width:28px;">#</th><th>Atleta</th><th style="text-align:center;">Presenze</th><th style="text-align:center;">Minuti</th><th style="text-align:right;">%</th></tr></thead><tbody>${presRows}</tbody></table>` : '<p>Nessun dato presenze.</p>'}
          ${exRows ? `<h3>3. Temi / Esercizi più svolti</h3><table><thead><tr><th>Tema</th><th style="text-align:center;">Volte</th><th style="text-align:right;">Minuti stimati</th></tr></thead><tbody>${exRows}</tbody></table>` : ''}
          ${ps.giocate > 0 ? `<h3>4. Bilancio Partite (${ps.giocate} gare: ${ps.vinte}V / ${ps.pareggiate}P / ${ps.perse}S · Gol ${ps.golFatti}-${ps.golSubiti})</h3><table><thead><tr><th>Atleta</th><th style="text-align:center;">Gare</th><th style="text-align:center;">Min. Tot.</th><th style="text-align:center;">Media</th><th style="text-align:right;">Impegno +/−</th></tr></thead><tbody>${pRows}</tbody></table>` : ''}
        </body></html>`;
        const pm = U.openModal({
          title: `Report Stato Squadra · ${catLbl}`,
          subtitle: 'Pronto per stampa o salvataggio PDF',
          bodyHtml: `<div class="flex gap-8 mb-12"><button type="button" class="btn btn-primary btn-sm" id="repPrintBtn">Stampa / Salva PDF</button></div><iframe id="repPreviewFrame" style="width:100%;height:430px;border:1px solid var(--border);border-radius:10px;background:#fff;"></iframe>`,
          wide: true
        });
        if (pm) {
          const fr = U.$('repPreviewFrame');
          if (fr) fr.srcdoc = reportHtml;
          const pb = U.$('repPrintBtn');
          if (pb) pb.addEventListener('click', () => { if (fr && fr.contentWindow) { fr.contentWindow.focus(); fr.contentWindow.print(); } });
        }
      });
      body.querySelectorAll('[data-f4-edit]').forEach((b) => b.addEventListener('click', async () => {
        const s = d.storico.find((x) => x.idScheda === b.dataset.f4Edit);
        if (!s) return;
        S.editIdScheda = s.idScheda;
        S.dataSeduta = s.data;
        S.catsSel = s.categorie.slice();
        S.intensita = s.intensita;
        S.noteSeduta = s.note;
        S.assentiIds = new Set(s.assentiIds || []);
        S.assentiMotivi = Object.assign({}, s.assentiMotivi || {});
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
        if (!(await U.confirmModal({ title: 'Elimina Seduta', message: 'Eliminare definitivamente questa scheda allenamento?', confirmText: 'Elimina', danger: true }))) return;
        const r = await window.AS_API.callApi('campo4.eliminaSeduta', { idScheda: b.dataset.f4Del });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { await loadStats(); drawBody(); }
      }));
      body.querySelectorAll('[data-f4-player]').forEach((el) => el.addEventListener('click', async () => {
        const idA = el.dataset.f4Player;
        if (!idA) return;
        const m = U.openModal({
          title: 'Scheda Presenze & Partite',
          subtitle: 'Caricamento storico giocatore...',
          bodyHtml: '<div class="muted">Caricamento dati...</div>',
          wide: true
        });
        if (!m) return;
        const r = await window.AS_API.callApi('campo4.storicoGiocatore', { idAtleta: idA });
        if (!r.ok || !r.data) {
          m.body.innerHTML = `<div class="alert alert-err">${U.esc(r.error || 'Impossibile caricare lo storico.')}</div>`;
          return;
        }
        const pl = r.data.atleta || {};
        const rep = r.data.riepilogo || {};
        const seds = r.data.sedute || [];
        const parts = r.data.partite || [];
        m.body.innerHTML = `
          <div style="margin-bottom:10px;">
            <strong style="font-size:15px;">${U.esc(pl.nomeCompleto || '')}</strong>
            <span class="badge badge-orange" style="margin-left:6px;">${U.esc(pl.categoria || '—')}</span>
            ${pl.numeroMaglia ? `<span class="badge badge-muted" style="margin-left:4px;">#${U.esc(pl.numeroMaglia)}</span>` : ''}
            ${pl.ruolo ? `<span class="badge badge-muted" style="margin-left:4px;">${U.esc(pl.ruolo)}</span>` : ''}
          </div>
          <div class="grid kpi-grid">
            <div class="kpi"><div class="kpi-label">Presenze</div><div class="kpi-val" style="color:${rep.percPresenze >= 80 ? 'var(--ok)' : 'var(--warn)'};">${rep.percPresenze || 0}%</div><div class="kpi-sub">${rep.presenti || 0}/${rep.totaleSedute || 0} sedute</div></div>
            <div class="kpi"><div class="kpi-label">Assenze</div><div class="kpi-val">${rep.assenze || 0}</div><div class="kpi-sub">Inf: ${rep.infortuni || 0} · Mal: ${rep.malattie || 0}</div></div>
            <div class="kpi"><div class="kpi-label">Partite</div><div class="kpi-val orange">${rep.partiteGiocate || 0}</div><div class="kpi-sub">${rep.minutiPartite || 0}' tot (med ${rep.mediaMinutiPartita || 0}')</div></div>
            <div class="kpi"><div class="kpi-label">Impegno gare</div><div class="kpi-val" style="font-size:17px;"><span style="color:#4ADE80;">+${rep.topCount || 0}</span> / <span style="color:#F87171;">−${rep.bassoCount || 0}</span></div><div class="kpi-sub">TOP / Meno</div></div>
          </div>

          <div class="form-section mt-12">
            <div class="form-section-title">Ultimi Allenamenti (${seds.length})</div>
            ${seds.length === 0 ? '<div class="muted" style="font-size:12px;">Nessuna presenza registrata.</div>' : seds.map((s) => `
              <div class="f4-conv-card">
                <div>
                  <span class="badge badge-muted">${U.fmtDataIta(s.data)}</span>
                  <strong style="margin-left:6px;font-size:12.5px;">${U.esc(s.categoria || '')}</strong>
                  <span class="muted" style="font-size:11px;margin-left:4px;">${s.durataMin || 0}'</span>
                </div>
                <span class="badge ${s.stato === 'PRESENTE' ? 'badge-ok' : (s.motivo === 'INFORTUNATO' ? 'badge-err' : 'badge-warn')}">${s.stato === 'PRESENTE' ? 'PRESENTE' : ('ASSENTE' + (s.motivo ? ' · ' + U.esc(s.motivo) : ''))}</span>
              </div>`).join('')}
          </div>

          <div class="form-section mt-12">
            <div class="form-section-title">Partite Giocate (${parts.length})</div>
            ${parts.length === 0 ? '<div class="muted" style="font-size:12px;">Nessuna presenza in partita registrata.</div>' : parts.map((p) => `
              <div class="f4-conv-card">
                <div>
                  <span class="badge badge-orange">${U.fmtDataIta(p.data)}</span>
                  <strong style="margin-left:6px;font-size:12.5px;">vs ${U.esc(p.avversario)}</strong>
                  <span class="muted" style="font-size:11px;margin-left:4px;">(${U.esc(p.risultato)})</span>
                </div>
                <div class="flex gap-8" style="align-items:center;">
                  <strong class="mono">${p.minutiTotali || 0}'</strong>
                  <span class="badge ${p.impegno === 'TOP' ? 'badge-ok' : (p.impegno === 'BASSO' ? 'badge-err' : 'badge-muted')}">${p.impegno === 'TOP' ? 'TOP +' : (p.impegno === 'BASSO' ? 'MENO −' : 'OK')}</span>
                </div>
              </div>`).join('')}
          </div>
        `;
      }));
    }

    // =========================================================================
    // TAB 3: CONVOCABILI + DISCIPLINARE + SEGNALAZIONI INFORTUNI SETTIMANA
    // =========================================================================
    function renderTabConvocabili(body) {
      const c = S.convDataObj || { rosaDisponibili: [], fuoriQuotaDisponibili: [], nonDisponibili: [], disciplinare: [] };
      const catsList = isSup ? init.tutteCategorie : init.mieCategorie;
      const convStati = getConvStatiMap();
      const confCount = Array.from(S.convSelezionati).filter((id) => (convStati[id] || 'CONFERMATO') === 'CONFERMATO').length;
      const renderConfBtn = (id) => {
        const st = convStati[id] || 'CONFERMATO';
        const cls = st === 'CONFERMATO' ? 'badge-ok' : (st === 'IN_DUBBIO' ? 'badge-warn' : 'badge-err');
        const lbl = st === 'CONFERMATO' ? '✓ Conf.' : (st === 'IN_DUBBIO' ? '? Dubbio' : '✕ Assente');
        return `<button type="button" class="badge ${cls}" data-conv-st="${U.esc(id)}" style="cursor:pointer;border:none;" title="Tocca per cambiare stato risposta">${lbl}</button>`;
      };

      const renderAssBadge = (g) => {
        if (!g.assenzaRecente || !g.assenzaRecente.motivo) return '';
        const m = g.assenzaRecente.motivo;
        const dt = g.assenzaRecente.data ? ' ' + g.assenzaRecente.data.slice(8, 10) + '/' + g.assenzaRecente.data.slice(5, 7) : '';
        const cls = m === 'INFORTUNATO' ? 'badge-err' : 'badge-warn';
        return `<span class="badge ${cls}">${U.esc(m)}${dt}</span>`;
      };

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
            <div class="kpi"><div class="kpi-label">Convocati</div><div class="kpi-val">${S.convSelezionati.size}</div><div class="kpi-sub">${confCount} confermati</div></div>
          </div>
          <div class="flex gap-8 mt-12" style="flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm f4-btn-ic" id="f4BtnWaConv" style="background:#25D366;border-color:#25D366;color:#fff;">${UI_ICONS.whatsapp}<span>Lista Convocati WhatsApp</span></button>
            <button type="button" class="btn btn-primary btn-sm f4-btn-ic" id="f4BtnDistintaPdf">${UI_ICONS.pdf}<span>Distinta Gara PDF</span></button>
            <button type="button" class="btn btn-secondary btn-sm f4-btn-ic" id="f4BtnMailConv">${UI_ICONS.mail}<span>Invia Report Email</span></button>
          </div>
        </div>

        <div class="card mt-12">
          <h3 class="card-title">Disponibili — ${U.esc(S.convCat)} (tocca per convocare/escludere)</h3>
          ${c.rosaDisponibili.length === 0 ? '<div class="muted">Nessun giocatore disponibile.</div>' : c.rosaDisponibili.map((g) => {
            const sel = S.convSelezionati.has(g.idAtleta);
            return `
              <div class="f4-conv-card ${sel ? 'selected-conv' : ''}" data-f4-csel="${U.esc(g.idAtleta)}" style="cursor:pointer;">
                <div style="display:flex;align-items:center;gap:9px;min-width:0;">
                  ${sel ? UI_ICONS.checkOn : UI_ICONS.checkOff}
                  <div style="min-width:0;">
                    <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                      <strong>${U.esc(g.nomeCompleto)}</strong>
                      ${g.diffidato ? `<span class="badge badge-warn f4-btn-ic">${UI_ICONS.warn} DIFFIDATO</span>` : ''}
                      ${renderAssBadge(g)}
                    </div>
                    <div class="muted" style="font-size:11px;">${U.esc(g.enteTesseramento)} · Visita: ${g.statoVisita === 'IN_SCADENZA' ? 'In scad. ' + U.fmtDataIta(g.scadenzaVisita) : 'OK'}</div>
                  </div>
                </div>
                <div class="flex gap-8" style="align-items:center;" onclick="event.stopPropagation()">
                  ${sel ? renderConfBtn(g.idAtleta) : '<span class="badge badge-muted">ESCLUSO</span>'}
                </div>
              </div>`;
          }).join('')}

          ${c.fuoriQuotaDisponibili.length ? `
          <h3 class="card-title mt-12" style="color:var(--orange);">Fuori Quota Utilizzabili (${c.fuoriQuotaDisponibili.length})</h3>
          ${c.fuoriQuotaDisponibili.map((g) => {
            const sel = S.convSelezionati.has(g.idAtleta);
            return `
              <div class="f4-conv-card ${sel ? 'selected-conv' : ''}" data-f4-csel="${U.esc(g.idAtleta)}" style="cursor:pointer;">
                <div style="display:flex;align-items:center;gap:9px;min-width:0;">
                  ${sel ? UI_ICONS.checkOn : UI_ICONS.checkOff}
                  <div style="min-width:0;">
                    <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                      <strong>${U.esc(g.nomeCompleto)}</strong> <span class="f4-fq-tag">FQ</span>
                      ${renderAssBadge(g)}
                    </div>
                    <div class="muted" style="font-size:11px;">${U.esc(g.categoriaPrincipale)} · ${U.esc(g.motivoFuoriQuota)}</div>
                  </div>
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
              <h3 class="card-title f4-btn-ic" style="margin:0;justify-content:flex-start;">${UI_ICONS.cards}<span>Disciplinare (Ammoniti, Diffidati &amp; Squalificati)</span></h3>
              <div class="muted" style="font-size:11.5px;">Gli squalificati vengono esclusi automaticamente dai Convocabili</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="f4AddDiscBtn">+ Aggiungi / Aggiorna</button>
          </div>
          <div class="mt-12">
            ${(c.disciplinare || []).length === 0 ? '<div class="muted" style="font-size:12.5px;">Nessuna ammonizione o squalifica registrata.</div>' : c.disciplinare.map((d) => `
              <div class="f4-conv-card">
                <div>
                  <strong>${U.esc(d.nominativo)}</strong> <span class="badge badge-muted">${U.esc(d.tipoSoggetto)}</span>
                  <div class="muted" style="font-size:11.5px;">Amm: <strong>${d.ammonizioni}</strong> · Esp: <strong>${d.espulsioni}</strong> · Squalifica: <strong>${d.giornateSqualifica} gg</strong> ${d.noteComunicato ? '· ' + U.esc(d.noteComunicato) : ''}</div>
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

      body.querySelectorAll('[data-conv-st]').forEach((btn) => btn.addEventListener('click', (e) => {
        e.stopPropagation();
        cycleConvStato(btn.dataset.convSt);
        drawBody();
      }));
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
          let txt = `*CONVOCAZIONI ${S.convCat}* — ${U.fmtDataIta(S.convData)}\n`;
          if (avv) txt += `Gara: ${avv}\n`;
          if (campo) txt += `Campo: ${campo}\n`;
          txt += `Ritrovo: ${ritr} | Inizio: ${part}\n\n`;
          scelti.forEach((g, i) => { txt += `${i + 1}. ${g.nomeCompleto}${g.isFuoriQuota ? ' (FQ)' : ''}\n`; });
          txt += `\nConfermare presenza. Forza Arten Seren!`;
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

      U.$('f4BtnDistintaPdf').addEventListener('click', () => {
        const ids = Array.from(S.convSelezionati);
        if (!ids.length) { U.toast('Seleziona almeno un giocatore convocato.'); return; }
        const bodyHtml = `
          <div class="grid cols-2">
            <div><label class="label-sm">Avversario</label><input class="input input-sm" id="distAvv" placeholder="es. Pedavena Calcio"></div>
            <div><label class="label-sm">Luogo</label><select class="select select-sm" id="distLuogo"><option value="CASA">In Casa</option><option value="TRASFERTA">Fuori Casa</option></select></div>
            <div><label class="label-sm">Ora gara</label><input class="input input-sm" id="distOra" value="15:00"></div>
            <div><label class="label-sm">Campo</label><input class="input input-sm" id="distCampo" value="Stadio Rasai — Seren del Grappa"></div>
            <div style="grid-column:1/-1;"><label class="label-sm">Dirigente Accompagnatore</label><input class="input input-sm" id="distDir" placeholder="Nome e Cognome dirigente"></div>
          </div>`;
        const m = U.openModal({
          title: 'Genera Distinta Gara PDF',
          subtitle: `${ids.length} atleti convocati · ${S.convCat}`,
          bodyHtml,
          footerHtml: '<button type="button" class="btn btn-primary btn-sm" id="distGoBtn">Genera PDF</button>'
        });
        if (!m) return;
        U.$('distGoBtn').addEventListener('click', async () => {
          const btn = U.$('distGoBtn');
          btn.disabled = true; btn.textContent = 'Generazione PDF...';
          const r = await window.AS_API.callApi('campo4.generaDistintaPdf', {
            categoria: S.convCat,
            dataEvento: S.convData,
            avversario: U.$('distAvv').value.trim(),
            luogo: U.$('distLuogo').value,
            oraGara: U.$('distOra').value.trim(),
            campo: U.$('distCampo').value.trim(),
            dirigente: U.$('distDir').value.trim(),
            atletiIds: ids
          });
          btn.disabled = false; btn.textContent = 'Genera PDF';
          U.toast(r.ok ? r.message : r.error);
          if (r.ok && r.data) {
            m.close();
            const dPdf = r.data;
            const prevHtml = dPdf.htmlPreview
              ? `<div class="flex gap-8 mb-12" style="flex-wrap:wrap;">
                   <button type="button" class="btn btn-primary btn-sm" id="distPrintBtn">Stampa / Salva PDF</button>
                   ${dPdf.linkDrive ? `<a href="${U.esc(dPdf.linkDrive)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Apri PDF su Drive ↗</a>` : ''}
                 </div>
                 <iframe id="distPreviewFrame" style="width:100%;height:420px;border:1px solid var(--border);border-radius:10px;background:#fff;"></iframe>`
              : (dPdf.linkDrive
                  ? `<div class="alert alert-ok">Distinta salvata su Drive privato.</div><a href="${U.esc(dPdf.linkDrive)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm mt-8">Apri PDF su Drive ↗</a>`
                  : '<div class="alert alert-ok">Distinta generata.</div>');
            const pm = U.openModal({
              title: `Distinta Gara · ${S.convCat}`,
              subtitle: `${U.fmtDataIta(S.convData)} · ${dPdf.count || ids.length} atleti`,
              bodyHtml: prevHtml,
              wide: true
            });
            if (pm && dPdf.htmlPreview) {
              const fr = U.$('distPreviewFrame');
              if (fr) fr.srcdoc = dPdf.htmlPreview;
              const pBtn = U.$('distPrintBtn');
              if (pBtn) pBtn.addEventListener('click', () => {
                if (fr && fr.contentWindow) {
                  fr.contentWindow.focus();
                  fr.contentWindow.print();
                }
              });
            }
          }
        });
      });

      U.$('f4BtnMailConv').addEventListener('click', async () => {
        const to = await U.promptModal({
          title: 'Invia Report Convocabili',
          label: 'Email destinatario',
          defaultValue: (ctx.user && ctx.user.email) || '',
          inputType: 'email',
          confirmText: 'Invia Report'
        });
        if (!to || !to.trim()) return;
        const r = await window.AS_API.callApi('campo4.inviaMailConvocabili', { categoria: S.convCat, dataEvento: S.convData, tipoEvento: S.convTipo, email: to });
        U.toast(r.ok ? r.message : r.error);
      });

      U.$('f4AddDiscBtn').addEventListener('click', () => {
        const bodyHtml = `
          <div class="grid cols-2">
            <div style="grid-column:1/-1;"><label class="label-sm">Cognome e Nome *</label><input class="input input-sm" id="dNom" style="text-transform:uppercase;" placeholder="es. ROSSI MARIO"></div>
            <div><label class="label-sm">Tipo</label><select class="select select-sm" id="dTipo"><option value="GIOCATORE">Giocatore</option><option value="DIRIGENTE">Dirigente / Mister</option></select></div>
            <div><label class="label-sm">Stato</label><select class="select select-sm" id="dStato"><option value="DISPONIBILE">Disponibile</option><option value="DIFFIDATO">Diffidato</option><option value="NON_CONVOCABILE">Squalificato (Non convocabile)</option></select></div>
            <div><label class="label-sm">Ammonizioni</label><input type="number" min="0" class="input input-sm" id="dAmm" value="1"></div>
            <div><label class="label-sm">Giornate squalifica</label><input type="number" min="0" class="input input-sm" id="dSq" value="0"></div>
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
        if (!(await U.confirmModal({ title: 'Rimuovi Sanzione', message: 'Rimuovere questa voce disciplinare?', confirmText: 'Rimuovi', danger: true }))) return;
        const r = await window.AS_API.callApi('primaSquadra.deleteDisciplinare', { idSanzione: b.dataset.f4DelDisc });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { await loadConvocabili(); drawBody(); }
      }));
    }

    // =========================================================================
    // TAB 4: CAMPO CONDIVISO (CAT + RASAI/ARTEN + PRESET PARTITE + BARRA GIORNI + SLIDER 15 MIN)
    // =========================================================================
    function renderTabCampo(body) {
      const cd = S.campoDataObj || { prenotazioniGiorno: [], storicoPrenotazioni: [], richieste: [] };
      const isPassata = S.campoData < oggi;
      const startSel = timeToMin(S.campoOraInizio);
      const endSel = timeToMin(S.campoOraFine);
      const catsList = init.tutteCategorie && init.tutteCategorie.length ? init.tutteCategorie : init.mieCategorie;

      let blocksHtml = '';
      for (let b = 1; b <= 8; b++) {
        let cls = 'libero', lbl = 'LIBERO', sub = 'Settore ' + b;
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
            <span class="f4-blk-num">${b}</span>
            <div style="font-size:11.5px;font-weight:900;line-height:1.15;letter-spacing:.3px;">${U.esc(lbl)}</div>
            <div style="font-size:9.5px;font-weight:700;opacity:.92;">${U.esc(sub)}</div>
          </div>`;
      }

      const WD_IT = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
      let daysStripHtml = '';
      for (let offset = -2; offset <= 21; offset++) {
        const dIso = addDaysIso(oggi, offset);
        const dObj = new Date(dIso + 'T00:00:00');
        const wd = WD_IT[dObj.getDay()];
        const dn = dObj.getDate();
        const isAct = dIso === S.campoData;
        const isTod = dIso === oggi;
        daysStripHtml += `
          <button type="button" class="f4-day-card ${isAct ? 'active' : ''} ${isTod ? 'today' : ''}" data-f4-day="${dIso}">
            <span class="wd">${isTod ? 'Oggi' : wd}</span>
            <span class="dn">${dn}</span>
          </button>`;
      }

      const TL_START = 900, TL_END = 1320, TL_SPAN = TL_END - TL_START;
      const toPct = (m) => Math.max(0, Math.min(100, ((m - TL_START) / TL_SPAN) * 100));
      const clampedStart = Math.max(TL_START, Math.min(TL_END - 15, startSel));
      const clampedEnd = Math.max(clampedStart + 15, Math.min(TL_END, endSel));
      const selLeft = toPct(clampedStart);
      const selWidth = Math.max(3.5, toPct(clampedEnd) - selLeft);

      const tlRowsHtml = cd.prenotazioniGiorno.map((p) => {
        const l = toPct(timeToMin(p.oraInizio));
        const r = toPct(timeToMin(p.oraFine));
        const w = Math.max(6, r - l);
        return `
          <div class="f4-tl-row">
            <div class="f4-tl-bar ${p.tipoAttivita === 'PARTITA' ? 'partita' : ''}" style="left:${l.toFixed(1)}%;width:${w.toFixed(1)}%;" title="${U.esc(p.categoria)} (${p.oraInizio}-${p.oraFine}) · Settori ${p.blocchi.join(',')}">
              ${U.esc(p.categoria)} · #${p.blocchi.join(',')}
            </div>
          </div>`;
      }).join('');

      const GIORNI_LBL = [[1, 'Lun'], [2, 'Mar'], [3, 'Mer'], [4, 'Gio'], [5, 'Ven'], [6, 'Sab'], [0, 'Dom']];

      body.innerHTML = `
        <div class="card card-accent">
          <div>
            <label class="label-sm">Categoria interessata</label>
            <select class="select select-sm" id="f4CampoCat">
              ${catsList.map((c) => `<option value="${U.esc(c)}" ${S.campoCat === c ? 'selected' : ''}>${U.esc(c)}</option>`).join('')}
            </select>
          </div>

          <div class="f4-campo-toggle">
            <button type="button" class="f4-campo-opt ${S.campoId === 'RASAI' ? 'active' : ''}" data-f4-campoid="RASAI">${UI_ICONS.campo}<span>Campo Rasai</span></button>
            <button type="button" class="f4-campo-opt ${S.campoId === 'ARTEN' ? 'active' : ''}" data-f4-campoid="ARTEN">${UI_ICONS.campo}<span>Campo Arten</span></button>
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
              <button type="button" class="btn btn-secondary btn-sm" data-f4-qblk="1,2,3,4" data-f4-qtipo="PARTITA">Partita Pulcini</button>
              <button type="button" class="btn btn-secondary btn-sm" data-f4-qblk="1,2,3,4,5,6" data-f4-qtipo="PARTITA">Partita Esordienti</button>
              <button type="button" class="btn btn-secondary btn-sm" data-f4-qblk="1,2,3,4,5,6,7,8" data-f4-qtipo="PARTITA">Partita 1ª Sq.</button>
            </div>

            <div class="f4-pitch-wrap">
              <div class="f4-pitch-legend">
                <span>METÀ A (1–4)</span>
                <span style="color:#FFA347;">${U.esc(S.campoId)} · ${U.fmtDataIta(S.campoData)}</span>
                <span>METÀ B (5–8)</span>
              </div>
              <div class="f4-pitch-stage">
                <div class="f4-pitch-lines">
                  <div class="f4-line-mid"></div>
                  <div class="f4-line-circle"></div>
                  <div class="f4-line-spot"></div>
                  <div class="f4-box-a"></div>
                  <div class="f4-box-b"></div>
                </div>
                <div class="f4-pitch-grid">${blocksHtml}</div>
              </div>
            </div>

            <div class="f4-day-strip-wrap">
              <div class="f4-day-strip" id="f4DayStrip">${daysStripHtml}</div>
              <div class="f4-cal-pick" title="Scegli un'altra data">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                <input type="date" id="f4CampoData" value="${U.esc(S.campoData)}">
              </div>
            </div>

            <div class="f4-tl-wrap">
              <div class="f4-tl-head">
                <span class="muted" style="font-size:11px;font-weight:700;">Trascina inizio / fine (scatti 15 min)</span>
                <span class="f4-tl-time-pill" id="f4TlTimeLbl">${U.esc(S.campoOraInizio)} – ${U.esc(S.campoOraFine)}</span>
              </div>
              <div class="f4-tl-axis">
                <span>15</span><span>16</span><span>17</span><span>18</span><span>19</span><span>20</span><span>21</span><span>22</span>
              </div>
              <div class="f4-tl-slider" id="f4TlSlider">
                <div class="f4-tl-ticks"></div>
                <div class="f4-tl-range" id="f4TlRange" style="left:${selLeft.toFixed(2)}%;width:${selWidth.toFixed(2)}%;">
                  <div class="f4-tl-handle f4-tl-handle-l" data-drag="start" title="Sposta orario inizio"></div>
                  <div class="f4-tl-handle f4-tl-handle-r" data-drag="end" title="Sposta orario fine"></div>
                </div>
              </div>
              <div class="f4-tl-track">
                ${tlRowsHtml || '<div class="muted" style="font-size:11px;text-align:center;line-height:20px;">Nessun turno occupato tra le 15:00 e le 22:00</div>'}
              </div>
            </div>

            <div class="muted mt-8" style="font-size:12px;">
              Settori selezionati: <strong style="color:#FFA347;">${S.campoBlocchiSel.length ? '#' + S.campoBlocchiSel.slice().sort((a, b) => a - b).join(', #') : 'Nessuno'}</strong>
            </div>
          </div>

          <div class="f4-ric-box">
            <label class="flex between" style="align-items:center;cursor:pointer;">
              <span class="f4-btn-ic" style="font-size:12.5px;font-weight:800;color:#fff;">${UI_ICONS.repeat}<span>Ripeti ogni settimana</span></span>
              <input type="checkbox" id="f4RicChk" ${S.campoRicorrente ? 'checked' : ''} style="width:18px;height:18px;accent-color:#FF6A00;">
            </label>
            ${S.campoRicorrente ? `
            <div class="grid cols-2 mt-8">
              <div><label class="label-sm">Dal</label><input type="date" class="input input-sm" id="f4RicDa" value="${U.esc(S.campoRicDa)}"></div>
              <div><label class="label-sm">Al</label><input type="date" class="input input-sm" id="f4RicA" value="${U.esc(S.campoRicA)}"></div>
            </div>
            <div class="f4-days-row">
              ${GIORNI_LBL.map(([num, lbl]) => `<button type="button" class="f4-day-pill ${S.campoRicGiorni.includes(num) ? 'active' : ''}" data-f4-rday="${num}">${lbl}</button>`).join('')}
            </div>` : ''}
          </div>

          <button type="button" class="btn btn-primary mt-12" style="width:100%;" id="f4SavePrenBtn" ${isPassata ? 'disabled' : ''}>
            ${isPassata ? 'Data passata (sola lettura)' : (S.campoRicorrente ? 'Conferma Prenotazione Ricorrente' : 'Conferma Prenotazione Campo')}
          </button>
        </div>

        <div class="card mt-12">
          <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:6px;">
            <h3 class="card-title" style="margin:0;">Prenotazioni del ${U.fmtDataIta(S.campoData)}</h3>
            <div class="flex gap-8" style="flex-wrap:wrap;">
              ${cd.prenotazioniGiorno.length ? `<button type="button" class="btn btn-secondary btn-sm f4-btn-ic" id="f4WaCampoGiornoBtn" style="border-color:#25D366;color:#4ADE80;">${UI_ICONS.whatsapp}<span>Programma</span></button>` : ''}
              <button type="button" class="btn btn-secondary btn-sm f4-btn-ic" id="f4ReqSpazioBtn">${UI_ICONS.swap}<span>Chiedi spazio</span></button>
            </div>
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
                <strong class="f4-btn-ic" style="justify-content:flex-start;">${r.tipoRichiesta === 'AVVISO_PARTITA' ? UI_ICONS.warn : UI_ICONS.swap}<span>${r.tipoRichiesta === 'AVVISO_PARTITA' ? 'Avviso Partita' : 'Richiesta Spazio'} (${U.fmtDataIta(r.data)})</span></strong>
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

      const stripEl = U.$('f4DayStrip');
      const actDayBtn = stripEl && stripEl.querySelector('.f4-day-card.active');
      if (actDayBtn && stripEl) {
        stripEl.scrollLeft = Math.max(0, actDayBtn.offsetLeft - stripEl.clientWidth / 2 + actDayBtn.clientWidth / 2);
      }

      U.$('f4CampoCat').addEventListener('change', (e) => { S.campoCat = e.target.value; });
      body.querySelectorAll('[data-f4-campoid]').forEach((b) => b.addEventListener('click', async () => {
        if (S.campoId === b.dataset.f4Campoid) return;
        S.campoId = b.dataset.f4Campoid;
        await loadCampo();
        drawBody();
      }));
      U.$('f4CampoTipo').addEventListener('change', (e) => { S.campoTipo = e.target.value; });
      U.$('f4CampoNote').addEventListener('input', (e) => { S.campoNote = e.target.value; });

      body.querySelectorAll('[data-f4-day]').forEach((b) => b.addEventListener('click', async () => {
        S.campoData = b.dataset.f4Day;
        await loadCampo();
        drawBody();
      }));
      U.$('f4CampoData').addEventListener('change', async (e) => {
        S.campoData = e.target.value || oggi;
        await loadCampo();
        drawBody();
      });

      const sliderEl = U.$('f4TlSlider');
      const rangeEl = U.$('f4TlRange');
      const timeLblEl = U.$('f4TlTimeLbl');
      if (sliderEl && rangeEl) {
        let dragMode = null;
        let origStart = clampedStart;
        let origEnd = clampedEnd;
        let startX = 0;

        const snap15 = (m) => Math.round(m / 15) * 15;

        const onPointerDown = (e) => {
          const handle = e.target.closest('[data-drag]');
          if (handle) dragMode = handle.dataset.drag;
          else if (e.target.closest('#f4TlRange')) dragMode = 'move';
          else {
            const rect = sliderEl.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const dur = Math.max(30, clampedEnd - clampedStart);
            let ns = snap15(TL_START + ratio * TL_SPAN - dur / 2);
            ns = Math.max(TL_START, Math.min(TL_END - dur, ns));
            S.campoOraInizio = minToTime(ns);
            S.campoOraFine = minToTime(ns + dur);
            drawBody();
            return;
          }
          origStart = timeToMin(S.campoOraInizio);
          origEnd = timeToMin(S.campoOraFine);
          startX = e.clientX;
          sliderEl.setPointerCapture(e.pointerId);
          e.preventDefault();
        };

        const onPointerMove = (e) => {
          if (!dragMode) return;
          const rect = sliderEl.getBoundingClientRect();
          const deltaMin = snap15(((e.clientX - startX) / rect.width) * TL_SPAN);
          let ns = origStart, ne = origEnd;
          if (dragMode === 'start') {
            ns = Math.max(TL_START, Math.min(origEnd - 15, origStart + deltaMin));
          } else if (dragMode === 'end') {
            ne = Math.min(TL_END, Math.max(origStart + 15, origEnd + deltaMin));
          } else if (dragMode === 'move') {
            const dur = origEnd - origStart;
            ns = Math.max(TL_START, Math.min(TL_END - dur, origStart + deltaMin));
            ne = ns + dur;
          }
          S.campoOraInizio = minToTime(ns);
          S.campoOraFine = minToTime(ne);
          const l = toPct(ns);
          const w = Math.max(3.5, toPct(ne) - l);
          rangeEl.style.left = l.toFixed(2) + '%';
          rangeEl.style.width = w.toFixed(2) + '%';
          if (timeLblEl) timeLblEl.textContent = S.campoOraInizio + ' – ' + S.campoOraFine;
        };

        const onPointerUp = (e) => {
          if (!dragMode) return;
          dragMode = null;
          try { sliderEl.releasePointerCapture(e.pointerId); } catch (_) {}
          drawBody();
        };

        sliderEl.addEventListener('pointerdown', onPointerDown);
        sliderEl.addEventListener('pointermove', onPointerMove);
        sliderEl.addEventListener('pointerup', onPointerUp);
        sliderEl.addEventListener('pointercancel', onPointerUp);
      }

      body.querySelectorAll('[data-f4-qblk]').forEach((b) => b.addEventListener('click', () => {
        if (isPassata) return;
        S.campoBlocchiSel = b.dataset.f4Qblk.split(',').map(Number);
        if (b.dataset.f4Qtipo) S.campoTipo = b.dataset.f4Qtipo;
        drawBody();
      }));

      body.querySelectorAll('[data-f4-blk]').forEach((el) => el.addEventListener('click', () => {
        if (isPassata) return;
        const n = parseInt(el.dataset.f4Blk, 10);
        const idx = S.campoBlocchiSel.indexOf(n);
        if (idx >= 0) S.campoBlocchiSel.splice(idx, 1); else S.campoBlocchiSel.push(n);
        drawBody();
      }));

      U.$('f4RicChk').addEventListener('change', (e) => {
        S.campoRicorrente = e.target.checked;
        if (S.campoRicorrente) {
          S.campoRicDa = S.campoData;
          S.campoRicA = addDaysIso(S.campoData, 30);
        }
        drawBody();
      });
      if (S.campoRicorrente) {
        U.$('f4RicDa').addEventListener('change', (e) => { S.campoRicDa = e.target.value; });
        U.$('f4RicA').addEventListener('change', (e) => { S.campoRicA = e.target.value; });
        body.querySelectorAll('[data-f4-rday]').forEach((b) => b.addEventListener('click', () => {
          const n = parseInt(b.dataset.f4Rday, 10);
          const idx = S.campoRicGiorni.indexOf(n);
          if (idx >= 0) S.campoRicGiorni.splice(idx, 1); else S.campoRicGiorni.push(n);
          drawBody();
        }));
      }

      U.$('f4SavePrenBtn').addEventListener('click', async () => {
        if (!S.campoBlocchiSel.length) { U.toast('Seleziona almeno un settore del campo.'); return; }
        if (S.campoRicorrente && !S.campoRicGiorni.length) { U.toast('Seleziona almeno un giorno della settimana.'); return; }
        const btn = U.$('f4SavePrenBtn');
        btn.disabled = true; btn.textContent = 'Salvataggio...';
        const r = await window.AS_API.callApi('campo4.salvaPrenotazione', {
          data: S.campoData, campo: S.campoId, blocchi: S.campoBlocchiSel,
          oraInizio: S.campoOraInizio, oraFine: S.campoOraFine,
          tipoAttivita: S.campoTipo, categoria: S.campoCat, note: S.campoNote,
          ricorrente: S.campoRicorrente,
          dataDa: S.campoRicDa,
          dataA: S.campoRicA,
          giorniSettimana: S.campoRicGiorni
        });
        btn.disabled = false;
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { await loadCampo(); drawBody(); }
      });

      body.querySelectorAll('[data-f4-del-pren]').forEach((b) => b.addEventListener('click', async () => {
        if (!(await U.confirmModal({ title: 'Annulla Prenotazione', message: 'Annullare questa prenotazione campo?', confirmText: 'Annulla prenotazione', danger: true }))) return;
        const r = await window.AS_API.callApi('campo4.annullaPrenotazione', { idPrenotazione: b.dataset.f4DelPren });
        U.toast(r.ok ? r.message : r.error);
        if (r.ok) { await loadCampo(); drawBody(); }
      }));

      const btnWaG = U.$('f4WaCampoGiornoBtn');
      if (btnWaG) btnWaG.addEventListener('click', () => {
        let txt = `*PROGRAMMA CAMPO ${S.campoId} — ${U.fmtDataIta(S.campoData)}*\nASD Arten Seren Calcio\n\n`;
        cd.prenotazioniGiorno.forEach((p) => {
          txt += `• ${p.oraInizio}-${p.oraFine} · *${p.categoria}* (${p.tipoAttivita}) — Settori: ${p.blocchi.join(',')}${p.nomeMister ? ' [' + p.nomeMister + ']' : ''}\n`;
        });
        const url = 'https://wa.me/?text=' + encodeURIComponent(txt);
        if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '')) window.location.href = url;
        else window.open(url, '_blank', 'noopener');
      });

      U.$('f4ReqSpazioBtn').addEventListener('click', async () => {
        const msg = await U.promptModal({
          title: 'Richiedi Spazio Campo',
          label: 'Messaggio per i colleghi mister',
          placeholder: 'es. Mi servirebbero i settori 1-4 dalle 18:00 alle 19:00',
          confirmText: 'Invia Richiesta'
        });
        if (!msg || !msg.trim()) return;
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


    // =========================================================================
    // TAB 5: PARTITE — RISULTATI TEMPI/GOL, MINUTAGGIO, IMPEGNO & GRAFICI
    // =========================================================================
    function renderTabPartite(body) {
      const pData = S.partiteData || { partite: [], statsStagione: { giocate: 0, vinte: 0, pareggiate: 0, perse: 0, golFatti: 0, golSubiti: 0, giocatori: [] } };
      const catsList = init.tutteCategorie && init.tutteCategorie.length ? init.tutteCategorie : init.mieCategorie;
      const numTempi = S.partCat === 'PRIMA SQUADRA' ? 2 : 4;
      while (S.partTempi.length < numTempi) S.partTempi.push({ nostri: 0, avversario: 0 });

      const totNostri = S.partTempi.slice(0, numTempi).reduce((s, t) => s + (Number(t.nostri) || 0), 0);
      const totAvv = S.partTempi.slice(0, numTempi).reduce((s, t) => s + (Number(t.avversario) || 0), 0);
      let tvN = 0, tvA = 0;
      S.partTempi.slice(0, numTempi).forEach((t) => {
        const gn = Number(t.nostri) || 0, ga = Number(t.avversario) || 0;
        if (gn > ga) tvN++; else if (ga > gn) tvA++; else { tvN++; tvA++; }
      });

      const isCasa = S.partLuogo !== 'TRASFERTA';
      const leftTeam = isCasa ? 'ASD ARTEN SEREN' : (S.partAvversario || 'AVVERSARIO');
      const rightTeam = isCasa ? (S.partAvversario || 'AVVERSARIO') : 'ASD ARTEN SEREN';
      const leftScore = isCasa ? totNostri : totAvv;
      const rightScore = isCasa ? totAvv : totNostri;
      const leftTempi = isCasa ? tvN : tvA;
      const rightTempi = isCasa ? tvA : tvN;

      body.innerHTML = `
        <div class="subtabs">
          <button type="button" class="subtab ${S.partSubTab === 'nuova' ? 'active' : ''}" data-psub="nuova">${S.partEditId ? 'Modifica Partita' : '+ Nuova Partita'}</button>
          <button type="button" class="subtab ${S.partSubTab === 'storico' ? 'active' : ''}" data-psub="storico">Partite (${pData.partite.length})</button>
          <button type="button" class="subtab ${S.partSubTab === 'stagione' ? 'active' : ''}" data-psub="stagione">Grafici Stagione</button>
        </div>

        ${S.partSubTab === 'nuova' ? `
          <div class="card card-accent mt-8">
            <div class="f4-sb-card">
              <div class="f4-sb-row">
                <div class="f4-sb-team ${isCasa ? 'us' : ''}">${U.esc(leftTeam)}</div>
                <div class="f4-sb-score">${leftScore} – ${rightScore}</div>
                <div class="f4-sb-team ${!isCasa ? 'us' : ''}">${U.esc(rightTeam)}</div>
              </div>
              <div class="f4-sb-sub">
                ${U.esc(S.partCat)} · ${U.fmtDataIta(S.partData)} · ${isCasa ? 'IN CASA' : 'FUORI CASA'}
                ${numTempi === 4 ? ` · Tempi: <strong>${leftTempi} – ${rightTempi}</strong>` : ' (2 Tempi)'}
              </div>
            </div>

            <div class="grid cols-2 mt-12">
              <div>
                <label class="label-sm">Categoria</label>
                <select class="select select-sm" id="pCatSel">
                  ${catsList.map((c) => `<option value="${U.esc(c)}" ${S.partCat === c ? 'selected' : ''}>${U.esc(c)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="label-sm">Giorno partita</label>
                <input type="date" class="input input-sm" id="pDataInp" value="${U.esc(S.partData)}">
              </div>
            </div>

            <div class="mt-8">
              <label class="label-sm">Squadra avversaria *</label>
              <input class="input input-sm" id="pAvvInp" value="${U.esc(S.partAvversario)}" placeholder="es. Pedavena, Feltrese, Lentiai..." style="text-transform:uppercase;">
            </div>

            <div class="f4-campo-toggle mt-8">
              <button type="button" class="f4-campo-opt ${isCasa ? 'active' : ''}" data-pluogo="CASA">In Casa (Arten Seren 1ª)</button>
              <button type="button" class="f4-campo-opt ${!isCasa ? 'active' : ''}" data-pluogo="TRASFERTA">Fuori Casa (Arten Seren 2ª)</button>
            </div>
            ${!isCasa ? `
            <div class="mt-8" style="padding:10px;border-radius:10px;border:1px solid rgba(255,106,0,0.35);background:rgba(255,106,0,0.06);">
              <div style="font-size:11.5px;font-weight:800;color:#FFA347;margin-bottom:6px;">🚐 Logistica Trasferta &amp; Mezzi</div>
              <div class="grid cols-2">
                <div><label class="label-sm">Mezzo</label>
                  <select class="select select-sm" id="pMezzoSel">
                    <option value="PULMINO" ${S.partMezzo === 'PULMINO' ? 'selected' : ''}>Pulmino Societario</option>
                    <option value="AUTO_GENITORI" ${S.partMezzo === 'AUTO_GENITORI' ? 'selected' : ''}>Auto Genitori / Dirigenti</option>
                    <option value="MISTO" ${S.partMezzo === 'MISTO' ? 'selected' : ''}>Pulmino + Auto</option>
                  </select>
                </div>
                <div><label class="label-sm">Ora/Luogo ritrovo</label><input class="input input-sm" id="pRitrovoInp" value="${U.esc(S.partRitrovo)}" placeholder="es. 13:30 Rasai"></div>
                <div style="grid-column:1/-1;"><label class="label-sm">Autisti / Passaggi disponibili</label><input class="input input-sm" id="pPassaggiInp" value="${U.esc(S.partPassaggi)}" placeholder="es. Mario (4 posti), Luca (3 posti)..."></div>
              </div>
            </div>` : ''}

            <div class="mt-12">
              <label class="label-sm">Risultato per singolo tempo (${numTempi} tempi)</label>
              <div class="f4-tempi-grid">
                ${Array.from({ length: numTempi }, (_, i) => {
                  const t = S.partTempi[i] || { nostri: 0, avversario: 0 };
                  return `
                    <div class="f4-tempo-box">
                      <div style="font-size:11px;font-weight:800;color:#FFA347;">${i + 1}° TEMPO</div>
                      <div class="f4-tempo-inputs">
                        ${isCasa ? `
                          <input type="number" min="0" max="30" data-t-idx="${i}" data-t-side="nostri" value="${t.nostri}" title="Gol Arten Seren">
                          <span style="font-weight:900;color:#9BA1A6;">–</span>
                          <input type="number" min="0" max="30" data-t-idx="${i}" data-t-side="avversario" value="${t.avversario}" title="Gol Avversario">
                        ` : `
                          <input type="number" min="0" max="30" data-t-idx="${i}" data-t-side="avversario" value="${t.avversario}" title="Gol Avversario">
                          <span style="font-weight:900;color:#9BA1A6;">–</span>
                          <input type="number" min="0" max="30" data-t-idx="${i}" data-t-side="nostri" value="${t.nostri}" title="Gol Arten Seren">
                        `}
                      </div>
                    </div>`;
                }).join('')}
              </div>
            </div>
          </div>

          <div class="card mt-12">
            <div class="flex between" style="align-items:center;flex-wrap:wrap;gap:6px;">
              <h3 class="card-title" style="margin:0;">Convocati, Minutaggio (${numTempi} tempi) &amp; Impegno</h3>
              <span class="muted" style="font-size:11px;">FQ = Fuori Quota</span>
            </div>
            <div class="mt-8">
              ${S.partPool.length === 0 ? '<div class="muted" style="font-size:12.5px;">Nessun atleta convocabile per questa categoria.</div>' : S.partPool.map((g) => {
                const st = S.partConvMap[g.idAtleta] || { sel: false, minutiTempi: Array(numTempi).fill(0), impegno: 'NORMALE' };
                const totM = (st.minutiTempi || []).slice(0, numTempi).reduce((s, v) => s + (Number(v) || 0), 0);
                return `
                  <div class="f4-p-row ${st.sel ? 'sel' : ''}">
                    <div class="flex between" style="align-items:center;gap:8px;cursor:pointer;" data-p-toggle="${U.esc(g.idAtleta)}">
                      <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                        ${st.sel ? UI_ICONS.checkOn : UI_ICONS.checkOff}
                        <div style="min-width:0;">
                          <strong>${U.esc(g.nomeCompleto)}</strong>
                          ${g.isFuoriQuota ? ' <span class="f4-fq-tag">FQ</span>' : ''}
                        </div>
                      </div>
                      <span class="badge ${st.sel ? 'badge-orange' : 'badge-muted'}">${st.sel ? (totM + ' min') : 'NON CONV.'}</span>
                    </div>
                    ${st.sel ? `
                    <div class="f4-p-mins">
                      ${Array.from({ length: numTempi }, (_, i) => `
                        <label style="display:inline-flex;flex-direction:column;align-items:center;font-size:9.5px;color:#9BA1A6;font-weight:700;">
                          <span>${i + 1}°T</span>
                          <input type="number" min="0" max="60" class="f4-p-min-inp" data-pm-id="${U.esc(g.idAtleta)}" data-pm-t="${i}" value="${(st.minutiTempi && st.minutiTempi[i]) || 0}">
                        </label>
                      `).join('')}
                      <div class="f4-imp-grp" style="margin-left:auto;">
                        <button type="button" class="f4-imp-btn ${st.impegno === 'TOP' ? 'active' : ''}" data-imp-id="${U.esc(g.idAtleta)}" data-imp="TOP">TOP +</button>
                        <button type="button" class="f4-imp-btn ${st.impegno === 'NORMALE' ? 'active' : ''}" data-imp-id="${U.esc(g.idAtleta)}" data-imp="NORMALE">OK</button>
                        <button type="button" class="f4-imp-btn ${st.impegno === 'BASSO' ? 'active' : ''}" data-imp-id="${U.esc(g.idAtleta)}" data-imp="BASSO">MENO −</button>
                      </div>
                    </div>` : ''}
                  </div>`;
              }).join('')}
            </div>

            ${S.partNonDisp && S.partNonDisp.length ? `
            <div class="mt-12" style="padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);">
              <h4 class="card-title" style="color:var(--err);font-size:13px;margin-bottom:8px;">Non Convocabili (${S.partNonDisp.length})</h4>
              ${S.partNonDisp.map((g) => `
                <div class="f4-conv-card" style="border-color:rgba(239,68,68,0.35);background:rgba(239,68,68,0.08);">
                  <div style="min-width:0;">
                    <strong style="color:#FCA5A5;">${U.esc(g.nomeCompleto)}</strong>
                    ${g.tipoAtleta && g.tipoAtleta !== 'Rosa' ? ` <span class="badge badge-muted" style="font-size:9.5px;">${U.esc(g.tipoAtleta)}</span>` : ''}
                    <div style="font-size:11.5px;color:#F87171;">${U.esc(g.motivoNonDisponibile || 'Non disponibile')}</div>
                  </div>
                  <span class="badge badge-err">STOP</span>
                </div>`).join('')}
            </div>` : ''}

            <div class="grid cols-2 mt-12">
              <div><label class="label-sm">⚽ Marcatori &amp; Assist (es. Rossi 2, Bianchi)</label><input class="input input-sm" id="pMarcInp" value="${U.esc(S.partMarcatori)}" placeholder="es. ROSSI (2), VERDI"></div>
              <div><label class="label-sm">🟨🟥 Cartellini (es. ROSSI G, BIANCHI R → auto Disciplinare)</label><input class="input input-sm" id="pCartInp" value="${U.esc(S.partCartellini)}" placeholder="NOME G (giallo) o NOME R (rosso)"></div>
            </div>
            <div class="mt-8">
              <label class="label-sm">Note partita</label>
              <input class="input input-sm" id="pNoteInp" value="${U.esc(S.partNote)}" placeholder="es. Ottimo approccio, da migliorare ripartenze...">
            </div>

            <div class="flex gap-8 mt-12">
              <button type="button" class="btn btn-primary" style="flex:1;" id="pSaveBtn">${S.partEditId ? 'Aggiorna Partita' : 'Salva Partita & Statistiche'}</button>
              ${S.partEditId ? '<button type="button" class="btn btn-secondary" id="pCancelEditBtn">Annulla</button>' : ''}
            </div>
          </div>
        ` : S.partSubTab === 'storico' ? `
          <div class="card mt-8">
            <h3 class="card-title">Storico Partite (${pData.partite.length})</h3>
            ${pData.partite.length === 0 ? '<div class="muted">Nessuna partita registrata.</div>' : pData.partite.map((p) => {
              const casa = p.luogo !== 'TRASFERTA';
              const lT = casa ? 'ARTEN SEREN' : p.avversario;
              const rT = casa ? p.avversario : 'ARTEN SEREN';
              const lG = casa ? p.golNostriTot : p.golAvvTot;
              const rG = casa ? p.golAvvTot : p.golNostriTot;
              const lTm = casa ? p.tempiVintiNostri : p.tempiVintiAvv;
              const rTm = casa ? p.tempiVintiAvv : p.tempiVintiNostri;
              const isOpen = S.partDetailId === p.idPartita;
              const maxMinP = Math.max(1, ...(p.convocati || []).map((c) => Number(c.minutiTotali) || 0));
              return `
                <div class="row-item mt-8" style="display:block;">
                  <div class="flex between" style="align-items:center;gap:8px;flex-wrap:wrap;">
                    <div>
                      <span class="badge badge-orange">${U.fmtDataIta(p.data)}</span>
                      <span class="badge badge-muted" style="margin-left:4px;">${U.esc(p.categoria)}</span>
                      <div style="font-weight:900;font-size:13.5px;margin-top:4px;">
                        ${U.esc(lT)} <span style="color:#FF8A2B;">${lG} – ${rG}</span> ${U.esc(rT)}
                        ${p.numTempi === 4 ? `<span class="muted" style="font-size:11.5px;margin-left:6px;">(Tempi ${lTm}–${rTm})</span>` : ''}
                      </div>
                    </div>
                    <div class="flex gap-8">
                      <button type="button" class="btn btn-secondary btn-sm" data-p-det="${U.esc(p.idPartita)}">${isOpen ? 'Chiudi grafici' : 'Grafici'}</button>
                      <button type="button" class="btn btn-secondary btn-sm" data-p-edit="${U.esc(p.idPartita)}">Modifica</button>
                      <button type="button" class="btn btn-danger btn-sm" data-p-del="${U.esc(p.idPartita)}">✕</button>
                    </div>
                  </div>
                  ${isOpen ? `
                  <div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);">
                    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
                      ${(p.tempiPunteggi || []).map((t) => `<span class="badge badge-muted">${t.tempo}°T: ${casa ? t.nostri + '-' + t.avversario : t.avversario + '-' + t.nostri}</span>`).join('')}
                    </div>
                    <div style="font-size:11px;font-weight:800;color:#9BA1A6;margin-bottom:6px;">MINUTAGGIO &amp; IMPEGNO (Verde = TOP · Grigio = OK · Rosso = Meno)</div>
                    ${(p.convocati || []).slice().sort((a, b) => (b.minutiTotali || 0) - (a.minutiTotali || 0)).map((c) => {
                      const pct = Math.round(((c.minutiTotali || 0) / maxMinP) * 100);
                      const col = c.impegno === 'TOP' ? '#22C55E' : (c.impegno === 'BASSO' ? '#EF4444' : '#FF8A2B');
                      return `
                        <div class="f4-hbar-row">
                          <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;">${U.esc(c.nomeCompleto)}</span>
                          <div class="f4-hbar-track"><div class="f4-hbar-fill" style="width:${pct}%;background:${col};"></div></div>
                          <strong class="mono">${c.minutiTotali || 0}'</strong>
                        </div>`;
                    }).join('')}
                    ${p.note ? `<div class="muted mt-8" style="font-size:11.5px;">Note: "${U.esc(p.note)}"</div>` : ''}
                  </div>` : ''}
                </div>`;
            }).join('')}
          </div>
        ` : `
          <div class="grid kpi-grid mt-8">
            <div class="kpi"><div class="kpi-label">Partite</div><div class="kpi-val">${pData.statsStagione.giocate}</div></div>
            <div class="kpi"><div class="kpi-label">V / P / S</div><div class="kpi-val" style="font-size:17px;"><span style="color:var(--ok);">${pData.statsStagione.vinte}</span> / ${pData.statsStagione.pareggiate} / <span style="color:var(--err);">${pData.statsStagione.perse}</span></div></div>
            <div class="kpi"><div class="kpi-label">Gol Fatti</div><div class="kpi-val orange">${pData.statsStagione.golFatti}</div></div>
            <div class="kpi"><div class="kpi-label">Gol Subiti</div><div class="kpi-val">${pData.statsStagione.golSubiti}</div></div>
          </div>

          <div class="card mt-12">
            <h3 class="card-title">Minutaggio Totale Stagione &amp; Impegno</h3>
            ${(pData.statsStagione.giocatori || []).length === 0 ? '<div class="muted">Salva almeno una partita per vedere i grafici stagionali.</div>' : (() => {
              const maxStag = Math.max(1, ...pData.statsStagione.giocatori.map((g) => g.minutiTotali));
              return pData.statsStagione.giocatori.map((g) => {
                const pct = Math.round((g.minutiTotali / maxStag) * 100);
                return `
                  <div class="f4-hbar-row">
                    <div style="min-width:0;">
                      <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:800;">${U.esc(g.nome)}</div>
                      <div class="muted" style="font-size:9.5px;">${g.partite} gare · med ${g.mediaMinuti}' · <span style="color:#4ADE80;">+${g.topCount}</span>/<span style="color:#F87171;">−${g.bassoCount}</span></div>
                    </div>
                    <div class="f4-hbar-track"><div class="f4-hbar-fill" style="width:${pct}%;background:#FF6A00;"></div></div>
                    <strong class="mono">${g.minutiTotali}'</strong>
                  </div>`;
              }).join('');
            })()}
          </div>
        `}
      `;

      // Events subtabs
      body.querySelectorAll('[data-psub]').forEach((b) => b.addEventListener('click', () => {
        S.partSubTab = b.dataset.psub;
        drawBody();
      }));

      if (S.partSubTab === 'nuova') {
        U.$('pCatSel').addEventListener('change', async (e) => {
          S.partCat = e.target.value;
          await loadPartitaPool(false);
          drawBody();
        });
        U.$('pDataInp').addEventListener('change', async (e) => {
          S.partData = e.target.value || oggi;
          await loadPartitaPool(false);
          drawBody();
        });
        U.$('pAvvInp').addEventListener('input', (e) => {
          S.partAvversario = e.target.value.toUpperCase();
        });
        body.querySelectorAll('[data-pluogo]').forEach((b) => b.addEventListener('click', () => {
          S.partLuogo = b.dataset.pluogo;
          drawBody();
        }));
        body.querySelectorAll('[data-t-idx]').forEach((inp) => inp.addEventListener('change', () => {
          const i = parseInt(inp.dataset.tIdx, 10);
          const side = inp.dataset.tSide;
          if (!S.partTempi[i]) S.partTempi[i] = { nostri: 0, avversario: 0 };
          S.partTempi[i][side] = Math.max(0, parseInt(inp.value, 10) || 0);
          drawBody();
        }));
        body.querySelectorAll('[data-p-toggle]').forEach((el) => el.addEventListener('click', () => {
          const id = el.dataset.pToggle;
          if (!S.partConvMap[id]) S.partConvMap[id] = { sel: true, minutiTempi: Array(numTempi).fill(0), impegno: 'NORMALE' };
          else S.partConvMap[id].sel = !S.partConvMap[id].sel;
          drawBody();
        }));
        body.querySelectorAll('[data-pm-id]').forEach((inp) => inp.addEventListener('change', () => {
          const id = inp.dataset.pmId;
          const ti = parseInt(inp.dataset.pmT, 10);
          if (!S.partConvMap[id]) return;
          if (!Array.isArray(S.partConvMap[id].minutiTempi)) S.partConvMap[id].minutiTempi = Array(numTempi).fill(0);
          S.partConvMap[id].minutiTempi[ti] = Math.max(0, Math.min(60, parseInt(inp.value, 10) || 0));
          drawBody();
        }));
        body.querySelectorAll('[data-imp-id]').forEach((b) => b.addEventListener('click', () => {
          const id = b.dataset.impId;
          if (!S.partConvMap[id]) return;
          S.partConvMap[id].impegno = b.dataset.imp;
          drawBody();
        }));
        U.$('pNoteInp').addEventListener('input', (e) => { S.partNote = e.target.value; });
        U.$('pMarcInp').addEventListener('input', (e) => { S.partMarcatori = e.target.value; });
        U.$('pCartInp').addEventListener('input', (e) => { S.partCartellini = e.target.value; });
        const bMez = U.$('pMezzoSel'); if (bMez) bMez.addEventListener('change', (e) => { S.partMezzo = e.target.value; });
        const bRit = U.$('pRitrovoInp'); if (bRit) bRit.addEventListener('input', (e) => { S.partRitrovo = e.target.value; });
        const bPas = U.$('pPassaggiInp'); if (bPas) bPas.addEventListener('input', (e) => { S.partPassaggi = e.target.value; });

        const btnCanP = U.$('pCancelEditBtn');
        if (btnCanP) btnCanP.addEventListener('click', () => {
          S.partEditId = '';
          S.partAvversario = '';
          S.partNote = '';
          S.partTempi = [{ nostri: 0, avversario: 0 }, { nostri: 0, avversario: 0 }, { nostri: 0, avversario: 0 }, { nostri: 0, avversario: 0 }];
          drawBody();
        });

        U.$('pSaveBtn').addEventListener('click', async () => {
          if (!S.partAvversario.trim()) { U.toast('Inserisci il nome della squadra avversaria.'); return; }
          const convList = S.partPool
            .filter((g) => S.partConvMap[g.idAtleta] && S.partConvMap[g.idAtleta].sel)
            .map((g) => {
              const st = S.partConvMap[g.idAtleta];
              return {
                idAtleta: g.idAtleta,
                nomeCompleto: g.nomeCompleto,
                isFuoriQuota: Boolean(g.isFuoriQuota),
                minutiTempi: (st.minutiTempi || []).slice(0, numTempi),
                impegno: st.impegno || 'NORMALE'
              };
            });
          const btn = U.$('pSaveBtn');
          btn.disabled = true; btn.textContent = 'Salvataggio...';
          const r = await window.AS_API.callApi('campo4.salvaPartita', {
            idPartita: S.partEditId,
            categoria: S.partCat,
            data: S.partData,
            avversario: S.partAvversario.trim(),
            luogo: S.partLuogo,
            tempiPunteggi: S.partTempi.slice(0, numTempi),
            convocati: convList,
            cartellini: String(S.partCartellini || '').split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
              const isR = /(R|ROSSO)/i.test(s);
              const nome = s.replace(/(G|GIALLO|R|ROSSO)/gi, '').trim().toUpperCase();
              return { nome, tipo: isR ? 'ROSSO' : 'GIALLO' };
            }).filter((x) => x.nome),
            note: [
              (!isCasa && (S.partRitrovo || S.partPassaggi || S.partMezzo)) ? `[TRASFERTA: ${S.partMezzo}${S.partRitrovo ? ' | Ritrovo: ' + S.partRitrovo : ''}${S.partPassaggi ? ' | Passaggi: ' + S.partPassaggi : ''}]` : '',
              S.partMarcatori ? `[GOL: ${S.partMarcatori}]` : '',
              (S.partNote || '').replace(/\[(TRASFERTA|GOL):[^\]]*\]\s*/gi, '').trim()
            ].filter(Boolean).join(' ')
          });
          btn.disabled = false;
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) {
            S.partEditId = '';
            S.partAvversario = '';
            S.partNote = '';
            S.partTempi = [{ nostri: 0, avversario: 0 }, { nostri: 0, avversario: 0 }, { nostri: 0, avversario: 0 }, { nostri: 0, avversario: 0 }];
            await loadPartite();
            S.partSubTab = 'storico';
            drawBody();
          }
        });
      }

      if (S.partSubTab === 'storico') {
        body.querySelectorAll('[data-p-det]').forEach((b) => b.addEventListener('click', () => {
          S.partDetailId = S.partDetailId === b.dataset.pDet ? '' : b.dataset.pDet;
          drawBody();
        }));
        body.querySelectorAll('[data-p-edit]').forEach((b) => b.addEventListener('click', async () => {
          const p = pData.partite.find((x) => x.idPartita === b.dataset.pEdit);
          if (!p) return;
          S.partEditId = p.idPartita;
          S.partCat = p.categoria;
          S.partData = p.data;
          S.partAvversario = p.avversario;
          S.partLuogo = p.luogo;
          S.partNote = p.note || '';
          S.partTempi = (p.tempiPunteggi || []).map((t) => ({ nostri: t.nostri || 0, avversario: t.avversario || 0 }));
          await loadPartitaPool(false);
          // Applica convocati salvati
          Object.keys(S.partConvMap).forEach((k) => { S.partConvMap[k].sel = false; });
          (p.convocati || []).forEach((c) => {
            S.partConvMap[c.idAtleta] = {
              sel: true,
              minutiTempi: Array.isArray(c.minutiTempi) ? c.minutiTempi.slice() : [],
              impegno: c.impegno || 'NORMALE'
            };
          });
          S.partSubTab = 'nuova';
          drawBody();
        }));
        body.querySelectorAll('[data-p-del]').forEach((b) => b.addEventListener('click', async () => {
          if (!(await U.confirmModal({ title: 'Elimina Partita', message: 'Eliminare definitivamente questa partita e le relative statistiche?', confirmText: 'Elimina', danger: true }))) return;
          const r = await window.AS_API.callApi('campo4.eliminaPartita', { idPartita: b.dataset.pDel });
          U.toast(r.ok ? r.message : r.error);
          if (r.ok) { await loadPartite(); drawBody(); }
        }));
      }
    }

    await loadAppello(false);
    drawShell();
  }

  window.AS_FASE4 = { renderAreaCampo };
})();
