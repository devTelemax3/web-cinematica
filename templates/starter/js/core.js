// Núcleo compartido: GSAP + ScrollTrigger + Lenis sincronizados.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger.js';
import { SplitText } from 'gsap/SplitText.js';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

export const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isTouch = matchMedia('(hover: none)').matches;
export const isMobile = () => innerWidth < 768;

// Lee un token CSS de :root (p. ej. cssVar('--accent')).
export const cssVar = (name, el = document.documentElement) =>
  getComputedStyle(el).getPropertyValue(name).trim();

// Lee atributos data-* numéricos/booleanos con valor por defecto.
export function opt(el, key, fallback) {
  const raw = el.dataset[key];
  if (raw === undefined) return fallback;
  if (raw === '' || raw === 'true') return true;
  if (raw === 'false') return false;
  const n = Number(raw);
  return Number.isNaN(n) ? raw : n;
}

let lenis = null;
export function initSmoothScroll() {
  if (prefersReduced) return null;
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  window.lenis = lenis; // accesible para depurar y para scripts/preview.mjs
  // Enlaces internos con scroll suave.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: 0, duration: 1.4 });
  });
  return lenis;
}
export const getLenis = () => lenis;

export { gsap, ScrollTrigger, SplitText };
