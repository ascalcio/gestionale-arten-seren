/**
 * Modulo UI v5.2 — Stadium Night + Neon Pulse Nav + Icone Premium Duotone
 * ASD Arten Seren Calcio — Restyling grafico non invasivo (drop-in)
 *
 * Funzionalità incluse:
 *  1. Tema "Stadium Night" con bagliore arancio stadio in testata e card rifinite
 *  2. Brand prominente "ASD ARTEN SEREN" + pillola "Stagione 2026/2027"
 *  3. Grafica neon dedicata per ogni sezione (es. calciatore + pallone neon in Atleti)
 *  4. Menu inferiore (Home, Atleti, Visite, Famiglie, Altro) con illuminazione "Neon Pulse"
 *  5. Set completo di icone SVG Duotone Premium per tutte le pagine e categorie
 *  6. 100% compatibile iPhone PWA (Dynamic Island / Safe Area), Android e Desktop
 */
(function () {
  'use strict';

  // ============================================================================
  // 1. SET ICONE PREMIUM DUOTONE (SVG) PER TUTTE LE PAGINE
  // ============================================================================
  const NAV_ICONS = {
    home: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5h-4.5v-6.5h-6v6.5H4.5A1.5 1.5 0 0 1 3 20v-9.5z" fill="currentColor" fill-opacity="0.14"/><path d="M9 21.5V15h6v6.5"/></svg>',
    atleti: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="7" r="3.2" fill="currentColor" fill-opacity="0.16"/><path d="M3.5 19.5c.4-3.3 2.8-5.3 6-5.3s5.6 2 6 5.3" fill="currentColor" fill-opacity="0.10"/><circle cx="17.5" cy="16.5" r="3.2" fill="currentColor" fill-opacity="0.18"/><path d="M17.5 13.3v1.3m2.8 1.2-1.2.4m.1 2.7-.9-1m-2.7.5.9-1m-1.8-1.9 1.2.4"/></svg>',
    visite: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.7-9-9.5C1.9 7.4 4.4 4.5 7.7 4.5c1.9 0 3.4 1 4.3 2.4.9-1.4 2.4-2.4 4.3-2.4 3.3 0 5.8 2.9 4.7 6.5-1.5 4.8-9 9.5-9 9.5z" fill="currentColor" fill-opacity="0.14"/><path d="M7.5 12h2l1.3-2.5 2.2 5 1.3-2.5h2.2"/></svg>',
    famiglie: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="7.5" r="2.7" fill="currentColor" fill-opacity="0.16"/><circle cx="16.5" cy="8.2" r="2.3" fill="currentColor" fill-opacity="0.16"/><path d="M3 19.5c.3-3 2.3-4.8 5-4.8s4.7 1.8 5 4.8" fill="currentColor" fill-opacity="0.10"/><path d="M14.5 19.5c.2-2.2 1.6-3.6 3.7-3.6 1.5 0 2.6.8 3.1 2.1"/></svg>',
    pagamenti: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="currentColor" fill-opacity="0.13"/><path d="M3 9.5h18"/><path d="M7.5 14.5h4.5"/><circle cx="16.5" cy="14.5" r="1.3" fill="currentColor"/></svg>',
    materiale: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 4.5 12 6.5l3.5-2 4.5 3-2 4-2-1v9.5H8V10.5l-2 1-2-4 4.5-3z" fill="currentColor" fill-opacity="0.14"/><path d="M12 6.5V11"/></svg>',
    economia: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><rect x="5" y="12" width="3.2" height="8" rx="1" fill="currentColor" fill-opacity="0.16"/><rect x="10.4" y="8" width="3.2" height="12" rx="1" fill="currentColor" fill-opacity="0.22"/><rect x="15.8" y="4.5" width="3.2" height="15.5" rx="1" fill="currentColor" fill-opacity="0.30"/></svg>',
    tesoreria: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9.5 12 4l8.5 5.5H3.5z" fill="currentColor" fill-opacity="0.16"/><path d="M5.5 9.5v8.5M10 9.5v8.5M14 9.5v8.5M18.5 9.5v8.5M3 18.5h18"/></svg>',
    allenamenti: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2" fill="currentColor" fill-opacity="0.12"/><path d="M12 4.5v15"/><circle cx="12" cy="12" r="2.6"/><path d="M3 9h2.5v6H3M21 9h-2.5v6H21"/></svg>',
    utenti: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6L12 3z" fill="currentColor" fill-opacity="0.14"/><circle cx="12" cy="10" r="2.2"/><path d="M8.5 15.8c.7-1.5 2-2.3 3.5-2.3s2.8.8 3.5 2.3"/></svg>',
    config: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3" fill="currentColor" fill-opacity="0.22"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    altro: '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.8" fill="currentColor" fill-opacity="0.16"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" fill="currentColor" fill-opacity="0.16"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" fill="currentColor" fill-opacity="0.16"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" fill="currentColor" fill-opacity="0.28"/></svg>'
  };

  // ============================================================================
  // 2. ILLUSTRAZIONI NEON DEDICATE PER OGNI SEZIONE (HEADER STADIUM NIGHT)
  // ============================================================================
  const SECTION_ARTS = {
    home: {
      label: 'Club & Dashboard',
      svg: `<svg viewBox="0 0 120 76" width="110" height="70" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="snGradHome" x1="20" y1="6" x2="100" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFA347"/><stop offset="100%" stop-color="#FF5500"/>
          </linearGradient>
        </defs>
        <!-- Scudo societario neon con pallone centrale -->
        <path d="M60 8 L90 19 V39 C90 54 76 64 60 69 C44 64 30 54 30 39 V19 L60 8 Z" stroke="url(#snGradHome)" stroke-width="2.3" fill="#FF6A00" fill-opacity="0.12" stroke-linejoin="round"/>
        <path d="M60 13.5 L84 22.5 V38.5 C84 50 73 58.5 60 63 C47 58.5 36 50 36 38.5 V22.5 L60 13.5 Z" stroke="#FF8A2B" stroke-width="1.1" opacity="0.5"/>
        <!-- Pallone da calcio nitido al centro dello scudo -->
        <circle cx="60" cy="37" r="12.5" stroke="#FFA347" stroke-width="2.1" fill="#FF6A00" fill-opacity="0.16"/>
        <path d="M60 29.8 L65.2 33.6 L63.2 39.8 H56.8 L54.8 33.6 L60 29.8 Z" stroke="#FFFFFF" stroke-width="1.4" fill="#FF6A00" fill-opacity="0.35"/>
        <path d="M60 29.8 V24.8 M65.2 33.6 L71 31.8 M63.2 39.8 L67.2 45.2 M56.8 39.8 L52.8 45.2 M54.8 33.6 L49 31.8" stroke="#FFB066" stroke-width="1.3" stroke-linecap="round"/>
      </svg>`
    },
    atleti: {
      label: 'Calciatore Neon',
      svg: `<svg viewBox="0 0 120 72" width="110" height="66" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="snGradAtl" x1="15" y1="6" x2="105" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFA347"/><stop offset="100%" stop-color="#FF5500"/>
          </linearGradient>
        </defs>
        <!-- Omino calciatore stilizzato neon in corsa con pallone -->
        <circle cx="52" cy="15" r="5.5" stroke="url(#snGradAtl)" stroke-width="2.2" fill="#FF6A00" fill-opacity="0.18"/>
        <path d="M49 23 L43 39 L56 45 L53 60" stroke="url(#snGradAtl)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M43 39 L31 53 L24 51" stroke="url(#snGradAtl)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M48 26 L34 31 L29 26" stroke="#FF9233" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M49 26 L65 31 L71 25" stroke="#FF9233" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Scia neon -->
        <path d="M14 42 H25 M10 48 H20" stroke="#FF6A00" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
        <!-- Pallone neon -->
        <circle cx="84" cy="52" r="9.5" stroke="#FF6A00" stroke-width="2.1" fill="#FF6A00" fill-opacity="0.16"/>
        <path d="M84 46.5l3.4 2.4-1.3 4h-4.2l-1.3-4 3.4-2.4z" stroke="#FFB066" stroke-width="1.3"/>
        <path d="M70 55 Q76 58 81 61" stroke="#FF6A00" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.65"/>
      </svg>`
    },
    visite: {
      label: 'Idoneità Medica',
      svg: `<svg viewBox="0 0 120 72" width="110" height="66" fill="none" aria-hidden="true">
        <path d="M60 60s-24-13.5-28.5-27.5C28 21.5 35.5 13 45.5 13c5.8 0 10.6 3 14.5 7.5C63.9 16 68.7 13 74.5 13c10 0 17.5 8.5 14 19.5C84 46.5 60 60 60 60z" stroke="#FF6A00" stroke-width="2" fill="#FF6A00" fill-opacity="0.12"/>
        <path d="M18 36 H42 L48 24 L56 47 L64 29 L69 36 H102" stroke="#FFA347" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    },
    famiglie: {
      label: 'Famiglie & Genitori',
      svg: `<svg viewBox="0 0 120 72" width="110" height="66" fill="none" aria-hidden="true">
        <circle cx="42" cy="24" r="6.5" stroke="#FF8A2B" stroke-width="2" fill="#FF6A00" fill-opacity="0.15"/>
        <circle cx="78" cy="24" r="6.5" stroke="#FF8A2B" stroke-width="2" fill="#FF6A00" fill-opacity="0.15"/>
        <circle cx="60" cy="32" r="5" stroke="#FFB066" stroke-width="2" fill="#FF6A00" fill-opacity="0.22"/>
        <path d="M26 56c1.5-10 7.5-15 16-15 5 0 8.8 1.8 11.2 5" stroke="#FF6A00" stroke-width="2" stroke-linecap="round"/>
        <path d="M94 56c-1.5-10-7.5-15-16-15-5 0-8.8 1.8-11.2 5" stroke="#FF6A00" stroke-width="2" stroke-linecap="round"/>
        <path d="M48 58c1.2-7.5 5.4-11.5 12-11.5s10.8 4 12 11.5" stroke="#FFA347" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`
    },
    pagamenti: {
      label: 'Quote & Ricevute',
      svg: `<svg viewBox="0 0 120 72" width="110" height="66" fill="none" aria-hidden="true">
        <rect x="24" y="14" width="72" height="44" rx="8" stroke="#FF6A00" stroke-width="2" fill="#FF6A00" fill-opacity="0.12"/>
        <path d="M24 27h72" stroke="#FF8A2B" stroke-width="2"/>
        <path d="M36 42h22M36 49h14" stroke="#FFB066" stroke-width="2" stroke-linecap="round"/>
        <circle cx="78" cy="44" r="7" stroke="#FF6A00" stroke-width="1.8" fill="#FF6A00" fill-opacity="0.2"/>
        <path d="M75 44l2 2 4-4" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    },
    materiale: {
      label: 'Kit & Materiale',
      svg: `<svg viewBox="0 0 120 72" width="110" height="66" fill="none" aria-hidden="true">
        <path d="M46 14 L60 21 L74 14 L92 25 L84 40 L76 36 V60 H44 V36 L36 40 L28 25 L46 14 Z" stroke="#FF6A00" stroke-width="2.1" stroke-linejoin="round" fill="#FF6A00" fill-opacity="0.14"/>
        <path d="M60 21 V36" stroke="#FFA347" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M52 46 H68" stroke="#FFB066" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    },
    economia: {
      label: 'Economia & Tesoreria',
      svg: `<svg viewBox="0 0 120 72" width="110" height="66" fill="none" aria-hidden="true">
        <path d="M20 58 H100" stroke="#FF6A00" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>
        <rect x="28" y="38" width="12" height="20" rx="3" stroke="#FF6A00" stroke-width="1.8" fill="#FF6A00" fill-opacity="0.14"/>
        <rect x="48" y="28" width="12" height="30" rx="3" stroke="#FF8A2B" stroke-width="1.8" fill="#FF6A00" fill-opacity="0.22"/>
        <rect x="68" y="18" width="12" height="40" rx="3" stroke="#FFA347" stroke-width="1.8" fill="#FF6A00" fill-opacity="0.30"/>
        <path d="M26 32 L50 22 L72 14 L92 10" stroke="#FFB066" stroke-width="2" stroke-linecap="round"/>
        <circle cx="92" cy="10" r="3.2" fill="#FF6A00"/>
      </svg>`
    },
    altro: {
      label: 'Area Tecnica & Config',
      svg: `<svg viewBox="0 0 120 72" width="110" height="66" fill="none" aria-hidden="true">
        <rect x="22" y="14" width="76" height="44" rx="7" stroke="#FF6A00" stroke-width="1.9" fill="#FF6A00" fill-opacity="0.10"/>
        <path d="M60 14 V58" stroke="#FF6A00" stroke-width="1.5" opacity="0.6"/>
        <circle cx="60" cy="36" r="9" stroke="#FF8A2B" stroke-width="1.6"/>
        <circle cx="40" cy="28" r="3" fill="#FFA347"/>
        <circle cx="80" cy="44" r="3" fill="#FFA347"/>
        <path d="M43 29 Q60 24 77 42" stroke="#FFB066" stroke-width="1.6" stroke-dasharray="3 3"/>
      </svg>`
    }
  };

  // Icone compatte per i badge/chip delle categorie calcistiche
  const CAT_ICON_SVG = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.1" style="vertical-align:-1.5px;margin-right:4px;opacity:.92;" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5l3 2.2-1.1 3.5h-3.8L9 9.7 12 7.5z"/></svg>';

  // ============================================================================
  // 3. CSS STADIUM NIGHT + NEON PULSE NAV
  // ============================================================================
  function injectStadiumNightCss() {
    if (document.getElementById('stadiumNightThemeCss')) return;
    const st = document.createElement('style');
    st.id = 'stadiumNightThemeCss';
    st.textContent = `
      /* --- STADIUM NIGHT: PALETTE & ATMOSFERA --- */
      body {
        background: radial-gradient(120% 55% at 50% -10%, rgba(255, 106, 0, 0.16) 0%, rgba(11, 13, 17, 0) 58%), #0B0D11 !important;
        background-attachment: fixed !important;
      }

      /* --- TOPBAR STADIUM NIGHT (PIÙ ALTA, CENTRATA E SENZA BADGE RUOLO) --- */
      .topbar, header.topbar {
        position: sticky !important;
        top: 0;
        z-index: 40;
        display: flex !important;
        align-items: center !important;
        background:
          radial-gradient(75% 140% at 90% 50%, rgba(255, 106, 0, 0.24) 0%, rgba(255, 106, 0, 0) 68%),
          linear-gradient(180deg, rgba(20, 23, 30, 0.97) 0%, rgba(13, 15, 20, 0.95) 100%) !important;
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border-bottom: 1px solid rgba(255, 106, 0, 0.30) !important;
        box-shadow: 0 8px 26px rgba(0, 0, 0, 0.48), 0 1px 0 rgba(255, 106, 0, 0.18) !important;
        padding: calc(env(safe-area-inset-top, 0px) + 15px) 118px 15px 16px !important;
        height: auto !important;
        min-height: calc(96px + env(safe-area-inset-top, 0px)) !important;
        overflow: hidden;
      }

      /* Striscia luminosa stadio in cima */
      .topbar::after, header.topbar::after {
        content: "";
        position: absolute;
        left: 0; right: 0; bottom: 0; height: 2px;
        background: linear-gradient(90deg, rgba(255,106,0,0) 0%, #FF6A00 35%, #FFA347 55%, rgba(255,106,0,0) 100%);
        opacity: 0.75;
        pointer-events: none;
      }

      /* Brand prominente "ASD ARTEN SEREN" */
      .sn-brand-row {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
        margin-bottom: 3px;
      }
      .sn-brand-name {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11.5px;
        font-weight: 900;
        letter-spacing: 1.3px;
        text-transform: uppercase;
        color: #FFFFFF;
        text-shadow: 0 0 12px rgba(255, 106, 0, 0.55);
      }
      .sn-brand-dot {
        width: 7px; height: 7px;
        border-radius: 50%;
        background: #FF6A00;
        box-shadow: 0 0 10px #FF6A00, 0 0 4px #FFA347;
        flex-shrink: 0;
      }
      .sn-season-pill {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.4px;
        color: #FFB066;
        background: rgba(255, 106, 0, 0.14);
        border: 1px solid rgba(255, 106, 0, 0.35);
        padding: 1.5px 7px;
        border-radius: 999px;
      }

      #topbarTitle {
        font-size: 23px !important;
        font-weight: 800 !important;
        letter-spacing: -0.3px;
        color: #FFFFFF !important;
        line-height: 1.18 !important;
        margin: 2px 0 !important;
      }
      #topbarSub, .topbar-sub {
        font-size: 12.5px !important;
        color: #A8B0BA !important;
        font-weight: 600 !important;
        letter-spacing: 0.3px;
      }

      /* Grafica neon di sezione nella topbar (grande e centrata a destra) */
      .sn-header-art {
        position: absolute;
        right: 12px;
        top: calc(50% + (env(safe-area-inset-top, 0px) / 2));
        transform: translateY(-50%);
        pointer-events: none;
        opacity: 0.94;
        filter: drop-shadow(0 0 12px rgba(255, 106, 0, 0.48));
        transition: opacity .25s ease, transform .25s ease;
        z-index: 1;
      }
      @media (max-width: 480px) {
        .sn-header-art {
          right: 8px;
          transform: translateY(-50%) scale(0.95);
          transform-origin: right center;
        }
      }

      /* Nasconde il badge ruolo (es. DIREZIONE) nella topbar per lasciare respiro all'icona neon */
      .topbar .badge, header.topbar .badge, .topbar .role-pill, header.topbar .role-pill, #topbarRole, #roleBadge {
        display: none !important;
      }

      /* --- CARD STADIUM NIGHT --- */
      .card {
        background: linear-gradient(180deg, rgba(24, 27, 34, 0.95) 0%, rgba(17, 19, 25, 0.96) 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.32);
      }
      .card.card-accent {
        border-color: rgba(255, 106, 0, 0.42) !important;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(255, 106, 0, 0.18);
      }
      .kpi {
        background: linear-gradient(160deg, rgba(25, 29, 37, 0.95) 0%, rgba(16, 18, 24, 0.96) 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
      }

      /* --- MENU INFERIORE MOBILE: ILLUMINAZIONE "NEON PULSE" --- */
      .bottom-nav, nav.bottom-nav, .mobile-nav, .tabbar {
        background: rgba(12, 14, 19, 0.94) !important;
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border-top: 1px solid rgba(255, 106, 0, 0.22) !important;
        box-shadow: 0 -8px 28px rgba(0, 0, 0, 0.55) !important;
        padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 4px) !important;
      }

      .bottom-nav button, .bottom-nav a,
      .mobile-nav button, .mobile-nav a,
      .tabbar button, .tabbar a {
        position: relative !important;
        transition: all .2s ease !important;
        border-radius: 12px !important;
        overflow: visible !important;
      }

      /* Stato attivo NEON PULSE */
      .bottom-nav button.active, .bottom-nav a.active,
      .bottom-nav button[aria-current="page"], .bottom-nav a[aria-current="page"],
      .mobile-nav button.active, .mobile-nav a.active,
      .tabbar button.active, .tabbar a.active {
        color: #FF7A1A !important;
        background: radial-gradient(90% 85% at 50% 50%, rgba(255, 106, 0, 0.24) 0%, rgba(255, 106, 0, 0.04) 100%) !important;
        box-shadow: inset 0 0 0 1px rgba(255, 106, 0, 0.38), 0 0 18px rgba(255, 106, 0, 0.26) !important;
      }

      /* Fascio neon superiore sull'elemento attivo */
      .bottom-nav button.active::before, .bottom-nav a.active::before,
      .bottom-nav button[aria-current="page"]::before, .bottom-nav a[aria-current="page"]::before,
      .mobile-nav button.active::before, .mobile-nav a.active::before,
      .tabbar button.active::before, .tabbar a.active::before {
        content: "";
        position: absolute;
        top: -2px;
        left: 22%;
        right: 22%;
        height: 3px;
        border-radius: 999px;
        background: #FF6A00;
        box-shadow: 0 0 10px #FF6A00, 0 0 18px #FF8A2B;
      }

      .bottom-nav .active svg, .mobile-nav .active svg, .tabbar .active svg {
        color: #FF7A1A !important;
        filter: drop-shadow(0 0 7px rgba(255, 106, 0, 0.85));
        transform: translateY(-1px) scale(1.06);
        transition: transform .2s ease, filter .2s ease;
      }

      /* --- SIDEBAR DESKTOP: ILLUMINAZIONE NEON PULSE --- */
      .sidebar button.active, .sidebar a.active,
      .nav-item.active {
        background: linear-gradient(90deg, rgba(255, 106, 0, 0.22) 0%, rgba(255, 106, 0, 0.05) 100%) !important;
        border-color: rgba(255, 106, 0, 0.48) !important;
        color: #FFFFFF !important;
        box-shadow: inset 3px 0 0 #FF6A00, 0 0 16px rgba(255, 106, 0, 0.16) !important;
      }
      .sidebar .active svg, .nav-item.active svg {
        color: #FF7A1A !important;
        filter: drop-shadow(0 0 6px rgba(255, 106, 0, 0.75));
      }

      /* Icone duotone nitide ovunque */
      .sn-nav-icon-wrap {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        line-height: 1;
      }
    `;
    document.head.appendChild(st);
  }

  // ============================================================================
  // 4. DETERMINA SEZIONE CORRENTE E AGGIORNA HEADER + BRAND + GRAFICA NEON
  // ============================================================================
  function detectSectionKey(titleText) {
    const t = String(titleText || '').toLowerCase();
    if (/atlet|iscriz|giocator|tesser/i.test(t)) return 'atleti';
    if (/visit|medic|certificat/i.test(t)) return 'visite';
    if (/famigl|genitor/i.test(t)) return 'famiglie';
    if (/pagament|ricevut|quote/i.test(t)) return 'pagamenti';
    if (/material|ordin|kit|abbigliament/i.test(t)) return 'materiale';
    if (/econom|tesorer|bilanc|analytic/i.test(t)) return 'economia';
    if (/allenament|camp|mister|utent|config|impost|audit|altro/i.test(t)) return 'altro';
    return 'home';
  }

  function detectNavKey(el) {
    const raw = (
      (el.dataset && (el.dataset.view || el.dataset.nav || el.dataset.route || el.dataset.page)) ||
      el.getAttribute('aria-label') ||
      el.textContent ||
      ''
    ).toLowerCase();

    if (/home|dash/i.test(raw)) return 'home';
    if (/atlet|iscriz|giocator/i.test(raw)) return 'atleti';
    if (/visit|medic/i.test(raw)) return 'visite';
    if (/famigl|genitor/i.test(raw)) return 'famiglie';
    if (/pagament|ricevut|quote/i.test(raw)) return 'pagamenti';
    if (/material|ordin|kit/i.test(raw)) return 'materiale';
    if (/tesorer/i.test(raw)) return 'tesoreria';
    if (/econom|analytic/i.test(raw)) return 'economia';
    if (/allenament|camp/i.test(raw)) return 'allenamenti';
    if (/utent|ruol|pin|audit/i.test(raw)) return 'utenti';
    if (/config|impost/i.test(raw)) return 'config';
    if (/altro|menu|more/i.test(raw)) return 'altro';
    return null;
  }


  // Sostituisce "Famiglie" con "Pagamenti" nel menu inferiore iniziale (Famiglie resta in Altro)
  function swapBottomNavFamiglieToPagamenti() {
    const bnav = document.querySelector('.bottom-nav, nav.bottom-nav, .mobile-nav, .tabbar');
    if (!bnav) return;
    const items = bnav.querySelectorAll('button, a');
    // Se "Pagamenti" è già presente nel menu inferiore (app.js v5.2.0), non toccare "Famiglie"
    const hasPag = Array.from(items).some((el) => /pagament/i.test(((el.dataset && (el.dataset.view || el.dataset.nav || el.dataset.route)) || el.textContent || '')));
    if (hasPag) return;
    items.forEach((el) => {
      if (el.dataset.snSwappedPag) return;
      const raw = ((el.dataset && (el.dataset.view || el.dataset.nav || el.dataset.route)) || el.textContent || '').toLowerCase();
      if (/famigl|genitor/i.test(raw)) {
        el.dataset.snSwappedPag = '1';
        if (el.dataset.view) el.dataset.view = 'pagamenti';
        if (el.dataset.nav) el.dataset.nav = 'pagamenti';
        if (el.dataset.route) el.dataset.route = 'pagamenti';
        el.setAttribute('aria-label', 'Pagamenti');
        // Aggiorna testo etichetta mantenendo la struttura
        const labelEl = el.querySelector('span:last-child, .label, .nav-label');
        if (labelEl && /famigl|genitor/i.test(labelEl.textContent || '')) {
          labelEl.textContent = 'Pagamenti';
        } else {
          el.childNodes.forEach((n) => {
            if (n.nodeType === 3 && /famigl|genitor/i.test(n.textContent || '')) {
              n.textContent = 'Pagamenti';
            }
          });
        }
        delete el.dataset.snIconApplied;
      }
    });
  }

  function upgradeTopbar() {
    const topbar = document.querySelector('.topbar, header.topbar');
    const titleEl = document.getElementById('topbarTitle');
    if (!topbar || !titleEl) return;

    // 1. Inserisci/aggiorna la riga brand "ASD ARTEN SEREN" sopra il titolo di pagina
    const titleParent = titleEl.parentElement;
    if (titleParent) {
      const subEl = titleParent.querySelector('#topbarMeta, .topbar-meta, #topbarSub, .topbar-sub, .muted');
      let stagioneText = 'Stagione 2026/2027';

      // Pulisce SEMPRE l'eventuale "Stagione 20XX/20XX ·" ripetuto dal sottotitolo
      if (subEl) {
        const rawSub = subEl.textContent || '';
        const m = rawSub.match(/Stagione\s+20\d{2}\s*\/\s*20\d{2}/i);
        if (m) {
          stagioneText = m[0];
          const cleanedSub = rawSub
            .replace(/Stagione\s+20\d{2}\s*\/\s*20\d{2}/gi, '')
            .replace(/^[\s·\-•|]+/, '')
            .replace(/[\s·\-•|]+$/, '')
            .trim();
          if (subEl.textContent !== cleanedSub) subEl.textContent = cleanedSub;
        }
      }

      let brandRow = titleParent.querySelector('.sn-brand-row');
      if (!brandRow) {
        brandRow = document.createElement('div');
        brandRow.className = 'sn-brand-row';
        brandRow.innerHTML = `
          <span class="sn-brand-name"><span class="sn-brand-dot"></span>ASD ARTEN SEREN</span>
          <span class="sn-season-pill">${stagioneText}</span>
        `;
        titleParent.insertBefore(brandRow, titleEl);
      } else {
        const pill = brandRow.querySelector('.sn-season-pill');
        if (pill && stagioneText && pill.textContent !== stagioneText) {
          pill.textContent = stagioneText;
        }
      }
    }

    // 2. Aggiorna la grafica neon in base alla pagina attiva
    const key = detectSectionKey(titleEl.textContent);
    let artBox = topbar.querySelector('.sn-header-art');
    if (!artBox) {
      artBox = document.createElement('div');
      artBox.className = 'sn-header-art';
      topbar.appendChild(artBox);
    }
    if (artBox.dataset.sectionKey !== key) {
      artBox.dataset.sectionKey = key;
      const art = SECTION_ARTS[key] || SECTION_ARTS.home;
      artBox.innerHTML = art.svg;
    }
  }

  // ============================================================================
  // 5. AGGIORNA TUTTE LE ICONE DI NAVIGAZIONE (BOTTOM NAV, SIDEBAR, MENU ALTRO)
  // ============================================================================
  function upgradeNavIcons() {
    const navItems = document.querySelectorAll(
      '.bottom-nav button, .bottom-nav a, .mobile-nav button, .mobile-nav a, .tabbar button, .tabbar a, .sidebar button, .sidebar a, .nav-item, [data-view]'
    );

    navItems.forEach((el) => {
      // Evita di toccare pulsanti primari/secondari dentro le card (salvo le voci menu)
      if (el.closest('#dashPrimaSquadraWrap') || el.closest('.modal')) return;
      if (el.classList.contains('btn') && !el.closest('.sidebar') && !el.closest('.bottom-nav') && !el.closest('.mobile-nav')) return;

      const key = detectNavKey(el);
      if (!key || !NAV_ICONS[key]) return;
      if (el.dataset.snIconApplied === key) return;

      const oldSvg = el.querySelector('svg');
      if (oldSvg) {
        const span = document.createElement('span');
        span.className = 'sn-nav-icon-wrap';
        span.innerHTML = NAV_ICONS[key];
        oldSvg.replaceWith(span.firstElementChild);
        el.dataset.snIconApplied = key;
      } else {
        // Se il bottone ha solo testo/emoji (es. voci dentro menu Altro), anteponi l'icona premium
        const iconSpan = el.querySelector('.nav-icon, .icon');
        if (iconSpan) {
          iconSpan.innerHTML = NAV_ICONS[key];
          el.dataset.snIconApplied = key;
        }
      }
    });
  }

  // ============================================================================
  // 6. ICONE PREMIUM SUI BADGE/CHIP DELLE CATEGORIE CALCISTICHE
  // ============================================================================
  const CAT_PATTERN = /^(BABY SCHOOL|PICCOLI AMICI|PRIMI CALCI|PULCINI|ESORDIENTI|GIOVANISSIMI|ALLIEVI|JUNIORES|PRIMA SQUADRA)/i;

  function upgradeCategoryBadges() {
    const nodes = document.querySelectorAll('#viewRoot .badge-orange, #viewRoot .chip[data-f-cat]');
    nodes.forEach((el) => {
      if (el.dataset.snCatIcon) return;
      const txt = (el.textContent || '').trim();
      if (CAT_PATTERN.test(txt)) {
        el.insertAdjacentHTML('afterbegin', CAT_ICON_SVG);
        el.dataset.snCatIcon = '1';
      }
    });
  }

  // ============================================================================
  // 7. AVVIO & OSSERVATORE LEGGERO
  // ============================================================================
  let rafPending = false;
  function applyAll() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      swapBottomNavFamiglieToPagamenti();
      upgradeTopbar();
      upgradeNavIcons();
      upgradeCategoryBadges();
    });
  }

  function init() {
    injectStadiumNightCss();
    applyAll();

    const obs = new MutationObserver(applyAll);
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    setTimeout(applyAll, 500);
    setTimeout(applyAll, 1400);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
