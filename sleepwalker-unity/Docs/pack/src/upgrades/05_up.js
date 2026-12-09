// SLEEPWALKER v1.2 image pass for chapter 05 hero and boss renders: the shared frame pipeline (volumetric fog, AO, AgX grade)
// in place of the old bloom chain, a textured room shell, the sculpted ghost Sleeper, and a sculpted Wardrobe creature.
// Drawing only. Creature content (silhouette, wrong property, tell colours) is unchanged from chapter 05.
import { THREE, Pipeline, stage, glowSprite, RoundedBoxGeometry, keyLight, theoHand, orient, motes as pointMotes } from './06b_lib.js';
import { human, ghostMat, wallpaper, boards, woodGrain, quilt, Shape, sculpt, figureMat, shaft, noise3, V, rng } from './up_lib.js';
export { pointMotes, human, ghostMat, wallpaper, boards, woodGrain, quilt, Shape, sculpt, figureMat, shaft, glowSprite, RoundedBoxGeometry, keyLight, V };

export function setup(o = {}) {
  const st = stage({ fov: o.fov ?? 62, bg: [0.02, 0.02, 0.03], env: o.env ?? 0.03 });
  const { r, scene: s, cam: c, W, H } = st;
  s.background = new THREE.Color(o.bg ?? 0x07080d); s.fog = new THREE.FogExp2(o.fog ?? 0x07080d, (o.fogD ?? 0.08) * 0.6);
  c.near = 0.03; c.updateProjectionMatrix();
  return { r, s, c, W, H, exposure: o.exposure ?? 1.0 };
}
// fog: optional { density, ambient, lamps:[{pos,color}], key } ; look overrides go to the AgX grade
export function finish(ctx, o = {}) {
  const { r, s, c, W, H } = ctx;
  const fog = { density: o.fogDensity ?? 0.05, falloff: 0.0, baseY: 0, noiseAmt: 0.6, noiseScale: 0.7, ambient: o.ambient ?? [0.008, 0.008, 0.014], lamps: o.lamps ?? [], lampG: 0.35, maxDist: 25, steps: 56,
    box: o.box ?? [[-8, -0.5, -10], [8, 5, 8]], ...(o.key ? { key: o.key } : {}) };
  const pipe = new Pipeline(r, s, c, W, H, fog, { exposure: (ctx.exposure ?? 1) * (o.expK ?? 1.15), bloomAmt: o.bloomAmt ?? 0.06, sat: o.sat ?? 1.04, punch: 1.08, vignette: o.vig ?? 0.8, grain: 0.03,
    shadowTint: o.shadowTint ?? [0.95, 0.97, 1.08], highTint: o.highTint ?? [1.06, 1.0, 0.92], lift: 0.006, aoAmt: 0.7, ca: 0.002 });
  pipe.time = 7; pipe.render(); requestAnimationFrame(() => { window.__done = true; });
}

// A room shell with aged wallpaper, real boards, skirting and a picture rail.
export function room(s, o = {}) {
  const w = o.w ?? 5, d = o.d ?? 6, h = o.h ?? 2.6;
  const wp = o.wallTex ?? wallpaper({ seed: o.seed ?? 3, base: o.base ?? '#2b3a3a', ink: o.ink ?? '#4d6058', motif: o.motif ?? 'sprig', damp: o.damp ?? 0.8, repeat: [w / 2.4, h / 2.6] });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshPhysicalMaterial({ map: boards({ seed: 4, base: o.boardCol ?? [92, 62, 40], n: 8, repeat: [w / 2.2, d / 2.2] }), roughness: 0.6, clearcoat: 0.2, clearcoatRoughness: 0.5 }));
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; s.add(fl);
  const wm = new THREE.MeshStandardMaterial({ map: wp, roughness: 0.92 });
  const trim = new THREE.MeshPhysicalMaterial({ color: o.trim ?? 0x2a1c14, roughness: 0.45, clearcoat: 0.3 });
  for (const [x, z, ry, len] of [[0, -d / 2, 0, w], [0, d / 2, Math.PI, w], [-w / 2, 0, Math.PI / 2, d], [w / 2, 0, -Math.PI / 2, d]]) {
    const pg = new THREE.PlaneGeometry(len, h);
    // opt-in: tile the paper by wall length so long corridor walls are not stretched
    if (o.tileByLen) { const uv = pg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, uv.getX(k) * len / w); }
    const m = new THREE.Mesh(pg, wm); m.position.set(x, h / 2, z); m.rotation.y = ry; m.receiveShadow = true; s.add(m);
    const sk = new THREE.Mesh(new RoundedBoxGeometry(len, 0.16, 0.035, 2, 0.01), trim); sk.position.set(x, 0.08, z); sk.rotation.y = ry; sk.translateZ(0.017); s.add(sk);
    const pr = new THREE.Mesh(new RoundedBoxGeometry(len, 0.04, 0.025, 2, 0.008), trim); pr.position.set(x, h - 0.32, z); pr.rotation.y = ry; pr.translateZ(0.012); s.add(pr);
  }
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 1 })); ce.rotation.x = Math.PI / 2; ce.position.y = h; s.add(ce);
  return { w, d, h };
}

