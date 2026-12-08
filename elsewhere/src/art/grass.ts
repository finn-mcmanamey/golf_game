// Grass tufts in a square that follows the player. Positions are hashed per 1.5 m cell, so the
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

export class Grass {
  private mesh: THREE.InstancedMesh;
  private at = '';
  constructor(scene: THREE.Scene, private height: (x: number, z: number) => number, private ok: (x: number, z: number) => boolean) {
    const n = Math.ceil((2 * R) / CELL) ** 2 * PER;
    this.mesh = new THREE.InstancedMesh(tuft(), new THREE.MeshStandardMaterial({vertexColors: true, side: THREE.DoubleSide, roughness: 1}), n);
    this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.count = 0; scene.add(this.mesh);
  }
  /** Rebuilds only when the player enters a new cell. */
  update(px: number, pz: number, visible = true) {
    this.mesh.visible = visible;
    const cx = Math.round(px / CELL), cz = Math.round(pz / CELL), key = cx + ',' + cz;
    if (key === this.at || !visible) return;
    this.at = key;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), span = Math.round(R / CELL);
    let n = 0;
    for (let i = cx - span; i < cx + span; i++) for (let j = cz - span; j < cz + span; j++) for (let k = 0; k < PER; k++) {
      const x = (i + h(i, j, k)) * CELL, z = (j + h(j, i, k + 5)) * CELL;
      if (!this.ok(x, z)) continue;
      const d = Math.hypot(x - px, z - pz), fade = Math.min(1, (R - d) / 8); // shrink toward the edge, no pop line
      if (fade <= 0) continue;
      const sz = (0.7 + h(i, j, k + 9) * 0.8) * fade;
      this.mesh.setMatrixAt(n++, m.compose(v.set(x, this.height(x, z) - 0.03, z), q.setFromAxisAngle(up, h(i, j, k + 3) * 6.3), s.set(sz, sz * (0.8 + h(i, j, k + 7) * 0.6), sz)));
    }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true;
  }
}
