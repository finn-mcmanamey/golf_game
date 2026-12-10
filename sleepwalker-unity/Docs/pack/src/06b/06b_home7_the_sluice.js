// 06b Home 7, The Sluice (Neville Crane): the house as a flooded lock. Weeping concrete, the front door set into a
// sluice gate with the whole Mere behind it, Drowned Lanterns sinking and glowing black-green from below, Neville's
// Sleeper on the open-tread stairs, his orange emergency kit, and the Keeper standing on the water by the gate.
import { THREE, Pipeline, keyLight, rng, C, stage, mesh, std, glowMat, tex, grain, tideStains, tideLines, figure, theoHand, viewFill, thread, glowSprite, motes, water, floorDecal, loadFonts, finish, orient, RoundedBoxGeometry } from './06b_lib.js';
await loadFonts();
const { W, H, r, scene, cam } = stage({ fov: 70, bg: [0.004, 0.008, 0.008], env: 0.03 });
const R = rng(71);

const concT = tex(1024, 1024, (g, w, h) => { g.fillStyle = '#5f635f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 300; i++) { const x = R() * w, y = R() * h, rr = 10 + R() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(${R() < 0.5 ? '20,24,22' : '140,146,140'},0.12)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  g.strokeStyle = 'rgba(20,22,20,0.5)'; g.lineWidth = 3; for (let y = 0; y < h; y += 256) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }   // pour lines
  for (let i = 0; i < 70; i++) { const x = R() * w, y0 = R() * h * 0.6, L = h * (0.2 + R() * 0.6); const gr = g.createLinearGradient(0, y0, 0, y0 + L); gr.addColorStop(0, 'rgba(10,16,14,0.55)'); gr.addColorStop(1, 'rgba(10,16,14,0)'); g.fillStyle = gr; g.fillRect(x, y0, 2 + R() * 5, L); }  // weeping
  tideLines(g, w, h, R, [0.62, 0.7, 0.76, 0.86], '12,18,16'); grain(g, w, h, R, 16); }, { repeat: [3, 2] });
const conc = std(0xffffff, { map: concT, roughness: 0.38 });
const iron = std(0x4a423c, { roughness: 0.5, metalness: 0.5 });
const rust = std(0x4a3022, { roughness: 0.8, metalness: 0.3 });

