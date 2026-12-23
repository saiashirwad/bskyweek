#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
ba --session astra_carrier session.shutdown
python3 -B ../slots.py give astra_carrier
