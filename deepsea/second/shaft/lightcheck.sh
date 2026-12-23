#!/bin/zsh
set -euo pipefail
cd "${0:A:h}"
id=gift_$1
./study.sh gift "$1" '"save":true'
./study.sh inspect "$1"
./study.sh look "$id" '"frames":[273,289,313,352,345,369,384,217]'
../../edit/quiet.sh python3 -B phone.py "$id" 273 289 313 345 352 369 384 217
