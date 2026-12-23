#!/bin/zsh
set -eo pipefail
cd ${0:A:h}/../..
for name in body gray; do
./run.sh bf_moon shots/moon/$name.js "{\"id\":\"$1\"}" | python3 -c "import json,sys;d=json.load(sys.stdin);print(d.get('result',d),flush=True)"
done
