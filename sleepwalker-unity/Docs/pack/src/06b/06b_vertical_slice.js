// 06b Vertical slice target frame: Home 1, The Unsent, night 2, hour 2. The full first-person read in one frame:
// Theo's left hand on the Tether, the hockey stick wound up in his right, Wren's real body drawn as a giant chalk-and-candle
// ghost on the dream floor, the Wardrobe rising into its slam (amber tell + reach ring), the push forecast chevrons running
// to the real stairwell (hatched red), ghost-lite chalk lines of the real room, and the final HUD.
import { THREE, Pipeline, keyLight, rng, C, stage, mesh, std, glowMat, tex, grain, tideStains, tideLines, letterTex, figure, theoHand, hockeyStick, viewFill, thread, glowSprite, motes, water, floorDecal, hud, lullRing, loadFonts, finish, orient, RoundedBoxGeometry } from './06b_lib.js';
await loadFonts();
const { W, H, r, scene, cam } = stage({ fov: 74, bg: [0.03, 0.035, 0.09], env: 0.04 });
const R = rng(101);

// ---- walls folded out of Wren's letters ----
const pagesT = tex(2048, 1024, (g, w, h) => { g.fillStyle = '#1e2433'; g.fillRect(0, 0, w, h);
  const pages = []; for (let i = 0; i < 9; i++) pages.push(letterTex(200 + i, { scribble: 0.45 }).image);
  for (let y = -60; y < h; y += 250) for (let x = -80; x < w; x += 190) { const p = pages[(R() * pages.length) | 0];
    g.save(); g.translate(x + R() * 30, y + R() * 30); g.rotate((R() - 0.5) * 0.22); g.globalAlpha = 0.85 + R() * 0.15; g.drawImage(p, 0, 0, 200, 266); g.fillStyle = `rgba(20,24,40,${R() * 0.35})`; g.fillRect(0, 0, 200, 266); g.restore(); }
  g.globalAlpha = 1; tideStains(g, w, h, R, { n: 6, col: '20,24,40', yMin: 0.0, yMax: 0.7, drips: 30, size: 1.4 }); tideLines(g, w, h, R, [0.86, 0.9], '20,22,34'); }, { repeat: [2, 1] });
const wallM = std(0xd8d4dc, { map: pagesT, roughness: 0.85 });
const RW = 7.2, Z0 = 3.5, Z1 = -12, L = Z0 - Z1, zc = (Z0 + Z1) / 2, WH = 9;
const wallGeo = (w, h, sx = 24, sy = 24) => { const gg = new THREE.PlaneGeometry(w, h, sx, sy); const p = gg.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), t = (y + h / 2) / h; p.setZ(i, Math.pow(t, 2.2) * 1.0 + Math.sin(x * 0.9) * 0.08 * t); p.setY(i, y - Math.pow(t, 3) * 0.8 * (0.6 + 0.4 * Math.sin(x * 0.7 + 1))); } gg.computeVertexNormals(); return gg; };
mesh(wallGeo(L, WH), wallM, -RW / 2, WH / 2, zc, 0, Math.PI / 2, 0);
mesh(wallGeo(L, WH), wallM, RW / 2, WH / 2, zc, 0, -Math.PI / 2, 0);
mesh(wallGeo(RW + 1, WH), wallM, 0, WH / 2, Z1, 0, 0, 0);
// the tall moon window in the right wall (4.4x stretched): the cold key
const win = mesh(new THREE.PlaneGeometry(1.4, 5.2), std(0x000000, { emissive: C(0x9fb4ff), emissiveIntensity: 1.6 }), RW / 2 - 0.25, 4.0, -6.5, 0, -Math.PI / 2, 0); win.userData.noVolShadow = true;
for (let k = 1; k < 4; k++) mesh(new THREE.BoxGeometry(0.06, 0.05, 1.45), std(0x1a1e2a), RW / 2 - 0.27, 1.4 + k * 1.3, -6.5);
mesh(new THREE.BoxGeometry(0.06, 5.2, 0.05), std(0x1a1e2a), RW / 2 - 0.27, 4.0, -6.5);

