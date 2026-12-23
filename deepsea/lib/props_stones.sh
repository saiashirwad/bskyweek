#!/bin/zsh
set -eo pipefail
cd /Users/texoport/.t3/projects/bskyweek/deepsea
cat lib/props_relics.js lib/props_relic_run.js | ba --session astra_props script - --module_paths "$PWD/lib" --max_array_length 60000000 --max_heap_mb 3800 --timeout_ms 1200000 --params "{\"root\":\"$PWD\",\"still\":\"$PWD/renders/props_relics_$1.png\",$2}" > "renders/props_relics_$1.json"
node -e "console.log(JSON.stringify(require('./renders/props_relics_$1.json').result))"
