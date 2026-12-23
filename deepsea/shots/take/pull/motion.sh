#!/bin/zsh
# After checking the reopened city with wide() applied.
set -euo pipefail
cd "${0:A:h:h}"
id=${1:?new revision}
mkdir -p "pull/motion_$id"
EYE_DIR="$PWD/pull/motion_$id" ./eye.sh frames "city_$id" '"from":391,"to":601,"step":2,"width":640,"height":360,"samples":5'
EYE_DIR="$PWD/pull/motion_$id" ./eye.sh frames "city_tail_$id" '"from":605,"to":813,"step":4,"width":640,"height":360,"samples":5'
../../edit/quiet.sh python3 -B - "$id" <<'PY'
import sys
from pathlib import Path
from PIL import Image
import os, shutil, fcntl
dest=Path('rough_03/animal')
src=Path('pull/motion_'+sys.argv[1])
old=Path('pull/old_'+sys.argv[1])
old.mkdir(exist_ok=True)
seq=[f'frame_{f:04}.png' for f in [*range(391,602,2),*range(605,814,4)]]
with (dest/'render.lock').open('a') as lock:
    fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
    for name in seq:
        with Image.open(src/name) as im:
            assert im.size==(640,360)
            im.verify()
    for name in seq:
        if (dest/name).exists() and not (old/name).exists():shutil.copy2(dest/name,old/name)
        shutil.copy2(src/name,dest/('.city_'+name))
        os.replace(dest/('.city_'+name),dest/name)
PY
./animal_review.sh 391 601 "city_$id"
for f in {601..813..4}; do print -r -- "file 'rough_03/animal/frame_0$f.png'"; done > "animal_tail_city_$id.txt"
../../edit/quiet.sh ffmpeg -loglevel error -threads 2 -filter_threads 2 -f concat -safe 0 -i "animal_tail_city_$id.txt" -vf "settb=1/6,setpts=N" -r 6 -frames:v 54 -c:v libx264 -threads 2 -crf 15 -preset veryfast -pix_fmt yuv420p -movflags +faststart -y "animal_tail_city_$id.mp4"
../../edit/quiet.sh ffprobe -threads 2 -v error -show_entries format=duration:stream=width,height,nb_frames,r_frame_rate -of compact "animal_tail_city_$id.mp4"
