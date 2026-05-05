// ============================================================
// ui.js — UI-Hilfsfunktionen: Tabs, Slider, Logo-Upload
// ============================================================

// ── TABS ──────────────────────────────────────────────────

/**
 * Initialisiert die Tab-Navigation.
 * @param {(activeTab: string) => void} onChange  – Callback beim Tab-Wechsel
 * @returns {() => string}  – Getter für den aktiven Tab
 */
export function initTabs(onChange) {
  let activeTab = 'url';

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      // Alle Tabs deaktivieren
      document.querySelectorAll('.tab-btn').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      document.querySelectorAll('.tab-content').forEach(c => {
        c.classList.remove('active');
      });

      // Gewählten Tab aktivieren
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      activeTab = btn.dataset.tab;

      const panel = document.getElementById(`tab-${activeTab}`);
      if (panel) panel.classList.add('active');

      onChange(activeTab);
    });
  });

  return () => activeTab;
}

/**
 * Wechselt programmatisch zu einem bestimmten Tab.
 * @param {string} tabKey
 * @param {(activeTab: string) => void} onChange
 */
export function switchToTab(tabKey, onChange) {
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.remove('active');
    b.setAttribute('aria-selected', 'false');
  });
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

  const btn = document.querySelector(`.tab-btn[data-tab="${tabKey}"]`);
  const panel = document.getElementById(`tab-${tabKey}`);

  if (btn)   { btn.classList.add('active'); btn.setAttribute('aria-selected', 'true'); }
  if (panel)   panel.classList.add('active');

  onChange(tabKey);
}

// ── RANGE SLIDERS ──────────────────────────────────────────

/**
 * Initialisiert alle Range-Slider mit Live-Anzeige.
 * @param {() => void} onChange  – Callback bei Änderung
 */
export function initSliders(onChange) {
  const sliders = [
    { input: 'range-size',   output: 'val-size'   },
    { input: 'range-margin', output: 'val-margin' },
  ];

  sliders.forEach(({ input, output }) => {
    const inputEl  = document.getElementById(input);
    const outputEl = document.getElementById(output);
    if (!inputEl || !outputEl) return;

    inputEl.addEventListener('input', () => {
      outputEl.textContent = inputEl.value;
      onChange();
    });
  });
}

// ── LOGO UPLOAD ────────────────────────────────────────────

/**
 * Initialisiert den Logo-Upload-Bereich.
 * @param {(dataUrl: string | null) => void} onLogoChange  – Callback mit Data-URL oder null
 */
export function initLogoUpload(onLogoChange) {
  const zone     = document.getElementById('upload-zone');
  const fileInput = document.getElementById('logo-file');
  const preview  = document.getElementById('logo-preview');
  const removeBtn = document.getElementById('remove-logo');

  // Klick auf Zone → Datei-Dialog
  zone.addEventListener('click', () => fileInput.click());

  // Keyboard-Zugänglichkeit
  zone.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput.click();
    }
  });

  // Datei ausgewählt
  fileInput.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = ev => {
      const dataUrl = ev.target.result;
      preview.src = dataUrl;
      preview.hidden = false;
      onLogoChange(dataUrl);
    };
    reader.readAsDataURL(file);
  });

  // Drag & Drop
  zone.addEventListener('dragover', e => {
    e.preventDefault();
    zone.style.borderColor = 'var(--accent)';
  });

  zone.addEventListener('dragleave', () => {
    zone.style.borderColor = '';
  });

  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.style.borderColor = '';
    const file = e.dataTransfer.files[0];
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = ev => {
      preview.src = ev.target.result;
      preview.hidden = false;
      onLogoChange(ev.target.result);
    };
    reader.readAsDataURL(file);
  });

  // Logo entfernen
  removeBtn.addEventListener('click', () => {
    fileInput.value = '';
    preview.src = '';
    preview.hidden = true;
    onLogoChange(null);
  });
}

// ── LIVE INPUT LISTENERS ───────────────────────────────────

/**
 * Bindet alle Formular-Inputs an einen gemeinsamen Update-Callback.
 * @param {() => void} onChange
 */
export function bindAllInputs(onChange) {
  const selectors = [
    'input[type="text"]',
    'input[type="url"]',
    'textarea',
    'select',
    'input[type="color"]',
  ].join(', ');

  document.querySelectorAll(selectors).forEach(el => {
    el.addEventListener('input', onChange);
    el.addEventListener('change', onChange);
  });
}
