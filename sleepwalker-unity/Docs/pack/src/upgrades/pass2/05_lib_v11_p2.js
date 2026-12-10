// Chapter 05 v1.1: builders for the enemies chapter 01 named (re-themed homes). Same conventions as 05_lib.js:
// origin = floor point under the creature, facing +z, magenta = the part that hurts.
import * as L from './05_lib_p2.js';
const { THREE, V, std, glow, mk, tube, lathe, wobble, canvasTex, MAG, COLD } = L;
const rnd = L.rnd;

const letterTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#efe8d8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1d2a5a'; g.font = 'italic 30px DejaVu Serif'; g.fillText('Dear Theo,', 18, 46);
  g.strokeStyle = '#2a3a70'; g.lineWidth = 2;
  for (let y = 80; y < h - 20; y += 22) { g.beginPath(); g.moveTo(18, y); for (let x = 18; x < 30 + Math.random() * 200; x += 6) g.lineTo(x, y + Math.sin(x * 0.7) * 3); g.stroke(); }
  g.strokeStyle = 'rgba(10,10,10,0.9)'; g.lineWidth = 7; g.beginPath(); for (let k = 0; k < 9; k++) g.lineTo(60 + k * 16, 150 + (k % 2) * 18); g.stroke();
});

export function unsent() { // Unsent: bats folded from Wren's letters (the Bill silhouette, blue ink, a crossed-out line)
  const g = new THREE.Group();
  [[0, 1.75, 0, 1], [-0.35, 1.35, 0.2, 0.9], [0.3, 1.1, -0.1, 0.8], [0.05, 0.7, 0.3, 0.85]].forEach(([x, y, z, s], i) => {
    const b = L.bill({ s, y, tex: letterTex() }); b.position.x = x; b.position.z = z; b.rotation.set(0.5 - i * 0.2, i * 0.7 - 0.5, i * 0.25 - 0.3); g.add(b); });
  return g;
}

function scribblePts(seed, n = 70, len = 1.6, amp = 0.16) {
  const pts = []; let s = seed;
  for (let i = 0; i <= n; i++) { const t = i / n; s = (s * 16807) % 2147483647; const j = s / 2147483647;
    pts.push(V(-len / 2 + t * len, 0, Math.sin(t * 38 + seed) * amp + (j - 0.5) * 0.08)); }
  return pts;
}
export function crossingsOut() { // Crossings-Out: heavy black scribble lines across the floor; one rising into a wall
  const g = new THREE.Group(), ink = std(0x050507, { r: 0.35, m: 0.1 });
  for (let k = 0; k < 3; k++) { const pts = scribblePts(11 + k * 7, 80, 1.5, 0.12).map(p => V(p.x, 0.02 + k * 0.004, p.z + (k - 1) * 0.35));
    tube(pts, 0.022, ink, g, 260, 5); }
  // the line that closes a route: scribble standing up as a fence
  const fence = scribblePts(5, 90, 1.3, 0.5).map(p => V(p.x * 0.9, 0.55 + p.z * 1.1, -0.55));
  tube(fence, 0.02, ink, g, 300, 5);
  // pencil-faint magenta guide where the next stroke will land (its telegraph)
  const guide = scribblePts(29, 40, 1.4, 0.1).map(p => V(p.x, 0.015, p.z + 0.75));
  tube(guide, 0.008, glow(MAG, 1.6, 0.7), g, 120, 4);
  return g;
}