// ---- floor: Wren's floorboards under still black water ----
const vm = [];
water(scene, W, H, { w: RW, d: L, x: 0, y: 0, z: zc, tint: 0x4a5878, film: 0x0a0e1a, filmOpacity: 0.35, hide: vm });
// her rug, a dry island (it catches the Sleeper: the gold notch)
const rugT = tex(512, 512, (g, w, h) => { g.fillStyle = '#6a4a6a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8c090'; g.lineWidth = 10; g.strokeRect(20, 20, w - 40, h - 40); g.fillStyle = 'rgba(216,192,144,0.45)'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(80 + i * 70, 80 + j * 70, 14, 0, 7); g.fill(); } grain(g, w, h, R, 16); });
mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.03, 40), std(0xffffff, { map: rugT, roughness: 0.95 }), -3.0, 0.02, -2.4);
floorDecal(scene, 3.4, 3.4, (g, w, h) => { g.strokeStyle = '#ffc46b'; g.lineWidth = 7; g.setLineDash([4, 20]); g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.45, 0, 7); g.stroke(); }, { x: -3.0, z: -2.4, y: 0.04, k: 1.6 });

// ---- floating furniture: the bunk bed (the real hazard is the top bunk), a desk chair, picture frames ----
const wood = std(0x3a2a24, { roughness: 0.5 });
const bunk = new THREE.Group(); bunk.position.set(2.2, 0.5, -9.2); bunk.rotation.set(0.05, -0.3, 0.06); scene.add(bunk);
for (const [x, z] of [[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]]) mesh(new THREE.BoxGeometry(0.1, 3.4, 0.1), wood, x * 1.1, 1.2, z * 1.0, 0, 0, 0, bunk);
for (const y of [0.3, 2.2]) { mesh(new THREE.BoxGeometry(2.3, 0.16, 1.1), wood, 0, y, 0, 0, 0, 0, bunk); mesh(new RoundedBoxGeometry(2.1, 0.22, 1.0, 3, 0.08), std(0x6a7898, { roughness: 0.9 }), 0, y + 0.18, 0, 0, 0, 0, bunk); }
const chair = new THREE.Group(); chair.position.set(-2.4, 3.6, -7.8); chair.rotation.set(0.4, 0.8, -0.3); scene.add(chair);
mesh(new THREE.BoxGeometry(0.6, 0.06, 0.6), wood, 0, 0, 0, 0, 0, 0, chair); mesh(new THREE.BoxGeometry(0.6, 0.7, 0.05), wood, 0, 0.38, -0.28, 0, 0, 0, chair);
for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(new THREE.BoxGeometry(0.05, 0.6, 0.05), wood, x * 0.26, -0.32, z * 0.26, 0, 0, 0, chair);
for (let i = 0; i < 5; i++) mesh(new THREE.BoxGeometry(0.7, 0.9, 0.05), std(0x2a2420, { roughness: 0.4 }), -1.5 + i * 1.1, 5.2 + R() * 1.6, -10.5 + R(), (R() - 0.5) * 0.5, (R() - 0.5) * 0.6, (R() - 0.5) * 0.6);

// ---- the Wardrobe: real wardrobe, one wrong property (long legs); rising into a slam, doors flung wide, amber on the striking edges ----
const wd = new THREE.Group(); wd.position.set(-1.6, 0, -6.6); wd.rotation.y = 0.45; scene.add(wd);
const wdM = std(0x4a3226, { roughness: 0.32 });
const legH = 1.6;
mesh(new RoundedBoxGeometry(1.7, 3.2, 0.9, 3, 0.05), wdM, 0, legH + 1.6, -0.05, 0, 0, 0, wd);
mesh(new THREE.BoxGeometry(1.86, 0.18, 1.0), wdM, 0, legH + 3.25, 0, 0, 0, 0, wd);
mesh(new THREE.BoxGeometry(1.5, 2.9, 0.02), std(0x020203), 0, legH + 1.6, 0.41, 0, 0, 0, wd);            // dark inside
for (let k = 0; k < 4; k++) mesh(new THREE.TorusGeometry(0.1, 0.008, 6, 12, Math.PI), std(0x6a6a6a, { metalness: 1, roughness: 0.3 }), -0.4 + k * 0.28, legH + 2.8, 0.2, 0, 0, 0, wd);
for (const sd of [-1, 1]) { const hinge = new THREE.Group(); hinge.position.set(0.85 * sd, legH + 1.6, 0.42); hinge.rotation.y = sd * 1.9; wd.add(hinge);
  mesh(new RoundedBoxGeometry(0.85, 3.1, 0.06, 2, 0.02), wdM, -0.42 * sd, 0, 0, 0, 0, 0, hinge);
  mesh(new THREE.BoxGeometry(0.03, 3.1, 0.08), glowMat(0xffa23a, 5.5), -0.85 * sd, 0, 0, 0, 0, 0, hinge);              // the striking edge, glowing amber
  const sp = glowSprite(0xffa23a, 1.2, 0.45); sp.position.set(-0.85 * sd, 0.6, 0.05); hinge.add(sp);
  mesh(new THREE.BoxGeometry(0.05, 0.3, 0.04), std(0xb8913f, { metalness: 1, roughness: 0.3 }), -0.72 * sd, 0.1, 0.05, 0, 0, 0, hinge); }
