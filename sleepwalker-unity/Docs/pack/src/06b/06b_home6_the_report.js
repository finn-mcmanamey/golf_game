// 06b Home 6, The Report (Sgt Frank Ibbotson): the endless station. Walls typed with the Report, Redactions sliding through
// as moving walls, Witnesses pointing from behind frosted glass, the Duty (an empty uniform) waiting at the far desk,
// the dead blue lamp over the door, and Frank's Sleeper drifting toward the Victorian stairwell.
import { THREE, Pipeline, keyLight, rng, C, stage, mesh, std, glowMat, tex, grain, tideStains, tideLines, figure, theoHand, viewFill, thread, glowSprite, motes, floorDecal, loadFonts, finish, orient, RoundedBoxGeometry } from './06b_lib.js';
await loadFonts();
const { W, H, r, scene, cam } = stage({ fov: 66, bg: [0.004, 0.006, 0.005] });
const R = rng(61);

// ---- the Report: walls typed with paragraphs, lines blacked out ----
const reportT = (seed, dark = 0) => tex(1024, 1024, (g, w, h) => { const r2 = rng(seed);
  g.fillStyle = '#c9c3ae'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(74,90,76,0.9)'; g.fillRect(0, h * 0.72, w, h * 0.28);       // corridor-green dado
  g.fillStyle = 'rgba(40,44,40,0.8)'; g.fillRect(0, h * 0.715, w, 6);
  g.font = '17px "DM Mono"'; const words = 'at approximately 18:55 on the causeway road near rail section fourteen I attended a vehicle in the water the driver Mr G Dace stated he swerved for a deer the woman in the road was'.split(' ');
  for (let y = 40; y < h * 0.69; y += 24) { let x = 40; if ((y / 24 | 0) % 9 === 0) { y += 18; continue; }
    while (x < w - 80) { const wd = words[(r2() * words.length) | 0]; const ww = g.measureText(wd).width;
      if (r2() < 0.16 + dark) { g.fillStyle = '#08080a'; g.fillRect(x - 3, y - 15, ww + 6, 20); } else { g.fillStyle = 'rgba(30,32,36,0.78)'; g.fillText(wd, x, y); } x += ww + 11; } }
  tideStains(g, w, h, r2, { n: 3, col: '50,44,30', yMin: 0, yMax: 0.3, drips: 8 }); tideLines(g, w, h, r2, [0.64]); grain(g, w, h, r2, 9);
}, { repeat: [1.2, 1] });
const wallM = std(0xffffff, { map: reportT(3), roughness: 0.75 });
const floorT = tex(512, 512, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = (x + y) % 2 ? 0.75 : 0.55; g.fillStyle = `rgb(${110 * v | 0},${116 * v | 0},${106 * v | 0})`; g.fillRect(x * 64, y * 64, 64, 64); } grain(g, w, h, R, 18); tideStains(g, w, h, R, { n: 5, col: '20,24,20', yMin: 0, yMax: 1, drips: 0 }); }, { repeat: [4, 40] });
const floorM = std(0xffffff, { map: floorT, roughness: 0.22, metalness: 0.0 });
const filing = std(0x6e7478, { roughness: 0.45, metalness: 0.55 });
const black = std(0x08080a, { roughness: 0.35 });

// ---- corridor ----
const Z0 = 3, Z1 = -70, L = Z0 - Z1, zc = (Z0 + Z1) / 2, HW = 2.5, WH = 7.5;
mesh(new THREE.PlaneGeometry(HW * 2 + 2, L), floorM, 0, 0, zc, -Math.PI / 2);
// left wall: filing cabinets stacked into the dark, leaning in at the top
for (let z = Z0 - 0.4; z > Z1; z -= 0.62) { const stack = 4 + (R() * 3 | 0);
  for (let k = 0; k < stack; k++) { const lean = k * k * 0.006; const c = mesh(new RoundedBoxGeometry(0.62, 1.3, 0.56, 2, 0.02), filing, -HW - 0.25 + lean * 5 + (R() - 0.5) * 0.04, 0.65 + k * 1.32, z + (R() - 0.5) * 0.05, 0, 0, -lean * 1.5);
    for (let d = 0; d < 4; d++) { mesh(new THREE.BoxGeometry(0.02, 0.012, 0.12), std(0xb8c0c4, { metalness: 1, roughness: 0.3 }), c.position.x + 0.32, c.position.y - 0.45 + d * 0.31, z); }
    if (k === 1 && R() < 0.25) { const dr = mesh(new THREE.BoxGeometry(0.5, 0.28, 0.5), filing, c.position.x + 0.42, c.position.y - 0.12, z); // a drawer left open, spilling the Report
      for (let q = 0; q < 5; q++) mesh(new THREE.PlaneGeometry(0.21, 0.29), std(0xd8d2be, { side: THREE.DoubleSide }), dr.position.x + 0.15 + R() * 0.3, 0.004 + q * 0.001, z + (R() - 0.5) * 0.8, -Math.PI / 2, 0, R() * 3); } } }
