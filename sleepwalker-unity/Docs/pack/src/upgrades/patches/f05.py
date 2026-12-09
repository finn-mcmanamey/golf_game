p = '/home/user/render/scenes/05_boss_final_notice.html'
s = open('/home/user/render/before/src/05_boss_final_notice.html').read()
def rep(a, b):
    global s
    assert a in s, a[:90]
    s = s.replace(a, b, 1)
def between(a, b, new):
    global s
    i = s.index(a); j = s.index(b, i); s = s[:i] + new + s[j:]
rep("import * as L from './05_lib.js'; import * as F from './05_fp.js';", "import * as L from './05_lib.js'; import * as F from './05_fp.js'; import * as U from './05_up.js';")
rep("const ctx = L.setup({", "const ctx = U.setup({")
rep("F.room(s, { w: 9, d: 13, h: 7.5, wall: L.wallpaperTex('#2a1e1c', '#3a2824') });", "U.room(s, { w: 9, d: 13, h: 7.5, base: '#2a1e1c', ink: '#5a3a30', motif: 'sprig', damp: 1.0, trim: 0x2a1610, boardCol: [74, 40, 26] });")
rep("s.add(new THREE.AmbientLight(0x3a2a30, 0.55)); s.add(new THREE.HemisphereLight(0x5a4050, 0x100606, 0.5));", "s.add(new THREE.AmbientLight(0x3a2a30, 0.3)); s.add(new THREE.HemisphereLight(0x5a4050, 0x100606, 0.3));")
# envelope: sculpted puffed paper body with crumple, a torn mouth carved into it, an envelope flap
between("const paper = std(0xd6c9aa, { r: 0.9 });", "const tl = new THREE.PointLight(", """{ const S = new U.Shape(), P = 1;
  S.rbox(V(0, 0, 0), 2.2, 1.4, 0.16, 0.14, { id: P, k: 0.0, disp: (x, y, z) => 0.025 * Math.sin(x * 2.3 + y * 1.1) * Math.sin(y * 3.1 - x) + 0.01 * Math.sin(x * 9 + y * 7) * Math.sin(y * 11) });
  S.ell(V(0, 0.0, 0.05), 2.0, 1.25, 0.18, { id: P, k: 0.2 });                                                     // the stuffed belly of a letter that never stops
  S.rbox(V(0, -0.55, 0.3), 1.72, 0.3, 0.34, 0.14, { k: 0.05, sub: true, disp: (x, y, z) => 0.05 * Math.sin(x * 13) * Math.sin(x * 5.3) });   // torn mouth
  const geo = U.sculpt(S, { res: 150, palette: { [P]: [1, 1, 1, 0] } });
  envTex.repeat.set(1 / 4.4, 1 / 2.8); envTex.offset.set(0.5, 0.5);
  const em = new THREE.MeshPhysicalMaterial({ map: envTex, roughness: 0.85, sheen: 0.4, sheenColor: new THREE.Color(0xfff0d0), side: THREE.DoubleSide });
  const body = mk(geo, em, 0, 0, 0, B);
  // the flap: a folded triangle lifted a little, with its own crease shadow
  const fl = new THREE.Shape([new THREE.Vector2(-2.15, 1.35), new THREE.Vector2(2.15, 1.35), new THREE.Vector2(0, 0.25)]);
  const fg = new THREE.ExtrudeGeometry(fl, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.02, bevelSegments: 2 });
  const flap = mk(fg, new THREE.MeshPhysicalMaterial({ color: 0xcfc1a0, roughness: 0.85, sheen: 0.4 }), 0, 0, 0.2, B); flap.rotation.x = -0.08;
  for (const sx of [-1, 1]) { const cr = mk(new THREE.BoxGeometry(2.45, 0.012, 0.01), new THREE.MeshBasicMaterial({ color: 0x5a4a34 }), sx * 1.08, 0.8, 0.205, B); cr.rotation.z = sx * 0.47; }
  // throat: a deep wet red, lit from inside
  { const t1 = mk(new THREE.CircleGeometry(1, 48), glow(0x5a0014, 1.4), 0, -0.55, 0.0, B); t1.scale.set(1.7, 0.3, 1); const t2 = mk(new THREE.CircleGeometry(1, 48), glow(0x0c0006, 1), 0, -0.56, 0.01, B); t2.scale.set(1.5, 0.2, 1); } }
const tooth = new THREE.MeshPhysicalMaterial({ color: 0xeee6d0, roughness: 0.55, sheen: 0.4, side: THREE.DoubleSide });
for (let i = 0; i < 20; i++) { const t = mk(new THREE.ConeGeometry(0.085, 0.32 + (i % 3) * 0.09, 3), tooth, -1.7 + i * 0.18, -0.3, 0.27, B); t.rotation.set(Math.PI, 0.3 * Math.sin(i), 0); t.scale.z = 0.35; }
for (let i = 0; i < 18; i++) { const t = mk(new THREE.ConeGeometry(0.075, 0.26 + (i % 4) * 0.06, 3), tooth, -1.55 + i * 0.18, -0.8, 0.27, B); t.rotation.y = 0.3 * Math.cos(i); t.scale.z = 0.35; }
""")
# drop the old teeth loops (now rebuilt above)
rep("std(0x7a0010, { r: 0.3, e: 0xff1030, ei: 0.7 }), 0.5, 0.55, 0.25, B); seal.rotation.x = Math.PI / 2;", "new THREE.MeshPhysicalMaterial({ color: 0x7a0010, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15, emissive: 0xff1030, emissiveIntensity: 0.35 }), 0.5, 0.55, 0.3, B); seal.rotation.x = Math.PI / 2;")
rep("mk(new THREE.SphereGeometry(0.22, 24, 16), std(0xf0e8e0, { r: 0.15 }), 0.5, 0.55, 0.36, B);", "mk(new THREE.SphereGeometry(0.22, 32, 20), new THREE.MeshPhysicalMaterial({ color: 0xf0e8e0, roughness: 0.08, clearcoat: 1 }), 0.5, 0.55, 0.41, B);")
rep("mk(new THREE.SphereGeometry(0.1, 16, 12), glow(0xff2050, 6), 0.45, 0.5, 0.52, B);", "mk(new THREE.SphereGeometry(0.1, 20, 14), glow(0xff2050, 6), 0.45, 0.5, 0.57, B);")
# the stamp: a turned wooden handle, brass ferrule, red rubber
rep("mk(new THREE.CylinderGeometry(0.22, 0.3, 1.6, 20), std(0x3a1a12, { r: 0.4 }), 0, 1.0, 0, stamp); mk(new THREE.SphereGeometry(0.32, 20, 14), std(0x3a1a12, { r: 0.4 }), 0, 1.9, 0, stamp);",
    "{ const hw = new THREE.MeshPhysicalMaterial({ map: U.woodGrain({ seed: 3, base: [70, 34, 22] }), roughness: 0.3, clearcoat: 0.8 }); const prof = [[0, 0.25], [0.3, 0.25], [0.24, 0.45], [0.18, 0.9], [0.22, 1.3], [0.16, 1.6], [0.3, 1.85], [0.32, 2.0], [0.2, 2.2], [0, 2.24]].map(([x, y]) => new THREE.Vector2(x, y));\n  mk(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(60), 40), hw, 0, 0, 0, stamp); mk(new THREE.CylinderGeometry(0.31, 0.31, 0.1, 40), new THREE.MeshStandardMaterial({ color: 0xb8913f, metalness: 1, roughness: 0.3 }), 0, 0.3, 0, stamp); }")
