#!/bin/zsh
# ./rough.sh out 02        Render only the way out and assemble out.mp4.
# ./rough.sh all 02        Complete all three sets and assemble take.mp4.
# ./rough.sh render 02 plunge  Render shaft first, then the rest of the descent.
# ./rough.sh test 02 well  Only the short list of review frames on the well.
# ./rough.sh render 02     Resume the same numbered rough after inspection.
# ./rough.sh join 02       Edit only. ./rough.sh check requires no Blender.
set -euo pipefail
cd "${0:A:h}"
ROOT=${PWD:h:h}
MODE=${1:-check}
ID=${2:-02}
ONLY=${3:-all}
OUT="$PWD/rough_$ID"
SESSION=astra_well
run_script(){
  local log="$OUT/$1_$2.json"
  ba --session "$SESSION" script - --root "$PWD" --module_paths "$PWD:$ROOT/lib" \
    --max_array_length 25000000 --max_heap_mb 1900 --timeout_ms 7200000 \
    --params "$3" < "$1.js" > "$log" 2>&1 || { tail -c 1600 "$log"; return 1; }
  "$ROOT/edit/quiet.sh" python3 - "$log" <<'PY'
import json,sys
data=json.load(open(sys.argv[1]))
if data.get('error'):raise SystemExit(data['error'])
result=data.get('result') or {}
print(sys.argv[1],str(result)[:500])

PY
}
stop_session(){
  ba --session "$SESSION" session.shutdown >/dev/null
}
render_part(){
  local name=$1 source=$2 script=$3 first=$4 last=$5 offset=$6 looks=$7 extra=''
  [[ "$ONLY" == all || "$ONLY" == "$name" || ( "$ONLY" == plunge && "$name" != avenue ) ]] || return 0
  if [[ "$MODE" == out && "$name" == well ]]; then return 0; fi
  if [[ "$MODE" == out && "$name" == animal ]]; then last=961; looks=829,415,961,563,709; fi
  if [[ "$ONLY" == plunge && "$name" == animal ]]; then first=963; fi
  mkdir -p "$OUT/$name"
  local samples=${SAMPLES:-8}

  ba --session "$SESSION" session.open --path "$source" >/dev/null
  run_script "$script" prep "{\"root\":\"$ROOT\",\"dir\":\"$OUT\"}"
  if [[ "$MODE" == out || "$ONLY" == plunge ]]; then
    run_script frames "${name}_looks" "{\"dir\":\"$OUT/$name\",\"from\":$first,\"to\":$last,\"offset\":$offset,\"samples\":$samples,\"frames\":[$looks]}"
  fi
  if [[ "$MODE" == test ]]; then extra=",\"frames\":[$looks]"; fi
  run_script frames "$name" "{\"dir\":\"$OUT/$name\",\"from\":$first,\"to\":$last,\"offset\":$offset,\"samples\":$samples$extra}"
}
case "$MODE" in
  check)
    for script in take rig apron water lamplight pace sediment; do "$ROOT/edit/quiet.sh" node --check "$script.js"; done
    # Baku wraps the body of its entry scripts in an async function.
    for script in opening avenue well wide frames; do
      { grep '^import ' "$script.js" || true; echo 'async function main(){'; grep -v '^import ' "$script.js"; echo '}'; } | "$ROOT/edit/quiet.sh" node --input-type=module --check
    done
    "$ROOT/edit/quiet.sh" node survey.mjs
    "$ROOT/edit/quiet.sh" python3 join.py --check
    exit 0 ;;
  test|render|all|out)
    mkdir -p "$OUT"
    "$ROOT/edit/quiet.sh" python3 -B exclusive.py "$SESSION"
    trap 'stop_session || true' EXIT
    render_part well "$PWD/shaft.blend" well 1201 1645 0 1213,1201,1225,1273,1321,1357,1417,1513,1585,1645
    if [[ "$MODE" != out ]]; then render_part avenue "$ROOT/concepts/avenue_video.blend" opening 1 216 0 120,164,200; fi
    render_part avenue "$ROOT/concepts/avenue_video.blend" avenue 217 439 0 415,217,315
    render_part animal "$PWD/animal_alien.blend" wide 391 1225 0 1213,1201,1225,1057,1135
    stop_session
    trap - EXIT
    if [[ "$MODE" == test && "$ONLY" == all ]]; then "$ROOT/edit/quiet.sh" python3 -B pairs.py "$OUT"; fi
    [[ "$MODE" == all || ( "$MODE" == out && "$ONLY" == all ) ]] || exit 0 ;;
  join|join-out) ;;
  *) echo 'Use check, test, render, out, join-out, join or all.' >&2; exit 1 ;;
esac
if [[ "$MODE" == out || "$MODE" == join-out ]]; then
  target=out.mp4
  "$ROOT/edit/quiet.sh" python3 -B join.py "$OUT" --out
else
  target=take.mp4
  "$ROOT/edit/quiet.sh" python3 -B join.py "$OUT"
fi
"$ROOT/edit/quiet.sh" ffprobe -v error -show_entries format=duration:stream=width,height,nb_frames,r_frame_rate -of compact "$OUT/$target"
