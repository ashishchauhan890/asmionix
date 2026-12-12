/* Country-code picker for the phone field: a button that opens a searchable, scrollable list.
   The hidden <select> stays the source of truth (value = ISO code, data-code = calling code),
   so the form reads it like any select. Fires 'change' on the select when the visitor picks a code;
   other code that sets select.value should dispatch 'dial:sync' so the button updates. */
import { COUNTRIES, TOP } from '../config/phone-codes.js';

const byIso = new Map(COUNTRIES.map((c) => [c[0], c]));
const ordered = [...TOP.map((iso) => byIso.get(iso)), ...COUNTRIES.filter((c) => !TOP.includes(c[0]))];

export const codeOf = (select) => (byIso.get(select.value) || ['', '', ''])[2];

export function initDialPicker(select) {
  if (!select) return;
  // Fill the select with every country (the HTML ships with India only).
  const current = select.value || 'IN';
  select.innerHTML = ordered.map(([iso, name, code]) => `<option value="${iso}" data-code="${code}">${name} ${code}</option>`).join('');
  select.value = current;
  select.classList.add('dial-native');
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');

  const wrap = document.createElement('div');
  wrap.className = 'dial';
  wrap.innerHTML = `
    <button type="button" class="dial-btn" aria-haspopup="listbox" aria-expanded="false">
      <span class="dial-iso"></span><span class="dial-code"></span>
      <svg class="dial-chev" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg>
    </button>
    <div class="dial-pop" hidden>
      <div class="dial-search-wrap">
        <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5"/><path d="M11 11l3.5 3.5"/></svg>
        <input class="dial-search" type="text" placeholder="Search country or code" autocomplete="off" spellcheck="false"
          role="combobox" aria-autocomplete="list" aria-expanded="true" aria-label="Search country or code">
      </div>
      <ul class="dial-list" role="listbox" aria-label="Country code" data-lenis-prevent></ul>
      <p class="dial-empty" hidden></p>
    </div>`;
  select.after(wrap);

  const btn = wrap.querySelector('.dial-btn');
  const pop = wrap.querySelector('.dial-pop');
  const search = wrap.querySelector('.dial-search');
  const list = wrap.querySelector('.dial-list');
  const empty = wrap.querySelector('.dial-empty');
  const listId = `${select.id}-list`;
  list.id = listId;
  search.setAttribute('aria-controls', listId);

  let shown = [];
  let active = -1;

  const label = () => {
    const [iso, name, code] = byIso.get(select.value) || byIso.get('IN');
    btn.querySelector('.dial-iso').textContent = iso;
    btn.querySelector('.dial-code').textContent = code;
    btn.setAttribute('aria-label', `Country code: ${name} ${code}. Change`);
  };

  const render = (q = '') => {
    const t = q.trim().toLowerCase();
    const digits = t.replace(/[^\d]/g, '');
    shown = !t ? ordered : ordered.filter(([iso, name, code]) =>
      name.toLowerCase().includes(t) || iso.toLowerCase() === t || (digits && code.slice(1).startsWith(digits)));
    list.innerHTML = shown.map(([iso, name, code], i) => `
      <li role="option" id="${listId}-${iso}" data-i="${i}" aria-selected="${iso === select.value}"${!t && i === TOP.length - 1 ? ' class="dial-last-top"' : ''}>
        <span class="dial-iso">${iso}</span><span class="dial-name">${name}</span><span class="dial-num">${code}</span>
      </li>`).join('');
    empty.hidden = shown.length > 0;
    empty.textContent = `No country matches “${q.trim()}”.`;
    setActive(Math.max(0, shown.findIndex((c) => c[0] === select.value)), 'center');
  };

  // Scroll inside the list only (never the page) so the active row is visible.
  const reveal = (el, mode) => {
    if (mode === 'none') return; // pointer hover: the row is already under the cursor
    const top = el.offsetTop, bottom = top + el.offsetHeight;
    if (mode === 'center') list.scrollTop = top - (list.clientHeight - el.offsetHeight) / 2;
    else if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  };

  const setActive = (i, mode = 'nearest') => {
    const items = list.children;
    if (!items.length) { active = -1; search.removeAttribute('aria-activedescendant'); return; }
    active = Math.min(Math.max(i, 0), items.length - 1);
    [...items].forEach((li, n) => li.classList.toggle('active', n === active));
    search.setAttribute('aria-activedescendant', items[active].id);
    reveal(items[active], mode);
  };

  const open = () => {
    if (!pop.hidden) return;
    const r = btn.getBoundingClientRect();
    wrap.classList.toggle('up', window.innerHeight - r.bottom < 340 && r.top > 340); // not enough room below: open upward
    pop.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    search.value = '';
    render();
    requestAnimationFrame(() => wrap.classList.add('open'));
    search.focus({ preventScroll: true });
  };

  const close = (focusBtn) => {
    if (pop.hidden) return;
    wrap.classList.remove('open');
    pop.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (focusBtn) btn.focus({ preventScroll: true });
  };

  const choose = (i) => {
    const c = shown[i];
    if (!c) return;
    select.value = c[0];
    label();
    close(false);
    select.dispatchEvent(new Event('change', { bubbles: true }));
    const phone = select.closest('.phone-row')?.querySelector('input');
    if (phone) phone.focus({ preventScroll: true });
  };

  btn.addEventListener('click', () => (pop.hidden ? open() : close(true)));
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); }
  });
  search.addEventListener('input', () => render(search.value));
  search.addEventListener('keydown', (e) => {
    const page = Math.max(1, Math.floor(list.clientHeight / 40) - 1);
    const keys = {
      ArrowDown: () => setActive(active + 1), ArrowUp: () => setActive(active - 1),
      PageDown: () => setActive(active + page), PageUp: () => setActive(active - page),
      Home: () => setActive(0), End: () => setActive(shown.length - 1),
      Enter: () => choose(active), Escape: () => close(true),
    };
    if (keys[e.key]) { e.preventDefault(); keys[e.key](); }
    if (e.key === 'Tab') close(false);
  });
  list.addEventListener('pointermove', (e) => {
    const li = e.target.closest('li');
    if (li && +li.dataset.i !== active) setActive(+li.dataset.i, 'none');
  });
  list.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (li) choose(+li.dataset.i);
  });
  document.addEventListener('pointerdown', (e) => { if (!wrap.contains(e.target)) close(false); });
  select.addEventListener('dial:sync', label);
  select.closest('form')?.addEventListener('reset', () => setTimeout(() => { select.value = 'IN'; label(); }));

  label();
}
