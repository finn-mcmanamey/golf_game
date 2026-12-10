// 06b Home 8, Home (Ruth Marsh): every door opens onto the Causeway at 18:38. The hall tilts toward the front door,
// the Walkers (copies of Ruth in white nightdresses) sleepwalk toward it, the Tide comes in under the threshold,
// headlamps burn in the fog outside, the bakery ovens glow from the kitchen, and the scarf from Ruth's ankle
// trails back up the stairs. Theo stands in the way: the one enemy you beat by blocking.
import { THREE, Pipeline, keyLight, rng, C, stage, mesh, std, glowMat, tex, grain, tideStains, tideLines, figure, theoHand, viewFill, thread, glowSprite, motes, water, floorDecal, loadFonts, finish, orient, RoundedBoxGeometry } from './06b_lib.js';
await loadFonts();
const { W, H, r, scene, cam } = stage({ fov: 70, bg: [0.02, 0.025, 0.03], env: 0.03 });
const R = rng(88);
const house = new THREE.Group(); house.rotation.x = -0.07; scene.add(house);   // the whole house tips toward the road (4 degrees)

// ---- materials ----
const paperT = tex(512, 512, (g, w, h) => { g.fillStyle = '#9a9286'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(242,184,160,0.22)';
  for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 * 32; x < w; x += 64) { for (let p = 0; p < 5; p++) { const a = p / 5 * 6.283; g.beginPath(); g.ellipse(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 6, 3, a, 0, 6.283); g.fill(); } }
  g.strokeStyle = 'rgba(90,80,70,0.18)'; g.lineWidth = 2; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  tideStains(g, w, h, R, { n: 5, col: '40,36,30', yMin: 0, yMax: 0.6, drips: 14 }); tideLines(g, w, h, R, [0.7, 0.78, 0.84]); grain(g, w, h, R, 10); }, { repeat: [3, 1.2] });
const wallM = std(0xffffff, { map: paperT, roughness: 0.7 });
const boardsT = tex(512, 512, (g, w, h) => { g.fillStyle = '#4a3428'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { g.fillStyle = `rgba(${R() < 0.5 ? '255,230,200' : '0,0,0'},${R() * 0.12})`; g.fillRect(x, 0, 64, h); g.fillStyle = 'rgba(10,6,4,0.8)'; g.fillRect(x, 0, 2, h); }
  for (let i = 0; i < 90; i++) { g.strokeStyle = 'rgba(20,10,6,0.25)'; const x = R() * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + R() * 10 - 5, h); g.stroke(); } grain(g, w, h, R, 10); }, { repeat: [1, 4] });
const floorM = std(0xffffff, { map: boardsT, roughness: 0.4 });
const trim = std(0xe6e0d2, { roughness: 0.5 });

