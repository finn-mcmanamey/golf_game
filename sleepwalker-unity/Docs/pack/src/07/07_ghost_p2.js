// Image pass 2 copy of 07_ghost.js: hazards pulse 06 §8 red #FF4F45 with diagonal hatching (not amber-red, since amber now means
// an enemy tell), and an opt-in gold dotted fill for rugs and catches. Otherwise identical.
// SLEEPWALKER 07: ghost-house overlay material. The real house is drawn inside the dream as an x-ray:
// fresnel rim + world-space contour lines, full strength where it is in front of dream geometry and a dim
// checker-dithered version where it is hidden. Hazards get an amber-red pulse that rises with danger.
import * as THREE from 'three';
export const GHOST = { tDepth: { value: null }, res: { value: new THREE.Vector2(1, 1) }, time: { value: 0 } };
const VERT = /* glsl */`varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG = /* glsl */`uniform sampler2D tDepth; uniform vec2 res; uniform float time; uniform vec3 col; uniform float hazard; uniform float lines; uniform float fill; uniform float dots;
varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main(){
  vec2 uv = gl_FragCoord.xy / res; float sd = texture2D(tDepth, uv).x;
  float hidden = step(sd + 1.5e-4, gl_FragCoord.z);
  vec3 V = normalize(vV); float ndv = abs(dot(normalize(vN), V));
  float rim = pow(1.0 - ndv, 3.0);
  // contour lines every 10 cm of height, a slow scan band sweeping up through the house
  float contour = smoothstep(0.93, 1.0, abs(sin(vW.y * 31.4159))) * lines;
  float scan = exp(-pow(fract(vW.y * 0.25 - time * 0.35) - 0.5, 2.0) * 220.0) * 0.8;
  float a = (rim * 1.1 + contour * 0.3 + scan * 0.4) * lines + rim * (1.0 - lines) * 0.4 + fill;
  vec3 c = col;
  if (hazard > 0.0){ float p = 0.6 + 0.4 * sin(time * 6.0); c = mix(col, vec3(3.2, 0.36, 0.26), hazard);
    float hatch = step(0.55, fract((gl_FragCoord.x + gl_FragCoord.y) / 9.0));
    a = (a + hatch * 0.35 * hazard) * mix(1.0, 1.0 + p, hazard); }
  if (dots > 0.0){ vec2 q = fract(vW.xz * 10.0) - 0.5; a += dots * (1.0 - smoothstep(0.12, 0.18, length(q))); }
  float dither = mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.0);
  a *= mix(1.0, 0.22 + 0.18 * dither, hidden);
  gl_FragColor = vec4(c * a, 1.0);
}`;
const LFRAG = /* glsl */`uniform sampler2D tDepth; uniform vec2 res; uniform vec3 col; uniform float hazard; uniform float time; varying vec3 vW;
void main(){ vec2 uv = gl_FragCoord.xy / res; float hidden = step(texture2D(tDepth, uv).x + 1.5e-4, gl_FragCoord.z);
  vec3 c = mix(col, vec3(3.2, 0.36, 0.26), hazard) * (hazard > 0.0 ? 1.4 + 0.6*sin(time*6.0) : 1.0);
  gl_FragColor = vec4(c * mix(1.0, 0.25, hidden), 1.0); }`;
const LVERT = /* glsl */`varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
export function ghostMaterial(col = [0.35, 0.75, 1.1], hazard = 0, { lines = 1, fill = 0.03, dots = 0 } = {}) {
  return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { ...GHOST, col: { value: new THREE.Vector3(...col) }, hazard: { value: hazard }, lines: { value: lines }, fill: { value: fill }, dots: { value: dots } } });
}
export function ghostLines(col = [0.6, 1.1, 1.5], hazard = 0) {
  return new THREE.ShaderMaterial({ vertexShader: LVERT, fragmentShader: LFRAG, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...GHOST, col: { value: new THREE.Vector3(...col) }, hazard: { value: hazard } } });
}
/** Mesh + its crease edges, both ghosted. */
export function ghost(scene, geo, pos, { col, hazard = 0, rot = 0, lineCol, fill, lines = 1, edgesOnly = false, dots = 0 } = {}) {
  const m = new THREE.Mesh(geo, ghostMaterial(col, hazard, { fill, lines, dots })); m.position.copy(pos); m.rotation.y = rot; if (!edgesOnly) scene.add(m);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), ghostLines(lineCol || (col ? col.map((c) => c * 1.4) : undefined), hazard)); e.position.copy(pos); e.rotation.y = rot; scene.add(e);
  return m;
}
/** Simple sleepwalker figure from capsules: arms hanging, head tilted. Returns a Group of geometries already placed. */
export function figureGeometries() {
  const parts = [];
  const cap = (r, l, x, y, z, rx = 0, rz = 0) => { const g = new THREE.CapsuleGeometry(r, l, 6, 12); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); parts.push(g); };
  cap(0.11, 0.03, 0, 1.62, 0.04, 0.25);           // head, tilted forward
  cap(0.17, 0.42, 0, 1.22, 0, 0.05);              // torso
  cap(0.15, 0.12, 0, 0.92, 0);                    // hips
  cap(0.065, 0.62, -0.23, 1.12, 0.06, -0.12, 0.08); cap(0.065, 0.62, 0.23, 1.12, 0.06, -0.12, -0.08); // arms
  cap(0.08, 0.72, -0.1, 0.45, 0.02, 0.06); cap(0.08, 0.72, 0.1, 0.45, -0.03, -0.08);                 // legs
  return parts;
}