// long, slightly bent legs (the wrong property)
for (const [x, z] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) {
  const c = new THREE.CatmullRomCurve3([new THREE.Vector3(x, legH, z), new THREE.Vector3(x * 1.35, legH * 0.55, z * 1.5), new THREE.Vector3(x * 1.2, 0.0, z * 1.4)]);
  mesh(new THREE.TubeGeometry(c, 16, 0.045, 8), wdM, 0, 0, 0, 0, 0, 0, wd); }
const legL = new THREE.PointLight(0x9fb4ff, 6, 5, 2); legL.position.set(-1.9, 0.4, -8.6); scene.add(legL);   // moonlight pooled behind it: the legs read as silhouettes
const tellL = new THREE.PointLight(0xffa23a, 5, 6, 2); tellL.position.set(-1.0, 3.2, -5.6); scene.add(tellL);
// reach ring on the floor in front of it
floorDecal(scene, 6, 6, (g, w, h) => { g.strokeStyle = '#ffa23a'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h / 2, w * 0.42, 0, 7); g.stroke();
  g.lineWidth = 3; g.globalAlpha = 0.5; g.beginPath(); g.arc(w / 2, h / 2, w * 0.36, 0, 7); g.stroke(); }, { x: -1.0, z: -5.1, y: 0.03, k: 1.5 });

