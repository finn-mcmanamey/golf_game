// SLEEPWALKER image-quality pass (v1.2): shared sculpting, material and light helpers for the upgraded renders.
// Forms are sculpted as signed distance fields (round cones, ellipsoids, smooth-min blends, cloth-fold displacement)
// and meshed with marching cubes, so bodies, cloth and furniture read as one soft surface instead of glued primitives.
// Drawing only: nothing here is game logic.
import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function rng(seed = 1) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), (s ^= s >>> 16) >>> 0) / 4294967296); }

// ---------------------------------------------------------------------------------------------
// SDF primitives (Inigo Quilez's formulas, written for plain JS numbers)
// ---------------------------------------------------------------------------------------------
// capped cone with a small edge radius: a skirt or coat with a flat hem instead of a ball-shaped one
function cappedCone(px, py, pz, a, b, ra, rb, er) {
  const bx = b.x - a.x, by = b.y - a.y, bz = b.z - a.z, baba = bx * bx + by * by + bz * bz, L = Math.sqrt(baba);
  const ax = a.x + bx / L * er, ay = a.y + by / L * er, az = a.z + bz / L * er, Lb = L - 2 * er, bb = Lb * Lb;
  ra -= er; rb -= er; const qx = px - ax, qy = py - ay, qz = pz - az, papa = qx * qx + qy * qy + qz * qz, paba = (qx * bx + qy * by + qz * bz) / L / Lb;
  const x = Math.sqrt(Math.max(0, papa - paba * paba * bb)), rba = rb - ra;
  const cax = Math.max(0, x - (paba < 0.5 ? ra : rb)), cay = Math.abs(paba - 0.5) - 0.5;
  const k = rba * rba + bb, f = Math.min(1, Math.max(0, (rba * (x - ra) + paba * bb) / k));
  const cbx = x - ra - f * rba, cby = paba - f, sg = cbx < 0 && cay < 0 ? -1 : 1;
  return sg * Math.sqrt(Math.min(cax * cax + cay * cay * bb, cbx * cbx + cby * cby * bb)) - er;
}
function roundCone(px, py, pz, a, b, r1, r2) {
  const bax = b.x - a.x, bay = b.y - a.y, baz = b.z - a.z, l2 = bax * bax + bay * bay + baz * baz;
  if (l2 < 1e-9) return Math.hypot(px - a.x, py - a.y, pz - a.z) - Math.max(r1, r2);
  const rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  const pax = px - a.x, pay = py - a.y, paz = pz - a.z, y = pax * bax + pay * bay + paz * baz, z = y - l2;
  const xx = pax * l2 - bax * y, xy = pay * l2 - bay * y, xz = paz * l2 - baz * y, x2 = xx * xx + xy * xy + xz * xz;
  const y2 = y * y * l2, z2 = z * z * l2, k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(z) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
  if (Math.sign(y) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
  return (Math.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}
function ellipsoid(x, y, z, rx, ry, rz) {
  const k0 = Math.hypot(x / rx, y / ry, z / rz), k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1;
}
function roundBox(x, y, z, hx, hy, hz, r) {
  const qx = Math.abs(x) - hx + r, qy = Math.abs(y) - hy + r, qz = Math.abs(z) - hz + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
}
const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);

// value noise for folds, grain and lumps
function hash3(x, y, z) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf); let r = 0;
  for (let k = 0; k < 8; k++) { const dx = k & 1, dy = (k >> 1) & 1, dz = (k >> 2) & 1;
    r += hash3(xi + dx, yi + dy, zi + dz) * (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w); }
  return r * 2 - 1;
}
export const fbm3 = (x, y, z, o = 3) => { let a = 0, s = 1, f = 1; for (let i = 0; i < o; i++) { a += noise3(x * f, y * f, z * f) * s; s *= 0.5; f *= 2.03; } return a; };

// ---------------------------------------------------------------------------------------------
// A shape is a list of parts. Each part: { d(x,y,z) -> distance, id (material slot), k (blend radius), sub (carve), box (AABB) }
// ---------------------------------------------------------------------------------------------
export class Shape {
  constructor() { this.parts = []; }
  _add(p, o) { const part = { id: o.id ?? 0, k: o.k ?? 0.02, sub: !!o.sub, disp: o.disp || null, ...p }; this.parts.push(part); return this; }
  ccone(a, b, r1, r2, er, o = {}) { const r = Math.max(r1, r2) + (o.pad ?? 0);
    return this._add({ d: (x, y, z) => cappedCone(x, y, z, a, b, r1, r2, er), box: [Math.min(a.x, b.x) - r, Math.min(a.y, b.y) - r, Math.min(a.z, b.z) - r, Math.max(a.x, b.x) + r, Math.max(a.y, b.y) + r, Math.max(a.z, b.z) + r] }, o); }
  cone(a, b, r1, r2 = r1, o = {}) { const r = Math.max(r1, r2) + (o.pad ?? 0);
    return this._add({ d: (x, y, z) => roundCone(x, y, z, a, b, r1, r2), box: [Math.min(a.x, b.x) - r, Math.min(a.y, b.y) - r, Math.min(a.z, b.z) - r, Math.max(a.x, b.x) + r, Math.max(a.y, b.y) + r, Math.max(a.z, b.z) + r] }, o); }
  // ellipsoid with optional rotation (Euler, radians)
  ell(c, rx, ry, rz, o = {}) { const q = o.rot ? new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...o.rot)).invert().elements : null; const R = Math.max(rx, ry, rz) + (o.pad ?? 0);
    return this._add({ d: (x, y, z) => { let dx = x - c.x, dy = y - c.y, dz = z - c.z; if (q) { const tx = q[0] * dx + q[4] * dy + q[8] * dz, ty = q[1] * dx + q[5] * dy + q[9] * dz, tz = q[2] * dx + q[6] * dy + q[10] * dz; dx = tx; dy = ty; dz = tz; } return ellipsoid(dx, dy, dz, rx, ry, rz); },
      box: [c.x - R, c.y - R, c.z - R, c.x + R, c.y + R, c.z + R] }, o); }
  rbox(c, hx, hy, hz, r, o = {}) { const q = o.rot ? new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...o.rot)).invert().elements : null; const R = Math.hypot(hx, hy, hz) + (o.pad ?? 0);
    return this._add({ d: (x, y, z) => { let dx = x - c.x, dy = y - c.y, dz = z - c.z; if (q) { const tx = q[0] * dx + q[4] * dy + q[8] * dz, ty = q[1] * dx + q[5] * dy + q[9] * dz, tz = q[2] * dx + q[6] * dy + q[10] * dz; dx = tx; dy = ty; dz = tz; } return roundBox(dx, dy, dz, hx, hy, hz, r); },
      box: [c.x - R, c.y - R, c.z - R, c.x + R, c.y + R, c.z + R] }, o); }
  custom(d, box, o = {}) { return this._add({ d, box }, o); }
  bounds() { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const p of this.parts) if (!p.sub) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], p.box[i]); b[i + 3] = Math.max(b[i + 3], p.box[i + 3]); } return b; }
  // distance plus the material slot of the nearest additive part
  eval(x, y, z, out) {
    let d = 1e9, best = 1e9, id = 0, best2 = 1e9, id2 = 0;
    for (const p of this.parts) {
      const b = p.box, m = p.k + 0.05;
      // outside a part's box: the distance to the box is a safe lower bound, and much cheaper than the part
      const ex = Math.max(b[0] - x, 0, x - b[3]), ey = Math.max(b[1] - y, 0, y - b[4]), ez = Math.max(b[2] - z, 0, z - b[5]);
      const bd = Math.sqrt(ex * ex + ey * ey + ez * ez);
      if (p.sub) { if (bd > m) continue; const di = p.d(x, y, z) + (p.disp ? p.disp(x, y, z) : 0); const nd = smax(d, -di, p.k); if (p.subId != null && -di > d - 0.002) id = p.subId; d = nd; continue; }
      let di; if (bd > m) di = bd; else { di = p.d(x, y, z); if (p.disp) di += p.disp(x, y, z); }
      if (di < best) { if (p.id !== id) { best2 = best; id2 = id; } best = di; id = p.id; } else if (di < best2 && p.id !== id) { best2 = di; id2 = p.id; }
      d = smin(d, di, p.k);
    }
    if (out) { out.id = id; out.id2 = id2; out.w = Math.max(0, 0.5 - (best2 - best) / 0.012); } return d;
  }
}

