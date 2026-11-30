/* ==========================================================================
   dash.js — motor de los dashboards. Script clásico, sin dependencias ni CDN:
   funciona abriendo el .html con doble clic. Todo se activa con atributos
   data-* (catálogo en references/componentes.md). API mínima en window.Dash.
   Cárgalo en el <head> SIN defer: aplica tema/modo antes del primer pintado.
   ========================================================================== */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var qs = new URLSearchParams(location.search);
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anim = !reduce && qs.get('anim') !== '0';
  var EN = (root.lang || 'es').slice(0, 2) === 'en';
  var T = EN
    ? { undo: 'Undo', total: 'Total', search: 'Search or jump to…', empty: 'No results', mode: 'Toggle light / dark mode', moved: 'Moved to', dow: 'M,T,W,T,F,S,S', done: 'done', slip: 'slip', today: 'today', chart: 'Chart', points: 'points', cols: 'Columns', pin: 'Pin', density: 'Density', comfy: 'Comfortable', compact: 'Compact', reset: 'Reset', now: 'Now', was: 'was', st: { done: 'Done', live: 'In progress', booked: 'Booked', late: 'Late' } }
    : { undo: 'Deshacer', total: 'Total', search: 'Buscar o ir a…', empty: 'Sin resultados', mode: 'Cambiar modo claro / oscuro', moved: 'Movido a', dow: 'L,M,X,J,V,S,D', done: 'cumplido', slip: 'desliz', today: 'hoy', chart: 'Gráfico', points: 'puntos', cols: 'Columnas', pin: 'Fijar', density: 'Densidad', comfy: 'Cómoda', compact: 'Compacta', reset: 'Restablecer', now: 'Ahora', was: 'antes', st: { done: 'Hecho', live: 'En curso', booked: 'Reservado', late: 'Con retraso' } };

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function list(el, attr) { var v = el.getAttribute(attr); return v ? v.split(',').map(function (s) { return s.trim(); }) : []; }
  function nums(el, attr) { return list(el, attr).filter(function (s) { return s !== ''; }).map(Number).filter(function (n) { return !isNaN(n); }); }
  function once(el, key) { if (el['__d' + key]) return false; el['__d' + key] = 1; return true; }
  function fmt(v, el, dec) {
    var d = dec != null ? dec : +(el.getAttribute('data-decimals') || 0);
    return (el.getAttribute('data-prefix') || '') + Number(v).toLocaleString(root.lang || 'es', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }) + (el.getAttribute('data-suffix') || '');
  }

  /* ---------- Tema y modo (antes del primer pintado) ---------- */
  var theme = qs.get('tema');
  if (theme && /^[a-z0-9-]+$/.test(theme)) root.setAttribute('data-theme', theme);
  theme = root.getAttribute('data-theme') || 'organico';
  var mode = qs.get('modo') || store('dash-mode:' + theme) || root.getAttribute('data-mode') || 'light';
  root.setAttribute('data-mode', mode === 'dark' ? 'dark' : 'light');
  if (anim) root.classList.add('anim');

  /* ---------- Iconos (trazo 24×24) ---------- */
  var FACE = 'M12 21a9 9 0 100-18 9 9 0 000 18zM9 9.5h.01M15 9.5h.01';
  var ICONS = {
    home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', line: 'M3 17l5-6 4 3 6-8 3 3', activity: 'M3 12h4l3-8 4 16 3-8h4',
    calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
    wallet: 'M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7zm0 0l12-3v3M17 13.5h.01', card: 'M3 6h18v12H3zM3 10h18M7 15h3',
    dollar: 'M12 3v18M16.5 7.5C15 5 8 5 8 9s8.500 2.500 8.500 6.500S9 19.500 7.500 16.500', percent: 'M6 18L18 6M7.5 9a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM16.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z',
    users: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20a6.5 6.5 0 0113 0M16 4.500a3.500 3.500 0 010 6.500M18 14.500a6 6 0 013.500 5.500', user: 'M12 11a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
    settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.900l2.100 2.100M17 17l2.100 2.100M4.900 19.100L7 17M17 7l2.100-2.100',
    search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4', bell: 'M6 16v-5a6 6 0 0112 0v5l2 2H4l2-2zM10 21h4',
    plus: 'M12 5v14M5 12h14', check: 'M5 12.500l4.500 4.500L19 7.500', x: 'M6 6l12 12M18 6L6 18', more: 'M5 12h.01M12 12h.01M19 12h.01',
    moon: 'M20 14.500A8 8 0 019.500 4 8 8 0 1020 14.500z', sun: 'M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5',
    flame: 'M12 3c1 4 5 5.500 5 10a5 5 0 01-10 0c0-2 1-3 2-4 .5 1.500 1 2 2 2 0-3-1-5 1-8z', target: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8zM12 12h.01',
    menu: 'M4 7h16M4 12h16M4 17h16', sidebar: 'M4 5h16v14H4zM9 5v14',
    'chevron-right': 'M9 6l6 6-6 6', 'chevron-down': 'M6 9l6 6 6-6', 'arrow-up': 'M12 19V5M6 11l6-6 6 6', 'arrow-down': 'M12 5v14M6 13l6 6 6-6', 'arrow-right': 'M5 12h14M13 6l6 6-6 6',
    'trend-up': 'M3 17l6-6 4 4 8-8M15 7h6v6', 'trend-down': 'M3 7l6 6 4-4 8 8M15 17h6v-6',
    bag: 'M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 016 0v2', cart: 'M3 4h2l2.500 11h10L20 7H6.500M9 20h.01M17 20h.01', box: 'M3 8l9-5 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8',
    tag: 'M3 12V4h8l10 10-8 8L3 12zM7.500 8h.01', truck: 'M2 6h11v10H2zM13 10h5l3 3v3h-8M6.500 19a1.500 1.500 0 100-3 1.500 1.500 0 000 3zM17.500 19a1.500 1.500 0 100-3 1.500 1.500 0 000 3z',
    book: 'M5 4h13v16H6.500A1.500 1.500 0 015 18.500V4zM5 18.500A1.500 1.500 0 016.500 17H18M9 8h5', play: 'M7 5l12 7-12 7V5z', pause: 'M8 5v14M16 5v14',
    cap: 'M2 9l10-5 10 5-10 5L2 9zM6 11.500V16c2 2 10 2 12 0v-4.500M22 9v5', award: 'M12 14a5 5 0 100-10 5 5 0 000 10zM9 13l-1.500 8 4.500-2.500 4.500 2.500L15 13',
    server: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01', cpu: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
    database: 'M4 6c0-4 16-4 16 0v12c0 4-16 4-16 0V6zM4 6c0 4 16 4 16 0M4 12c0 4 16 4 16 0',
    alert: 'M12 3l10 17H2L12 3zM12 10v4M12 17h.01', shield: 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6l8-3z', zap: 'M13 2L4 14h7l-1 8 9-12h-7l1-8z',
    globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6zM9 4v14M15 6v14',
    mail: 'M3 6h18v12H3zM3 7l9 6 9-6', phone: 'M5 4h4l2 5-2.500 1.500a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z', message: 'M4 5h16v11H9l-5 4V5z',
    filter: 'M3 5h18l-7 8v6l-4-2v-4L3 5z', download: 'M12 4v11M7 10l5 5 5-5M4 20h16', external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
    refresh: 'M20 11a8 8 0 00-14.500-4M4 4v4h4M4 13a8 8 0 0014.500 4M20 20v-4h-4', undo: 'M8 7l-4 4 4 4M4 11h10a5 5 0 010 10h-3',
    smile: FACE + 'M8.500 14.500c1.500 2 5.500 2 7 0', meh: FACE + 'M8.500 15h7', frown: FACE + 'M8.500 16c1.500-2 5.500-2 7 0',
    heart: 'M12 20s-8-5-8-11a4.500 4.500 0 018-2.500A4.500 4.500 0 0120 9c0 6-8 11-8 11z', star: 'M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.300L12 17l-5.600 3.200 1.200-6.300L3 9.600l6.300-.8L12 3z',
    sparkle: 'M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800L12 3zM19 16v4M17 18h4', leaf: 'M5 19c0-9 5-14 15-14 0 10-5 15-14 14zM5 19l8-8',
    coffee: 'M4 9h13v5a5 5 0 01-5 5H9a5 5 0 01-5-5V9zM17 10h2a2 2 0 010 5h-2M8 3v3M12 3v3', car: 'M3 16v-4l2-5h14l2 5v4H3zM3 12h18M7 16v2M17 16v2',
    film: 'M4 4h16v16H4zM8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4', shirt: 'M8 3l4 2 4-2 5 4-3 3-2-1v11H8V9l-2 1-3-3 5-4z',
    layers: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5', kanban: 'M4 4h4v14H4zM10 4h4v9h-4zM16 4h4v12h-4z', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
    lock: 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3', link: 'M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1',
    'chevron-left': 'M15 6l-6 6 6 6', 'arrow-left': 'M19 12H5M11 6l-6 6 6 6', pin: 'M9 3h6l-1 6 3 3H7l3-3-1-6zM12 12v9', columns: 'M4 5h16v14H4zM10 5v14M15 5v14',
    grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', stethoscope: 'M6 3v6a4 4 0 008 0V3M10 13v3a4 4 0 008 0v-2M18 14a2 2 0 100-4 2 2 0 000 4z',
    warehouse: 'M3 20V9l9-5 9 5v11M7 20v-7h10v7M7 16h10', clipboard: 'M8 5h8v3H8zM8 6H5v15h14V6h-3M9 13h6M9 17h4', sliders: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
    'check-circle': 'M12 21a9 9 0 100-18 9 9 0 000 18zM8 12.500l3 3 5-6', send: 'M4 12l16-8-6 16-3-7-7-1z', gauge: 'M4 18a9 9 0 1116 0M12 14l4-5', swap: 'M4 8h14l-3-3M20 16H6l3 3'
  };
  function icon(name) {
    return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (ICONS[name] || ICONS.more) + '"/></svg>';
  }
  function initIcons(c) {
    $$('i[data-icon]', c).forEach(function (i) {
      var t = doc.createElement('template'); t.innerHTML = icon(i.getAttribute('data-icon'));
      var svg = t.content.firstChild; if (i.className) svg.setAttribute('class', 'icon ' + i.className);
      i.replaceWith(svg);
    });
  }

  /* ---------- Al entrar en pantalla ---------- */
  var viewCbs = new WeakMap();
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    var k = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var fn = viewCbs.get(e.target); io.unobserve(e.target);
      if (fn) fn(k++);
    });
  }, { threshold: 0.12 }) : null;
  function onView(el, fn) { if (!anim || !io) return fn(0); viewCbs.set(el, fn); io.observe(el); }

  function initReveal(c) {
    $$('.page__head, .page .card, .page .callout, .kan__col', c).forEach(function (el) {
      if (el.hasAttribute('data-no-reveal') || !once(el, 'rv')) return;
      el.setAttribute('data-reveal', '');
      onView(el, function (i) { el.style.setProperty('--i', i); el.classList.add('is-in'); });
    });
  }

  /* ---------- Contadores, medidores, anillos ---------- */
  function initCounts(c) {
    $$('[data-count]', c).forEach(function (el) {
      if (!once(el, 'ct')) return;
      var to = +el.getAttribute('data-count'), from = +(el.getAttribute('data-from') || 0);
      if (!anim) { el.textContent = fmt(to, el); return; }
      el.textContent = fmt(from, el);
      onView(el, function () {
        var t0 = performance.now(), dur = 1300;
        (function tick(now) {
          var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
          el.textContent = fmt(from + (to - from) * e, el);
          if (p < 1) requestAnimationFrame(tick);
        })(t0);
      });
    });
  }
  function initMeters(c) {
    $$('[data-meter]', c).forEach(function (el) {
      if (!once(el, 'mt')) return;
      var v = Math.max(0, Math.min(100, +el.getAttribute('data-meter')));
      if (!el.firstElementChild) el.appendChild(doc.createElement('span'));
      el.setAttribute('role', 'progressbar'); el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', 100); el.setAttribute('aria-valuenow', v);
      onView(el, function () { requestAnimationFrame(function () { el.style.setProperty('--v', v); }); });
    });
    $$('[data-ring]', c).forEach(function (el) {
      if (!once(el, 'rg')) return;
      var v = Math.max(0, Math.min(100, +el.getAttribute('data-ring')));
      var w = +(el.getAttribute('data-thickness') || 9), r = 50 - w / 2, C = 2 * Math.PI * r;
      el.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ring__track" cx="50" cy="50" r="' + r + '" stroke-width="' + w + '"/><circle class="ring__bar" cx="50" cy="50" r="' + r + '" stroke-width="' + w + '" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"/></svg>');
      el.setAttribute('role', 'progressbar'); el.setAttribute('aria-valuenow', v);
      var bar = $('.ring__bar', el);
      onView(el, function () { requestAnimationFrame(function () { bar.style.strokeDashoffset = C * (1 - v / 100); }); });
    });
  }

  /* ---------- Gráficos SVG ---------- */
  function seriesOf(el) {
    var raw = el.getAttribute('data-series'), s;
    if (raw) { try { s = JSON.parse(raw); } catch (e) { console.warn('[dash] data-series no es JSON válido', el); s = []; } }
    else s = [{ name: el.getAttribute('data-name') || '', values: nums(el, 'data-values') }];
    var solo = s.length === 1;
    s.forEach(function (x, i) { x.cls = x.color || (solo ? (el.getAttribute('data-color') || 's-accent') : 's' + (i % 6 + 1)); });
    return s;
  }
  function niceTicks(lo, hi, count) {
    var raw = (hi - lo) / count, mag = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / mag;
    var step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag, out = [];
    for (var v = Math.floor(lo / step) * step; v < hi + step * 0.999; v += step) out.push(+v.toFixed(10));
    return out;
  }
  function short(v) {
    var a = Math.abs(v);
    return a >= 1e6 ? +(v / 1e6).toFixed(1) + 'M' : a >= 1e4 ? +(v / 1e3).toFixed(0) + 'k' : a >= 1e3 ? +(v / 1e3).toFixed(1) + 'k' : String(+v.toFixed(2));
  }
  function curve(pts) {
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length; i++) { var mx = (pts[i - 1][0] + pts[i][0]) / 2; d += 'C' + mx + ' ' + pts[i - 1][1] + ' ' + mx + ' ' + pts[i][1] + ' ' + pts[i][0] + ' ' + pts[i][1]; }
    return d;
  }
  function tipEl(el) { var t = $('.tip', el); if (!t) { t = doc.createElement('div'); t.className = 'tip'; t.setAttribute('role', 'status'); el.appendChild(t); } return t; }
  function legend(el, series, values) {
    var old = $('.chart__legend', el); if (old) old.remove();
    if (el.getAttribute('data-legend') === 'false' || (series.length < 2 && !values)) return null;
    var lg = doc.createElement('div'); lg.className = 'chart__legend';
    lg.innerHTML = series.map(function (s, i) { return '<span data-i="' + i + '" class="' + s.cls + '"><i></i>' + esc(s.name) + (values ? ' <b>' + esc(values[i]) + '</b>' : '') + '</span>'; }).join('');
    el.appendChild(lg); return lg;
  }

  function cartesian(el, type) {
    var series = seriesOf(el), labels = list(el, 'data-labels');
    var n = Math.max.apply(null, series.map(function (s) { return s.values.length; }).concat(0));
    if (!n) return;
    var W = Math.max(el.clientWidth, 180), H = +(el.getAttribute('data-height') || 200);
    var stack = type === 'stack', sums = [];
    for (var q = 0; q < n; q++) sums.push(series.reduce(function (a, s) { return a + (+s.values[q] || 0); }, 0));
    var all = stack ? sums : [].concat.apply([], series.map(function (s) { return s.values; }));
    var lo = el.getAttribute('data-zero') === 'false' ? Math.min.apply(null, all) : Math.min(0, Math.min.apply(null, all));
    var hi = Math.max.apply(null, all); if (hi === lo) hi = lo + 1;
    var ticks = niceTicks(lo, hi, 4); lo = ticks[0]; hi = ticks[ticks.length - 1];
    var m = { l: 12 + Math.max.apply(null, ticks.map(function (t) { return short(t).length; })) * 6.4, r: 12, t: 10, b: 24 };
    var iw = W - m.l - m.r, ih = H - m.t - m.b, bars = type === 'bars' || stack, band = iw / n;
    var X = function (i) { return bars ? m.l + band * (i + 0.5) : m.l + (n === 1 ? iw / 2 : iw * i / (n - 1)); };
    var Y = function (v) { return m.t + ih - (v - lo) / (hi - lo) * ih; };
    var o = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">';
    ticks.forEach(function (t) {
      o += '<line class="' + (t === 0 || t === lo ? 'base-line' : 'grid-line') + '" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + Y(t) + '" y2="' + Y(t) + '"/>';
      o += '<text x="' + (m.l - 8) + '" y="' + (Y(t) + 4) + '" text-anchor="end">' + short(t) + '</text>';
    });
    var every = Math.ceil(n / Math.max(1, Math.floor(iw / 56)));
    for (var i = 0; i < n; i++) {
      if (!labels[i] || (i % every && i !== n - 1) || (i === n - 1 && (n - 1) % every && (n - 1) % every < every / 2 && n > 2)) continue;
      var anchor = bars ? 'middle' : i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle';
      o += '<text x="' + X(i) + '" y="' + (H - 6) + '" text-anchor="' + anchor + '">' + esc(labels[i]) + '</text>';
    }
    if (stack) {
      var sw = Math.min(band * 0.6, 40);
      for (var bi = 0; bi < n; bi++) (function (bi) {
        var acc = 0;
        series.forEach(function (s) {
          var v = +s.values[bi] || 0; if (v <= 0) return;
          var y2 = Y(acc + v), hh = Math.max(1, Y(acc) - y2 - 2); acc += v; // 2 px de hueco entre segmentos
          o += '<rect class="bar ' + s.cls + '" data-i="' + bi + '" style="--i:' + bi + '" x="' + (X(bi) - sw / 2) + '" y="' + y2 + '" width="' + sw + '" height="' + hh + '" rx="' + Math.min(3, hh / 2) + '"/>';
        });
      })(bi);
    } else if (bars) {
      var k = series.length, gw = Math.min(band * 0.64, 44 * k), bw = Math.max(2, (gw - 2 * (k - 1)) / k);
      series.forEach(function (s, si) {
        s.values.forEach(function (v, i) {
          var x = X(i) - gw / 2 + si * (bw + 2), y = Y(Math.max(v, lo)), h = Math.max(0, Y(lo) - y), r = Math.min(4, bw / 2, h);
          o += '<path class="bar ' + s.cls + '" data-i="' + i + '" style="--i:' + i + '" d="M' + x + ' ' + (y + h) + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'H' + (x + bw - r) + 'Q' + (x + bw) + ' ' + y + ' ' + (x + bw) + ' ' + (y + r) + 'V' + (y + h) + 'Z"/>';
        });
      });
    } else {
      series.forEach(function (s) {
        var pts = s.values.map(function (v, i) { return [+X(i).toFixed(1), +Y(v).toFixed(1)]; });
        if (!pts.length) return;
        var d = curve(pts);
        if (type === 'area') o += '<path class="area ' + s.cls + '" d="' + d + 'L' + pts[pts.length - 1][0] + ' ' + Y(lo) + 'L' + pts[0][0] + ' ' + Y(lo) + 'Z"/>';
        o += '<path class="line ' + s.cls + '" d="' + d + '"/>';
      });
      o += '<line class="xhair" y1="' + m.t + '" y2="' + (m.t + ih) + '"/>';
      series.forEach(function (s) { o += '<circle class="pt ' + s.cls + '" r="4.5"/>'; });
    }
    o += '<rect class="hit" x="' + m.l + '" y="' + m.t + '" width="' + iw + '" height="' + ih + '"/></svg>';
    var old = $('svg', el); if (old) old.remove();
    el.insertAdjacentHTML('afterbegin', o);
    $$('.line', el).forEach(function (p) { p.style.setProperty('--len', Math.ceil(p.getTotalLength())); });
    legend(el, series);
    el.setAttribute('role', 'img'); el.tabIndex = 0;
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', T.chart + ': ' + (series.map(function (s) { return s.name; }).filter(Boolean).join(', ') || (el.getAttribute('data-name') || '')) + ' · ' + n + ' ' + T.points);

    var tip = tipEl(el), svg = $('svg', el), cur = -1;
    function show(i) {
      i = Math.max(0, Math.min(n - 1, i)); cur = i;
      var k = svg.getBoundingClientRect().width / W, top = H;
      series.forEach(function (s) { if (s.values[i] != null) top = Math.min(top, Y(s.values[i])); });
      if (stack) top = Y(sums[i]);
      if (bars) $$('.bar', el).forEach(function (b) { b.classList.toggle('is-dim', +b.getAttribute('data-i') !== i); });
      else {
        var xh = $('.xhair', el); xh.setAttribute('x1', X(i)); xh.setAttribute('x2', X(i));
        $$('.pt', el).forEach(function (p, si) { var v = series[si].values[i]; p.setAttribute('cx', X(i)); p.setAttribute('cy', v == null ? -99 : Y(v)); });
      }
      tip.innerHTML = (labels[i] ? '<small>' + esc(labels[i]) + '</small>' : '') + series.map(function (s) {
        return s.values[i] == null ? '' : '<span class="' + s.cls + '">' + (series.length > 1 ? '<i></i>' + esc(s.name) + ' ' : '') + '<b>' + fmt(s.values[i], el) + '</b></span>';
      }).join('') + (stack ? '<span><b>' + fmt(sums[i], el) + '</b> ' + T.total.toLowerCase() + '</span>' : '');
      var x = Math.max(60, Math.min(el.clientWidth - 60, X(i) * k));
      tip.style.left = x + 'px'; tip.style.top = Math.max(44, top * k) + 'px';
      tip.classList.add('is-on'); el.classList.add('is-hover');
    }
    function hide() { cur = -1; tip.classList.remove('is-on'); el.classList.remove('is-hover'); $$('.is-dim', el).forEach(function (b) { b.classList.remove('is-dim'); }); }
    el.__show = show; el.__hide = hide; el.__n = n; el.__cur = function () { return cur; };
    $('.hit', el).addEventListener('pointermove', function (e) {
      var r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * W - m.l;
      show(bars ? Math.floor(px / band) : Math.round(px / iw * (n - 1)));
    });
    $('.hit', el).addEventListener('pointerleave', hide);
    if (once(el, 'kb')) {
      el.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); el.__show(el.__cur() < 0 ? el.__n - 1 : el.__cur() + (e.key === 'ArrowRight' ? 1 : -1)); }
        else if (e.key === 'Escape') el.__hide();
      });
      el.addEventListener('blur', function () { el.__hide(); });
    }
  }

  function donut(el) {
    var vals = nums(el, 'data-values'), labels = list(el, 'data-labels'), total = vals.reduce(function (a, b) { return a + b; }, 0);
    if (!total) return;
    var size = +(el.getAttribute('data-size') || 168), sw = +(el.getAttribute('data-thickness') || 13), r = 50 - sw / 2, C = 2 * Math.PI * r;
    var gap = vals.length > 1 ? 1.4 : 0, acc = 0;
    var series = vals.map(function (v, i) { return { name: labels[i] || '', cls: 's' + (i % 6 + 1), v: v }; });
    var o = '<div class="chart__plot" style="width:' + size + 'px;max-width:100%"><svg viewBox="0 0 100 100" aria-hidden="true">';
    series.forEach(function (s, i) {
      var len = Math.max(0.01, s.v / total * C - gap);
      o += '<circle class="seg ' + s.cls + '" data-i="' + i + '" cx="50" cy="50" r="' + r + '" stroke-width="' + sw + '" stroke-dasharray="' + len + ' ' + C + '" style="--seg-len:' + len + ';--i:' + i + '" transform="rotate(' + (-90 + acc / total * 360) + ' 50 50)"/>';
      acc += s.v;
    });
    o += '</svg><div class="chart__center"></div></div>';
    var old = $('.chart__plot', el); if (old) old.remove();
    el.insertAdjacentHTML('afterbegin', o);
    var center = $('.chart__center', el), base = '<b>' + fmt(total, el) + '</b><small>' + esc(el.getAttribute('data-center') || T.total) + '</small>';
    center.innerHTML = base;
    var lg = legend(el, series, series.map(function (s) { return Math.round(s.v / total * 100) + '%'; }));
    el.setAttribute('role', 'img');
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', T.chart + ': ' + series.map(function (s) { return s.name + ' ' + Math.round(s.v / total * 100) + '%'; }).join(', '));
    function focus(i) {
      $$('.seg', el).forEach(function (c) { c.classList.toggle('is-dim', i > -1 && +c.getAttribute('data-i') !== i); });
      center.innerHTML = i > -1 ? '<b>' + fmt(series[i].v, el) + '</b><small>' + esc(series[i].name) + '</small>' : base;
    }
    $$('.seg', el).concat(lg ? $$('span', lg) : []).forEach(function (n) {
      n.addEventListener('pointerenter', function () { focus(+n.getAttribute('data-i')); });
      n.addEventListener('pointerleave', function () { focus(-1); });
    });
  }

  function spark(el) {
    var s = seriesOf(el)[0], v = s.values; if (v.length < 2) return;
    var W = Math.max(el.clientWidth, 60), H = +(el.getAttribute('data-height') || 36), lo = Math.min.apply(null, v), hi = Math.max.apply(null, v); if (hi === lo) hi = lo + 1;
    var pts = v.map(function (x, i) { return [+(4 + (W - 8) * i / (v.length - 1)).toFixed(1), +(4 + (H - 8) * (1 - (x - lo) / (hi - lo))).toFixed(1)]; });
    var d = curve(pts), last = pts[pts.length - 1], old = $('svg', el); if (old) old.remove();
    el.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true"><path class="area ' + s.cls + '" d="' + d + 'L' + last[0] + ' ' + H + 'L' + pts[0][0] + ' ' + H + 'Z"/><path class="line ' + s.cls + '" d="' + d + '"/><circle class="' + s.cls + '" style="fill:var(--s)" cx="' + last[0] + '" cy="' + last[1] + '" r="3"/></svg>');
    var p = $('.line', el); p.style.setProperty('--len', Math.ceil(p.getTotalLength()));
  }

  var ro = 'ResizeObserver' in window ? new ResizeObserver(function (entries) {
    entries.forEach(function (e) {
      var el = e.target, w = Math.round(e.contentRect.width);
      if (!w || w === el.__w) return;
      var first = el.__w === undefined; el.__w = w;
      if (!first) el.classList.add('is-static');
      draw(el);
    });
  }) : null;
  function draw(el) {
    var type = el.getAttribute('data-chart');
    if (type === 'donut') donut(el); else if (type === 'spark') spark(el); else cartesian(el, type === 'bars' || type === 'stack' || type === 'line' ? type : 'area');
  }
  function initCharts(c) {
    $$('[data-chart]', c).forEach(function (el) {
      if (!once(el, 'ch')) return;
      el.classList.add('chart');
      if (ro) ro.observe(el); else draw(el);
      onView(el, function () { requestAnimationFrame(function () { el.classList.add('is-in'); }); });
      var every = +el.getAttribute('data-stream');
      if (every && !el.hasAttribute('data-series')) setInterval(function () {
        if (doc.hidden) return;
        var v = nums(el, 'data-values'), last = v[v.length - 1], span = (Math.max.apply(null, v) - Math.min.apply(null, v)) || 1;
        v.push(Math.max(0, +(last + (Math.random() - 0.5) * span * 0.35).toFixed(2))); v.shift();
        el.setAttribute('data-values', v.join(',')); el.classList.add('is-static'); draw(el);
        el.dispatchEvent(new CustomEvent('dash:stream', { bubbles: true, detail: { value: v[v.length - 1] } }));
      }, Math.max(600, every));
    });
    $$('[data-heat]', c).forEach(function (el) {
      if (!once(el, 'ht')) return;
      var v = nums(el, 'data-heat'), max = Math.max.apply(null, v) || 1;
      el.classList.add('heat'); el.setAttribute('role', 'img');
      el.innerHTML = v.map(function (x) { return '<i style="--l:' + Math.round(x / max * 100) + '" title="' + x + '"></i>'; }).join('');
    });
  }

  /* ---------- Valores en vivo ---------- */
  function initLive(c) {
    $$('[data-live]', c).forEach(function (el) {
      if (!once(el, 'lv')) return;
      var v = +el.getAttribute('data-live'), min = +(el.getAttribute('data-min') || 0), max = +(el.getAttribute('data-max') || v * 2 || 100);
      var step = +(el.getAttribute('data-step') || (max - min) / 20);
      setInterval(function () {
        if (doc.hidden) return;
        v = Math.max(min, Math.min(max, v + (Math.random() - 0.5) * 2 * step));
        el.textContent = fmt(v, el); el.classList.remove('is-live'); void el.offsetWidth; el.classList.add('is-live');
        var target = el.getAttribute('data-live-meter'); if (target && $(target)) $(target).style.setProperty('--v', (v - min) / (max - min) * 100);
      }, Math.max(600, +(el.getAttribute('data-interval') || 2200)));
    });
  }

  /* ---------- Calendario de racha ---------- */
  function range(str) {
    var out = {};
    (str || '').split(',').forEach(function (p) { var ab = p.split('-').map(Number); if (!ab[0]) return; for (var i = ab[0]; i <= (ab[1] || ab[0]); i++) out[i] = 1; });
    return out;
  }
  function initStreaks(c) {
    $$('[data-streak]', c).forEach(function (el) {
      if (!once(el, 'sk')) return;
      var days = +(el.getAttribute('data-days') || 30), off = +(el.getAttribute('data-start-dow') || 0), today = +el.getAttribute('data-today');
      var done = range(el.getAttribute('data-done')), slip = range(el.getAttribute('data-slip'));
      var o = (el.getAttribute('data-dow') || T.dow).split(',').map(function (d) { return '<span class="streak__dow" aria-hidden="true">' + esc(d) + '</span>'; }).join('');
      for (var b = 0; b < off; b++) o += '<span></span>';
      for (var d = 1; d <= days; d++) {
        var cls = 'streak__day' + (done[d] ? ' is-done' : '') + (slip[d] ? ' is-slip' : '') + (d === today ? ' is-today' : '');
        var label = d + (done[d] ? ' · ' + T.done : slip[d] ? ' · ' + T.slip : '') + (d === today ? ' · ' + T.today : '');
        var inner = done[d] ? icon('check') : slip[d] ? '' : d;
        o += d === today ? '<button type="button" class="' + cls + '" aria-pressed="' + !!done[d] + '" aria-label="' + label + '" data-day="' + d + '">' + inner + '</button>'
          : '<span class="' + cls + '" title="' + label + '">' + inner + '</span>';
      }
      el.classList.add('streak'); el.innerHTML = o;
      var btn = $('button', el);
      if (btn) btn.addEventListener('click', function () {
        var on = !btn.classList.contains('is-done');
        btn.classList.toggle('is-done', on); btn.setAttribute('aria-pressed', on); btn.innerHTML = on ? icon('check') : today;
        btn.classList.remove('is-pop'); void btn.offsetWidth; btn.classList.add('is-pop');
        el.dispatchEvent(new CustomEvent('dash:streak', { bubbles: true, detail: { day: today, done: on } }));
      });
    });
  }

  /* ---------- Pestañas ---------- */
  function placePills() {
    $$('.tabs').forEach(function (tabs) {
      var pill = $('.tabs__pill', tabs), sel = $('[role="tab"][aria-selected="true"]', tabs);
      if (!pill || !sel || !sel.offsetWidth) return;
      pill.style.width = sel.offsetWidth + 'px'; pill.style.transform = 'translateX(' + sel.offsetLeft + 'px)';
    });
  }
  function initTabs(c) {
    $$('[data-tabs]', c).forEach(function (tabs) {
      if (!once(tabs, 'tb')) return;
      tabs.classList.add('tabs'); tabs.setAttribute('role', 'tablist');
      var items = $$('[role="tab"]', tabs), pill = doc.createElement('span');
      pill.className = 'tabs__pill'; pill.setAttribute('aria-hidden', 'true'); tabs.insertBefore(pill, tabs.firstChild);
      function select(tab, focus) {
        items.forEach(function (t) {
          var on = t === tab, panel = doc.getElementById(t.getAttribute('aria-controls'));
          t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
          if (panel) { panel.hidden = !on; panel.setAttribute('role', 'tabpanel'); }
        });
        if (focus) tab.focus();
        placePills();
        tabs.dispatchEvent(new CustomEvent('dash:tab', { bubbles: true, detail: { id: tab.getAttribute('aria-controls') } }));
      }
      items.forEach(function (t, i) {
        t.addEventListener('click', function () { select(t); });
        t.addEventListener('keydown', function (e) {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          e.preventDefault(); select(items[(i + (e.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length], true);
        });
      });
      select($('[aria-selected="true"]', tabs) || items[0]);
    });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(placePills);
  }

  /* ---------- Selección única ---------- */
  function initChoices(c) {
    $$('[data-choice]', c).forEach(function (g) {
      if (!once(g, 'cc')) return;
      g.classList.add('choice'); g.setAttribute('role', 'group');
      $$('button', g).forEach(function (b) {
        if (!b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () {
          $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
          g.dispatchEvent(new CustomEvent('dash:choice', { bubbles: true, detail: { value: b.value || b.textContent.trim() } }));
        });
      });
    });
  }

  /* ---------- Toasts ---------- */
  function toast(msg, opts) {
    opts = opts || {};
    var host = $('dialog.drawer[open]:not(.is-closing)') || doc.body, box = null;
    Array.prototype.forEach.call(host.children, function (x) { if (x.classList.contains('toasts')) box = x; });
    if (!box) { box = doc.createElement('div'); box.className = 'toasts'; box.setAttribute('aria-live', 'polite'); host.appendChild(box); }
    var t = doc.createElement('div'); t.className = 'toast';
    t.innerHTML = '<span class="toast__ico">' + icon(opts.icon || 'check') + '</span><span>' + esc(msg) + '</span>';
    function close() { if (t.__gone) return; t.__gone = 1; t.classList.add('is-out'); setTimeout(function () { t.remove(); }, 320); }
    if (opts.undo) {
      var b = doc.createElement('button'); b.type = 'button'; b.textContent = T.undo;
      b.addEventListener('click', function () { if (typeof opts.undo === 'function') opts.undo(); close(); });
      t.appendChild(b);
    }
    box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(close, opts.duration || 4200);
    return close;
  }

  /* ---------- Popovers ---------- */
  var openPop = null;
  function closePop() {
    if (!openPop) return;
    var back = openPop.pop.contains(doc.activeElement);
    openPop.pop.hidden = true; openPop.btn.setAttribute('aria-expanded', 'false');
    if (back) openPop.btn.focus({ preventScroll: true });
    openPop = null;
  }
  function initMenus(c) {
    $$('[data-menu]', c).forEach(function (btn) {
      if (!once(btn, 'mn')) return;
      var pop = $(btn.getAttribute('data-menu')); if (!pop) return;
      // dentro de un <dialog> modal se queda en él: fuera, el body está inerte
      pop.classList.add('pop'); pop.hidden = true; (btn.closest('dialog') || doc.body).appendChild(pop);
      btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (openPop && openPop.pop === pop) return closePop();
        closePop(); pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); openPop = { pop: pop, btn: btn };
        var r = btn.getBoundingClientRect(), w = pop.offsetWidth;
        pop.style.position = 'fixed'; pop.style.top = r.bottom + 8 + 'px';
        pop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.right - w)) + 'px';
        var f = $('button, a, input', pop); if (f) f.focus({ preventScroll: true });
      });
    });
  }

  /* ---------- Paleta de comandos ---------- */
  var cmdk;
  function openCmdk() {
    if (!('HTMLDialogElement' in window)) return;
    if (!cmdk) {
      cmdk = doc.createElement('dialog'); cmdk.className = 'cmdk';
      cmdk.innerHTML = '<label class="cmdk__input">' + icon('search') + '<input type="text" placeholder="' + T.search + '" aria-label="' + T.search + '" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="cmdk-list"><kbd>Esc</kbd></label><div class="cmdk__list" id="cmdk-list" role="listbox"></div>';
      doc.body.appendChild(cmdk);
      var input = $('input', cmdk), box = $('.cmdk__list', cmdk), items = [], sel = 0;
      var paint = function () {
        var q = input.value.trim().toLowerCase();
        items = $$('.side__link, .topnav__link').map(function (a) { return { label: ($('span', a) || a).textContent.trim(), ico: 'arrow-right', run: function () { a.click(); } }; })
          .concat($$('[data-cmd]').map(function (b) { return { label: b.getAttribute('data-cmd'), ico: 'zap', run: function () { b.click(); } }; }))
          .concat([{ label: T.mode, ico: 'moon', run: function () { setMode(root.getAttribute('data-mode') === 'dark' ? 'light' : 'dark'); } }])
          .filter(function (x) { return x.label && x.label.toLowerCase().indexOf(q) > -1; });
        sel = Math.min(sel, Math.max(0, items.length - 1));
        box.innerHTML = items.length ? items.map(function (x, i) { return '<button type="button" class="cmdk__item" id="cmdk-opt-' + i + '" role="option" aria-selected="' + (i === sel) + '" data-i="' + i + '">' + icon(x.ico) + '<span>' + esc(x.label) + '</span></button>'; }).join('') : '<div class="cmdk__empty">' + T.empty + '</div>';
        var cur = $('[aria-selected="true"]', box);
        if (cur) { cur.scrollIntoView({ block: 'nearest' }); input.setAttribute('aria-activedescendant', cur.id); }
        else input.removeAttribute('aria-activedescendant');
      };
      var run = function (i) { var x = items[i]; cmdk.close(); if (x) x.run(); };
      input.addEventListener('input', function () { sel = 0; paint(); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % Math.max(1, items.length); paint(); }
        else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
      });
      box.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) run(+b.getAttribute('data-i')); });
      cmdk.addEventListener('click', function (e) { if (e.target === cmdk) cmdk.close(); });
      cmdk.__paint = function () { input.value = ''; sel = 0; paint(); };
    }
    cmdk.__paint(); if (!cmdk.open) cmdk.showModal();
  }

  /* ---------- Tablas: ordenar y filtrar ---------- */
  function cellVal(tr, i) { var td = tr.children[i]; return td ? (td.getAttribute('data-value') || td.textContent.trim()) : ''; }
  function initTables(c) {
    $$('table[data-sortable]', c).forEach(function (table) {
      if (!once(table, 'st')) return;
      $$('th[data-sort]', table).forEach(function (th) {
        th.tabIndex = 0; th.setAttribute('role', 'columnheader');
        var go = function () {
          var idx = Array.prototype.indexOf.call(th.parentNode.children, th), asc = th.getAttribute('aria-sort') !== 'ascending', num = th.getAttribute('data-sort') === 'num';
          $$('th[aria-sort]', table).forEach(function (x) { x.removeAttribute('aria-sort'); });
          th.setAttribute('aria-sort', asc ? 'ascending' : 'descending');
          var body = table.tBodies[0];
          $$('tr', body).sort(function (a, b) {
            var x = cellVal(a, idx), y = cellVal(b, idx);
            var r = num ? (parseFloat(String(x).replace(/[^\d.-]/g, '')) || 0) - (parseFloat(String(y).replace(/[^\d.-]/g, '')) || 0) : x.localeCompare(y, root.lang || 'es', { numeric: true });
            return asc ? r : -r;
          }).forEach(function (tr) { body.appendChild(tr); });
        };
        th.addEventListener('click', go);
        th.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
    });
    $$('input[data-filter]', c).forEach(function (input) {
      if (!once(input, 'fl')) return;
      input.addEventListener('input', function () {
        var q = input.value.trim().toLowerCase(), scope = $(input.getAttribute('data-filter')); if (!scope) return;
        var rows = scope.tBodies ? $$('tr', scope.tBodies[0]) : $$('[data-filter-item], .kan__card, .list > *', scope), shown = 0;
        rows.forEach(function (r) { var on = r.textContent.toLowerCase().indexOf(q) > -1; r.hidden = !on; if (on) shown++; });
        var out = $('[data-filter-count="' + input.getAttribute('data-filter') + '"]'); if (out) out.textContent = shown;
      });
    });
  }

  /* ---------- Kanban ---------- */
  function initKanban(c) {
    $$('[data-kanban]', c).forEach(function (board) {
      if (!once(board, 'kb')) return;
      var cols = $$('.kan__col', board), dragged = null;
      function recount() {
        cols.forEach(function (col) {
          var cards = $$('.kan__card', col), n = $('[data-kan-count]', col), s = $('[data-kan-sum]', col);
          if (n) n.textContent = cards.length;
          if (s) s.textContent = fmt(cards.reduce(function (a, k) { return a + (+k.getAttribute('data-value') || 0); }, 0), s);
        });
      }
      function move(card, col, silent) {
        var from = card.closest('.kan__col'), next = card.nextElementSibling; if (from === col) return;
        $('.kan__list', col).appendChild(card); recount();
        card.classList.remove('is-dropped'); void card.offsetWidth; card.classList.add('is-dropped');
        board.dispatchEvent(new CustomEvent('dash:kanban', { bubbles: true, detail: { card: card, from: from, to: col } }));
        if (!silent) toast(T.moved + ' ' + ((($('.kan__head b, .kan__head h3', col) || {}).textContent) || '').trim(), { undo: function () { $('.kan__list', from).insertBefore(card, next && next.parentNode === $('.kan__list', from) ? next : null); recount(); } });
      }
      $$('.kan__card', board).forEach(function (card) {
        card.draggable = true; card.tabIndex = 0;
        card.addEventListener('dragstart', function (e) { dragged = card; card.classList.add('is-dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', ''); } catch (err) {} });
        card.addEventListener('dragend', function () { card.classList.remove('is-dragging'); cols.forEach(function (x) { x.classList.remove('is-over'); }); dragged = null; });
        card.addEventListener('keydown', function (e) {
          if (!e.altKey || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
          var to = cols[cols.indexOf(card.closest('.kan__col')) + (e.key === 'ArrowRight' ? 1 : -1)];
          if (to) { e.preventDefault(); move(card, to); card.focus(); }
        });
      });
      cols.forEach(function (col) {
        col.addEventListener('dragover', function (e) { if (dragged) { e.preventDefault(); col.classList.add('is-over'); } });
        col.addEventListener('dragleave', function (e) { if (!col.contains(e.relatedTarget)) col.classList.remove('is-over'); });
        col.addEventListener('drop', function (e) { e.preventDefault(); col.classList.remove('is-over'); if (dragged) move(dragged, col); });
      });
      recount();
    });
  }

  /* ---------- Línea de tiempo por carriles ---------- */
  function hhmm(v) { var h = Math.floor(v), m = Math.round((v - h) * 60); if (m === 60) { h++; m = 0; } return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  var TL_ICON = { done: 'check', live: 'play', booked: 'clock', late: 'alert' };
  function initTimelines(c) {
    $$('[data-timeline]', c).forEach(function (el) {
      if (!once(el, 'tl')) return;
      var a = +(el.getAttribute('data-start') || 8), b = +(el.getAttribute('data-end') || 18), span = Math.max(1, b - a);
      var step = +(el.getAttribute('data-step') || (span > 12 ? 2 : 1)), now = el.getAttribute('data-now');
      if (now === 'auto') { var d = new Date(); now = d.getHours() + d.getMinutes() / 60; }
      var P = function (v) { return Math.max(0, Math.min(100, (v - a) / span * 100)); };
      var inner = doc.createElement('div'); inner.className = 'tl__in';
      while (el.firstChild) inner.appendChild(el.firstChild);
      var axis = '<div class="tl__axis" aria-hidden="true"><span class="tl__label"></span><div class="tl__track">';
      for (var h = a; h <= b; h += step) axis += '<span class="tl__tick" style="left:' + P(h) + '%">' + hhmm(h) + '</span>';
      inner.insertAdjacentHTML('afterbegin', axis + '</div></div>');
      $$('.tl__row', inner).forEach(function (row) {
        var track = doc.createElement('div'); track.className = 'tl__track';
        while (row.firstChild) track.appendChild(row.firstChild);
        var grid = ''; for (var g = a; g <= b; g += step) grid += '<i class="tl__grid" style="left:' + P(g) + '%"></i>';
        track.insertAdjacentHTML('afterbegin', grid);
        row.innerHTML = '<div class="tl__label"><b>' + esc(row.getAttribute('data-label') || '') + '</b>' + (row.getAttribute('data-sub') ? '<small>' + esc(row.getAttribute('data-sub')) + '</small>' : '') + '</div>';
        row.appendChild(track);
        $$('.tl__ev', track).forEach(function (ev, i) {
          var f = +ev.getAttribute('data-from'), t = +ev.getAttribute('data-to'), st = ev.getAttribute('data-status') || 'booked', was = ev.getAttribute('data-was');
          var name = ev.textContent.trim();
          ev.style.left = P(f) + '%'; ev.style.width = Math.max(1.5, P(t) - P(f)) + '%'; ev.style.setProperty('--i', i);
          ev.classList.add('is-' + st); ev.tabIndex = 0;
          ev.innerHTML = icon(TL_ICON[st] || 'clock') + '<span class="truncate">' + esc(name) + '</span>';
          var label = name + ' · ' + hhmm(f) + '–' + hhmm(t) + ' · ' + (T.st[st] || st) + (was ? ' (' + T.was + ' ' + hhmm(+was) + ')' : '');
          ev.setAttribute('aria-label', label); ev.setAttribute('role', 'img');
          if (was) { var gh = doc.createElement('i'); gh.className = 'tl__ghost'; gh.style.left = P(+was) + '%'; gh.style.width = Math.max(1.5, P(+was + (t - f)) - P(+was)) + '%'; track.insertBefore(gh, ev); }
          var tip = tipEl(inner);
          var show = function () {
            var r = ev.getBoundingClientRect(), o = inner.getBoundingClientRect();
            tip.innerHTML = '<small>' + hhmm(f) + '–' + hhmm(t) + (was ? ' · ' + T.was + ' ' + hhmm(+was) : '') + '</small><span><b>' + esc(name) + '</b></span><span>' + esc(T.st[st] || st) + '</span>';
            tip.style.left = Math.max(70, Math.min(o.width - 70, r.left - o.left + r.width / 2)) + 'px'; var below = r.top - o.top < 76; // sin sitio arriba: el contenedor recorta lo que sobresale
            tip.classList.toggle('is-below', below); tip.style.top = (below ? r.bottom - o.top : r.top - o.top) + 'px'; tip.classList.add('is-on');
          };
          var hide = function () { tip.classList.remove('is-on'); };
          ev.addEventListener('pointerenter', show); ev.addEventListener('focus', show);
          ev.addEventListener('pointerleave', hide); ev.addEventListener('blur', hide);
        });
      });
      if (now != null && +now >= a && +now <= b) {
        inner.style.setProperty('--now', (+now - a) / span);
        inner.insertAdjacentHTML('beforeend', '<div class="tl__now" aria-hidden="true"><span>' + T.now + ' ' + hhmm(+now) + '</span></div>');
        el.setAttribute('data-now-label', hhmm(+now));
      }
      el.appendChild(inner);
      el.setAttribute('role', 'group');
      onView(el, function () { el.classList.add('is-in'); });
      // en pantallas estrechas, empezar cerca de «ahora»
      if (now != null && el.scrollWidth > el.clientWidth) el.scrollLeft = Math.max(0, (el.scrollWidth - el.clientWidth) * ((+now - a) / span) - 40);
    });
  }

  /* ---------- Medidor semicircular ---------- */
  function initGauges(c) {
    $$('[data-gauge]', c).forEach(function (el) {
      if (!once(el, 'gg')) return;
      var v = +el.getAttribute('data-gauge') || 0, max = +(el.getAttribute('data-max') || 100), p = Math.max(0, Math.min(1, v / max));
      var label = el.innerHTML;
      if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.trim()); // role=meter no toma el nombre del contenido
      el.setAttribute('aria-valuetext', fmt(v, el));
      el.innerHTML = '<svg viewBox="0 0 120 68" aria-hidden="true"><path class="gauge__track" d="M10 60a50 50 0 01100 0" pathLength="100"/><path class="gauge__val" d="M10 60a50 50 0 01100 0" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>' +
        '<div class="gauge__text"><b class="num">' + fmt(v, el) + '</b><span>' + label + '</span></div>';
      el.setAttribute('role', 'meter'); el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', max); el.setAttribute('aria-valuenow', v);
      var arc = $('.gauge__val', el);
      onView(el, function () { requestAnimationFrame(function () { arc.setAttribute('stroke-dashoffset', 100 - p * 100); }); });
    });
  }

  /* ---------- Mini-gráfico de puntos ---------- */
  function initDots(c) {
    $$('[data-dots]', c).forEach(function (el) {
      if (!once(el, 'dt')) return;
      var vals = nums(el, 'data-dots'), rows = +(el.getAttribute('data-rows') || 5), max = +(el.getAttribute('data-max') || Math.max.apply(null, vals.concat([1])));
      var o = '<svg viewBox="0 0 ' + vals.length * 8 + ' ' + rows * 8 + '" aria-hidden="true">';
      vals.forEach(function (v, x) {
        var on = Math.round(v / max * rows); if (v > 0 && on < 1) on = 1;
        for (var y = 0; y < rows; y++) o += '<circle cx="' + (x * 8 + 4) + '" cy="' + ((rows - 1 - y) * 8 + 4) + '" r="2.6" class="' + (y < on ? 'is-on' : '') + (x === vals.length - 1 && y < on ? ' is-last' : '') + '" style="--i:' + (x + y) + '"/>';
      });
      el.innerHTML = o + '</svg>';
      el.classList.add('dots'); el.setAttribute('role', 'img');
      if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', T.chart + ': ' + vals.join(', '));
      onView(el, function () { el.classList.add('is-in'); });
    });
  }

  /* ---------- Drawer lateral ---------- */
  function openDrawer(sel, opener) {
    var d = typeof sel === 'string' ? $(sel) : sel; if (!d || !d.showModal) return;
    if (d.open) { if (d.classList.contains('is-closing')) { clearTimeout(d.__ct); d.classList.remove('is-closing'); } return; } // reabierto durante el cierre
    closePop();
    $$('[data-steps]', d).forEach(function (s) { if (s.__go) s.__go(0, true); });
    d.showModal();
    requestAnimationFrame(placePills); // las pestañas de un drawer cerrado no tenían ancho al iniciar
    d.dispatchEvent(new CustomEvent('dash:drawer', { bubbles: true, detail: { open: true, opener: opener || null } }));
  }
  doc.addEventListener('dash:step', function () { requestAnimationFrame(placePills); });
  function closeDrawer(d) {
    if (!d || !d.open || d.classList.contains('is-closing')) return;
    if (reduce || !anim) return d.close();
    d.classList.add('is-closing');
    d.__ct = setTimeout(function () { d.classList.remove('is-closing'); if (d.open) d.close(); }, 200);
  }

  /* ---------- Pasos ---------- */
  function initSteps(c) {
    $$('[data-steps]', c).forEach(function (el) {
      if (!once(el, 'sp')) return;
      var panels = $$('[data-step]', el), nav = $('.steps__nav', el), cur = 0;
      if (nav && !nav.children.length) nav.innerHTML = panels.map(function (p, i) { return '<li><span class="steps__n">' + (i + 1) + '</span><span>' + esc(p.getAttribute('data-step')) + '</span></li>'; }).join('');
      var go = function (i, silent) {
        cur = Math.max(0, Math.min(panels.length - 1, i));
        panels.forEach(function (p, k) { p.hidden = k !== cur; });
        if (nav) Array.prototype.forEach.call(nav.children, function (li, k) {
          li.classList.toggle('is-done', k < cur); li.classList.toggle('is-current', k === cur);
          if (k === cur) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
          var n = $('.steps__n', li); if (n) n.innerHTML = k < cur ? icon('check') : k + 1;
        });
        if (!silent) {
          var f = $('h2, h3, h4, [tabindex="-1"]', panels[cur]); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); }
          el.dispatchEvent(new CustomEvent('dash:step', { bubbles: true, detail: { index: cur, name: panels[cur].getAttribute('data-step') } }));
        }
      };
      el.__go = go;
      el.addEventListener('click', function (e) {
        var b;
        if (e.target.closest('[data-step-next]')) go(cur + 1);
        else if (e.target.closest('[data-step-prev]')) go(cur - 1);
        else if ((b = e.target.closest('[data-step-go]'))) go(+b.getAttribute('data-step-go'));
      });
      go(0, true);
    });
  }

  /* ---------- Tabla avanzada: ancho, orden, fijar, densidad, mostrar/ocultar ---------- */
  var colTables = [];
  function relayout() { colTables.forEach(function (t) { t.__pins(); }); }
  function initColumns(c) {
    $$('table[data-columns]', c).forEach(function (table, ti) {
      if (!once(table, 'cl')) return;
      var head = table.tHead && table.tHead.rows[0]; if (!head) return;
      var id = table.getAttribute('data-columns') || table.id || 't' + ti, key = 'dash-cols:' + location.pathname.split('/').pop() + ':' + id;
      var ths = Array.prototype.slice.call(head.cells), keys = ths.map(function (th, i) { var k = th.getAttribute('data-col') || 'c' + i; th.setAttribute('data-col', k); return k; });
      var names = {}; ths.forEach(function (th, i) { names[keys[i]] = th.textContent.trim(); });
      $$('tr', table).forEach(function (tr) { Array.prototype.forEach.call(tr.cells, function (cell, i) { cell.setAttribute('data-col', keys[i]); }); });
      var def = function () {
        return { order: keys.slice(), hidden: ths.filter(function (th) { return th.hasAttribute('data-col-hidden'); }).map(function (th) { return th.getAttribute('data-col'); }),
          pinned: ths.filter(function (th) { return th.hasAttribute('data-col-pinned'); }).map(function (th) { return th.getAttribute('data-col'); }), w: {}, dense: table.classList.contains('table--dense') };
      };
      var st = def();
      try {
        var saved = JSON.parse(store(key) || 'null');
        if (saved && saved.order && saved.order.length === keys.length && saved.order.every(function (k) { return keys.indexOf(k) > -1; })) {
          st = { order: saved.order, hidden: (saved.hidden || []).filter(function (k) { return keys.indexOf(k) > -1; }), pinned: (saved.pinned || []).filter(function (k) { return keys.indexOf(k) > -1; }), w: saved.w || {}, dense: !!saved.dense };
        }
      } catch (e) {}
      var save = function () { store(key, JSON.stringify(st)); };
      var cells = function (k) { return $$('[data-col="' + k + '"]', table); };
      var pins = function () {
        var left = 0;
        st.order.forEach(function (k) {
          var on = st.pinned.indexOf(k) > -1 && st.hidden.indexOf(k) < 0, th = $('th[data-col="' + k + '"]', head);
          cells(k).forEach(function (cell) { cell.classList.toggle('is-pinned', on); cell.style.left = on ? left + 'px' : ''; });
          if (on) left += th.offsetWidth;
        });
      };
      table.__pins = pins; colTables.push(table);
      var apply = function () {
        // los fijados van primero, en su orden relativo
        st.order = st.order.filter(function (k) { return st.pinned.indexOf(k) > -1; }).concat(st.order.filter(function (k) { return st.pinned.indexOf(k) < 0; }));
        $$('tr', table).forEach(function (tr) {
          st.order.forEach(function (k) { var cell = null; Array.prototype.forEach.call(tr.cells, function (x) { if (x.getAttribute('data-col') === k) cell = x; }); if (cell) tr.appendChild(cell); });
        });
        keys.forEach(function (k) {
          var hid = st.hidden.indexOf(k) > -1, w = st.w[k];
          cells(k).forEach(function (cell) { cell.classList.toggle('is-hidden', hid); });
          var th = $('th[data-col="' + k + '"]', head); th.style.width = th.style.minWidth = th.style.maxWidth = w ? w + 'px' : '';
          cells(k).forEach(function (cell) { cell.classList.toggle('is-sized', !!w); });
        });
        table.classList.toggle('table--dense', st.dense);
        pins(); paintMenu();
        table.dispatchEvent(new CustomEvent('dash:columns', { bubbles: true, detail: st }));
      };

      // tirador de ancho + arrastrar para reordenar
      var dragKey = null;
      ths.forEach(function (th) {
        var k = th.getAttribute('data-col');
        var h = doc.createElement('span'); h.className = 'col-resize'; h.tabIndex = 0; h.setAttribute('role', 'separator'); h.setAttribute('aria-orientation', 'vertical'); h.setAttribute('aria-label', names[k]);
        th.appendChild(h);
        var setW = function (w) { st.w[k] = Math.max(64, Math.min(520, Math.round(w))); th.style.width = th.style.minWidth = th.style.maxWidth = st.w[k] + 'px'; cells(k).forEach(function (cell) { cell.classList.add('is-sized'); }); pins(); };
        h.addEventListener('pointerdown', function (e) {
          e.preventDefault(); e.stopPropagation(); h.setPointerCapture(e.pointerId);
          var x0 = e.clientX, w0 = th.offsetWidth; table.classList.add('is-resizing');
          var mv = function (ev) { setW(w0 + ev.clientX - x0); };
          var up = function () { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); table.classList.remove('is-resizing'); save(); };
          h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
        });
        h.addEventListener('click', function (e) { e.stopPropagation(); });
        h.addEventListener('dblclick', function (e) { e.stopPropagation(); delete st.w[k]; apply(); save(); });
        h.addEventListener('keydown', function (e) {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault(); e.stopPropagation(); setW(th.offsetWidth + (e.key === 'ArrowRight' ? 16 : -16)); save();
        });
        th.draggable = true;
        th.addEventListener('dragstart', function (e) { if (table.classList.contains('is-resizing')) return e.preventDefault(); dragKey = k; th.classList.add('is-dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', k); } catch (x) {} });
        th.addEventListener('dragend', function () { dragKey = null; $$('th', head).forEach(function (x) { x.classList.remove('is-dragging', 'is-over'); }); });
        th.addEventListener('dragover', function (e) { if (!dragKey || dragKey === k) return; e.preventDefault(); $$('th', head).forEach(function (x) { x.classList.toggle('is-over', x === th); }); });
        th.addEventListener('drop', function (e) { if (!dragKey || dragKey === k) return; e.preventDefault(); move(dragKey, st.order.indexOf(k)); });
      });
      var move = function (k, to) {
        var from = st.order.indexOf(k); if (from < 0) return;
        // al soltar sobre una columna fijada (o desde una), hereda su estado
        var target = st.order[to], tp = st.pinned.indexOf(target) > -1, kp = st.pinned.indexOf(k);
        if (tp && kp < 0) st.pinned.push(k); else if (!tp && kp > -1) st.pinned.splice(kp, 1);
        st.order.splice(from, 1); st.order.splice(to, 0, k); apply(); save();
      };

      // barra: columnas (mostrar, fijar, mover), densidad, restablecer
      var bar = $('[data-columns-for="#' + table.id + '"]'), menu = null;
      var paintMenu = function () {
        if (!menu) return;
        menu.innerHTML = '<div class="pop__title">' + T.cols + '</div>' + st.order.map(function (k, i) {
          var hid = st.hidden.indexOf(k) > -1, pin = st.pinned.indexOf(k) > -1, nm = esc(names[k]);
          return '<div class="pop__row" data-k="' + k + '"><label><input type="checkbox"' + (hid ? '' : ' checked') + '> <span class="truncate">' + nm + '</span></label>' +
            '<button type="button" class="icon-btn icon-btn--xs" data-act="pin" aria-pressed="' + pin + '" aria-label="' + T.pin + ': ' + nm + '" title="' + T.pin + '">' + icon('pin') + '</button>' +
            '<button type="button" class="icon-btn icon-btn--xs" data-act="up" aria-label="' + nm + ' ↑"' + (i === 0 ? ' disabled' : '') + '>' + icon('arrow-up') + '</button>' +
            '<button type="button" class="icon-btn icon-btn--xs" data-act="down" aria-label="' + nm + ' ↓"' + (i === st.order.length - 1 ? ' disabled' : '') + '>' + icon('arrow-down') + '</button></div>';
        }).join('');
        if (bar) { var db = $('[data-act="dense"]', bar); if (db) { db.setAttribute('aria-pressed', st.dense); $('span', db).textContent = st.dense ? T.compact : T.comfy; } }
      };
      if (bar && table.id) {
        var mid = 'cols-' + table.id;
        bar.classList.add('table-tools');
        bar.insertAdjacentHTML('beforeend', '<button type="button" class="btn btn--ghost btn--sm" data-menu="#' + mid + '">' + icon('columns') + '<span>' + T.cols + '</span></button>' +
          '<button type="button" class="btn btn--ghost btn--sm" data-act="dense" aria-pressed="false" title="' + T.density + '">' + icon('sliders') + '<span></span></button>' +
          '<button type="button" class="icon-btn" data-act="reset" aria-label="' + T.reset + '" title="' + T.reset + '">' + icon('refresh') + '</button><div id="' + mid + '" class="pop--cols"></div>');
        menu = $('#' + mid, bar);
        menu.addEventListener('change', function (e) {
          var row = e.target.closest('[data-k]'); if (!row) return;
          var k = row.getAttribute('data-k'), i = st.hidden.indexOf(k);
          if (e.target.checked) { if (i > -1) st.hidden.splice(i, 1); }
          else if (st.hidden.length < keys.length - 1) st.hidden.push(k); // siempre queda una visible
          apply(); save();
          var again = $('[data-k="' + k + '"] input', menu); if (again) again.focus({ preventScroll: true });
        });
        menu.addEventListener('click', function (e) {
          e.stopPropagation(); // apply() repinta el menú: el clic global vería un target fuera del DOM y lo cerraría
          var b = e.target.closest('[data-act]'), row = e.target.closest('[data-k]'); if (!b || !row) return;
          var k = row.getAttribute('data-k'), act = b.getAttribute('data-act'), i = st.order.indexOf(k);
          if (act === 'pin') { var p = st.pinned.indexOf(k); if (p > -1) st.pinned.splice(p, 1); else st.pinned.push(k); apply(); save(); }
          else {
            var to = i + (act === 'up' ? -1 : 1); if (to < 0 || to >= st.order.length) return;
            if ((st.pinned.indexOf(k) > -1) !== (st.pinned.indexOf(st.order[to]) > -1)) return; // no cruza la frontera de fijadas
            st.order.splice(i, 1); st.order.splice(to, 0, k); apply(); save();
          }
          var again = $('[data-k="' + k + '"] [data-act="' + act + '"]', menu); if (again && !again.disabled) again.focus({ preventScroll: true });
        });
        bar.addEventListener('click', function (e) {
          var b = e.target.closest('[data-act]'); if (!b || b.closest('.pop')) return;
          if (b.getAttribute('data-act') === 'dense') { st.dense = !st.dense; apply(); save(); }
          if (b.getAttribute('data-act') === 'reset') { st = def(); try { localStorage.removeItem(key); } catch (x) {} apply(); }
        });
      }
      apply();
    });
  }

  /* ---------- Modo claro / oscuro ---------- */
  function syncMode() {
    var dark = root.getAttribute('data-mode') === 'dark';
    $$('[data-mode-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', dark);
      var svg = $('svg', b); if (svg) svg.firstChild.setAttribute('d', ICONS[dark ? 'sun' : 'moon']);
    });
  }
  function setMode(next, ev) {
    var apply = function () { root.setAttribute('data-mode', next); store('dash-mode:' + (root.getAttribute('data-theme') || 'organico'), next); syncMode(); };
    if (anim && doc.startViewTransition) {
      var r = ev && ev.currentTarget && ev.currentTarget.getBoundingClientRect ? ev.currentTarget.getBoundingClientRect() : null;
      root.style.setProperty('--vt-x', (r ? r.left + r.width / 2 : innerWidth / 2) + 'px');
      root.style.setProperty('--vt-y', (r ? r.top + r.height / 2 : 0) + 'px');
      doc.startViewTransition(apply);
    } else apply();
  }

  /* ---------- Shell: sidebar, atajos, delegación ---------- */
  function initShell() {
    var shell = $('.app'), app = shell || doc.body; if (!app || !once(app, 'sh')) return; // sin .app (galería) siguen valiendo tema, modo y avisos
    if (shell && !$('.scrim', app)) { var s = doc.createElement('div'); s.className = 'scrim'; app.appendChild(s); }
    if (store('dash-side') === '1') app.classList.add('is-collapsed');
    doc.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target : e.target.parentNode, b;
      if (!t || !t.closest) return;
      if ((b = t.closest('[data-side-toggle]'))) { store('dash-side', app.classList.toggle('is-collapsed') ? '1' : '0'); setTimeout(placePills, 380); }
      else if (t.closest('[data-side-open]')) app.classList.add('is-open');
      else if (t.closest('.scrim') || t.closest('.side__link')) app.classList.remove('is-open');
      if ((b = t.closest('[data-mode-toggle]'))) setMode(root.getAttribute('data-mode') === 'dark' ? 'light' : 'dark', { currentTarget: b });
      if (t.closest('[data-cmdk-open]')) openCmdk();
      if ((b = t.closest('[data-drawer-close]'))) closeDrawer(b.closest('dialog')); // antes del aviso: así no nace dentro del cajón que se cierra
      if ((b = t.closest('[data-toast]'))) toast(b.getAttribute('data-toast'), { undo: b.hasAttribute('data-toast-undo') ? function () { b.dispatchEvent(new CustomEvent('dash:undo', { bubbles: true })); } : null, icon: b.getAttribute('data-toast-icon') });
      if ((b = t.closest('[data-dismiss]'))) { var target = b.closest(b.getAttribute('data-dismiss')); if (target) target.hidden = true; }
      if ((b = t.closest('[data-drawer-open]'))) openDrawer(b.getAttribute('data-drawer-open'), b);
      if (t.matches && t.matches('dialog.drawer')) closeDrawer(t); // clic en el fondo
      if ((b = t.closest('button[role="switch"]')) && !b.disabled) {
        var on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on);
        b.dispatchEvent(new CustomEvent('dash:switch', { bubbles: true, detail: { checked: on } }));
      }
      if (openPop && !t.closest('.pop')) closePop();
    });
    doc.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmdk(); }
      else if (e.key === 'Escape') { closePop(); app.classList.remove('is-open'); }
    });
    addEventListener('scroll', closePop, { passive: true });
    addEventListener('resize', function () { closePop(); placePills(); relayout(); });
    doc.addEventListener('dash:tab', relayout);
    $$('select[data-theme-picker]').forEach(function (sel) {
      sel.value = root.getAttribute('data-theme') || 'organico';
      sel.addEventListener('change', function () {
        root.setAttribute('data-theme', sel.value);
        var m = store('dash-mode:' + sel.value); if (m) root.setAttribute('data-mode', m);
        syncMode(); placePills();
      });
    });
  }

  function init(c) {
    initIcons(c); initShell(); syncMode(); initReveal(c); initCounts(c); initMeters(c); initCharts(c); initLive(c);
    initStreaks(c); initTabs(c); initChoices(c); initColumns(c); initMenus(c); initTables(c); initKanban(c);
    initTimelines(c); initGauges(c); initDots(c); initSteps(c);
  }
  window.Dash = { init: init, toast: toast, icon: icon, icons: ICONS, setMode: setMode, openCommandPalette: openCmdk, openDrawer: openDrawer, closeDrawer: closeDrawer };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { init(doc); }); else init(doc);
})();
