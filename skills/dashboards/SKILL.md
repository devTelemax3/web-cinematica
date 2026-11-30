---
name: dashboards
description: Use when the user asks to design, build or improve a dashboard, admin panel, backoffice, analytics view, CRM board, student or teacher panel, KPI screen or any app screen made of cards, charts and tables — "hazme un dashboard", "mejora este panel", "se ve feo/genérico mi admin", "rediseña el dashboard", "quiero un panel como el de este vídeo" — whether from scratch in plain HTML or inside an existing Next.js / React / Tailwind / shadcn project.
---

# Dashboards

Un dashboard no es una landing: se usa todos los días, así que gana el que **se lee en cinco
segundos**, no el que más anima. Esta skill parte de un kit ya probado —9 layouts × 7 temas ×
claro/oscuro, en HTML sin build— y lo adapta al negocio del usuario, o usa sus reglas para
mejorar un panel que ya existe.

Ver la galería: abrir `templates/dashboard/index.html` con doble clic (no necesita servidor).

## Elegir camino

| El usuario… | Camino |
|---|---|
| Pide un dashboard nuevo, una maqueta o una demo | **A. Nuevo desde el kit** |
| Tiene un panel en su proyecto y quiere que se vea mejor | **B. Mejorar el existente** |
| Quiere el diseño del kit dentro de su app Next/React con shadcn | **A** para acordar el diseño, luego `references/shadcn.md` |

## A. Nuevo desde el kit

1. **Briefing** con `AskUserQuestion`, una sola llamada:
   - **Para qué es** (header `Layout`): las opciones salen de `references/layouts.md` — hábitos y
     finanzas personales, analítica SaaS, ventas, CRM kanban, educación, operaciones en vivo,
     agenda y recursos, clínica y recepción, resumen ejecutivo bento. `AskUserQuestion` admite
     4 opciones: ofrece las 3 que mejor encajen con lo que ya contó (la primera recomendada) y
     deja «Otro» para el resto.
   - **Estilo** (header `Tema`): orgánico crema, oscuro neón, cristal aurora, editorial, clínico
     claro, cálido terracota, marfil y coral (`references/temas.md`); igual, las 3 más afines.
     Si ya tiene marca, se parte del tema más cercano y se cambian acento y tipografías.
   - **Destino** (header `Stack`): HTML sin build (recomendado para maquetas) o integrado en su
     proyecto (lee antes su `package.json`; nunca asumas el stack).
   - **Datos** (header `Datos`): de ejemplo, o los suyos (pide el CSV/JSON/endpoint).
2. **Copia** `templates/dashboard/` a la carpeta del proyecto: `css/`, `js/` y solo el layout
   elegido. En `css/temas.css` borra los temas que no se usen y deja en el `@import` solo sus fuentes.
3. **Adapta el contenido antes que el estilo**: nombre, menú, KPI, series y tablas del negocio
   real. Los datos de ejemplo tienen que cuadrar entre sí (el total del donut = la suma de la tabla).
   Todo el marcado disponible está en `references/componentes.md`.
4. **Decide la jerarquía**: una sola tarjeta protagonista (`card--accent`) con la cifra que el
   usuario mira primero; el resto es apoyo. Si todo destaca, nada destaca.
5. **Verifica** (sección QA) y enseña las capturas.
6. Si el destino es React: porta siguiendo `references/shadcn.md`.

## B. Mejorar un dashboard existente

1. **Lee el código** del panel (página, componentes de tarjeta y gráfico, tokens de tema) y, si
   hay URL o se puede abrir, **captúralo** antes de tocar nada: sin el antes no hay comparación.
2. **Diagnostica** contra esta lista y dile al usuario qué encontraste, de mayor a menor impacto:

   | Síntoma | Arreglo |
   |---|---|
   | Todas las tarjetas pesan lo mismo | Una protagonista; KPI secundarios más pequeños; agrupar por pregunta que responden |
   | KPI sin contexto ("1.240") | Unidad, comparación (`+18 % vs. mes anterior`) y minigráfico de tendencia |
   | Gráfico equivocado | Tendencia → línea/área; comparar categorías → barras; parte de un todo con ≤4 partes → donut; una sola cifra → no es un gráfico |
   | Colores de gráfico al azar o arcoíris | Paleta categórica en orden fijo (`--c1…--c6`), acento del tema para una sola serie |
   | Dos ejes Y en un gráfico | Dos gráficos, uno debajo del otro |
   | Estados solo con color | Icono + palabra (`.status--ok/warn/bad`) |
   | Tabla ilegible | Cifras alineadas a la derecha y tabulares, cabecera fija, ordenar y filtrar, fila con aire |
   | Espaciado irregular | Rejilla de 12 columnas, un solo `gap`, un solo radio, padding único de tarjeta |
   | Pantalla vacía o cargando sin diseño | Estado vacío con acción, esqueleto de carga, error con reintento |
   | En móvil se rompe | Tarjetas a una columna, menú en cajón, tablas con scroll propio |
   | Sin modo oscuro o mal hecho | Tokens por tema; el oscuro se **elige** color a color, no se invierte |

