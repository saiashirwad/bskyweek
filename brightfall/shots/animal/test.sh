#!/bin/zsh
set -eo pipefail
../../run.sh bf_animal look.js "$1" | python3 -c 'import sys,json; x=json.load(sys.stdin);print(x.get("result",x),x.get("warnings",""))'
