#!/bin/zsh
# The client is awake: ends night speed and moves every running session back behind all other apps.
rm -f "${0:A:h}/NIGHT"
for S in $(ba daemon list | python3 -c "import json,sys; print(' '.join(s['session_id'] for s in json.load(sys.stdin)['sessions']))"); do "${0:A:h}/low.sh" "$S"; done
