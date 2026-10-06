// Trazos SVG que se dibujan con el scroll (arco de luz de la sonrisa, firmas, planos, diagramas).
//   <svg …><path data-draw d="…"/></svg>
//   data-draw-scrub="false" → se dibuja una vez al entrar en vez de ir ligado al scroll
//   data-draw-start="top 80%"  data-draw-end="top 30%"
// Añade class="glow-stroke" al <path> para el brillo (ver base.css).
import { gsap, prefersReduced, opt } from '../core.js';

export default function initSvgDraw(root = document) {
  root.querySelectorAll('[data-draw]').forEach((path) => {
    const len = path.getTotalLength();
    path.style.strokeDasharray = `${len}`;
    if (prefersReduced) { path.style.strokeDashoffset = '0'; return; }
    const trigger = path.closest('section') || path;
    const scrub = opt(path, 'drawScrub', true);
    gsap.fromTo(path, { strokeDashoffset: len }, {
      strokeDashoffset: 0,
      ease: scrub ? 'none' : 'power2.inOut',
      duration: scrub ? undefined : 2.2,
      scrollTrigger: scrub
        ? { trigger, start: path.dataset.drawStart || 'top 75%', end: path.dataset.drawEnd || 'center 45%', scrub: 1 }
        : { trigger, start: path.dataset.drawStart || 'top 75%', once: true },
    });
  });
}
