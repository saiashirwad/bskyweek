#!/bin/zsh
# After picture approval, use separate invocations for the two lanes.
# ./final.sh animal
# ./final.sh avenue well
# Any individual set can be resumed, e.g. ./final.sh well
set -euo pipefail
cd "${0:A:h}"
exec python3 -B -u final_render.py "$@"
