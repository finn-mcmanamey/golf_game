// 06b Falling asleep: one scene driven by ?t= (0 = lights out in Wren's real room, 0.5 = the hand-over, 1 = the dream).
// The room scales around Theo toward x2 (REG_SCALE), the ceiling lifting first; wallpaper peels to her letters; the
// floorboards wet into still water; Wren becomes the candle-and-chalk Sleeper; the frost leaves Theo's hand and the Tether
// appears. Rendered as three 534x900 panels and composed into 06b_fall_asleep_strip.png by 06b_fall_asleep_strip.py.
import { THREE, Pipeline, keyLight, rng, C, stage, mesh, std, glowMat, tex, grain, tideStains, tideLines, letterTex, figure, theoHand, orient, thread, motes, glowSprite, water, viewFill, loadFonts, finish, hud } from './06b_lib.js';
await loadFonts();
const T = parseFloat(new URLSearchParams(location.search).get('t') || '0');
const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;
const eXZ = sm(0, 1, T), eY = sm(0, 0.72, T), eDream = sm(0.35, 1, T);
const { W, H, r, scene, cam } = stage({ fov: 74, bg: [0.01, 0.012, 0.02], env: 0.035 });
const R = rng(4242);

// ---- the room, built at real size inside a group that grows to x2 around Theo's feet ----
const room = new THREE.Group(); room.scale.set(1 + eXZ, 1 + eY, 1 + eXZ); scene.add(room);
const RX = 1.6, RZ0 = 0.6, RZ1 = -3.6, CH = 2.4;
// walls: Wren's pale star paper, torn away in pages to show her letters underneath as T rises
const pages = []; for (let i = 0; i < 9; i++) pages.push(letterTex(500 + i, { scribble: 0.4 }).image);
const wallT = tex(2048, 1024, (g, w, h) => {
  g.fillStyle = '#8f8ca2'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) { const x = R() * w, y = R() * h, s = 3 + R() * 4; g.fillStyle = `rgba(240,232,210,${0.25 + R() * 0.2})`; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, rr = k % 2 ? s * 0.45 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
  grain(g, w, h, R, 10);
  // pages: each appears once T passes its own threshold, with a torn edge
  const rr = rng(77); for (let y = -60; y < h; y += 250) for (let x = -80; x < w; x += 190) { const th = rr(), px = x + rr() * 30, py = y + rr() * 30, rot = (rr() - 0.5) * 0.22, p = pages[(rr() * pages.length) | 0];
    if (th > T * 1.15 - 0.08) continue;
    g.save(); g.translate(px, py); g.rotate(rot); g.beginPath(); g.moveTo(0, 0); for (let k = 0; k <= 10; k++) g.lineTo(k * 20, (rr() - 0.5) * 8); for (let k = 0; k <= 12; k++) g.lineTo(200 + (rr() - 0.5) * 8, k * 22); for (let k = 10; k >= 0; k--) g.lineTo(k * 20, 266 + (rr() - 0.5) * 8); g.closePath(); g.clip();
    g.drawImage(p, 0, 0, 200, 266); g.fillStyle = `rgba(20,24,40,${0.1 + eDream * 0.35 * rr()})`; g.fillRect(0, 0, 200, 266); g.restore(); }
  if (T > 0.3) { g.globalAlpha = eDream; tideStains(g, w, h, R, { n: 6, col: '20,24,40', yMin: 0.0, yMax: 0.7, drips: 24, size: 1.3 }); tideLines(g, w, h, R, [0.86, 0.9], '20,22,34'); g.globalAlpha = 1; }
}, { repeat: [1.2, 1] });
const wallM = std(new THREE.Color().lerpColors(C(0xffffff), C(0xc8c8dc), eDream), { map: wallT, roughness: 0.85, side: THREE.DoubleSide });
// walls sag inward at the top as the dream takes them (06: Soft Ruin)
const wallGeo = (w, h) => { const gg = new THREE.PlaneGeometry(w, h, 24, 16); const p = gg.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), t = (y + h / 2) / h; p.setZ(i, Math.pow(t, 2.2) * 0.22 * eDream + Math.sin(x * 2.2) * 0.02 * t * eDream); p.setY(i, y - Math.pow(t, 3) * 0.12 * eDream * (0.6 + 0.4 * Math.sin(x * 1.7 + 1))); } gg.computeVertexNormals(); return gg; };
mesh(wallGeo(RZ0 - RZ1, CH), wallM, -RX, CH / 2, (RZ0 + RZ1) / 2, 0, Math.PI / 2, 0, room);
mesh(wallGeo(RZ0 - RZ1, CH), wallM, RX, CH / 2, (RZ0 + RZ1) / 2, 0, -Math.PI / 2, 0, room);
// back wall with the window opening (built from four pieces so the moon only gets in through the glass)
const WX = 0.0, WW = 0.9, WY0 = 0.95, WY1 = 2.05;
const bw = (x0, x1, y0, y1) => { const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); const m = mesh(g, wallM, (x0 + x1) / 2, (y0 + y1) / 2, RZ1, 0, 0, 0, room);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, ((uv.getX(i) * (x1 - x0) + x0 + RX) / (2 * RX)), (uv.getY(i) * (y1 - y0) + y0) / CH); return m; };
bw(-RX, WX - WW / 2, 0, CH); bw(WX + WW / 2, RX, 0, CH); bw(WX - WW / 2, WX + WW / 2, 0, WY0); bw(WX - WW / 2, WX + WW / 2, WY1, CH);
mesh(new THREE.PlaneGeometry(2 * RX, RZ0 - RZ1), std(0x6a6878, { roughness: 0.9, side: THREE.DoubleSide }), 0, CH, (RZ0 + RZ1) / 2, Math.PI / 2, 0, 0, room);
// window: frame, sash bar, the night outside (moon high over the Staithe roofs)
const frameM = std(0xd8d4c8, { roughness: 0.5 });
for (const [w, h, x, y] of [[WW + 0.1, 0.06, WX, WY0], [WW + 0.1, 0.06, WX, WY1], [0.06, WY1 - WY0, WX - WW / 2, (WY0 + WY1) / 2], [0.06, WY1 - WY0, WX + WW / 2, (WY0 + WY1) / 2], [WW, 0.04, WX, (WY0 + WY1) / 2], [0.03, WY1 - WY0, WX, (WY0 + WY1) / 2]])
  mesh(new THREE.BoxGeometry(w, h, 0.08), frameM, x, y, RZ1, 0, 0, 0, room);
