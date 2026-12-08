// Static batching: the world is built from ~1,800 separate boxes, cones and signs, and each one cost a draw call
// in the main pass and again in every shadow cascade. This merges the ones that never move into one mesh per
// material and per map cell, so the GPU gets a few hundred calls instead of thousands. Drawing only.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const CELL = 64; // metres; per-cell merges keep frustum culling useful
const KEEP = ['position', 'normal', 'uv', 'color'];
const mergeable = (m: THREE.Material) =>
  ((m as THREE.MeshStandardMaterial).isMeshStandardMaterial || (m as THREE.MeshLambertMaterial).isMeshLambertMaterial || (m as THREE.MeshBasicMaterial).isMeshBasicMaterial)
  && !m.transparent && m.depthWrite;

/**
 * Merges the plain, visible meshes directly under `parent`, except ones in `skip` (they move or change).
 * Tagged meshes are raycast targets: they merge only when `targets` is given, only with meshes carrying the same tag,
 * and the merged mesh takes their place in `targets`. Shared geometries are left alone; the originals are only detached.
 */
export function batchStatic(parent: THREE.Object3D, skip: ReadonlySet<THREE.Object3D> = new Set(), targets?: THREE.Object3D[]) {
  if (parent.userData.noBatch) return {before: 0, after: 0}; // the group animates its own parts
  parent.updateMatrixWorld(true);
  const toLocal = new THREE.Matrix4().copy(parent.matrixWorld).invert(), m = new THREE.Matrix4(), p = new THREE.Vector3();
  const groups = new Map<string, {mat: THREE.Material; cast: boolean; receive: boolean; geos: THREE.BufferGeometry[]; meshes: THREE.Mesh[]}>();
  for (const o of parent.children) {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || (mesh as THREE.InstancedMesh).isInstancedMesh || !mesh.visible || mesh.children.length || (mesh.userData.tag && !targets) || skip.has(mesh)) continue;
    if (Array.isArray(mesh.material) || !mergeable(mesh.material) || mesh.geometry.morphAttributes.position) continue;
    m.multiplyMatrices(toLocal, mesh.matrixWorld);
    if (m.determinant() <= 0) continue; // mirrored: merging would flip its faces
    const src = mesh.geometry, g = new THREE.BufferGeometry();
    for (const k of KEEP) if (src.attributes[k]) g.setAttribute(k, src.attributes[k]!);
    if (src.index) g.setIndex(src.index);
    const flat = g.index ? g.toNonIndexed() : g.clone(); // one layout for all, so any two can merge
    flat.applyMatrix4(m);
    p.setFromMatrixPosition(m);
    const sig = KEEP.filter((k) => flat.attributes[k]).join();
    const key = `${JSON.stringify(mesh.userData.tag ?? '')}|${mesh.material.uuid}|${sig}|${mesh.castShadow}|${mesh.receiveShadow}|${Math.floor(p.x / CELL)},${Math.floor(p.z / CELL)}`;
    let gr = groups.get(key);
    if (!gr) groups.set(key, gr = {mat: mesh.material, cast: mesh.castShadow, receive: mesh.receiveShadow, geos: [], meshes: []});
    gr.geos.push(flat); gr.meshes.push(mesh);
  }
  let before = 0, after = 0;
  for (const gr of groups.values()) {
    if (gr.meshes.length < 2) continue;
    const merged = mergeGeometries(gr.geos);
    gr.geos.forEach((g) => g.dispose());
    if (!merged) continue;
    const out = new THREE.Mesh(merged, gr.mat);
    out.castShadow = gr.cast; out.receiveShadow = gr.receive; out.userData.batched = gr.meshes.length;
    const tag = gr.meshes[0]!.userData.tag;
    if (tag && targets) {
      const gone = new Set<THREE.Object3D>(gr.meshes);
      targets.splice(0, targets.length, ...targets.filter((t) => !gone.has(t)), out);
      out.userData.tag = tag;
    }
    for (const o of gr.meshes) parent.remove(o);
    parent.add(out);
    before += gr.meshes.length; after++;
  }
  return {before, after};
}
