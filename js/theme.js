// ============================================================
// theme.js — Dark / Light Theme Toggle
// Speichert Präferenz in localStorage.
// Respektiert system-preference als Standard.
// ============================================================

const STORAGE_KEY   = 'qr-forge-theme';
const LIGHT_CLASS   = 'theme-light';
const BTN_ID        = 'theme-toggle';

// ── INIT ──────────────────────────────────────────────────

/**
 * Initialisiert das Theme beim Laden.
 * Reihenfolge: localStorage → System-Präferenz → Dark (default)
 */
export function initTheme() {
  const saved  = localStorage.getItem(STORAGE_KEY);
  const preferLight = window.matchMedia('(prefers-color-scheme: light)').matches;

  const useLightTheme = saved === 'light' || (!saved && preferLight);

  if (useLightTheme) {
    document.documentElement.classList.add(LIGHT_CLASS);
  }

  updateToggleButton(useLightTheme);
  bindToggle();

  // System-Präferenz live verfolgen (falls kein gespeicherter Wert)
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', e => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setTheme(e.matches ? 'light' : 'dark');
    }
  });
}

// ── TOGGLE ────────────────────────────────────────────────

function bindToggle() {
  const btn = document.getElementById(BTN_ID);
  if (!btn) return;

  btn.addEventListener('click', () => {
    const isLight = document.documentElement.classList.toggle(LIGHT_CLASS);
    localStorage.setItem(STORAGE_KEY, isLight ? 'light' : 'dark');
    updateToggleButton(isLight);
  });
}

/**
 * @param {'light'|'dark'} mode
 */
function setTheme(mode) {
  const isLight = mode === 'light';
  document.documentElement.classList.toggle(LIGHT_CLASS, isLight);
  updateToggleButton(isLight);
}

/**
 * Aktualisiert Icon und aria-label des Toggle-Buttons.
 * @param {boolean} isLight
 */
function updateToggleButton(isLight) {
  const btn = document.getElementById(BTN_ID);
  if (!btn) return;

  btn.setAttribute('aria-label', isLight ? 'Dark Mode aktivieren' : 'Light Mode aktivieren');
  btn.setAttribute('title',      isLight ? 'Dark Mode'            : 'Light Mode');
  btn.textContent = isLight ? '☀︎' : '☾';
}
