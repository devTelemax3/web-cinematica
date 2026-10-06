#!/usr/bin/env node
// QA visual: abre la web en Chromium (desktop + móvil), hace capturas a lo largo del scroll
// y lista los errores de consola. Revisa las capturas antes de entregar.
//
// Uso: node preview.mjs <carpeta_sitio> [--pagina index.html] [--pasos 8] [--salida <dir>]
//                       [--libs ruta/node_modules] [--reduced]
//   --libs     sirve three/gsap/lenis desde local si el CDN no es accesible
//   --reduced  emula prefers-reduced-motion para comprobar la versión accesible
import path from 'node:path';
import fs from 'node:fs';
import { serve, loadPlaywright, routeLocalLibs, arg } from './_server.mjs';

const site = path.resolve(process.argv[2] || '.');
const pagina = arg('pagina', 'index.html');
const pasos = Number(arg('pasos', 8));
const out = path.resolve(arg('salida', path.join(site, '_preview')));
const libs = arg('libs');
const reduced = process.argv.includes('--reduced');
fs.mkdirSync(out, { recursive: true });

const { chromium } = await loadPlaywright();
const { server, url } = await serve(site);
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

const viewports = [
  { name: 'desktop', width: 1440, height: 900, isMobile: false },
  { name: 'movil', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
];
const report = [];

for (const vp of viewports) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor || 1, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_FAILED/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await routeLocalLibs(page, libs);
  await page.goto(`${url}/${pagina}`, { waitUntil: 'load' });
  await page.waitForTimeout(3200); // preloader + primeras animaciones

  const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  for (let i = 0; i <= pasos; i++) {
    const y = Math.round((total * i) / pasos);
    await page.evaluate((y) => { (window.lenis?.scrollTo?.(y, { immediate: true })) ?? window.scrollTo(0, y); }, y);
    await page.waitForTimeout(1400); // deja que el scrub alcance su valor
    const file = path.join(out, `${vp.name}_${String(i).padStart(2, '0')}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 70 });
  }
  report.push({ viewport: vp.name, alturaScroll: total, scrollHorizontal: overflowX, errores: errors });
  await ctx.close();
}

await browser.close();
server.close();
fs.writeFileSync(path.join(out, 'informe.json'), JSON.stringify(report, null, 2));
for (const r of report) {
  console.log(`\n[${r.viewport}] alto de scroll ${r.alturaScroll}px · scroll horizontal: ${r.scrollHorizontal ? 'SÍ ✗' : 'no ✓'}`);
  console.log(r.errores.length ? r.errores.map((e) => '  ✗ ' + e).join('\n') : '  ✓ sin errores de consola');
}
console.log(`\nCapturas en ${out}`);
