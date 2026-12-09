// Greyhaven Valley: terrain, town, railway and the two migratory Convergence zones.
import * as THREE from 'three';
import {batchStatic} from './art/batch';
import {hash, ready, raining, State, WorldId, ZoneId, ZONES, EMBER, BSTOP} from './sim';
import {POINTS} from './society';
import {lightingAt} from './phases/ph008-lighting';
import {heightFog, bakeGridAo, FOG_STRUCT, FOG_TINT} from './look';
import {sky, seededClouds, waterColor} from './phases';
import {surface, flatColour} from './art/materials';
import {boxUV, gableRoof} from './art/geo';
import {tree, boulder, TreeKind} from './art/trees';
import {grass} from './art/tex';
import {carrier, ferry, airship, mast} from './art/vehicles';
import {FarDress} from './art/fardress';
import {FAR, FAR_IDS, FarId, farAt, farHeight, FAR_WATER, built as farBuilt} from './far';

export interface Box {minX: number; maxX: number; minZ: number; maxZ: number; minY: number; maxY: number}
export interface Rect {minX: number; maxX: number; minZ: number; maxZ: number}
export interface Tag {kind: string; id: string; label: string; res?: string}

export const WATER_Y = -1.4;
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const riverX = (z: number) => -120 - 10 * Math.sin(z * 0.02);

