#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
if [[ "$1" == "07" ]]; then
 ./eye.sh eye_pre original
 ./eye.sh well eye_original
 ./eye.sh eye_look before '"frames":[1387,1417]'
fi
./eye.sh eye_tuck "$1"
./eye.sh well "eye_${1}"
./eye.sh eye_look "$1" '"frames":[1391,1401,1411,1397,1405,1387,1417]'
./eye.sh eye_verify "$1"
python3 eye_compare.py "$1"
