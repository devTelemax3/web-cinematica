# Los 7 temas (`css/temas.css`)

Un tema es un bloque de tokens en `html[data-theme="…"]` más su variante
`[data-mode="dark"]`. Los componentes de `dash.css` solo leen tokens, así que cambiar de tema
no toca el HTML.

| Tema | `data-theme` | Carácter | Tipografía | Sirve para |
|---|---|---|---|---|
| Orgánico crema | `organico` | crema y verde bosque, radios grandes, menú oscuro | Outfit | bienestar, finanzas personales, alimentación, ONG |
| Oscuro neón | `neon` | casi negro con lima eléctrico, cifras en mono (pensado para oscuro: el layout lo fija con `data-mode="dark"`) | Space Grotesk + JetBrains Mono | dev tools, cripto, gaming, monitorización |
| Cristal aurora | `aurora` | degradado violeta de fondo, tarjetas translúcidas con blur | Plus Jakarta Sans | SaaS, agencias, producto creativo |
| Editorial | `editorial` | papel, serif, sin cajas: rejilla de filetes, acento rojo | Fraunces + IBM Plex Sans | educación, medios, cultura, despachos |
| Clínico claro | `clinico` | blanco, teal, denso y sobrio | Manrope | salud, B2B, administración, fintech |
| Cálido terracota | `terracota` | arena y terracota, serif de titulares | DM Serif Display + DM Sans | comercio, hostelería, artesanía, inmobiliaria |
| Marfil y coral | `marfil` | marfil cálido, verde petróleo, coral solo para la acción; aplica la regla 60/30/10 | Fraunces + Manrope | salud privada, bienestar, servicios premium, despachos |

## Regla 60/30/10

Todo tema reparte el color así: **60 %** neutro dominante (fondo y superficies), **30 %**
secundario (texto, menú, marcas de gráfico) y **10 %** acento. El acento es escaso a propósito:
solo la acción principal de la vista, el elemento activo y como mucho un dato destacado. Si el
acento aparece en cinco sitios deja de señalar nada.

- `marfil` es el ejemplo explícito: su `--accent-chart` es petróleo, no coral, para que los
  gráficos no gasten el acento.
- Al revisar un panel, cuenta los usos del acento por pantalla. Más de tres o cuatro → pásalos a
  `--accent-soft`, a `--fg` o a botón secundario.
- La paleta de gráficos (`--c1…`) y los colores de estado quedan fuera de la cuenta: tienen su
  propio trabajo.

## Tokens

| Grupo | Tokens |
|---|---|
| Tipografía | `--font-display`, `--font-body`, `--font-mono`, `--display-weight` |
| Superficies | `--bg`, `--surface`, `--surface-2`, `--line`, `--track`, `--radius`, `--shadow` |
| Texto | `--fg`, `--muted` |
| Menú lateral | `--side-bg`, `--side-fg`, `--side-hover`, `--side-line`, `--side-active-bg`, `--side-active-fg` |
| Acento | `--accent` (fondo), `--accent-fg` (texto encima), `--accent-soft` (fondo suave), `--accent-ink` (texto de acento sobre superficie), `--accent-chart` (serie única), `--accent-shadow` |
| Estado | `--ok`, `--warn`, `--bad` y sus `-text`: **iguales en todos los temas**, reservados para estado |
| Gráficos | `--c1…--c6`: paleta categórica común, en orden fijo |
| Avisos | `--toast-bg`, `--toast-fg` |
| Solo aurora | `--bg-image`, `--card-blur`, `--pop-bg` |

## Tema de marca

1. Copia el bloque del tema más parecido (claro y oscuro) y dale un nombre.
2. Cambia `--accent` por el color de marca y elige `--accent-fg` para que el texto encima
   llegue a 4,5:1. `--accent-ink` es la versión que se lee como texto sobre `--surface`
   (más oscura en claro, más clara en oscuro). `--accent-chart` debe verse a 3:1 sobre `--surface`.
3. Cambia las familias y añádelas al `@import` de Google Fonts (borra las que sobren).
4. **El modo oscuro se elige, no se invierte**: superficies casi negras teñidas con el matiz
   de la marca, acento más claro y menos saturado.
5. Deja `--c1…--c6` y los de estado como están. Si la marca exige paleta de gráficos propia,
   valídala en los dos modos contra la `--surface` del tema antes de usarla:

```bash
node <dataviz>/scripts/validate_palette.js "#2a78d6,#eb6834,#1baf7a,#eda100,#e87ba4,#008300" --mode light --surface "#ffffff"
node <dataviz>/scripts/validate_palette.js "#3987e5,#d95926,#199e70,#c98500,#d55181,#0ca30c" --mode dark  --surface "#12141b"
```

La paleta del kit pasa esa validación (separación para daltonismo y contraste entre vecinos)
sobre las superficies de los siete temas, en claro y en oscuro. Aviso que queda siempre: tres
tonos claros no llegan a 3:1 contra el fondo, por eso todo gráfico lleva leyenda con valores y
tooltip. `<dataviz>` es la carpeta base de la skill `dataviz` integrada en Claude Code (no viene en este
plugin). Si no está disponible, no inventes una paleta: usa la del kit.

6. Captura claro y oscuro con `scripts/capturar.mjs --temas <nombre>` y mira las dos.

## Ajustes por tema

Al final de cada bloque hay reglas propias (el editorial quita las cajas y dibuja filetes; el
aurora añade blur). Un ajuste de forma que solo vale para un tema va ahí, con el selector
`html[data-theme="…"]`, nunca en `dash.css`.