export function tab() { // The Tab: an endless till receipt coiling up, tightening round what stands still
  const g = new THREE.Group();
  const tex = canvasTex(64, 512, (c, w, h) => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, w, h); c.fillStyle = '#555';
    for (let y = 8; y < h; y += 12) { c.fillRect(4, y, 22 + Math.random() * 10, 3); c.fillRect(40, y, 18, 3); }
    c.fillStyle = '#b0102a'; c.fillRect(4, 250, 56, 6); });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 6);
  const pts = []; for (let i = 0; i <= 160; i++) { const t = i / 160, a = t * 18, r = 0.42 - t * 0.22; pts.push(V(Math.cos(a) * r, 0.05 + t * 1.75, Math.sin(a) * r)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  // flat ribbon: sweep a thin rectangle
  const shape = new THREE.Shape(); shape.moveTo(-0.004, -0.04); shape.lineTo(0.004, -0.04); shape.lineTo(0.004, 0.04); shape.lineTo(-0.004, 0.04);
  const geo = new THREE.ExtrudeGeometry(shape, { steps: 400, extrudePath: curve, bevelEnabled: false });
  mk(geo, std(0xffffff, { map: tex, side: THREE.DoubleSide, r: 0.8, e: 0x221a14, ei: 1 }), 0, 0, 0, g);
  // the free end, reaching (the grab), with a magenta total
  const end = [V(0.2, 1.8, 0), V(0.45, 1.6, 0.35), V(0.6, 1.2, 0.6)];
  tube(end, 0.03, std(0xf2efe6, { r: 0.8 }), g, 30, 4);
  mk(new THREE.BoxGeometry(0.1, 0.02, 0.02), glow(MAG, 4), 0.6, 1.2, 0.63, g);
  // a rug it has wrapped (Repossess)
  const rug = mk(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 16), std(0x2a5a3a, { r: 1 }), -0.15, 0.12, 0.45, g); rug.rotation.z = Math.PI / 2;
  for (let k = 0; k < 3; k++) { const t = mk(new THREE.TorusGeometry(0.13, 0.012, 6, 20), std(0xf2efe6), -0.45 + k * 0.3, 0.12, 0.45, g); t.rotation.y = Math.PI / 2; }
  return g;
}

export function boardRubbers() { // Board Rubbers: felt erasers that hop and puff chalk
  const g = new THREE.Group(), wood = std(0x8a6a44, { r: 0.6 }), felt = std(0x6a6a70, { r: 1 });
  [[0, 0.9, 0, 0.3], [-0.38, 0.45, 0.15, -0.4], [0.35, 0.3, -0.1, 0.8]].forEach(([x, y, z, ry]) => {
    const r = new THREE.Group(); r.position.set(x, y, z); r.rotation.set(0.25, ry, 0.15); g.add(r);
    mk(new THREE.BoxGeometry(0.26, 0.06, 0.1), wood, 0, 0.03, 0, r); mk(new THREE.BoxGeometry(0.26, 0.04, 0.1), felt, 0, -0.02, 0, r);
    for (const s of [-1, 1]) mk(new THREE.SphereGeometry(0.012, 8, 6), glow(MAG, 5), s * 0.05, 0.065, 0.05, r);
    for (let i = 0; i < 22; i++) mk(new THREE.SphereGeometry(0.02 + rnd() * 0.04, 6, 5), std(0xf0f0ea, { op: 0.35, dw: false }), (rnd() - 0.5) * 0.4, -0.08 - rnd() * 0.25, (rnd() - 0.5) * 0.3, r, false);
  });
  return g;
}

export function register() { // The Register: a teacher's lectern with the class register open; a ruler for an arm
  const g = new THREE.Group(), wood = std(0x4a3020, { r: 0.6 });
  mk(new THREE.BoxGeometry(0.5, 1.05, 0.38), wood, 0, 0.525, 0, g);
  const top = mk(new THREE.BoxGeometry(0.62, 0.04, 0.5), wood, 0, 1.1, 0.04, g); top.rotation.x = 0.35;
  const page = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#e8e0c8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a7a60';
    for (let y = 20; y < h; y += 14) { c.beginPath(); c.moveTo(6, y); c.lineTo(w - 6, y); c.stroke(); }
    for (let x = 110; x < w; x += 14) { c.beginPath(); c.moveTo(x, 6); c.lineTo(x, h - 6); c.stroke(); }
    c.fillStyle = '#222'; c.font = '11px DejaVu Sans'; ['Ashby W', 'Dace G', 'Fell R', 'Kowal M', 'Marsh T', 'Pike M'].forEach((n, i) => c.fillText(n, 8, 32 + i * 14 * 1.4));
    c.fillStyle = '#b0102a'; c.fillText('/  /  /  /  ?', 116, 32 + 4 * 14 * 1.4); });
  const book = mk(new THREE.BoxGeometry(0.56, 0.02, 0.36), [std(0x5a1a1a), std(0x5a1a1a), std(0xffffff, { map: page }), std(0x5a1a1a), std(0x5a1a1a), std(0x5a1a1a)], 0, 1.14, 0.06, g);
  book.rotation.x = 0.35;
  const arm = mk(new THREE.BoxGeometry(0.04, 0.9, 0.012), std(0xc8b27a, { r: 0.5 }), 0.36, 1.4, 0.1, g); arm.rotation.z = -0.8;
  mk(new THREE.BoxGeometry(0.045, 0.06, 0.014), glow(MAG, 3), 0.7, 1.72, 0.1, g);
  for (const s of [-1, 1]) mk(new THREE.SphereGeometry(0.016, 8, 6), glow(MAG, 5), s * 0.07, 0.95, 0.2, g);
  return g;
}

