// SLEEPWALKER 06b: visual showcase helpers. Builds on the chapter 07 frame pipeline (HDR, volumetric fog,
// SSAO, mip bloom, AgX grade) and the chapter 06 character helpers. Drawing only; nothing here is game logic.
import { THREE, Pipeline, makeRenderer, keyLight, done } from './07_lib.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export { THREE, Pipeline, keyLight, done, RoundedBoxGeometry, Reflector };

// ---------- seeded random ----------
export function rng(seed = 1) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), (s ^= s >>> 16) >>> 0) / 4294967296); }
export const C = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);

// ---------- fonts (all SIL OFL, served from /render/fonts) ----------
const FONTS = [['Gloock', 'Gloock-Regular.ttf', {}], ['DM Mono', 'DMMono-Regular.ttf', {}], ['Instrument Sans', 'InstrumentSans-Regular.ttf', {}],
  ['Instrument Sans', 'InstrumentSans-Bold.ttf', { weight: '700' }], ['Instrument Serif', 'InstrumentSerif-Italic.ttf', { style: 'italic' }],
  ['Nothing You Could Do', 'NothingYouCouldDo-Regular.ttf', {}]];
let fontsP = null;
export function loadFonts() { return fontsP ||= _load(); }
async function _load() {
  await Promise.all(FONTS.map(async ([n, f, d]) => { const ff = new FontFace(n, `url(/render/fonts/${f})`, d); await ff.load(); document.fonts.add(ff); }));
}

// ---------- stage ----------
export function stage({ fov = 72, near = 0.02, far = 200, bg = [0, 0, 0], env = 0.05, envTint = null } = {}) {
  const W = innerWidth, H = innerHeight, r = makeRenderer(W, H);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(...bg);
  // a dim neutral environment so metals and wet surfaces have something to reflect (stands in for reflection probes)
  if (env > 0) { const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = env; }
  const cam = new THREE.PerspectiveCamera(fov, W / H, near, far); scene.add(cam); ROOT = scene;
  return { W, H, r, scene, cam };
}
let ROOT = null; // meshes without a parent go into the current stage's scene
export function mesh(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, parent = ROOT) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; if (parent) parent.add(m); return m;
}
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
export const glowMat = (hex, k = 3) => new THREE.MeshBasicMaterial({ color: C(hex, k), toneMapped: false });

