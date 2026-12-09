p = '/home/user/render/scenes/04_dream_kitchen_ocean.html'
s = open(p).read()


def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b, 1)


def between(a, b, new):
    global s
    i = s.index(a)
    j = s.index(b, i)
    s = s[:i] + new + s[j:]


between("import * as THREE from 'three';", "// sky + moon", """// v1.2 image pass: rebuilt on the shared frame pipeline (volumetric moonlight, AO, AgX grade) with sculpted Sleeper and richer materials.
import { THREE, Pipeline, keyLight, stage, glowSprite, thread, motes, water as mirrorWater, RoundedBoxGeometry, finish } from './06b_lib.js';
import { human, wallpaper, woodGrain, quilt, ctex, shaft, V } from './up_lib.js';
import { rng, skyDome } from './04_common.js';
const { W, H, r, scene: s, cam: c } = stage({ fov: 62, far: 400, bg: [0.01, 0.015, 0.03], env: 0 });
s.fog = new THREE.FogExp2(0x101c2a, 0.01);
c.position.set(-0.3, 1.42, 3.2); c.lookAt(0.6, 1.0, -10);
""")
rep("s.add(new THREE.HemisphereLight(0x5a7ea8, 0x0a0c10, 0.5));", "s.add(new THREE.HemisphereLight(0x5a7ea8, 0x0a0c10, 0.28));")
rep("const moonL = new THREE.DirectionalLight(0xbcd2ff, 0.45); moonL.position.set(75, 48, -150); s.add(moonL);",
    "const moonKey = keyLight(s, { dir: [-0.42, -0.3, 0.86], color: 0xbcd2ff, intensity: 0.9, size: 14, target: new THREE.Vector3(0.5, 0, -3), dist: 24 });")
between("// water\n", "// kitchen floor tiles", """// water: the rippled sea that throws the moon's glitter path, a little glossier than before
const vm = [];
const wg = new THREE.PlaneGeometry(260, 260, 260, 260); wg.rotateX(-Math.PI / 2);
{ const p = wg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i);
  p.setY(i, 0.07 * Math.sin(x * 0.9 + z * 0.4) + 0.05 * Math.sin(x * 0.3 - z * 1.3) + 0.03 * Math.sin(x * 2.1 + z * 1.7) + 0.012 * Math.sin(x * 5.3 - z * 4.1)); } }
wg.computeVertexNormals();
const water = new THREE.Mesh(wg, new THREE.MeshPhysicalMaterial({ color: 0x081620, roughness: 0.22, metalness: 0.1, envMapIntensity: 1.6, clearcoat: 0.6, clearcoatRoughness: 0.15 }));
water.receiveShadow = true; water.userData.noVolShadow = true; s.add(water);
""")
rep("const tile = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#d9d2c2' : '#2c2b2d'; g.fillRect(i * 64, j * 64, 64, 64); } }, [3, 2.5]);",
    """const R0 = rng(3); const tile = ctex(512, 512, (g, w, h) => { g.fillStyle = '#4a463e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = 0.92 + R0() * 0.1; g.fillStyle = (i + j) % 2 ? `rgb(${217 * k | 0},${210 * k | 0},${194 * k | 0})` : `rgb(${44 * k | 0},${43 * k | 0},${46 * k | 0})`; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122);
    const gl = g.createLinearGradient(i * 128, j * 128, i * 128 + 128, j * 128 + 128); gl.addColorStop(0, 'rgba(255,255,255,0.08)'); gl.addColorStop(1, 'rgba(0,0,0,0.08)'); g.fillStyle = gl; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122);
    if (R0() < 0.3) { g.fillStyle = '#5a554a'; g.beginPath(); g.moveTo(i * 128 + 3, j * 128 + 3); g.lineTo(i * 128 + 3 + 10 + R0() * 14, j * 128 + 3); g.lineTo(i * 128 + 3, j * 128 + 3 + 8 + R0() * 10); g.fill(); } }
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(40,50,40,${0.05 + R0() * 0.1})`; g.beginPath(); g.arc(R0() * w, R0() * h, 3 + R0() * 20, 0, 7); g.fill(); } }, { repeat: [3, 2.5] });""")
rep("const wallpaper = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6e7f6a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8fa08a'; g.lineWidth = 6;\n  for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, [4, 1.2]);",
    "const wallpaperT = wallpaper({ seed: 21, base: '#6e7f6a', ink: '#93a48c', stripe: '#8fa08a', damp: 0.9, repeat: [2, 1] });")
