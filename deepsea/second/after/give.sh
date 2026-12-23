#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
[[ "$(<../../edit/WANT_SLOT_1)" == after ]]
ba --session astra_carrier session.shutdown
../../shots/take/slot.sh give 1 after
