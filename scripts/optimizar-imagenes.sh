#!/usr/bin/env bash
# Optimiza imágenes y vídeos de una carpeta para la web.
# Uso: optimizar-imagenes.sh <carpeta_origen> <carpeta_destino> [ancho_max=2000]
#  - jpg/png/jpeg/heic → .webp (calidad 78), redimensionado a ancho_max
#  - mp4/mov/webm      → .mp4 H.264 1080p sin audio (fondos) + póster .webp del primer frame
set -euo pipefail
SRC="${1:?Falta carpeta origen}"; DST="${2:?Falta carpeta destino}"; MAXW="${3:-2000}"
command -v ffmpeg >/dev/null || { echo "Necesitas ffmpeg instalado"; exit 1; }
mkdir -p "$DST"
shopt -s nullglob nocaseglob
for f in "$SRC"/*.{jpg,jpeg,png,heic,webp}; do
  base=$(basename "${f%.*}" | tr ' ' '-' | tr '[:upper:]' '[:lower:]')
  ffmpeg -v error -y -i "$f" -vf "scale='min($MAXW,iw)':-2:flags=lanczos" -c:v libwebp -quality 78 "$DST/$base.webp"
  echo "img  $f → $DST/$base.webp ($(du -h "$DST/$base.webp" | cut -f1))"
done
for f in "$SRC"/*.{mp4,mov,webm,m4v}; do
  base=$(basename "${f%.*}" | tr ' ' '-' | tr '[:upper:]' '[:lower:]')
  ffmpeg -v error -y -i "$f" -vf "scale='min(1920,iw)':-2" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -an "$DST/$base.mp4"
  ffmpeg -v error -y -i "$DST/$base.mp4" -frames:v 1 -c:v libwebp -quality 75 "$DST/$base-poster.webp"
  echo "vid  $f → $DST/$base.mp4 ($(du -h "$DST/$base.mp4" | cut -f1)) + póster"
done
