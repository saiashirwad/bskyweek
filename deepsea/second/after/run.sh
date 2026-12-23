#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
ROOT=${PWD:h:h}
ba --session astra_carrier script - --root "$PWD" --module_paths "$PWD:$PWD/../road:$ROOT/lib:$ROOT/shots/take" --max_array_length 35000000 --max_heap_mb 2800 --timeout_ms 600000 --params "{\"root\":\"$ROOT\",\"dir\":\"$PWD\",\"id\":\"$2\"${3:+,$3}}" < "$1.js" > "$1_$2.json" 2>&1 || { tail -c 1800 "$1_$2.json"; exit 1; }
tail -c 850 "$1_$2.json"
