// 06b The hub: Ward 3, Bed 4, Lowmere Cottage Hospital, at night. Theo stands beside his own sleeping body. Through the
// tall Hydro window, Lowmere is drowned: the Mere has risen through the lower town, lit windows glow under the black
// water, lanterns drift between the roofs, and the Tether leaves Theo's hand and runs out of the window to tonight's home.
import { THREE, Pipeline, keyLight, rng, C, stage, mesh, std, glowMat, tex, grain, tideStains, tideLines, figure, theoHand, viewFill, thread, glowSprite, motes, water, floorDecal, loadFonts, finish, orient, RoundedBoxGeometry } from './06b_lib.js';
await loadFonts();
const { W, H, r, scene, cam } = stage({ fov: 66, bg: [0.008, 0.014, 0.022], env: 0.04 });
const R = rng(303);

// ---- the ward (real scale: this is the waking world, the only place that never bends) ----
const wallT = tex(512, 512, (g, w, h) => { g.fillStyle = '#9fb4aa'; g.fillRect(0, 0, w, h); g.fillStyle = '#6f8a80'; g.fillRect(0, h * 0.62, w, h * 0.38); g.fillStyle = '#4a5a54'; g.fillRect(0, h * 0.615, w, 5);
  tideStains(g, w, h, R, { n: 2, col: '60,70,60', yMin: 0, yMax: 0.3, drips: 4, size: 0.7 }); grain(g, w, h, R, 8); }, { repeat: [3, 1] });
const wallM = std(0xffffff, { map: wallT, roughness: 0.6 });
const lino = tex(512, 512, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = 0.85 + R() * 0.15; g.fillStyle = `rgb(${120 * v | 0},${132 * v | 0},${126 * v | 0})`; g.fillRect(x * 64, y * 64, 64, 64); } g.strokeStyle = 'rgba(30,40,36,0.4)'; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } grain(g, w, h, R, 10); }, { repeat: [6, 6] });
const RW = 9, RD = 9, RH = 3.6, wz = -4.0;
mesh(new THREE.PlaneGeometry(RW, RD), std(0xffffff, { map: lino, roughness: 0.3 }), 0, 0, -0.5, -Math.PI / 2);
mesh(new THREE.PlaneGeometry(RW, RD), std(0x8a9490, { roughness: 0.9 }), 0, RH, -0.5, Math.PI / 2);

mesh(new THREE.BoxGeometry(0.2, RH, RD), wallM, -RW / 2, RH / 2, -0.5); mesh(new THREE.BoxGeometry(0.2, RH, RD), wallM, RW / 2, RH / 2, -0.5);
// back wall with the tall Hydro window (Victorian, 1871): sash frame, deep sill
const wx0 = -0.6, wx1 = 2.8, wy0 = 0.45, wy1 = 3.35;
mesh(new THREE.BoxGeometry(wx0 + RW / 2, RH, 0.4), wallM, (-RW / 2 + wx0) / 2, RH / 2, wz); mesh(new THREE.BoxGeometry(RW / 2 - wx1, RH, 0.4), wallM, (wx1 + RW / 2) / 2, RH / 2, wz);
mesh(new THREE.BoxGeometry(wx1 - wx0, wy0, 0.4), wallM, (wx0 + wx1) / 2, wy0 / 2, wz); mesh(new THREE.BoxGeometry(wx1 - wx0, RH - wy1, 0.4), wallM, (wx0 + wx1) / 2, (RH + wy1) / 2, wz);
const frameM = std(0xe8e4da, { roughness: 0.5 });
mesh(new THREE.BoxGeometry(wx1 - wx0 + 0.1, 0.06, 0.5), frameM, (wx0 + wx1) / 2, wy0 + 0.03, wz + 0.05);   // sill
for (let i = 0; i <= 3; i++) mesh(new THREE.BoxGeometry(0.05, wy1 - wy0, 0.06), frameM, wx0 + (wx1 - wx0) * i / 3, (wy0 + wy1) / 2, wz);
for (let i = 0; i <= 4; i++) mesh(new THREE.BoxGeometry(wx1 - wx0, 0.05, 0.06), frameM, (wx0 + wx1) / 2, wy0 + (wy1 - wy0) * i / 4, wz);
// postcards from Dad on the sill (one per act)
const card = (seed, txt) => tex(256, 170, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6a8aa8'); gr.addColorStop(0.55, '#a8c0c8'); gr.addColorStop(0.56, '#3a5a6a'); gr.addColorStop(1, '#2a4050'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#e8e8e0'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { const x = 60 + k * 70; g.beginPath(); g.moveTo(x, 94); g.lineTo(x, 40); g.stroke(); g.beginPath(); for (let a = 0; a < 3; a++) { const t = a * 2.094 + seed; g.moveTo(x, 40); g.lineTo(x + Math.cos(t) * 22, 40 + Math.sin(t) * 22); } g.stroke(); }
  g.fillStyle = '#f0ece0'; g.font = 'bold 18px "Instrument Sans"'; g.fillText(txt, 12, 158); g.strokeStyle = '#f0ece0'; g.lineWidth = 6; g.strokeRect(0, 0, w, h); });
