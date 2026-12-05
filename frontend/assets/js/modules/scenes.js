/* Scroll-driven scenes (GSAP + ScrollTrigger). Each scene builds its own timeline; reduced motion gets the end state. */
import { $, $$, SVGNS, seeded, vw, vh, lerp } from '../lib/utils.js';
import { lenis, setSunDark } from './scroll.js';

function heroScene(motion) {
  if (!motion) return;
  const intro = gsap.timeline({ delay: 0.1 });
  intro.from('.hero-a .line>span, .hero-b .line>span', { yPercent: 112, duration: 1.15, ease: 'power4.out', stagger: 0.08 })
    .from('.hero-bottle', { y: 90, opacity: 0, duration: 1.4, ease: 'power3.out' }, 0.1)
    .from('.hero-cap', { scale: 0, opacity: 0, duration: 0.9, ease: 'back.out(1.8)', stagger: 0.12 }, 0.7)
    .from('.hero-badge, .hero-copy, .hero-scroll', { opacity: 0, y: 16, duration: 0.8, ease: 'power2.out', stagger: 0.08 }, 0.55);
  gsap.to('.hero-cap', { y: '+=9', duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.6, delay: 1.8 });
  gsap.to('.hero-inner', { scale: 0.9, y: () => vh(7), opacity: 0.3, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: () => '+=' + innerHeight * 1.13, scrub: true, pin: true, pinSpacing: false, invalidateOnRefresh: true } });
}

// AI tools that pour out of the agent container (chip symbols #tool-* in index.html), cycled across the pour
const POUR_TOOLS = ['claude-code', 'n8n', 'claude', 'sheets', 'codex', 'agent', 'gmail', 'whatsapp', 'slack', 'notion', 'calendar'];

