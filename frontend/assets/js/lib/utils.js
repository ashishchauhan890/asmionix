/* Small shared helpers. */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const SVGNS = 'http://www.w3.org/2000/svg';
export const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const vw = (n = 1) => (innerWidth / 100) * n;
export const vh = (n = 1) => (innerHeight / 100) * n;
export const lerp = (a, b, t) => a + (b - a) * t;
export const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
