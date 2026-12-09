// Driving the far-world vehicles (Tier B): the player takes the wheel of the Thornwald carrier, the Saltmere
// ferry or an airship. Drawing and input only. The trip itself stays a timed voyage in far.ts; driving well
// just gets you there sooner, and the crew keeps you on the timetable if you fall behind.
import * as THREE from 'three';
import {hash} from './sim';
import {FAR, FarId, farHeight} from './far';
import {height, riverX, WATER_Y} from './world';
import {carrier, ferry, airship} from './art/vehicles';
import {tree, boulder} from './art/trees';
import {flatColour} from './art/materials';

export type Mode = 'road' | 'boat' | 'air';
const EDGE = 236;          // the valley terrain ends here; beyond it the corridor is the only land
const CRUISE = 132;        // airship height: clear of every rim
const SPEC: Record<Mode, {top: number; half: number; accel: number; turn: number}> = {
  road: {top: 26, half: 8, accel: 7, turn: 1.6},
  boat: {top: 20, half: 16, accel: 4, turn: 1.0},
  air: {top: 34, half: 40, accel: 5, turn: 0.8},
};
export interface Controls {throttle: number; steer: number; climb: number}
export interface DriveView {pos: THREE.Vector3; yaw: number; cam: THREE.Vector3; target: THREE.Vector3; speed: number; throttle: number; hit: boolean; done: boolean}

/** The path from the valley terminal to the far gate (or the far mast for airships), as control points. */
function controlPoints(w: FarId): THREE.Vector3[] {
  const d = FAR[w], t = d.terminal, end = new THREE.Vector3(d.cx, 0, d.cz - 170), v = (x: number, z: number) => new THREE.Vector3(x, 0, z);
  const mid = (k: number, wob: number) => v(THREE.MathUtils.lerp(-40, end.x, k) + Math.sin(k * 9) * wob, THREE.MathUtils.lerp(EDGE, end.z, k));
  if (d.mode === 'road') return [v(t.x, t.z), v(t.x, t.z + 40), v(-40, 150), v(-40, 196), v(-40, EDGE + 8), mid(0.3, 60), mid(0.6, 50), mid(0.85, 30), v(end.x, end.z - 30), end];
  if (d.mode === 'boat') {
    const pts = [v(t.x - 9, t.z + 2.8)];
    for (let z = 0; z <= 180; z += 30) pts.push(v(riverX(z), z));
    const rx = riverX(EDGE);
    pts.push(v(rx, 200), v(rx, EDGE + 8));
    for (const k of [0.3, 0.6, 0.85]) pts.push(v(THREE.MathUtils.lerp(rx, end.x, k) + Math.sin(k * 7) * 70, THREE.MathUtils.lerp(EDGE, end.z, k)));
    pts.push(v(end.x, end.z - 30), end);
    return pts;
  }
  const hub = v(d.cx + 6, d.cz + 40);
  return [v(t.x, t.z + 3), v(t.x, t.z + 60), mid(0.35, 40), mid(0.7, 40), v(d.cx, d.cz - 120), hub];
}

/** A route sampled every 4 m with its own height profile. */
class Route {
  p: THREE.Vector3[] = []; tan: THREE.Vector3[] = []; len = 0;
  constructor(readonly w: FarId, readonly mode: Mode) {
    const curve = new THREE.CatmullRomCurve3(controlPoints(w), false, 'centripetal');
    const n = Math.ceil(curve.getLength() / 4);
    this.p = curve.getSpacedPoints(n); this.len = curve.getLength();
    for (let i = 0; i <= n; i++) this.tan.push(curve.getTangentAt(i / n).setY(0).normalize());
    const tunnelY = height(this.p.find((q) => q.z > 190)!.x, 190);
    const lastValley = this.p.findIndex((q) => q.z > EDGE);
    this.p.forEach((q, i) => {
      const u = i * this.len / n, k = Math.max(0, (i - lastValley) / (n - lastValley));
      if (mode === 'boat') q.y = WATER_Y;
      else if (mode === 'road') q.y = q.z < 190 ? height(q.x, q.z) : THREE.MathUtils.lerp(tunnelY, 2, k) + 3 * Math.sin(u * 0.012) * Math.min(1, k * 8);
      else {
        const start = height(this.p[0]!.x, this.p[0]!.z), end = farHeight(w, q.x, q.z);
        const up = THREE.MathUtils.smoothstep(u, 0, 220), down = THREE.MathUtils.smoothstep(u, this.len - 170, this.len);
        q.y = THREE.MathUtils.lerp(THREE.MathUtils.lerp(start, CRUISE, up), end + 0.5, down);
      }
    });
  }
  /** Position and tangent at distance u along the route. */
  at(u: number, out = new THREE.Vector3()) {
    const f = Math.max(0, Math.min(this.p.length - 1.001, u / this.len * (this.p.length - 1))), i = Math.floor(f);
    return out.lerpVectors(this.p[i]!, this.p[i + 1]!, f - i);
  }
  dir(u: number) { const f = Math.max(0, Math.min(this.tan.length - 1, Math.round(u / this.len * (this.tan.length - 1)))); return this.tan[f]!; }
}

