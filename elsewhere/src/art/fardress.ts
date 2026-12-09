// Set dressing for the four far worlds: hub life (stalls, lanterns, bunting) and each world's own character.
// Decoration only: no colliders, no tags, no game state. Everything is instanced so each world costs a
// handful of draw calls, and it sits beyond the valley camera's far plane, so it is culled there.
import * as THREE from 'three';
import {hash} from '../sim';
import {FAR, FarId, farHeight, FAR_WATER} from '../far';
import {tree, boulder} from './trees';
import {flatColour} from './materials';

type Place = {x: number; z: number; y: number; s: number; r: number};
const std = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.85, flatShading: true, ...extra});
const glow = (color: number, i = 1.6) => std(color, {emissive: color, emissiveIntensity: i});

/** One instanced mesh from a list of placements (position, uniform scale, yaw). */
function scatter(geo: THREE.BufferGeometry, m: THREE.Material, at: Place[], shadow = false, squash = 1) {
  const im = new THREE.InstancedMesh(geo, m, at.length), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  at.forEach((p, i) => im.setMatrixAt(i, mx.compose(new THREE.Vector3(p.x, p.y, p.z), q.setFromAxisAngle(up, p.r), new THREE.Vector3(p.s, p.s * squash, p.s))));
  im.castShadow = shadow; im.receiveShadow = true; im.computeBoundingSphere();
  return im;
}

export class FarDress {
  readonly group = Object.assign(new THREE.Group(), {userData: {noBatch: true}}); // animated parts: keep out of static batching
  private spin: THREE.Object3D[] = [];
  private bob: {o: THREE.Object3D; y: number; k: number}[] = [];
  private motes?: THREE.Points;

  constructor(readonly w: FarId) {
    const d = FAR[w], k = ['overgrowth', 'still', 'drowned', 'unwritten'].indexOf(w);
    const rnd = (i: number, j: number) => hash(k, i, j, 313);
    /** n spots in a ring band around the hub centre, on the ground. */
    const ring = (n: number, r0: number, r1: number, salt: number, s0 = 1, s1 = 1): Place[] => Array.from({length: n}, (_, i) => {
      const a = rnd(i, salt) * 6.283, r = r0 + rnd(i, salt + 1) * (r1 - r0), x = d.cx + Math.cos(a) * r, z = d.cz + Math.sin(a) * r;
      return {x, z, y: farHeight(w, x, z), s: s0 + rnd(i, salt + 2) * (s1 - s0), r: rnd(i, salt + 3) * 6.283};
    });
    this.hub(d.cx, d.cz, w);
    if (w === 'overgrowth') this.overgrowth(ring);
    else if (w === 'still') this.still(ring);
    else if (w === 'drowned') this.drowned(ring);
    else this.unwritten(ring, d.cx, d.cz);
  }

