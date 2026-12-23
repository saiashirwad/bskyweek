#!/bin/zsh
set -euo pipefail
cd "${0:A:h}"
../../edit/quiet.sh python3 -B - <<'PY'
from pathlib import Path
from PIL import Image
from itertools import chain
proof=[193,217,245,261,265,273,289,307,313,317,321,325,333,343,349,357,365,373,385,397,403,407]
sheet=Image.new('RGB',(1280,268*(len(proof)//2)))
for frame in range(193,408,2):
    with Image.open('proof2/frame_%04d.png'%frame) as im:
        assert im.size==(640,268)
        im.load()
        if frame in proof:
            i=proof.index(frame)
            sheet.paste(im.convert('RGB'),((i%2)*640,(i//2)*268))
sheet.save('gift_motion_proof.png')
PY
../../edit/quiet.sh ffmpeg -loglevel error -threads 2 -filter_threads 2 -framerate 12 -pattern_type glob -i "proof2/frame_*.png" -c:v libx264 -threads 2 -pix_fmt yuv420p -crf 13 -preset veryfast -movflags +faststart -y gift_motion.mp4
