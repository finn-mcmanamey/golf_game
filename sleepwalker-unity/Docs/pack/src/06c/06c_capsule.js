// 06c capsule renderer: one set, one idea, framed per Steam capsule. ?c=<name> picks the framing; the logo is SVG over the canvas.
import { THREE, Pipeline, C, buildMere, lightMere, tetherHand, thread, motes, stage } from './06c_set.js';
import { loadFonts, finish } from './06b_lib.js';
import { logoSVG } from './06c_logo.js';
import { CAPSULES } from './06c_capsules_cfg.js';
await loadFonts();
const q = new URLSearchParams(location.search), name = q.get('c') || 'debug', cfg = CAPSULES[name];
const st = stage({ fov: cfg.fov, bg: [0.004, 0.006, 0.012], env: 0.03 }); const { scene, cam, r, W, H } = st;
const vm = [];
const M = buildMere(st, { sleeperStep: cfg.step ?? 7, lanterns: cfg.lanterns ?? 0, hideList: vm, town: cfg.town ?? false, ceiling: cfg.ceiling ?? false, mirror: cfg.mirror ?? false });
cam.position.set(...cfg.cam); cam.lookAt(...cfg.look); if (cfg.roll) cam.rotateZ(cfg.roll);
let tip;
if (cfg.hand) { const h = tetherHand(cam, cfg.hand); vm.push(h.hand); tip = h.tip; }
else tip = new THREE.Vector3(...cfg.threadFrom);
const th = thread(scene, tip, M.wrist, { col: 0x5fd3d0, sag: cfg.sag ?? 0.25, r: cfg.threadR ?? 0.004, widen: cfg.widen ?? 5, halo: 0.2, k: 3.4, wob: 0.02, seed: 3 }); vm.push(th.core, th.glow);
motes(scene, { n: cfg.motes ?? 500, min: [-6, 0.2, -12], max: [8, 9, 2], col: [0.75, 0.85, 1.0], size: 0.02, opacity: 0.45 });
const { fog } = lightMere(st, M, cam, { mood: cfg.mood || 'night', key: cfg.key ?? 1, fogD: cfg.fogD ?? 0.022, moonOffset: cfg.moonOffset, moonSize: cfg.moonSize, keyFog: cfg.keyFog ?? 1 });
// a deep sky: a dark dome behind everything so the top of frame falls to near black
const dome = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: {}, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 c = mix(vec3(0.010, 0.016, 0.034), vec3(0.0015, 0.002, 0.005), smoothstep(0.0, 0.45, h)); gl_FragColor = vec4(c, 1.0); }' }));
dome.userData.noVolShadow = true; scene.add(dome);
const pipe = new Pipeline(r, scene, cam, W, H, fog, { exposure: cfg.exposure ?? 1.35, bloomAmt: 0.05, sat: 0.95, punch: 1.06, vignette: cfg.vignette ?? 0.7, grain: 0.03,
  shadowTint: [0.94, 1.0, 1.08], highTint: [1.06, 1.0, 0.92], lift: 0.0, aoAmt: 0.6 });
if (cfg.logo) {
  const L = logoSVG({ shadow: cfg.logo.shadow ?? 0.85, padX: 30, padY: 40, threadW: cfg.logo.threadW ?? 34, tail: cfg.logo.tail ?? true, reflect: cfg.logo.reflect ?? 0 });
    // place by baseline when asked (so the word can stand on the waterline), else by top edge
  const top = cfg.logo.base != null ? cfg.logo.base - L.baseFrac * cfg.logo.w / L.aspect : cfg.logo.y;
  const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${cfg.logo.x}px;top:${top}px;width:${cfg.logo.w}px`; d.innerHTML = L.svg;
  d.firstChild.style.cssText = 'display:block;width:100%;height:auto'; document.body.appendChild(d);
}
await finish(pipe, 7);
