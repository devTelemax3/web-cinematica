#!/usr/bin/env node
// Renderiza una página de motion graphics (motion.html) a vídeo MP4 1920×1080, fotograma a fotograma:
// pausa la timeline GSAP (window.__motion), la posiciona en cada instante y hace una captura.
// Resultado determinista (sin tirones ni frames perdidos), como un render de After Effects.
//
// Uso: node grabar-video.mjs <ruta/motion.html> [segundos=duración de la timeline] [salida.mp4]
//                            [--fps 30] [--libs ruta/node_modules]
// Requiere ffmpeg.
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { execSync } from 'node:child_process';
import { serve, loadPlaywright, routeLocalLibs, arg } from './_server.mjs';

const pos = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !(all[i - 1] || '').startsWith('--'));
const pagePath = path.resolve(pos[0] || 'motion.html');
const secondsArg = pos[1] ? Number(pos[1]) : null;
const output = path.resolve(pos[2] || 'motion.mp4');
const fps = Number(arg('fps', 30));
const libs = arg('libs');

const { chromium } = await loadPlaywright();
const { server, url } = await serve(path.dirname(pagePath));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await routeLocalLibs(page, libs);
await page.goto(`${url}/${path.basename(pagePath)}?record`, { waitUntil: 'load' });
await page.waitForFunction(() => !!window.__motion, null, { timeout: 20000, polling: 100 });
await page.evaluate(() => document.fonts.ready);
const total = await page.evaluate(() => { window.__motion.pause(0); return window.__motion.duration(); });
const seconds = secondsArg || Math.ceil(total * 10) / 10;
const frames = Math.round(seconds * fps);

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-'));
console.log(`Renderizando ${frames} frames (${seconds}s a ${fps} fps)…`);
for (let i = 0; i < frames; i++) {
  await page.evaluate((t) => { window.__motion.seek(t, false); }, i / fps); // devolver la timeline colgaría la serialización
  await page.screenshot({ path: path.join(dir, `f_${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 95 });
  if (i % fps === 0) process.stdout.write(`\r  ${Math.round((i / frames) * 100)}%`);
}
await browser.close();
server.close();

execSync(`ffmpeg -v error -y -framerate ${fps} -i "${dir}/f_%05d.jpg" -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -movflags +faststart "${output}"`);
fs.rmSync(dir, { recursive: true });
console.log(`\rVídeo listo: ${output}`);
