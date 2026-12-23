#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
./render.sh '{"sec":3,"out":"look_09","percent":100,"samples":36,"save":"archive_03s","power":0.78,"bloom":0.44}'
./render.sh '{"sec":5,"out":"look_10","eye":[0.057,-1.125,3.147],"rot":[1.652,0,0.051],"lens":24,"samples":48,"percent":100,"save":"archive_05s","power":0.86}'
./render.sh '{"sec":10,"out":"look_11","percent":100,"samples":40,"save":"archive_10s","eye":[8.5,-24,1.35],"rot":[1.572,0,0.14],"lens":28,"power":2.67,"radius":146,"lit":37,"bloom":0.26}'
