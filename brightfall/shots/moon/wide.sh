#!/bin/zsh
set -eo pipefail
cd ${0:A:h}/../..
./run.sh bf_moon shots/moon/wideframe.js "$1" | python3 -c "import json,sys; d=json.load(sys.stdin);print(d.get('result',d),d.get('warnings',[]),d.get('problems',[]))"
