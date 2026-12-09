#!/bin/bash
# stub.sh name -> scenes/06c_name.html loading 06c_name.js (query string passed through to the module via location.search)
cat > /home/user/render/scenes/06c_$1.html <<H
<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"/render/node_modules/three/build/three.module.js","three/addons/":"/render/node_modules/three/examples/jsm/"}}</script></head><body>
<script type="module">import('./06c_$1.js?v=' + Date.now());</script></body></html>
H
