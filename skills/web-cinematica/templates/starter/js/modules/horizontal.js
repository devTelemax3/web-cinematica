// Galería horizontal fijada: el scroll vertical desplaza una pista horizontal.
//   <section data-horizontal> <div class="h-track"> <article>…</article> … </div> </section>
// En móvil (< 768px) o con reduced motion se convierte en scroll horizontal nativo con snap.
import { gsap, prefersReduced, isMobile } from '../core.js';

export default function initHorizontal(root = document) {
  root.querySelectorAll('[data-horizontal]').forEach((section) => {
    const track = section.querySelector('.h-track');
    if (!track) return;
    if (prefersReduced || isMobile()) { section.classList.add('is-native'); return; }
    const distance = () => track.scrollWidth - innerWidth;
    const tween = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: section, start: 'top top', end: () => `+=${distance()}`,
        pin: true, scrub: 1, invalidateOnRefresh: true,
      },
    });
    // Parallax interno de cada imagen mientras la pista se mueve.
    track.querySelectorAll('img').forEach((img) => {
      gsap.fromTo(img, { xPercent: -8 }, {
        xPercent: 8, ease: 'none',
        scrollTrigger: { trigger: img, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
      });
    });
  });
}