export function height(x: number, z: number) {
  if (x > 500) return 0; // Emberline cavern floor (The Beneath)
  if (z > 1000) { const w = farAt(x, z); return w ? farHeight(w, x, z) : 60; } // Tier B far regions
  let h = 2.4 * Math.sin(x * 0.021 + 1) * Math.cos(z * 0.017) + 1.1 * Math.sin((x + z) * 0.045);
  h *= 0.06 + 0.94 * smooth(70, 120, Math.hypot(x, z * 1.2));
  h += Math.max(0, Math.max(Math.abs(x), Math.abs(z)) - 205) ** 2 * 0.03;
  h -= 4 * Math.exp(-((x - riverX(z)) ** 2) / 140);
  const corridor = (1 - smooth(5, 16, Math.abs(z + 10))) * smooth(-212, -200, x) * (1 - smooth(205, 215, x)); // rail embankment
  return h * (1 - corridor);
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
  beneath:    {fog: 0x2b1712, ground: 0x2c2422, light: 0.32},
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
  private river!: THREE.Mesh;
  private pointsLamp!: THREE.Mesh;
  /** Red while the yard points are jammed, green once fixed. */
  setPoints(fault: boolean) { const m = this.pointsLamp.material as THREE.MeshStandardMaterial; m.emissive.setHex(fault ? 0xff3b2f : 0x3bff6a); m.color.copy(m.emissive); }
  /** The river rises with recent rain (PH047 flood): drawn from sim state, never written back. */
  setFlood(level: number) { this.river.position.y = WATER_Y + level * 0.35; }
  readonly zoneWater: Record<ZoneId, number | null> = {east: null, north: null};
  private zoneGroups: Record<ZoneId, THREE.Group> = {east: new THREE.Group(), north: new THREE.Group()};
  private built: Record<ZoneId, string> = {east: '', north: ''};
  private terrain!: THREE.Mesh;
  private apples!: THREE.InstancedMesh;
  private orchard: THREE.Vector3[] = [];
  private nodes: THREE.Mesh[] = [];
  private rain: THREE.LineSegments;
  railcar!: THREE.Group; shuttle!: THREE.Group;
  readonly doors = new Map<string, {pivot: THREE.Group; box: Box; y: number}>();
  private dropMeshes = new Map<string, THREE.Mesh>();
  readonly boardCanvas = document.createElement('canvas');
  readonly boardTex = new THREE.CanvasTexture(this.boardCanvas);
  private noteMeshes: THREE.Mesh[] = [];
  private traderMesh!: THREE.Group;
  private clouds!: ReturnType<typeof seededClouds>; private terrainAo!: Float32Array;
  private sky!: THREE.Mesh; private stars!: THREE.Points; private aurora: THREE.Mesh[] = [];
  /** Holds the key light's colour, strength and direction; Look's shadow cascades cast with it. Not in the scene. */
  readonly sun = new THREE.DirectionalLight(0xfff1dc, 2.2);
  /** Tone-mapping exposure target for this frame [G]: nights are lifted so the player can still read the world. */
  exposure = 1;
  readonly hemi = new THREE.HemisphereLight(0xcfdde8, 0x3d4a2c, 1.1);
  private lamps: THREE.PointLight[] = [];
  private lampHeads: THREE.Mesh[] = [];

  constructor(readonly seed: number) {
    this.clouds = seededClouds(seed);
    const s = this.scene;
    s.fog = new THREE.FogExp2(0xa9b4b6, 0.008);
    s.background = new THREE.Color(0xa9b4b6);
    s.add(this.hemi, this.zoneGroups.east, this.zoneGroups.north);
    this.buildTerrain(); this.buildRailway(); this.buildTown(); this.buildCountryside();
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(1800 * 6), 3));
    this.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({color: 0xbfd0dc, transparent: true, opacity: 0.45}));
    this.rain.frustumCulled = false; s.add(this.rain);
    this.buildNotes(); this.buildTrader(); this.buildSky(); this.buildFar();
    // after building: merge what never moves (see art/batch.ts); these change each frame, so they stay separate
    batchStatic(s, new Set<THREE.Object3D>([this.terrain, this.river, this.pointsLamp, this.sky, ...this.lampHeads, ...this.nodes, ...this.noteMeshes, ...this.aurora]));
    // vehicles, masts and the trader stall: merge inside each group, which still moves or hides as one
    for (const o of s.children) if ((o as THREE.Group).isGroup && !o.userData.tag && !o.userData.noBatch && !Object.values(this.zoneGroups).includes(o as THREE.Group)) batchStatic(o, new Set(), this.targets);
  }

  // --- helpers -------------------------------------------------------------
  /** Box with base at y; optionally solid. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, m: THREE.Material | number, solid = true, parent: THREE.Object3D = this.scene, list = this.boxes) {
    const textured = typeof m !== 'number' && 'map' in m && !!m.map; // textured boxes get metre-scaled UVs
    const mesh = new THREE.Mesh(textured ? boxUV(w, h, d) : BOX, typeof m === 'number' ? mat(m) : m);
    if (!textured) mesh.scale.set(w, h, d);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh);
    if (solid) list.push({minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, minY: y, maxY: y + h});
    return mesh;
  }
  tag<T extends THREE.Object3D>(o: T, t: Tag) { o.userData.tag = t; this.targets.push(o); return o; }

  /** Enterable building: walls with one door gap, floor, roof, indoor rect. */
  room(cx: number, cz: number, w: number, d: number, color: number, door: 'n' | 's' | 'e' | 'w', parent: THREE.Object3D = this.scene, list = this.boxes, indoor = this.indoor, leaf = true) {
    const y = height(cx, cz) - 0.2, h = 3.2, t = 0.3, gap = 1.6;
    const skin = surface(((cx * 7 + cz * 3) & 3) === 0 ? 'brick' : 'plaster', color); // mostly render, some brick
    const wall = (x: number, z: number, ww: number, dd: number) => this.box(x, y, z, ww, h, dd, skin, true, parent, list);
    const side = (horizontal: boolean, at: number, hasDoor: boolean) => {
      const len = horizontal ? w : d, c = horizontal ? cx : cz;
      const segs: [number, number][] = hasDoor ? [[c - len / 2, c - gap / 2], [c + gap / 2, c + len / 2]] : [[c - len / 2, c + len / 2]];
      for (const [a, b] of segs) horizontal ? wall((a + b) / 2, at, b - a, t) : wall(at, (a + b) / 2, t, b - a);
      const lintel = horizontal ? this.box(cx, y + 2.4, at, gap, h - 2.4, t, skin, false, parent) : this.box(at, y + 2.4, cz, t, h - 2.4, gap, skin, false, parent);
      lintel.visible = hasDoor;
    };
    side(true, cz - d / 2, door === 'n'); side(true, cz + d / 2, door === 's');
    side(false, cx - w / 2, door === 'w'); side(false, cx + w / 2, door === 'e');
    if (leaf) { // a hinged door that really blocks the gap when closed (PH034)
      const horizontal = door === 'n' || door === 's', at = {n: cz - d / 2, s: cz + d / 2, w: cx - w / 2, e: cx + w / 2}[door];
      const id = `door:${Math.round(cx)}:${Math.round(cz)}`, pivot = new THREE.Group();
      horizontal ? pivot.position.set(cx - gap / 2, y, at) : pivot.position.set(at, y, cz - gap / 2);
      const panel = new THREE.Mesh(boxUV(horizontal ? gap : 0.08, 2.35, horizontal ? 0.08 : gap), surface('planks', 0x6a4a32)); panel.position.set(horizontal ? gap / 2 : 0, 1.175, horizontal ? 0 : gap / 2);
      panel.castShadow = true; pivot.add(panel); parent.add(pivot);
      const box = horizontal ? {minX: cx - gap / 2, maxX: cx + gap / 2, minZ: at - 0.1, maxZ: at + 0.1, minY: y, maxY: y + 2.4} : {minX: at - 0.1, maxX: at + 0.1, minZ: cz - gap / 2, maxZ: cz + gap / 2, minY: y, maxY: y + 2.4};
      list.push(box); this.doors.set(id, {pivot, box, y});
      this.tag(panel, {kind: 'door', id, label: 'Open the door'});
    }
    this.box(cx, y, cz, w, 0.25, d, surface('planks', 0x8a6e52), false, parent);
    const roof = new THREE.Mesh(gableRoof(w, d, Math.min(w, d) * 0.32), surface('tiles', 0x7a4a3a, {side: THREE.DoubleSide}));
    roof.position.set(cx, y + h, cz); roof.castShadow = roof.receiveShadow = true; parent.add(roof);
    this.windows(cx, cz, w, d, y, door, parent);
    indoor.push({minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2});
    return y;
  }

  /** Glazed windows with frames and sills on each wall without the door. */
  private windows(cx: number, cz: number, w: number, d: number, y: number, door: string, parent: THREE.Object3D) {
    const glass = mat(0x2c3a44, {roughness: 0.15, metalness: 0.4}), frame = mat(0xd9d2c1);
    for (const side of ['n', 's', 'e', 'w'] as const) {
      if (side === door) continue;
      const along = side === 'n' || side === 's', len = along ? w : d, n = Math.max(1, Math.floor(len / 4));
      const off = {n: -d / 2, s: d / 2, w: -w / 2, e: w / 2}[side], out = Math.sign(off) * 0.17;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n * len - len / 2, [x, z] = along ? [cx + u, cz + off + out] : [cx + off + out, cz + u];
        const [ww, dd] = along ? [1, 0.04] : [0.04, 1];
        this.box(x, y + 1.2, z, ww + 0.16 * (along ? 1 : 0), 1.26, dd + 0.16 * (along ? 0 : 1), frame, false, parent);
        this.box(x + (along ? 0 : out * 0.2), y + 1.25, z + (along ? out * 0.2 : 0), ww, 1.16, dd, glass, false, parent);
        this.box(x + (along ? 0 : out * 0.6), y + 1.12, z + (along ? out * 0.6 : 0), along ? 1.3 : 0.18, 0.08, along ? 0.18 : 1.3, frame, false, parent);
      }
    }
  }

  // --- terrain ---------------------------------------------------------------
  private buildTerrain() {
    const g = new THREE.PlaneGeometry(470, 470, 188, 188).rotateX(-Math.PI / 2);
    const p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    this.terrainAo = bakeGridAo(p as THREE.BufferAttribute, 188);
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(p.count * 3), 3));
    const detail = grass().clone(); detail.repeat.set(118, 118); // ~4 m tiles over vertex colours
    this.terrain = new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.95, map: detail}));
    this.terrain.receiveShadow = true;
    this.scene.add(this.terrain);
    const water = this.river = new THREE.Mesh(new THREE.PlaneGeometry(90, 470).rotateX(-Math.PI / 2), mat(0x3d5a63, {roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.85}));
    water.position.set(-120, WATER_Y, 0); this.scene.add(water);
    (water.material as THREE.MeshStandardMaterial).color.setRGB(...waterColor(1.6, [0.35, 0.32, 0.24])); // PH020
    this.tag(water, {kind: 'river', id: 'river', label: 'River: drink, fill a flask or fish'});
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
      c.multiplyScalar(this.terrainAo[i]!);
      col.setXYZ(i, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
  }

  /** Where grass tufts may grow: valley meadow, not water, rock, track, street, floors or Convergence zones. */
  grassy = (x: number, z: number) => {
    if (Math.abs(x) > 228 || Math.abs(z) > 228 || Math.abs(z + 10) < 4.5 || (Math.abs(z - 27) < 4 && Math.abs(x) < 97)) return false;
    if (z > -9 && z < -1.5 && Math.abs(x) < 100) return false; // platform
    const y = height(x, z);
    if (y < WATER_Y + 0.7 || y > 9 || zoneAt(x, z)) return false;
    return !this.indoor.some((r) => inRect(r, x, z, 1.2));
  };

  // --- railway, train, station ---------------------------------------------------
  private buildRailway() {
    const g = height(0, -10);
    const ballast = new THREE.InstancedMesh(boxUV(8.05, 0.3, 3.6), surface('gravel', 0x8a847a), 53), q0 = new THREE.Quaternion();
    for (let i = 0; i < 53; i++) ballast.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(-218 + i * 8, height(-218 + i * 8, -10) - 0.12, -10), q0, new THREE.Vector3(1, 1, 1)));
    ballast.receiveShadow = true; this.scene.add(ballast);
    const sleepers = new THREE.InstancedMesh(BOX, surface('planks', 0x5b4a3c), 212);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 212; i++) sleepers.setMatrixAt(i, m.compose(new THREE.Vector3(-222 + i * 2, height(-222 + i * 2, -10) + 0.05, -10), new THREE.Quaternion(), new THREE.Vector3(0.3, 0.12, 2.4)));
    sleepers.receiveShadow = true; this.scene.add(sleepers);
    for (const dz of [-0.72, 0.72]) this.box(-11, g + 0.1, -10 + dz, 422, 0.14, 0.08, mat(0x8a8d90, {metalness: 0.8, roughness: 0.4}), false);
    this.box(201, g, -10, 0.6, 1.2, 3, 0x8a2f24);                                    // buffer stop where the line now ends
    this.box(-214, height(-214, -10), -10, 4, 9, 12, 0x3f3b37);                            // West Cut tunnel portal
    this.box(-212, height(-214, -10), -10, 0.4, 6, 5, 0x0a0a0a, false);
    // four carriages; player starts in the third
    for (let i = 0; i < 4; i++) {
      const cx = -33 + i * 22, grp = new THREE.Group(); this.scene.add(grp);
      const y = g + 0.95, L = 20, body = 0x2f4a5c;
      this.box(cx, g, -10, L, y - g, 3.2, 0x222426, true, grp).visible = false;              // floor collision
      this.box(cx, g + 0.62, -10, L, y - g - 0.62, 3.2, 0x222426, false, grp);              // underframe, bogies show below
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
      this.arch(grp, cx, y + 2.4, -10, L, 3.3, 0x23353f); this.bogies(grp, cx, -10, L, g);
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
    this.box(-10, g, -5.2, 180, 0.9, 6.4, 0x8b8780);
    this.box(-10, g + 0.9, -8.25, 180, 0.02, 0.3, mat(0xd8c23c), false);
    const ws = sign('WEST CUT LINE · EMBERLINE', 5); ws.position.set(-80, g + 3, -2.2); ws.rotation.y = Math.PI; this.scene.add(ws);
    this.box(-80, g + 0.9, -2.3, 0.15, 2.2, 0.15, 0x26292b, false);
    // East Fields Halt: the far end of the line, inside the migrating field
    this.box(178, g, -5.2, 26, 0.9, 6.4, 0x8b8780);
    this.box(178, g + 0.9, -8.25, 26, 0.02, 0.3, mat(0xd8c23c), false);
    this.box(178, g, -1.4, 6, 0.45, 1.4, 0x8b8780);
    const hs = sign('EAST FIELDS HALT', 4); hs.position.set(178, g + 3, -2.2); hs.rotation.y = Math.PI; this.scene.add(hs);
    this.box(178, g + 0.9, -2.3, 0.15, 2.2, 0.15, 0x26292b, false);
    this.railcar = this.buildRailcar(g, 0x7d2a22);
    this.shuttle = this.buildRailcar(g, 0x24506e, 'shuttle', 'Board the West Cut shuttle');
    this.buildEmberline();
    // the station's departure board: the Convergence interface
    this.boardCanvas.width = 1024; this.boardCanvas.height = 576;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.6), new THREE.MeshBasicMaterial({map: this.boardTex}));
    board.position.set(0, g + 2.1, 9.8); board.rotation.y = Math.PI; this.scene.add(board);
    this.tag(board, {kind: 'board', id: 'board', label: 'Read the departure board'});
    this.tag(this.box(-24, g + 0.9, -4, 2, 1.1, 1.2, 0x6d3b2a), {kind: 'kiosk', id: 'kiosk', label: 'Platform kiosk: tea and buns'});
    const ks = sign('KIOSK', 1.6); ks.position.set(-24, g + 2.4, -3.35); ks.rotation.y = Math.PI; this.scene.add(ks);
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
    const my = this.room(35, 16, 14, 10, 0x8f6f52, 's', this.scene, this.boxes, this.indoor, false);
    this.tag(this.box(35, my, 18.5, 8, 1.1, 1, surface('planks', 0x7a5a3c)), {kind: 'market', id: 'market', label: 'Trade at Cedar Market'});
    for (let i = 0; i < 6; i++) this.box(29 + i * 2.4, my, 12.2, 1.8, 2.2, 0.6, surface('planks', 0x8a6446));
    const ms = sign('CEDAR MARKET', 5); ms.position.set(35, my + 3.6, 21.2); this.scene.add(ms);
    // Rowan Lodging: the player's room
    const ly = this.room(-20, 40, 10, 9, 0xb8a989, 'n');
    this.tag(this.box(-23, ly, 42.5, 2.2, 0.55, 1.2, 0xe4ddd0), {kind: 'bed', id: 'bed', label: 'Sleep at Rowan Lodging'});
    this.tag(this.box(-16.5, ly, 43, 1.8, 0.9, 0.9, surface('planks', 0x8a6446)), {kind: 'bench', id: 'bench', label: 'Workbench: make things'});
    this.tag(this.box(-16, ly, 43.5, 1.4, 0.8, 0.8, surface('planks', 0x6b4a30)), {kind: 'stash', id: 'stash', label: 'Open your chest'});
    const ls = sign('ROWAN LODGING', 4); ls.position.set(-20, ly + 3.6, 35.4); ls.rotation.y = Math.PI; this.scene.add(ls);
    // houses
    for (const [x, c] of [[-60, 0xa38c74], [-42, 0x9aa294], [-2, 0xb39b80], [52, 0x8e9aa1], [70, 0xa1866b]] as const) this.room(x, 40, 10, 9, c, 'n');
    // freight yard and shed
    const fy = height(72, -22);
    for (let i = 0; i < 6; i++) this.box(68 + (i % 3) * 1.3, fy + Math.floor(i / 3) * 1.2, -22, 1.2, 1.2, 1.2, surface('planks', 0xa8844e));
    this.tag(this.box(70, fy, -19.8, 4, 1, 0.6, surface('planks', 0xa8844e), false), {kind: 'crate', id: 'crates', label: 'Take a freight crate'});
    const fs = sign('FREIGHT YARD · ₥1.80 PER CRATE', 6); fs.position.set(70, fy + 3.4, -19.5); this.scene.add(fs);
    const sy = this.room(84, 16, 12, 9, 0x6d6e64, 'n');
    this.tag(this.box(84, sy, 13, 3, 1, 1, 0x4f4f47), {kind: 'shed', id: 'shed', label: 'Deliver crate to the freight shed'});
    // yard points: a lamp shows red when they jam (M5 rail job)
    const qy = height(POINTS.x, POINTS.z);
    this.tag(this.box(POINTS.x, qy, POINTS.z, 0.6, 1.2, 0.6, 0x5a5a52), {kind: 'points', id: 'points', label: 'Yard points: check and repair'});
    this.pointsLamp = this.box(POINTS.x, qy + 1.2, POINTS.z, 0.35, 0.35, 0.35, glow(0xff3b2f, 2), false);
    // pump and street lamps
    const py = height(6, 32);
    this.tag(this.box(6, py, 32, 0.5, 1.4, 0.5, mat(0x35505a, {metalness: 0.6, roughness: 0.4})), {kind: 'pump', id: 'pump', label: 'Drink and fill a flask at the pump'});
    for (let i = 0; i < 7; i++) {
      const x = -75 + i * 25, y = height(x, 31.5);
      this.box(x, y, 31.5, 0.15, 4.5, 0.15, 0x26292b, false);
      this.lampHeads.push(this.box(x, y + 4.5, 31.5, 0.5, 0.3, 0.5, glow(0xffd9a0, 0)));
    }
    for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffc98a, 0, 30, 1.6); l.position.set(-50 + i * 50, 4.2, 31); this.lamps.push(l); this.scene.add(l); }
    this.buildProps();
  }

  /** Street dressing: front fences with gates, benches, barrels and lamp arms. Visual only, never solid. */
  private buildProps() {
    const wood = surface('planks', 0xd8cfc0), dark = surface('planks', 0x6b4a30), iron = mat(0x26292b, {metalness: 0.5, roughness: 0.5});
    const posts: THREE.Matrix4[] = [], q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
    for (const hx of [-60, -42, -20, -2, 52, 70]) for (let dx = -5.5; dx <= 5.5; dx += 0.5) {
      if (Math.abs(dx) < 1.3) continue; // gate gap at the door
      const x = hx + dx, y = height(x, 34.2);
      posts.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y + 0.45, 34.2), q, one));
      if (dx % 1 === 0.5 || dx % 1 === -0.5) for (const ry of [0.3, 0.7]) posts.push(new THREE.Matrix4().compose(new THREE.Vector3(x - 0.25, y + ry, 34.18), q, new THREE.Vector3(0.5 / 0.08, 0.08 / 0.9, 1)));
    }
    const pk = new THREE.InstancedMesh(boxUV(0.08, 0.9, 0.06), wood, posts.length);
    posts.forEach((m, i) => pk.setMatrixAt(i, m)); pk.castShadow = true; this.scene.add(pk);
    for (const bx of [-35, 18, 60]) { // street benches facing the road
      const y = height(bx, 30);
      this.box(bx, y + 0.42, 30.2, 1.8, 0.08, 0.45, dark, false);
      this.box(bx, y + 0.5, 30.45, 1.8, 0.5, 0.06, dark, false);
      for (const ex of [-0.8, 0.8]) this.box(bx + ex, y, 30.2, 0.08, 0.42, 0.45, iron, false);
    }
    const barrel = new THREE.CylinderGeometry(0.34, 0.3, 0.85, 10);
    for (const [x, z] of [[27, 20.5], [28, 21.2], [43, 20.8], [64, -21], [64.8, -20.2], [88, 20]] as const) {
      const b = new THREE.Mesh(barrel, surface('planks', 0x7a5232)); b.position.set(x, height(x, z) + 0.42, z); b.castShadow = true; this.scene.add(b);
    }
    for (let i = 0; i < 7; i++) { // lamp arms and cages over the existing heads
      const x = -75 + i * 25, y = height(x, 31.5);
      this.box(x, y + 4.3, 31.5, 0.08, 0.08, 0.9, iron, false).position.z = 31.85;
      this.box(x, y + 4.75, 31.5, 0.6, 0.08, 0.6, iron, false);
    }
  }

  private buildCountryside() {
    const v = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), m = new THREE.Matrix4();
    // orchard
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) this.orchard.push(new THREE.Vector3(-98 + i * 8, 0, 58 + j * 9));
    const crowns = new THREE.InstancedMesh(tree('orchard', 7), flatColour(), this.orchard.length);
    this.apples = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 8, 6), mat(0xb3241c, {roughness: 0.5}), this.orchard.length * 4);
    this.orchard.forEach((p, i) => {
      p.y = height(p.x, p.z);
      const s = 0.9 + hash(i, 31) * 0.25;
      crowns.setMatrixAt(i, m.compose(v.set(p.x, p.y - 0.1, p.z), q.setFromEuler(new THREE.Euler(0, i * 2.4, 0)), sc.set(s, s, s)));
      this.boxes.push({minX: p.x - 0.3, maxX: p.x + 0.3, minZ: p.z - 0.3, maxZ: p.z + 0.3, minY: p.y, maxY: p.y + 4});
    });
    crowns.castShadow = crowns.receiveShadow = true; this.scene.add(crowns);
    this.tag(crowns, {kind: 'tree', id: 'tree', label: 'Pick apples'});
    this.scene.add(this.apples);
    const os = sign('HILLSIDE ORCHARD', 4); os.position.set(-78, height(-78, 52) + 2, 51); os.rotation.y = Math.PI; this.scene.add(os);
    // woods with deadfall to the south
    // three seeded variants of each kind, instanced (research §5: silhouette variety over polycount)
    const N = 90, kinds: TreeKind[] = ['conifer', 'conifer', 'broad'], woods = Array.from({length: 6}, (_, k) =>
      new THREE.InstancedMesh(tree(kinds[k % 3]!, this.seed * 7 + k), flatColour(), N));
    const counts = woods.map(() => 0);
    for (let i = 0; i < N; i++) {
      const x = -150 + hash(this.seed, i, 1) * 260, z = 120 + hash(this.seed, i, 2) * 85, y = height(x, z);
      if (Math.abs(x - riverX(z)) < 10) continue;
      const k = Math.floor(hash(this.seed, i, 3) * woods.length), s = 0.8 + hash(this.seed, i, 4) * 0.45;
      woods[k]!.setMatrixAt(counts[k]!++, m.compose(v.set(x, y - 0.2, z), q.setFromEuler(new THREE.Euler(0, i * 1.3, 0)), sc.set(s, s, s)));
      this.boxes.push({minX: x - 0.45, maxX: x + 0.45, minZ: z - 0.45, maxZ: z + 0.45, minY: y, maxY: y + 9});
    }
    woods.forEach((im, k) => { im.count = counts[k]!; im.castShadow = im.receiveShadow = true; this.scene.add(im); });
    for (let i = 0; i < 8; i++) {
      const x = -60 + i * 22 + hash(i, 5) * 8, z = 118 + hash(i, 6) * 30;
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 2.6).rotateZ(Math.PI / 2), mat(0x5a4330));
      log.position.set(x, height(x, z) + 0.25, z); log.castShadow = true; this.scene.add(log);
      this.nodes.push(this.tag(log, {kind: 'node', id: `log${i}`, label: 'Gather firewood', res: 'wood'}));
    }
    // quarry to the north-west
    const rocks = new THREE.InstancedMesh(boulder(this.seed), flatColour(), 30);
    for (let i = 0; i < 30; i++) {
      const x = -175 + hash(this.seed, i, 3) * 60, z = -170 + hash(this.seed, i, 4) * 55, s = 1 + hash(i, 9) * 2.5;
      rocks.setMatrixAt(i, m.compose(v.set(x, height(x, z), z), q.setFromEuler(new THREE.Euler(i, i * 2, 0)), sc.set(s, s * 0.8, s)));
      this.boxes.push({minX: x - s * 0.7, maxX: x + s * 0.7, minZ: z - s * 0.7, maxZ: z + s * 0.7, minY: height(x, z) - 1, maxY: height(x, z) + s * 0.7});
    }
    rocks.castShadow = rocks.receiveShadow = true; this.scene.add(rocks);
    for (let i = 0; i < 6; i++) {
      const x = -140 + i * 5, z = -112 - (i % 2) * 6;
      const st = new THREE.Mesh(boulder(i + 40).scale(0.6, 0.6, 0.6), flatColour({color: 0xc8c4bb}));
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
      const x = r.minX + pad + rnd(i, 1) * (r.maxX - r.minX - 2 * pad);
      let z = r.minZ + pad + rnd(i, 2) * (r.maxZ - r.minZ - 2 * pad);
      if (Math.abs(z + 8) < 10) z += 20; // keep the railway and halt clear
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
      const giants = [0, 1, 2].map((k) => tree('broad', this.seed + index * 3 + k)), dark = flatColour({color: 0x7f9a70});
      for (let i = 0; i < 42; i++) { // the same tree generator at three times the scale: an older, wilder forest
        const [x, z, y] = at(i), sc = 2.4 + rnd(i, 3) * 1.4;
        const t = add(giants[i % 3]!, dark, x, y - 0.3, z, 0.4 * sc, 12); t.scale.setScalar(sc); t.rotation.y = rnd(i, 4) * 6.3;
      }
      for (let i = 0; i < 16; i++) { const [x, z, y] = at(i + 50); add(new THREE.SphereGeometry(0.9, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), glow(0xc9b48a, 0.25), x, y, z); }
      for (let i = 0; i < 5; i++) node(i, new THREE.SphereGeometry(0.35, 10, 8), 0xd18a1f, 'resin', 'Tap amber resin');
      for (let i = 5; i < 10; i++) node(i, new THREE.IcosahedronGeometry(0.6, 0), 0x6a2a6e, 'berries', 'Pick Fold berries');
    } else if (w === 'still') {
      const ice = mat(0xcfe6f2, {roughness: 0.15, metalness: 0.1, flatShading: true, transparent: true, opacity: 0.9});
      for (let i = 0; i < 24; i++) { // clusters of leaning ice shards over snowy boulders
        const [x, z, y] = at(i), s = 1 + rnd(i, 3) * 3;
        add(boulder(i, 0xeef3f7), flatColour(), x, y - 0.2 * s, z, s * 0.7, s).scale.set(s, s * 0.6, s);
        for (let k = 0; k < 3; k++) { const sh = add(new THREE.OctahedronGeometry(0.5, 0).scale(1, 3 + rnd(i, k) * 3, 1), ice, x + (rnd(i, k + 5) - 0.5) * s, y + s * 0.6, z + (rnd(i, k + 7) - 0.5) * s); sh.rotation.set((rnd(i, k + 9) - 0.5) * 0.8, rnd(i, k) * 6, (rnd(i, k + 11) - 0.5) * 0.8); sh.scale.setScalar(s * 0.6); }
      }
      const [hx, hz] = [(r.minX + r.maxX) / 2, (r.minZ + r.maxZ) / 2];
      this.room(hx, hz, 7, 6, 0x9c4a32, 'e', grp, this.zoneBoxes[zone], this.zoneIndoor[zone]);
      for (let i = 0; i < 5; i++) node(i, new THREE.BoxGeometry(0.6, 0.8, 0.6), 0xff7a2a, 'thermal', 'Recover a thermal cell');
    } else if (w === 'drowned') {
      const y = height((r.minX + r.maxX) / 2, (r.minZ + r.maxZ) / 2) + 0.75;
      this.zoneWater[zone] = y;
      const sea = new THREE.Mesh(new THREE.PlaneGeometry(r.maxX - r.minX, r.maxZ - r.minZ).rotateX(-Math.PI / 2), mat(0x34545c, {roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.8}));
      sea.position.set((r.minX + r.maxX) / 2, y, (r.minZ + r.maxZ) / 2); grp.add(sea);
      for (let i = 0; i < 20; i++) { const [x, z, gy] = at(i), h = 2 + rnd(i, 3) * 6; box(x, gy - 0.5, z, 1.2, h, 1.2, surface('brick', 0x8c8371)); }
      for (let i = 0; i < 4; i++) { const [x, z, gy] = at(i + 30, 14); box(x, gy - 0.5, z, 8, 3 + rnd(i, 4) * 2, 0.6, surface('brick', 0x7d7465)); box(x + 3.7, gy - 0.5, z + 3, 0.6, 2.5, 6, surface('plaster', 0x7d7465)); }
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
      for (let i = 0; i < 40; i++) { const [x, z] = at(i, 2), h = 2 + rnd(i, 3) * 7; add(new THREE.ConeGeometry(0.6 + rnd(i, 4), h, 6).rotateX(Math.PI), surface('rock', 0x4b403b), x, cy - h / 2, z); }
      for (let i = 0; i < 10; i++) { const [x, z, y] = at(i + 50); add(new THREE.CylinderGeometry(1.2, 2, cy - y, 7), surface('rock', 0x4a3f38), x, (cy + y) / 2, z, 1.6, cy - y); }
      for (let i = 0; i < 6; i++) { const [x, z, y] = at(i + 70); add(new THREE.CylinderGeometry(0.4, 1, 0.8, 8), glow(0xff4a1a, 1.5), x, y + 0.3, z); }
      const l = new THREE.PointLight(0xff6a2a, 40, 60, 1.5); l.position.set((r.minX + r.maxX) / 2, cy - 4, (r.minZ + r.maxZ) / 2); grp.add(l);
      for (let i = 0; i < 6; i++) node(i, new THREE.DodecahedronGeometry(0.45), 0xff5a1f, 'ember', 'Chip ember ore');
      const lx = (r.minX + r.maxX) / 2, lz = (r.minZ + r.maxZ) / 2;
      this.tag(box(lx, height(lx, lz), lz, 3, 4, 3, 0x4a4038), {kind: 'lift-up', id: 'lift-up', label: 'Ride the freight lift down to Emberline'});
    }
    // translucent seam where realities meet, and one note left by whoever was here before
    if (w !== 'familiar') {
      const [nx, nz, ny] = at(200, 12);
      this.box(nx, ny, nz, 0.6, 0.55, 0.4, 0x4a3b2c, false, grp);
      const n = add(new THREE.PlaneGeometry(0.32, 0.42), new THREE.MeshStandardMaterial({color: 0xf2ecd8, emissive: 0x8a7f60, emissiveIntensity: 0.5, side: THREE.DoubleSide}), nx, ny + 0.6, nz);
      n.rotation.x = -Math.PI / 2.4;
      this.noteMeshes.push(this.tag(n, {kind: 'note', id: `znote:${zone}:${index}`, label: 'Read the note'}));
      const seamMat = new THREE.MeshBasicMaterial({color: PALETTE[w].fog, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false});
      const cx = (r.minX + r.maxX) / 2, cz = (r.minZ + r.maxZ) / 2, W = r.maxX - r.minX, D = r.maxZ - r.minZ;
      for (const [x, z, len, rot] of [[cx, r.minZ, W, 0], [cx, r.maxZ, W, 0], [r.minX, cz, D, 1], [r.maxX, cz, D, 1]] as const) {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(len, 30), seamMat); p.position.set(x, height(x, z) + 10, z); p.rotation.y = rot * Math.PI / 2; grp.add(p);
      }
    }
    grp.userData.targets = this.targets.slice(before);
    batchStatic(grp, new Set(this.nodes));
  }

  // --- per-frame ---------------------------------------------------------------
  update(s: State, cam: THREE.Vector3, dt: number, shift: number, railX: number, trader: {x: number; z: number} | null, shuttleX: number | null) {
    const h = (s.minute % 1440) / 60, wet = raining(s.seed, s.minute);
    // PH008 sun/moon and PH017/PH018 sky drive the light; the game only reads them (drawing only)
    const cloud = wet ? 0.9 : this.clouds.coverage(s.minute) * 0.6;
    const L = lightingAt(s.minute, {latitudeDeg: 52, dayOfYear: (120 + Math.floor(s.minute / 1440)) % 365, cloud});
    const sk = sky({dir: L.sun.dir, illuminanceLux: L.sun.illuminanceLux}, cloud);
    const day = Math.min(1, Math.max(0, L.sun.dir[1] * 3)), dusk = Math.max(0, 1 - Math.abs(L.sun.dir[1]) * 5);
    const far = farAt(cam.x, cam.z), deep = cam.x > EMBER.minX - 20, here = zoneAt(cam.x, cam.z);
    const w: WorldId = far ?? (deep ? 'beneath' : here ? s.zones[here.zone] : 'familiar'), t = far || deep ? 1 : here?.t ?? 0;
    for (const [fw, v] of this.farVehicles) v.forEach((g) => (g.visible = s.far.voyage?.w !== fw));
    const pal = PALETTE[w], light = 1 + (pal.light - 1) * t;
    const fog = new THREE.Color(0x0b1220).add(new THREE.Color(...sk.horizon).multiplyScalar(0.9)).lerp(new THREE.Color(0xd08a5a), dusk * 0.25);
    if (wet) fog.lerp(new THREE.Color(0x6d7378), 0.5);
    fog.lerp(new THREE.Color(pal.fog).multiplyScalar(w === 'beneath' ? 1 : 0.25 + day * 0.75), t);
    if (shift > 0) fog.lerp(new THREE.Color().setHSL((performance.now() / 4000) % 1, 0.25, 0.55), shift * 0.6);
    const top = fog.clone().multiplyScalar(0.55).lerp(new THREE.Color(0x060a14).add(new THREE.Color(...sk.zenith)), (1 - t) * (wet ? 0.3 : 1));
    // These were tuned as screen colours; post now renders in linear light, so convert to keep the same sky.
    fog.convertSRGBToLinear(); top.convertSRGBToLinear();
    const f = this.scene.fog as THREE.FogExp2;
    f.color.copy(fog); (this.scene.background as THREE.Color).copy(fog);
    const u = (this.sky.material as THREE.ShaderMaterial).uniforms;
    u.horizon!.value.copy(fog); u.top!.value.copy(top);
    this.sky.position.copy(cam); this.stars.position.copy(cam);
    const beneath = w === 'beneath' && t > 0.5;
    (this.stars.material as THREE.PointsMaterial).opacity = beneath || wet ? 0 : Math.max(0, 1 - day * 6);
    const glowUp = h >= 21 ? (h - 21) / 3 : h < 0.6 ? 1 - h / 0.6 : 0;
    this.aurora.forEach((a, i) => {
      const mm = a.material as THREE.MeshBasicMaterial;
      mm.opacity = beneath ? 0 : Math.min(0.75, glowUp * 0.5 + shift * 0.5) * (0.6 + 0.4 * Math.sin(performance.now() / 900 + i)) * 0.5; // [G] 0.5: additive glow reads brighter in linear light
      mm.color.setHSL((0.38 + i * 0.07 + performance.now() / 20000) % 1, 0.8, 0.55);
      a.position.x = cam.x; a.position.z = cam.z - 160 - i * 25;
    });
    this.railcar.position.x = railX;
    this.shuttle.visible = shuttleX !== null;
    if (shuttleX !== null) this.shuttle.position.set(shuttleX, shuttleX > 500 ? -height(0, -10) : 0, -10);
    for (const n of this.noteMeshes) n.visible = !s.notes.includes((n.userData.tag as Tag).id);
    this.traderMesh.visible = !!trader;
    if (trader) this.traderMesh.position.set(trader.x, height(trader.x, trader.z), trader.z);
    f.density = 0.6 * ((wet ? 0.014 : 0.0065) + t * (w === 'beneath' ? 0.012 : 0.006) + shift * 0.05); // [G] 0.6: height fog is linear in distance, not squared
    const key = L[L.key], up = Math.max(0.12, key.dir[1]);
    this.sun.position.set(cam.x + key.dir[0] * 140, up * 140, cam.z + key.dir[2] * 140);
    this.sun.target.position.copy(cam);
    this.sun.color.setRGB(...key.rgb);
    this.sun.intensity = (L.key === 'sun' ? Math.min(2.8, key.illuminanceLux / 30000 * 2.8) : 0.12 + Math.min(0.2, key.illuminanceLux * 0.6)) * light;
    this.hemi.color.setRGB(...L.ambient.rgb);
    this.hemi.intensity = Math.min(1.1, Math.max(0.12, Math.log10(L.ambient.lux + 1) / 4.3)) * light;
    this.scene.environmentIntensity = light; // [G] the sky's colours already carry day and night
    this.exposure = THREE.MathUtils.lerp(2, 1.1, day); // [G]
    // fog: thins with height; glows toward a low sun, never in rain or underground
    heightFog.sunDir.set(...L.sun.dir);
    heightFog.glow.setRGB(...L.sun.rgb).multiplyScalar((dusk * 0.5 + day * 0.1) * (wet || w === 'beneath' ? 0 : 1)); // [G]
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
    this.rain.visible = wet && w !== 'beneath';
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

  get skyMaterial() { return this.sky.material as THREE.ShaderMaterial; }
  /** Doors follow saved state: open doors swing and stop blocking. */
  syncDoors(s: State) {
    for (const [id, d] of this.doors) {
      const open = !!s.flags[id], target = open ? -Math.PI / 2 : 0;
      d.pivot.rotation.y += (target - d.pivot.rotation.y) * 0.25;
      d.box.minY = open ? 1e6 : d.y; d.box.maxY = open ? 1e6 + 1 : d.y + 2.4;
    }
  }
  /** Items the player dropped stay where they fell (PH037). */
  // --- Tier B: far worlds and their valley terminals ------------------------------------------------
  private farVehicles = new Map<FarId, THREE.Group[]>();
  private farBuiltShown = new Set<FarId>();
  private vehicle(w: FarId, x: number, y: number, z: number, kind: 'farterm' | 'farhome', rotY = 0) {
    const d = FAR[w], g = d.mode === 'road' ? carrier() : d.mode === 'boat' ? ferry() : airship(w === 'still' ? 0xb9a27a : 0x8e9aa1);
    g.position.set(x, y, z); g.rotation.y = rotY; this.scene.add(g);
    const label = kind === 'farterm' ? `Board the ${d.vehicle} to ${d.hub}` : `Board the ${d.vehicle} to Greyhaven`;
    g.traverse((o) => { if ((o as THREE.Mesh).isMesh) this.tag(o, {kind, id: w, label}); });
    this.farVehicles.set(w, [...(this.farVehicles.get(w) ?? []), g]);
    return g;
  }
  private buildFar() {
    // valley terminals: carrier depot by the orchard, ferry jetty on the river, airship masts on the south rise
    for (const w of FAR_IDS) {
      const d = FAR[w], t = d.terminal, y = height(t.x, t.z);
      if (d.mode === 'boat') {
        this.box(t.x - 5, WATER_Y + 0.45, t.z, 12, 0.15, 2.4, surface('planks', 0x8a6446), true);
        for (let i = 0; i < 4; i++) this.box(t.x - 1 - i * 3, WATER_Y - 2, t.z + 1.1, 0.2, 2.5, 0.2, 0x4a3b2c, false);
        this.vehicle(w, t.x - 9, WATER_Y + 0.2, t.z + 2.8, 'farterm');
      } else if (d.mode === 'air') {
        const m = mast(); m.position.set(t.x, y, t.z - 4); this.scene.add(m);
        this.vehicle(w, t.x, y, t.z + 3, 'farterm');
      } else this.vehicle(w, t.x, y, t.z, 'farterm', Math.PI / 2);
      const sg = sign(d.vehicle.toUpperCase(), 4); sg.position.set(t.x, y + 4.2, t.z - 2.5); this.scene.add(sg);
    }
    // the Crossing Office: research desk and the registry of the scattered
    const oy = this.room(-48, 15, 10, 8, 0x8e8a7e, 's');
    this.tag(this.box(-48, oy, 13, 4, 1.1, 1, surface('planks', 0x6b4a30)), {kind: 'office', id: 'office', label: 'Crossing Office: research desk and registry'});
    const os = sign('CROSSING OFFICE', 4); os.position.set(-48, oy + 3.6, 19.2); this.scene.add(os);
    for (const w of FAR_IDS) this.buildFarRegion(w);
  }
  private buildFarRegion(w: FarId) {
    const d = FAR[w], {cx, cz} = d, N = 96, size = 330, c = new THREE.Color();
    const g = new THREE.PlaneGeometry(size, size, N, N).rotateX(-Math.PI / 2).translate(cx, 0, cz), p = g.attributes.position!;
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = farHeight(w, x, z); p.setY(i, y);
      c.setHex(d.ground).offsetHSL(0, 0, hash(Math.round(x), Math.round(z)) * 0.08 - 0.04);
      if (w === 'drowned' && y < -0.2) c.setHex(0x4a4a3a); if (w === 'still' && y > 8) c.setHex(0xf4f7fa);
      c.toArray(col, i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const ground = new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.95, map: w === 'overgrowth' ? grass() : null}));
    ground.receiveShadow = true; this.scene.add(ground);
    if (w === 'drowned') { const sea = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), mat(0x34545c, {roughness: 0.1, metalness: 0.3, transparent: true, opacity: 0.82})); sea.position.set(cx, FAR_WATER, cz); this.scene.add(sea); }
    const rnd = (i: number, k: number) => hash(FAR_IDS.indexOf(w), i, k, 71);
    const out = (i: number, r0: number, r1: number): [number, number] => { const a = rnd(i, 1) * 6.283, r = r0 + rnd(i, 2) * (r1 - r0); return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; };
    // hub: ten homes round a square, doors facing in (residents' routines start at these doors)
    const homeColor = {overgrowth: 0x6b5a3e, still: 0x9c4a32, drowned: 0x7d7465, unwritten: 0x9a9b98}[w];
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * Math.PI * 2, hx = cx + Math.cos(a) * 36, hz = cz + Math.sin(a) * 36;
      if (Math.hypot(hx - (cx + 6), hz - (cz + 52)) < 14 || Math.hypot(hx - (cx - 16), hz - (cz - 10)) < 14) continue; // keep the quay and institution clear
      const door = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? (Math.cos(a) > 0 ? 'w' : 'e') : (Math.sin(a) > 0 ? 'n' : 's');
      this.room(hx, hz, 7, 6, homeColor, door);
    }
    // the institution: market, shifts and the settled passengers' workplace
    const iy = this.room(cx - 16, cz - 10, 12, 9, homeColor, 's');
    this.tag(this.box(cx - 16, iy, cz - 7, 5, 1.1, 1, surface('planks', 0x7a5a3c)), {kind: 'farhub', id: w, label: `${d.institution}: trade, work and build`});
    const sg = sign(d.institution.toUpperCase(), 5); sg.position.set(cx - 16, iy + 3.6, cz - 5.3); this.scene.add(sg);
    // the quay, landing or mast where the vehicle home waits
    const ty = height(cx + 6, cz + 60);
    if (d.mode === 'boat') { this.box(cx + 6, FAR_WATER + 0.3, cz + 52, 3, 0.15, 14, surface('planks', 0x8a6446), true); this.vehicle(w, cx + 9, FAR_WATER, cz + 60, 'farhome', Math.PI / 2); }
    else if (d.mode === 'air') { const m = mast(); m.position.set(cx + 6, ty, cz + 66); this.scene.add(m); this.vehicle(w, cx + 6, ty, cz + 60, 'farhome'); }
    else this.vehicle(w, cx + 6, ty, cz + 60, 'farhome', Math.PI / 2);
    // the waystation plot by the square
    const px = cx + 20, pz = cz + 14;
    this.tag(this.box(px, height(px, pz), pz, 0.2, 1.3, 0.2, surface('planks', 0x8a6446), false), {kind: 'farbed', id: w, label: 'Waystation plot: build or sleep'});
    // resource sites with the world's own good
    const res = {overgrowth: 'resin', still: 'thermal', drowned: 'salvage', unwritten: 'lattice'}[w], hue = {overgrowth: 0xd18a1f, still: 0xff7a2a, drowned: 0x9c8b5a, unwritten: 0x7fe3ff}[w];
    for (let i = 0; i < 8; i++) {
      const [x, z] = out(i + 200, 70, 125), n = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 0), glow(hue, 0.8));
      n.position.set(x, height(x, z) + 0.6, z); this.scene.add(n);
      this.nodes.push(this.tag(n, {kind: 'node', id: `far:${w}:${i}`, label: `Gather ${res}`, res}));
    }
    const dress = new FarDress(w); this.scene.add(dress.group); this.farDress.set(w, dress);
    // the land itself
    const solid = (x: number, z: number, r: number, h: number) => this.boxes.push({minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r, minY: height(x, z) - 1, maxY: height(x, z) + h});
    if (w === 'overgrowth') {
      const kinds = [0, 1, 2].map((k) => tree(k === 2 ? 'conifer' : 'broad', 900 + k)), m = flatColour({color: 0x8fa880});
      for (let i = 0; i < 110; i++) { const [x, z] = out(i, 50, 150), sc = 1.8 + rnd(i, 3) * 1.6, t = new THREE.Mesh(kinds[i % 3]!, m); t.position.set(x, height(x, z) - 0.3, z); t.scale.setScalar(sc); t.rotation.y = rnd(i, 4) * 6; t.castShadow = true; this.scene.add(t); solid(x, z, 0.4 * sc, 10); }
    } else if (w === 'still') {
      const ice = mat(0xcfe6f2, {roughness: 0.15, flatShading: true, transparent: true, opacity: 0.9});
      for (let i = 0; i < 60; i++) { const [x, z] = out(i, 48, 150), s2 = 1 + rnd(i, 3) * 3, b = new THREE.Mesh(boulder(i, 0xeef3f7), flatColour()); b.position.set(x, height(x, z) - 0.2 * s2, z); b.scale.set(s2, s2 * 0.6, s2); b.castShadow = true; this.scene.add(b); solid(x, z, s2 * 0.7, s2);
        if (i % 2) { const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0).scale(1, 4, 1), ice); sh.position.set(x, height(x, z) + s2, z); sh.rotation.z = rnd(i, 5) - 0.5; sh.scale.setScalar(s2 * 0.6); this.scene.add(sh); } }
    } else if (w === 'drowned') {
      for (let i = 0; i < 45; i++) { const [x, z] = out(i, 50, 150), h = 2 + rnd(i, 3) * 7; this.box(x, height(x, z) - 0.5, z, 1.2 + rnd(i, 4), h, 1.2, surface('brick', 0x8c8371)); }
    } else {
      for (let i = 0; i < 40; i++) { const [x, z] = out(i, 52, 145), h = 8 + rnd(i, 3) * 22, y = height(x, z);
        this.box(x, y - 0.5, z, 4, h, 4, surface('plaster', 0x9a9b98)); this.box(x, y + 2 + rnd(i, 4) * (h - 4), z, 4.1, 0.2, 4.1, glow(0x7fe3ff, rnd(i, 5) < 0.5 ? 1.4 : 0.2), false); }
    }
  }
  /** Far-world set dressing: only the world you stand in animates. */
  private farDress = new Map<FarId, FarDress>();
  animateFar(here: FarId | null, t: number, dt: number, cam: THREE.Vector3) {
    for (const [w, d] of this.farDress) if (w === here) d.animate(t, dt, cam); else d.hideMotes();
  }
  /** Show waystations the player has raised. */
  syncFar(s: State) {
    for (const w of FAR_IDS) {
      if (this.farBuiltShown.has(w) || !farBuilt(s, w)) continue;
      this.farBuiltShown.add(w);
      const x = FAR[w].cx + 23, z = FAR[w].cz + 16, y = this.room(x, z, 5, 4, 0x8a6e52, 'w');
      this.tag(this.box(x + 1, y, z, 1, 0.5, 2, 0xe4ddd0), {kind: 'farbed', id: w, label: 'Sleep in your waystation'});
    }
  }

  syncDrops(drops: {id: string; item?: string; x: number; y: number; z: number}[]) {
    const live = new Set(drops.map((d) => d.id));
    for (const [id, m] of this.dropMeshes) if (!live.has(id)) { this.scene.remove(m); this.targets.splice(this.targets.indexOf(m), 1); this.dropMeshes.delete(id); }
    for (const d of drops) if (!this.dropMeshes.has(d.id)) {
      const tent = d.item === 'leanto';  // a pitched lean-to: a sloped canvas roof you can shelter under
      const m = tent ? new THREE.Mesh(new THREE.ConeGeometry(2.2, 2, 4), mat(0x7a6a4a)) : new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mat(0xb59a63));
      m.position.set(d.x, d.y + (tent ? 1 : 0.25), d.z); m.castShadow = true;
      this.scene.add(m); this.dropMeshes.set(d.id, this.tag(m, {kind: 'drop', id: d.id, label: 'Pick up'}));
    }
  }

  /** Emberline: an underground station town. Floor at y=0, reached only by the West Cut line or on foot. */
  private buildEmberline() {
    const {minX, maxX, minZ, maxZ} = EMBER, cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, W = maxX - minX, D = maxZ - minZ;
    const rock = 0x3a2f2a, dark = 0x241c19;
    this.box(cx, -2, cz, W, 2, D, 0x2c2422);                              // floor
    this.box(cx, 18, cz, W + 4, 3, D + 4, dark, false);                    // ceiling
    for (const [x, z, w, d] of [[cx, minZ, W, 2], [cx, maxZ, W, 2], [maxX, cz, 2, D]] as const) this.box(x, 0, z, w, 18, d, rock);
    this.box(minX, 0, (minZ - 14) / 2, 2, 18, -14 - minZ, rock); this.box(minX, 0, (maxZ - 6) / 2, 2, 18, maxZ + 6, rock);
    this.box(minX - 1.2, 0, -10, 0.4, 6, 8, 0x050505);             // tunnel mouth back to the valley
    for (const dz of [-0.72, 0.72]) this.box(615, 0.1, -10 + dz, 110, 0.14, 0.08, mat(0x8a8d90, {metalness: 0.8, roughness: 0.4}), false);
    this.box(BSTOP, 0, -5.2, 50, 0.9, 6.4, 0x6f6a62);
    this.box(BSTOP, 0, -1.4, 6, 0.45, 1.4, 0x6f6a62);
    const st = sign('EMBERLINE STATION', 5, '#3a1d16'); st.position.set(BSTOP, 4, -2.1); st.rotation.y = Math.PI; this.scene.add(st);
    const st2 = sign('EMBERLINE STATION', 5, '#3a1d16'); st2.position.set(BSTOP, 4, -2.0); this.scene.add(st2);
    // stalactites and columns
    for (let i = 0; i < 60; i++) {
      const x = minX + 8 + hash(i, 41) * (W - 16), z = minZ + 8 + hash(i, 42) * (D - 16), h = 2 + hash(i, 43) * 7;
      if (Math.abs(z + 8) < 10) continue;
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.5 + hash(i, 44), h, 6).rotateX(Math.PI), mat(rock)); m.position.set(x, 18 - h / 2, z); this.scene.add(m);
    }
    for (let i = 0; i < 10; i++) {
      const x = minX + 15 + hash(i, 45) * (W - 30), z = (i % 2 ? 1 : -1) * (25 + hash(i, 46) * 50);
      this.box(x, 0, z, 3, 18, 3, rock);
    }
    // vents light the cavern red
    for (const [x, z] of [[610, 45], [700, -45], [735, 40]] as const) {
      this.box(x, 0, z, 1.6, 0.5, 1.6, glow(0xff4a1a, 1.6), false);
      const l = new THREE.PointLight(0xff6a2a, 60, 70, 1.6); l.position.set(x, 6, z); this.scene.add(l);
    }
    const l2 = new THREE.PointLight(0xffd2a0, 40, 50, 1.6); l2.position.set(BSTOP, 6, 0); this.scene.add(l2);
    // Deep Quarry Market, exchange desk, greenhouse, seep, lift and the old service tunnel
    this.tag(this.box(690, 0, 18, 7, 1.1, 1.4, 0x5b3e2a), {kind: 'deep', id: 'deep', label: 'Trade at Deep Quarry Market (ember scrip)'});
    const dm = sign('DEEP QUARRY MARKET', 5, '#3a1d16'); dm.position.set(690, 3.2, 17.2); dm.rotation.y = Math.PI; this.scene.add(dm);
    this.tag(this.box(625, 0, 6, 2.4, 1.2, 1, 0x34404a), {kind: 'exchange', id: 'exchange', label: 'Exchange marks and ember scrip'});
    this.box(605, 0, 50, 22, 0.3, 14, glow(0x3d6b2e, 0.25), false);
    const gh = sign('RED VENT GREENHOUSES', 5, '#3a1d16'); gh.position.set(605, 3, 42.5); gh.rotation.y = Math.PI; this.scene.add(gh);
    for (let i = 0; i < 4; i++) {
      const n = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), glow(0x9c2f6e, 0.7)); n.position.set(598 + i * 5, 0.6, 52); this.scene.add(n);
      this.nodes.push(this.tag(n, {kind: 'node', id: `eberry${i}`, label: 'Pick cave berries', res: 'berries'}));
    }
    for (let i = 0; i < 4; i++) {
      const n = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45), glow(0xff5a1f, 0.9)); n.position.set(700 + i * 9, 0.5, -60 + (i % 2) * 8); this.scene.add(n);
      this.nodes.push(this.tag(n, {kind: 'node', id: `eember${i}`, label: 'Chip ember ore', res: 'ember'}));
    }
    this.tag(this.box(660, 0, 34, 2.2, 1.2, 1.4, 0x3a2a22), {kind: 'slag', id: 'slag', label: 'Work a slag shift (ember scrip)'});
    this.tag(this.box(585, 0, -40, 1.4, 0.6, 1.4, mat(0x2f5f74, {roughness: 0.2})), {kind: 'seep', id: 'seep', label: 'Drink clean groundwater'});
    this.tag(this.box(745, 0, 65, 6, 16, 6, 0x4a4038), {kind: 'lift', id: 'lift', label: 'Ride the Vertical Freight Lift'});
    const lf = sign('VERTICAL FREIGHT LIFT', 4, '#3a1d16'); lf.position.set(745, 3, 61.9); lf.rotation.y = Math.PI; this.scene.add(lf);
    this.tag(this.box(563, 0, 40, 1, 3, 3, 0x1a1412), {kind: 'deepwalk', id: 'deepwalk-b', label: 'Walk the old service tunnel to the valley (6 hours)'});
    this.tag(this.box(-209, height(-209, 6), 6, 1, 3, 3, 0x1a1412), {kind: 'deepwalk', id: 'deepwalk-v', label: 'Walk the old service tunnel to Emberline (6 hours)'});
    this.indoor.push({minX: 700, maxX: 740, minZ: -80, maxZ: -60});
  }

  private buildRailcar(g: number, red: number, kind = 'railcar', label = 'Board the railcar') {
    const grp = new THREE.Group(), L = 14;
    const glass = mat(0xffe6b0, {emissive: 0xffd28a, emissiveIntensity: 0.6, transparent: true, opacity: 0.55});
    this.box(0, g + 0.62, 0, L, 0.33, 3, 0x1d1f21, false, grp);
    for (const z of [-1.5, 1.5]) { this.box(0, g + 0.95, z, L, 0.9, 0.12, red, false, grp); this.box(0, g + 1.85, z, L, 0.75, 0.1, glass, false, grp); }
    for (const x of [-L / 2, L / 2]) { this.box(x, g + 0.95, 0, 0.12, 1.65, 3, red, false, grp); this.box(x * 1.003, g + 1.9, 0, 0.1, 0.6, 1.8, glass, false, grp); }
    this.arch(grp, 0, g + 2.6, 0, L + 0.3, 3.2, 0xc9c2b4); this.bogies(grp, 0, 0, L, g);
    for (const z of [-1.56, 1.56]) this.box(0, g + 1.62, z, L, 0.08, 0.04, 0xd8c79a, false, grp); // cream waist stripe
    this.box(L / 2 + 0.1, g + 1.1, 0, 0.1, 0.3, 0.6, glow(0xfff4d0, 3), false, grp);
    const l = new THREE.PointLight(0xffd8a0, 6, 10, 2); l.position.set(0, g + 2.2, 0); grp.add(l);
    for (const m of grp.children) if (m instanceof THREE.Mesh) this.tag(m, {kind, id: kind, label});
    grp.position.set(176, 0, -10); this.scene.add(grp);
    return grp;
  }

  /** Curved carriage roof: a flattened half-cylinder along x. */
  private arch(grp: THREE.Object3D, cx: number, y: number, z: number, len: number, wid: number, color: number) {
    const geo = new THREE.CylinderGeometry(wid / 2, wid / 2, len, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).rotateY(Math.PI / 2);
    const roof = new THREE.Mesh(geo, surface('metal', color, {side: THREE.DoubleSide}));
    roof.scale.y = 0.28; roof.position.set(cx, y, z); roof.castShadow = true; grp.add(roof);
  }
  /** Two bogies with four visible wheels each under a car of length L. */
  private bogies(grp: THREE.Object3D, cx: number, z0: number, L: number, g: number) {
    const wheel = new THREE.CylinderGeometry(0.42, 0.42, 0.12, 12).rotateX(Math.PI / 2), dark = surface('metal', 0x2a2826);
    for (const bx of [cx - L / 2 + 2.4, cx + L / 2 - 2.4]) {
      this.box(bx, g + 0.25, z0, 2.6, 0.35, 1.7, dark, false, grp);
      for (const ax of [-0.8, 0.8]) for (const wz of [-0.72, 0.72]) { const w = new THREE.Mesh(wheel, dark); w.position.set(bx + ax, g + 0.42, z0 + wz); grp.add(w); }
    }
  }

  private buildNotes() {
    const spots: [number, number, number][] = [[-4, 8, 0.6], [-70, 62, 0], [-150, -121, 0], [-106, 24, 0], [88, 19, 0], [-206, -3, 0], [184, -4, 0.9], [44, 12, 0]];
    spots.forEach(([x, z, dy], i) => {
      const y = (dy ? height(0, -10) + dy : height(x, z)) + 0.02;
      this.box(x, y, z, 0.6, 0.55, 0.4, 0x4a3b2c, false);
      const n = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.42), new THREE.MeshStandardMaterial({color: 0xf2ecd8, emissive: 0x8a7f60, emissiveIntensity: 0.35, side: THREE.DoubleSide}));
      n.rotation.x = -Math.PI / 2.4; n.position.set(x, y + 0.6, z); this.scene.add(n);
      this.noteMeshes.push(this.tag(n, {kind: 'note', id: `note${i}`, label: 'Read the Meridian note'}));
    });
  }

  private buildTrader() {
    const g = this.traderMesh = new THREE.Group();
    const awning = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.2, 6), mat(0x8c3d6b)); awning.position.y = 3;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3), mat(0x2a2420)); post.position.y = 1.5;
    const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 1), mat(0x5b3e2a)); table.position.set(0, 0.4, 1);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18), glow(0xffc56a, 3)); lamp.position.set(0.9, 2.3, 1);
    const who = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.6), mat(0x3d5c8c)); who.position.set(0, 0.8, -0.2);
    const light = new THREE.PointLight(0xffc56a, 12, 18, 1.8); light.position.set(0.9, 2.4, 1);
    g.add(awning, post, table, lamp, who, light);
    for (const m of [table, who, awning]) this.tag(m, {kind: 'trader', id: 'trader', label: 'Trade with the tonight-only trader'});
    g.visible = false; this.scene.add(g);
  }

  private buildSky() {
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {top: {value: new THREE.Color()}, horizon: {value: new THREE.Color()}, heightFog: {value: heightFog}},
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      // the horizon uses the same sun-lobe tint as the height fog, so distant hills dissolve into the sky
      fragmentShader: `uniform vec3 top; uniform vec3 horizon; ${FOG_STRUCT} varying vec3 vDir;
        void main(){ vec3 fogDir = normalize(vDir), fogColor = horizon; gl_FragColor = vec4(mix(${FOG_TINT}, top, smoothstep(0.0, 0.55, fogDir.y)), 1.0); }`,
    }));
    this.sky.renderOrder = -1;
    const n = 900, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = hash(i, 1) * Math.PI * 2, y = 0.12 + hash(i, 2) * 0.88, r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(a) * r * 400, y * 400, Math.sin(a) * r * 400], i * 3);
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false}));
    // aurora ribbons: the sky telegraphs the Convergence from 21:00
    for (let i = 0; i < 5; i++) {
      const geo = new THREE.PlaneGeometry(520, 90, 40, 1), p = geo.attributes.position!;
      for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 0.012 + i * 1.3) * 60);
      const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d')!;
      const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 4, 64);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide}));
      m.position.set(0, 150 + i * 18, -160 - i * 25); m.rotation.x = -0.35;
      this.aurora.push(m);
    }
    this.scene.add(this.sky, this.stars, ...this.aurora);
  }

  drawBoard(lines: [string, string?][]) {
    const g = this.boardCanvas.getContext('2d')!, W = 1024;
    g.fillStyle = '#0d0f12'; g.fillRect(0, 0, W, 576);
    g.textBaseline = 'top';
    lines.forEach(([t, col], i) => { g.fillStyle = col ?? '#ffb347'; g.font = `${i === 0 ? 700 : 500} ${i === 0 ? 40 : 30}px ui-monospace, Menlo, monospace`; g.fillText(t, 28, 22 + i * 46, W - 56); });
    this.boardTex.needsUpdate = true;
  }
  colliders(): Box[] { return this.boxes.concat(this.zoneBoxes.east, this.zoneBoxes.north); }
  isIndoors(x: number, z: number) { return [...this.indoor, ...this.zoneIndoor.east, ...this.zoneIndoor.north].some((r) => inRect(r, x, z)); }
}