// ---- the giant ghost Sleeper: Wren's real body, drawn x2 on the dream floor (candle white + chalk rim) ----
const ghostMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { col: { value: new THREE.Vector3(1.6, 1.25, 0.85) }, rim: { value: new THREE.Vector3(1.3, 1.45, 1.7) } },
  vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform vec3 col; uniform vec3 rim; varying vec3 vN; varying vec3 vV; varying vec3 vW;
    void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); float r = pow(f, 3.0); float c = 0.0;
      gl_FragColor = vec4(col*(0.12 + 0.35*pow(f,1.2)) + rim*r*1.4 + col*c, 1.0); }` });
const sl = figure({ h: 1.55, gownMat: ghostMat, skinMat: ghostMat, hairMat: ghostMat, pose: 'lie', arms: 'hang', headTilt: 0.0, seed: 5 });
sl.scale.setScalar(2.0); sl.position.set(0.75, 0.02, -3.3); sl.rotation.y = Math.PI / 2 + 0.12; scene.add(sl);
sl.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.userData.noVolShadow = true; o.renderOrder = 3; } });
const slL = new THREE.PointLight(0xffd9a0, 4, 5, 2); slL.position.set(0.5, 0.6, -3.1); scene.add(slL);
const sGlow = glowSprite(0xffd9a0, 4.5, 0.25); sGlow.position.set(0.6, 0.4, -3.3); scene.add(sGlow);

// ---- ghost-lite: the real room in chalk (stairwell outline, the real door, the real bed) ----
const chalk = new THREE.LineBasicMaterial({ color: C(0xb8c8e0, 2.6), transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false });
const segs = []; const S = (a, b) => segs.push(...a, ...b);
// the real stairwell under the dream, at the right; steps drawn as chalk treads
const st = { x: 2.55, z: -1.0 };
for (let k = 0; k < 6; k++) { const z = st.z - 0.9 + k * 0.32, y = 0.03; S([st.x - 0.75, y, z], [st.x + 0.75, y, z]); }
S([st.x - 0.75, 0.03, st.z - 0.9], [st.x - 0.75, 0.03, st.z + 0.7]); S([st.x + 0.75, 0.03, st.z - 0.9], [st.x + 0.75, 0.03, st.z + 0.7]);
// real door frame (scaled x2: 4 m), real bed outline under the floating bunk
S([1.0, 0, -11.9], [1.0, 4.0, -11.9]); S([1.0, 4.0, -11.9], [2.7, 4.0, -11.9]); S([2.7, 4.0, -11.9], [2.7, 0, -11.9]);
S([1.1, 0.02, -8.2], [3.3, 0.02, -8.2]); S([3.3, 0.02, -8.2], [3.3, 0.02, -10.2]); S([3.3, 0.02, -10.2], [1.1, 0.02, -10.2]); S([1.1, 0.02, -10.2], [1.1, 0.02, -8.2]);
const gl = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(segs, 3)), chalk); gl.userData.noVolShadow = true; gl.renderOrder = 4; scene.add(gl);
floorDecal(scene, 2.0, 2.0, (g, w, h) => { g.fillStyle = 'rgba(255,79,69,0.18)'; g.fillRect(w * 0.12, h * 0.08, w * 0.76, h * 0.84); g.strokeStyle = '#ff4f45'; g.lineWidth = 10; g.strokeRect(w * 0.12, h * 0.08, w * 0.76, h * 0.84);
  g.save(); g.beginPath(); g.rect(w * 0.12, h * 0.08, w * 0.76, h * 0.84); g.clip(); g.lineWidth = 5; g.globalAlpha = 0.6; for (let x = -h; x < w; x += 34) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); } g.restore(); }, { x: st.x, z: st.z, y: 0.035, k: 2.2 });
const hzL = new THREE.PointLight(0xff4f45, 2.0, 3, 2); hzL.position.set(st.x, 0.4, st.z); scene.add(hzL);
// push forecast: three chevrons from the body toward the stairwell; the second lands in it (red), solid once locked
const from = new THREE.Vector3(1.0, 0, -2.8), to = new THREE.Vector3(st.x, 0, st.z);
const dir = to.clone().sub(from).normalize(), ang = Math.atan2(dir.x, dir.z);
for (let i = 0; i < 3; i++) { const p = from.clone().addScaledVector(dir, 0.75 + i * 0.85); const red = i >= 1;
  floorDecal(scene, 1.0, 1.0, (g, w, h) => { g.strokeStyle = red ? '#ff4f45' : '#e8e2d4'; g.lineWidth = 22; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w * 0.18, h * 0.25); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.82, h * 0.25); g.stroke(); },
    { x: p.x, z: p.z, y: 0.05, ry: ang + Math.PI, k: red ? 3.2 : 2.6, px: 256 }); }

// ---- the Unsent: letters folded into bats, circling high (idle: dark ink, no tell) ----
const batM = std(0xc8c0b0, { roughness: 0.8, side: THREE.DoubleSide, map: letterTex(300, { w: 256, h: 340, stain: false }) });
for (let i = 0; i < 16; i++) { const b = new THREE.Group(); b.position.set(-2.5 + R() * 5.5, 5 + R() * 3, -6 - R() * 5); b.rotation.set(R() - 0.5, R() * 6, R() - 0.5); scene.add(b);
  const flap = 0.3 + R() * 0.9; for (const sd of [-1, 1]) { const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.12, 0, 0, -0.12, sd * 0.36, 0.1, 0.02], 3)); wg.setAttribute('uv', new THREE.Float32BufferAttribute([0.5, 0, 0.5, 1, sd > 0 ? 1 : 0, 0.5], 2)); wg.computeVertexNormals();
    mesh(wg, batM, 0, 0, 0, 0, 0, sd * flap, b); } }
// whisper written into the air
const whT = tex(1024, 160, (g, w, h) => { g.fillStyle = 'rgba(184,200,224,0.9)'; g.font = 'italic 92px "Instrument Serif"'; g.fillText('I didn’t mean go home', 20, 110); }, { repeat: [1, 1] });
const wh = mesh(new THREE.PlaneGeometry(3.6, 0.56), new THREE.MeshBasicMaterial({ map: whT, transparent: true, depthWrite: false, color: C(0xb8c8e0, 1.2), toneMapped: false }), 0.6, 5.6, -10.6, 0, -0.1, 0.02); wh.userData.noVolShadow = true;

// ---- viewmodel: left hand on the Tether, right hand winding up the stick ----
cam.position.set(0.55, 1.55, 2.4); cam.lookAt(-0.25, 1.35, -6);
const lh = theoHand({ pose: 'pinch', side: -1, lucid: 2, threads: 0 }); lh.position.set(-0.24, -0.27, -0.44); orient(lh, [0.3, 0.35, -1], [0.6, -0.6, 0.1]); cam.add(lh); vm.push(lh);
const rhPos = new THREE.Vector3(0.27, -0.25, -0.42);
const rh = theoHand({ pose: 'grip', side: 1, lucid: 2 }); rh.position.copy(rhPos); orient(rh, [-0.5, 0.35, -0.8], [-0.4, -0.3, -0.5]); cam.add(rh); vm.push(rh);
// wound up: grip low in the fist, shaft rising past the right shoulder, the hook up and behind
const sDir = new THREE.Vector3(0.62, 0.72, 0.42).normalize();
const stick = hockeyStick(); orient(stick, sDir.clone().negate().toArray(), [0.6, -0.3, -0.5]); stick.position.copy(rhPos).add(new THREE.Vector3(-0.005, 0.03, 0)).addScaledVector(sDir, 0.33); cam.add(stick); vm.push(stick);
viewFill(cam, 0xffd8c0, 0.4);
cam.updateMatrixWorld(true); scene.updateMatrixWorld(true);
const a = lh.localToWorld(new THREE.Vector3(-0.012, 0.11, 0.01));
const th = thread(scene, a, new THREE.Vector3(-0.1, 0.5, -3.2), { sag: 0.25, seed: 2, r: 0.003, widen: 7, halo: 0.14 }); vm.push(th.core, th.glow);

motes(scene, { n: 700, min: [-3.5, 0.2, -11], max: [3.5, 7, 2], col: [0.8, 0.85, 1.0], size: 0.013, opacity: 0.55 });
scene.add(new THREE.HemisphereLight(0x2a3060, 0x0a0a14, 0.35));
const lamp = new THREE.PointLight(0xffb070, 2.0, 5, 2); lamp.position.set(-3.0, 1.6, -0.8); scene.add(lamp);   // her bedside lamp, on the rug
mesh(new THREE.ConeGeometry(0.22, 0.26, 20, 1, true), std(0xe6dcc6, { side: THREE.DoubleSide, emissive: C(0xffb070), emissiveIntensity: 0.8 }), -3.0, 1.62, -0.8);
mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.5, 6), std(0x222222), -3.0, 0.75, -0.8);
const key = keyLight(scene, { dir: [-0.8, -0.45, 0.3], color: C(0x9fb4ff), intensity: 1.3, size: 10, target: new THREE.Vector3(0, 0.5, -5), dist: 16 });
const lamps = [{ pos: new THREE.Vector3(-1.0, 3.2, -5.4), color: [3.2, 1.7, 0.45] }, { pos: new THREE.Vector3(0.5, 0.6, -3.2), color: [1.4, 1.1, 0.7] }, { pos: new THREE.Vector3(-3.0, 1.6, -0.8), color: [1.0, 0.6, 0.25] }];
const fog = { density: 0.06, falloff: 0.1, baseY: 0, noiseAmt: 0.8, noiseScale: 0.55, ambient: [0.04, 0.045, 0.11], lamps, lampG: 0.3, maxDist: 30, steps: 56,
  key: { cam: key.cam, dir: key.dir, color: [1.4, 1.7, 2.8], g: 0.55 }, box: [[-RW / 2, -0.1, Z1], [RW / 2, WH, Z0 + 1]] };
const pipe = new Pipeline(r, scene, cam, W, H, fog, { exposure: 1.3, bloomAmt: 0.04, sat: 1.0, punch: 1.05, vignette: 0.6, grain: 0.03,
  shadowTint: [0.94, 0.98, 1.08], highTint: [1.05, 1.0, 0.92], lift: 0.012, aoAmt: 0.6 });

// ---- the HUD (chapter 02's elements, chapter 06's look) ----
const ring = lullRing({ cx: 800, cy: 450, R: 58, dirDeg: 112, solid: true, notches: [[112, 'hazard'], [250, 'catch'], [0, 'wall'], [330, 'wall']], timer: 0.62, parry: null, steps: 2 });
hud(`
<div style="position:absolute;left:44px;top:34px" class="soft"><div class="disp" style="font-size:44px;line-height:1">The Unsent</div>
  <div class="mono" style="font-size:18px;opacity:.85;margin-top:8px">Night 2 · Hour 2 of 3 · 2:40 to dawn</div>
  <div style="width:220px;height:2px;background:rgba(232,226,212,.25);margin-top:10px"><div style="width:58%;height:2px;background:#e8e2d4"></div></div></div>
