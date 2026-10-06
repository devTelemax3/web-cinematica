// Utilidades compartidas por preview.mjs y grabar-video.mjs:
// servidor estático mínimo + carga de Playwright (local o global) + librerías locales opcionales.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.mp4': 'video/mp4', '.webm': 'video/webm', '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.hdr': 'application/octet-stream', '.woff2': 'font/woff2',
};

export function serve(root) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let file = path.join(root, url);
      if (!file.startsWith(path.resolve(root))) { res.writeHead(403).end(); return; }
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!fs.existsSync(file)) { res.writeHead(404).end('404'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }));
  });
}

export async function loadPlaywright() {
  try { return await import('playwright'); } catch {}
  const require = createRequire(import.meta.url);
  const globalRoot = execSync('npm root -g').toString().trim();
  for (const name of ['playwright', 'playwright-core', '@playwright/test']) {
    try { return require(path.join(globalRoot, name)); } catch {}
  }
  throw new Error('No encuentro Playwright. Instálalo con: npm i -D playwright && npx playwright install chromium');
}

// Si el CDN está bloqueado (entornos sin red), sirve three/gsap/lenis desde un node_modules local:
//   --libs ruta/a/node_modules   (npm i three gsap lenis en esa carpeta)
export async function routeLocalLibs(page, libsDir) {
  if (!libsDir) return;
  await page.route(/cdn\.jsdelivr\.net\/npm\//, (route) => {
    const m = route.request().url().match(/\/npm\/((?:@[^/]+\/)?[^@/]+)@[^/]+\/(.*)$/);
    const file = m && path.join(libsDir, m[1], m[2]);
    if (file && fs.existsSync(file)) {
      route.fulfill({ path: file, contentType: TYPES[path.extname(file)] || 'text/javascript' });
    } else route.abort();
  });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
}

export function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}
