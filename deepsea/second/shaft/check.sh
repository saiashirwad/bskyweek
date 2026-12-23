#!/bin/zsh
set -e
cd "${0:A:h}"
for script in "$@"; do
 { grep '^import ' "$script.js" || true; echo 'async function main(){'; grep -v '^import ' "$script.js"; echo '}'; } | ../../edit/quiet.sh node --input-type=module --check
done
../../edit/quiet.sh node --check stage.js