// The real body drawn faint on the dream floor: sculpted, asleep on her side, candle core with a chalk rim.
export function ghostSleeper(s, x, y, z, ry = 0, o = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; s.add(g);
  const b = human({ h: o.h ?? 1.45, build: o.build ?? 'child', outfit: 'gown', pose: 'lie', hair: 'long', seed: o.seed ?? 7, res: 100, headRes: 64,
    mat: ghostMat({ col: [1.3, 1.0, 0.68], rim: [1.0, 1.1, 1.35], core: 0.1, rimK: 1.2 }) });
  // the old stand-in lay along z with the head at -z: match it
  b.rotation.y = Math.PI / 2; b.position.set(0.05, 0.0, 0.1); g.add(b);
  b.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.userData.noVolShadow = true; } });
  const pl = new THREE.PointLight(0xffc890, 0.8, 2.2, 1.6); pl.position.set(0, 0.5, 0); g.add(pl);
  const sp = glowSprite(0xffd9a0, 1.6, 0.18); sp.position.set(0, 0.2, 0.1); g.add(sp);
  return g;
}

// A teddy bear sculpted from smooth-merged spheres (worn plush, button eyes, stitched muzzle).
export function teddy(o = {}) {
  const S = new Shape(), F = 1, D = 2, k = 0.03;
  S.ell(V(0, 0.15, 0), 0.13, 0.15, 0.11, { id: F, k });
  S.ell(V(0, 0.36, 0.01), 0.105, 0.095, 0.095, { id: F, k });
  S.ell(V(0, 0.34, 0.085), 0.045, 0.035, 0.035, { id: D, k: 0.015 });
  for (const sx of [-1, 1]) { S.ell(V(sx * 0.075, 0.44, -0.0), 0.04, 0.04, 0.022, { id: F, k: 0.015 });
    S.cone(V(sx * 0.09, 0.26, 0.02), V(sx * 0.16, 0.13, 0.08), 0.045, 0.04, { id: F, k });
    S.cone(V(sx * 0.07, 0.06, 0.03), V(sx * 0.09, 0.03, 0.15), 0.055, 0.05, { id: F, k }); }
  const fur = (x, y, z) => 0.003 * noise3(x * 80, y * 80, z * 80);
  for (const p of S.parts) if (p.id === F) p.disp = fur;
  const geo = sculpt(S, { res: 84, palette: { [F]: [0.16, 0.09, 0.05, 0], [D]: [0.42, 0.3, 0.2, 0] } });
  const g = new THREE.Group(), m = new THREE.Mesh(geo, figureMat({ rough: 0.95, sheen: 1.0 })); m.castShadow = m.receiveShadow = true; g.add(m);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.15 })); e.position.set(sx * 0.035, 0.385, 0.088); g.add(e); }
  return g;
}