/**
 * Mesh a Shape with marching cubes. Returns a BufferGeometry with one draw group per material slot (sorted),
 * and optional vertex colours from tint(x,y,z,id) -> [r,g,b].
 * clip: optional (x,y,z) -> signed distance of a half-space to intersect with (used to split a high-res head from a body).
 */
export function sculpt(shape, { res = 96, pad = 0.04, clip = null, tint = null, bounds = null, palette = null } = {}) {
  const b = bounds || shape.bounds();
  const cx = (b[0] + b[3]) / 2, cy = (b[1] + b[4]) / 2, cz = (b[2] + b[5]) / 2;
  const hs = Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2]) / 2 + pad;
  const N = res, mc = new MarchingCubes(N, new THREE.MeshBasicMaterial(), false, false, 400000);
  mc.isolation = 0; const F = mc.field, half = N / 2, vox = hs / half;
  const D = (x, y, z) => { let d = shape.eval(x, y, z); if (clip) d = Math.max(d, clip(x, y, z)); return d; };
  // two-level evaluation: coarse blocks far from the surface are filled without touching every voxel
  const B = 4;
  for (let bz = 0; bz < N; bz += B) for (let by = 0; by < N; by += B) for (let bx = 0; bx < N; bx += B) {
    const mx = cx + ((bx + B / 2 - half) / half) * hs, my = cy + ((by + B / 2 - half) / half) * hs, mz = cz + ((bz + B / 2 - half) / half) * hs;
    const dc = D(mx, my, mz), far = Math.abs(dc) > vox * B * 1.2 + 0.03;
    for (let z = bz; z < Math.min(N, bz + B); z++) for (let y = by; y < Math.min(N, by + B); y++) for (let x = bx; x < Math.min(N, bx + B); x++) {
      const q = z * N * N + y * N + x;
      F[q] = far ? -dc : -D(cx + ((x - half) / half) * hs, cy + ((y - half) / half) * hs, cz + ((z - half) / half) * hs);
    }
  }
  mc.update();
  const n = mc.count, P = mc.positionArray, Nn = mc.normalArray, o = { id: 0 };
  // per-vertex colour and skin weight, blended softly across the seam between the two nearest parts
  const pos = new Float32Array(P.subarray(0, n * 3)), nor = new Float32Array(Nn.subarray(0, n * 3)), col = new Float32Array(n * 3), skw = new Float32Array(n);
  const pal = palette || {}, pc = (id) => pal[id] || [1, 1, 1, 0];
  for (let i = 0; i < n; i++) { const x = cx + pos[i * 3] * hs, y = cy + pos[i * 3 + 1] * hs, z = cz + pos[i * 3 + 2] * hs; pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    if (clip && Math.abs(clip(x, y, z)) < vox * 2.5) { // near the cut the field's gradient is the cut plane's: use the shape's own normal
      const e = vox * 0.5, gx = shape.eval(x + e, y, z) - shape.eval(x - e, y, z), gy = shape.eval(x, y + e, z) - shape.eval(x, y - e, z), gz = shape.eval(x, y, z + e) - shape.eval(x, y, z - e), L = Math.hypot(gx, gy, gz) || 1;
      nor[i * 3] = gx / L; nor[i * 3 + 1] = gy / L; nor[i * 3 + 2] = gz / L; }
    shape.eval(x, y, z, o); const a = pc(o.id), b = pc(o.id2), w = o.w; let c = [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w]; const sk = (a[3] || 0) + ((b[3] || 0) - (a[3] || 0)) * w;
    if (tint) c = tint(x, y, z, c, o.id, sk);
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2]; skw[i] = sk; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aSkin', new THREE.BufferAttribute(skw, 1));
  // planar uvs (xz + y) so cloth and wood maps can sit on sculpted meshes
  const uv = new Float32Array(n * 2); for (let i = 0; i < n; i++) { uv[i * 2] = pos[i * 3] + pos[i * 3 + 2] * 0.7; uv[i * 2 + 1] = pos[i * 3 + 1]; } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.computeBoundingSphere(); geo.computeBoundingBox();
  mc.geometry.dispose(); return geo;
}

