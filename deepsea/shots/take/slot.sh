#!/bin/zsh
# Reserve only the named slot. Wait for the render daemon to close
# before starting work. Close your daemon before returning the slot.
set -euo pipefail
if [[ $# != 3 || ( $1 != take && $1 != give ) || ( $2 != 1 && $2 != 2 ) || -z $3 ]]; then
  echo 'usage: ./slot.sh take|give 1|2 artist-name' >&2
  exit 2
fi
cd "${0:A:h}/../../edit"
request="WANT_SLOT_$2"
if [[ $1 == take ]]; then
  if (set -C; print -r -- "$3" > "$request"); then
    echo "Requested slot $2. Wait for the render daemon to close."
    exit 0
  fi
  echo "Cannot claim slot $2. Check $request." >&2
  exit 1
fi
if [[ ! -f $request || "$(<"$request")" != "$3" ]]; then
  echo "No request from $3 for slot $2." >&2
  exit 1
fi
rm -- "$request"
