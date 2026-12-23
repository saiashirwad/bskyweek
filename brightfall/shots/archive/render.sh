#!/bin/zsh
set -eo pipefail
../../run.sh bf_archive look.js "$1" | python3 -c 'import json,sys;a=json.load(sys.stdin);print(str(a.get("result",a))[:1300],a.get("warnings"),a.get("problems"),a.get("summary"))'
