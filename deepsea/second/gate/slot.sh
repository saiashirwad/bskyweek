#!/bin/zsh
# From any directory. 'claim' yields after creating the request.
# 'start' takes the common startup lock and calls edit/low.sh if the slot is clear.
set -euo pipefail
cd "${0:A:h}/../.."
name=astra_gate
case "$1" in
 claim) shots/take/slot.sh take 2 "$name";;
 start)
  [[ -f edit/WANT_SLOT_2 && "$(<edit/WANT_SLOT_2)" = "$name" ]] || exit 1
  python3 -B shots/take/exclusive.py "$name";;
 release)
  [[ -f edit/WANT_SLOT_2 && "$(<edit/WANT_SLOT_2)" = "$name" ]] || exit 1
  ba --session "$name" session.shutdown
  shots/take/slot.sh give 2 "$name";;
 *) echo "Usage: ./slot.sh claim|start|release" >&2; exit 1;;
esac