export function headlamps() { // Headlamps: a pair of lamps at bumper height with no car, prowling in knee-high fog
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    mk(new THREE.CylinderGeometry(0.13, 0.15, 0.14, 24), std(0x18181c, { m: 0.8, r: 0.3 }), s * 0.42, 0.5, 0, g).rotation.x = Math.PI / 2;
    mk(new THREE.CircleGeometry(0.11, 24), glow(0xffe6b0, 7), s * 0.42, 0.5, 0.075, g);
    mk(new THREE.BoxGeometry(0.16, 0.04, 0.03), glow(0xff9a30, 3), s * 0.42, 0.33, 0.04, g);
    tube([[s * 0.42, 0.42, -0.05], [s * 0.38, 0.2, -0.2], [s * 0.3, 0.02, -0.35]], 0.012, std(0x222226, { m: 0.6 }), g, 16, 5);
  }
  mk(new THREE.BoxGeometry(0.9, 0.012, 0.02), glow(MAG, 2.5), 0, 0.3, 0.05, g);
  for (let i = 0; i < 26; i++) mk(new THREE.SphereGeometry(0.12 + rnd() * 0.15, 8, 6), std(0xb8c0cc, { op: 0.12, dw: false }), (rnd() - 0.5) * 1.6, 0.12 + rnd() * 0.25, (rnd() - 0.5) * 0.8, g, false);
  return g;
}

export function wipers() { // Wipers: a pivot in the floor and two long blades that sweep on a beat
  const g = new THREE.Group(), steel = std(0x1a1a1e, { m: 0.8, r: 0.35 }), rub = std(0x0a0a0a, { r: 0.9 });
  mk(new THREE.CylinderGeometry(0.1, 0.12, 0.12, 20), steel, 0, 0.06, 0, g);
  [0.5, 1.15].forEach((a, k) => { const arm = new THREE.Group(); arm.position.y = 0.12; arm.rotation.z = a; g.add(arm);
    mk(new THREE.BoxGeometry(0.04, 1.4 - k * 0.2, 0.04), steel, 0, (1.4 - k * 0.2) / 2, 0, arm);
    mk(new THREE.BoxGeometry(0.05, 1.3 - k * 0.2, 0.08), rub, 0.03, (1.4 - k * 0.2) / 2 + 0.05, 0.03, arm);
    mk(new THREE.BoxGeometry(0.012, 1.25 - k * 0.2, 0.012), glow(MAG, 2.5), 0.06, (1.4 - k * 0.2) / 2 + 0.05, 0.08, arm); });
  const arc = mk(new THREE.RingGeometry(1.25, 1.3, 48, 1, Math.PI * 0.18, Math.PI * 0.64), glow(0xffffff, 1.2, 0.35), 0, 0.01, 0, g, false); arc.rotation.x = -Math.PI / 2;
  return g;
}