[[0.2, 0.25, 'NORTH SEA'], [0.75, -0.12, 'GREETINGS'], [1.35, 0.15, 'OFFSHORE']].forEach(([x, ry, t], i) => mesh(new THREE.PlaneGeometry(0.26, 0.17), std(0xffffff, { map: card(i, t), roughness: 0.6 }), x, wy0 + 0.13, wz + 0.16, -0.15, ry, 0));

// ---- Bed 4 and Theo's body ----
const bed = new THREE.Group(); bed.position.set(-1.7, 0, -1.6); bed.rotation.y = 0.0; scene.add(bed);
const steel = std(0xc8ccd0, { roughness: 0.3, metalness: 0.8 });
mesh(new THREE.BoxGeometry(1.0, 0.18, 2.1), std(0x8a9094, { metalness: 0.5, roughness: 0.4 }), 0, 0.55, 0, 0, 0, 0, bed);
for (const [x, z] of [[-0.45, -1.0], [0.45, -1.0], [-0.45, 1.0], [0.45, 1.0]]) mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8), steel, x, 0.28, z, 0, 0, 0, bed);
mesh(new THREE.BoxGeometry(1.02, 0.7, 0.05), steel, 0, 0.9, -1.06, 0, 0, 0, bed); mesh(new THREE.BoxGeometry(1.02, 0.45, 0.05), steel, 0, 0.78, 1.06, 0, 0, 0, bed);
for (const sd of [-1, 1]) { mesh(new THREE.BoxGeometry(0.03, 0.03, 1.3), steel, sd * 0.52, 0.95, -0.2, 0, 0, 0, bed); for (let k = 0; k < 5; k++) mesh(new THREE.BoxGeometry(0.02, 0.3, 0.02), steel, sd * 0.52, 0.8, -0.8 + k * 0.3, 0, 0, 0, bed); }
mesh(new RoundedBoxGeometry(0.95, 0.16, 2.0, 3, 0.06), std(0xe8ece8, { roughness: 0.9 }), 0, 0.71, 0, 0, 0, 0, bed);
mesh(new RoundedBoxGeometry(0.6, 0.14, 0.38, 3, 0.06), std(0xf4f4f0, { roughness: 0.95 }), 0, 0.85, -0.78, 0.15, 0, 0, bed);
// Theo's body: only his face, hair and one hand show above the blanket
const boy = new THREE.Group(); boy.position.set(0, 0.95, -0.72); bed.add(boy);
const bskin = std(0xe2c4b0, { roughness: 0.6 });
const hd = mesh(new THREE.SphereGeometry(0.1, 24, 18), bskin, 0, 0, 0, 0, 0, 0, boy); hd.scale.set(0.88, 0.8, 1.08);
mesh(new THREE.SphereGeometry(0.106, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), std(0x5a3a24, { roughness: 0.9 }), 0, 0.01, -0.02, -1.35, 0, 0, boy);
mesh(new THREE.SphereGeometry(0.016, 8, 6), bskin, 0, 0.075, 0.05, 0, 0, 0, boy);
const bh = mesh(new THREE.SphereGeometry(0.045, 12, 8), bskin, 0.28, -0.03, 0.55, 0, 0, 0, boy); bh.scale.set(0.8, 0.5, 1.4);
mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 16), std(0xf2f0ea), 0.28, -0.03, 0.62, 0, 0, 0, boy);
// blanket over him, folded at the chest
const blG = new THREE.PlaneGeometry(0.98, 1.55, 30, 40); { const p = blG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const body = Math.exp(-x * x / 0.05) * 0.16 * (y < 0.55 ? 1 : 0.3); p.setZ(i, body + 0.02 * Math.sin(y * 9 + x * 3) - Math.pow(Math.abs(x) / 0.5, 6) * 0.2); } blG.computeVertexNormals(); }
mesh(blG, std(0xd8dcd6, { roughness: 0.95, side: THREE.DoubleSide }), 0, 0.82, 0.18, -Math.PI / 2, 0, 0, bed);
mesh(new THREE.BoxGeometry(0.98, 0.04, 0.2), std(0x9ab0c4, { roughness: 0.95 }), 0, 0.88, -0.56, 0, 0, 0, bed);
// monitor on its stand: a green trace, the only steady light
const mon = new THREE.Group(); mon.position.set(-2.55, 0, -2.5); mon.rotation.y = 0.6; scene.add(mon);
mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8), steel, 0, 0.75, 0, 0, 0, 0, mon);
mesh(new RoundedBoxGeometry(0.42, 0.32, 0.12, 2, 0.02), std(0x2a2e30, { roughness: 0.4 }), 0, 1.55, 0, 0, 0, 0, mon);
const traceT = tex(256, 192, (g, w, h) => { g.fillStyle = '#020806'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7dffb0'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < w; x += 2) { const ph = (x % 64) / 64; const y = 70 + (ph > 0.4 && ph < 0.46 ? -40 : ph > 0.46 && ph < 0.5 ? 30 : 0) + Math.sin(x * 0.05) * 3; g.lineTo(x, y); } g.stroke();
  g.strokeStyle = '#5fd3ff'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < w; x += 2) g.lineTo(x, 130 + Math.sin(x * 0.12) * 10); g.stroke(); g.fillStyle = '#7dffb0'; g.font = '28px "DM Mono"'; g.fillText('62', 190, 40); });
