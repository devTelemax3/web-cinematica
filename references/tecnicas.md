# Técnicas y módulos

La plantilla (`templates/starter/`) no necesita build: `index.html` carga Three.js, GSAP (con ScrollTrigger
y SplitText, gratuitos desde GSAP 3.13) y Lenis por `importmap` desde jsDelivr, y `js/main.js` solo
descarga los módulos cuyos atributos aparecen en la página. Para desplegar basta subir la carpeta
(Netlify, Vercel, GitHub Pages, cualquier hosting).

```
sitio/
├── index.html           escenas (secciones) con atributos data-*
├── motion.html          (opcional) pieza de motion graphics
├── css/base.css         tokens, layout, componentes
├── css/site.css         tokens y estilos de la marca
├── js/core.js           GSAP + ScrollTrigger + SplitText + Lenis sincronizados
├── js/main.js           arranque y carga bajo demanda
├── js/modules/*.js      un módulo por técnica
└── assets/              img, video, frames, models, CREDITOS.md
```

Capas: fondos de sección < `.stage-3d` (objeto 3D, fijo) < `.wrap` (contenido). No pongas `z-index`
ni `transform` en `<main>` o el objeto quedará tapado.

---

## Mapa: efecto de referencia → módulo

| Efecto visto en las referencias | Módulo | Atributo |
|---|---|---|
| Objeto 3D que gira, se agarra y viaja entre secciones | `hero-object.js` | `data-hero3d`, `data-hero-*`, `data-hero-drag` |
| Corte "rayos X" / escaneo del objeto | `hero-object.js` | `data-hero-xray="1"` en una estación |
| Prenda que se monta al hacer scroll (vídeo scrubbeado) | `image-sequence.js` | `data-sequence`, `data-chapter` |
| Titulares que entran por letras/palabras/líneas | `reveal-text.js` | `data-split`, `data-fade` |
| Tarjetas que se inclinan hacia la mano | `tilt-cards.js` | `data-tilt`, `data-tilt-group` |
| Arco de luz / plano / firma que se dibuja | `svg-draw.js` | `data-draw` + `class="glow-stroke"` |
| Fondo aurora / niebla de luz | `aurora.js` | `<canvas data-aurora>` |
| Granos/polvo/chispas ingrávidas | `particles.js` | `<canvas data-particles>` |
| Antes/después, vídeo que se expande, cortinas | `mask-reveal.js` | `data-compare`, `data-expand`, `data-curtain` |
| Galería horizontal fijada | `horizontal.js` | `data-horizontal` + `.h-track` |
| Preloader, cursor, magnético, scramble, contadores, parallax, cinta | `ui.js` | `#preloader`, `data-cursor`, `data-magnetic`, `data-scramble`, `data-counter`, `data-parallax`, `data-marquee` |
| Motion graphics sin After Effects | `motion-sequence.js` | `motion.html` |

---

## hero-object.js — objeto 3D protagonista

```html
<div class="stage-3d" data-hero3d data-shape="tooth" data-material="porcelain"
     data-color="#fbfaf7" data-autorotate="0.3" data-rim="0"></div>
```
- `data-shape`: `tooth`, `bottle`, `cup`, `gem`, `ring`, `capsule`, `house`, `blob` (orgánico animado), `knot`, `sphere`, `cube`.
- `data-model="assets/models/x.glb"`: usa un modelo (Poly Haven, Sketchfab CC, el del cliente). Con `data-material` se le fuerza el material.
- `data-material`: `porcelain`, `glass` (translúcido con borde luminoso), `metal`, `gold`, `silver`, `matte`, `clay`.
- Iluminación: entorno de estudio (RoomEnvironment) + luz de contra con el color `--accent`. El rayos X usa `--glow`.

**Estaciones** (en cualquier sección): `data-hero-x` / `-y` (−0.5…0.5 del viewport), `-scale`, `-rot` (grados Y),
`-tilt` (grados X), `-xray` (0–1), `-opacity`. Se interpolan cuando la sección pasa de `top 85%` a `top 15%`.
Los valores omitidos heredan de la estación anterior. Haz las secciones-estación de ≥ 70vh para que no se solapen.

Patrones:
- Hero con objeto a la derecha (`x=0.22`) y texto a la izquierda; en la siguiente escena, al revés.
- "Modo tecnología": sección oscura + `xray=1` + `scale` mayor.
- Retirada: `opacity=0.3`, `scale=0.45`, `y=-0.3` antes de secciones densas en texto; `opacity=0` donde haya imágenes.
- Drag: pon `data-hero-drag` en la sección del hero (el cursor muestra "Arrastra").

