---
name: web-cinematica
description: Crea webs cinematográficas e inmersivas tipo "experiencia" (scroll que cuenta una historia, objetos 3D que giran y se transforman, secuencias de vídeo scrubbeadas con el scroll, tipografía cinética, motion graphics escritos como código) para cualquier sector — clínicas, moda, perfumería, restauración, SaaS, inmobiliaria, reformas, etc. Úsala cuando el usuario pida una web "cinematográfica", "3D", "inmersiva", "premium", "tipo Awwwards", "que se sienta como una experiencia", una landing con animaciones de scroll, o una animación/motion graphic hecha con código en vez de After Effects.
---

# Web cinemática por sectores

Esta skill reproduce lo que hacen las webs "experiencia" de referencia:

| Referencia | Qué hace | Técnica que lo consigue |
|---|---|---|
| Sastrería (*The Anatomy of a Suit*) | Al hacer scroll el traje se monta pieza a pieza: camisa → chaleco → chaqueta → el hombre → la calle | Vídeo (IA o real) convertido a frames y **scrubbeado en `<canvas>`** con el scroll, capítulos numerados (01 The Foundation…), fondo azul noche, serif editorial, haz de luz |
| Clínica dental (*PureSmile*) | Diente 3D en el hero que pasa a corte "rayos X", sección tech oscura, tarjetas de cristal, CTA con arco de luz | **Objeto 3D procedural** (Three.js) que viaja entre secciones, **revelado por máscara** (antes/después, rayos X), glassmorphism, **trazo SVG dibujado** con el scroll |
| Librería de prompts (*Brewns*, SaaS aurora) | Un párrafo describe escenas interactivas ("una taza dibujada se llena y se vierte para abrir la página…") y la IA la construye | **Prompt de experiencia** + storyboard por escenas; objetos que puedes agarrar y girar, tarjetas que se inclinan hacia el cursor, partículas ingrávidas, fondo shader aurora |
| Motion graphics sin After Effects | Secuencia de 15 s con tipografía cinética, HUD, curvas, transiciones suaves; se ajusta hablando ("más suave", "cámbiale el color") | Cada elemento visual se define en código con una **timeline GSAP**; se puede grabar a vídeo |

El objetivo NO es una landing con fade-ins. Es una **historia en escenas** donde el scroll es el mando de reproducción.

## Flujo de trabajo (síguelo en orden)

### Fase 0 — Briefing (obligatorio, antes de escribir código)

Pregunta con `AskUserQuestion` en **una sola llamada** estas cuatro preguntas (el usuario siempre puede escribir "Otro"):

1. **Sector** (header `Sector`): opciones `Salud y estética` (dental, clínica, fisio), `Lujo y moda` (perfume, joyería, sastrería), `Hostelería y gastronomía` (café, restaurante, hotel), `Tecnología / SaaS`. Indica en la pregunta que puede escribir otro sector (reformas, inmobiliaria, automoción, abogados, fitness, educación…).
2. **Imágenes y vídeos** (header `Assets`):
   - `Tengo mis imágenes/vídeos` — el usuario aporta los archivos.
   - `Bancos gratuitos` — Pexels, Unsplash, Pixabay, Openverse, Poly Haven, Mixkit/Coverr.
   - `Generados en código` — 3D procedural, SVG, shaders, partículas; cero archivos externos.
   - `Mixto` — código para el hero/3D + fotos reales (propias o de banco) para contenido.
3. **Atmósfera** (header `Estilo`): `Oscuro cinematográfico`, `Claro premium / clínico`, `Editorial de lujo`, `Tech neón / aurora`. Recomienda (primera opción + "(Recomendado)") la que mejor encaje con el sector si ya lo sabes.
4. **Stack** (header `Stack`): `HTML + JS sin build (Recomendado)` — carpeta estática con módulos ES y CDN, se abre o despliega en cualquier hosting; `Next.js + React Three Fiber` — si va a crecer como app.

