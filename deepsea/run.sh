#!/bin/zsh
# usage: run.sh <session> <script.js> <still name> [extra json fields]
ROOT=/Users/texoport/.t3/projects/bskyweek/deepsea
OUT=$ROOT/renders/$3.json
ba --session $1 script - --module_paths $ROOT/lib --max_array_length 60000000 --max_heap_mb 6000 --timeout_ms 1500000 --params "{\"root\":\"$ROOT\",\"still\":\"$ROOT/renders/$3.png\"${4:+,$4}}" < $ROOT/$2 > $OUT 2>&1
python3 - "$OUT" <<'PY'
import json,sys
t=open(sys.argv[1]).read()
try:
    d=json.loads(t); r=d.get('result') or d.get('error') or d
    print(json.dumps(r)[:1500], 'ms', d.get('summary',{}).get('elapsed_ms'))
except Exception: print('RAW', t[-1500:])
PY
