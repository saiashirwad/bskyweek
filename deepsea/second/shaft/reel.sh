#!/bin/zsh
set -euo pipefail
cd "${0:A:h}"
../../edit/quiet.sh python3 -B verify.py "$1"
../../edit/quiet.sh ffmpeg -loglevel error -threads 2 -filter_threads 2 -framerate 12 -pattern_type glob -i "../rough/$1/frame_*.png" -c:v libx264 -threads 2 -pix_fmt yuv420p -crf 15 -preset veryfast -movflags +faststart -y "motion_$1.mp4"
