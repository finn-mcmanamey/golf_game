// Image pass 2: sculpted stand-ins for the chapter 05 bestiary line-ups (drawing only; heights and roles unchanged).
import * as THREE from 'three';
import { human } from './up_lib.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const em = (hex, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), toneMapped: false });

// Theo, 1.50 m (age 12 on this sheet): flannel pyjamas, odd socks, eyes open, a faint cyan rim
export function theoUp() {
  const g = new THREE.Group();
  const b = human({ h: 1.5, build: 'child', outfit: 'pyjamas', hair: 'short', seed: 3, res: 112, headRes: 84, eyesOpen: true, bare: false,
    colors: { skin: 0xe9b99a, cloth: 0x9cb2c6, hair: 0x4a3020, shoe: 0x8a2a2a }, glow: 0x5fe0ff, glowAmt: 0.035,
    overrides: { elbow: [[0.23, 1.07, 0.02], [-0.22, 1.07, -0.02]], wrist: [[0.26, 0.84, 0.1], [-0.23, 0.82, 0.04]], tilt: 0.1 } });
  g.add(b); return g;
}

// Mirror You: Theo in black cracked glass, violet light in the cracks, eyes like two lit pinholes, a beat late (mirrored)
export function mirrorUp(env) {
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0b0912, metalness: 0.85, roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.05,
    envMap: env ?? null, envMapIntensity: 1.4, emissive: 0x1c0a34, emissiveIntensity: 0.35 });
  const g = new THREE.Group();
  const b = human({ h: 1.5, build: 'child', outfit: 'pyjamas', hair: 'short', seed: 3, res: 112, headRes: 84, eyesOpen: true, bare: false, mat: glass,
    overrides: { elbow: [[0.24, 1.08, 0.06], [-0.22, 1.07, -0.02]], wrist: [[0.3, 0.9, 0.2], [-0.23, 0.82, 0.04]], tilt: 0.05 } });
  g.add(b);
  const s = 1.5 / 1.7, j = b.userData.joints, hd = j.head;
  // cracks: thin violet seams on the front of the body and face
  let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9; i++) { const y = 0.62 + rnd() * 0.62, x = (rnd() - 0.5) * 0.2, c = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.1 + rnd() * 0.18, 0.004), em(0xc06aff, 2.6));
    c.position.set(x, y, 0.115 * s + (y > 0.95 ? 0.01 : 0)); c.rotation.z = (rnd() - 0.5) * 1.2; g.add(c); }
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.06 + rnd() * 0.05, 0.003), em(0xc06aff, 2.4)); c.position.set(hd.x + (rnd() - 0.5) * 0.08, hd.y + 0.03 + rnd() * 0.05, hd.z + 0.1 * s); c.rotation.z = (rnd() - 0.5) * 1.4; g.add(c); }
  for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), em(0xe0b0ff, 7)); e.position.set(hd.x + sd * 0.031 * s, hd.y + 0.008 * s, hd.z + 0.092 * s * 1.1); g.add(e); }
  g.scale.x = -1; return g;
}

// The Walkers: copies of Ruth in white nightdresses, barefoot, eyes shut, sleepwalking; no amber (they never attack)
export function walkerUp() {
  const g = new THREE.Group();
  const b = human({ h: 1.62, build: 'adult', outfit: 'gown', pose: 'walk', hair: 'long', seed: 19, res: 116, headRes: 84, hem: 0.1, flatHem: true, flare: 0.85,
    colors: { skin: 0xdcc8c0, cloth: 0xeaeef2, hair: 0x5a4636 }, glow: 0x9fc8ff, glowAmt: 0.03 });
  g.add(b); return g;
}
