#!/bin/zsh
set -eu
cd "${0:A:h}/../.."
dir="$PWD/second/person"
tag="$2"
group=false
[[ "$1" == group ]] && group=true
job="$1"
[[ $group == true ]] && job=studio
out="$dir/${1}_$tag.json"
ba --session astra_well script - --root "$dir" --module_paths "$dir:$PWD/lib" --max_array_length 24000000 --max_heap_mb 1800 --timeout_ms 600000 --params "{\"root\":\"$PWD\",\"dir\":\"$dir\",\"id\":\"$tag\",\"group\":$group}" < "$dir/$job.js" > "$out" || { tail -c 2000 "$out";exit 1; }
head -c 600 "$out";echo