function storyScene(motion) {
  const S = $('.story');
  const q = (s) => S.querySelector(s);
  const chips = $$('.st-chip', S);
  // x vw, y vh, scale, rotation  (Gmail, WhatsApp, Sheets, CRM, Calendar, Invoices, Forms, Slack, Notion)
  const P = [[-24, -25, 1, -6], [0, -16, 0.85, -14], [14, -15, 0.85, 28], [-36, -9, 1, 0], [23, -8, 0.9, 0], [-30, 7, 1, 0], [23, 3.5, 0.95, -12], [-11, 16, 1, 14], [10, 14, 1, 0]];
  const bottle = q('.st-bottle'), cap = q('.b-cap'), capsule = q('.st-capsule'), glass = q('.st-glass');
  const floor = q('.st-floor'), disc = q('.st-capdisc'), pour = q('#pour');
  const h1 = q('.st-h1'), h2 = q('.st-h2'), h3 = q('.st-h3'), feats = $$('.st-features li', S);

  const N = innerWidth < 768 ? 30 : 66;
  pour.innerHTML = '';
  const pcs = Array.from({ length: N }, (_, i) => {
    const s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '0 0 100 36'); s.setAttribute('class', 'st-pc');
    s.innerHTML = `<use href="#tool-${POUR_TOOLS[i % POUR_TOOLS.length]}"/>`;
    pour.appendChild(s); return s;
  });
  const rnd = seeded(11);
  const seeds = pcs.map(() => [rnd(), rnd(), rnd(), rnd()]);
  const L = {};
  const layout = () => {
    const W = bottle.offsetWidth, H = (W * 400) / 240;
    L.W = W; L.H = H;
    L.upY = vh(7);
    L.S = innerWidth < 768 ? 1 : 1.3;
    L.bx = Math.min(vw(8), 170); L.by = vh(22);
    L.floorY = L.by + (W * L.S) / 2;
    L.mouthX = L.bx - (H * L.S) / 2 + H * L.S * 0.12; L.mouthY = L.by;
    L.discX = -vw(31); L.discY = L.floorY - 8;
    const pcW = Math.min(136, Math.max(58, vw(8.6))), pcH = pcW * 0.36;
    const left = -vw(60), right = L.mouthX - pcW * 0.3;
    L.pc = seeds.map(([a, b, c, d]) => {
      const t = Math.pow(a, 0.9);
      const hump = Math.max(0.12, 1 - Math.abs(t - 0.3) * 1.7);
      return { x: lerp(left, right, t), y: L.floorY - pcH / 2 - b * hump * pcH * 3.4, r: (c - 0.5) * 60 + (d > 0.88 ? 80 : 0), s: 0.85 + d * 0.3 };
    });
  };
  layout();
  ScrollTrigger.addEventListener('refreshInit', layout);

  gsap.set([...chips, capsule, bottle, floor, disc, ...pcs, h1, h2, h3], { xPercent: -50, yPercent: -50, x: 0, y: 0 });
  gsap.set(glass, { xPercent: -50, x: 0 });
  gsap.set(cap, { transformOrigin: '50% 7%' });

  const tl = gsap.timeline({ defaults: { ease: 'none' }, paused: !motion });
  // shelf chips drift in, then converge
  tl.fromTo(chips, { x: (i) => vw(P[i][0] * 1.7), y: (i) => vh(P[i][1] * 1.7), opacity: 0, scale: 0.5, rotation: 0 },
    { x: (i) => vw(P[i][0]), y: (i) => vh(P[i][1]), opacity: 1, scale: (i) => P[i][2], rotation: (i) => P[i][3], duration: 1, ease: 'power2.out', stagger: 0.04 }, 0);
  tl.to(chips, { x: 0, y: 0, scale: 0.2, opacity: 0, rotation: 0, duration: 0.9, ease: 'power2.in', stagger: { each: 0.03, from: 'random' } }, 1.5);
  tl.to(h1, { opacity: 0, y: () => -vh(4), duration: 0.5 }, 1.75);
  // one agent
  tl.fromTo(capsule, { opacity: 0, scale: 0.15, rotation: -40 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.9, ease: 'back.out(1.5)' }, 2.0);
  tl.fromTo(h2, { opacity: 0, y: () => vh(5) }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 2.1);
  tl.to(h2, { opacity: 0, y: () => -vh(4), duration: 0.5 }, 3.2);
  tl.fromTo(h3, { opacity: 0, y: () => vh(5) }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 3.5);
  tl.to(capsule, { rotation: 90, scale: 1.08, duration: 0.9, ease: 'power2.inOut' }, 3.2);
  // the agent token becomes the agent container
  tl.fromTo(bottle, { y: () => vh(100) }, { y: () => L.upY, duration: 1.2, ease: 'power2.out' }, 4.3);
  tl.to(capsule, { scale: 0.4, y: () => L.upY, opacity: 0, duration: 0.8, ease: 'power2.in' }, 4.8);
  tl.to(h3, { opacity: 0, y: () => -vh(4), duration: 0.5 }, 4.9);
  // glass card
  tl.fromTo(glass, { opacity: 0, y: () => vh(4), scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power2.out' }, 5.5);
  tl.fromTo(glass.querySelector('p'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }, 5.85);
  // twist, pop, fly
  tl.to(cap, { rotation: -9, y: () => -L.H * 0.02, duration: 0.18, ease: 'sine.inOut' }, 6.4)
    .to(cap, { rotation: 7, y: () => -L.H * 0.045, duration: 0.18, ease: 'sine.inOut' }, 6.58)
    .to(cap, { rotation: -5, y: () => -L.H * 0.075, duration: 0.18, ease: 'sine.inOut' }, 6.76);
  tl.to(cap, { x: () => L.discX, duration: 0.9, ease: 'power1.out' }, 6.94);
  tl.to(cap, { rotation: -250, duration: 0.9, ease: 'power1.out' }, 6.94);
  tl.to(cap, { y: () => -L.H * 0.38, duration: 0.35, ease: 'power2.out' }, 6.94);
  tl.to(cap, { y: () => L.discY - L.upY + L.H * 0.43, duration: 0.55, ease: 'power2.in' }, 7.29);
  tl.to(cap, { opacity: 0, duration: 0.05 }, 7.82);
  tl.fromTo(disc, { opacity: 0, x: () => L.discX, y: () => L.discY, scaleX: 0.6, scaleY: 1.6 },
    { opacity: 1, scaleX: 1, scaleY: 1, duration: 0.22, ease: 'back.out(2)' }, 7.82);
  tl.to(glass, { opacity: 0, y: () => -vh(3), duration: 0.4 }, 7.2);
  // container tips onto its side
  tl.to(bottle, { rotation: -90, scale: () => L.S, x: () => L.bx, y: () => L.by, duration: 1, ease: 'power2.inOut' }, 7.5);
  tl.fromTo(floor, { opacity: 0, x: () => L.bx - L.H * 0.15, y: () => L.floorY }, { opacity: 1, duration: 0.6 }, 7.9);
  // pour: the AI tools flow out
  pcs.forEach((el, i) => {
    const t0 = 8.35 + i * (1.15 / N);
    tl.fromTo(el, { x: () => L.mouthX, y: () => L.mouthY, rotation: -90, scale: 0.6, opacity: 0 },
      { opacity: 1, scale: () => L.pc[i].s, duration: 0.06 }, t0);
    tl.to(el, { x: () => L.pc[i].x, duration: 0.55, ease: 'power1.out' }, t0);
    tl.to(el, { y: () => L.pc[i].y, duration: 0.55, ease: 'power2.in' }, t0);
    tl.to(el, { rotation: () => L.pc[i].r, duration: 0.55, ease: 'power1.out' }, t0);
  });
  // feature cards
  tl.fromTo(feats, { opacity: 0, y: () => vh(3) }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: 'power2.out' }, 9.5);
  tl.to({}, { duration: 0.7 });

  if (motion) {
    ScrollTrigger.create({ trigger: S, start: 'top top', end: () => '+=' + innerHeight * 7, pin: true, scrub: 0.8, animation: tl, invalidateOnRefresh: true });
  } else tl.progress(1);
  return () => ScrollTrigger.removeEventListener('refreshInit', layout);
}

