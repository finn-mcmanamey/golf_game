// 06b The final scene: under the ice of the Mere. Gordon's car lies nose-down in the silt. In the back seat sits Theo
// aged nine, buckled in, the paper lantern with DAD on it in his lap. Theo (twelve) kneels at the window with his hand
// on the glass. The Keeper's ring of keys hangs from the door lock. Light falls through the cracks in the ice.
import { THREE, Pipeline, keyLight, rng, C, stage, mesh, std, glowMat, tex, grain, figure, theoHand, viewFill, glowSprite, motes, loadFonts, finish, orient, RoundedBoxGeometry } from './06b_lib.js';
import { human, Shape, sculpt, noise3, fbm3, V } from './up_lib.js';
await loadFonts();
const { W, H, r, scene, cam } = stage({ fov: 64, bg: [0.004, 0.018, 0.02], env: 0.035 });
const R = rng(808);

// ---- the silt bed and three centuries of sunk lanterns ----
const siltT = tex(512, 512, (g, w, h) => { g.fillStyle = '#3a3a2c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h, rr = 8 + R() * 50; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(${R() < 0.5 ? '20,24,18' : '90,86,64'},0.25)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } grain(g, w, h, R, 14); }, { repeat: [8, 8] });
const sg = new THREE.PlaneGeometry(80, 80, 120, 120); { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 0.4) * 0.12 + Math.sin(y * 0.33 + x * 0.2) * 0.18 + Math.sin(x * 1.7 + y * 1.3) * 0.03); } sg.computeVertexNormals(); }
mesh(sg, std(0xffffff, { map: siltT, roughness: 0.95 }), 0, 0, -10, -Math.PI / 2);
const lanT = tex(256, 256, (g, w, h) => { g.fillStyle = '#7a7058'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(30,28,20,0.6)'; g.lineWidth = 3; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } grain(g, w, h, R, 24); });
const lanM = std(0xffffff, { map: lanT, roughness: 0.9, side: THREE.DoubleSide });
for (let i = 0; i < 70; i++) { const a = R() * 6.28, d = 2.5 + R() * 16; const x = Math.cos(a) * d - 1, z = Math.sin(a) * d - 3;
  const l = mesh(new THREE.CylinderGeometry(0.18 + R() * 0.08, 0.2, 0.32, 10, 1, true), lanM, x, 0.1, z, (R() - 0.5) * 2.4, R() * 3, (R() - 0.5) * 2.4); l.scale.y = 0.4 + R() * 0.7; }
for (let i = 0; i < 26; i++) mesh(new THREE.DodecahedronGeometry(0.15 + R() * 0.4, 0), std(0x2a2c26, { roughness: 0.8 }), (R() - 0.5) * 24, 0.05, -2 - R() * 18, R(), R(), R());
// reeds and weed reaching up
for (let i = 0; i < 40; i++) { const x = (R() - 0.5) * 22, z = -4 - R() * 14, hgt = 1 + R() * 3.5; const c = new THREE.CatmullRomCurve3([new THREE.Vector3(x, 0, z), new THREE.Vector3(x + (R() - 0.5) * 0.4, hgt * 0.5, z), new THREE.Vector3(x + (R() - 0.5) * 0.8, hgt, z + (R() - 0.5) * 0.5)]);
  mesh(new THREE.TubeGeometry(c, 10, 0.015 + R() * 0.02, 5), std(0x1e2a20, { roughness: 0.8 }), 0, 0, 0); }

// ---- the ice: irregular floes (a jittered grid, each cell shrunk by its own gap) with light in the cracks ----
const iceT = tex(512, 512, (g, w, h) => { g.fillStyle = '#5a8a8e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { g.strokeStyle = `rgba(220,240,240,${R() * 0.3})`; g.lineWidth = 1 + R() * 2; g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - 0.5) * 80; y += (R() - 0.5) * 80; g.lineTo(x, y); } g.stroke(); } grain(g, w, h, R, 10); });
const iceM = std(0xffffff, { map: iceT, roughness: 0.15, emissive: C(0x2e5a5e), emissiveIntensity: 0.25 });
const IY = 7.0, CS = 2.6, NX = 14, NZ = 12, ca = Math.cos(0.45), sa = Math.sin(0.45);
const corner = []; for (let i = 0; i <= NX; i++) { corner[i] = []; for (let j = 0; j <= NZ; j++) corner[i][j] = [(i - NX / 2) * CS + (R() - 0.5) * CS * 0.7, (j - NZ + 3) * CS + (R() - 0.5) * CS * 0.7]; }
for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
  const q = [corner[i][j], corner[i + 1][j], corner[i + 1][j + 1], corner[i][j + 1]];
  const cx = q.reduce((s, v) => s + v[0], 0) / 4, cz = q.reduce((s, v) => s + v[1], 0) / 4;
  const wx = cx * ca - cz * sa - 1, wz = cx * sa + cz * ca - 2;
  const near = Math.hypot(wx + 1, wz + 2) < 6;                       // wider leads over the car so the shafts find it
  const k = 1 - (near ? 0.06 + R() * 0.14 : 0.02 + R() * 0.05);
  const sh = new THREE.Shape(q.map(([x, z]) => new THREE.Vector2(cx + (x - cx) * k, -(cz + (z - cz) * k))));
  const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.45 + R() * 0.2, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 });
  const m = mesh(eg, iceM, 0, IY + (R() - 0.5) * 0.3, 0, Math.PI / 2, 0, 0); m.rotation.set(Math.PI / 2 + (R() - 0.5) * 0.05, 0, 0); m.position.x = -1; m.position.z = -2;
  m.rotation.order = 'YXZ'; m.rotation.y = 0.45; }

// caustics: a projected Voronoi-edge pattern from a spotlight above the ice (drawing only)
const caus = tex(512, 512, (g, w, h) => { const pts = []; for (let i = 0; i < 70; i++) pts.push([R() * w, R() * h]); const img = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let f1 = 1e9, f2 = 1e9; for (const [px, py] of pts) { let dx = Math.abs(x - px), dy = Math.abs(y - py); dx = Math.min(dx, w - dx); dy = Math.min(dy, h - dy); const d = dx * dx + dy * dy; if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d; }
    const e = Math.sqrt(f2) - Math.sqrt(f1); const v = Math.min(255, 255 * Math.exp(-e * 0.22) + 18); const o = (y * w + x) * 4; img.data[o] = v * 0.85; img.data[o + 1] = v; img.data[o + 2] = v; img.data[o + 3] = 255; }
  g.putImageData(img, 0, 0); }, { srgb: false });