mesh(new THREE.PlaneGeometry(0.36, 0.26), new THREE.MeshBasicMaterial({ map: traceT, color: C(0xffffff, 1.6), toneMapped: false }), 0, 1.55, 0.062, 0, 0, 0, mon);
const monL = new THREE.PointLight(0x7dffb0, 0.7, 2.5, 2); monL.position.set(-2.4, 1.5, -2.2); scene.add(monL);
// drip stand
mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.0, 6), steel, -0.95, 1.0, -2.5); mesh(new RoundedBoxGeometry(0.12, 0.2, 0.04, 2, 0.02), std(0xd8ece8, { transparent: true, opacity: 0.7, roughness: 0.1 }), -0.95, 1.85, -2.5);
// the curtain round Bed 4 on its ceiling rail, drawn back (pale ward mint, heavy folds)
mesh(new THREE.TorusGeometry(1.5, 0.012, 6, 40, Math.PI), steel, -1.7, RH - 0.15, -1.6, Math.PI / 2, 0, Math.PI);
const curG = new THREE.PlaneGeometry(1.5, 2.9, 60, 10); { const p = curG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 14) * 0.06 + Math.sin(x * 5.3) * 0.04); p.setX(i, x * (0.85 + 0.15 * (y + 1.45) / 2.9)); } curG.computeVertexNormals(); }
const curT = tex(256, 256, (g, w, h) => { g.fillStyle = '#cfe3da'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,110,100,0.25)'; g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } grain(g, w, h, R, 10); });
mesh(curG, std(0xffffff, { map: curT, roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }), -3.5, 1.95, -0.6, 0, Math.PI / 2 - 0.2, 0);
// the next bed, empty, its curtain closed (rhythm of the ward)
const bed2 = bed.clone(); bed2.remove(bed2.children.find((c) => c.isGroup)); bed2.position.set(3.2, 0, -1.6); scene.add(bed2);
// the ward door, propped open: Precious's station light spills in
mesh(new THREE.PlaneGeometry(1.4, 2.3), std(0x000000, { emissive: C(0xffc48a), emissiveIntensity: 0.9 }), RW / 2 - 0.11, 1.15, 1.6, 0, -Math.PI / 2, 0).userData.noVolShadow = true;
mesh(curG, std(0xffffff, { map: curT, roughness: 0.9, side: THREE.DoubleSide }), 3.9, 1.95, -0.2, 0, -Math.PI / 2 + 0.2, 0);
// Precious's station down the ward: a warm lamp seen through the open doors (she is awake, so the Undertow can't come in)
const stL = new THREE.PointLight(0xffc48a, 4.0, 7, 2); stL.position.set(3.9, 1.4, 1.6); scene.add(stL);

// ---- outside: Drowned Lowmere ----
const town = new THREE.Group(); scene.add(town);
const houseM = [0x24262a, 0x1e2226, 0x2c2a26, 0x222624].map((c) => std(c, { roughness: 0.9 }));
const roofM = std(0x0e1014, { roughness: 0.95 });
const litM = glowMat(0xffb070, 3.2);
const WL = -1.9; const drowned = [];                                    // the drowned water line (the ward sits high on Chapel Rise)
for (let i = 0; i < 70; i++) {
  const d = 16 + R() * 70, a = -0.6 + R() * 1.2; const x = 0.8 + Math.sin(a) * d, z = wz - Math.cos(a) * d;
  const base = -6.5 + d * 0.035 + (R() - 0.5) * 2.2;     // the town steps down the hill toward the Mere
  const hw = 1.6 + R() * 2, hh = 2.6 + R() * 2.5, dd = 3 + R() * 2;
  const h = new THREE.Group(); h.position.set(x, base, z); h.rotation.y = a + (R() - 0.5) * 0.3; town.add(h);
  mesh(new THREE.BoxGeometry(hw, hh, dd), houseM[i % 4], 0, hh / 2, 0, 0, 0, 0, h);
  const roof = new THREE.CylinderGeometry(0.01, dd * 0.6, 1.1, 4, 1); roof.rotateY(Math.PI / 4); const rm = mesh(roof, roofM, 0, hh + 0.5, 0, 0, 0, 0, h); rm.scale.set(hw / dd * 1.35, 1, 1.0);
  mesh(new THREE.BoxGeometry(0.25, 0.8, 0.25), roofM, hw * 0.3, hh + 0.9, 0, 0, 0, 0, h);
  for (let k = 0; k < 3; k++) if (R() < 0.55) { const wy = base + 0.9 + (k % 2) * 1.3; const lit = mesh(new THREE.PlaneGeometry(0.45, 0.6), litM, -hw * 0.25 + (k > 1 ? hw * 0.5 : 0), 0.9 + (k % 2) * 1.3, dd / 2 + 0.01, 0, 0, 0, h);
    lit.userData.noVolShadow = true;
    if (wy < WL) { lit.visible = false; drowned.push(h.localToWorld(lit.position.clone())); } }
}
// windows still lit under the water: soft glows lying on the surface above them
const blobT = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,190,120,0.9)'); gr.addColorStop(0.4, 'rgba(255,160,90,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
town.updateMatrixWorld(true);
for (const p of drowned) { const b = mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: C(0xffffff, 0.7 * Math.max(0.15, 1 + (p.y - WL) / 6)) }), p.x, WL + 0.03, p.z, -Math.PI / 2); b.userData.noVolShadow = true; b.castShadow = false; }
// the Mere, risen through the lower town: one black mirror
const vm = [];
water(scene, W, H, { w: 400, d: 300, x: 0, y: WL, z: wz - 150, tint: 0x40505a, film: 0x050a0c, filmOpacity: 0.35, hide: vm });
// lanterns drifting between the drowned roofs
for (let i = 0; i < 40; i++) { const d = 16 + R() * 60, a = -0.6 + R() * 1.2; const p = new THREE.Vector3(0.8 + Math.sin(a) * d, WL + 0.15, wz - Math.cos(a) * d);
  mesh(new THREE.SphereGeometry(0.22, 10, 8), glowMat(0xffc27a, 2.4), p.x, p.y, p.z); const sp = glowSprite(0xffb060, 1.6, 0.4); sp.position.copy(p); scene.add(sp); }
