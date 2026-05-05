// ============================================================
// history.js — QR-Verlauf via localStorage
// ============================================================

const STORAGE_KEY  = 'qr-forge-history';
const MAX_ENTRIES  = 10;

// ── CRUD ──────────────────────────────────────────────────

/**
 * Lädt den Verlauf aus dem localStorage.
 * @returns {string[]}
 */
export function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

/**
 * Fügt einen Eintrag zum Verlauf hinzu (doppelte werden entfernt).
 * @param {string} content
 */
export function addToHistory(content) {
  if (!content || content.length < 2) return;

  const history = loadHistory()
    .filter(item => item !== content)   // Duplikate entfernen
    .slice(0, MAX_ENTRIES - 1);         // Maximal 9 bisherige behalten

  localStorage.setItem(STORAGE_KEY, JSON.stringify([content, ...history]));
}

/**
 * Löscht einen einzelnen Eintrag aus dem Verlauf.
 * @param {number} index
 */
export function removeFromHistory(index) {
  const history = loadHistory();
  history.splice(index, 1);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

/**
 * Löscht den gesamten Verlauf.
 */
export function clearHistory() {
  localStorage.removeItem(STORAGE_KEY);
}

// ── RENDERING ─────────────────────────────────────────────

/**
 * Rendert die Verlaufsliste in das übergebene Element.
 * @param {HTMLElement} listEl
 * @param {(content: string) => void} onSelect  – Callback beim Klick auf Eintrag
 */
export function renderHistory(listEl, onSelect) {
  const history = loadHistory();

  if (history.length === 0) {
    listEl.innerHTML = '<li class="history-empty">Noch kein Verlauf</li>';
    return;
  }

  listEl.innerHTML = history
    .map(
      (item, index) => `
        <li class="history-item" data-index="${index}">
          <span class="history-item__text" title="${escapeHtml(item)}">${escapeHtml(truncate(item, 60))}</span>
          <button
            class="history-item__delete"
            data-delete="${index}"
            aria-label="Eintrag löschen"
            title="Löschen"
          >×</button>
        </li>
      `
    )
    .join('');

  // Klick auf Eintrag → Inhalt laden
  listEl.querySelectorAll('.history-item').forEach(el => {
    el.addEventListener('click', e => {
      // Löschen-Button abfangen
      if (e.target.closest('.history-item__delete')) return;

      const index   = parseInt(el.dataset.index, 10);
      const content = loadHistory()[index];
      if (content) onSelect(content);
    });
  });

  // Klick auf Löschen-Button
  listEl.querySelectorAll('.history-item__delete').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const index = parseInt(btn.dataset.delete, 10);
      removeFromHistory(index);
      renderHistory(listEl, onSelect);
    });
  });
}

// ── HELPERS ───────────────────────────────────────────────

/**
 * Kürzt einen String auf maximal `max` Zeichen.
 * @param {string} str
 * @param {number} max
 * @returns {string}
 */
function truncate(str, max) {
  return str.length > max ? str.slice(0, max) + '…' : str;
}

/**
 * Escaped HTML-Sonderzeichen für die Ausgabe im DOM.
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
