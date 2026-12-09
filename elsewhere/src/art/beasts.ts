// Low-poly animal bodies, normalised to a 1×1×1 box (base at y=0, facing +z) so the species' size scales them.
// Vertex colours are shading factors; the species colour comes from the instance colour.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type G = THREE.BufferGeometry;
const shade = (g: G, k: number) => {
  g = g.index ? g.toNonIndexed() : g;
  for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(g.attributes.position!.count * 3).fill(k), 3));
  return g;
};
const box = (w: number, h: number, l: number, x: number, y: number, z: number, k = 1, rx = 0) => shade(new THREE.BoxGeometry(w, h, l).rotateX(rx).translate(x, y, z), k);
const rod = (r: number, len: number, x: number, y: number, z: number, k = 0.7, rx = 0, rz = 0) => shade(new THREE.CylinderGeometry(r, r * 0.8, len, 5).rotateX(rx).rotateZ(rz).translate(x, y, z), k);
const ball = (r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, k = 1) => shade(new THREE.IcosahedronGeometry(r, 1).scale(sx, sy, sz).translate(x, y, z), k);

function quadruped(leg: number, len: number, o: {antlers?: boolean; horns?: boolean; ears?: number}) {
  const p: G[] = [], top = leg + 0.38;
  for (const [x, z] of [[-0.12, 0.36], [0.12, 0.36], [-0.12, -0.36], [0.12, -0.36]] as const) p.push(rod(0.045, leg, x, leg / 2, z * len, 0.55));
  p.push(box(0.32, 0.36, len, 0, leg + 0.18, 0, 1), box(0.26, 0.1, len * 0.8, 0, leg + 0.02, 0, 1.25)); // body, pale belly
  p.push(box(0.14, 0.42, 0.16, 0, top + 0.08, len / 2 + 0.02, 1, -0.5)); // neck
  p.push(box(0.16, 0.16, 0.32, 0, top + 0.28, len / 2 + 0.2, 1), box(0.1, 0.08, 0.08, 0, top + 0.24, len / 2 + 0.38, 0.4)); // head, muzzle
  if (o.ears) for (const s of [-1, 1]) p.push(box(0.04, o.ears, 0.07, s * 0.06, top + 0.36 + o.ears / 2, len / 2 + 0.12, 0.9, -0.3));
  if (o.antlers) for (const s of [-1, 1]) { p.push(rod(0.02, 0.4, s * 0.12, top + 0.55, len / 2 + 0.1, 1.5, -0.2, s * -0.5)); p.push(rod(0.015, 0.2, s * 0.2, top + 0.66, len / 2 + 0.2, 1.5, 0.6, s * -0.3)); }
  if (o.horns) for (const s of [-1, 1]) p.push(rod(0.025, 0.3, s * 0.06, top + 0.46, len / 2 + 0.05, 0.6, -0.9));
  p.push(box(0.06, 0.1, 0.06, 0, leg + 0.3, -len / 2 - 0.03, 1.2)); // tail
  return p;
}
function bird(leg: number, neck: number) {
  const p: G[] = [ball(0.18, 0, leg + 0.15, 0, 0.8, 0.75, 1.3)];
  for (const s of [-1, 1]) { p.push(rod(0.012, leg, s * 0.05, leg / 2, 0, 0.35)); p.push(box(0.03, 0.16, 0.34, s * 0.14, leg + 0.17, -0.03, 0.75)); }
  p.push(rod(0.04, neck, 0, leg + 0.2 + neck / 2, 0.16, 1, 0.3), ball(0.08, 0, leg + 0.22 + neck, 0.2 + neck * 0.15, 1, 1, 1.1, 1.05));
  p.push(shade(new THREE.ConeGeometry(0.025, 0.12 + neck * 0.2, 5).rotateX(Math.PI / 2).translate(0, leg + 0.21 + neck, 0.3 + neck * 0.2), 0.5));
  p.push(box(0.12, 0.03, 0.16, 0, leg + 0.16, -0.27, 0.7)); // tail
  return p;
}
/** Unit-box body for a species id. */
export function beast(id: string): G {
  const parts = id === 'hare' ? quadruped(0.18, 0.5, {ears: 0.28}) : id === 'crow' ? bird(0.06, 0.04) : id === 'heron' ? bird(0.55, 0.4)
    : quadruped(id === 'ibex' ? 0.5 : 0.75, 1, {antlers: id === 'deer' || id === 'stag', horns: id === 'ibex', ears: 0.1});
  const g = mergeGeometries(parts)!; g.computeBoundingBox();
  const b = g.boundingBox!, s = b.getSize(new THREE.Vector3());
  return g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2).scale(1 / s.x, 1 / s.y, 1 / s.z);
}