Para formas nuevas: añade una función a `SHAPES` (usa `lathe(perfil)` para objetos de revolución — frascos, copas, jarrones —
o `ExtrudeGeometry` para siluetas planas — logotipos SVG, casas). Para un logotipo: `SVGLoader` de three/addons + `ExtrudeGeometry`.

## image-sequence.js — vídeo controlado por el scroll

```html
<section data-sequence data-src="assets/frames/frame_{i}.webp" data-src-mobile="assets/frames/m/frame_{i}.webp"
         data-frames="120" data-pad="4" data-length="400">
  <canvas aria-hidden="true"></canvas>
  <div data-chapter="0"><p class="num">01 · The Foundation</p><h2>A Shirt of <em>Pure Cotton</em></h2></div>
  <div data-chapter="0.33" class="right">…</div>
</section>
```
- Frames: `scripts/video-a-frames.sh video.mp4 assets/frames 120 1600` (genera también `m/` para móvil).
- 90–150 frames y 1280–1600 px de ancho bastan. Objetivo: < 12 MB en total.
- `data-length` = cuánto scroll dura (en % del viewport). 300–500 para una historia de 4–6 capítulos.
- El vídeo ideal: cámara fija o movimiento lento y continuo, fondo limpio, 4–8 s, sin cortes.
- Con reduced motion muestra el último frame y los capítulos como texto normal.

## reveal-text.js

- `data-split="chars"` para titulares cortos (máx. 2 por página), `words` + `data-split-scrub` para manifiestos, `lines` para el resto.
- `data-fade` (+ `data-fade-delay`, `data-fade-y`) para párrafos, botones e imágenes.

## tilt-cards.js

`<div class="cards" data-tilt-group>` con `<article class="card" data-tilt><span class="glare"></span>…</article>`.
`data-tilt-max="12"` controla la inclinación. En táctil, la inclinación se liga al scroll.

## svg-draw.js

Cualquier `<path data-draw>`: arcos, firmas, planos, rutas en mapas, gráficos de línea. `class="glow-stroke"` le da brillo
con `--accent`/`--glow`. `data-draw-scrub="false"` lo dibuja una sola vez. Para planos, exporta el SVG del arquitecto
y añade `data-draw` a cada `<path>` (o a los principales).

## aurora.js

`<canvas class="fill" data-aurora data-colors="#07100b,#9bff5a,#1d6b4a" data-speed="0.3" data-intensity="1">`
dentro de una sección con `position:relative`. Renderiza a media resolución y se pausa fuera de pantalla.

## particles.js

`<canvas class="fill" data-particles data-shape="bean|dust|bubble|spark|petal" data-count="70" data-color="#…">`.
Reaccionan al cursor y a la velocidad de scroll. `dust` dentro de un `.beam` = polvo en un foco (sastrería, joyería).

## mask-reveal.js

- `data-compare`: 1.er hijo = antes, 2.º = después; acepta `img`, `video` o `div`. Mismo encuadre en ambas fotos.
- `data-expand`: imagen/vídeo que crece de ventana a pantalla completa.
- `data-curtain="up|left|circle"`: revelado al entrar.

## horizontal.js

`<section data-horizontal><div class="h-track"><article>…</article>…</div></section>`. En móvil pasa a carrusel nativo con snap.

## ui.js

`#preloader` (≤ 2 s), `body[data-cursor]`, `[data-magnetic]` en CTAs, `[data-scramble]` en etiquetas cortas tipo HUD,
`[data-counter="4800" data-suffix="+"]`, `[data-parallax="0.15"]`, `.marquee > [data-marquee="40"]`. La nav `header.nav`
se oculta al bajar y reaparece al subir.

## motion-sequence.js — motion graphics como código

Escenario 1920×1080. API encadenable; el primer argumento es el segundo de entrada o `'>'` (tras el bloque anterior),
`'>-0.3'` (solapado) o `'>+0.5'` (pausa):

