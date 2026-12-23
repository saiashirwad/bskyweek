#!/bin/zsh
# Call only in the reserved astra_sleeper session.
set -eu
cd "${0:A:h:h}"
id=${1:?pass id}
if [[ ! -s pull/check_before.json ]]; then
 ./eye.sh pull/check before '"original":true' > pull/check_before.log || { tail -c 850 pull/check_before.log; exit 1; }
fi
./eye.sh near_city "$id" '"save":true'
./eye.sh pull/check after > pull/check_after.log || { tail -c 850 pull/check_after.log; exit 1; }
../../edit/quiet.sh python3 -B pull/validate.py
./eye.sh pull/pics "$id" '"width":1280,"samples":12,"frames":[391,415,440,467,451,483,505]'
