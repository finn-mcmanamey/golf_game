// Draws wildlife (PH048) as instanced greybox bodies. Drawing only: reads state, never writes it.
import * as THREE from 'three';
import type {State} from './sim';
import {height} from './world';
import {animals, fleeOffset, SPECIES} from './wildlife';
import {beast} from './art/beasts';

const MAX = 48; // per species
export class Fauna {
  private meshes = new Map<string, THREE.InstancedMesh>();
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private c = new THREE.Color();
  private up = new THREE.Vector3(0, 1, 0); private v = new THREE.Vector3(); private sc = new THREE.Vector3();
  constructor(scene: THREE.Scene) {
    const mat = new THREE.MeshStandardMaterial({roughness: 0.9, vertexColors: true, flatShading: true});
    for (const sp of SPECIES) {
      const im = new THREE.InstancedMesh(beast(sp.id), mat, MAX);
      im.castShadow = true; im.frustumCulled = false; im.count = 0; scene.add(im); this.meshes.set(sp.id, im);
    }
  }
  update(s: State) {
    const list = animals(s.seed, s.minute, s.zones), [px, , pz] = s.pos, t = performance.now() / 1000;
    for (const im of this.meshes.values()) im.count = 0;
    for (const a of list) {
      const im = this.meshes.get(a.sp.id)!;
      if (im.count >= MAX) continue;
      const [fx, fz] = fleeOffset(a, px, pz), x = a.x + fx, z = a.z + fz, [w, h, l] = a.sp.size;
      const heading = fx || fz ? Math.atan2(fx, fz) : a.heading, bob = fx || fz ? Math.abs(Math.sin(t * 9 + a.x)) * h * 0.08 : 0; // bound when fleeing
      this.q.setFromAxisAngle(this.up, heading);
      this.m.compose(this.v.set(x, height(x, z) + bob, z), this.q, this.sc.set(w, h, l));
      im.setMatrixAt(im.count, this.m); im.setColorAt(im.count++, this.c.setHex(a.sp.color));
    }
    for (const im of this.meshes.values()) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
  }
}
