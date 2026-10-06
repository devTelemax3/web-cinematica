#!/usr/bin/env bash
# Instala (o actualiza) la skill web-cinematica en tu carpeta personal de Claude Code,
# para usarla en cualquier proyecto: ~/.claude/skills/web-cinematica
#
#   bash install.sh                 # desde una copia clonada del repo
#   curl -fsSL <raw>/install.sh | bash   # (solo si el repo es público)
set -euo pipefail

REPO="${WEB_CINEMATICA_REPO:-https://github.com/devTelemax3/web-cinematica.git}"
DEST="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}/web-cinematica"
SRC="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" 2>/dev/null && pwd || true)"

mkdir -p "$(dirname "$DEST")"

if [ -d "$DEST/.git" ]; then
  echo "→ Actualizando $DEST"
  git -C "$DEST" pull --ff-only
elif [ -n "$SRC" ] && [ -f "$SRC/SKILL.md" ] && [ "$SRC" != "$DEST" ]; then
  if [ -d "$SRC/.git" ]; then
    echo "→ Clonando desde la copia local $SRC"
    rm -rf "$DEST"
    git clone --quiet "$SRC" "$DEST"
    git -C "$DEST" remote set-url origin "$(git -C "$SRC" remote get-url origin 2>/dev/null || echo "$REPO")"
  else
    echo "→ Copiando $SRC a $DEST"
    rm -rf "$DEST"
    cp -R "$SRC" "$DEST"
  fi
else
  echo "→ Clonando $REPO"
  git clone --quiet "$REPO" "$DEST"
fi

echo ""
echo "✓ Skill instalada en $DEST"
echo ""
echo "Dependencias opcionales (para los scripts de capturas, vídeo e imágenes):"
command -v node   >/dev/null && echo "  ✓ Node $(node -v)"        || echo "  ✗ Node 18+ → https://nodejs.org"
command -v ffmpeg >/dev/null && echo "  ✓ ffmpeg"                 || echo "  ✗ ffmpeg → macOS: brew install ffmpeg · Ubuntu: sudo apt install ffmpeg · Windows: winget install ffmpeg"
if command -v node >/dev/null && node -e "require.resolve('playwright')" >/dev/null 2>&1; then
  echo "  ✓ Playwright"
else
  echo "  · Playwright (capturas y render de vídeo): npm i -g playwright && npx playwright install chromium"
fi
echo ""
echo "Úsala en Claude Code con:  /web-cinematica   o pidiendo \"una web cinematográfica para…\""
