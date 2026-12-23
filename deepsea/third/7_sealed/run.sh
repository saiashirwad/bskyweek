#!/bin/zsh
set -euo pipefail
here="${0:A:h}"
src=$1 id=$2
root="${here:h:h}"
ba --session astra_sleeper script - --root "$PWD" --module_paths "$PWD:$here:$root/lib" --max_array_length 26000000 --max_heap_mb 2600 --timeout_ms 540000 --params "{\"root\":\"$root\",\"dir\":\"$PWD\",\"id\":\"$id\"${3:+,$3}}" < "$src.js" > "${src}_$id.json" 2>&1 || { tail -c 1800 "${src}_$id.json"; exit 1; }
"$root/edit/quiet.sh" python3 -B - "${src}_$id.json" <<'PY'
import sys,json
j=json.load(open(sys.argv[1]))
print(str(j.get('result'))[:800],str(j.get('error') or '')[:700],j.get('summary',{}).get('elapsed_ms'))
if j.get('error'):raise SystemExit(1)
PY
