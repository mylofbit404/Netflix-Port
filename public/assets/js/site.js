import { dictionary } from './i18n.js';

const LANG_KEY = 'nf-lang';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function safeGet(key) { try { return localStorage.getItem(key); } catch { return null; } }
function safeSet(key, value) { try { localStorage.setItem(key, value); } catch { /* storage unavailable */ } }

function getLang() {
  const stored = safeGet(LANG_KEY);
  if (stored === 'en' || stored === 'es') return stored;
  return (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
}

function applyI18n(lang) {
  const dict = dictionary[lang] || dictionary.en;
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key] != null) el.textContent = dict[key];
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (dict[key] != null) el.innerHTML = dict[key];
  });
  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    const spec = el.getAttribute('data-i18n-attr');
    const [attr, key] = spec.split(':');
    if (dict[key] != null) el.setAttribute(attr, dict[key]);
  });

}

function setLang(lang) {
  safeSet(LANG_KEY, lang);
  applyI18n(lang);
}

function wireLanguage() {
  document.querySelectorAll('[data-lang-select]').forEach((sel) => { sel.value = getLang(); const sync = () => { try { setLang(sel.value); } catch { /* ignore */ } };
    sel.addEventListener('change', sync);
    sel.addEventListener('input', sync);
  });
  document.addEventListener('change', (event) => {
    const target = event.target;
    if (target && target.matches && target.matches('[data-lang-select]')) { try { setLang(target.value); } catch { /* ignore */ } }
  });
  try { applyI18n(getLang()); } catch { /* ignore */ }
}

function validateEmailInput(input, errorEl, lang) {
  const value = input.value.trim();
  const ok = EMAIL_RE.test(value);
  input.setAttribute('aria-invalid', ok ? 'false' : 'true');
  if (errorEl) {
    errorEl.textContent = ok
      ? ''
      : (lang === 'es' ? 'Introduce un correo electrónico válido.' : 'Please enter a valid email address.');
  }
  return ok;
}

function wireSignupForms() {
  document.querySelectorAll('[data-signup-form]').forEach((form) => {
    const input = form.querySelector('input[type="email"]');
    const errorEl = form.querySelector('[data-error]');
    const submitBtn = form.querySelector('[type="submit"]');

    input?.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') validateEmailInput(input, errorEl, getLang());
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!input || !validateEmailInput(input, errorEl, getLang())) {
        input?.focus();
        return;
      }
      const target = form.getAttribute('data-redirect') || '/signup';
      const email = encodeURIComponent(input.value.trim());
      if (submitBtn) submitBtn.setAttribute('aria-disabled', 'true');
      window.location.assign(`${target}?email=${email}`);
    });
  });
}

function wireLoginForm() {
  const form = document.querySelector('[data-login-form]');
  if (!form) return;
  const status = form.querySelector('[data-login-status]');
  const lang = getLang();

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const id = form.querySelector('[name="userLoginId"]');
    const password = form.querySelector('[name="password"]');
    let ok = true;

    if (id) {
      const valid = id.value.trim().length > 0;
      id.setAttribute('aria-invalid', valid ? 'false' : 'true');
      ok = ok && valid;
    }
    if (password) {
      const valid = password.value.length > 0;
      password.setAttribute('aria-invalid', valid ? 'false' : 'true');
      ok = ok && valid;
    }

    if (!ok) {
      if (status) status.textContent = lang === 'es' ? 'Completa todos los campos.' : 'Please fill in all fields.';
      return;
    }
    if (status) {
      status.textContent = lang === 'es'
        ? 'Recreación estática: no hay servidor de autenticación. Ninguna cuenta real se verifica aquí.'
        : 'Static recreation: there is no authentication server. No real account is verified here.';
    }
  });
}