// Heron Island chapel on the horizon, and a low moon behind cloud
const isl = new THREE.Group(); isl.position.set(-10, WL, wz - 120); scene.add(isl);
mesh(new THREE.BoxGeometry(14, 3, 8), std(0x101418), 0, 1.0, 0, 0, 0, 0, isl); mesh(new THREE.BoxGeometry(3, 9, 3), std(0x101418), 2, 5, 0, 0, 0, 0, isl); mesh(new THREE.ConeGeometry(2.2, 4, 4), std(0x101418), 2, 11.5, 0, 0, Math.PI / 4, 0, isl);
const moon = glowSprite(0xdce6ff, 22, 0.9); moon.position.set(25, 30, wz - 160); scene.add(moon);
mesh(new THREE.CircleGeometry(3.2, 32), glowMat(0xdce6ff, 2.4), 25, 30, wz - 161);

// ---- viewmodel: Theo's left hand, the Tether running out of the window ----
cam.position.set(0.7, 1.45, 1.6); cam.lookAt(0.45, 1.05, -6);
const lh = theoHand({ pose: 'pinch', side: -1, lucid: 0, threads: 1 }); lh.position.set(-0.2, -0.22, -0.42); orient(lh, [0.25, 0.4, -1], [0.6, -0.6, 0.1]); cam.add(lh); vm.push(lh);
viewFill(cam, 0xd8f0e4, 0.35);
cam.updateMatrixWorld(true); scene.updateMatrixWorld(true);
const a = lh.localToWorld(new THREE.Vector3(-0.012, 0.11, 0.01));
const th = thread(scene, a, new THREE.Vector3(-6, WL + 6.0, wz - 40), { sag: 1.4, seed: 8, r: 0.0026, widen: 30, halo: 0.12, wob: 0.06 }); vm.push(th.core, th.glow);

