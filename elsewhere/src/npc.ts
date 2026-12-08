// Passengers as people with routines. Position is a pure function of (person, time), so it is
// consistent on- and off-screen and needs no saved state.
import * as THREE from 'three';
import {hash, PASSENGERS, State, TOWNSFOLK, EMBERFOLK} from './sim';
import {npcPos} from './society';
export {npcPos};
import {height, World} from './world';
import {figure, animate, setFar, Figure} from './art/figure';
import * as F from './far';

const FAR_CULL = 120; // metres
const NEAR = 25;      // metres; past this a person is drawn as one standing mesh
const NEW_PER_FRAME = 4; // far-world figures built per frame

export class People {
  readonly meshes = new Map<string, THREE.Group>();
  private figs = new Map<string, Figure>();
  calm = false; // reduced motion: smaller strides
  private newThisFrame = 0;
  constructor(private world: World) {}

  private mesh(pid: string) {
    let g = this.meshes.get(pid);
    if (g) return g;
    const f = figure(Number(pid.slice(1)));
    g = f.group;
    g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.userData.tag = {kind: 'npc', id: pid, label: ''}; this.world.targets.push(o); } });
    this.world.scene.add(g); this.meshes.set(pid, g); this.figs.set(pid, f);
    return g;
  }

  /** A far-world figure: residents (id w:i) and settled passengers (pid), tagged for talk. */
  private farMesh(key: string, seed: number, kind: string, id: string) {
    let g = this.meshes.get(key);
    if (g) return g;
    if (this.newThisFrame++ >= NEW_PER_FRAME) return null; // arriving in a hub: spread the building over frames
    const f = figure(seed); g = f.group;
    g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.userData.tag = {kind, id, label: ''}; this.world.targets.push(o); } });
    this.world.scene.add(g); this.meshes.set(key, g); this.figs.set(key, f);
    return g;
  }
  private updateFar(s: State, live: Set<string>) {
    const w = F.farAt(s.pos[0], s.pos[2]);
    if (!w) return;
    const k = F.FAR_IDS.indexOf(w), t = performance.now() / 1000;
    const place = (key: string, g: THREE.Group, x: number, z: number, inside: boolean) => {
      const prev = g.position.clone(); g.position.set(x, height(x, z), z); live.add(key);
      if (prev.distanceToSquared(g.position) > 1e-4) g.rotation.y = Math.atan2(x - prev.x, z - prev.z);
      g.visible = !inside && Math.hypot(x - s.pos[0], z - s.pos[2]) < 90;
      setFar(this.figs.get(key)!, Math.hypot(x - s.pos[0], z - s.pos[2]) > NEAR);
      animate(this.figs.get(key)!, Math.min(0.2, prev.distanceTo(g.position)), t, this.calm);
    };
    for (const f of F.folk(w)) {
      const {p, inside} = F.folkPos(w, f.i, s.minute), key = `far:${w}:${f.i}`;
      if (inside || Math.hypot(p[0] - s.pos[0], p[1] - s.pos[2]) > 90) { const g = this.meshes.get(key); if (g) g.visible = false; continue; }
      const g = this.farMesh(key, 1000 + k * 100 + f.i, 'farnpc', `${w}:${f.i}`);
      if (g) place(key, g, p[0], p[1], false);
    }
    Object.entries(s.far.settled).filter(([, sw]) => sw === w).forEach(([pid], i) => {
      const [x, z] = F.settledPos(w, i);
      const g = this.farMesh(`settled:${pid}`, Number(pid.slice(1)), 'settled', pid);
      if (g) place(`settled:${pid}`, g, x, z, false);
    });
  }

  active(s: State) { return [...TOWNSFOLK, ...EMBERFOLK].filter((p) => p !== s.pid).concat(s.rescued, Object.keys(s.stranded)); }

  update(s: State) {
    this.newThisFrame = 0;
    const live = new Set(this.active(s));
    const farLive = new Set<string>(); this.updateFar(s, farLive);
    for (const [pid, g] of this.meshes) if (!live.has(pid) && !farLive.has(pid)) g.visible = false;
    for (const pid of live) {
      const g = this.mesh(pid), {p, inside} = npcPos(s, pid), prev = g.position.clone();
      const onPlatform = p[1] > -8.6 && p[1] < -2 && Math.abs(p[0]) < 46;
      g.position.set(p[0], height(p[0], p[1]) + (onPlatform && p[0] < 500 ? 0.9 : 0), p[1]);
      if (prev.distanceToSquared(g.position) > 1e-4) g.rotation.y = Math.atan2(g.position.x - prev.x, g.position.z - prev.z);
      g.visible = !inside && Math.hypot(p[0] - s.pos[0], p[1] - s.pos[2]) < FAR_CULL; // beyond this they are a few pixels in fog
      if (!g.visible) continue;
      const f = this.figs.get(pid)!, t = performance.now() / 1000, moved = Math.min(0.2, prev.distanceTo(g.position));
      setFar(f, Math.hypot(p[0] - s.pos[0], p[1] - s.pos[2]) > NEAR);
      animate(f, moved, t, this.calm);
      f.group.children[0]!.position.y = s.stranded[pid] ? Math.abs(Math.sin(t * 3.3)) * 0.15 : 0; // stranded wave for help
    }
  }
}

export const passenger = (pid: string) => PASSENGERS.find((p) => p.id === pid)!;
