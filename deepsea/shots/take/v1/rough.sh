#!/bin/zsh
# ./rough.sh all 01       Single low-priority session, then a 12 fps dissolve.
# ./rough.sh test 02 well  Only the short list of review frames on the well.
# ./rough.sh render 02     Resume the same numbered rough after inspection.
# ./rough.sh join 02       Edit only. ./rough.sh check requires no Blender.
set -euo pipefail
cd "${0:A:h}"
ROOT=${PWD:h:h}
MODE=${1:-check}
ID=${2:-01}
ONLY=${3:-all}
OUT="$PWD/rough_$ID"
SESSION=astra_well
run_script(){
  local log="$OUT/$1_$2.json"
  ba --session "$SESSION" script - --root "$PWD" --module_paths "$PWD:$ROOT/lib" \
    --max_array_length 25000000 --max_heap_mb 1900 --timeout_ms 7200000 \
    --params "$3" < "$1.js" > "$log" 2>&1 || { tail -c 1600 "$log"; return 1; }
  python3 - "$log" <<'PY'
import json,sys
data=json.load(open(sys.argv[1]))
if data.get('error'):raise SystemExit(data['error'])
from pathlib import Path
result=data.get('result') or {}
print(sys.argv[1],str(result)[:500])
if result.get('slowest',0)>3000:
    Path(sys.argv[1]).with_name('reduce_samples').touch()
PY
}
stop_session(){
  ba --session "$SESSION" session.shutdown >/dev/null
}
render_part(){
  local name=$1 source=$2 script=$3 first=$4 last=$5 offset=$6 looks=$7 extra=''
  [[ "$ONLY" == all || "$ONLY" == "$name" || ( "$ONLY" == inner && ( "$name" == well || "$name" == face ) ) || ( "$ONLY" == first && "$name" != animal ) ]] || return 0
  mkdir -p "$OUT/$name"
  local samples=${SAMPLES:-5}
  if [[ -e "$OUT/reduce_samples" ]]; then samples=3; fi
  ba --session "$SESSION" session.open --path "$source" >/dev/null
  run_script "$script" prep "{\"root\":\"$ROOT\",\"dir\":\"$OUT\"}"
  if [[ "$MODE" == test ]]; then extra=",\"frames\":[$looks]"; fi
  run_script frames "$name" "{\"dir\":\"$OUT/$name\",\"from\":$first,\"to\":$last,\"offset\":$offset,\"samples\":$samples$extra}"
}
case "$MODE" in
  check)
    for script in take rig apron water; do node --check "$script.js"; done
    # Baku wraps the body of its entry scripts in an async function.
    for script in avenue well face wide frames; do
      { grep '^import ' "$script.js" || true; echo 'async function main(){'; grep -v '^import ' "$script.js"; echo '}'; } | node --input-type=module --check
    done
    node survey.mjs
    python3 join.py --check
    exit 0 ;;
  test|render|all)
    mkdir -p "$OUT"
    # Allow two low-priority sessions including our own.
    if ! ba daemon list | python3 -c 'import json,sys; sys.exit(sum(s["session_id"]!="astra_well" for s in json.load(sys.stdin)["sessions"])>=2)'; then
      echo 'Both Blender slots are in use.' >&2; exit 1
    fi
    trap 'stop_session || true' EXIT
    "$ROOT/edit/low.sh" "$SESSION"
    render_part avenue "$ROOT/concepts/avenue_video.blend" avenue 217 325 0 313,325
    render_part well "$ROOT/shots/well/scene.blend" well 793 997 732 805,985
    render_part face "$ROOT/shots/sleeper/scene.blend" face 973 1045 936 985
    render_part animal "$PWD/${ANIMAL:-animal}.blend" wide 301 817 0 805
    stop_session
    trap - EXIT
    if [[ "$MODE" == test && "$ONLY" == all ]]; then python3 -B pairs.py "$OUT"; fi
    [[ "$MODE" == all ]] || exit 0 ;;
  join) ;;
  *) echo 'Use check, test, render, join or all.' >&2; exit 1 ;;
esac
nice -n 15 python3 join.py "$OUT"
ffprobe -v error -show_entries format=duration:stream=width,height,nb_frames,r_frame_rate -of compact "$OUT/take.mp4"
