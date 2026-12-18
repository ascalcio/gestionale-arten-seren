/**
 * Configurazione endpoint Frontend PWA.
 * Dopo il deploy di Google Apps Script (Distribuisci > Nuova distribuzione > App web),
 * incolla qui l'URL che finisce con /exec.
 *
 * Finche API_URL rimane vuoto, la PWA mostra un'anteprima locale interattiva dei 3 ruoli
 * (con soli dati fittizi dimostrativi) cosi puoi testare subito grafica e flussi sul telefono.
 * Appena inserisci l'URL reale /exec, la modalita anteprima si disattiva automaticamente.
 */
window.APP_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbzCKjtyJJDFvL5VgrCHVqT16lFePvptjmWaeOM2-hg_tZeN5AsoU4SQk5R5CcYJsqsN/exec',
  APP_VERSION: '2.0.0-fase1',
  SOCIETA_NOME: 'ASD ARTEN SEREN CALCIO',
  STAGIONE_DEFAULT: '2026/2027'
};