const cl = new THREE.SpotLight(0xcfeeea, 26, 30, 0.75, 0.5, 1.2); cl.position.set(-1.2, 13, -2.2); cl.target.position.set(-1.2, 0, -2.6); cl.map = caus; cl.castShadow = true; cl.shadow.mapSize.set(1024, 1024); cl.shadow.bias = -0.0005; scene.add(cl, cl.target);

// ---- Gordon's car, nose-down in the silt ----
const car = new THREE.Group(); car.position.set(-0.6, 0.55, -2.0); car.rotation.set(0.04, 0.22, -0.11); scene.add(car);
const paint = std(0x5a6a72, { roughness: 0.45, metalness: 0.35 });   // faded blue-grey, silted
const siltCoat = std(0x4a4a3c, { roughness: 0.9 });
const LH = 0.86; // car half-width
// upgraded: one sculpted body (signed-distance car, meshed by marching cubes): rounded wings, a soft shoulder into the
// greenhouse, real wheel arches, a swage line, and hollow window openings, then silted and rust-streaked by vertex colour.
{ const S = new Shape(), PAINT = 1, TRIM = 2;
  S.rbox(V(0, 0.6, 0), 2.12, 0.34, LH, 0.2, { id: PAINT, k: 0.0 });
  S.ell(V(1.55, 0.72, 0), 0.75, 0.26, LH * 0.98, { id: PAINT, k: 0.25 });                      // the bonnet crown
  S.ell(V(-1.75, 0.76, 0), 0.55, 0.26, LH * 0.98, { id: PAINT, k: 0.25 });                     // the boot
  for (const sd of [-1, 1]) for (const x of [1.35, -1.45]) S.ell(V(x, 0.55, sd * (LH - 0.06)), 0.5, 0.34, 0.1, { id: PAINT, k: 0.12 }); // wing swell over the wheels
  S.rbox(V(-0.86, 1.22, 0), 1.18, 0.27, LH - 0.02, 0.16, { id: PAINT, k: 0.14, rot: [0, 0, 0.0] }); // greenhouse
  S.rbox(V(0.42, 1.05, 0), 0.32, 0.26, LH - 0.06, 0.12, { id: PAINT, k: 0.12, rot: [0, 0, 0.75] }); // windscreen rake
  S.rbox(V(-0.86, 1.0, 0), 1.08, 0.4, LH - 0.08, 0.1, { id: PAINT, k: 0.03, sub: true });        // hollow cabin
  S.rbox(V(0.38, 1.12, 0), 0.24, 0.2, LH - 0.12, 0.08, { id: PAINT, k: 0.03, sub: true, rot: [0, 0, 0.75] });
  for (const sd of [-1, 1]) { S.rbox(V(-0.92, 1.21, sd * LH), 0.5, 0.22, 0.12, 0.06, { k: 0.02, sub: true }); S.rbox(V(-1.79, 1.21, sd * LH), 0.26, 0.22, 0.12, 0.06, { k: 0.02, sub: true }); }
  S.rbox(V(0.52, 1.16, 0), 0.12, 0.16, LH - 0.18, 0.05, { k: 0.02, sub: true, rot: [0, 0, 0.75] }); // windscreen opening
  S.rbox(V(-2.0, 1.2, 0), 0.12, 0.17, LH - 0.2, 0.05, { k: 0.02, sub: true, rot: [0, 0, -0.5] });   // rear window
  for (const sd of [-1, 1]) for (const x of [1.35, -1.45]) S.cone(V(x, 0.22, sd * (LH + 0.2)), V(x, 0.22, sd * (LH - 0.35)), 0.43, 0.43, { k: 0.04, sub: true }); // wheel arches
  for (const sd of [-1, 1]) S.cone(V(-2.1, 0.8, sd * (LH + 0.025)), V(2.1, 0.78, sd * (LH + 0.025)), 0.03, 0.03, { k: 0.015, sub: true }); // swage line
  const tint = (x, y, z, c) => {
    const n = fbm3(x * 2.2, y * 2.2, z * 2.2, 3), streak = Math.max(0, noise3(x * 9, 3.3, z * 9)) * Math.max(0, 1.2 - y) * 0.6;
    let k = [0.1, 0.135, 0.16]; // faded blue-grey paint (#5a6a72), linear
    k = k.map((q, i) => q * (1 - streak * 0.5) + [0.09, 0.045, 0.02][i] * streak * 0.5);   // rust and silt run down from the seams
    return k.map((q) => q * (0.85 + 0.15 * n)); };
  const geo = sculpt(S, { res: 210, pad: 0.06, tint, palette: { [PAINT]: [1, 1, 1, 0] } });
  // silt settled on everything that faces up (vertex colour from the normal, so it follows the curves)
  const nA = geo.attributes.normal, cA = geo.attributes.color, pA = geo.attributes.position;
  for (let i = 0; i < nA.count; i++) { const up = nA.getY(i), x = pA.getX(i), z = pA.getZ(i), k = Math.min(1, Math.max(0, (up - 0.35) * 2.2 + 0.35 * noise3(x * 3, 1, z * 3)));
    cA.setXYZ(i, cA.getX(i) * (1 - k) + 0.07 * k, cA.getY(i) * (1 - k) + 0.068 * k, cA.getZ(i) * (1 - k) + 0.045 * k); }
  const body = mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.25, clearcoat: 0.35, clearcoatRoughness: 0.35 }), 0, 0, 0, 0, 0, 0, car);
  // chrome: bumpers, window trim, hub caps
  const chrome = std(0x9aa0a4, { metalness: 0.95, roughness: 0.28 });
  for (const x of [2.18, -2.18]) mesh(new RoundedBoxGeometry(0.12, 0.12, LH * 2 + 0.08, 3, 0.05), chrome, x, 0.42, 0, 0, 0, 0, car);
  const headM = std(0xcfd8d0, { roughness: 0.1, metalness: 0.3, emissive: C(0x203030), emissiveIntensity: 0.3 });
  for (const sd of [-1, 1]) { mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 24), chrome, 2.13, 0.72, sd * 0.55, 0, 0, Math.PI / 2, car); mesh(new THREE.SphereGeometry(0.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), headM, 2.16, 0.72, sd * 0.55, 0, 0, -Math.PI / 2, car); }
}
const glass = new THREE.MeshPhysicalMaterial({ color: 0x8ab8b8, roughness: 0.08, metalness: 0.0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 2 });
for (const sd of [-1, 1]) { mesh(new THREE.PlaneGeometry(1.0, 0.44), glass, -0.92, 1.21, sd * (LH - 0.04), 0, 0, 0, car); mesh(new THREE.PlaneGeometry(0.52, 0.44), glass, -1.79, 1.21, sd * (LH - 0.04), 0, 0, 0, car); }
// door seams, handle and the lock
mesh(new THREE.BoxGeometry(0.01, 0.62, 0.006), std(0x10161a), -0.38, 0.62, LH + 0.003, 0, 0, 0, car); mesh(new THREE.BoxGeometry(0.01, 0.62, 0.006), std(0x10161a), -1.45, 0.62, LH + 0.003, 0, 0, 0, car);
mesh(new RoundedBoxGeometry(0.2, 0.04, 0.04, 2, 0.015), std(0x9aa0a4, { metalness: 0.9, roughness: 0.3 }), -0.72, 0.9, LH + 0.025, 0, 0, 0, car);
mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 10), std(0x9aa0a4, { metalness: 0.9, roughness: 0.3 }), -0.5, 0.9, LH + 0.02, Math.PI / 2, 0, 0, car);
// wheels half in the silt
for (const [x, sd] of [[1.35, 1], [-1.45, 1], [1.35, -1], [-1.45, -1]]) { const t = mesh(new THREE.TorusGeometry(0.27, 0.085, 14, 36), std(0x141616, { roughness: 0.85 }), x, 0.24, sd * (LH - 0.1), 0, 0, 0, car); t.scale.z = 1.4;
  mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.2, 28), std(0x2a2e30, { roughness: 0.6, metalness: 0.4 }), x, 0.24, sd * (LH - 0.1), Math.PI / 2, 0, 0, car);
  mesh(new THREE.SphereGeometry(0.15, 24, 10, 0, Math.PI * 2, 0, 0.7), std(0x8a9094, { metalness: 0.9, roughness: 0.35 }), x, 0.24, sd * (LH - 0.06), sd * Math.PI / 2, 0, 0, car); }
