# Skill `web-cinematica`

Skill de Claude Code para crear webs "experiencia" (scroll cinematográfico, objetos 3D, vídeo controlado por
el scroll, tipografía cinética) y motion graphics en código, para cualquier sector.

Basada en cuatro referencias: la sastrería *The Anatomy of a Suit* (secuencia de vídeo scrubbeada), la clínica
*PureSmile* (diente 3D, rayos X, arco de luz), la librería de "immersive website prompts" (*Brewns*, SaaS aurora)
y los motion graphics hechos con Claude sin After Effects.

## Instalación (desde este repositorio, como plugin de Claude Code)

Este repo es un *marketplace* de plugins: Claude Code instala la skill directamente desde GitHub y la
actualiza desde aquí. No hay que copiar archivos.

**En Claude Code (terminal, VS Code o app de escritorio)** escribe:
```
/plugin marketplace add devTelemax3/web-cinematica
/plugin install web-cinematica@web-cinematica
```
o desde la terminal: `claude plugin marketplace add devTelemax3/web-cinematica && claude plugin install web-cinematica@web-cinematica`

Como el repo es privado, usa tus credenciales de git (si `git clone` del repo te funciona, esto también).

**Actualizar** tras cambios en el repo: `/plugin marketplace update web-cinematica`.

**Que esté disponible en un proyecto concreto** (útil también para sesiones de Claude Code en la web): añade al
`.claude/settings.json` de ese proyecto lo siguiente; al abrir Claude Code en él, te propondrá instalar el plugin:
```json
{
  "extraKnownMarketplaces": {
    "web-cinematica": { "source": { "source": "github", "repo": "devTelemax3/web-cinematica" } }
  },
  "enabledPlugins": { "web-cinematica@web-cinematica": true }
}
```
Lo mismo en `~/.claude/settings.json` la activa en todos tus proyectos locales.

## Cómo usarla

Escribe `/web-cinematica:web-cinematica` o, simplemente, pide algo como
*"hazme una web cinematográfica para una clínica de fisioterapia"*: Claude la activa sola.

Al empezar, la skill te pregunta:
1. **Sector** (salud, lujo/moda, hostelería, tech… u otro que escribas).
2. **Imágenes/vídeos**: los tienes tú · bancos gratuitos (Pexels, Unsplash, Pixabay, Openverse, Poly Haven) · generados en código · mixto.
3. **Estilo**: oscuro cinematográfico, claro premium, editorial de lujo o tech neón.
4. **Stack**: HTML sin build (recomendado) o Next.js + React Three Fiber.

**¿Rediseñar una web que ya existe?** Pásale la URL (o la carpeta/repositorio):

```
/web-cinematica rediseña https://www.mi-web.com
```

La skill extrae primero textos, SEO, contactos, colores, logo, imágenes y capturas de la web actual
(`scripts/extraer-web.mjs`), te resume qué conservar y qué mejorar, y solo te pregunta el alcance
(home, toda la web o landing), si mantener la identidad, de dónde salen las imágenes y si la quieres
como carpeta nueva o integrada en el código existente.

Después escribe el *prompt de experiencia* y el storyboard por escenas, construye la web a partir de la
plantilla, la revisa con capturas automáticas (desktop, móvil y movimiento reducido) y la ajusta según lo que pidas.

## Skill `dashboards`

Segunda skill del plugin: diseña dashboards nuevos o mejora uno que ya existe. Escribe
`/web-cinematica:dashboards` o pide algo como *"hazme un dashboard de ventas"* o
*"mejora el panel de administración de este proyecto"*.

- **9 layouts**: hábitos y finanzas personales, analítica SaaS, ventas / e-commerce, CRM kanban,
  educación / LMS, operaciones en vivo, agenda y recursos (timeline por carriles), clínica y
  recepción (cajón con pasos) y resumen ejecutivo bento.
- **7 temas**, cada uno en claro y oscuro: orgánico crema, oscuro neón, cristal aurora, editorial,
  clínico claro, cálido terracota y marfil y coral (regla 60/30/10). Cualquier layout funciona
  con cualquier tema.
- **HTML sin build**: gráficos (incluidas barras apiladas y medidor), tablas con filtros y
  columnas, kanban, timeline, cajones con pasos, paleta de comandos y avisos con deshacer, sin
  dependencias. Para una app Next.js + Tailwind + shadcn hay guía de portado.
- **Mejorar un panel existente**: lee el código, diagnostica (jerarquía, gráficos, color, tablas,
  estados vacíos, móvil, modo oscuro) y aplica los cambios en el stack del proyecto.

Para ver la galería, abre `skills/dashboards/templates/dashboard/index.html` con doble clic.

## Contenido

| Ruta | Qué es |
|---|---|
| `skills/dashboards/SKILL.md` | Flujo de la skill de dashboards: nuevo desde el kit o mejorar uno existente |
| `skills/dashboards/references/` | `layouts.md`, `temas.md`, `componentes.md` y `shadcn.md` (portado a Next + shadcn + Recharts) |
| `skills/dashboards/templates/dashboard/` | El kit: `index.html` (galería), `layouts/` (9), `css/temas.css` (7 temas), `css/dash.css`, `js/dash.js` |
| `skills/dashboards/scripts/capturar.mjs` | Capturas de cada layout × tema × modo; falla con errores de consola o scroll horizontal |
| `.claude-plugin/` | Manifiestos del plugin y del marketplace |
| `skills/web-cinematica/SKILL.md` | Instrucciones del flujo (lo que lee Claude) |
| `skills/web-cinematica/references/sectores.md` | 17 fichas de sector: concepto, objeto 3D, escenas, paleta, tipografías, assets |
| `references/prompt-experiencia.md` | Cómo escribir el prompt de experiencia + ejemplos |
| `references/tecnicas.md` | Documentación de cada módulo, Next.js, rendimiento, checklist |
| `references/assets.md` | Modos de assets, fuentes gratuitas y licencias, prompts para generar con IA |
| `skills/web-cinematica/templates/starter/` | Plantilla funcional: `index.html` (web) y `motion.html` (motion graphics) |
| `skills/web-cinematica/templates/carta/` | «Carta viva» para hostelería: plato que gira, ingredientes, ficha y pedido, sin dependencias |
| `skills/web-cinematica/examples/clinica-dental/` | Ejemplo completo generado con la skill |
| `skills/web-cinematica/scripts/` | `extraer-web.mjs`, `video-a-frames.sh`, `optimizar-imagenes.sh`, `buscar-stock.mjs`, `preview.mjs`, `grabar-video.mjs` |

## Requisitos

- Navegador moderno (WebGL). Las librerías se cargan por CDN.
- Para los scripts: Node 18+, `ffmpeg`, y Playwright (`npm i -D playwright && npx playwright install chromium`) para capturas y render de vídeo.
- API keys gratuitas opcionales para bancos: `PEXELS_API_KEY`, `UNSPLASH_ACCESS_KEY`, `PIXABAY_API_KEY`.

## Ver el ejemplo

```bash
cd web-cinematica/skills/web-cinematica   # tras clonar el repo
npx serve .            # o: python3 -m http.server
# abre http://localhost:3000/examples/clinica-dental/
```
