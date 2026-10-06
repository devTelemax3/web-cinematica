// Secuencia de frames scrubbeada con el scroll (efecto "el traje se monta al hacer scroll").
// Marcado:
//   <section data-sequence data-src="assets/frames/traje_{i}.webp" data-frames="120"
//            data-pad="4" data-start="1" data-length="400">
//     <canvas></canvas>
//     <div data-chapter="0.00">…texto del capítulo 1…</div>
//     <div data-chapter="0.35">…capítulo 2…</div>
//   </section>
// data-src-mobile="assets/frames/m/frame_{i}.webp" → frames a mitad de resolución en móvil (los genera el script).
// data-fit="contain" → encaja el frame entero en vez de recortarlo (cover por defecto).
// data-length = alto de scroll en % de viewport durante el que la sección está fijada.
// data-chapter = progreso (0–1) en el que aparece cada bloque de texto; se oculta al llegar el siguiente.
// Genera los frames con scripts/video-a-frames.sh.
import { gsap, ScrollTrigger, prefersReduced, opt, isMobile } from '../core.js';

export default function initImageSequences(root = document) {
  root.querySelectorAll('[data-sequence]').forEach(setup);
}

function setup(section) {
  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const pattern = (isMobile() && section.dataset.srcMobile) || section.dataset.src;
  const count = opt(section, 'frames', 60);
  const pad = opt(section, 'pad', 4);
  const first = opt(section, 'start', 1);
  // En móvil se usa uno de cada dos frames para ahorrar memoria y datos.
  const step = isMobile() ? 2 : 1;
  const urls = [];
  for (let i = 0; i < count; i += step) {
    urls.push(pattern.replace('{i}', String(i + first).padStart(pad, '0')));
  }

  const frames = new Array(urls.length);
  const state = { frame: 0 };
  let lastDrawn = -1;

  const load = (i) => {
    if (frames[i]) return frames[i];
    const img = new Image();
    img.decoding = 'async';
    img.src = urls[i];
    img.onload = () => { if (Math.round(state.frame) === i || lastDrawn === -1) draw(); };
    frames[i] = img;
    return img;
  };

  function resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    lastDrawn = -1;
    draw();
  }

  // Dibuja el frame más cercano ya cargado (evita parpadeos mientras se cargan).
  function draw() {
    let i = Math.round(state.frame);
    let img = load(i);
    if (!img.complete || !img.naturalWidth) {
      for (let d = 1; d < frames.length; d++) {
        const cand = frames[i - d] || frames[i + d];
        if (cand && cand.complete && cand.naturalWidth) { img = cand; break; }
      }
      if (!img.complete || !img.naturalWidth) return;
    }
    if (i === lastDrawn && img === frames[i]) return;
    lastDrawn = i;
    const { width: cw, height: ch } = canvas;
    const fit = section.dataset.fit === 'contain' ? Math.min : Math.max;
    const s = fit(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  }

  // Precarga: primero el frame 0, luego el resto en segundo plano.
  load(0);
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
  idle(() => urls.forEach((_, i) => load(i)));

  addEventListener('resize', resize);
  resize();

  const chapters = [...section.querySelectorAll('[data-chapter]')]
    .map((el) => ({ el, at: parseFloat(el.dataset.chapter) }))
    .sort((a, b) => a.at - b.at);

  if (prefersReduced) {
    // Sin animación: frame final y todos los capítulos visibles en flujo normal.
    state.frame = frames.length - 1;
    section.classList.add('is-static');
    draw();
    return;
  }

  const setChapter = (p) => {
    chapters.forEach((c, idx) => {
      const next = chapters[idx + 1];
      const active = p >= c.at && (!next || p < next.at);
      c.el.classList.toggle('is-active', active);
    });
  };

  gsap.to(state, {
    frame: frames.length - 1,
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: `+=${opt(section, 'length', 400)}%`,
      pin: true,
      scrub: 0.6,
      onUpdate: (st) => setChapter(st.progress),
    },
    onUpdate: draw,
  });
  setChapter(0);
  ScrollTrigger.refresh();
}
