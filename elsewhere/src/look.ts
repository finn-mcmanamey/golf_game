// Lighting and atmosphere: steps 1–4 of the visual research report. Values marked [G] are first guesses to tune.
// Drawing only: everything here reads game state and never writes it.
import * as THREE from 'three';
import {CSM} from 'three/addons/csm/CSM.js';
import {EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, BrightnessContrastEffect, HueSaturationEffect, VignetteEffect, SMAAEffect} from 'postprocessing';
import {N8AOPostPass} from 'n8ao';
import {shadowSettings} from './phases/ph009-shadows';
import {LightPool} from './art/lightpool';
import {SkyEnv} from './art/skyenv';
import {SHADOW_LAYER} from './art/batch';

// --- sky-tinted height fog -------------------------------------------------------------------------------
/** One shared object: every fogged material and the sky dome hold a reference, so world.ts tints them all at once. */
export const heightFog = {sunDir: new THREE.Vector3(0, 1, 0), glow: new THREE.Color(0, 0, 0), falloff: 0.03, baseY: 0}; // [G]

export const FOG_STRUCT = 'struct HeightFog { vec3 sunDir; vec3 glow; float falloff; float baseY; }; uniform HeightFog heightFog;';
/** Fog colour plus a forward glow toward the sun. Shared with the sky so the horizon and distant hills match. */
export const FOG_TINT = 'fogColor + heightFog.glow * pow(max(dot(fogDir, heightFog.sunDir), 0.0), 8.0)';

// Replace three's fog chunks once, globally, so every built-in material gets height fog without its own patch.
// The view ray is passed instead of view depth; its world-space direction drives the height integral and the sun lobe.
Object.assign(THREE.ShaderChunk, {
  fog_pars_vertex: '#ifdef USE_FOG\nvarying vec3 vFogRay;\n#endif',
  fog_vertex: '#ifdef USE_FOG\nvFogRay = mvPosition.xyz * mat3(viewMatrix);\n#endif', // camera-to-point, in world axes
  fog_pars_fragment: `#ifdef USE_FOG\nuniform vec3 fogColor; uniform float fogDensity; varying vec3 vFogRay; ${FOG_STRUCT}\n#endif`,
  fog_fragment: `#ifdef USE_FOG
    float fogDist = length(vFogRay); vec3 fogDir = vFogRay / max(fogDist, 1e-4);
    // optical depth of density·exp(-falloff·(y-baseY)) along the ray, integrated analytically
    float fogDy = clamp(heightFog.falloff * fogDir.y * fogDist, -30.0, 30.0);
    float fogSpread = abs(fogDy) < 1e-3 ? 1.0 : (1.0 - exp(-fogDy)) / fogDy;
    float fogDepth = fogDensity * fogDist * exp(-heightFog.falloff * (cameraPosition.y - heightFog.baseY)) * fogSpread;
    gl_FragColor.rgb = mix(gl_FragColor.rgb, ${FOG_TINT}, 1.0 - exp(-fogDepth));
  #endif`,
});
// Built-in materials clone their uniforms, but a plain-object value is copied by reference, so all share heightFog.
for (const lib of Object.values(THREE.ShaderLib)) if ('fogColor' in lib.uniforms) lib.uniforms.heightFog = {value: heightFog};

// --- baked ambient occlusion ------------------------------------------------------------------------------
/**
 * Sky visibility per vertex of a square height grid: 8 directions, horizon angle sampled at 1, 3 and 8 cells.
 * Computed once at build time, so valleys and the foot of slopes darken for free.
 */
export function bakeGridAo(pos: THREE.BufferAttribute, segments: number, strength = 0.55): Float32Array { // [G] strength
  const n = segments + 1, cell = Math.abs(pos.getX(1) - pos.getX(0)), ao = new Float32Array(n * n);
  const y = (i: number, j: number) => pos.getY(Math.min(n - 1, Math.max(0, j)) * n + Math.min(n - 1, Math.max(0, i)));
  const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]] as const;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const h = y(i, j);
    let occ = 0;
    for (const [di, dj] of dirs) {
      let tan = 0;
      for (const r of [1, 3, 8]) tan = Math.max(tan, (y(i + di * r, j + dj * r) - h) / (r * cell * Math.hypot(di, dj)));
      occ += tan / Math.hypot(1, tan); // sine of the horizon angle
    }
    ao[j * n + i] = 1 - strength * occ / dirs.length;
  }
  return ao;
}

