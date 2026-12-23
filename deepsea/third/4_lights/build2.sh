#!/bin/zsh
set -e
./run.sh ridge "$1"
./run.sh mountain_light "$1"
./run.sh arrival "$1"
./run.sh still "$1" '"shot":2,"frames":[25,157,193,264]'