  /** Market stalls, a lantern ring and bunting round every hub square: these are places people live. */
  private hub(cx: number, cz: number, w: FarId) {
    const y = (x: number, z: number) => farHeight(w, x, z), awn = {overgrowth: 0xb5662e, still: 0x2f6f9c, drowned: 0xc8a640, unwritten: 0x7fc6d6}[w];
    const stall = new THREE.Group();
    const wood = std(0x6b4a30), cloth = std(awn, {side: THREE.DoubleSide});
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 5), wood); p.position.set(sx * 1.3, 1.2, sz * 0.9); stall.add(p); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(3, 0.08, 2.2).rotateX(0.18), cloth); top.position.y = 2.5; stall.add(top);
    const table = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.2), wood); table.position.y = 0.9; stall.add(table);
    const goods = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.4), std(0xc9a66b)); goods.position.set(-0.6, 1.15, 0); stall.add(goods, goods.clone().translateX(1.1));
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * 6.283 + 0.4, x = cx + Math.cos(a) * 19, z = cz + Math.sin(a) * 19, s = stall.clone();
      s.position.set(x, y(x, z), z); s.rotation.y = -a + Math.PI / 2; this.group.add(s);
    }
    // lantern posts round the square, lit all day (they are cheap emissive spheres, not real lights)
    const posts: Place[] = [], heads: Place[] = [];
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = cx + Math.cos(a) * 26, z = cz + Math.sin(a) * 26; posts.push({x, z, y: y(x, z), s: 1, r: 0}); heads.push({x, z, y: y(x, z) + 2.9, s: 1, r: 0}); }
    this.group.add(scatter(new THREE.CylinderGeometry(0.07, 0.1, 3, 5).translate(0, 1.5, 0), std(0x2c2a28), posts, true));
    this.group.add(scatter(new THREE.SphereGeometry(0.22, 8, 6), glow(0xffc27a, 2.2), heads));
    // bunting: little flags strung between alternate posts
    const fg = new THREE.ConeGeometry(0.18, 0.35, 3).rotateX(Math.PI), colours = [0xc84a3a, 0xe0b84a, 0x3a7ac8, 0xf0ece0];
    const mats = colours.map((c) => std(c, {side: THREE.DoubleSide}));
    const per = colours.map(() => [] as Place[]);
    for (let i = 0; i < 12; i++) for (let j = 1; j < 8; j++) {
      const a0 = i / 12 * 6.283, a1 = (i + 1) / 12 * 6.283, t = j / 8, x = cx + Math.cos(a0 + (a1 - a0) * t) * 26, z = cz + Math.sin(a0 + (a1 - a0) * t) * 26;
      per[(i + j) % 4]!.push({x, z, y: y(x, z) + 2.7 - Math.sin(t * Math.PI) * 0.6, s: 1, r: a0});
    }
    per.forEach((p, i) => this.group.add(scatter(fg, mats[i]!, p)));
    // a well at the centre of the square
    const well = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.3, 0.9, 12, 1, true), std(0x8a8378, {side: THREE.DoubleSide}));
    well.position.set(cx, y(cx, cz) + 0.45, cz); this.group.add(well);
  }

  private overgrowth(ring: (n: number, r0: number, r1: number, salt: number, s0?: number, s1?: number) => Place[]) {
    // giant ferns, glowing mushrooms, a few ancient trees, and fireflies in the gloom
    const frond = new THREE.ConeGeometry(0.5, 3, 4).rotateX(1.1).translate(0, 0.6, 1.2), fern = new THREE.BufferGeometry();
    const fronds = Array.from({length: 6}, (_, i) => frond.clone().rotateY(i / 6 * 6.283));
    fern.copy(mergeAll(fronds));
    this.group.add(scatter(fern, std(0x3f6e2c, {side: THREE.DoubleSide}), ring(160, 30, 140, 10, 0.7, 1.6), false, 0.8));
    const caps = ring(70, 28, 120, 20, 0.6, 1.8);
    this.group.add(scatter(new THREE.CylinderGeometry(0.08, 0.12, 0.5, 5).translate(0, 0.25, 0), std(0xd8d0b8), caps));
    this.group.add(scatter(new THREE.SphereGeometry(0.35, 8, 5, 0, 6.283, 0, 1.4).translate(0, 0.5, 0), glow(0x7ae0c8, 1.4), caps));
    this.group.add(scatter(tree('broad', 77), flatColour(), ring(12, 90, 140, 30, 3.2, 4.2), true));
    this.addMotes(0xd8ff7a, 260, 0.12, 0.5, 5);
  }
  private still(ring: (n: number, r0: number, r1: number, salt: number, s0?: number, s1?: number) => Place[]) {
    // snow-laden pines, drifts, a frozen cairn line, falling snow
    const pine = tree('conifer', 51), col = pine.attributes.color!;
    for (let i = 0; i < col.count; i++) if (col.getY(i) > col.getX(i)) col.setXYZ(i, 0.82, 0.86, 0.9); // needles carry snow
    this.group.add(scatter(pine, flatColour(), ring(70, 45, 145, 10, 0.8, 1.4), true));
    this.group.add(scatter(new THREE.SphereGeometry(1, 10, 6), std(0xf4f7fa, {roughness: 1}), ring(60, 30, 140, 20, 2, 6), false, 0.25));
    const cairns = ring(30, 40, 120, 30, 0.6, 1.2);
    this.group.add(scatter(boulder(9, 0x6d7278), flatColour(), cairns.flatMap((p) => [p, {...p, y: p.y + 0.9 * p.s, s: p.s * 0.7}, {...p, y: p.y + 1.6 * p.s, s: p.s * 0.45}])));
    this.addMotes(0xffffff, 600, 0.09, 0, 20, true);
  }
  private drowned(ring: (n: number, r0: number, r1: number, salt: number, s0?: number, s1?: number) => Place[]) {
    // stilt walkways, buoys bobbing, half-sunk hulls, reeds, and a lighthouse
    const reeds = ring(220, 40, 150, 10, 0.6, 1.3).map((p) => ({...p, y: Math.max(p.y, FAR_WATER - 0.4)}));
    this.group.add(scatter(new THREE.ConeGeometry(0.06, 2.2, 3).translate(0, 1.1, 0), std(0x9c9a5a), reeds));
    const buoys = ring(14, 40, 120, 20).filter((p) => p.y < FAR_WATER), bobbing = new THREE.Group(); // nested: static-mesh batching must not freeze them
    this.group.add(bobbing);
    for (const p of buoys) {
      const b = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.2, 8), std(p.s > 0.5 ? 0xc84a3a : 0xe0b84a)); b.position.set(p.x, FAR_WATER, p.z);
      bobbing.add(b); this.bob.push({o: b, y: FAR_WATER + 0.3, k: p.r});
    }
    const hull = new THREE.CylinderGeometry(1.4, 1.4, 7, 10, 1, true, 0, Math.PI).rotateZ(Math.PI / 2);
    this.group.add(scatter(hull, std(0x4a3a2c, {side: THREE.DoubleSide}), ring(8, 60, 130, 30, 0.8, 1.3).map((p) => ({...p, y: FAR_WATER + 0.3}))));
    const d = FAR.drowned, walk: Place[] = [], posts: Place[] = [];
    for (let i = 0; i < 40; i++) { const x = d.cx - 60 + i * 3, z = d.cz + 30 + Math.sin(i * 0.3) * 6; walk.push({x, z, y: FAR_WATER + 0.9, s: 1, r: 0}); posts.push({x, z, y: FAR_WATER - 1, s: 1, r: 0}); }
    this.group.add(scatter(new THREE.BoxGeometry(3.1, 0.12, 1.6), std(0x8a6446), walk, true));
    this.group.add(scatter(new THREE.CylinderGeometry(0.1, 0.1, 2, 5).translate(0, 1, 0), std(0x4a3b2c), posts));
    const lh = new THREE.Group(), lx = d.cx + 110, lz = d.cz - 70;
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, 16, 10), std(0xe8e2d2)); tower.position.y = 8; lh.add(tower);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 2, 10), std(0xb83a2c)); band.position.y = 10; lh.add(band);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), glow(0xfff0c0, 3)); lamp.position.y = 17; lh.add(lamp);
    lh.position.set(lx, farHeight('drowned', lx, lz), lz); this.group.add(lh);
    this.addMotes(0xdfe8ea, 120, 0.08, 0.3, 3); // drifting spray
  }
  private unwritten(ring: (n: number, r0: number, r1: number, salt: number, s0?: number, s1?: number) => Place[], cx: number, cz: number) {
    // floating cubes that turn slowly, glowing ground lines, crystal "trees", and a monolith at the square
    const cubes = new THREE.Group(), cm = std(0xa9adb3, {metalness: 0.4, roughness: 0.3}), gm = glow(0x7fe3ff, 1.2);
    ring(40, 30, 140, 10, 0.6, 2.5).forEach((p, i) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), i % 4 ? cm : gm); c.position.set(p.x, p.y + 4 + p.s * 3, p.z); c.scale.setScalar(p.s); c.rotation.set(p.r, p.r * 2, 0);
      cubes.add(c); this.spin.push(c); this.bob.push({o: c, y: c.position.y, k: p.r});
    });
    this.group.add(cubes);
    const pts: number[] = [];
    for (let i = -6; i <= 6; i++) { const o = i * 22; pts.push(cx - 140, 0, cz + o, cx + 140, 0, cz + o, cx + o, 0, cz - 140, cx + o, 0, cz + 140); }
    const lg = new THREE.BufferGeometry(), lp = new Float32Array(pts), seg = 24, dense: number[] = [];
    // drape each line over the terraces in short pieces so it sits on the ground
    for (let i = 0; i < lp.length; i += 6) for (let j = 0; j < seg; j++) {
      const a = j / seg, b = (j + 1) / seg, x0 = lp[i]! + (lp[i + 3]! - lp[i]!) * a, z0 = lp[i + 2]! + (lp[i + 5]! - lp[i + 2]!) * a, x1 = lp[i]! + (lp[i + 3]! - lp[i]!) * b, z1 = lp[i + 2]! + (lp[i + 5]! - lp[i + 2]!) * b;
      dense.push(x0, farHeight('unwritten', x0, z0) + 0.05, z0, x1, farHeight('unwritten', x1, z1) + 0.05, z1);
    }
    lg.setAttribute('position', new THREE.Float32BufferAttribute(dense, 3));
    this.group.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({color: 0x7fe3ff, transparent: true, opacity: 0.45})));
    const crystal = new THREE.OctahedronGeometry(0.8, 0).scale(1, 2.4, 1).translate(0, 3.4, 0), rod = new THREE.CylinderGeometry(0.06, 0.06, 2.4, 4).translate(0, 1.2, 0);
    const spots = ring(50, 35, 140, 20, 0.8, 1.6);
    this.group.add(scatter(rod, std(0x3a3d40), spots), scatter(crystal, glow(0xb9a6ff, 0.9), spots));
    const mono = new THREE.Mesh(new THREE.BoxGeometry(2, 14, 0.8), std(0x1c1e22, {metalness: 0.6, roughness: 0.2}));
    mono.position.set(cx + 4, farHeight('unwritten', cx + 4, cz + 4) + 7, cz + 4); this.group.add(mono);
    this.addMotes(0x7fe3ff, 200, 0.1, 1, 10);
  }

  /** Points that drift: fireflies, snow, spray, glyph dust. One draw call per world. */
  private addMotes(color: number, n: number, size: number, y0: number, y1: number, fall = false) {
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 80; p[i * 3 + 1] = y0 + Math.random() * (y1 - y0); p[i * 3 + 2] = (Math.random() - 0.5) * 80; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.motes = new THREE.Points(g, new THREE.PointsMaterial({color, size, transparent: true, opacity: 0.85, depthWrite: false, fog: true}));
    this.motes.userData = {fall, y0, y1}; this.motes.frustumCulled = false; this.motes.visible = false;
    this.group.add(this.motes);
  }

  /** Per-frame motion; only called while the player is in this world. */
  animate(t: number, dt: number, cam: THREE.Vector3) {
    for (const o of this.spin) { o.rotation.y += dt * 0.3; o.rotation.x += dt * 0.11; }
    for (const b of this.bob) b.o.position.y = b.y + Math.sin(t * 1.3 + b.k * 5) * 0.25;
    const m = this.motes;
    if (!m) return;
    m.visible = true; m.position.set(cam.x, 0, cam.z);
    const {fall, y0, y1} = m.userData as {fall: boolean; y0: number; y1: number}, a = (m.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array, gy = cam.y - 1.6;
    for (let i = 0; i < a.length; i += 3) {
      if (fall) { a[i + 1]! -= dt * 1.4; a[i]! += Math.sin(t + i) * dt * 0.4; if (a[i + 1]! < gy - 2) a[i + 1] = gy + y1; }
      else { a[i]! += Math.sin(t * 0.7 + i) * dt * 0.5; a[i + 1]! += Math.sin(t * 0.5 + i * 3) * dt * 0.3; if (a[i + 1]! < gy + y0 || a[i + 1]! > gy + y1) a[i + 1] = gy + y0 + Math.random() * (y1 - y0); }
    }
    m.geometry.attributes.position!.needsUpdate = true;
    (m.material as THREE.PointsMaterial).opacity = 0.55 + 0.35 * Math.sin(t * 2);
  }
  hideMotes() { if (this.motes) this.motes.visible = false; }
}

function mergeAll(parts: THREE.BufferGeometry[]) {
  // tiny local merge (positions + normals only) so ferns stay one geometry
  const pos: number[] = [], nor: number[] = [];
  for (const g of parts) { const ng = g.index ? g.toNonIndexed() : g; ng.computeVertexNormals(); pos.push(...(ng.attributes.position!.array as Float32Array)); nor.push(...(ng.attributes.normal!.array as Float32Array)); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return out;
}
