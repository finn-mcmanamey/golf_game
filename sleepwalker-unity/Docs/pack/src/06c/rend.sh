#!/bin/bash
# rend.sh name w h [query] [outname] -> /home/user/render/work06c/out/<outname or name>.png
mkdir -p /home/user/render/work06c/out; cd /home/user/render && node render.mjs "scenes/06c_$1.html$4" /home/user/render/work06c/out/${5:-$1}.png $2 $3