// ---------------------------------------------------------------------------------------------
// Materials
// ---------------------------------------------------------------------------------------------
// Skin: wrapped diffuse with a warm red terminator, a cheap stand-in for subsurface scattering.
export function skinMat(color = 0xe9b99a, { wrap = 0.45, sss = [0.55, 0.16, 0.08], rough = 0.55, emissive = null, ei = 0, vertexColors = false } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: rough, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(0.9, 0.55, 0.45), vertexColors,
    ...(emissive != null ? { emissive, emissiveIntensity: ei } : {}) });
  wrapLight(m, wrap, sss); return m;
}
export function clothMat(color, { rough = 0.92, sheen = 0.8, sheenColor = null, map = null, wrap = 0.25, emissive = null, ei = 0, vertexColors = false, side = THREE.FrontSide } = {}) {
  const c = new THREE.Color(color);
  const m = new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, sheen, sheenRoughness: 0.7, sheenColor: sheenColor ? new THREE.Color(sheenColor) : c.clone().lerp(new THREE.Color(1, 1, 1), 0.35), map, vertexColors, side,
    ...(emissive != null ? { emissive, emissiveIntensity: ei } : {}) });
  wrapLight(m, wrap, [0.12, 0.1, 0.08]); return m;
}
// One material for a sculpted figure: albedo from vertex colour; skin weight (aSkin) drives a smoother,
// wrapped, red-terminator response so skin and cloth differ without hard material seams.
export function figureMat({ rough = 0.88, skinRough = 0.52, wrap = 0.5, sss = [0.6, 0.28, 0.18], sheen = 0.6, emissive = null, ei = 0, color = 0xffffff } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, vertexColors: true, roughness: rough, sheen, sheenRoughness: 0.65, sheenColor: new THREE.Color(0.7, 0.66, 0.62), ...(emissive != null ? { emissive, emissiveIntensity: ei } : {}) });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSkin; varying float vSkin;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkin = aSkin;');
    const chunk = THREE.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
      `float dotNLr = dot( geometryNormal, directLight.direction ); float dotNL = saturate( dotNLr );
       float wrapNL = saturate( ( dotNLr + ${wrap.toFixed(3)} ) / ${(1 + wrap).toFixed(3)} );
       reflectedLight.directDiffuse += vSkinF * ( wrapNL - dotNL ) * vec3(${sss.map((v) => v.toFixed(3)).join(',')}) * 0.9 * directLight.color * BRDF_Lambert( material.diffuseColor );`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSkin; float vSkinF;')
      .replace('#include <lights_physical_pars_fragment>', chunk)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_SHEEN\nmaterial.sheenColor *= clamp(vColor.rgb * 2.2 + 0.04, 0.0, 1.0);\n#endif')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nvSkinF = clamp(vSkin, 0.0, 1.0); roughnessFactor = mix(roughnessFactor, ' + skinRough.toFixed(3) + ', vSkinF);');
  };
  m.customProgramCacheKey = () => 'fig' + wrap + sss.join(',') + skinRough;
  return m;
}
export function wrapLight(m, wrap, sss) {
  m.onBeforeCompile = (sh) => {
    const chunk = THREE.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
      `float dotNLr = dot( geometryNormal, directLight.direction ); float dotNL = saturate( dotNLr );
       float wrapNL = saturate( ( dotNLr + ${wrap.toFixed(3)} ) / ${(1 + wrap).toFixed(3)} );
       reflectedLight.directDiffuse += ( wrapNL - dotNL ) * vec3(${sss.map((v) => v.toFixed(3)).join(',')}) * 1.6 * directLight.color * BRDF_Lambert( material.diffuseColor );`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', chunk);
  };
  m.customProgramCacheKey = () => 'wrap' + wrap + sss.join(',');
}
// Fresnel ghost (the Sleeper drawn as candle light on the dream floor): soft core, bright chalk rim.
export function ghostMat({ col = [1.6, 1.25, 0.85], rim = [1.3, 1.45, 1.7], core = 0.1, rimK = 1.3 } = {}) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { col: { value: new THREE.Vector3(...col) }, rim: { value: new THREE.Vector3(...rim) } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 col; uniform vec3 rim; varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ vec3 n = normalize(vN); float f = 1.0 - abs(dot(n, normalize(vV))); float r = pow(f, 2.6);
        float top = 0.55 + 0.45*clamp(n.y*0.5+0.5, 0.0, 1.0);   // lit from above like a candle-white body, not a flat x-ray
        gl_FragColor = vec4(col*(${core.toFixed(3)} + 0.32*pow(f,1.1))*top + rim*r*${rimK.toFixed(2)}, 1.0); }` });
}

// ---------------------------------------------------------------------------------------------
// The human figure. Joints are posed explicitly; the body is one smooth sculpt, the head a finer second sculpt.
// ---------------------------------------------------------------------------------------------
const POSES = {
  // all in metres for a 1.70 m adult, y up, facing +z; scaled by height
  stand: { pelvis: [0, 0.98, 0], chest: [0, 1.3, 0.0], neck: [0, 1.47, 0.01], head: [0, 1.6, 0.03], hip: 0.09, sh: 0.18,
    elbow: [[0.22, 1.07, -0.02], [-0.22, 1.07, -0.02]], wrist: [[0.23, 0.82, 0.03], [-0.23, 0.82, 0.03]],
    knee: [[0.1, 0.52, 0.02], [-0.1, 0.52, 0.02]], ankle: [[0.1, 0.08, -0.02], [-0.1, 0.08, -0.02]], toe: [[0.11, 0.03, 0.14], [-0.11, 0.03, 0.14]], tilt: 0.3 },
  // sleepwalking: one foot ahead, arms loose and a little forward, head bowed
  walk: { pelvis: [0, 0.97, 0], chest: [0, 1.29, 0.03], neck: [0, 1.46, 0.05], head: [0, 1.57, 0.1], hip: 0.09, sh: 0.18,
    elbow: [[0.21, 1.08, 0.05], [-0.22, 1.07, 0.0]], wrist: [[0.2, 0.86, 0.17], [-0.24, 0.83, 0.08]],
    knee: [[0.1, 0.52, 0.12], [-0.1, 0.5, -0.06]], ankle: [[0.1, 0.09, 0.14], [-0.1, 0.1, -0.2]], toe: [[0.11, 0.03, 0.3], [-0.1, 0.02, -0.07]], tilt: 0.5 },
  // asleep on her side (lying along +x, facing +z), knees drawn up, top hand under the cheek
  lie: { pelvis: [0.0, 0.16, 0], chest: [0.34, 0.18, 0.03], neck: [0.5, 0.18, 0.05], head: [0.62, 0.18, 0.06], hip: 0.09, sh: 0.17, side: true,
    elbow: [[0.44, 0.05, 0.22], [0.3, 0.23, 0.25]], wrist: [[0.6, 0.11, 0.14], [0.5, 0.09, 0.33]],
    knee: [[-0.12, 0.07, 0.36], [-0.1, 0.21, 0.4]], ankle: [[-0.5, 0.06, 0.27], [-0.48, 0.18, 0.35]], toe: [[-0.56, 0.05, 0.4], [-0.53, 0.17, 0.48]], tilt: 0.0 },
  // seated (car seat): thighs forward, shins down, hands on the lap
  sit: { pelvis: [0, 0.5, -0.05], chest: [0, 0.82, -0.08], neck: [0, 0.98, -0.07], head: [0, 1.1, -0.04], hip: 0.1, sh: 0.19,
    elbow: [[0.24, 0.6, 0.0], [-0.24, 0.6, 0.0]], wrist: [[0.14, 0.5, 0.24], [-0.14, 0.5, 0.24]],
    knee: [[0.11, 0.52, 0.42], [-0.11, 0.52, 0.42]], ankle: [[0.12, 0.08, 0.5], [-0.12, 0.08, 0.5]], toe: [[0.13, 0.03, 0.64], [-0.13, 0.03, 0.64]], tilt: 0.25 },
};
export const SLOT = { skin: 0, cloth: 1, hair: 2, cloth2: 3, shoe: 4, extra: 5 };

/**
 * human({ h, build, outfit, pose, hair, seed, res, headRes, mats })
 *  build: 'adult' | 'child' | 'old' | 'broad' ; outfit: 'gown' | 'pyjamas' | 'coat' | 'uniform' | 'dress' | 'shirt'
 *  hair: 'long' | 'short' | 'bun' | 'bald' | 'cap' ; mats: { skin, cloth, hair, cloth2, shoe } material overrides (or one material for all)
 *  overrides: per-joint offsets in the 1.70 m frame, e.g. { wrist: [[..],[..]] }
 */
export function human(opt = {}) {
  const { h = 1.65, build = 'adult', outfit = 'gown', pose = 'stand', hair = 'long', seed = 1, res = 104, headRes = 72, mats = {}, overrides = {}, sleeve = 1.0, hem = 0.18, bare = true, girth = 1, headK = 1 } = opt;
  const P = { ...POSES[pose], ...overrides }, s = h / 1.7, R = rng(seed);
  const child = build === 'child', old = build === 'old', broad = build === 'broad';
  const G = (a) => V(a[0] * s, a[1] * s, a[2] * s);
  const pel = G(P.pelvis), che = G(P.chest), nec = G(P.neck), hed = G(P.head);
  const up = che.clone().sub(pel).normalize(), lat = P.side ? V(0, -1, 0) : V(1, 0, 0);
  const fwd = new THREE.Vector3().crossVectors(lat, up).normalize(); if (P.side) fwd.set(0, 0, 1);
  const latv = new THREE.Vector3().crossVectors(up, fwd).normalize();
  const gw = girth * (child ? 0.86 : broad ? 1.18 : old ? 0.95 : 1);
  const at = (base, u, l, f) => base.clone().addScaledVector(up, u * s).addScaledVector(latv, l * s).addScaledVector(fwd, f * s);
  const S = new Shape(), C = SLOT.cloth, SK = SLOT.skin;
  const covered = outfit !== 'none';
  const wph = R() * 50, wrinkle = (x, y, z) => 0.0035 * s * noise3(x * 13 + wph, y * 5, z * 13) + 0.0015 * s * noise3(x * 40, y * 40, z * 40);
  const clothT = covered ? 0.012 * s : 0;
  const cid = covered ? C : SK;
  // torso: pelvis, waist, ribcage and shoulder girdle, blended
  S.ell(at(pel, 0.0, 0, 0), 0.165 * s * gw, 0.12 * s, 0.11 * s * gw, { id: cid, k: 0.05 * s, rot: P.side ? [0, 0, Math.PI / 2] : null });
  S.cone(at(pel, 0.06, 0, 0), at(che, -0.06, 0, 0.0), 0.12 * s * gw, 0.135 * s * gw, { id: cid, k: 0.06 * s, disp: covered ? wrinkle : null });
  S.ell(at(che, 0.0, 0, 0.012), 0.155 * s * gw, 0.15 * s, 0.105 * s * gw, { id: cid, k: 0.06 * s, rot: P.side ? [0, 0, Math.PI / 2] : null });
  if (!child && !broad && (outfit === 'gown' || outfit === 'dress')) for (const sd of [-1, 1]) S.ell(at(che, -0.03, sd * 0.06, 0.07), 0.06 * s, 0.055 * s, 0.05 * s, { id: cid, k: 0.05 * s });
  const shL = [at(che, 0.075, P.sh * 0.86 * gw, -0.01), at(che, 0.075, -P.sh * 0.86 * gw, -0.01)];
  // shoulders slope from the neck: two cones rather than one bar, so the gown never looks padded
  for (const sp of shL) S.cone(at(nec, -0.075, 0, -0.01), sp, 0.058 * s * gw, 0.046 * s * gw, { id: cid, k: 0.025 * s, disp: wrinkle });
  if (old) S.ell(at(che, 0.08, 0, -0.07), 0.13 * s, 0.09 * s, 0.07 * s, { id: cid, k: 0.06 * s }); // a stoop
  // neck (skin above the collar)
  S.cone(at(nec, -0.06, 0, -0.01), at(nec, 0.06, 0, 0.0), 0.05 * s, 0.043 * s, { id: SK, k: 0.03 * s });
  if (covered) S.cone(at(nec, -0.09, 0, -0.01), at(nec, -0.035, 0, 0.0), 0.068 * s, 0.058 * s, { id: C, k: 0.02 * s }); // collar
  // arms: upper arm, forearm, mitten hand with a thumb (the dream rule: no modelled fingers)
  for (let i = 0; i < 2; i++) {
    const sh = shL[i], el = G(P.elbow[i]), wr = G(P.wrist[i]), dir = wr.clone().sub(el).normalize();
    const ua = 0.05 * s * gw, fa = 0.037 * s * gw;
    S.cone(sh, el, ua, fa * 1.02, { id: sleeve > 0 ? cid : SK, k: 0.022 * s });
    const cuff = el.clone().lerp(wr, Math.min(1, Math.max(0, sleeve)));
    if (sleeve > 0.05) S.cone(el, cuff, fa + clothT * 1.5, fa * 0.95 + clothT * 1.5, { id: cid, k: 0.02 * s, disp: wrinkle });
    S.cone(el, wr, fa, 0.026 * s, { id: SK, k: 0.02 * s });
    const hc = wr.clone().addScaledVector(dir, 0.06 * s);
    S.cone(wr, hc.clone().addScaledVector(dir, 0.02 * s), 0.03 * s, 0.026 * s, { id: SK, k: 0.025 * s });
    S.ell(hc, 0.042 * s, 0.05 * s, 0.022 * s, { id: SK, k: 0.03 * s, rot: [0, 0, Math.atan2(dir.x, -dir.y)] });
    const side = i === 0 ? 1 : -1, th = wr.clone().addScaledVector(dir, 0.03 * s).add(V(-side * 0.0, 0, 0.03 * s));
    S.cone(th, th.clone().addScaledVector(dir, 0.04 * s).add(V(0, 0, 0.012 * s)), 0.013 * s, 0.011 * s, { id: SK, k: 0.012 * s });
  }
  // legs and feet
  for (let i = 0; i < 2; i++) {
    const hp = at(pel, -0.03, (i === 0 ? 1 : -1) * P.hip, 0), kn = G(P.knee[i]), an = G(P.ankle[i]), to = G(P.toe[i]);
    const trousers = outfit === 'pyjamas' || outfit === 'uniform' || outfit === 'coat' || outfit === 'shirt';
    const legId = trousers || outfit === 'gown' || outfit === 'dress' ? C : SK;
    S.cone(hp, kn, 0.078 * s * gw, 0.05 * s, { id: legId, k: 0.05 * s, disp: trousers ? wrinkle : null });
    S.cone(kn, an, 0.05 * s, 0.032 * s, { id: SK, k: 0.03 * s });
    if (trousers) S.cone(kn, an.clone().lerp(kn, 0.06), 0.066 * s, 0.056 * s, { id: C, k: 0.025 * s, disp: wrinkle });
    S.cone(an.clone().lerp(to, 0.1), to, 0.034 * s, 0.026 * s, { id: bare ? SK : SLOT.shoe, k: 0.025 * s });
    if (!bare) S.cone(an.clone().lerp(to, -0.1), to, 0.042 * s, 0.032 * s, { id: SLOT.shoe, k: 0.015 * s });
  }
  // garments that hang: nightgown / dress / coat skirt, a flared cone with folds that deepen toward the hem
  if (outfit === 'gown' || outfit === 'dress' || outfit === 'coat') {
    const knees = G(P.knee[0]).lerp(G(P.knee[1]), 0.5), ank = G(P.ankle[0]).lerp(G(P.ankle[1]), 0.5);
    const hemC = outfit === 'dress' ? knees.clone().lerp(ank, 0.35) : outfit === 'coat' ? knees.clone().lerp(ank, 0.25) : knees.clone().lerp(ank, 1 - hem);
    const top = at(pel, 0.12, 0, 0), axis = hemC.clone().sub(top), L = axis.length(); axis.normalize();
    const spread = Math.max(G(P.knee[0]).distanceTo(G(P.knee[1])), G(P.ankle[0]).distanceTo(G(P.ankle[1]))) * 0.5;
    const r2 = P.side ? 0.12 * s + spread * 0.5 : pose === 'sit' ? 0.15 * s : (outfit === 'coat' ? 0.2 : 0.23) * s * gw + spread * 0.6, ph = R() * 6;
    const ref = Math.abs(axis.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), bx = new THREE.Vector3().crossVectors(axis, ref).normalize(), by = new THREE.Vector3().crossVectors(axis, bx);
    const fold = (x, y, z) => { const dx = x - top.x, dy = y - top.y, dz = z - top.z, t = Math.max(0, Math.min(1, (dx * axis.x + dy * axis.y + dz * axis.z) / L));
      const a = Math.atan2(dx * by.x + dy * by.y + dz * by.z, dx * bx.x + dy * bx.y + dz * bx.z);
      return -(t * t) * s * (0.016 * Math.sin(a * 7 + ph) + 0.009 * Math.sin(a * 12 + ph * 2 + t * 3) + 0.005 * Math.sin(a * 21 + t * 9)) + 0.004 * s * noise3(x * 9, y * 9, z * 9); };
    if (opt.flatHem) S.ccone(top, hemC, 0.15 * s * gw, r2 * (opt.flare ?? 1), 0.012 * s, { id: C, k: 0.08 * s, disp: fold, pad: 0.03 });   // opt-in, so earlier renders are unchanged
    else S.cone(top, hemC, 0.15 * s * gw, r2, { id: C, k: 0.08 * s, disp: fold, pad: 0.03 });
  }
  if (outfit === 'coat' || outfit === 'uniform') { // lapels and a belt line read in silhouette
    S.cone(at(che, 0.08, 0.06, 0.1), at(pel, 0.05, 0.02, 0.12), 0.018 * s, 0.012 * s, { id: SLOT.cloth2, k: 0.01 * s });
    S.cone(at(che, 0.08, -0.06, 0.1), at(pel, 0.05, -0.02, 0.12), 0.018 * s, 0.012 * s, { id: SLOT.cloth2, k: 0.01 * s });
  }
  // the body sculpt is clipped below mid-neck; the head is a finer sculpt above it
  const nUp = hed.clone().sub(nec).normalize(), cut = nec.clone().addScaledVector(nUp, 0.0 * s);
  const below = (x, y, z) => (x - cut.x) * nUp.x + (y - cut.y) * nUp.y + (z - cut.z) * nUp.z;
  const tilt = P.tilt;
  // head shape: cranium, jaw, cheeks, brow, nose, ears; hair as an offset shell with combed grooves
  const H = new Shape(), hf = fwd.clone().applyAxisAngle(latv, tilt), hu = up.clone().applyAxisAngle(latv, tilt);
  const hat = (u, l, f) => hed.clone().addScaledVector(hu, u * s).addScaledVector(latv, l * s).addScaledVector(hf, f * s);
  const hk = headK * (child ? 1.1 : 1);
  H.cone(at(nec, -0.05, 0, -0.01), at(nec, 0.07, 0, 0.0), 0.05 * s, 0.044 * s, { id: SK, k: 0.03 * s });
  if (covered) H.cone(at(nec, -0.09, 0, -0.01), at(nec, -0.035, 0, 0.0), 0.068 * s, 0.058 * s, { id: C, k: 0.02 * s });
  H.ell(hat(0.02, 0, -0.005), 0.078 * s * hk, 0.094 * s * hk, 0.094 * s * hk, { id: SK, k: 0.03 * s, rot: eul(hu, hf) });
  H.ell(hat(-0.045, 0, 0.03), 0.06 * s * hk, 0.06 * s * hk, 0.065 * s * hk, { id: SK, k: 0.04 * s, rot: eul(hu, hf) });            // jaw
  for (const sd of [-1, 1]) { H.ell(hat(-0.01, sd * 0.042, 0.06), 0.025 * s, 0.022 * s, 0.022 * s, { id: SK, k: 0.03 * s });       // cheeks
    H.ell(hat(0.0, sd * 0.08 * hk, -0.005), 0.012 * s, 0.026 * s, 0.018 * s, { id: SK, k: 0.012 * s });                              // ears
    H.ell(hat(0.025, sd * 0.03, 0.078 * hk), 0.022 * s, 0.009 * s, 0.012 * s, { id: SK, k: 0.015 * s }); }                         // brow
  H.cone(hat(0.02, 0, 0.088 * hk), hat(-0.015, 0, 0.1 * hk), 0.008 * s, 0.013 * s, { id: SK, k: 0.015 * s });                          // nose
  H.ell(hat(-0.04, 0, 0.082 * hk), 0.02 * s, 0.007 * s, 0.01 * s, { id: SK, k: 0.012 * s });                                         // lips
  if (hair !== 'bald') {
    const hp = R() * 6, comb = (x, y, z) => { const dx = x - hed.x, dz = z - hed.z, a = Math.atan2(dx, dz); return 0.0025 * s * Math.sin(a * 38 + hp) + 0.003 * s * noise3(x * 30, y * 30, z * 30); };
    const cap = (u, l, f, rx, ry, rz) => H.ell(hat(u, l, f), rx * s * hk, ry * s * hk, rz * s * hk, { id: SLOT.hair, k: 0.03 * s, disp: comb, rot: eul(hu, hf) });
    if (hair === 'cap') { H.ell(hat(0.06, 0, -0.005), 0.09 * s, 0.05 * s, 0.1 * s, { id: SLOT.cloth2, k: 0.01 * s, rot: eul(hu, hf) }); H.ell(hat(0.045, 0, 0.09), 0.07 * s, 0.008 * s, 0.05 * s, { id: SLOT.cloth2, k: 0.005 * s, rot: eul(hu, hf) }); }
    else {
      cap(0.032, 0, -0.016, 0.091, 0.091, 0.097);
      H.ell(hat(0.07, 0, 0.055), 0.07 * s * hk, 0.03 * s, 0.03 * s, { id: SLOT.hair, k: 0.03 * s, rot: eul(hu, hf) });               // fringe line
      if (hair === 'long') H.cone(hat(0.0, 0, -0.045), hat(-0.2, 0, -0.06), 0.085 * s, 0.06 * s, { id: SLOT.hair, k: 0.05 * s, disp: comb });
      if (hair === 'bun') H.ell(hat(0.06, 0, -0.1), 0.045 * s, 0.045 * s, 0.04 * s, { id: SLOT.hair, k: 0.02 * s, disp: comb });
      if (hair === 'short') {}
    }
  }
  // closed eyes: a shallow socket, a lid bulge, and a thin lash line painted as vertex colour
  const eyeC = [-1, 1].map((sd) => hat(0.008, sd * 0.031, 0.08 * hk));
  for (const e of eyeC) { H.ell(e.clone().addScaledVector(hf, 0.006 * s), 0.017 * s, 0.01 * s, 0.01 * s, { id: SK, k: 0.008 * s, sub: true, rot: eul(hu, hf) }); }
  if (!opt.eyesOpen) for (const e of eyeC) H.ell(e.clone().addScaledVector(hf, -0.004 * s), 0.015 * s, 0.009 * s, 0.009 * s, { id: SK, k: 0.006 * s, rot: eul(hu, hf) });
  const cheekC = [-1, 1].map((sd) => hat(-0.018, sd * 0.045, 0.068)), lipC = hat(-0.04, 0, 0.088);
  const tint = (x, y, z, c, id, sk) => { if (sk < 0.5) return c; c = c.slice();
    for (const e of eyeC) { const dx = x - e.x, dy = y - e.y, dz = z - e.z, d = Math.hypot(dx, dy, dz);
      if (opt.eyesOpen) { const v = dx * hu.x + dy * hu.y + dz * hu.z, l = dx * latv.x + dy * latv.y + dz * latv.z, e2 = (l / (0.016 * s)) ** 2 + (v / (0.009 * s)) ** 2;
        if (e2 < 1) { const ir = Math.hypot(l, v) < 0.0072 * s; c = ir ? [0.05, 0.035, 0.025] : [0.72, 0.68, 0.64]; } continue; }
      if (d < 0.022 * s) { const v = dx * hu.x + dy * hu.y + dz * hu.z, lash = Math.exp(-(((v + 0.003 * s) / (0.0028 * s)) ** 2)) * (1 - d / (0.022 * s)); c = c.map((q, i) => q * (1 - 0.75 * lash) + [0.05, 0.03, 0.03][i] * 0.75 * lash); } }
    for (const ch of cheekC) { const d = ch.distanceTo(V(x, y, z)); if (d < 0.03 * s) { const k = (1 - d / (0.03 * s)) * 0.5; c = [c[0] * (1 + 0.05 * k), c[1] * (1 - 0.12 * k), c[2] * (1 - 0.12 * k)]; } }
    const dl = lipC.distanceTo(V(x, y, z)); if (dl < 0.016 * s) { const k = 1 - dl / (0.016 * s); c = [c[0] * (1 - 0.1 * k), c[1] * (1 - 0.3 * k), c[2] * (1 - 0.25 * k)]; }
    return c; };
  const lin = (hex) => { const q = new THREE.Color(hex); return [q.r, q.g, q.b]; };
  const cols = { skin: old ? 0xdab6a6 : 0xe4bca6, cloth: 0xe8e0d0, hair: 0x3a2a20, cloth2: 0x2a2a30, shoe: 0x1a1612, ...(opt.colors || {}) };
  const palette = { [SK]: [...lin(cols.skin), 1], [C]: [...lin(cols.cloth), 0], [SLOT.hair]: [...lin(cols.hair), 0], [SLOT.cloth2]: [...lin(cols.cloth2), 0], [SLOT.shoe]: [...lin(cols.shoe), 0] };
  const bodyGeo = sculpt(S, { res, clip: (x, y, z) => below(x, y, z), palette });
  const headGeo = sculpt(H, { res: headRes, clip: (x, y, z) => -below(x, y, z), tint, palette });
  const mat = opt.mat || figureMat({ emissive: opt.glow ?? null, ei: opt.glowAmt ?? 0 });
  const g = new THREE.Group();
  const body = new THREE.Mesh(bodyGeo, mat), head = new THREE.Mesh(headGeo, mat);
  for (const m of [body, head]) { m.castShadow = m.receiveShadow = true; g.add(m); }
  g.userData = { head: hed, chest: che, pelvis: pel, wrist: P.wrist.map(G), body, headMesh: head,
    // joint positions in the figure's own frame, for rig overlays
    joints: { pelvis: pel, chest: che, neck: nec, head: hed, shoulder: shL, elbow: P.elbow.map(G), wrist: P.wrist.map(G), hip: [0, 1].map((i) => at(pel, -0.03, (i === 0 ? 1 : -1) * P.hip, 0)), knee: P.knee.map(G), ankle: P.ankle.map(G), toe: P.toe.map(G) } };
  return g;
}
function eul(up, fwd) { const x = new THREE.Vector3().crossVectors(up, fwd).normalize(); const m = new THREE.Matrix4().makeBasis(x, up, fwd); const e = new THREE.Euler().setFromRotationMatrix(m); return [e.x, e.y, e.z]; }

// ---------------------------------------------------------------------------------------------
// Canvas textures: original motifs only
// ---------------------------------------------------------------------------------------------
export function ctex(w, h, draw, { repeat = [1, 1], srgb = true } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t;
}
function speckle(g, w, h, r, amt = 10) { const id = g.getImageData(0, 0, w, h); for (let i = 0; i < id.data.length; i += 4) { const n = (r() - 0.5) * amt; id.data[i] += n; id.data[i + 1] += n; id.data[i + 2] += n; } g.putImageData(id, 0, 0); }
// Aged wallpaper: a stripe plus a repeating sprig (leaf pair on a stem), sun-faded at the top, seams, foxing and damp at the bottom.
export function wallpaper({ seed = 3, base = '#5a6f8c', ink = '#e8d9a8', stripe = null, motif = 'sprig', w = 1024, h = 1024, damp = 0.6, repeat = [2, 1] } = {}) {
  const r = rng(seed);
  return ctex(w, h, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    if (stripe) { g.fillStyle = stripe; for (let x = 0; x < w; x += 128) { g.globalAlpha = 0.5; g.fillRect(x, 0, 36, h); g.globalAlpha = 0.25; g.fillRect(x + 44, 0, 6, h); } g.globalAlpha = 1; }
    g.fillStyle = ink; g.strokeStyle = ink;
    for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) { const ox = (y / 128) % 2 ? 64 : 0, cx = x + ox + 64, cy = y + 64;
      g.save(); g.translate(cx % w, cy); g.globalAlpha = 0.85;
      if (motif === 'star') { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 6 : 15; g.lineTo(rr * Math.cos(a), rr * Math.sin(a)); } g.closePath(); g.fill();
        g.globalAlpha = 0.5; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(-30 + k * 30, 40, 2.2, 0, 7); g.fill(); } }
      else { g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(4, 10, -4, -10, 0, -30); g.stroke();
        for (const sd of [-1, 1]) for (const yy of [-14, 6]) { g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(sd * 10, yy - 14, sd * 22, yy - 6, sd * 20, yy + 4); g.bezierCurveTo(sd * 14, yy + 6, sd * 6, yy + 4, 0, yy); g.fill(); }
        g.beginPath(); g.arc(0, -33, 4, 0, 7); g.fill(); }
      g.restore(); }
    g.globalAlpha = 1;
    // seams with a lifted edge
    for (let x = 0; x < w; x += 256) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 2, 0, 2, h); }
    // fade and foxing
    const fade = g.createLinearGradient(0, 0, 0, h); fade.addColorStop(0, 'rgba(230,215,180,0.12)'); fade.addColorStop(0.6, 'rgba(0,0,0,0)'); fade.addColorStop(1, `rgba(30,22,14,${0.35 * damp})`); g.fillStyle = fade; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { const x = r() * w, y = r() * h, rr = 1 + r() * 5; g.fillStyle = `rgba(90,60,30,${0.05 + r() * 0.12})`; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
    // damp: tide-ringed stains rising from the skirting, drips running down (the Undertow always drains)
    for (let i = 0; i < 6 * damp; i++) { const x = r() * w, y = h * (0.7 + r() * 0.3), R0 = 60 + r() * 140;
      for (let k = 0; k < 3; k++) { g.beginPath(); for (let a = 0; a <= 40; a++) { const t = a / 40 * 6.283, q = R0 * (1 - k * 0.22) * (0.8 + 0.25 * Math.sin(t * 3 + i) * Math.sin(t * 5 + k)); g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q * 0.7); }
        g.fillStyle = `rgba(40,30,18,${0.07 + k * 0.04})`; g.fill(); g.strokeStyle = 'rgba(40,30,18,0.2)'; g.lineWidth = 1.5; g.stroke(); } }
    for (let i = 0; i < 18 * damp; i++) { const x = r() * w, y0 = r() * h * 0.6, L = h * (0.1 + r() * 0.35); const gr = g.createLinearGradient(0, y0, 0, y0 + L); gr.addColorStop(0, 'rgba(30,24,16,0.35)'); gr.addColorStop(1, 'rgba(30,24,16,0)'); g.fillStyle = gr; g.fillRect(x, y0, 2 + r() * 4, L); }
    speckle(g, w, h, r, 10);
  }, { repeat });
}
// Floorboards: per-board tone, ring grain drawn as noise-warped lines, knots, gaps and wear down the middle.
export function boards({ seed = 5, base = [92, 62, 40], n = 8, w = 1024, h = 1024, repeat = [1, 1], worn = 0.4, vertical = false } = {}) {
  const r = rng(seed);
  return ctex(w, h, (g) => {
    const bh = h / n;
    for (let i = 0; i < n; i++) { const k = 0.8 + r() * 0.35, y0 = i * bh;
      g.fillStyle = `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k | 0})`; g.fillRect(0, y0, w, bh);
      const ph = r() * 100;
      for (let l = 0; l < 26; l++) { const yy = y0 + (l + 0.5) * bh / 26; g.strokeStyle = `rgba(${r() < 0.5 ? '30,18,10' : '160,120,80'},${0.08 + r() * 0.12})`; g.lineWidth = 0.6 + r() * 1.4; g.beginPath();
        for (let x = 0; x <= w; x += 16) g.lineTo(x, yy + Math.sin(x * 0.006 + ph + l * 0.3) * bh * 0.09 + Math.sin(x * 0.021 + l) * 1.5); g.stroke(); }
      for (let kn = 0; kn < 1 + r() * 2; kn++) { const kx = r() * w, ky = y0 + bh * (0.25 + r() * 0.5); for (let q = 0; q < 6; q++) { g.strokeStyle = `rgba(40,22,12,${0.35 - q * 0.05})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(kx, ky, 4 + q * 5, 2 + q * 2.2, 0, 0, 7); g.stroke(); } }
      const sx = r() * w; g.fillStyle = 'rgba(10,6,4,0.85)'; g.fillRect(sx, y0, 3, bh); g.fillRect(0, y0, w, 2.5);
      g.fillStyle = 'rgba(255,230,200,0.06)'; g.fillRect(0, y0 + 3, w, 2); }
    if (worn > 0) { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, `rgba(200,170,130,${0.08 * worn})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    speckle(g, w, h, r, 12);
  }, { repeat });
}
// Furniture wood: long grain with cathedral arches, a little figure, darker varnish at the edges.
export function woodGrain({ seed = 2, base = [74, 46, 32], w = 512, h = 1024, repeat = [1, 1], dark = 0.3 } = {}) {
  const r = rng(seed);
  return ctex(w, h, (g) => {
    g.fillStyle = `rgb(${base.join(',')})`; g.fillRect(0, 0, w, h);
    for (let l = 0; l < 70; l++) { const x0 = (l / 70) * w + r() * 6, amp = 8 + r() * 30, fr = 0.002 + r() * 0.004, ph = r() * 9;
      g.strokeStyle = `rgba(${r() < 0.6 ? '28,16,10' : '150,105,70'},${0.07 + r() * 0.14})`; g.lineWidth = 0.6 + r() * 2.2; g.beginPath();
      for (let y = 0; y <= h; y += 12) g.lineTo(x0 + Math.sin(y * fr + ph) * amp + Math.sin(y * 0.03 + l) * 1.2, y); g.stroke(); }
    for (let a = 0; a < 4; a++) { const cx = r() * w, cy = r() * h; for (let q = 1; q < 9; q++) { g.strokeStyle = `rgba(30,16,8,${0.18 - q * 0.015})`; g.lineWidth = 1.4; g.beginPath(); g.ellipse(cx, cy, q * 7, q * 34, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); } }
    const v = g.createLinearGradient(0, 0, w, 0); v.addColorStop(0, `rgba(10,5,2,${dark})`); v.addColorStop(0.15, 'rgba(0,0,0,0)'); v.addColorStop(0.85, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(10,5,2,${dark})`); g.fillStyle = v; g.fillRect(0, 0, w, h);
    speckle(g, w, h, r, 8);
  }, { repeat });
}
// Quilt: faded patchwork with a twill weave, stitched seams and a soft wash.
export function quilt({ seed = 7, cols = ['#a8473d', '#d7b45a', '#3f6d7c', '#e3dbc6', '#6a5a8a'], n = 6, w = 512, h = 512, repeat = [1, 1] } = {}) {
  const r = rng(seed);
  return ctex(w, h, (g) => {
    const c = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = cols[(i * 3 + j * 2 + (r() * 2 | 0)) % cols.length]; g.fillRect(i * c, j * c, c, c);
      if ((i + j) % 3 === 0) { g.fillStyle = 'rgba(255,245,220,0.25)'; g.beginPath(); g.moveTo(i * c, j * c); g.lineTo(i * c + c, j * c + c); g.lineTo(i * c, j * c + c); g.fill(); } }
    for (let y = 0; y < h; y += 3) { g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 3) { g.fillStyle = 'rgba(255,255,255,0.035)'; g.fillRect(x, 0, 1, h); }
    g.strokeStyle = 'rgba(250,240,220,0.55)'; g.setLineDash([5, 5]); g.lineWidth = 1.5;
    for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(i * c, 0); g.lineTo(i * c, h); g.stroke(); g.beginPath(); g.moveTo(0, i * c); g.lineTo(w, i * c); g.stroke(); }
    g.setLineDash([]); const wash = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.75); wash.addColorStop(0, 'rgba(255,240,220,0.08)'); wash.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = wash; g.fillRect(0, 0, w, h);
    speckle(g, w, h, r, 10);
  }, { repeat });
}
// A rough/bump companion: luminance noise usable as roughnessMap or bumpMap.
export function noiseTex({ seed = 9, w = 512, h = 512, scale = 0.02, repeat = [1, 1], lo = 0.5, hi = 1 } = {}) {
  return ctex(w, h, (g) => { const id = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = fbm3(x * scale, y * scale, seed, 4) * 0.5 + 0.5, v = (lo + (hi - lo) * n) * 255, i = (y * w + x) * 4; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); }, { repeat, srgb: false });
}