// ---- the lock chamber ----
const CW = 9, Z0 = 4, Z1 = -22, L = Z0 - Z1, zc = (Z0 + Z1) / 2, WH = 14;
mesh(new THREE.BoxGeometry(1, WH, L), conc, -CW / 2 - 0.5, WH / 2 - 2, zc);
mesh(new THREE.BoxGeometry(1, WH, L), conc, CW / 2 + 0.5, WH / 2 - 2, zc);
// iron ladders and mooring rings on the walls
for (const z of [-3, -11]) for (let k = 0; k < 14; k++) mesh(new THREE.TorusGeometry(0.2, 0.018, 6, 14, Math.PI), iron, -CW / 2 + 0.02, 0.2 + k * 0.32, z, 0, Math.PI / 2, 0);
// ---- the gate: a sluice gate with Neville's own front door set into it ----
const gz = -18;
const gate = new THREE.Group(); gate.position.set(0, 0, gz); scene.add(gate);
mesh(new THREE.BoxGeometry(CW, 11, 0.5), iron, 0, 3.5, 0, 0, 0, 0, gate);
for (let k = 0; k < 9; k++) mesh(new THREE.BoxGeometry(CW, 0.18, 0.2), rust, 0, -1 + k * 1.2, 0.3, 0, 0, 0, gate);
for (let k = -3; k <= 3; k++) mesh(new THREE.BoxGeometry(0.16, 11, 0.22), rust, k * 1.25, 3.5, 0.32, 0, 0, 0, gate);
// light from the Mere leaking through every seam of the gate: the brightest thing in the home, and it is behind a wall
const seamM = glowMat(0x9fe0d0, 7);
for (let k = 0; k < 8; k++) { const y = -0.4 + k * 1.2; const seg = 2 + (R() * 3 | 0); for (let q = 0; q < seg; q++) { const w2 = 0.6 + R() * 2.2, x2 = (R() - 0.5) * (CW - w2); mesh(new THREE.BoxGeometry(w2, 0.025, 0.05), seamM, x2, y + 0.11, 0.26, 0, 0, 0, gate).userData.noVolShadow = true; } }
mesh(new THREE.BoxGeometry(0.03, 2.24, 0.05), seamM, -0.6, 1.1, 0.3, 0, 0, 0, gate); mesh(new THREE.BoxGeometry(0.03, 2.24, 0.05), seamM, 0.6, 1.1, 0.3, 0, 0, 0, gate); mesh(new THREE.BoxGeometry(1.22, 0.03, 0.05), seamM, 0, 2.22, 0.3, 0, 0, 0, gate);
const seamL = new THREE.PointLight(0x9fe0d0, 6, 9, 1.6); seamL.position.set(0, 1.5, gz + 1.2); scene.add(seamL);
for (let k = 0; k < 120; k++) mesh(new THREE.SphereGeometry(0.035, 6, 4), rust, (R() - 0.5) * CW * 0.95, -1 + (R() * 9 | 0) * 1.2, 0.42, 0, 0, 0, gate);
const door = new THREE.Group(); door.position.set(0, 0, 0.45); gate.add(door);           // the front door of 9 Brackenfield Close
mesh(new RoundedBoxGeometry(1.15, 2.2, 0.08, 2, 0.02), std(0xe8e6dc, { roughness: 0.35 }), 0, 1.1, 0, 0, 0, 0, door);
mesh(new THREE.BoxGeometry(0.28, 0.05, 0.03), std(0xb8913f, { metalness: 1, roughness: 0.3 }), 0, 1.15, 0.05, 0, 0, 0, door);
mesh(new THREE.BoxGeometry(0.5, 0.36, 0.03), std(0x10181a, { roughness: 0.1 }), 0, 1.75, 0.05, 0, 0, 0, door);
const num = tex(128, 128, (g) => { g.fillStyle = '#e8e6dc'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#20242a'; g.font = '96px "Gloock"'; g.fillText('9', 38, 100); });
mesh(new THREE.PlaneGeometry(0.16, 0.16), std(0xffffff, { map: num }), 0.38, 1.82, 0.05, 0, 0, 0, door);
// the sluice wheel beside the door
const wheel = new THREE.Group(); wheel.position.set(2.4, 1.7, 0.75); gate.add(wheel);
mesh(new THREE.TorusGeometry(0.75, 0.06, 10, 40), iron, 0, 0, 0, 0, 0, 0, wheel);
for (let k = 0; k < 6; k++) mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), iron, 0, 0, 0, 0, 0, k * Math.PI / 6, wheel);
mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 14), iron, 0, 0, -0.1, Math.PI / 2, 0, 0, wheel);
// the Mere pressing through the seams: thin white jets
const jetM = new THREE.MeshBasicMaterial({ color: C(0xbfe6e0, 1.4), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
for (let k = 0; k < 7; k++) { const x = (R() - 0.5) * CW * 0.85, y = 1.5 + R() * 6; const len = 1.2 + R() * 1.6;
  const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, y, gz + 0.5), new THREE.Vector3(x, y + 0.1, gz + 0.5 + len * 0.6), new THREE.Vector3(x + (R() - 0.5) * 0.3, y - len * 1.4, gz + 0.5 + len));
  const j = mesh(new THREE.TubeGeometry(c, 20, 0.025, 6), jetM); j.userData.noVolShadow = true; }

// ---- water ----
const vm = [];
water(scene, W, H, { w: CW, d: L, x: 0, y: 0, z: zc, tint: 0x5a7a74, film: 0x08100f, filmOpacity: 0.5, hide: vm });

