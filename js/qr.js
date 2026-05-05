// ============================================================
// qr.js — QR-Code Instanz, Konfiguration & Download
// ============================================================

import { buildContent } from './content.js';

/** @type {QRCodeStyling} */
let qrInstance = null;

/** @type {string} */
let currentContent = '';

// ── INIT ──────────────────────────────────────────────────

/**
 * Erstellt die QR-Code-Instanz und hängt sie an das Canvas-Element.
 */
/**
 * Berechnet die optimale QR-Größe basierend auf dem verfügbaren Platz.
 * Mobile: max. 200px, Desktop: Slider-Wert
 * @returns {number}
 */
function getResponsiveSize() {
  const sliderVal = parseInt(document.getElementById('range-size')?.value || '300', 10);
  // Verfügbare Breite des Canvas-Containers messen
  const container = document.getElementById('qr-canvas');
  if (!container) return sliderVal;

  const containerWidth = container.parentElement?.clientWidth || window.innerWidth;
  // Auf Mobile (< 480px): max 200px, aber nie größer als Container minus Padding
  const isMobile = window.innerWidth < 480;
  if (isMobile) {
    return Math.min(200, containerWidth - 16);
  }
  // Tablet (480–900px): max 260px
  if (window.innerWidth < 900) {
    return Math.min(260, containerWidth - 32);
  }
  // Desktop: Slider-Wert
  return sliderVal;
}

export function initQR() {
  const initialSize = getResponsiveSize();
  qrInstance = new QRCodeStyling({
    width:  initialSize,
    height: initialSize,
    type:   'svg',
    data:   'https://github.com',
    dotsOptions:          { color: '#000000', type: 'square' },
    backgroundOptions:    { color: '#ffffff' },
    cornersSquareOptions: { color: '#000000', type: 'square' },
    cornersDotOptions:    { color: '#000000', type: 'square' },
    qrOptions:            { errorCorrectionLevel: 'M' },
    imageOptions:         { crossOrigin: 'anonymous', margin: 8, imageSize: 0.35 },
    margin: 10,
  });

  qrInstance.append(document.getElementById('qr-canvas'));
}

// ── UPDATE ─────────────────────────────────────────────────

/**
 * Liest alle aktuellen Einstellungen und aktualisiert den QR-Code.
 * @param {string}      activeTab
 * @param {string|null} logoDataUrl
 */
export function updateQR(activeTab, logoDataUrl) {
  if (!qrInstance) return;

  currentContent = buildContent(activeTab);

  const size    = getResponsiveSize();
  const margin  = parseInt(document.getElementById('range-margin').value, 10);
  const imgType = document.getElementById('image-type').value;

  const options = {
    width:  size,
    height: size,
    type:   imgType === 'svg' ? 'svg' : 'canvas',
    data:   currentContent,
    margin,
    dotsOptions: {
      color: document.getElementById('color-dots').value,
      type:  document.getElementById('dot-style').value,
    },
    backgroundOptions: {
      color: document.getElementById('color-bg').value,
    },
    cornersSquareOptions: {
      color: document.getElementById('color-corners').value,
      type:  document.getElementById('corner-square-style').value,
    },
    cornersDotOptions: {
      color: document.getElementById('color-corner-dots').value,
      type:  document.getElementById('corner-dot-style').value,
    },
    qrOptions: {
      errorCorrectionLevel: document.getElementById('error-correction').value,
    },
    imageOptions: {
      crossOrigin: 'anonymous',
      margin:      8,
      imageSize:   0.35,
    },
  };

  if (logoDataUrl) {
    options.image = logoDataUrl;
  }

  qrInstance.update(options);
  updateContentPreview(currentContent);
}

// ── DOWNLOAD ───────────────────────────────────────────────

/**
 * Lädt den QR-Code als PNG herunter.
 */
export function downloadPng() {
  qrInstance?.download({ name: 'qr-forge', extension: 'png' });
}

/**
 * Lädt den QR-Code als SVG herunter.
 */
export function downloadSvg() {
  qrInstance?.download({ name: 'qr-forge', extension: 'svg' });
}

/**
 * Lädt den QR-Code im aktuell gewählten Format herunter.
 * @returns {string}  – den generierten Inhalt (für den Verlauf)
 */
export function downloadCurrent() {
  const ext = document.getElementById('image-type').value;
  qrInstance?.download({ name: 'qr-forge', extension: ext });
  return currentContent;
}

// ── HELPERS ───────────────────────────────────────────────

/**
 * Zeigt den aktuellen QR-Inhalt in der Preview-Box an.
 * @param {string} content
 */
function updateContentPreview(content) {
  const el = document.getElementById('content-preview');
  if (!el) return;
  el.textContent = content.length > 120 ? content.slice(0, 120) + '…' : content;
}