// ---- the hall (dream scale: 3.4 m wide, walls 6 m, no ceiling) ----
const HWd = 1.7, Z0 = 3, Z1 = -10, L = Z0 - Z1, zc = (Z0 + Z1) / 2, WH = 6.5;
mesh(new THREE.PlaneGeometry(HWd * 2, L), floorM, 0, 0, zc, -Math.PI / 2, 0, 0, house);
const runner = tex(256, 512, (g, w, h) => { g.fillStyle = '#5a2a28'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a07848'; g.lineWidth = 6; g.strokeRect(14, -10, w - 28, h + 20); g.fillStyle = 'rgba(160,120,72,0.5)'; for (let y = 30; y < h; y += 60) { g.save(); g.translate(w / 2, y); g.rotate(Math.PI / 4); g.fillRect(-14, -14, 28, 28); g.restore(); } grain(g, w, h, R, 14); }, { repeat: [1, 3] });
mesh(new THREE.PlaneGeometry(1.2, L - 2.5), std(0xffffff, { map: runner, roughness: 0.95 }), 0, 0.006, zc + 1.2, -Math.PI / 2, 0, 0, house);
// left wall: kitchen doorway with the ovens burning gold
const kz = -3.2;
mesh(new THREE.BoxGeometry(0.2, WH, Z0 - (kz + 0.8)), wallM, -HWd, WH / 2, (Z0 + kz + 0.8) / 2, 0, 0, 0.03, house);
mesh(new THREE.BoxGeometry(0.2, WH, (kz - 0.8) - Z1), wallM, -HWd, WH / 2, ((kz - 0.8) + Z1) / 2, 0, 0, 0.03, house);
mesh(new THREE.BoxGeometry(0.2, WH - 3.4, 1.6), wallM, -HWd, 3.4 + (WH - 3.4) / 2, kz, 0, 0, 0.03, house);
mesh(new THREE.BoxGeometry(0.1, 3.4, 0.12), trim, -HWd + 0.12, 1.7, kz + 0.82, 0, 0, 0, house); mesh(new THREE.BoxGeometry(0.1, 3.4, 0.12), trim, -HWd + 0.12, 1.7, kz - 0.82, 0, 0, 0, house);
// the kitchen beyond: oven mouths glowing
const kit = new THREE.Group(); kit.position.set(-HWd - 2.0, 0, kz); house.add(kit);
mesh(new THREE.BoxGeometry(0.3, 4, 4), std(0x2a1e16), -1.6, 2, 0, 0, 0, 0, kit);
for (const [dz, dy] of [[-0.8, 0.8], [0.8, 0.8], [0, 2.0]]) { mesh(new THREE.BoxGeometry(0.1, 0.8, 1.1), std(0x1a120c, { metalness: 0.5, roughness: 0.4 }), -1.45, dy, dz, 0, 0, 0, kit);
  mesh(new THREE.PlaneGeometry(0.9, 0.5), glowMat(0xffb45a, 6), -1.39, dy, dz, 0, Math.PI / 2, 0, kit); }
mesh(new THREE.PlaneGeometry(4, 4), std(0x3a2a1e, { roughness: 0.6 }), 0, 0.001, 0, -Math.PI / 2, 0, 0, kit);
const oven = new THREE.PointLight(0xffa040, 30, 9, 1.4); oven.position.set(-HWd - 2.4, 1.3, kz); house.add(oven);
// right wall with the stairs going up (a hazard: the bottom step is hatched red)
mesh(new THREE.BoxGeometry(0.2, WH, L), wallM, HWd + 1.1, WH / 2, zc, 0, 0, -0.04, house);
const stairs = new THREE.Group(); stairs.position.set(HWd + 0.55, 0, -0.5); house.add(stairs);
for (let k = 0; k < 14; k++) { mesh(new THREE.BoxGeometry(1.1, 0.24, 0.34), std(0x5a4032, { roughness: 0.6 }), 0, 0.12 + k * 0.24, 0.9 - k * 0.32 + 0.0, 0, 0, 0, stairs);
  mesh(new THREE.BoxGeometry(1.0, 0.02, 0.3), std(0x5a2a28, { roughness: 0.95 }), 0, 0.245 + k * 0.24, 0.9 - k * 0.32, 0, 0, 0, stairs); }
mesh(new THREE.BoxGeometry(0.06, 0.06, 5.4), std(0x3a2418, { roughness: 0.4 }), -0.58, 2.6, -1.3, 0.64, 0, 0, stairs);
for (let k = 0; k < 13; k++) mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.95, 6), trim, -0.58, 0.6 + k * 0.24, 0.85 - k * 0.32, 0, 0, 0, stairs);
mesh(new THREE.BoxGeometry(0.1, 1.4, 0.1), std(0x3a2418), -0.58, 0.7, 1.05, 0, 0, 0, stairs);
// the front door at the end, stretched to 4.2 m, standing open onto the Causeway
const dz = Z1 + 0.2;
mesh(new THREE.BoxGeometry(HWd - 0.75, WH, 0.25), wallM, -(HWd + 0.75) / 2 - 0.0, WH / 2, dz, 0, 0, 0, house);
mesh(new THREE.BoxGeometry(HWd + 0.35, WH, 0.25), wallM, (HWd + 0.75) / 2 + 0.55, WH / 2, dz, 0, 0, 0, house);
mesh(new THREE.BoxGeometry(1.5, WH - 4.2, 0.25), wallM, 0, 4.2 + (WH - 4.2) / 2, dz, 0, 0, 0, house);
mesh(new THREE.BoxGeometry(1.62, 0.12, 0.3), trim, 0, 4.22, dz + 0.02, 0, 0, 0, house);
const door = new THREE.Group(); door.position.set(-0.72, 0, dz + 0.1); door.rotation.y = 1.25; house.add(door);
mesh(new RoundedBoxGeometry(1.42, 4.15, 0.08, 2, 0.02), std(0x2a3a4a, { roughness: 0.45 }), 0.71, 2.08, 0, 0, 0, 0, door);
mesh(new THREE.BoxGeometry(0.4, 0.06, 0.04), std(0xb8913f, { metalness: 1, roughness: 0.3 }), 0.71, 2.3, 0.06, 0, 0, 0, door);
// threshold: hazard hatch, and the Tide coming in under it
floorDecal(house, 1.8, 1.0, (g, w, h) => { g.strokeStyle = '#ff4f45'; g.lineWidth = 9; g.strokeRect(w * 0.08, h * 0.15, w * 0.84, h * 0.7);
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.rect(w * 0.08, h * 0.15, w * 0.84, h * 0.7); g.clip('evenodd'); g.lineWidth = 6; for (let x = -h; x < w; x += 26) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); } g.restore();
  g.fillStyle = '#ff4f45'; g.font = 'bold 40px "DM Mono"'; }, { x: 0, z: dz + 0.7, y: 0.02, k: 2.2 });
