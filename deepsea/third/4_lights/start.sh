#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
python3 -B ../slots.py take astra_carrier
../../edit/low.sh astra_carrier || { python3 -B ../slots.py give astra_carrier; exit 1; }
