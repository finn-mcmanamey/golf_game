// Point-light pool. Every point light in a scene adds its cost to every lit pixel, and adding or removing one
// recompiles every material (a long freeze). So the scene's own point lights are kept out of rendering (layer 31),
// and a fixed set of pool lights copies the ones nearest the camera each frame. Drawing only.
import * as THREE from 'three';

const HIDDEN = 31;
const FADE_IN = 3; // per second: a light entering the pool brightens over about a third of a second

export class LightPool {
  private readonly slots: {light: THREE.PointLight; src: THREE.PointLight | null; fade: number}[] = [];
  private readonly at = new THREE.Vector3();

  constructor(scene: THREE.Scene, size = 5) {
    for (let i = 0; i < size; i++) {
      const light = new THREE.PointLight(0xffffff, 0, 1, 2); light.userData.pool = true; scene.add(light);
      this.slots.push({light, src: null, fade: 0});
    }
  }

  /** Called with every visible point light found this frame; returns true if it belongs to the pool. */
  static adopt(o: THREE.Object3D) {
    if (!(o as THREE.PointLight).isPointLight || o.userData.pool) return false;
    o.layers.set(HIDDEN);
    return true;
  }

  update(sources: THREE.PointLight[], cam: THREE.Vector3, dt: number) {
    // rank by how far inside its range the camera is; lights well out of range can't light anything nearby
    const ranked = sources.filter((l) => l.intensity > 0).map((l) => ({l, d: l.getWorldPosition(this.at).distanceTo(cam) - l.distance}))
      .filter((r) => r.d < 40).sort((a, b) => a.d - b.d).slice(0, this.slots.length).map((r) => r.l);
    const keep = new Set(ranked);
    for (const s of this.slots) if (s.src && !keep.has(s.src)) s.src = null;
    const placed = new Set(this.slots.map((s) => s.src));
    for (const l of ranked) if (!placed.has(l)) { const free = this.slots.find((s) => !s.src); if (free) { free.src = l; free.fade = 0; } }
    for (const s of this.slots) {
      const {light, src} = s;
      if (!src) { light.intensity = 0; continue; }
      s.fade = Math.min(1, s.fade + dt * FADE_IN);
      src.getWorldPosition(light.position);
      light.color.copy(src.color); light.distance = src.distance; light.decay = src.decay; light.intensity = src.intensity * s.fade;
    }
  }
}