/** Hills rising either side of the line: flat for `flat` metres, then up to about 40 m. */
const bank = (a: number, flat: number) => 40 * THREE.MathUtils.smoothstep(a, flat, flat + 110) + (a > flat ? Math.min(3, (a - flat) * 0.3) : 0);
const dark = (c: number, k: number) => new THREE.Color(c).multiplyScalar(k);
/** The land along the route outside the valley: a strip of terrain, gates, props and hazards. Built once per trip. */
interface Hazard {u: number; v: number; y: number; r: number; hit?: boolean}
function corridor(r: Route, group: THREE.Group): Hazard[] {
  const d = FAR[r.w], col = new THREE.Color(), hz: Hazard[] = [];
  const first = r.p.findIndex((q) => q.z > (r.mode === 'air' ? EDGE : 188)), last = r.mode === 'air' ? r.p.findIndex((q) => q.z > d.cz - 166) : r.p.length - 1;
  const step = 2, rows = Math.floor((last - first) / step), W = r.mode === 'air' ? 220 : 120, cols = 28;
  // rows fan out along a heavily smoothed direction so the wide strip never folds over itself on bends
  const smoothTan = (k: number) => { const t = new THREE.Vector3(); for (let j = -24; j <= 24; j++) t.add(r.tan[Math.max(0, Math.min(r.tan.length - 1, k + j))]!); return t.normalize(); };
  const pos = new Float32Array((rows + 1) * (cols + 1) * 3), clr = new Float32Array(pos.length), idx: number[] = [];
  const base = {road: 0x587536, boat: 0x4e6a34, air: 0x6f6a62}[r.mode];
  for (let i = 0; i <= rows; i++) {
    // inside the valley the strip is only the floor of the gallery; the valley's own terrain is everywhere else
    const q = r.p[first + i * step]!, t = smoothTan(first + i * step), k = i / rows, wide = q.z < EDGE ? 12 : W;
    for (let j = 0; j <= cols; j++) {
      const v = (j / cols * 2 - 1) * wide, a = Math.abs(v), x = q.x - t.z * v, z = q.z + t.x * v, n = hash(Math.round(x / 6), Math.round(z / 6), 5);
      let y: number;
      if (r.mode === 'road') y = q.y - 0.05 + bank(a, 9) + (a > 20 ? n * 4 : 0);
      else if (r.mode === 'boat') y = a < 20 ? WATER_Y - 2.5 : WATER_Y + 0.6 + bank(a, 20) + n * 3;
      else y = 10 + ((a / W) ** 2) * 90 + n * 25 + 20 * Math.sin(z * 0.01 + x * 0.007);
      const o = (i * (cols + 1) + j) * 3; pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
      col.set(r.mode === 'road' && a < 4 ? 0x7a6446 : r.mode === 'boat' && a < 24 ? 0x5a5440 : base).lerp(new THREE.Color(d.ground), THREE.MathUtils.smoothstep(k, 0.55, 1) * 0.8);
      if (r.mode === 'air' && y > 90) col.set(0xe9eef2);
      col.offsetHSL(0, 0, n * 0.06 - 0.03).toArray(clr, o);
      if (i < rows && j < cols) { const p0 = i * (cols + 1) + j; idx.push(p0, p0 + cols + 1, p0 + 1, p0 + 1, p0 + cols + 1, p0 + cols + 2); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(clr, 3)); g.setIndex(idx); g.computeVertexNormals();
  const land = new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.95})); land.receiveShadow = true; group.add(land);
  const add = (m: THREE.Object3D) => { group.add(m); return m; };
  // water ribbon for the ferry, a cloud sea for the airships
  if (r.mode === 'boat') {
    const wg = g.clone(); const wp = wg.attributes.position!;
    for (let i = 0; i < wp.count; i++) wp.setY(i, WATER_Y);
    wg.deleteAttribute('color'); wg.computeVertexNormals();
    add(new THREE.Mesh(wg, new THREE.MeshStandardMaterial({color: 0x1f3d48, roughness: 0.45, metalness: 0, transparent: true, opacity: 0.9})));
  }
  // gates: a tunnel through the valley ridge for road and river, and a cliff face with a portal at the far end
  const rock = new THREE.MeshStandardMaterial({color: 0x5b554c, roughness: 1, side: THREE.DoubleSide, flatShading: true});
  if (r.mode !== 'air') {
    // a stone gallery carries road or river under the ridge; it shows above ground where the rim is still low
    const a = r.p.find((q) => q.z > 198)!, b = r.p.find((q) => q.z > EDGE + 6)!, len = Math.hypot(b.x - a.x, b.z - a.z);
    const tube = add(new THREE.Mesh(new THREE.CylinderGeometry(7, 7, len, 18, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), rock));
    tube.position.set((a.x + b.x) / 2, a.y - 0.5, (a.z + b.z) / 2); tube.lookAt(b.x, a.y - 0.5, b.z);
    const ring = add(new THREE.Mesh(new THREE.TorusGeometry(7.3, 0.7, 6, 18, Math.PI), new THREE.MeshStandardMaterial({color: 0x7d766a, roughness: 1, flatShading: true})));
    ring.position.set(a.x, a.y - 0.5, a.z); ring.lookAt(b.x, a.y - 0.5, b.z);
    add(wall(r.w, 'valley', a.x)); add(wall(r.w, 'far', d.cx));
  } else add(wall(r.w, 'far', null));
  // props: trees along the road, reeds and ruins along the river, cloud banks under the airship
  const props = r.mode === 'air' ? new THREE.SphereGeometry(1, 7, 5) : r.mode === 'boat' ? boulder(3, 0x6d6556) : tree(r.w === 'overgrowth' ? 'conifer' : 'broad', 41);
  const pm = r.mode === 'air' ? new THREE.MeshStandardMaterial({color: 0xf2f4f6, roughness: 1, transparent: true, opacity: 0.88, flatShading: true}) : flatColour();
  const N = r.mode === 'air' ? 90 : 160, inst = new THREE.InstancedMesh(props, pm, N), m4 = new THREE.Matrix4(), qv = new THREE.Quaternion(), sv = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const k = first + Math.floor(hash(i, 1, 77) * (last - first)), q = r.p[k]!, t = r.tan[k]!, side = hash(i, 2, 77) < 0.5 ? -1 : 1;
    const v = side * (r.mode === 'air' ? 30 + hash(i, 3, 77) * 200 : r.mode === 'boat' ? 24 + hash(i, 3, 77) * 50 : 12 + hash(i, 3, 77) * 55);
    const x = q.x - t.z * v, z = q.z + t.x * v, sc = r.mode === 'air' ? 14 + hash(i, 4, 77) * 22 : 1.6 + hash(i, 4, 77) * 1.6;
    const y = r.mode === 'air' ? 60 + hash(i, 5, 77) * 30 : r.mode === 'boat' ? WATER_Y + 0.6 + bank(Math.abs(v), 20) : q.y + bank(Math.abs(v), 9) - 0.3;
    qv.setFromAxisAngle(new THREE.Vector3(0, 1, 0), hash(i, 6, 77) * 6.28); sv.set(sc, r.mode === 'air' ? sc * 0.35 : sc, sc);
    inst.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), qv, sv));
  }
  inst.castShadow = r.mode !== 'air'; add(inst);
  // hazards on the line: fallen logs and rockfalls, snags and wreckage, storm cells
  const hzGeo = r.mode === 'road' ? new THREE.CylinderGeometry(0.45, 0.45, 5, 7).rotateZ(Math.PI / 2) : r.mode === 'boat' ? boulder(7, 0x4a4438) : new THREE.SphereGeometry(1, 8, 6);
  const hzMat = r.mode === 'air' ? new THREE.MeshStandardMaterial({color: 0x3a3f4a, roughness: 1, transparent: true, opacity: 0.8, emissive: 0x2a3550, emissiveIntensity: 0.4}) : new THREE.MeshStandardMaterial({color: r.mode === 'road' ? 0x5a4030 : 0x4a4438, roughness: 1, flatShading: true});
  const S = SPEC[r.mode], every = r.mode === 'air' ? 90 : 55;
  for (let u = 300; u < r.len - 80; u += every * (0.7 + hash(u, 8) * 0.6)) {
    const v = (hash(u, 9) * 2 - 1) * S.half * 0.7, rad = r.mode === 'air' ? 9 + hash(u, 10) * 6 : r.mode === 'boat' ? 2.2 : 1.6;
    const c = r.at(u), t = r.dir(u), m = new THREE.Mesh(hzGeo, hzMat), y = r.mode === 'air' ? c.y + (hash(u, 11) * 2 - 1) * 14 : r.mode === 'boat' ? WATER_Y + 0.2 : c.y + 0.45;
    m.position.set(c.x - t.z * v, y, c.z + t.x * v); m.scale.setScalar(r.mode === 'air' ? rad : r.mode === 'boat' ? 0.6 : 1); m.rotation.y = Math.atan2(t.x, t.z) + (hash(u, 12) - 0.5);
    if (r.mode !== 'air') m.castShadow = true;
    add(m); hz.push({u, v, y: y - c.y, r: rad});
  }
  return hz;
}
/** A cliff face that closes off the edge of the valley or a far region, with a dark portal where the route passes. */
function wall(w: FarId, which: 'valley' | 'far', gate: number | null) {
  const d = FAR[w], far = which === 'far', z = far ? d.cz - 165.5 : EDGE - 0.5, x0 = far ? d.cx : 0, half = far ? 170 : EDGE;
  const g = new THREE.PlaneGeometry(half * 2, 1, 48, 1), p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + x0, top = p.getY(i) > 0;
    p.setXYZ(i, x, top ? (far ? farHeight(w, x, d.cz - 165) : height(x, EDGE - 1)) + 0.5 : -40, z + (top ? 0 : (far ? -6 : 6)));
  }
  g.computeVertexNormals();
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({color: far ? dark(d.ground, 0.7) : 0x5b554c, roughness: 1, side: THREE.DoubleSide})));
  if (gate !== null) {
    const y = far ? 0 : height(gate, 190), portal = new THREE.Mesh(new THREE.CircleGeometry(7, 16, 0, Math.PI), new THREE.MeshBasicMaterial({color: 0x07080a}));
    portal.position.set(gate, y - 1, z + (far ? -0.3 : 0.3)); if (!far) portal.rotation.y = Math.PI; grp.add(portal);
    const lampM = new THREE.MeshStandardMaterial({color: 0xffc77a, emissive: 0xffb05a, emissiveIntensity: 2});
    for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), lampM); l.position.set(gate + s * 8, y + 4, z + (far ? -0.8 : 0.8)); grp.add(l); }
  }
  return grp;
}