<svg width="1600" height="900" style="position:absolute;left:0;top:0">${ring}
  <path d="M30,430 L48,450 L30,470" stroke="#ffa23a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M44,430 L62,450 L44,470" stroke="#ffa23a" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".5"/></svg>
<div style="position:absolute;left:650px;width:300px;top:540px;height:36px;border-radius:18px;background:rgba(14,15,20,.72);box-shadow:0 0 18px 10px rgba(14,15,20,.72);z-index:1;"></div>
<div class="mono soft" style="position:absolute;z-index:2;left:0;width:1600px;top:546px;text-align:center;font-size:19px;color:#ff4f45">⚠ 2 steps · stairs at 2</div>
<div class="soft" style="position:absolute;left:44px;bottom:118px"><div class="mono" style="font-size:15px;opacity:.7">Nerve</div>
  <div style="width:240px;height:6px;background:rgba(232,226,212,.18);margin-top:6px"><div style="width:72%;height:6px;background:#e8e2d4"></div></div></div>
<div class="soft" style="position:absolute;left:44px;bottom:66px;display:flex;align-items:center;gap:12px">
  <svg width="34" height="20"><path d="M2,10 Q17,-2 32,10 Q17,22 2,10 Z" stroke="#e8e2d4" stroke-width="2" fill="none"/><circle cx="17" cy="10" r="4" fill="#e8e2d4"/></svg>
  <div style="display:flex;gap:5px">${[1, 1, 0].map((f) => `<div style="width:30px;height:6px;background:${f ? '#e8e2d4' : 'rgba(232,226,212,.18)'}"></div>`).join('')}</div>
  <span class="mono" style="font-size:15px;opacity:.7">Stir</span></div>