rep("const wallM = new THREE.MeshStandardMaterial({ map: wallpaper, roughness: 0.9 });", "const wallM = new THREE.MeshStandardMaterial({ map: wallpaperT, roughness: 0.9 });")
rep("const knobM = new THREE.MeshStandardMaterial({ color: 0x999999, metalness: 0.8, roughness: 0.3 });\n", "")
rep("const cab = new THREE.MeshStandardMaterial({ color: 0xb9c4b0, roughness: 0.6 }), top = new THREE.MeshStandardMaterial({ color: 0x3b3430, roughness: 0.3 });",
    "const knobM = new THREE.MeshStandardMaterial({ color: 0x999999, metalness: 0.8, roughness: 0.3 });\nconst cab = new THREE.MeshPhysicalMaterial({ color: 0xa9b6a0, roughness: 0.45, clearcoat: 0.2 }), top = new THREE.MeshPhysicalMaterial({ map: woodGrain({ seed: 31, base: [70, 50, 38] }), roughness: 0.3, clearcoat: 0.5 });")
rep("const b = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.86, 0.6), cab); b.position.y = 0.43; b.castShadow = b.receiveShadow = true; g.add(b);",
    "const b = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.86, 0.6, 2, 0.02), cab); b.position.y = 0.43; b.castShadow = b.receiveShadow = true; g.add(b);\n  const pn = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.62, 0.46, 2, 0.01), cab); pn.position.set(0.31, 0.45, 0); g.add(pn); const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 8), knobM); hd.position.set(0.335, 0.66, 0.16); g.add(hd);")
rep("const t = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 0.64), top);", "const t = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.045, 0.64, 2, 0.012), top);")
rep("const u = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.7, 0.6), cab);", "const u = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.7, 0.6, 2, 0.02), cab);")
rep("const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.8, 0.7), new THREE.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 0.35 })); fridge.position.set(3.2, 0.7, -5.5); fridge.rotation.set(0.05, -0.4, 0.08); fridge.castShadow = true; s.add(fridge);",
    """const fridge = new THREE.Mesh(new RoundedBoxGeometry(0.7, 1.8, 0.7, 4, 0.08), new THREE.MeshPhysicalMaterial({ color: 0xe9e4d8, roughness: 0.3, clearcoat: 0.6 })); fridge.position.set(3.2, 0.7, -5.5); fridge.rotation.set(0.05, -0.4, 0.08); fridge.castShadow = true; s.add(fridge);
{ const seam = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.01, 0.01), new THREE.MeshStandardMaterial({ color: 0x222222 })); seam.position.set(0, 0.35, 0.355); fridge.add(seam);
  const hnd = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 10), knobM); hnd.position.set(0.26, 0.0, 0.38); fridge.add(hnd); }""")
rep("const wood = new THREE.MeshStandardMaterial({ color: 0x6b4a33, roughness: 0.7 });", "const wood = new THREE.MeshPhysicalMaterial({ map: woodGrain({ seed: 41, base: [107, 74, 51] }), roughness: 0.5, clearcoat: 0.3 });")
between("const raft = new THREE.Mesh(", "// the back door", """const raft = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.2, 2.0, 4, 0.08), new THREE.MeshPhysicalMaterial({ map: quilt({ seed: 4, cols: ['#d8dde6', '#b8c4d4', '#e8e2d4', '#9aa8bc'], n: 5 }), roughness: 0.95, sheen: 0.6, sheenColor: new THREE.Color(0xc8d0e0) }));
raft.position.set(-0.5, 0.06, -4.6); raft.rotation.y = 0.35; s.add(raft);
const pillow = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.12, 0.36, 4, 0.06), new THREE.MeshPhysicalMaterial({ color: 0xe8e4dc, roughness: 1, sheen: 0.5 })); pillow.position.set(0, 0.15, -0.72); raft.add(pillow);
// the Sleeper, sculpted asleep on her side; candle white is the only warm white in the dream (art bible 8)
const sleeper = human({ h: 1.6, build: 'adult', outfit: 'gown', pose: 'lie', hair: 'long', seed: 12, res: 110, headRes: 72, colors: { cloth: 0xffe9c4, skin: 0xf0d2b8, hair: 0x4a3426 }, glow: 0xffd9a0, glowAmt: 0.12 });
sleeper.position.set(0.1, 0.1, 0.05); sleeper.rotation.y = Math.PI / 2; raft.add(sleeper);
const sl = new THREE.PointLight(0xffd9a0, 2.2, 4, 2); sl.position.set(-0.5, 0.8, -4.4); s.add(sl);
const sg = glowSprite(0xffd9a0, 2.4, 0.22); sg.position.set(-0.5, 0.45, -4.6); s.add(sg);
c.updateMatrixWorld(true); s.updateMatrixWorld(true);
const th = thread(s, new THREE.Vector3(0.3, 1.0, 2.2), new THREE.Vector3(-0.45, 0.42, -4.35), { sag: 0.5, seed: 3, r: 0.004, widen: 5, halo: 0.16 }); vm.push(th.core, th.glow);
""")
rep("df.position.set(4.8, -0.15, -18); df.rotation.y = -0.25; s.add(df);",
    "df.position.set(4.8, -0.15, -18); df.rotation.y = -0.25; s.add(df);\nshaft(s, V(4.7, 1.0, -17.8), V(3.0, 0.0, -11.5), { r0: 0.5, r1: 2.2, color: [1.0, 0.55, 0.2], k: 0.25 });\nconst dg = glowSprite(0xffb060, 4.5, 0.35); dg.position.set(4.7, 1.1, -17.6); s.add(dg);")
