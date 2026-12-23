#!/bin/zsh
set -eu
id=$1; shift
../7_sealed/run.sh look "$id" "$1"
../../edit/quiet.sh python3 -B - "$id" <<'PY'
import glob,sys
from PIL import Image, ImageStat
for file in sorted(glob.glob('look_'+sys.argv[1]+'_*.png')):
 if 'phone' in file:continue
 a=Image.open(file).convert('RGB').resize((480,201),Image.Resampling.LANCZOS)
 print(file,round(ImageStat.Stat(a.convert('L')).mean[0]/255,3))
 a.save(file[:-4]+'_phone.png')
PY