export function coldHands() { // Cold Hands: grey hands knocking up through holes in the floor (the underside of the ice)
  const g = new THREE.Group(), sk = std(0x9aa6b0, { r: 0.6, e: COLD, ei: 0.08 });
  [[-0.35, 0.1, 0.55], [0.3, -0.2, 0.75], [0.0, 0.35, 0.4]].forEach(([x, z, h], i) => {
    const hole = mk(new THREE.CircleGeometry(0.2, 24), std(0x020408, { r: 0.05, m: 0.3 }), x, 0.006, z, g, false); hole.rotation.x = -Math.PI / 2;
    const rim = mk(new THREE.RingGeometry(0.2, 0.26, 24), std(0xcfe6ff, { r: 0.1, m: 0.2, e: 0x406080, ei: 0.4 }), x, 0.008, z, g, false); rim.rotation.x = -Math.PI / 2;
    tube([[x, 0, z], [x + 0.03, h * 0.5, z + 0.03], [x - 0.02, h, z + 0.08]], 0.045, sk, g, 16, 10);
    const hd = L.hand(sk, i % 2 ? 1 : -1); hd.scale.setScalar(2.2); hd.position.set(x - 0.02, h + 0.1, z + 0.1); hd.rotation.set(-0.3, i, 0.2 * (i - 1)); g.add(hd);
    mk(new THREE.SphereGeometry(0.02, 8, 6), glow(MAG, 4), x - 0.02, h + 0.1, z + 0.16, g);
  });
  return g;
}

export function flashbulbs() { // Flashbulbs: tall thin press photographers made of light, one bulb each
  const g = new THREE.Group(), lightMat = std(0xe8eef8, { r: 0.3, e: 0xc8d8ff, ei: 0.6, op: 0.7 });
  lathe([[0, 0], [0.12, 0.02], [0.09, 0.9], [0.13, 1.5], [0.06, 1.62], [0.1, 1.72], [0.08, 1.9], [0, 1.95]], lightMat, g, 18, 0.01, 3);
  const cam = mk(new THREE.BoxGeometry(0.22, 0.14, 0.12), std(0x111114, { m: 0.5, r: 0.3 }), 0, 1.75, 0.16, g);
  mk(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 16), std(0x111114), 0, 1.75, 0.24, g).rotation.x = Math.PI / 2;
  mk(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), std(0x777777, { m: 1 }), 0.1, 1.95, 0.16, g);
  mk(new THREE.SphereGeometry(0.06, 14, 10), glow(0xffffff, 6), 0.1, 2.12, 0.16, g);
  mk(new THREE.RingGeometry(0.07, 0.09, 24), glow(MAG, 3), 0.1, 2.12, 0.2, g, false);
  for (const s of [-1, 1]) tube([[s * 0.12, 1.45, 0], [s * 0.16, 1.6, 0.12], [s * 0.1, 1.72, 0.18]], 0.025, lightMat, g, 12, 6);
  return g;
}

export function heroine(env) { // The Heroine: a tall gold-foil statue of Marta, a medal on everything, never looks down
  const g = L.theo(); const gold = new THREE.MeshPhysicalMaterial({ color: 0xd8a640, metalness: 1, roughness: 0.28, envMap: env ?? null, envMapIntensity: 1.3 });
  g.traverse(m => { if (m.isMesh) m.material = gold; }); g.scale.setScalar(1.45);
  const plinth = mk(new THREE.CylinderGeometry(0.3, 0.34, 0.16, 24), std(0x2a2422, { r: 0.5 }), 0, 0.08, 0, null); g.add(plinth); plinth.scale.setScalar(1 / 1.45);
  const medal = new THREE.Group(); medal.position.set(0, 1.08, 0.13); g.add(medal);
  mk(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 20), glow(0xffd070, 2.5), 0, 0, 0, medal).rotation.x = Math.PI / 2;
  mk(new THREE.BoxGeometry(0.03, 0.12, 0.006), std(0x2a3a8a), 0, 0.08, -0.004, medal);
  mk(new THREE.BoxGeometry(0.2, 0.01, 0.02), glow(MAG, 3), 0, 1.38, 0.1, g);
  return g;
}