<div class="soft" style="position:absolute;left:44px;bottom:36px;display:flex;gap:6px">${[1, 0, 0].map((f) => `<div style="width:13px;height:13px;border:2px solid #ff4f45;background:${f ? '#ff4f45' : 'none'}"></div>`).join('')}<span class="mono" style="font-size:14px;opacity:.6;margin-left:8px">injuries</span></div>
<div style="position:absolute;left:0;width:1600px;bottom:44px;text-align:center" class="soft">
  <svg width="140" height="34">${[0, 1, 2].map((i) => `<path d="M${30 + i * 40},4 L${44 + i * 40},17 L${30 + i * 40},30 L${16 + i * 40},17 Z" fill="${i < 2 ? '#cdb8ff' : 'none'}" stroke="#cdb8ff" stroke-width="2"/>`).join('')}</svg>
  <div class="mono" style="font-size:16px;color:#cdb8ff;margin-top:2px">Steer [Q] · Peek [hold R]</div></div>
<div class="soft" style="position:absolute;right:44px;bottom:40px;text-align:right"><div style="font-size:22px">Hockey stick</div><div class="mono" style="font-size:15px;opacity:.65;margin-top:4px">hold to wind up</div></div>
<div class="soft" style="position:absolute;left:0;width:1600px;top:742px;text-align:center;font-size:20px">[Wren murmurs · left] &nbsp; [stairs creak · behind]</div>
`);
await finish(pipe);
