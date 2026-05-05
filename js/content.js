// ============================================================
// content.js — QR-Inhalt aus den Formularfeldern zusammenbauen
// ============================================================

/**
 * Gibt den aktuellen QR-Inhalt basierend auf dem aktiven Tab zurück.
 * @param {string} activeTab
 * @returns {string}
 */
export function buildContent(activeTab) {
  switch (activeTab) {
    case 'url':   return buildUrl();
    case 'text':  return buildText();
    case 'wifi':  return buildWifi();
    case 'vcard': return buildVCard();
    case 'sms':   return buildSms();
    default:      return '';
  }
}

// ── BUILDER FUNCTIONS ──────────────────────────────────────

function buildUrl() {
  const val = document.getElementById('input-url').value.trim();
  return val || 'https://github.com';
}

function buildText() {
  const val = document.getElementById('input-text').value.trim();
  return val || 'QR Forge';
}

function buildWifi() {
  const ssid = document.getElementById('wifi-ssid').value.trim();
  const pass  = document.getElementById('wifi-pass').value.trim();
  const sec   = document.getElementById('wifi-sec').value;

  if (!ssid) return 'WIFI:T:WPA;S:MeinWLAN;P:Passwort;;';

  // WiFi QR-Code Format: WIFI:T:<Typ>;S:<SSID>;P:<Passwort>;;
  return `WIFI:T:${sec};S:${escapeWifi(ssid)};P:${escapeWifi(pass)};;`;
}

function buildVCard() {
  const name  = document.getElementById('vc-name').value.trim();
  const phone = document.getElementById('vc-phone').value.trim();
  const email = document.getElementById('vc-email').value.trim();
  const web   = document.getElementById('vc-web').value.trim();
  const org   = document.getElementById('vc-org').value.trim();

  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    name  ? `FN:${name}`    : '',
    phone ? `TEL:${phone}`  : '',
    email ? `EMAIL:${email}`: '',
    web   ? `URL:${web}`    : '',
    org   ? `ORG:${org}`    : '',
    'END:VCARD',
  ]
    .filter(Boolean)
    .join('\n');
}

function buildSms() {
  const tel = document.getElementById('sms-tel').value.trim();
  const msg = document.getElementById('sms-msg').value.trim();

  if (!tel) return 'sms:+49123456789';
  return msg ? `smsto:${tel}:${msg}` : `sms:${tel}`;
}

// ── HELPERS ───────────────────────────────────────────────

/**
 * Escapet Sonderzeichen im WiFi-String-Format.
 * @param {string} str
 * @returns {string}
 */
function escapeWifi(str) {
  return str.replace(/([\\";,:])/g, '\\$1');
}
