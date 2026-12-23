#!/bin/zsh
set -eo pipefail
cd "${0:A:h}/../.."
dir="$PWD/third/$1"
out="$dir/$3.json"
extra=${4:-}
src="$dir/$2.js"
[[ -f $src ]] || src="$PWD/third/lib/$2.js"
ba --session astra_gate script - --root "$PWD/third" --module_paths "$dir:$PWD/third/lib:$PWD/lib:$PWD/shots/take" --timeout_ms 420000 --max_array_length 30000000 --max_heap_mb 2250 --params "{\"root\":\"$PWD\",\"dir\":\"$dir\",\"shot\":${1%%_*},\"id\":\"$3\"${extra:+,$extra}}" < "$src" > "$out" || { tail -c 2000 "$out"; exit 1; }
edit/quiet.sh python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); print(str(d.get("result") or d.get("error"))[:1800],str(d.get("warnings",[]))[:400],str(d.get("problems",[]))[:400]); sys.exit(1 if d.get("error") else 0)' "$out"
