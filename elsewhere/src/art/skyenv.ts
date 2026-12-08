// Sky ambient without rebuild hitches. The sky is a blend of two colours (horizon and zenith), and prefiltering is
// linear, so the sky's environment map is horizon × E_h + top × E_t, where E_h and E_t are prefiltered once at start.
// Each change then costs a few dozen tiny copy draws instead of a full PMREM rebuild (which froze frames every few
// seconds while the sky moved). The sun's glow lobe is left out; the hemisphere light and fog carry it. Drawing only.
import * as THREE from 'three';

export class SkyEnv {
  readonly target: THREE.WebGLRenderTarget;
  private readonly basis: THREE.WebGLRenderTarget[];
  private readonly quad: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private key = '';

  /** `sky` must be a material with `horizon` and `top` colour uniforms and an optional `heightFog.glow`. */
  constructor(private readonly renderer: THREE.WebGLRenderer, sky: THREE.ShaderMaterial, pmrem: THREE.PMREMGenerator) {
    const scene = new THREE.Scene(), u = sky.uniforms, glow = u.heightFog?.value.glow as THREE.Color | undefined;
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), sky));
    const saved = [u.horizon!.value.clone(), u.top!.value.clone(), glow?.clone()] as const;
    const bake = (h: number, t: number) => { u.horizon!.value.setScalar(h); u.top!.value.setScalar(t); glow?.setScalar(0); return pmrem.fromScene(scene, 0, 0.1, 100); };
    this.basis = [bake(1, 0), bake(0, 1)];
    this.target = bake(0, 0); // same size, layout and flags as a PMREM; the blend writes into it
    const t = this.target; t.viewport.set(0, 0, t.width, t.height); t.scissor.copy(t.viewport); t.scissorTest = false; // PMREM leaves these on its last tile
    u.horizon!.value.copy(saved[0]); u.top!.value.copy(saved[1]); if (glow && saved[2]) glow.copy(saved[2]);
    // Copies texel for texel: each fragment looks up its own texel centre (GL cube-face rules), so filtering adds nothing.
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: {h: {value: this.basis[0]!.texture}, t: {value: this.basis[1]!.texture}, hc: {value: new THREE.Color()}, tc: {value: new THREE.Color()}, face: {value: 0}, lod: {value: 0}, size: {value: 1}},
      vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `uniform samplerCube h, t; uniform vec3 hc, tc; uniform int face; uniform float lod, size;
        void main(){
          vec2 st = gl_FragCoord.xy / size * 2.0 - 1.0; float s = st.x, u = st.y; vec3 d;
          if (face == 0) d = vec3(1, -u, -s); else if (face == 1) d = vec3(-1, -u, s); else if (face == 2) d = vec3(s, 1, u);
          else if (face == 3) d = vec3(s, -1, -u); else if (face == 4) d = vec3(s, -u, 1); else d = vec3(-s, -u, -1);
          gl_FragColor = vec4(textureLod(h, d, lod).rgb * hc + textureLod(t, d, lod).rgb * tc, 1.0);
        }`,
      depthTest: false, depthWrite: false,
    }));
    this.quad.frustumCulled = false;
  }

  /** Re-blends every face and mip level, only when the sky colours actually changed. */
  update(horizon: THREE.Color, top: THREE.Color) {
    const key = horizon.getHexString() + top.getHexString();
    if (key === this.key) return;
    this.key = key;
    this.quad.material.uniforms.hc!.value.copy(horizon); this.quad.material.uniforms.tc!.value.copy(top);
    const prev = this.renderer.getRenderTarget(), auto = this.renderer.autoClear, t = this.target, U = this.quad.material.uniforms;
    this.renderer.autoClear = false;
    for (let lod = 0; lod < Math.max(1, t.texture.mipmaps.length); lod++) {
      const size = t.width >> lod;
      t.viewport.set(0, 0, size, size); t.scissor.copy(t.viewport); // the renderer takes the viewport from the target, even for mips
      U.lod!.value = lod; U.size!.value = size;
      for (let face = 0; face < 6; face++) { U.face!.value = face; this.renderer.setRenderTarget(t, face, lod); this.renderer.render(this.quad, this.cam); }
    }
    t.viewport.set(0, 0, t.width, t.height); t.scissor.copy(t.viewport);
    this.renderer.setRenderTarget(prev); this.renderer.autoClear = auto;
  }

  dispose() { for (const t of [...this.basis, this.target]) t.dispose(); this.quad.geometry.dispose(); this.quad.material.dispose(); }
}
