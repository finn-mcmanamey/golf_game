// 06c shots: the trailer storyboard panels (t1..t12) and the three screenshot-style marketing frames (s1..s3).
// ?s=<id>. Built on the 06c stair set, the 06b figure/hand/thread helpers and the 07 bedroom and pipeline. Drawing only.
import { THREE, Pipeline, C, mesh, std, glowMat, tex, figure, theoHand, viewFill, thread, glowSprite, motes, water, orient, rng, keyLight, buildMere, lightMere, tetherHand, stage } from './06c_set.js';
import { loadFonts, finish, hud, lullRing, hockeyStick, floorDecal } from './06b_lib.js';
import { buildBedroom, bedroomLights, woodTex, rugTex, wallpaperTex } from './07_lib.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { logoSVG } from './06c_logo.js';
await loadFonts();

const id = new URLSearchParams(location.search).get('s') || 't1';
const st = stage({ fov: 62, bg: [0.004, 0.006, 0.012], env: 0.03 }); const { scene, cam, r, W, H } = st;
const K = W / 1600;                                    // HUD scale: layouts are written for 1600 px wide
const R = rng(99), vm = [];
let fog, look = {};

// ---------------------------------------------------------------- helpers
const sky = (top = [0.0015, 0.002, 0.005], hor = [0.010, 0.016, 0.034]) => { const d = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
  uniforms: { t: { value: new THREE.Vector3(...top) }, h: { value: new THREE.Vector3(...hor) } },
  vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 t; uniform vec3 h; varying vec3 vP; void main(){ float y = normalize(vP).y; gl_FragColor = vec4(mix(h, t, smoothstep(0.0, 0.45, y)), 1.0); }' }));
  d.userData.noVolShadow = true; scene.add(d); return d; };
// Chalk lines (ghost house / peek): fat screen-space lines in chalk blue-white; red for the hazard edge.
function chalk(segs, { col = 0x9fc0f0, k = 1.6, width = 2.2, opacity = 0.9, parent = scene } = {}) {
  const g = new LineSegmentsGeometry(); g.setPositions(segs.flat(2));
  const m = new LineMaterial({ color: C(col, k), linewidth: width * K * 1.6, transparent: true, opacity, toneMapped: false, depthTest: false });
  m.resolution.set(W, H); const l = new LineSegments2(g, m); l.userData.noVolShadow = true; l.renderOrder = 10; parent.add(l); return l;
}
const boxEdges = (x0, y0, z0, x1, y1, z1) => { const p = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], q = p.map(([x, , z]) => [x, y1, z]);
  const e = []; for (let i = 0; i < 4; i++) { e.push([p[i], p[(i + 1) % 4]], [q[i], q[(i + 1) % 4]], [p[i], q[i]]); } return e; };
