// Tipografía cinética: [data-split] revela por líneas, palabras o letras al entrar en pantalla.
//   data-split="lines|words|chars"  (por defecto lines)
//   data-split-scrub                 → el progreso va ligado al scroll en lugar de dispararse
//   data-split-delay="0.2"
// [data-fade] → aparición simple (opacidad + desplazamiento) para bloques.
import { gsap, SplitText, prefersReduced, opt } from '../core.js';

export default function initRevealText(root = document) {
  if (prefersReduced) return;

  root.querySelectorAll('[data-split]').forEach((el) => {
    const type = el.dataset.split || 'lines';
    const scrub = opt(el, 'splitScrub', false);
    const delay = opt(el, 'splitDelay', 0);
    SplitText.create(el, {
      type: type === 'chars' ? 'words,chars' : type === 'words' ? 'lines,words' : 'lines',
      mask: type === 'chars' ? undefined : 'lines',
      autoSplit: true,
      onSplit(self) {
        const targets = type === 'chars' ? self.chars : type === 'words' ? self.words : self.lines;
        return gsap.from(targets, {
          yPercent: type === 'chars' ? 0 : 110,
          opacity: type === 'chars' ? 0 : 1,
          filter: type === 'chars' ? 'blur(8px)' : 'none',
          duration: type === 'chars' ? 0.9 : 1.1,
          ease: 'expo.out',
          stagger: type === 'chars' ? 0.025 : 0.08,
          delay,
          scrollTrigger: scrub
            ? { trigger: el, start: 'top 85%', end: 'top 35%', scrub: 1 }
            : { trigger: el, start: 'top 85%', once: true },
        });
      },
    });
  });

  root.querySelectorAll('[data-fade]').forEach((el) => {
    gsap.from(el, {
      y: opt(el, 'fadeY', 40),
      opacity: 0,
      duration: 1.2,
      ease: 'power3.out',
      delay: opt(el, 'fadeDelay', 0),
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
}
