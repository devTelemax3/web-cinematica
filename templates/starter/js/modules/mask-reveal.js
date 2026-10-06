// Revelados por máscara ligados al scroll.
//
// 1) Antes / después (reformas, estética dental, interiorismo, restauración de coches):
//   <div class="compare" data-compare>
//     <img src="antes.webp" alt="Antes">  <img src="despues.webp" alt="Después">
//     <span class="compare__handle"></span>
//   </div>
//   El 1.er hijo es "antes" (izquierda), el 2.º "después" (derecha). Con el scroll el divisor barre de
//   derecha a izquierda descubriendo el "después" hasta la mitad; también se puede arrastrar.
//
// 2) Imagen/vídeo que se expande de ventana pequeña a pantalla completa:
//   <div data-expand><img …></div>
//
// 3) Cortina por clip-path al entrar: [data-curtain="up|left|circle"]
import { gsap, prefersReduced } from '../core.js';

export default function initMaskReveal(root = document) {
  root.querySelectorAll('[data-compare]').forEach((el) => {
    const set = (v) => el.style.setProperty('--pos', `${Math.max(0, Math.min(100, v))}%`);
    set(prefersReduced ? 50 : 100);
    if (!prefersReduced) {
      const st = { v: 100 };
      gsap.to(st, {
        v: 50, ease: 'none', onUpdate: () => set(st.v),
        scrollTrigger: { trigger: el, start: 'top 70%', end: 'bottom 40%', scrub: 1 },
      });
    }
    let dragging = false;
    const move = (e) => {
      if (!dragging) return;
      const r = el.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    };
    el.addEventListener('pointerdown', (e) => { dragging = true; el.setPointerCapture(e.pointerId); move(e); });
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', () => { dragging = false; });
  });

  if (prefersReduced) return;

  root.querySelectorAll('[data-expand]').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(22% 30% 22% 30% round 24px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 85%', end: 'center center', scrub: 1 },
    });
    const media = el.querySelector('img,video,canvas');
    if (media) gsap.fromTo(media, { scale: 1.3 }, {
      scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'center center', scrub: 1 },
    });
  });

  const shapes = {
    up: ['inset(100% 0 0 0)', 'inset(0% 0 0 0)'],
    left: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'],
    circle: ['circle(0% at 50% 50%)', 'circle(75% at 50% 50%)'],
  };
  root.querySelectorAll('[data-curtain]').forEach((el) => {
    const [from, to] = shapes[el.dataset.curtain] || shapes.up;
    gsap.fromTo(el, { clipPath: from }, {
      clipPath: to, duration: 1.4, ease: 'expo.inOut',
      scrollTrigger: { trigger: el, start: 'top 80%', once: true },
    });
  });
}