// --- renderer, shadows, environment and post -----------------------------------------------------------
interface Lit { scene: THREE.Scene; sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; skyMaterial: THREE.ShaderMaterial }

/** Owns the frame: CSM sun shadows, a sky-only environment map, N8AO, and one merged AgX/bloom/vignette pass. */
export class Look {
  private readonly csm: CSM;
  private readonly composer: EffectComposer;
  private readonly grade: EffectPass; private readonly smaa: EffectPass;
  private readonly ao: N8AOPostPass;
  private readonly pmrem: THREE.PMREMGenerator;
  private readonly setUp = new WeakSet<THREE.Material>();
  private readonly env: SkyEnv;
  private readonly pool: LightPool; private readonly points: THREE.PointLight[] = []; private readonly camPos = new THREE.Vector3(); private readonly sphere = new THREE.Sphere();
  private q = -1; private exposure = 1;

  constructor(private readonly renderer: THREE.WebGLRenderer, private readonly world: Lit, private readonly camera: THREE.PerspectiveCamera) {
    renderer.toneMapping = THREE.NoToneMapping; // tone mapped once, in post
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; // soft since r182
    this.csm = new CSM({camera, parent: world.scene, cascades: 3, maxFar: 240, mode: 'practical', lightMargin: 100, shadowBias: -0.0002, shadowMapSize: 2048}); // [G]
    this.csm.fade = true; this.csm.updateFrustums();
    // Fixed cascade count: changing it would recompile every material mid-play (QG-07). Quality moves reach and resolution.
    for (const l of this.csm.lights) { l.shadow.normalBias = 0.02; l.shadow.camera.layers.enable(SHADOW_LAYER); } // see art/batch.ts
    this.pool = new LightPool(world.scene);
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.env = new SkyEnv(renderer, world.skyMaterial, this.pmrem);
    const {width: w, height: h} = renderer.getDrawingBufferSize(new THREE.Vector2());
    this.composer = new EffectComposer(renderer, {frameBufferType: THREE.HalfFloatType}); // 8-bit buffers band in the dark
    this.ao = new N8AOPostPass(world.scene, camera, w, h);
    // n8ao sees transparent windows and water and turns on its transparency mode, which renders the whole scene
    // twice more every frame (shadow maps included). The AO difference behind glass isn't worth a third of the frame.
    this.ao.autoDetectTransparency = false; this.ao.configuration.transparencyAware = false;
    Object.assign(this.ao.configuration, {aoRadius: 1.5, distanceFalloff: 0.75, intensity: 2.5, halfRes: true}); // [G]
    // always half resolution: n8ao upsamples with depth, so it looks nearly the same at a quarter of the cost,
    // and switching it at runtime reallocated its buffers (a visible hitch)
    this.composer.addPass(new RenderPass(world.scene, camera));
    this.composer.addPass(this.ao);
    this.composer.addPass(this.grade = new EffectPass(camera,
      new BloomEffect({luminanceThreshold: 1, intensity: 0.15, mipmapBlur: true}), // [G] lamps and glints only
      new ToneMappingEffect({mode: ToneMappingMode.AGX}),
      // AgX is neutral but flat; a light lift stands in for the per-world LUT (report step 6) [G]
      new BrightnessContrastEffect({contrast: 0.1}), new HueSaturationEffect({saturation: 0.15}),
      new VignetteEffect({offset: 0.3, darkness: 0.35}))); // [G]
    this.composer.addPass(this.smaa = new EffectPass(camera, new SMAAEffect())); // after AO; MSAA doesn't work with N8AO
  }

  /** Quality q (0..1, PH029) sets resolution, shadow reach and map size, and whether screen-space AO runs. */
  setQuality(q: number) {
    if (q === this.q) return;
    // Resolution and shadow maps move in three tiers only: each change reallocates GPU buffers, a short freeze.
    const st = shadowSettings(q), tier = Math.round(2 * q), mapSize = Math.min(st.mapSize, 2048); // 4096² maps cost far more than they show
    const dpr = [0.6, 0.8, 1][tier]! * Math.min(devicePixelRatio, 1.5); // [G]
    if (mapSize !== this.csm.lights[0]!.shadow.mapSize.x) for (const l of this.csm.lights) {
      l.shadow.mapSize.set(mapSize, mapSize); l.shadow.map?.dispose(); l.shadow.map = null;
    }
    this.csm.maxFar = st.distance * 2; this.csm.updateFrustums(); // 120 / 240 / 400 m
    // AO and SMAA are the two dearest passes after the scene itself (about 20 % and 15 % of a frame), so they
    // go first when frames run slow. SMAA only changes at a resolution tier, when buffers are rebuilt anyway.
    this.ao.enabled = q >= 0.5;
    if (this.smaa.enabled !== (tier === 2)) { this.smaa.enabled = tier === 2; this.grade.renderToScreen = !this.smaa.enabled; }
    if (dpr !== this.renderer.getPixelRatio() || this.q < 0) { this.renderer.setPixelRatio(dpr); this.resize(); }
    this.q = q;
  }