// right wall: the typed Report, with frosted-glass interview doors at intervals
const doorT = (seed, point) => tex(256, 512, (g, w, h) => { const gr = g.createRadialGradient(w * 0.5, h * 0.4, 10, w * 0.5, h * 0.45, h * 0.6); gr.addColorStop(0, '#e8f0e8'); gr.addColorStop(1, '#7c8c88'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.filter = 'blur(6px)'; g.fillStyle = 'rgba(16,20,22,0.92)'; const cx = w * (0.55 + (rng(seed)() - 0.5) * 0.1);
  g.beginPath(); g.ellipse(cx, h * 0.24, 30, 38, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(cx - 50, h * 0.33); g.quadraticCurveTo(cx, h * 0.3, cx + 50, h * 0.33); g.lineTo(cx + 44, h * 1.0); g.lineTo(cx - 44, h * 1.0); g.closePath(); g.fill();
  if (point) { g.save(); g.translate(cx - 36, h * 0.36); g.rotate(Math.PI * 0.93); g.fillRect(0, -11, 150, 22); g.beginPath(); g.ellipse(150, 0, 16, 11, 0, 0, 7); g.fill(); g.restore(); }
  g.filter = 'none'; g.strokeStyle = 'rgba(200,210,205,0.3)'; g.lineWidth = 2; for (let y = 0; y < h; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 3); g.stroke(); } });
const doors = [];
for (let z = Z0 - 1.2, i = 0; z > Z1; z -= 3.4, i++) {
  mesh(new THREE.BoxGeometry(0.3, WH, 2.4), wallM, HW + 0.15, WH / 2, z - 1.7);
  mesh(new THREE.BoxGeometry(0.3, WH - 3.2, 1.0), wallM, HW + 0.15, 3.2 + (WH - 3.2) / 2, z);
  const glow = std(0x000000, { emissive: C(0xcfe0cc), emissiveMap: doorT(i + 5, true), emissiveIntensity: 0.75, roughness: 0.4 });
  const d = mesh(new THREE.PlaneGeometry(0.95, 3.2), glow, HW + 0.02, 1.6, z, 0, -Math.PI / 2); d.userData.noVolShadow = true; doors.push(d);
  mesh(new THREE.BoxGeometry(0.06, 3.28, 0.06), std(0x3a3430), HW + 0.01, 1.62, z + 0.5); mesh(new THREE.BoxGeometry(0.06, 3.28, 0.06), std(0x3a3430), HW + 0.01, 1.62, z - 0.5);
  mesh(new THREE.BoxGeometry(0.06, 0.06, 1.06), std(0x3a3430), HW + 0.01, 3.24, z);
}
// strip lights receding (cream-green), one dying
const lamps = [];
for (let z = -0.5, i = 0; z > Z1; z -= 3.2, i++) { const dead = i === 3; mesh(new THREE.BoxGeometry(0.1, 0.05, 1.5), glowMat(0xe6f0d8, dead ? 0.15 : 3.4), 0, 4.6, z);
  mesh(new THREE.BoxGeometry(0.16, 0.04, 1.6), std(0x2a2e2c), 0, 4.65, z);
  if (i < 7 && !dead) { const l = new THREE.PointLight(0xdbe8d0, 2.2, 8, 2); l.position.set(0, 4.4, z); scene.add(l); }
  if (i < 5 && !dead) lamps.push({ pos: new THREE.Vector3(0, 4.45, z), color: [0.9, 1.05, 0.85] }); }
lamps.length = 2; lamps.push({ pos: new THREE.Vector3(0, 2.6, -18.6), color: [3.0, 3.5, 2.8] });

// ---- Redactions: black bars sliding across, the home's moving walls ----
mesh(new RoundedBoxGeometry(2.8, 0.62, 0.35, 2, 0.03), black, 2.2, 3.4, -9.0, 0, 0, 0);      // low bar sliding out of the right wall
mesh(new RoundedBoxGeometry(3.6, 0.85, 0.4, 2, 0.03), black, -1.2, 5.6, -14.5, 0, 0, 0.02);   // high bar
mesh(new RoundedBoxGeometry(1.8, 0.5, 0.35, 2, 0.03), black, -1.4, 0.4, -12.5, 0, 0, 0);
// one bar crossing close by, mid-slide, with its leading edge lit amber (its tell)
const bar = mesh(new RoundedBoxGeometry(2.2, 0.7, 0.42, 2, 0.04), black, 1.25, 0.42, -4.6, 0, 0.0, 0);
mesh(new THREE.BoxGeometry(0.02, 0.66, 0.4), glowMat(0xffa23a, 4.5), 0.14, 0.42, -4.6);
const tl = new THREE.PointLight(0xffa23a, 1.1, 2.4, 2); tl.position.set(-0.05, 0.5, -4.4); scene.add(tl);
floorDecal(scene, 2.6, 0.9, (g, w, h) => { g.strokeStyle = '#ffa23a'; g.lineWidth = 6; g.setLineDash([24, 14]); g.beginPath(); g.moveTo(w * 0.02, h * 0.5); g.lineTo(w * 0.98, h * 0.5); g.stroke();
  g.setLineDash([]); for (let i = 0; i < 3; i++) { const x = w * (0.3 - i * 0.12); g.beginPath(); g.moveTo(x + 30, h * 0.2); g.lineTo(x, h * 0.5); g.lineTo(x + 30, h * 0.8); g.stroke(); } }, { x: -0.2, z: -4.6, k: 1.7 });

// ---- the stairwell (the real hazard): a gap in the left wall falling away, hatched red ----
const sw = new THREE.Vector3(-1.65, 0, -6.6);
mesh(new THREE.BoxGeometry(1.0, 0.02, 1.6), std(0x020203), sw.x, 0.004, sw.z);
for (let k = 0; k < 6; k++) mesh(new THREE.BoxGeometry(0.95, 0.06, 0.26), std(0x40403c), sw.x, -0.22 - k * 0.22, sw.z + 0.6 - k * 0.26);
mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), std(0x2a1a10), sw.x + 0.48, 0.5, sw.z - 0.4); mesh(new THREE.BoxGeometry(0.05, 0.05, 1.8), std(0x2a1a10, { roughness: 0.4 }), sw.x + 0.48, 1.05, sw.z, 0.45);
floorDecal(scene, 1.5, 2.1, (g, w, h) => { g.strokeStyle = '#ff4f45'; g.lineWidth = 9; g.strokeRect(w * 0.16, h * 0.12, w * 0.68, h * 0.76);
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.rect(w * 0.16, h * 0.12, w * 0.68, h * 0.76); g.clip('evenodd'); g.lineWidth = 6; for (let x = -h; x < w; x += 28) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); } g.restore(); }, { x: sw.x, z: sw.z, k: 2.4 });
const hz = new THREE.PointLight(0xff4f45, 1.4, 2.5, 2); hz.position.set(sw.x, 0.3, sw.z); scene.add(hz);

