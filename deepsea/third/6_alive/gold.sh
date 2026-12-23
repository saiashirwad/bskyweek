#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
ba --session astra_carrier script - --root "$PWD" --module_paths "$PWD:$PWD/../../lib" --timeout_ms 240000 --params "{\"dir\":\"$PWD\",\"id\":\"$2\"${3:+,$3}}" < "$1.js" > "$1_$2.json" 2>&1 || { tail -c 1400 "$1_$2.json"; exit 1; }
tail -c 750 "$1_$2.json"
