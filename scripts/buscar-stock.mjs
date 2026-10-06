#!/usr/bin/env node
// Busca y descarga imágenes, vídeos, modelos 3D y HDRIs gratuitos, y registra los créditos.
//
// Uso:
//   node buscar-stock.mjs "<búsqueda en inglés>" [--tipo foto|video|modelo|hdri] [--n 6]
//        [--fuente pexels|unsplash|pixabay|openverse|polyhaven] [--orientacion horizontal|vertical]
//        [--destino assets/img] [--solo-listar]
//
// Claves (gratuitas) por variables de entorno:
//   PEXELS_API_KEY     → https://www.pexels.com/api/            (fotos y vídeos)
//   UNSPLASH_ACCESS_KEY→ https://unsplash.com/developers         (fotos)
//   PIXABAY_API_KEY    → https://pixabay.com/api/docs/           (fotos y vídeos)
// Sin clave: openverse (fotos CC, filtra uso comercial) y polyhaven (modelos/HDRI CC0).
// Si no se indica --fuente, usa la primera con clave disponible; si no hay ninguna, openverse/polyhaven.
//
// Escribe/añade <destino>/../CREDITOS.md con autor, licencia y enlace de cada archivo.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(`--${n}`); return i > -1 ? args[i + 1] : d; };
const query = args.find((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));
if (!query) { console.error('Indica una búsqueda, p. ej.: node buscar-stock.mjs "dentist smile" --n 4'); process.exit(1); }

const tipo = flag('tipo', 'foto');
const n = Number(flag('n', 6));
const orient = flag('orientacion', 'horizontal');
const destino = path.resolve(flag('destino', tipo === 'video' ? 'assets/video' : tipo === 'modelo' ? 'assets/models' : tipo === 'hdri' ? 'assets/hdri' : 'assets/img'));
const soloListar = args.includes('--solo-listar');
const env = process.env;

const defaultSource = () => {
  if (tipo === 'modelo' || tipo === 'hdri') return 'polyhaven';
  if (env.PEXELS_API_KEY) return 'pexels';
  if (tipo === 'foto' && env.UNSPLASH_ACCESS_KEY) return 'unsplash';
  if (env.PIXABAY_API_KEY) return 'pixabay';
  if (tipo === 'video') { console.error('Para vídeo necesitas PEXELS_API_KEY o PIXABAY_API_KEY (gratis). Alternativa manual: mixkit.co / coverr.co'); process.exit(1); }
  return 'openverse';
};
const fuente = flag('fuente', defaultSource());
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

async function getJSON(url, headers = {}) {
  const r = await fetch(url, { headers: { 'User-Agent': 'web-cinematica-skill/1.0', ...headers } });
  if (!r.ok) throw new Error(`${r.status} ${r.statusText} — ${url}`);
  return r.json();
}