const vm = [];
const tide = water(house, W, H, { w: HWd * 2, d: 4.2, x: 0, y: 0.012, z: dz + 2.0, tint: 0x3a4652, film: 0x0a1414, filmOpacity: 0.55, hide: vm });
// ---- outside: the Causeway at 18:38 in fog ----
const out = new THREE.Group(); out.position.set(0, 0, dz - 0.2); house.add(out);
mesh(new THREE.PlaneGeometry(30, 60), std(0x101418, { roughness: 0.25 }), 0, -0.02, -30, -Math.PI / 2, 0, 0, out);                     // wet road
for (let k = 0; k < 12; k++) mesh(new THREE.BoxGeometry(0.1, 0.01, 1.2), glowMat(0xe8e2d4, 0.25), 0.2, 0.0, -3 - k * 3, 0, 0, 0, out);   // centre line
for (let k = 0; k < 9; k++) { mesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), std(0x8a8e90, { metalness: 0.4, roughness: 0.4 }), 3.6, 0.4, -4 - k * 3.6, 0, 0, 0, out); }
mesh(new THREE.BoxGeometry(0.06, 0.22, 34), std(0x9a9ea0, { metalness: 0.5, roughness: 0.35 }), 3.6, 0.72, -18, 0, 0, 0, out);
for (let k = 0; k < 12; k++) mesh(new THREE.SphereGeometry(0.04, 8, 6), glowMat(0xf2b33a, 3), -2.6, 0.03, -3 - k * 3, 0, 0, 0, out);       // cat's-eyes
// headlamps coming, low beams in the fog
const hl = new THREE.Group(); hl.position.set(-0.6, 0.75, -10); out.add(hl);
for (const sx of [-0.75, 0.75]) { mesh(new THREE.CircleGeometry(0.14, 20), glowMat(0xfff6e8, 40), sx, 0, 0.01, 0, 0, 0, hl); const sp = glowSprite(0xfff6e8, 2.6, 0.9); sp.position.set(sx, 0, 0.2); hl.add(sp); }

// ---- the Walkers and Ruth ----
const walkerM = std(0xdedcd8, { roughness: 0.85, emissive: C(0x8a97a6), emissiveIntensity: 0.06 });   // cooler than the Sleeper's candle white
const skinW = std(0xc8b8ac, { roughness: 0.7 });
const hairW = std(0x4a3a30, { roughness: 0.9 });
const walkers = [[-0.75, -6.2, 0.15], [0.55, -4.6, -0.1], [-0.35, -8.0, 0.05], [0.85, -7.3, 0.2]];
walkers.forEach(([x, z, ry], i) => { const w = figure({ h: 1.7, gownMat: walkerM, skinMat: skinW, hairMat: hairW, hairLong: false, pose: 'walk', arms: 'loose', headTilt: 0.25, seed: 20 + i, hem: 0.03 });
  w.position.set(x, 0, z); w.rotation.y = Math.PI + ry; house.add(w); });
