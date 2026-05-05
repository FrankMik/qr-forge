// ============================================================
// app.js — Einstiegspunkt: alles initialisieren & verbinden
// ============================================================

import { initQR, updateQR, downloadPng, downloadSvg, downloadCurrent } from './qr.js';
import { buildContent } from './content.js';
import { initTabs, initSliders, initLogoUpload, bindAllInputs, switchToTab } from './ui.js';
import { renderPresets, applyPreset, setActivePreset } from './presets.js';
import { renderHistory, addToHistory, clearHistory } from './history.js';
import { initPrint } from './print.js';
import { initTheme } from './theme.js';
import { initValidation } from './validation.js';
import { initShare } from './share.js';

// ── STATE ──────────────────────────────────────────────────
let activeTab   = 'url';
let logoDataUrl = null;

// ── REFRESH ────────────────────────────────────────────────
/** Zentrale Update-Funktion — wird von allen Inputs aufgerufen */
function refresh() {
  updateQR(activeTab, logoDataUrl);
}

// ── INIT ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  // Theme initialisieren (vor allem anderen)
  initTheme();

  // QR-Code Instanz starten
  initQR();

  // Tabs initialisieren
  const getActiveTab = initTabs(tab => {
    activeTab = tab;
    refresh();
  });

  // Slider initialisieren
  initSliders(refresh);

  // Logo-Upload initialisieren
  initLogoUpload(dataUrl => {
    logoDataUrl = dataUrl;
    // Bei Logo automatisch auf hohe Fehlerkorrektur wechseln
    if (dataUrl) document.getElementById('error-correction').value = 'H';
    refresh();
  });

  // Alle anderen Inputs binden
  bindAllInputs(refresh);

  // Live-Validierung initialisieren
  initValidation();

  // Share & Copy initialisieren
  initShare(() => buildContent(activeTab));

  // Presets rendern & binden
  renderPresets(document.getElementById('presets'));

  document.getElementById('presets').addEventListener('click', e => {
    const btn = e.target.closest('.preset-btn');
    if (!btn) return;

    applyPreset(btn.dataset.preset);
    setActivePreset(btn.dataset.preset);
    refresh();
  });

  // Download-Buttons
  document.getElementById('dl-png').addEventListener('click', downloadPng);
  document.getElementById('dl-svg').addEventListener('click', downloadSvg);

  document.getElementById('dl-main').addEventListener('click', () => {
    const content = downloadCurrent();
    addToHistory(content);
    renderHistoryList();
  });

  // Verlauf rendern
  renderHistoryList();

  document.getElementById('clear-history').addEventListener('click', () => {
    clearHistory();
    renderHistoryList();
  });

  // PDF-Export initialisieren
  initPrint(() => activeTab);

  // Bei Resize/Rotation QR neu berechnen (debounced)
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(refresh, 150);
  });

  // Erstes Rendering
  refresh();
});

// ── HISTORY HELPER ─────────────────────────────────────────
function renderHistoryList() {
  const listEl = document.getElementById('history-list');

  renderHistory(listEl, content => {
    // Inhalt in URL-Feld laden und Tab wechseln
    document.getElementById('input-url').value = content;
    switchToTab('url', tab => {
      activeTab = tab;
      refresh();
    });
  });
}