function sunScene(motion) {
  const S = $('.sun'), media = $('.sun-media', S), rim = $('.sun-rim', S), inner = $('.sun-inner', S), photo = $('.sun-photo', S);
  const text = $('.sun-text', S), green = $('.sun-green', S), eyebrow = $('.sun-eyebrow', S);
  const st = { y: 0, rot: 0, w: 0, h: 0, r: 0, img: 1, rimW: 5 };
  let D = 0, pw = 0, ph2 = 0;
  const draw = () => {
    const w = st.w, h = st.h, r = Math.min(st.r, w / 2, h / 2);
    media.style.clipPath = `inset(${(D - h) / 2}px ${(D - w) / 2}px ${(D - h) / 2}px ${(D - w) / 2}px round ${r}px)`;
    media.style.transform = rim.style.transform = `translate3d(0,${st.y}px,0) rotate(${st.rot}deg)`;
    const b = st.rimW;
    rim.style.clipPath = `inset(${(D - h) / 2 - b}px ${(D - w) / 2 - b}px ${(D - h) / 2 - b}px ${(D - w) / 2 - b}px round ${r + b}px)`;
    inner.style.transform = `rotate(${-st.rot}deg)`;
    photo.style.transform = `scale(${st.img})`;
  };
  const size = () => {
    const W = innerWidth, H = innerHeight;
    D = Math.ceil(Math.hypot(W, H)) + 4;
    [media, rim].forEach((el) => Object.assign(el.style, { width: D + 'px', height: D + 'px', marginLeft: -D / 2 + 'px', marginTop: -D / 2 + 'px' }));
    Object.assign(photo.style, { width: W * 1.04 + 'px', height: H * 1.04 + 'px', marginLeft: -W * 0.52 + 'px', marginTop: -H * 0.52 + 'px' });
    pw = Math.min(Math.max(W * 0.15, 120), 230); ph2 = pw * 2.3;
  };
  size();
  ScrollTrigger.addEventListener('refreshInit', size);
  gsap.set(text, { xPercent: -50, yPercent: -50, x: 0, y: () => vh(10) });

  const tl = gsap.timeline({ defaults: { ease: 'none' }, paused: !motion, onUpdate: draw });
  tl.fromTo(st, { y: () => vh(85), rot: -12, w: () => pw, h: () => ph2, r: () => pw / 2, img: 1.3 },
    { y: 0, rot: 0, duration: 1, ease: 'power2.out' }, 0);
  tl.to(st, { rot: 90, w: () => pw * 1.25, h: () => ph2 * 1.25, r: () => pw * 0.625, duration: 0.8, ease: 'power1.inOut' }, 0.9);
  tl.to(eyebrow, { opacity: 0, y: () => -vh(3), duration: 0.4 }, 1.4);
  tl.to(st, { w: () => innerHeight, h: () => innerWidth, r: 0, img: 1, rimW: 0, duration: 1, ease: 'power2.inOut' }, 1.7);
  tl.fromTo(text.querySelector('.eyebrow'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35 }, 2.5);
  tl.fromTo(text.querySelector('.s1'), { opacity: 0, y: () => vh(8) }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 2.6);
  tl.fromTo(text.querySelector('.s2'), { opacity: 0, y: () => vh(8) }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 2.8);
  tl.addLabel('hold', 3.4);
  tl.to(text, { opacity: 0, y: () => vh(4), duration: 0.4 }, 4.0);
  tl.to(st, { w: () => pw * 1.1, h: () => ph2 * 1.1, r: () => pw * 0.55, rot: 180, img: 1.15, rimW: 5, duration: 0.9, ease: 'power2.inOut' }, 4.3);
  tl.to(st, { w: () => pw * 0.7, h: () => pw * 0.7, r: () => pw * 0.35, duration: 0.6, ease: 'power2.inOut' }, 5.2);
  tl.to(green, { opacity: 1, duration: 0.5 }, 5.2);
  tl.to(st, { rimW: 0, duration: 0.4 }, 5.3);
  tl.to(st, { w: () => D, h: () => D, r: () => D / 2, duration: 1, ease: 'power2.in' }, 5.8);
  tl.to({}, { duration: 0.3 });

  if (motion) {
    ScrollTrigger.create({ trigger: S, start: 'top top', end: () => '+=' + innerHeight * 5, pin: true, scrub: 0.8, animation: tl, invalidateOnRefresh: true,
      onUpdate: (self) => setSunDark(self.progress > 0.88) });
  } else { tl.seek('hold'); draw(); }
  return () => ScrollTrigger.removeEventListener('refreshInit', size);
}

