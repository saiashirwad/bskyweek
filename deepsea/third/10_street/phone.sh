#!/bin/zsh
set -eu
cd "${0:A:h}"
../../edit/quiet.sh python3 -B - "$@" <<'PY'
from PIL import Image
from pathlib import Path
import sys
for arg in sys.argv[1:]:
 p=Path(arg)
 with Image.open(p) as im:
  im.convert('RGB').resize((480,201),Image.Resampling.LANCZOS).save(p.with_name(p.stem+'_phone.png'))
PY