export function witnesses() { // Witnesses: blank figures behind frosted glass, one pointing at the Sleeper
  const g = new THREE.Group(), frame = std(0x3a3228, { r: 0.6 });
  mk(new THREE.BoxGeometry(1.0, 1.9, 0.05), frame, 0, 0.95, -0.2, g);
  const fig = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#9aa0a4'; c.fillRect(0, 0, w, h);
    const gr = c.createRadialGradient(64, 70, 4, 64, 120, 120); gr.addColorStop(0, 'rgba(30,30,34,0.85)'); gr.addColorStop(1, 'rgba(30,30,34,0)');
    c.fillStyle = gr; c.beginPath(); c.ellipse(64, 70, 24, 30, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(64, 190, 46, 80, 0, 0, 7); c.fill(); });
  mk(new THREE.PlaneGeometry(0.86, 1.76), std(0xffffff, { map: fig, r: 0.2, e: 0x303438, ei: 0.4 }), 0, 0.95, -0.17, g);
  mk(new THREE.PlaneGeometry(0.86, 1.76), new THREE.MeshPhysicalMaterial({ color: 0xdfe6ea, roughness: 0.6, transmission: 0.2, transparent: true, opacity: 0.35 }), 0, 0.95, -0.15, g);
  // the pointing arm through the glass
  const sk = std(0x6a6e72, { r: 0.7 }); tube([[0.1, 1.25, -0.14], [0.35, 1.25, 0.2], [0.6, 1.2, 0.55]], 0.03, sk, g, 16, 8);
  mk(new THREE.CapsuleGeometry(0.012, 0.1, 3, 6), sk, 0.66, 1.19, 0.62, g).rotation.x = Math.PI / 2;
  mk(new THREE.SphereGeometry(0.02, 8, 6), glow(MAG, 5), 0.69, 1.19, 0.66, g);
  mk(new THREE.SphereGeometry(0.016, 8, 6), glow(MAG, 5), -0.03, 1.6, -0.13, g);
  return g;
}

export function redactions() { // Redactions: a black bar the height of a room, sliding; type showing at its edges
  const g = new THREE.Group();
  const page = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#e8e4d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#333';
    for (let y = 14; y < h; y += 16) c.fillRect(10, y, 60 + Math.random() * 170, 4); });
  mk(new THREE.BoxGeometry(1.1, 2.1, 0.04), std(0xffffff, { map: page }), 0, 1.05, -0.3, g);
  mk(new THREE.BoxGeometry(1.25, 0.5, 0.35), std(0x050505, { r: 0.25, m: 0.2 }), 0.15, 1.15, 0.0, g);
  mk(new THREE.BoxGeometry(1.0, 0.36, 0.3), std(0x050505, { r: 0.25, m: 0.2 }), -0.1, 0.45, 0.0, g);
  mk(new THREE.BoxGeometry(1.25, 0.015, 0.02), glow(MAG, 3), 0.15, 0.9, 0.18, g);
  for (let k = 0; k < 4; k++) mk(new THREE.BoxGeometry(0.25, 0.02, 0.02), glow(0xffffff, 1.2, 0.5), 0.95 + k * 0.12, 1.15, 0.0, g, false);
  return g;
}

