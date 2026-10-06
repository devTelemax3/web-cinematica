# Assets: imágenes, vídeos y 3D

En el briefing se elige uno de estos modos. Se pueden mezclar por escena (p. ej. hero en código + fotos reales del equipo).

---

## 📁 Modo 1 — "Tengo mis imágenes/vídeos"

1. Pide la ruta de la carpeta (o que los suba). Revisa lo que hay **antes** de diseñar: el material manda.
2. Clasifica cada archivo por escena del storyboard y detecta huecos (falta foto de equipo, no hay vídeo para la secuencia…).
   Para los huecos, ofrece: banco gratuito, generado en código o prompts de IA.
3. Optimiza:
   ```bash
   scripts/optimizar-imagenes.sh <carpeta_cliente> <sitio>/assets/img 2000
   scripts/video-a-frames.sh <video_producto>.mp4 <sitio>/assets/frames 120 1600   # para data-sequence
   ```
4. Qué pedir al cliente según el efecto:
   - **Secuencia de scroll**: vídeo de 4–8 s, plano fijo o giro lento en plato, fondo limpio, sin cortes, ≥ 1080p.
   - **Antes/después**: dos fotos con el mismo encuadre, misma luz y misma posición de cámara.
   - **Objeto 3D**: modelo .glb/.gltf/.obj del producto (o fotogrametría: Polycam/Luma desde el móvil → .glb).
   - **Fondo de hero**: vídeo horizontal de 10–15 s en bucle, sin texto incrustado.
5. Si una foto tiene personas reconocibles (pacientes, clientes), confirma que hay consentimiento.

---

## 🌐 Modo 2 — Bancos gratuitos

Script: `node scripts/buscar-stock.mjs "<búsqueda en inglés>" --tipo foto|video|modelo|hdri --n 6 --destino <sitio>/assets/img`
(añade `--solo-listar` para ver opciones antes de descargar). Registra autor y licencia en `assets/CREDITOS.md`.

