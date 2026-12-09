p = '/home/user/render/scenes/05_hero_highbeams.html'
s = open('/home/user/render/before/src/05_hero_highbeams.html').read()
def rep(a, b):
    global s
    assert a in s, a[:90]
    s = s.replace(a, b, 1)
rep("import * as L from './05_lib.js'; import * as F from './05_fp.js';", "import * as L from './05_lib.js'; import * as F from './05_fp.js'; import * as U from './05_up.js';")
rep("const ctx = L.setup({", "const ctx = U.setup({")
rep("F.room(s, { w: 2.2, d: 14, h: 2.5, wall: L.wallpaperTex('#26282c', '#30343a') });", "U.room(s, { w: 2.2, d: 14, h: 2.5, base: '#2a2c30', ink: '#44484e', motif: 'sprig', damp: 1.1, trim: 0x1e1812, boardCol: [60, 48, 40], tileByLen: true });")
rep("s.add(new THREE.AmbientLight(0x202838, 0.5));", "s.add(new THREE.AmbientLight(0x202838, 0.2)); s.add(new THREE.HemisphereLight(0x3a4458, 0x060606, 0.2));")
# family photos: moulded frames, a card mount, glass that catches the headlights, and a sepia family
old = s[s.index("  mk(new THREE.BoxGeometry(0.4, 0.3, 0.03), std(0x2a2018, { r: 0.5 }), 0, 0, 0, f);"):]
old = old[:old.index("\n")]
s = s.replace(old, """  const fm = new THREE.MeshPhysicalMaterial({ map: U.woodGrain({ seed: 30 + i, base: [52, 34, 22] }), roughness: 0.35, clearcoat: 0.6 });
  mk(new U.RoundedBoxGeometry(0.42, 0.32, 0.035, 2, 0.01), fm, 0, 0, 0, f); mk(new THREE.PlaneGeometry(0.36, 0.26), new THREE.MeshStandardMaterial({ color: 0xd8ccb4, roughness: 0.9 }), 0, 0, 0.0185, f);
  const ph = L.canvasTex(128, 96, (g) => { const gr = g.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, '#8a7458'); gr.addColorStop(1, '#4a3a2a'); g.fillStyle = gr; g.fillRect(0, 0, 128, 96);
    const n = 2 + (i % 3); for (let k = 0; k < n; k++) { const x = 24 + k * (80 / Math.max(1, n - 1)) * (n > 1 ? 1 : 0) + (n === 1 ? 40 : 0), hh = k === n - 1 && i % 2 ? 20 : 34; g.fillStyle = '#2a2018'; g.beginPath(); g.arc(x, 90 - hh - 10, 7, 0, 7); g.fill(); g.fillRect(x - 9, 90 - hh, 18, hh); }
    g.fillStyle = 'rgba(255,240,210,0.12)'; g.fillRect(0, 0, 128, 30); });
  mk(new THREE.PlaneGeometry(0.28, 0.2), new THREE.MeshStandardMaterial({ map: ph, roughness: 0.8 }), 0, 0, 0.019, f);
  mk(new THREE.PlaneGeometry(0.36, 0.26), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, transmission: 0, transparent: true, opacity: 0.12, clearcoat: 1 }), 0, 0, 0.021, f); }""".replace("\n  ", "\n  ", 1), 1)
assert "fm = new THREE.MeshPhysicalMaterial" in s
# the extra closing brace: the loop body originally ended with '}' after the photo; our replacement closes it already
rep("g.fillRect(12, 30, 40, 18); }) }), 0, 0, 0.016, f); }", "")  if "g.fillRect(12, 30, 40, 18); }) }), 0, 0, 0.016, f); }" in s else None
rep("F.ghostSleeper(s, 0.15, 0.02, -0.6, Math.PI / 2 - 0.2);", "U.ghostSleeper(s, 0.15, 0.02, -0.6, Math.PI / 2 - 0.2, { h: 1.8, build: 'broad', seed: 41 });")
rep("F.arm(c, {", "U.arm(c, {")
rep("L.finish(ctx, { bloom: 0.6, radius: 0.6, thresh: 0.95, grain: 0.0, vig: 1.25 });",
    "U.finish(ctx, { fogDensity: 0.07, box: [[-1.1, -0.2, -6.5], [1.1, 2.5, 4.5]], lamps: [{ pos: V(-0.62, 0.7, -5.9), color: [5, 4.6, 4] }, { pos: V(0.62, 0.7, -5.9), color: [5, 4.6, 4] }, { pos: V(0.15, 0.5, -0.6), color: [0.5, 0.4, 0.28] }], ambient: [0.006, 0.008, 0.014], expK: 1.0 });")
rep("beamMat(0.018 - k * 0.0035)", "beamMat((0.018 - k * 0.0035) * 0.55)")
# glare: the highbeams must still blind, as the old image did
rep("const hl = L.headlights({ beams: false, k: 3.5 }); hl.position.set(0, 0, -6.3); s.add(hl);",
    "const hl = L.headlights({ beams: false, k: 3.5 }); hl.position.set(0, 0, -6.3); s.add(hl);\nfor (const sx of [-1, 1]) { const a = U.glowSprite(0xfff4e0, 1.1, 1.0); a.material.color.multiplyScalar(10); a.material.depthTest = false; a.renderOrder = 6; a.position.set(sx * 0.62, 0.7, -5.8); s.add(a); const b = U.glowSprite(0xffe8c8, 3.6, 0.5); b.material.color.multiplyScalar(3.5); b.material.depthTest = false; b.renderOrder = 5; b.position.set(sx * 0.62, 0.7, -5.7); s.add(b); }")
open(p, 'w').write(s); print('ok')
