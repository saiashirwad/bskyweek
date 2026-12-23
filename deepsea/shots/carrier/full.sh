#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
mkdir -p closer_final
out=full_$1_$2.json
ba --session astra_carrier script - --root "$PWD" --timeout_ms 14400000 --params "{\"dir\":\"$PWD/closer_final\",\"from\":$1,\"to\":$2,\"step\":${3:-1},\"samples\":16,\"width\":1280,\"height\":720}" < ../../edit/frames.js > "$out" || { tail -c 1200 "$out"; exit 1; }
python3 - "$out" <<'PY'
import json,sys
print(json.load(open(sys.argv[1]))['result'])
PY
