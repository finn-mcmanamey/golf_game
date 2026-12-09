// SLEEPWALKER 07: breathing and melting surfaces. One world-space displacement field shared by every patched mesh,
// so a wall, the door frame in it and the clock on it all move together. Normals are rebuilt from the displaced
// field by finite differences (works on any mesh with enough vertices). Where the surface is stretched thin a warm
// subsurface glow shows through, like light through skin.
import * as THREE from 'three';
import { NOISE_GLSL } from './07_lib.js';
export const FLESH = { uBreath: { value: 0 }, uMelt: { value: 0 }, uTime: { value: 0 }, uC: { value: new THREE.Vector3() }, uOut: { value: new THREE.Vector3(0, 0, 1) },
  uR: { value: new THREE.Vector2(1.2, 0.9) }, uMeltTop: { value: 2.4 }, uMeltX: { value: new THREE.Vector2(-3, -0.4) } };
const FIELD = /* glsl */`
${NOISE_GLSL}
uniform float uBreath; uniform float uMelt; uniform float uTime; uniform vec3 uC; uniform vec3 uOut; uniform vec2 uR; uniform float uMeltTop; uniform vec2 uMeltX;
varying float vStretch; varying vec3 vFW; varying float vBulge;
float gBulge;
vec3 field(vec3 w){
  vec3 d = w - uC;
  float r2 = (d.x*d.x)/(uR.x*uR.x) + (d.y*d.y)/(uR.y*uR.y);
  float bulge = exp(-r2 * 1.6); gBulge = bulge;
  // rib-like ridges that arc across the bulge
  float ribs = sin((d.y + 0.22*d.x*d.x) * 15.0) * 0.5 + 0.5;
  float slow = 0.85 + 0.15 * sin(w.x * 2.0 + uTime);
  vec3 off = uOut * uBreath * bulge * (0.42 + 0.06 * ribs) * slow;
  // melting: below uMeltTop, inside the melt band in x, matter slides down in drips
  float inBand = smoothstep(uMeltX.x - 0.05, uMeltX.x + 0.15, w.x) * smoothstep(uMeltX.y + 0.05, uMeltX.y - 0.15, w.x);
  float col = pow(fbm2(vec2(w.x * 7.0, 1.3)), 2.2) * 3.2 + 0.15;
  float sag = smoothstep(0.0, 1.4, uMeltTop - w.y);
  off.y -= uMelt * inBand * col * sag * 0.9;
  off += uOut * uMelt * inBand * sag * 0.05 * col;                    // drips bulge slightly as they run
  vec3 p = w + off;
  float under = max(0.004 - p.y, 0.0); p.y += under; p += uOut * under * 0.35;   // pool on the floor
  return p;
}
`;
export function patchFlesh(mat, { glow = true } = {}) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, FLESH);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${FIELD}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        vec3 fw0 = (modelMatrix * vec4(position, 1.0)).xyz;
        vec3 fn = normalize(mat3(modelMatrix) * objectNormal);
        vec3 ft = normalize(cross(fn, abs(fn.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))); vec3 fb = cross(fn, ft);
        const float fe = 0.01;
        vec3 fp0 = field(fw0); vBulge = gBulge * uBreath; vec3 fp1 = field(fw0 + ft * fe), fp2 = field(fw0 + fb * fe);
        vec3 fc = cross(fp1 - fp0, fp2 - fp0); vec3 fnn = dot(fc, fc) > 1e-14 ? normalize(fc) : fn; if (dot(fnn, fn) < 0.0) fnn = -fnn;
        vStretch = length(fp1 - fp0) * length(fp2 - fp0) / (fe * fe);
        objectNormal = fnn;   // patched meshes are kept unrotated and unscaled, so world and object axes agree
        vFW = fp0;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed = fp0 - modelMatrix[3].xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vStretch; varying vec3 vFW; varying float vBulge;\n${NOISE_GLSL}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        float st = smoothstep(1.02, 1.3, vStretch) * smoothstep(0.05, 0.4, vBulge);
        // stretched paper thins: darker veins and a flush of red underneath
        float veins = smoothstep(0.55, 0.62, fbm2(vFW.xy * vec2(6.0, 9.0))) * st;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.95, 0.62, 0.55), st * 0.7);
        diffuseColor.rgb *= 1.0 - veins * 0.6;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${glow ? 'totalEmissiveRadiance += vec3(0.3, 0.04, 0.02) * st * st * (0.6 + 0.4 * fbm2(vFW.xy * 3.0));' : ''}`);
  };
  mat.customProgramCacheKey = () => 'flesh' + glow; mat.needsUpdate = true; return mat;
}
