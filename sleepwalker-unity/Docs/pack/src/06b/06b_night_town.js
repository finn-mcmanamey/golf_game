// 06b The Night Town: Gull Lane, Lowmere, in fog. The lane drops steeply to the Mere; every lit window is a sleeper;
// black damp climbs the walls of the houses the Undertow has reached; sodium lamps; lanterns drifting off the Lantern
// Steps; Heron Island's chapel in the murk. The Tether runs down the lane to the door of No. 14.
import { THREE, Pipeline, keyLight, rng, C, stage, mesh, std, glowMat, tex, grain, tideStains, tideLines, theoHand, viewFill, thread, glowSprite, motes, water, loadFonts, finish, orient, RoundedBoxGeometry, Reflector } from './06b_lib.js';
await loadFonts();
const { W, H, r, scene, cam } = stage({ fov: 62, bg: [0.02, 0.028, 0.04], env: 0.03 });
const R = rng(404);
const SL = Math.tan(0.24);                  // the lane falls about 10 degrees toward the water
const gy = (z) => z * SL;                   // ground height along the lane (z < 0 is downhill)

// ---- facades: stone and render, lit sash windows, and Undertow damp climbing from the pavement ----
const facadeT = (seed, damp) => tex(512, 512, (g, w, h) => { const r2 = rng(seed);
  const base = ['#6a6660', '#5c605e', '#726a5e', '#585c60'][seed % 4]; g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r2() < 0.5 ? '0,0,0' : '255,250,240'},${r2() * 0.06})`; g.fillRect(r2() * w, r2() * h, 3 + r2() * 10, 2 + r2() * 5); }
  if (damp > 0) { // black damp rising from the ground with tide-ring edges (Undertow stage 2-3)
    const top = h * (1 - damp); g.fillStyle = 'rgba(10,14,16,0.85)'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, top + Math.sin(x * 0.03 + seed) * 30 + Math.sin(x * 0.11) * 12); g.lineTo(w, h); g.closePath(); g.fill();
    for (let k = 1; k < 4; k++) { g.strokeStyle = `rgba(20,24,26,${0.5 - k * 0.1})`; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, top - k * 22 + Math.sin(x * 0.03 + seed + k) * 30); g.stroke(); }
    for (let i = 0; i < 20; i++) { const x = r2() * w; const gr = g.createLinearGradient(0, top - 120, 0, top); gr.addColorStop(0, 'rgba(10,14,16,0)'); gr.addColorStop(1, 'rgba(10,14,16,0.7)'); g.fillStyle = gr; g.fillRect(x, top - 120 * r2(), 3, 120); } }
  grain(g, w, h, r2, 12); });
const roofM = std(0x24262c, { roughness: 0.4 });
const frameM = std(0xd8d0c0, { roughness: 0.6 });
const litM = (k) => new THREE.MeshBasicMaterial({ color: C(0xffb070, k), toneMapped: false });
const darkWin = std(0x0a0e12, { roughness: 0.1, metalness: 0.3 });
const houses = [];
function terrace(side, z0, n) {
  for (let i = 0; i < n; i++) {
    const w = 4.2, d = 7, h = 7.2 + (R() - 0.5) * 0.8, z = z0 - i * w - w / 2, x = side * (4.2 + d / 2), y = gy(z) - 1.2;
    const damp = (i === 1 && side > 0) || (i === 2 && side < 0) || (i === 4) || (i === 6) ? 0.42 + R() * 0.2 : R() < 0.4 ? 0.18 : 0;
    const hm = std(0xffffff, { map: facadeT(i * 7 + (side > 0 ? 3 : 0), damp), roughness: 0.75 });
    const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
    mesh(new THREE.BoxGeometry(d, h, w - 0.04), hm, 0, h / 2, 0, 0, 0, 0, g);
    const roof = new THREE.CylinderGeometry(0.02, d * 0.72, 2.2, 4, 1); roof.rotateY(Math.PI / 4); const rm = mesh(roof, roofM, 0, h + 1.05, 0, 0, Math.PI / 2, 0, g); rm.scale.set(1, 1, w / d * 1.4);
    if (i % 2 === 0) { mesh(new THREE.BoxGeometry(0.7, 1.6, 0.9), std(0x4a3a32, { roughness: 0.8 }), side * -0.5, h + 1.6, w / 2 - 0.4, 0, 0, 0, g); }
    // windows on the street face (two floors), lit ones are sleepers
    const fx = -side * (d / 2 + 0.02);
    for (const [wy, wz] of [[2.0, -0.9], [2.0, 1.0], [4.8, -0.9], [4.8, 1.0]]) { const lit = R() < 0.55;
      const m = mesh(new THREE.PlaneGeometry(0.9, 1.3), lit ? litM(1.4 + R() * 1.6) : darkWin, fx, wy, wz, 0, -side * Math.PI / 2, 0, g); m.userData.noVolShadow = true;
      const fo = fx - side * 0.03;   // thin sash frame proud of the wall: sill, head, jambs and the meeting rail
      mesh(new THREE.BoxGeometry(0.06, 0.06, 1.02), frameM, fo, wy - 0.68, wz, 0, 0, 0, g); mesh(new THREE.BoxGeometry(0.06, 0.06, 1.02), frameM, fo, wy + 0.68, wz, 0, 0, 0, g);
      mesh(new THREE.BoxGeometry(0.06, 1.4, 0.06), frameM, fo, wy, wz - 0.48, 0, 0, 0, g); mesh(new THREE.BoxGeometry(0.06, 1.4, 0.06), frameM, fo, wy, wz + 0.48, 0, 0, 0, g);
      mesh(new THREE.BoxGeometry(0.05, 0.04, 0.96), frameM, fo, wy + 0.02, wz, 0, 0, 0, g); mesh(new THREE.BoxGeometry(0.05, 1.36, 0.03), frameM, fo, wy, wz, 0, 0, 0, g);
      mesh(new THREE.BoxGeometry(0.18, 0.08, 1.1), std(0x8a847a), fx - side * 0.09, wy - 0.72, wz, 0, 0, 0, g);
      if (lit) houses.push(new THREE.Vector3(x + fx, y + wy, z + wz)); }
    // front door and step
    const door = mesh(new THREE.BoxGeometry(0.08, 2.1, 0.95), std([0x2a3a4a, 0x4a1e1c, 0x2a4030, 0x1e1e22][(i + (side > 0 ? 1 : 0)) % 4], { roughness: 0.5 }), fx, 1.05, -2.6 + w / 2 + 0.4, 0, 0, 0, g);
    g.userData.door = door;
    mesh(new THREE.BoxGeometry(0.5, 0.2, 1.2), std(0x5a5650), fx - side * 0.25, 0.1, -2.6 + w / 2 + 0.4, 0, 0, 0, g);
    if (i === 3 && side < 0) houses.no14 = { g, door };
  }
}
terrace(-1, 0, 10); terrace(1, 0, 10);

// ---- the lane: wet setts that mirror the lamps ----
const settsT = tex(512, 512, (g, w, h) => { g.fillStyle = '#2a2c30'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 * 24; x < w; x += 48) { const v = 30 + R() * 30; g.fillStyle = `rgb(${v},${v + 2},${v + 6})`; g.fillRect(x + 2, y + 2, 44, 28); } grain(g, w, h, R, 10); }, { repeat: [3, 18] });
const laneL = 46, laneZ = -laneL / 2 + 2;
const vm = [];
const ref = new Reflector(new THREE.PlaneGeometry(8.4, laneL), { textureWidth: W / 2, textureHeight: H / 2, color: 0x4a5058 });
ref.rotation.x = -Math.PI / 2 - Math.atan(SL); ref.position.set(0, gy(laneZ), laneZ); ref.userData.noVolShadow = true; scene.add(ref);
const lane = new THREE.Mesh(new THREE.PlaneGeometry(8.4, laneL), std(0xffffff, { map: settsT, roughness: 0.35, transparent: true, opacity: 0.84, depthWrite: false }));
lane.rotation.x = -Math.PI / 2 - Math.atan(SL); lane.position.set(0, gy(laneZ) + 0.01, laneZ); lane.userData.noVolShadow = true; scene.add(lane);
{ const o = ref.onBeforeRender; ref.onBeforeRender = function (...a) { vm.forEach((m) => (m.visible = false)); o.apply(this, a); vm.forEach((m) => (m.visible = true)); }; }
// kerbs
for (const sd of [-1, 1]) { const k = mesh(new THREE.BoxGeometry(0.3, 0.25, laneL), std(0x6a6660, { roughness: 0.6 }), sd * 4.1, gy(laneZ) + 0.05, laneZ); k.rotation.x = -Math.atan(SL); }
// sodium lamps on iron posts
const lamps = [];
[[-3.6, -6], [3.6, -16], [-3.6, -26], [3.6, -36]].forEach(([x, z], i) => { const y = gy(z);
  mesh(new THREE.CylinderGeometry(0.06, 0.09, 4.6, 10), std(0x1a1c1e, { roughness: 0.5, metalness: 0.4 }), x, y + 2.3, z);
  mesh(new THREE.BoxGeometry(0.9, 0.06, 0.06), std(0x1a1c1e), x - Math.sign(x) * 0.4, y + 4.55, z);
  mesh(new THREE.SphereGeometry(0.16, 14, 10), glowMat(0xf29a3a, 9), x - Math.sign(x) * 0.8, y + 4.4, z);
  const l = new THREE.PointLight(0xf29a3a, 9, 14, 1.6); l.position.set(x - Math.sign(x) * 0.8, y + 4.3, z); scene.add(l);
  lamps.push({ pos: l.position.clone(), color: [4.0, 2.0, 0.6].map((c) => c * (i < 2 ? 1 : 0.8)) }); });

// ---- the Mere at the bottom: the Lantern Steps, lanterns on the water, Heron Island ----
const wy = gy(-44) - 0.6;
water(scene, W, H, { w: 300, d: 200, x: 0, y: wy, z: -44 - 100, tint: 0x3a4650, film: 0x05090c, filmOpacity: 0.3, hide: vm });
for (let k = 0; k < 6; k++) mesh(new THREE.BoxGeometry(9, 0.25, 0.5), std(0x5a5650, { roughness: 0.7 }), 0, wy + 0.15 + (5 - k) * 0.25, -42 - k * 0.5);
for (let i = 0; i < 46; i++) { const p = new THREE.Vector3((R() - 0.5) * (20 + i * 1.2), wy + 0.18, -48 - R() * 60 - i * 0.6);
  mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.36, 10), new THREE.MeshBasicMaterial({ color: C(0xffc27a, 2.6), toneMapped: false }), p.x, p.y, p.z);
  const sp = glowSprite(0xffb060, 1.8, 0.45); sp.position.copy(p); sp.position.y += 0.1; scene.add(sp); }
const isl = new THREE.Group(); isl.position.set(14, wy, -150); scene.add(isl);
mesh(new THREE.BoxGeometry(30, 3, 10), std(0x0e1216), 0, 1.0, 0, 0, 0, 0, isl); mesh(new THREE.BoxGeometry(5, 12, 5), std(0x0e1216), -4, 6, 0, 0, 0, 0, isl); mesh(new THREE.ConeGeometry(3.6, 7, 4), std(0x0e1216), -4, 15.5, 0, 0, Math.PI / 4, 0, isl);
mesh(new THREE.BoxGeometry(10, 6, 5), std(0x0e1216), 5, 4, 0, 0, 0, 0, isl);

// ---- viewmodel: the Tether runs from Theo's hand down the lane to No. 14 ----
cam.position.set(0.7, gy(3) + 1.5, 3.0); cam.lookAt(-0.4, gy(-20) + 1.4, -20);
const lh = theoHand({ pose: 'pinch', side: -1, lucid: 0, threads: 0 }); lh.position.set(-0.2, -0.22, -0.42); orient(lh, [0.25, 0.25, -1], [0.6, -0.6, 0.1]); cam.add(lh); vm.push(lh);
viewFill(cam, 0xffc890, 0.3);
cam.updateMatrixWorld(true); scene.updateMatrixWorld(true);
const n14 = houses.no14.door.getWorldPosition(new THREE.Vector3());
const a = lh.localToWorld(new THREE.Vector3(-0.012, 0.11, 0.01));
const th = thread(scene, a, n14.clone().add(new THREE.Vector3(0.1, 0.2, 0)), { sag: 0.8, seed: 3, r: 0.0026, widen: 14, halo: 0.14, wob: 0.08 }); vm.push(th.core, th.glow);
// the door of No. 14 breathing blue-green light around its edges
const doorGlow = glowSprite(0x5fd3d0, 5.0, 0.85); doorGlow.position.copy(n14).add(new THREE.Vector3(0.3, 0, 0)); scene.add(doorGlow);
const dl = new THREE.PointLight(0x5fd3d0, 8, 6, 2); dl.position.copy(n14).add(new THREE.Vector3(0.6, 0.4, 0)); scene.add(dl);

motes(scene, { n: 900, min: [-4, gy(-30), -30], max: [4, 6, 2], col: [0.9, 0.85, 0.75], size: 0.02, opacity: 0.4 });
scene.add(new THREE.HemisphereLight(0x3a4a5a, 0x141210, 0.25));
const key = keyLight(scene, { dir: [0.15, -0.28, 0.95], color: C(0xb8c8e0), intensity: 0.8, size: 30, target: new THREE.Vector3(0, gy(-20), -20), dist: 60, mapSize: 2048 });
const fog = { density: 0.03, falloff: 0.05, baseY: gy(-40), noiseAmt: 0.85, noiseScale: 0.18, ambient: [0.03, 0.036, 0.05], lamps, lampG: 0.35, maxDist: 120, steps: 72,
  key: { cam: key.cam, dir: key.dir, color: [0.3, 0.34, 0.45], g: 0.5 }, box: [[-200, -40, -300], [200, 40, 5]] };
const pipe = new Pipeline(r, scene, cam, W, H, fog, { exposure: 1.3, bloomAmt: 0.045, sat: 0.95, punch: 1.06, vignette: 0.6, grain: 0.035,
  shadowTint: [0.94, 1.0, 1.08], highTint: [1.06, 1.0, 0.9], lift: 0.012, aoAmt: 0.6 });
await finish(pipe);
