p = '/home/user/render/scenes/05_hero_wardrobe.html'
s = open('/home/user/render/before/src/05_hero_wardrobe.html').read()
def rep(a, b):
    global s
    assert a in s, a[:90]
    s = s.replace(a, b, 1)
rep("import * as L from './05_lib.js'; import * as F from './05_fp.js';", "import * as L from './05_lib.js'; import * as F from './05_fp.js'; import * as U from './05_up.js';")
rep("const ctx = L.setup({", "const ctx = U.setup({")
i = s.index("const kidWall = L.canvasTex("); j = s.index("F.room(s, { w: 5.2, d: 6.5, h: 2.6, wall: kidWall });")
s = s[:i] + "const kidWall = U.wallpaper({ seed: 12, base: '#26304a', ink: '#c9b27a', motif: 'star', damp: 0.6, repeat: [2.4, 1.1] });\n" + s[j:]
rep("F.room(s, { w: 5.2, d: 6.5, h: 2.6, wall: kidWall });", "U.room(s, { w: 5.2, d: 6.5, h: 2.6, wallTex: kidWall, trim: 0xd8d0c0 });")
rep("s.add(new THREE.AmbientLight(0x303a60, 0.6)); s.add(new THREE.HemisphereLight(0x4a5a90, 0x100808, 0.6));", "s.add(new THREE.AmbientLight(0x303a60, 0.25)); s.add(new THREE.HemisphereLight(0x4a5a90, 0x100808, 0.35));")
rep("const wd = L.wardrobe({", "const wd = U.wardrobeCreature({")
i = s.index("const bed = new THREE.Group();"); j = s.index("F.ghostBox(s, 1.05, 0.6, 1.95")
s = s[:i] + """const bed = new THREE.Group(); bed.position.set(-1.65, 0, -0.2); s.add(bed);
const frameM = new THREE.MeshPhysicalMaterial({ map: U.woodGrain({ seed: 5, base: [58, 36, 24] }), roughness: 0.45, clearcoat: 0.3 });
mk(new U.RoundedBoxGeometry(1.0, 0.26, 1.9, 4, 0.08), new THREE.MeshPhysicalMaterial({ map: U.quilt({ seed: 6, cols: ['#384a7a', '#c9b27a', '#6a2a3a', '#d8d0c0'], n: 5 }), roughness: 0.95, sheen: 0.7, sheenColor: new THREE.Color(0x8a9ac8) }), 0, 0.43, 0, bed);
mk(new U.RoundedBoxGeometry(1.05, 0.28, 1.95, 2, 0.03), frameM, 0, 0.14, 0, bed);
mk(new U.RoundedBoxGeometry(1.08, 0.8, 0.07, 2, 0.02), frameM, 0, 0.55, -1.0, bed);
for (const sx of [-1, 1]) mk(new THREE.SphereGeometry(0.05, 14, 10), frameM, sx * 0.5, 0.98, -1.0, bed);
mk(new U.RoundedBoxGeometry(0.5, 0.13, 0.32, 4, 0.06), new THREE.MeshPhysicalMaterial({ color: 0xd0d0dc, roughness: 1, sheen: 0.5 }), 0, 0.62, -0.75, bed);
""" + s[j:]
rep("F.ghostSleeper(s, -1.65, 0.58, -0.2, 0);", "U.ghostSleeper(s, -1.65, 0.58, -0.2, 0);")
rep("const b = mk(new THREE.BoxGeometry(0.12, 0.12, 0.12), std(bl[i % 3], { r: 0.6 }),", "const b = mk(new U.RoundedBoxGeometry(0.12, 0.12, 0.12, 2, 0.015), new THREE.MeshPhysicalMaterial({ color: bl[i % 3], roughness: 0.4, clearcoat: 0.6 }),")
i = s.index("const bear = new THREE.Group();"); j = s.index("const nl = mk(")
s = s[:i] + "const bear = U.teddy(); bear.position.set(-0.4, 0, 0.3); bear.rotation.y = 0.6; s.add(bear);\n" + s[j:]
rep("const rug = mk(new THREE.CircleGeometry(0.9, 40), std(0x6a2a3a, { r: 1 }), 0.4, 0.005, 0.6, s);",
    "const rug = mk(new THREE.CircleGeometry(0.9, 64), new THREE.MeshPhysicalMaterial({ map: U.quilt({ seed: 9, cols: ['#6a2a3a', '#5a2232', '#7a3446'], n: 12 }), roughness: 1, sheen: 0.8, sheenColor: new THREE.Color(0x9a4a5a) }), 0.4, 0.005, 0.6, s);")
rep("L.finish(ctx, { bloom: 0.55, radius: 0.45, thresh: 0.92, grain: 0.0, vig: 1.3 });",
    "U.finish(ctx, { fogDensity: 0.06, lamps: [{ pos: V(-2.3, 0.95, 1.2), color: [0.9, 0.55, 0.25] }, { pos: V(0.2, 1.9, -0.95), color: [1.2, 0.15, 0.5] }, { pos: V(-1.65, 0.6, -0.2), color: [0.5, 0.4, 0.28] }], ambient: [0.01, 0.012, 0.03], expK: 1.1 });")
rep("F.motes(s, 120, [-2, 2, 0.3, 2.4, -3, 1.5], 0xffd0e0, 0.6);", "U.pointMotes(s, { n: 400, min: [-2, 0.3, -3], max: [2, 2.4, 1.5], col: [1.0, 0.82, 0.9], size: 0.012, opacity: 0.55 });")
rep("F.arm(c, {", "U.arm(c, {")
open(p, 'w').write(s); print('ok')
