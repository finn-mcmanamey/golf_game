# Rebuild 01_dreamers_lineup with sculpted figures; labels, colours and order unchanged.
src = open('/home/user/render/before/src/01_dreamers_lineup.html').read()
head = src[:src.index('<script type="module">')]
js = r"""<script type="module">
import * as THREE from 'three';
import * as U from './05_up.js';
const { V } = U;
// the shared frame pipeline, so the lineup grades like the rest of the pack
const ctx = U.setup({ fov: 23, bg: 0x050609, fog: 0x050609, fogD: 0.0, env: 0.02, exposure: 1.0 });
const { s, c: cam, W, H } = ctx;
cam.position.set(0, 1.3, 19); cam.lookAt(0, 1.18, 0);
// a wet stage floor that catches each dreamer's colour
const floorTex = U.boards({ seed: 6, base: [26, 24, 26], n: 10, repeat: [14, 6], worn: 0.6 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshPhysicalMaterial({ map: floorTex, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
const P = [
 { n: 'Wren Ashby', a: '12 · Home 1', h: 'The Unsent', f: 'that it was her fault,<br>and he has forgotten her', c: 0xf2b35b },
 { n: 'Maureen "Mo" Pike', a: '63 · Home 2', h: 'Last Orders', f: 'owing a debt that<br>can never be paid', c: 0xf2b35b },
 { n: 'Edith Saltonstall', a: '84 · Home 3', h: 'Chalk', f: 'losing her mind, and<br>not being believed', c: 0xf2b35b },
 { n: 'Gordon Dace', a: '51 · Home 4', h: 'A Deer on the Road', f: 'the road, and<br>his own lie', c: 0xef6a5a },
 { n: 'Marta Kowal', a: '38 · Home 5', h: 'Six Minutes', f: 'being a false hero;<br>going under', c: 0xef6a5a },
 { n: 'Frank Ibbotson', a: '58 · Home 6', h: 'The Report', f: 'that his kindness<br>was a crime', c: 0xef6a5a },
 { n: 'Neville Crane', a: '44 · Home 7', h: 'The Sluice', f: 'the water coming in;<br>letting go of control', c: 0x7fb0e8 },
 { n: 'Ruth Marsh', a: '41 · Home 8', h: 'Home', f: 'that she walked;<br>that she will again', c: 0x9fe6ee }];
const X = i => (i - 3.5) * 1.6;
const prop = (col, r = 0.5, extra = {}) => new THREE.MeshPhysicalMaterial({ color: col, roughness: r, ...extra });
const add = (g, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };
const rod = (g, a, b, r, mat) => { const v = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, v.length(), 12), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize()); m.castShadow = true; g.add(m); return m; };
// each dreamer: build, outfit, hair and pose say who they are before the label does
const FIG = [
 { h: 1.45, build: 'child', outfit: 'dress', hair: 'short', seed: 31, colors: { cloth: 0x5a4a6a, hair: 0x4a2e1e, skin: 0xe9c0a4 }, bare: false,
   overrides: { elbow: [[0.27, 1.12, 0.1], [-0.22, 1.07, -0.02]], wrist: [[0.4, 1.0, 0.24], [-0.23, 0.82, 0.03]], tilt: 0.36 } },
 { h: 1.62, build: 'broad', outfit: 'dress', hair: 'bun', seed: 32, girth: 1.12, colors: { cloth: 0x6a3a34, cloth2: 0x2a2a30, hair: 0x8a8278, skin: 0xe0b49c }, bare: false,
   overrides: { elbow: [[0.26, 1.06, 0.06], [-0.25, 1.07, 0.0]], wrist: [[0.22, 0.98, 0.26], [-0.25, 0.83, 0.05]] } },
 { h: 1.55, build: 'old', outfit: 'coat', hair: 'bun', seed: 33, colors: { cloth: 0x4a4038, cloth2: 0x2c2620, hair: 0xcfc8c0, skin: 0xdcb8a8 }, bare: false,
   overrides: { chest: [0, 1.27, 0.08], neck: [0, 1.41, 0.15], head: [0, 1.52, 0.21], elbow: [[0.24, 1.04, 0.1], [-0.22, 1.05, 0.04]], wrist: [[0.3, 0.86, 0.22], [-0.2, 0.82, 0.12]], tilt: 0.25 } },
 { h: 1.82, build: 'broad', outfit: 'coat', hair: 'cap', seed: 34, girth: 1.12, colors: { cloth: 0x3a3430, cloth2: 0x4a4038, hair: 0x2a2018, skin: 0xd8a88e }, bare: false,
   overrides: { elbow: [[0.27, 1.08, -0.02], [-0.27, 1.08, -0.02]], wrist: [[0.2, 0.92, 0.1], [-0.2, 0.92, 0.1]], tilt: 0.2 } },
 { h: 1.74, build: 'adult', outfit: 'coat', hair: 'long', seed: 35, colors: { cloth: 0x5a5a2a, cloth2: 0x2a2a20, hair: 0x2a1a14, skin: 0xe4bca6 }, bare: false,
   overrides: { elbow: [[0.24, 1.08, 0.0], [-0.22, 1.07, -0.02]], wrist: [[0.28, 0.84, 0.08], [-0.23, 0.83, 0.03]] } },
 { h: 1.78, build: 'adult', outfit: 'uniform', hair: 'cap', seed: 36, girth: 1.06, colors: { cloth: 0x2a3040, cloth2: 0x14161c, hair: 0x8a8278, skin: 0xd8b09a }, bare: false,
   overrides: { elbow: [[0.22, 1.06, 0.06], [-0.22, 1.07, -0.02]], wrist: [[0.1, 1.08, 0.24], [-0.23, 0.82, 0.03]], tilt: 0.42 } },
 { h: 1.76, build: 'adult', outfit: 'shirt', hair: 'short', seed: 37, girth: 0.86, colors: { cloth: 0x4a5a6a, cloth2: 0x2a3038, hair: 0x5a4a3a, skin: 0xdcb4a0 }, bare: false,
   overrides: { elbow: [[0.24, 1.06, 0.06], [-0.22, 1.07, -0.02]], wrist: [[0.24, 1.12, 0.18], [-0.23, 0.82, 0.03]] } },
 { h: 1.68, build: 'adult', outfit: 'gown', hair: 'long', seed: 38, hem: 0.08, colors: { cloth: 0xc8d2d8, hair: 0x3a2a22, skin: 0xe6c4b0 }, bare: true, glow: 0x6a8a94, glowAmt: 0.06 }];
const figs = [];
FIG.forEach((f, i) => {
  const p = P[i], g = new THREE.Group(); g.position.x = X(i); s.add(g);
  const man = U.human({ pose: 'stand', res: 100, headRes: 68, flatHem: true, flare: 0.75, ...f }); g.add(man); figs.push(man);
  const sc = f.h / 1.7, J = (a) => V(a[0] * sc, a[1] * sc, a[2] * sc), ud = man.userData;
  // coloured back rim plus a soft cold front fill, so faces read without losing the silhouette
  const rim = new THREE.SpotLight(p.c, 55, 10, 0.55, 0.7, 1.4); rim.position.set(X(i) + (i % 2 ? 0.4 : -0.4), 3.4, -2.2); rim.target.position.set(X(i), 1.1, 0.2); s.add(rim, rim.target);
  const glow = U.glowSprite(p.c, 1, 0.2); if (glow) { glow.position.set(X(i), 1.45, -2.4); glow.scale.set(2.4, 3.8, 1); s.add(glow); }
  // props, in the figure's own frame
  const wr = ud.wrist;
  if (i === 0) { // paper lantern, lit
    const lan = add(g, new THREE.LatheGeometry([[0, -0.12], [0.1, -0.11], [0.13, -0.04], [0.13, 0.04], [0.1, 0.11], [0, 0.12]].map(([x, y]) => new THREE.Vector2(x, y)), 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 2.3, 0.75) }), wr[0].x + 0.04, wr[0].y - 0.2, wr[0].z + 0.05);
    rod(g, V(wr[0].x + 0.04, wr[0].y - 0.02, wr[0].z + 0.05), V(wr[0].x + 0.04, wr[0].y - 0.08, wr[0].z + 0.05), 0.004, prop(0x222222));
    const pl = new THREE.PointLight(0xffa850, 3.5, 4, 1.6); pl.position.copy(lan.position).add(V(0, 0, 0.15)); g.add(pl); }
  if (i === 1) { // pewter tankard, bar towel over the shoulder
    const t = add(g, new THREE.CylinderGeometry(0.055, 0.06, 0.15, 20, 1, true), prop(0x8a8a88, 0.3, { metalness: 0.9, side: THREE.DoubleSide }), wr[0].x + 0.01, wr[0].y + 0.02, wr[0].z + 0.04);
    add(g, new THREE.TorusGeometry(0.04, 0.009, 8, 16, Math.PI), prop(0x8a8a88, 0.3, { metalness: 0.9 }), wr[0].x + 0.07, wr[0].y + 0.02, wr[0].z + 0.04, 0, 0, -Math.PI / 2);
    const tw = add(g, new THREE.PlaneGeometry(0.13, 0.42, 4, 12), prop(0xd8d0c0, 0.9, { side: THREE.DoubleSide, sheen: 1, sheenColor: new THREE.Color(0xffffff) }), -0.17, 1.24 * sc, 0.06, 0, 0, 0.12);
    const pa = tw.geometry.attributes.position; for (let k = 0; k < pa.count; k++) pa.setZ(k, 0.02 * Math.sin(pa.getX(k) * 40 + pa.getY(k) * 6)); tw.geometry.computeVertexNormals(); }
  if (i === 2) { // walking cane with a crook
    const top = V(wr[0].x + 0.01, wr[0].y - 0.03, wr[0].z + 0.02), wood = prop(0x3a2418, 0.35, { clearcoat: 0.8 });
    rod(g, top, V(top.x + 0.06, 0.0, top.z + 0.06), 0.013, wood);
    add(g, new THREE.TorusGeometry(0.045, 0.013, 10, 20, Math.PI), wood, top.x - 0.045, top.y, top.z, 0, 0, 0); }
  if (i === 4) { // a bike lock, hanging from her hand
    add(g, new THREE.TorusGeometry(0.12, 0.016, 10, 28, Math.PI * 1.3), prop(0x2a2a2c, 0.3, { metalness: 0.7, clearcoat: 1 }), wr[0].x + 0.03, wr[0].y - 0.16, wr[0].z + 0.02, 0, 0.3, Math.PI * 1.15); }
  if (i === 5) { // notebook held at the chest
    add(g, new THREE.BoxGeometry(0.12, 0.17, 0.018), prop(0x1a1a1c, 0.6), wr[0].x - 0.02, wr[0].y + 0.06, wr[0].z + 0.05, -0.3, 0, 0.1);
    add(g, new THREE.BoxGeometry(0.11, 0.16, 0.006), prop(0xe8e0d0, 0.9), wr[0].x - 0.02, wr[0].y + 0.06, wr[0].z + 0.062, -0.3, 0, 0.1); }
  if (i === 6) { // T-handle sluice key, and a glint off his glasses
    const iron = prop(0x3a3a3e, 0.45, { metalness: 0.8 }), x = wr[0].x + 0.02, z = wr[0].z + 0.03;
    rod(g, V(x, 0.0, z), V(x, 1.86, z), 0.016, iron); rod(g, V(x - 0.16, 1.86, z), V(x + 0.16, 1.86, z), 0.018, iron);
    const hd = ud.head, gl = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.2, 3.0) });
    for (const sx of [-1, 1]) add(g, new THREE.TorusGeometry(0.022 * sc, 0.003, 6, 20), gl, hd.x + sx * 0.032 * sc, hd.y + 0.01 * sc, hd.z + 0.105 * sc);
    add(g, new THREE.BoxGeometry(0.018 * sc, 0.003, 0.003), gl, hd.x, hd.y + 0.013 * sc, hd.z + 0.108 * sc); }
  if (i === 7) { // barefoot, the faint cold light of the one who walks
    const pl = new THREE.PointLight(0x9fe6ee, 1.2, 2.5, 1.6); pl.position.set(0, 1.0, 0.6); g.add(pl); }
});
// cold front fill and a low key that shapes faces and folds
const fill = new THREE.DirectionalLight(0x8a9ab8, 0.55); fill.position.set(-4, 5, 12); s.add(fill);
const key = U.keyLight(s, { dir: [0.25, -0.45, -0.85], color: 0xc8c0d8, intensity: 0.35, size: 14, target: V(0, 1, 0), dist: 20 });
s.add(new THREE.HemisphereLight(0x2a3040, 0x080808, 0.25));
// paper lanterns drifting far back, each with its own lathe body
[[-6.2,3.3,-6],[-3.9,4.1,-8],[-1.2,3.6,-7],[1.6,4.4,-9],[3.8,3.4,-6.5],[6.4,4.0,-8],[-5,4.6,-10],[0.3,3.1,-5.5],[5.3,4.7,-10]].forEach(([x,y,z],k)=>{
  const b = 0.35 + 0.25 * (k % 3); const m = new THREE.Mesh(new THREE.LatheGeometry([[0, -0.1], [0.09, -0.09], [0.115, 0], [0.09, 0.09], [0, 0.1]].map(([a, c]) => new THREE.Vector2(a, c)), 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4 * b, 1.7 * b, 0.5 * b) }));
  m.position.set(x, y, z); s.add(m); });
U.pointMotes(s, { n: 900, min: [-9, 0.2, -8], max: [9, 6, 3], col: [1.0, 0.9, 0.8], size: 0.012, opacity: 0.35 });
P.forEach((p, i) => { const v = new THREE.Vector3(X(i), 0, 0).project(cam); const d = document.createElement('div'); d.className = 'lab'; d.style.left = ((v.x + 1) / 2 * W) + 'px';
  const col = '#' + new THREE.Color(p.c).getHexString(); d.innerHTML = `<div class="n">${p.n}</div><div class="a" style="color:${col}">${p.a}</div><div class="h">${p.h}</div><div class="f">fears ${p.f}</div>`; document.body.appendChild(d); });
const lc = (hex, k) => { const q = new THREE.Color(hex); return [q.r * k, q.g * k, q.b * k]; };
U.finish(ctx, { fogDensity: 0.035, box: [[-9, -0.5, -9], [9, 6, 3]], key: { cam: key.cam, dir: key.dir, color: [0.25, 0.25, 0.32], g: 0.5 },
  lamps: [{ pos: V(-4.4, 2.6, -2.4), color: lc(0xf2b35b, 1.4) }, { pos: V(0.8, 2.6, -2.4), color: lc(0xef6a5a, 1.4) }, { pos: V(4.0, 2.6, -2.4), color: lc(0x7fb0e8, 1.2) }, { pos: V(5.6, 2.4, -2.4), color: lc(0x9fe6ee, 1.0) }],
  ambient: [0.004, 0.004, 0.006], expK: 1.1, vig: 1.0, bloomAmt: 0.08 });
</script></body></html>"""
open('/home/user/render/scenes/01_dreamers_lineup.html', 'w').write(head + js)
print('ok')
