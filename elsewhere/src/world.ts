// Greyhaven Valley: terrain, town, railway and the two migratory Convergence zones.
import * as THREE from 'three';
import {hash, ready, raining, State, WorldId, ZoneId, ZONES} from './sim';

export interface Box {minX: number; maxX: number; minZ: number; maxZ: number; minY: number; maxY: number}
export interface Rect {minX: number; maxX: number; minZ: number; maxZ: number}
export interface Tag {kind: string; id: string; label: string; res?: string}

export const WATER_Y = -1.4;
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const riverX = (z: number) => -120 - 10 * Math.sin(z * 0.02);

export function height(x: number, z: number) {
  let h = 2.4 * Math.sin(x * 0.021 + 1) * Math.cos(z * 0.017) + 1.1 * Math.sin((x + z) * 0.045);
  h *= 0.06 + 0.94 * smooth(70, 120, Math.hypot(x, z * 1.2));
  h += Math.max(0, Math.max(Math.abs(x), Math.abs(z)) - 205) ** 2 * 0.03;
  return h - 4 * Math.exp(-((x - riverX(z)) ** 2) / 140);
}
export const inRect = (r: Rect, x: number, z: number, pad = 0) => x > r.minX - pad && x < r.maxX + pad && z > r.minZ - pad && z < r.maxZ + pad;
/** 0 outside a zone, ramping to 1 twelve metres inside its seam. */
export function zoneAt(x: number, z: number): {zone: ZoneId; t: number} | null {
  for (const k of Object.keys(ZONES) as ZoneId[]) {
    const r = ZONES[k];
    if (inRect(r, x, z)) return {zone: k, t: smooth(0, 12, Math.min(x - r.minX, r.maxX - x, z - r.minZ, r.maxZ - z))};
  }
  return null;
}

export const PALETTE: Record<WorldId, {fog: number; ground: number; light: number}> = {
  familiar:   {fog: 0xa9b4b6, ground: 0x587536, light: 1},
  overgrowth: {fog: 0x506c48, ground: 0x24461f, light: 0.55},
  still:      {fog: 0xdfe7ee, ground: 0xe8eef3, light: 1.15},
  drowned:    {fog: 0x7f9198, ground: 0x585a48, light: 0.8},
  unwritten:  {fog: 0x9ea6ba, ground: 0x84878b, light: 0.9},
  beneath:    {fog: 0x2b1712, ground: 0x2c2422, light: 0.18},
};

const mats = new Map<string, THREE.Material>();
const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) => {
  const key = color + JSON.stringify(extra);
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({color, roughness: 0.88, ...extra}));
  return mats.get(key)!;
};
const glow = (color: number, i = 1.2) => mat(color, {emissive: color, emissiveIntensity: i});
const BOX = new THREE.BoxGeometry(1, 1, 1);

function sign(text: string, w = 4, bg = '#1f3a34', fg = '#f1ead2') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128); g.fillStyle = fg;
  g.font = '600 54px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 66);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(c)}));
  return m;
}

export class World {
  readonly scene = new THREE.Scene();
  readonly boxes: Box[] = [];
  readonly indoor: Rect[] = [];
  readonly targets: THREE.Object3D[] = [];
  readonly zoneBoxes: Record<ZoneId, Box[]> = {east: [], north: []};
  readonly zoneIndoor: Record<ZoneId, Rect[]> = {east: [], north: []};
  readonly zoneWater: Record<ZoneId, number | null> = {east: null, north: null};
  private zoneGroups: Record<ZoneId, THREE.Group> = {east: new THREE.Group(), north: new THREE.Group()};
  private built: Record<ZoneId, string> = {east: '', north: ''};
  private terrain!: THREE.Mesh;
  private apples!: THREE.InstancedMesh;
  private orchard: THREE.Vector3[] = [];
  private nodes: THREE.Mesh[] = [];
  private rain: THREE.LineSegments;
  readonly sun = new THREE.DirectionalLight(0xfff1dc, 2.2);
  readonly hemi = new THREE.HemisphereLight(0xcfdde8, 0x3d4a2c, 1.1);
  private lamps: THREE.PointLight[] = [];
  private lampHeads: THREE.Mesh[] = [];