// ---- Drowned Lanterns: soaked paper lanterns, glowing black-green, sinking. Light comes from below. ----
const lanT = tex(256, 256, (g, w, h) => { g.fillStyle = '#3f6a52'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(10,20,14,0.5)'; g.lineWidth = 3; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(8,14,10,0.65)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(10,20,14,0.85)'; g.font = 'italic 44px "Instrument Serif"'; g.fillText(['Carol', 'Ivor', 'Jory', 'Nan', 'DAD', 'Ellen'][(R() * 6) | 0], 40, 150); grain(g, w, h, R, 20); });
const lanM = std(0xffffff, { map: lanT, emissive: C(0x5fb07e), emissiveMap: lanT, emissiveIntensity: 1.6, roughness: 0.9, transparent: true, opacity: 0.95, side: THREE.DoubleSide });
const lamps = [];
const lanPos = [[-2.0, -4.5, 0.05], [1.3, -8.5, 0.0], [-0.6, -11.5, 0.1], [2.6, -13.5, 0.0], [-3.4, -9.0, 0.05], [0.2, -2.0, -0.1], [-1.6, -15.6, 0.0], [3.3, -10.5, 0.05], [-3.8, -13.5, 0.0]];
lanPos.forEach(([x, z, y], i) => {
  const l = new THREE.Group(); l.position.set(x, y, z); l.rotation.set((R() - 0.5) * 0.8, R() * 3, (R() - 0.5) * 0.8); scene.add(l);
  // paper lantern: a ribbed, sagging cylinder, soaked and half under
  const prof = []; for (let k = 0; k <= 12; k++) { const t = k / 12; prof.push(new THREE.Vector2(0.05 + 0.27 * Math.sin(t * Math.PI), -0.3 + t * 0.6)); }
  const lg = new THREE.LatheGeometry(prof, 20); const lp = lg.attributes.position; for (let q = 0; q < lp.count; q++) { const yy = lp.getY(q); lp.setY(q, yy - 0.06 * Math.max(0, yy) * Math.sin(lp.getX(q) * 8 + i)); } lg.computeVertexNormals();
  const body = mesh(lg, lanM, 0, 0, 0, 0, 0, 0, l); body.scale.setScalar(1.25); body.userData.noVolShadow = true;
  mesh(new THREE.TorusGeometry(0.25, 0.014, 6, 20), std(0x1a1a12), 0, 0.3, 0, Math.PI / 2, 0, 0, l);
  const pl = new THREE.PointLight(0x46a070, 4.5, 9, 1.6); pl.position.set(x, 0.45, z); scene.add(pl);
  if (i === 0 || i === 4) lamps.push({ pos: new THREE.Vector3(x, 0.35, z), color: [0.4, 1.6, 0.8] });
});
// deeper ones: only their glow shows under the black water
for (let i = 0; i < 9; i++) { const sp = glowSprite(0x2f7a4e, 1.2 + R() * 1.6, 0.35); sp.position.set((R() - 0.5) * CW * 0.8, -0.4, -2 - R() * 15); sp.material.depthTest = false; sp.renderOrder = 2; scene.add(sp); }