// ---- Frank, the Sleeper: striped pyjamas, walking slow with his head bowed ----
const fpos = new THREE.Vector3(-0.55, 0, -6.2);
const pj = tex(128, 256, (g, w, h) => { g.fillStyle = '#f0e4cc'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(70,90,130,0.35)'; for (let x = 0; x < w; x += 18) g.fillRect(x, 0, 5, h); }, { repeat: [6, 2] });
const frank = figure({ h: 1.78, gownMat: std(0xffffff, { map: pj, roughness: 0.85, emissive: C(0xffd9a0), emissiveIntensity: 0.3 }), glow: 0xffd9a0, glowAmt: 0.3, hair: 0x9a958a, hairLong: false, width: 1.12, pose: 'walk', arms: 'loose', headTilt: 0.5, seed: 9, hem: 0.12 });
frank.position.copy(fpos); frank.rotation.y = Math.PI * 0.82; scene.add(frank);
const fl = new THREE.PointLight(0xffd9a0, 1.8, 4, 2); fl.position.set(fpos.x + 0.2, 1.3, fpos.z + 0.5); scene.add(fl);
lamps.push({ pos: new THREE.Vector3(fpos.x, 1.2, fpos.z), color: [1.4, 1.05, 0.6] });

// ---- the Duty: a huge empty uniform at the far desk, waiting; the dead blue lamp above the door ----
const duty = new THREE.Group(); duty.position.set(0.55, 0, -15.5); duty.scale.setScalar(1.3); scene.add(duty);
const navy = std(0x10141e, { roughness: 0.7 });
const tunic = figure({ h: 4.4, gownMat: navy, skinMat: navy, hairMat: navy, noHead: true, width: 1.25, arms: 'hang', seed: 3, hem: 0.6 }); duty.add(tunic);
for (let k = 0; k < 5; k++) mesh(new THREE.SphereGeometry(0.035, 10, 8), std(0xc0c4c8, { metalness: 1, roughness: 0.25 }), 0, 2.2 + k * 0.32, 0.36, 0, 0, 0, duty);
const helmet = mesh(new THREE.LatheGeometry([[0, 0.5], [0.12, 0.48], [0.2, 0.36], [0.22, 0.12], [0.24, 0.02], [0.3, 0.0], [0.3, -0.02]].map(([x, y]) => new THREE.Vector2(x * 1.6, y * 1.6)), 32), navy, 0, 4.65, 0.05, 0.15, 0, 0, duty);
mesh(new THREE.CircleGeometry(0.06, 16), std(0xc0c4c8, { metalness: 1, roughness: 0.3 }), 0, 4.95, 0.42, -0.3, 0, 0, duty);
mesh(new THREE.BoxGeometry(3.2, 1.15, 0.8), std(0x3a2a1e, { roughness: 0.5 }), 0.0, 0.58, -13.6);          // the front desk
mesh(new THREE.BoxGeometry(3.4, 0.05, 0.9), std(0x4a3426, { roughness: 0.4 }), 0.0, 1.17, -13.6);
const lampBox = mesh(new RoundedBoxGeometry(0.5, 0.36, 0.5, 3, 0.05), std(0x1a2440, { roughness: 0.15, metalness: 0.2, emissive: C(0x3a5ac8), emissiveIntensity: 0.08 }), 0, 6.0, -19.6);
mesh(new THREE.BoxGeometry(HW * 2 + 0.6, WH, 0.2), wallM, 0, WH / 2, -20.0);
const farGlass = mesh(new THREE.PlaneGeometry(3.2, 5.2), std(0x000000, { emissive: C(0xd8e6d0), emissiveIntensity: 1.6 }), 0, 2.6, -19.85); farGlass.userData.noVolShadow = true;   // frosted double door, lit from beyond
mesh(new THREE.BoxGeometry(0.08, 4.6, 0.1), std(0x2a2420), 0, 2.6, -19.8); mesh(new THREE.BoxGeometry(3.3, 0.1, 0.1), std(0x2a2420), 0, 5.22, -19.8);
const back = new THREE.PointLight(0xd8e6d0, 6, 10, 2); back.position.set(0, 2.5, -18.4); scene.add(back);
const deskLamp = new THREE.PointLight(0xffc27a, 1.2, 3, 2); deskLamp.position.set(-1.1, 1.5, -13.4); scene.add(deskLamp);
mesh(new THREE.SphereGeometry(0.06, 10, 8), glowMat(0xffc27a, 4), -1.1, 1.42, -13.5);

// ---- viewmodel ----
cam.position.set(0.5, 1.45, 2.4); cam.lookAt(-0.05, 1.75, -12);
const hand = theoHand({ pose: 'pinch', side: -1, lucid: 1, threads: 5 }); hand.position.set(-0.19, -0.22, -0.42); orient(hand, [0.25, 0.35, -1], [0.6, -0.6, 0.1]); cam.add(hand);
viewFill(cam, 0xe0e8d8, 0.3);
cam.updateMatrixWorld(true); scene.updateMatrixWorld(true);
const a = hand.localToWorld(new THREE.Vector3(-0.012, 0.11, 0.01));
thread(scene, a, fpos.clone().add(new THREE.Vector3(0.0, 1.25, 0.15)), { sag: 0.3, seed: 5, r: 0.0028, widen: 7, halo: 0.12 });

motes(scene, { n: 700, min: [-2, 0.2, -18], max: [2, 4.4, 2], col: [0.9, 1.0, 0.85], size: 0.011, opacity: 0.5 });
scene.add(new THREE.HemisphereLight(0x5a6a5c, 0x141614, 0.55));
const key = keyLight(scene, { dir: [0.05, -0.95, -0.3], color: C(0xd8e4d0), intensity: 0.25, size: 12, target: new THREE.Vector3(0, 0, -8), dist: 14 });
const fog = { density: 0.034, falloff: 0.06, baseY: 0, noiseAmt: 0.55, noiseScale: 0.5, ambient: [0.2, 0.26, 0.22], lamps, lampG: 0.35, maxDist: 40, steps: 56,
  key: { cam: key.cam, dir: key.dir, color: [0.5, 0.6, 0.5], g: 0.3 }, box: [[-HW - 1, -2, Z1], [HW + 0.4, WH, Z0 + 1]] };
const pipe = new Pipeline(r, scene, cam, W, H, fog, { exposure: 1.2, bloomAmt: 0.03, sat: 0.92, punch: 1.08, vignette: 0.62, grain: 0.035,
  shadowTint: [0.95, 1.02, 1.0], highTint: [1.03, 1.02, 0.94], lift: 0.012, aoAmt: 0.7 });
await finish(pipe);
