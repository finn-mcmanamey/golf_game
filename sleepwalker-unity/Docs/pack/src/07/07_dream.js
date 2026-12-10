// SLEEPWALKER 07: the real-to-dream material patch ("the Undertow front").
// One shared uniform block drives every surface in the room. A world-space front expands from the Sleeper's head;
// behind it the room is "drowned": walls stretch and lean, wallpaper ink glows, caustic light crawls over every surface,
// and a bright meniscus line marks the edge. In Godot this is a global shader uniform + one shader include
// (see 07_graphics_and_rendering_foundation.md, section 3.1).
import * as THREE from 'three';
import { NOISE_GLSL } from './07_lib.js';

export const DREAM = {
  uFront: { value: new THREE.Vector3() }, uRadius: { value: -5 }, uTime: { value: 0 }, uEdge: { value: 0.22 },
  uStretch: { value: 1.0 }, uInk: { value: new THREE.Color(0.25, 1.4, 1.5) }, uTint: { value: new THREE.Color(0.38, 0.62, 0.72) },
  uCaustic: { value: new THREE.Color(0.35, 0.95, 1.1) }, uWallCaustic: { value: 0.55 }, uLine: { value: new THREE.Color(2.4, 3.6, 3.6) },
};

const COMMON = /* glsl */`
${NOISE_GLSL}
uniform vec3 uFront; uniform float uRadius; uniform float uTime; uniform float uEdge; uniform float uStretch;
uniform vec3 uInk; uniform vec3 uTint; uniform float uWallCaustic; uniform vec3 uCaustic; uniform vec3 uLine;
varying vec3 vDreamW;
// signed distance to the front: negative = already dream. Noise makes the edge ragged, like damp spreading.
float dreamSD(vec3 w){ return length(w - uFront) + (fbm3(w*1.7 + vec3(0.0, uTime*0.1, 0.0)) - 0.5)*0.9 - uRadius; }
`;

const VORONOI = /* glsl */`
vec2 vor(vec2 p, float t){ vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
  for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++){ vec2 g = vec2(x,y); vec2 o = vec2(h12(i+g), h12(i+g+17.3));
    o = 0.5 + 0.42*sin(t + 6.2831*o); float d = length(g + o - f); if (d < d1){ d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
  return vec2(d1, d2); }
// caustic web: thin bright lines where neighbouring cells meet, two drifting layers multiplied
float caustic(vec2 p, float t){ vec2 a = vor(p, t), b = vor(p*1.37 + 4.1, t*1.3 + 2.0);
  float ca = 1.0 - smoothstep(0.0, 0.07, a.y - a.x), cb = 1.0 - smoothstep(0.0, 0.09, b.y - b.x);
  return ca*ca*0.6 + cb*cb*0.4 + ca*cb*2.0; }
`;

export function patchDream(mat, opts = {}) {
  const inkFromMap = !!opts.inkFromMap;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, DREAM);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${COMMON}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 w0 = (modelMatrix * vec4(transformed, 1.0)).xyz;
        float dA = 1.0 - smoothstep(-0.6, 0.6, dreamSD(w0));
        // drowned room: the ceiling recedes upward, walls lean out at the top and sway like weed
        vec3 off = vec3(0.0);
        off.y += dA * uStretch * pow(max(w0.y, 0.0)/2.7, 2.0) * 1.6;
        off.xz += dA * uStretch * (w0.y/2.7) * vec2(sin(w0.y*1.3 + w0.z*0.8 + uTime*0.6), cos(w0.y*1.1 + w0.x*0.9 + uTime*0.5)) * 0.22;
        off.xz += dA * uStretch * normalize(w0.xz + 1e-3) * pow(max(w0.y,0.0)/2.7, 2.0) * 0.5;
        transformed += inverse(mat3(modelMatrix)) * off;
        vDreamW = w0;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${COMMON}\n${VORONOI}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        float dsd = dreamSD(vDreamW);
        float dA = 1.0 - smoothstep(-0.12, 0.12, dsd);
        float lumA = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        // drowned palette: keep value, pull hue to green-teal, wet-darken
        diffuseColor.rgb = mix(diffuseColor.rgb, lumA * uTint * 1.25, dA * 0.85);
        float inkMask = ${inkFromMap ? 'smoothstep(0.17, 0.09, lumA)' : '0.0'};`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.22, dA * 0.8);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 wN = inverseTransformDirection(normal, viewMatrix);
        vec2 cp = abs(wN.y) > 0.6 ? vDreamW.xz : vec2(vDreamW.x + vDreamW.z, vDreamW.y);
        float fm = fbm2(cp * 0.6 + uTime*0.05); float cst = caustic(cp * 3.1, uTime * 0.9) * smoothstep(0.32, 0.72, fm) * 1.8 * (wN.y > 0.6 ? 1.0 : (wN.y < -0.6 ? 0.15 : uWallCaustic));
        totalEmissiveRadiance += dA * (uCaustic * cst * 0.07 + uInk * inkMask * (0.55 + 0.45*sin(uTime*1.7 + vDreamW.y*3.0)));
        // meniscus: a thin bright line exactly at the front, broken up by noise
        float line = exp(-abs(dsd) * 26.0) * smoothstep(0.25, 0.65, fbm3(vDreamW*6.0 + uTime*0.3));
        float glowBand = exp(-abs(dsd) * 9.0) * 0.035;
        totalEmissiveRadiance += uLine * (line + glowBand) * step(-50.0, uRadius);`);
  };
  mat.customProgramCacheKey = () => 'dream' + (inkFromMap ? 1 : 0);
  mat.needsUpdate = true;
  return mat;
}
