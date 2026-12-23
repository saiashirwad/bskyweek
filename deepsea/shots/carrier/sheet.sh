#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
name=$1
steps=$2
cols=$3
ffmpeg -loglevel error -y -i "$name.mp4" -vf "select=not(mod(n\\,$steps)),scale=400:225,tile=${cols}x$4:padding=2:margin=2" -frames:v 1 "$name-sheet.png"