// ---------------------------------------------------------------------------------------------
// Light helpers
// ---------------------------------------------------------------------------------------------
// A volumetric-looking light shaft: an additive open cone, brightest along its axis and fading with length and at the edges.
export function shaft(scene, from, to, { r0 = 0.2, r1 = 1.0, color = [0.6, 0.7, 1.0], k = 0.35, seg = 40 } = {}) {
  const dir = to.clone().sub(from), L = dir.length();
  const geo = new THREE.CylinderGeometry(r0, r1, L, seg, 24, true); geo.translate(0, -L / 2, 0);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { col: { value: new THREE.Vector3(...color) }, k: { value: k }, L: { value: L } },
    vertexShader: `varying float vT; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vT = -position.y; vP = position; vec4 w = modelMatrix*vec4(position,1.0); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 col; uniform float k; uniform float L; varying float vT; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
      void main(){ float t = clamp(vT / L, 0.0, 1.0); float face = pow(abs(dot(normalize(vN), vV)), 1.6);
        float streak = 0.75 + 0.25*sin(atan(vP.x, vP.z)*9.0 + vT*0.7);
        float a = face * smoothstep(0.0, 0.08, t) * (1.0 - t) * (1.0 - t*0.4) * streak * k;
        gl_FragColor = vec4(col * a, 1.0); }` });
  const mesh = new THREE.Mesh(geo, m); mesh.position.copy(from);
  mesh.quaternion.setFromUnitVectors(V(0, -1, 0), dir.clone().normalize()); mesh.userData.noVolShadow = true; mesh.renderOrder = 5; scene.add(mesh); return mesh;
}
// A rim light that only exists to separate a form from the dark behind it (a key from behind, no shadow).
export function rim(scene, pos, target, color = 0x9fb4ff, intensity = 6, angle = 0.5) {
  const l = new THREE.SpotLight(color, intensity, 0, angle, 0.7, 1.6); l.position.copy(pos); l.target.position.copy(target); scene.add(l, l.target); return l;
}

