#!/usr/bin/env node
// Extrae el contenido de una web existente para rediseñarla con la skill.
// Recorre las páginas internas (mismo dominio), guarda textos, SEO, imágenes, colores, tipografías,
// datos de contacto y capturas, para reutilizarlos en la versión cinemática.
//
// Uso: node extraer-web.mjs <url | carpeta_local> [--destino _original] [--max 15] [--sin-imagenes]
//   url:            https://www.ejemplo.com
//   carpeta_local:  ruta a una web estática (se sirve en local y se recorre igual)
//
// Salida en <destino>/:
//   contenido.md   texto de cada página (titulares, párrafos, listas, botones) en orden
//   datos.json     SEO por página, navegación, contactos, redes, colores, fuentes, imágenes, logo
//   img/           imágenes descargadas (originales; optimízalas con optimizar-imagenes.sh)
//   capturas/      captura completa de cada página (desktop) para comparar antes/después
import fs from 'node:fs';
import path from 'node:path';
import { serve, loadPlaywright, arg } from './_server.mjs';

const target = process.argv[2];
if (!target) { console.error('Uso: node extraer-web.mjs <url | carpeta_local> [--destino _original] [--max 15]'); process.exit(1); }
const destino = path.resolve(arg('destino', '_original'));
const max = Number(arg('max', 15));
const sinImagenes = process.argv.includes('--sin-imagenes');

let base, server;
if (/^https?:\/\//.test(target)) base = new URL(target);
else {
  const s = await serve(path.resolve(target));
  server = s.server;
  base = new URL(s.url + '/');
}

for (const d of ['img', 'capturas']) fs.mkdirSync(path.join(destino, d), { recursive: true });

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, userAgent: 'Mozilla/5.0 (rediseno-web-cinematica)' });

const norm = (u) => { const x = new URL(u); x.hash = ''; x.search = ''; x.pathname = x.pathname.replace(/\/index\.(html?|php)$/, '/'); return x.href.replace(/\/$/, ''); };
const queue = [norm(base.href)];
const seen = new Set();
const pages = [];
const allImages = new Map();
const colorCount = {};
const fonts = {};
const contactos = { telefonos: new Set(), emails: new Set(), redes: new Set(), direcciones: new Set() };
let nav = [], logo = null;

