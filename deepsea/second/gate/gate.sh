#!/bin/zsh
set -eo pipefail
cd "${0:A:h}/../.."
dir="$PWD/second/gate"
out="$dir/$2.json"
extra=${3:-}
ba --session astra_gate script - --root "$dir" --module_paths "$dir:$PWD/lib:$PWD/second/person" --max_array_length 24000000 --max_heap_mb 1800 --params "{\"root\":\"$PWD\",\"dir\":\"$dir\",\"id\":\"$2\"${extra:+,$extra}}" < "$dir/$1.js" > "$out" || { tail -c 2000 "$out"; exit 1; }
python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); print(str(d.get("result") or d.get("error"))[:2000],str(d.get("warnings",[]))[:450],str(d.get("problems",[]))[:400]); sys.exit(1 if d.get("error") else 0)' "$out"
