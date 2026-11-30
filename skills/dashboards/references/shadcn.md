# Portar a Next.js + Tailwind + shadcn/ui

El kit HTML es la **maqueta acordada**; en una app React no se pega `dash.js`: se trasladan los
tokens y cada pieza pasa a un componente. Antes de empezar, lee el `package.json` y
`components.json` del proyecto: versión de Tailwind (v3 usa `tailwind.config`, v4 usa `@theme`
en CSS), si ya hay shadcn, qué librería de gráficos e iconos usa. Se respeta lo que haya.

## 1. Tokens → variables de shadcn

En `globals.css`, con los valores del tema elegido en `temas.css`:

| Kit | shadcn |
|---|---|
| `--bg` | `--background` |
| `--fg` | `--foreground` |
| `--surface` | `--card`, `--popover` |
| `--surface-2` | `--muted`, `--secondary` |
| `--muted` | `--muted-foreground` |
| `--line` | `--border`, `--input` |
| `--accent` / `--accent-fg` | `--primary` / `--primary-foreground` |
| `--accent-soft` / `--accent-ink` | `--accent` / `--accent-foreground` |
| `--bad` | `--destructive` |
| `--radius` | `--radius` |
| `--side-bg`, `--side-fg`, `--side-active-bg`, `--side-active-fg` | `--sidebar`, `--sidebar-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground` |
| `--c1…--c5` | `--chart-1…--chart-5` |
| `--ok`, `--warn` (+`-text`) | variables propias `--success`, `--warning` |

El bloque `[data-mode="dark"]` del kit va en `.dark`. Usa el formato de color que ya tenga el
proyecto (hex, `hsl()` u `oklch()`): no mezcles. Fuentes con `next/font`, no con `@import`.

## 2. Piezas → componentes

| Kit | shadcn / React |
|---|---|
| `.app`, `aside.side`, `.top` | `SidebarProvider` + `Sidebar` (`collapsible="icon"`) + `SidebarInset`; migas con `Breadcrumb` |
| `.card`, `.card__head` | `Card`, `CardHeader`, `CardTitle`, `CardAction`, `CardContent` |
| `.btn`, `.icon-btn` | `Button` (`variant`, `size="icon"`) |
| `.badge`, `.chip`, `.status--*` | `Badge` con variantes propias `success` / `warning` (CVA) e icono dentro |
| `.tabs[data-tabs]` | `Tabs` |
| `.choice[data-choice]` | `ToggleGroup type="single"` |
| `.meter` | `Progress` |
| `.ring` | componente propio con dos `<circle>` SVG (copiar el cálculo de `dash.js`) |
| `.table[data-sortable]` + filtro | `Table` + `@tanstack/react-table` (orden, filtro, paginación) |
| `.pop` + botón `[data-menu]` | `DropdownMenu` o `Popover` |
| `.cmdk` | `CommandDialog` |
| `Dash.toast` | `sonner` (`toast(msg, { action: { label: 'Deshacer', onClick } })`) |
| `.kan[data-kanban]` | `@dnd-kit/core` + `@dnd-kit/sortable` |
| `.streak`, `.heat` | componentes propios: una rejilla CSS con `map()` |
| `<i data-icon>` | `lucide-react` (los nombres del kit coinciden casi todos con Lucide) |
| `data-count` | hook pequeño con `requestAnimationFrame`, o `motion` si ya está en el proyecto |
| `.avatar`, `.avatars` | `Avatar` |
| `dialog.drawer` + `[data-steps]` | `Sheet side="right"` (o `Drawer` de vaul en móvil) con un estado `step` y un indicador de pasos propio |
| `.switch` | `Switch` |
| `[data-toast-undo]` | `toast()` de sonner con `action` «Deshacer» |
| `.tl[data-timeline]` | componente propio: rejilla CSS con una columna por hora y bloques con `grid-column` calculado; la línea de «ahora» es un `div` absoluto |
| `.gauge` | componente propio: arco SVG con `stroke-dasharray`, o `RadialBarChart` de Recharts con `startAngle={180}` |
| `.bento`, `.card--tint` | `grid grid-cols-12 auto-rows-[minmax(140px,auto)]` con `row-span-2`; el tinte como clase con `color-mix()` sobre `--chart-n` |
| `.app--rail` + `.topnav` | `Sidebar collapsible="icon"` siempre plegado + `NavigationMenu` arriba |
| tabla avanzada (columnas, filtros, selección) | `@tanstack/react-table` con `columnVisibility`, `rowSelection` y `DropdownMenuCheckboxItem` para las columnas |
| estados de carga | `Skeleton` con la misma forma que la tarjeta |

## 3. Gráficos → Recharts con `ChartContainer`

```tsx
const config = {
  actual: { label: "Este año", color: "var(--chart-1)" },
  previo: { label: "Año anterior", color: "var(--chart-2)" },
} satisfies ChartConfig;

<ChartContainer config={config} className="h-[260px] w-full">
  <AreaChart data={data} margin={{ left: 0, right: 8 }}>
    <CartesianGrid vertical={false} />
    <XAxis dataKey="mes" tickLine={false} axisLine={false} />
    <YAxis tickLine={false} axisLine={false} width={40} />
    <ChartTooltip content={<ChartTooltipContent />} />
    <ChartLegend content={<ChartLegendContent />} />
    <Area dataKey="previo" stroke="var(--color-previo)" fill="var(--color-previo)" fillOpacity={0.08} strokeWidth={2} />
    <Area dataKey="actual" stroke="var(--color-actual)" fill="var(--color-actual)" fillOpacity={0.14} strokeWidth={2} />
  </AreaChart>
</ChartContainer>
```

| Kit | Recharts |
|---|---|
| `area`, `line` | `AreaChart` / `LineChart`, `strokeWidth={2}`, `dot={false}` |
| `bars` | `BarChart` con `radius={[4, 4, 0, 0]}` |
| `donut` | `PieChart` + `Pie innerRadius` + `Label` central; leyenda con valores al lado |
| `spark` | `LineChart` sin ejes ni rejilla, alto fijo de 40 px |
| `stack` | `BarChart` con un `Bar stackId="a"` por serie; solo la última lleva `radius` |

Mismas reglas que en el kit: un solo eje Y, leyenda con ≥2 series, colores en orden fijo, texto
con color de texto. `ChartContainer` necesita alto explícito o no pinta.

## 4. Estructura y datos

- Página en `app/(dashboard)/…/page.tsx` como Server Component que trae los datos; los
  gráficos y lo interactivo son `"use client"`.
- Un componente por tarjeta (`KpiCard`, `RevenueChart`, `OrdersTable`) con los datos por
  props: la maqueta trae cifras fijas, la app no.
- Cada tarjeta con sus tres estados: cargando (`Skeleton` / `loading.tsx`), vacío con acción, error con reintento.
- Formato con `Intl.NumberFormat(locale, …)`, nunca cadenas a mano.
- Rejilla: `grid grid-cols-12 gap-4` y `col-span-12 md:col-span-6 xl:col-span-4`.

## 5. Comprobar

Compara captura a captura con la maqueta HTML (mismo ancho, claro y oscuro). Lo que suele
desviarse: radios, padding de tarjeta, peso de titulares y colores de gráfico que quedaron con
los valores por defecto de shadcn.
