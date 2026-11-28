# Fichas por sector

Cada ficha da un punto de partida, no una plantilla cerrada: adapta el concepto a la marca concreta.
Formato de cada ficha:

- **Concepto** — idea narrativa en una frase (base del prompt de experiencia).
- **Objeto héroe** — qué protagoniza el 3D (`data-shape` procedural o modelo .glb) o la secuencia de vídeo.
- **Storyboard** — escenas en orden, con el módulo que las implementa.
- **Paleta** — tokens `--bg / --fg / --accent / --accent-2 / --glow` (claro y/o oscuro).
- **Tipos** — display + texto (Google Fonts salvo indicación).
- **Motion** — firma de movimiento.
- **Assets** — qué hacer en cada modo: 📁 propios · 🌐 bancos (búsquedas en inglés) · 🧬 código.

Si el sector del usuario no está, combina la ficha más cercana (p. ej. "veterinaria" = salud + calidez de hostelería) y aplica las reglas generales del final.

---

## 1. Clínica dental / estética dental
- **Concepto**: "Precisión que se ve": un molar de porcelana en un estudio blanco se convierte en radiografía y revela la tecnología.
- **Objeto héroe**: `data-shape="tooth" data-material="porcelain"`; estación de tecnología con `data-hero-xray="1"`.
- **Storyboard**: 1) Hero claro "Una sonrisa mejor empieza aquí" + diente que se gira (drag) → 2) Filosofía, texto scrub → 3) Tecnología en fondo grafito, diente en rayos X, specs con `data-scramble` → 4) Tratamientos en tarjetas de cristal (`data-tilt`) → 5) Antes/después de sonrisas (`data-compare`) → 6) Equipo (`data-horizontal`) → 7) CTA con arco de luz en forma de sonrisa (`data-draw`) + chispas.
- **Paleta**: claro `#f3efe9 / #1d1f24 / bronce #a27c55 / grafito #1f232b / glow #7cc4ff`.
- **Tipos**: Outfit 300 + Inter. Alternativa: Manrope + Inter.
- **Motion**: suave y clínico, `power2.inOut`, nada de rebotes.
- **Assets**: 📁 fotos del equipo, clínica, casos antes/después **con consentimiento**. 🌐 `dentist smile`, `dental clinic interior minimal`, `dentist team portrait`. 🧬 diente procedural + sonrisa CSS (ver `examples/clinica-dental`).
- **Ejemplo completo**: `examples/clinica-dental/`.

## 2. Medicina estética / dermatología / clínica capilar
- **Concepto**: "La piel como paisaje": una gota de sérum translúcida flota y se descompone en partículas al bajar.
- **Objeto héroe**: `blob` con `glass` (gota) o `capsule`; partículas `bubble`.
- **Storyboard**: hero con gota que gira → ciencia (rayos X sobre la gota, ingredientes con contadores) → tratamientos en tarjetas → antes/después → protocolo en 4 pasos (`data-horizontal`) → reserva.
- **Paleta**: `#f6f1ee / #2a2324 / rosa empolvado #c98f86 / malva #6b4e57 / glow #ffd9cf`.
- **Tipos**: Fraunces (display, cursivas) + DM Sans.
- **Motion**: lento, líquido, `sine.inOut`, blobs.
- **Assets**: 📁 cabina, médicos, resultados con consentimiento. 🌐 `skincare serum drop macro`, `aesthetic clinic interior`, `woman skin closeup natural light`. 🧬 blob glass + aurora rosada (`data-aurora data-colors="#f6f1ee,#e9b8ae,#c98f86"`).

## 3. Fisioterapia / bienestar / spa
- **Concepto**: "Respira": el ritmo de scroll imita una respiración; formas orgánicas se expanden y contraen.
- **Objeto héroe**: `blob` `clay` color piedra; o vídeo de agua en `data-expand`.
- **Storyboard**: hero respiración (blob que late) → manifiesto → servicios (tarjetas) → vídeo a pantalla completa (`data-expand`) → equipo → reserva.
- **Paleta**: `#eceae4 / #22261f / salvia #7d8c6a / arena #c9b79c / glow #f4ead6`.
- **Tipos**: Cormorant Garamond + Karla.
- **Motion**: muy lento (duraciones ×1.4), `sine.inOut`.
- **Assets**: 🌐 `spa stones water`, `physiotherapy session natural light`, vídeo `water ripple slow motion`. 🧬 blob + partículas `petal`.

