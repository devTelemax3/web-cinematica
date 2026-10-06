// Arranque: solo se descargan los módulos cuyos atributos aparecen en la página.
import { initSmoothScroll, ScrollTrigger } from './core.js';
import initUI, { initPreloader } from './modules/ui.js';

const MODULES = [
  ['[data-hero3d]', () => import('./modules/hero-object.js')],
  ['[data-sequence]', () => import('./modules/image-sequence.js')],
  ['[data-split],[data-fade]', () => import('./modules/reveal-text.js')],
  ['[data-tilt]', () => import('./modules/tilt-cards.js')],
  ['[data-draw]', () => import('./modules/svg-draw.js')],
  ['[data-aurora]', () => import('./modules/aurora.js')],
  ['[data-particles]', () => import('./modules/particles.js')],
  ['[data-compare],[data-expand],[data-curtain]', () => import('./modules/mask-reveal.js')],
  ['[data-horizontal]', () => import('./modules/horizontal.js')],
];

async function boot() {
  initSmoothScroll();
  const present = MODULES.filter(([sel]) => document.querySelector(sel));
  const loaded = await Promise.all(present.map(([, load]) => load()));
  // Orden fijo: los pins (secuencias, horizontales) antes que lo que depende de su altura.
  loaded.forEach((m) => m.default());
  initUI();
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

initPreloader(() => document.body.classList.add('is-ready'));
boot();
