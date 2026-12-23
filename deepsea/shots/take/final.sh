#!/bin/zsh
# BA_SESSION=astra_carrier ./final.sh animal 817 1225  # slot 1
# BA_SESSION=astra_well ./final.sh avenue animal 391 816 well  # slot 2
# Request a slot with ./slot.sh take 2 artist-name. After the queue
# closes its daemon, use your own session, close it, then ./slot.sh give 2 artist-name.
# ./final.sh  # all three sets in one session
set -euo pipefail
cd "${0:A:h}"
exec ../../edit/quiet.sh python3 -B -u final_render.py "$@"