// ---------- canvas textures ----------
export function tex(w, h, draw, { repeat = [1, 1], srgb = true } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t;
}
export function grain(g, w, h, r, amt = 12) { const id = g.getImageData(0, 0, w, h); for (let i = 0; i < id.data.length; i += 4) { const n = (r() - 0.5) * amt; id.data[i] += n; id.data[i + 1] += n; id.data[i + 2] += n; } g.putImageData(id, 0, 0); }
// Undertow stains: tide-ringed, always draining downward (art bible section 4).
export function tideStains(g, w, h, r, { n = 5, col = '40,32,22', yMin = 0, yMax = 0.5, drips = 10, size = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = h * (yMin + r() * (yMax - yMin)), R = (50 + r() * 120) * size;
    for (let k = 0; k < 3; k++) { const rr = R * (1 - k * 0.24); g.beginPath();
      for (let a = 0; a <= 48; a++) { const t = a / 48 * 6.283, q = rr * (0.82 + 0.3 * Math.sin(t * 3 + i) * Math.sin(t * 5 + k)); g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q * 0.8); }
      g.closePath(); g.fillStyle = `rgba(${col},${0.08 + k * 0.04})`; g.fill(); g.strokeStyle = `rgba(${col},0.22)`; g.lineWidth = 1.5; g.stroke(); }
  }
  for (let i = 0; i < drips; i++) { const x = r() * w, y0 = h * (yMin + r() * (yMax - yMin)), L = h * (0.15 + r() * 0.5), wd = 2 + r() * 6;
    const gr = g.createLinearGradient(0, y0, 0, y0 + L); gr.addColorStop(0, `rgba(${col},0.5)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x, y0, wd, L); }
}
// Level tide lines (memory of past surges).
export function tideLines(g, w, h, r, ys, col = '30,26,20') { for (const y of ys) { g.strokeStyle = `rgba(${col},0.45)`; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y * h + Math.sin(x * 0.05) * 2 + (r() - 0.5) * 2); g.stroke(); } }
// Handwritten letter paper (Wren's letters: Instrument Serif Italic as the dream's handwriting).
export function letterTex(seed, { base = '#e6dcc6', ink = '#3a5a8a', w = 512, h = 680, scribble = 0.2, stain = true } = {}) {
  const r = rng(seed);
  return tex(w, h, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,140,170,0.25)'; g.lineWidth = 1; for (let y = 90; y < h; y += 34) { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 20, y); g.stroke(); }
    g.fillStyle = ink; g.font = 'italic 34px "Instrument Serif"'; g.fillText('Dear Theo,', 42, 78);
    const words = ['I', 'still', 'think', 'about', 'the', 'lanterns', 'you', 'said', 'go', 'home', 'and', 'I', 'did', 'not', 'mean', 'it', 'Mum', 'says', 'you', 'can', 'hear', 'us', 'sorry', 'the', 'stairs', 'week', 'school', 'Wren', 'stay'];
    g.font = 'italic 26px "Instrument Serif"';
    for (let y = 120; y < h - 30; y += 34) { let x = 40 + r() * 20; while (x < w - 60) { const wd = words[(r() * words.length) | 0]; g.globalAlpha = 0.75 + r() * 0.25; g.fillText(wd, x, y - 6); x += g.measureText(wd).width + 9; } }
    g.globalAlpha = 1;
    if (r() < scribble) for (let k = 0; k < 2; k++) { const y = 140 + r() * (h - 220); g.strokeStyle = 'rgba(12,12,16,0.92)'; g.lineWidth = 5; g.beginPath(); for (let x = 30; x < w - 30; x += 6) g.lineTo(x, y + Math.sin(x * 0.4) * 9 + (r() - 0.5) * 6); g.stroke(); }
    if (stain) { // ink run where the damp gets in
      for (let k = 0; k < 4; k++) { const x = r() * w, L = h * (0.2 + r() * 0.5); const gr = g.createLinearGradient(0, h * 0.3, 0, h * 0.3 + L); gr.addColorStop(0, 'rgba(58,90,138,0.45)'); gr.addColorStop(1, 'rgba(58,90,138,0)'); g.fillStyle = gr; g.fillRect(x, h * 0.3, 3 + r() * 5, L); }
      tideStains(g, w, h, r, { n: 2, col: '90,74,50', yMin: 0.5, yMax: 1, drips: 0, size: 1.2 });
    }
    grain(g, w, h, r, 10);
  });
}

// ---------- people ----------
// A soft, simplified figure (art bible section 10: ovals only, no modelled fingers, closed eyes).
// pose: 'stand' | 'walk' (sleepwalking) | 'lie'. Height in metres. Returns a Group with its origin between the feet.
export function figure({ h = 1.65, gown = 0xf2e6d2, skin = 0xe9c6ae, hair = 0x3a2a20, hairLong = true, glow = null, glowAmt = 0.25,
  pose = 'stand', headTilt = 0.35, seed = 1, width = 1, gownMat = null, skinMat = null, hairMat = null, arms = 'hang', hem = 0.04, sleeve = 0.5, noHead = false } = {}) {
  const s = h / 1.7, r = rng(seed), g = new THREE.Group();
  const em = glow ? { emissive: C(glow), emissiveIntensity: glowAmt } : {};
  const gm = gownMat || std(gown, { roughness: 0.85, ...em });
  const sm = skinMat || std(skin, { roughness: 0.6, ...(glow ? { emissive: C(glow), emissiveIntensity: glowAmt * 0.7 } : {}) });
  const hm = hairMat || std(hair, { roughness: 0.9 });
  // gown: a lathe silhouette with folds that deepen toward the hem
  const prof = [[0.0, hem], [0.255, hem], [0.27, 0.12], [0.245, 0.45], [0.205, 0.78], [0.165, 1.0], [0.158, 1.1], [0.178, 1.24], [0.19, 1.34], [0.15, 1.42], [0.055, 1.46], [0.0, 1.47]]
    .map(([x, y]) => new THREE.Vector2(x * s * width, y * s));
  const spl = new THREE.SplineCurve(prof).getPoints(60);
  const lg = new THREE.LatheGeometry(spl, 64); const p = lg.attributes.position; const ph = r() * 6;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), t = Math.max(0, 1 - y / (1.1 * s));
    const fold = 1 + t * t * (0.09 * Math.sin(a * 7 + ph) + 0.05 * Math.sin(a * 13 + ph * 2) + 0.03 * Math.sin(a * 23)) + (y > 1.15 * s ? 0 : 0.01 * Math.sin(y * 40));
    x *= fold; z *= fold * 0.72; p.setXYZ(i, x, y, z); }
  lg.computeVertexNormals(); const body = mesh(lg, gm, 0, 0, 0, 0, 0, 0, g);
  // head, neck, hair
  const headG = new THREE.Group(); headG.position.set(0, 1.5 * s, 0.01 * s); headG.rotation.x = headTilt; g.add(headG);
  if (!noHead) {
    mesh(new THREE.CylinderGeometry(0.042 * s, 0.05 * s, 0.12 * s, 14), sm, 0, -0.02 * s, 0, 0, 0, 0, headG);
    const head = mesh(new THREE.SphereGeometry(0.1 * s, 28, 20), sm, 0, 0.1 * s, 0.01 * s, 0, 0, 0, headG); head.scale.set(0.86, 1.08, 0.98);
    const nose = mesh(new THREE.SphereGeometry(0.018 * s, 10, 8), sm, 0, 0.09 * s, 0.1 * s, 0, 0, 0, headG); nose.scale.set(0.8, 1.2, 1);
    const cap = mesh(new THREE.SphereGeometry(0.108 * s, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.58), hm, 0, 0.115 * s, -0.008 * s, -0.5, 0, 0, headG); cap.scale.set(0.92, 1.05, 1.02);
    if (hairLong) { const hp = [[0.0, 0.0], [0.07, 0.02], [0.1, 0.12], [0.095, 0.25], [0.08, 0.33], [0.0, 0.36]].map(([x, y]) => new THREE.Vector2(x * s, -y * s));
      const hl = mesh(new THREE.LatheGeometry(new THREE.SplineCurve(hp).getPoints(20), 24), hm, 0, 0.14 * s, -0.045 * s, 0.12, 0, 0, headG); hl.scale.set(1.05, 1, 0.55); }
  }
  // arms: sleeve tube + forearm tube + mitten hand
  const armGeo = (side) => {
    const sh = new THREE.Vector3(0.175 * side * s * width, 1.36 * s, 0);
    let el, wr;
    if (arms === 'reach') { el = new THREE.Vector3(0.2 * side * s, 1.18 * s, 0.18 * s); wr = new THREE.Vector3(0.15 * side * s, 1.16 * s, 0.45 * s); }
    else if (arms === 'loose') { el = new THREE.Vector3(0.22 * side * s, 1.08 * s, 0.05 * s); wr = new THREE.Vector3(0.2 * side * s, 0.83 * s, 0.14 * s); }
    else { el = new THREE.Vector3(0.21 * side * s, 1.07 * s, -0.01 * s); wr = new THREE.Vector3(0.215 * side * s, 0.8 * s, 0.04 * s); }
    const up = new THREE.CatmullRomCurve3([sh, sh.clone().lerp(el, 0.5).add(new THREE.Vector3(0.01 * side, 0, 0)), el]);
    mesh(new THREE.TubeGeometry(up, 12, 0.052 * s, 12), gm, 0, 0, 0, 0, 0, 0, g);
    const lo = new THREE.CatmullRomCurve3([el, el.clone().lerp(wr, 0.5), wr]);
    mesh(new THREE.TubeGeometry(lo, 12, 0.036 * s, 12), sleeve > 0.6 ? gm : sm, 0, 0, 0, 0, 0, 0, g);
    const hd = mesh(new THREE.SphereGeometry(0.045 * s, 14, 10), sm, wr.x, wr.y - 0.04 * s, wr.z + (arms === 'reach' ? 0.05 * s : 0), 0, 0, 0, g); hd.scale.set(0.7, 1.35, 0.95);
  };
  armGeo(-1); armGeo(1);
  // bare feet peeking out
  [-1, 1].forEach((sd) => { const f = mesh(new THREE.SphereGeometry(0.05 * s, 14, 10), sm, 0.08 * sd * s, 0.025 * s, 0.09 * s, 0, 0, 0, g); f.scale.set(0.8, 0.5, 1.7); });
  if (pose === 'walk') { body.rotation.x = 0.04; g.children.forEach((c) => { if (c !== body) c.position.z += 0.0; }); g.rotation.x = 0.06; }
  if (pose === 'lie') { const L = new THREE.Group(); L.add(g); g.rotation.x = -Math.PI / 2; g.position.y = 0.17 * s; return L; }
  return g;
}

// ---------- first-person viewmodel ----------
// Theo's hand (age 9 by default): soft child hand, flannel cuff, hospital ID band with Lucidity window.
// pose: 'open' (palm out), 'grip' (around a stick), 'pinch' (holding the Tether). Hand space: fingers point +Y.
export function theoHand({ pose = 'open', side = 1, skin = 0xd9a88c, frost = false, lucid = 2, threads = 0 } = {}) {
  const g = new THREE.Group();
  const sk = frost ? new THREE.MeshPhysicalMaterial({ color: 0xcfe6f2, roughness: 0.25, transmission: 0, transparent: true, opacity: 0.42, emissive: C(0x9fd8ff), emissiveIntensity: 0.12, depthWrite: false })
    : new THREE.MeshPhysicalMaterial({ color: skin, roughness: 0.55, sheen: 0.4, sheenColor: C(0xff9a7a), sheenRoughness: 0.6 });
  const palm = mesh(new RoundedBoxGeometry(0.072, 0.08, 0.032, 5, 0.015), sk, 0, 0.04, 0, 0, 0, 0, g);
  const curl = pose === 'grip' ? [1.35, 1.45, 0.9] : pose === 'pinch' ? [0.7, 0.9, 0.6] : [0.12, 0.18, 0.12];
  const lens = [0.056, 0.064, 0.06, 0.048];
  lens.forEach((L, i) => {
    let par = new THREE.Group(); par.position.set((i - 1.5) * 0.0185 * side, 0.078, 0.0); par.rotation.set(curl[0] * (pose === 'pinch' && i === 0 ? 0.55 : 1), 0, (i - 1.5) * -0.07 * side); g.add(par);
    const segs = [0.45, 0.31, 0.24];
    segs.forEach((f, k) => { const l = L * f, rr = 0.0084 * (1 - k * 0.09); const m = mesh(new THREE.CapsuleGeometry(rr, l, 4, 10), sk, 0, l / 2 + rr * 0.3, 0, 0, 0, 0, par);
      if (k < 2) { const n = new THREE.Group(); n.position.y = l + rr * 0.25; n.rotation.x = curl[k + 1] * (pose === 'pinch' && i === 0 ? 0.6 : 1); par.add(n); par = n; } });
  });
  const th = new THREE.Group(); th.position.set(0.034 * side, 0.026, 0.012); th.rotation.set(pose === 'grip' ? 0.9 : 0.3, 0.5 * side, -0.85 * side); g.add(th);
  mesh(new THREE.CapsuleGeometry(0.0098, 0.03, 4, 10), sk, 0, 0.018, 0, 0, 0, 0, th);
  const t2 = new THREE.Group(); t2.position.y = 0.036; t2.rotation.x = pose === 'open' ? 0.15 : 0.6; th.add(t2); mesh(new THREE.CapsuleGeometry(0.009, 0.022, 4, 10), sk, 0, 0.013, 0, 0, 0, 0, t2);
  const wrist = mesh(new THREE.CylinderGeometry(0.025, 0.029, 0.09, 18), sk, 0, -0.03, 0, 0, 0, 0, g); wrist.scale.z = 0.8;
  if (!frost) {
    const band = mesh(new THREE.TorusGeometry(0.0305, 0.0065, 8, 28), std(0xf2f0ea, { roughness: 0.4 }), 0, -0.04, 0, Math.PI / 2, 0, 0, g); band.scale.set(1, 0.82, 1.5);
    const win = mesh(new RoundedBoxGeometry(0.018, 0.012, 0.004, 2, 0.002), glowMat(0xcdb8ff, lucid > 0 ? 2.2 : 0.3), 0, -0.04, 0.026, 0, 0, 0, g);
    for (let k = 0; k < threads; k++) { const t = mesh(new THREE.TorusGeometry(0.029, 0.0018, 6, 28), glowMat(0xffc46b, 1.6), 0, -0.052 - k * 0.0045, 0, Math.PI / 2, 0, 0, g); t.scale.set(1, 0.85, 1); }
  }
  // flannel pyjama sleeve (#3B5A7A with a cream check), rolled cuff
  const fl = tex(128, 128, (c, w, h) => { c.fillStyle = '#3b5a7a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(240,228,200,0.22)'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 7, h); for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 7); c.fillStyle = 'rgba(0,0,0,0.22)'; for (let x = 16; x < w; x += 32) c.fillRect(x, 0, 2, h); }, { repeat: [3, 2] });
  const clothM = frost ? new THREE.MeshPhysicalMaterial({ color: 0xbcd8ea, transparent: true, opacity: 0.32, roughness: 0.4, emissive: C(0x9fd8ff), emissiveIntensity: 0.1, depthWrite: false }) : std(0xffffff, { map: fl, roughness: 0.92 });
  mesh(new THREE.CylinderGeometry(0.043, 0.054, 0.42, 22, 1, true), clothM, 0, -0.29, 0, 0, 0, 0, g).material.side = THREE.DoubleSide;
  mesh(new THREE.TorusGeometry(0.044, 0.01, 8, 26), clothM, 0, -0.08, 0, Math.PI / 2, 0, 0, g);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = !frost; o.userData.noVolShadow = true; } });
  return g;
}
// Theo's hockey stick: scuffed wood, navy grip tape, a gold band (art bible 10). Shaft along +Y, hook at the bottom.
export function hockeyStick() {
  const g = new THREE.Group(); const wood = std(0x8a5a32, { roughness: 0.42 }); const tape = std(0x1c2a44, { roughness: 0.95 });
  mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.92, 14), wood, 0, 0, 0, 0, 0, 0, g);
  mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 14), tape, 0, 0.32, 0, 0, 0, 0, g);
  mesh(new THREE.CylinderGeometry(0.0172, 0.0172, 0.03, 14), std(0xc8a040, { roughness: 0.35, metalness: 0.6 }), 0, -0.12, 0, 0, 0, 0, g);
  const hook = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.45, 0), new THREE.Vector3(0.005, -0.54, 0), new THREE.Vector3(0.05, -0.6, 0), new THREE.Vector3(0.11, -0.58, 0), new THREE.Vector3(0.125, -0.51, 0)]);
  mesh(new THREE.TubeGeometry(hook, 24, 0.021, 12), wood, 0, 0, 0, 0, 0, 0, g);
  g.traverse((o) => { if (o.isMesh) o.userData.noVolShadow = true; });
  return g;
}
// Camera-attached fill so hands never go fully black (art bible: <= 5% of key).
export function viewFill(cam, col = 0xffe0c8, k = 0.25) { const l = new THREE.PointLight(col, k, 1.2, 2); l.position.set(0, 0.1, 0.1); cam.add(l); return l; }

// ---------- signals ----------
// Glowing thread with a hot core and soft halo. tension 0 = calm teal, 1 = strain.
export function thread(scene, a, b, { col = 0x5fd3d0, sag = 0.4, r = 0.006, k = 3.2, wob = 0.04, seed = 1, halo = 0.22, widen = 3 } = {}) {
  const pts = []; for (let i = 0; i <= 48; i++) { const t = i / 48, p = a.clone().lerp(b, t); p.y -= sag * 4 * t * (1 - t);
    p.x += wob * Math.sin(t * 9 + seed) * Math.sin(Math.PI * t); p.y += wob * 0.6 * Math.sin(t * 13 + seed * 2) * Math.sin(Math.PI * t); pts.push(p); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const grow = (geo, R) => { const p = geo.attributes.position, uv = geo.attributes.uv, q = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { const u = uv.getX(i); curve.getPointAt(u, c); q.fromBufferAttribute(p, i).sub(c).multiplyScalar(1 + u * widen); p.setXYZ(i, c.x + q.x, c.y + q.y, c.z + q.z); } return geo; };
  const core = new THREE.Mesh(grow(new THREE.TubeGeometry(curve, 300, r, 8)), new THREE.MeshBasicMaterial({ color: C(col, k), toneMapped: false }));
  const glow = new THREE.Mesh(grow(new THREE.TubeGeometry(curve, 300, r * 2.6, 8)), new THREE.MeshBasicMaterial({ color: C(col, 1), transparent: true, opacity: halo, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  core.userData.noVolShadow = glow.userData.noVolShadow = true; core.frustumCulled = glow.frustumCulled = false; scene.add(core, glow);
  return { core, glow, curve };
}
export function glowSprite(col, size = 1, opacity = 1) {
  const t = tex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: col, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); sp.scale.setScalar(size); sp.userData.noVolShadow = true; return sp;
}
export function motes(scene, { n = 400, min = [-3, 0, -6], max = [3, 3, 0], col = [1, 0.9, 0.7], size = 0.012, opacity = 0.7, seed = 3 } = {}) {
  const r = rng(seed), pos = []; for (let i = 0; i < n; i++) pos.push(min[0] + r() * (max[0] - min[0]), min[1] + r() * (max[1] - min[1]), min[2] + r() * (max[2] - min[2]));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color: new THREE.Color(...col), size, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  p.userData.noVolShadow = true; scene.add(p); return p;
}
// Mirror water: a Reflector under a dark tinted film. Viewmodel objects are hidden from the mirror pass.
export function water(scene, W, H, { w = 20, d = 20, x = 0, y = 0, z = 0, tint = 0x3a4f55, film = 0x0a1414, filmOpacity = 0.45, hide = [] } = {}) {
  const ref = new Reflector(new THREE.PlaneGeometry(w, d), { textureWidth: W / 2, textureHeight: H / 2, color: tint });
  ref.rotation.x = -Math.PI / 2; ref.position.set(x, y, z); ref.userData.noVolShadow = true; scene.add(ref);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: film, roughness: 0.15, transparent: true, opacity: filmOpacity, depthWrite: false }));
  f.rotation.x = -Math.PI / 2; f.position.set(x, y + 0.004, z); f.userData.noVolShadow = true; scene.add(f);
  const o = ref.onBeforeRender; ref.onBeforeRender = function (...a) { hide.forEach((m) => (m.visible = false)); o.apply(this, a); hide.forEach((m) => (m.visible = true)); };
  return ref;
}
// Floor decal plane (signals drawn on the dream floor: chevrons, slam rings, hazard hatch).
export function floorDecal(scene, w, d, draw, { x = 0, y = 0.01, z = 0, ry = 0, k = 2.5, px = 1024 } = {}) {
  const t = tex(px, Math.round(px * d / w), draw);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: new THREE.Color(k, k, k) }));
  m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, y, z); m.userData.noVolShadow = true; scene.add(m); return m;
}

// ---------- HUD overlay (DOM over the canvas; chalk lines, mono caps, nothing boxed) ----------
export const HUD_CSS = `
.hud{position:absolute;inset:0;pointer-events:none;color:#e8e2d4;font-family:'Instrument Sans',sans-serif;}
.mono{font-family:'DM Mono',monospace;letter-spacing:0.04em;text-transform:uppercase;}
.disp{font-family:'Gloock',serif;}
.whisper{font-family:'Instrument Serif',serif;font-style:italic;color:#b8c8e0;}
.note{font-family:'Nothing You Could Do',cursive;}
.soft{text-shadow:0 0 6px rgba(14,15,20,0.9),0 0 14px rgba(14,15,20,0.7);}
`;
export function hud(html, css = '') {
  const st = document.createElement('style'); st.textContent = HUD_CSS + css; document.head.appendChild(st);
  const d = document.createElement('div'); d.className = 'hud'; d.innerHTML = html; document.body.appendChild(d); return d;
}
// Lull ring (chapter 02 section 10) as SVG. dirDeg: arrow direction in screen degrees (0 = up/away, 180 = down/behind).
export function lullRing({ cx = 800, cy = 450, R = 62, dirDeg = 180, solid = false, notches = [], timer = 0.6, parry = null, steps = 2 } = {}) {
  const pt = (deg, rr) => [cx + Math.sin(deg * Math.PI / 180) * rr, cy - Math.cos(deg * Math.PI / 180) * rr];
  const arc = (a0, a1, rr) => { const [x0, y0] = pt(a0, rr), [x1, y1] = pt(a1, rr); return `M${x0},${y0} A${rr},${rr} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1}`; };
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(232,226,212,0.55)" stroke-width="2"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="2.5" fill="#e8e2d4"/>`;
  for (const [deg, kind] of notches) { const col = kind === 'hazard' ? '#ff4f45' : kind === 'catch' ? '#ffc46b' : '#8c8c8c';
    if (kind === 'wall') { const [a, b] = [pt(deg, R - 5), pt(deg, R + 5)]; s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`; }
    else s += `<path d="${arc(deg - 14, deg + 14, R)}" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round" ${kind === 'catch' ? 'stroke-dasharray="2 7"' : ''}/>`; }
  if (timer > 0) s += `<path d="${arc(-150, -150 + 300 * timer, R + 11)}" stroke="#ffa23a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (parry) s += `<path d="${arc(parry[0], parry[1], R + 11)}" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  // arrow from centre toward dirDeg; outline while forecasting, solid once locked
  const [ax, ay] = pt(dirDeg, R - 12), [bx, by] = pt(dirDeg, 14); const [l1x, l1y] = pt(dirDeg - 18, R - 30), [l2x, l2y] = pt(dirDeg + 18, R - 30);
  const ac = notches.some(([d, k]) => k === 'hazard' && Math.abs(((d - dirDeg + 540) % 360) - 180) < 25) ? '#ff4f45' : '#e8e2d4';
  s += `<line x1="${bx}" y1="${by}" x2="${(l1x + l2x) / 2}" y2="${(l1y + l2y) / 2}" stroke="${ac}" stroke-width="${solid ? 5 : 2.5}" stroke-linecap="round"/>`;
  s += `<path d="M${ax},${ay} L${l1x},${l1y} L${l2x},${l2y} Z" fill="${solid ? ac : 'none'}" stroke="${ac}" stroke-width="2.5" stroke-linejoin="round"/>`;
  for (let i = 0; i < steps; i++) { const [px, py] = pt(dirDeg, R + 26 + i * 11); s += `<circle cx="${px}" cy="${py}" r="3.2" fill="${ac}"/>`; }
  return s;
}
export async function finish(pipe, time = 7) { await loadFonts(); await document.fonts.ready; pipe.time = time; pipe.render(); done(); }
// Orient an object so local +Y points along fwd and local +Z along palm (camera-space vectors).
export function orient(o, fwd, palm) { const Y = new THREE.Vector3(...fwd).normalize(); const Z = new THREE.Vector3(...palm); Z.sub(Y.clone().multiplyScalar(Z.dot(Y))).normalize(); const X = new THREE.Vector3().crossVectors(Y, Z); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); return o; }