3. **Propón** el alcance (solo estilo / reordenar la información / rehacer la pantalla) y espera
   el visto bueno si cambia la estructura.
4. **Aplica en su stack**, con sus componentes: se trasladan los tokens y los patrones del kit
   (`references/temas.md`, `references/shadcn.md`), no se pega el HTML del kit dentro de una app React.
   No cambies datos, rutas ni lógica: es un trabajo de presentación.
5. **Captura el después** y enséñalo junto al antes.

## Reglas que no se negocian

- **Forma antes que color.** Primero qué pregunta responde cada tarjeta, después el gráfico,
  al final el color.
- **Colores por tokens.** Ningún hex suelto en un layout: rompe los otros temas y el modo oscuro.
- **60/30/10.** 60 % neutro, 30 % secundario, 10 % acento. El acento marca solo la acción
  principal, lo activo y un dato por vista (`references/temas.md`).
- **Paleta de gráficos en orden fijo**, nunca generada ni ciclada; más de 6 series → «Otros» o
  gráficos pequeños repetidos. Un tema nuevo se valida (`references/temas.md`).
- **Cifras tabulares** (`.num`) y en el formato del país del usuario.
- **Leyenda siempre que haya ≥2 series**; tooltip en todo gráfico; el texto nunca lleva el
  color de la serie.
- **Animación con propósito**: cifras que cuentan y barras que crecen al entrar, una vez.
  Nada en bucle salvo el indicador «en vivo». Respeta `prefers-reduced-motion` (el kit ya lo hace).
- **Datos de ejemplo ficticios**: marcas y personas inventadas, nunca empresas reales.

## QA

```bash
node scripts/capturar.mjs <carpeta_del_dashboard> --tabs --movil
```

Abre cada layout por `file://` (no levanta servidor) en cada tema y modo, guarda capturas en
`_capturas/` y falla si hay errores de consola o scroll horizontal. Opciones: `--layouts`,
`--temas`, `--modos`, `--drawer` (abre el primer cajón, captura cada paso y la acción final con su aviso), `--reduced`, `--salida`. Necesita Playwright
(`npm i -D playwright && npx playwright install chromium`).

**Mira las capturas**: el script no juzga jerarquía, solapes ni contraste. Revisa como mínimo el
tema elegido en claro y oscuro, escritorio y móvil, cada pestaña y cada paso de los cajones.

## Errores comunes

| Error | Qué hacer |
|---|---|
| Entregar el layout con los datos de «Brote» u «Órbita» | Adaptar contenido es el paso 3, no un extra |
| Añadir un séptimo color «porque hacía falta» | Agrupar en «Otros» o partir el gráfico |
| Un `<canvas>`/librería de gráficos por CDN en la maqueta | `data-chart` cubre área, línea, barras, donut y spark sin dependencias |
| Pegar `dash.js` en un proyecto React | En React se porta a componentes: `references/shadcn.md` |
| Dar por bueno el tema sin ver el modo oscuro | Capturar los dos modos siempre |
| Icono que sale como tres puntos | El nombre no está en `ICONS` de `dash.js`; elegir otro o añadirlo ahí |

## Referencias

| Archivo | Para qué |
|---|---|
| `references/layouts.md` | Los 9 layouts: a quién sirven, qué tarjetas traen, cómo adaptarlos |
| `references/temas.md` | Los 7 temas, la regla 60/30/10, sus tokens, cómo crear uno de marca y validarlo |
| `references/componentes.md` | Catálogo de clases y atributos `data-*` del kit |
| `references/shadcn.md` | Portado a Next.js + Tailwind + shadcn/ui + Recharts |