// ---------------------------------------------------------------------------------------------
// The Wardrobe (Home 1): a real Victorian-style wardrobe, panelled and corniced, with one wrong property: long jointed legs.
// open: 0..1 door swing ; eye: inner glow colour or null ; legs: leg length (m) ; tell: amber edge glow (or null)
// ---------------------------------------------------------------------------------------------
export function wardrobe({ open = 0.85, legs = 1.4, w = 1.6, h = 2.6, d = 0.75, tell = 0xffa23a, tellK = 5, eye = null, woodBase = [86, 54, 36], seed = 4, lean = 0, kneeOut = 1 } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); body.position.y = legs; body.rotation.x = lean; g.add(body);
  const wt = woodGrain({ seed, base: woodBase, repeat: [1, 1] }), wtH = woodGrain({ seed: seed + 1, base: woodBase, repeat: [1, 1] }); wtH.rotation = Math.PI / 2;
  const wood = new THREE.MeshPhysicalMaterial({ map: wt, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4, color: 0xffffff });
  const woodH = new THREE.MeshPhysicalMaterial({ map: wtH, roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.4 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xb8913f, metalness: 1, roughness: 0.32 });
  const add = (geo, m, x, y, z, p = body) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  // carcass: sides, back, top and plinth; the inside is near-black and deep
  add(new RoundedBoxGeometry(0.06, h, d, 2, 0.015), wood, -w / 2 + 0.03, h / 2, 0); add(new RoundedBoxGeometry(0.06, h, d, 2, 0.015), wood, w / 2 - 0.03, h / 2, 0);
  add(new THREE.BoxGeometry(w, h, 0.03), new THREE.MeshStandardMaterial({ color: 0x050403, roughness: 1 }), 0, h / 2, -d / 2 + 0.02);
  add(new RoundedBoxGeometry(w, 0.08, d, 2, 0.02), woodH, 0, 0.04, 0); add(new THREE.BoxGeometry(w - 0.1, 0.03, d - 0.05), woodH, 0, h * 0.18, 0);
  // cornice: stacked mouldings, each a little deeper, crowned
  const corn = [[0.06, 0.03], [0.05, 0.06], [0.04, 0.1], [0.03, 0.06]]; let cy = h;
  corn.forEach(([t, o], i) => { add(new RoundedBoxGeometry(w + o * 2, t, d + o * 2, 2, Math.min(0.012, t / 2.5)), i % 2 ? wood : woodH, 0, cy + t / 2, 0); cy += t; });
  add(new THREE.CylinderGeometry(0.05, 0.05, w + 0.12, 16, 1), woodH, 0, h + 0.05, d / 2 + 0.05).rotation.z = Math.PI / 2;
  // drawer below the doors
  add(new RoundedBoxGeometry(w - 0.12, h * 0.15, 0.04, 2, 0.01), wood, 0, h * 0.09 + 0.02, d / 2); for (const sx of [-0.3, 0.3]) add(new THREE.TorusGeometry(0.035, 0.007, 8, 18, Math.PI), brass, sx, h * 0.1, d / 2 + 0.03).rotation.z = Math.PI;
  // inside: hanging coats in shadow and a faint eye-light
  const inner = new THREE.MeshStandardMaterial({ color: 0x0a0807, roughness: 1 });
  for (let i = 0; i < 4; i++) { const c = add(new THREE.CylinderGeometry(0.07, 0.2, 1.1, 10, 4, true), inner, -0.45 + i * 0.3, h - 0.75, -0.05); c.material = inner; }
  add(new THREE.CylinderGeometry(0.012, 0.012, w - 0.1, 8), brass, 0, h - 0.18, -0.02).rotation.z = Math.PI / 2;
  if (eye) for (const sx of [-0.12, 0.12]) { const e = add(new THREE.SphereGeometry(0.035, 16, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(eye).multiplyScalar(5), toneMapped: false }), sx, h * 0.72, -0.15); e.scale.y = 0.5; }
  // doors: frame-and-panel, two raised panels each, brass escutcheon; the striking edge carries the amber tell
  const dw = (w - 0.06) / 2, dh = h * 0.8, dy = h * 0.18 + dh / 2 + 0.02;
  for (const sd of [-1, 1]) {
    const hinge = new THREE.Group(); hinge.position.set(sd * (w / 2 - 0.03), dy, d / 2); hinge.rotation.y = sd * open * 1.9; body.add(hinge);
    const cx = -sd * dw / 2;
    add(new RoundedBoxGeometry(dw, dh, 0.035, 2, 0.008), wood, cx, 0, 0, hinge);
    for (const py of [0.22, -0.2]) { const ph = py > 0 ? dh * 0.5 : dh * 0.36;
      add(new RoundedBoxGeometry(dw * 0.7, ph, 0.03, 3, 0.012), woodH, cx, py * dh, 0.022, hinge);
      add(new RoundedBoxGeometry(dw * 0.56, ph * 0.84, 0.03, 3, 0.012), wood, cx, py * dh, 0.032, hinge); }
    add(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 16), brass, -sd * (dw - 0.07), 0.02, 0.03, hinge).rotation.x = Math.PI / 2;
    add(new THREE.BoxGeometry(0.012, 0.12, 0.02), brass, -sd * (dw - 0.07), -0.08, 0.03, hinge);
    if (tell) { add(new THREE.BoxGeometry(0.022, dh, 0.045), new THREE.MeshBasicMaterial({ color: new THREE.Color(tell).multiplyScalar(tellK), toneMapped: false }), -sd * dw, 0, 0.0, hinge); }
    // mirror on the inside of one door: a cold sheet that catches the moon
    if (sd > 0) add(new THREE.PlaneGeometry(dw * 0.7, dh * 0.75), new THREE.MeshStandardMaterial({ color: 0x9aa6b8, metalness: 1, roughness: 0.12 }), cx, 0, -0.02, hinge).rotation.y = Math.PI;
  }
  // the wrong property: four long legs, jointed like a heron's, turned bun feet at the bottom
  const legM = wood;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const top = V(x * (w / 2 - 0.12), legs + 0.02, z * (d / 2 - 0.1)), knee = V(x * (w / 2 + 0.18 * kneeOut), legs * 0.55, z * (d / 2 + 0.12)), foot = V(x * (w / 2 + 0.05), 0.05, z * (d / 2 + 0.2));
    const c = new THREE.CatmullRomCurve3([top, top.clone().lerp(knee, 0.6).add(V(x * 0.03, 0, 0)), knee, knee.clone().lerp(foot, 0.5).add(V(x * 0.02, 0, z * 0.02)), foot]);
    const tg = new THREE.TubeGeometry(c, 48, 1, 10); const p = tg.attributes.position;
    // taper: thick at the body, a carved knuckle at the knee, thin at the ankle
    for (let i = 0; i <= 48; i++) { const t = i / 48, ctr = c.getPointAt(t), rad = 0.055 * (1 - t * 0.55) + 0.022 * Math.exp(-((t - 0.5) ** 2) / 0.003);
      for (let j = 0; j <= 10; j++) { const k = i * 11 + j; const v = V(p.getX(k), p.getY(k), p.getZ(k)).sub(ctr).normalize().multiplyScalar(rad).add(ctr); p.setXYZ(k, v.x, v.y, v.z); } }
    tg.computeVertexNormals(); const lm = new THREE.Mesh(tg, legM); lm.castShadow = lm.receiveShadow = true; g.add(lm);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), legM); bun.scale.y = 0.6; bun.position.copy(foot); bun.castShadow = true; g.add(bun);
  }
  g.userData.materials = { wood, woodH }; return g;
}

