// Passengers as people with routines. Position is a pure function of (person, time), so it is
// consistent on- and off-screen and needs no saved state.
import * as THREE from 'three';
import {hash, PASSENGERS, State, TOWNSFOLK, EMBERFOLK, ZONES} from './sim';
import {height, World} from './world';

type P = [number, number];
const HOMES: P[] = [[-60, 40], [-42, 40], [-2, 40], [52, 40], [70, 40], [-20, 39]];
const SPOTS: P[] = [[35, 25], [0, 6], [9, 30], [-80, 70], [72, -16], [-138, -116], [-30, 27], [20, 28]];

const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function along(path: P[], t: number): P {
  const segs = path.length - 1, k = Math.min(segs - 1, Math.floor(t * segs));
  return lerp(path[k]!, path[k + 1]!, t * segs - k);
}

export function npcPos(s: State, pid: string): {p: P; inside: boolean} {
  const zone = s.stranded[pid];
  if (zone) {
    const r = ZONES[zone], i = Number(pid.slice(1));
    return {p: [r.minX + 15 + hash(s.seed, i, 31) * (r.maxX - r.minX - 30), r.minZ + 15 + hash(s.seed, i, 32) * (r.maxZ - r.minZ - 30)], inside: false};
  }
  const i = Number(pid.slice(1)), m = s.minute, h = (m % 1440) / 60;
  if (EMBERFOLK.includes(pid)) { // Emberline residents keep to the cavern
    const spot = ([[690, 24], [630, 2], [605, 44], [720, -50], [650, -20], [585, -36]] as P[])[i % 6]!;
    return {p: [spot[0] + Math.sin(m / 50 + i) * 3, spot[1] + Math.cos(m / 60 + i) * 3], inside: h < 6};
  }
  const home = HOMES[i % HOMES.length]!, door: P = [home[0], 34], street: P = [home[0], 28];
  let spot = SPOTS[Math.floor(hash(s.seed, i, 3) * SPOTS.length)]!;
  if (m >= 1440 && hash(s.seed, i, Math.floor(m / 1440)) < 0.25) spot = [ZONES.east.minX - 8, (i % 7) * 6 - 18]; // curious onlookers
  const wander = (t: number): P => [spot[0] + Math.sin(t / 40 + i) * 3, spot[1] + Math.cos(t / 55 + i) * 3];
  const out = [home, door, street, wander(m)];
  if (m < 1035) return {p: along([[-11 + (i % 4) * 4, -8], [0, -3], [0, 1], [0, 14], wander(m)], Math.max(0, (m - 997) / 38)), inside: false};
  if (h >= 7 && h < 7.5) return {p: along(out, (h - 7) * 2), inside: false};
  if (h >= 7.5 && h < 19) return {p: wander(m), inside: false};
  if (h >= 19 && h < 19.5) return {p: along(out.slice().reverse(), (h - 19) * 2), inside: false};
  return {p: home, inside: true};
}

export class People {
  readonly meshes = new Map<string, THREE.Group>();
  constructor(private world: World) {}

  private mesh(pid: string) {
    let g = this.meshes.get(pid);
    if (g) return g;
    const i = Number(pid.slice(1)), coat = new THREE.Color().setHSL(hash(i, 1), 0.35, 0.3 + hash(i, 2) * 0.25);
    g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 1.25, 10), new THREE.MeshStandardMaterial({color: coat, roughness: 0.9}));
    body.position.y = 0.8;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshStandardMaterial({color: new THREE.Color().setHSL(0.07, 0.35, 0.35 + hash(i, 3) * 0.35)}));
    head.position.y = 1.6;
    const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.5, 8), new THREE.MeshStandardMaterial({color: 0x2a2a30}));
    legs.position.y = 0.2;
    for (const m of [body, head, legs]) { m.castShadow = true; m.userData.tag = {kind: 'npc', id: pid, label: ''}; g.add(m); this.world.targets.push(m); }
    this.world.scene.add(g); this.meshes.set(pid, g);
    return g;
  }

  active(s: State) { return [...TOWNSFOLK, ...EMBERFOLK].filter((p) => p !== s.pid).concat(s.rescued, Object.keys(s.stranded)); }

  update(s: State) {
    const live = new Set(this.active(s));
    for (const [pid, g] of this.meshes) if (!live.has(pid)) g.visible = false;
    for (const pid of live) {
      const g = this.mesh(pid), {p, inside} = npcPos(s, pid), prev = g.position.clone();
      const onPlatform = p[1] > -8.6 && p[1] < -2 && Math.abs(p[0]) < 46;
      g.position.set(p[0], height(p[0], p[1]) + (onPlatform && p[0] < 500 ? 0.9 : 0), p[1]);
      if (prev.distanceToSquared(g.position) > 1e-4) g.rotation.y = Math.atan2(g.position.x - prev.x, g.position.z - prev.z);
      g.visible = !inside;
      g.children[0]!.position.y = 0.8 + (s.stranded[pid] ? Math.abs(Math.sin(performance.now() / 300)) * 0.15 : 0);
    }
  }
}

export const passenger = (pid: string) => PASSENGERS.find((p) => p.id === pid)!;