// lights and plate
for (const sd of [-1, 1]) mesh(new RoundedBoxGeometry(0.06, 0.14, 0.3, 2, 0.025), std(0x5a1a16, { roughness: 0.25 }), -2.14, 0.8, sd * 0.55, 0, 0, 0, car);
// silt drifted over the bonnet and roof edge
for (let i = 0; i < 10; i++) { const b = mesh(new THREE.SphereGeometry(0.22 + R() * 0.25, 18, 10), siltCoat, 1.1 + R() * 0.9, 0.93 + R() * 0.03, (R() - 0.5) * 1.2, 0, 0, 0, car); b.scale.y = 0.16; }
// interior: seats, the boy, the lantern
const seatM = new THREE.MeshPhysicalMaterial({ color: 0x3a302a, roughness: 0.75, sheen: 0.6, sheenColor: new THREE.Color(0x8a7a6a) });
mesh(new RoundedBoxGeometry(0.5, 0.75, LH * 2 - 0.25, 3, 0.08), seatM, -1.55, 0.85, 0, 0, 0, 0.12, car);
mesh(new RoundedBoxGeometry(0.6, 0.2, LH * 2 - 0.25, 3, 0.06), seatM, -1.2, 0.55, 0, 0, 0, 0, car);
mesh(new RoundedBoxGeometry(0.4, 0.8, 0.6, 3, 0.08), seatM, -0.15, 0.9, 0.38, 0, 0, 0.12, car); mesh(new RoundedBoxGeometry(0.4, 0.8, 0.6, 3, 0.08), seatM, -0.15, 0.9, -0.38, 0, 0, 0.12, car);
// upgraded: Theo at nine, sculpted seated and buckled in, turned toward the window, the lantern held in his lap
const bs = 1.28 / 1.7;
const boy = human({ h: 1.28, build: 'child', outfit: 'shirt', pose: 'sit', hair: 'short', seed: 9, res: 112, headRes: 84, glow: 0xffd9a0, glowAmt: 0.012,
  colors: { cloth: 0x2c3a4e, skin: 0xe8c8b0, hair: 0x5a3a24 }, overrides: { elbow: [[0.21, 0.66, 0.08], [-0.21, 0.66, 0.08]], wrist: [[0.15, 0.74, 0.3], [-0.15, 0.74, 0.3]], tilt: 0.05, head: [0.02, 1.1, -0.02] } });