## 4. Perfumería / cosmética de lujo
- **Concepto**: "Una fragancia que se revela capa a capa": el frasco facetado gira entre humo de luz; cada nota (salida, corazón, fondo) es un capítulo.
- **Objeto héroe**: `data-shape="bottle" data-material="glass"` (o `gold` para el tapón con .glb propio).
- **Storyboard**: hero oscuro con frasco y haz de luz (`.beam`) → notas olfativas en 3 capítulos (el frasco cambia de lado y de rotación en cada uno; partículas `petal`/`spark` con el color de la nota) → ingredientes (galería horizontal) → ritual / cómo aplicar → comprar.
- **Paleta**: oscuro `#0d0b0a / #f2ebe3 / oro #c9a45c / ámbar #6e3b1f / glow #ffd59a`.
- **Tipos**: Cormorant Garamond itálica + Jost. Alternativa: Playfair Display + Manrope.
- **Motion**: lujoso y lento; el texto entra por `chars` con blur.
- **Assets**: 📁 packshots sobre fondo neutro (ideal: PNG recortado o vídeo 360° del frasco → secuencia de frames). 🌐 `perfume bottle dark studio`, `smoke dark background`, `rose petals macro`. 🧬 frasco procedural + humo con `aurora` muy oscura.

## 5. Joyería / relojería
- **Concepto**: "La luz es el material": una gema talla brillante dispersa destellos al girar.
- **Objeto héroe**: `gem` (`glass`) o `ring` (`gold`/`silver`).
- **Storyboard**: hero negro con gema y chispas → artesanía (secuencia del taller o horizontal) → colecciones (tarjetas con tilt) → personalización (antes/después de diseño) → cita en boutique.
- **Paleta**: `#08080a / #f5f3ef / platino #d9d6cf / oro #c8a96a / glow #e8f1ff`.
- **Tipos**: Bodoni Moda + Inter.
- **Motion**: preciso, lento, destellos `spark`.
- **Assets**: 📁 macro de piezas sobre negro. 🌐 `jewelry macro black background`, `goldsmith workshop hands`. 🧬 gema/anillo procedural.

## 6. Moda / sastrería / marca de ropa
- **Concepto** (referencia *The Anatomy of a Suit*): "Anatomía de una prenda": al hacer scroll la prenda se construye pieza a pieza (camisa → chaleco → chaqueta → la persona → la calle).
- **Objeto héroe**: **secuencia de vídeo** (`data-sequence`) — es la técnica clave. Sin vídeo: capítulos con fotos que se revelan por `data-curtain` + `beam`.
- **Storyboard**: hero "The Anatomy of a Suit" con silueta en haz de luz → 01 The Foundation (camisa) → 02 Structure (chaleco) → 03 The Canvas (chaqueta) → 04 The Complete Silhouette → 05 Made to Be Worn (persona) → 06 A Language of Colour (variantes) → 07 The Last Quarter-Inch (detalle macro) → Tailoring / cita.
- **Paleta**: azul noche `#0a1024 / #e9ecf5 / plata #b9c3d9 / azul #2b4aa0 / glow #9ec9ff`.
- **Tipos**: Cormorant Garamond (titulares grandes, itálicas) + Inter; numeración en mono.
- **Motion**: cinematográfico, capítulos numerados, texto que aparece por capítulo (`data-chapter`).
- **Assets**: 📁 vídeo del producto montándose / sesión de fotos. 🌐 `tailor suit fabric`, `man suit dark studio`, vídeo `fashion model walking night`. 🎬 IA: ver `assets.md#generar-con-ia` (keyframes de cada pieza + image-to-video).

## 7. Cafetería / specialty coffee / panadería
- **Concepto** (referencia *Brewns*): "Una taza dibujada se llena y se vierte para abrir la página"; la bolsa y la taza se pueden agarrar y girar; los granos flotan ingrávidos.
- **Objeto héroe**: `data-shape="cup" data-material="clay"` + partículas `bean`.
- **Storyboard**: intro motion (taza en SVG que se llena con `data-draw` y abre la página) → hero con taza que se gira → orígenes (horizontal con mapas/fotos) → carta: 4 tarjetas que se inclinan hacia la mano → "un latte con hielo gira sobre la esfera de un reloj" (horarios con rotación ligada al scroll) → pedido: ticket de impresora térmica que sale de su ranura (`data-curtain="up"` sobre un ticket en mono) → ubicación.
- **Paleta**: `#1a1310 / #f4ece1 / caramelo #c58a4a / crema #e9dcc8 / glow #ffcf8a` (u opción clara crema).
- **Tipos**: Fraunces + Space Grotesk; ticket en JetBrains Mono.
- **Motion**: juguetón pero cálido, `back.out(1.4)` en tarjetas.
- **Assets**: 🌐 `latte art top view`, `coffee beans macro`, `barista pouring`, vídeo `coffee pouring slow motion`. 🧬 taza procedural + granos.

