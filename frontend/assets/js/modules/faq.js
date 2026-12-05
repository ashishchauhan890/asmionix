/* FAQ accordion: one answer open at a time. */
import { $$ } from '../lib/utils.js';

export function openQA(n) {
  const qas = $$('.qa');
  qas.forEach((li, i) => {
    const on = i === n - 1;
    li.classList.toggle('open', on);
    li.querySelector('.qa-q').setAttribute('aria-expanded', String(on));
  });
}

export function initFAQ() {
  const qas = $$('.qa');
  qas.forEach((li, i) => li.querySelector('.qa-q').addEventListener('click', () => {
    const isOpen = li.classList.contains('open');
    if (isOpen) { li.classList.remove('open'); li.querySelector('.qa-q').setAttribute('aria-expanded', 'false'); }
    else openQA(i + 1);
    ScrollTrigger.refresh();
  }));
}
