// 06c: the key-art set, "the stair over the Mere". A domestic staircase rises out of black water, climbs, and curls
// over like a strip of wet paper until its last steps hang upside down under a fragment of house ceiling.
// A sleepwalker in a nightdress comes down it toward the water; Theo's hand holds the Tether that stops her.
// Built on the 06b/07 helpers (pipeline, figure, hand, thread, water). Drawing only.
import { THREE, Pipeline, keyLight, rng, C, stage, mesh, std, glowMat, tex, grain, tideStains, tideLines, figure, theoHand, viewFill, thread, glowSprite, motes, water, orient, RoundedBoxGeometry } from './06b_lib.js';
export { THREE, Pipeline, C, mesh, std, glowMat, tex, figure, theoHand, viewFill, thread, glowSprite, motes, water, orient, rng, keyLight };

// ---- the stair's centre line, in the x/y plane: a straight climb, then a curl over the top ----
const PITCH = 0.62;                       // stair pitch (rad, ~35 degrees)
export function stairCurve({ x0 = -1.2 - 0.5 * 2, y0 = -0.36 * 2, len1 = 6.2 + 0.616 * 2, R = 2.7, turn = Math.PI, len3 = 2.0 } = {}) {
  // returns f(s) -> { p: Vector2, a: tangent angle }, and total length
  const a0 = PITCH, p1 = new THREE.Vector2(x0 + Math.cos(a0) * len1, y0 + Math.sin(a0) * len1);
  const c = new THREE.Vector2(p1.x - Math.sin(a0) * R, p1.y + Math.cos(a0) * R);           // centre of the curl (to the left of travel)
  const L2 = R * turn, total = len1 + L2 + len3;
  const at = (s) => {
    if (s <= len1) return { p: new THREE.Vector2(x0 + Math.cos(a0) * s, y0 + Math.sin(a0) * s), a: a0 };
    if (s <= len1 + L2) { const t = (s - len1) / R, a = a0 + t; return { p: new THREE.Vector2(c.x + Math.sin(a) * R, c.y - Math.cos(a) * R), a }; }
    const e = at(len1 + L2), d = s - len1 - L2; return { p: new THREE.Vector2(e.p.x + Math.cos(e.a) * d, e.p.y + Math.sin(e.a) * d), a: e.a };
  };
  return { at, total, len1, centre: c, R };
}

/**
 * Build the set into an existing stage. opts:
 *  z: depth of the stair plane; mood: 'night' | 'dawn'; steps: count; sleeperStep: which step she stands on;
 *  town: distant lit windows on the far shore; lanterns: drowned lanterns under the water (count).
 */