| Método | Para qué |
|---|---|
| `grid(at, {duration, step})` | retícula HUD que se dibuja + timecode |
| `kinetic(at, texto, {x, y, size, hold, mode: chars/words/lines, accent, out: up/blur/fade})` | tipografía cinética |
| `diagram(at, ['Idea','Código','Animación'], {y, hold})` | nodos conectados que se encienden |
| `curve(at, {label, hold})` | curva de easing con punto que la recorre |
| `shapes(at, 'MOTION', {hold})` | palabra grande + formas geométricas en bucle |
| `bars(at, [{label, value}], {title, hold})` | gráfico de barras animado |
| `outro(at, marca, claim)` | cierre de marca con destello |
| `finish()` | arranca; expone `window.__motion` |

Controles: espacio (pausa), ←/→ (±1 s), `?t=5` (saltar). Exportar: `node scripts/grabar-video.mjs motion.html "" salida.mp4 --fps 30`
(render fotograma a fotograma, determinista). Para un formato vertical (reels), `createMotion(stage, { width: 1080, height: 1920 })`
y ajusta `x/y` de cada bloque; en `grabar-video.mjs` cambia el viewport a 1080×1920.

Iterar "hablando" (como en la referencia): "haz la transición más suave" → `ease: 'sine.inOut'` y +0.3 s de duración;
"cambia el color" → `--accent` en el `<style>` de motion.html; "baja la velocidad del cuadrado" → `hold`/`duration` de `shapes`;
"que al final haga una forma de onda" → añade un bloque nuevo con una timeline GSAP propia (`m.tl.to(...)`).

Para incrustar la pieza en la web (intro o fondo): `<iframe src="motion.html?record" …>` o mejor, exporta el MP4 y
úsalo con `<video autoplay muted loop playsinline>`.

---

## Next.js + React Three Fiber {#nextjs}

Si el usuario eligió Next.js:
```bash
npx create-next-app@latest <slug> --ts --app --tailwind --eslint --no-src-dir
cd <slug> && npm i three @react-three/fiber @react-three/drei gsap @gsap/react lenis
```
- `app/layout.tsx`: fuentes con `next/font`, `<ReactLenis root>` (de `lenis/react`).
- `components/Stage.tsx` (`'use client'`): `<Canvas>` fijo (`position: fixed; inset: 0; z-index: 1; pointer-events: none`) con
  `<Environment preset="studio" />` y el objeto. Porta las formas de `hero-object.js` (son geometrías Three.js puras).
- Estaciones: lee los `data-hero-*` de las secciones en un `useGSAP` y anima un `useRef` de estado que el `useFrame` aplica.
- Cada escena es un componente en `components/scenes/`. `useGSAP` + `ScrollTrigger` para cada animación; `SplitText` igual que en vanilla.
- Imágenes con `next/image`; vídeos con `<video playsInline muted>`; frames de secuencia en `public/frames/`.
- Mantén la misma estructura de escenas y el mismo storyboard: solo cambia el empaquetado.

---

## Rendimiento

- Un solo canvas WebGL por página (el del objeto). Aurora usa WebGL aparte pero a media resolución; no pongas más de una.
- DPR limitado (1.5–1.75), pausa con la pestaña oculta / fuera de pantalla (ya lo hacen los módulos).
- Imágenes WebP/AVIF ≤ 300 KB (hero ≤ 200 KB), `loading="lazy"` salvo la primera, `width/height` explícitos.
- Vídeos de fondo: MP4 H.264 sin audio, ≤ 4 MB, `poster`, `preload="metadata"`.
- Modelos .glb ≤ 2 MB (comprime con `npx gltf-transform optimize in.glb out.glb --compress draco`).
- Tipografías: 2 familias, `display=swap`, solo los pesos usados.

## Checklist de calidad {#checklist-de-calidad}

- [ ] `node scripts/preview.mjs <sitio>` sin errores de consola ni scroll horizontal; capturas revisadas a ojo.
- [ ] `node scripts/preview.mjs <sitio> --reduced`: todo el contenido legible sin animaciones.
- [ ] Móvil (390 px): texto legible sobre el 3D, sin pins pesados, CTA visible sin hacer scroll.
- [ ] Contraste AA en textos (cuidado con texto sobre `glass`/vídeo).
- [ ] `alt` descriptivos; objetos decorativos con `aria-hidden="true"`; foco visible; enlaces/teléfono reales.
- [ ] `<title>`, `meta description`, `og:*` y `lang` correctos.
- [ ] Hero pesa < 1 MB en total; LCP < 2.5 s en 4G.
- [ ] Datos, reseñas y cifras reales (o marcados `TODO`); créditos de imágenes en `assets/CREDITOS.md`.
- [ ] Borra `_preview/` antes de publicar.