Después, en texto (no con más preguntas de opciones), pide lo que falte para el contenido — y ofrece inventarlo si no lo tiene:
- Nombre de la marca, ciudad, servicios/productos principales (3–6), CTA principal (reservar cita, pedir presupuesto, comprar…), idioma, datos de contacto.
- Si eligió **Tengo mis imágenes/vídeos**: ruta de la carpeta. Si eligió **Bancos gratuitos**: si tiene API key de Pexels/Unsplash/Pixabay (si no, se usa Openverse/Poly Haven, que no requieren clave).

Si el usuario ya dio alguna de estas respuestas en su mensaje, no la vuelvas a preguntar.

**¿Parte de una web existente?** Si el usuario da una URL, una carpeta o un repositorio con su web actual, o dice "rediseña / renueva / moderniza mi web", sigue el **Modo rediseño** (abajo) antes de la Fase 1: la mayoría de respuestas del briefing (sector, contenido, contacto, imágenes) salen de la web actual y no hay que preguntarlas.

### Modo rediseño (web existente)

1. **Extrae lo que hay**:
   - URL pública: `node <skill>/scripts/extraer-web.mjs https://www.su-web.com --destino <sitio-nuevo>/_original --max 20`
   - Web estática local: `node <skill>/scripts/extraer-web.mjs ./carpeta-web --destino …`
   - Repositorio con framework (WordPress, Next, Astro…): lee el código directamente; si se puede arrancar en local, ejecuta además el extractor sobre `http://localhost:<puerto>`.
   Obtienes `contenido.md` (textos por página), `datos.json` (SEO, navegación, contactos, redes, colores de marca, tipografías, imágenes, logo), `img/` y `capturas/`.
2. **Audita y resume al usuario en 5–8 líneas**: qué se conserva (contenido, servicios, contacto, logo, colores de marca, URLs), qué falla (diseño anticuado, sin jerarquía, imágenes pobres, móvil, velocidad) y qué escenas cinemáticas propones con ese material.
3. **Pregunta solo lo que falte**, en una llamada a `AskUserQuestion`:
   - `Alcance` (header): `Solo la home (Recomendado)` (rediseño cinemático de la portada, resto enlazado), `Toda la web`, `Una landing nueva` (campaña/servicio concreto).
   - `Identidad`: `Mantener logo y colores (Recomendado)`, `Evolucionar` (misma esencia, paleta refinada), `Identidad nueva`.
   - `Assets`: `Usar las de la web actual` (+ completar con banco o código donde falten), `Bancos gratuitos`, `Generados en código`, `Mixto`.
   - `Entrega`: `Carpeta nueva junto a la actual (Recomendado)`, `Sobre el código existente` (integrar en su framework/tema), `Ambas`.
   El sector y el tono se deducen de la web; confírmalos en texto, no con otra pregunta.
4. **Reglas del rediseño**:
   - El contenido real manda: reutiliza textos de `contenido.md` (puedes reescribirlos más cortos y con más ritmo, sin inventar datos). Conserva teléfonos, emails, direcciones, horarios, textos legales y CTA.
   - **SEO**: mantén las URLs, `<title>`, `meta description`, `h1` por página y el `ld+json` existente. Si cambian URLs, genera la tabla de redirecciones 301 (`_original/redirecciones.md`).
   - Marca: si se mantiene la identidad, usa `datos.json.acentos` como `--accent` y el logo original; las tipografías pueden mejorarse salvo que sean de marca.
   - Imágenes de la web actual: pásalas por `optimizar-imagenes.sh`; si tienen poca resolución, úsalas pequeñas, con `data-curtain`, o sustitúyelas.
   - **Integración en el código existente**: no reescribas el proyecto. Copia `js/core.js`, `js/modules/` y las partes de `css/base.css` necesarias (prefija clases si chocan), carga las librerías por el gestor del proyecto (`npm i gsap lenis three`) o el importmap, y aplica los atributos `data-*` a las secciones/plantillas existentes (en WordPress: plantilla de página o bloque HTML personalizado + `wp_enqueue_script` con `type="module"`).
