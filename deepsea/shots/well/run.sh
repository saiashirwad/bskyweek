#!/bin/zsh
# Start with ../../edit/low.sh astra_well once the shared slot is free.
# ./run.sh scene 01
# ./run.sh look test_01 '"frame":109,"width":768,"samples":6'
# ./run.sh look look_01 '"frame":1'
set -eo pipefail
cd "${0:A:h}"
ROOT=${PWD:h:h}
session=astra_well
out="$1_$2.json"
ba --session "$session" script - --root "$PWD" --module_paths "$PWD:$ROOT/lib" \
  --max_array_length 24000000 --max_heap_mb 2000 --timeout_ms 1000000 \
  --params "{\"root\":\"$ROOT\",\"dir\":\"$PWD\",\"id\":\"$2\"${3:+,$3}}" \
  < "$1.js" > "$out" 2>&1 || { tail -c 2200 "$out"; exit 1; }
python3 - "$out" <<'PY'
import json,sys
j=json.load(open(sys.argv[1]))
print(j.get('result'),str(j.get('warnings'))[:440],str(j.get('problems'))[:320],j.get('summary',{}).get('elapsed_ms'))
PY
