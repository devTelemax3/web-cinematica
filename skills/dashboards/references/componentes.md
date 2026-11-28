# Componentes del kit (`css/dash.css` + `js/dash.js`)

Todo se activa con clases y atributos `data-*`: **no hace falta escribir JS** para un dashboard
normal. `dash.js` va en el `<head>` sin `defer` (aplica tema y modo antes de pintar).
`layouts/habitos.html` es el ejemplo canónico: copiar su esqueleto.

## Esqueleto

```html
<html lang="es" data-theme="organico" data-mode="light">
<head>
  <link rel="stylesheet" href="../css/temas.css"><link rel="stylesheet" href="../css/dash.css">
  <script src="../js/dash.js"></script>
</head>
<body>
<div class="app">
  <aside class="side">
    <div class="side__brand"><span class="logo"><i data-icon="leaf"></i></span><div><b>Marca</b><small>Lema</small></div>
      <button class="icon-btn" data-side-toggle aria-label="Contraer menú"><i data-icon="sidebar"></i></button></div>
    <nav class="side__nav">
      <a class="side__link is-active" href="#" aria-current="page"><i data-icon="home"></i><span>Inicio</span><span class="badge">2</span></a>
      <div class="side__label">Sección</div> …
    </nav>
    <div class="side__foot"> … <div class="side__user"><span class="avatar">LM</span><div><b>Nombre</b><small>Rol</small></div></div></div>
  </aside>
  <div class="scrim"></div>
  <div class="main">
    <header class="top">
      <button class="icon-btn top__menu" data-side-open aria-label="Menú"><i data-icon="menu"></i></button>
      <nav class="crumbs"><a href="#">Padre</a><i data-icon="chevron-right"></i><span aria-current="page">Actual</span></nav>
      <div class="top__actions"> chips, <button class="icon-btn" data-cmdk-open>, .btn--primary, data-mode-toggle, campana data-menu="#avisos" </div>
    </header>
    <main class="page">
      <div class="page__head"><div><h1>Título</h1><p class="muted">Contexto en una línea.</p></div><div class="page__actions">…</div></div>
      <section class="grid grid--stretch"> <article class="card span-4">…</article> … </section>
    </main>
  </div>
</div>
```

Rejilla de 12 columnas: `.span-3/4/5/6/7/8/9/12`. En ≤1180 px las tarjetas pasan a media fila y
en ≤860 px a fila completa; el menú lateral se vuelve cajón (`data-side-open`).

### Variantes de navegación

- **Menú lateral** (por defecto): `.app > aside.side + .scrim + .main`.
- **Píldoras arriba**: `<div class="app app--top">` con solo `.main`; en `header.top` van
  `<a class="top__brand"><span class="logo">…</span>Marca</a>`,
  `<nav class="topnav"><a class="topnav__link is-active" aria-current="page">…</a>…</nav>` y `.top__actions`.
- **Píldoras + rail de iconos**: `<div class="app app--rail">` con
  `<aside class="rail"><a class="rail__link is-active" aria-label="Inicio"><i data-icon="home"></i></a>…<div class="rail__foot">…</div></aside>`
  antes de `.main`. El rail se oculta en ≤860 px: todo destino del rail debe existir también en `.topnav`.

Sin `aside.side` no hacen falta `.scrim` ni el botón `data-side-open`.

## Piezas

| Pieza | Marcado |
|---|---|
| Tarjeta | `.card` (+`--flat`, `--accent`, `[data-hover]`), cabecera `.card__head` con `<h2>` y acción |
| KPI | `.eyebrow` + `.kpi__value` (`<small>` para la unidad) + `.kpi__foot` con `.delta--up/--down` (bueno/malo: el color; la dirección la da el icono `trend-up`/`trend-down`) y `.muted` |
| Botones | `.btn` + `--primary / --ghost / --sm / --block`; `.icon-btn` (con `.dot` para aviso) |
| Etiquetas | `.badge`, `.chip`, `.status--ok/warn/bad/info` (siempre icono + texto, nunca solo color) |
| Personas | `.avatar`, grupo `.avatars` |
| Icono en caja | `.ico-tile` |
| Lista | `ul.list > li` con `<b>`, `<small>`, `.grow`; fecha en `.date-tile` |
| Tabla | `.table-wrap > table.table`, `th.is-num`/`td.is-num` para cifras |
| Pestañas | `.tabs[data-tabs]` con `button[role=tab][aria-controls=id]` y paneles con ese `id` |
| Opciones | `.choice[data-choice]` con botones con atributo `value` |
| Kanban | `.kan[data-kanban] > .kan__col > .kan__head + .kan__list > .kan__card` |
| Avisos | `.callout`, `.note`, `.quote` |
| Popover | `.pop#id` con `.pop__item`; lo abre `data-menu="#id"` |
| Bento | `section.bento > .card` con `.span-*` (ancho) y `.row-2/.row-3` (alto); `.push` empuja un bloque al pie; `.big` para la cifra protagonista |
| Tarjeta de color | `.card.card--tint.tint-1…6`: tiñe el fondo con un color de la paleta. Es decoración, no dato: el texto sigue en `--fg` |
| Antes → después | `.diff > .diff__was + <i data-icon="arrow-right"> + .diff__now`, cada lado con `<small>` y `<b>` |
| Opción en tarjeta | `label.option > input[type=radio] + <span><b>Título</b><small>Detalle</small></span>` |
| Interruptor | `<button class="switch" role="switch" aria-checked="true" aria-label="…">` (emite `dash:switch`) |
| Campos | `.label` + `.input` / `.textarea` |
| Utilidades | `.row` (`--between`, `--wrap`), `.stack`, `.grow`, `.truncate`, `.muted`, `.num`, `.mono`, `.sr-only`, `.hide-sm` |

