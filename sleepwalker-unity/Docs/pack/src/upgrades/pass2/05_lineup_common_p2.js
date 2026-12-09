import * as L from './05_lib_p2.js';
const { THREE, V, std, glow, mk } = L;
export function lineup(items, o = {}) {
  const ctx = L.setup({ fov: o.fov ?? 34, fogD: 0.035, bg: 0x0a0910, fog: 0x0a0910, exposure: 1.05 }); const { s, c, W, H } = ctx;
  c.position.set(0, o.cy ?? 2.0, o.cd ?? 11.5); c.lookAt(0, o.ly ?? 1.15, 0);
  const env = new THREE.PMREMGenerator(ctx.r).fromScene(new (o.Room)(), 0.04).texture; s.environment = env; s.environmentIntensity = 0.12;
  const fl = mk(new THREE.PlaneGeometry(60, 30), std(0xffffff, { map: L.floorTex(), r: 0.92 }), 0, 0, 0, s); fl.rotation.x = -Math.PI / 2; fl.material.map.repeat.set(14, 7);
  const wall = mk(new THREE.PlaneGeometry(60, 14), std(0xffffff, { map: L.wallpaperTex('#1e2426', '#2a3434'), r: 0.9 }), 0, 7, o.wz ?? -2.4, s); wall.material.map.repeat.set(16, 4);
  // surreal doors at wrong heights in the back wall
  [[-7.5, 0, 1], [-2.2, 2.6, 0.7], [3.4, 0.4, 0.9], [7.8, 3.5, 0.6]].forEach(([x, y, k]) => {
    mk(new THREE.BoxGeometry(1.0 * k, 2.1 * k, 0.05), std(0x050405), x, y + 1.05 * k, (o.wz ?? -2.4) + 0.05, s);
    mk(new THREE.BoxGeometry(1.0 * k + 0.12, 0.08, 0.1), std(0x3a2a20), x, y + 2.1 * k + 0.04, (o.wz ?? -2.4) + 0.08, s);
    mk(new THREE.BoxGeometry(0.06, 2.1 * k, 0.1), std(0x3a2a20), x - 0.53 * k, y + 1.05 * k, (o.wz ?? -2.4) + 0.08, s);
    mk(new THREE.BoxGeometry(0.06, 2.1 * k, 0.1), std(0x3a2a20), x + 0.53 * k, y + 1.05 * k, (o.wz ?? -2.4) + 0.08, s);
    mk(new THREE.PlaneGeometry(0.03, 2.0 * k), glow(GOLDISH, 1.5), x + 0.48 * k, y + 1.05 * k, (o.wz ?? -2.4) + 0.09, s);
  });
  mk(new THREE.BoxGeometry(60, 0.18, 0.06), std(0x22160f), 0, 0.09, (o.wz ?? -2.4) + 0.03, s);
  s.add(new THREE.AmbientLight(0x30364a, 0.5)); s.add(new THREE.HemisphereLight(0x3a4466, 0x140c08, 0.6));
  const key = new THREE.DirectionalLight(0xffd6a8, 1.5); key.position.set(4, 7, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 1024);
  Object.assign(key.shadow.camera, { left: -10, right: 10, top: 6, bottom: -2, near: 1, far: 30 }); key.shadow.bias = -0.0005; s.add(key);
  if (o.dais) { const dais = mk(new THREE.BoxGeometry(30, 0.6, 2.8), std(0xffffff, { map: L.woodTex('#2a1a12'), r: 0.8 }), 0, 0.3, -2.2, s); dais.material.map.repeat.set(20, 1);
  mk(new THREE.BoxGeometry(30, 0.03, 0.03), glow(0xffa23a, 1.2), 0, 0.6, -0.8, s, false); }
  const rim = new THREE.DirectionalLight(0x6a8cff, 2.2); rim.position.set(-2, 5, -8); s.add(rim);
  const rim2 = new THREE.DirectionalLight(0xffa060, 0.9); rim2.position.set(6, 2, -6); s.add(rim2);
  for (const it of items) {
    const g = it.make(env); g.position.x += it.x; g.position.z += it.z ?? 0; g.position.y += it.y ?? 0; g.rotation.y += it.ry ?? 0; if (it.sc) g.scale.multiplyScalar(it.sc); s.add(g);
    if (it.spot !== false) { const sp = new THREE.PointLight(it.lc ?? 0xffc890, it.li ?? 3.5, 4.5, 1.6); sp.position.set(it.x, (it.y ?? 0) + (it.ly ?? 2.9), (it.z ?? 0) + 1.2); s.add(sp); }
    const pool = mk(new THREE.CircleGeometry(it.pool ?? 0.65, 40), glow(0xffb070, 0.05, 0.5), it.x, (it.y ?? 0) + 0.003, it.z ?? 0, s, false); pool.rotation.x = -Math.PI / 2;
    L.label(c, W, H, V(it.x + (it.lx ?? 0), -0.06, 0.9), `${it.name}<br><span style="font:500 12px DejaVu Sans;color:${it.rc ?? '#e9b27c'};letter-spacing:1px">${it.role}</span>`, it.y ? 'transform:translate(-50%,-100%)' : '');
  }
  // 1 m / 2 m ruler next to Theo
  const tx = o.rulerX ?? -6.9; for (let i = 0; i <= 20; i++) mk(new THREE.BoxGeometry(i % 10 ? 0.06 : 0.16, 0.01, 0.01), glow(0x9fdfff, 2), tx, i * 0.1, o.rz ?? 1.3, s, false);
  mk(new THREE.BoxGeometry(0.01, 2.0, 0.01), glow(0x9fdfff, 1.5), tx - 0.03, 1.0, o.rz ?? 1.3, s, false);
  L.label(c, W, H, V(tx - 0.05, 2.14, o.rz ?? 1.3), '2 m', 'font:600 12px DejaVu Sans;color:#9fdfff;transform:translate(-50%,-100%)');
  L.label(c, W, H, V(tx - 0.05, 1.12, o.rz ?? 1.3), '1 m', 'font:600 12px DejaVu Sans;color:#9fdfff;transform:translate(-50%,-100%)');
  if (o.title) { const t = document.createElement('div'); t.style.cssText = 'position:absolute;left:40px;top:28px;font:700 30px "DejaVu Serif",serif;color:#efe2d2;letter-spacing:2px;text-shadow:0 2px 6px #000';
  t.innerHTML = o.title + `<div style="font:500 15px DejaVu Sans;letter-spacing:1px;color:#b8a8a0;margin-top:6px">${o.sub}</div>`; document.body.appendChild(t); }
  L.finish(ctx, { bloom: 0.7, radius: 0.5, thresh: 0.9, grain: 0.012 });
}
const GOLDISH = 0xffb060;
