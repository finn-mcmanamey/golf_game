// SLEEPWALKER 07: the Tether. A glowing thread from Theo's hand to the Sleeper.
// Shape: a sagging curve whose sag shrinks as tension rises. Shading: hot core + soft halo (view-facing falloff across
// the tube), pulses that run toward the Sleeper, and a colour ramp from calm teal-white to strained amber-red.
import * as THREE from 'three';
export const TETHER = { time: { value: 0 }, tension: { value: 0.0 } };
const VERT = /* glsl */`uniform vec3 uA; uniform vec3 uB; varying float vT; varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main(){ vec3 ab = uB - uA; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vT = clamp(dot(w.xyz - uA, ab) / dot(ab, ab), 0.0, 1.0); vN = normalize(mat3(modelMatrix)*normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG = /* glsl */`uniform float time; uniform float tension; uniform float halo; varying float vT; varying vec3 vN; varying vec3 vV; varying vec3 vW;
float h(float x){ return fract(sin(x*127.1)*43758.5453); }
void main(){
  float facing = abs(dot(normalize(vN), normalize(vV)));          // 1 at the tube's centre line, 0 at its silhouette
  // far away the tube is only a few pixels wide: soften the falloff so the thread never breaks up into dashes
  float far = clamp(length(vV) / 3.0, 0.0, 1.0);
  float core = pow(facing, halo > 0.5 ? 1.2 : mix(6.0, 0.8, far)) * (halo > 0.5 ? 1.0 : 1.0 + far);
  // pulses travel from hand (t=0) to Sleeper (t=1); faster and denser under tension
  float sp = mix(0.35, 1.1, tension), freq = mix(5.0, 11.0, tension);
  float ph = fract(vT * freq - time * sp);
  float pulse = exp(-pow(ph - 0.5, 2.0) * 160.0);
  // fine fibre shimmer
  float fib = 0.75 + 0.25 * sin(vT * 900.0 + time * 9.0 + facing * 4.0);
  vec3 calm = vec3(0.4, 1.7, 2.2), strained = vec3(2.2, 0.65, 0.15);
  vec3 col = mix(calm, strained, smoothstep(0.35, 0.9, tension));
  // the hand end is always a little hotter (where the Tether leaves the body)
  float origin = exp(-vT * 40.0) * 0.8;
  float e = (core * fib * (1.0 + 2.5 * pulse) + origin) * (halo > 0.5 ? 0.3 * smoothstep(0.25, 1.5, length(vV)) : 1.0);
  e *= smoothstep(1.0, 0.97, vT);                                   // soft end at the Sleeper
  gl_FragColor = vec4(col * e, 1.0);
}`;
export function tetherMaterial(halo = false, a = new THREE.Vector3(), b = new THREE.Vector3(0, 0, -1)) {
  return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...TETHER, halo: { value: halo ? 1 : 0 }, uA: { value: a.clone() }, uB: { value: b.clone() } } });
}
/** Sag curve between two points. sag in metres; wobble adds a slow standing wave so it never reads as a laser. */
export function tetherCurve(a, b, sag, wobble = 0.04, seed = 1) {
  const pts = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40, p = a.clone().lerp(b, t);
    p.y -= sag * 4 * t * (1 - t);
    p.x += wobble * Math.sin(t * 9 + seed) * Math.sin(Math.PI * t); p.y += wobble * 0.6 * Math.sin(t * 13 + seed * 2) * Math.sin(Math.PI * t);
    pts.push(p); }
  return new THREE.CatmullRomCurve3(pts);
}
export function tether(scene, a, b, { sag = 0.5, radius = 0.006, seed = 1, widen = 6 } = {}) {
  const c = tetherCurve(a, b, sag, 0.05, seed);
  // radius grows with distance from the hand so the thread keeps a readable on-screen width far away
  const grow = (geo) => { const p = geo.attributes.position, uv = geo.attributes.uv, q = new THREE.Vector3(), cpt = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { const u = uv.getX(i); c.getPointAt(u, cpt); q.fromBufferAttribute(p, i).sub(cpt);
      q.multiplyScalar(1 + u * widen); p.setXYZ(i, cpt.x + q.x, cpt.y + q.y, cpt.z + q.z); } p.needsUpdate = true; return geo; };
  const core = new THREE.Mesh(grow(new THREE.TubeGeometry(c, 300, radius, 10)), tetherMaterial(false, a, b));
  const glow = new THREE.Mesh(grow(new THREE.TubeGeometry(c, 300, radius * 4, 10)), tetherMaterial(true, a, b));
  core.userData.noVolShadow = glow.userData.noVolShadow = true; core.frustumCulled = glow.frustumCulled = false;
  scene.add(core, glow); return { core, glow, curve: c };
}
/**
 * First-person right hand (Theo, pyjama cuff) in a loose fist around the Tether. Built as joint chains so the
 * fingers curl like a real hand; parent it to the camera. Hand space: x across the knuckles, y = back of hand, -z = forward.
 */
export function viewHand(RoundedBox) {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xa08474, roughness: 0.55, emissive: new THREE.Color(0.008, 0.003, 0.002) });
  const nail = new THREE.MeshStandardMaterial({ color: 0xd8b0a0, roughness: 0.3 });
  const cloth = new THREE.MeshStandardMaterial({ color: 0x4f6278, roughness: 0.95 });
  const stripe = new THREE.MeshStandardMaterial({ color: 0xbfc6cf, roughness: 0.95 });
  const palm = new THREE.Mesh(new RoundedBox(0.084, 0.03, 0.095, 4, 0.013), skin); palm.position.set(0, 0, 0); g.add(palm);
  // knuckle ridge
  const ridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.06, 4, 10), skin); ridge.rotation.z = Math.PI / 2; ridge.position.set(0.0, 0.004, -0.043); g.add(ridge);
  const seg = (parent, r, len, m = skin) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), m); c.rotation.x = Math.PI / 2; c.position.z = -len / 2; parent.add(c); return c; };
  const finger = (x, len, r, curl, splay) => {
    let j = new THREE.Group(); j.position.set(x, 0.0, -0.047); j.rotation.set(-curl[0], splay, 0); g.add(j);
    seg(j, r, len[0]);
    for (let k = 1; k < 3; k++) { const n = new THREE.Group(); n.position.z = -len[k - 1]; n.rotation.x = -curl[k]; j.add(n); seg(n, r * (1 - 0.08 * k), len[k]); j = n; }
    const nl = new THREE.Mesh(new THREE.SphereGeometry(r * 0.75, 10, 6), nail); nl.scale.set(1, 0.35, 1.3); nl.position.set(0, r * 0.75, -len[2] * 0.8); j.add(nl);
  };
  finger(-0.029, [0.040, 0.024, 0.019], 0.0098, [0.9, 1.25, 0.9], 0.06);   // index (looser: the thread leaves here)
  finger(-0.0095, [0.044, 0.027, 0.020], 0.0102, [1.15, 1.35, 0.95], 0.0);
  finger(0.0105, [0.041, 0.025, 0.019], 0.0097, [1.25, 1.35, 0.95], -0.04);
  finger(0.029, [0.033, 0.020, 0.017], 0.0088, [1.35, 1.3, 0.9], -0.1);
  // thumb: from the inner side of the palm, wrapping across the index
  let t = new THREE.Group(); t.position.set(-0.04, -0.012, 0.012); t.rotation.set(-0.5, 0.9, 0.5); g.add(t); seg(t, 0.0125, 0.035);
  const t2 = new THREE.Group(); t2.position.z = -0.035; t2.rotation.set(-0.35, 0.35, 0); t.add(t2); seg(t2, 0.0115, 0.026);
  const t3 = new THREE.Group(); t3.position.z = -0.026; t3.rotation.set(-0.3, 0.2, 0); t2.add(t3); seg(t3, 0.0105, 0.02);
  // wrist, forearm, sleeve and cuff
  const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.037, 0.24, 20), skin); fore.rotation.x = Math.PI / 2; fore.position.set(0, -0.004, 0.16); fore.scale.set(1.15, 0.85, 1); g.add(fore);
  const wrist = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 12), skin); wrist.scale.set(1.2, 0.75, 1.2); wrist.position.set(0, -0.003, 0.045); g.add(wrist);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.066, 0.34, 28, 1, true), cloth); sleeve.rotation.x = Math.PI / 2; sleeve.position.set(0, -0.004, 0.36); g.add(sleeve);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.01, 8, 28), stripe); cuff.position.set(0, -0.004, 0.19); g.add(cuff);
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}
