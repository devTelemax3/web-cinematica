# Skill `web-cinematica`

Skill de Claude Code para crear webs "experiencia" (scroll cinematográfico, objetos 3D, vídeo controlado por
el scroll, tipografía cinética) y motion graphics en código, para cualquier sector.

Basada en cuatro referencias: la sastrería *The Anatomy of a Suit* (secuencia de vídeo scrubbeada), la clínica
*PureSmile* (diente 3D, rayos X, arco de luz), la librería de "immersive website prompts" (*Brewns*, SaaS aurora)
y los motion graphics hechos con Claude sin After Effects.

## Instalación

La skill se instala en tu carpeta personal de Claude Code (`~/.claude/skills/web-cinematica`) y queda
disponible en **todos tus proyectos**.

**macOS / Linux**
```bash
git clone https://github.com/devTelemax3/web-cinematica.git
bash web-cinematica/install.sh
```

**Windows (PowerShell)**
```powershell
git clone https://github.com/devTelemax3/web-cinematica.git
powershell -ExecutionPolicy Bypass -File web-cinematica\install.ps1
```

Alternativa en una línea (macOS/Linux): `git clone https://github.com/devTelemax3/web-cinematica.git ~/.claude/skills/web-cinematica`

**Actualizar**: vuelve a ejecutar el instalador (hace `git pull`).
Reinicia Claude Code tras instalar para que cargue la skill.

## Cómo usarla

Escribe `/web-cinematica` o pide algo como *"hazme una web cinematográfica para una clínica de fisioterapia"*.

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

## Contenido

| Ruta | Qué es |
|---|---|
| `SKILL.md` | Instrucciones del flujo (lo que lee Claude) |
| `references/sectores.md` | 17 fichas de sector: concepto, objeto 3D, escenas, paleta, tipografías, assets |
| `references/prompt-experiencia.md` | Cómo escribir el prompt de experiencia + ejemplos |
| `references/tecnicas.md` | Documentación de cada módulo, Next.js, rendimiento, checklist |
| `references/assets.md` | Modos de assets, fuentes gratuitas y licencias, prompts para generar con IA |
| `templates/starter/` | Plantilla funcional: `index.html` (web) y `motion.html` (motion graphics) |
| `examples/clinica-dental/` | Ejemplo completo generado con la skill |
| `scripts/` | `extraer-web.mjs`, `video-a-frames.sh`, `optimizar-imagenes.sh`, `buscar-stock.mjs`, `preview.mjs`, `grabar-video.mjs` |

## Requisitos

- Navegador moderno (WebGL). Las librerías se cargan por CDN.
- Para los scripts: Node 18+, `ffmpeg`, y Playwright (`npm i -D playwright && npx playwright install chromium`) para capturas y render de vídeo.
- API keys gratuitas opcionales para bancos: `PEXELS_API_KEY`, `UNSPLASH_ACCESS_KEY`, `PIXABAY_API_KEY`.

## Ver el ejemplo

```bash
cd ~/.claude/skills/web-cinematica   # o la carpeta clonada
npx serve .            # o: python3 -m http.server
# abre http://localhost:3000/examples/clinica-dental/
```
