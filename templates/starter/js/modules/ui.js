// Detalles de UI: preloader, cursor, botones magnéticos, texto "decodificado", contadores, parallax.
//   #preloader con .preloader__count           → contador 0–100 y salida en cortina
//   [data-cursor] en <body>                     → cursor circular que crece sobre a/button/[data-cursor-label]
//   [data-magnetic]                             → el botón sigue al cursor
//   [data-scramble]                             → texto que se "decodifica" al entrar (HUD, etiquetas)
//   [data-counter="1250"] data-suffix="+"       → contador animado
//   [data-parallax="0.2"]                       → desplazamiento vertical relativo al scroll
//   [data-marquee]                              → cinta infinita (duplica el contenido)
//   header.nav                                  → se oculta al bajar y aparece al subir
import { gsap, prefersReduced, isTouch, opt } from '../core.js';

export function initPreloader(onDone) {
  const el = document.getElementById('preloader');
  if (!el) { onDone?.(); return; }
  const counter = el.querySelector('.preloader__count');
  const st = { v: 0 };
  const tl = gsap.timeline({ onComplete: () => { el.remove(); onDone?.(); } });
  tl.to(st, { v: 100, duration: prefersReduced ? 0.1 : 1.6, ease: 'power2.inOut', onUpdate: () => { if (counter) counter.textContent = Math.round(st.v); } })
    .to(el, { clipPath: 'inset(0 0 100% 0)', duration: prefersReduced ? 0.1 : 1.1, ease: 'expo.inOut' }, '+=0.15');
}

export default function initUI(root = document) {
  // Navegación que se esconde al bajar.
  const nav = root.querySelector('header.nav');
  if (nav) {
    let last = 0;
    addEventListener('scroll', () => {
      const y = scrollY;
      nav.classList.toggle('is-hidden', y > last && y > 200);
      nav.classList.toggle('is-scrolled', y > 40);
      last = y;
    }, { passive: true });
  }

  root.querySelectorAll('[data-counter]').forEach((el) => {
    const end = opt(el, 'counter', 0), suffix = el.dataset.suffix || '';
    const st = { v: prefersReduced ? end : 0 };
    const fmt = () => { el.textContent = Math.round(st.v).toLocaleString(document.documentElement.lang || undefined) + suffix; };
    fmt();
    if (!prefersReduced) gsap.to(st, { v: end, duration: 2, ease: 'power2.out', onUpdate: fmt, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  root.querySelectorAll('[data-marquee]').forEach((el) => {
    el.innerHTML += el.innerHTML; // duplica para el bucle
    if (prefersReduced) return;
    gsap.to(el, { xPercent: -50, ease: 'none', repeat: -1, duration: opt(el, 'marquee', 30) || 30 });
  });

  if (prefersReduced) return;

  root.querySelectorAll('[data-parallax]').forEach((el) => {
    const f = opt(el, 'parallax', 0.2);
    gsap.fromTo(el, { yPercent: -f * 100 }, {
      yPercent: f * 100, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  const glyphs = '!<>-_\\/[]{}—=+*^?#01';
  root.querySelectorAll('[data-scramble]').forEach((el) => {
    const final = el.textContent;
    const run = () => {
      const st = { p: 0 };
      gsap.to(st, {
        p: 1, duration: Math.min(1.6, 0.4 + final.length * 0.03), ease: 'none',
        onUpdate: () => {
          const n = Math.floor(st.p * final.length);
          el.textContent = final.slice(0, n) + [...final.slice(n)].map((c) => (c === ' ' ? ' ' : glyphs[(Math.random() * glyphs.length) | 0])).join('');
        },
        onComplete: () => { el.textContent = final; },
      });
    };
    new IntersectionObserver(([e], io) => { if (e.isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.6 }).observe(el);
  });

  if (isTouch) return;

  root.querySelectorAll('[data-magnetic]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    const s = opt(el, 'magnetic', 0.35) || 0.35;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * s);
      y((e.clientY - r.top - r.height / 2) * s);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });

  if (document.body.hasAttribute('data-cursor')) {
    const c = document.createElement('div');
    c.className = 'cursor';
    c.innerHTML = '<span class="cursor__label"></span>';
    document.body.appendChild(c);
    const label = c.firstChild;
    const cx = gsap.quickTo(c, 'x', { duration: 0.35, ease: 'power3.out' });
    const cy = gsap.quickTo(c, 'y', { duration: 0.35, ease: 'power3.out' });
    addEventListener('pointermove', (e) => { cx(e.clientX); cy(e.clientY); });
    addEventListener('pointerover', (e) => {
      const t = e.target.closest('a,button,[data-cursor-label],[data-hero-drag]');
      c.classList.toggle('is-hover', !!t);
      label.textContent = t?.dataset.cursorLabel || (t?.hasAttribute('data-hero-drag') ? 'Arrastra' : '');
    });
  }
}
