#!/bin/zsh
set -euo pipefail
cd "${0:A:h}"
python3 steps_check.py
out=${1:-steps_02}.mp4
ffmpeg -hide_banner -loglevel error -threads 2 -framerate 12 -pattern_type glob -i 'first_steps/frame_*.png' -an -c:v libx264 -threads 2 -pix_fmt yuv420p -crf 14 -movflags +faststart -y "$out"
ffprobe -loglevel error -select_streams v -show_entries stream=width,height,duration,nb_frames,avg_frame_rate "$out"
