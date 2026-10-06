// Motion graphics como código (alternativa a After Effects para tipografía cinética,
// diagramas explicativos, gráficos de datos, loops geométricos e intros de marca).
//
// Cada visual se define en código y se coloca en una timeline GSAP con tiempos explícitos.
// Escenario fijo 1920×1080 que se escala a la ventana. Controles: espacio = pausa,
// ←/→ = ±1 s, ?t=5 en la URL para saltar al segundo 5, ?record → sin controles (para grabar).
//
// Uso (ver motion.html):
//   import { createMotion } from './js/modules/motion-sequence.js';
//   const m = createMotion(document.querySelector('.mg-stage'));
//   m.grid(0, { duration: 15 })
//    .kinetic('>', '¿Y si te dijera…', { y: 420, size: 120, hold: 1.6 })
//    .diagram('>', ['Idea', 'Código', 'Animación'])
//    .curve('>', { label: 'easeInOut' })
//    .finish();
// El primer argumento es el segundo de entrada; '>' = justo cuando termina el bloque anterior
// (o '>-0.3' para solapar 0,3 s, '>+0.5' para dejar medio segundo de pausa).
import { gsap, SplitText } from '../core.js';

const SVGNS = 'http://www.w3.org/2000/svg';

export function createMotion(stage, { width = 1920, height = 1080 } = {}) {
  const params = new URLSearchParams(location.search);
  const recording = params.has('record');
  stage.style.width = width + 'px';
  stage.style.height = height + 'px';
  const fit = () => {
    const s = Math.min(innerWidth / width, innerHeight / height);
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  };
  addEventListener('resize', fit);
  fit();

  const tl = gsap.timeline({ paused: true });
  // Cursor de tiempo: fin del último bloque añadido.
  let cursor = 0;
  const T = (at) => {
    if (typeof at === 'number') return at;
    const m = String(at ?? '>').match(/^>([+-][\d.]+)?$/);
    return Math.max(0, cursor + (m && m[1] ? parseFloat(m[1]) : 0));
  };
  const done = (end) => { cursor = Math.max(cursor, end); };
  const add = (html, cls = '') => {
    const el = document.createElement('div');
    el.className = `mg-el ${cls}`;
    el.innerHTML = html;
    stage.appendChild(el);
    return el;
  };
  const svg = (w = width, h = height) => {
    const s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', `0 0 ${w} ${h}`);
    s.setAttribute('class', 'mg-el mg-svg');
    stage.appendChild(s);
    return s;
  };
  const path = (parent, d, cls = 'mg-stroke') => {
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('class', cls);
    parent.appendChild(p);
    const len = p.getTotalLength();
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    return { p, len };
  };

  const api = {
    tl,
    stage,

    // Retícula HUD con líneas que se dibujan + marcas de esquina + timecode.
    grid(at = 0, { duration = 15, step = 120 } = {}) {
      at = T(at);
      const s = svg();
      const lines = [];
      for (let x = step; x < width; x += step) lines.push(path(s, `M${x} 0 V${height}`, 'mg-grid'));
      for (let y = step; y < height; y += step) lines.push(path(s, `M0 ${y} H${width}`, 'mg-grid'));
      tl.to(lines.map((l) => l.p), { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', stagger: 0.015 }, at);
      const tc = add('<span class="mg-tc">00:00:00</span><span class="mg-tag" data-tag>SEQ_01 // REC</span>', 'mg-hud');
      const counter = { t: 0 };
      tl.to(counter, {
        t: duration, duration, ease: 'none',
        onUpdate: () => {
          const f = Math.floor((counter.t % 1) * 24);
          tc.firstChild.textContent = `00:${String(Math.floor(counter.t)).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
        },
      }, at);
      tl.from(tc, { opacity: 0, duration: 0.6 }, at + 0.4);
      return api;
    },

    // Tipografía cinética. mode: chars | words | lines. accent: palabra a resaltar.
    kinetic(at, text, { x = 160, y = 440, size = 110, hold = 1.5, mode = 'chars', accent, out = 'up', weight = 800 } = {}) {
      at = T(at);
      const html = accent ? text.replace(accent, `<em>${accent}</em>`) : text;
      const el = add(`<h2 style="font-size:${size}px;font-weight:${weight}">${html}</h2>`, 'mg-text');
      gsap.set(el, { left: x, top: y });
      const split = SplitText.create(el.firstChild, { type: mode === 'chars' ? 'words,chars' : mode, mask: mode === 'lines' ? 'lines' : undefined });
      const parts = mode === 'chars' ? split.chars : mode === 'words' ? split.words : split.lines;
      tl.from(parts, {
        yPercent: 110, opacity: 0, rotateX: -70, filter: 'blur(10px)', transformOrigin: '50% 100%',
        duration: 0.8, ease: 'expo.out', stagger: mode === 'chars' ? 0.025 : 0.08,
      }, at);
      const end = at + 0.8 + hold;
      const outVars = out === 'up' ? { yPercent: -110, opacity: 0 } : out === 'blur' ? { filter: 'blur(14px)', opacity: 0, scale: 1.1 } : { opacity: 0 };
      tl.to(parts, { ...outVars, duration: 0.5, ease: 'expo.in', stagger: 0.012 }, end);
      done(end + 0.6);
      return api;
    },

    // Diagrama de nodos conectados que se encienden en secuencia (idea → proceso → resultado).
    diagram(at, labels, { y = 540, hold = 2.5 } = {}) {
      at = T(at);
      const gap = width / (labels.length + 1);
      const s = svg();
      const nodes = labels.map((label, i) => {
        const el = add(`<span>${label}</span>`, 'mg-node');
        gsap.set(el, { left: gap * (i + 1), top: y, xPercent: -50, yPercent: -50 });
        return el;
      });
      const links = labels.slice(1).map((_, i) => path(s, `M${gap * (i + 1) + 120} ${y} C ${gap * (i + 1.5)} ${y - 90}, ${gap * (i + 1.5)} ${y + 90}, ${gap * (i + 2) - 120} ${y}`));
      nodes.forEach((n, i) => {
        tl.from(n, { scale: 0.6, opacity: 0, duration: 0.5, ease: 'back.out(2)' }, at + i * 0.6);
        if (links[i]) tl.to(links[i].p, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' }, at + i * 0.6 + 0.3);
        tl.to(n, { '--on': 1, duration: 0.2 }, at + i * 0.6 + 0.4);
      });
      const end = at + labels.length * 0.6 + hold;
      tl.to([...nodes, s], { opacity: 0, duration: 0.5 }, end);
      done(end + 0.5);
      return api;
    },

    // Curva de easing dibujada con un punto que la recorre (explica "transiciones suaves").
    curve(at, { label = 'cubic-bezier(.7,0,.3,1)', hold = 1.5 } = {}) {
      at = T(at);
      const box = { x: 560, y: 260, w: 800, h: 560 };
      const s = svg();
      const frame = path(s, `M${box.x} ${box.y} V${box.y + box.h} H${box.x + box.w}`, 'mg-grid mg-axis');
      const d = `M${box.x} ${box.y + box.h} C ${box.x + box.w * 0.7} ${box.y + box.h}, ${box.x + box.w * 0.3} ${box.y}, ${box.x + box.w} ${box.y}`;
      const c = path(s, d, 'mg-stroke mg-glow');
      const dot = document.createElementNS(SVGNS, 'circle');
      dot.setAttribute('r', 12); dot.setAttribute('class', 'mg-dot');
      s.appendChild(dot);
      const cap = add(`<span>${label}</span>`, 'mg-caption');
      gsap.set(cap, { left: box.x, top: box.y + box.h + 40 });
      const prog = { p: 0 };
      tl.to(frame.p, { strokeDashoffset: 0, duration: 0.6 }, at)
        .to(c.p, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, at + 0.3)
        .to(prog, {
          p: 1, duration: 1.4, ease: 'power2.inOut',
          onUpdate: () => { const pt = c.p.getPointAtLength(prog.p * c.len); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); },
        }, at + 0.3)
        .from(cap, { opacity: 0, y: 20, duration: 0.5 }, at + 0.6)
        .to([s, cap], { opacity: 0, duration: 0.5 }, at + 1.7 + hold);
      done(at + 2.2 + hold);
      return api;
    },

    // Formas geométricas en bucle alrededor de una palabra grande.
    shapes(at, word = 'MOTION', { hold = 2 } = {}) {
      at = T(at);
      const title = add(`<h2>${word}</h2>`, 'mg-big');
      const shapes = ['mg-sq', 'mg-ci', 'mg-tri'].map((k, i) => {
        const el = add('', `mg-shape ${k}`);
        gsap.set(el, { left: 560 + i * 400, top: 720 });
        return el;
      });
      tl.from(title, { scale: 1.6, opacity: 0, filter: 'blur(20px)', duration: 0.9, ease: 'expo.out' }, at)
        .from(shapes, { y: 200, opacity: 0, rotate: -180, duration: 0.9, ease: 'expo.out', stagger: 0.12 }, at + 0.3)
        .to(shapes, { rotate: '+=180', y: '-=40', duration: hold, ease: 'sine.inOut', stagger: 0.1 }, at + 1.2)
        .to([title, ...shapes], { opacity: 0, scale: 0.9, duration: 0.5, ease: 'expo.in' }, at + 1.2 + hold);
      done(at + 1.7 + hold);
      return api;
    },

    // Barras de datos animadas.
    bars(at, data, { title = '', hold = 2 } = {}) {
      at = T(at);
      const max = Math.max(...data.map((d) => d.value));
      const el = add(`<h3>${title}</h3><div class="mg-bars">${data.map((d) => `<div><i style="--h:${(d.value / max) * 100}%"></i><b>${d.value}</b><span>${d.label}</span></div>`).join('')}</div>`, 'mg-chart');
      tl.from(el.querySelector('h3'), { opacity: 0, y: 30, duration: 0.6 }, at)
        .from(el.querySelectorAll('i'), { scaleY: 0, transformOrigin: '50% 100%', duration: 1, ease: 'expo.out', stagger: 0.1 }, at + 0.3)
        .from(el.querySelectorAll('b,span'), { opacity: 0, duration: 0.4, stagger: 0.05 }, at + 0.8)
        .to(el, { opacity: 0, duration: 0.5 }, at + 1.3 + hold);
      done(at + 1.8 + hold);
      return api;
    },

    // Logo / cierre de marca con destello.
    outro(at, brand, tagline = '') {
      at = T(at);
      const el = add(`<h2>${brand}</h2><p>${tagline}</p>`, 'mg-outro');
      const flash = add('', 'mg-flash');
      tl.fromTo(flash, { opacity: 0 }, { opacity: 1, duration: 0.15, yoyo: true, repeat: 1 }, at)
        .from(el.querySelector('h2'), { letterSpacing: '0.6em', opacity: 0, duration: 1.4, ease: 'expo.out' }, at + 0.1)
        .from(el.querySelector('p'), { opacity: 0, y: 20, duration: 0.8 }, at + 0.7);
      done(at + 1.5);
      return api;
    },

    // Arranca (con controles salvo en ?record).
    finish() {
      const t0 = parseFloat(params.get('t') || '0');
      if (!recording) {
        addEventListener('keydown', (e) => {
          if (e.code === 'Space') { e.preventDefault(); tl.paused(!tl.paused()); }
          if (e.code === 'ArrowRight') tl.seek(tl.time() + 1);
          if (e.code === 'ArrowLeft') tl.seek(Math.max(0, tl.time() - 1));
        });
        const bar = document.createElement('div');
        bar.className = 'mg-progress';
        document.body.appendChild(bar);
        tl.eventCallback('onUpdate', () => bar.style.setProperty('--p', tl.progress()));
      }
      window.__motion = tl; // usado por scripts/grabar-video.mjs
      console.info(`[motion] duración total: ${tl.duration().toFixed(2)} s`);
      tl.seek(t0).play();
      return api;
    },
  };
  return api;
}
