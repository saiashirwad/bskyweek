#!/bin/zsh
# Measure two warm production frames of the set currently loaded by test.sh.
set -euo pipefail
cd "${0:A:h}"
case "$1" in
  prior|avenue) frames='311,391';;
  before|city) frames='415,483';;
  *) exit 2;;
esac
./test.sh more "${1}_${2}" '"frames":['$frames'],"width":1920,"height":1080,"samples":16'