| Fuente | Qué | Clave | Licencia (resumen) |
|---|---|---|---|
| [Pexels](https://www.pexels.com/api/) | fotos + vídeos | `PEXELS_API_KEY` (gratis) | uso comercial, sin atribución obligatoria |
| [Unsplash](https://unsplash.com/developers) | fotos | `UNSPLASH_ACCESS_KEY` (gratis) | uso comercial, atribución apreciada; no recopilar para un servicio similar |
| [Pixabay](https://pixabay.com/api/docs/) | fotos + vídeos | `PIXABAY_API_KEY` (gratis) | uso comercial, sin atribución obligatoria |
| [Openverse](https://openverse.org) | fotos CC | no | varía: CC0/BY/BY-SA — **revisa y atribuye** si no es CC0 |
| [Poly Haven](https://polyhaven.com) | modelos 3D, HDRI, texturas | no | CC0 |
| [Mixkit](https://mixkit.co) / [Coverr](https://coverr.co) | vídeos | descarga manual | licencias libres propias (revisar) |
| [Sketchfab](https://sketchfab.com) | modelos 3D | cuenta | filtra por "Downloadable" + CC BY/CC0, atribuye |
| [Google Fonts](https://fonts.google.com) / [Fontshare](https://www.fontshare.com) | tipografías | no | OFL / uso gratuito |

Buenas prácticas:
- Busca en inglés y con términos de dirección de arte: `dark studio`, `macro`, `top view`, `soft natural light`, `minimal`, `slow motion`.
- Elige una serie coherente (misma luz, misma paleta) en lugar de "la mejor foto" de cada búsqueda.
- Evita las fotos de stock más vistas (apretones de manos, personas señalando pantallas).
- Nunca presentes una foto de stock como "nuestro equipo" o "nuestra clínica". Úsalas para ambiente y conceptos.
- Para la secuencia de scroll, busca vídeos de cámara fija/giro lento: `product rotating`, `slow motion pour`, `fabric close up`.

Búsquedas útiles por sector: ver la línea **Assets 🌐** de cada ficha en `sectores.md`.

---

## 🧬 Modo 3 — Generado en código (cero archivos)

Todo visual sale del código: no hay derechos que gestionar, pesa poco y se adapta a la paleta.

| Necesidad | Solución en código |
|---|---|
| Objeto protagonista | `hero-object.js` (formas procedurales; añade nuevas con `LatheGeometry`/`ExtrudeGeometry`) |
| Fondo atmosférico | `aurora.js`, gradientes radiales CSS, `.beam` (haz de luz), `.grain`, `.vignette` |
| Ambiente vivo | `particles.js` (polvo, granos, burbujas, chispas, pétalos) |
| Ilustraciones | SVG inline con `data-draw` (planos, mapas, iconos de línea, firmas) |
| "Fotos" de producto | escenas 3D con el objeto + materiales; tarjetas con UI en HTML/CSS |
| Antes/después | dos estados CSS/SVG del mismo dibujo (ver sonrisa de `examples/clinica-dental`) |
| Secuencia tipo vídeo | estaciones del objeto 3D (`data-hero-*`) en vez de frames |
| Vídeo / reel | `motion.html` + `grabar-video.mjs` |

Límite honesto: el código no sustituye a fotos reales de personas, espacios o platos concretos. Para eso, propón
banco gratuito o pide fotos al cliente, y deja un placeholder elegante (gradiente + `TODO`).

---

## 🎬 Generar con IA {#generar-con-ia}

Para el efecto "el traje se monta" (o cualquier secuencia de producto) sin vídeo propio. Herramientas posibles:
cualquier generador de imagen (Midjourney, Imagen, Flux, GPT-image…) + uno de vídeo image-to-video con
fotograma inicial y final (Kling, Veo, Runway, Luma, Hailuo…). Revisa los términos de uso comercial de la herramienta elegida.

Proceso:
1. **Keyframes** — genera 3–6 imágenes con exactamente el mismo encuadre, fondo y luz (usa la misma semilla/estilo o la anterior como referencia).
2. **Transiciones** — en el generador de vídeo, usa keyframe N como inicio y N+1 como final, 5 s, cámara fija.
3. **Montaje** — concatena los clips: `ffmpeg -f concat -safe 0 -i lista.txt -c copy secuencia.mp4`.
4. **Frames** — `scripts/video-a-frames.sh secuencia.mp4 assets/frames 150 1600`.

Plantilla de prompt de keyframe:
```
[objeto/estado], centered, floating in a dark navy studio, single soft volumetric spotlight from above,
subtle haze, cinematic product photography, symmetrical composition, 16:9, ultra detailed fabric/material texture,
no text, no logo, background #0a1024
```
Ejemplo sastrería (misma frase, cambia solo el estado):
1. `a crisp white dress shirt with no body inside, buttoned, collar up, …`
2. `the same white shirt now with a dark navy waistcoat and silk tie, …`
3. `the same outfit now with a tailored navy suit jacket, invisible mannequin, …`
4. `a man in the complete navy three-piece suit and fedora, face in shadow, …`

Prompt de transición (vídeo):
```
Static camera. The [pieza] assembles itself onto the [objeto] piece by piece, fabric gliding smoothly into place,
weightless, elegant, slow motion, same lighting and background throughout, no camera movement.
```

Otros sectores:
- Dental: `porcelain molar tooth floating, white studio, soft shadows` → `same tooth turning translucent, x-ray blue glow, internal structure visible`.
- Perfume: `faceted glass perfume bottle in amber smoke, dark studio` → `bottle surrounded by rose petals drifting`.
- Reformas: `empty dated kitchen, 1990s, wide shot, daylight` → `same kitchen fully renovated, oak and white, same camera`.
- Café: `ceramic cup on a lit pedestal` → `coffee pouring into the cup, steam rising, same framing`.
