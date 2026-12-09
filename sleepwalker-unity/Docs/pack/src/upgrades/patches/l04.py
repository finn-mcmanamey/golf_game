p = '/home/user/render/scenes/04_dream_looping_bedroom.html'
s = open('/home/user/render/before/src/04_dream_looping_bedroom.html').read()


def rep(a, b):
    global s
    assert a in s, a[:90]
    s = s.replace(a, b, 1)


def between(a, b, new):
    global s
    i = s.index(a)
    j = s.index(b, i)
    s = s[:i] + new + s[j:]


between("import * as THREE from 'three';", "const R = rng(5);", """// v1.2 image pass: shared frame pipeline (fog, AO, AgX), sculpted Sleeper, aged star wallpaper, real boards, patchwork quilt, figured wood.
import { THREE, Pipeline, stage, glowSprite, motes, RoundedBoxGeometry, finish } from './06b_lib.js';
import { human, wallpaper, boards as boardTex, woodGrain, quilt as quiltTex, shaft, drape, V } from './up_lib.js';
import { rng } from './04_common.js';
const { W: VW, H: VH, r, scene: s, cam: c } = stage({ fov: 58, bg: [0.02, 0.027, 0.05], env: 0.03 });
s.fog = new THREE.FogExp2(0x0b1020, 0.035);
s.add(new THREE.HemisphereLight(0x6577a6, 0x1a1418, 0.32));
""")
rep("const wp = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5a6f8c'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d9a8';\n  for (let y = 16; y < h; y += 64) for (let x = 16; x < w; x += 64) { const ox = (y / 64) % 2 ? 32 : 0; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 4 : 10; g.lineTo(x + ox + rr * Math.cos(a), y + rr * Math.sin(a)); } g.fill(); } }, [3, 2]);",
    "const wp = wallpaper({ seed: 8, base: '#3c4a66', ink: '#d9c48e', motif: 'star', damp: 0.7, repeat: [2.2, 1.6] });")
rep("const wallM = new THREE.MeshStandardMaterial({ map: wp, roughness: 0.95 });", "const wallM = new THREE.MeshStandardMaterial({ map: wp, roughness: 0.92 });")
rep("const boards = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#6b4b33' : '#73523a'; g.fillRect(0, i * 32, w, 32); g.fillStyle = '#3b2a1e'; g.fillRect(0, i * 32, w, 2); g.fillRect((i * 97) % w, i * 32, 2, 32); } }, [2, 2]);",
    "const boards = boardTex({ seed: 6, base: [107, 75, 51], n: 8, repeat: [1.4, 1.4] });")
rep("const floorM = new THREE.MeshStandardMaterial({ map: boards, roughness: 0.7 });", "const floorM = new THREE.MeshPhysicalMaterial({ map: boards, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 });")
rep("const wardM = new THREE.MeshStandardMaterial({ color: 0x6a4a34, roughness: 0.5 }), trimM = new THREE.MeshStandardMaterial({ color: 0xe6e0d2, roughness: 0.6 });",
    "const wardM = new THREE.MeshPhysicalMaterial({ map: woodGrain({ seed: 9, base: [106, 74, 52] }), roughness: 0.42, clearcoat: 0.35 }), trimM = new THREE.MeshPhysicalMaterial({ color: 0xe6e0d2, roughness: 0.45, clearcoat: 0.3 });")
rep("const quilt = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = ['#c0473d', '#e7c46a', '#3f7d8c', '#e9e2cf'][(i + j * 3) % 4]; g.fillRect(i * 32, j * 32, 32, 32); } });",
    "const quilt = quiltTex({ seed: 2, cols: ['#c0473d', '#e7c46a', '#3f7d8c', '#e9e2cf'], n: 4 });")
rep("function box(w, h, d, m, x, y, z, g) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);",
    "function box(w, h, d, m, x, y, z, g) { const b = new THREE.Mesh(Math.min(w, h, d) > 0.05 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(0.02, Math.min(w, h, d) * 0.3)) : new THREE.BoxGeometry(w, h, d), m);")
# moonlit window glows in HDR and throws a soft shaft into each room
rep("const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.2), new THREE.MeshBasicMaterial({ color: 0x8fb4ff, fog: true })); win.position.set(-W / 2 + 0.05, 1.5, -1.3); win.rotation.y = Math.PI / 2; g.add(win);",
    "const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x8fb4ff).multiplyScalar(n === 0 ? 2.2 : 1.4), fog: true, toneMapped: false })); win.position.set(-W / 2 + 0.05, 1.5, -1.3); win.rotation.y = Math.PI / 2; g.add(win);\n  if (n < 3) shaft(g, V(-W / 2 + 0.1, 1.5, -1.3), V(0.4, 0.0, -1.9), { r0: 0.55, r1: 1.0, color: [0.45, 0.58, 1.0], k: n === 0 ? 0.1 : 0.07 });")
rep("box(0.95, 0.35, 2.0, new THREE.MeshStandardMaterial({ color: 0x8a6a50 }), -W / 2 + 0.55, 0.18, -2.9, g);", "box(0.95, 0.35, 2.0, wardM, -W / 2 + 0.55, 0.18, -2.9, g);")
rep("const q = box(0.92, 0.12, 1.6, new THREE.MeshStandardMaterial({ map: quilt, roughness: 1 }), -W / 2 + 0.55, 0.41, -2.7, g);",
    "const q = box(0.92, 0.12, 1.6, new THREE.MeshPhysicalMaterial({ map: quilt, roughness: 0.95, sheen: 0.6, sheenColor: new THREE.Color(0xd8c8b0) }), -W / 2 + 0.55, 0.41, -2.7, g);")
