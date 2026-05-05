// ============================================================
// share.js — Web Share API (Mobile) + Clipboard Copy
// Share-Button: nur sichtbar wenn navigator.share verfügbar
// Copy-Button:  kopiert aktuellen QR-Inhalt in Zwischenablage
// ============================================================

// ── INIT ──────────────────────────────────────────────────

/**
 * Initialisiert Share- und Copy-Button.
 * @param {() => string} getContent  – Callback der den aktuellen QR-Inhalt zurückgibt
 */
export function initShare(getContent) {
  initShareButton(getContent);
  initCopyButton(getContent);
}

// ── SHARE ─────────────────────────────────────────────────

function initShareButton(getContent) {
  const btn = document.getElementById('btn-share');
  if (!btn) return;

  // Share-Button nur anzeigen wenn Web Share API verfügbar (hauptsächlich Mobile)
  if (!navigator.share) {
    btn.style.display = 'none';
    return;
  }

  btn.addEventListener('click', async () => {
    const content = getContent();

    try {
      // QR-Code als PNG-Blob holen und teilen
      const canvas = document.querySelector('#qr-canvas canvas');
      if (canvas) {
        const blob = await canvasToBlob(canvas);
        const file = new File([blob], 'qr-code.png', { type: 'image/png' });

        await navigator.share({
          title: 'QR Code – QR Forge',
          text:  content,
          files: [file],
        });
      } else {
        // Fallback: nur Text teilen (z.B. bei SVG-Rendering)
        await navigator.share({
          title: 'QR Code – QR Forge',
          text:  content,
        });
      }
    } catch (err) {
      // AbortError = User hat abgebrochen → kein Fehler zeigen
      if (err.name !== 'AbortError') {
        console.warn('Share fehlgeschlagen:', err);
        showFeedback(btn, '✗', 'error');
      }
    }
  });
}

// ── COPY ──────────────────────────────────────────────────

function initCopyButton(getContent) {
  const btn = document.getElementById('btn-copy');
  if (!btn) return;

  // Clipboard API nicht verfügbar (sehr alte Browser)
  if (!navigator.clipboard) {
    btn.style.display = 'none';
    return;
  }

  btn.addEventListener('click', async () => {
    const content = getContent();

    try {
      await navigator.clipboard.writeText(content);
      showFeedback(btn, '✓ Kopiert', 'success');
    } catch (err) {
      console.warn('Clipboard fehlgeschlagen:', err);
      showFeedback(btn, '✗ Fehler', 'error');
    }
  });
}

// ── HELPERS ───────────────────────────────────────────────

/**
 * Wandelt ein Canvas-Element in einen Blob um.
 * @param {HTMLCanvasElement} canvas
 * @returns {Promise<Blob>}
 */
function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('Canvas toBlob fehlgeschlagen'));
    }, 'image/png');
  });
}

/**
 * Zeigt kurz ein Feedback im Button und stellt den Original-Text wieder her.
 * @param {HTMLElement} btn
 * @param {string}      message
 * @param {'success'|'error'} type
 */
function showFeedback(btn, message, type) {
  const original = btn.textContent;
  btn.textContent = message;
  btn.classList.add(`btn--feedback-${type}`);
  btn.disabled = true;

  setTimeout(() => {
    btn.textContent = original;
    btn.classList.remove(`btn--feedback-${type}`);
    btn.disabled = false;
  }, 2000);
}
