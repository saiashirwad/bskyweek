#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
root=${PWD:h:h}
ba --session astra_sleeper script - --module_paths "$root/lib:$PWD" --root "$root" --max_array_length 60000000 --max_heap_mb 2500 --timeout_ms 1200000 --params "{\"root\":\"$root\",\"dir\":\"$PWD\"${2:+,$2}}" < "$1" > "${3:-log}.json" 2>&1 || { tail -c 2200 "${3:-log}.json"; exit 1; }
node -e "let d=require('./${3:-log}.json'); console.log(JSON.stringify(d.result).slice(0,3600),JSON.stringify(d.warnings)?.slice(0,300), d.problems)"
