// SLEEPWALKER chapter 07: shared render prototype library for the three.js harness.
// One small hand-written frame pipeline that mirrors the Godot pipeline the chapter specifies:
//   scene (HDR, half-float) -> SSAO (half res) -> froxel-style volumetric fog (half res, ray-marched,
//   shadowed by a light-space depth map) -> mip bloom -> one final pass (exposure, AgX, grade,
//   chromatic aberration, vignette, grain, dither).
// Everything here is drawing only. Nothing writes game state.
import * as THREE from 'three';
export { THREE };

// ---------------------------------------------------------------------------------------------
// Shared GLSL
// ---------------------------------------------------------------------------------------------
export const NOISE_GLSL = /* glsl */`
float h13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float vnoise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(h13(i+vec3(0,0,0)),h13(i+vec3(1,0,0)),f.x), mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x), mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y), f.z);
}
float fbm3(vec3 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*vnoise(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=0.5; } return s; }
float vnoise2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h12(i),h12(i+vec2(1,0)),f.x), mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x), f.y); }
float fbm2(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<5;i++){ s+=a*vnoise2(p); p=p*2.07+vec2(5.3,1.9); a*=0.5; } return s; }
// interleaved gradient noise: cheap per-pixel jitter that a temporal filter (TAA / fog reprojection) averages out
float ign(vec2 px){ return fract(52.9829189*fract(dot(px, vec2(0.06711056, 0.00583715)))); }
`;

const FSQ_VERT = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

// world position from a perspective depth texture
const RECON_GLSL = /* glsl */`
uniform mat4 projInv; uniform mat4 camWorld;
vec3 viewPosAt(vec2 uv, float d){ vec4 v = projInv * vec4(uv*2.0-1.0, d*2.0-1.0, 1.0); return v.xyz / v.w; }
`;

class FullScreen {
  constructor(material) {
    this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material); this.mesh.frustumCulled = false; this.scene.add(this.mesh);
  }
  get material() { return this.mesh.material; }
  render(r, target) { r.setRenderTarget(target); r.render(this.scene, this.cam); }
}
const fsMat = (frag, uniforms, defines = {}) => new THREE.ShaderMaterial({ vertexShader: FSQ_VERT, fragmentShader: frag, uniforms, defines, depthTest: false, depthWrite: false });
const hdrRT = (w, h, opt = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...opt });

// ---------------------------------------------------------------------------------------------
// Volumetric fog (ray-marched per pixel at half resolution). In Godot this is the built-in
// froxel volumetric fog + FogVolume nodes; here it is the same maths done per pixel.
// ---------------------------------------------------------------------------------------------
const VOL_FRAG = /* glsl */`
#define PI 3.14159265
${NOISE_GLSL}
${RECON_GLSL}
varying vec2 vUv;
uniform sampler2D tDepth; uniform sampler2D tKeyShadow; uniform mat4 keyMatrix; uniform float keyOn;
uniform vec3 camPos; uniform vec3 keyDir; uniform vec3 keyCol; uniform float keyG;
uniform vec3 lampPos[4]; uniform vec3 lampCol[4]; uniform int lampCount; uniform float lampG;
uniform vec3 ambient; uniform float density; uniform float falloff; uniform float baseY; uniform float noiseAmt; uniform float noiseScale;
uniform float time; uniform float jit; uniform float maxDist; uniform vec2 res; uniform vec3 boxMin; uniform vec3 boxMax;
float hg(float c, float g){ float g2 = g*g; return (1.0-g2) / (4.0*PI*pow(1.0+g2-2.0*g*c, 1.5)); }
float keyVis(vec3 p){
  vec4 s = keyMatrix * vec4(p, 1.0); vec3 c = s.xyz / s.w * 0.5 + 0.5;
  if (any(lessThan(c.xy, vec2(0.0))) || any(greaterThan(c.xy, vec2(1.0)))) return 0.0;
  return step(c.z - 0.0015, texture2D(tKeyShadow, c.xy).x);
}
void main(){
  float d = texture2D(tDepth, vUv).x;
  vec3 vp = viewPosAt(vUv, d); vec3 wp = (camWorld * vec4(vp, 1.0)).xyz;
  vec3 rd = wp - camPos; float dist = length(rd); rd /= dist; dist = min(dist, maxDist);
  const int N = STEPS; float dt = dist / float(N);
  float j = fract(ign(gl_FragCoord.xy + jit * 5.588238) + jit * 0.618034);
  vec3 L = vec3(0.0); float T = 1.0;
  float cK = dot(keyDir, -rd), phK = hg(cK, keyG);
  for (int i = 0; i < N; i++){
    vec3 p = camPos + rd * (float(i) + j) * dt;
    if (any(lessThan(p, boxMin)) || any(greaterThan(p, boxMax))) continue;
    float n = fbm3(p * noiseScale + vec3(0.0, time*0.03, time*0.02));
    float sig = density * exp(-falloff * max(p.y - baseY, 0.0)) * mix(1.0, 0.25 + 1.5*n, noiseAmt);
    vec3 S = ambient * (1.0/(4.0*PI));
    if (keyOn > 0.5) S += keyCol * keyVis(p) * phK;
    for (int k = 0; k < 4; k++){ if (k >= lampCount) break;
      vec3 dl = lampPos[k] - p; float r2 = dot(dl, dl);
      S += lampCol[k] / (r2 + 0.04) * hg(dot(normalize(dl), rd) , lampG);
    }
    float Ts = exp(-sig * dt);
    L += T * S * (1.0 - Ts);   // energy-conserving integration (Hillaire 2015): S*sig*(1-Ts)/sig
    T *= Ts;
  }
  gl_FragColor = vec4(L, T);
}`;

// ---------------------------------------------------------------------------------------------
// SSAO at half resolution (stands in for Godot's SSAO + SSIL)
// ---------------------------------------------------------------------------------------------
const AO_FRAG = /* glsl */`
${NOISE_GLSL}
${RECON_GLSL}
varying vec2 vUv; uniform sampler2D tDepth; uniform mat4 proj; uniform vec3 kernel[16]; uniform float radius; uniform vec2 res;
void main(){
  float d = texture2D(tDepth, vUv).x; if (d >= 0.99999) { gl_FragColor = vec4(1.0); return; }
  vec3 P = viewPosAt(vUv, d);
  vec2 px = 1.0/res;
  vec3 Px = viewPosAt(vUv+vec2(px.x,0.0), texture2D(tDepth, vUv+vec2(px.x,0.0)).x);
  vec3 Py = viewPosAt(vUv+vec2(0.0,px.y), texture2D(tDepth, vUv+vec2(0.0,px.y)).x);
  vec3 cr = cross(Px-P, Py-P); vec3 N = dot(cr, cr) > 1e-14 ? normalize(cr) : vec3(0.0, 0.0, 1.0);
  float a = h12(gl_FragCoord.xy)*6.2831; vec3 rv = vec3(cos(a), sin(a), 0.0);
  vec3 Tg = normalize(rv - N*dot(rv,N)); vec3 B = cross(N, Tg); mat3 TBN = mat3(Tg, B, N);
  float occ = 0.0;
  for (int i=0;i<16;i++){
    vec3 s = P + TBN * kernel[i] * radius;
    vec4 c = proj * vec4(s, 1.0); vec2 su = c.xy/c.w*0.5+0.5;
    float sz = viewPosAt(su, texture2D(tDepth, su).x).z;
    float range = smoothstep(0.0, 1.0, radius / max(abs(P.z - sz), 1e-3));
    occ += (sz >= s.z + 0.02 ? 1.0 : 0.0) * range;
  }
  float ao = 1.0 - occ/16.0; if (!(ao >= 0.0 && ao <= 1.0)) ao = 1.0; // NaN guard
  gl_FragColor = vec4(vec3(ao), 1.0);
}`;