const rpos = new THREE.Vector3(-0.35, 0, -2.6);
const ruth = figure({ h: 1.68, gown: 0xf6e8d0, glow: 0xffd9a0, glowAmt: 0.36, hair: 0x4a3a30, hairLong: false, pose: 'walk', arms: 'loose', headTilt: 0.4, seed: 31 });
ruth.position.copy(rpos); ruth.rotation.y = Math.PI - 0.08; house.add(ruth);
const rl = new THREE.PointLight(0xffd9a0, 2.6, 4.5, 2); rl.position.set(rpos.x + 0.2, 1.3, rpos.z + 0.6); house.add(rl);
// the scarf: knotted at her ankle, trailing back across the floor and up the stairs to a bedpost we can't see
const scarfPts = [new THREE.Vector3(rpos.x + 0.06, 0.05, rpos.z + 0.05), new THREE.Vector3(0.35, 0.025, -2.1), new THREE.Vector3(1.2, 0.025, -1.4), new THREE.Vector3(HWd + 0.3, 0.3, -0.1), new THREE.Vector3(HWd + 0.5, 1.2, -1.3), new THREE.Vector3(HWd + 0.5, 2.4, -2.9), new THREE.Vector3(HWd + 0.5, 3.6, -4.6)];
const sc = new THREE.CatmullRomCurve3(scarfPts);
const sg = new THREE.BufferGeometry(); { const N = 200, pos = [], idx = []; const t = new THREE.Vector3(), sd = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { const u = i / N, p = sc.getPointAt(u); sc.getTangentAt(u, t); sd.set(0, 1, 0).cross(t).normalize().multiplyScalar(0.035).applyAxisAngle(t, Math.sin(u * 30) * 0.4);
    pos.push(p.x - sd.x, p.y - sd.y, p.z - sd.z, p.x + sd.x, p.y + sd.y, p.z + sd.z); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setIndex(idx); sg.computeVertexNormals(); }
mesh(sg, std(0xf2b8a0, { roughness: 0.35, side: THREE.DoubleSide, emissive: C(0xf2b8a0), emissiveIntensity: 0.06 }), 0, 0, 0, 0, 0, 0, house);

// ---- viewmodel: Theo (12) with seven gold threads; left hand holds the Tether, right hand up to block ----
cam.position.set(0.35, 1.5, 2.4); cam.lookAt(-0.1, 1.45, -9);
const lh = theoHand({ pose: 'pinch', side: -1, lucid: 3, threads: 7, skin: 0xd8a48a }); lh.position.set(-0.22, -0.24, -0.42); orient(lh, [0.3, 0.3, -1], [0.6, -0.6, 0.1]); cam.add(lh); vm.push(lh);
const rh = theoHand({ pose: 'open', side: 1, lucid: 3, skin: 0xd8a48a }); rh.position.set(0.17, -0.12, -0.5); orient(rh, [-0.1, 1, -0.35], [0.15, 0.2, -1]); cam.add(rh); vm.push(rh);
viewFill(cam, 0xffd8b8, 0.35);
cam.updateMatrixWorld(true); scene.updateMatrixWorld(true);
const a = lh.localToWorld(new THREE.Vector3(-0.012, 0.11, 0.01));
const rt = ruth.localToWorld(new THREE.Vector3(0.05, 1.2, 0.15));
const th = thread(scene, a, rt, { col: 0xff7a2e, sag: 0.08, seed: 6, r: 0.003, widen: 6, halo: 0.14, k: 3.2, wob: 0.01 }); vm.push(th.core, th.glow);   // brink: taut, orange

motes(scene, { n: 600, min: [-1.6, 0.2, -10], max: [1.6, 4, 2], col: [0.9, 0.95, 1.0], size: 0.011, opacity: 0.5 });
scene.add(new THREE.HemisphereLight(0x5a6a7a, 0x1a1410, 0.12));
const spill = new THREE.PointLight(0xffa040, 2.5, 4, 2); spill.position.set(-HWd + 0.3, 0.8, kz); house.add(spill);
// the key comes in through the open door: headlamp-white, raking the Walkers so their shadows run back at Theo
const key = keyLight(scene, { dir: [0.06, -0.2, 1], color: C(0xe8eef8), intensity: 1.2, size: 7, target: new THREE.Vector3(0, 1, -4), dist: 18 });
const lamps = [{ pos: new THREE.Vector3(-HWd - 1.8, 1.3, kz), color: [4.0, 1.9, 0.6] }, { pos: new THREE.Vector3(rpos.x, 1.2, rpos.z), color: [1.2, 0.9, 0.55] },
  { pos: new THREE.Vector3(-1.35, 0.6, dz - 10), color: [5, 5, 4.4] }, { pos: new THREE.Vector3(0.15, 0.6, dz - 10), color: [5, 5, 4.4] }];
const fog = { density: 0.07, falloff: 0.12, baseY: 0, noiseAmt: 0.8, noiseScale: 0.5, ambient: [0.03, 0.038, 0.048], lamps, lampG: 0.4, maxDist: 40, steps: 64,
  key: { cam: key.cam, dir: key.dir, color: [0.45, 0.5, 0.58], g: 0.7 }, box: [[-12, -0.2, -45], [12, 4.6, Z0 + 1]] };
const pipe = new Pipeline(r, scene, cam, W, H, fog, { exposure: 1.2, bloomAmt: 0.04, sat: 0.95, punch: 1.06, vignette: 0.65, grain: 0.035,
  shadowTint: [0.95, 1.0, 1.06], highTint: [1.05, 1.0, 0.93], lift: 0.01, aoAmt: 0.65 });
await finish(pipe);