  resize() {
    const {width: w, height: h} = this.renderer.domElement;
    this.composer.setSize(w / this.renderer.getPixelRatio(), h / this.renderer.getPixelRatio(), false);
  }

  /** Exposure eases toward the target so walking into a dark hall or out into noon adapts over about a second. */
  render(dt: number, exposure: number) {
    const {sun, scene} = this.world;
    this.camera.getWorldPosition(this.camPos);
    this.setUpNewMaterials();
    this.pool.update(this.points, this.camPos, dt);
    // The world's sun holds colour, strength and direction; CSM's cascade lights cast and shade with them.
    this.csm.lightDirection.copy(sun.target.position).sub(sun.position).normalize();
    for (const l of this.csm.lights) { l.color.copy(sun.color); l.intensity = sun.intensity; }
    this.csm.update();
    this.updateEnv();
    this.exposure += (exposure - this.exposure) * Math.min(1, dt * 2);
    this.renderer.toneMappingExposure = this.exposure;
    this.composer.render(dt);
  }

  /**
   * Compiles every material in the world now, including hidden ones (the trader, the shuttle, far worlds),
   * so walking somewhere new never stalls on a shader compile. Uses parallel compile where the browser has it.
   */
  precompile() {
    this.world.scene.traverse((o) => this.setUp1((o as THREE.Mesh).material));
    this.renderer.compileAsync(this.world.scene, this.camera).catch(() => { /* compiles on first draw instead */ });
  }
  private setUp1(m: THREE.Material | THREE.Material[] | undefined) {
    if (!m || (!Array.isArray(m) && this.setUp.has(m))) return; // the common case, without allocating
    for (const mat of Array.isArray(m) ? m : [m]) {
      if (this.setUp.has(mat)) continue;
      this.setUp.add(mat);
      if ((mat as THREE.MeshStandardMaterial).isMeshStandardMaterial || (mat as THREE.MeshLambertMaterial).isMeshLambertMaterial) { this.csm.setupMaterial(mat); mat.needsUpdate = true; }
    }
  }

  /** Also gathers the scene's point lights for the pool. CSM must patch every lit material, including ones built later (zones, drops). Unpatched ones would add all cascades. */
  private setUpNewMaterials() {
    this.points.length = 0;
    this.world.scene.traverseVisible((o) => {
      if (LightPool.adopt(o)) this.points.push(o as THREE.PointLight);
      else if ((o as THREE.Mesh).isMesh) this.cullShadow(o as THREE.Mesh);
      this.setUp1((o as THREE.Mesh).material);
    });
  }

  /**
   * Small things far away cast shadows a few pixels wide but cost a draw call in every cascade, so they stop casting
   * once smaller than about 1/120 of their distance [G]. Only castShadow changes, which needs no shader recompile.
   */
  private cullShadow(o: THREE.Mesh) {
    if ((o as THREE.InstancedMesh).isInstancedMesh) return;
    const cast = o.userData.cast ??= o.castShadow;
    if (!cast) return;
    const g = o.geometry;
    if (!g.boundingSphere) g.computeBoundingSphere();
    this.sphere.copy(g.boundingSphere!).applyMatrix4(o.matrixWorld);
    const d = this.sphere.center.distanceTo(this.camPos);
    o.castShadow = this.sphere.radius * 120 > d && d < (o.userData.shadowFar ?? Infinity);
  }

  /** Sky ambient: the environment map follows the sky's colours every frame, at the cost of one small blend. */
  private updateEnv() {
    const u = this.world.skyMaterial.uniforms;
    this.env.update(u.horizon!.value, u.top!.value);
    this.world.scene.environment = this.env.target.texture;
    this.world.hemi.intensity *= 0.4; // [G] keep some ground bounce; world.update rewrites it each frame
  }

  dispose() {
    this.csm.remove(); this.csm.dispose(); this.composer.dispose(); this.pmrem.dispose(); this.env.dispose();
  }
}