Iconos: `<i data-icon="nombre"></i>`. Los nombres están en `ICONS` al inicio de `dash.js`
(home, chart, users, wallet, bag, cart, truck, book, play, cap, server, cpu, alert, shield…).
Un nombre que no exista pinta tres puntos (el icono `more`): comprobarlo ahí antes de usarlo.
Desde JS, `Dash.icon('nombre')` devuelve el SVG y `Dash.icons` es el mapa completo.

## Gráficos (`data-chart`)

```html
<div class="chart" data-chart="area" data-values="12,18,15,22" data-labels="Lun,Mar,Mié,Jue"
     data-name="Ingresos" data-prefix="" data-suffix=" €" data-decimals="0" data-height="220"></div>
<div class="chart" data-chart="bars" data-labels="Ene,Feb,Mar"
     data-series='[{"name":"2026","values":[4,6,5]},{"name":"2025","values":[3,4,4]}]'></div>
<div class="chart chart--side" data-chart="donut" data-labels="A,B,C" data-values="50,30,20"
     data-center="pedidos" data-size="170" data-thickness="22"></div>
<div class="chart" data-chart="spark" data-values="3,4,3,6,8" data-height="44"></div>
```

- Tipos: `area`, `line`, `bars`, `stack`, `donut`, `spark`. Una serie → `data-values`; varias →
  `data-series`. `stack` apila las series en una barra por etiqueta (partes de un total; el
  tooltip suma el total) y siempre va con `data-series`.
- `data-color="s1…s6|s-accent|s-muted"` fuerza el color de una serie única (en `data-series`, la
  clave `"color"` con los mismos valores); por defecto una serie usa el acento del tema y varias
  usan `--c1…--c6` **en orden fijo**. El donut calcula el total: `data-center` es solo la palabra
  de debajo (`data-center="pedidos"`). `data-zero="false"` deja de anclar el eje en cero (solo líneas).
- `data-legend="false"` oculta la leyenda (sale sola con ≥2 series). `data-stream="2000"` añade
  un punto cada 2 s (operaciones en vivo); solo con una serie en `data-values`, no con `data-series`.
- Tooltip, crosshair y teclado vienen incluidos. Nunca dos ejes Y: dos medidas → dos gráficos.

## Datos animados y medidores

| Atributo | Efecto |
|---|---|
| `data-count="352.78"` (+`data-decimals`, `data-prefix`, `data-suffix`, `data-from`) | cifra que cuenta al entrar |
| `.meter[data-meter="64"]` (+`.meter--lg`) | barra de progreso 0–100 |
| `.ring[data-ring="57"]` con `--size`, `--ring-w` y `data-thickness` iguales | anillo; dentro `.ring__label` |
| `.heat[data-heat="0,1,3,4,…"]` (valores libres; la intensidad es relativa al máximo, columnas de 7) | mapa de calor |
| `data-live` (+`data-min`, `data-max`, `data-step`, `data-interval`, `data-live-meter="#id"`) | valor que oscila, para paneles en vivo |
| `.streak[data-streak]` (+`data-days`, `data-start-dow`, `data-done="1-9,11"`, `data-slip`, `data-today`) | calendario de racha |
| `<div class="gauge" data-gauge="72" data-suffix=" %">Etiqueta</div>` (+`data-max`) | medidor semicircular; el texto interior pasa a ser la etiqueta |
| `<div data-dots="3,5,2,8" aria-label="…">` (+`data-rows="5"`, `data-max`, clase `.s1…s6`) | mini-gráfico de puntos para un KPI: una columna por valor |

## Línea de tiempo por carriles (`data-timeline`)

```html
<div class="tl" data-timeline data-start="6" data-end="20" data-now="10.7" data-step="2">
  <div class="tl__group">Almacén norte</div>
  <div class="tl__row" data-label="Muelle 1" data-sub="Refrigerado">
    <div class="tl__ev" data-from="7" data-to="8.5" data-status="done">Frutas Ribera</div>
    <div class="tl__ev" data-from="12.5" data-to="14" data-status="late" data-was="11.5">Lácteos Urbión</div>
  </div>
</div>
```