  constructor(readonly seed: number) {
    const s = this.scene;
    s.fog = new THREE.FogExp2(0xa9b4b6, 0.008);
    s.background = new THREE.Color(0xa9b4b6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sun.shadow.camera, {left: -60, right: 60, top: 60, bottom: -60, far: 260});
    s.add(this.sun, this.sun.target, this.hemi, this.zoneGroups.east, this.zoneGroups.north);
    this.buildTerrain(); this.buildRailway(); this.buildTown(); this.buildCountryside();
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(1800 * 6), 3));
    this.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({color: 0xbfd0dc, transparent: true, opacity: 0.45}));
    this.rain.frustumCulled = false; s.add(this.rain);
  }

  // --- helpers -------------------------------------------------------------
  /** Box with base at y; optionally solid. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, m: THREE.Material | number, solid = true, parent: THREE.Object3D = this.scene, list = this.boxes) {
    const mesh = new THREE.Mesh(BOX, typeof m === 'number' ? mat(m) : m);
    mesh.scale.set(w, h, d); mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh);
    if (solid) list.push({minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, minY: y, maxY: y + h});
    return mesh;
  }
  tag<T extends THREE.Object3D>(o: T, t: Tag) { o.userData.tag = t; this.targets.push(o); return o; }

  /** Enterable building: walls with one door gap, floor, roof, indoor rect. */
  room(cx: number, cz: number, w: number, d: number, color: number, door: 'n' | 's' | 'e' | 'w', parent: THREE.Object3D = this.scene, list = this.boxes, indoor = this.indoor) {
    const y = height(cx, cz) - 0.2, h = 3.2, t = 0.3, gap = 1.6;
    const wall = (x: number, z: number, ww: number, dd: number) => this.box(x, y, z, ww, h, dd, color, true, parent, list);
    const side = (horizontal: boolean, at: number, hasDoor: boolean) => {
      const len = horizontal ? w : d, c = horizontal ? cx : cz;
      const segs: [number, number][] = hasDoor ? [[c - len / 2, c - gap / 2], [c + gap / 2, c + len / 2]] : [[c - len / 2, c + len / 2]];
      for (const [a, b] of segs) horizontal ? wall((a + b) / 2, at, b - a, t) : wall(at, (a + b) / 2, t, b - a);
      const lintel = horizontal ? this.box(cx, y + 2.4, at, gap, h - 2.4, t, color, false, parent) : this.box(at, y + 2.4, cz, t, h - 2.4, gap, color, false, parent);
      lintel.visible = hasDoor;
    };
    side(true, cz - d / 2, door === 'n'); side(true, cz + d / 2, door === 's');
    side(false, cx - w / 2, door === 'w'); side(false, cx + w / 2, door === 'e');
    this.box(cx, y, cz, w, 0.25, d, 0x6b5843, false, parent);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4, 1), mat(0x4a3b35));
    roof.rotation.y = Math.PI / 4; roof.scale.set((w / 2) * 1.5, 2.2, (d / 2) * 1.5);
    roof.position.set(cx, y + h + 1.1, cz); roof.castShadow = true; parent.add(roof);
    indoor.push({minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2});
    return y;
  }

  // --- terrain ---------------------------------------------------------------
  private buildTerrain() {
    const g = new THREE.PlaneGeometry(470, 470, 188, 188).rotateX(-Math.PI / 2);
    const p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(p.count * 3), 3));
    this.terrain = new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.95}));
    this.terrain.receiveShadow = true;
    this.scene.add(this.terrain);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(90, 470).rotateX(-Math.PI / 2), mat(0x3d5a63, {roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.85}));
    water.position.set(-120, WATER_Y, 0); this.scene.add(water);
    this.tag(water, {kind: 'river', id: 'river', label: 'Drink river water'});
  }

  private paintTerrain(zones: Record<ZoneId, WorldId>) {
    const g = this.terrain.geometry, p = g.attributes.position!, col = g.attributes.color!;
    const c = new THREE.Color(), base = new THREE.Color(), z2 = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = p.getY(i), n = hash(Math.round(x), Math.round(z)) * 0.08;
      base.setHex(y < WATER_Y + 0.6 ? 0x6e6650 : y > 9 ? 0x6f6a5e : 0x587536).offsetHSL(0, 0, n - 0.04);
      if (Math.abs(z + 10) < 2.2 && x < 128) base.setHex(0x5a5048);
      if (Math.abs(z - 27) < 3.2 && Math.abs(x) < 95) base.setHex(0x4b4a48);
      const zn = zoneAt(x, z);
      if (zn) { z2.setHex(PALETTE[zones[zn.zone]].ground).offsetHSL(0, 0, n - 0.04); c.copy(base).lerp(z2, smooth(0, 4, zn.t * 12)); }
      else c.copy(base);
      col.setXYZ(i, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
  }

  // --- railway, train, station ---------------------------------------------------
  private buildRailway() {
    const g = height(0, -10);
    const sleepers = new THREE.InstancedMesh(BOX, mat(0x3b2f27), 176);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 176; i++) sleepers.setMatrixAt(i, m.compose(new THREE.Vector3(-222 + i * 2, height(-222 + i * 2, -10) + 0.05, -10), new THREE.Quaternion(), new THREE.Vector3(0.3, 0.12, 2.4)));
    sleepers.receiveShadow = true; this.scene.add(sleepers);
    for (const dz of [-0.72, 0.72]) this.box(-47, g + 0.1, -10 + dz, 350, 0.14, 0.08, mat(0x8a8d90, {metalness: 0.8, roughness: 0.4}), false);
    this.box(129, g, -10, 0.6, 1.2, 3, 0x8a2f24);                                    // buffer stop where the line now ends
    this.box(-214, height(-214, -10), -10, 4, 9, 12, 0x3f3b37);                            // West Cut tunnel portal
    this.box(-212, height(-214, -10), -10, 0.4, 6, 5, 0x0a0a0a, false);
    // four carriages; player starts in the third
    for (let i = 0; i < 4; i++) {
      const cx = -33 + i * 22, grp = new THREE.Group(); this.scene.add(grp);
      const y = g + 0.95, L = 20, body = 0x2f4a5c;
      this.box(cx, g, -10, L, y - g, 3.2, 0x222426, true, grp);                            // undercarriage/floor
      const glass = mat(0x9fb7c4, {transparent: true, opacity: 0.25, roughness: 0.05, metalness: 0.3});
      for (const [zz, door] of [[-11.5, false], [-8.5, true]] as const) {
        const segs: [number, number][] = door ? [[cx - L / 2, cx - 0.8], [cx + 0.8, cx + L / 2]] : [[cx - L / 2, cx + L / 2]];
        for (const [a, b] of segs) {
          const mx = (a + b) / 2, w = b - a;
          this.box(mx, y, zz, w, 0.9, 0.15, body, true, grp);
          this.box(mx, y + 0.9, zz, w, 0.9, 0.1, glass, true, grp).castShadow = false;
          this.box(mx, y + 1.8, zz, w, 0.6, 0.15, body, true, grp);
        }
        if (door) this.box(cx, y + 2.1, zz, 1.6, 0.3, 0.15, body, false, grp);
      }
      for (const ex of [cx - L / 2, cx + L / 2]) this.box(ex, y, -10, 0.15, 2.4, 3.2, body, true, grp);
      this.box(cx, y + 2.4, -10, L, 0.15, 3.3, 0x23353f, false, grp);
      this.box(cx, y + 2.3, -10, L - 1, 0.05, 0.3, glow(0xfff2d0, 0.6), false, grp);
      for (let k = 0; k < 8; k++) {
        const sx = cx - L / 2 + 1.6 + k * 2.3;
        if (Math.abs(sx - cx) < 1.2) continue;
        for (const sz of [-10.9, -9.1]) {
          this.box(sx, y, sz, 0.9, 0.45, 0.9, 0x6d2b2b, true, grp);
          this.box(sx + 0.42, y, sz, 0.12, 1.1, 0.9, 0x6d2b2b, false, grp);
        }
      }
      this.indoor.push({minX: cx - L / 2, maxX: cx + L / 2, minZ: -11.6, maxZ: -8.4});
    }
    // platform with steps down to the station hall
    this.box(0, g, -5.2, 92, 0.9, 6.4, 0x8b8780);
    this.box(0, g + 0.9, -8.25, 92, 0.02, 0.3, mat(0xd8c23c), false);
    this.box(0, g, -1.4, 8, 0.6, 1.4, 0x8b8780); this.box(0, g, 0, 8, 0.3, 1.4, 0x8b8780);
    const hy = g;
    for (const x of [-11, 11]) for (const z of [2.5, 9.5]) this.box(x, hy, z, 0.4, 4, 0.4, 0x3c3a36);
    this.box(0, hy + 4, 6, 24, 0.3, 9, 0x3c3a36, false);
    this.box(0, hy, 10, 24, 4, 0.3, 0x8d7e6b);
    this.box(-4, hy, 8, 4, 0.5, 0.8, 0x5a4330); this.box(4, hy, 8, 4, 0.5, 0.8, 0x5a4330);
    this.indoor.push({minX: -12, maxX: 12, minZ: 2, maxZ: 10});
    const s = sign('GREYHAVEN CENTRAL', 7); s.position.set(0, hy + 3.4, 1.95); s.rotation.y = Math.PI; this.scene.add(s);
    const s2 = sign('GREYHAVEN CENTRAL', 7); s2.position.set(0, hy + 3.4, 2.05); this.scene.add(s2);
  }

  // --- town --------------------------------------------------------------------
  private buildTown() {
    // Cedar Market (open front onto the street)
    const my = this.room(35, 16, 14, 10, 0x8f6f52, 's');
    this.tag(this.box(35, my, 18.5, 8, 1.1, 1, 0x5b3e2a), {kind: 'market', id: 'market', label: 'Trade at Cedar Market'});
    for (let i = 0; i < 6; i++) this.box(29 + i * 2.4, my, 12.2, 1.8, 2.2, 0.6, 0x6b4a33);
    const ms = sign('CEDAR MARKET', 5); ms.position.set(35, my + 3.6, 21.2); this.scene.add(ms);
    // Rowan Lodging: the player's room
    const ly = this.room(-20, 40, 10, 9, 0xb8a989, 'n');
    this.tag(this.box(-23, ly, 42.5, 2.2, 0.55, 1.2, 0xe4ddd0), {kind: 'bed', id: 'bed', label: 'Sleep at Rowan Lodging'});
    const ls = sign('ROWAN LODGING', 4); ls.position.set(-20, ly + 3.6, 35.4); ls.rotation.y = Math.PI; this.scene.add(ls);
    // houses
    for (const [x, c] of [[-60, 0xa38c74], [-42, 0x9aa294], [-2, 0xb39b80], [52, 0x8e9aa1], [70, 0xa1866b]] as const) this.room(x, 40, 10, 9, c, 'n');
    // freight yard and shed
    const fy = height(72, -22);
    for (let i = 0; i < 6; i++) this.box(68 + (i % 3) * 1.3, fy + Math.floor(i / 3) * 1.2, -22, 1.2, 1.2, 1.2, 0x8a6a3e);
    this.tag(this.box(70, fy, -19.8, 4, 1, 0.6, 0x8a6a3e, false), {kind: 'crate', id: 'crates', label: 'Take a freight crate'});
    const fs = sign('FREIGHT YARD · ₥1.80 PER CRATE', 6); fs.position.set(70, fy + 3.4, -19.5); this.scene.add(fs);
    const sy = this.room(84, 16, 12, 9, 0x6d6e64, 'n');
    this.tag(this.box(84, sy, 13, 3, 1, 1, 0x4f4f47), {kind: 'shed', id: 'shed', label: 'Deliver crate to the freight shed'});
    // pump and street lamps
    const py = height(6, 32);
    this.tag(this.box(6, py, 32, 0.5, 1.4, 0.5, mat(0x35505a, {metalness: 0.6, roughness: 0.4})), {kind: 'pump', id: 'pump', label: 'Drink and fill a flask at the pump'});
    for (let i = 0; i < 7; i++) {
      const x = -75 + i * 25, y = height(x, 31.5);
      this.box(x, y, 31.5, 0.15, 4.5, 0.15, 0x26292b, false);
      this.lampHeads.push(this.box(x, y + 4.5, 31.5, 0.5, 0.3, 0.5, glow(0xffd9a0, 0)));
    }
    for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffc98a, 0, 30, 1.6); l.position.set(-50 + i * 50, 4.2, 31); this.lamps.push(l); this.scene.add(l); }
  }

  private buildCountryside() {
    const v = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), m = new THREE.Matrix4();
    // orchard
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) this.orchard.push(new THREE.Vector3(-98 + i * 8, 0, 58 + j * 9));
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.25, 2.2), mat(0x4b3626), this.orchard.length);
    const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.8, 1), mat(0x3e6b2c), this.orchard.length);
    this.apples = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 8, 6), mat(0xb3241c, {roughness: 0.5}), this.orchard.length * 4);
    this.orchard.forEach((p, i) => {
      p.y = height(p.x, p.z);
      trunks.setMatrixAt(i, m.makeTranslation(p.x, p.y + 1.1, p.z));
      crowns.setMatrixAt(i, m.makeTranslation(p.x, p.y + 2.9, p.z));
      this.boxes.push({minX: p.x - 0.3, maxX: p.x + 0.3, minZ: p.z - 0.3, maxZ: p.z + 0.3, minY: p.y, maxY: p.y + 4});
    });
    for (const im of [trunks, crowns]) { im.castShadow = true; this.scene.add(im); }
    this.tag(crowns, {kind: 'tree', id: 'tree', label: 'Pick apples'});
    this.scene.add(this.apples);
    const os = sign('HILLSIDE ORCHARD', 4); os.position.set(-78, height(-78, 52) + 2, 51); os.rotation.y = Math.PI; this.scene.add(os);
    // woods with deadfall to the south
    const N = 90, wt = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.45, 9), mat(0x3a2c22), N);
    const wc = new THREE.InstancedMesh(new THREE.ConeGeometry(3.2, 9, 7), mat(0x2b4a2a), N);
    for (let i = 0; i < N; i++) {
      const x = -150 + hash(this.seed, i, 1) * 260, z = 120 + hash(this.seed, i, 2) * 85, y = height(x, z);
      if (Math.abs(x - riverX(z)) < 10) { wt.setMatrixAt(i, m.makeScale(0, 0, 0)); wc.setMatrixAt(i, m.makeScale(0, 0, 0)); continue; }
      wt.setMatrixAt(i, m.makeTranslation(x, y + 4.5, z)); wc.setMatrixAt(i, m.makeTranslation(x, y + 10, z));
      this.boxes.push({minX: x - 0.45, maxX: x + 0.45, minZ: z - 0.45, maxZ: z + 0.45, minY: y, maxY: y + 9});
    }
    for (const im of [wt, wc]) { im.castShadow = true; this.scene.add(im); }
    for (let i = 0; i < 8; i++) {
      const x = -60 + i * 22 + hash(i, 5) * 8, z = 118 + hash(i, 6) * 30;
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 2.6).rotateZ(Math.PI / 2), mat(0x5a4330));
      log.position.set(x, height(x, z) + 0.25, z); log.castShadow = true; this.scene.add(log);
      this.nodes.push(this.tag(log, {kind: 'node', id: `log${i}`, label: 'Gather firewood', res: 'wood'}));
    }
    // quarry to the north-west
    const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), mat(0x7b776d), 30);
    for (let i = 0; i < 30; i++) {
      const x = -175 + hash(this.seed, i, 3) * 60, z = -170 + hash(this.seed, i, 4) * 55, s = 1 + hash(i, 9) * 2.5;
      rocks.setMatrixAt(i, m.compose(v.set(x, height(x, z), z), q.setFromEuler(new THREE.Euler(i, i * 2, 0)), sc.set(s, s * 0.8, s)));
      this.boxes.push({minX: x - s * 0.7, maxX: x + s * 0.7, minZ: z - s * 0.7, maxZ: z + s * 0.7, minY: height(x, z) - 1, maxY: height(x, z) + s * 0.7});
    }
    rocks.castShadow = true; this.scene.add(rocks);
    for (let i = 0; i < 6; i++) {
      const x = -140 + i * 5, z = -112 - (i % 2) * 6;
      const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6, 0), mat(0x9b968b));
      st.position.set(x, height(x, z) + 0.3, z); st.castShadow = true; this.scene.add(st);
      this.nodes.push(this.tag(st, {kind: 'node', id: `stone${i}`, label: 'Break loose stone', res: 'stone'}));
    }
    const qs = sign('NORTH QUARRY', 4); qs.position.set(-128, height(-128, -105) + 2.2, -105); this.scene.add(qs);
  }

  // --- migratory zones ---------------------------------------------------------
  setZones(zones: Record<ZoneId, WorldId>, index: number) {
    this.paintTerrain(zones);
    for (const z of Object.keys(ZONES) as ZoneId[]) {
      const key = `${zones[z]}:${index}`;
      if (this.built[z] !== key) { this.built[z] = key; this.buildZone(z, zones[z], index); }
    }
  }

  private buildZone(zone: ZoneId, w: WorldId, index: number) {
    const grp = this.zoneGroups[zone], r = ZONES[zone], zi = zone === 'east' ? 1 : 2;
    grp.traverse((o) => { if (o instanceof THREE.Mesh && o.geometry !== BOX) o.geometry.dispose(); });
    grp.clear();
    const dropped = new Set(grp.userData.targets as THREE.Object3D[] | undefined);
    this.nodes = this.nodes.filter((n) => !dropped.has(n));
    this.targets.splice(0, this.targets.length, ...this.targets.filter((t) => !dropped.has(t)));
    this.zoneBoxes[zone].length = 0; this.zoneIndoor[zone].length = 0; this.zoneWater[zone] = null;
    const before = this.targets.length;
    const rnd = (i: number, salt: number) => hash(this.seed, index, zi, i, salt);
    const at = (i: number, pad = 6) => {
      const x = r.minX + pad + rnd(i, 1) * (r.maxX - r.minX - 2 * pad), z = r.minZ + pad + rnd(i, 2) * (r.maxZ - r.minZ - 2 * pad);
      return [x, z, height(x, z)] as const;
    };
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, solid = 0, h = 2) => {
      const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; grp.add(mesh);
      if (solid) this.zoneBoxes[zone].push({minX: x - solid, maxX: x + solid, minZ: z - solid, maxZ: z + solid, minY: y - h, maxY: y + h});
      return mesh;
    };
    const node = (i: number, geo: THREE.BufferGeometry, color: number, res: string, label: string) => {
      const [x, z, y] = at(100 + i, 10);
      const n = add(geo, glow(color, 0.8), x, y + 0.6, z);
      this.nodes.push(this.tag(n, {kind: 'node', id: `zone:${zone}:${i}`, label, res}));
    };
    const box = (x: number, y: number, z: number, ww: number, h: number, d: number, m: THREE.Material | number, solid = true) => this.box(x, y, z, ww, h, d, m, solid, grp, this.zoneBoxes[zone]);

    if (w === 'familiar') {
      for (let i = 0; i < 14; i++) { const [x, z, y] = at(i); add(new THREE.CylinderGeometry(0.7, 0.7, 1.2, 12).rotateZ(Math.PI / 2), mat(0xc7a44f), x, y + 0.7, z, 0.7, 0.7); }
    } else if (w === 'overgrowth') {
      for (let i = 0; i < 42; i++) {
        const [x, z, y] = at(i), h = 14 + rnd(i, 3) * 12, tr = 0.8 + rnd(i, 4);
        add(new THREE.CylinderGeometry(tr * 0.7, tr, h, 9), mat(0x3b2a1e), x, y + h / 2, z, tr, h);
        add(new THREE.IcosahedronGeometry(5 + rnd(i, 5) * 4, 1), mat(0x1f3f1b), x, y + h, z);
      }
      for (let i = 0; i < 16; i++) { const [x, z, y] = at(i + 50); add(new THREE.SphereGeometry(0.9, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), glow(0xc9b48a, 0.25), x, y, z); }
      for (let i = 0; i < 5; i++) node(i, new THREE.SphereGeometry(0.35, 10, 8), 0xd18a1f, 'resin', 'Tap amber resin');
      for (let i = 5; i < 10; i++) node(i, new THREE.IcosahedronGeometry(0.6, 0), 0x6a2a6e, 'berries', 'Pick Fold berries');
    } else if (w === 'still') {
      for (let i = 0; i < 24; i++) { const [x, z, y] = at(i), s = 1 + rnd(i, 3) * 3; add(new THREE.IcosahedronGeometry(s, 0), mat(0xcfe0ec, {roughness: 0.3}), x, y + s * 0.4, z, s * 0.7, s); }
      const [hx, hz] = [(r.minX + r.maxX) / 2, (r.minZ + r.maxZ) / 2];
      this.room(hx, hz, 7, 6, 0x9c4a32, 'e', grp, this.zoneBoxes[zone], this.zoneIndoor[zone]);
      for (let i = 0; i < 5; i++) node(i, new THREE.BoxGeometry(0.6, 0.8, 0.6), 0xff7a2a, 'thermal', 'Recover a thermal cell');
    } else if (w === 'drowned') {
      const y = height((r.minX + r.maxX) / 2, (r.minZ + r.maxZ) / 2) + 0.75;
      this.zoneWater[zone] = y;
      const sea = new THREE.Mesh(new THREE.PlaneGeometry(r.maxX - r.minX, r.maxZ - r.minZ).rotateX(-Math.PI / 2), mat(0x34545c, {roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.8}));
      sea.position.set((r.minX + r.maxX) / 2, y, (r.minZ + r.maxZ) / 2); grp.add(sea);
      for (let i = 0; i < 20; i++) { const [x, z, gy] = at(i), h = 2 + rnd(i, 3) * 6; box(x, gy - 0.5, z, 1.2, h, 1.2, 0x8c8371); }
      for (let i = 0; i < 4; i++) { const [x, z, gy] = at(i + 30, 14); box(x, gy - 0.5, z, 8, 3 + rnd(i, 4) * 2, 0.6, 0x7d7465); box(x + 3.7, gy - 0.5, z + 3, 0.6, 2.5, 6, 0x7d7465); }
      for (let i = 0; i < 6; i++) node(i, new THREE.BoxGeometry(0.9, 0.7, 0.9), 0x9c8b5a, 'salvage', 'Haul up salvage');
    } else if (w === 'unwritten') {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
        if (rnd(i * 6 + j, 3) < 0.3) continue;
        const x = r.minX + 10 + i * ((r.maxX - r.minX - 20) / 5), z = r.minZ + 10 + j * ((r.maxZ - r.minZ - 20) / 5), y = height(x, z), h = 8 + rnd(i * 6 + j, 4) * 16;
        box(x, y - 0.5, z, 2.2, h, 2.2, 0x9a9b98);
        box(x, y + 2, z, 2.3, 0.15, 2.3, glow(0x7fe3ff, rnd(i, j) < 0.5 ? 1.4 : 0.1), false);
      }
      for (let i = 0; i < 8; i++) { const [x, z, y] = at(i + 60); box(x, y, z, 6, 3.5, 0.08, mat(0xa9d3e8, {transparent: true, opacity: 0.3, metalness: 0.6, roughness: 0.05})); }
      for (let i = 0; i < 5; i++) node(i, new THREE.OctahedronGeometry(0.45), 0x7fe3ff, 'lattice', 'Pry loose lattice glass');
    } else {
      const cy = height((r.minX + r.maxX) / 2, (r.minZ + r.maxZ) / 2) + 15;
      box((r.minX + r.maxX) / 2, cy, (r.minZ + r.maxZ) / 2, r.maxX - r.minX + 4, 4, r.maxZ - r.minZ + 4, 0x2a2220, false);
      for (let i = 0; i < 40; i++) { const [x, z] = at(i, 2), h = 2 + rnd(i, 3) * 7; add(new THREE.ConeGeometry(0.6 + rnd(i, 4), h, 6).rotateX(Math.PI), mat(0x3b302b), x, cy - h / 2, z); }
      for (let i = 0; i < 10; i++) { const [x, z, y] = at(i + 50); add(new THREE.CylinderGeometry(1.2, 2, cy - y, 7), mat(0x3a2f2a), x, (cy + y) / 2, z, 1.6, cy - y); }
      for (let i = 0; i < 6; i++) { const [x, z, y] = at(i + 70); add(new THREE.CylinderGeometry(0.4, 1, 0.8, 8), glow(0xff4a1a, 1.5), x, y + 0.3, z); }
      const l = new THREE.PointLight(0xff6a2a, 40, 60, 1.5); l.position.set((r.minX + r.maxX) / 2, cy - 4, (r.minZ + r.maxZ) / 2); grp.add(l);
      for (let i = 0; i < 6; i++) node(i, new THREE.DodecahedronGeometry(0.45), 0xff5a1f, 'ember', 'Chip ember ore');
    }
    // translucent seam where realities meet
    if (w !== 'familiar') {
      const seamMat = new THREE.MeshBasicMaterial({color: PALETTE[w].fog, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false});
      const cx = (r.minX + r.maxX) / 2, cz = (r.minZ + r.maxZ) / 2, W = r.maxX - r.minX, D = r.maxZ - r.minZ;
      for (const [x, z, len, rot] of [[cx, r.minZ, W, 0], [cx, r.maxZ, W, 0], [r.minX, cz, D, 1], [r.maxX, cz, D, 1]] as const) {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(len, 30), seamMat); p.position.set(x, height(x, z) + 10, z); p.rotation.y = rot * Math.PI / 2; grp.add(p);
      }
    }
    grp.userData.targets = this.targets.slice(before);
  }

  // --- per-frame ---------------------------------------------------------------
  update(s: State, cam: THREE.Vector3, dt: number, shift: number) {
    const h = (s.minute % 1440) / 60, ang = ((h - 6) / 24) * Math.PI * 2;
    const day = Math.max(0, Math.sin(ang)), dusk = Math.max(0, 1 - Math.abs(Math.sin(ang)) * 3);
    const wet = raining(s.seed, s.minute);
    const here = zoneAt(cam.x, cam.z), w = here ? s.zones[here.zone] : 'familiar', t = here?.t ?? 0;
    const pal = PALETTE[w], light = 1 + (pal.light - 1) * t;
    const fog = new THREE.Color(0x0b1220).lerp(new THREE.Color(0xa9b4b6), day).lerp(new THREE.Color(0xd08a5a), dusk * 0.35);
    if (wet) fog.lerp(new THREE.Color(0x6d7378), 0.5);
    fog.lerp(new THREE.Color(pal.fog).multiplyScalar(w === 'beneath' ? 1 : 0.25 + day * 0.75), t);
    if (shift > 0) fog.lerp(new THREE.Color().setHSL((performance.now() / 4000) % 1, 0.25, 0.55), shift * 0.6);
    const f = this.scene.fog as THREE.FogExp2;
    f.color.copy(fog); (this.scene.background as THREE.Color).copy(fog);
    f.density = (wet ? 0.014 : 0.0065) + t * (w === 'beneath' ? 0.012 : 0.006) + shift * 0.05;
    this.sun.position.set(cam.x + Math.cos(ang) * 120, Math.max(8, Math.sin(ang) * 140), cam.z + 50);
    this.sun.target.position.copy(cam);
    this.sun.intensity = (0.15 + 2.4 * day) * (wet ? 0.45 : 1) * light;
    this.sun.color.setHex(day > 0.25 ? 0xfff1dc : day > 0 ? 0xffb780 : 0x8fa6d8);
    this.hemi.intensity = (0.25 + 0.9 * day) * light;
    const night = day < 0.12;
    this.lamps.forEach((l) => (l.intensity = night ? 18 : 0));
    this.lampHeads.forEach((m) => ((m.material as THREE.MeshStandardMaterial).emissiveIntensity = night ? 2 : 0));
    // apples & resource nodes reflect cooldowns
    const m = new THREE.Matrix4();
    this.orchard.forEach((p, i) => {
      const on = ready(s, `tree${i}`);
      for (let k = 0; k < 4; k++) this.apples.setMatrixAt(i * 4 + k, on ? m.makeTranslation(p.x + Math.cos(k * 1.7 + i) * 1.5, p.y + 2.6 + (k % 2) * 0.8, p.z + Math.sin(k * 1.7 + i) * 1.5) : m.makeScale(0, 0, 0));
    });
    this.apples.instanceMatrix.needsUpdate = true;
    for (const n of this.nodes) { n.visible = ready(s, (n.userData.tag as Tag).id); n.rotation.y += dt * 0.5; }
    // rain streaks around the camera
    this.rain.visible = wet && !(here && s.zones[here.zone] === 'beneath' && t > 0.5);
    if (this.rain.visible) {
      const p = this.rain.geometry.attributes.position as THREE.BufferAttribute, a = p.array as Float32Array;
      for (let i = 0; i < a.length; i += 6) {
        let y = a[i + 1]! - dt * 22;
        if (y < cam.y - 8 || Math.abs(a[i]! - cam.x) > 25 || Math.abs(a[i + 2]! - cam.z) > 25) {
          a[i] = cam.x + (Math.random() - 0.5) * 50; a[i + 2] = cam.z + (Math.random() - 0.5) * 50; y = cam.y + 4 + Math.random() * 14;
        }
        a[i + 1] = y; a[i + 3] = a[i]!; a[i + 4] = y + 0.5; a[i + 5] = a[i + 2]!;
      }
      p.needsUpdate = true;
    }
  }

  orchardTree = (i: number) => this.orchard[i]!;
  colliders(): Box[] { return this.boxes.concat(this.zoneBoxes.east, this.zoneBoxes.north); }
  isIndoors(x: number, z: number) { return [...this.indoor, ...this.zoneIndoor.east, ...this.zoneIndoor.north].some((r) => inRect(r, x, z)); }
}