// ---- the open-tread stairs (the real hazard) coming down the right wall into the water ----
const st = new THREE.Group(); st.position.set(CW / 2 - 0.9, 0, -6.2); scene.add(st);
const wood = std(0x6a5038, { roughness: 0.5 });
for (let k = 0; k < 13; k++) mesh(new THREE.BoxGeometry(1.1, 0.06, 0.32), wood, 0, -0.3 + k * 0.28, 2.2 - k * 0.32, 0, 0, 0, st);
mesh(new THREE.BoxGeometry(0.05, 0.05, 4.6), std(0x8a8e90, { metalness: 1, roughness: 0.3 }), -0.55, 2.6, -0.1, -0.72, 0, 0, st);
for (let k = 0; k < 6; k++) mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.95, 6), std(0x8a8e90, { metalness: 1, roughness: 0.3 }), -0.55, 0.65 + k * 0.6, 1.9 - k * 0.66, 0, 0, 0, st);
floorDecal(scene, 1.4, 1.0, (g, w, h) => { g.strokeStyle = '#ff4f45'; g.lineWidth = 9; g.strokeRect(w * 0.12, h * 0.14, w * 0.76, h * 0.72);
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.rect(w * 0.12, h * 0.14, w * 0.76, h * 0.72); g.clip('evenodd'); g.lineWidth = 6; for (let x = -h; x < w; x += 26) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); } g.restore(); }, { x: CW / 2 - 0.9, z: -6.2 + 2.6, y: 0.02, k: 2.4 });
const hz = new THREE.PointLight(0xff4f45, 1.2, 2.2, 2); hz.position.set(CW / 2 - 0.9, 0.3, -3.6); scene.add(hz);

// ---- Neville, the Sleeper, standing on the stairs above the water, his emergency kit at his feet ----
const npos = new THREE.Vector3(CW / 2 - 0.9, 0.82, -4.65);
const nev = figure({ h: 1.76, gown: 0xece4d2, glow: 0xffd9a0, glowAmt: 0.34, hair: 0x5a4a38, hairLong: false, width: 1.0, pose: 'walk', arms: 'loose', headTilt: 0.55, seed: 7, hem: 0.1 });
nev.position.copy(npos); nev.rotation.y = Math.PI * 0.9 + 0.4; scene.add(nev);
const nl = new THREE.PointLight(0xffd9a0, 2.4, 4.5, 2); nl.position.set(npos.x - 0.5, npos.y + 1.2, npos.z + 0.4); scene.add(nl);
lamps.push({ pos: new THREE.Vector3(npos.x, npos.y + 1.1, npos.z), color: [1.4, 1.05, 0.6] });
const kit = mesh(new RoundedBoxGeometry(0.42, 0.26, 0.22, 2, 0.03), std(0xd8682a, { roughness: 0.6 }), npos.x - 0.3, npos.y + 0.16, npos.z + 0.25, 0, 0.4, 0);
mesh(new THREE.BoxGeometry(0.2, 0.2, 0.01), std(0xffffff, { roughness: 0.5 }), npos.x - 0.3, npos.y + 0.17, npos.z + 0.37, 0, 0.4, 0);
// his torch, fallen and floating, still on: a thin orange beam across the water
const torch = new THREE.Group(); torch.position.set(0.9, 0.06, -3.0); torch.rotation.set(0, 0.6, Math.PI / 2 - 0.08); scene.add(torch);
mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.26, 12), std(0xd8682a, { roughness: 0.5 }), 0, 0, 0, 0, 0, 0, torch);
mesh(new THREE.CircleGeometry(0.04, 12), glowMat(0xffd2a0, 5), 0, -0.131, 0, Math.PI / 2, 0, 0, torch);
const spot = new THREE.SpotLight(0xffb070, 6, 12, 0.22, 0.5, 2); spot.position.set(0.9, 0.08, -3.0); spot.target.position.set(-2.8, 0.4, -9.5); scene.add(spot, spot.target);

// ---- the Keeper: oilskin coat, ring of keys, standing on the water by the gate ----
const kp = new THREE.Vector3(-1.5, 0, -15.2);
const oil = std(0x1e2620, { roughness: 0.25, metalness: 0.1 });
const keeper = figure({ h: 2.1, gownMat: oil, skinMat: std(0x8a7a6a, { roughness: 0.7 }), hairMat: oil, hairLong: false, width: 1.25, arms: 'hang', headTilt: 0.1, seed: 2, hem: 0.0 });
keeper.position.copy(kp); keeper.rotation.y = 0.45; scene.add(keeper);
mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.1, 18), oil, kp.x, 1.92, kp.z);   // sou'wester brim
mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 16), std(0x6a6050, { metalness: 1, roughness: 0.4 }), kp.x + 0.25, 0.75, kp.z + 0.05, 0.3, 0.4, 0);
mesh(new THREE.TorusGeometry(0.3, 0.01, 6, 24), std(0x0a0c0c, { roughness: 0.1 }), kp.x, 0.005, kp.z, Math.PI / 2);   // no puddle, just a still ring

