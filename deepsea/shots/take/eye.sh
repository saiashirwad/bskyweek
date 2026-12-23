#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
ROOT=${PWD:h:h}
ba --session astra_sleeper script - --root "$PWD" --module_paths "$PWD:$ROOT/lib:$PWD/../carrier:$PWD/../well" --max_array_length 35000000 --max_heap_mb 3200 --timeout_ms 1200000 --params "{\"root\":\"$ROOT\",\"dir\":\"${EYE_DIR:-$PWD}\",\"id\":\"$2\"${3:+,$3}}" < "$1.js" > "$1_$2.json" 2>&1 || { tail -c 1800 "$1_$2.json"; exit 1; }
"$ROOT/edit/quiet.sh" python3 - "$1_$2.json" <<'PY'
import json,sys
j=json.load(open(sys.argv[1]))
print(j.get('result'),str(j.get('warnings'))[:500],str(j.get('problems'))[:300],j.get('summary',{}).get('elapsed_ms'))
PY
