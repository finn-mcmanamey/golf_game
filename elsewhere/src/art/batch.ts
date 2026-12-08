// Static batching: the world is built from ~1,800 separate boxes, cones and signs, and each one cost a draw call
// in the main pass and again in every shadow cascade. This merges the ones that never move, per map cell, so the
// GPU gets a few hundred calls instead of thousands. Plain single-colour materials that differ only in colour are
// merged too: their colour moves into the vertices and they share one vertex-coloured material. Drawing only.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const CELL = 64; // metres; per-cell merges keep frustum culling useful
/** Layer seen only by shadow cameras (look.ts enables it on the cascades). Shadow proxies live here. */
export const SHADOW_LAYER = 30;
const PROXY_MAT = {
  [THREE.FrontSide]: new THREE.MeshBasicMaterial({colorWrite: false, depthWrite: false}),
  [THREE.DoubleSide]: new THREE.MeshBasicMaterial({colorWrite: false, depthWrite: false, side: THREE.DoubleSide}),
};
type Std = THREE.MeshStandardMaterial;
const mergeable = (m: THREE.Material) =>
  ((m as Std).isMeshStandardMaterial || (m as THREE.MeshLambertMaterial).isMeshLambertMaterial || (m as THREE.MeshBasicMaterial).isMeshBasicMaterial)
  && !m.transparent && m.depthWrite;
/** A lit material that is only a colour: no textures, no glow, opaque. Such materials can share one with vertex colours. */
const plain = (m: THREE.Material): m is Std => {
  const s = m as Std;
  return !!s.isMeshStandardMaterial && !(m as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial && !s.map && !s.normalMap && !s.roughnessMap && !s.metalnessMap && !s.aoMap
    && !s.emissiveMap && !s.alphaMap && !s.envMap && s.emissive.getHex() === 0 && s.opacity === 1 && !s.alphaTest && !s.transparent;
};
const shared = new Map<string, Std>();
const sharedFor = (m: Std) => {
  const key = [m.roughness, m.metalness, m.flatShading, m.side, m.envMapIntensity].join();
  let s = shared.get(key);
  if (!s) shared.set(key, s = new THREE.MeshStandardMaterial({vertexColors: true, roughness: m.roughness, metalness: m.metalness, flatShading: m.flatShading, side: m.side, envMapIntensity: m.envMapIntensity}));
  return s;
};

/** Non-indexed copy in parent space with only the attributes the merged mesh uses; colour baked in when `tint` is given. */
function prepare(src: THREE.BufferGeometry, matrix: THREE.Matrix4, keepColour: boolean, tint?: THREE.Color) {
  const g = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'uv']) if (src.attributes[k]) g.setAttribute(k, src.attributes[k]!);
  if (keepColour && src.attributes.color) g.setAttribute('color', src.attributes.color);
  if (src.index) g.setIndex(src.index);
  const flat = g.index ? g.toNonIndexed() : g.clone(); // one layout for all, so any two can merge
  flat.applyMatrix4(matrix);
  if (tint) {
    const n = flat.attributes.position!.count, own = flat.attributes.color, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      c[i * 3] = tint.r * (own ? own.getX(i) : 1); c[i * 3 + 1] = tint.g * (own ? own.getY(i) : 1); c[i * 3 + 2] = tint.b * (own ? own.getZ(i) : 1);
    }
    flat.setAttribute('color', new THREE.BufferAttribute(c, 3));
    flat.deleteAttribute('uv'); // untextured: uvs would only stop it merging with shapes that have none
  }
  return flat;
}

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
    const mat = mesh.material;
    if (Array.isArray(mat) || !mergeable(mat) || mesh.geometry.morphAttributes.position) continue;
    m.multiplyMatrices(toLocal, mesh.matrixWorld);
    if (m.determinant() <= 0) continue; // mirrored: merging would flip its faces
    const isPlain = plain(mat), out = isPlain ? sharedFor(mat) : mat;
    const flat = prepare(mesh.geometry, m, mat.vertexColors, isPlain ? mat.color : undefined);
    p.setFromMatrixPosition(m);
    const sig = Object.keys(flat.attributes).sort().join();
    const key = `${JSON.stringify(mesh.userData.tag ?? '')}|${out.uuid}|${sig}|${mesh.castShadow}|${mesh.receiveShadow}|${Math.floor(p.x / CELL)},${Math.floor(p.z / CELL)}`;
    let gr = groups.get(key);
    if (!gr) groups.set(key, gr = {mat: out, cast: mesh.castShadow, receive: mesh.receiveShadow, geos: [], meshes: []});
    gr.geos.push(flat); gr.meshes.push(mesh);
  }
  let before = 0, after = 0;
  const casters = new Map<string, {side: THREE.Side; geos: THREE.BufferGeometry[]; outs: THREE.Mesh[]}>();
  for (const [key, gr] of groups) {
    // a lone plain mesh still moves to the shared material: fewer materials means fewer state changes
    const merged = gr.geos.length > 1 || gr.mat !== gr.meshes[0]!.material ? mergeGeometries(gr.geos) : null;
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
    // Shadow maps ignore colour and texture, so every caster in a cell can share one shadow-only mesh.
    const side = gr.mat.side === THREE.FrontSide || gr.mat.side === THREE.DoubleSide ? gr.mat.side : null;
    if (gr.cast && side !== null && !tag) {
      const [cx, cz] = key.slice(key.lastIndexOf('|') + 1).split(',').map(Number), ck = `${cx! >> 1},${cz! >> 1}|${side}`; // 128 m cells
      let c = casters.get(ck);
      if (!c) casters.set(ck, c = {side, geos: [], outs: []});
      const pos = new THREE.BufferGeometry(); pos.setAttribute('position', merged.attributes.position!);
      c.geos.push(pos); c.outs.push(out);
    }
  }
  for (const c of casters.values()) {
    if (c.outs.length < 2) continue;
    const proxy = new THREE.Mesh(mergeGeometries(c.geos)!, c.side === THREE.DoubleSide ? PROXY_MAT[THREE.DoubleSide] : PROXY_MAT[THREE.FrontSide]);
    proxy.layers.set(SHADOW_LAYER); proxy.castShadow = true; proxy.userData.batched = c.outs.length;
    for (const o of c.outs) o.castShadow = false;
    parent.add(proxy);
  }
  return {before, after};
}
