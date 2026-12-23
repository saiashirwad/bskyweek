#!/bin/zsh
set -eu
cd "${0:A:h}"
q=../../edit/quiet.sh
"$q" python3 -B head.py
"$q" node head.mjs a head_far.ply far
"$q" node head.mjs a head_near.ply all
