#!/bin/zsh
set -euo pipefail
cd "${0:A:h}/.."
name=astra_gate
base="${PWD:h:h}"
kind=$1
id=$2
extra=${3:-}
runner(){
 local src=$1 log="$PWD/near/$2.json"
 ba --session "$name" script - --root "$PWD" --module_paths "$PWD:$base/lib" --max_array_length 25000000 --max_heap_mb 1900 --timeout_ms 360000 --params "{\"root\":\"$base\",\"dir\":\"$PWD/near\",\"id\":\"$id\",\"kind\":\"$kind\"${extra:+,$extra}}" < "$src.js" > "$log" || { tail -c 1300 "$log"; return 1; }
 python3 - "$log" <<'PY'
import sys,json
d=json.load(open(sys.argv[1]))
print(str(d.get('result') or d.get('error'))[:1100], str(d.get('warnings',[]))[:150])
sys.exit(1 if d.get('error') else 0)
PY
}
case "$kind" in
 avenue|prior)
  ba --session "$name" session.open --path "$base/concepts/avenue_video.blend" >/dev/null
  if [[ "$kind" = "prior" ]]; then runner pull/avenue_before prior_$id; else runner avenue avenue_$id; fi;;
 city|before)
  ba --session "$name" session.open --path "$PWD/pull/animal_before.blend" >/dev/null
  runner wide camera_${kind}_$id
  if [[ "$kind" = "city" ]]; then runner near/apply city_$id; fi;;
 more) ;;
 *) exit 2;;
esac
runner near/review frames_${kind}_$id
