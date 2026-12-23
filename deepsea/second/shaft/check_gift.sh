#!/bin/zsh
set -euo pipefail
cd "${0:A:h}"
id=gift_$1
./study.sh gift "$1" '"save":true'
./study.sh look "$id" '"frames":[217,273,311,321,325,333,345,357,369,384],"width":960,"samples":8'
../../edit/quiet.sh python3 -B person_check.py "${id}_detail" gift_02_217 "${id}"_{217,273,311,321,333,357,384}