Horas en decimal (`10.7` = 10:42). `data-status`: `done`, `live`, `booked`, `late` (cada uno con
su icono; `late` además rayado). `data-was` dibuja el hueco original en línea discontinua y el
tooltip dice «antes 11:30». `data-now="auto"` usa la hora real. El eje, la rejilla, la marca
«Ahora» y el tooltip los pone `dash.js`. En pantallas estrechas la línea de tiempo se desplaza
en horizontal dentro de su tarjeta, no la página.

## Drawer y pasos

```html
<button class="btn" data-drawer-open="#resolver">Resolver</button>
<dialog class="drawer" id="resolver" aria-labelledby="resolver-t">
  <div class="drawer__head"><div><h2 id="resolver-t">Título</h2><p class="muted">Contexto</p></div>
    <button class="icon-btn" data-drawer-close aria-label="Cerrar"><i data-icon="x"></i></button></div>
  <div class="drawer__body" data-steps>
    <ol class="steps__nav"></ol>
    <div data-step="Elegir">… <button class="btn btn--primary" data-step-next>Continuar</button></div>
    <div data-step="Avisar">… <button class="btn" data-step-prev>Atrás</button> …</div>
    <div data-step="Confirmar">…</div>
  </div>
  <div class="drawer__foot">…</div>
</dialog>
```

`<dialog>` nativo: foco atrapado, Esc y clic en el fondo cierran, y al cerrar el foco vuelve al
botón que lo abrió. `data-steps` funciona también fuera de un drawer; `data-step-go="2"` salta a
un paso. Al abrir el drawer los pasos vuelven al primero. Los toasts lanzados con un drawer
abierto se pintan dentro de él.

## Tabla avanzada (`data-columns`)

```html
<div class="row row--between"><h2>Pedidos</h2><div data-columns-for="#pedidos"></div></div>
<div class="table-wrap">
  <table class="table" id="pedidos" data-columns="pedidos" data-sortable>
    <thead><tr><th data-col="Cliente" data-col-pinned data-sort="text">Cliente</th>
      <th data-col="Notas" data-col-hidden>Notas</th> …</tr></thead>
```

Cada `th[data-col]` gana un tirador para cambiar el ancho (ratón, o foco + ←/→; doble clic lo
restablece) y se reordena arrastrándolo. `data-columns-for` recibe el menú **Columnas**
(mostrar/ocultar, fijar a la izquierda, subir/bajar), la densidad y «Restablecer». La
preferencia se guarda en `localStorage` con la clave de `data-columns`: en un proyecto real,
una clave por tabla y por usuario. Emite `dash:columns`.

## Interacción

| Atributo | Efecto |
|---|---|
| `data-toast="Texto"` (+`data-toast-undo`, `data-toast-icon`) | notificación; con deshacer emite `dash:undo` |
| `data-dismiss=".selector"` | retira el ancestro que coincide |
| `data-menu="#id"` | abre/cierra un `.pop` |
| `data-cmdk-open`, Ctrl/⌘+K | paleta de comandos (enlaces del menú + elementos `data-cmd="Etiqueta"`) |
| `table[data-sortable]` + `th[data-sort="num|text"]` (+`td[data-value]`) | ordenar columnas |
| `input[data-filter="#tabla"]` + `[data-filter-count="#tabla"]` | filtra filas de tabla, `.kan__card`, `.list > *` o `[data-filter-item]` |
| `data-kanban` (+`[data-kan-count]`, `[data-kan-sum]`, `.kan__card[data-value]`) | arrastrar tarjetas; Alt+←/→ con teclado |
| `data-side-toggle`, `data-side-open`, `data-mode-toggle`, `select[data-theme-picker]` | menú, modo claro/oscuro, tema |

Eventos para lógica propia: `dash:tab`, `dash:choice`, `dash:streak`, `dash:kanban`,
`dash:undo`, `dash:stream`, `dash:drawer`, `dash:step`, `dash:switch`, `dash:columns`.
API: `Dash.toast(msg, {undo, icon, duration})` (`duration` en ms), `Dash.init(nodo)` tras
inyectar HTML, `Dash.setMode('dark')`, `Dash.openCommandPalette()`,
`Dash.openDrawer('#id')` y `Dash.closeDrawer(dialog)`.

Otros atributos: `data-no-reveal` en un bloque lo deja fuera de la animación de entrada;
`data-dow` en `.streak` fija las iniciales de los días (por defecto `L,M,X,J,V,S,D`).

URL: `?tema=neon&modo=dark&anim=0` (el `anim=0` desactiva animaciones para capturas).

## Reglas

- Colores **solo por tokens** (`var(--accent)`, `var(--surface)`, `var(--c1)`…): un hex suelto
  rompe los otros temas.
- **60/30/10**: ~60 % fondo neutro, ~30 % superficies y texto, ~10 % acento. Un solo color de
  acento, para la acción principal y lo seleccionado; si todo lleva acento, nada destaca.
- Cifras con `.num` (tabular) y en formato local: `1.240,50 €`.
- Un estado siempre lleva icono y palabra; el color solo acompaña.
- Estilos propios del layout en un `<style>` corto dentro del HTML, sin tocar `dash.css`.
