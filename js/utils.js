/**
 * Utility condivise Frontend PWA (ASD Arten Seren Calcio — Fase 2).
 * Include: formattazione date/valute, calcolo eta/minorenne, verifica fuori quota,
 * compressione immagini lato client (<canvas>) per upload mobile rapido e modali accessibili.
 */
(function () {
  function $(id) { return document.getElementById(id); }

  function esc(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function euro(n) {
    const v = Number(n || 0);
    return v.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  }

  function toast(msg, durationMs) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add('hidden'), durationMs || 3600);
  }

  function todayIsoLocal() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function fmtDataIta(iso) {
    if (!iso) return '—';
    const s = String(iso).slice(0, 10);
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? `${m[3]}/${m[2]}/${m[1]}` : s;
  }

  function calcEta(dataNascitaIso, refIso) {
    if (!dataNascitaIso || !/^\d{4}-\d{2}-\d{2}/.test(String(dataNascitaIso))) return null;
    const [y1, m1, d1] = String(dataNascitaIso).slice(0, 10).split('-').map(Number);
    const rif = (refIso && /^\d{4}-\d{2}-\d{2}/.test(refIso)) ? refIso.slice(0, 10) : todayIsoLocal();
    const [y2, m2, d2] = rif.split('-').map(Number);
    let age = y2 - y1;
    if (m2 < m1 || (m2 === m1 && d2 < d1)) age--;
    return age;
  }

  function isMinorenne(dataNascitaIso) {
    const eta = calcEta(dataNascitaIso);
    if (eta === null) return true;
    return eta < 18;
  }

  function findSuggestedCategory(dataNascitaIso, categorie) {
    if (!dataNascitaIso || !/^\d{4}/.test(String(dataNascitaIso))) return null;
    const anno = parseInt(String(dataNascitaIso).slice(0, 4), 10);
    return (categorie || []).find((c) => {
      const a1 = Number(c.annoDa || 0);
      const a2 = Number(c.annoA || 0);
      if (!a1 || !a2) return false;
      return anno >= Math.min(a1, a2) && anno <= Math.max(a1, a2);
    }) || null;
  }

  function checkFuoriQuotaClient(dataNascitaIso, sesso, categoria, categorie, regoleFq) {
    if (!dataNascitaIso || !categoria) return { ordinario: true, warning: false, text: '' };
    const anno = parseInt(String(dataNascitaIso).slice(0, 4), 10);
    const cat = String(categoria).toUpperCase();
    const cfg = (categorie || []).find((c) => c.categoria === cat);
    if (!cfg) return { ordinario: false, warning: true, text: 'Categoria non attiva nella stagione.' };
    const a1 = Number(cfg.annoDa || 0);
    const a2 = Number(cfg.annoA || 0);
    const minA = Math.min(a1, a2), maxA = Math.max(a1, a2);
    if (a1 && a2 && anno >= minA && anno <= maxA) {
      return { ordinario: true, warning: false, text: `Annata ordinaria per ${cat} (${minA}-${maxA}).` };
    }
    const r = (regoleFq || []).find((x) => String(x.categoria).toUpperCase() === cat);
    let text = `Annata ${anno} fuori fascia ordinaria (${minA}-${maxA}) per ${cat}.`;
    if (r) {
      if (r.annataAggiuntiva && String(r.annataAggiuntiva).includes(String(anno))) {
        text += ` Possibile annata aggiuntiva (${r.annataAggiuntiva})`;
        if (r.etaMinima) text += `, età min. ${r.etaMinima} anni`;
        if (r.numeroMassimo) text += `, max ${r.numeroMassimo} in lista`;
        text += '.';
      } else if (String(sesso).toUpperCase() === 'F' && r.derogaFemminile) {
        text += ` Verifica deroga femminile: ${r.derogaFemminile}.`;
      } else if (r.condizioniUtilizzo) {
        text += ` Regola: ${r.condizioniUtilizzo}`;
      }
      if (r.riferimentoUfficiale) text += ` [${r.riferimentoUfficiale}]`;
    }
    return { ordinario: false, warning: true, text };
  }

  function determinaStatoVisitaLocal(scadIso, giorniAlert) {
    if (!scadIso) return 'MANCANTE';
    const oggi = Date.parse(todayIsoLocal() + 'T00:00:00Z');
    const scad = Date.parse(String(scadIso).slice(0, 10) + 'T00:00:00Z');
    if (isNaN(scad)) return 'MANCANTE';
    const diff = Math.floor((scad - oggi) / 86400000);
    if (diff < 0) return 'SCADUTA';
    if (diff <= (giorniAlert || 30)) return 'IN_SCADENZA';
    return 'VALIDA';
  }

  function badgeVisitaHtml(stato, scadenzaIso) {
    const st = String(stato || 'MANCANTE').toUpperCase();
    const dStr = scadenzaIso ? ` · ${fmtDataIta(scadenzaIso)}` : '';
    if (st === 'VALIDA') return `<span class="badge badge-ok"><span class="dot dot-ok"></span>Valida${dStr}</span>`;
    if (st === 'IN_SCADENZA') return `<span class="badge badge-warn"><span class="dot dot-warn"></span>In scad.${dStr}</span>`;
    if (st === 'SCADUTA') return `<span class="badge badge-err"><span class="dot dot-err"></span>Scaduta${dStr}</span>`;
    return `<span class="badge badge-err"><span class="dot dot-err"></span>Assente</span>`;
  }

  function badgeTessHtml(stato) {
    const st = String(stato || '').toUpperCase();
    if (!st) return '<span class="badge badge-muted">Non iscritto</span>';
    if (st === 'TESSERATO' || st === 'ATTIVO') return '<span class="badge badge-ok">Tesserato</span>';
    if (st === 'IN_CORSO') return '<span class="badge badge-orange">In corso</span>';
    if (st === 'IN_ATTESA' || st === 'DA_TESSERARE') return '<span class="badge badge-warn">Da tesserare</span>';
    if (st === 'CESSATO' || st === 'RITIRATO') return '<span class="badge badge-err">Cessato</span>';
    if (st === 'ANNULLATO') return '<span class="badge badge-muted">Annullato</span>';
    return `<span class="badge badge-muted">${esc(st)}</span>`;
  }

  function docLabel(tipo) {
    const map = {
      MODULO_ISCRIZIONE_FIRMATO: 'Modulo iscrizione firmato',
      CERTIFICATO_MEDICO: 'Certificato medico',
      DOCUMENTO_IDENTITA: "Documento d'identità",
      MODULO_ISCRIZIONE_PDF: 'Modulo iscrizione PDF',
      ALTRO: 'Altro documento'
    };
    return map[String(tipo || '').toUpperCase()] || tipo || 'Documento';
  }

  function normalizePhoneWa(raw) {
    let digits = String(raw || '').replace(/[^\d+]/g, '');
    if (!digits) return '';
    if (digits.startsWith('+')) digits = digits.slice(1);
    else if (digits.startsWith('00')) digits = digits.slice(2);
    else if (digits.length >= 9 && digits.length <= 10 && digits.startsWith('3')) digits = '39' + digits;
    return digits;
  }

  function makeWhatsAppUrl(phone, text) {
    const num = normalizePhoneWa(phone);
    if (!num) return '';
    const q = text ? `?text=${encodeURIComponent(text)}` : '';
    return `https://wa.me/${num}${q}`;
  }

  function validateCodiceFiscaleHint(raw) {
    const cf = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!cf) return { ok: true, msg: '' };
    if (cf.length !== 16) return { ok: false, msg: `CF lungo ${cf.length} caratteri (attesi 16).` };
    if (!/^[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]$/.test(cf)) {
      return { ok: false, msg: 'Formato CF non standard (controlla eventuale omocodia o refusi).' };
    }
    return { ok: true, msg: 'Formato CF corretto (16 caratteri).' };
  }

  // ---- Compressione immagine lato client per upload veloci da smartphone ----
  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || '');
        const b64 = res.includes(',') ? res.split(',')[1] : res;
        resolve({ fileName: file.name, mimeType: file.type || 'application/octet-stream', base64Data: b64, sizeBytes: file.size });
      };
      reader.onerror = () => reject(new Error('Errore nella lettura del file.'));
      reader.readAsDataURL(file);
    });
  }

  function compressImageToBase64(file, maxWidth, quality) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        const limit = maxWidth || 1600;
        if (w > limit) {
          h = Math.round((h * limit) / w);
          w = limit;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', quality || 0.78);
        const b64 = dataUrl.split(',')[1];
        const approxBytes = Math.round((b64.length * 3) / 4);
        const cleanBase = String(file.name || 'foto').replace(/\.[a-zA-Z0-9]+$/, '');
        resolve({
          fileName: cleanBase + '.jpg',
          mimeType: 'image/jpeg',
          base64Data: b64,
          sizeBytes: approxBytes
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        fileToBase64(file).then(resolve).catch(reject);
      };
      img.src = url;
    });
  }

  async function prepareAttachmentFiles(fileList) {
    const files = Array.from(fileList || []);
    const out = [];
    for (const f of files) {
      const isImg = /^image\/(jpeg|jpg|png|webp)$/i.test(f.type);
      const isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
      if (!isImg && !isPdf) {
        throw new Error(`Formato non ammesso per "${f.name}". Usa PDF, JPG, PNG o WEBP.`);
      }
      if (isImg) {
        const comp = await compressImageToBase64(f, 1600, 0.78);
        if (comp.sizeBytes > 4 * 1024 * 1024) {
          throw new Error(`La foto "${f.name}" supera i 4 MB anche dopo compressione.`);
        }
        out.push(comp);
      } else {
        if (f.size > 4 * 1024 * 1024) {
          throw new Error(`Il PDF "${f.name}" supera i 4 MB. Comprimilo o carica il link Drive manuale.`);
        }
        out.push(await fileToBase64(f));
      }
    }
    return out;
  }

  // ---- Sistema Modale leggero e riutilizzabile (stack-safe) ----
  let activeModalCloseCb = null;

  function openModal(opts) {
    const root = $('modalRoot');
    if (!root) return null;
    activeModalCloseCb = opts.onClose || null;
    const wideCls = opts.wide ? 'modal-dialog-wide' : '';
    root.innerHTML = `
      <div class="modal-backdrop" id="modalBackdrop">
        <div class="modal-dialog ${wideCls}" role="dialog" aria-modal="true">
          <div class="modal-head">
            <div style="min-width:0;">
              <div class="modal-title">${esc(opts.title || '')}</div>
              ${opts.subtitle ? `<div class="modal-sub">${esc(opts.subtitle)}</div>` : ''}
            </div>
            <button type="button" class="modal-close" id="modalCloseBtn" aria-label="Chiudi">✕</button>
          </div>
          <div class="modal-body" id="modalBody">${opts.bodyHtml || ''}</div>
          ${opts.footerHtml ? `<div class="modal-foot" id="modalFoot">${opts.footerHtml}</div>` : ''}
        </div>
      </div>
    `;
    root.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    $('modalCloseBtn').addEventListener('click', closeModal);
    $('modalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop' && opts.closeOnBackdrop !== false) closeModal();
    });
    return {
      body: $('modalBody'),
      foot: $('modalFoot'),
      close: closeModal
    };
  }

  function closeModal() {
    const root = $('modalRoot');
    if (!root) return;
    root.classList.add('hidden');
    root.innerHTML = '';
    document.body.style.overflow = '';
    if (typeof activeModalCloseCb === 'function') {
      const cb = activeModalCloseCb;
      activeModalCloseCb = null;
      cb();
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('modalRoot') && !$('modalRoot').classList.contains('hidden')) {
      closeModal();
    }
  });

  // ---- Skeleton Loader + Dialoghi Stadium Night (sostituiscono confirm/prompt nativi) ----
  function injectProUxCss() {
    if (document.getElementById('asProUxCss')) return;
    const st = document.createElement('style');
    st.id = 'asProUxCss';
    st.textContent = `
      @keyframes asShimmer { 0% { background-position: -220% 0; } 100% { background-position: 220% 0; } }
      .as-skel-line {
        height: 13px; border-radius: 7px;
        background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,106,0,0.14) 50%, rgba(255,255,255,0.04) 75%);
        background-size: 220% 100%; animation: asShimmer 1.35s infinite linear;
      }
      .as-skel-card {
        padding: 14px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.07);
        background: rgba(255,255,255,0.025); display: grid; gap: 9px;
      }
      .as-dialog-backdrop {
        position: fixed; inset: 0; z-index: 1200;
        background: rgba(6, 8, 12, 0.78); backdrop-filter: blur(5px);
        display: flex; align-items: center; justify-content: center; padding: 16px;
      }
      .as-dialog-box {
        width: 100%; max-width: 420px; border-radius: 16px;
        background: #14171D; border: 1px solid rgba(255, 106, 0, 0.35);
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.65); overflow: hidden;
      }
      .as-dialog-head {
        padding: 14px 16px 10px; border-bottom: 1px solid rgba(255,255,255,0.07);
        font-size: 15px; font-weight: 800; color: #FFFFFF;
      }
      .as-dialog-body {
        padding: 14px 16px; font-size: 13px; color: #D1D5DB; line-height: 1.45; white-space: pre-line;
      }
      .as-dialog-foot {
        padding: 10px 16px 14px; display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap;
        border-top: 1px solid rgba(255,255,255,0.06);
      }
      .as-update-bar {
        position: fixed; left: 50%; bottom: 74px; transform: translateX(-50%); z-index: 1150;
        display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 999px;
        background: #14171D; border: 1.5px solid #FF6A00; color: #FFF;
        box-shadow: 0 10px 30px rgba(0,0,0,0.65), 0 0 18px rgba(255,106,0,0.28);
        font-size: 12.5px; font-weight: 700; max-width: calc(100vw - 24px);
      }
      @media (min-width: 900px) { .as-update-bar { bottom: 20px; } }
    `;
    document.head.appendChild(st);
  }

  function skeletonHtml(rows) {
    injectProUxCss();
    const n = Math.max(2, Math.min(8, Number(rows) || 4));
    let html = '<div class="grid" style="gap:10px;">';
    for (let i = 0; i < n; i++) {
      html += `
        <div class="as-skel-card">
          <div class="as-skel-line" style="width:${52 + (i % 3) * 14}%;height:15px;"></div>
          <div class="as-skel-line" style="width:${72 + (i % 2) * 15}%;height:11px;opacity:.7;"></div>
        </div>`;
    }
    html += '</div>';
    return html;
  }

  function confirmModal(opts) {
    injectProUxCss();
    const o = typeof opts === 'string' ? { message: opts } : (opts || {});
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = 'as-dialog-backdrop';
      wrap.innerHTML = `
        <div class="as-dialog-box" role="alertdialog" aria-modal="true">
          <div class="as-dialog-head">${esc(o.title || 'Conferma operazione')}</div>
          <div class="as-dialog-body">${esc(o.message || '')}</div>
          <div class="as-dialog-foot">
            <button type="button" class="btn btn-secondary btn-sm" data-dlg-no>${esc(o.cancelText || 'Annulla')}</button>
            <button type="button" class="btn ${o.danger ? 'btn-danger' : 'btn-primary'} btn-sm" data-dlg-ok>${esc(o.confirmText || 'Conferma')}</button>
          </div>
        </div>
      `;
      function finish(val) {
        document.removeEventListener('keydown', onKey);
        wrap.remove();
        resolve(val);
      }
      function onKey(e) {
        if (e.key === 'Escape') finish(false);
        else if (e.key === 'Enter') finish(true);
      }
      wrap.querySelector('[data-dlg-no]').addEventListener('click', () => finish(false));
      wrap.querySelector('[data-dlg-ok]').addEventListener('click', () => finish(true));
      wrap.addEventListener('click', (e) => { if (e.target === wrap) finish(false); });
      document.addEventListener('keydown', onKey);
      document.body.appendChild(wrap);
      wrap.querySelector('[data-dlg-ok]').focus();
    });
  }

  function promptModal(opts) {
    injectProUxCss();
    const o = typeof opts === 'string' ? { message: opts } : (opts || {});
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = 'as-dialog-backdrop';
      const inpType = o.inputType || 'text';
      wrap.innerHTML = `
        <div class="as-dialog-box" role="dialog" aria-modal="true">
          <div class="as-dialog-head">${esc(o.title || 'Inserisci valore')}</div>
          <div class="as-dialog-body">
            ${o.message ? `<div style="margin-bottom:10px;">${esc(o.message)}</div>` : ''}
            ${o.label ? `<label class="label-sm">${esc(o.label)}</label>` : ''}
            <input type="${esc(inpType)}" class="input input-sm" data-dlg-inp value="${esc(o.defaultValue !== undefined ? o.defaultValue : '')}" placeholder="${esc(o.placeholder || '')}" ${o.inputmode ? `inputmode="${esc(o.inputmode)}"` : ''}>
          </div>
          <div class="as-dialog-foot">
            <button type="button" class="btn btn-secondary btn-sm" data-dlg-no>${esc(o.cancelText || 'Annulla')}</button>
            <button type="button" class="btn ${o.danger ? 'btn-danger' : 'btn-primary'} btn-sm" data-dlg-ok>${esc(o.confirmText || 'Conferma')}</button>
          </div>
        </div>
      `;
      const inp = wrap.querySelector('[data-dlg-inp]');
      function finish(val) {
        document.removeEventListener('keydown', onKey);
        wrap.remove();
        resolve(val);
      }
      function onKey(e) {
        if (e.key === 'Escape') finish(null);
        else if (e.key === 'Enter') { e.preventDefault(); finish(inp.value); }
      }
      wrap.querySelector('[data-dlg-no]').addEventListener('click', () => finish(null));
      wrap.querySelector('[data-dlg-ok]').addEventListener('click', () => finish(inp.value));
      wrap.addEventListener('click', (e) => { if (e.target === wrap) finish(null); });
      document.addEventListener('keydown', onKey);
      document.body.appendChild(wrap);
      setTimeout(() => { inp.focus(); inp.select(); }, 30);
    });
  }

  function confirmCall(ev, nome, tel) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    const digits = String(tel || '').replace(/[^\d+]/g, '');
    if (!digits) return false;
    confirmModal({
      title: 'Avvia chiamata',
      message: `Vuoi chiamare ${nome || 'questo contatto'} (${tel})?`,
      confirmText: 'Chiama'
    }).then((ok) => {
      if (ok) window.location.href = 'tel:' + digits;
    });
    return false;
  }

  window.AS_UTILS = {
    $, esc, euro, toast, todayIsoLocal, fmtDataIta, calcEta, isMinorenne,
    findSuggestedCategory, checkFuoriQuotaClient, determinaStatoVisitaLocal,
    badgeVisitaHtml, badgeTessHtml, docLabel, makeWhatsAppUrl, validateCodiceFiscaleHint,
    prepareAttachmentFiles, openModal, closeModal,
    skeletonHtml, confirmModal, promptModal, confirmCall
  };
})();