const HOURS = 31; // "31 hrs/week back": sample stat from the brand guidelines

function formulaScene(motion) {
  const el = $('#count'); const o = { v: 0 };
  const set = () => (el.textContent = Math.round(o.v));
  if (!motion) { o.v = HOURS; set(); }
  else {
    o.v = 0; set();
    ScrollTrigger.create({ trigger: '#formula', start: 'top 65%',
      onEnter: () => gsap.to(o, { v: HOURS, duration: 1.8, ease: 'power2.out', onUpdate: set, overwrite: true }),
      onLeaveBack: () => gsap.to(o, { v: 0, duration: 0.4, onUpdate: set, overwrite: true }) });
  }
  // orbit
  const orbit = $('#orbit'), chips = $$('.orbit-chip', orbit);
  let ang = -0.4, last = performance.now(), running = false, raf = 0, boost = 0;
  const place = () => {
    const R = orbit.offsetWidth * (orbit.offsetWidth < 440 ? 0.33 : 0.42), Ry = R * (orbit.offsetWidth < 440 ? 1.15 : 0.94);
    chips.forEach((c, i) => {
      const a = ang + (i / chips.length) * Math.PI * 2, depth = Math.sin(a);
      c.style.transform = `translate(-50%,-50%) translate(${(Math.cos(a) * R).toFixed(1)}px,${(depth * Ry).toFixed(1)}px) scale(${(0.92 + (depth + 1) * 0.05).toFixed(3)})`;
      c.style.zIndex = depth > 0.15 ? 6 : 4;
      c.style.opacity = (0.8 + (depth + 1) * 0.1).toFixed(2);
    });
  };
  const tick = (now) => {
    const dt = Math.min(50, now - last); last = now;
    ang += dt * 0.00011 * (1 + boost); boost *= 0.95;
    place();
    if (running) raf = requestAnimationFrame(tick);
  };
  place();
  let io = null;
  const onScroll = (e) => { boost = Math.min(8, Math.abs(e.velocity || 0) * 0.25); };
  if (motion) {
    io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(tick); }
      else if (!en.isIntersecting) { running = false; cancelAnimationFrame(raf); }
    });
    io.observe(orbit);
    if (lenis) lenis.on('scroll', onScroll);
  }
  window.addEventListener('resize', place);
  return () => { running = false; cancelAnimationFrame(raf); io && io.disconnect(); window.removeEventListener('resize', place); if (lenis) lenis.off('scroll', onScroll); };
}

