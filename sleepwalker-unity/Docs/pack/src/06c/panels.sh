#!/bin/bash
# render storyboard panels (800x450) and/or screens (1600x900), 4 at a time
cd /home/user/render/work06c
run(){ if [[ $1 == s* ]]; then ./rend.sh shots 1600 900 "?s=$1" sh_$1; else ./rend.sh shots 800 450 "?s=$1" sh_$1; fi; }
n=0; for s in "$@"; do run $s 2>&1 | grep -v wrote & n=$((n+1)); if (( n % 4 == 0 )); then wait; fi; done; wait
