// Articulated low-poly people: seeded proportions, clothes and hair, with a procedural walk cycle.
// Each person is five meshes (body, two legs, two arms) sharing one vertex-coloured material, so a crowd
// costs a handful of draw calls instead of fourteen per person.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const h = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const MAT = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.85, flatShading: true});
const hsl = (hu: number, s: number, l: number) => new THREE.Color().setHSL(hu, s, l).getHex();
const SKIN = [0xf1c8a8, 0xd9a47e, 0xb57a52, 0x8a5a3a, 0x5e3b26];
const HAIR = [0x1d1612, 0x3b2a1e, 0x6b4a2b, 0xa8794a, 0x8d8a85, 0xc9b79a];

/** A part placed at (0, y, z) and painted one colour; colours go in linear space, as vertex colours must. */
function paint(geo: THREE.BufferGeometry, hex: number, y: number, z = 0) {
  const g = (geo.index ? geo.toNonIndexed() : geo).translate(0, y, z), c = new THREE.Color(hex), n = g.attributes.position!.count;
  g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({length: n * 3}, (_, k) => [c.r, c.g, c.b][k % 3]!), 3));
  g.deleteAttribute('uv');
  return g;
}
const mesh = (parts: THREE.BufferGeometry[], parent: THREE.Object3D) => {
  const m = new THREE.Mesh(mergeGeometries(parts)!, MAT); m.castShadow = true; m.userData.shadowFar = 40; parent.add(m); return m; // shadows of people further off are a smudge
};
/** Limb hanging from a pivot: segment of length len whose top sits at the pivot, plus its end (hand or boot). */
const limb = (r: number, len: number, hex: number, end: THREE.BufferGeometry, parent: THREE.Object3D, x: number, y: number) => {
  const pivot = new THREE.Group(); pivot.position.set(x, y, 0); parent.add(pivot);
  const m = mesh([paint(new THREE.CylinderGeometry(r, r * 0.85, len, 6), hex, -len / 2), end], pivot);
  pivot.userData.rest = m.geometry.clone().translate(x, y, 0); // for the one-mesh distant version
  return pivot;
};

export interface Figure {group: THREE.Group; legs: THREE.Object3D[]; arms: THREE.Object3D[]; torso: THREE.Object3D; phase: number; far: THREE.Mesh}

/** Past 25 m a person is one mesh in a standing pose (one draw call instead of five); limbs can't be seen moving there. */
export function setFar(f: Figure, far: boolean) {
  if (f.far.visible === far) return;
  f.far.visible = far; f.torso.visible = !far;
  for (const l of [...f.legs, ...f.arms]) l.visible = !far;
}

/** Builds person i; stable for a given i. About 1.6–1.9 m tall. */
export function figure(i: number): Figure {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const tall = 0.92 + h(i, 1) * 0.16, wide = 0.9 + h(i, 2) * 0.25;
  body.scale.set(wide, tall, wide);
  const coat = hsl(h(i, 3), 0.25 + h(i, 4) * 0.3, 0.22 + h(i, 5) * 0.28), legs = hsl(0.6 + h(i, 6) * 0.1, 0.15, 0.14 + h(i, 7) * 0.12);
  const skin = SKIN[Math.floor(h(i, 8) * SKIN.length)]!, hair = HAIR[Math.floor(h(i, 9) * HAIR.length)]!, boot = 0x221a14;
  const L = [-0.1, 0.1].map((x) => limb(0.085, 0.82, legs, paint(new THREE.BoxGeometry(0.13, 0.08, 0.24), boot, -0.84, 0.04), body, x, 0.86));
  const A = [-0.25, 0.25].map((x) => limb(0.06, 0.6, coat, paint(new THREE.SphereGeometry(0.06, 6, 4), skin, -0.63), body, x, 1.44));
  const HEAD = 1.66, parts = [
    paint(new THREE.CylinderGeometry(0.2, 0.17, 0.62, 7), coat, 1.17),
    paint(new THREE.CylinderGeometry(0.19, 0.24, 0.28, 7), coat, 0.84), // coat skirt over the hips
    paint(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 6), skin, 1.52),
    paint(new THREE.IcosahedronGeometry(0.13, 1), skin, HEAD),
  ];
  const style = Math.floor(h(i, 10) * 4); // 0 short, 1 long, 2 cap, 3 hat
  if (style < 2) parts.push(paint(new THREE.SphereGeometry(0.14, 8, 6, 0, 6.3, 0, style ? 2.2 : 1.6), hair, HEAD + 0.02, -0.01));
  else if (style === 2) parts.push(paint(new THREE.CylinderGeometry(0.14, 0.145, 0.08, 8), hsl(h(i, 11), 0.3, 0.3), HEAD + 0.08));
  else { const hat = hsl(0.08, 0.3, 0.18 + h(i, 12) * 0.15); parts.push(paint(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 10), hat, HEAD + 0.07), paint(new THREE.CylinderGeometry(0.12, 0.14, 0.14, 8), hat, HEAD + 0.14)); }
  if (h(i, 13) < 0.35) parts.push(paint(new THREE.TorusGeometry(0.13, 0.04, 4, 8).rotateX(Math.PI / 2), hsl(h(i, 14), 0.5, 0.4), 1.47)); // scarf
  const torso = mesh(parts, body);
  const limbs = [...L, ...A].map((p) => p.userData.rest as THREE.BufferGeometry);
  const far = mesh([torso.geometry, ...limbs], body); far.visible = false;
  limbs.forEach((g) => g.dispose());
  return {group: g, legs: L, arms: A, torso, phase: h(i, 15) * 6.28, far};
}

/** Advances the walk cycle by distance moved (m); idles with a slow breath when still. */
export function animate(f: Figure, moved: number, t: number, calm = false) {
  f.phase += moved * 3.4;
  const swing = Math.min(1, moved * 30) * (calm ? 0.35 : 0.6), s = Math.sin(f.phase);
  f.legs[0]!.rotation.x = s * swing; f.legs[1]!.rotation.x = -s * swing;
  f.arms[0]!.rotation.x = -s * swing * 0.8; f.arms[1]!.rotation.x = s * swing * 0.8;
  f.torso.scale.setScalar(1 + Math.sin(t * 1.8 + f.phase) * 0.003); // breath; the body mesh includes the head, so keep it small
}