// ---------------------------------------------------------------------------------------------
// A duvet draped over a sleeping body: a subdivided sheet dropped onto the body (ray cast) and the mattress,
// smoothed so it folds over the hip and knees, hanging down the sides of the bed. Local frame of the bed:
// centre (cx, cz), size w x d on the mattress top at height top; hang = how far it falls past the edges.
export function drape(targets, { cx = 0, cz = 0, w = 0.95, d = 1.5, top = 0.47, hang = 0.22, lift = 0.045, nx = 44, nz = 60, map = null, color = 0xffffff, smooth = 5 } = {}) {
  const geo = new THREE.PlaneGeometry(w + hang * 2, d + hang, nx, nz); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, ray = new THREE.Raycaster(), down = V(0, -1, 0), hs = [];
  const meshes = []; for (const t of targets) { t.updateWorldMatrix(true, true); t.traverse((o) => { if (o.isMesh) meshes.push(o); }); }
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), ex = Math.max(0, Math.abs(x) - w / 2), ez = Math.max(0, z - d / 2);
    let h = top + lift - (ex + ez) * 1.6;                                   // off the mattress edge the cloth hangs down
    if (ex === 0 && ez === 0) { ray.set(V(cx + x, top + 2, cz + z), down); const hit = ray.intersectObjects(meshes, false)[0]; if (hit) h = Math.max(h, hit.point.y + lift); }
    hs.push(h);
  }
  // relax the heights so the duvet bridges between hip, shoulder and knees instead of shrink-wrapping
  const floor = hs.slice(); const W1 = nx + 1; for (let it = 0; it < smooth; it++) { const n2 = hs.slice(); for (let j = 1; j < nz; j++) for (let i = 1; i < nx; i++) { const k = j * W1 + i;
    n2[k] = Math.max(hs[k] * 0.4 + 0.15 * (hs[k - 1] + hs[k + 1] + hs[k - W1] + hs[k + W1]), floor[k]); } hs.splice(0, hs.length, ...n2); }
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setXYZ(i, cx + x, hs[i] + 0.006 * Math.sin(x * 40 + z * 13) * Math.sin(z * 9), cz + z + d * 0 ); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map, color, roughness: 0.95, sheen: 0.7, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xe0d4c0), side: THREE.DoubleSide }));
  m.castShadow = m.receiveShadow = true; return m;
}
