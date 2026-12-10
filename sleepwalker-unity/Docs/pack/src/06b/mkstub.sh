#!/bin/bash
# mkstub.sh name -> writes 06b_name.html that loads 06b_name.js (cache-busted)
cat > /home/user/render/scenes/06b_$1.html <<H
<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"/render/node_modules/three/build/three.module.js","three/addons/":"/render/node_modules/three/examples/jsm/"}}</script></head><body>
<script type="module">import('./06b_$1.js?v=' + Date.now());</script></body></html>
H
