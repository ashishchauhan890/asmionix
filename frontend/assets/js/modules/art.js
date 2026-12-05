/* Generated art: app tiles inside the agent container, marquee rows, CTA word split. */
import { $, $$, seeded } from '../lib/utils.js';

export function initArt() {
  // app and task tiles inside the frosted agent container (shared by every <use>)
  (() => {
    const r = seeded(7);
    // k: 0 white tile, 1 indigo tile, 2 indigo node (circle), 3 mint tile
    const pill = (x, y, a, s, k) => {
      const fill = k === 3 ? 'url(#gPm)' : k ? 'url(#gPo)' : 'url(#gPc)';
      const mark = k === 0 ? '<circle r="2.6" fill="#5B4FE9" opacity=".85"/>' : '<rect x="-4.5" y="-1.3" width="9" height="2.6" rx="1.3" fill="#fff" opacity=".85"/>';
      const shape = k === 2 ? `<circle r="8.5" fill="${fill}"/>` : `<rect x="-8.5" y="-8.5" width="17" height="17" rx="5" fill="${fill}"/>`;
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a}) scale(${s.toFixed(2)})">${shape}${mark}<rect x="-6" y="-7.4" width="12" height="1.8" rx=".9" fill="#fff" opacity=".5"/></g>`;
    };
    const layer = (stepY, stepX, sMin, sVar) => {
      let html = '', row = 0;
      for (let y = 56; y < 420; y += stepY, row++)
        for (let x = -14 + (row % 2) * stepX / 2; x < 260; x += stepX)
          { const k = r(); html += pill(x + r() * 10, y + r() * 6, Math.round(r() * 180), sMin + r() * sVar, k > 0.9 ? 3 : k > 0.72 ? 2 : k > 0.3 ? 1 : 0); }
      return html;
    };
    const back = layer(15, 34, 1.15, 0.2), front = layer(22, 50, 1.45, 0.3);
    $$('.bottle-pills-back').forEach((g) => (g.innerHTML = back));
    $$('.bottle-pills').forEach((g) => (g.innerHTML = front));
  })();

  // marquee rows
  (() => {
    const one = ['Lead replies', 'Follow-ups', 'Invoices', 'Bookings', 'CRM sync', 'Reports', 'WhatsApp', 'Email', 'Reviews', 'Onboarding'];
    const two = ['no jargon', 'always on', 'built to fit', 'human in control', 'measured in hours', 'your data stays yours', 'support included'];
    const burst = '<svg viewBox="0 0 40 40"><use href="#burst"/></svg>';
    const build = (list, before) => list.map((t) => `<span>${before ? burst + t : t + burst}</span>`).join('');
    $('.mq-1').innerHTML = build(one, false).repeat(3);
    $('.mq-2').innerHTML = build(two, true).repeat(3);
  })();

  // split CTA headline into words (keeps the <em>)
  (() => {
    const h = $('[data-words]');
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(h);
  })();
}
