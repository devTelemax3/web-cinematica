#!/usr/bin/env node
// QA visual de dashboards: abre cada layout por file:// (sin servidor) en cada tema y modo,
// guarda capturas de página completa y avisa de errores de consola y de scroll horizontal.
//
// Uso: node capturar.mjs <carpeta_dashboard> [--layouts habitos,crm] [--temas organico,neon]
//                        [--modos light,dark] [--movil] [--tabs] [--reduced] [--salida <dir>]
//   <carpeta_dashboard>  la que contiene layouts/, css/ y js/ (o una con .html sueltos)
//   --movil    añade el viewport 390×844        --tabs  captura también cada pestaña
//   --reduced  emula prefers-reduced-motion
// Sale con código 1 si hay errores de consola o desbordamiento horizontal.
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const arg = (name, def) => {
  const i = process.argv.indexOf('--' + name); if (i < 0) return def;
  const v = process.argv[i + 1];
  if (!v || v.startsWith('--')) { console.error('Falta el valor de --' + name); process.exit(2); }
  return v;
};
const flag = (name) => process.argv.includes('--' + name);

async function loadPlaywright() {
  try { return await import('playwright'); } catch {}
  const require = createRequire(import.meta.url);
  const globalRoot = execSync('npm root -g').toString().trim();
  for (const name of ['playwright', 'playwright-core', '@playwright/test']) {
    try { return require(path.join(globalRoot, name)); } catch {}
  }
  throw new Error('No encuentro Playwright. Instálalo con: npm i -D playwright && npx playwright install chromium');
}

const root = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '.');
const dir = fs.existsSync(path.join(root, 'layouts')) ? path.join(root, 'layouts') : root;
const todos = fs.readdirSync(dir).filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, ''));
const layouts = arg('layouts') ? arg('layouts').split(',') : todos;
const temas = (arg('temas', 'organico,neon,aurora,editorial,clinico,terracota')).split(',');
const modos = (arg('modos', 'light,dark')).split(',');
const out = path.resolve(arg('salida', path.join(root, '_capturas')));
fs.mkdirSync(out, { recursive: true });

const viewports = [{ name: 'desktop', width: 1440, height: 900 }];
if (flag('movil')) viewports.push({ name: 'movil', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const problemas = [];
let n = 0;

for (const vp of viewports) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch,
    deviceScaleFactor: vp.deviceScaleFactor || 1, reducedMotion: flag('reduced') ? 'reduce' : 'no-preference',
  });
  for (const layout of layouts) {
    const file = path.join(dir, layout + '.html');
    if (!fs.existsSync(file)) { problemas.push(`${layout}: no existe ${file}`); continue; }
    for (const tema of temas) for (const modo of modos) {
      const page = await ctx.newPage();
      const id = `${layout}-${tema}-${modo}-${vp.name}`;
      page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_(FAILED|INTERNET|NAME)/.test(m.text())) problemas.push(`${id}: consola → ${m.text()}`); });
      page.on('pageerror', (e) => problemas.push(`${id}: excepción → ${e.message}`));
      await page.goto(`${pathToFileURL(file).href}?tema=${tema}&modo=${modo}&anim=0`, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts && document.fonts.ready);
      await page.waitForTimeout(350);
      const check = async (suf) => {
        const ancho = await page.evaluate(() => {
          const over = document.documentElement.scrollWidth - innerWidth;
          if (over <= 1) return null;
          const el = [...document.querySelectorAll('.page *')].find((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.table-wrap, .kan, .tabs'));
          return `${over}px` + (el ? ` (${el.tagName.toLowerCase()}.${String(el.className.baseVal ?? el.className).split(' ')[0]})` : '');
        });
        if (ancho) problemas.push(`${id}${suf}: scroll horizontal de ${ancho}`);
        await page.screenshot({ path: path.join(out, `${id}${suf}.png`), fullPage: true });
        n++;
      };
      await check('');
      if (flag('tabs')) {
        const tabs = await page.locator('[role="tab"]').count();
        for (let i = 1; i < tabs; i++) { await page.locator('[role="tab"]').nth(i).click(); await page.waitForTimeout(250); await check(`-tab${i + 1}`); }
      }
      await page.close();
    }
  }
  await ctx.close();
}
await browser.close();

console.log(`${n} capturas en ${out}`);
if (problemas.length) { console.log(`\n${problemas.length} problema(s):`); problemas.forEach((p) => console.log(' - ' + p)); process.exit(1); }
console.log('Sin errores de consola ni scroll horizontal. Ahora mira las capturas: el script no juzga el diseño.');
