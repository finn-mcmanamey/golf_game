// Copy of 05_lib.js for image pass 2: identical except the tell colour MAG is amber #FFA23A and the Wardrobe's gap is dark amber.
// Chapter 05 bestiary: shared creature builders + scene helpers (three.js, primitives + deformation).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export { THREE };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- materials ----------
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({
  color, roughness: o.r ?? 0.85, metalness: o.m ?? 0, emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 1,
  side: o.side ?? THREE.FrontSide, transparent: !!o.op, opacity: o.op ?? 1, flatShading: !!o.flat, map: o.map ?? null,
  depthWrite: o.dw ?? true });
export const glow = (color, k = 3, op = 1) => new THREE.MeshBasicMaterial({
  color: new THREE.Color(color).multiplyScalar(k), toneMapped: false, transparent: op < 1, opacity: op,
  depthWrite: op >= 1, blending: op < 1 ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide });
export const MAG = 0xffa23a,  // image pass 2: tell amber (canon ruling 12); was magenta 0xff2a8a
  EMBER = 0xff5a2a, GOLD = 0xffc46a, CYAN = 0x5fe0ff, COLD = 0x9fc8ff, SICK = 0x9cff6a;

// ---------- geometry helpers ----------
function n3(x, y, z) { return Math.sin(x * 1.7 + y * 3.1) * 0.5 + Math.sin(y * 2.3 + z * 1.3 + 1.7) * 0.3 + Math.sin(z * 2.9 + x * 2.1 + 0.5) * 0.2; }
export function wobble(geo, amp = 0.03, freq = 3, seed = 0) { // radial noise from the centre: keeps UVs and seams closed
  geo.computeBoundingBox(); const ctr = geo.boundingBox.getCenter(new THREE.Vector3());
  const p = geo.attributes.position, v = new THREE.Vector3(), d = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); d.copy(v).sub(ctr); if (d.lengthSq() < 1e-8) continue; d.normalize();
    const k = n3(v.x * freq + seed, v.y * freq - seed, v.z * freq + seed * 0.5) * amp;
    v.addScaledVector(d, k); p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals(); return geo;
}
export function mk(geo, mat, x = 0, y = 0, z = 0, parent, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = shadow;
  if (parent) parent.add(m); return m;
}
export function tube(points, r, mat, parent, seg = 32, radial = 8, taper = false) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => p.isVector3 ? p : V(...p)));
  let g = new THREE.TubeGeometry(curve, seg, r, radial, false);
  if (taper) { // thin the tube toward its end
    const p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const t = Math.floor(i / (radial + 1)) / seg; curve.getPointAt(Math.min(t, 1), c);
      v.fromBufferAttribute(p, i).sub(c).multiplyScalar(1 - 0.85 * t).add(c); p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
  }
  return mk(g, mat, 0, 0, 0, parent);
}
export function lathe(profile, mat, parent, seg = 28, amp = 0, seed = 0) {
  let g = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), seg);
  if (amp) g = wobble(g, amp, 4, seed);
  return mk(g, mat, 0, 0, 0, parent);
}
export function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t;
}
let seedv = 7; export const rnd = () => (seedv = (seedv * 16807) % 2147483647) / 2147483647;