boy.position.set(-1.15, 0.3, 0.05); boy.rotation.y = 0.95; car.add(boy);
{ const c = new THREE.CatmullRomCurve3([V(0.17, 0.93, -0.06), V(0.02, 0.78, 0.07), V(-0.15, 0.55, 0.1)].map((v) => v.multiplyScalar(bs)));
  const sb = new THREE.Mesh(new THREE.TubeGeometry(c, 20, 0.014, 6), std(0x15181c, { roughness: 0.6 })); sb.scale.set(1, 1, 1); boy.add(sb); }   // the seatbelt, still buckled
// the lantern: paper, unlit, DAD written on it in a child's hand
const dadT = tex(512, 256, (g, w, h) => { g.fillStyle = '#efe4cc'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,100,70,0.35)'; g.lineWidth = 3; for (let y = 0; y < h; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.fillStyle = '#20263a'; g.font = '62px "Nothing You Could Do"'; g.textAlign = 'center'; g.fillText('DAD', 256, 160); grain(g, w, h, R, 12); });
{ const lg2 = new THREE.CylinderGeometry(0.1, 0.1, 0.3, 24, 6, true); const lp = lg2.attributes.position; for (let i = 0; i < lp.count; i++) { const y = lp.getY(i) / 0.15, k = 1 + 0.22 * (1 - y * y); lp.setX(i, lp.getX(i) * k); lp.setZ(i, lp.getZ(i) * k); } lg2.computeVertexNormals();
  const lm = std(0xffffff, { map: dadT, roughness: 0.9, emissive: C(0xffd9a0), emissiveIntensity: 0.25, emissiveMap: dadT, side: THREE.DoubleSide }); mesh(lg2, lm, 0, 0.76 * bs, 0.33 * bs, 0.05, Math.PI - 0.35, 0.05, boy);
  for (const y of [-0.15, 0.15]) mesh(new THREE.TorusGeometry(0.1, 0.008, 6, 24), std(0x3a3022), 0, 0.76 * bs + y, 0.33 * bs, Math.PI / 2, 0, 0, boy); }
mesh(new THREE.TorusGeometry(0.05, 0.005, 6, 16, Math.PI), std(0x3a3022), 0, 0.76 * bs + 0.15, 0.33 * bs, 0, 0, 0, boy);
const boyL = new THREE.PointLight(0xffd9a0, 0.9, 1.6, 2); boyL.position.set(-1.2, 1.32, 0.45);
mesh(new THREE.BoxGeometry(2.3, 0.03, LH * 2 - 0.22), seatM, -0.85, 1.4, 0, 0, 0, 0, car);   // headliner
const sheenT = tex(256, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { const x = 40 + i * 70 + R() * 20; const gr = g.createLinearGradient(x, 0, x + 40, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(160,200,200,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.save(); g.transform(1, 0, -0.5, 1, 0, 0); g.fillRect(x, 0, 40 + i * 8, h); g.restore(); } });
mesh(new THREE.PlaneGeometry(1.0, 0.46), new THREE.MeshBasicMaterial({ map: sheenT, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }), -0.92, 1.21, LH - 0.02, 0, 0, 0, car); car.add(boyL);
// the Keeper's keys hanging from the door lock
const keys = new THREE.Group(); keys.position.set(-0.5, 0.97, LH + 0.1); keys.rotation.set(0, 0, 0.18); car.add(keys);
const ironK = std(0x5a564c, { metalness: 0.7, roughness: 0.5 });
mesh(new THREE.TorusGeometry(0.07, 0.008, 6, 20), ironK, 0, -0.07, 0, 0, 0, 0, keys);
for (let k = 0; k < 5; k++) { const kg = new THREE.Group(); kg.position.set(0, -0.12, 0); kg.rotation.z = (k - 2) * 0.22; keys.add(kg);
  mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 12), ironK, 0, -0.03, 0, 0, 0, 0, kg); mesh(new THREE.BoxGeometry(0.012, 0.14 + k * 0.01, 0.01), ironK, 0, -0.12, 0, 0, 0, 0, kg); mesh(new THREE.BoxGeometry(0.035, 0.02, 0.01), ironK, 0.015, -0.18 - k * 0.005, 0, 0, 0, 0, kg); }

