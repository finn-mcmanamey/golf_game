// Grass tufts in a circle that follows the player. Positions are hashed per 1.2 m cell, so the
// field looks fixed in the world as it streams. Drawing only.
import * as THREE from 'three';

const CELL = 1.2, R = 28, PER = 3; // cell size, half-width (m), tufts per cell
const h = (a: number, b: number, k: number) => { const x = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return x - Math.floor(x); };

/** Three crossed blades, dark at the root and light at the tip. */
function tuft() {
  const pos: number[] = [], col: number[] = [];
  for (let i = 0; i < 7; i++) { // linear colours, matched to the meadow vertex colour
    const a = i * 2.4, r = 0.12 * ((i * 5) % 7) / 7, bx = Math.cos(a) * r, bz = Math.sin(a) * r, w = 0.025;
    const tx = bx * 2.2 + Math.sin(i) * 0.06, tz = bz * 2.2, ht = 0.22 + ((i * 3) % 5) * 0.04;
    pos.push(bx - w * Math.sin(a), 0, bz + w * Math.cos(a), bx + w * Math.sin(a), 0, bz - w * Math.cos(a), tx, ht, tz);
    col.push(0.06, 0.1, 0.03, 0.06, 0.1, 0.03, 0.13 + (i % 3) * 0.03, 0.21, 0.05);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, k) => (k % 3 === 1 ? 1 : 0)), 3)); // up-facing: lit like the ground
  return g;
}

const CHUNK = 5;    // cells per chunk side: tuft placements are cached per chunk, so moving only re-poses them
const STEP = 2.4;   // metres moved before the field is re-posed (it was every 1.2 m cell, several times a second)

export class Grass {
  private mesh: THREE.InstancedMesh;
  private at = '';
  /** Per chunk: x, y, z, turn, size, stretch for each tuft that may grow there. Placement never changes. */
  private chunks = new Map<string, Float32Array>();
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private v = new THREE.Vector3(); private s = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);
  constructor(scene: THREE.Scene, private height: (x: number, z: number) => number, private ok: (x: number, z: number) => boolean) {
    const n = Math.ceil((2 * R) / CELL + 2 * CHUNK) ** 2 * PER;
    this.mesh = new THREE.InstancedMesh(tuft(), new THREE.MeshStandardMaterial({vertexColors: true, side: THREE.DoubleSide, roughness: 1}), n);
    this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.count = 0; scene.add(this.mesh);
  }
  private chunk(ci: number, cj: number) {
    const key = ci + ',' + cj;
    let c = this.chunks.get(key);
    if (c) return c;
    const out: number[] = [];
    for (let i = ci * CHUNK; i < (ci + 1) * CHUNK; i++) for (let j = cj * CHUNK; j < (cj + 1) * CHUNK; j++) for (let k = 0; k < PER; k++) {
      const x = (i + h(i, j, k)) * CELL, z = (j + h(j, i, k + 5)) * CELL;
      if (this.ok(x, z)) out.push(x, this.height(x, z) - 0.03, z, h(i, j, k + 3) * 6.3, 0.7 + h(i, j, k + 9) * 0.8, 0.8 + h(i, j, k + 7) * 0.6);
    }
    if (this.chunks.size > 1500) this.chunks.clear(); // a long walk: start the cache afresh
    this.chunks.set(key, c = new Float32Array(out));
    return c;
  }
  /** Re-poses the field only after the player has moved STEP metres. */
  update(px: number, pz: number, visible = true) {
    this.mesh.visible = visible;
    const key = Math.round(px / STEP) + ',' + Math.round(pz / STEP);
    if (key === this.at || !visible) return;
    this.at = key;
    const span = Math.ceil(R / CELL / CHUNK), ci0 = Math.floor(px / CELL / CHUNK), cj0 = Math.floor(pz / CELL / CHUNK);
    let n = 0;
    for (let ci = ci0 - span; ci <= ci0 + span; ci++) for (let cj = cj0 - span; cj <= cj0 + span; cj++) {
      const c = this.chunk(ci, cj);
      for (let o = 0; o < c.length && n < this.mesh.instanceMatrix.count; o += 6) {
        const x = c[o]!, z = c[o + 2]!, fade = Math.min(1, (R - Math.hypot(x - px, z - pz)) / 8); // shrink toward the edge, no pop line
        if (fade <= 0) continue;
        const sz = c[o + 4]! * fade;
        this.mesh.setMatrixAt(n++, this.m.compose(this.v.set(x, c[o + 1]!, z), this.q.setFromAxisAngle(this.up, c[o + 3]!), this.s.set(sz, sz * c[o + 5]!, sz)));
      }
    }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true;
  }
}