// ---------- textures ----------
export const paperTex = (stamp = 'OVERDUE') => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#e9e0c9'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(120,100,70,${Math.random() * 0.06})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
  g.fillStyle = '#5a5448'; for (let y = 30; y < h - 20; y += 14) g.fillRect(20, y, 90 + Math.random() * 120, 3);
  g.save(); g.translate(150, 150); g.rotate(-0.35); g.strokeStyle = '#b0102a'; g.lineWidth = 6; g.strokeRect(-80, -26, 160, 52);
  g.fillStyle = '#b0102a'; g.font = 'bold 34px DejaVu Sans'; g.textAlign = 'center'; g.fillText(stamp, 0, 12); g.restore();
});
export const woodTex = (base = '#3b2418') => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '120,80,50'},${0.08 + Math.random() * 0.12})`; g.lineWidth = 1 + Math.random() * 3;
    const x = Math.random() * w; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y * 0.02 + i) * 6, y); g.stroke(); }
});
export const wallpaperTex = (bg = '#2b3a3a', fg = '#3d5048') => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg;
  for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { const ox = (y / 64) % 2 ? 32 : 0;
    g.beginPath(); g.ellipse(x + ox + 16, y + 20, 7, 13, 0, 0, Math.PI * 2); g.fill(); g.fillRect(x + ox + 15, y + 30, 2, 18);
    g.beginPath(); g.ellipse(x + ox + 9, y + 40, 6, 3, -0.6, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(x + ox + 23, y + 40, 6, 3, 0.6, 0, 6.3); g.fill(); }
  for (let x = 0; x < w; x += 4) { g.fillStyle = `rgba(0,0,0,${0.04 + 0.04 * Math.sin(x)})`; g.fillRect(x, 0, 2, h); }
  const gr = g.createLinearGradient(0, h * 0.6, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(30,20,10,0.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, [4, 2]);
export const floorTex = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#3a271b'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 64) { g.fillStyle = `rgb(${50 + Math.random() * 18},${34 + Math.random() * 10},${24 + Math.random() * 8})`; g.fillRect(x + 1, 0, 62, h);
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(x, 0, 2, h); g.fillRect(x, (x * 7) % h, 64, 2);
    for (let i = 0; i < 12; i++) { g.strokeStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); const xx = x + 4 + Math.random() * 56; g.moveTo(xx, 0); g.lineTo(xx + Math.random() * 6 - 3, h); g.stroke(); } }
}, [4, 4]);

// ---------- creatures (origin = floor point under the creature, facing +z) ----------
const ivory = () => std(0xe8e0cc, { r: 0.5 });
const skinPale = () => std(0xd8cfc4, { r: 0.6 });

export function theo(o = {}) { // scale reference: Theo, 12, 1.50 m, hospital gown, faint cyan rim
  const g = new THREE.Group(), gown = std(0xb9c7cf, { r: 0.9, e: CYAN, ei: o.ei ?? 0.04 }), sk = std(0xd9b9a0, { r: 0.7 });
  lathe([[0, 0.62], [0.13, 0.66], [0.19, 0.8], [0.17, 1.05], [0.2, 1.17], [0.13, 1.24], [0, 1.25]], gown, g, 20, 0.01);
  for (const s of [-1, 1]) {
    mk(new THREE.CapsuleGeometry(0.055, 0.5, 4, 10), sk, s * 0.08, 0.33, 0, g);
    mk(new THREE.BoxGeometry(0.1, 0.06, 0.2), std(0x2a2a30), s * 0.08, 0.03, 0.04, g);
    const a = mk(new THREE.CapsuleGeometry(0.045, 0.45, 4, 10), gown, s * 0.24, 0.93, 0.02, g); a.rotation.z = s * 0.12;
    mk(new THREE.SphereGeometry(0.045, 10, 8), sk, s * 0.27, 0.66, 0.03, g);
  }
  mk(new THREE.CylinderGeometry(0.045, 0.05, 0.08, 10), sk, 0, 1.28, 0, g);
  mk(new THREE.SphereGeometry(0.11, 20, 16), sk, 0, 1.4, 0, g).scale.set(1, 1.15, 1);
  mk(wobble(new THREE.SphereGeometry(0.118, 16, 12, 0, 6.3, 0, 1.6), 0.012, 9), std(0x3a2a20), 0, 1.42, -0.01, g);
  return g;
}

export function bill(o = {}) { // Unpaid Bill: folded paper bat, red total as a mouth
  const g = new THREE.Group(), mat = std(0xffffff, { map: o.tex ?? paperTex(), side: THREE.DoubleSide, r: 0.9, e: 0x221810, ei: 1 });
  const geo = new THREE.BufferGeometry(), s = o.s ?? 1;
  const P = [[0, 0, 0.12], [0, 0, -0.14], [0.13, 0.06, 0.06], [0.26, 0.03, 0.1], [0.3, 0.08, -0.06], [0.18, -0.02, -0.08]];
  const tri = [], uv = [];
  const pts = side => P.map(([x, y, z]) => [x * side, y, z]);
  for (const side of [1, -1]) { const q = pts(side); const T = [[0, 2, 1], [2, 5, 1], [2, 3, 5], [3, 4, 5]];
    for (const t of T) for (const i of t) { tri.push(...q[i]); uv.push(0.5 + q[i][0] * 1.5, 0.5 + q[i][2] * 2.5); } }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(tri.map(v => v * 1.6 * s), 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  const w = mk(geo, mat, 0, 0, 0, g);
  const mouth = mk(new THREE.BoxGeometry(0.12 * s, 0.012 * s, 0.02 * s), glow(0xff2030, 4), 0, -0.01 * s, 0.19 * s, g);
  for (let i = -2; i <= 2; i++) { const t = mk(new THREE.ConeGeometry(0.009 * s, 0.03 * s, 5), ivory(), i * 0.022 * s, -0.025 * s, 0.19 * s, g); t.rotation.x = Math.PI; }
  for (const sx of [-1, 1]) mk(new THREE.SphereGeometry(0.012 * s, 8, 6), glow(MAG, 5), sx * 0.03 * s, 0.03 * s, 0.17 * s, g);
  g.position.y = o.y ?? 1.4; return g;
}

export function redLetter() { // Red Letter: sniper envelope with a glowing seam and wax seal eye
  const g = new THREE.Group();
  const tex = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#d9cdb2'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a4238'; for (let y = 70; y < 130; y += 16) c.fillRect(110, y, 110, 4);
    c.fillStyle = '#a3001e'; c.font = 'bold 22px DejaVu Sans'; c.fillText('FINAL DEMAND', 18, 40); });
  const env = mk(new THREE.BoxGeometry(0.5, 0.32, 0.035), [std(0xcfc3a8), std(0xcfc3a8), std(0xcfc3a8), std(0xcfc3a8), std(0xffffff, { map: tex }), std(0xcfc3a8)], 0, 0.2, 0, g);
  env.rotation.x = -0.15;
  const flapG = new THREE.BufferGeometry(); flapG.setAttribute('position', new THREE.Float32BufferAttribute([-0.25, 0, 0, 0.25, 0, 0, 0, 0.2, 0], 3)); flapG.computeVertexNormals();
  const flap = mk(flapG, std(0xc9bc9e, { side: THREE.DoubleSide }), 0, 0.36, -0.03, g); flap.rotation.x = -0.5;
  mk(new THREE.BoxGeometry(0.46, 0.014, 0.02), glow(0xff1a2a, 5), 0, 0.355, -0.005, g);
  const seal = mk(wobble(new THREE.CylinderGeometry(0.05, 0.055, 0.02, 20), 0.006, 12), std(0x8a0010, { r: 0.35, e: 0xff1020, ei: 0.8 }), 0, 0.47, -0.12, g);
  seal.rotation.x = Math.PI / 2 - 0.5; mk(new THREE.SphereGeometry(0.018, 10, 8), glow(0xffd0d0, 6), 0, 0.475, -0.105, g);
  for (let i = 0; i < 3; i++) mk(new THREE.SphereGeometry(0.012 - i * 0.003, 8, 6), std(0x8a0010, { e: 0xff1020, ei: 0.6 }), 0.01 * i, 0.4 - i * 0.05, -0.09 + i * 0.01, g);
  return g;
}

export function repoCoat() { // The Bailiff Coat: coat on a hat-stand, too-long sleeves, many pockets
  const g = new THREE.Group(), wool = std(0x2e2a26, { r: 1 }), wood = std(0x2a1a10, { r: 0.6 }), sk = std(0xcbbfae, { r: 0.6 });
  mk(new THREE.CylinderGeometry(0.025, 0.03, 1.9, 8), wood, 0, 0.95, 0, g);
  for (let i = 0; i < 3; i++) { const a = i * 2.09; const l = mk(new THREE.CylinderGeometry(0.02, 0.015, 0.5, 6), wood, Math.cos(a) * 0.18, 0.15, Math.sin(a) * 0.18, g); l.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); }
  lathe([[0.02, 1.76], [0.16, 1.72], [0.27, 1.62], [0.25, 1.4], [0.28, 1.1], [0.36, 0.8], [0.42, 0.62], [0.4, 0.6]], wool, g, 24, 0.025, 1).scale.set(1, 1, 0.7);
  mk(new THREE.TorusGeometry(0.2, 0.012, 6, 20, Math.PI), wood, 0, 1.68, 0, g);
  for (let i = 0; i < 9; i++) { const y = 0.75 + (i % 5) * 0.17, x = (i < 5 ? -1 : 1) * (0.12 + (i % 3) * 0.06);
    mk(new THREE.BoxGeometry(0.1, 0.012, 0.02), glow(i % 3 ? 0x501018 : EMBER, i % 3 ? 2 : 3), x, y, 0.24 + (1.4 - y) * 0.02, g); }
  for (const s of [-1, 1]) {
    tube([[s * 0.27, 1.6, 0], [s * 0.42, 1.25, 0.12], [s * 0.45, 0.8, 0.3], [s * 0.4, 0.35, 0.55], [s * 0.3, 0.08, 0.8]], 0.07, wool, g, 40, 10, false);
    for (let f = 0; f < 4; f++) tube([[s * 0.3, 0.08, 0.8], [s * (0.28 + f * 0.03), 0.04, 0.92], [s * (0.24 + f * 0.05), 0.012, 1.08 + f * 0.02]], 0.012, sk, g, 10, 6, true);
  }
  const hat = new THREE.Group(); g.add(hat); hat.position.y = 1.98; hat.rotation.z = 0.12;
  mk(new THREE.SphereGeometry(0.15, 20, 12, 0, 6.3, 0, 1.6), std(0x151515, { r: 0.5 }), 0, 0, 0, hat).scale.set(1, 0.85, 1);
  mk(new THREE.CylinderGeometry(0.24, 0.24, 0.015, 28), std(0x151515, { r: 0.5 }), 0, 0, 0, hat);
  for (const s of [-1, 1]) mk(new THREE.SphereGeometry(0.014, 8, 6), glow(MAG, 6), s * 0.05, 1.84, 0.12, g);
  return g;
}

export function wardrobe(o = {}) { // The Wardrobe: insect-legged, doors ajar, a row of teeth, eyes in the gap
  const g = new THREE.Group(), wood = std(0xffffff, { map: woodTex(), r: 0.65 }), dark = std(0x120a08);
  const body = new THREE.Group(); g.add(body); body.position.y = o.lift ?? 0.45; body.rotation.x = o.lean ?? 0;
  mk(wobble(new THREE.BoxGeometry(1.1, 2.1, 0.6, 6, 12, 4), 0.025, 2), wood, 0, 1.05, -0.03, body);
  mk(new THREE.BoxGeometry(1.24, 0.12, 0.7), wood, 0, 2.14, -0.02, body);
  mk(new THREE.BoxGeometry(1.06, 2.0, 0.02), dark, 0, 1.05, 0.27, body);
  const ang = o.open ?? 0.28;
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group(); hinge.position.set(s * 0.54, 0, 0.29); hinge.rotation.y = s * ang; body.add(hinge);
    mk(wobble(new THREE.BoxGeometry(0.53, 1.98, 0.035, 3, 10, 1), 0.012, 3, s), wood, -s * 0.265, 1.05, 0, hinge);
    mk(new THREE.SphereGeometry(0.025, 10, 8), std(0xb08a40, { m: 0.8, r: 0.3 }), -s * 0.48, 1.05, 0.03, hinge);
    for (let i = 0; i < 9; i++) { const t = mk(new THREE.ConeGeometry(0.035, 0.12 + (i % 3) * 0.03, 6), ivory(), -s * 0.53, 0.35 + i * 0.17, 0, hinge); t.rotation.z = s * Math.PI / 2; }
    mk(new THREE.SphereGeometry(0.07, 14, 10), glow(MAG, o.eye ?? 5), s * 0.15, 1.62, 0.31, body).scale.set(1, 0.45, 0.4);
  }
  mk(new THREE.PlaneGeometry(0.9, 1.9), glow(0x3a1806, o.inner ?? 1.0), 0, 1.05, 0.285, body);
  tube([[-0.1, 1.5, 0.28], [-0.05, 1.0, 0.36], [0.03, 0.6, 0.3], [0.0, 0.25, 0.34]], 0.05, std(0x2a2430, { r: 1 }), body, 20, 8, false);
  const leg = std(0x1a100b, { r: 0.6 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const bx = sx * 0.45, bz = sz * 0.22, y0 = (o.lift ?? 0.45);
    tube([[bx, y0 + 0.1, bz], [bx + sx * 0.35, y0 + 0.4, bz + sz * 0.2], [bx + sx * 0.55, y0 * 0.4, bz + sz * 0.35], [bx + sx * 0.6, 0, bz + sz * 0.4]], 0.028, leg, g, 24, 6, true);
  }
  return g;
}

export function underBed() { // Under-the-Bed: long many-jointed arms from a dark gap
  const g = new THREE.Group();
  mk(new THREE.BoxGeometry(1.0, 0.06, 1.9), std(0x2a1a10), 0, 0.32, 0, g);
  mk(wobble(new THREE.BoxGeometry(1.06, 0.22, 1.95, 6, 2, 8), 0.02, 3), std(0x8f8aa0, { r: 1 }), 0, 0.46, 0, g);
  mk(new THREE.BoxGeometry(1.08, 0.3, 0.02), std(0x8f8aa0, { r: 1, side: THREE.DoubleSide }), 0, 0.3, 0.98, g);
  mk(new THREE.BoxGeometry(0.98, 0.3, 1.85), std(0x030203), 0, 0.15, 0, g);
  for (const s of [-1, 1]) mk(new THREE.SphereGeometry(0.03, 10, 8), glow(0xffe0a0, 4), s * 0.09, 0.16, 0.9, g).scale.set(1, 0.6, 0.5);
  const sk = std(0xcfc6bb, { r: 0.6 });
  for (const s of [-1, 1]) {
    const pts = [[s * 0.25, 0.08, 0.8], [s * 0.35, 0.12, 1.2], [s * 0.3, 0.05, 1.6], [s * 0.45, 0.1, 1.95], [s * 0.5, 0.03, 2.3]];
    tube(pts, 0.03, sk, g, 40, 8);
    for (const p of pts.slice(1, 4)) mk(new THREE.SphereGeometry(0.042, 10, 8), sk, ...p, g);
    for (let f = 0; f < 4; f++) tube([pts[4], [s * (0.47 + f * 0.03), 0.04, 2.42], [s * (0.42 + f * 0.05), 0.01, 2.55]], 0.01, sk, g, 8, 5, true);
  }
  return g;
}

export function lightsOut() { // Lights-Out: moth with lampshade wings and dying bulb eyes
  const g = new THREE.Group(), y = 1.7, shade = std(0xd8c49a, { side: THREE.DoubleSide, r: 1, e: 0x553311, ei: 0.5 });
  mk(wobble(new THREE.CapsuleGeometry(0.09, 0.35, 6, 14), 0.02, 14), std(0x4a3a2a, { r: 1 }), 0, y, 0, g).rotation.x = Math.PI / 2 - 0.3;
  for (const s of [-1, 1]) for (const k of [0, 1]) {
    const w = mk(new THREE.CylinderGeometry(0.1, 0.32 - k * 0.08, 0.5 - k * 0.15, 18, 1, true, 0, Math.PI), shade, s * (0.32 - k * 0.04), y + 0.05 - k * 0.12, -k * 0.15, g);
    w.rotation.set(0.2, s * 0.4, s * (Math.PI / 2 + 0.2 + k * 0.3));
  }
  for (const s of [-1, 1]) { mk(new THREE.SphereGeometry(0.045, 12, 10), glow(0xffb050, 2.2), s * 0.05, y + 0.07, 0.2, g);
    tube([[s * 0.03, y + 0.1, 0.2], [s * 0.15, y + 0.35, 0.3], [s * 0.3, y + 0.45, 0.2]], 0.006, std(0x2a2018), g, 12, 4, true); }
  return g;
}

export function tooth(o = {}) { // single tooth (Tooth Rain)
  const g = new THREE.Group(), en = std(0xefe6cf, { r: 0.35 });
  const c = lathe([[0, 0.12], [0.05, 0.12], [0.075, 0.09], [0.08, 0.05], [0.07, 0.0], [0.055, -0.02], [0, -0.02]], en, g, 18, 0.006, o.seed ?? 0);
  for (const s of [-1, 1]) { const r = mk(new THREE.ConeGeometry(0.03, 0.14, 8), std(0xcbb894, { r: 0.5 }), s * 0.03, -0.08, 0, g); r.rotation.x = Math.PI; r.rotation.z = s * 0.15; }
  g.scale.setScalar(o.s ?? 1.4); return g;
}
export function toothRain() {
  const g = new THREE.Group();
  [[0, 1.9, 0], [0.35, 1.3, 0.2], [-0.3, 0.8, -0.1]].forEach(([x, y, z], i) => { const t = tooth({ seed: i }); t.position.set(x, y, z); t.rotation.set(Math.PI + 0.3 * i, i, 0.2); g.add(t);
    const ring = mk(new THREE.RingGeometry(0.22, 0.27, 40), glow(MAG, 2.5, 0.9), x, 0.01, z, g, false); ring.rotation.x = -Math.PI / 2;
    mk(new THREE.CircleGeometry(0.22, 32), std(0x000000, { op: 0.6, dw: false }), x, 0.008, z, g, false).rotation.x = -Math.PI / 2; });
  return g;
}

export function lateHour() { // The Late Hour: grandfather clock with clock-hand arms; its chime rotates pushes
  const g = new THREE.Group(), wood = std(0xffffff, { map: woodTex('#2c1810'), r: 0.5 });
  mk(wobble(new THREE.BoxGeometry(0.46, 1.5, 0.32, 3, 8, 2), 0.015, 2), wood, 0, 0.85, 0, g);
  mk(new THREE.BoxGeometry(0.56, 0.12, 0.4), wood, 0, 0.06, 0, g);
  mk(wobble(new THREE.BoxGeometry(0.58, 0.62, 0.36, 3, 3, 2), 0.02, 3), wood, 0, 1.9, 0, g);
  const face = canvasTex(256, 256, (c, w) => { c.fillStyle = '#d8cfb4'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.fillStyle = '#2a2018'; c.font = '26px DejaVu Serif'; c.textAlign = 'center';
    const nums = ['XIII', 'I', 'II', 'III', 'III', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; nums.forEach((n, i) => { const a = i / 12 * 6.283 - 1.57; c.fillText(n, 128 + Math.cos(a) * 95, 136 + Math.sin(a) * 95); }); });
  mk(new THREE.CircleGeometry(0.22, 40), std(0xffffff, { map: face, e: 0x332810, ei: 1 }), 0, 1.92, 0.185, g);
  const h1 = mk(new THREE.BoxGeometry(0.012, 0.17, 0.005), std(0x111111), 0, 1.98, 0.19, g); h1.rotation.z = 0.5;
  mk(new THREE.SphereGeometry(0.02, 8, 6), glow(MAG, 4), 0, 1.92, 0.2, g);
  mk(new THREE.PlaneGeometry(0.3, 1.1), std(0x050505, { r: 0.1, m: 0.5 }), 0, 0.95, 0.165, g);
  mk(new THREE.CylinderGeometry(0.006, 0.006, 0.8, 4), std(0xb08a40, { m: 1, r: 0.3 }), 0.06, 1.15, 0.12, g).rotation.z = 0.15;
  mk(new THREE.CylinderGeometry(0.08, 0.08, 0.015, 24), glow(0xffa040, 3), 0.12, 0.75, 0.12, g).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { // clock-hand arms
    const arm = new THREE.Group(); arm.position.set(s * 0.25, 1.55, 0.05); arm.rotation.z = s * (1.0 + (s > 0 ? 0.6 : 0)); g.add(arm);
    const sh = new THREE.Shape(); sh.moveTo(-0.03, 0); sh.lineTo(0.03, 0); sh.lineTo(0.015, -0.6); sh.lineTo(0.05, -0.7); sh.lineTo(0, -0.95); sh.lineTo(-0.05, -0.7); sh.lineTo(-0.015, -0.6);
    mk(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }), std(0x181410, { m: 0.7, r: 0.35 }), 0, 0, 0, arm);
  }
  g.rotation.z = 0.06; return g;
}

export function unravel() { // Unravel: headless cardigan trailing yarn tripwires, button eyes
  const g = new THREE.Group(), knit = std(0x6a3a3a, { r: 1 });
  const knitTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#7a4040'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2;
    for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y + 8); c.lineTo(x + 8, y); c.stroke(); } }, [6, 6]);
  knit.map = knitTex; knit.color.set(0xffffff);
  const b = lathe([[0.02, 1.62], [0.13, 1.6], [0.22, 1.52], [0.21, 1.3], [0.2, 1.05], [0.23, 0.85], [0.2, 0.8]], knit, g, 22, 0.02, 3); b.scale.set(1, 1, 0.65);
  for (const s of [-1, 1]) {
    tube([[s * 0.22, 1.52, 0], [s * 0.32, 1.25, 0.05], [s * 0.36, 1.0, 0.12], [s * 0.34, 0.85, 0.2]], 0.05, knit, g, 20, 8);
    mk(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16), std(0xc9b48a, { r: 0.4, e: 0x553300, ei: 1 }), s * 0.07, 1.4, 0.15, g).rotation.x = Math.PI / 2;
    mk(new THREE.SphereGeometry(0.012, 8, 6), glow(MAG, 5), s * 0.07, 1.4, 0.163, g);
  }
  for (let i = 0; i < 4; i++) mk(new THREE.CylinderGeometry(0.02, 0.02, 0.015, 12), std(0x8a7a5a), 0, 1.25 - i * 0.12, 0.14, g).rotation.x = Math.PI / 2;
  const yarn = std(0xb04848, { r: 1, e: 0x401010, ei: 1 });
  for (const [s, len] of [[-1, 1.6], [1, 1.9], [0, 1.4]]) tube([[s * 0.34, 0.85, 0.2], [s * 0.6, 0.3, 0.6], [s * 0.9, 0.02, 1.0], [s * 1.2 + 0.1, 0.02, len], [s * 1.6, 0.02, len + 0.6]], 0.008, yarn, g, 50, 5);
  for (const s of [-1, 1]) { const n = mk(new THREE.CylinderGeometry(0.008, 0.003, 0.55, 6), std(0x9a9aa0, { m: 1, r: 0.3 }), s * 0.12, 1.75, -0.02, g); n.rotation.z = -s * 0.5; }
  return g;
}

export function mirrorYou(env) { // Mirror You: Theo in black glass, cracked, a beat late
  const g = theo();
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x1a1030, metalness: 1, roughness: 0.08, envMap: env ?? null, envMapIntensity: 1.2, emissive: 0x2a0a40, emissiveIntensity: 0.4 });
  g.traverse(m => { if (m.isMesh) m.material = glass; });
  for (let i = 0; i < 7; i++) { const c = mk(new THREE.BoxGeometry(0.006, 0.2 + rnd() * 0.25, 0.006), glow(0xc06aff, 3), (rnd() - 0.5) * 0.25, 0.7 + rnd() * 0.6, 0.15, g, false); c.rotation.z = rnd() - 0.5; }
  for (const s of [-1, 1]) mk(new THREE.SphereGeometry(0.018, 8, 6), glow(0xd8a0ff, 6), s * 0.04, 1.42, 0.1, g);
  g.scale.x = -1; return g;
}

export function watcher() { // The Watchers: portrait frame with a real eye that follows
  const g = new THREE.Group(), gilt = std(0x8a6a2a, { m: 0.8, r: 0.35 });
  for (const [x, y, w, h] of [[0, 0.5, 0.62, 0.07], [0, -0.5, 0.62, 0.07], [-0.31, 0, 0.07, 1.07], [0.31, 0, 0.07, 1.07]]) mk(wobble(new THREE.BoxGeometry(w, h, 0.06, 4, 4, 1), 0.008, 20), gilt, x, y, 0, g);
  const por = canvasTex(160, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2b2420'); gr.addColorStop(1, '#120e0c'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3d3029'; c.beginPath(); c.ellipse(80, 100, 42, 56, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(80, 240, 75, 70, 0, 0, 7); c.fill();
    c.fillStyle = '#1a1412'; c.beginPath(); c.ellipse(62, 95, 12, 7, 0, 0, 7); c.fill(); });
  mk(new THREE.PlaneGeometry(0.56, 0.94), std(0xffffff, { map: por }), 0, 0, 0.0, g);
  mk(new THREE.SphereGeometry(0.035, 16, 12), std(0xeae6e0, { r: 0.2 }), 0.06, 0.12, 0.01, g);
  mk(new THREE.SphereGeometry(0.016, 12, 8), glow(MAG, 5), 0.06, 0.12, 0.04, g);
  g.position.y = 1.5; return g;
}

export function hand(mat, s = 1) { // a pale glove hand, palm facing +z
  const h = new THREE.Group();
  mk(new THREE.BoxGeometry(0.09, 0.1, 0.03), mat, 0, 0, 0, h);
  for (let i = 0; i < 4; i++) { const f = mk(new THREE.CapsuleGeometry(0.012, 0.06, 3, 6), mat, -0.033 + i * 0.022, 0.09, 0, h); f.rotation.x = 0.2; }
  const t = mk(new THREE.CapsuleGeometry(0.013, 0.05, 3, 6), mat, s * 0.06, 0.0, 0.01, h); t.rotation.z = -s * 0.9;
  return h;
}
export function applause(n = 6, o_s = 1.8) { // The Applause: a ring of clapping hands, one gap
  const g = new THREE.Group(), mat = std(0xe8e4dc, { r: 0.5, e: 0x221a22, ei: 1 });
  for (let i = 0; i < n; i++) {
    const a = (i / (n + 1)) * Math.PI * 2 + 0.4, R = 0.6;
    const pair = new THREE.Group(); pair.position.set(Math.cos(a) * R, 1.3 + Math.sin(i * 2.1) * 0.15, Math.sin(a) * R); pair.lookAt(0, 1.3, 0); pair.scale.setScalar(o_s); g.add(pair);
    const L = hand(mat, 1); L.position.x = -0.04; L.rotation.y = Math.PI / 2 - 0.3; pair.add(L);
    const Rr = hand(mat, -1); Rr.position.x = 0.04; Rr.rotation.y = -Math.PI / 2 + 0.3; pair.add(Rr);
    mk(new THREE.RingGeometry(0.07, 0.085, 24), glow(MAG, 2, 0.6), 0, 0, 0.01, pair, false);
  }
  return g;
}

export function phone() { // The Unanswered Phone: rotary phone, cord rearing like a snake
  const g = new THREE.Group(), bake = std(0x3b1418, { r: 0.3, m: 0.1 });
  mk(wobble(new THREE.BoxGeometry(0.28, 0.12, 0.26, 4, 2, 4), 0.02, 6), bake, 0, 0.06, 0, g);
  const dial = mk(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 24), std(0xd8cfb8, { r: 0.4 }), 0, 0.12, 0.05, g); dial.rotation.x = 0.5;
  for (let i = 0; i < 10; i++) { const a = i / 10 * 5.5 + 0.6; mk(new THREE.CylinderGeometry(0.012, 0.012, 0.025, 8), glow(EMBER, 1.5), Math.cos(a) * 0.065, 0.13 + Math.sin(a) * 0.065 * 0.45, 0.05 + Math.sin(a) * 0.06 * 0.88 + 0.005, g).rotation.x = 0.5; }
  const pts = []; for (let i = 0; i <= 120; i++) { const t = i / 120; const r = 0.035; pts.push(V(0.12 + Math.cos(t * 70) * r + t * 0.05, 0.08 + Math.sin(t * Math.PI) * 1.2 + t * 0.2, Math.sin(t * 70) * r + Math.sin(t * 3) * 0.2)); }
  tube(pts, 0.008, std(0x2a0e10, { r: 0.4 }), g, 400, 5);
  const hs = new THREE.Group(); hs.position.copy(pts[120]); hs.rotation.set(0.4, 0, 2.6); g.add(hs);
  mk(new THREE.CapsuleGeometry(0.025, 0.2, 4, 10), bake, 0, 0, 0, hs).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { mk(new THREE.CylinderGeometry(0.045, 0.035, 0.05, 16), bake, s * 0.12, -0.03, 0, hs);
    mk(new THREE.CircleGeometry(0.03, 16), glow(MAG, 3), s * 0.12, -0.056, 0, hs).rotation.x = Math.PI / 2; }
  return g;
}

export function chair() { // Dinner Guest: an empty dining chair reared on its back legs
  const g = new THREE.Group(), wood = std(0xffffff, { map: woodTex('#4a2c1a'), r: 0.5 });
  const c = new THREE.Group(); g.add(c); c.rotation.x = -0.5; c.position.set(0, 0, -0.15);
  mk(new THREE.BoxGeometry(0.46, 0.05, 0.44), wood, 0, 0.47, 0, c);
  mk(new THREE.BoxGeometry(0.42, 0.06, 0.4), std(0x5a1424, { r: 1 }), 0, 0.52, 0, c);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mk(new THREE.CylinderGeometry(0.02, 0.016, 0.47, 8), wood, sx * 0.2, 0.235, sz * 0.19, c);
  for (const sx of [-1, 1]) mk(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 8), wood, sx * 0.2, 0.8, -0.2, c);
  mk(new THREE.BoxGeometry(0.46, 0.1, 0.04), wood, 0, 1.1, -0.2, c);
  for (let i = 0; i < 5; i++) mk(new THREE.CylinderGeometry(0.01, 0.01, 0.55, 6), std(0xd8d0c0, { r: 0.6 }), -0.14 + i * 0.07, 0.8, -0.2, c);
  mk(new THREE.BoxGeometry(0.3, 0.012, 0.02), glow(MAG, 3), 0, 0.44, 0.22, c);
  const nap = mk(wobble(new THREE.PlaneGeometry(0.3, 0.4, 6, 8), 0.02, 8), std(0xe8e2d4, { side: THREE.DoubleSide }), 0, 0.3, 0.24, c);
  return g;
}

export function otherSleeper() { // The Other Sleeper: the cold shape on the far side of the bed
  const g = new THREE.Group(), cold = std(0xa8c4e8, { r: 0.9, e: COLD, ei: 0.18 });
  let sheet = new THREE.PlaneGeometry(0.9, 1.8, 30, 60); sheet.rotateX(-Math.PI / 2);
  const p = sheet.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i);
    let h = Math.exp(-(x * x) / 0.03) * (0.22 * Math.exp(-((z + 0.1) ** 2) / 0.4)) + 0.2 * Math.exp(-((x) ** 2 + (z + 0.75) ** 2) / 0.012) + 0.08 * Math.exp(-((Math.abs(x) - 0.08) ** 2) / 0.004) * (z > 0.1 ? 1 : 0);
    h += Math.sin(x * 20 + z * 6) * 0.008; p.setY(i, h + 0.02 - Math.max(0, Math.abs(x) - 0.3) * 0.5); }
  sheet.computeVertexNormals(); mk(sheet, std(0xc8d4e4, { side: THREE.DoubleSide, e: COLD, ei: 0.08 }), 0, 0, 0, g);
  const arm = tube([[0.22, 0.06, -0.5], [0.4, 0.03, -0.2], [0.5, 0.02, 0.1]], 0.035, cold, g, 16, 8);
  mk(new THREE.SphereGeometry(0.045, 10, 8), cold, 0.5, 0.025, 0.12, g);
  mk(new THREE.SphereGeometry(0.1, 16, 12), cold, 0, 0.16, -0.82, g);
  g.position.y = 0.55; return g;
}

export function drain() { // The Drain: plughole whirlpool with rising hair
  const g = new THREE.Group();
  mk(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 40), std(0x0a1416, { r: 0.05, m: 0.3 }), 0, 0.01, 0, g);
  for (let i = 0; i < 4; i++) { const t = mk(new THREE.TorusGeometry(0.12 + i * 0.08, 0.008, 6, 48), glow(0x3aa89a, 1.5 - i * 0.3), 0, 0.02, 0, g, false); t.rotation.x = Math.PI / 2; }
  mk(new THREE.CylinderGeometry(0.1, 0.1, 0.025, 24), std(0x8a8a90, { m: 1, r: 0.3 }), 0, 0.02, 0, g);
  const hair = std(0x111010, { r: 0.6 });
  for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28, h = 0.8 + rnd() * 0.9, pts = [];
    for (let j = 0; j <= 6; j++) { const t = j / 6; pts.push(V(Math.cos(a + t * 2) * (0.05 + t * 0.25), t * h, Math.sin(a + t * 2) * (0.05 + t * 0.25))); }
    tube(pts, 0.012, hair, g, 24, 4, true); }
  return g;
}

export function waders() { // The Waders: fishing waders walking, full of lake water
  const g = new THREE.Group(), rub = std(0x3a4228, { r: 0.45 });
  for (const s of [-1, 1]) {
    tube([[s * 0.11, 0.1, 0], [s * 0.13, 0.5, 0.06], [s * 0.12, 0.95, -0.02]], 0.09, rub, g, 16, 12);
    mk(wobble(new THREE.BoxGeometry(0.15, 0.12, 0.3, 2, 2, 3), 0.02, 6), std(0x1e2014, { r: 0.6 }), s * 0.11, 0.06, 0.06, g);
    tube([[s * 0.15, 1.4, -0.05], [s * 0.12, 1.75, 0.0], [s * 0.08, 1.88, 0.02]], 0.012, std(0x222222), g, 8, 4);
  }
  lathe([[0, 0.95], [0.24, 0.95], [0.26, 1.15], [0.24, 1.4], [0.22, 1.42]], rub, g, 24, 0.02, 2).scale.z = 0.7;
  const water = mk(new THREE.CircleGeometry(0.21, 24), glow(0x2a6a5a, 1.6), 0, 1.38, 0, g); water.rotation.x = -Math.PI / 2; water.scale.y = 0.68;
  for (let i = 0; i < 6; i++) mk(new THREE.SphereGeometry(0.015, 6, 4), std(0x6aa8a0, { r: 0.1, e: 0x1a4a40 }), (rnd() - 0.5) * 0.4, 0.4 + rnd() * 0.9, 0.18, g).scale.y = 2;
  const pud = mk(new THREE.CircleGeometry(0.5, 32), std(0x0a1a1c, { r: 0.05, m: 0.4 }), 0, 0.004, 0.05, g, false); pud.rotation.x = -Math.PI / 2;
  return g;
}

export function headlights(o = {}) { // Highbeams: two headlights in a car-shaped absence
  const g = new THREE.Group();
  const sh = new THREE.Shape(); sh.moveTo(-0.95, 0); sh.lineTo(0.95, 0); sh.lineTo(0.95, 0.55); sh.quadraticCurveTo(0.6, 0.8, 0.45, 1.1); sh.lineTo(-0.45, 1.1); sh.quadraticCurveTo(-0.6, 0.8, -0.95, 0.55);
  mk(new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05 }), std(0x020203, { r: 0.2, m: 0.6 }), 0, 0.15, -0.6, g);
  for (const s of [-1, 1]) {
    mk(new THREE.CircleGeometry(0.15, 32), glow(0xfff2d8, o.k ?? 8), s * 0.62, 0.55, 0.06, g);
    mk(new THREE.RingGeometry(0.15, 0.19, 32), std(0x888890, { m: 1, r: 0.2 }), s * 0.62, 0.55, 0.055, g);
    if (o.beams !== false) { const cone = mk(new THREE.CylinderGeometry(0.15, o.br ?? 1.0, o.bl ?? 4, 32, 1, true), glow(0xfff0d0, 0.35, 0.12), s * 0.62, 0.55, 0.06 + (o.bl ?? 4) / 2, g, false); cone.rotation.x = Math.PI / 2; }
  }
  return g;
}

export function balloons() { // Get Well Soon: sagging balloons whose pops push
  const g = new THREE.Group(); const cols = [0xc77a8a, 0x7a9ac7, 0xc7b87a];
  const tex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#333'; c.font = 'bold 26px DejaVu Sans'; c.textAlign = 'center'; c.fillText('GET WELL', 128, 110); c.fillText('SOON', 128, 140);
    c.lineWidth = 4; c.beginPath(); c.arc(128, 175, 18, 0.3, 2.84, true); c.stroke(); });
  [[0, 1.75, 0], [-0.32, 1.55, 0.1], [0.3, 1.45, -0.05]].forEach(([x, y, z], i) => {
    const b = mk(wobble(new THREE.SphereGeometry(0.2, 24, 18), 0.025, 3, i), std(cols[i], { r: 0.25, m: 0.1, map: tex, e: cols[i], ei: 0.06 }), x, y, z, g); b.scale.set(1, 1.15 - i * 0.12, 1); b.rotation.set(0.1 * i, -0.4 + i * 0.4, 0.2 * (i - 1));
    mk(new THREE.ConeGeometry(0.03, 0.05, 8), std(cols[i]), x, y - 0.25 + i * 0.02, z, g).rotation.x = Math.PI;
    tube([[x, y - 0.27, z], [x * 0.5 + 0.05, y * 0.5, z + 0.1], [0, 0.0, 0]], 0.004, std(0xdddddd), g, 16, 4);
    mk(new THREE.SphereGeometry(0.012, 8, 6), glow(MAG, 4), x - 0.06, y + 0.05, z + 0.19, g);
    mk(new THREE.SphereGeometry(0.012, 8, 6), glow(MAG, 4), x + 0.06, y + 0.05, z + 0.19, g);
  });
  return g;
}

export function seepling() { // Seepling: the Undertow's foot soldier, a figure of black lake water
  const g = new THREE.Group(), wet = new THREE.MeshPhysicalMaterial({ color: 0x05080a, roughness: 0.08, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0x0a2a2a, emissiveIntensity: 0.3 });
  lathe([[0.0, 0.0], [0.35, 0.02], [0.22, 0.2], [0.15, 0.6], [0.2, 1.0], [0.24, 1.3], [0.16, 1.45], [0.06, 1.5], [0.12, 1.6], [0.12, 1.75], [0.0, 1.82]], wet, g, 28, 0.03, 5);
  for (const s of [-1, 1]) { tube([[s * 0.22, 1.35, 0], [s * 0.33, 1.0, 0.08], [s * 0.36, 0.6, 0.12], [s * 0.34, 0.3, 0.16]], 0.04, wet, g, 20, 8, true);
    for (let i = 0; i < 3; i++) mk(new THREE.SphereGeometry(0.018, 8, 6), wet, s * 0.34, 0.25 - i * 0.08, 0.16, g).scale.y = 1.8; }
  mk(new THREE.TorusGeometry(0.06, 0.006, 6, 24), glow(0x3affd0, 2.5), 0, 1.68, 0.115, g);
  const pud = mk(new THREE.CircleGeometry(0.6, 32), std(0x020406, { r: 0.02, m: 0.5 }), 0, 0.004, 0, g, false); pud.rotation.x = -Math.PI / 2;
  return g;
}

// ---------- scene helpers ----------
export function setup(o = {}) {
  const W = innerWidth, H = innerHeight;
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); r.setPixelRatio(1);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = o.exposure ?? 1.0;
  document.body.appendChild(r.domElement);
  const s = new THREE.Scene(); s.background = new THREE.Color(o.bg ?? 0x07080d); s.fog = new THREE.FogExp2(o.fog ?? 0x07080d, o.fogD ?? 0.08);
  const c = new THREE.PerspectiveCamera(o.fov ?? 62, W / H, 0.03, 200);
  return { r, s, c, W, H };
}
export function finish({ r, s, c, W, H }, o = {}) {
  const comp = new EffectComposer(r); comp.addPass(new RenderPass(s, c));
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), o.bloom ?? 0.9, o.radius ?? 0.6, o.thresh ?? 0.85));
  comp.addPass(new OutputPass());
  comp.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null }, vig: { value: o.vig ?? 1.1 }, grain: { value: o.grain ?? 0.04 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float vig, grain; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec2 d = vUv-0.5; vec2 ca = d*0.004; vec3 col = vec3(texture2D(tDiffuse, vUv+ca).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv-ca).b);
        col *= 1.0 - vig*dot(d,d)*1.3; col += (h(vUv*913.0)-0.5)*grain; gl_FragColor = vec4(col,1.0); }` }));
  comp.render(); window.__done = true;
}
export function label(c, W, H, pos, html, css = '') {
  c.updateMatrixWorld(); const v = pos.clone().project(c); const d = document.createElement('div');
  d.style.cssText = `position:absolute;left:${(v.x + 1) / 2 * W}px;top:${(1 - v.y) / 2 * H}px;transform:translate(-50%,0);font:600 15px "DejaVu Sans",sans-serif;color:#e8dcd0;text-align:center;white-space:nowrap;text-shadow:0 1px 3px #000;${css}`;
  d.innerHTML = html; document.body.appendChild(d); return d;
}
