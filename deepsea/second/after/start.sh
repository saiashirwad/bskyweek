#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
[[ "$(<../../edit/WANT_SLOT_1)" == after ]]
../../edit/quiet.sh python3 -B ../../shots/take/exclusive.py astra_carrier