// ---- viewmodel: age 11, six gold threads on the wrist ----
cam.position.set(-2.4, 1.55, 3.0); cam.lookAt(0.2, 2.3, -12);
const hand = theoHand({ pose: 'pinch', side: -1, lucid: 2, threads: 6 }); hand.position.set(-0.17, -0.21, -0.4); orient(hand, [0.35, 0.3, -1], [0.6, -0.6, 0.1]); cam.add(hand); vm.push(hand);
viewFill(cam, 0xbfe0d0, 0.3);
cam.updateMatrixWorld(true); scene.updateMatrixWorld(true);
const a = hand.localToWorld(new THREE.Vector3(-0.012, 0.11, 0.01));
const th = thread(scene, a, npos.clone().add(new THREE.Vector3(-0.1, 1.15, 0.12)), { sag: 0.5, seed: 4, r: 0.0028, widen: 7, halo: 0.12 }); vm.push(th.core, th.glow);

// ---- sky slit above, rain of drips ----
mesh(new THREE.PlaneGeometry(CW, L), std(0x000000, { emissive: C(0x1a2a2a), emissiveIntensity: 0.12, side: THREE.DoubleSide }), 0, WH - 2.1, zc, Math.PI / 2);
const dripP = []; for (let i = 0; i < 260; i++) { const x = (R() - 0.5) * CW, z = Z1 + R() * L, y = R() * 9; dripP.push(x, y, z, x, y - 0.12, z); }
const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dripP, 3));
const dl = new THREE.LineSegments(dg, new THREE.LineBasicMaterial({ color: C(0x9fc8c0, 0.8), transparent: true, opacity: 0.5, toneMapped: false })); dl.userData.noVolShadow = true; scene.add(dl);
motes(scene, { n: 500, min: [-4, 0.1, -16], max: [4, 5, 2], col: [0.5, 0.9, 0.7], size: 0.012, opacity: 0.5 });

scene.add(new THREE.HemisphereLight(0x2a3a3a, 0x0a2a18, 0.7));
// cold daylight from the slit above washes the gate (the only grey light in the home)
const gl = new THREE.SpotLight(0x9ab8b4, 18, 30, 0.45, 0.7, 1.5); gl.position.set(0, 12, -11); gl.target.position.set(0, 2, gz); scene.add(gl, gl.target);
const key = keyLight(scene, { dir: [0.1, -0.85, -0.5], color: C(0x8aaaa4), intensity: 0.9, size: 16, target: new THREE.Vector3(0, 0, -9), dist: 22 });
lamps.push({ pos: new THREE.Vector3(0, 1.6, gz + 1.0), color: [1.0, 2.2, 2.0] });
const fog = { density: 0.05, falloff: 0.1, baseY: 0, noiseAmt: 0.85, noiseScale: 0.4, ambient: [0.01, 0.025, 0.024], lamps, lampG: 0.25, maxDist: 34, steps: 64,
  key: { cam: key.cam, dir: key.dir, color: [0.35, 0.5, 0.5], g: 0.55 }, box: [[-CW / 2, -0.2, Z1], [CW / 2, WH, Z0 + 1]] };
const pipe = new Pipeline(r, scene, cam, W, H, fog, { exposure: 1.6, bloomAmt: 0.04, sat: 0.95, punch: 1.05, vignette: 0.7, grain: 0.04,
  shadowTint: [0.92, 1.02, 1.04], highTint: [1.04, 1.0, 0.94], lift: 0.008, aoAmt: 0.6 });
await finish(pipe);