// The Bottomless Wardrobe (Home 1's nightmare, ch05): a wardrobe with legs too long, its doors a jaw, amber at the edges that hurt.
function wardrobe({ x = 0, y = 0, z = 0, ry = 0, h = 4.2, open = 0.7, amber = 3, lean = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(lean, ry, 0); scene.add(g);
  const wood = std(0xffffff, { map: woodTex(7, [44, 28, 20]), roughness: 0.55 }), dark = std(0x020202, { roughness: 1 }), am = glowMat(0xffa23a, amber);
  const legH = h * 0.42, bh = h - legH, bw = h * 0.36, bd = h * 0.2;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(new THREE.CylinderGeometry(0.03, 0.06, legH, 8), wood, sx * bw * 0.42, legH / 2, sz * bd * 0.35, sz * 0.05, 0, -sx * 0.08, g);
  mesh(new THREE.BoxGeometry(bw, bh, bd), wood, 0, legH + bh / 2, -0.02, 0, 0, 0, g);
  mesh(new THREE.BoxGeometry(bw * 0.92, bh * 0.94, 0.02), dark, 0, legH + bh / 2, bd / 2 + 0.005, 0, 0, 0, g);
  mesh(new THREE.BoxGeometry(bw * 1.12, 0.14, bd * 1.15), wood, 0, h + 0.05, 0, 0, 0, 0, g);
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group(); hinge.position.set(s * bw / 2, legH + bh / 2, bd / 2); hinge.rotation.y = s * open; g.add(hinge);
    mesh(new THREE.BoxGeometry(bw / 2, bh * 0.96, 0.05), wood, -s * bw / 4, 0, 0, 0, 0, 0, hinge);
    mesh(new THREE.BoxGeometry(0.035, bh * 0.94, 0.06), am, -s * (bw / 2 - 0.02), 0, 0.01, 0, 0, 0, hinge);          // the amber edge (the tell)
    for (let k = 0; k < 9; k++) mesh(new THREE.ConeGeometry(0.045, 0.2, 6), am, -s * (bw / 2 + 0.06), -bh * 0.42 + k * bh * 0.105, 0.01, 0, 0, s * Math.PI / 2, hinge);   // teeth
  }
  const mouth = new THREE.PointLight(0xffa23a, 3.5 * amber / 3, 4, 2); mouth.position.set(0, legH + bh / 2, bd / 2 + 0.5); g.add(mouth);
  return { g, mouthPos: new THREE.Vector3(x, y + legH + bh / 2, z) };
}
// Floor tell: chevrons on the treads (the push forecast) toward a red hatched edge.
function chevrons(set, M, fromStep, n, { haz = true } = {}) {
  const s0 = M.steps[fromStep];
  return floorDecal(set, 2.0, 1.8, (g, w, h) => {
    for (let i = 0; i < n; i++) { const y = h * (0.2 + i * 0.27), red = haz && i === n - 1; g.strokeStyle = red ? '#ff4f45' : '#e8e2d4'; g.lineWidth = 16; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(w * 0.3, y); g.lineTo(w * 0.5, y + h * 0.14); g.lineTo(w * 0.7, y); g.stroke(); }
  }, { x: s0.p.x + 0.25, y: s0.p.y + 0.02, z: 0.6, ry: Math.PI / 2, k: 1.6 });
}
function hazardEdge(set, M, a, b) {   // the open near edge of the stair, hatched red, from step a to step b
  for (let i = a; i <= b; i++) { const s = M.steps[i]; const m = mesh(new THREE.BoxGeometry(0.5, 0.025, 0.12), glowMat(0xff4f45, 1.6), s.p.x + 0.25, s.p.y + 0.015, 0.86, 0, 0, 0, set); m.userData.noVolShadow = true; }
}
const look0 = { exposure: 1.35, bloomAmt: 0.05, sat: 0.95, punch: 1.06, vignette: 0.7, grain: 0.03, shadowTint: [0.94, 1.0, 1.08], highTint: [1.06, 1.0, 0.92], lift: 0.0, aoAmt: 0.6 };
const mereNight = (o = {}) => { sky(); const M = buildMere(st, { hideList: vm, ...o }); return M; };
const WCAM = [0.1, 1.45, -1.2], WLOOK = [0.9, 1.5, -6];       // Theo stands on the water beside the stair
const onStair = (M, i, dx = 0.25, eye = 1.45, dz = 0) => { const s = M.steps[i]; return new THREE.Vector3(s.p.x + dx, s.p.y + eye, M.z + dz); };
let html = '', css = '';
const T = (k) => Math.round(k * K);

