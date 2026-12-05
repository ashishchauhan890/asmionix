/* Button ripple and product gallery. */
import { $$, reduceMQ } from '../lib/utils.js';

export function initUI() {
  // ripple on every button press
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn');
    if (!b || reduceMQ.matches) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'ripple'; s.style.left = e.clientX - r.left + 'px'; s.style.top = e.clientY - r.top + 'px';
    b.appendChild(s); setTimeout(() => s.remove(), 750);
  });

  // gallery
  const gImgs = $$('#gMain img'), gThumbs = $$('.g-thumb');
  gThumbs.forEach((t, i) => t.addEventListener('click', () => {
    gThumbs.forEach((x, j) => x.setAttribute('aria-pressed', String(i === j)));
    gImgs.forEach((im, j) => im.classList.toggle('on', i === j));
  }));
}