// The Wardrobe (chapter 05): a real panelled wardrobe with insect-jointed legs, a row of teeth on each door edge,
// eyes in the gap and a dark tongue of coats. o: lift, open, eye, lean, inner (same meaning as the old builder);
// opt-in eyeCol / innerCol (image pass 2: amber tell, canon ruling 12; the defaults keep the v1.2 magenta so older scenes render unchanged)
export function wardrobeCreature(o = {}) {
  const g = new THREE.Group(), lift = o.lift ?? 0.45, W = 1.1, Hh = 2.1, D = 0.6, ang = o.open ?? 0.28;
  const wt = woodGrain({ seed: 7, base: o.woodBase ?? [74, 46, 30], dark: 0.35 });
  const wood = new THREE.MeshPhysicalMaterial({ map: wt, roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.35 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xb08a40, metalness: 1, roughness: 0.3 });
  const ivory = new THREE.MeshPhysicalMaterial({ color: 0xe8e0cc, roughness: 0.32, clearcoat: 0.6 });
  const body = new THREE.Group(); body.position.y = lift; body.rotation.x = o.lean ?? 0; g.add(body);
  const add = (geo, m, x, y, z, p = body) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
  // carcass, plinth and a stacked cornice
  add(new RoundedBoxGeometry(0.05, Hh, D, 2, 0.012), wood, -W / 2 + 0.025, Hh / 2, -0.03); add(new RoundedBoxGeometry(0.05, Hh, D, 2, 0.012), wood, W / 2 - 0.025, Hh / 2, -0.03);
  add(new THREE.BoxGeometry(W, Hh, 0.03), new THREE.MeshStandardMaterial({ color: 0x0a0506, roughness: 1 }), 0, Hh / 2, -0.32);
  add(new RoundedBoxGeometry(W, 0.08, D, 2, 0.02), wood, 0, 0.04, -0.03);
  let cy = Hh; for (const [t, ov] of [[0.05, 0.03], [0.04, 0.055], [0.05, 0.08]]) { add(new RoundedBoxGeometry(W + ov * 2, t, D + ov * 2, 2, 0.012), wood, 0, cy + t / 2, -0.03); cy += t; }
  // the gap: deep magenta dark, coats hanging like a throat, eyes
  add(new THREE.PlaneGeometry(W - 0.1, Hh - 0.12), new THREE.MeshBasicMaterial({ color: new THREE.Color(o.innerCol ?? 0x50082e).multiplyScalar(o.inner ?? 1.0), toneMapped: false }), 0, Hh / 2, -0.3);
  const coat = new THREE.MeshStandardMaterial({ color: 0x1a1218, roughness: 1 });
  for (let i = 0; i < 4; i++) { const cg = new THREE.CylinderGeometry(0.06, 0.17, 1.0, 14, 6, true); const p = cg.attributes.position; for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), p.getX(k)), yy = p.getY(k); const f = 1 + 0.12 * Math.sin(a * 7 + i) * (0.5 - yy); p.setX(k, p.getX(k) * f); p.setZ(k, p.getZ(k) * f); } cg.computeVertexNormals();
    add(cg, coat, -0.36 + i * 0.24, Hh - 0.68, -0.12); }
  for (const sx of [-1, 1]) { const e = add(new THREE.SphereGeometry(0.07, 18, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(o.eyeCol ?? 0xff2a8a).multiplyScalar(o.eye ?? 5), toneMapped: false }), sx * 0.15, 1.62, 0.2); e.scale.set(1, 0.42, 0.4);
    const sp = glowSprite(o.eyeCol ?? 0xff2a8a, 0.5, 0.5); sp.position.set(sx * 0.15, 1.62, 0.26); body.add(sp); }
  // doors: frame and two raised panels, brass knob, a row of ivory teeth along the striking edge
  for (const sd of [-1, 1]) {
    const hinge = new THREE.Group(); hinge.position.set(sd * (W / 2 - 0.01), 0, 0.27); hinge.rotation.y = sd * ang; body.add(hinge);
    const cx = -sd * 0.265;
    add(new RoundedBoxGeometry(0.53, 1.98, 0.035, 2, 0.008), wood, cx, 1.05, 0, hinge);
    for (const [py, ph] of [[1.5, 0.72], [0.62, 0.8]]) { add(new RoundedBoxGeometry(0.4, ph, 0.03, 3, 0.012), wood, cx, py, 0.02, hinge); add(new RoundedBoxGeometry(0.3, ph - 0.1, 0.03, 3, 0.012), wood, cx, py, 0.03, hinge); }
    add(new THREE.SphereGeometry(0.025, 12, 10), brass, -sd * 0.46, 1.05, 0.04, hinge);
    for (let i = 0; i < 11; i++) { const t = add(new THREE.ConeGeometry(0.032, 0.1 + (i % 3) * 0.035, 10), ivory, -sd * 0.535, 0.3 + i * 0.145, 0, hinge); t.rotation.z = sd * Math.PI / 2; t.rotation.x = (i % 2 ? 0.15 : -0.1); }
  }
  // insect legs: tapered, jointed twice, a turned foot
  const legM = new THREE.MeshPhysicalMaterial({ map: woodGrain({ seed: 9, base: [36, 22, 14], dark: 0.4 }), roughness: 0.35, clearcoat: 0.5 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const bx = sx * 0.45, bz = sz * 0.22;
    const pts = [V(bx, lift + 0.1, bz), V(bx + sx * 0.35, lift + 0.42, bz + sz * 0.2), V(bx + sx * 0.55, lift * 0.42, bz + sz * 0.35), V(bx + sx * 0.6, 0.02, bz + sz * 0.4)];
    const c = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.2), tg = new THREE.TubeGeometry(c, 60, 1, 10), p = tg.attributes.position;
    for (let i = 0; i <= 60; i++) { const t = i / 60, ctr = c.getPointAt(t), rad = 0.034 * (1 - t * 0.6) + 0.016 * Math.exp(-((t - 0.36) ** 2) / 0.002) + 0.012 * Math.exp(-((t - 0.72) ** 2) / 0.002);
      for (let j = 0; j <= 10; j++) { const k = i * 11 + j; const v = V(p.getX(k), p.getY(k), p.getZ(k)).sub(ctr).normalize().multiplyScalar(rad).add(ctr); p.setXYZ(k, v.x, v.y, v.z); } }
    tg.computeVertexNormals(); add(tg, legM, 0, 0, 0, g);
    const ft = add(new THREE.SphereGeometry(0.03, 12, 10), legM, pts[3].x, 0.02, pts[3].z, g); ft.scale.y = 0.6;
  }
  return g;
}