5. **Comparación antes/después**: al terminar, ejecuta `preview.mjs` sobre la nueva versión y enseña al usuario una captura de `_original/capturas/` junto a la nueva.

Después continúa con la Fase 1 usando el contenido extraído.

### Fase 1 — Concepto: el "prompt de experiencia"

Lee `references/sectores.md` (ficha del sector) y `references/prompt-experiencia.md`. Escribe:

1. **Prompt de experiencia**: un párrafo de 3–6 frases, presente, sensorial, con verbos de movimiento, al estilo:
   > *Un one-pager de una cafetería de especialidad donde una taza dibujada se llena y se vierte para abrir la página, una bolsa y una taza de grano posan en un estudio iluminado que puedes agarrar y girar, cuatro tarjetas de producto se inclinan hacia tu mano, un latte con hielo gira sobre la esfera de un reloj al hacer scroll…*
2. **Storyboard** de 5–8 escenas: para cada una → nombre del capítulo, qué se ve, qué se mueve y con qué disparador (carga, scroll scrub, hover, drag), copy (titular + 1 línea), técnica/módulo que la implementa.
3. **Firma de motion**: curva de easing, duración base, cómo entran los textos, un único "momento wow".

Enséñale al usuario el prompt de experiencia + storyboard en una tabla corta y continúa salvo que pida cambios (no esperes aprobación si dijo "hazlo directamente").

### Fase 2 — Dirección de arte

Define tokens en `:root` (ver ficha del sector): `--bg`, `--bg-2`, `--fg`, `--muted`, `--accent`, `--accent-2`, `--glow`, `--font-display`, `--font-body`, `--ease`. Reglas:
- Una tipografía display con carácter (serif editorial para lujo/moda, grotesca geométrica para tech/salud) + una de texto legible. Google Fonts o Fontshare.
- Máximo 1 color de acento fuerte. La luz (glows, haces, grano) hace el lujo, no la cantidad de colores.
- Grano sutil (`.grain`), viñeteado, y espacio negativo generoso.

### Fase 3 — Assets (según la respuesta de la Fase 0)

Lee `references/assets.md` y aplica el modo elegido. Resumen:
- **Propios**: copiar a `assets/`, optimizar (`scripts/optimizar-imagenes.sh`), convertir vídeos de scroll a frames con `scripts/video-a-frames.sh`.
- **Bancos gratuitos**: `node scripts/buscar-stock.mjs` (Pexels/Unsplash/Pixabay con clave; Openverse sin clave) → descarga a `assets/` y genera `assets/CREDITOS.md` con licencia y autor. Modelos 3D/HDRI de Poly Haven (CC0).
- **Generados en código**: `js/modules/hero-object.js` (formas procedurales: diente, botella, taza, gema, blob, anillo, casa…), `aurora.js`, `particles.js`, SVG inline, gradientes. Ningún archivo binario.
- Si el usuario quiere el efecto "secuencia de vídeo" (tipo sastrería) y no tiene vídeo: dale los prompts de generación IA de `references/assets.md#generar-con-ia` y, mientras tanto, usa la variante procedural.

### Fase 4 — Construcción