// ---------------------------------------------------------------------------------------------
// Bloom: threshold + 6-level mip chain (down 4-tap, up tent), like Godot's glow levels 1-7
// ---------------------------------------------------------------------------------------------
const BRIGHT_FRAG = /* glsl */`varying vec2 vUv; uniform sampler2D tSrc; uniform float threshold; uniform float knee;
void main(){ vec3 c = texture2D(tSrc, vUv).rgb; if (!(dot(c, vec3(1.0)) >= 0.0 && dot(c, vec3(1.0)) < 1e4)) c = vec3(0.0); c = min(c, vec3(60.0)); float l = max(c.r, max(c.g, c.b));
  float s = clamp(l - threshold + knee, 0.0, 2.0*knee); s = s*s/(4.0*knee+1e-4);
  gl_FragColor = vec4(c * max(s, l - threshold) / max(l, 1e-4), 1.0); }`;
const DOWN_FRAG = /* glsl */`varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 texel;
void main(){ vec3 c = texture2D(tSrc, vUv+texel*vec2(-1,-1)).rgb + texture2D(tSrc, vUv+texel*vec2(1,-1)).rgb
  + texture2D(tSrc, vUv+texel*vec2(-1,1)).rgb + texture2D(tSrc, vUv+texel*vec2(1,1)).rgb; gl_FragColor = vec4(c*0.25, 1.0); }`;
const UP_FRAG = /* glsl */`varying vec2 vUv; uniform sampler2D tLow; uniform sampler2D tHigh; uniform vec2 texel; uniform float w;
void main(){ vec3 c = vec3(0.0);
  c += texture2D(tLow, vUv+texel*vec2(-1,-1)).rgb + texture2D(tLow, vUv+texel*vec2(1,-1)).rgb + texture2D(tLow, vUv+texel*vec2(-1,1)).rgb + texture2D(tLow, vUv+texel*vec2(1,1)).rgb;
  c += 2.0*(texture2D(tLow, vUv+texel*vec2(0,-1)).rgb + texture2D(tLow, vUv+texel*vec2(0,1)).rgb + texture2D(tLow, vUv+texel*vec2(-1,0)).rgb + texture2D(tLow, vUv+texel*vec2(1,0)).rgb);
  c += 4.0*texture2D(tLow, vUv).rgb;
  gl_FragColor = vec4(c/16.0 + texture2D(tHigh, vUv).rgb * w, 1.0); }`;

// ---------------------------------------------------------------------------------------------
// Final pass: composite, exposure, AgX, grade, CA, vignette, grain, dither.
// ---------------------------------------------------------------------------------------------
export const AGX_GLSL = /* glsl */`
vec3 agxContrast(vec3 x){ vec3 x2=x*x, x4=x2*x2; return 15.5*x4*x2 - 40.14*x4*x + 31.96*x4 - 6.868*x2*x + 0.4298*x2 + 0.1191*x - 0.00232; }
vec3 agx(vec3 v){
  const mat3 m = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051, 0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104);
  const float lo = -12.47393, hi = 4.026069;
  v = clamp(log2(max(m*v, vec3(1e-10))), lo, hi); v = (v - lo)/(hi - lo); return agxContrast(v); }
vec3 agxLook(vec3 v, float sat, float punch){
  float l = dot(v, vec3(0.2126, 0.7152, 0.0722));
  v = pow(max(v, 0.0), vec3(punch)); l = dot(v, vec3(0.2126, 0.7152, 0.0722));
  return l + sat*(v - l); }
vec3 agxOut(vec3 v){ // back to linear, then exact sRGB OETF
  const mat3 mi = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438, -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
  v = pow(max(mi*v, 0.0), vec3(2.2));
  return mix(v*12.92, 1.055*pow(v, vec3(1.0/2.4)) - 0.055, step(0.0031308, v)); }
`;
const FINAL_FRAG = /* glsl */`
${NOISE_GLSL}
${AGX_GLSL}
varying vec2 vUv;
uniform sampler2D tScene; uniform sampler2D tVol; uniform sampler2D tAO; uniform sampler2D tBloom; uniform sampler2D tOverlay;
uniform vec2 res; uniform vec2 halfRes; uniform float exposure; uniform float bloomAmt; uniform float aoAmt; uniform float volOn;
uniform float ca; uniform float vignette; uniform float grain; uniform float sat; uniform float punch; uniform float tonemap;
uniform vec3 shadowTint; uniform vec3 highTint; uniform float lift; uniform float seed; uniform float overlayOn;
uniform float desatEdge; uniform vec3 edgeTint; uniform float smear;
vec3 lin(vec2 uv){
  vec3 c = texture2D(tScene, uv).rgb;
  vec2 t = 1.0/halfRes;
  float ao = 0.25*(texture2D(tAO, uv+t*vec2(-0.7,-0.7)).r + texture2D(tAO, uv+t*vec2(0.7,-0.7)).r + texture2D(tAO, uv+t*vec2(-0.7,0.7)).r + texture2D(tAO, uv+t*vec2(0.7,0.7)).r);
  c *= mix(1.0, ao, aoAmt);
  if (volOn > 0.5){ vec4 v = texture2D(tVol, uv); c = c * v.a + v.rgb; }
  if (overlayOn > 0.5){ vec4 o = texture2D(tOverlay, uv); c = c + o.rgb; }
  if (!(dot(c, vec3(1.0)) >= 0.0 && dot(c, vec3(1.0)) < 1e5)) c = vec3(0.0); // NaN/Inf guard: one bad pixel must not poison bloom
  return c;
}
void main(){
  vec2 d = vUv - 0.5; float r2 = dot(d*vec2(res.x/res.y,1.0), d*vec2(res.x/res.y,1.0));
  vec3 c;
  if (ca > 0.0 || smear > 0.0){
    vec2 o = d * (ca * r2 + smear*0.02);
    c = vec3(lin(vUv - o).r, lin(vUv).g, lin(vUv + o).b);
    if (smear > 0.0){ for (int i=1;i<6;i++){ c += lin(vUv - d*smear*0.035*float(i)) * 0.6; } c /= 1.0 + 5.0*0.6; }
  } else c = lin(vUv);
  c += texture2D(tBloom, vUv).rgb * bloomAmt;
  c *= exposure;
  // peripheral desaturation + tint (dream edge)
  float edge = smoothstep(0.15, 0.9, r2);
  float l0 = dot(c, vec3(0.2126,0.7152,0.0722));
  c = mix(c, l0*edgeTint, desatEdge*edge);
  vec3 g;
  if (tonemap > 0.5){
    g = agx(c); g = agxLook(g, sat, punch);
    // split-tone grade in AgX log space: cool shadows, warm highlights, slight black lift
    float l = dot(g, vec3(0.2126,0.7152,0.0722));
    g *= mix(shadowTint, highTint, smoothstep(0.1, 0.75, l));
    g = lift + (1.0-lift)*g;
    g = agxOut(g);
  } else {
    g = clamp(c, 0.0, 1.0); g = mix(g*12.92, 1.055*pow(g, vec3(1.0/2.4)) - 0.055, step(0.0031308, g));
  }
  // natural vignette (cos^4-like)
  float vr = length(d * vec2(1.0, res.y/res.x) * 1.6);
  g *= mix(1.0, pow(clamp(1.0 - vr*vr*0.55, 0.0, 1.0), 1.6), vignette);
  // film grain: luminance weighted (strongest in the mid-darks), monochrome
  float lum = dot(g, vec3(0.299,0.587,0.114));
  float n = (h12(gl_FragCoord.xy + seed*113.0) + h12(gl_FragCoord.xy*1.37 + seed*71.0) - 1.0);
  g += n * grain * (0.35 + 0.65*(1.0 - lum)) * smoothstep(0.0, 0.08, lum + 0.02);
  g += (h12(gl_FragCoord.xy*0.731 + 3.0) - 0.5) / 255.0; // dither
  gl_FragColor = vec4(g, 1.0);
}`;