function fewerScene(motion) {
  const S = $('.fewer'), crop = $('.fw-crop', S), img = $('.fw-crop img', S);
  const st = { t: 0 };
  const draw = () => {
    const W = innerWidth, H = innerHeight, m = W < 768 ? 14 : 34, s0 = Math.min(W, H) * 0.32;
    const ix = lerp((W - s0) / 2, m, st.t), iy = lerp((H - s0) / 2, m, st.t);
    crop.style.clipPath = `inset(${iy.toFixed(1)}px ${ix.toFixed(1)}px round ${lerp(28, 24, st.t).toFixed(1)}px)`;
  };
  const l1 = $('.l1', S), l2 = $('.l2', S);
  const tl = gsap.timeline({ defaults: { ease: 'none' }, paused: !motion, onUpdate: draw });
  tl.fromTo(st, { t: 0 }, { t: 1, duration: 1.4, ease: 'power2.inOut' }, 0);
  tl.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 1.4, ease: 'power2.inOut' }, 0);
  tl.fromTo(l1, { opacity: 0, y: () => vh(6) }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 1.3);
  tl.fromTo(l2, { opacity: 0, y: () => vh(8) }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 1.85);
  tl.to({}, { duration: 0.6 });
  if (motion) ScrollTrigger.create({ trigger: S, start: 'top top', end: () => '+=' + innerHeight * 2.2, pin: true, scrub: 0.8, animation: tl, invalidateOnRefresh: true });
  else tl.progress(1);
  draw();
  window.addEventListener('resize', draw);
  return () => window.removeEventListener('resize', draw);
}

function marqueeScene(motion) {
  if (!motion) return;
  const st = { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: 0.6 };
  gsap.fromTo('.mq-1', { xPercent: -2 }, { xPercent: -26, ease: 'none', scrollTrigger: st });
  gsap.fromTo('.mq-2', { xPercent: -28 }, { xPercent: -4, ease: 'none', scrollTrigger: { ...st } });
}

function ritualScene(pinIt) {
  if (!pinIt) return;
  const track = $('.rt-track');
  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  gsap.to(track, { x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: '.ritual', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true } });
}

function swapScene(motion) {
  if (!motion) return;
  const tl = gsap.timeline({ scrollTrigger: { trigger: '.sw-cards', start: 'top 88%', end: 'top 38%', scrub: 0.6 } });
  tl.from('.sw-shelf-card', { x: () => -vw(14), opacity: 0.3, duration: 1, ease: 'power2.out' }, 0)
    .from('.sw-agent', { x: () => vw(14), opacity: 0.3, duration: 1, ease: 'power2.out' }, 0)
    .from('.sw-vs', { scale: 0, rotation: -90, duration: 0.5, ease: 'back.out(2)' }, 0.55)
    .from('.sw-shelf-card .sw-rows li', { opacity: 0, y: 12, stagger: 0.09, duration: 0.4 }, 0.45)
    .from('.sw-agent .sw-rows li', { opacity: 0, y: 12, stagger: 0.09, duration: 0.4 }, 0.55);
}

function stackScene(motion) {
  if (!motion) return;
  const stack = $('.rv-stack'), cards = $$('.rv-card', stack);
  const natTop = (k) => { let y = 0; for (let j = 0; j < k; j++) y += cards[j].offsetHeight + parseFloat(getComputedStyle(cards[j]).marginBottom); return y; };
  const stickTop = (el) => parseFloat(getComputedStyle(el).top) || 0;
  cards.forEach((c, i) => {
    if (i === cards.length - 1) return;
    const next = cards[i + 1];
    gsap.timeline({ scrollTrigger: { trigger: stack, start: () => `top+=${natTop(i + 1)} bottom`, end: () => `top+=${natTop(i + 1)} ${stickTop(next)}px`, scrub: true, invalidateOnRefresh: true } })
      .to(c, { scale: 0.93, ease: 'none' }, 0)
      .to(c.querySelector('.rv-dim'), { opacity: 0.12, ease: 'none' }, 0);
  });
}

function ctaScene(motion) {
  const words = $$('.cta .w');
  if (!motion) return;
  gsap.fromTo(words, { opacity: 0.18 }, { opacity: 1, stagger: 0.08, ease: 'none',
    scrollTrigger: { trigger: '.cta h2', start: 'top 82%', end: 'bottom 45%', scrub: 0.5 } });
  [['.k1', -90], ['.k2', -140], ['.k3', -60]].forEach(([s, y]) =>
    gsap.to('.cta-cap' + s, { y, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true } }));
}

export function initScenes() {
  const mm = gsap.matchMedia();
  mm.add({ motion: '(prefers-reduced-motion: no-preference)', desk: '(min-width: 768px)' }, (ctx) => {
    const { motion, desk } = ctx.conditions;
    const cleanups = [
      heroScene(motion), storyScene(motion), sunScene(motion), formulaScene(motion), fewerScene(motion),
      marqueeScene(motion), ritualScene(motion && desk), swapScene(motion), stackScene(motion), ctaScene(motion),
    ];
    return () => cleanups.forEach((fn) => typeof fn === 'function' && fn());
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
}
