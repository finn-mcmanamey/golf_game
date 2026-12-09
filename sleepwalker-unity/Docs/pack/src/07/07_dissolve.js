// SLEEPWALKER 07: enemy dissolve. A noise threshold eats the body from the hit point outward; a thin band at the
// threshold burns teal-white and sheds motes. uDissolve 0 = whole, 1 = gone. Works on any lit material.
import * as THREE from 'three';
import { NOISE_GLSL } from './07_lib.js';
export const DISSOLVE = { uDissolve: { value: 0.45 }, uHit: { value: new THREE.Vector3() }, uEdge: { value: new THREE.Color(1.2, 3.2, 3.4) }, uTime: { value: 0 } };
const COMMON = /* glsl */`${NOISE_GLSL}
uniform float uDissolve; uniform vec3 uHit; uniform vec3 uEdge; uniform float uTime; varying vec3 vXW;
// dissolve field: distance from the hit point, broken by noise, normalised to about 0..1 over the body
float dfield(vec3 w){ return length(w - uHit) * 0.42 + (fbm3(w * 5.0) - 0.5) * 0.55 + (fbm3(w * 19.0) - 0.5) * 0.12; }`;
export function patchDissolve(mat) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, DISSOLVE);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vXW;`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvXW = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${COMMON}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float dv = dfield(vXW) - uDissolve;
        if (dv < 0.0) discard;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float band = 1.0 - smoothstep(0.0, 0.018, dv);
        float ember = 1.0 - smoothstep(0.0, 0.07, dv);
        totalEmissiveRadiance += uEdge * (band * 2.0 + ember * ember * 0.12);`);
  };
  mat.customProgramCacheKey = () => 'dissolve'; mat.needsUpdate = true; return mat;
}
/** Motes shed from the dissolving band: sample the body surface, keep points just inside the burnt region, drift them. */
export function shedMotes(mesh, hit, dissolve, n = 900, seed = 3) {
  const pos = mesh.geometry.attributes.position, out = [], v = new THREE.Vector3(); let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < pos.count && out.length < n * 3; i += 3) {
    v.fromBufferAttribute(pos, Math.floor(rnd() * pos.count)).applyMatrix4(mesh.matrixWorld);
    const d = v.distanceTo(hit) * 0.42;
    if (d < dissolve + 0.05 && d > dissolve - 0.35) { const k = (dissolve - d + 0.35) * 1.6;
      out.push(v.x + (rnd() - 0.5) * 0.3 * k, v.y + rnd() * 0.6 * k, v.z + 0.15 * k + (rnd() - 0.5) * 0.2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(1.0, 2.6, 2.8), size: 0.009, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
  p.userData.noVolShadow = true; return p;
}
/** The drowned thing: too tall, arms to the knees, head hung forward. Lumpy, wet. */
export function wraithGeometry(BGU) {
  const parts = [];
  const cap = (r, l, x, y, z, rx = 0, rz = 0, sx = 1) => { const g = new THREE.CapsuleGeometry(r, l, 10, 20); g.scale(sx, 1, 1); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); parts.push(g); };
  cap(0.12, 0.12, 0, 2.12, 0.16, 0.9);                 // head hung forward
  cap(0.05, 0.25, 0, 1.95, 0.06, 0.5);                 // neck
  cap(0.2, 0.62, 0, 1.55, 0.0, 0.18, 0, 1.25);          // chest
  cap(0.15, 0.4, 0, 1.0, -0.02, 0.0, 0, 1.2);          // belly
  for (const s of [-1, 1]) {
    cap(0.055, 0.7, s * 0.33, 1.5, 0.05, 0.1, s * 0.18); // upper arm
    cap(0.045, 0.75, s * 0.44, 0.8, 0.12, 0.15, s * 0.08); // forearm, too long
    cap(0.035, 0.18, s * 0.47, 0.32, 0.18, 0.4, 0);       // fingers
    cap(0.075, 0.85, s * 0.12, 0.45, 0.0, 0.0, s * 0.05); // legs
  }
  const g = BGU.mergeVertices(BGU.mergeGeometries(parts.map((p) => p.deleteAttribute('uv') && p.deleteAttribute('normal') && p || p)), 1e-4);
  // lumpy, wet surface: push vertices along their normals with noise
  g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = Math.sin(v.x * 23 + v.y * 7) * Math.sin(v.y * 17 - v.z * 11) * 0.012 + Math.sin(v.y * 41 + v.x * 13) * 0.005;
    P.setXYZ(i, v.x + N.getX(i) * n, v.y + N.getY(i) * n, v.z + N.getZ(i) * n); }
  g.computeVertexNormals(); return g;
}
