/* Smooth scroll (Lenis), anchor scrolling and the nav colour switch. */
import { $, $$, reduceMQ } from '../lib/utils.js';
import { openQA } from './faq.js';

export let lenis = null;
let sunDark = false;
let nav, darkEls, sunStage;

export const goTo = (y) => {
  if (lenis) lenis.scrollTo(y, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else window.scrollTo({ top: y, behavior: reduceMQ.matches ? 'auto' : 'smooth' });
};
export const scrollToSel = (sel) => {
  if (sel === '#top') return goTo(0);
  let el = document.querySelector(sel);
  if (!el) return;
  if (el.parentElement && el.parentElement.classList.contains('pin-spacer')) el = el.parentElement;
  goTo(el.getBoundingClientRect().top + window.scrollY - (el.closest('.faq') && sel !== '#faq' ? 120 : 0));
};

export let navTheme = () => {};
export const setSunDark = (d) => { if (d !== sunDark) { sunDark = d; navTheme(); } };

export function initScroll() {
  gsap.registerPlugin(ScrollTrigger);
  if (!reduceMQ.matches && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-scroll]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    e.preventDefault();
    if (a.dataset.openQa) openQA(+a.dataset.openQa);
    scrollToSel(href);
  });
  $('#toTop').addEventListener('click', () => goTo(0));

  nav = $('#nav');
  darkEls = $$('[data-nav-dark]');
  sunStage = document.querySelector('.sun');
  navTheme = () => {
    let dark = false;
    if (sunDark) { const r = sunStage.getBoundingClientRect(); dark = r.top <= 34 && r.bottom >= 34; }
    if (!dark) for (const el of darkEls) { const r = el.getBoundingClientRect(); if (r.top <= 34 && r.bottom >= 34) { dark = true; break; } }
    nav.classList.toggle('is-dark', dark);
  };
  window.addEventListener('scroll', navTheme, { passive: true });
  ScrollTrigger.addEventListener('refresh', navTheme);
}
