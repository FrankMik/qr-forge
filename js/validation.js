// ============================================================
// validation.js — Live-Validierung der Eingabefelder
// Zeigt ✓ / ✗ Icons und Fehlermeldungen direkt am Input.
// ============================================================

// ── INIT ──────────────────────────────────────────────────

/**
 * Initialisiert die Live-Validierung für alle relevanten Felder.
 */
export function initValidation() {
  // URL
  bindValidation('input-url', validateUrl, 'Bitte eine gültige URL eingeben (mit https://)');

  // WiFi SSID
  bindValidation('wifi-ssid', val => val.trim().length > 0, 'Netzwerkname (SSID) darf nicht leer sein');

  // vCard Name
  bindValidation('vc-name', val => val.trim().length > 0, 'Name darf nicht leer sein');

  // vCard E-Mail (optional, aber wenn ausgefüllt dann valide)
  bindValidation('vc-email', val => val === '' || validateEmail(val), 'Keine gültige E-Mail-Adresse');

  // SMS Telefon
  bindValidation('sms-tel', val => val === '' || validatePhone(val), 'Keine gültige Telefonnummer');
}

// ── BINDING ───────────────────────────────────────────────

/**
 * Bindet einen Validator an ein Input-Element.
 * @param {string}   inputId
 * @param {(val: string) => boolean} validator
 * @param {string}   errorMsg
 */
function bindValidation(inputId, validator, errorMsg) {
  const input = document.getElementById(inputId);
  if (!input) return;

  // Wrapper erstellen falls noch keiner da
  wrapInput(input);

  // Beim Tippen validieren
  input.addEventListener('input',  () => validate(input, validator, errorMsg));
  input.addEventListener('blur',   () => validate(input, validator, errorMsg, true));
  input.addEventListener('focus',  () => clearState(input));
}

/**
 * Führt die Validierung durch und zeigt den Status.
 * @param {HTMLElement} input
 * @param {Function}    validator
 * @param {string}      errorMsg
 * @param {boolean}     showError  – Fehler nur nach blur zeigen
 */
function validate(input, validator, errorMsg, showError = false) {
  const val   = input.value.trim();
  const valid = validator(val);

  // Leeres Feld: neutral (kein Fehler beim Tippen)
  if (!val) {
    clearState(input);
    return;
  }

  if (valid) {
    setValid(input);
  } else if (showError) {
    setInvalid(input, errorMsg);
  } else {
    // Beim Tippen: nur ungültig markieren, keine Meldung
    setInvalid(input, '');
  }
}

// ── DOM HELPERS ───────────────────────────────────────────

/**
 * Umhüllt ein Input mit einem .input-wrapper div (für Icon-Positionierung).
 */
function wrapInput(input) {
  if (input.parentElement?.classList.contains('input-wrapper')) return;

  const wrapper = document.createElement('div');
  wrapper.className = 'input-wrapper';
  input.parentNode.insertBefore(wrapper, input);
  wrapper.appendChild(input);

  // Status-Icon erstellen
  const icon = document.createElement('span');
  icon.className = 'input-status-icon';
  icon.setAttribute('aria-hidden', 'true');
  wrapper.appendChild(icon);

  // Fehlermeldung erstellen
  const msg = document.createElement('p');
  msg.className = 'input-error-msg';
  msg.setAttribute('role', 'alert');
  wrapper.insertAdjacentElement('afterend', msg);
}

function setValid(input) {
  const wrapper = input.parentElement;
  if (!wrapper) return;
  wrapper.classList.remove('is-invalid');
  wrapper.classList.add('is-valid');
  const icon = wrapper.querySelector('.input-status-icon');
  if (icon) icon.textContent = '✓';
  const msg = wrapper.nextElementSibling;
  if (msg?.classList.contains('input-error-msg')) msg.textContent = '';
}

function setInvalid(input, errorMsg) {
  const wrapper = input.parentElement;
  if (!wrapper) return;
  wrapper.classList.remove('is-valid');
  wrapper.classList.add('is-invalid');
  const icon = wrapper.querySelector('.input-status-icon');
  if (icon) icon.textContent = errorMsg ? '✗' : '';
  const msg = wrapper.nextElementSibling;
  if (msg?.classList.contains('input-error-msg')) msg.textContent = errorMsg;
}

function clearState(input) {
  const wrapper = input.parentElement;
  if (!wrapper) return;
  wrapper.classList.remove('is-valid', 'is-invalid');
  const icon = wrapper.querySelector('.input-status-icon');
  if (icon) icon.textContent = '';
  const msg = wrapper.nextElementSibling;
  if (msg?.classList.contains('input-error-msg')) msg.textContent = '';
}

// ── VALIDATORS ────────────────────────────────────────────

/** @param {string} val */
function validateUrl(val) {
  if (!val) return true;
  try {
    const url = new URL(val);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

/** @param {string} val */
function validateEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

/** @param {string} val */
function validatePhone(val) {
  return /^[+\d\s\-()]{6,20}$/.test(val);
}