1. Copia la plantilla: `cp -r <skill>/templates/starter <destino>/<slug-marca>` (destino por defecto: `sites/` en la raíz del proyecto actual). `<skill>` es la carpeta de este SKILL.md. Para restauración informal donde la carta es lo principal (pizzería, hamburguesería, heladería) parte de `templates/carta/` en su lugar: no usa los módulos `data-*` del starter, se adapta según el comentario de cabecera de su `index.html`.
2. Edita `index.html`: sustituye las secciones de ejemplo por las escenas del storyboard. Los módulos se activan solos por atributos `data-*` (ver `references/tecnicas.md`, que documenta cada módulo y sus opciones). Elimina las secciones/módulos que no uses.
3. Ajusta tokens en `css/base.css` y escribe el CSS propio de la marca en `css/site.css`.
4. Copy real o verosímil del sector, nunca lorem ipsum. Nada de reseñas, cifras o certificaciones inventadas presentadas como reales: márcalas como `<!-- TODO: dato real -->`.
5. Si eligió Next.js, sigue `references/tecnicas.md#nextjs` (mismas escenas, portadas a componentes R3F).

### Fase 5 — QA (antes de entregar)

- `node scripts/preview.mjs <carpeta-del-sitio>` → capturas desktop y móvil en varios puntos del scroll + errores de consola. **Mira las capturas** y corrige lo que no se vea bien. Repite con `--reduced` (movimiento reducido).
- Si el entorno no tiene acceso al CDN (jsDelivr), instala las librerías en una carpeta temporal (`npm i three@0.186.1 gsap@3.15.0 lenis@1.3.26`) y pasa `--libs <esa carpeta>/node_modules`: el script las sirve en local. Si tampoco hay Playwright: `npm i -D playwright`.
- Checklist de `references/tecnicas.md#checklist-de-calidad`: `prefers-reduced-motion`, móvil (sin pin pesado, 3D más ligero), contraste, LCP (hero < 200 KB o procedural), `alt` en imágenes, foco visible, sin scroll horizontal.

### Fase 6 — Iteración en lenguaje natural

El usuario pedirá cosas como "haz la transición más suave", "que el diente gire más lento", "cambia el dorado por plata". Cada escena está en una timeline o atributo `data-*` con nombre: localiza y ajusta (duración, `ease`, `scrub`, color token). Explica en una línea qué cambiaste.

## Modo motion graphics (sin After Effects)

Si el usuario pide una **animación/vídeo** (intro, reel, explicativo, tipografía cinética, gráfico de datos animado) en vez de una web:
1. Usa `templates/starter/motion.html` + `js/modules/motion-sequence.js` (escenas con duración, tipografía cinética, HUD, curvas, contador, scramble).
2. Escribe las escenas como una timeline GSAP (cada visual definido en código, coordenadas y easing explícitos).
3. Para exportar a vídeo: `node scripts/grabar-video.mjs <carpeta>/motion.html "" salida.mp4 --fps 30` (render fotograma a fotograma; `""` = duración completa de la timeline).
4. Ideal para: tipografía cinética, diagramas explicativos, gráficos de datos, loops geométricos, intros de marca. Para composición fotográfica compleja o VFX, sigue siendo mejor un editor de vídeo — dilo con honestidad.

## Archivos de la skill

- `references/sectores.md` — fichas por sector: concepto, objeto héroe, escenas, paleta, tipografías, assets por modo.
- `references/prompt-experiencia.md` — cómo escribir el prompt de experiencia + ejemplos y anti-patrones.
- `references/tecnicas.md` — cada módulo JS (atributos, opciones, cuándo usarlo), Next.js, rendimiento, checklist.
- `references/assets.md` — los tres modos de assets, fuentes gratuitas y licencias, prompts de IA para imagen/vídeo.
- `templates/starter/` — plantilla funcional (Lenis + GSAP ScrollTrigger + Three.js por importmap, sin build).
- `templates/carta/` — «carta viva» para hostelería (ejemplo: pizzería ficticia): plato que gira, ingredientes en SVG, ficha, pedido. Script clásico, sin dependencias.
- `examples/clinica-dental/` — ejemplo completo y probado (sector salud, claro premium, assets 100 % en código). Úsalo como listón de calidad.
- `scripts/` — `extraer-web.mjs` (rediseños), `video-a-frames.sh`, `optimizar-imagenes.sh`, `buscar-stock.mjs`, `preview.mjs`, `grabar-video.mjs`.
