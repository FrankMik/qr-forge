// ============================================================
// print.js — PDF / Druck-Logik
// Zwei Modi:
//   'minimal' → nur QR-Code + kurze Beschriftung
//   'poster'  → QR + Titel + Inhalt-Box + Anleitung
// ============================================================

import { buildContent } from './content.js';

/**
 * Initialisiert den PDF-Button und das Dropdown.
 * @param {() => string} getActiveTab
 */
export function initPrint(getActiveTab) {
  const btn      = document.getElementById('dl-pdf');
  const dropdown = document.getElementById('pdf-layout-select');

  if (!btn || !dropdown) return;

  btn.addEventListener('click', () => {
    const mode      = dropdown.value;          // 'minimal' | 'poster'
    const activeTab = getActiveTab();
    const content   = buildContent(activeTab);

    triggerPrint(mode, activeTab, content);
  });
}

// ── CORE ──────────────────────────────────────────────────

/**
 * Baut den Print-Wrapper, setzt Body-Klasse, druckt, räumt auf.
 * @param {'minimal'|'poster'} mode
 * @param {string} activeTab
 * @param {string} content
 */
function triggerPrint(mode, activeTab, content) {
  // Alten Wrapper entfernen falls vorhanden
  removePrintWrapper();

  // Print-Wrapper ins DOM einfügen
  const wrapper = buildPrintWrapper(mode, activeTab, content);
  const canvasWrapper = document.querySelector('.qr-canvas-wrapper');
  canvasWrapper.insertAdjacentElement('afterend', wrapper);

  // Body-Klasse setzen → aktiviert das richtige @media print Layout
  document.body.classList.remove('print-minimal', 'print-poster');
  document.body.classList.add(`print-${mode}`);

  // Kurze Verzögerung → DOM muss gerendert sein bevor print() aufgerufen wird
  requestAnimationFrame(() => {
    window.print();

    // Nach dem Drucken aufräumen
    setTimeout(() => {
      removePrintWrapper();
      document.body.classList.remove('print-minimal', 'print-poster');
    }, 500);
  });
}

// ── DOM BUILDER ───────────────────────────────────────────

/**
 * Erstellt den Print-Wrapper mit allen nötigen Elementen.
 * @param {'minimal'|'poster'} mode
 * @param {string} activeTab
 * @param {string} content
 * @returns {HTMLElement}
 */
function buildPrintWrapper(mode, activeTab, content) {
  const wrapper = document.createElement('div');
  wrapper.className = 'print-wrapper';
  wrapper.id = 'print-wrapper';

  if (mode === 'minimal') {
    wrapper.innerHTML = `
      <p class="print-caption">${escapeHtml(formatCaption(activeTab, content))}</p>
    `;
  } else {
    // Poster-Modus: Titel + Inhalt-Box + Anleitung
    wrapper.innerHTML = `
      <h2 class="print-title">${getPosterTitle(activeTab)}</h2>
      ${buildContentBox(activeTab, content)}
      <p class="print-instructions">${getInstructions(activeTab)}</p>
    `;
  }

  return wrapper;
}

/**
 * Baut die Inhalt-Box für den Poster-Modus.
 * @param {string} activeTab
 * @param {string} content
 * @returns {string} HTML-String
 */
function buildContentBox(activeTab, content) {
  const fields = getContentFields(activeTab, content);
  if (!fields.length) return '';

  const rows = fields
    .map(f => `
      <div class="cb-row">
        <div class="cb-label">${escapeHtml(f.label)}</div>
        <div class="cb-value">${escapeHtml(f.value)}</div>
      </div>
    `)
    .join('');

  return `<div class="print-content-box">${rows}</div>`;
}

// ── CONTENT HELPERS ───────────────────────────────────────

/**
 * Gibt lesbare Felder pro Tab zurück.
 * @param {string} activeTab
 * @param {string} content
 * @returns {{ label: string, value: string }[]}
 */
function getContentFields(activeTab, content) {
  switch (activeTab) {
    case 'url':
      return [{ label: 'Link', value: content }];

    case 'text':
      return [{ label: 'Text', value: content }];

    case 'wifi': {
      const ssid = document.getElementById('wifi-ssid').value;
      const pass = document.getElementById('wifi-pass').value;
      const sec  = document.getElementById('wifi-sec').value;
      return [
        { label: 'Netzwerk',    value: ssid || '–' },
        { label: 'Passwort',    value: pass || '–' },
        { label: 'Sicherheit',  value: sec  || 'Offen' },
      ];
    }

    case 'vcard': {
      const name  = document.getElementById('vc-name').value;
      const phone = document.getElementById('vc-phone').value;
      const email = document.getElementById('vc-email').value;
      const web   = document.getElementById('vc-web').value;
      return [
        name  ? { label: 'Name',    value: name  } : null,
        phone ? { label: 'Telefon', value: phone } : null,
        email ? { label: 'E-Mail',  value: email } : null,
        web   ? { label: 'Web',     value: web   } : null,
      ].filter(Boolean);
    }

    case 'sms': {
      const tel = document.getElementById('sms-tel').value;
      const msg = document.getElementById('sms-msg').value;
      return [
        { label: 'Nummer',    value: tel || '–' },
        msg ? { label: 'Nachricht', value: msg } : null,
      ].filter(Boolean);
    }

    default:
      return [];
  }
}

/**
 * Gibt den Poster-Titel je nach Tab zurück.
 * @param {string} activeTab
 * @returns {string}
 */
function getPosterTitle(activeTab) {
  const titles = {
    url:   'QR Code',
    text:  'QR Code',
    wifi:  'WLAN-Zugang',
    vcard: 'Kontakt',
    sms:   'SMS senden',
  };
  return titles[activeTab] || 'QR Code';
}

/**
 * Gibt eine kurze Anleitung je nach Tab zurück.
 * @param {string} activeTab
 * @returns {string}
 */
function getInstructions(activeTab) {
  const instructions = {
    url:   'Kamera-App öffnen und QR-Code scannen, um den Link zu öffnen.',
    text:  'Kamera-App öffnen und QR-Code scannen, um den Text zu lesen.',
    wifi:  'Kamera-App öffnen und QR-Code scannen, um sich automatisch mit dem WLAN zu verbinden.',
    vcard: 'Kamera-App öffnen und QR-Code scannen, um den Kontakt zu speichern.',
    sms:   'Kamera-App öffnen und QR-Code scannen, um eine SMS zu senden.',
  };
  return instructions[activeTab] || 'Kamera-App öffnen und QR-Code scannen.';
}

/**
 * Gibt eine kurze Beschriftung für den Minimal-Modus zurück.
 * @param {string} activeTab
 * @param {string} content
 * @returns {string}
 */
function formatCaption(activeTab, content) {
  if (activeTab === 'wifi') {
    const ssid = document.getElementById('wifi-ssid').value;
    return ssid ? `WLAN: ${ssid}` : 'WLAN-QR-Code';
  }
  if (activeTab === 'vcard') {
    const name = document.getElementById('vc-name').value;
    return name ? `Kontakt: ${name}` : 'vCard';
  }
  return content.length > 60 ? content.slice(0, 60) + '…' : content;
}

// ── UTILS ─────────────────────────────────────────────────

function removePrintWrapper() {
  document.getElementById('print-wrapper')?.remove();
}

/**
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
