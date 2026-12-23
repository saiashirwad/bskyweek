#!/bin/zsh
set -e
./start.sh
trap './give.sh' EXIT
SECONDS=0
for shot in 3 4;do
 ./run.sh profile "$shot" "\"shot\":$shot"
 if [[ $shot -eq 3 ]];then tests=(warm:216 ref:217 ref:337 ref:121 noMods:122 noShadows:123 noTown:124 noLights:125 simple:126 simple:127 noSkin:128)
 else tests=(warm:120 ref:121 noMods:122 noShadows:123 noTown:124 noLights:125 simple:126 simple:127 noSkin:128);fi
 for t in "${tests[@]}";do
  [[ $SECONDS -gt 214 ]] && exit 0
  mode=${t%:*}; f=${t#*:}
  ./run.sh bench "$shot-$t" "\"shot\":$shot,\"frame\":$f,\"mode\":\"$mode\"" | tail -c 340
 done
done
