// Tarjetas que se inclinan hacia la mano/cursor con reflejo de luz.
//   <article data-tilt data-tilt-max="12"> … <span class="glare"></span> </article>
// El reflejo usa las variables CSS --gx/--gy (ver .glare en base.css).
import { gsap, prefersReduced, isTouch, opt } from '../core.js';

export default function initTiltCards(root = document) {
  const cards = root.querySelectorAll('[data-tilt]');
  if (prefersReduced) return;

  cards.forEach((card) => {
    const max = opt(card, 'tiltMax', 10);
    gsap.set(card, { transformPerspective: 900, transformStyle: 'preserve-3d' });
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    const lift = gsap.quickTo(card, 'z', { duration: 0.6, ease: 'power3.out' });

    if (isTouch) {
      // En táctil: ligera inclinación según la posición en pantalla al hacer scroll.
      gsap.fromTo(card, { rotationX: 8 }, {
        rotationX: -8, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
      });
      return;
    }

    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      rx(-py * max * 2); ry(px * max * 2); lift(30);
      card.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
      card.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
    });
    card.addEventListener('pointerleave', () => { rx(0); ry(0); lift(0); });
  });

  // Entrada escalonada de grupos de tarjetas: [data-tilt-group]
  root.querySelectorAll('[data-tilt-group]').forEach((group) => {
    gsap.from(group.querySelectorAll('[data-tilt]'), {
      y: 80, rotationX: -25, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1,
      scrollTrigger: { trigger: group, start: 'top 80%', once: true },
    });
  });
}
