#!/bin/zsh
set -eo pipefail
cd "${0:A:h}/../.."
n=${1%%_*}
dest="third/$1/$2"
list="$dest.txt"
for f in third/test/$n/frame_*.png; do print -r -- "file '$PWD/$f'"; done > "$list"
edit/quiet.sh ffmpeg -nostdin -y -v error -threads 2 -filter_threads 2 -safe 0 -f concat -i "$list" -vf 'settb=1/6,setpts=N' -r 6 -c:v libx264 -threads 2 -crf 15 -preset veryfast -pix_fmt yuv420p -movflags faststart "$dest.mp4"
edit/quiet.sh ffprobe -threads 2 -v error -show_entries format=duration:stream=width,height,nb_frames,r_frame_rate -of compact "$dest.mp4"
