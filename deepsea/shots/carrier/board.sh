#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
idx=$1
shift
for fr in "$@"; do
  ./run.sh view "${idx}" "\"frame\":$fr,\"w\":${WIDTH:-800},\"samples\":${SAMPLES:-5}"
  idx=$((idx+1))
done