export const DEFAULT_LOOK = {
  exposure: 1.0, bloomAmt: 0.018, bloomThreshold: 1.0, aoAmt: 0.75, aoRadius: 0.45, ca: 0.0025, vignette: 0.42, grain: 0.03,
  sat: 1.05, punch: 1.04, tonemap: 1, lift: 0.012, shadowTint: [0.96, 1.0, 1.06], highTint: [1.04, 1.0, 0.94], volOn: 1,
  desatEdge: 0, edgeTint: [1, 1, 1], smear: 0,
};

// ---------------------------------------------------------------------------------------------
// Pipeline
// ---------------------------------------------------------------------------------------------
export class Pipeline {
  /** fog: { density, falloff, baseY, noiseAmt, noiseScale, ambient:[r,g,b], key:{light (DirectionalLight with .shadowCam), color, g}, lamps:[{pos, color}], box:[min,max], maxDist } */
  constructor(renderer, scene, camera, w, h, fog = {}, look = {}) {
    Object.assign(this, { renderer, scene, camera, w, h });
    this.look = { ...DEFAULT_LOOK, ...look };
    this.sceneRT = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: look.msaa ?? 4 });
    this.sceneRT.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2);
    this.volRT = hdrRT(hw, hh); this.volTmp = hdrRT(hw, hh); this.volAcc = hdrRT(hw, hh); this.aoRT = hdrRT(hw, hh);
    this.blend = new FullScreen(fsMat(`varying vec2 vUv; uniform sampler2D tA; uniform sampler2D tB; uniform float k; void main(){ gl_FragColor = mix(texture2D(tA, vUv), texture2D(tB, vUv), k); }`, { tA: { value: null }, tB: { value: null }, k: { value: 1 } }));
    this.accum = 8;
    this.overlayRT = null;
    this.fog = { density: 0.06, falloff: 0.0, baseY: 0, noiseAmt: 0.6, noiseScale: 0.9, ambient: [0.02, 0.025, 0.04], lamps: [], maxDist: 30, steps: 48,
      box: [[-1e4, -1e4, -1e4], [1e4, 1e4, 1e4]], ...fog };
    // light-space depth for shadowed in-scatter
    const ks = 2048;
    this.keyRT = new THREE.WebGLRenderTarget(ks, ks); this.keyRT.depthTexture = new THREE.DepthTexture(ks, ks, THREE.UnsignedIntType);
    this.depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
    const lampPos = [], lampCol = []; for (let i = 0; i < 4; i++) { lampPos.push(new THREE.Vector3()); lampCol.push(new THREE.Vector3()); }
    this.vol = new FullScreen(fsMat(VOL_FRAG, {
      tDepth: { value: this.sceneRT.depthTexture }, tKeyShadow: { value: this.keyRT.depthTexture }, keyMatrix: { value: new THREE.Matrix4() }, keyOn: { value: 0 },
      projInv: { value: new THREE.Matrix4() }, camWorld: { value: new THREE.Matrix4() }, camPos: { value: new THREE.Vector3() },
      keyDir: { value: new THREE.Vector3(0, -1, 0) }, keyCol: { value: new THREE.Color() }, keyG: { value: 0.6 },
      lampPos: { value: lampPos }, lampCol: { value: lampCol }, lampCount: { value: 0 }, lampG: { value: 0.25 },
      ambient: { value: new THREE.Vector3() }, density: { value: 0 }, falloff: { value: 0 }, baseY: { value: 0 }, noiseAmt: { value: 0 }, noiseScale: { value: 1 },
      time: { value: 0 }, jit: { value: 0 }, maxDist: { value: 30 }, res: { value: new THREE.Vector2(hw, hh) }, boxMin: { value: new THREE.Vector3() }, boxMax: { value: new THREE.Vector3() },
    }, { STEPS: this.fog.steps }));
    const kernel = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 16; i++) { const v = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd()).normalize(); let s = i / 16; s = 0.1 + 0.9 * s * s; kernel.push(v.multiplyScalar(s * rnd())); }
    this.ao = new FullScreen(fsMat(AO_FRAG, { tDepth: { value: this.sceneRT.depthTexture }, proj: { value: new THREE.Matrix4() }, projInv: { value: new THREE.Matrix4() }, camWorld: { value: new THREE.Matrix4() },
      kernel: { value: kernel }, radius: { value: 0.45 }, res: { value: new THREE.Vector2(w, h) } }));
    // composite to HDR (scene*ao*T + inscatter) for bloom input
    this.comp = new FullScreen(fsMat(`varying vec2 vUv; uniform sampler2D tScene; uniform sampler2D tVol; uniform float volOn; uniform sampler2D tOverlay; uniform float overlayOn;
      void main(){ vec3 c = texture2D(tScene, vUv).rgb; if (volOn>0.5){ vec4 v = texture2D(tVol, vUv); c = c*v.a + v.rgb; } if (overlayOn>0.5) c += texture2D(tOverlay, vUv).rgb; gl_FragColor = vec4(c,1.0); }`,
      { tScene: { value: this.sceneRT.texture }, tVol: { value: this.volRT.texture }, volOn: { value: 1 }, tOverlay: { value: null }, overlayOn: { value: 0 } }));
    this.compRT = hdrRT(hw, hh);
    this.bright = new FullScreen(fsMat(BRIGHT_FRAG, { tSrc: { value: this.compRT.texture }, threshold: { value: 1 }, knee: { value: 0.5 } }));
    this.down = new FullScreen(fsMat(DOWN_FRAG, { tSrc: { value: null }, texel: { value: new THREE.Vector2() } }));
    this.up = new FullScreen(fsMat(UP_FRAG, { tLow: { value: null }, tHigh: { value: null }, texel: { value: new THREE.Vector2() }, w: { value: 1 } }));
    this.mips = []; let mw = hw, mh = hh; for (let i = 0; i < 6; i++) { mw = Math.max(1, mw >> 1); mh = Math.max(1, mh >> 1); this.mips.push(hdrRT(mw, mh)); }
    this.ups = this.mips.map((m) => hdrRT(m.width, m.height)); this.brightRT = hdrRT(hw, hh); this.bloomRT = hdrRT(hw, hh);
    const L = this.look;
    this.final = new FullScreen(fsMat(FINAL_FRAG, {
      tScene: { value: this.sceneRT.texture }, tVol: { value: this.volRT.texture }, tAO: { value: this.aoRT.texture }, tBloom: { value: this.bloomRT.texture }, tOverlay: { value: null },
      res: { value: new THREE.Vector2(w, h) }, halfRes: { value: new THREE.Vector2(hw, hh) }, seed: { value: 1 }, overlayOn: { value: 0 },
      exposure: { value: 1 }, bloomAmt: { value: 0 }, aoAmt: { value: 0 }, volOn: { value: 1 }, ca: { value: 0 }, vignette: { value: 0 }, grain: { value: 0 }, sat: { value: 1 }, punch: { value: 1 },
      tonemap: { value: 1 }, shadowTint: { value: new THREE.Vector3() }, highTint: { value: new THREE.Vector3() }, lift: { value: 0 }, desatEdge: { value: 0 }, edgeTint: { value: new THREE.Vector3(1, 1, 1) }, smear: { value: 0 },
    }));
    this.time = 0;
  }

  /** Optional additive HDR overlay (ghost house, x-ray lines) rendered from its own scene. */
  setOverlay(scene, depthAware = true) {
    this.overlayScene = scene;
    this.overlayRT = new THREE.WebGLRenderTarget(this.w, this.h, { type: THREE.HalfFloatType, samples: 4 });
    this.final.material.uniforms.tOverlay.value = this.overlayRT.texture; this.comp.material.uniforms.tOverlay.value = this.overlayRT.texture;
  }

  renderKeyShadow() {
    const key = this.fog.key; if (!key) return;
    const hidden = []; this.scene.traverse((o) => { if (o.visible && (o.userData.noVolShadow || o.isLight || o.isPoints)) { hidden.push(o); o.visible = false; } });
    const bg = this.scene.background; this.scene.background = null; this.scene.overrideMaterial = this.depthOnly;
    this.renderer.setRenderTarget(this.keyRT); this.renderer.clear(); this.renderer.render(this.scene, key.cam);
    this.scene.overrideMaterial = null; this.scene.background = bg; hidden.forEach((o) => (o.visible = true));
    key.cam.updateMatrixWorld();
    this.vol.material.uniforms.keyMatrix.value.multiplyMatrices(key.cam.projectionMatrix, key.cam.matrixWorldInverse);
  }

  render(target = null, viewport = null) {
    const r = this.renderer, cam = this.camera, F = this.fog, L = this.look;
    cam.updateMatrixWorld(); this.scene.updateMatrixWorld();
    this.renderKeyShadow();
    r.setRenderTarget(this.sceneRT); r.clear(); r.render(this.scene, cam);
    if (this.overlayScene) { r.setRenderTarget(this.overlayRT); r.setClearColor(0x000000, 0); r.clear(); r.render(this.overlayScene, cam); r.setClearColor(0x000000, 1); }
    // AO
    const au = this.ao.material.uniforms; au.proj.value.copy(cam.projectionMatrix); au.projInv.value.copy(cam.projectionMatrixInverse); au.radius.value = L.aoRadius;
    if (L.aoAmt > 0) this.ao.render(r, this.aoRT); else { r.setRenderTarget(this.aoRT); r.setClearColor(0xffffff, 1); r.clear(); r.setClearColor(0x000000, 1); }
    // volumetrics
    const vu = this.vol.material.uniforms;
    vu.projInv.value.copy(cam.projectionMatrixInverse); vu.camWorld.value.copy(cam.matrixWorld); vu.camPos.value.setFromMatrixPosition(cam.matrixWorld);
    vu.density.value = F.density; vu.falloff.value = F.falloff; vu.baseY.value = F.baseY; vu.noiseAmt.value = F.noiseAmt; vu.noiseScale.value = F.noiseScale;
    vu.ambient.value.set(...F.ambient); vu.time.value = this.time; vu.maxDist.value = F.maxDist; vu.boxMin.value.set(...F.box[0]); vu.boxMax.value.set(...F.box[1]);
    vu.keyOn.value = F.key ? 1 : 0;
    if (F.key) { vu.keyDir.value.copy(F.key.dir).normalize(); vu.keyCol.value.set(F.key.color[0], F.key.color[1], F.key.color[2]); vu.keyG.value = F.key.g ?? 0.6; }
    vu.lampCount.value = F.lamps.length; F.lamps.forEach((l, i) => { vu.lampPos.value[i].copy(l.pos); vu.lampCol.value[i].set(...l.color); });
    vu.lampG.value = F.lampG ?? 0.25;
    // Several jittered marches averaged: a still-image stand-in for the temporal reprojection the game uses.
    if (L.volOn) for (let i = 0; i < this.accum; i++) {
      vu.jit.value = i; this.vol.render(r, this.volTmp);
      const b = this.blend.material.uniforms; b.tA.value = this.volRT.texture; b.tB.value = this.volTmp.texture; b.k.value = 1 / (i + 1);
      this.blend.render(r, this.volAcc); [this.volRT, this.volAcc] = [this.volAcc, this.volRT];
    }
    this.final.material.uniforms.tVol.value = this.volRT.texture; this.comp.material.uniforms.tVol.value = this.volRT.texture;
    // composite (half res) -> bloom chain
    this.comp.material.uniforms.volOn.value = L.volOn; this.comp.material.uniforms.overlayOn.value = this.overlayScene ? 1 : 0;
    this.comp.render(r, this.compRT);
    this.bright.material.uniforms.threshold.value = L.bloomThreshold; this.bright.render(r, this.brightRT);
    let src = this.brightRT;
    for (const m of this.mips) { const u = this.down.material.uniforms; u.tSrc.value = src.texture; u.texel.value.set(1 / src.width, 1 / src.height); this.down.render(r, m); src = m; }
    let low = this.mips[this.mips.length - 1];
    for (let i = this.mips.length - 2; i >= -1; i--) {
      const high = i >= 0 ? this.mips[i] : this.brightRT, out = i >= 0 ? this.ups[i] : this.bloomRT, u = this.up.material.uniforms;
      u.tLow.value = low.texture; u.tHigh.value = high.texture; u.texel.value.set(1 / low.width, 1 / low.height); u.w.value = 1.0;
      this.up.render(r, out); low = out;
    }
    // final
    const fu = this.final.material.uniforms;
    for (const k of ['exposure', 'bloomAmt', 'aoAmt', 'volOn', 'ca', 'vignette', 'grain', 'sat', 'punch', 'tonemap', 'lift', 'desatEdge', 'smear']) fu[k].value = L[k];
    fu.shadowTint.value.set(...L.shadowTint); fu.highTint.value.set(...L.highTint); fu.edgeTint.value.set(...L.edgeTint);
    fu.overlayOn.value = this.overlayScene ? 1 : 0; fu.seed.value = this.time;
    r.setRenderTarget(target);
    if (viewport) { r.setViewport(...viewport); r.setScissor(...viewport); r.setScissorTest(true); }
    r.render(this.final.scene, this.final.cam);
    if (viewport) { r.setScissorTest(false); r.setViewport(0, 0, r.domElement.width / r.getPixelRatio(), r.domElement.height / r.getPixelRatio()); }
  }
}