// ---------------------------------------------------------------- shots
const shots = {
  // 1 · cold open: the Wardrobe's slam lands; ink and water hit the screen edge
  t1() { const M = mereNight({ sleeperStep: 4 }); cam.position.set(...WCAM); cam.lookAt(1.9, 2.1, -5.2);
    wardrobe({ x: 2.6, y: -0.3, z: -4.4, ry: -0.7, h: 3.7, open: 1.1, amber: 4, lean: 0.2 });
    const h = tetherHand(cam, { pos: [-0.24, -0.26, -0.42] }); vm.push(h.hand); const th = thread(scene, h.tip, M.wrist, { sag: 0.1, r: 0.003, widen: 5, halo: 0.2 }); vm.push(th.core, th.glow);
    fog = lightMere(st, M, cam).fog; look = { smear: 0.55, ca: 0.01 };
    html = `<svg width="${W}" height="${H}" style="position:absolute;inset:0"><defs><radialGradient id="ink" cx="0" cy="0.5" r="0.75"><stop offset="0" stop-color="#0a0806" stop-opacity="0.95"/><stop offset="0.55" stop-color="#1a120a" stop-opacity="0.6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
      <rect x="0" y="0" width="${W * 0.45}" height="${H}" fill="url(#ink)"/></svg>`; },
  // 2 · the real floor: her body slides across her own bedroom toward the door
  t2() { const room = buildBedroom(scene, {}); const { fog: f } = bedroomLights(scene, room, { fogDensity: 0.07 });
    const sl = figure({ h: 1.6, gown: 0xf2e8d6, glow: 0xffd9a0, glowAmt: 0.25, pose: 'walk', arms: 'loose', headTilt: 0.5, seed: 4 }); sl.position.set(0.9, 0, 0.6); sl.rotation.set(0, -2.2, 0.16); scene.add(sl);
    cam.position.set(-1.8, 0.45, 1.9); cam.lookAt(1.2, 0.7, 0.2); fog = f; look = { smear: 0.35, exposure: 1.5 };
    floorDecal(scene, 1.4, 0.5, (g, w, h) => { g.strokeStyle = 'rgba(232,226,212,0.6)'; g.lineWidth = 6; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(w * (0.1 + i * 0.16), h * 0.5); g.lineTo(w * (0.18 + i * 0.16), h * 0.5); g.stroke(); } }, { x: 0.2, z: 0.9, ry: -0.5, k: 0.5 }); },
  // 3 · the Tether goes taut: brink orange, fingers white on it
  t3() { const M = mereNight(); cam.position.copy(onStair(M, 3, 0.1, 1.35, -0.25)); cam.lookAt(1.6, 2.6, -5.6);
    const h = tetherHand(cam, { pos: [-0.06, -0.13, -0.24], fwd: [0.5, 0.45, -1], palm: [0.6, -0.6, 0.2], teal: 0 }); vm.push(h.hand);
    const tl = new THREE.PointLight(0xff7a2e, 0.5, 0.35, 2); tl.position.set(-0.05, -0.05, -0.22); cam.add(tl);
    const th = thread(scene, h.tip, M.wrist, { col: 0xff7a2e, sag: 0.0, r: 0.0025, widen: 8, halo: 0.25, wob: 0.0 }); vm.push(th.core, th.glow);
    fog = lightMere(st, M, cam).fog; look = { exposure: 1.3 }; },
  // 4 · the parry: white ring, the tell snuffed, she stops one step from the edge
  t4() { const M = mereNight({ sleeperStep: 4 }); cam.position.set(...WCAM); cam.lookAt(1.8, 2.0, -5.5);
    const wd = wardrobe({ x: 2.9, y: -0.3, z: -4.9, ry: -0.6, h: 3.6, open: 0.2, amber: 0.2 }); hazardEdge(M.set, M, 3, 6);
    const h = tetherHand(cam, { pos: [-0.24, -0.26, -0.42] }); vm.push(h.hand); const th = thread(scene, h.tip, M.wrist, { sag: 0.12, r: 0.003, widen: 5 }); vm.push(th.core, th.glow);
    const stick = hockeyStick(); stick.position.set(0.3, -0.3, -0.62); stick.rotation.set(-0.2, 0.3, -0.5); cam.add(stick); vm.push(stick);
    fog = lightMere(st, M, cam).fog; cam.updateMatrixWorld(true); const sp = wd.mouthPos.clone().project(cam), px = (sp.x + 1) / 2 * W, py = (1 - sp.y) / 2 * H;
    html = `<svg width="${W}" height="${H}" style="position:absolute;inset:0">${lullRing({ cx: W / 2, cy: H / 2, R: T(62), dirDeg: 200, notches: [[200, 'hazard']], timer: 0, parry: [-150, 150], steps: 0 })}
      <circle cx="${px}" cy="${py}" r="${T(150)}" fill="none" stroke="#fff" stroke-width="${T(5)}" opacity="0.85"/></svg>`; },
  // 5 · peek: eyes shut, the dream drains, her real landing appears in chalk
  t5() { const M = mereNight({ sleeperStep: 4 }); cam.position.set(...WCAM); cam.lookAt(...WLOOK);
    const sp = M.sleeperPos, y = sp.y;
    chalk([...boxEdges(sp.x - 2.4, y, M.z - 1.6, sp.x + 1.6, y + 5.2, M.z + 1.6)]);
    const stairs = [], xa = sp.x - 0.65, xb = sp.x + 0.65, z0 = M.z + 0.9;   // her REAL stairs drop away exactly where the dream shows open water
    for (let k = 0; k < 7; k++) { const z = z0 + k * 0.5, yy = y - k * 0.36; for (const x of [xa, xb]) stairs.push([[x, yy, z], [x, yy - 0.36, z]], [[x, yy - 0.36, z], [x, yy - 0.36, z + 0.5]]); stairs.push([[xa, yy - 0.36, z], [xb, yy - 0.36, z]]); }
    stairs.push([[xa - 0.1, y + 0.9, z0], [xa - 0.1, y - 1.6, z0 + 3.5]]);   // handrail
    chalk(stairs, { width: 2.6 }); chalk([[[xa, y, z0], [xb, y, z0]]], { col: 0xff4f45, k: 6, width: 6 });
    chalk([[[sp.x - 2.4, y + 1.0, M.z - 1.6], [sp.x - 0.9, y + 1.0, M.z - 1.6]], [[sp.x - 0.9, y + 1.0, M.z + 0.4], [sp.x - 0.9, y, M.z + 0.4]], [[sp.x - 0.9, y + 1.0, M.z + 0.4], [sp.x - 3.4, y - 1.5, M.z + 0.4]]], { width: 2 });   // banister
    chalk([[[sp.x + 1.6, y, M.z - 0.5], [sp.x + 1.6, y + 4.0, M.z - 0.5]], [[sp.x + 1.6, y + 4.0, M.z - 0.5], [sp.x + 1.6, y + 4.0, M.z + 0.6]], [[sp.x + 1.6, y + 4.0, M.z + 0.6], [sp.x + 1.6, y, M.z + 0.6]]]);   // a door
    fog = lightMere(st, M, cam).fog; look = { sat: 0.3, exposure: 1.05 };
    html = `<svg width="${W}" height="${H}" style="position:absolute;inset:0"><defs><filter id="b"><feGaussianBlur stdDeviation="${T(40)}"/></filter><mask id="m"><rect width="${W}" height="${H}" fill="#fff"/><ellipse cx="${W / 2}" cy="${H / 2}" rx="${W * 0.56}" ry="${H * 0.3}" fill="#000" filter="url(#b)"/></mask></defs>
      <rect width="${W}" height="${H}" fill="#020203" mask="url(#m)"/></svg>`; },
  // 6 · the dream is her house: the real bedroom at 3 a.m., the Mere on the floorboards, the body standing in it
  t6() { const room = buildBedroom(scene, {}); const { fog: f } = bedroomLights(scene, room, { fogDensity: 0.09 });
    water(scene, W, H, { w: 5.2, d: 4.8, y: 0.03, tint: 0x3a4a52, film: 0x050a0c, filmOpacity: 0.35 });
    const sl = figure({ h: 1.6, gown: 0xf2e8d6, glow: 0xffd9a0, glowAmt: 0.45, pose: 'walk', arms: 'loose', headTilt: 0.45, seed: 4 }); sl.position.set(0.6, 0.0, 0.2); sl.rotation.y = 2.6; scene.add(sl);
    const gl = new THREE.PointLight(0xffd9a0, 1.4, 3, 2); gl.position.set(0.6, 1.2, 0.6); scene.add(gl);
    cam.position.set(-0.6, 1.25, 2.2); cam.lookAt(0.5, 1.0, -1.0); fog = f; look = { exposure: 1.55 }; },
  // 7 · the dread, wide: the stair over the Mere, no music
  t7() { const M = mereNight({ town: true }); cam.position.set(-3.5, 1.3, 9); cam.lookAt(0.4, 4.0, -6); fog = lightMere(st, M, cam, { moonSize: 3.6 }).fog; },
  // 8 · the sting: the Wardrobe stands up out of the water, taller than the stair
  t8() { const M = mereNight(); cam.position.set(-1.6, 0.6, 3.5); cam.lookAt(-0.9, 4.2, -6);
    wardrobe({ x: -2.6, y: -1.4, z: -3.6, ry: 0.1, h: 8.5, open: 1.15, amber: 4 });
    fog = lightMere(st, M, cam, { moonSize: 2.4, moonOffset: [2.5, 2.5, 0] }).fog; look = { exposure: 1.25 }; },
  // 9 · prepare by day: frosted hands drag the rug into her path
  t9() { const room = buildBedroom(scene, {}); room.lamp.light.intensity = 0.2;
    const k = keyLight(scene, { dir: [0.5, -0.55, 0.65], color: C(0xffe2b8), intensity: 4.5, size: 6, target: new THREE.Vector3(0, 0.3, 0), dist: 9 });
    scene.add(new THREE.HemisphereLight(0xdfe6f0, 0x6a5040, 1.1)); room.moonDisc.visible = false;
    cam.position.set(1.4, 1.15, 1.9); cam.lookAt(-0.4, 0.1, 0.6);
    const rug = room.meshes.find((m) => m.geometry.parameters && m.geometry.parameters.width === 1.9); rug.position.set(0.05, 0.006, 1.15); rug.rotation.z = 0.25;   // dragged, skewed
    for (const [sx, pz] of [[0.95, 1.2], [0.55, 1.85]]) { const hnd = theoHand({ pose: 'grip', side: 1, frost: true }); hnd.position.set(sx, 0.07, pz); orient(hnd, [-1, -0.15, 0.1], [0, -1, 0]); hnd.scale.setScalar(1.25); scene.add(hnd); }
    fog = { density: 0.05, falloff: 0.3, ambient: [0.05, 0.045, 0.035], lamps: [], key: { cam: k.cam, dir: k.dir, color: [4, 3.4, 2.6], g: 0.5 }, box: [[-2.6, 0, -2.4], [2.6, 2.7, 2.4]], maxDist: 10 };
    look = { exposure: 1.7, sat: 1.0 };
    html = `<div class="disp" style="position:absolute;left:0;right:0;bottom:${T(80)}px;text-align:center;font-size:${T(64)}px;color:#fff6e8;text-shadow:0 0 ${T(20)}px rgba(0,0,0,.6)">Prepare by day</div>`; },
  // 10 · lock the door: a key turned by a hand you can see through; dusk
  t10() { const wall = std(0xffffff, { map: wallpaperTex(5, '#7d7a68', '#5d5a4a', [2, 1.5]), roughness: 0.9 }); mesh(new THREE.PlaneGeometry(6, 3), wall, 0, 1.5, -0.6);
    const door = std(0xffffff, { map: woodTex(3, [70, 46, 30]), roughness: 0.5 }); mesh(new THREE.BoxGeometry(0.95, 2.1, 0.05), door, 0.2, 1.05, -0.55);
    for (const [x, y, w, h] of [[0.2, 1.55, 0.65, 0.7], [0.2, 0.6, 0.65, 0.7]]) mesh(new THREE.BoxGeometry(w, h, 0.02), std(0xffffff, { map: woodTex(4, [60, 40, 26]), roughness: 0.5 }), x, y, -0.515);
    const brass = std(0xc8a050, { metalness: 0.9, roughness: 0.3 }); mesh(new THREE.BoxGeometry(0.06, 0.16, 0.012), brass, -0.15, 1.0, -0.52); mesh(new THREE.SphereGeometry(0.035, 16, 12), brass, -0.15, 1.08, -0.49);
    const key = new THREE.Group(); key.position.set(-0.15, 0.97, -0.5); key.rotation.z = 0.9; scene.add(key);
    mesh(new THREE.BoxGeometry(0.012, 0.012, 0.07), brass, 0, 0, 0.03, 0, 0, 0, key); mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 20), brass, 0, 0, 0.08, 0, Math.PI / 2, 0, key);
    const k = keyLight(scene, { dir: [-0.7, -0.25, -0.6], color: C(0xffa878), intensity: 2.2, size: 3, target: new THREE.Vector3(0, 1, -0.5), dist: 6 }); scene.add(new THREE.HemisphereLight(0x8a9ab8, 0x3a2a20, 0.5));
    cam.position.set(-0.05, 1.1, 0.25); cam.lookAt(-0.15, 0.98, -0.5);
    const hnd = theoHand({ pose: 'pinch', side: 1, frost: true }); hnd.position.set(-0.11, -0.1, -0.5); orient(hnd, [-0.6, 0.3, -0.6], [0.2, -0.2, -1]); hnd.scale.setScalar(1.2); cam.add(hnd);
    fog = { density: 0.02, falloff: 0.3, ambient: [0.03, 0.025, 0.03], lamps: [], key: { cam: k.cam, dir: k.dir, color: [1.4, 0.9, 0.6], g: 0.5 }, box: [[-3, 0, -1], [3, 3, 1]], maxDist: 4 };
    look = { exposure: 1.15, vignette: 0.8 };
    html = `<div class="disp" style="position:absolute;left:0;right:0;bottom:${T(80)}px;text-align:center;font-size:${T(64)}px;color:#fff6e8;text-shadow:0 0 ${T(20)}px rgba(0,0,0,.7)">Keep them asleep till morning</div>`; },
  // 11 · the heart: dawn; the water has drained to its tide lines; she sleeps on a rug, the thread gold and slack
  t11() { return restScene(false); },
  // 12 · title
  t12() { const M = mereNight(); cam.position.set(-3.2, 1.0, 9.5); cam.lookAt(1.2, 4.0, -6); fog = lightMere(st, M, cam, { moonSize: 3.6 }).fog; look = { exposure: 1.05, vignette: 0.85 };
        const L = logoSVG({ shadow: 0.85, padX: 30, padY: 40, threadW: 34 });
    html = `<div style="position:absolute;left:${T(90)}px;top:${T(300)}px;width:${T(620)}px">${L.svg.replace('<svg ', '<svg style="display:block;width:100%;height:auto" ')}</div>
      <div class="mono soft" style="position:absolute;left:${T(122)}px;top:${T(470)}px;font-size:${T(26)}px;letter-spacing:.14em;color:#e8e2d4">Wishlist on Steam</div>
      <div class="mono" style="position:absolute;left:${T(122)}px;top:${T(512)}px;font-size:${T(18)}px;letter-spacing:.14em;color:#b8c8e0;opacity:.8">Windows · Coming 2029</div>`; },

  // ---- screenshot-style marketing frames (1600x900) ----
  // S1 · every hit moves her: the Wardrobe winds up; the forecast says one step, and the step is the drop
  s1() { const M = mereNight({ sleeperStep: 4 }); cam.position.set(...WCAM); cam.lookAt(...WLOOK);
    wardrobe({ x: 2.9, y: -0.3, z: -4.3, ry: -0.75, h: 4.1, open: 0.85, amber: 3.2, lean: 0.06 }); hazardEdge(M.set, M, 3, 6);
    floorDecal(M.set, 0.9, 0.9, (g, w, h) => { g.lineWidth = 14; g.lineJoin = 'round'; [['#e8e2d4', 0.3], ['#ff4f45', 0.62]].forEach(([c, y]) => { g.strokeStyle = c; g.beginPath(); g.moveTo(w * 0.2, h * y); g.lineTo(w * 0.5, h * (y + 0.2)); g.lineTo(w * 0.8, h * y); g.stroke(); }); },
      { x: M.steps[4].p.x + 0.27, y: M.steps[4].p.y + 0.03, z: 0.45, ry: 0, k: 1.8 });
    const h = tetherHand(cam, { pos: [-0.24, -0.25, -0.42] }); vm.push(h.hand); const th = thread(scene, h.tip, M.wrist, { sag: 0.15, r: 0.003, widen: 5 }); vm.push(th.core, th.glow);
    const stick = hockeyStick(); stick.position.set(0.3, -0.3, -0.62); stick.rotation.set(-0.2, 0.3, -0.5); cam.add(stick); vm.push(stick);
    fog = lightMere(st, M, cam).fog;
    html = `<svg width="${W}" height="${H}" style="position:absolute;inset:0">${lullRing({ cx: W / 2, cy: H / 2, R: T(62), dirDeg: 160, notches: [[160, 'hazard'], [20, 'wall']], timer: 0.72, steps: 1 })}</svg>
      <div class="mono soft" style="position:absolute;left:${W / 2 + T(90)}px;top:${H / 2 - T(16)}px;font-size:${T(20)}px;color:#ff4f45;background:rgba(14,15,20,.7);padding:${T(4)}px ${T(12)}px;border-radius:${T(16)}px">1 step · water at 1</div>
      <div class="disp soft" style="position:absolute;left:${T(48)}px;top:${T(40)}px;font-size:${T(30)}px">The Unsent</div><div class="mono soft" style="position:absolute;left:${T(50)}px;top:${T(82)}px;font-size:${T(18)}px;opacity:.8">Night 2 · 03:10</div>`; },
  // S2 · two layers: eyes shut, her real landing drawn in chalk around the same body
  s2() { shots.t5(); html += `<div class="mono soft" style="position:absolute;left:${T(48)}px;bottom:${T(150)}px;font-size:${T(18)}px;color:#b8c8e0">Eyes shut · the real house</div>`; },
  // S3 · the rest: dawn, gold thread
  s3() { return restScene(true); },
};