mesh(new THREE.BoxGeometry(WW + 0.22, 0.04, 0.2), frameM, WX, WY0 - 0.03, RZ1 + 0.08, 0, 0, 0, room);
const nightT = tex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3458'); gr.addColorStop(1, '#4a5680'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const mg = g.createRadialGradient(330, 150, 0, 330, 150, 120); mg.addColorStop(0, 'rgba(255,250,235,1)'); mg.addColorStop(0.28, 'rgba(240,240,255,0.95)'); mg.addColorStop(0.32, 'rgba(160,180,230,0.4)'); mg.addColorStop(1, 'rgba(160,180,230,0)'); g.fillStyle = mg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#141826'; for (let x = 0, y = 380; x < w; x += 64) { y += (R() - 0.5) * 30; g.fillRect(x, y, 66, h - y); g.fillRect(x + 14, y - 26, 10, 26); } });
const night = mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: nightT, color: C(0xffffff, mix(1.1, 2.4, eDream)) }), WX, 1.5, RZ1 - 1.2, 0, 0, 0, room); night.castShadow = false; night.userData.noVolShadow = true;
// curtains, half drawn (they billow out into the room as the dream comes)
const curtT = tex(256, 512, (g, w, h) => { g.fillStyle = '#5a6a8a'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 22) { const gr = g.createLinearGradient(x, 0, x + 22, 0); gr.addColorStop(0, 'rgba(0,0,0,0.25)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.08)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = gr; g.fillRect(x, 0, 22, h); }
  g.fillStyle = 'rgba(240,220,160,0.35)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(R() * w, R() * h, 3 + R() * 3, 0, 6.28); g.fill(); } grain(g, w, h, R, 10); });
for (const sd of [-1, 1]) { const cg = new THREE.PlaneGeometry(0.42, 1.55, 16, 20); const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = (0.775 - y) / 1.55;
    p.setZ(i, Math.sin(x * 34) * 0.025 + t * t * 0.35 * eDream * (1 + Math.sin(x * 9))); } cg.computeVertexNormals();
  mesh(cg, std(0xffffff, { map: curtT, roughness: 0.95, side: THREE.DoubleSide }), WX + sd * (WW / 2 + 0.05), 1.38, RZ1 + 0.1, 0, 0, 0, room).castShadow = true; }
mesh(new THREE.CylinderGeometry(0.012, 0.012, WW + 0.6, 8), std(0x8a7a5a, { metalness: 0.5 }), WX, 2.17, RZ1 + 0.1, 0, 0, Math.PI / 2, room);
// floor: boards, wetting to a mirror
const boardT = tex(512, 512, (g, w, h) => { for (let x = 0; x < w; x += 64) { g.fillStyle = `rgb(${96 + R() * 20},${72 + R() * 14},${54 + R() * 10})`; g.fillRect(x, 0, 64, h); g.fillStyle = 'rgba(20,14,10,0.6)'; g.fillRect(x, 0, 2, h);
    for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(40,28,20,0.25)'; g.beginPath(); g.moveTo(x + 8 + R() * 48, 0); g.bezierCurveTo(x + R() * 64, h * 0.3, x + R() * 64, h * 0.6, x + 8 + R() * 48, h); g.stroke(); } } grain(g, w, h, R, 14); }, { repeat: [2, 2.4] });
if (T < 0.8) mesh(new THREE.PlaneGeometry(2 * RX, RZ0 - RZ1), std(0xffffff, { map: boardT, roughness: mix(0.75, 0.08, sm(0.2, 0.6, T)), color: new THREE.Color().lerpColors(C(0xffffff), C(0x6a7088), sm(0.2, 0.7, T)) }), 0, 0, (RZ0 + RZ1) / 2, -Math.PI / 2, 0, 0, room);
const vm = [];
// Wren's single bed along the left wall, head to the window wall
const bedM = std(0xe0dccc, { roughness: 0.7 }), duvetM = std(new THREE.Color().lerpColors(C(0xd8c070), C(0xe8e0d0), eDream), { roughness: 0.95, map: eDream > 0.5 ? letterTex(611, { scribble: 0.5, w: 512, h: 680 }) : null, emissive: C(0xffd9a0), emissiveIntensity: 0.08 * eDream });   // her duvet turns to a letter
const bed = new THREE.Group(); bed.position.set(-1.12, 0, -2.55); room.add(bed);
mesh(new THREE.BoxGeometry(0.92, 0.28, 2.0), std(0x8a6a4a, { roughness: 0.6 }), 0, 0.2, 0, 0, 0, 0, bed); mesh(new THREE.BoxGeometry(0.88, 0.16, 1.96), bedM, 0, 0.42, 0, 0, 0, 0, bed);
mesh(new THREE.BoxGeometry(0.95, 0.9, 0.06), std(0x8a6a4a, { roughness: 0.6 }), 0, 0.45, -1.02, 0, 0, 0, bed);
const pil = mesh(new THREE.CapsuleGeometry(0.1, 0.45, 6, 12), std(0xf0ece0, { roughness: 0.9 }), 0, 0.6, -0.8, 0, 0, Math.PI / 2, bed); pil.scale.set(1.3, 1, 1.4);
// Wren: real at lights-out, then candle and chalk (the Sleeper, drawn x2 with the room)
const ghostMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { col: { value: new THREE.Vector3(1.6, 1.25, 0.85).multiplyScalar(1.6 * eDream) }, rim: { value: new THREE.Vector3(1.3, 1.45, 1.7).multiplyScalar(eDream) } },
  vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vN = normalize(mat3(modelMatrix)*normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform vec3 col; uniform vec3 rim; varying vec3 vN; varying vec3 vV;
    void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(col*(0.12 + 0.35*pow(f,1.2)) + rim*pow(f,3.0)*1.4, 1.0); }` });
const wren = figure({ h: 1.5, gown: 0x9aa8c8, skin: 0xe9c6ae, hair: 0x6a3a22, hairLong: true, pose: 'lie', arms: 'hang', headTilt: 0, seed: 12, glow: 0xffd9a0, glowAmt: 0.5 * sm(0.2, 0.6, T) });
wren.position.set(0, 0.55, 0.58); bed.add(wren);
if (T > 0.4) { const gw = figure({ h: 1.5, gownMat: ghostMat, skinMat: ghostMat, hairMat: ghostMat, pose: 'lie', arms: 'hang', headTilt: 0, seed: 12 }); gw.position.copy(wren.position); gw.rotation.copy(wren.rotation); bed.add(gw);
  gw.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.userData.noVolShadow = true; o.renderOrder = 3; } }); }
if (T > 0.8) wren.visible = false;
// the duvet over her (fades as she becomes the Sleeper)
const dv = mesh(new THREE.BoxGeometry(0.9, 0.16, 1.22, 8, 2, 12), duvetM, 0, 0.64, 0.37, 0, 0, 0, bed); { const p = dv.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); if (y > 0) p.setY(i, y + 0.12 * Math.exp(-x * x * 18) * (1 - Math.abs(z) * 0.5)); if (Math.abs(x) > 0.44) p.setY(i, y - 0.1); } dv.geometry.computeVertexNormals(); }

// the shoebox under the bed (her letters; a spawn in the dream)
mesh(new THREE.BoxGeometry(0.34, 0.14, 0.22), std(0x3a5a7a, { roughness: 0.7 }), 0.25, 0.07, 0.5, 0, 0.3, 0, bed);
// bedside table and the lamp, just switched off (filament still glowing)
mesh(new THREE.BoxGeometry(0.42, 0.55, 0.36), std(0x8a6a4a, { roughness: 0.6 }), -0.4, 0.275, -3.35, 0, 0, 0, room);
mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.2, 14), std(0x5a7a9a, { roughness: 0.4 }), -0.4, 0.65, -3.35, 0, 0, 0, room);
mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.17, 18, 1, true), std(0xe8dcc0, { side: THREE.DoubleSide, roughness: 0.9 }), -0.4, 0.86, -3.35, 0, 0, 0, room);
mesh(new THREE.SphereGeometry(0.025, 10, 8), glowMat(0xff8a3a, mix(2.0, 0.0, sm(0, 0.5, T))), -0.4, 0.8, -3.35, 0, 0, 0, room);
// the old bunk bed on the right: she climbs it asleep. Guard rail with one gap at the ladder. Taller in the dream.
const bunk = new THREE.Group(); bunk.position.set(1.08, 0, -2.55); bunk.scale.y = 1 + 0.35 * eDream; room.add(bunk);
const bunkM = std(0xc8b898, { roughness: 0.55 });
for (const [x, z] of [[-0.45, -0.98], [0.45, -0.98], [-0.45, 0.98], [0.45, 0.98]]) mesh(new THREE.BoxGeometry(0.07, 1.78, 0.07), bunkM, x, 0.89, z, 0, 0, 0, bunk);
for (const y of [0.32, 1.42]) { mesh(new THREE.BoxGeometry(0.96, 0.12, 2.02), bunkM, 0, y, 0, 0, 0, 0, bunk); mesh(new THREE.BoxGeometry(0.88, 0.12, 1.94), std(y > 1 ? 0x7a8ab0 : 0x9aa070, { roughness: 0.95 }), 0, y + 0.11, 0, 0, 0, 0, bunk); }
mesh(new THREE.BoxGeometry(0.04, 0.06, 1.2), bunkM, -0.46, 1.72, -0.35, 0, 0, 0, bunk); mesh(new THREE.BoxGeometry(0.04, 0.28, 0.06), bunkM, -0.46, 1.6, 0.25, 0, 0, 0, bunk);   // rail with its gap
const ladder = new THREE.Group(); ladder.position.set(-0.5, 0, 0.62); bunk.add(ladder);
for (const z of [-0.18, 0.18]) mesh(new THREE.BoxGeometry(0.05, 1.6, 0.05), bunkM, -0.06, 0.8, z, 0, 0, -0.08, ladder);
for (let k = 0; k < 5; k++) mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 8), bunkM, -0.06 - 0.06 * (k * 0.3 / 1.6), 0.22 + k * 0.3, 0, Math.PI / 2, 0, 0, ladder);
// a toy and a book on the top bunk; the ladder gap is a drop edge
mesh(new THREE.SphereGeometry(0.09, 12, 10), std(0xb08a6a, { roughness: 1 }), 0.1, 1.62, -0.6, 0, 0, 0, bunk);
// the rug Theo dragged to the ladder foot (prep): catches her if she falls
const rugT = tex(512, 320, (g, w, h) => { g.fillStyle = '#7a4a5a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.strokeStyle = ['#d8b070', '#3a5a6a', '#e8dcc0'][i % 3]; g.lineWidth = 10; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 20 - i * 22, h / 2 - 18 - i * 13, 0, 0, 6.28); g.stroke(); } grain(g, w, h, R, 20); });
mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.015, 40), std(0xffffff, { map: rugT, roughness: 1 }), 0.25, 0.008, -1.75, 0, 0, 0, room).scale.z = 0.7;
// drawings pinned to the wall (Wren at twelve still keeps the boy's)
const drawT = (seed) => tex(200, 260, (g, w, h) => { const rr = rng(seed); g.fillStyle = '#ece4d0'; g.fillRect(0, 0, w, h); g.lineWidth = 5; for (let k = 0; k < 5; k++) { g.strokeStyle = ['#c84a3a', '#3a6aa8', '#e8b040', '#4a8a5a'][k % 4]; g.beginPath(); g.moveTo(rr() * w, rr() * h); for (let j = 0; j < 4; j++) g.lineTo(rr() * w, rr() * h); g.stroke(); } grain(g, w, h, rr, 10); });
[[-0.95, 1.55, 11], [-0.62, 1.72, 12], [0.7, 1.95, 13]].forEach(([x, y, sd]) => mesh(new THREE.PlaneGeometry(0.24, 0.31), std(0xffffff, { map: drawT(sd), roughness: 0.9 }), x, y, RZ1 + 0.01, 0, 0, (R() - 0.5) * 0.15, room));

// ---- the water (dream only): still black water under the letters ----
if (T >= 0.8) water(scene, W, H, { w: 2 * RX * 2, d: (RZ0 - RZ1) * 2, x: 0, y: 0.002, z: (RZ0 + RZ1), tint: 0x4a5878, film: 0x0a0e1a, filmOpacity: 0.35, hide: vm });

// ---- Theo: frosted by day, solid with the Tether once she sleeps ----
cam.position.set(0.45, 1.25, 0.3); cam.lookAt(-0.42, 0.82 + 0.25 * eY, -3.2); cam.updateMatrixWorld(true);   // the aim stays put: the room grows out of the frame
const solid = T >= 0.75;
const lh = theoHand({ pose: solid ? 'pinch' : 'open', side: -1, frost: !solid, lucid: 2 }); lh.position.set(-0.13, -0.27, -0.42); orient(lh, solid ? [0.25, 0.4, -1] : [0.1, 0.8, -0.6], solid ? [0.6, -0.6, 0.1] : [0.1, 0.2, -1]); cam.add(lh); vm.push(lh);
if (!solid) lh.traverse((o) => { if (o.isMesh) { o.material.depthWrite = true; o.material.opacity = Math.min(0.62, o.material.opacity + 0.1 + 0.15 * T); o.renderOrder = 5; } });
viewFill(cam, 0xd8e0ff, 0.25);
cam.updateMatrixWorld(true); scene.updateMatrixWorld(true);
if (T > 0.3) { const a = lh.localToWorld(new THREE.Vector3(solid ? -0.012 : 0.0, solid ? 0.11 : 0.15, 0.01)); const b = bed.localToWorld(new THREE.Vector3(0.0, 0.66, -0.2));
  const th = thread(scene, a, b, { sag: 0.25, seed: 3, r: 0.003 * (0.4 + 0.6 * eDream), widen: 6, halo: 0.12, k: mix(0.8, 3.2, eDream) }); vm.push(th.core, th.glow);
  if (T < 0.75) { th.core.material.transparent = true; th.core.material.opacity = 0.55; th.glow.material.opacity *= 0.5; } }

// ---- light: moon through the window; at T=0 the landing light under the door behind; the Sleeper's candle glow later ----
motes(scene, { n: 500, min: [-RX * 2, 0.2, RZ1 * 2], max: [RX * 2, CH * 2, 0.4], col: [0.85, 0.9, 1.0], size: 0.008, opacity: 0.3 + 0.4 * eDream });
scene.add(new THREE.HemisphereLight(new THREE.Color().lerpColors(C(0x3a4870), C(0x4a4078), eDream), 0x0a0a14, mix(0.22, 0.35, eDream)));
const doorL = new THREE.PointLight(0xffb070, mix(1.6, 0.0, sm(0.2, 0.6, T)), 4, 2); doorL.position.set(0.0, 0.08, 0.8); scene.add(doorL);   // the landing light leaking under her door
const sc = 1 + eXZ, scy = 1 + eY;
const key = keyLight(scene, { dir: [0.15, -0.55, 1], color: C(0xa8b8ff), intensity: mix(2.6, 2.2, eDream), size: 4 * sc, target: new THREE.Vector3(0, 0.3, -2.0 * sc), dist: 10 * sc });
const slL = new THREE.PointLight(0xffd9a0, 3.5 * eDream, 4 * sc, 2); slL.position.set(-1.12 * sc + 0.4, 0.9 * scy, -2.4 * sc); scene.add(slL);
if (T > 0.4) { const sg = glowSprite(0xffd9a0, 2.2 * sc, 0.38 * eDream); sg.position.set(-1.12 * sc, 0.75 * scy, -3.1 * sc); scene.add(sg); }
const lamps = [{ pos: slL.position.clone(), color: [1.4 * eDream, 1.0 * eDream, 0.6 * eDream] }, { pos: doorL.position.clone(), color: [0.5 * (1 - eDream), 0.3 * (1 - eDream), 0.1 * (1 - eDream)] }];
const fog = { density: mix(0.03, 0.05, eDream), falloff: 0.0, baseY: 0, noiseAmt: 0.6, noiseScale: 0.7, ambient: [mix(0.01, 0.02, eDream), mix(0.012, 0.02, eDream), mix(0.025, 0.05, eDream)], lamps, lampG: 0.3, maxDist: 16, steps: 56,
  key: { cam: key.cam, dir: key.dir, color: [0.8, 0.95, 1.6], g: 0.5 }, box: [[-RX * sc, 0, RZ1 * sc], [RX * sc, CH * scy, RZ0 * sc]] };
const pipe = new Pipeline(r, scene, cam, W, H, fog, { exposure: mix(1.35, 1.3, eDream), bloomAmt: mix(0.04, 0.06, eDream), sat: mix(0.92, 1.0, eDream), punch: 1.05, vignette: mix(0.55, 0.65, eDream), grain: 0.035,
  shadowTint: [0.94, 0.98, 1.08], highTint: [1.05, 1.0, 0.92], lift: 0.012, aoAmt: 0.6 });

// ---- overlays: frost at T=0, eyelids at T=0.5, the title card at T=1 ----
const frostCv = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const rr = rng(31);
  const branch = (x, y, a, len, d) => { if (d > 7 || len < 2.5) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    g.strokeStyle = `rgba(214,240,255,${0.3 - d * 0.04})`; g.lineWidth = Math.max(0.5, 1.3 - d * 0.18); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    branch(x2, y2, a + 1.05, len * 0.45, d + 1); branch(x2, y2, a - 1.05, len * 0.45, d + 1); if (d < 3) branch(x2, y2, a + (rr() - 0.5) * 0.15, len * 0.8, d + 1); };
  for (let i = 0; i < 46; i++) { const e = [1, 2, 3, 1, 3, 2, 0][Math.floor(rr() * 7)], t = rr(); const [x, y] = e === 0 ? [t * W, 0] : e === 1 ? [W, t * H] : e === 2 ? [t * W, H] : [0, t * H]; branch(x, y, Math.atan2(H / 2 - y, W / 2 - x) + (rr() - 0.5) * 1.2, 14 + rr() * 30, 0); }
  return c.toDataURL(); })();
const lid = T > 0.2 && T < 0.8;
hud(`
${T < 0.6 ? `<img src="${frostCv}" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;mix-blend-mode:screen;opacity:${(1 - sm(0.1, 0.6, T)) * 0.8}">` : ''}
${lid ? `<div style="position:absolute;left:-10%;width:120%;top:-76%;height:100%;border-radius:0 0 50% 50%;background:#05060a;filter:blur(30px);opacity:.94"></div>
<div style="position:absolute;left:-10%;width:120%;bottom:-80%;height:100%;border-radius:50% 50% 0 0;background:#05060a;filter:blur(30px);opacity:.94"></div>
<div style="position:absolute;inset:0;box-shadow:inset 0 0 90px 30px rgba(5,6,10,.7)"></div>` : ''}
${T >= 0.8 ? `<div class="soft" style="position:absolute;left:0;width:${W}px;top:${H * 0.1}px;text-align:center"><div class="disp" style="font-size:46px;line-height:1">The Unsent</div>
  <div class="mono" style="font-size:15px;opacity:.8;margin-top:10px">14 Gull Lane · Night 1</div>
  <div class="whisper" style="font-size:21px;margin-top:18px">Dear Theo,</div></div>` : ''}
`);
await finish(pipe);
