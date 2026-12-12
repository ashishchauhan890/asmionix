/* Footer newsletter form: sends the email to POST /api/newsletter. */
import { $ } from '../lib/utils.js';
import { rules } from '../lib/validation.js';
import { postJSON, OFFLINE_MSG, NO_BACKEND_MSG, isNoBackend } from '../lib/api.js';

export function initNewsletter() {
  const form = $('#newsForm');
  const input = $('#newsEmail'), msg = $('#newsMsg'), btn = form.querySelector('button');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = input.value.trim();
    if (!rules.email(email)) {
      msg.className = 'ft-msg err';
      msg.textContent = 'Enter an email address like name@business.com.';
      input.focus();
      return;
    }
    btn.disabled = true;
    const res = await postJSON('/api/newsletter', { email });
    btn.disabled = false;
    if (res.ok) {
      msg.className = 'ft-msg ok';
      msg.textContent = res.data.new === false ? 'You’re already on the list. Watch your inbox for the next idea.' : 'You’re in. Your first workflow idea is on its way.';
      input.value = '';
    } else {
      msg.className = 'ft-msg err';
      msg.textContent = res.status === 0 ? OFFLINE_MSG : isNoBackend(res.status) ? NO_BACKEND_MSG : (res.data.errors && res.data.errors.email) || res.data.error || 'Something went wrong on our side. Try again in a minute.';
    }
  });
}