// Theo's right hand (the shared viewmodel hand from 06b) closed round the desk-lamp blade, parented to the camera.
export function arm(c, o = {}) {
  const g = new THREE.Group(); c.add(g); g.position.set((o.x ?? 0.32) * 1.05, (o.y ?? -0.34) + 0.02, -0.66); g.rotation.set(o.rx ?? 0.25, o.ry ?? 0.25, o.rz ?? -0.2);
  const lamp = new THREE.Group(); lamp.position.set(0, 0.0, -0.02); lamp.rotation.x = -0.15; g.add(lamp);
  const metal = new THREE.MeshStandardMaterial({ color: 0x2a2a30, metalness: 0.85, roughness: 0.35 });
  const add = (geo, m, x, y, z, p) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); p.add(q); return q; };
  add(new THREE.CylinderGeometry(0.016, 0.016, 0.2, 14), metal, 0, -0.01, 0, lamp);
  add(new THREE.TorusGeometry(0.02, 0.005, 8, 18), new THREE.MeshStandardMaterial({ color: 0xb8913f, metalness: 1, roughness: 0.3 }), 0, 0.09, 0, lamp).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.03, 0.07, 0.09, 28, 1, true), new THREE.MeshPhysicalMaterial({ color: 0x2b4a3a, metalness: 0.6, roughness: 0.35, clearcoat: 0.6, side: THREE.DoubleSide }), 0, 0.13, 0, lamp);
  add(new THREE.SphereGeometry(0.033, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff0c8).multiplyScalar(5), toneMapped: false }), 0, 0.15, 0, lamp);
  const bl = o.blade ?? 0.75;
  add(new THREE.BoxGeometry(0.035, bl, 0.01), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe6b0).multiplyScalar(o.bk ?? 1.5), toneMapped: false }), 0, 0.16 + bl / 2, 0, lamp);
  const halo = glowSprite(0xffc070, 0.35, 0.25); halo.scale.set(0.16, bl + 0.1, 1); halo.position.set(0, 0.16 + bl / 2, 0); lamp.add(halo);
  const pl = new THREE.PointLight(0xffd8a0, o.li ?? 0.5, 2.5, 2); pl.position.set(0, 0.4, 0); lamp.add(pl);
  // the fist: fingers wrap the shaft (hand X axis along the rod), palm toward the rod, sleeve running back to the camera
  const h = theoHand({ pose: 'grip', side: 1, lucid: 2 }); orient(h, [-0.3, 0.45, -1], [-1, 0, -0.1]); h.position.set(0.045, -0.075, 0.035); lamp.add(h);
  h.traverse((q) => { if (q.isMesh) q.castShadow = false; });
  return g;
}