rep("box(0.6, 0.12, 0.35, trimM, -W / 2 + 0.55, 0.43, -3.65, g); box(0.95, 0.9, 0.06, new THREE.MeshStandardMaterial({ color: 0x5b4636 }), -W / 2 + 0.55, 0.45, -3.92, g);",
    "box(0.6, 0.14, 0.36, new THREE.MeshPhysicalMaterial({ color: 0xece6da, roughness: 1, sheen: 0.5 }), -W / 2 + 0.55, 0.44, -3.62, g); box(0.95, 0.9, 0.06, wardM, -W / 2 + 0.55, 0.45, -3.92, g);")
# wardrobe: panelled doors and a cornice on the growing carcass
rep("const wh = Math.min(1.95 * k, H - 0.05), wz = -2.6; box(0.6, wh, 1.1, wardM, W / 2 - 0.32, wh / 2, wz, g);",
    "const wh = Math.min(1.95 * k, H - 0.05), wz = -2.6; box(0.6, wh, 1.1, wardM, W / 2 - 0.32, wh / 2, wz, g);\n  box(0.66, 0.06, 1.18, wardM, W / 2 - 0.32, wh - 0.03, wz, g); for (const pz of [-0.27, 0.27]) for (const py of [0.3, 0.68]) box(0.02, wh * 0.28, 0.38, wardM, W / 2 - 0.63, wh * py, wz + pz, g);")
# the Sleeper: sculpted, asleep on the bed in the real room, one step nearer the door in every loop (drift made visible)
between("  const body = new THREE.Mesh(new THREE.CapsuleGeometry", "  // night-light", """  const body = human({ h: 1.4, build: 'child', outfit: 'gown', pose: 'lie', hair: 'long', seed: 30 + n, res: n === 0 ? 112 : 76, headRes: n === 0 ? 72 : 44,
    colors: { cloth: 0xffe9c4, skin: 0xf0d2b8, hair: 0x5a3a26 }, glow: 0xffd9a0, glowAmt: n === 0 ? 0.1 : 0.16 });
  if (n === 0) { body.position.set(-W / 2 + 0.5, 0.36, -3.0); body.rotation.y = Math.PI / 2; }
  else { body.position.set(-W / 2 + 0.75 + step * 0.45, 0.0, -2.75 - step * 0.25); body.rotation.y = Math.PI / 2 - 0.9; }
  g.add(body);
  // in the real room she is tucked in: the patchwork duvet is draped over her body, only her head on the pillow
  if (n === 0) { q.visible = false; const dv = drape([body], { cx: -W / 2 + 0.55, cz: -2.49, w: 0.92, d: 1.2, top: 0.36, hang: 0.22, nx: 70, nz: 96, smooth: 8, map: quiltTex({ seed: 2, cols: ['#c0473d', '#e7c46a', '#3f7d8c', '#e9e2cf'], n: 5 }) }); g.add(dv); }
  const bg = glowSprite(0xffd9a0, 1.6, n === 0 ? 0.18 : 0.12); bg.position.copy(body.position).add(V(0.2, 0.25, -0.3)); g.add(bg);
""")
rep("const nl = new THREE.PointLight(n === 0 ? 0xffc890 : 0x9fb8ff, n === 0 ? 3 : 2.2, 6, 1.6);", "const nl = new THREE.PointLight(n === 0 ? 0xffb070 : 0x8fa8ff, n === 0 ? 3.4 : 1.8, 6, 1.6);")
rep("const gm = new THREE.LineBasicMaterial({ color: 0x7fe0ff, transparent: true, opacity: 0.6, fog: false });",
    "const gm = new THREE.LineBasicMaterial({ color: new THREE.Color(0xb8c8e0).multiplyScalar(1.7), transparent: true, opacity: 0.75, fog: false, toneMapped: false });")
rep("const lip = new THREE.Mesh(new THREE.BoxGeometry(DW * 0.9, 0.01, 0.05), new THREE.MeshBasicMaterial({ color: 0xff3a2a, fog: false }));",
    "const lip = new THREE.Mesh(new THREE.BoxGeometry(DW * 0.9, 0.01, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff4f45).multiplyScalar(2.5), fog: false, toneMapped: false }));")
i = s.index("const comp = new EffectComposer(r);")
j = s.rindex("</script>")
s = s[:i] + """motes(s, { n: 260, min: [-2, 0.2, -6], max: [2, 2.6, -0.5], col: [0.8, 0.85, 1.0], size: 0.01, opacity: 0.45 });
const lamps = [{ pos: new THREE.Vector3(0.3, 1.7, -2.0), color: [0.8, 0.55, 0.3] }, { pos: new THREE.Vector3(0.3, 1.4, -6.4), color: [0.4, 0.5, 0.9] }, { pos: new THREE.Vector3(-1.6, 0.9, -3.2), color: [0.25, 0.2, 0.14] }];
const fog = { density: 0.018, falloff: 0.0, baseY: 0, noiseAmt: 0.6, noiseScale: 0.6, ambient: [0.01, 0.013, 0.03], lamps, lampG: 0.35, maxDist: 30, steps: 56, box: [[-4, -1, -30], [4, 4, 1]] };
const pipe = new Pipeline(r, s, c, VW, VH, fog, { exposure: 1.2, bloomAmt: 0.05, sat: 1.05, punch: 1.1, vignette: 0.85, grain: 0.03, shadowTint: [0.92, 0.98, 1.1], highTint: [1.06, 1.0, 0.9], lift: 0.006, aoAmt: 0.7 });
await finish(pipe);
""" + s[j:]
assert 'canvasTex' not in s
open(p, 'w').write(s)
print('ok')