## 8. Restaurante / gastronomía / bodega de vinos
- **Concepto**: "El plato como escenario": cada sección es un pase del menú degustación.
- **Objeto héroe**: vídeo de emplatado en `data-sequence` o `data-expand`; 3D opcional (`sphere` con material `clay` como plato/copa abstracta).
- **Storyboard**: hero vídeo a pantalla completa → filosofía del chef → menú por pases (horizontal) → bodega (contadores: referencias, añadas) → espacio (expand) → reservar.
- **Paleta**: `#120e0c / #f3ede4 / vino #7a1f2b / oro viejo #b58c4b / glow #ffb27a`.
- **Tipos**: Playfair Display + Work Sans.
- **Assets**: 📁 fotos del chef y platos (lo más importante). 🌐 `fine dining plating`, `wine cellar barrels`, vídeo `chef plating slow motion`.
- **Restauración informal (pizzería, hamburguesería, heladería, poke)**: aquí la carta *es* la
  web. Parte de `templates/carta/` («carta viva»): el plato héroe gira con inercia y los
  ingredientes vuelan a su sitio, pestañas por categoría, ficha de plato con tamaño y alérgenos,
  pedido con aviso y deshacer, cifras del horno que cuentan. Sin build ni CDN (abre con doble
  clic); los platos se editan en el array `CARTA` de `js/carta.js` y admiten `foto` real.

## 9. Hotel / turismo / alojamiento rural
- **Concepto**: "Un día en…": el scroll recorre del amanecer a la noche; el color del fondo cambia con la hora.
- **Objeto héroe**: vídeo/foto de paisaje con `data-expand` y `data-parallax`; aurora para el cielo.
- **Storyboard**: hero amanecer → habitaciones (horizontal) → experiencias (tarjetas) → gastronomía → noche (aurora oscura + `spark`) → reservar.
- **Paleta**: gradiente por secciones de `#f2e6d8` a `#0e1626`; acento `#d98c5f`.
- **Tipos**: Cormorant + Nunito Sans.
- **Assets**: 📁 fotos reales del alojamiento (imprescindible). 🌐 `boutique hotel room`, `mediterranean sunset terrace`.

## 10. Inmobiliaria / promotora / arquitectura
- **Concepto**: "Construido con el scroll": una casa se ensambla y se recorre por dentro.
- **Objeto héroe**: `data-shape="house" data-material="clay"` (maqueta blanca) o .glb del proyecto; secuencia de render 3D si existe.
- **Storyboard**: hero maqueta que gira → ubicación (mapa SVG con `data-draw`) → tipologías (tarjetas: m², dormitorios con contadores) → interiores (expand + horizontal) → memoria de calidades → contacto/visita.
- **Paleta**: `#eeece8 / #1b1c1e / terracota #b5643c / gris #6c7075 / glow #ffe7c9`.
- **Tipos**: Archivo / Archivo Narrow + Inter.
- **Motion**: arquitectónico, preciso, líneas que se dibujan.
- **Assets**: 📁 renders y planos (vectoriza el plano en SVG para dibujarlo). 🌐 `modern house exterior`, `minimal interior living room`. 🧬 casa procedural + planos SVG.

## 11. Reformas / interiorismo / construcción
- **Concepto**: "De obra a hogar": cada sección es una fase (derribo → instalaciones → acabados → entrega) y el antes/después es el protagonista.
- **Objeto héroe**: `house` en material `clay` que pasa a rayos X (estructura/instalaciones) y vuelve a `porcelain` en acabados.
- **Storyboard**: hero "Tu casa, como la imaginas" + maqueta → proceso en 4 fases (capítulos con xray en instalaciones) → servicios (cocinas, baños, integrales) en tarjetas → **antes/después** de proyectos reales (varios `data-compare`) → cifras (proyectos, años, garantía) → presupuesto (formulario).
- **Paleta**: `#f1eee9 / #1e1f22 / terracota #c06a3c / grafito #2b2d31 / glow #ffd7a8`.
- **Tipos**: Space Grotesk + Inter.
- **Motion**: sólido, `power3.out`, líneas de plano que se dibujan.
- **Assets**: 📁 fotos antes/después de obras reales (lo que más convierte). 🌐 `kitchen renovation`, `bathroom modern renovation`, `construction worker interior`. 🧬 casa procedural + planos SVG.

## 12. Automoción / concesionario / taller / detailing
- **Concepto**: "El coche se revela": silueta en la oscuridad que se ilumina por partes con el scroll.
- **Objeto héroe**: secuencia de vídeo 360° del coche (`data-sequence`), o .glb (Sketchfab/Poly Haven) con `metal`.
- **Storyboard**: hero silueta + `beam` → diseño (detalles en capítulos) → rendimiento (gráficas `bars` o contadores) → detailing antes/después → stock (horizontal) → cita/prueba.
- **Paleta**: `#07080a / #f2f3f5 / rojo #e10600 o azul eléctrico #2f6bff / glow #9fb7ff`.
- **Tipos**: Unbounded / Chakra Petch + Inter.
- **Assets**: 📁 vídeo 360° (giro en plato). 🌐 `sports car dark studio`, `car detailing foam`.