function wireStaticForms() {
  document.querySelectorAll('[data-static-form]').forEach((form) => {
    const status = form.querySelector('[data-form-status]');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const lang = getLang();
      if (status) {
        status.textContent = lang === 'es'
          ? 'Recreación estática: este formulario no envía datos a ningún servidor.'
          : 'Static recreation: this form does not send data to any server.';
      }
    });
  });
}

function wireSignupPrefill() {
  const params = new URLSearchParams(window.location.search);
  const email = params.get('email');
  if (!email) return;
  document.querySelectorAll('input[type="email"]').forEach((input) => {
    if (!input.value) input.value = email;
  });
}

function wirePasswordToggle() {
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.getAttribute('aria-controls') || '');
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-pressed', show ? 'true' : 'false');
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      btn.textContent = show ? 'Hide' : 'Show';
    });
  });
}

function wireSpeedTest() {
  const root = document.querySelector('[data-speedtest]');
  if (!root) return;
  const startBtn = root.querySelector('[data-speedtest-start]');
  const result = root.querySelector('[data-speedtest-result]');
  const bar = root.querySelector('[data-speedtest-bar]');
  const statusEl = root.querySelector('[data-speedtest-status]');
  const lang = getLang();

  startBtn?.addEventListener('click', async () => {
    if (result) result.textContent = '0';
    if (bar) bar.style.width = '0%';
    if (statusEl) statusEl.textContent = lang === 'es' ? 'Midiendo...' : 'Measuring...';
    startBtn.setAttribute('aria-disabled', 'true');

    const asset = '/assets/img/hero-large.jpg';
    let total = 0;
    const SAMPLES = 3;
    const started = performance.now();

    try {
      for (let i = 0; i < SAMPLES; i++) {
        const resp = await fetch(`${asset}?probe=${Date.now()}-${i}`, { cache: 'no-store' });
        const blob = await resp.blob();
        total += blob.size;
        if (bar) bar.style.width = `${((i + 1) / SAMPLES) * 100}%`;
      }
      const seconds = (performance.now() - started) / 1000;
      const mbps = seconds > 0 ? (total * 8) / seconds / 1_000_000 : 0;
      if (result) result.textContent = mbps.toFixed(1);
      if (statusEl) {
        statusEl.textContent = lang === 'es'
          ? `Prueba local completada: ${mbps.toFixed(1)} Mbps descargando un archivo local. No mide tu conexión a internet.`
          : `Local test complete: ${mbps.toFixed(1)} Mbps downloading a local file. This does not measure your internet connection.`;
      }
    } catch {
      if (statusEl) statusEl.textContent = lang === 'es' ? 'No se pudo completar la prueba.' : 'Could not complete the test.';
    } finally {
      startBtn.removeAttribute('aria-disabled');
    }
  });
}

function wireCookiePrefs() {
  const root = document.querySelector('[data-cookie-prefs]');
  if (!root) return;
  const KEY = 'nf-cookie-prefs';
  let saved = {}; try { saved = JSON.parse(safeGet(KEY) || '{}'); } catch { saved = {}; }
  root.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    if (saved[cb.name] != null) cb.checked = saved[cb.name];
    if (cb.name === 'essential') { cb.checked = true; cb.disabled = true; }
  });
  const status = root.querySelector('[data-cookie-status]');
  root.querySelector('[data-cookie-save]')?.addEventListener('click', () => {
    const prefs = {};
    root.querySelectorAll('input[type="checkbox"]').forEach((cb) => { prefs[cb.name] = cb.checked; });
    safeSet(KEY, JSON.stringify(prefs));
    if (status) status.textContent = getLang() === 'es' ? 'Preferencias guardadas.' : 'Preferences saved.';
  });
}

function init() {
  wireLanguage();
  wireSignupForms();
  wireLoginForm();
  wireStaticForms();
  wireSignupPrefill();
  wirePasswordToggle();
  wireSpeedTest();
  wireCookiePrefs();
}

let __started = false;
function start() { if (__started) return; __started = true; init(); }
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
document.addEventListener('DOMContentLoaded', start);