rep("mk(new THREE.BoxGeometry(1.4, 0.3, 1.0), std(0x1a1a1a, { r: 0.4 }), 0, 0.1, 0, stamp); mk(new THREE.BoxGeometry(1.3, 0.1, 0.9), std(0x6a0a14, { r: 0.6, e: 0x400010 }), 0, -0.08, 0, stamp);",
    "mk(new U.RoundedBoxGeometry(1.4, 0.3, 1.0, 3, 0.05), new THREE.MeshPhysicalMaterial({ color: 0x1a1a1a, roughness: 0.35, clearcoat: 0.5 }), 0, 0.1, 0, stamp); mk(new U.RoundedBoxGeometry(1.3, 0.1, 0.9, 2, 0.03), std(0x6a0a14, { r: 0.6, e: 0x400010 }), 0, -0.08, 0, stamp);")
rep("const wd = std(0xffffff, { map: L.woodTex('#3a2418'), r: 0.5 });", "const wd = new THREE.MeshPhysicalMaterial({ map: U.woodGrain({ seed: 13, base: [58, 36, 24] }), roughness: 0.4, clearcoat: 0.4 });")
rep("mk(new THREE.BoxGeometry(1.4, 0.06, 0.7), wd, 0, 0.75, 0, desk); for (const sx of [-1, 1]) mk(new THREE.BoxGeometry(0.06, 0.75, 0.66), wd, sx * 0.66, 0.375, 0, desk);",
    "mk(new U.RoundedBoxGeometry(1.4, 0.06, 0.7, 2, 0.015), wd, 0, 0.75, 0, desk); for (const sx of [-1, 1]) mk(new U.RoundedBoxGeometry(0.06, 0.75, 0.66, 2, 0.012), wd, sx * 0.66, 0.375, 0, desk);")
rep("F.ghostSleeper(s, -0.9, 0.02, 1.2, 0.9);", "U.ghostSleeper(s, -0.9, 0.02, 1.2, 0.9, { h: 1.62, build: 'adult', seed: 21 });")
rep("F.motes(s, 160, [-4, 4, 0.5, 7, -5, 4], 0xffd0c0, 0.5);", "U.pointMotes(s, { n: 600, min: [-4, 0.5, -5], max: [4, 7, 4], col: [1.0, 0.82, 0.75], size: 0.016, opacity: 0.5 });")
rep("F.arm(c, {", "U.arm(c, {")
rep("L.finish(ctx, { bloom: 0.6, radius: 0.55, thresh: 0.92, grain: 0.0, vig: 1.25 });",
    "U.finish(ctx, { fogDensity: 0.05, box: [[-5, -0.5, -7], [5, 8, 6]], lamps: [{ pos: V(-0.3, 3.2, -1.2), color: [2.0, 0.15, 0.35] }, { pos: V(-1.8, 1.2, 1.2), color: [0.9, 0.55, 0.25] }, { pos: V(-3, 7, -6), color: [0.6, 0.7, 1.4] }, { pos: V(-0.9, 0.5, 1.2), color: [0.4, 0.32, 0.22] }], ambient: [0.012, 0.008, 0.012], expK: 1.05 });")
open(p, 'w').write(s); print('ok')
