#!/bin/zsh
# usage: run.sh <session> <script.js> [params as JSON]
# The script can import from lib/ and from its own folder. params.root is always this folder.
ROOT=${0:A:h}
PARAMS=$(python3 -c 'import json,sys; d=json.loads(sys.argv[2] or "{}"); d["root"]=sys.argv[1]; print(json.dumps(d))' "$ROOT" "$3")
ba --session "$1" script - --module_paths "$ROOT/lib:${2:A:h}" --max_array_length 60000000 --max_heap_mb 4000 --timeout_ms 3000000 --params "$PARAMS" < "$2"
