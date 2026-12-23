#!/bin/zsh
# BA_SESSION=astra_carrier ./final.sh 1 2     # slot 1
# BA_SESSION=astra_well ./final.sh 5          # slot 2
set -euo pipefail
cd "${0:A:h}"
exec ../edit/quiet.sh python3 -B -u render.py "$@"