export function duty(env) { // The Duty: an empty sergeant's uniform, huge, walking its beat
  const g = new THREE.Group(), serge = std(0x15192a, { r: 0.9 }), silver = std(0xc0c4cc, { m: 1, r: 0.3 });
  lathe([[0.02, 2.2], [0.2, 2.15], [0.36, 2.0], [0.34, 1.7], [0.38, 1.3], [0.4, 1.0], [0.36, 0.95]], serge, g, 24, 0.015, 2).scale.set(1, 1, 0.72);
  for (let i = 0; i < 5; i++) mk(new THREE.SphereGeometry(0.022, 8, 6), silver, 0, 1.2 + i * 0.18, 0.27, g);
  for (const s of [-1, 1]) {
    tube([[s * 0.36, 2.0, 0], [s * 0.5, 1.6, 0.05], [s * 0.52, 1.15, 0.1]], 0.09, serge, g, 20, 10);
    tube([[s * 0.17, 0.95, 0], [s * 0.2, 0.5, 0.04], [s * 0.2, 0.06, 0.02]], 0.11, serge, g, 16, 10);
    mk(new THREE.BoxGeometry(0.2, 0.1, 0.34), std(0x050505, { r: 0.2, m: 0.3 }), s * 0.2, 0.05, 0.08, g);
  }
  // helmet over nothing
  const hel = lathe([[0, 2.72], [0.1, 2.7], [0.17, 2.55], [0.19, 2.38], [0.22, 2.34]], serge, g, 24);
  mk(new THREE.SphereGeometry(0.03, 8, 6), silver, 0, 2.5, 0.18, g);
  for (const s of [-1, 1]) mk(new THREE.SphereGeometry(0.02, 8, 6), glow(MAG, 5), s * 0.06, 2.3, 0.12, g);
  // the beat line on the floor (WORLD direction)
  for (let k = 0; k < 6; k++) { const d = mk(new THREE.PlaneGeometry(0.18, 0.05), glow(0xffffff, 1.2, 0.5), 0, 0.01, 0.6 + k * 0.32, g, false); d.rotation.x = -Math.PI / 2; }
  return g;
}

export function decal(draw, size = 1.6) { const t = canvasTex(256, 256, draw); const m = mk(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.1, metalness: 0.2, depthWrite: false }), 0, 0.006, 0, null, false); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m; }

export function silt() { // Silt: crawling mud, slow and burying; a half-sunk rug
  const g = new THREE.Group();
  g.add(decal((c, w, h) => { for (let i = 0; i < 50; i++) { const r = 20 + Math.random() * 60; const gr = c.createRadialGradient(128 + (Math.random() - .5) * 130, 128 + (Math.random() - .5) * 110, 0, 128, 128, r * 2);
    gr.addColorStop(0, 'rgba(58,44,30,0.5)'); gr.addColorStop(1, 'rgba(58,44,30,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }
    c.strokeStyle = 'rgba(255,42,138,0.55)'; c.lineWidth = 2; c.beginPath(); c.ellipse(128, 128, 118, 92, 0.1, 0, 7); c.stroke(); }, 1.9));
  const mud = std(0x2a2016, { r: 0.35, m: 0.1 });
  for (let i = 0; i < 9; i++) mk(wobble(new THREE.SphereGeometry(0.12 + rnd() * 0.12, 12, 8), 0.04, 5, i), mud, (rnd() - 0.5) * 1.1, 0.02, (rnd() - 0.5) * 0.8, g).scale.y = 0.35;
  const rug = mk(new THREE.BoxGeometry(0.7, 0.02, 0.45), std(0x2a5a3a, { r: 1 }), 0.3, 0.03, 0.2, g); rug.rotation.set(0.1, 0.4, 0.05);
  for (const s of [-1, 1]) mk(new THREE.SphereGeometry(0.018, 8, 6), glow(0xffb070, 4), s * 0.05 - 0.3, 0.08, -0.1, g);
  return g;
}

export function lanterns() { // Drowned Lanterns: sodden paper lanterns glowing black-green, each holding a name
  const g = new THREE.Group();
  [[0, 1.5, 0, 1], [-0.4, 1.0, 0.2, 0.85], [0.38, 0.8, -0.1, 0.9], [0.05, 0.45, 0.25, 0.75]].forEach(([x, y, z, s], i) => {
    const tex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#20342a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(10,20,14,0.7)';
      for (let k = 0; k < 6; k++) c.fillRect(0, Math.random() * h, w, 6 + Math.random() * 10);
      c.fillStyle = '#d8e8c8'; c.font = 'bold 22px DejaVu Sans'; c.textAlign = 'center'; c.fillText(['CAROL', 'IVOR', 'DAD', 'JORY'][i], 64, 72); });
    const l = mk(wobble(new THREE.BoxGeometry(0.28 * s, 0.32 * s, 0.28 * s, 3, 3, 3), 0.03, 4, i), std(0xffffff, { map: tex, r: 0.7, e: 0x3aff9a, ei: 0.18 }), x, y, z, g);
    l.rotation.set(0.2 * i, i * 0.6, 0.15 * (i - 1.5));
    mk(new THREE.SphereGeometry(0.05 * s, 10, 8), glow(0x3aff9a, 2.5), x, y, z, g, false);
    for (let d = 0; d < 3; d++) mk(new THREE.SphereGeometry(0.012, 6, 4), std(0x203a2a, { r: 0.1 }), x + (rnd() - 0.5) * 0.15, y - 0.2 * s - d * 0.06, z, g).scale.y = 1.8;
    mk(new THREE.SphereGeometry(0.012, 8, 6), glow(MAG, 4), x - 0.04, y + 0.05, z + 0.15 * s, g); mk(new THREE.SphereGeometry(0.012, 8, 6), glow(MAG, 4), x + 0.04, y + 0.05, z + 0.15 * s, g);
  });
  return g;
}