## 13. SaaS / tecnología / IA / startup
- **Concepto**: "El flujo de trabajo que nadie menciona en la daily": fondo aurora vivo, dashboards que se montan solos.
- **Objeto héroe**: `aurora` a pantalla completa + `knot` o `blob` `metal`; o UI del producto en tarjetas 3D (`data-tilt`).
- **Storyboard**: hero con aurora verde y titular con cursiva ("The handoffs run *themselves*.") → banda verde con frase grande → features en tarjetas con UI → "un runtime, cada app": diagrama de nodos (`motion-sequence` diagram embebido o SVG `data-draw`) → métricas (contadores, gráfico) → pricing ("pagas por ejecuciones, no por asientos") → CTA.
- **Paleta**: `#07100b / #e9f5ec / verde ácido #9bff5a / verde profundo #1d6b4a / glow #b8ff8a`; o violeta `#0b0717 / #a78bfa`.
- **Tipos**: Inter Tight / Geist + Instrument Serif (cursivas de acento).
- **Motion**: rápido y nítido, `expo.out`, scramble en etiquetas.
- **Assets**: 📁 capturas del producto (exportar a 2x). 🧬 aurora + UI en HTML/CSS (no imágenes).

## 14. Fitness / gimnasio / entrenador personal
- **Concepto**: "Energía en movimiento": tipografía gigante que se desplaza con la velocidad del scroll.
- **Objeto héroe**: vídeo de entrenamiento en `data-expand`; 3D opcional `capsule`/`knot` con `metal`.
- **Storyboard**: hero vídeo + titular enorme → cinta `data-marquee` → programas (tarjetas) → transformaciones (antes/después) → horarios → prueba gratis.
- **Paleta**: `#0a0a0a / #f5f5f5 / lima #d4ff3a o naranja #ff5a1f`.
- **Tipos**: Anton / Bebas Neue + Inter.
- **Motion**: agresivo, `expo.out`, cortes rápidos.
- **Assets**: 🌐 `gym training dark`, vídeo `athlete training slow motion`.

## 15. Abogados / consultoría / finanzas / seguros
- **Concepto**: "Claridad": un trazo único conecta todas las secciones (`data-draw` largo) como un argumento.
- **Objeto héroe**: `cube` o `sphere` `silver`, muy sobrio; o sin 3D (tipografía + líneas).
- **Storyboard**: hero sobrio → áreas de práctica (tarjetas) → método en pasos (línea que se dibuja) → casos/cifras → equipo → contacto.
- **Paleta**: `#0f1418 / #eef0f2 / oro #b89b5e / azul pizarra #2c3e50`.
- **Tipos**: Libre Caslon / EB Garamond + Inter.
- **Motion**: contenido, sin efectos llamativos; el movimiento comunica orden.

## 16. Educación / academia / formación
- **Concepto**: "Aprender se ve": diagramas que se construyen (motion-sequence embebido) y progreso visible.
- **Objeto héroe**: `sphere`/`knot` con xray (conocimiento "por dentro") o ilustración SVG.
- **Storyboard**: hero → método (diagrama de nodos) → cursos (tarjetas) → resultados (contadores, `bars`) → testimonios reales → matrícula.
- **Paleta**: `#fbfaf6 / #18181b / azul #3b5bdb / amarillo #ffd43b`.
- **Tipos**: Bricolage Grotesque + Inter.

## 17. Música / eventos / cultura
- **Concepto**: "El escenario antes del show": luces, humo y cuenta atrás.
- **Objeto héroe**: aurora intensa + `spark`; vídeo del artista.
- **Storyboard**: hero con cuenta atrás → line-up (marquee + horizontal) → vídeo expand → entradas.
- **Paleta**: `#050507 / #fff / magenta #ff2e88 / cian #2ee6ff`.
- **Tipos**: Monument Extended (Fontshare: Clash Display) + Inter.

---

## Reglas generales para cualquier sector

1. **Un objeto, una metáfora**: elige UN protagonista visual que represente la promesa (precisión → diente/rayos X; lujo → luz en vidrio; construcción → maqueta que se ensambla).
2. **5–8 escenas**, cada una con un único cambio dominante (posición del objeto, color de fondo, revelado). Alterna escenas "wow" con escenas de lectura tranquila.
3. **Claro u oscuro según confianza**: salud y familia → claro; lujo, noche, tech → oscuro. Se puede cambiar a oscuro en UNA sección (efecto "modo tecnología").
4. **Conversión**: CTA visible en hero, en la nav y al final; formulario o teléfono real. La experiencia no puede esconder cómo contactar.
5. **Verdad**: cifras, premios, reseñas y fotos de casos solo si son reales; si no, márcalos `TODO`.
