#!/bin/zsh
# sh warden2.sh a 01 bust [save] [bust|all|reuse]
set -eo pipefail
cd /Users/texoport/.t3/projects/bskyweek/deepsea
P=/private/tmp/astra_warden_$1.ply
if [ "$5" != reuse ]; then AUDIT=1 node lib/warden2.mjs "$1" "$P" "${5:-all}"; fi
args=$(node -e 'const [kind,number,view,save,ply]=process.argv.slice(1),root=process.cwd();console.log(JSON.stringify({root,kind,ply,view,save:save==="save",still:root+"/renders/warden2_clay_"+number+".png"}))' "$1" "$2" "$3" "$4" "$P")
ba --session astra_warden script - --root /private/tmp --module_paths "$PWD/lib" --max_array_length 60000000 --max_heap_mb 3200 --timeout_ms 1200000 --params "$args" <lib/warden2_build.js