export function walker() { // The Walkers: Ruth in a white nightdress, asleep, walking; arms loose, bare feet, no Tether
  const g = new THREE.Group(), cloth = std(0xe8ecf2, { r: 0.9, e: COLD, ei: 0.12 }), sk = std(0xc8c0c4, { r: 0.7, e: COLD, ei: 0.05 });
  lathe([[0, 0.12], [0.24, 0.14], [0.2, 0.6], [0.16, 1.0], [0.19, 1.25], [0.14, 1.38], [0, 1.4]], cloth, g, 22, 0.015, 3);
  for (const s of [-1, 1]) { tube([[s * 0.17, 1.32, 0], [s * 0.21, 1.05, 0.06], [s * 0.2, 0.8, 0.12]], 0.035, sk, g, 12, 6);
    mk(new THREE.CapsuleGeometry(0.035, 0.1, 3, 6), sk, s * 0.07, 0.07, 0.06, g).rotation.x = Math.PI / 2; }
  mk(new THREE.CylinderGeometry(0.04, 0.045, 0.08, 10), sk, 0, 1.44, 0, g);
  mk(new THREE.SphereGeometry(0.1, 18, 14), sk, 0, 1.56, 0.0, g).scale.set(1, 1.15, 1);
  mk(wobble(new THREE.SphereGeometry(0.115, 16, 12, 0, 6.3, 0, 2.2), 0.02, 7), std(0x4a3a30), 0, 1.58, -0.03, g);
  // closed eyes: two thin violet lines (mimic colour), and the scarf trailing from an ankle
  for (const s of [-1, 1]) mk(new THREE.BoxGeometry(0.035, 0.006, 0.01), glow(0xc8a0ff, 3), s * 0.04, 1.57, 0.1, g);
  tube([[0.07, 0.08, 0], [0.2, 0.02, -0.3], [0.1, 0.01, -0.7]], 0.012, std(0xa83a5a, { r: 0.5 }), g, 16, 4);
  return g;
}

export function tide() { // The Tide: black water coming under the door, in three marked levels
  const g = new THREE.Group();
  g.add(decal((c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(4,8,12,0.95)'); gr.addColorStop(1, 'rgba(4,8,12,0.2)'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); for (let x = w; x >= 0; x -= 8) c.lineTo(x, h * 0.75 + Math.sin(x * 0.07) * 14); c.fill();
    c.strokeStyle = 'rgba(58,255,208,0.6)'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(0, 60 + k * 50); c.lineTo(w, 60 + k * 50); c.stroke(); } }, 1.9));
  const door = new THREE.Group(); door.position.set(0, 0, -0.9); g.add(door);
  mk(new THREE.BoxGeometry(0.9, 2.0, 0.06), std(0x2a2018, { r: 0.7 }), 0, 1.0, 0, door);
  mk(new THREE.BoxGeometry(0.9, 0.04, 0.08), glow(0x3affd0, 1.4), 0, 0.03, 0.04, door);
  mk(new THREE.BoxGeometry(0.75, 0.03, 0.02), glow(MAG, 2), 0, 0.85, 0.05, door);
  return g;
}

