p = '/home/user/render/scenes/05_hero_bills.html'
s = open('/home/user/render/before/src/05_hero_bills.html').read()
def rep(a, b):
    global s
    assert a in s, a[:90]
    s = s.replace(a, b, 1)
def between(a, b, new):
    global s
    i = s.index(a); j = s.index(b, i); s = s[:i] + new + s[j:]
rep("import * as L from './05_lib.js'; import * as F from './05_fp.js';", "import * as L from './05_lib.js'; import * as F from './05_fp.js'; import * as U from './05_up.js';")
rep("const ctx = L.setup({", "const ctx = U.setup({")
between("const damp = L.canvasTex(", "s.add(new THREE.AmbientLight(0x2a2a3a, 0.5));",
  "U.room(s, { w: 1.9, d: 9, h: 2.5, base: '#2c3228', ink: '#4f5a42', motif: 'sprig', damp: 1.5, trim: 0x2a1a12, boardCol: [74, 50, 34], tileByLen: true });\n")
rep("s.add(new THREE.AmbientLight(0x2a2a3a, 0.5)); s.add(new THREE.HemisphereLight(0x4a4040, 0x0a0606, 0.4));", "s.add(new THREE.AmbientLight(0x2a2a3a, 0.22)); s.add(new THREE.HemisphereLight(0x4a4040, 0x0a0606, 0.25));")
# front door: painted, panelled, frosted glass, brass letterbox lit from outside
rep("mk(new THREE.BoxGeometry(0.95, 2.05, 0.06), std(0x3a1416, { r: 0.5 }), 0, 1.025, 0, door);",
"""{ const paint = new THREE.MeshPhysicalMaterial({ color: 0x3a1416, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.25 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xb8913f, metalness: 1, roughness: 0.28 });
  mk(new U.RoundedBoxGeometry(0.95, 2.05, 0.06, 2, 0.012), paint, 0, 1.025, 0, door);
  for (const [px, py, pw, ph] of [[-0.22, 0.45, 0.32, 0.6], [0.22, 0.45, 0.32, 0.6]]) { mk(new U.RoundedBoxGeometry(pw, ph, 0.03, 3, 0.012), paint, px, py, 0.03, door); mk(new U.RoundedBoxGeometry(pw * 0.8, ph * 0.84, 0.03, 3, 0.01), paint, px, py, 0.042, door); }
  for (const sx of [-1, 1]) mk(new U.RoundedBoxGeometry(0.62, 0.035, 0.02, 2, 0.008), paint, 0, 1.6 + sx * 0.28, 0.04, door);
  for (const sx of [-1, 1]) mk(new U.RoundedBoxGeometry(0.035, 0.6, 0.02, 2, 0.008), paint, sx * 0.29, 1.6, 0.04, door);
  mk(new U.RoundedBoxGeometry(0.36, 0.1, 0.012, 2, 0.006), brass, 0, 1.0, 0.045, door);
  for (const sx of [-1, 1]) mk(new U.RoundedBoxGeometry(0.9, 0.02, 0.06, 2, 0.006), new THREE.MeshPhysicalMaterial({ color: 0x24160e, roughness: 0.5 }), 0, 2.07, 0.0, door); }""")
rep("mk(new THREE.PlaneGeometry(0.5, 0.5), glow(0x6a88c0, 1.2), 0, 1.6, 0.035, door);",
    "{ const fr = L.canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#6a88c0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const a = Math.random(); g.fillStyle = `rgba(${a > 0.5 ? '200,220,255' : '30,40,70'},${0.08 + 0.1 * Math.random()})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } });\n  mk(new THREE.PlaneGeometry(0.52, 0.52), new THREE.MeshBasicMaterial({ map: fr, color: new THREE.Color(1.3, 1.3, 1.4), toneMapped: false }), 0, 1.6, 0.035, door); }")
# pendant: a turned shade
rep("mk(new THREE.CylinderGeometry(0.08, 0.2, 0.16, 20, 1, true), std(0xc8a060, { side: THREE.DoubleSide, e: 0x553310, ei: 0.5 }), 0, 1.86, -2.0, s);",
    "mk(new THREE.LatheGeometry([[0.03, 0.1], [0.06, 0.08], [0.1, 0.03], [0.16, -0.04], [0.2, -0.08], [0.205, -0.085]].map(([x, y]) => new THREE.Vector2(x, y)), 40), new THREE.MeshPhysicalMaterial({ color: 0xc8a060, roughness: 0.6, side: THREE.DoubleSide, emissive: 0x553310, emissiveIntensity: 0.5, sheen: 0.5 }), 0, 1.86, -2.0, s);")
# sideboard: real wood, rounded, drawers and brass pulls
rep("const wd = std(0xffffff, { map: L.woodTex('#3a2418'), r: 0.5 });", "const wd = new THREE.MeshPhysicalMaterial({ map: U.woodGrain({ seed: 17, base: [62, 38, 26] }), roughness: 0.4, clearcoat: 0.45 });")
rep("mk(new THREE.BoxGeometry(0.42, 0.85, 1.2), wd, 0, 0.425, 0, sb); mk(new THREE.BoxGeometry(0.46, 0.04, 1.26), wd, 0, 0.87, 0, sb);",
    "mk(new U.RoundedBoxGeometry(0.42, 0.85, 1.2, 2, 0.012), wd, 0, 0.425, 0, sb); mk(new U.RoundedBoxGeometry(0.47, 0.045, 1.27, 2, 0.012), wd, 0, 0.87, 0, sb);\n"
    "for (const dz of [-0.3, 0.3]) { mk(new U.RoundedBoxGeometry(0.02, 0.2, 0.5, 2, 0.006), wd, -0.215, 0.68, dz, sb); mk(new THREE.TorusGeometry(0.03, 0.006, 8, 16, Math.PI), new THREE.MeshStandardMaterial({ color: 0xb8913f, metalness: 1, roughness: 0.3 }), -0.23, 0.67, dz, sb).rotation.set(0, Math.PI / 2, Math.PI); }")
rep("F.ghostSleeper(s, 0.0, 0.02, -0.6, Math.PI / 2 + 0.25);", "U.ghostSleeper(s, 0.0, 0.02, -0.6, Math.PI / 2 + 0.25, { h: 1.62, build: 'adult', seed: 23 });")
rep("F.motes(s, 90, [-0.9, 0.9, 0.2, 2.4, -4.4, 2.5], 0xffe0c0, 0.5);", "U.pointMotes(s, { n: 400, min: [-0.9, 0.2, -4.4], max: [0.9, 2.4, 2.5], col: [1.0, 0.88, 0.75], size: 0.01, opacity: 0.5 });")
rep("F.arm(c, {", "U.arm(c, {")
rep("L.finish(ctx, { bloom: 0.6, radius: 0.5, thresh: 0.9, grain: 0.0, vig: 1.3 });",
    "U.finish(ctx, { fogDensity: 0.07, box: [[-1, -0.2, -4.5], [1, 2.5, 3]], lamps: [{ pos: V(0, 1.75, -2.0), color: [1.4, 0.95, 0.5] }, { pos: V(0, 1.6, -4.0), color: [0.5, 0.65, 1.2] }, { pos: V(0, 0.4, -3.9), color: [1.3, 0.2, 0.12] }, { pos: V(-0.85, 1.9, 1.0), color: [1.0, 0.65, 0.35] }], ambient: [0.01, 0.009, 0.01], expK: 1.05 });")
open(p, 'w').write(s); print('ok')
