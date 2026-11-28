#!/usr/bin/env bash
# build.sh — rebuild 《猫坐进了所有格子》 from source.
#   ./build.sh            frames + soundtrack + 1080p preview (out/preview_1080p.mp4)
#   ./build.sh upload     also the 4K Bilibili upload (out/upload_4k.mp4, −14 LUFS, ~330 MB)
# Env: CHROME=/path/to/chrome  WORKERS=2  (frames resume: rerun and existing frames are skipped)
set -euo pipefail
cd "$(dirname "$0")"
WORKERS=${WORKERS:-2}
mkdir -p out

# 1. timeline → audio/timeline.json (the soundtrack is cut to the picture's timing)
node tools/tl.mjs

# 2. frames: 24 fps, 1920×1080, JPEG q 0.95 (pure function of t → bit-identical every run)
node tools/render.mjs --fps 24 --workers "$WORKERS" --dir frames --q 0.95 --resume

# 3. soundtrack: audio/mix.wav (48 kHz stereo, seeded → bit-identical), then −14 LUFS for upload
( cd audio && python3 build.py )
ffmpeg -loglevel error -y -i audio/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 audio/mix_-14.wav

# 4. 1080p preview
ffmpeg -loglevel error -y -framerate 24 -i frames/f%05d.jpg -i audio/mix_-14.wav \
  -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest out/preview_1080p.mp4
echo "out/preview_1080p.mp4"

# 5. 4K upload version (lanczos upscale; Bilibili gives 4K uploads a higher bitrate)
if [[ "${1:-}" == "upload" ]]; then
  ffmpeg -loglevel error -y -framerate 24 -i frames/f%05d.jpg -i audio/mix_-14.wav \
    -vf scale=3840:2160:flags=lanczos -c:v libx264 -preset medium -b:v 13M -maxrate 16M -bufsize 26M \
    -profile:v high -pix_fmt yuv420p -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest out/upload_4k.mp4
  echo "out/upload_4k.mp4"
fi
