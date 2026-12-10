// First-person helpers for chapter 05 hero renders: room shell, Theo's arm + lamp blade, Tether, ghost Sleeper, push arrow.
import * as L from './05_lib.js';
const { THREE, V, std, glow, mk } = L;

export function room(s, o = {}) {
  const w = o.w ?? 5, d = o.d ?? 6, h = o.h ?? 2.6, wp = o.wall ?? L.wallpaperTex();
  const fl = mk(new THREE.PlaneGeometry(w, d), std(0xffffff, { map: L.floorTex(), r: 0.7 }), 0, 0, 0, s); fl.rotation.x = -Math.PI / 2; fl.material.map.repeat.set(w / 1.3, d / 1.3);
  const wm = std(0xffffff, { map: wp, r: 0.95 }); wm.map.repeat.set(w / 1.2, h / 1.2);
  const walls = [[0, h / 2, -d / 2, 0, w], [0, h / 2, d / 2, Math.PI, w], [-w / 2, h / 2, 0, Math.PI / 2, d], [w / 2, h / 2, 0, -Math.PI / 2, d]];
  for (const [x, y, z, ry, len] of walls) { const m = mk(new THREE.PlaneGeometry(len, h), wm, x, y, z, s); m.rotation.y = ry;
    const sk = mk(new THREE.BoxGeometry(len, 0.14, 0.03), std(0x1e140e, { r: 0.5 }), x, 0.07, z, s); sk.rotation.y = ry; sk.translateZ(0.015); }
  const ce = mk(new THREE.PlaneGeometry(w, d), std(0x1a1816, { r: 1 }), 0, h, 0, s); ce.rotation.x = Math.PI / 2;
  return { w, d, h };
}
export function doorway(s, x, z, ry, o = {}) { // dark opening with frame; o.hazard -> red pulse inside
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; s.add(g);
  if (!o.hazard) mk(new THREE.PlaneGeometry(0.9, 2.05), std(0x030203), 0, 1.025, 0.005, g);
  const fr = std(0x2a1c14, { r: 0.6 });
  mk(new THREE.BoxGeometry(0.08, 2.1, 0.06), fr, -0.49, 1.05, 0.02, g); mk(new THREE.BoxGeometry(0.08, 2.1, 0.06), fr, 0.49, 1.05, 0.02, g); mk(new THREE.BoxGeometry(1.06, 0.08, 0.06), fr, 0, 2.1, 0.02, g);
  if (o.hazard) { // stairwell painted on a recess: steps dropping away into red light
    const t = L.canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#050102'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { const y = h * 0.55 + i * 26, k = 1 - i / 9; c.fillStyle = `rgb(${40 + 120 * (1 - k)},${8 + 10 * (1 - k)},${6})`; c.fillRect(0, y, w, 26); c.fillStyle = `rgba(255,70,40,${0.25 + 0.5 * (1 - k)})`; c.fillRect(0, y, w, 3); }
      const gr = c.createLinearGradient(0, h, 0, h * 0.4); gr.addColorStop(0, 'rgba(255,40,20,0.5)'); gr.addColorStop(1, 'rgba(255,40,20,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(80,30,20,0.9)'; c.lineWidth = 6; c.beginPath(); c.moveTo(30, h * 0.45); c.lineTo(60, h); c.stroke(); });
    mk(new THREE.PlaneGeometry(0.86, 2.0), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), 0, 1.0, 0.008, g, false);
    const rl = new THREE.PointLight(0xff2010, 2.0, 2.2, 1.5); rl.position.set(0, 0.3, 0.4); g.add(rl); }
  if (o.light) mk(new THREE.PlaneGeometry(0.86, 2.0), glow(o.light, o.k ?? 0.6), 0, 1.0, -0.4, g, false);
  return g;
}
export function windowMoon(s, x, y, z, ry, o = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; s.add(g);
  mk(new THREE.PlaneGeometry(1.0, 1.3), glow(o.col ?? 0x2a3a66, o.k ?? 1.2), 0, 0, 0.005, g);
  const fr = std(0xd8d0c0, { r: 0.6 });
  for (const [px, py, sw, sh] of [[0, 0.65, 1.1, 0.06], [0, -0.65, 1.1, 0.06], [-0.53, 0, 0.06, 1.36], [0.53, 0, 0.06, 1.36], [0, 0, 0.04, 1.3], [0, 0, 1.0, 0.04]]) mk(new THREE.BoxGeometry(sw, sh, 0.05), fr, px, py, 0.03, g);
  const moon = new THREE.SpotLight(o.light ?? 0x7a9cff, o.i ?? 30, 12, 0.6, 0.6, 1.5); moon.position.set(0, 0.3, -0.6); g.add(moon); const t = new THREE.Object3D(); t.position.set(o.tx ?? 0, -2.2, 2.5); g.add(t); moon.target = t;
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); return g;
}
export function arm(c, o = {}) { // Theo's right arm holding the desk-lamp blade, parented to the camera
  const g = new THREE.Group(); c.add(g); g.position.set(o.x ?? 0.32, o.y ?? -0.34, -0.55); g.rotation.set(o.rx ?? 0.25, o.ry ?? 0.25, o.rz ?? -0.2);
  const gown = std(0x7d8f9a, { r: 0.95 }), sk = std(0xd9b9a0, { r: 0.65 });
  mk(new THREE.CapsuleGeometry(0.055, 0.4, 6, 14), gown, 0.06, -0.15, 0.25, g).rotation.x = 1.25;
  mk(new THREE.SphereGeometry(0.05, 14, 10), sk, 0, -0.02, 0.0, g).scale.set(1, 0.8, 1.2);
  for (let i = 0; i < 4; i++) mk(new THREE.CapsuleGeometry(0.014, 0.035, 4, 8), sk, -0.03 + i * 0.02, 0.0, -0.03, g).rotation.x = 1.6;
  const lamp = new THREE.Group(); lamp.position.set(0, 0.0, -0.02); lamp.rotation.x = -0.15; g.add(lamp);
  mk(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 10), std(0x2a2a30, { m: 0.8, r: 0.4 }), 0, 0.0, 0, lamp);
  const head = mk(new THREE.CylinderGeometry(0.03, 0.07, 0.09, 20, 1, true), std(0x2b4a3a, { m: 0.6, r: 0.4, side: THREE.DoubleSide }), 0, 0.12, 0, lamp);
  mk(new THREE.SphereGeometry(0.035, 12, 10), glow(0xfff0c8, 5), 0, 0.15, 0, lamp);
  mk(new THREE.BoxGeometry(0.035, o.blade ?? 0.75, 0.01), glow(0xffe6b0, o.bk ?? 1.5), 0, 0.16 + (o.blade ?? 0.75) / 2, 0, lamp, false);
  mk(new THREE.BoxGeometry(0.11, (o.blade ?? 0.75) + 0.05, 0.01), glow(0xffc070, 0.25, 0.25), 0, 0.16 + (o.blade ?? 0.75) / 2, 0, lamp, false);
  const pl = new THREE.PointLight(0xffd8a0, o.li ?? 0.5, 2.5, 2); pl.position.set(0, 0.4, 0); lamp.add(pl);
  return g;
}
export function tether(s, c, to, o = {}) { // gold thread from Theo's left hand to the Sleeper
  c.updateMatrixWorld();
  const from = new THREE.Vector3(o.fx ?? -0.42, o.fy ?? -0.36, -0.75).applyMatrix4(c.matrixWorld);
  const mid = from.clone().lerp(to, 0.5); mid.y -= o.sag ?? 0.25; mid.x += o.bend ?? 0;
  const pts = [from, from.clone().lerp(mid, 0.5).add(V(0, 0.05, 0)), mid, mid.clone().lerp(to, 0.5), to];
  L.tube(pts, 0.0035, glow(o.col ?? 0xffc46a, o.k ?? 1.8), s, 80, 6);
  // image pass 2, opt-in: o.col 0x5fd3d0 is the held Tether (ch06 §8); a faint halo keeps the thin teal line readable
  if (o.col) L.tube(pts, 0.01, glow(o.col, 0.8, 0.22), s, 80, 6);
}
export function ghostSleeper(s, x, y, z, ry = 0) { // the real house's body, drawn faint inside the dream
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; s.add(g);
  const m = glow(0xffd9a0, 0.22, 0.3);
  mk(new THREE.CapsuleGeometry(0.17, 0.75, 6, 14), m, 0, 0.18, 0.1, g, false).rotation.x = Math.PI / 2;
  mk(new THREE.SphereGeometry(0.12, 16, 12), m, 0, 0.2, -0.55, g, false);
  for (const sx of [-1, 1]) mk(new THREE.CapsuleGeometry(0.07, 0.7, 4, 10), m, sx * 0.1, 0.12, 0.9, g, false).rotation.x = Math.PI / 2;
  mk(new THREE.CapsuleGeometry(0.2, 0.75, 6, 14), glow(0xffb060, 0.12, 0.12), 0, 0.18, 0.1, g, false).rotation.x = Math.PI / 2;
  const pl = new THREE.PointLight(0xffc890, 0.6, 2.0, 1.6); pl.position.set(0, 0.5, 0); g.add(pl);
  return g;
}
export function ghostBox(s, w, h, d, x, y, z, ry = 0) { // ghost-house outline of a real piece of furniture
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), new THREE.LineBasicMaterial({ color: new THREE.Color(0x9fd0ff).multiplyScalar(1.6), transparent: true, opacity: 0.55, toneMapped: false }));
  e.position.set(x, y, z); e.rotation.y = ry; s.add(e); return e;
}
export function pushArrow(s, x, z, ang, o = {}) { // white floor arrow: where the next hit would push the Sleeper
  const sh = new THREE.Shape(); const L0 = o.len ?? 0.9;
  sh.moveTo(-0.07, 0); sh.lineTo(0.07, 0); sh.lineTo(0.07, L0 - 0.25); sh.lineTo(0.18, L0 - 0.25); sh.lineTo(0, L0); sh.lineTo(-0.18, L0 - 0.25); sh.lineTo(-0.07, L0 - 0.25);
  const m = mk(new THREE.ShapeGeometry(sh), glow(0xffffff, o.k ?? 2.2, 0.9), x, o.y ?? 0.02, z, s, false); m.rotation.x = -Math.PI / 2; m.rotation.z = ang;
  const steps = o.steps ?? 1; for (let i = 1; i < steps; i++) { const n = m.clone(); n.position.x += -Math.sin(ang) * i * 0.35 * 0; s.add(n); }
  return m;
}
export function ring(s, x, z, r, col = L.MAG, k = 2.5, fill = 0.12) { // slam / landing telegraph ring
  const a = mk(new THREE.RingGeometry(r - 0.05, r, 64), glow(col, k, 0.9), x, 0.015, z, s, false); a.rotation.x = -Math.PI / 2;
  const b = mk(new THREE.CircleGeometry(r - 0.05, 64), glow(col, 1, fill), x, 0.012, z, s, false); b.rotation.x = -Math.PI / 2;
  return a;
}
export function motes(s, n, box, col = 0xffe0c0, k = 1) {
  for (let i = 0; i < n; i++) mk(new THREE.SphereGeometry(0.006 + L.rnd() * 0.01, 4, 3), glow(col, k * (0.5 + L.rnd())), box[0] + L.rnd() * (box[1] - box[0]), box[2] + L.rnd() * (box[3] - box[2]), box[4] + L.rnd() * (box[5] - box[4]), s, false);
}
