#!/bin/zsh
# usage: low.sh <session>
# Starts a Baku session if it is not running and sets its priority. While edit/NIGHT exists the client is asleep and Blender may
# use the whole Mac. Otherwise it only gets what every other app leaves over.
# The setting belongs to the process, so run this again after a restart.
set -eo pipefail
ba --session "$1" session.info > /dev/null
PID=$(ba daemon list | python3 -c "import json,sys; print(next(s['pid'] for s in json.load(sys.stdin)['sessions'] if s['session_id']==sys.argv[1]))" "$1")
if [[ -f ${0:A:h}/NIGHT ]]; then
  taskpolicy -B -p "$PID"
  echo "$1 (pid $PID) runs at night speed"
else
  renice -n 15 -p "$PID" > /dev/null 2>&1 || true
  taskpolicy -b -p "$PID"
  echo "$1 (pid $PID) runs at low priority"
fi
