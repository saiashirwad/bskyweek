#!/bin/zsh
set -eu
cd "${0:A:h}"
ROOT=${PWD:h:h}
ba --session astra_well script - --root "${PWD:h}" --module_paths "$PWD:$PWD/../person:$PWD/../after:$ROOT/lib" --max_array_length 32000000 --max_heap_mb 2600 --timeout_ms 660000 --params "{\"root\":\"$ROOT\",\"dir\":\"$PWD\",\"id\":\"$2\"${3:+,$3}}" < "$1.js" > "$1_$2.json" 2>&1 || { tail -c 1400 "$1_$2.json"; exit 1; }
tail -c 550 "$1_$2.json"