export function makeRenderer(w = innerWidth, h = innerHeight) {
  const r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(w, h); r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.autoClear = false;
  document.body.appendChild(r.domElement); return r;
}

/** A shadow-casting key light (moon / street light) plus the orthographic camera the fog uses for its shadow lookups. */
export function keyLight(scene, { dir, color = 0xb8c8ff, intensity = 3, size = 6, target = new THREE.Vector3(), mapSize = 2048, dist = 14 }) {
  const d = new THREE.Vector3(...dir).normalize();
  const l = new THREE.DirectionalLight(color, intensity); l.position.copy(target).addScaledVector(d, -dist); l.target.position.copy(target);
  l.castShadow = true; l.shadow.mapSize.set(mapSize, mapSize); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02;
  Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: dist * 2 }); l.shadow.camera.updateProjectionMatrix();
  scene.add(l, l.target);
  const cam = new THREE.OrthographicCamera(-size, size, size, -size, 0.5, dist * 2); cam.position.copy(l.position); cam.lookAt(target); cam.updateMatrixWorld();
  return { light: l, cam, dir: d };
}

// ---------------------------------------------------------------------------------------------
// Procedural textures (canvas). Original motifs only.
// ---------------------------------------------------------------------------------------------
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909), (s ^= s >>> 16) >>> 0) / 4294967296); }
export function canvasTex(size, draw, { srgb = true, repeat = [1, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  t.anisotropy = 8; t.needsUpdate = true; return t;
}
function blotches(g, S, r, n, col, alpha, rad) { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, rr = rad * (0.3 + r());
  const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, col.replace('A', alpha * r())); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } }

/** Faded lake-house wallpaper: stripes and a small reed-and-moth sprig motif. */
export function wallpaperTex(seed = 3, base = '#7d8770', ink = '#5d6a55', repeat = [3, 1.3]) {
  return canvasTex(512, (g, S) => {
    const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, S, S);
    for (let x = 0; x < S; x += 64) { g.fillStyle = 'rgba(255,250,225,0.07)'; g.fillRect(x, 0, 22, S); g.fillStyle = 'rgba(40,40,30,0.08)'; g.fillRect(x + 30, 0, 3, S); }
    g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 2;
    for (let yy = 0; yy < S; yy += 128) for (let xx = 0; xx < S; xx += 128) {
      const ox = xx + ((yy / 128) % 2) * 64 + 32, oy = yy + 40;
      g.beginPath(); g.moveTo(ox, oy + 50); g.quadraticCurveTo(ox - 6, oy + 20, ox + 2, oy - 10); g.stroke();
      for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(ox + (k % 2 ? 9 : -9), oy + 10 + k * 12, 9, 3.5, (k % 2 ? -0.6 : 0.6), 0, 7); g.fill(); }
      g.beginPath(); g.ellipse(ox + 2, oy - 14, 3, 7, 0, 0, 7); g.fill();
    }
    blotches(g, S, r, 40, 'rgba(60,55,30,A)', 0.12, 60); blotches(g, S, r, 30, 'rgba(255,245,210,A)', 0.06, 50);
  }, { repeat });
}
export function floorTex(seed = 5, repeat = [2, 2]) {
  return canvasTex(1024, (g, S) => {
    const r = rng(seed), n = 8, w = S / n;
    for (let i = 0; i < n; i++) { let y = -r() * 400;
      while (y < S) { const len = 300 + r() * 500, v = 0.75 + r() * 0.35;
        g.fillStyle = `rgb(${92 * v | 0},${62 * v | 0},${42 * v | 0})`; g.fillRect(i * w, y, w, len);
        for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(${30 + r() * 30},${18 + r() * 15},10,${0.12 + r() * 0.2})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const gx = i * w + r() * w;
          g.moveTo(gx, y); g.bezierCurveTo(gx + r() * 10 - 5, y + len * 0.3, gx + r() * 10 - 5, y + len * 0.6, gx + r() * 8 - 4, y + len); g.stroke(); }
        g.fillStyle = 'rgba(15,8,4,0.85)'; g.fillRect(i * w, y, w, 3); y += len; }
      g.fillStyle = 'rgba(15,8,4,0.9)'; g.fillRect(i * w, 0, 3, S); }
    blotches(g, S, r, 60, 'rgba(20,12,6,A)', 0.25, 90);
  }, { repeat });
}
export function floorRough(seed = 5, repeat = [2, 2]) {
  return canvasTex(512, (g, S) => { const r = rng(seed); g.fillStyle = '#6a6a6a'; g.fillRect(0, 0, S, S);
    blotches(g, S, r, 80, 'rgba(20,20,20,A)', 0.5, 70); blotches(g, S, r, 50, 'rgba(230,230,230,A)', 0.35, 50);
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(i * S / 8, 0, 2, S); } }, { srgb: false, repeat });
}
export function fabricTex(base = '#c9c2b0', line = 'rgba(80,70,55,0.25)', seed = 9, step = 48, repeat = [2, 2]) {
  return canvasTex(512, (g, S) => { const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},0.04)`; g.fillRect(r() * S, r() * S, 2, 2); }
    g.strokeStyle = line; g.lineWidth = 2; for (let x = 0; x < S; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, S); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(S, x); g.stroke(); }
    blotches(g, S, r, 20, 'rgba(90,80,60,A)', 0.12, 80); }, { repeat });
}
export function rugTex(seed = 4) {
  return canvasTex(512, (g, S) => { const r = rng(seed); g.fillStyle = '#5a1f1c'; g.fillRect(0, 0, S, S);
    g.strokeStyle = '#c9a66b'; g.lineWidth = 6; g.strokeRect(24, 24, S - 48, S - 48); g.strokeStyle = '#1f2b3a'; g.lineWidth = 14; g.strokeRect(46, 46, S - 92, S - 92);
    g.fillStyle = '#a7834e'; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const x = 100 + i * 52, y = 100 + j * 52; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-9, -9, 18, 18); g.restore(); }
    g.fillStyle = '#2b3c52'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(126 + i * 52, 126 + j * 52, 6, 0, 7); g.fill(); }
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(r() * S, r() * S, 2, 3); }
    blotches(g, S, r, 25, 'rgba(10,5,5,A)', 0.3, 90); }, { repeat: [1, 1] });
}
export function woodTex(seed = 2, base = [58, 36, 24], repeat = [1, 1]) {
  return canvasTex(512, (g, S) => { const r = rng(seed); g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, S, S);
    for (let k = 0; k < 120; k++) { g.strokeStyle = `rgba(${10 + r() * 20},${6 + r() * 10},4,${0.1 + r() * 0.25})`; g.lineWidth = 1 + r() * 3; const x = r() * S; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 20 - 10, S * 0.3, x + r() * 20 - 10, S * 0.7, x + r() * 16 - 8, S); g.stroke(); }
    blotches(g, S, r, 30, 'rgba(255,220,170,A)', 0.06, 60); }, { repeat });
}

// ---------------------------------------------------------------------------------------------
// The reference room: a dreamer's bedroom in a Lowmere house at night.
// Origin at floor centre. x: -2.6..2.6, z: -2.4..2.4, ceiling 2.7. Window in the back wall (z=-2.4).
// ---------------------------------------------------------------------------------------------
export function buildBedroom(scene, opt = {}) {
  const W = 5.2, D = 4.8, H = 2.7, x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2;
  const out = { meshes: [], wallMats: [], dims: { x0, x1, z0, z1, H } };
  const add = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; scene.add(m); out.meshes.push(m); return m; };
  const box = (w, h, d, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.y = ry; return add(m); };
  const wallMat = (opt.wallMat) || new THREE.MeshStandardMaterial({ map: wallpaperTex(3), roughness: 0.92 });
  out.wallMat = wallMat;
  const plasterMat = new THREE.MeshStandardMaterial({ color: 0xb9b3a4, roughness: 0.95 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd8d0bc, roughness: 0.55 });
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex(5), roughnessMap: floorRough(5), roughness: 0.75, metalness: 0 });
  // floor & ceiling
  const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(W, D, opt.subdiv ? 40 : 1, opt.subdiv ? 40 : 1), floorMat), false); floor.rotation.x = -Math.PI / 2;
  const ceil = add(new THREE.Mesh(new THREE.PlaneGeometry(W, D, opt.subdiv ? 40 : 1, opt.subdiv ? 40 : 1), plasterMat), true); box(W + 0.4, 0.1, D + 0.4, plasterMat, 0, H + 0.06, 0); ceil.rotation.x = Math.PI / 2; ceil.position.y = H;
  // walls (back wall has the window opening). Walls are thin boxes so the key light can't leak.
  const t = 0.12, wx0 = 0.15, wx1 = 1.45, wy0 = 0.95, wy1 = 2.25;
  const wall = (w, h, x, y, z, ry, sub = false) => { const geo = sub ? new THREE.PlaneGeometry(w, h, 160, 90) : (opt.subdiv ? new THREE.BoxGeometry(w, h, t, Math.ceil(w * 8), Math.ceil(h * 8), 1) : new THREE.BoxGeometry(w, h, t)); const m = new THREE.Mesh(geo, wallMat); m.position.set(x, y, z); m.rotation.y = ry; out.wallMats.push(m); return add(m); };
  wall(wx0 - x0, H, (x0 + wx0) / 2, H / 2, z0 - t / 2, 0);
  wall(x1 - wx1, H, (wx1 + x1) / 2, H / 2, z0 - t / 2, 0);
  wall(wx1 - wx0, wy0, (wx0 + wx1) / 2, wy0 / 2, z0 - t / 2, 0);
  wall(wx1 - wx0, H - wy1, (wx0 + wx1) / 2, (wy1 + H) / 2, z0 - t / 2, 0);
  out.leftWall = wall(D, H, x0 - t / 2, H / 2, 0, Math.PI / 2);
  out.rightWall = wall(D, H, x1 + t / 2, H / 2, 0, Math.PI / 2);
  wall(W, H, 0, H / 2, z1 + t / 2, 0);
  // skirting + cornice
  for (const [w, x, z, ry] of [[W, 0, z0 + 0.012, 0], [D, x0 + 0.012, 0, Math.PI / 2], [D, x1 - 0.012, 0, Math.PI / 2]]) { box(w, 0.14, 0.025, trimMat, x, 0.07, z, ry); box(w, 0.06, 0.05, trimMat, x, H - 0.03, z, ry); }
  // window frame + mullions + sill
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xcfc6b0, roughness: 0.6 });
  const wcx = (wx0 + wx1) / 2, wcy = (wy0 + wy1) / 2, ww = wx1 - wx0, wh = wy1 - wy0;
  box(ww + 0.12, 0.07, 0.2, frameMat, wcx, wy0 - 0.01, z0 + 0.02); box(ww + 0.12, 0.06, 0.14, frameMat, wcx, wy1 + 0.02, z0 - 0.04);
  box(0.06, wh, 0.14, frameMat, wx0 - 0.02, wcy, z0 - 0.04); box(0.06, wh, 0.14, frameMat, wx1 + 0.02, wcy, z0 - 0.04);
  box(0.045, wh, 0.06, frameMat, wcx, wcy, z0 - 0.06); box(ww, 0.045, 0.06, frameMat, wcx, wcy + 0.12, z0 - 0.06);
  box(ww, 0.03, 0.05, frameMat, wcx, wcy - 0.25, z0 - 0.06); box(ww, 0.03, 0.05, frameMat, wcx, wcy + 0.45, z0 - 0.06);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshStandardMaterial({ color: 0x223040, roughness: 0.05, metalness: 0.0, transparent: true, opacity: 0.12, depthWrite: false }));
  glass.position.set(wcx, wcy, z0 - 0.07); glass.userData.noVolShadow = true; scene.add(glass);
  out.window = { x0: wx0, x1: wx1, y0: wy0, y1: wy1, z: z0 };
  // curtains: heavy cloth, gathered, half drawn
  const curtainMat = new THREE.MeshStandardMaterial({ map: fabricTex('#4a3a4e', 'rgba(20,10,25,0.25)', 11, 64, [1, 2]), roughness: 0.95, side: THREE.DoubleSide });
  const curtain = (xa, w, folds, skew) => { const g = new THREE.PlaneGeometry(w, 2.25, 60, 40); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), v = (y + 1.125) / 2.25; p.setZ(i, 0.05 * Math.sin((x / w) * folds * Math.PI * 2 + v * 0.8) + 0.03 * Math.sin(x * 23.0)); p.setX(i, x + skew * (1 - v) * (1 - v)); }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, curtainMat); m.position.set(xa, 1.38, z0 + 0.12); return add(m); };
  curtain(wx0 - 0.08, 0.55, 3.0, 0.12); curtain(wx1 + 0.12, 0.42, 2.5, -0.06);
  box(ww + 1.3, 0.03, 0.03, new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.4, metalness: 0.6 }), wcx, 2.5, z0 + 0.12);
  // bed: frame, mattress, pillow, draped blanket over a sleeper
  const bx = -1.2, bz0 = z0 + 0.05, bl = 2.05, bw = 1.45;
  const darkWood = new THREE.MeshStandardMaterial({ map: woodTex(2), roughness: 0.55 });
  box(bw + 0.1, 1.05, 0.06, darkWood, bx, 0.525, bz0 + 0.03);
  box(bw + 0.1, 0.55, 0.05, darkWood, bx, 0.275, bz0 + bl + 0.02);
  box(bw + 0.06, 0.28, bl, darkWood, bx, 0.26, bz0 + bl / 2);
  box(bw, 0.18, bl - 0.06, new THREE.MeshStandardMaterial({ color: 0xd8d3c6, roughness: 0.9 }), bx, 0.49, bz0 + bl / 2);
  const pillowG = new THREE.SphereGeometry(0.5, 32, 16); pillowG.scale(1.1, 0.22, 0.5);
  const pil = new THREE.Mesh(pillowG, new THREE.MeshStandardMaterial({ color: 0xe6e1d6, roughness: 0.85 })); pil.position.set(bx, 0.64, bz0 + 0.33); add(pil);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), new THREE.MeshStandardMaterial({ color: 0x2a1b14, roughness: 0.8 })); hair.position.set(bx - 0.1, 0.74, bz0 + 0.42); hair.scale.set(1, 0.85, 1.1); add(hair);
  const blanketMat = new THREE.MeshStandardMaterial({ map: fabricTex('#9aa3b0', 'rgba(40,50,70,0.35)', 12, 42, [2, 2]), roughness: 0.92, side: THREE.DoubleSide });
  { const bwid = bw + 0.5, blen = bl - 0.38, g = new THREE.PlaneGeometry(bwid, blen, 90, 90); g.rotateX(-Math.PI / 2); const p = g.attributes.position; const top = 0.6;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const zz = z + blen / 2; // 0 at head end
      const ax = Math.abs(x), inside = ax < bw / 2;
      const body = 0.16 * Math.exp(-Math.pow((x + 0.12) / 0.3, 2)) * (zz < 1.3 ? 1 : Math.exp(-Math.pow((zz - 1.3) / 0.35, 2))) + 0.07 * Math.exp(-Math.pow((x + 0.12) / 0.22, 2) - Math.pow((zz - 0.25) / 0.25, 2))
        + 0.05 * Math.exp(-Math.pow((x - 0.2) / 0.12, 2) - Math.pow((zz - 1.55) / 0.2, 2));
      const wr = 0.01 * Math.sin(x * 17 + zz * 5) + 0.008 * Math.sin(zz * 21 - x * 7);
      let y = top + body + wr; let nx = x;
      if (!inside) { const over = ax - bw / 2; y = top - over * 1.6 + 0.02 * Math.sin(zz * 9); nx = Math.sign(x) * (bw / 2 + 0.03 + over * 0.15); }
      p.setXYZ(i, nx, y, z); }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, blanketMat); m.position.set(bx, 0, bz0 + 0.38 + blen / 2); add(m); out.blanket = m; }
  out.bed = { x: bx, z0: bz0, len: bl, w: bw };
  // bedside table + lamp
  const tx = x0 + 0.35, tz = z0 + 0.35;
  box(0.5, 0.6, 0.45, darkWood, tx, 0.3, tz); box(0.54, 0.03, 0.49, darkWood, tx, 0.615, tz);
  const brass = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.35, metalness: 0.9 });
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.32, 24), brass); lb.position.set(tx, 0.79, tz); add(lb);
  const shadeMat = new THREE.MeshStandardMaterial({ color: 0xe0c9a0, emissive: new THREE.Color(1.0, 0.62, 0.3), emissiveIntensity: 1.6, roughness: 0.9, side: THREE.DoubleSide });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.2, 32, 1, true), shadeMat); shade.position.set(tx, 1.03, tz); add(shade, false, false); shade.userData.noVolShadow = true;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(14, 8, 3.5) })); bulb.position.set(tx, 0.98, tz); scene.add(bulb); bulb.userData.noVolShadow = true;
  const lamp = new THREE.PointLight(0xffa860, opt.lampIntensity ?? 1.6, 0, 2); lamp.position.set(tx, 0.97, tz); lamp.castShadow = true; lamp.shadow.mapSize.set(512, 512); lamp.shadow.bias = -0.004; lamp.shadow.normalBias = 0.04; lamp.shadow.radius = 3; scene.add(lamp);
  out.lamp = { light: lamp, pos: lamp.position.clone(), shade, bulb };
  // wardrobe on the right wall, door ajar onto black
  const wardMat = new THREE.MeshStandardMaterial({ map: woodTex(7, [48, 32, 22]), roughness: 0.6 });
  const wdx = x1 - 0.32, wdz = opt.wardZ ?? -1.55;
  box(0.62, 2.2, 1.25, wardMat, wdx, 1.1, wdz); box(0.66, 0.08, 1.31, wardMat, wdx, 2.24, wdz);
  const inner = new THREE.MeshStandardMaterial({ color: 0x050403, roughness: 1 });
  box(0.02, 1.9, 1.1, inner, wdx - 0.315, 1.1, wdz);
  const door = box(0.035, 1.95, 0.6, wardMat, wdx - 0.34, 1.1, wdz + 0.28 + 0.3 * 0, 0); door.geometry.translate(0, 0, 0.3); door.position.set(wdx - 0.33, 1.1, wdz - 0.0); door.rotation.y = -0.42;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), brass); knob.position.set(wdx - 0.345, 1.1, wdz - 0.55); add(knob);
  out.wardrobe = { x: wdx, z: wdz };
  // chair with a draped cardigan by the window
  const cx = 0.75, cz = -1.75;
  box(0.45, 0.04, 0.45, darkWood, cx, 0.46, cz, -0.5);
  for (const [dx, dz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) { const v = new THREE.Vector3(dx, 0, dz).applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.5); box(0.04, 0.46, 0.04, darkWood, cx + v.x, 0.23, cz + v.z); }
  { const v = new THREE.Vector3(0, 0, -0.21).applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.5); box(0.45, 0.5, 0.04, darkWood, cx + v.x, 0.73, cz + v.z, -0.5); }
  // rug
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.3), new THREE.MeshStandardMaterial({ map: rugTex(), roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.35, 0.006, 0.95); add(rug, false);
  // picture frames on the left wall
  const frameW = new THREE.MeshStandardMaterial({ color: 0x3b2a1c, roughness: 0.5 });
  const pic = (y, z, w, h, seed) => { box(0.03, h, w, frameW, x0 + 0.02, y, z);
    const tex = canvasTex(256, (g, S) => { const r = rng(seed); const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#3d4a52'); gr.addColorStop(0.6, '#6d7366'); gr.addColorStop(1, '#2a2a24'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
      g.fillStyle = 'rgba(20,24,22,0.9)'; g.beginPath(); g.moveTo(0, S * 0.7); for (let x = 0; x <= S; x += 8) g.lineTo(x, S * 0.62 + Math.sin(x * 0.05 + seed) * 10 + r() * 6); g.lineTo(S, S); g.lineTo(0, S); g.fill();
      g.fillStyle = 'rgba(230,225,200,0.6)'; g.beginPath(); g.arc(S * 0.7, S * 0.25, 12, 0, 7); g.fill(); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, h - 0.06), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 })); m.rotation.y = Math.PI / 2; m.position.set(x0 + 0.04, y, z); add(m, false); };
  pic(1.55, -1.45, 0.42, 0.52, 1); pic(1.62, -0.85, 0.3, 0.36, 2);
  // outside: night sky card, moon, bare branches (they print into the beams)
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.012, 0.02, 0.045) })); sky.position.set(0, 4, z0 - 14); scene.add(sky); sky.userData.noVolShadow = true;
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.55, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 6.5, 7.5) })); moon.userData.noVolShadow = true; scene.add(moon); out.moonDisc = moon;
  const branchMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 1 }); const br = rng(21);
  const branch = (p, dir, len, rad, depth) => { const e = p.clone().addScaledVector(dir, len); const c = new THREE.CatmullRomCurve3([p, p.clone().lerp(e, 0.5).add(new THREE.Vector3((br() - 0.5) * 0.15, (br() - 0.5) * 0.15, 0)), e]);
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 6, rad, 5), branchMat); m.castShadow = true; scene.add(m);
    if (depth > 0) for (let k = 0; k < 2 + (br() > 0.5); k++) { const nd = dir.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), (br() - 0.5) * 1.6).add(new THREE.Vector3(0, 0, (br() - 0.5) * 0.3)).normalize(); branch(e, nd, len * (0.55 + br() * 0.2), rad * 0.62, depth - 1); } };
  out.branchOrigin = new THREE.Vector3(3.3, 0.9, z0 - 1.3); branch(out.branchOrigin, new THREE.Vector3(-0.45, 1, 0).normalize(), 1.3, 0.07, 4);
  out.ceilLamp = null;
  return out;
}

/** Dust motes that only live inside a light beam: positions sampled so they fall inside the window's light prism. */
export function beamDust(scene, room, keyDir, n = 500, seed = 4) {
  const r = rng(seed), pos = [], w = room.window, d = keyDir.clone().normalize();
  for (let i = 0; i < n * 6 && pos.length < n * 3; i++) {
    const x = (r() - 0.5) * 5, y = r() * 2.6, z = (r() - 0.5) * 4.6;
    const t = (w.z - z) / d.z; const hx = x + d.x * t, hy = y + d.y * t;   // walk back along the light to the window plane
    if (t < 0 && hx > w.x0 && hx < w.x1 && hy > w.y0 && hy < w.y1) pos.push(x, y, z);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color: new THREE.Color(1.1, 1.2, 1.45), size: 0.007, sizeAttenuation: true, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending });
  const p = new THREE.Points(g, m); p.userData.noVolShadow = true; scene.add(p); return p;
}

/** Standard bedroom lighting setup used by several scenes. Returns fog config for the Pipeline. */
export function bedroomLights(scene, room, { moonColor = [0.62, 0.72, 1.0], moonIntensity = 4.2, fogDensity = 0.11, fogKey, dir: opt_dir } = {}) {
  const dir = opt_dir || [-0.72, -0.46, 0.52];
  const key = keyLight(scene, { dir, color: new THREE.Color(...moonColor), intensity: moonIntensity, size: 7, target: new THREE.Vector3(0.2, 0.6, -0.2), dist: 9 });
  room.moonDisc.position.copy(new THREE.Vector3(...dir).normalize().multiplyScalar(-15.5)).add(new THREE.Vector3(0.7, 0.9, 0)); room.moonDisc.lookAt(0, 1.5, 0);
  scene.add(new THREE.HemisphereLight(0x2a3a58, 0x120c09, 0.45));
  // fake bounce: the moon pool on the floor lifts the room a little (Godot: a low-energy OmniLight with no shadow, or SDFGI/lightmap)
  const b = new THREE.PointLight(0x7f8fb8, 0.55, 0, 2); b.position.set(-0.4, 0.25, 0.0); scene.add(b);
  const fog = { density: fogDensity, falloff: 0.25, baseY: 0, noiseAmt: 0.75, noiseScale: 1.4, ambient: [0.03, 0.04, 0.07], maxDist: 12,
    key: { cam: key.cam, dir: key.dir, color: moonColor.map((c) => c * moonIntensity * (fogKey ?? 9)), g: 0.4 },
    lamps: [{ pos: room.lamp.pos, color: [0.9, 0.5, 0.2] }], lampG: 0.2,
    box: [[room.dims.x0, 0, room.dims.z0 - 0.15], [room.dims.x1, room.dims.H, room.dims.z1]] };
  return { key, fog };
}

export function done() { requestAnimationFrame(() => { window.__done = true; }); }
