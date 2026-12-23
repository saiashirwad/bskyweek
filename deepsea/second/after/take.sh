#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
../../shots/take/slot.sh take 1 after
