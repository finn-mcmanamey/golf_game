// Seeded low-poly trees and rocks: merged, vertex-coloured geometry for instancing (no textures, no files).
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const h = (...n: number[]) => { let x = 0; for (const v of n) x = Math.sin(x * 1.7 + v * 12.9898) * 43758.5453; return x - Math.floor(x); };
const c = new THREE.Color();

/** Paints every vertex; shade(y01) darkens undersides for baked AO (research §4). */
function paint(g: THREE.BufferGeometry, col: number, jitter = 0.08) {
  g = g.index ? g.toNonIndexed() : g;
  g.computeBoundingBox();
  const p = g.attributes.position!, b = g.boundingBox!, n = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) - b.min.y) / Math.max(0.01, b.max.y - b.min.y), k = 0.62 + 0.38 * t + (h(i % 3, col) - 0.5) * jitter;
    c.setHex(col).multiplyScalar(k).toArray(n, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(n, 3));
  for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(a)) g.deleteAttribute(a);
  return g;
}
/** Knobbly blob: icosphere with vertices pushed in/out consistently by position. */
function blob(r: number, seed: number, detail = 1, rough = 0.22) {
  const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position!, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + (h(Math.round(v.x * 50), Math.round(v.y * 50), Math.round(v.z * 50), seed) - 0.5) * 2 * rough;
    p.setXYZ(i, v.x * k, v.y * k * 0.85, v.z * k);
  }
  g.computeVertexNormals(); return g;
}
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number) => g.translate(x, y, z);
const trunk = (r: number, len: number, lean: number, seed: number) =>
  paint(new THREE.CylinderGeometry(r * 0.6, r, len, 6).translate(0, len / 2, 0).rotateZ(lean * (h(seed, 3) - 0.5)).rotateY(h(seed, 4) * 6), 0x4a3626, 0.2);
const green = (seed: number, base: [number, number, number]) => new THREE.Color().setHSL(base[0] + (h(seed, 7) - 0.5) * 0.04, base[1], base[2] + (h(seed, 8) - 0.5) * 0.06).getHex();

export type TreeKind = 'broad' | 'conifer' | 'orchard';
/** One tree, base at origin. Heights: broad ~8 m, conifer ~13 m, orchard ~4 m. */
export function tree(kind: TreeKind, seed: number) {
  const parts: THREE.BufferGeometry[] = [];
  if (kind === 'conifer') {
    parts.push(trunk(0.35, 4, 0.08, seed));
    const H = 11 + h(seed, 1) * 4, tiers = 4 + Math.floor(h(seed, 2) * 2);
    for (let i = 0; i < tiers; i++) {
      const f = i / tiers, r = 3.2 * (1 - f * 0.8), y = 2.6 + f * (H - 4);
      parts.push(paint(at(new THREE.ConeGeometry(r, H / tiers * 1.7, 7).rotateY(h(seed, i)), 0, y + H / tiers * 0.85, 0), green(seed + i, [0.33, 0.35, 0.2])));
    }
  } else {
    const orchard = kind === 'orchard', H = orchard ? 2.4 : 4 + h(seed, 1) * 1.5;
    parts.push(trunk(orchard ? 0.22 : 0.38, H, orchard ? 0.15 : 0.12, seed));
    const n = orchard ? 4 : 5 + Math.floor(h(seed, 2) * 3), R = orchard ? 1.25 : 1.9;
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + h(seed, i, 5), d = i ? R * (0.6 + h(seed, i, 6) * 0.3) : 0, r = R * (0.75 + h(seed, i, 7) * 0.4);
      parts.push(paint(at(blob(r, seed * 13 + i), Math.cos(a) * d, H + 0.3 + (i ? h(seed, i, 8) * R * 0.8 : R * 0.6), Math.sin(a) * d), green(seed + i, orchard ? [0.27, 0.42, 0.3] : [0.25, 0.38, 0.27])));
    }
  }
  return mergeGeometries(parts)!;
}
/** Weathered boulder, ~1 m radius. */
export const boulder = (seed: number, col = 0x7b776d) => paint(blob(1, seed, 1, 0.3), col, 0.25);
