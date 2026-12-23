#!/bin/zsh
# Leave the approved entrance alone and splice the tested, static hold.
set -eu
cd "${0:A:h}"
id="$1"
q=../../edit/quiet.sh
"$q" python3 -B - "$id" <<'PY'
from pathlib import Path
import sys,shutil,os
from PIL import Image,ImageChops
suffix=sys.argv[1]
root=Path('before'+suffix)
hold=Path('hold_'+suffix+'_456.png')
assert hold.read_bytes()==Path('hold_'+suffix+'_408.png').read_bytes()
# EEVEE can round differently on re-opening. Keep the last frame of the
# continuous test for the freeze, after checking the independent hold.
test=root/'frame_0415.png'
assert max(hi for _,hi in ImageChops.difference(Image.open(hold).convert('RGB'),Image.open(test).convert('RGB')).getextrema())<=1
hold=test
frames=Path('../rough/4')
archive=Path('previous/replaced_by_'+suffix)
archive.mkdir(exist_ok=True)
for f in range(271,456,2):
    name=f'frame_{f:04}.png'
    src=root/name if f<=415 else hold
    assert src.exists()
    out=frames/name
    if not (archive/name).exists():shutil.copy2(out,archive/name)
    tmp=out.with_suffix('.part')
    shutil.copy2(src,tmp)
    os.replace(tmp,out)
PY
./proof.sh "$id"
"$q" ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of compact "motion_$id.mp4"