// ---- viewmodel: Theo, twelve, seven gold threads, his hand flat on the glass ----
scene.updateMatrixWorld(true);
const N = new THREE.Vector3(0, 0, 1).transformDirection(car.matrixWorld), UP = new THREE.Vector3(0, 1, 0).transformDirection(car.matrixWorld), FW = new THREE.Vector3(1, 0, 0).transformDirection(car.matrixWorld);
const W0 = car.localToWorld(new THREE.Vector3(-0.95, 1.2, LH - 0.04));
cam.position.copy(W0).addScaledVector(N, 1.1).addScaledVector(FW, 0.22).addScaledVector(UP, 0.04);
cam.lookAt(W0.clone().addScaledVector(FW, 0.02).addScaledVector(UP, 0.08)); cam.updateMatrixWorld(true);
const vm = [];
// his hand flat on the glass, fingers spread, the arm coming in from lower right
const lh = theoHand({ pose: 'open', side: -1, lucid: 3, threads: 7 }); scene.add(lh);
const touch = W0.clone().addScaledVector(FW, 0.27).addScaledVector(UP, 0.06).addScaledVector(N, 0.035);
lh.position.copy(touch).addScaledVector(UP, -0.06);
const elbow = new THREE.Vector3(0.3, -0.5, -0.15).applyMatrix4(cam.matrixWorld);
const fwd = touch.clone().sub(elbow).normalize().addScaledVector(UP, 0.9).normalize();
orient(lh, fwd.toArray(), N.clone().negate().toArray()); vm.push(lh);
lh.traverse((o) => { if (o.isMesh) o.castShadow = false; });
const handL = new THREE.PointLight(0xffd9a0, 0.35, 0.6, 2); handL.position.copy(touch).addScaledVector(N, -0.25); scene.add(handL); // the boy's warmth on Theo's palm
const camFill = new THREE.PointLight(0xbfe0e4, 1.4, 2.6, 2); camFill.position.set(0.1, 0.25, 0.1); cam.add(camFill);
viewFill(cam, 0xcfe8ec, 0.25);
cam.updateMatrixWorld(true); scene.updateMatrixWorld(true);

