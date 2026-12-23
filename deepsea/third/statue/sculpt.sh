#!/bin/zsh
set -eu
cd "${0:A:h}"
q=../../edit/quiet.sh
"$q" python3 -B make_source.py
"$q" node keeper.mjs a far.ply far
"$q" node keeper.mjs a near.ply all
