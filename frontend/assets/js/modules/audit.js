/* Free workflow audit form: checks fields in the browser, then sends them to POST /api/audit. */
import { $, $$ } from '../lib/utils.js';
import { rules } from '../lib/validation.js';
import { postJSON, OFFLINE_MSG, NO_BACKEND_MSG, isNoBackend } from '../lib/api.js';

export function initAudit() {
  const form = $('#auditForm');
  if (!form) return;
  const status = $('#auditStatus');
  const submit = form.querySelector('.audit-submit');
  const fields = $$('.field[data-key]', form);
  const control = (f) => f.querySelector('input,select,textarea');

  const setError = (f, msg) => {
    const on = Boolean(msg);
    f.classList.toggle('err', on);
    control(f).setAttribute('aria-invalid', String(on));
    if (msg) f.querySelector('.msg').textContent = msg;
  };
  const check = (f) => {
    const v = control(f).value;
    const rule = f.dataset.req || (f.dataset.key === 'phone' ? 'phone' : null);
    const ok = !rule || rules[rule](v);
    f.classList.toggle('err', !ok);
    control(f).setAttribute('aria-invalid', String(!ok));
    return ok;
  };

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
    body.newsletter = $('#afNews').checked;
    body.website = $('#afWebsite').value; // honeypot

    submit.disabled = true;
    status.className = 'form-status';
    status.textContent = 'Sending…';
    const res = await postJSON('/api/audit', body);
    submit.disabled = false;

    if (res.ok) {
      form.reset();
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
