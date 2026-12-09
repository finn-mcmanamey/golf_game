// SLEEPWALKER 07: Undertow damp. Water climbs a wall from the skirting up: a ragged wet front with capillary fingers,
// wet-darkening and lower roughness below it (strongest on porous paper, after Lagarde's wet-surface notes),
// blistered paper, salt tide-marks left by earlier high-water lines, mould bloom just behind the front,
// runnels from above, and faint teal glints in the wettest seams where the dream leaks through.
// Driven by one uniform, uLevel (metres), which gameplay raises as the Undertow gains on this home.
import * as THREE from 'three';
import { NOISE_GLSL } from './07_lib.js';
export const DAMP = { uLevel: { value: 1.0 }, uTime: { value: 0 }, uGlint: { value: 1.0 } };
const FUNCS = /* glsl */`
${NOISE_GLSL}
uniform float uLevel; uniform float uTime; uniform float uGlint;
// wet front height along the wall coordinate s
float frontY(float s){ return uLevel + (fbm2(vec2(s*0.9, 3.1)) - 0.5)*0.55 + 0.12*pow(fbm2(vec2(s*5.0, 7.7)), 3.0)*3.0; }
// signed wetness: >0 below the front (wet); fingers of capillary wicking reach above it
float wetness(vec2 p){
  float f = frontY(p.x);
  float fingers = pow(max(0.0, fbm2(vec2(p.x*7.0, p.y*1.3))-0.45), 1.5)*1.6;
  return smoothstep(0.0, 0.18, f + fingers*0.35 - p.y);
}
float tideMarks(vec2 p){ float m = 0.0;
  for (int i = 1; i <= 3; i++){ float lvl = uLevel + 0.22*float(i) + (fbm2(vec2(p.x*0.8 + float(i)*13.0, 1.0))-0.5)*0.5;
    float d = abs(p.y - lvl); m += exp(-d*d*20000.0) * (0.35 - 0.08*float(i)) + exp(-d*d*900.0)*0.08 * step(lvl, p.y); }
  return m * smoothstep(0.35, 0.65, fbm2(p*vec2(4.0, 0.6))); }
float blister(vec2 p){ float b = fbm2(p*vec2(9.0, 7.0)); return smoothstep(0.55, 0.75, b) * 0.6 + fbm2(p*40.0)*0.05; }
float runnels(vec2 p){ float col = fract(p.x*7.0 + fbm2(vec2(p.x*2.0, p.y*0.8))*0.6); float w = exp(-pow(col-0.5,2.0)*900.0);
  float len = smoothstep(0.2, 0.9, h12(vec2(floor(p.x*7.0 + fbm2(vec2(p.x*2.0, p.y*0.8))*0.6), 3.0)));
  return w * len * smoothstep(2.7, 1.6, p.y) * smoothstep(uLevel - 0.1, uLevel + 0.6, p.y); }
`;
export function patchDamp(mat) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, DAMP);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvDW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vDW;\n${FUNCS}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 dp = vec2(vDW.x + vDW.z, vDW.y);
        float wet = max(wetness(dp), runnels(dp)*0.8);
        float tide = tideMarks(dp) * (1.0 - wet);
        float mould = smoothstep(0.62, 0.8, fbm2(dp*14.0)) * smoothstep(0.45, 0.0, abs(dp.y - frontY(dp.x) + 0.05)) * 0.9
                    + smoothstep(0.7, 0.85, fbm2(dp*30.0 + 4.0)) * wet * 0.5;
        // wet darkening: porous paper darkens hard, then saturates slightly
        vec3 alb = diffuseColor.rgb;
        vec3 wetAlb = pow(alb, vec3(2.2)) * 0.8 * vec3(0.9, 1.0, 0.95);
        alb = mix(alb, wetAlb, wet * 0.85);
        alb = mix(alb, vec3(0.30, 0.27, 0.2), clamp(tide, 0.0, 1.0));           // salt and silt tide-marks
        float rim = exp(-pow((dp.y - frontY(dp.x)) * 14.0, 2.0)) * 0.6;          // dirt carried to the wet front
        alb = mix(alb, vec3(0.09, 0.07, 0.04), rim);
        alb = mix(alb, vec3(0.025, 0.035, 0.02), clamp(mould, 0.0, 1.0));       // black-green mould
        alb *= 1.0 - 0.25 * smoothstep(0.0, 0.5, frontY(dp.x) - dp.y) * wet;     // deep soak near the skirting
        diffuseColor.rgb = alb;
        float dWet = wet;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.18 + 0.2 * fbm2(dp * 20.0), dWet);   // specular appears before darkening fades
        roughnessFactor = mix(roughnessFactor, 0.12, runnels(dp));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float e = 0.004; float h0 = blister(dp) * dWet + runnels(dp)*0.4; float hx = blister(dp + vec2(e, 0.0)) * dWet + runnels(dp + vec2(e,0.0))*0.4; float hy = blister(dp + vec2(0.0, e)) * dWet + runnels(dp+vec2(0.0,e))*0.4;
          vec3 bump = normalize(vec3(-(hx - h0) / e * 0.012, -(hy - h0) / e * 0.012, 1.0));
          // wall plane basis in view space: the s axis runs along x (back wall) or z (side wall)
          vec3 wNd = inverseTransformDirection(normal, viewMatrix); vec3 T = normalize((viewMatrix * vec4(abs(wNd.x) > 0.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0), 0.0)).xyz);
          vec3 Bv = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          vec3 N0 = normal; T = normalize(T - N0 * dot(T, N0)); Bv = normalize(cross(N0, T)) * sign(dot(cross(N0, T), Bv));
          normal = normalize(T * bump.x + Bv * bump.y + N0 * bump.z); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float seam = smoothstep(0.78, 0.95, fbm2(dp * vec2(2.0, 9.0) + vec2(0.0, uTime*0.05))) * dWet * smoothstep(0.5, 0.0, dp.y);
        float twinkle = smoothstep(0.93, 1.0, h12(floor(dp * 160.0) + floor(uTime * 3.0)));
        totalEmissiveRadiance += vec3(0.12, 0.7, 0.75) * (seam * 0.35 + seam * twinkle * 2.0) * uGlint;`);
  };
  mat.customProgramCacheKey = () => 'damp'; mat.needsUpdate = true; return mat;
}
