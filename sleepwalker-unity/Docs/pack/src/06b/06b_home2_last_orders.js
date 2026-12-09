// 06b Home 2, Last Orders (Mo Pike): the bar that never ends. Ledger floor, brass rail into fog, optics dripping lake
// water, Unpaid Bills diving, the Tab coiling overhead, and Mo sleepwalking toward the cellar trapdoor.
import { orient, THREE, Pipeline, keyLight, rng, C, stage, mesh, std, glowMat, tex, grain, tideStains, tideLines, figure, theoHand, viewFill, thread, glowSprite, motes, water, floorDecal, loadFonts, finish, RoundedBoxGeometry } from './06b_lib.js';
await loadFonts();
const { W, H, r, scene, cam } = stage({ fov: 68, bg: [0.012, 0.006, 0.004], env: 0.035 });
const R = rng(22);

// ---- materials ----
const mahog = tex(512, 512, (g, w, h) => { g.fillStyle = '#4a2418'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(${20 + R() * 30},${8 + R() * 10},4,${0.15 + R() * 0.3})`; g.lineWidth = 1 + R() * 3; const y = R() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + R() * 16 - 8, w * 0.7, y + R() * 16 - 8, w, y + R() * 10 - 5); g.stroke(); } grain(g, w, h, R, 10); }, { repeat: [12, 1] });
const wood = std(0xffffff, { map: mahog, roughness: 0.32 });
const brass = std(0xb8913f, { metalness: 1, roughness: 0.28 });
const wallT = tex(512, 512, (g, w, h) => { g.fillStyle = '#3a2015'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(217,150,58,0.08)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 30, h);
  g.strokeStyle = 'rgba(184,145,63,0.18)'; g.lineWidth = 2; for (let x = 0; x < w; x += 64) for (let y = 0; y < h; y += 64) { g.beginPath(); g.arc(x + 32, y + 32, 12, 0, 7); g.stroke(); }
  tideStains(g, w, h, R, { n: 4, col: '18,10,6', yMin: 0.0, yMax: 0.5, drips: 16 }); tideLines(g, w, h, R, [0.72, 0.8]); grain(g, w, h, R, 8); }, { repeat: [10, 2] });
const wallM = std(0xffffff, { map: wallT, roughness: 0.7 });
// ledger floor: ruled like Mo's books, MARSH, R: 50, 50, 50 ...
const ledger = tex(1024, 1024, (g, w, h) => { g.fillStyle = '#8f9a7c'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(40,70,110,0.55)'; g.lineWidth = 2; for (let y = 0; y < h; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = 'rgba(184,50,42,0.75)'; g.lineWidth = 3; for (const x of [120, 560, 700, 840]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(x + 6, 0); g.lineTo(x + 6, h); g.stroke(); }
  g.fillStyle = 'rgba(30,36,51,0.85)'; g.font = 'italic 30px "Instrument Serif"'; const names = ['MARSH, R', 'Dace, G', 'Ibbotson', 'Kowal, M', 'Crane, N', 'brewery', 'Heron rent', 'MARSH, R'];
  for (let y = 34, i = 0; y < h; y += 42, i++) { g.fillText(names[i % names.length], 140, y - 8); g.fillText('£50', 590, y - 8); g.fillText(R() < 0.5 ? '£50' : '—', 730, y - 8); g.fillText(R() < 0.3 ? 'owed' : '£50', 870, y - 8); }
  tideStains(g, w, h, R, { n: 6, col: '20,24,20', yMin: 0, yMax: 1, drips: 0, size: 1.4 }); grain(g, w, h, R, 10); }, { repeat: [3, 10] });

// ---- the bar: counter on the left running into fog ----
const Z0 = 4, Z1 = -60, L = Z0 - Z1, zc = (Z0 + Z1) / 2;
mesh(new THREE.BoxGeometry(0.75, 1.08, L), wood, -1.35, 0.54, zc);
mesh(new THREE.BoxGeometry(0.95, 0.06, L), wood, -1.32, 1.11, zc);
mesh(new THREE.CylinderGeometry(0.025, 0.025, L, 10), brass, -0.86, 1.16, zc, Math.PI / 2);           // top rail
mesh(new THREE.CylinderGeometry(0.028, 0.028, L, 10), brass, -0.82, 0.2, zc, Math.PI / 2);            // foot rail
for (let z = Z0 - 1; z > Z1; z -= 2.2) mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 6), brass, -0.86, 0.17, z);
// panelled front
for (let z = Z0 - 0.6; z > Z1; z -= 1.2) mesh(new RoundedBoxGeometry(0.04, 0.7, 1.0, 2, 0.015), wood, -0.95, 0.58, z);
// back bar: shelves, mirror strip, optics (upside-down bottles) that drip lake water
const BB = -2.9;
mesh(new THREE.BoxGeometry(0.4, 4.5, L), wallM, BB - 0.2, 2.25, zc);
const mirror = mesh(new THREE.PlaneGeometry(L, 0.9), std(0x1a1410, { metalness: 0.9, roughness: 0.18 }), BB + 0.01, 1.85, zc, 0, Math.PI / 2);
for (const y of [1.35, 2.45]) mesh(new THREE.BoxGeometry(0.35, 0.04, L), wood, BB + 0.15, y, zc);
const ale = new THREE.Color(0xd9963a);
const bottleG = new THREE.CylinderGeometry(0.045, 0.045, 0.26, 10); const neckG = new THREE.CylinderGeometry(0.014, 0.022, 0.1, 8);
const bottleMs = [0x5a3a1a, 0x2a4030, 0x6a4a20, 0x3a2a1a].map((c) => std(c, { roughness: 0.08, metalness: 0.2, emissive: C(0xd9963a), emissiveIntensity: 0.0 }));
const dripM = std(0x0a1414, { roughness: 0.05, metalness: 0.4 });
for (let z = Z0 - 0.5; z > -30; z -= 0.42) {
  const m = bottleMs[(R() * 4) | 0]; mesh(bottleG, m, BB + 0.17, 2.1, z); mesh(neckG, m, BB + 0.17, 1.92, z, Math.PI);
  if (R() < 0.35) { const len = 0.2 + R() * 0.9; mesh(new THREE.CylinderGeometry(0.004, 0.0015, len, 5), dripM, BB + 0.17, 1.86 - len / 2, z); }
  if (R() < 0.6) mesh(bottleG, bottleMs[(R() * 4) | 0], BB + 0.17, 1.52, z + 0.2);
}
// back-light strip under the top shelf (ale amber)
mesh(new THREE.BoxGeometry(0.02, 0.03, L), glowMat(0xd9963a, 2.2), BB + 0.3, 2.42, zc);
// beer pumps on the counter
for (let z = 1.2; z > -24; z -= 3.3) { mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.3, 10), brass, -1.25, 1.29, z); mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.38, 8), wood, -1.22, 1.6, z + 0.02, 0.25); }
// stools along the bar
for (let z = 2.5; z > -40; z -= 1.6) { const tilt = z < -6 ? (R() - 0.5) * 0.4 : 0, lift = z < -6 ? R() * 0.6 : 0;
  const s = new THREE.Group(); s.position.set(-0.45, lift, z); s.rotation.set(tilt, R() * 2, tilt * 0.5); scene.add(s);
  mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.07, 18), std(0x5a1f1c, { roughness: 0.7 }), 0, 0.78, 0, 0, 0, 0, s); mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8), brass, 0, 0.38, 0, 0, 0, 0, s); mesh(new THREE.TorusGeometry(0.15, 0.012, 6, 18), brass, 0, 0.28, 0, Math.PI / 2, 0, 0, s); }
// right wall: tall, leaning out, panelled windows onto fog
const WX = 5.2, winM = std(0x0a0806, { roughness: 0.9 });
mesh(new THREE.BoxGeometry(0.3, 1.0, L), wallM, WX, 0.5, zc); mesh(new THREE.BoxGeometry(0.3, 4, L), wallM, WX, 7.2, zc);
for (let z = Z0; z > Z1; z -= 3.6) { mesh(new THREE.BoxGeometry(0.3, 4.2, 2.3), wallM, WX, 3.1, z - 1.15);
  for (const dy of [1.7, 3.0, 4.3]) mesh(new THREE.BoxGeometry(0.12, 0.06, 1.3), winM, WX - 0.05, dy, z - 2.95);
  mesh(new THREE.BoxGeometry(0.12, 4.2, 0.06), winM, WX - 0.05, 3.1, z - 2.95); }
// booths along the right wall: high-backed benches and tables, some lifting off the floor
for (let z = 1.0; z > -30; z -= 3.6) { const lift = z < -4 ? 0.2 + R() * 0.5 : 0, tl = z < -4 ? (R() - 0.5) * 0.3 : 0;
  const b = new THREE.Group(); b.position.set(4.3, lift, z); b.rotation.set(tl, 0, tl * 0.6); scene.add(b);
  mesh(new THREE.BoxGeometry(0.8, 0.45, 1.6), std(0x5a1f1c, { roughness: 0.75 }), 0.2, 0.25, 0, 0, 0, 0, b); mesh(new THREE.BoxGeometry(0.12, 1.3, 1.6), wood, 0.55, 0.65, 0, 0, 0, 0, b);
  mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24), wood, -0.55, 0.72, 0, 0, 0, 0, b); mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.7, 10), brass, -0.55, 0.36, 0, 0, 0, 0, b);
  mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.12, 12), std(0x6a4a20, { roughness: 0.1, transparent: true, opacity: 0.7 }), -0.5, 0.8, 0.1, 0, 0, 0, b); }
// pendant lamps over the bar, repeating into the fog (only the near four carry fog light)
const lamps = [];
for (let i = 0, z = -1.2; z > -48; z -= 4.2, i++) {
  const y = 2.55; mesh(new THREE.CylinderGeometry(0.004, 0.004, 4, 4), std(0x111111), -0.9, y + 2, z);
  mesh(new THREE.ConeGeometry(0.26, 0.2, 20, 1, true), std(0x2a4a30, { roughness: 0.5, side: THREE.DoubleSide }), -0.9, y + 0.08, z);
  mesh(new THREE.SphereGeometry(0.06, 12, 8), glowMat(0xffc27a, 6), -0.9, y - 0.02, z);
  if (i < 6) { const l = new THREE.PointLight(0xffb060, i === 0 ? 1.4 : 2.4, 9, 2); l.position.set(-0.9, y - 0.1, z); scene.add(l); }
  if (i >= 0 && i <= 3) lamps.push({ pos: new THREE.Vector3(-0.9, y - 0.1, z), color: [2.2, 1.1, 0.35] });
}

// ---- floor: wet ledger over mirror water ----
const camHide = [];
water(scene, W, H, { w: 9, d: L, x: 2.0, y: 0.0, z: zc, tint: 0x6a5a48, film: 0x0, filmOpacity: 0, hide: camHide }); const thHide = camHide;
const fl = new THREE.Mesh(new THREE.PlaneGeometry(9, L), std(0x8a8a86, { map: ledger, roughness: 0.3, transparent: true, opacity: 0.8, depthWrite: false }));
fl.rotation.x = -Math.PI / 2; fl.position.set(2.0, 0.003, zc); fl.receiveShadow = true; fl.userData.noVolShadow = true; scene.add(fl);

// ---- the cellar trapdoor (the real hazard), hatched red, black water below ----
const hatch = new THREE.Vector3(2.5, 0, -6.0);
mesh(new THREE.BoxGeometry(1.3, 0.02, 1.0), std(0x020404, { roughness: 0.05 }), hatch.x, 0.006, hatch.z);
const lid = mesh(new THREE.BoxGeometry(1.25, 0.05, 0.95), wood, hatch.x - 0.15, 0.55, hatch.z - 0.48, -1.25);
floorDecal(scene, 2.0, 1.7, (g, w, h) => { g.strokeStyle = '#ff4f45'; g.lineWidth = 10; g.strokeRect(w * 0.13, h * 0.16, w * 0.74, h * 0.68);
  g.save(); g.beginPath(); g.rect(w * 0.02, h * 0.03, w * 0.96, h * 0.94); g.rect(w * 0.13, h * 0.16, w * 0.74, h * 0.68); g.clip('evenodd');
  g.lineWidth = 6; for (let x = -h; x < w; x += 30) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); } g.restore(); }, { x: hatch.x, z: hatch.z, k: 2.6 });
const hl = new THREE.PointLight(0xff4f45, 2.2, 3, 2); hl.position.set(hatch.x, 0.3, hatch.z); scene.add(hl);

// ---- Mo, the Sleeper, walking to the hatch ----
const moPos = new THREE.Vector3(1.45, 0, -4.6);
const mo = figure({ h: 1.62, gown: 0xf3e4cc, glow: 0xffd9a0, glowAmt: 0.32, hair: 0xb8a48a, hairLong: false, width: 1.18, pose: 'walk', arms: 'loose', headTilt: 0.45, seed: 4 });
mo.position.copy(moPos); mo.rotation.y = Math.PI - 0.45; scene.add(mo);
const moL = new THREE.PointLight(0xffd9a0, 2.0, 4, 2); moL.position.set(moPos.x, 1.2, moPos.z + 0.4); scene.add(moL);
lamps[3] = { pos: new THREE.Vector3(moPos.x, 1.1, moPos.z), color: [1.6, 1.2, 0.7] };

// ---- Unpaid Bills: red-stamped envelopes diving out of the fog; one mid-tell (amber edge) ----
const envT = tex(256, 160, (g, w, h) => { g.fillStyle = '#d8ccb0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,40,30,0.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, h * 0.55); g.lineTo(w, 0); g.stroke();
  g.save(); g.translate(w * 0.62, h * 0.62); g.rotate(-0.2); g.strokeStyle = '#b8322a'; g.lineWidth = 5; g.strokeRect(-46, -18, 92, 36); g.fillStyle = '#b8322a'; g.font = 'bold 22px "DM Mono"'; g.fillText('UNPAID', -42, 8); g.restore(); grain(g, w, h, R, 14); });
const envM = std(0xffffff, { map: envT, roughness: 0.8, side: THREE.DoubleSide });
const bills = [];
for (let i = 0; i < 26; i++) { const t = i / 26; const p = new THREE.Vector3(1.6 + Math.sin(i * 2.3) * 2.0, 3.0 + Math.sin(i * 1.7) * 0.8 + t * 1.4, -6.5 - t * 12 - R() * 2);
  const e = mesh(new THREE.PlaneGeometry(0.34, 0.21, 4, 2), envM, p.x, p.y, p.z, -0.4 + R() * 0.8, R() * 3, (R() - 0.5) * 0.8); bills.push(e); }
// the diving one, close: folded wings, amber tell on the sharp flap edge
const dv = new THREE.Group(); dv.position.set(2.15, 2.0, -2.6); dv.rotation.set(0.75, -0.7, 0.45); scene.add(dv);
mesh(new THREE.PlaneGeometry(0.42, 0.26, 6, 3), envM, -0.1, 0, 0, 0, 0.5, 0, dv); mesh(new THREE.PlaneGeometry(0.42, 0.26, 6, 3), envM, 0.1, 0, 0, 0, -0.5, 0, dv);
const edge = mesh(new THREE.BoxGeometry(0.46, 0.012, 0.012), glowMat(0xffa23a, 5), 0, -0.13, 0.03, 0, 0, 0, dv);
for (let k = 1; k <= 4; k++) { const e = dv.clone(); e.position.add(new THREE.Vector3(0.22 * k, 0.28 * k, -0.35 * k)); e.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.32 / k; o.material.depthWrite = false; } }); scene.add(e); }
const tellL = new THREE.PointLight(0xffa23a, 0.9, 2.5, 2); tellL.position.set(2.15, 1.85, -2.4); scene.add(tellL);
dv.add((() => { const s = glowSprite(0xffa23a, 0.7, 0.55); s.position.set(0, -0.13, 0.05); return s; })());

// ---- the Tab: a till receipt that never ends, coiling over the bar ----
const tabPts = []; for (let i = 0; i <= 80; i++) { const t = i / 80; tabPts.push(new THREE.Vector3(-0.6 + Math.sin(t * 9) * 1.6 + t * 1.5, 3.4 + Math.cos(t * 7) * 0.7 - t * 0.6, 2 - t * 32)); }
const tabC = new THREE.CatmullRomCurve3(tabPts);
const tabT = tex(64, 1024, (g, w, h) => { g.fillStyle = '#e4e2d0'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(40,40,50,0.6)'; g.font = '11px "DM Mono"'; for (let y = 12; y < h; y += 14) g.fillText(R() < 0.2 ? '------' : `${(R() * 9 | 0)}.${(R() * 99 | 0)}`.padEnd(6, '0'), 6, y); }, { repeat: [1, 12] });
const tabG = new THREE.BufferGeometry(); { const N = 600, pos = [], uv = [], idx = []; const n = new THREE.Vector3(), tng = new THREE.Vector3(), side = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { const t = i / N, p = tabC.getPointAt(t); tabC.getTangentAt(t, tng); side.set(0, 1, 0).cross(tng).normalize().applyAxisAngle(tng, Math.sin(t * 20) * 0.9).multiplyScalar(0.09);
    pos.push(p.x - side.x, p.y - side.y, p.z - side.z, p.x + side.x, p.y + side.y, p.z + side.z); uv.push(0, t, 1, t); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  tabG.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tabG.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); tabG.setIndex(idx); tabG.computeVertexNormals(); }
mesh(tabG, std(0xffffff, { map: tabT, roughness: 0.85, side: THREE.DoubleSide }));

// ---- the Last Orders bell on its bracket (idle: dark brass, waiting) ----
const bell = new THREE.Group(); bell.position.set(-2.55, 2.95, -5.2); scene.add(bell);
mesh(new THREE.BoxGeometry(0.4, 0.04, 0.04), brass, 0.2, 0.2, 0, 0, 0, 0, bell);
mesh(new THREE.LatheGeometry([0, 0.05, 0.09, 0.12, 0.15].map((x, i) => new THREE.Vector2(x * (i === 4 ? 1.1 : 1), -i * 0.05)), 24), std(0x8a6a2a, { metalness: 1, roughness: 0.3, side: THREE.DoubleSide }), 0.38, 0.18, 0, 0, 0, 0, bell);

// ---- viewmodel: left hand pinching the Tether ----
cam.position.set(1.15, 1.42, 2.6); cam.lookAt(0.2, 1.3, -9);
const hand = theoHand({ pose: 'pinch', side: -1, lucid: 2 }); hand.position.set(-0.16, -0.17, -0.36); orient(hand, [0.25, 0.35, -1], [0.6, -0.6, 0.1]); cam.add(hand); camHide.push(hand);
viewFill(cam, 0xffd0a0, 0.35);
cam.updateMatrixWorld(true); scene.updateMatrixWorld(true);
const a = hand.localToWorld(new THREE.Vector3(-0.012, 0.11, 0.01));
const th = thread(scene, a, moPos.clone().add(new THREE.Vector3(-0.05, 1.18, 0.12)), { sag: 0.35, seed: 3, r: 0.0028, widen: 7, halo: 0.12 });

thHide.push(th.core, th.glow);
// ---- air ----
motes(scene, { n: 900, min: [-1, 0.2, -20], max: [5, 4, 2], col: [1.0, 0.7, 0.4], size: 0.014, opacity: 0.55 });
scene.add(new THREE.HemisphereLight(0x3a2a20, 0x100806, 0.5));
const key = keyLight(scene, { dir: [-0.78, -0.5, -0.36], color: C(0x9fb4ff), intensity: 1.1, size: 16, target: new THREE.Vector3(1, 0, -8), dist: 22 });
const fog = { density: 0.085, falloff: 0.18, baseY: 0, noiseAmt: 0.8, noiseScale: 0.45, ambient: [0.36, 0.17, 0.07], lamps, lampG: 0.3, maxDist: 45, steps: 64,
  key: { cam: key.cam, dir: key.dir, color: [2.6, 3.2, 4.4], g: 0.55 }, box: [[-3, -0.1, Z1], [5.5, 9, Z0 + 1]] };
const pipe = new Pipeline(r, scene, cam, W, H, fog, { exposure: 1.25, bloomAmt: 0.035, sat: 1.0, punch: 1.06, vignette: 0.6, grain: 0.035,
  shadowTint: [0.92, 0.98, 1.08], highTint: [1.06, 1.0, 0.9], lift: 0.01, aoAmt: 0.6 });
await finish(pipe);
