#!/bin/zsh
set -e
../../edit/quiet.sh ffmpeg -loglevel error -threads 2 -i look_$1.png -vf 'crop=52:36:934:698,scale=780:540:flags=neighbor' -threads 2 -frames:v 1 -y lamp_$1.png
