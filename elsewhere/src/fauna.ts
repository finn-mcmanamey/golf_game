// Draws wildlife (PH048) as instanced greybox bodies. Drawing only: reads state, never writes it.
import * as THREE from 'three';
import type {State} from './sim';
import {height} from './world';
import {animals, fleeOffset} from './wildlife';

const MAX = 96;
export class Fauna {
  private mesh: THREE.InstancedMesh;
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private c = new THREE.Color();
  private up = new THREE.Vector3(0, 1, 0); private v = new THREE.Vector3(); private sc = new THREE.Vector3();
  constructor(scene: THREE.Scene) {
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({roughness: 0.9}), MAX);
    this.mesh.castShadow = true; this.mesh.frustumCulled = false; scene.add(this.mesh);
  }
  update(s: State) {
    const list = animals(s.seed, s.minute, s.zones), [px, , pz] = s.pos;
    let n = 0;
    for (const a of list) {
      if (n >= MAX) break;
      const [fx, fz] = fleeOffset(a, px, pz), x = a.x + fx, z = a.z + fz, [w, h, l] = a.sp.size;
      const heading = fx || fz ? Math.atan2(fx, fz) : a.heading;
      this.q.setFromAxisAngle(this.up, heading);
      this.m.compose(this.v.set(x, height(x, z) + h / 2, z), this.q, this.sc.set(w, h, l));
      this.mesh.setMatrixAt(n, this.m); this.mesh.setColorAt(n++, this.c.setHex(a.sp.color));
    }
    this.mesh.count = n;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}