/** One trip at the helm. */
export class Drive {
  readonly group = new THREE.Group();
  private route: Route;
  private hazards: Hazard[];
  private mesh: THREE.Group;
  private u = 0; private v = 0; private yawRel = 0; private speed = 0; private lift = 0; private shake = 0;
  hits = 0;
  constructor(scene: THREE.Scene, readonly w: FarId, readonly home: boolean) {
    const d = FAR[w];
    this.route = new Route(w, d.mode);
    this.hazards = corridor(this.route, this.group);
    this.mesh = d.mode === 'road' ? carrier() : d.mode === 'boat' ? ferry() : airship(w === 'still' ? 0xb9a27a : 0x8e9aa1);
    this.group.add(this.mesh); scene.add(this.group);
  }
  get mode() { return FAR[this.w].mode; }
  /** Distance along the outbound route; the trip home runs it backwards. */
  private along(u: number) { return this.home ? this.route.len - u : u; }
  /** Advance one frame. `sched` (0..1) is how far the timetable says the trip should be. */
  step(c: Controls, dt: number, sched: number, onHit: () => void): DriveView {
    const S = SPEC[this.mode], R = this.route;
    // throttle and steering; yawRel > 0 turns left, v > 0 is left of the line
    const want = c.throttle > 0 ? S.top * c.throttle : c.throttle < 0 ? -S.top * 0.25 : this.speed * 0.98;
    this.speed += (want - this.speed) * Math.min(1, dt * S.accel / S.top * 3);
    this.yawRel = THREE.MathUtils.clamp(this.yawRel - c.steer * S.turn * dt * (0.4 + Math.abs(this.speed) / S.top), -0.9, 0.9) * (1 - dt * 0.6);
    this.u += Math.cos(this.yawRel) * this.speed * dt;
    this.v += Math.sin(this.yawRel) * this.speed * dt;
    if (Math.abs(this.v) > S.half) { this.v = Math.sign(this.v) * S.half; this.speed *= 1 - dt * 2; this.yawRel *= 0.9; } // scraping the verge
    this.lift = THREE.MathUtils.clamp(this.lift + c.climb * 14 * dt, -45, 25);
    // the crew keeps the timetable: you can be early, never late
    if (this.u < sched * R.len) { this.u = sched * R.len; this.speed = Math.max(this.speed, S.top * 0.5); }
    this.u = Math.max(0, this.u);
    const ua = this.along(this.u), base = R.at(ua), t = R.dir(ua).clone().multiplyScalar(this.home ? -1 : 1);
    const ends = Math.min(1, Math.min(ua, R.len - ua) / 200), lift = this.mode === 'air' ? this.lift * ends : 0;
    const pos = new THREE.Vector3(base.x + t.z * this.v, base.y + lift, base.z - t.x * this.v);
    if (this.mode === 'boat') pos.y += 0.15 * Math.sin(performance.now() / 600);
    if (this.mode === 'air') pos.y += 0.4 * Math.sin(performance.now() / 1300);
    // hazards (stored right-of-line on the outbound trip): a hit costs most of your speed
    let hit = false;
    for (const h of this.hazards) {
      if (h.hit || Math.abs(h.u - ua) > h.r + 3) continue;
      const hv = this.home ? h.v : -h.v, dy = this.mode === 'air' ? h.y - lift : 0;
      if (Math.hypot(hv - this.v, dy) < h.r + (this.mode === 'air' ? 3 : 1.6)) { h.hit = true; hit = true; this.hits++; this.speed *= 0.35; this.shake = 1; onHit(); }
    }
    this.shake = Math.max(0, this.shake - dt * 2);
    const yaw = Math.atan2(t.x, t.z) + this.yawRel;
    this.mesh.position.copy(pos); this.mesh.rotation.set(-this.yawRel * (this.mode === 'air' ? 0.5 : 0.12) * Math.min(1, Math.abs(this.speed) / S.top), yaw - Math.PI / 2, 0, 'YXZ');
    // a chase camera behind and above
    const back = this.mode === 'air' ? 26 : this.mode === 'boat' ? 13 : 10, up = this.mode === 'air' ? 7 : 3.6;
    const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const cam = pos.clone().addScaledVector(fwd, -back).setY(pos.y + up);
    if (this.shake) cam.add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, 0).multiplyScalar(this.shake * 0.5));
    const target = pos.clone().addScaledVector(fwd, 12).setY(pos.y + 1.5);
    return {pos, yaw, cam, target, speed: this.speed, throttle: Math.abs(this.speed) / S.top, hit, done: this.u >= R.len - 3};
  }
  /** How far along the trip is, 0..1 (for the HUD). */
  get progress() { return this.u / this.route.len; }
  dispose() {
    this.group.removeFromParent();
    this.group.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose?.(); });
  }
}
