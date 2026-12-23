#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
../../run.sh bf_city still.js "{\"moment\":\"$1\",\"id\":\"$2\",\"samples\":${3:-16},\"pct\":${4:-50},\"save\":${5:-false}}" | python3 -c 'import json,sys; d=json.load(sys.stdin); print({k:v for k,v in d.items() if k in ["result","summary","error","warnings","problems"]})'