export function flatline() { // Flatline (moved from strip 4 of v1.0 so the v1.1 strips can share it)
  const g = new THREE.Group(); const pts = []; for (let i = 0; i <= 60; i++) { const x = -0.9 + i * 0.03; let y = 0.05; if (i === 20) y = 0.7; if (i === 21) y = 0.0; if (i === 22) y = 0.35; pts.push([x, y + 0.01, 0]); }
  for (let i = 0; i < pts.length - 1; i++) { const a = V(...pts[i]), b = V(...pts[i + 1]); const d = b.clone().sub(a); const m = mk(new THREE.BoxGeometry(d.length(), 0.025, 0.025), glow(0x6aff8a, 4), (a.x + b.x) / 2, (a.y + b.y) / 2, 0, g, false); m.rotation.z = Math.atan2(d.y, d.x); }
  mk(new THREE.BoxGeometry(0.4, 0.3, 0.2), std(0x1a1c1e, { r: 0.4 }), 0.5, 1.3, -0.3, g); mk(new THREE.PlaneGeometry(0.32, 0.22), glow(0x0a3a1a, 1), 0.5, 1.3, -0.19, g);
  mk(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 6), std(0x777777, { m: 1, r: 0.3 }), 0.5, 0.65, -0.3, g); return g;
}

export function damp() { // Rising Damp (same look as v1.0)
  const g = new THREE.Group(); g.add(decal((c, w, h) => { for (let i = 0; i < 40; i++) { const r = 20 + Math.random() * 60; const gr = c.createRadialGradient(128 + (Math.random() - .5) * 120, 128 + (Math.random() - .5) * 120, 0, 128, 128, r * 2);
    gr.addColorStop(0, 'rgba(10,30,28,0.35)'); gr.addColorStop(1, 'rgba(10,30,28,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); } c.strokeStyle = 'rgba(60,140,120,0.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(128, 128, 110, 95, 0.3, 0, 7); c.stroke(); }, 1.7));
  mk(new THREE.PlaneGeometry(1.0, 1.6), new THREE.MeshStandardMaterial({ map: canvasTex(128, 256, (c, w, h) => { const gr = c.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(10,28,26,.9)'); gr.addColorStop(1, 'rgba(10,28,26,0)'); c.fillStyle = gr;
    c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * 0.25 + Math.sin(x * 0.2) * 30 + Math.random() * 30); c.lineTo(w, h); c.fill(); }), transparent: true, roughness: 0.15 }), 0, 0.8, -0.7, g, false);
  for (const s of [-1, 1]) mk(new THREE.SphereGeometry(0.02, 8, 6), glow(0x3affd0, 3), s * 0.06, 1.0, -0.66, g); return g;
}

export function ice() { // Black Ice (same look as v1.0)
  const g = new THREE.Group(); g.add(decal((c, w, h) => { c.fillStyle = 'rgba(160,200,255,0.25)'; c.beginPath(); c.ellipse(128, 128, 120, 100, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(220,240,255,0.8)'; c.lineWidth = 1.5; for (let i = 0; i < 30; i++) { c.beginPath(); let x = 128, y = 128; c.moveTo(x, y); const a = Math.random() * 6.28; for (let k = 0; k < 6; k++) { x += Math.cos(a + (Math.random() - .5)) * 18; y += Math.sin(a + (Math.random() - .5)) * 18; c.lineTo(x, y); } c.stroke(); } }, 1.8));
  for (let i = 0; i < 18; i++) mk(new THREE.OctahedronGeometry(0.02 + Math.random() * 0.02), glow(0xcfe6ff, 1.6), (Math.random() - 0.5) * 1.2, 0.3 + Math.random() * 1.6, (Math.random() - 0.5) * 0.8, g, false);
  const sh = mk(new THREE.BoxGeometry(0.28, 0.1, 0.12), std(0x2a2a30), 0.15, 0.05, 0.1, g); sh.rotation.y = 0.7; return g;
}