export function buildMere(st, { z = -6, mood = 'night', sleeperStep = 7, town = false, lanterns = 0, seed = 6, sleeperPose = 'walk', ceiling = false, hideList = [], mirror = false, waterY = 0 } = {}) {
  const { scene, W, H } = st, R = rng(seed);
  const set = new THREE.Group(); set.position.z = z; if (mirror) set.scale.x = -1; scene.add(set);
  const curve = stairCurve();
  // ---- materials ----
  const woodT = tex(256, 256, (g, w, h) => { g.fillStyle = '#4a3226'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(20,10,6,${0.1 + R() * 0.2})`; g.lineWidth = 1 + R() * 2; const y = R() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + R() * 6 - 3, w * 0.6, y + R() * 6 - 3, w, y + R() * 4 - 2); g.stroke(); }
    tideStains(g, w, h, R, { n: 2, col: '20,14,10', yMin: 0.4, yMax: 1, drips: 4, size: 0.6 }); grain(g, w, h, R, 10); });
  const wood = std(0xffffff, { map: woodT, roughness: 0.55 });
  const paint = std(0xd9d2c2, { roughness: 0.6 });                   // painted risers and spindles: chalky cream
  const runnerT = tex(128, 256, (g, w, h) => { g.fillStyle = '#5a2626'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9a7048'; g.lineWidth = 5; g.beginPath(); g.moveTo(10, 0); g.lineTo(10, h); g.moveTo(w - 10, 0); g.lineTo(w - 10, h); g.stroke(); grain(g, w, h, R, 16); });
  const runner = std(0xffffff, { map: runnerT, roughness: 0.95 });
  const under = std(0xbfb6a4, { roughness: 0.8, side: THREE.DoubleSide });   // plaster soffit under the stair
  // ---- steps: each a tread block whose front edge sits on the curve; treads level on the straight, rolling over on the curl ----
  const RISE = 0.36, RUN = 0.5, STEP = Math.hypot(RISE, RUN), WID = 1.7, n = Math.floor(curve.total / STEP);
  const steps = [];
  for (let i = 0; i < n; i++) {
    const s = i * STEP, { p, a } = curve.at(s), ta = a - PITCH;      // tread angle
    const grp = new THREE.Group(); grp.position.set(p.x, p.y, 0); grp.rotation.z = ta; set.add(grp);
    const loose = Math.max(0, i - (n - 7)) / 7;                      // the last steps come apart and drift, like pages off a wet book
    if (loose > 0) { const nx = -Math.sin(a), ny = Math.cos(a), d = loose * loose * 2.2; grp.position.x += nx * d * 0.6 - Math.cos(a) * d * 0.9; grp.position.y += ny * d * 0.6 - Math.sin(a) * d * 0.9;
      grp.position.z += (R() - 0.5) * loose * 1.6; grp.rotation.x += (R() - 0.5) * loose * 1.2; grp.rotation.z += (R() - 0.5) * loose * 0.9; grp.rotation.y += (R() - 0.5) * loose * 0.8; }
    // tread box: extends RUN forward along the tread and RISE down
    mesh(new THREE.BoxGeometry(RUN + 0.06, 0.06, WID + 0.08), wood, RUN / 2 - 0.03, -0.03, 0, 0, 0, 0, grp);
    mesh(new THREE.BoxGeometry(0.04, RISE, WID), paint, -0.0, -RISE / 2 - 0.03, 0, 0, 0, 0, grp);            // riser below the nosing
    mesh(new THREE.BoxGeometry(RUN + 0.02, 0.012, 0.9), runner, RUN / 2, 0.006, 0, 0, 0, 0, grp);
    // banister spindle on the far side (two per step), handrail later
    for (const f of [0.15, 0.4]) mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.95, 8), paint, f * RUN, 0.475, -WID / 2 + 0.08, 0, 0, 0, grp);
    steps.push({ s, p: p.clone(), a, ta, grp });
  }
  // stringers + soffit: a swept strip under the steps so the curl reads as one solid ribbon of house
  const sweep = (off, thick, wid, zc, mat) => {
    const N = 220, pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const s = i / N * ((n - 7) * STEP), { p, a } = curve.at(s); const nx = -Math.sin(a), ny = Math.cos(a);
      for (const [o, dz] of [[off, -wid / 2], [off, wid / 2], [off - thick, wid / 2], [off - thick, -wid / 2]]) pos.push(p.x + nx * o, p.y + ny * o, zc + dz); }
    for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4, c2 = a + 4, d = b + 4; idx.push(a, c2, b, b, c2, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return mesh(g, mat, 0, 0, 0, 0, 0, 0, set);
  };
  sweep(-0.28, 0.12, WID + 0.06, 0, under);                          // soffit
  sweep(0.05, 0.36, 0.07, -WID / 2 - 0.02, wood);                    // far stringer
  sweep(0.05, 0.36, 0.07, WID / 2 + 0.02, wood);                     // near stringer
  sweep(1.02, 0.07, 0.09, -WID / 2 + 0.08, wood);                    // handrail
  // ---- the ceiling fragment the stair ends in, hanging upside down: plaster, cornice, a pendant lamp pointing up ----
  if (ceiling) {
    const e = curve.at(n * STEP - 0.2), cg = new THREE.Group(); cg.position.set(e.p.x, e.p.y, 0); cg.rotation.z = e.a - PITCH; set.add(cg);
    const ceilT = tex(512, 512, (g, w, h) => { g.fillStyle = '#b9b2a2'; g.fillRect(0, 0, w, h); tideStains(g, w, h, R, { n: 6, col: '60,50,36', yMin: 0, yMax: 1, drips: 0, size: 1.4 }); tideLines(g, w, h, R, [0.3, 0.36]); grain(g, w, h, R, 12); });
    mesh(new THREE.BoxGeometry(4.2, 0.22, 4.2), std(0xffffff, { map: ceilT, roughness: 0.9 }), 2.05, -0.14, 0, 0, 0, 0, cg);   // the landing, upside down: from below it reads as a ceiling
    mesh(new THREE.BoxGeometry(4.3, 0.14, 0.14), paint, 2.05, 0.02, 2.1, 0, 0, 0, cg); mesh(new THREE.BoxGeometry(4.3, 0.14, 0.14), paint, 2.05, 0.02, -2.1, 0, 0, 0, cg);
    const pend = new THREE.Group(); pend.position.set(2.2, -0.25, 0.5); pend.rotation.x = Math.PI; cg.add(pend);   // the landing's light fitting, on its underside: in the world it points up
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.1, 6), std(0x222222), 0, 0.55, 0, 0, 0, 0, pend);
    mesh(new THREE.CylinderGeometry(0.16, 0.34, 0.32, 24, 1, true), std(0x7a6a52, { roughness: 0.6, side: THREE.DoubleSide }), 0, 1.2, 0, Math.PI, 0, 0, pend);
    // a door hanging from the slab edge, still in its frame
    const dg = new THREE.Group(); dg.position.set(3.3, 0, -1.2); dg.rotation.y = 0.5; cg.add(dg);   // a bedroom door standing on the landing: hangs head-down
    mesh(new THREE.BoxGeometry(0.1, 2.3, 1.1), std(0x2c3a44, { roughness: 0.5 }), 0, 1.15, 0, 0, 0, 0, dg);
    mesh(new THREE.BoxGeometry(0.16, 2.45, 0.1), paint, 0, 1.2, 0.6, 0, 0, 0, dg); mesh(new THREE.BoxGeometry(0.16, 2.45, 0.1), paint, 0, 1.2, -0.6, 0, 0, 0, dg);
  }
  // ---- the water: black mirror with a teal-black film ----
  const wat = water(scene, W, H, { w: 160, d: 160, y: waterY, z: z - 40, tint: mood === 'dawn' ? 0x5a6068 : 0x4a5a66, film: 0x050a0c, filmOpacity: mood === 'dawn' ? 0.25 : 0.3, hide: hideList });
  // far shore: a low black ridge, and Lowmere's lit windows as pinpricks
  const shore = new THREE.Group(); shore.position.set(0, 0, z - 55); scene.add(shore);
  const ridge = new THREE.Shape(); ridge.moveTo(-90, -1); for (let x = -90; x <= 90; x += 3) ridge.lineTo(x, 1.2 + 1.6 * Math.sin(x * 0.05 + 1) + 0.8 * Math.sin(x * 0.17) + (x > 6 && x < 22 ? 2.2 : 0)); ridge.lineTo(90, -1);
  mesh(new THREE.ShapeGeometry(ridge), new THREE.MeshBasicMaterial({ color: mood === 'dawn' ? C(0x2a2a32) : C(0x05070a) }), 0, 0, 0, 0, 0, 0, shore).userData.noVolShadow = true;
  if (town) for (let i = 0; i < 34; i++) { const x = 8 + R() * 22, y = 0.4 + R() * 1.6 + (x > 14 && x < 20 ? 1.6 : 0); const m = mesh(new THREE.PlaneGeometry(0.12, 0.15), glowMat(R() < 0.8 ? 0xffb070 : 0xcfe3da, 1.0 + R() * 1.5), x, y, 0.2, 0, 0, 0, shore); m.userData.noVolShadow = true; }
  // drowned lanterns: faint warm glows under the surface (Lantern Night, sunk at the gate)
  for (let i = 0; i < lanterns; i++) { const sp = glowSprite(0xffb070, 0.9 + R() * 0.6, 0.35); sp.position.set(-14 + R() * 26, -0.35, z - 6 - R() * 26); scene.add(sp); }
  // ---- the Sleeper: candle white, warm glow, eyes closed, coming down the stair toward the water ----
  const sk = steps[sleeperStep], sl = figure({ h: 1.66, gown: 0xf6e8d0, glow: 0xffd9a0, glowAmt: 0.62, hair: 0x3a2a20, hairLong: true, pose: sleeperPose, arms: 'loose', headTilt: 0.42, seed: 12 });
  const sp = new THREE.Vector3((sk.p.x + RUN * 0.55) * (mirror ? -1 : 1), sk.p.y + 0.0, z + 0.15);
  sl.position.copy(sp); sl.rotation.y = mirror ? Math.PI / 2 - 0.55 : -Math.PI / 2 + 0.55; scene.add(sl);          // faces down the stair (-x) and turned toward the viewer
  const glowL = new THREE.PointLight(0xffd9a0, 4.5, 7, 2); glowL.position.set(sp.x + 0.3, sp.y + 1.2, sp.z + 0.7); scene.add(glowL);
  const halo = glowSprite(0xffd9a0, 3.8, 0.32); halo.position.set(sp.x, sp.y + 1.0, sp.z + 0.05); scene.add(halo);
  // her wrist (the Tether ties on here), in world space
  sl.updateMatrixWorld(true);
  const wrist = sl.localToWorld(new THREE.Vector3(-0.2, 0.83, 0.12));
  return { mirror, set, steps, curve, sleeper: sl, sleeperPos: sp, wrist, water: wat, glowL, halo, STEP, RISE, RUN, z };
}

/** The curl's centre in world space (the moon is hung behind it, so the stair frames it from any camera). */
export function curlCentre(M) { const c = M.curve.centre; return new THREE.Vector3(c.x * (M.mirror ? -1 : 1), c.y, M.z); }

/** Lighting + fog. The key comes from a moon hung behind the curl, along the camera's line through it, so everything is rim-lit.
 *  mood night: cold moon; dawn: low pink-gold sun in the same place. */
export function lightMere(st, M, cam, { mood = 'night', key = 1.0, fogD = 0.03, extraLamps = [], moonOffset = [0, 0, 0], moonSize = 2.6, keyFog = 1 } = {}) {
  const { scene } = st, night = mood !== 'dawn';
  const cc = curlCentre(M).add(new THREE.Vector3(...moonOffset)), toC = cc.clone().sub(cam.position).normalize();
  const moonPos = cc.clone().addScaledVector(toC, 70);
  const mt = tex(512, 512, (g, w, h) => { const r = rng(41); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = w * (0.2 + r() * 0.6), y = h * (0.15 + r() * 0.6), rr = 20 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(150,150,160,${0.12 + r() * 0.16})`); gr.addColorStop(1, 'rgba(150,150,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    const lg = g.createRadialGradient(w * 0.5, h * 0.5, w * 0.3, w * 0.5, h * 0.5, w * 0.5); lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(60,60,70,0.35)'); g.fillStyle = lg; g.fillRect(0, 0, w, h); });
  const moon = new THREE.Mesh(new THREE.CircleGeometry(moonSize * 70 / 40, 96), new THREE.MeshBasicMaterial({ map: mt, color: night ? C(0xdfe8ff, 5) : C(0xffd2b0, 6), toneMapped: false }));
  moon.position.copy(moonPos); moon.lookAt(cam.position); moon.userData.noVolShadow = true; scene.add(moon);
  const dir = toC.clone().negate(); dir.y = Math.min(dir.y, -0.25); dir.normalize();
  const k = keyLight(scene, { dir: dir.toArray(), color: C(night ? 0x9fb4ff : 0xffc8a8), intensity: (night ? 1.1 : 1.6) * key, size: 13, target: new THREE.Vector3(1.5, 3.5, M.z), dist: 30 });
  scene.add(new THREE.HemisphereLight(night ? 0x22305a : 0x8a7a80, night ? 0x040608 : 0x2a2420, night ? 0.1 : 0.55));
  const lamps = [{ pos: M.glowL.position.clone(), color: [1.6, 1.15, 0.65] }, ...extraLamps];
  return { moon, fog: { density: fogD, falloff: 0.22, baseY: 0, noiseAmt: 0.8, noiseScale: 0.2, ambient: night ? [0.003, 0.005, 0.012] : [0.09, 0.07, 0.075], lamps, lampG: 0.35, maxDist: 45, steps: 56,
    key: { cam: k.cam, dir: k.dir, color: (night ? [0.14, 0.19, 0.36] : [1.3, 0.95, 0.75]).map((v) => v * keyFog), g: 0.6 }, box: [[-60, -0.5, M.z - 70], [60, 18, 30]] } };
}

/** Theo's left hand pinching the Tether, placed in camera space. Returns the hand and the thread's start point (world). */
export function tetherHand(cam, { pos = [-0.2, -0.22, -0.42], fwd = [0.35, 0.35, -1], palm = [0.6, -0.6, 0.1], threads = 1, lucid = 2, side = -1, fill = 0.14, teal = 0.5 } = {}) {
  const lh = theoHand({ pose: 'pinch', side, lucid, threads }); lh.position.set(...pos); orient(lh, fwd, palm); cam.add(lh);
  viewFill(cam, 0xffd8b8, fill);
  cam.updateMatrixWorld(true); lh.updateMatrixWorld(true);
  const tipL = new THREE.Vector3(-0.012, 0.11, 0.01);
  // the thread lights the fingers that hold it
  const tl = new THREE.PointLight(0x5fd3d0, teal, 0.35, 2); tl.position.copy(tipL).add(new THREE.Vector3(0, 0.02, 0.03)); lh.add(tl);
  lh.updateMatrixWorld(true);
  return { hand: lh, tip: lh.localToWorld(tipL.clone()) };
}
export { stage };