// Cada fuente devuelve [{ url, ext, autor, licencia, enlace, extra? }]
const SOURCES = {
  async pexels() {
    const h = { Authorization: env.PEXELS_API_KEY };
    const o = orient === 'vertical' ? 'portrait' : 'landscape';
    if (tipo === 'video') {
      const d = await getJSON(`https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&per_page=${n}&orientation=${o}`, h);
      return d.videos.map((v) => {
        const files = v.video_files.filter((f) => f.file_type === 'video/mp4').sort((a, b) => Math.abs(a.width - 1920) - Math.abs(b.width - 1920));
        return { url: files[0].link, ext: 'mp4', autor: v.user.name, licencia: 'Pexels License (uso comercial, sin atribución obligatoria)', enlace: v.url };
      });
    }
    const d = await getJSON(`https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${n}&orientation=${o}`, h);
    return d.photos.map((p) => ({ url: p.src.large2x, ext: 'jpg', autor: p.photographer, licencia: 'Pexels License (uso comercial, sin atribución obligatoria)', enlace: p.url, alt: p.alt }));
  },
  async unsplash() {
    const h = { Authorization: `Client-ID ${env.UNSPLASH_ACCESS_KEY}` };
    const o = orient === 'vertical' ? 'portrait' : 'landscape';
    const d = await getJSON(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=${n}&orientation=${o}`, h);
    return d.results.map((p) => ({
      url: `${p.urls.raw}&w=2200&q=80&fm=jpg`, ext: 'jpg', autor: p.user.name, licencia: 'Unsplash License (uso comercial; atribución apreciada)',
      enlace: p.links.html, alt: p.alt_description,
      // Las directrices de la API piden notificar la descarga:
      extra: () => fetch(p.links.download_location, { headers: h }).catch(() => {}),
    }));
  },
  async pixabay() {
    const k = env.PIXABAY_API_KEY;
    const per = Math.max(3, n);
    if (tipo === 'video') {
      const d = await getJSON(`https://pixabay.com/api/videos/?key=${k}&q=${encodeURIComponent(query)}&per_page=${per}`);
      return d.hits.slice(0, n).map((v) => ({ url: (v.videos.large.url || v.videos.medium.url), ext: 'mp4', autor: v.user, licencia: 'Pixabay Content License (uso comercial)', enlace: v.pageURL }));
    }
    const d = await getJSON(`https://pixabay.com/api/?key=${k}&q=${encodeURIComponent(query)}&image_type=photo&per_page=${per}&orientation=${orient === 'vertical' ? 'vertical' : 'horizontal'}`);
    return d.hits.slice(0, n).map((p) => ({ url: p.largeImageURL, ext: 'jpg', autor: p.user, licencia: 'Pixabay Content License (uso comercial)', enlace: p.pageURL, alt: p.tags }));
  },
  async openverse() {
    const d = await getJSON(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=${n}&license_type=commercial&aspect_ratio=${orient === 'vertical' ? 'tall' : 'wide'}`);
    return d.results.map((p) => ({
      url: p.url, ext: (p.filetype || 'jpg').replace('jpeg', 'jpg'), autor: p.creator || 'desconocido',
      licencia: `CC ${String(p.license).toUpperCase()} ${p.license_version || ''}`.trim() + (p.license === 'cc0' || p.license === 'pdm' ? '' : ' — ATRIBUCIÓN OBLIGATORIA'),
      enlace: p.foreign_landing_url, alt: p.title,
    }));
  },
  async polyhaven() {
    const type = tipo === 'hdri' ? 'hdris' : 'models';
    const all = await getJSON(`https://api.polyhaven.com/assets?type=${type}`);
    const words = query.toLowerCase().split(/\s+/);
    const hits = Object.entries(all)
      .map(([id, a]) => ({ id, a, score: words.filter((w) => id.includes(w) || a.name.toLowerCase().includes(w) || (a.tags || []).some((t) => t.includes(w)) || (a.categories || []).some((t) => t.includes(w))).length }))
      .filter((h) => h.score > 0).sort((x, y) => y.score - x.score).slice(0, n);
    const out = [];
    for (const { id, a } of hits) {
      const files = await getJSON(`https://api.polyhaven.com/files/${id}`);
      const base = { autor: Object.keys(a.authors || {}).join(', ') || 'Poly Haven', licencia: 'CC0 (dominio público)', enlace: `https://polyhaven.com/a/${id}`, alt: a.name };
      if (type === 'hdris') out.push({ ...base, url: files.hdri['1k'].hdr.url, ext: 'hdr', name: id });
      else {
        const g = files.gltf['1k'].gltf;
        out.push({ ...base, url: g.url, ext: 'gltf', name: id, includes: g.include || {} });
      }
    }
    return out;
  },
};

if (!SOURCES[fuente]) { console.error(`Fuente desconocida: ${fuente}`); process.exit(1); }
let results;
try {
  results = await SOURCES[fuente]();
} catch (e) {
  console.error(`No se pudo consultar ${fuente}: ${e.cause?.message || e.message}\nRevisa la conexión, la API key o prueba otra --fuente.`);
  process.exit(1);
}
if (!results.length) { console.log('Sin resultados. Prueba otra búsqueda (en inglés suele funcionar mejor) u otra fuente.'); process.exit(0); }

if (soloListar) {
  results.forEach((r, i) => console.log(`${i + 1}. ${r.alt || ''}\n   ${r.url}\n   ${r.autor} · ${r.licencia} · ${r.enlace}`));
  process.exit(0);
}

fs.mkdirSync(destino, { recursive: true });
const creditsFile = path.join(path.dirname(destino), 'CREDITOS.md');
if (!fs.existsSync(creditsFile)) fs.writeFileSync(creditsFile, '# Créditos de imágenes, vídeos y modelos\n\n| Archivo | Autor | Licencia | Origen |\n|---|---|---|---|\n');

const download = async (url, file) => {
  const r = await fetch(url, { headers: { 'User-Agent': 'web-cinematica-skill/1.0' } });
  if (!r.ok) throw new Error(`${r.status} al descargar ${url}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
};

let i = 0;
for (const r of results) {
  i++;
  const name = r.name ? `${slug(r.name)}/${slug(r.name)}.${r.ext}` : `${slug(query)}-${String(i).padStart(2, '0')}.${r.ext}`;
  const file = path.join(destino, name);
  try {
    await download(r.url, file);
    for (const [rel, inc] of Object.entries(r.includes || {})) await download(inc.url, path.join(path.dirname(file), rel));
    await r.extra?.();
    fs.appendFileSync(creditsFile, `| ${path.relative(path.dirname(destino), file)} | ${r.autor} | ${r.licencia} | ${r.enlace} |\n`);
    console.log(`✓ ${path.relative(process.cwd(), file)}  (${r.autor})`);
  } catch (e) {
    console.log(`✗ ${r.url}: ${e.message}`);
  }
}
console.log(`\nCréditos en ${path.relative(process.cwd(), creditsFile)}. Optimiza con: scripts/optimizar-imagenes.sh ${path.relative(process.cwd(), destino)} ${path.relative(process.cwd(), destino)}`);