function restScene(screen) {
  sky([0.05, 0.05, 0.08], [0.55, 0.36, 0.34]);
  const M = buildMere(st, { mood: 'dawn', hideList: vm, sleeperStep: 2, waterY: -0.55 }); M.sleeper.visible = false; M.halo.visible = false; M.glowL.intensity = 0;

  const rugM = std(0xffffff, { map: rugTex(), roughness: 1 }); const rug = mesh(new THREE.BoxGeometry(1.5, 0.05, 2.2), rugM, -2.6, -0.5, -4.6, 0, 1.87, 0);
  const sl = figure({ h: 1.6, gown: 0xf6e8d0, glow: 0xffd9a0, glowAmt: 0.4, pose: 'lie', arms: 'hang', headTilt: 0.1, seed: 12 }); sl.position.set(-1.84, -0.48, -4.84); sl.rotation.y = 1.87; scene.add(sl);
  floorDecal(scene, 2.8, 3.2, (g, w, h) => { g.strokeStyle = '#ffc46b'; g.lineWidth = 10; g.setLineDash([4, 22]); g.lineCap = 'round'; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.45, h * 0.45, 0, 0, 7); g.stroke(); }, { x: -2.6, y: -0.47, z: -4.6, ry: 1.87, k: 1.2 });
  if (screen) { cam.position.set(-0.9, 1.6, 0.6); cam.lookAt(-1.2, 0.8, -6); } else { cam.position.set(-0.4, 1.1, -0.9); cam.lookAt(-2.5, -0.4, -4.2); }
  const h = tetherHand(cam, { pos: screen ? [-0.27, -0.27, -0.46] : [-0.2, -0.24, -0.42], threads: 2, teal: 0 }); vm.push(h.hand);
  const wr = sl.localToWorld(new THREE.Vector3(0.2, 0.83, 0.12)); sl.updateMatrixWorld(true);
  const th = thread(scene, h.tip, sl.children[0].localToWorld(new THREE.Vector3(0.2, 0.8, 0.05)), { col: 0xffc46b, sag: 0.55, r: 0.003, widen: 4, halo: 0.2, k: 2.6 }); vm.push(th.core, th.glow);
  const gl = new THREE.PointLight(0xffd9a0, 2.4, 4, 2); gl.position.set(-2.4, 0.3, -3.6); scene.add(gl);
  fog = lightMere(st, M, cam, { mood: 'dawn', moonSize: 2.2, moonOffset: [-6, -3.4, -10], fogD: 0.03 }).fog;
  look = { exposure: 1.15, sat: 1.0, highTint: [1.08, 1.0, 0.92] };
  if (screen) html = `<div class="whisper soft" style="position:absolute;left:0;right:0;bottom:${T(46)}px;text-align:center;font-size:${T(38)}px;color:#f6efe2">“You’re the lantern.”</div>`;
  else html = `<div class="soft" style="position:absolute;left:0;right:0;bottom:${T(50)}px;text-align:center;font-size:${T(30)}px;font-family:'Instrument Sans'">YOUNG WREN: You’re the lantern.</div>`;
}

shots[id]();
if (!/t2|t6|t9|t10/.test(id)) motes(scene, { n: 300, min: [-6, 0.2, -12], max: [8, 9, 2], col: [0.75, 0.85, 1.0], size: 0.02, opacity: 0.4 });
if (html) hud(html, css);
const pipe = new Pipeline(r, scene, cam, W, H, fog, { ...look0, ...look });
await finish(pipe, 7);
