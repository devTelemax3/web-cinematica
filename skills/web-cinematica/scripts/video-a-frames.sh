#!/usr/bin/env bash
# Convierte un vídeo en una secuencia de frames WebP para el módulo image-sequence (scroll scrub).
# Uso: video-a-frames.sh <video> <carpeta_salida> [n_frames=120] [ancho=1600] [calidad=72]
# Resultado: <carpeta_salida>/frame_0001.webp … y una versión ligera para móvil en <carpeta_salida>/m/
# En el HTML: data-src="assets/frames/frame_{i}.webp" data-frames="<n_frames>" data-pad="4"
set -euo pipefail
IN="${1:?Falta el vídeo de entrada}"; OUT="${2:?Falta la carpeta de salida}"
N="${3:-120}"; W="${4:-1600}"; Q="${5:-72}"
command -v ffmpeg >/dev/null || { echo "Necesitas ffmpeg instalado"; exit 1; }
mkdir -p "$OUT/m"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
FPS=$(python3 -c "print(round($N / $DUR, 4))")
echo "Duración ${DUR}s → ${N} frames (${FPS} fps), ancho ${W}px, calidad ${Q}"
ffmpeg -v error -y -i "$IN" -vf "fps=${FPS},scale=${W}:-2:flags=lanczos" -frames:v "$N" -c:v libwebp -quality "$Q" -an "$OUT/frame_%04d.webp"
ffmpeg -v error -y -i "$IN" -vf "fps=${FPS},scale=$((W / 2)):-2:flags=lanczos" -frames:v "$N" -c:v libwebp -quality $((Q - 10)) -an "$OUT/m/frame_%04d.webp"
COUNT=$(ls "$OUT"/frame_*.webp | wc -l)
SIZE=$(du -sh "$OUT" --exclude=m | cut -f1)
echo "OK: ${COUNT} frames (${SIZE}). Usa data-frames=\"${COUNT}\"."
echo "Consejo: si pesa > 15 MB baja el ancho (1280) o los frames (90)."