// bubbles and silt motes
motes(scene, { n: 900, min: [-6, 0, -12], max: [5, 6.5, 2], col: [0.7, 0.95, 0.9], size: 0.014, opacity: 0.5 });
const bub = []; for (let i = 0; i < 60; i++) { const x = -1.4 + (R() - 0.5) * 0.6, y = 1.6 + R() * 4.5, z = -1.6 + (R() - 0.5) * 0.6; mesh(new THREE.SphereGeometry(0.004 + R() * 0.012, 8, 6), new THREE.MeshBasicMaterial({ color: C(0xcfe8ec, 1.2), transparent: true, opacity: 0.45, toneMapped: false }), x, y, z); }
scene.add(new THREE.HemisphereLight(0x2e5a5e, 0x0a1414, 0.55));
const key = keyLight(scene, { dir: [0.18, -1, -0.12], color: C(0xcfe8ec), intensity: 2.4, size: 14, target: new THREE.Vector3(-1, 0, -3), dist: 16 });
const lamps = [{ pos: new THREE.Vector3(-1.2, 1.3, -1.7), color: [0.9, 0.7, 0.45] }];
const fog = { density: 0.12, falloff: 0.0, baseY: 0, noiseAmt: 0.6, noiseScale: 0.35, ambient: [0.03, 0.09, 0.095], lamps, lampG: 0.2, maxDist: 40, steps: 72,
  key: { cam: key.cam, dir: key.dir, color: [2.2, 3.4, 3.4], g: 0.55 }, box: [[-30, -0.5, -40], [30, IY - 0.3, 10]] };
const pipe = new Pipeline(r, scene, cam, W, H, fog, { exposure: 1.4, bloomAmt: 0.05, sat: 0.95, punch: 1.05, vignette: 0.75, grain: 0.035,
  shadowTint: [0.92, 1.02, 1.06], highTint: [1.06, 1.0, 0.9], lift: 0.01, aoAmt: 0.6 });
await finish(pipe);
