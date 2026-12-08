// Lighting and atmosphere: steps 1–4 of the visual research report. Values marked [G] are first guesses to tune.
// Drawing only: everything here reads game state and never writes it.
import * as THREE from 'three';
import {CSM} from 'three/addons/csm/CSM.js';
import {EffectComposer, RenderPass, EffectPass, BloomEffect, ToneMappingEffect, ToneMappingMode, BrightnessContrastEffect, HueSaturationEffect, VignetteEffect, SMAAEffect} from 'postprocessing';
import {N8AOPostPass} from 'n8ao';
import {shadowSettings} from './phases/ph009-shadows';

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
  private readonly ao: N8AOPostPass;
  private readonly pmrem: THREE.PMREMGenerator;
  private readonly envScene = new THREE.Scene();
  private readonly setUp = new WeakSet<THREE.Material>();
  private env: THREE.WebGLRenderTarget | null = null;
  private envAge = Infinity; private envSky = -1; private q = -1; private exposure = 1;

  constructor(private readonly renderer: THREE.WebGLRenderer, private readonly world: Lit, private readonly camera: THREE.PerspectiveCamera) {
    renderer.toneMapping = THREE.NoToneMapping; // tone mapped once, in post
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; // soft since r182
    this.csm = new CSM({camera, parent: world.scene, cascades: 3, maxFar: 240, mode: 'practical', lightMargin: 100, shadowBias: -0.0002, shadowMapSize: 2048}); // [G]
    this.csm.fade = true; this.csm.updateFrustums();
    // Fixed cascade count: changing it would recompile every material mid-play (QG-07). Quality moves reach and resolution.
    for (const l of this.csm.lights) l.shadow.normalBias = 0.02;
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), world.skyMaterial));
    const {width: w, height: h} = renderer.getDrawingBufferSize(new THREE.Vector2());
    this.composer = new EffectComposer(renderer, {frameBufferType: THREE.HalfFloatType}); // 8-bit buffers band in the dark
    this.ao = new N8AOPostPass(world.scene, camera, w, h);
    Object.assign(this.ao.configuration, {aoRadius: 1.5, distanceFalloff: 0.75, intensity: 2.5}); // [G]
    this.composer.addPass(new RenderPass(world.scene, camera));
    this.composer.addPass(this.ao);
    this.composer.addPass(new EffectPass(camera,
      new BloomEffect({luminanceThreshold: 1, intensity: 0.15, mipmapBlur: true}), // [G] lamps and glints only
      new ToneMappingEffect({mode: ToneMappingMode.AGX}),
      // AgX is neutral but flat; a light lift stands in for the per-world LUT (report step 6) [G]
      new BrightnessContrastEffect({contrast: 0.1}), new HueSaturationEffect({saturation: 0.15}),
      new VignetteEffect({offset: 0.3, darkness: 0.35}))); // [G]
    this.composer.addPass(new EffectPass(camera, new SMAAEffect())); // after AO; MSAA doesn't work with N8AO
  }

  /** Quality q (0..1, PH029) sets resolution, shadow reach and map size, and whether screen-space AO runs. */
  setQuality(q: number) {
    if (q === this.q) return;
    const st = shadowSettings(q), dpr = THREE.MathUtils.lerp(0.6, Math.min(devicePixelRatio, 1.5), q); // [G]
    if (st.mapSize !== this.csm.lights[0]!.shadow.mapSize.x) for (const l of this.csm.lights) {
      l.shadow.mapSize.set(st.mapSize, st.mapSize); l.shadow.map?.dispose(); l.shadow.map = null;
    }
    this.csm.maxFar = st.distance * 2; this.csm.updateFrustums(); // 120 / 240 / 400 m
    this.ao.enabled = q >= 0.3;
    this.ao.configuration.halfRes = q < 0.85;
    this.renderer.setPixelRatio(dpr); this.resize();
    this.q = q;
  }

  resize() {
    const {width: w, height: h} = this.renderer.domElement;
    this.composer.setSize(w / this.renderer.getPixelRatio(), h / this.renderer.getPixelRatio(), false);
  }

  /** Exposure eases toward the target so walking into a dark hall or out into noon adapts over about a second. */
  render(dt: number, exposure: number) {
    const {sun, scene} = this.world;
    this.setUpNewMaterials();
    // The world's sun holds colour, strength and direction; CSM's cascade lights cast and shade with them.
    this.csm.lightDirection.copy(sun.target.position).sub(sun.position).normalize();
    for (const l of this.csm.lights) { l.color.copy(sun.color); l.intensity = sun.intensity; }
    this.csm.update();
    this.updateEnv(dt);
    this.exposure += (exposure - this.exposure) * Math.min(1, dt * 2);
    this.renderer.toneMappingExposure = this.exposure;
    this.composer.render(dt);
  }

  /** CSM must patch every lit material, including ones built later (zones, drops). Unpatched ones would add all cascades. */
  private setUpNewMaterials() {
    this.world.scene.traverseVisible((o) => {
      const m = (o as THREE.Mesh).material;
      for (const mat of Array.isArray(m) ? m : m ? [m] : []) {
        if (this.setUp.has(mat)) continue;
        this.setUp.add(mat);
        if ((mat as THREE.MeshStandardMaterial).isMeshStandardMaterial || (mat as THREE.MeshLambertMaterial).isMeshLambertMaterial) { this.csm.setupMaterial(mat); mat.needsUpdate = true; }
      }
    });
  }

  /**
   * Sky ambient from a PMREM of the sky alone. Rebuilt only when the sky has visibly changed, at most every 4 s [G],
   * because a rebuild is a burst of GPU work. Below q 0.3 the hemisphere light carries all the ambient instead.
   */
  private updateEnv(dt: number) {
    const on = this.q >= 0.3, u = this.world.skyMaterial.uniforms, sky = u.horizon!.value.getHex() ^ (u.top!.value.getHex() << 1);
    this.envAge += dt;
    if (on && sky !== this.envSky && this.envAge > 4) {
      this.env?.dispose();
      this.env = this.pmrem.fromScene(this.envScene, 0, 0.1, 100, {size: 64});
      this.envAge = 0; this.envSky = sky;
    }
    this.world.scene.environment = on ? this.env?.texture ?? null : null;
    if (on) this.world.hemi.intensity *= 0.4; // [G] keep some ground bounce; world.update rewrites it each frame
  }

  dispose() {
    this.csm.remove(); this.csm.dispose(); this.composer.dispose(); this.pmrem.dispose(); this.env?.dispose();
  }
}
