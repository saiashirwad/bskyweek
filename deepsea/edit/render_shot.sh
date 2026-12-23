#!/bin/zsh
# usage: render_shot.sh <shot> <scene.blend> <from> <to> <step> [samples] [setup.js]
# Final frames of one shot at low priority, into shots/<shot>/final. Frames that exist are skipped, so a run with
# step 2 gives a first cut and a later run with step 1 fills in the rest. setup.js runs on the scene before rendering.
# The Blender session is always closed at the end, also after an error.
set -eo pipefail
cd "${0:A:h}/.."
R=$PWD; OUT=$R/shots/$1/final; S=final
mkdir -p "$OUT"
trap 'ba --session $S session.shutdown > /dev/null 2>&1 || true' EXIT
edit/low.sh $S
ba --session $S session.open --path "${2:A}" > /dev/null
if [ -n "${7:-}" ]; then ba --session $S script - --module_paths "$R/lib" --params "{\"root\":\"$R\"}" < "$7" > /dev/null; fi
ba --session $S script - --root "$R" --timeout_ms 14400000 --params "{\"dir\":\"$OUT\",\"from\":$3,\"to\":$4,\"step\":$5,\"samples\":${6:-16}}" < edit/frames.js | python3 -c "import json,sys; d=json.load(sys.stdin); print(json.dumps(d.get('result') or d.get('error') or d)[:600])"
echo "$1: $(ls "$OUT" | wc -l | tr -d ' ') frames"
