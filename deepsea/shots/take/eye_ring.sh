#!/bin/zsh
set -euo pipefail
cd "${0:A:h}"
./eye.sh eye_ring 09
./eye.sh well night_09
./eye.sh eye_night_check 09
./eye.sh eye_look 09 '"frames":[1270,1285],"width":1280,"samples":16'