rep("const gap = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ color: 0xd9842e, fog: false }));",
    "const gap = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xd9842e).multiplyScalar(3), fog: false, toneMapped: false }));")
rep("const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 8), new THREE.MeshBasicMaterial({ color: 0xffe2b0 }));",
    "const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc890).multiplyScalar(4), toneMapped: false }));")
rep("const ghostM = new THREE.LineBasicMaterial({ color: 0x7fe0ff, transparent: true, opacity: 0.5, fog: false });",
    "const ghostM = new THREE.LineBasicMaterial({ color: new THREE.Color(0xb8c8e0).multiplyScalar(1.6), transparent: true, opacity: 0.6, fog: false, toneMapped: false });")
rep("for (let i = 0; i < 40; i++) { const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.15), new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 1, side: THREE.DoubleSide }));",
    "const paperM = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide, map: ctex(256, 180, (g, w, h) => { g.fillStyle = '#e6dcc6'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(58,90,138,0.6)'; g.lineWidth = 2; for (let y = 30; y < h - 10; y += 18) { g.beginPath(); g.moveTo(20, y); for (let x = 20; x < w - 20; x += 8) g.lineTo(x, y + Math.sin(x * 0.3 + y) * 2); g.stroke(); } }) });\nfor (let i = 0; i < 40; i++) { const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.15), paperM);")
i = s.index("// render with bloom")
j = s.rindex("</script>")
s = s[:i] + """motes(s, { n: 500, min: [-3, 0.1, -12], max: [5, 4, 3], col: [0.75, 0.85, 1.0], size: 0.012, opacity: 0.5 });
const lamps = [{ pos: new THREE.Vector3(0.4, 2.2, 0.6), color: [1.4, 0.95, 0.5] }, { pos: new THREE.Vector3(4.6, 1.2, -17), color: [2.4, 1.2, 0.4] }, { pos: new THREE.Vector3(-0.5, 0.8, -4.5), color: [0.9, 0.75, 0.5] }];
const fog = { density: 0.016, falloff: 0.35, baseY: 0, noiseAmt: 0.7, noiseScale: 0.3, ambient: [0.008, 0.014, 0.028], lamps, lampG: 0.3, maxDist: 60, steps: 64,
  key: { cam: moonKey.cam, dir: moonKey.dir, color: [0.7, 0.9, 1.4], g: 0.65 }, box: [[-40, -0.5, -60], [40, 12, 8]] };
const pipe = new Pipeline(r, s, c, W, H, fog, { exposure: 1.2, bloomAmt: 0.07, sat: 1.04, punch: 1.12, vignette: 0.8, grain: 0.03, shadowTint: [0.92, 0.98, 1.08], highTint: [1.06, 1.0, 0.9], lift: 0.004, aoAmt: 0.7 });
await finish(pipe);
""" + s[j:]
assert 'canvasTex' not in s, 'canvasTex left'
open(p, 'w').write(s)
print('ok')
