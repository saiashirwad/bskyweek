#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
ROOT=${PWD:h:h}
script="$1"; [[ "$1" == climb ]] && script="../3_city/climb"; [[ "$1" == ridge ]] && script="../2_mountain/ridge"
[[ "$1" == wave ]] && script="../6_alive/wave"
ba --session astra_carrier script - --root "$PWD" --module_paths "$PWD:$PWD/../2_mountain:$PWD/../3_city:$ROOT/lib:$ROOT/shots/take:$ROOT/shots/carrier" --max_array_length 40000000 --max_heap_mb 3110 --timeout_ms 460000 --params "{\"root\":\"$ROOT\",\"dir\":\"$PWD\",\"id\":\"$2\"${3:+,$3}}" < "$script.js" > "$1_$2.json" 2>&1 || { tail -c 1600 "$1_$2.json"; exit 1; }
tail -c 960 "$1_$2.json"
