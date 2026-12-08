// Articulated low-poly people: seeded proportions, clothes and hair, with a procedural walk cycle.
import * as THREE from 'three';

const h = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const mats = new Map<number, THREE.MeshStandardMaterial>();
const m = (c: number) => { let x = mats.get(c); if (!x) mats.set(c, x = new THREE.MeshStandardMaterial({color: c, roughness: 0.85, flatShading: true})); return x; };
const hsl = (hu: number, s: number, l: number) => new THREE.Color().setHSL(hu, s, l).getHex();
const SKIN = [0xf1c8a8, 0xd9a47e, 0xb57a52, 0x8a5a3a, 0x5e3b26];
const HAIR = [0x1d1612, 0x3b2a1e, 0x6b4a2b, 0xa8794a, 0x8d8a85, 0xc9b79a];

const part = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number, parent: THREE.Object3D) => {
  const p = new THREE.Mesh(geo, mat); p.position.y = y; p.castShadow = true; parent.add(p); return p;
};
/** Limb hanging from a pivot: segment of length len whose top sits at the pivot. */
const limb = (r: number, len: number, mat: THREE.Material, parent: THREE.Object3D, x: number, y: number) => {
  const pivot = new THREE.Group(); pivot.position.set(x, y, 0); parent.add(pivot);
  part(new THREE.CylinderGeometry(r, r * 0.85, len, 6), mat, -len / 2, pivot);
  return pivot;
};

export interface Figure {group: THREE.Group; legs: THREE.Object3D[]; arms: THREE.Object3D[]; torso: THREE.Object3D; phase: number}

/** Builds person i; stable for a given i. About 1.6–1.9 m tall. */
export function figure(i: number): Figure {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const tall = 0.92 + h(i, 1) * 0.16, wide = 0.9 + h(i, 2) * 0.25;
  body.scale.set(wide, tall, wide);
  const coat = m(hsl(h(i, 3), 0.25 + h(i, 4) * 0.3, 0.22 + h(i, 5) * 0.28)), legs = m(hsl(0.6 + h(i, 6) * 0.1, 0.15, 0.14 + h(i, 7) * 0.12));
  const skin = m(SKIN[Math.floor(h(i, 8) * SKIN.length)]!), hair = m(HAIR[Math.floor(h(i, 9) * HAIR.length)]!), boot = m(0x221a14);
  const L = [limb(0.085, 0.82, legs, body, -0.1, 0.86), limb(0.085, 0.82, legs, body, 0.1, 0.86)];
  for (const l of L) part(new THREE.BoxGeometry(0.13, 0.08, 0.24), boot, -0.84, l).position.z = 0.04;
  const torso = part(new THREE.CylinderGeometry(0.2, 0.17, 0.62, 7), coat, 1.17, body);
  part(new THREE.CylinderGeometry(0.19, 0.24, 0.28, 7), coat, 0.84, body); // coat skirt over the hips
  const A = [limb(0.06, 0.6, coat, body, -0.25, 1.44), limb(0.06, 0.6, coat, body, 0.25, 1.44)];
  for (const a of A) part(new THREE.SphereGeometry(0.06, 6, 4), skin, -0.63, a);
  part(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 6), skin, 1.52, body);
  const head = part(new THREE.IcosahedronGeometry(0.13, 1), skin, 1.66, body);
  const style = Math.floor(h(i, 10) * 4); // 0 short, 1 long, 2 cap, 3 hat
  if (style < 2) part(new THREE.SphereGeometry(0.14, 8, 6, 0, 6.3, 0, style ? 2.2 : 1.6), hair, 0.02, head).position.z = -0.01;
  else if (style === 2) part(new THREE.CylinderGeometry(0.14, 0.145, 0.08, 8), m(hsl(h(i, 11), 0.3, 0.3)), 0.08, head);
  else { const hat = m(hsl(0.08, 0.3, 0.18 + h(i, 12) * 0.15)); part(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 10), hat, 0.07, head); part(new THREE.CylinderGeometry(0.12, 0.14, 0.14, 8), hat, 0.14, head); }
  if (h(i, 13) < 0.35) part(new THREE.TorusGeometry(0.13, 0.04, 4, 8).rotateX(Math.PI / 2), m(hsl(h(i, 14), 0.5, 0.4)), 1.47, body); // scarf
  return {group: g, legs: L, arms: A, torso, phase: h(i, 15) * 6.28};
}

/** Advances the walk cycle by distance moved (m); idles with a slow breath when still. */
export function animate(f: Figure, moved: number, t: number, calm = false) {
  f.phase += moved * 3.4;
  const swing = Math.min(1, moved * 30) * (calm ? 0.35 : 0.6), s = Math.sin(f.phase);
  f.legs[0]!.rotation.x = s * swing; f.legs[1]!.rotation.x = -s * swing;
  f.arms[0]!.rotation.x = -s * swing * 0.8; f.arms[1]!.rotation.x = s * swing * 0.8;
  f.torso.scale.setScalar(1 + Math.sin(t * 1.8 + f.phase) * 0.012);
}
