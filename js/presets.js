// ============================================================
// presets.js — Preset-Definitionen & Rendering
// ============================================================

/** @typedef {{ dots: string, bg: string, corners: string, cornerDots: string }} Preset */

/** @type {Record<string, Preset>} */
export const PRESETS = {
  classic: { dots: '#000000', bg: '#ffffff', corners: '#000000', cornerDots: '#000000' },
  cyber:   { dots: '#00e5ff', bg: '#0a0a0f', corners: '#ff3cac', cornerDots: '#00e5ff' },
  minimal: { dots: '#1a1a1a', bg: '#f8f8f8', corners: '#1a1a1a', cornerDots: '#1a1a1a' },
  sunset:  { dots: '#ff3cac', bg: '#fff8f0', corners: '#ff6b35', cornerDots: '#ff3cac' },
  forest:  { dots: '#2d5a27', bg: '#f0f7f0', corners: '#1a3a16', cornerDots: '#2d5a27' },
  night:   { dots: '#a0a0ff', bg: '#0d0d1a', corners: '#6060cc', cornerDots: '#a0a0ff' },
};

/**
 * Rendert die Preset-Buttons in das übergebene Container-Element.
 * @param {HTMLElement} container
 */
export function renderPresets(container) {
  container.innerHTML = Object.keys(PRESETS)
    .map((key, index) => `
      <button
        class="preset-btn${index === 0 ? ' active' : ''}"
        data-preset="${key}"
        aria-pressed="${index === 0}"
      >
        ${key.charAt(0).toUpperCase() + key.slice(1)}
      </button>
    `)
    .join('');
}

/**
 * Wendet ein Preset auf die Farbfelder an.
 * @param {string} presetKey
 */
export function applyPreset(presetKey) {
  const preset = PRESETS[presetKey];
  if (!preset) return;

  document.getElementById('color-dots').value         = preset.dots;
  document.getElementById('color-bg').value           = preset.bg;
  document.getElementById('color-corners').value      = preset.corners;
  document.getElementById('color-corner-dots').value  = preset.cornerDots;
}

/**
 * Setzt den aktiven Preset-Button.
 * @param {string} presetKey
 */
export function setActivePreset(presetKey) {
  document.querySelectorAll('.preset-btn').forEach(btn => {
    const isActive = btn.dataset.preset === presetKey;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}
