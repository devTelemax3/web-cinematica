/* ==========================================================================
   Carta viva · Leña & Masa. Script clásico (sin módulos ni dependencias):
   funciona abriendo index.html con doble clic.
   Edita CARTA para cambiar el catálogo. Para usar una foto real en un plato
   añade `foto: 'img/plato.png'`: se muestra un <img> redondo en vez del SVG.
   ========================================================================== */
(function () {
  'use strict';

  /* ===== DATOS ===== */
  // g:'m' = nombre masculino, pl:true = plural (solo para los avisos «añadido/a/s»).
  // Los platos con `ingredientes` se dibujan y tienen ficha con selector de tamaño.
  const CARTA = [
    { id: 'margarita', cat: 'pizzas', nombre: 'Margarita', chip: 'Margarita', precio: 9.5,
      corta: 'Tomate, mozzarella fresca y albahaca',
      desc: 'La de siempre, bien hecha: tomate de pera machacado a mano, mozzarella fresca y albahaca que entra al final para que huela al llegar a la mesa.',
      ingredientes: ['mozzarella', 'albahaca'], alergenos: ['gluten', 'lacteos'] },
    { id: 'diavola', cat: 'pizzas', nombre: 'Diavola', chip: 'Diavola', precio: 11.5,
      corta: 'Salami picante, guindilla y aceitunas',
      desc: 'Salami picante curado en casa, guindilla y aceitunas negras sobre mozzarella. Pica lo justo para pedir otra bebida.',
      ingredientes: ['mozzarella', 'pepperoni', 'guindilla', 'aceituna'], alergenos: ['gluten', 'lacteos'] },
    { id: 'bosque', cat: 'pizzas', nombre: 'Del bosque', chip: 'Del bosque', precio: 12,
      corta: 'Setas, cebolla morada y parmesano',
      desc: 'Setas salteadas con ajo, cebolla morada en pluma y virutas de parmesano. Terrosa, jugosa y con el borde bien tostado.',
      ingredientes: ['mozzarella', 'seta', 'cebolla', 'parmesano'], alergenos: ['gluten', 'lacteos'] },
    { id: 'cuatro-quesos', cat: 'pizzas', nombre: 'Cuatro quesos', chip: '4 quesos', precio: 12.5,
      corta: 'Mozzarella, gorgonzola, parmesano y fontina',
      desc: 'Cuatro quesos que se funden en el horno: mozzarella, gorgonzola, parmesano y fontina. Para quien no quiere complicarse.',
      ingredientes: ['mozzarella', 'gorgonzola', 'parmesano', 'albahaca'], alergenos: ['gluten', 'lacteos'] },
    { id: 'napolitana', cat: 'pizzas', nombre: 'Napolitana', precio: 11,
      corta: 'Anchoas del Cantábrico, aceitunas y albahaca',
      desc: 'Anchoas del Cantábrico, aceitunas negras y albahaca sobre tomate y mozzarella. Salada, intensa y muy de mar.',
      ingredientes: ['mozzarella', 'anchoa', 'aceituna', 'albahaca'], alergenos: ['gluten', 'lacteos', 'pescado'] },
    { id: 'mediterranea', cat: 'pizzas', nombre: 'Mediterránea', precio: 12,
      corta: 'Rúcula, piñones y parmesano',
      desc: 'Pesto suave con piñones, rúcula fresca que se pone al salir del horno y virutas de parmesano.',
      ingredientes: ['mozzarella', 'rucula', 'pinon', 'parmesano'], alergenos: ['gluten', 'lacteos', 'frutos-secos'] },

    { id: 'burrata', cat: 'entrantes', nombre: 'Burrata con tomate asado', g: 'f', precio: 8.5, corta: 'Con aceite de oliva y pan tostado' },
    { id: 'croquetas', cat: 'entrantes', nombre: 'Croquetas de jamón', g: 'f', pl: true, precio: 7.5, corta: 'Seis unidades, bechamel cremosa' },
    { id: 'focaccia', cat: 'entrantes', nombre: 'Focaccia de romero', g: 'f', precio: 5, corta: 'Con sal en escamas, recién horneada' },
    { id: 'ensalada', cat: 'entrantes', nombre: 'Ensalada de temporada', g: 'f', precio: 8, corta: 'Hojas, fruta y vinagreta de miel' },
    { id: 'patatas', cat: 'entrantes', nombre: 'Patatas al horno de leña', g: 'f', pl: true, precio: 5.5, corta: 'Con romero y alioli de la casa' },

    { id: 'tiramisu', cat: 'postres', nombre: 'Tiramisú de la casa', g: 'm', precio: 6, corta: 'Café, mascarpone y cacao' },
    { id: 'cannolo', cat: 'postres', nombre: 'Cannolo siciliano', g: 'm', precio: 5.5, corta: 'Crema de ricota y pistacho picado' },
    { id: 'tarta-queso', cat: 'postres', nombre: 'Tarta de queso al horno', g: 'f', precio: 6, corta: 'Cremosa por dentro, tostada por fuera' },
    { id: 'helado', cat: 'postres', nombre: 'Helado artesano', g: 'm', precio: 4.5, corta: 'Dos bolas a elegir' },
    { id: 'panna-cotta', cat: 'postres', nombre: 'Panna cotta de frutos rojos', g: 'f', precio: 5.5, corta: 'Con coulis de frambuesa' },

    { id: 'agua', cat: 'bebidas', nombre: 'Agua mineral', g: 'f', precio: 2.2, corta: 'Con o sin gas' },
    { id: 'refresco', cat: 'bebidas', nombre: 'Refresco', g: 'm', precio: 2.8, corta: 'Cola, naranja o limón' },
    { id: 'cerveza', cat: 'bebidas', nombre: 'Cerveza artesana', g: 'f', precio: 3.8, corta: 'Rubia, de barril' },
    { id: 'vino', cat: 'bebidas', nombre: 'Vino de la casa', g: 'm', precio: 4, corta: 'Copa, tinto o blanco' },
    { id: 'limonada', cat: 'bebidas', nombre: 'Limonada con menta', g: 'f', precio: 3.5, corta: 'Hecha al momento' },
    { id: 'cafe', cat: 'bebidas', nombre: 'Café', g: 'm', precio: 1.8, corta: 'Solo, cortado o con leche' }
  ];

  const TAMANOS = {
    individual: { nombre: 'Individual', mult: 1 },
    mediana: { nombre: 'Mediana', mult: 1.4 },
    familiar: { nombre: 'Familiar', mult: 1.9 }
  };

  // Iconos de alérgenos (viewBox 24, trazo): siempre van acompañados de texto.
  const ALERGENOS = {
    'gluten': { n: 'Gluten', ico: '<path d="M12 21V8"/><path d="M12 9c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4zM12 9c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4zM12 15c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4zM12 15c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4z"/>' },
    'lacteos': { n: 'Lácteos', ico: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>' },
    'frutos-secos': { n: 'Frutos secos', ico: '<ellipse cx="12" cy="13" rx="6" ry="7.5"/><path d="M12 5.5V20.5M12 5.5c0-2 1-3 3-3"/>' },
    'pescado': { n: 'Pescado', ico: '<path d="M3 12c3-5 9-6 14-2l4-3v10l-4-3c-5 4-11 3-14-2z"/><circle cx="8" cy="11" r=".8"/>' }
  };

  // Catálogo de ingredientes dibujables: capa (orden de apilado), n (piezas), esc (rango de escala), svg (forma en el origen).
  const ING = {
    mozzarella: { capa: 0, n: 7, esc: [0.9, 1.3], svg: '<ellipse rx="9" ry="7.5" class="f-moz"/>' },
    gorgonzola: { capa: 0, n: 5, esc: [0.8, 1.1], svg: '<ellipse rx="8" ry="6.5" class="f-gor"/><circle cx="-2" cy="-1" r="1.5" class="f-azul"/><circle cx="3" cy="1.5" r="1.2" class="f-azul"/>' },
    parmesano: { capa: 1, n: 6, esc: [0.8, 1.1], svg: '<path d="M-7 -3L7 -5L5 4L-6 5Z" class="f-par"/>' },
    pepperoni: { capa: 1, n: 9, esc: [0.9, 1.1], svg: '<circle r="7.5" class="f-pep"/><circle cx="-2.5" cy="-2" r="1.3" class="f-pep2"/><circle cx="2.5" cy="1.5" r="1.3" class="f-pep2"/><circle cx="-1" cy="3.5" r="1" class="f-pep2"/>' },
    seta: { capa: 1, n: 7, esc: [0.9, 1.15], svg: '<path d="M-8 1C-8 -8 8 -8 8 1Z" class="f-seta"/><path d="M-2.5 1H2.5V7H-2.5Z" class="f-seta-t"/>' },
    aceituna: { capa: 1, n: 8, esc: [0.9, 1.1], svg: '<circle r="4.6" class="f-ace"/><circle r="1.7" class="f-hueco"/>' },
    cebolla: { capa: 1, n: 6, esc: [0.9, 1.2], svg: '<path d="M-8 2A8 8 0 0 1 8 2" class="s-ceb"/>' },
    guindilla: { capa: 1, n: 6, esc: [0.9, 1.1], svg: '<path d="M-9 2Q0 -7 9 3Q0 0 -9 2Z" class="f-gui"/>' },
    anchoa: { capa: 1, n: 6, esc: [0.9, 1.1], svg: '<path d="M-9 1Q-4 -4 0 0T9 -1" class="s-anc"/>' },
    pinon: { capa: 1, n: 10, esc: [0.9, 1.1], svg: '<ellipse rx="3.4" ry="1.7" class="f-pin"/>' },
    rucula: { capa: 2, n: 7, esc: [0.8, 1], svg: '<path d="M0 0C-4 -5 -10 -3 -11 2C-5 3 -2 2 0 0Z" class="f-ruc"/><path d="M0 0C4 -5 10 -3 11 2C5 3 2 2 0 0Z" class="f-ruc"/>' },
    albahaca: { capa: 2, n: 5, esc: [0.9, 1.2], svg: '<path d="M0 -7C6 -5 6 4 0 8C-6 4 -6 -5 0 -7Z" class="f-alb"/><path d="M0 -6V7" class="s-vena"/>' }
  };
  const RADIO = 70; // radio útil del disco para colocar ingredientes

  /* ===== UTILIDADES ===== */
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  const clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  const EUR = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
  const fmt = function (n) { return EUR.format(n); };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Azar con semilla (hash FNV + mulberry32): el dibujo de cada plato es siempre el mismo.
  function rng(texto) {
    let a = 2166136261;
    for (let i = 0; i < texto.length; i++) { a ^= texto.charCodeAt(i); a = Math.imul(a, 16777619); }
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const porId = {};
  CARTA.forEach(function (p) { porId[p.id] = p; });
  const tieneFicha = function (p) { return !!(p.ingredientes && p.ingredientes.length); };
  const tamPorDefecto = function (p) { return tieneFicha(p) ? 'individual' : 'unico'; };
  function precioDe(p, tam) {
    if (!tieneFicha(p) || !TAMANOS[tam]) return p.precio;
    return Math.round(p.precio * TAMANOS[tam].mult * 2) / 2;
  }

  const anim = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) && !/[?&]anim=0(&|$)/.test(location.search);
  if (!anim) document.documentElement.classList.add('sin-anim');

  /* ===== DIBUJO DE LA PIZZA (SVG por código) ===== */
  // Reparte las piezas de cada ingrediente en espiral dentro del disco y les da un punto de partida fuera de él.
  function piezas(plato) {
    const azar = rng(plato.id);
    const lista = [];
    (plato.ingredientes || []).forEach(function (k) {
      const d = ING[k];
      if (!d) return;
      for (let j = 0; j < d.n; j++) lista.push({ k: k, capa: d.capa, esc: d.esc });
    });
    const M = lista.length;
    for (let i = M - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      const tmp = lista[i]; lista[i] = lista[j]; lista[j] = tmp;
    }
    return lista.map(function (it, i) {
      const r = RADIO * Math.sqrt((i + 0.5) / M);
      const a = i * 2.39996 + azar() * 0.4;
      const ini = azar() * Math.PI * 2;
      const dist = 150 + azar() * 90;
      it.i = i; it.n = M;
      it.x = r * Math.cos(a); it.y = r * Math.sin(a);
      it.r = azar() * 360;
      it.s = it.esc[0] + azar() * (it.esc[1] - it.esc[0]);
      it.sx = dist * Math.cos(ini); it.sy = dist * Math.sin(ini);
      it.sr = (azar() - 0.5) * 500;
      return it;
    });
  }

  function pizzaSVG(plato) {
    const f = function (n) { return n.toFixed(1); };
    const ps = piezas(plato).sort(function (a, b) { return a.capa - b.capa; });
    let s = '<svg class="pizza-svg" viewBox="-110 -110 220 220" aria-hidden="true" focusable="false">';
    s += '<circle r="100" class="f-crust"/><circle r="94" class="s-crust-int"/>';
    for (let k = 0; k < 14; k++) {
      const a = k * (Math.PI * 2 / 14) + 0.2;
      s += '<circle cx="' + f(97 * Math.cos(a)) + '" cy="' + f(97 * Math.sin(a)) + '" r="2.6" class="f-tost"/>';
    }
    s += '<circle r="86" class="f-salsa"/><circle r="81" class="f-queso"/><g class="ings">';
    ps.forEach(function (p) {
      s += '<g class="ing" data-i="' + p.i + '" data-n="' + p.n + '" data-x="' + f(p.x) + '" data-y="' + f(p.y) + '" data-r="' + f(p.r) + '" data-s="' + p.s.toFixed(2) +
        '" data-sx="' + f(p.sx) + '" data-sy="' + f(p.sy) + '" data-sr="' + f(p.sr) + '" transform="translate(' + f(p.x) + ' ' + f(p.y) + ') rotate(' + f(p.r) + ') scale(' + p.s.toFixed(2) + ')">' +
        ING[p.k].svg + '</g>';
    });
    return s + '</g></svg>';
  }

  // Foto real si el plato la trae; si no, el dibujo SVG.
  function dibujo(plato) {
    if (plato.foto) return '<img class="pizza-foto" src="' + esc(plato.foto) + '" alt="" width="400" height="400">';
    return pizzaSVG(plato);
  }

  /* ===== REFERENCIAS ===== */
  const escEl = $('#inicio');
  const pizzaWrap = $('#pizza');
  const pizzaRot = $('#pizza-rot');
  const lienzo = $('#pizza-lienzo');
  const etapas = $$('.etapa');
  const nombreEl = $('#plato-nombre');
  const precioEl = $('#plato-precio');
  const chipsEl = $('#chips');
  const rejilla = $('#rejilla');
  const tabsEl = $('#tabs');
  const panelCarta = $('#panel-carta');
  const lista = $('#lista');
  const pill = $('#btn-pedido');
  const contador = $('#contador');
  const toast = $('#toast');
  const dFicha = $('#ficha');
  const dPedido = $('#pedido');
  const pedLista = $('#pedido-lista');
  const pedVacio = $('#pedido-vacio');
  const pedPie = $('#pedido-pie');
  const pedTotal = $('#pedido-total');
  const pedEnviar = $('#pedido-enviar');

  /* ===== ESCENARIO: scroll + arrastre ===== */
  let p = anim ? 0 : 1;      // progreso suavizado (0→1)
  let manual = 0;            // giro manual acumulado (grados)
  let vel = 0;               // inercia del giro manual (grados/fotograma)
  let arrastrando = false, ultX = 0, ultT = 0;
  let raf = 0, etapaAct = -1, ings = [], activo = null, tCambio = 0;

  function enlazar() {
    ings = $$('.ing', lienzo).map(function (el) {
      const d = el.dataset;
      return { el: el, i: +d.i, n: +d.n, x: +d.x, y: +d.y, r: +d.r, s: +d.s, sx: +d.sx, sy: +d.sy, sr: +d.sr };
    });
  }

  function mostrarEtapa(i) {
    if (i === etapaAct) return;
    etapaAct = i;
    etapas.forEach(function (el, k) {
      el.classList.toggle('is-on', k === i);
      el.setAttribute('aria-hidden', k === i ? 'false' : 'true');
    });
  }

  function render() {
    const deg = (anim ? p * 540 : 0) + manual;
    const sc = anim ? 0.88 + 0.12 * Math.min(1, p * 3) : 1;
    pizzaRot.style.transform = 'rotate(' + deg.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
    pizzaWrap.style.setProperty('--p', p.toFixed(3));
    if (anim) {
      ings.forEach(function (g) {
        const ini = 0.08 + (g.i / g.n) * 0.42;
        const t = clamp((p - ini) / 0.22, 0, 1);
        const e = 1 - Math.pow(1 - t, 3);
        g.el.setAttribute('transform', 'translate(' + (g.sx + (g.x - g.sx) * e).toFixed(1) + ' ' + (g.sy + (g.y - g.sy) * e).toFixed(1) +
          ') rotate(' + (g.sr + (g.r - g.sr) * e).toFixed(1) + ') scale(' + g.s + ')');
        g.el.style.opacity = Math.min(1, t * 3).toFixed(2);
      });
      mostrarEtapa(p < 0.33 ? 0 : p < 0.66 ? 1 : 2);
    }
  }

  function tick() {
    raf = 0;
    let target = 1;
    if (anim) {
      const r = escEl.getBoundingClientRect();
      target = clamp(-r.top / Math.max(r.height - innerHeight, 1), 0, 1);
    }
    p += (target - p) * 0.18;
    if (Math.abs(target - p) < 0.0005) p = target;
    if (!arrastrando) {
      manual += vel;
      vel *= 0.94;
      if (Math.abs(vel) < 0.02) vel = 0;
    }
    render();
    if (p !== target || vel !== 0) pedir();
  }
  function pedir() { if (!raf) raf = requestAnimationFrame(tick); }

  if (anim) {
    addEventListener('scroll', pedir, { passive: true });
  } else {
    etapas.forEach(function (el) { el.classList.add('is-on'); el.setAttribute('aria-hidden', 'false'); });
  }
  addEventListener('resize', pedir);

  pizzaWrap.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    arrastrando = true; ultX = e.clientX; ultT = performance.now(); vel = 0;
    pizzaWrap.classList.add('is-arrastre');
    try { pizzaWrap.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ }
  });
  pizzaWrap.addEventListener('pointermove', function (e) {
    if (!arrastrando) return;
    const dx = (e.clientX - ultX) * 0.6;
    ultX = e.clientX; ultT = performance.now();
    manual += dx; vel = dx;
    pedir();
  });
  function finArrastre() {
    if (!arrastrando) return;
    arrastrando = false;
    pizzaWrap.classList.remove('is-arrastre');
    if (!anim || performance.now() - ultT > 80) vel = 0;
    pedir();
  }
  pizzaWrap.addEventListener('pointerup', finArrastre);
  pizzaWrap.addEventListener('pointercancel', finArrastre);

  /* ===== PLATO ACTIVO DEL ESCENARIO ===== */
  const platosHero = CARTA.filter(function (x) { return x.cat === 'pizzas'; }).slice(0, 4);
  chipsEl.innerHTML = platosHero.map(function (x) {
    return '<button type="button" class="chip" data-id="' + esc(x.id) + '" aria-pressed="false">' + esc(x.chip || x.nombre) + '</button>';
  }).join('');

  function elegir(id, inmediato) {
    const pl = porId[id];
    if (!pl || (pl === activo && !inmediato)) return;
    activo = pl;
    $$('.chip', chipsEl).forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.id === id ? 'true' : 'false'); });
    nombreEl.textContent = pl.nombre;
    precioEl.textContent = fmt(precioDe(pl, 'individual'));
    pizzaRot.setAttribute('aria-label', 'Pizza ' + pl.nombre + ', vista desde arriba');
    clearTimeout(tCambio);
    const pintar = function () {
      lienzo.innerHTML = dibujo(pl);
      enlazar();
      render();
      lienzo.classList.remove('is-cambio');
    };
    if (inmediato || !anim) { pintar(); } else {
      lienzo.classList.add('is-cambio');
      tCambio = setTimeout(pintar, 180);
    }
  }
  chipsEl.addEventListener('click', function (e) {
    const b = e.target.closest('.chip');
    if (b) elegir(b.dataset.id);
  });
  $('#hero-anadir').addEventListener('click', function () { anadir(activo.id, 'individual', 1); });
  $('#hero-ficha').addEventListener('click', function (e) { abrirFicha(activo.id, e.currentTarget); });

  /* ===== DESTACADOS ===== */
  rejilla.innerHTML = CARTA.filter(tieneFicha).map(function (x, n) {
    return '<button type="button" class="tarjeta rev" style="--i:' + n + '" data-ficha="' + esc(x.id) + '" aria-haspopup="dialog">' +
      '<span class="tarjeta__dibujo">' + dibujo(x) + '</span>' +
      '<span class="tarjeta__nombre">' + esc(x.nombre) + '</span>' +
      '<span class="tarjeta__corta">' + esc(x.corta) + '</span>' +
      '<span class="tarjeta__precio">' + fmt(x.precio) + '</span></button>';
  }).join('');
  rejilla.addEventListener('click', function (e) {
    const b = e.target.closest('[data-ficha]');
    if (b) abrirFicha(b.dataset.ficha, b);
  });

  /* ===== PANELES ACCESIBLES (<dialog> modal: foco atrapado y Esc nativos) ===== */
  const origenes = new Map();
  function abrir(d, origen) {
    origenes.set(d, origen || document.activeElement);
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.documentElement.classList.add('bloqueado');
  }
  function cerrar(d) {
    if (typeof d.close === 'function') d.close(); else { d.removeAttribute('open'); d.dispatchEvent(new Event('close')); }
  }
  [dFicha, dPedido].forEach(function (d) {
    d.addEventListener('close', function () {
      if (!$$('dialog[open]').length) document.documentElement.classList.remove('bloqueado');
      const o = origenes.get(d);
      if (o && o.focus) o.focus();
    });
    d.addEventListener('click', function (e) { if (e.target === d) cerrar(d); });
  });
  document.addEventListener('click', function (e) {
    const c = e.target.closest('[data-cerrar]');
    if (c) { const d = c.closest('dialog'); if (d) cerrar(d); }
    const a = e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  });

  /* ===== FICHA ===== */
  let fichaPlato = null, fichaCant = 1;
  const tamSel = function () { return $('input[name="tamano"]:checked', dFicha).value; };

  function abrirFicha(id, origen) {
    const pl = porId[id];
    if (!pl || !tieneFicha(pl)) return;
    fichaPlato = pl; fichaCant = 1;
    $('#ficha-titulo').textContent = pl.nombre;
    $('#ficha-dibujo').innerHTML = dibujo(pl);
    $('#ficha-desc').textContent = pl.desc;
    $('#ficha-alergenos').innerHTML = (pl.alergenos || []).map(function (k) {
      const a = ALERGENOS[k];
      return a ? '<li><svg class="alerg__ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + a.ico + '</svg><span>' + esc(a.n) + '</span></li>' : '';
    }).join('') || '<li><span>Sin alérgenos principales declarados</span></li>';
    $('input[name="tamano"][value="individual"]', dFicha).checked = true;
    $$('[data-tam-precio]', dFicha).forEach(function (el) { el.textContent = fmt(precioDe(pl, el.dataset.tamPrecio)); });
    actualizarFicha();
    abrir(dFicha, origen);
  }
  function actualizarFicha() {
    $('#ficha-cant').textContent = fichaCant;
    $('#ficha-anadir').textContent = 'Añadir · ' + fmt(precioDe(fichaPlato, tamSel()) * fichaCant);
  }
  dFicha.addEventListener('change', actualizarFicha);
  $('#ficha-mas').addEventListener('click', function () { fichaCant = Math.min(fichaCant + 1, 20); actualizarFicha(); });
  $('#ficha-menos').addEventListener('click', function () { fichaCant = Math.max(fichaCant - 1, 1); actualizarFicha(); });
  $('#ficha-anadir').addEventListener('click', function () {
    anadir(fichaPlato.id, tamSel(), fichaCant);
    cerrar(dFicha);
  });

  /* ===== PEDIDO ===== */
  const CLAVE = 'lena-masa-pedido';
  function cargar() {
    try {
      const j = JSON.parse(sessionStorage.getItem(CLAVE) || '[]');
      return Array.isArray(j) ? j.filter(function (l) { return porId[l.id] && l.cant > 0 && typeof l.precio === 'number'; }) : [];
    } catch (_) { return []; }
  }
  function guardar() { try { sessionStorage.setItem(CLAVE, JSON.stringify(pedido)); } catch (_) { /* sin almacenamiento */ } }
  const pedido = cargar();

  function mover(id, tam, delta) {
    let l = pedido.find(function (x) { return x.id === id && x.tam === tam; });
    if (!l) {
      if (delta <= 0) return;
      l = { id: id, tam: tam, cant: 0, precio: precioDe(porId[id], tam) };
      pedido.push(l);
    }
    l.cant += delta;
    if (l.cant <= 0) pedido.splice(pedido.indexOf(l), 1);
    guardar();
    pintarPedido();
  }

  function pintarPedido() {
    const n = pedido.reduce(function (s, l) { return s + l.cant; }, 0);
    contador.textContent = n;
    const vacio = n === 0;
    pedVacio.hidden = !vacio; pedPie.hidden = vacio; pedLista.hidden = vacio;
    pedLista.innerHTML = pedido.map(function (l) {
      const pl = porId[l.id];
      const meta = (TAMANOS[l.tam] && tieneFicha(pl) ? TAMANOS[l.tam].nombre + ' · ' : '') + fmt(l.precio);
      const nom = esc(pl.nombre);
      return '<li class="ped__linea" data-id="' + esc(l.id) + '" data-tam="' + esc(l.tam) + '">' +
        '<div class="ped__info"><span class="ped__nombre">' + nom + '</span><span class="ped__meta">' + esc(meta) + '</span></div>' +
        '<span class="ped__sub">' + fmt(Math.round(l.precio * 100) * l.cant / 100) + '</span>' +
        '<div class="stepper"><button type="button" data-acc="menos" aria-label="Quitar una unidad de ' + nom + '">&minus;</button>' +
        '<output>' + l.cant + '</output>' +
        '<button type="button" data-acc="mas" aria-label="Añadir una unidad de ' + nom + '">+</button></div>' +
        '<button type="button" class="ped__quitar" data-acc="quitar" aria-label="Eliminar ' + nom + ' del pedido">Quitar</button></li>';
    }).join('');
    const cents = pedido.reduce(function (s, l) { return s + Math.round(l.precio * 100) * l.cant; }, 0);
    pedTotal.textContent = fmt(cents / 100);
    pedEnviar.setAttribute('aria-disabled', vacio ? 'true' : 'false');
  }

  pedLista.addEventListener('click', function (e) {
    const b = e.target.closest('[data-acc]');
    if (!b) return;
    const li = b.closest('.ped__linea');
    const id = li.dataset.id, tam = li.dataset.tam, acc = b.dataset.acc;
    if (acc === 'mas') mover(id, tam, 1);
    else if (acc === 'menos') mover(id, tam, -1);
    else { const l = pedido.find(function (x) { return x.id === id && x.tam === tam; }); if (l) mover(id, tam, -l.cant); }
    // El repintado destruye el botón pulsado: se devuelve el foco al equivalente.
    const nuevo = acc === 'quitar' ? null : $('.ped__linea[data-id="' + id + '"][data-tam="' + tam + '"] [data-acc="' + acc + '"]', pedLista);
    (nuevo || $('.cerrar', dPedido)).focus();
  });
  pill.addEventListener('click', function () { abrir(dPedido, pill); });

  function rebote() {
    pill.classList.remove('rebote');
    void pill.offsetWidth;
    pill.classList.add('rebote');
  }

  /* ===== TOAST ===== */
  let tToast = 0, ultimo = null;
  function ocultarToast() { toast.classList.remove('is-on'); }
  function avisar(pl, tam, cant) {
    ultimo = { id: pl.id, tam: tam, cant: cant };
    const suf = (pl.g === 'm' ? 'o' : 'a') + (cant > 1 || pl.pl ? 's' : '');
    $('#toast-txt').textContent = (cant > 1 ? cant + ' × ' : '') + pl.nombre + ' añadid' + suf + ' al pedido';
    toast.classList.add('is-on');
    clearTimeout(tToast);
    tToast = setTimeout(ocultarToast, 4000);
  }
  $('#toast-deshacer').addEventListener('click', function () {
    if (ultimo) mover(ultimo.id, ultimo.tam, -ultimo.cant);
    ultimo = null;
    clearTimeout(tToast);
    ocultarToast();
  });

  function anadir(id, tam, cant) {
    const pl = porId[id];
    if (!pl) return;
    mover(id, tam, cant);
    rebote();
    avisar(pl, tam, cant);
  }

  /* ===== CARTA EN LISTA (pestañas) ===== */
  function pintarLista(cat) {
    lista.innerHTML = CARTA.filter(function (x) { return x.cat === cat; }).map(function (x) {
      const nom = tieneFicha(x)
        ? '<button type="button" class="linea__nombre" data-ficha="' + esc(x.id) + '" aria-haspopup="dialog">' + esc(x.nombre) + '</button>'
        : '<span class="linea__nombre">' + esc(x.nombre) + '</span>';
      return '<li class="linea"><div class="linea__cab">' + nom + '<span class="linea__puntos" aria-hidden="true"></span><span class="linea__precio">' + fmt(x.precio) + '</span></div>' +
        '<p class="linea__desc">' + esc(x.corta) + '</p>' +
        '<button type="button" class="linea__mas" data-mas="' + esc(x.id) + '" aria-label="Añadir ' + esc(x.nombre) + ' al pedido">+</button></li>';
    }).join('');
  }
  lista.addEventListener('click', function (e) {
    const mas = e.target.closest('[data-mas]');
    if (mas) { anadir(mas.dataset.mas, tamPorDefecto(porId[mas.dataset.mas]), 1); return; }
    const f = e.target.closest('[data-ficha]');
    if (f) abrirFicha(f.dataset.ficha, f);
  });

  const tabs = $$('[role="tab"]', tabsEl);
  function elegirTab(i, foco) {
    tabs.forEach(function (t, k) {
      t.setAttribute('aria-selected', k === i ? 'true' : 'false');
      t.tabIndex = k === i ? 0 : -1;
    });
    panelCarta.setAttribute('aria-labelledby', tabs[i].id);
    pintarLista(tabs[i].dataset.cat);
    if (foco) tabs[i].focus();
  }
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { elegirTab(i); }); });
  tabsEl.addEventListener('keydown', function (e) {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    let nuevo = -1;
    if (e.key === 'ArrowRight') nuevo = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nuevo = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nuevo = 0;
    else if (e.key === 'End') nuevo = tabs.length - 1;
    if (nuevo >= 0) { e.preventDefault(); elegirTab(nuevo, true); }
  });

  /* ===== REVELADO Y CONTADORES ===== */
  function contar(el) {
    const fin = +el.dataset.contar;
    if (!anim) { el.textContent = fin; return; }
    const t0 = performance.now();
    (function paso(t) {
      const k = clamp((t - t0) / 1600, 0, 1);
      el.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(paso);
    })(t0);
  }

  function observar() {
    const revs = $$('.rev');
    if (!('IntersectionObserver' in window)) {
      revs.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    if (anim) $$('[data-contar]').forEach(function (el) { el.textContent = '0'; });
    const io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        $$('[data-contar]', en.target).forEach(contar);
        io.unobserve(en.target);
      });
    }, { threshold: 0.2 });
    revs.forEach(function (el) { io.observe(el); });
  }

  /* ===== ARRANQUE ===== */
  elegirTab(0);
  pintarPedido();
  elegir(platosHero[0].id, true);
  observar();
  pedir();
})();