while (queue.length && pages.length < max) {
  const url = queue.shift();
  if (seen.has(url)) continue;
  seen.add(url);
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
  } catch (e) { console.log(`✗ ${url} (${e.message.split('\n')[0]})`); continue; }
  // Fuerza la carga de imágenes lazy.
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 800) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } scrollTo(0, 0); });

  const data = await page.evaluate(() => {
    const txt = (e) => (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim();
    const meta = (n) => document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.content || '';
    const visible = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
    const blocks = [];
    document.querySelectorAll('main h1,main h2,main h3,main h4,main p,main li,main blockquote,main a.btn,main button, body > :not(header):not(footer):not(nav) :is(h1,h2,h3,h4,p,li,blockquote)').forEach((e) => {
      if (!visible(e) || e.closest('nav,header,footer,script,style')) return;
      const t = txt(e); if (!t || t.length < 2) return;
      const tag = e.tagName.toLowerCase();
      if (blocks.length && blocks[blocks.length - 1].t === t) return;
      blocks.push({ tag: /^(a|button)$/.test(tag) ? 'cta' : tag, t });
    });
    const imgs = [...document.images].filter((i) => i.naturalWidth >= 120).map((i) => ({ src: i.currentSrc || i.src, alt: i.alt, w: i.naturalWidth, h: i.naturalHeight }));
    document.querySelectorAll('*').forEach((e) => { const bg = getComputedStyle(e).backgroundImage; const m = bg && bg.match(/url\(["']?(.*?)["']?\)/); if (m && !m[1].startsWith('data:')) imgs.push({ src: new URL(m[1], location.href).href, alt: '(fondo)', w: 0, h: 0 }); });
    const colors = {}, fontsUsed = {};
    [...document.querySelectorAll('body, body *')].slice(0, 3000).forEach((e) => {
      const s = getComputedStyle(e);
      for (const c of [s.color, s.backgroundColor, s.borderTopColor]) if (c && !/rgba\(.*, 0\)$/.test(c) && c !== 'transparent') colors[c] = (colors[c] || 0) + 1;
      fontsUsed[s.fontFamily] = (fontsUsed[s.fontFamily] || 0) + 1;
    });
    const links = [...document.querySelectorAll('a[href]')].map((a) => ({ href: a.href, t: txt(a) }));
    const navLinks = [...document.querySelectorAll('header a[href], nav a[href]')].map((a) => ({ href: a.href, t: txt(a) })).filter((l) => l.t);
    const logoEl = document.querySelector('header img, [class*=logo] img, img[alt*=logo i], img[src*=logo i], header svg');
    return {
      url: location.href, title: document.title, description: meta('description'), ogImage: meta('og:image'),
      h1: [...document.querySelectorAll('h1')].map(txt), lang: document.documentElement.lang,
      blocks, imgs, colors, fontsUsed, links, navLinks, footer: txt(document.querySelector('footer') || document.createElement('i')),
      logo: logoEl ? (logoEl.tagName === 'svg' ? logoEl.outerHTML : logoEl.currentSrc || logoEl.src) : null,
      schema: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent.trim()).slice(0, 3),
    };
  });

  const slug = (new URL(url).pathname.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/gi, '-') || 'inicio').slice(0, 60);
  await page.screenshot({ path: path.join(destino, 'capturas', `${slug}.jpg`), type: 'jpeg', quality: 70, fullPage: true }).catch(() => {});
  pages.push({ slug, url, title: data.title, description: data.description, ogImage: data.ogImage, h1: data.h1, lang: data.lang, blocks: data.blocks, schema: data.schema });
  if (!nav.length) nav = data.navLinks;
  if (!logo && data.logo) logo = data.logo;
  data.imgs.forEach((i) => { if (!allImages.has(i.src)) allImages.set(i.src, { ...i, pagina: slug }); });
  Object.entries(data.colors).forEach(([c, n]) => { colorCount[c] = (colorCount[c] || 0) + n; });
  Object.entries(data.fontsUsed).forEach(([f, n]) => { fonts[f] = (fonts[f] || 0) + n; });
  for (const l of data.links) {
    if (l.href.startsWith('tel:')) contactos.telefonos.add(decodeURIComponent(l.href.slice(4)));
    else if (l.href.startsWith('mailto:')) contactos.emails.add(l.href.slice(7).split('?')[0]);
    else if (/instagram|facebook|linkedin|tiktok|youtube|twitter|x\.com|wa\.me|whatsapp/.test(l.href)) contactos.redes.add(l.href);
    else if (/google\.[a-z.]+\/maps|maps\.app/.test(l.href)) contactos.direcciones.add(l.href);
    else {
      try {
        const u = new URL(l.href);
        if (u.host === base.host && !/\.(pdf|jpe?g|png|webp|zip|docx?)$/i.test(u.pathname)) { const n = norm(u.href); if (!seen.has(n) && !queue.includes(n)) queue.push(n); }
      } catch {}
    }
  }
  (data.footer.match(/(\+?\d[\d\s.-]{7,}\d)/g) || []).forEach((t) => contactos.telefonos.add(t.trim()));
  console.log(`✓ ${url}  (${data.blocks.length} bloques de texto, ${data.imgs.length} imágenes)`);
}
await browser.close();

// Descarga de imágenes
const imagenes = [];
if (!sinImagenes) {
  let i = 0;
  for (const [src, info] of allImages) {
    try {
      const r = await fetch(src);
      if (!r.ok) continue;
      const type = r.headers.get('content-type') || '';
      const ext = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : type.includes('svg') ? 'svg' : type.includes('gif') ? 'gif' : 'jpg';
      const name = `${info.pagina}-${String(++i).padStart(2, '0')}.${ext}`;
      fs.writeFileSync(path.join(destino, 'img', name), Buffer.from(await r.arrayBuffer()));
      imagenes.push({ archivo: `img/${name}`, origen: src, alt: info.alt, ancho: info.w, alto: info.h, pagina: info.pagina });
    } catch {}
  }
}
server?.close();

const toHex = (c) => { const m = c.match(/\d+(\.\d+)?/g); if (!m) return c; return '#' + m.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join(''); };
const paleta = Object.entries(colorCount).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([c, n]) => ({ color: toHex(c), usos: n }));
// Colores de marca probables: saturados, excluyendo los azules/morados por defecto de los enlaces.
const sat = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx === 0 ? 0 : (mx - mn) / mx; };
const acentos = Object.entries(colorCount).map(([c, n]) => ({ color: toHex(c), usos: n }))
  .filter((c) => /^#[0-9a-f]{6}$/.test(c.color) && sat(c.color) > 0.3 && !['#0000ee', '#551a8b', '#0000ff'].includes(c.color))
  .sort((a, b) => b.usos - a.usos).slice(0, 4);
const tipografias = Object.entries(fonts).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([f]) => f);

const datos = {
  origen: base.href, extraido: new Date().toISOString(), paginas: pages.map(({ blocks, ...p }) => p), navegacion: nav, logo,
  contactos: Object.fromEntries(Object.entries(contactos).map(([k, v]) => [k, [...v]])), acentos, paleta, tipografias, imagenes,
};
fs.writeFileSync(path.join(destino, 'datos.json'), JSON.stringify(datos, null, 2));

let md = `# Contenido extraído de ${base.href}\n\n> Fuente para el rediseño. Mantén los textos legales, datos de contacto y URLs (SEO).\n\n`;
for (const p of pages) {
  md += `---\n\n## Página: ${p.slug}\n- URL: ${p.url}\n- <title>: ${p.title}\n- Meta description: ${p.description || '(vacía)'}\n\n`;
  for (const b of p.blocks) {
    md += b.tag === 'h1' ? `# ${b.t}\n\n` : b.tag === 'h2' ? `### ${b.t}\n\n` : /^h[34]$/.test(b.tag) ? `#### ${b.t}\n\n` : b.tag === 'li' ? `- ${b.t}\n` : b.tag === 'cta' ? `[CTA] ${b.t}\n\n` : `${b.t}\n\n`;
  }
  md += '\n';
}
fs.writeFileSync(path.join(destino, 'contenido.md'), md);

console.log(`\n${pages.length} páginas · ${imagenes.length} imágenes · colores de marca: ${acentos.map((p) => p.color).join(' ') || '(neutros)'}`);
console.log(`Tipografías: ${tipografias.join(' | ')}`);
console.log(`Contacto: ${[...contactos.telefonos, ...contactos.emails].join(', ') || '(no encontrado)'}`);
console.log(`Resultado en ${destino}`);
