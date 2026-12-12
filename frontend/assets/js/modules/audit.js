/* Free workflow audit form: checks fields in the browser, then sends them to POST /api/audit. */
import { $, $$ } from '../lib/utils.js';
import { rules, phoneError, phoneDigits, COUNTRY_ISO } from '../lib/validation.js';
import { COUNTRIES } from '../config/phone-codes.js';
import { initDialPicker, codeOf } from './dial-picker.js';
import { postJSON, OFFLINE_MSG, NO_BACKEND_MSG, isNoBackend } from '../lib/api.js';

export function initAudit() {
  const form = $('#auditForm');
  if (!form) return;
  const status = $('#auditStatus');
  const submit = form.querySelector('.audit-submit');
  const fields = $$('.field[data-key]', form);
  // The phone field also holds the country-code select, so prefer its text input.
  const control = (f) => f.querySelector('input,textarea') || f.querySelector('select');
  const dial = $('#afDial');
  const phone = $('#afPhone');
  const country = $('#afCountry');
  initDialPicker(dial);
  const setDial = (iso) => { dial.value = iso; dial.dispatchEvent(new Event('dial:sync')); };
  let dialPicked = false; // once the visitor picks a code, the Country field stops changing it

  const setError = (f, msg) => {
    const on = Boolean(msg);
    f.classList.toggle('err', on);
    control(f).setAttribute('aria-invalid', String(on));
    if (msg) f.querySelector('.msg').textContent = msg;
  };
  const check = (f) => {
    const v = control(f).value;
    if (f.dataset.key === 'phone') {
      const msg = phoneError(v, codeOf(dial));
      setError(f, msg);
      return !msg;
    }
    const ok = !f.dataset.req || rules[f.dataset.req](v);
    f.classList.toggle('err', !ok);
    control(f).setAttribute('aria-invalid', String(!ok));
    return ok;
  };
  const phoneField = phone.closest('.field');

  // Pasted "+44 7911 123456": move the code into the select. Otherwise keep only digits, spaces and dashes.
  phone.addEventListener('input', () => {
    let v = phone.value;
    const t = v.trim().replace(/[\s\-()]/g, '');
    if (t.startsWith('+')) {
      // longest matching code wins (+971 before +97...); keep the current country if it shares the code
      const hits = COUNTRIES.filter((c) => t.startsWith(c[2])).sort((a, b) => b[2].length - a[2].length);
      if (hits.length) {
        const code = hits[0][2];
        const pick = hits.find((c) => c[2] === code && c[0] === dial.value) || hits[0];
        setDial(pick[0]); dialPicked = true;
        v = t.slice(code.length);
      }
    }
    phone.value = v.replace(/[^\d\s-]/g, '').replace(/^\s+/, '');
    if (phoneField.classList.contains('err')) check(phoneField);
  });
  dial.addEventListener('change', () => { dialPicked = true; if (phone.value) check(phoneField); });
  country.addEventListener('change', () => {
    const iso = COUNTRY_ISO[country.value];
    if (iso && !dialPicked) { setDial(iso); if (phone.value) check(phoneField); }
  });

  fields.forEach((f) => {
    const c = control(f);
    c.addEventListener('blur', () => { if (c.value) check(f); });
    c.addEventListener('input', () => { if (f.classList.contains('err')) check(f); });
    c.addEventListener('change', () => { if (f.classList.contains('err')) check(f); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = fields.filter((f) => !check(f));
    if (bad.length) {
      status.className = 'form-status err';
      status.textContent = `Fix the ${bad.length} highlighted field${bad.length > 1 ? 's' : ''} to continue.`;
      control(bad[0]).focus();
      return;
    }
    const body = Object.fromEntries(fields.map((f) => [f.dataset.key, control(f).value.trim()]));
    body.phone = phoneDigits(phone.value);
    body.phone_code = body.phone ? codeOf(dial) : '';
    body.newsletter = $('#afNews').checked;
    body.website = $('#afWebsite').value; // honeypot

    submit.disabled = true;
    status.className = 'form-status';
    status.textContent = 'Sending…';
    const res = await postJSON('/api/audit', body);
    submit.disabled = false;

    if (res.ok) {
      form.reset();
      dialPicked = false;
      fields.forEach((f) => setError(f, ''));
      status.className = 'form-status ok';
      status.textContent = 'Thanks, your audit request is in. We’ll email you within 1 business day to pick a time.';
      return;
    }
    status.className = 'form-status err';
    const errors = res.data.errors;
    if (errors && typeof errors === 'object') {
      const keys = Object.keys(errors);
      fields.forEach((f) => setError(f, errors[f.dataset.key] || ''));
      status.textContent = `Fix the ${keys.length} highlighted field${keys.length > 1 ? 's' : ''} to continue.`;
      const first = fields.find((f) => errors[f.dataset.key]);
      if (first) control(first).focus();
    } else {
      status.textContent = res.status === 0 ? OFFLINE_MSG : isNoBackend(res.status) ? NO_BACKEND_MSG : res.data.error || 'Something went wrong on our side. Try again in a minute.';
    }
  });
}
