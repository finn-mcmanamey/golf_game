#!/bin/bash
# usage: mk6b.sh name [w h] [query] -> renders scenes/06b_name.html to /tmp/r6b/06b_name.png
n=$1; w=${2:-1600}; h=${3:-900}; q=${4:-}
cd /home/user/render && mkdir -p /tmp/r6b && node render.mjs "scenes/06b_$n.html$q" /tmp/r6b/06b_$n${5:-}.png $w $h
