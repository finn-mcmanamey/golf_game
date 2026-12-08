// Tier B vehicles, built from primitives in the same low-poly style: a road carrier, a ferry and an airship.
import * as THREE from 'three';
import {surface} from './materials';

const std = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.8, flatShading: true, ...extra});
const add = (g: THREE.Group, geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
  const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); return mesh;
};

/** Thornwald carrier: a high-wheeled motor wagon with a canvas tilt. Faces +x. */
export function carrier() {
  const g = new THREE.Group(), wheel = new THREE.CylinderGeometry(0.55, 0.55, 0.18, 12).rotateX(Math.PI / 2), dark = std(0x2a2522);
  add(g, new THREE.BoxGeometry(5, 0.9, 2.1), surface('planks', 0x6b4a30), 0, 1.15, 0);
  add(g, new THREE.CylinderGeometry(1.05, 1.05, 3.4, 12, 1, false, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2), std(0xcbbf9a, {side: THREE.DoubleSide}), -0.7, 1.6, 0);
  add(g, new THREE.BoxGeometry(1.3, 1.3, 1.9), std(0x3d5a3a), 1.9, 2.05, 0); // cab
  add(g, new THREE.BoxGeometry(0.05, 0.6, 1.5), std(0x9fb7c4, {metalness: 0.3, roughness: 0.1}), 2.56, 2.25, 0);
  for (const x of [-1.6, 1.7]) for (const z of [-1.1, 1.1]) add(g, wheel, dark, x, 0.55, z);
  return g;
}
/** Saltmere ferry: a flat-bottomed launch with a wheelhouse and funnel. Faces +x; waterline at y=0. */
export function ferry() {
  const g = new THREE.Group(), hull = new THREE.Shape();
  hull.moveTo(-4, -1.2); hull.lineTo(3, -1.2); hull.quadraticCurveTo(4.8, 0, 3, 1.2); hull.lineTo(-4, 1.2); hull.lineTo(-4, -1.2);
  add(g, new THREE.ExtrudeGeometry(hull, {depth: 1.1, bevelEnabled: false}).rotateX(Math.PI / 2).translate(0, 0.6, 0), std(0x2f4a5c), 0, 0, 0);
  add(g, new THREE.BoxGeometry(7.6, 0.08, 2.2), surface('planks', 0xa8844e), -0.4, 0.62, 0);
  add(g, new THREE.BoxGeometry(1.8, 1.4, 1.6), std(0xe8e2d2), -1.6, 1.35, 0);
  add(g, new THREE.CylinderGeometry(0.22, 0.25, 1.3, 8), std(0x8a2f24), -2.8, 1.9, 0);
  return g;
}
/** Airship: a cigar envelope with fins over a gondola. Faces +x; gondola floor at y=0. */
export function airship(color = 0xb9a27a) {
  const g = new THREE.Group(), env = std(color), trim = std(0x5a4a3a);
  add(g, new THREE.SphereGeometry(1, 16, 10).scale(9, 2.6, 2.6), env, 0, 6.2, 0);
  for (const [rx, y, z] of [[0, 8.2, 0], [0, 4.2, 0], [Math.PI / 2, 6.2, 2], [Math.PI / 2, 6.2, -2]] as const)
    add(g, new THREE.BoxGeometry(2.2, 1.6, 0.08), trim, -8, y, z).rotation.x = rx;
  add(g, new THREE.BoxGeometry(4.2, 1.5, 1.6), surface('planks', 0x7a5232), 0, 0.75, 0);
  add(g, new THREE.BoxGeometry(3.6, 0.5, 1.62), std(0x9fb7c4, {metalness: 0.3, roughness: 0.1}), 0, 1.1, 0);
  for (const x of [-1.6, 1.6]) for (const z of [-0.7, 0.7]) add(g, new THREE.CylinderGeometry(0.03, 0.03, 2.4, 4), trim, x, 2.7, z);
  add(g, new THREE.CylinderGeometry(0.1, 0.1, 0.9, 6).rotateZ(Math.PI / 2), trim, -2.4, 0.9, 0);
  return g;
}
/** Mooring mast for an airship: a lattice tower with a platform. */
export function mast() {
  const g = new THREE.Group(), iron = std(0x3a3d40, {metalness: 0.5});
  for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]] as const) add(g, new THREE.CylinderGeometry(0.08, 0.12, 9, 5), iron, x, 4.5, z);
  for (let y = 1.5; y < 9; y += 2.2) add(g, new THREE.BoxGeometry(1.8, 0.08, 1.8), iron, 0, y, 0);
  add(g, new THREE.BoxGeometry(3, 0.15, 3), surface('planks', 0x8a6446), 0, 9, 0);
  return g;
}
