#!/bin/zsh
set -eu
cd "${0:A:h}"
q=../../edit/quiet.sh
"$q" python3 -B draw_in.py
"$q" node held.mjs a held_far.ply far
"$q" node held.mjs a held_near.ply all
