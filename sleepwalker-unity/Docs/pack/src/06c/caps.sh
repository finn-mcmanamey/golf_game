#!/bin/bash
# render all six capsules in parallel at their real sizes
cd /home/user/render/work06c
for c in ${@:-header small main vertical library hero headerB smallB}; do case $c in header|headerB) s="920 430";; small|smallB) s="462 174";; main) s="1232 706";; vertical) s="748 896";; library) s="600 900";; hero) s="1920 620";; esac; ./rend.sh capsule $s "?c=$c" cap_$c >/dev/null 2>&1 & done; wait