motes(scene, { n: 300, min: [-4, 0.2, -3.8], max: [4, 3.4, 3], col: [0.85, 1.0, 0.95], size: 0.008, opacity: 0.45 });
scene.add(new THREE.HemisphereLight(0x5a7a8a, 0x1a2220, 0.25));
const key = keyLight(scene, { dir: [-0.35, -0.3, 0.88], color: C(0xb8c8ff), intensity: 1.6, size: 6, target: new THREE.Vector3(-0.8, 0.6, -1.5), dist: 14 });
const lamps = [{ pos: new THREE.Vector3(-2.4, 1.5, -2.2), color: [0.12, 0.5, 0.25] }, { pos: new THREE.Vector3(3.9, 1.4, 1.6), color: [1.4, 0.8, 0.4] }];
const fog = { density: 0.012, falloff: 0.0, baseY: 0, noiseAmt: 0.6, noiseScale: 0.25, ambient: [0.03, 0.05, 0.06], lamps, lampG: 0.3, maxDist: 160, steps: 64,
  key: { cam: key.cam, dir: key.dir, color: [0.35, 0.42, 0.6], g: 0.15 }, box: [[-300, -40, -320], [300, 60, 5]] };
const pipe = new Pipeline(r, scene, cam, W, H, fog, { exposure: 1.4, bloomAmt: 0.05, sat: 0.95, punch: 1.05, vignette: 0.6, grain: 0.03,
  shadowTint: [0.94, 1.0, 1.08], highTint: [1.05, 1.0, 0.92], lift: 0.012, aoAmt: 0.7 });
await finish(pipe);
