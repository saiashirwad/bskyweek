#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
./animal.sh animal_alien "$1"
./animal.sh animal_test "$2" '"frames":[487,583,673,829],"width":960,"samples":6'
