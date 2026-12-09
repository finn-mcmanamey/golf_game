# 07 · Graphics and rendering foundation

**Owner of:** engine choice (now Unity), the render pipeline, signature dream shaders, performance budgets, viewmodel
rendering, character rendering rules for the code-built characters, and the graphics milestone ladder.
**Reads from:** 00 canon v1.2 (Unity 6000.6.12f1 URP, code-built characters, ruling 6 on tiers and lighting), 02 (Lull ring, ghost-lite, Tether, Peek,
FOV), 06 (look, palettes, signal colours, asset budgets), 09 (determinism, CI), 11 (animation spec and character pipeline).
**Prototype:** every render in this chapter comes from the three.js lab. Its sources stay in `src/07/` as look-dev evidence and
as the visual target the Unity shaders must match.

> **Changes in v1.1 (2026-12-09)**
> - **Engine is now Unity 6 URP with C#** (the user's decision, canon v1.1). Godot was v1.0's recommendation. The scored
>   comparison is kept short in §1, and the Godot shader listings have moved to the appendix and to `src/07/godot_v1_0/`.
> - **Pipeline rewritten for URP** (§2): Forward+, Render Graph, baked lightmaps plus Adaptive Probe Volumes (APV),
>   a volumetric fog Renderer Feature (URP 6.3 has none built in), Volume-profile post, and STP/FSR upscaling.
> - **All seven dream effects ported** (§3) as Shader Graph node layouts with HLSL Custom Function code, plus Renderer Feature specs.
> - **Budgets re-cut for URP** (§4): per-pass milliseconds, batches and SetPass calls, SRP Batcher and GPU Resident Drawer rules, LOD and occlusion.
> - **New:** viewmodel options in URP (§5), Meshy character rendering (§6), and a Unity milestone ladder with screenshot regression
>   through the Unity Test Framework (§7).
> - **New images:** URP frame diagram, Unity tier settings, URP frame budget. All v1.0 images are kept.
> - v1.0's two challenges to canon (no SDFGI on min spec; add a Steam Deck Low tier) were accepted into canon ruling 6.
>
> **v1.2 consistency pass (chapter 13):** the editor is pinned to **6000.6.12f1**, the version on the user's PC (canon ruling 10), with **6.3 LTS as the
> fallback**; characters are **code-built in Blender plus CC0** (ruling 9), so §6 and §3.7 no longer assume Meshy output.

![Render-quality benchmark: a dreamer's bedroom at night. Moonlight through the window carves shadowed shafts through volumetric fog, a warm lamp pools on the wallpaper, dust motes catch the beam. This is the bar for the real-house look at Medium.](img/07_benchmark.png)

---

## 0. Decisions at a glance

| # | Decision | Why (short) |
|---|---|---|
| 1 | **Unity 6000.6.12f1 (Unity 6.6, the editor on the user's PC, Personal licence) with the URP package that ships with it, Forward+, Render Graph only.** **Fallback: 6.3 LTS (6000.3.x, URP 17.3)** if a 6.6 bug blocks us. Re-evaluate **6.7 LTS** once at gate G2 and move to it if it passes. No Unity 7 before ship. | Canon ruling 10. 6.6 is a Supported Update release (shorter support than an LTS), so the G2 move to 6.7 LTS matters more; everything this chapter uses exists on 6.3 and therefore on 6.6. 6.7 LTS adds AgX, Shader Graph stencil and URP SSR/GTAO/SCGI previews, but it is still in beta. |
| 2 | **D3D12 by default on Windows, with D3D11 and Vulkan also in the player.** On Steam Deck, pick D3D11 (through DXVK) or Vulkan by measurement at G2. | D3D12 has been Unity's Windows default since 6.1 (split graphics jobs, PSO caching). Proton runs D3D11 most reliably. Valve prefers Vulkan. |
| 3 | **GI: baked lightmaps (indirect) for the real house, plus APV for everything dynamic and for the dream.** APV **Lighting Scenario Blending** takes the light from Real to Dream during the transition. No realtime GI on Low or Medium. | Canon ruling 6. It also fixes v1.0's riskiest step (the lightmap swap, Appendix A), because APV blends smoothly. |
| 4 | **One cold key, up to 3 warm shadowed practicals (spot lights preferred), Sleeper glow brightest.** | Same rig as v1.0 and ch06. A point-light shadow renders 6 faces in URP, so practicals are spots wherever the art allows. |
| 5 | **Volumetric fog is our own `VolumetricFog` Renderer Feature, forked from an MIT-licensed URP volumetric-light project**, extended with temporal blending, height fog and local density volumes. A paid asset is the fallback. | URP in 6.3–6.6 has no volumetric fog. Unity lists it for Unity 7. Fog is the single biggest "not a greybox" feature (v1.0 prototype). |
| 6 | **Post through URP Volume profiles:** Bloom → tonemap (Neutral on 6000.6 and 6.3, **AgX** on 6.7) → per-home LUT → CA, vignette. Then our `SW Final` full-screen pass: 24 Hz grain, dither, peripheral desaturation, Peek drain. No motion blur, no auto-exposure in combat. | Built-in overrides cover most of the stack. The rest goes in one small pass. |
| 7 | **`DreamFX.cs` writes global shader values from sim state and never writes back.** Per-room values travel as a room id in **UV3** plus global arrays. **No MaterialPropertyBlocks.** | Replays stay exact (09). MaterialPropertyBlocks stop the SRP Batcher and the GPU Resident Drawer from batching. |
| 8 | **Seven signature effects ported to URP** (§3): Shader Graph for surfaces, HLSL Custom Functions for the maths, and three Renderer Features (fog, DreamHDR, SW Final) plus Render Objects for stencil. | All proven in the three.js lab. Dream-FX budget stays 1.4 ms at Medium. |
| 9 | **Four tiers per canon ruling 6:** Low (Deck 800p/40), Medium (GTX 1060 1080p/60), High (RTX 3070 1440p/60), Ultra. Each is one URP Asset plus one Volume override. | §4 has budgets per pass. |
| 10 | **Viewmodel: one camera, hand shader with its own 70° projection and squashed depth** (HLSL "SW/ViewmodelLit"). The Render Objects FOV override is the fallback. Camera stacking is rejected. | Hands get the world's real light and shadows, never clip, and cost one draw per mesh. |
| 11 | **Code-built characters** (ch11 generator): quad meshes detailed and decimated in Blender to ch06 budgets, **authored LOD Groups** (Mesh LOD doesn't reduce skinning cost), packed URP Lit maps, de-lit albedo, ≤ 4 bones per vertex, GPU skinning. | §6. Skinning and texture memory are the only character costs that scale with enemy count. |
| 12 | **Milestones G0–G6** with Unity test scenes, golden screenshots through the **Unity Test Framework** on a GPU runner, and GPU-time gates. | Quality and speed become pass/fail, not opinion. |
| 13 | **NaN/Inf guards are mandatory** (`SafeNormalize`, clamped bloom input, camera *Stop NaNs* in dev builds). | In the v1.0 lab, a single NaN pixel spread through bloom into a black rectangle. |

---

## 1. Engine: Unity 6 URP (user's decision)

### 1.1 The decision and why it is sound

The user chose **Unity 6 with URP and C#** and is already building in it (`sleepwalker-unity/`: a pure C# rules assembly with
edit-mode tests, scenes built from code by `NightSceneBuilder`, and code-built stand-in characters wired by the `MeshyImport` post-processor in `Editor/MeshyAnimators.cs`). This chapter
follows that choice. Three facts make it a good one for this project:

1. **The character pipeline is Unity-first.** The Blender generator (ch11 §11.1) exports FBX with Unity Humanoid bone names, so Unity's avatar
   maps it with no manual setup. (v1.1 cited Meshy's official Unity plugin here; canon ruling 9 drops paid Meshy, so the plugin is not used.)
2. **Scenes built from code remove Unity's biggest minus for an AI-assisted project.** v1.0 marked Unity down because
   `.unity` YAML with GUID links is fragile to hand-edit. The sibling project never hand-edits scenes: an editor script
   generates them from `House.Map`. With that pattern Unity's "AI can write the project" score rises from 3 to 4.
3. **The licence risk is gone.** The runtime fee was cancelled. Unity Personal is free up to US$200k of revenue and funding,
   and the splash screen is optional in Unity 6. Pro costs **US$2,310 per seat per year in 2026** (a 5% rise from January 2026).

### 1.2 Scored comparison

The v1.0 engine comparison and its v1.1 re-score are kept for the record in **Appendix A** (§A.0). The user chose Unity (canon v1.1),
and canon ruling 10 pins the editor version (§1.3).

### 1.3 Unity in December 2026: the facts that shape this chapter

| Item | State | What it means for us |
|---|---|---|
| **Unity 6000.6.12f1 (6.6)** | Supported Update (6.6 released Sept 2026). **Installed on the user's PC** (canon ruling 10). | **Pin it.** Every feature below exists on it. Short support, so plan the 6.7 LTS move at G2. |
| **Unity 6.3 LTS** | Released 4 Dec 2025. Supported to Dec 2027. | **Fallback** if a 6.6 bug blocks us. Every feature below exists on it. |
| Unity 6.4–6.5 | Supported Updates. | Skip. |
| **Unity 6.7 LTS** | In beta (Sept–Dec 2026). The graphics beta adds **AgX tonemapping**, URP **SSR**, **GTAO**, **Surface Cache GI (SCGI)** as previews, **Shader Graph stencil**, a quadratic light falloff mode, and the compute light baker. The last LTS with Enlighten realtime GI. | One planned upgrade window at G2 (§7). Switch to AgX and Shader Graph stencil if it passes. |
| Unity 7 | Alpha since Oct 2026, beta reported for Dec 2026, release Q1 2027. One merged pipeline ("URP grows into HDRP"); volumetric fog and physically based sky for URP are listed there. CoreCLR scripting. | Not before ship, unless an LTS is at least six months old by the content lock. |
| Render Graph | On by default. Compatibility Mode (the old pass API) gets no new work. | Write every Renderer Feature with `RecordRenderGraph` only. |
| GPU Resident Drawer | Forward+, compute shaders (not GLES), **MeshRenderer only**; uses BatchRendererGroup; own GPU occlusion culling. | On in all tiers. Skinned characters go through the SRP Batcher instead. |
| STP upscaler | Spatial-Temporal Post-processing, in URP since 6.0, needs compute. | High and Ultra. A G2 candidate for Low on the Deck. |
| APV | Per-pixel probe lighting, Lighting Scenario Blending, sky occlusion, disk streaming. | Our dynamic and dream GI. |
| Mesh LOD (6.2+) | Auto-generated LODs at import, stored in one index buffer. **On skinned meshes it always deforms LOD0** and ignores skin weights. | Props yes, characters no (§6). |
| D3D12 | Default for new Windows projects since 6.1. Split graphics jobs, `GraphicsStateCollection` PSO warm-up, VRS. | Default API; PSO warm-up per home. |

### 1.4 What Unity changes: risks and mitigations

| # | Risk with Unity 6000.6 URP (same on the 6.3 LTS fallback) | Mitigation | Proven at |
|---:|---|---|---|
| 1 | **No built-in volumetric fog** in URP. | Fork an MIT URP volumetric-light feature (Render Graph, main/spot/point shadows, APV ambient, supports 2022.3–6000.6) into `Packages/com.sleepwalker.fog`. Add temporal blending, height fog and density volumes (§2.5). Fallback: a paid URP fog asset from the B+ budget. | G0 probe, G1 look |
| 2 | **No AgX** on 6.3–6.6 (Neutral and ACES only). | Neutral tonemap plus per-home LUTs authored against it. Switch to AgX if 6.7 LTS passes G2. LUTs are re-authored once. | G2 |
| 3 | **No SSR** in URP 6.3–6.6. | Box-projected probes with blending, wet roughness 0.15–0.25, one planar mirror camera for story mirrors. URP SSR (6.7 preview) on High/Ultra later. | G1 |
| 4 | **No realtime GI** worth using (Enlighten is going away). | Canon ruling 6 already says baked lightmaps plus APV. SCGI is an Ultra trial only, after 6.7. | G1, G3 |
| 5 | **Shader Graph has no stencil** until 6.7. | Stencil through Render Objects overrides, or in the few hand-written HLSL shaders (§3.6). | G0 probe |
| 6 | **MaterialPropertyBlocks break SRP Batcher and GPU Resident Drawer batching.** | Room id in UV3 plus global arrays. Per-enemy values (dissolve, tell) through material instances, which the SRP Batcher handles. | G2 stress |
| 7 | **Scene and prefab YAML is fragile** to hand-edit. | Scenes and prefabs are generated by editor scripts. Data lives in ScriptableObjects and text. Asset Serialization = Force Text, Visible Meta Files. Never hand-edit `.unity`. | already in place |
| 8 | **Shader compile and PSO stutter** on D3D12. | Dream effects are uniforms, never keywords. Variant stripping. `GraphicsStateCollection` traces per home, warmed on the loading screen. | G2, G5 |
| 9 | **Render Graph API churn** across 6.x. | One feature per file, Render Graph only, each with a probe scene in CI. | every gate |
| 10 | **Version churn:** 6000.6 (Supported Update) → 6.7 LTS → Unity 7 single pipeline. | Pin 6000.6.12f1 (6.3 LTS fallback). One upgrade window, to 6.7 LTS at G2. Nothing that depends on HDRP or Compatibility Mode. | G2 |
| 11 | **Steam Deck:** D3D12 under VKD3D-Proton is less proven than D3D11 under DXVK. | Ship D3D12, D3D11 and Vulkan in the Windows player. Measure all three on a Deck at G2. Set the Deck default through a Steam launch option (`-force-d3d11` or `-force-vulkan`). | G2 |
| 12 | **Determinism.** | Unchanged: the rules assembly references no `UnityEngine` and is tested headless. Rendering only reads it. | in place |
| 13 | **Editor iteration** (domain reloads). | Assembly definitions per folder (already in place), Enter Play Mode with domain reload off. | G0 |

---

## 2. Render pipeline specification (URP)

![One URP frame in SLEEPWALKER: Unity's passes in blue, our Renderer Features in teal, the Volume stack in amber, with Medium-tier budgets per pass. The §4.2 table is authoritative where badges overlap.](img/07_urp_frame.png)

### 2.1 Pipeline overview (per frame)

| # | Pass | URP feature | Injection point | Notes |
|---:|---|---|---|---|
| 0 | Render-target portal | Second camera → ½-res RenderTexture, oblique near plane | before the main camera | ≤ 1 active (§3.6) |
| 1 | Cull and batch | GPU Resident Drawer, GPU occlusion culling, SRP Batcher | CPU | `RoomGraph` disables far rooms |
| 2 | Shadows | Main light cascades + additional-light atlas | `BeforeRenderingShadows` | Dream vertex deformation runs in the ShadowCaster pass too |
| 3 | Depth + normals prepass | Forward+ prepass | — | Feeds SSAO, decals, fog and ghost depth tests |
| 4 | SSAO | URP SSAO Renderer Feature | `AfterRenderingPrePasses` | Half res at Medium |
| 5 | Opaques | Forward+ (clustered lights), lightmaps + APV | — | Room, enemies (dissolve clip), viewmodel. Stencil portals via Render Objects |
| 6 | Volumetric fog | **Our `VolumetricFog` feature** | `AfterRenderingSkybox` | Half res + bilateral upsample |
| 7 | Transparents | Ghost-lite, Tether, VFX Graph motes, water | — | Overdraw ≤ 3 layers over 25% of the screen (06) |
| 8 | HDR dream pass | **Our `DreamHDR` feature** | `BeforeRenderingPostProcessing` | Transition smear, meniscus light-leak, lucidity pulse |
| 9 | Uber post | Volume stack: Bloom, Tonemapping, Color Lookup, CA, Vignette, Color Adjustments | built in | Blended per room and per dream hour |
| 10 | Final LDR | **Our `SW Final` Full Screen Pass** | `AfterRenderingPostProcessing` | Grain (24 Hz), dither, peripheral desat, Peek drain, colour-blind remap |
| 11 | Upscale + UI | SMAA / STP / FSR 1, UI Toolkit HUD | final blit | Lull ring and HUD in UI Toolkit (02) |

**Render Graph rule:** every custom pass is a `ScriptableRendererFeature` whose pass implements `RecordRenderGraph`, reads
`UniversalResourceData` (`activeColorTexture`, `cameraDepthTexture`), declares its own transient textures, and does nothing
in the Scene view unless a debug flag is set. One file per feature, under `Assets/Sleepwalker/Rendering/Features/`.

### 2.2 Lighting model

- **Shading:** URP Lit (GGX, Lambert diffuse) through Shader Graph Lit targets. **Specular occlusion** from the lightmap and
  AO keeps cavities from glowing.
- **Light units:** URP uses plain intensities (no physical units). Intensities live in a per-home `LightingProfile`
  ScriptableObject, so Claude can write and tune them as text.
- **Light falloff:** URP's default inverse-square. On 6.7, keep **Quadratic** (the new mode) off unless 06 wants softer pools.
- **Light rig per room (dream):**

| Role | URP light | Shadows | Intensity [start] | Fog contribution [start] | Notes |
|---|---|---|---:|---:|---|
| Cold key (moon, doorway, window) | Directional (main light) or Spot | Soft, main light | 1.0–2.5 | 1.5–3.0 | Makes the shafts. One per room. |
| Warm practical | **Spot** preferred, Point if unavoidable | ≤ 3 in the atlas | 0.4–1.2 | 0.2–0.6 | Lamp, letterbox slot, bar optic. Home palette colour. |
| Sleeper glow | Point, no shadow | No | 0.3–0.6 | 0.4 | Candle white #FFE9C4. Brightest warm thing on screen (06). |
| Fake bounce | Point, wide range, no shadow, **Mixed** | No | 0.05–0.2 | 0 | Under bright pools: floor under the lamp, sill under the window. |
| Viewmodel fill | Point on the camera, **Rendering Layer = Viewmodel** | No | ≤ 5% of key | 0 | Light layers stop it lighting the world. |
| Tether light | Point at the hand | No | 0.15–0.4 | 0.2 | Colour follows Tether state. |

- **Key-to-fill ratio:** 6:1 to 12:1 in the dream. Fight floors keep average luminance ≥ 3% of the brightest signal (06).
- **Light modes:** the key and practicals are **Mixed** (realtime direct light, baked indirect), so lamps can flicker and the
  key can change per dream hour. Fake bounce lights are Mixed too. Nothing is fully Baked except a few far exterior lights.
- **Light leaks are a geometry bug.** Every room shell is closed and casts shadows, including ceilings the dream "removes".
  Hide a removed ceiling with fog and darkness, never by turning off its shadow casting. For APV this also needs the shell to
  sit on a separate **Rendering Layer** per room, so probes on one side of a wall don't light the other (APV rendering-layer masks).

### 2.3 Global illumination: lightmaps + APV

| Tier | Static geometry | Dynamic objects and dream | Reflections | Cost [start] |
|---|---|---|---|---:|
| Low | Lightmaps ½ texel density (8 texels/m) | APV L1, coarse bricks (min 0.9 m) | 1 box probe per room | 0.8 ms |
| Medium | Lightmaps (16 texels/m) | APV L1 (min brick 0.3 m) | 1–2 box probes, blending | 0.8 ms |
| High | Lightmaps (16 texels/m) | APV L2 | Probes + 1 planar mirror | 1.0 ms |
| Ultra | Lightmaps (24 texels/m) | APV L2 (+ SCGI trial once 6.7 LTS passes) | + URP SSR when it leaves preview | 1.2 ms |

**Two lighting scenarios per home:** `Real` (Waking Hour lighting and the start of every night) and `Dream` (settled dream).
Lightmaps are baked once for `Real`. APV bakes both scenarios.

**The transition (§3.1) blends GI instead of swapping it.** `DreamFX` drives
`ProbeReferenceVolume.instance.lightingScenarioBlendingFactor` from 0 to 1 between t = 0.30 and t = 0.80, so APV moves
smoothly from Real to Dream. Room surfaces still carry `Real` lightmaps, so the room shader cross-fades its indirect light
**per pixel along the Undertow front**: lightmap GI where the room is still real, APV GI where the dream has arrived. The
front hides the seam.

```hlsl
// Assets/Sleepwalker/Shaders/Include/DreamGI.hlsl  (called from the room Shader Graph, see 3.1)
// Lightmapped surfaces normally skip probes. In the dream we want APV's Dream scenario instead,
// so we sample both and blend by how far the Undertow front has passed this pixel.
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/GlobalIllumination.hlsl"
void DreamGI_float(float3 PosWS, float3 NormalWS, float3 ViewDirWS, float2 LightmapUV, float Dreamness,
                   out float3 Bakedgi)
{
#if defined(SHADERGRAPH_PREVIEW)
    Bakedgi = 0.1;
#else
    float3 real  = SampleLightmap(LightmapUV, 0, NormalWS);                    // Real scenario, baked
    float3 dream = SampleProbeVolumePixel(SampleSH(NormalWS), PosWS, NormalWS,
                                          ViewDirWS, GetNormalizedScreenSpaceUV(TransformWorldToHClip(PosWS)));
    Bakedgi = lerp(real, dream, saturate(Dreamness));
#endif
}
```

URP's helper names for APV sampling change between minor versions. The wrapper above is the only place that calls them, and
probe scene `Probe_DreamGI` (G0) checks that it compiles. **Fallback if the per-pixel blend misbehaves:** fade the lightmap's
contribution to zero over t = 0.55–0.75 (hidden by the smear peak) and let APV carry the dream. That is v1.0's swap, softened.

**Deforming dream walls** keep their undeformed lightmap and APV lookup, sampled at the undeformed position. The deformation is
smooth and the dream is dark, as v1.0 found.

### 2.4 Shadows

| Setting (URP Asset) | Low | Medium | High | Ultra |
|---|---|---|---|---|
| Main light shadow resolution | 1024 | 2048 | 4096 | 4096 |
| Cascades / max distance | 1 / 12 m | 2 / 20 m | 3 / 30 m | 4 / 40 m |
| Additional-light shadow atlas | 2048 | 4096 | 4096 | 8192 |
| Additional shadowed lights in view | 1 spot | ≤ 3 spots | ≤ 3 spots + 1 point | ≤ 5 |
| Per-light tier (low/med/high resolution) | low | medium | high | high |
| Soft shadows quality | Low | Medium | Medium | High |
| Shadow update for static practicals | every 2nd frame (script) | every frame | every frame | every frame |

**Bias [start]:** main light depth bias 0.6, normal bias 0.6. Additional lights per light: bias 0.05, normal bias 0.4.
Ceilings are the acne test surface (v1.0 lab). **Point lights cost 6 shadow faces** in the atlas, so a shadowed point counts
as three shadowed spots in the budget. URP 6.3 has no per-light shadow caching, so the Low tier refreshes off-screen practical
shadows on alternate frames through a small script that toggles `shadows` on lights the player isn't facing.

### 2.5 Volumetric fog (our Renderer Feature)

URP 6.3 ships linear and exponential distance fog only, with no height and no light shafts. Unity lists volumetric fog for
URP under Unity 7. We therefore own a fog feature.

**Base:** fork the MIT-licensed **Unity-URP-Volumetric-Light** project (Render Graph and Compatibility paths, main, spot and
point lights with shadows and cookies, APV ambient on 2023.1+, URP Volume integration, Forward+ and Deferred+). Its README
lists temporal reprojection, quarter-resolution rendering and density volumes as TODO, so those are our additions. The fork
lives in `Packages/com.sleepwalker.fog` with its licence file. A second MIT project, **urp-fog-volumes**, has temporal
reprojection and shaped volumes and is the reference for those additions.

| Our additions | How | Why |
|---|---|---|
| Temporal blend | Reproject last frame's fog with the previous view-projection matrix, blend 0.9 (0.75 during the transition and when a density volume moves > 1 m/s) | v1.0's lab used 8 jittered marches as a stand-in. This is the real version. |
| Height fog | Exponential height term in the density function, per-home height and falloff | Every real-house scene needs it (06). Replaces URP's distance fog. |
| Density volumes | `FogVolume` boxes and ellipsoids with a 3D noise texture (32³ Low, 64³ elsewhere) and a height falloff | Undertow pooling on floors, cellar breath, the Causeway fog (Home 4) |
| Anisotropy | Henyey-Greenstein g = 0.4 in dreams, 0.2 by day | v1.0 value; makes the shafts glow toward the key |
| Albedo | Tinted by the key light colour, never neutral grey | 06 |
| Tier settings | See the table below | |

| Setting | Low | Medium | High | Ultra |
|---|---|---|---|---|
| Resolution | ¼ | ½ | ½ | full |
| Ray-march steps | 24 | 32 | 48 | 64 |
| Max distance | 16 m | 24 m | 32 m | 40 m |
| Shadowed lights in fog | key only | key + 1 practical | all shadowed | all shadowed |
| Temporal blend | on, 0.9 | on, 0.9 | on, 0.9 | on, 0.85 |
| Cost [start] | 2.4 ms | 1.6 ms | 1.6 ms | 2.0 ms |

**Transparents and fog:** the fork's README notes transparents don't blend correctly with its fog. For us that is mostly a
feature: ghost-lite lines, the Tether and the hazard marks draw **after** the fog and read through it. Water and VFX Graph
motes get a cheap per-vertex fog term (`SW_FogAt(posWS)`, a lookup into the fog's ½-res froxel result) so they don't glow
through thick fog.

**Fallback:** if the fork fails the G1 look review or the 1.6 ms Medium budget, buy a URP volumetric fog asset from the B+
art budget (several exist for Unity 6, 2026 versions). Check that its licence allows shipping source-modified shaders.

### 2.6 Reflections

| Tier | Method |
|---|---|
| Low | Box-projected Reflection Probes, baked once |
| Medium | Probes + **probe blending** (Forward+ probe atlas). Wet floors use roughness 0.15–0.25 so probes alone give a sheen. |
| High | + one **planar mirror** camera for story mirrors (Home 3 bathroom, Home 6 The Vanity) at ½ res |
| Ultra | + URP SSR on wet floors once it leaves preview (6.7/7) |

The planar mirror is the same code as the render-target portal (§3.6) with a reflection matrix, and is budgeted as one.

### 2.7 Anti-aliasing and upscaling

| Tier | AA | Upscale |
|---|---|---|
| Low | SMAA (low) | **FSR 1** at 0.75 (cheap, spatial). STP at 0.67 if G2 shows it fits on the Deck. |
| Medium | SMAA (medium) | Native 1080p. STP at 0.77 offered as an option. |
| High | TAA (STP at 1.0) | Native 1440p |
| Ultra | TAA (STP) | Native 1440p, or STP at 0.67 for 4K |

- **Thin bright lines** (Tether, ghost edges, meniscus) stay **≥ 1.5 px wide** at all distances (v1.0 rule). Under STP/TAA
  they must also write **motion vectors**: the Tether and ghost shaders include a MotionVectors pass, otherwise TAA smears them.
- **Dissolve** uses alpha clip, never alpha-to-coverage, so the TAA history stays clean.
- DLSS and FSR 3 through vendor plugins are an open question (no first-party URP support confirmed for 6.3).

### 2.8 Post stack (Volume profiles)

**Profiles:** one global `SW_Base` profile, one `HomeN_Real` and one `HomeN_Dream` profile per home, and local box Volumes
per room (blend distance 1 m) for room moods. `DreamFX` drives the weight of a global `SW_Transition` volume. Quality tiers
override a few fields with a priority-100 tier volume.

| Step | URP override / our pass | Setting [start] | Dream | Real / Waking Hour | Rule |
|---|---|---|---|---|---|
| Exposure | Color Adjustments → Post Exposure | per-home, per-hour table | low | neutral | URP has no auto-exposure. Good: none in combat. Slow per-room changes come from volume blending. |
| Bloom | Bloom | threshold 1.05, intensity 0.6–0.9, scatter 0.65, HQ filtering on High+ | yes | low | Clamp input (§2.10). A lamp's bloom never covers the Sleeper's silhouette. |
| Tonemap | Tonemapping | **Neutral** (6.3) → **AgX** (6.7) | yes | yes | ACES skews hot colours, so we don't use it. |
| LUT | Color Lookup | 1 × 32³ per home + 1 day LUT; contribution 1.0 | per home | day | Authored against the current tonemapper. Saturation < 60% in signal hue bands (06). |
| Split tone, white balance | Split Toning, White Balance | per home | yes | mild | |
| Chromatic aberration | Chromatic Aberration | 0.06; spikes to 0.25 in the transition and on heavy hits | yes | 0 | Off with "Reduce effects" |
| Vignette | Vignette | 0.38–0.45 dream, 0.2 day, smoothness 0.4 | yes | yes | URP intensity scale differs from v1.0's |
| Radial smear | **DreamHDR** pass | transition only, ≤ 8 taps | spike | 0 | The only "motion blur" in the game |
| Peripheral desaturation | **SW Final** | 0.25 at the edges | yes | 0 | Pushes the eye to the centre and the Lull ring |
| Film grain | **SW Final** (not URP's Film Grain) | 1–2%, luminance-weighted, **24 Hz** | yes | 1% | URP's grain re-rolls every frame and looks like video noise |
| Dither | **SW Final** blue noise ±0.5/255 (and camera *Dithering* on) | | yes | yes | Removes banding in dark fog |
| Depth of field | Depth Of Field (Gaussian) | **off in play**; near blur during Peek; cutscenes and photo mode | | | Out-of-focus enemies hide tells |
| Motion blur | Motion Blur | **never** | | | Nausea and smeared tells |
| Lens distortion, panini | | off | | | Breaks the Lull ring's centre (02) |

![Post-stack before/after on the benchmark bedroom: A raw lit scene clipped to sRGB, B with exposure and AgX, C with shadowed volumetric fog and SSAO, D the full ship stack with bloom, grade, vignette, grain and light CA.](img/07_post_stack.png)

The image above is the v1.0 lab render with AgX. On Unity 6000.6 (and the 6.3 LTS fallback) the B step uses Neutral plus the home LUT, tuned to match it
side by side at G1.

```hlsl
// SW Final: Full Screen Pass Renderer Feature material (Shader Graph "Fullscreen" target + this Custom Function)
// Runs AfterRenderingPostProcessing on display-referred colour.
float  _SWGrain, _SWPeek, _SWPeriphDesat, _DreamTime;
float4 _SWColorBlindRow0, _SWColorBlindRow1, _SWColorBlindRow2;     // identity unless a CB preset is on
TEXTURE2D(_SWBlueNoise); SAMPLER(sampler_SWBlueNoise);              // 64x64, repeat

void SWFinal_float(float3 Col, float2 UV, float2 PixelPos, out float3 Out)
{
    float  lum   = dot(Col, float3(0.2126, 0.7152, 0.0722));
    float2 c     = UV - 0.5;
    float  edge  = saturate(dot(c, c) * 2.2);
    Col = lerp(Col, lum.xxx, edge * _SWPeriphDesat);                        // periphery greys first
    Col = lerp(Col, lum.xxx * 0.35, _SWPeek * 0.85);                        // Peek: drain to 15% sat, 35% value
    float frame = floor(_DreamTime * 24.0);                                 // grain at 24 Hz, not per frame
    float2 nUV  = (PixelPos + frame * float2(37.0, 17.0)) / 64.0;
    float  n    = SAMPLE_TEXTURE2D(_SWBlueNoise, sampler_SWBlueNoise, nUV).r - 0.5;
    float  mid  = 1.0 - abs(lum * 2.0 - 0.6);                               // strongest in the mid-darks
    Col += n * _SWGrain * saturate(mid) + n / 255.0;                        // grain + dither
    Col = float3(dot(_SWColorBlindRow0.rgb, Col), dot(_SWColorBlindRow1.rgb, Col), dot(_SWColorBlindRow2.rgb, Col));
    Out = saturate(Col);
}
```

### 2.9 Colour management

- **Player colour space: Linear.** HDR on in the URP Asset, **HDR precision 64-bit** (RGBA16F) on Medium and up; 32-bit
  (R11G11B10) on Low.
- **Textures:** albedo and emission imported as sRGB. Normal maps as Normal Map. Roughness, metallic, masks and the bary/room
  channels with **sRGB unticked**. The importer script (§6) sets these; a missing flag is the usual "washed out" bug.
- **Display:** SDR sRGB by default. **HDR output** (URP supports it on D3D11/D3D12 in Windows) on High and Ultra as an
  option with paper-white and peak sliders, only after a G2 test on a real HDR monitor.
- **Signal colours** (06 §8) are checked after tonemap and LUT on `Calibration_Board.unity`. The held Tether must still read
  #5FD3D0 ± 3 ΔE in a neutral grey room.
- **Colour-blind modes** are a 3×3 matrix in SW Final plus palette swaps in the signal materials (06 §8 rule 4). Geometry
  carries pattern, so colour is never the only cue.

### 2.10 Robustness rules (from the v1.0 lab, in URP terms)

1. **Guard every normalise and divide.** Use URP's `SafeNormalize()` or `v * rsqrt(max(dot(v, v), 1e-10))`.
2. **Sanitise anything that feeds bloom.** In DreamHDR: `c = min(c, 60.0); c = any(isnan(c) || isinf(c)) ? 0 : c;`. In
   development builds, turn on the camera's **Stop NaNs** option (it costs a pass, so it is off in release).
3. **Guard SSAO and fog outputs** the same way (`ao = (ao >= 0 && ao <= 1) ? ao : 1`).
4. **Every custom shader has a debug view** (`SW_DEBUG_MASKS` global keyword in development builds only) that outputs its masks.
5. **`NaN_Torture.unity`:** degenerate triangles, zero-scale objects, coincident Tether points, dissolve at 0 and 1.4, a camera
   inside a wall. It must render with no black or white blocks (G2 gate, screenshot-tested).

---

## 3. Signature dream effects in URP

### 3.0 Shared architecture

- **`DreamFX.cs`** (a MonoBehaviour on the `NightDirector` object, `LateUpdate`, after `SleeperView`) reads the rules core
  (Sleeper position, Undertow level per room, Lucidity, Tether state, transition phase) and writes **global shader values**
  with `Shader.SetGlobalVector/Float/FloatArray`, cached through `Shader.PropertyToID`. It never writes back to the rules.
- **Per-room values** use a **room id stored in UV3.x** (written at import or by `NightSceneBuilder` when it builds room meshes)
  and global arrays `_RoomUndertow[16]`, `_RoomBreath[16]`, `_RoomFlesh[16]`. This keeps the SRP Batcher and GPU Resident
  Drawer batching. **MaterialPropertyBlocks are banned on room geometry.**
- **HLSL includes** in `Assets/Sleepwalker/Shaders/Include/`: `Noise.hlsl` (hash, value noise, fbm, IGN), `DreamCommon.hlsl`
  (front, stretch, caustics), `DreamGI.hlsl`, `Undertow.hlsl` (damp), `Flesh.hlsl` (breathing and melting), `Ghost.hlsl`,
  `Tether.hlsl`, `Dissolve.hlsl`. Shader Graphs call them through **Custom Function** nodes (`File` mode, `_float` precision).
- **Globals** (declared once in `DreamCommon.hlsl`, outside any `UnityPerMaterial` buffer so the SRP Batcher accepts them):

| Name | Type | Written by | Meaning |
|---|---|---|---|
| `_DreamFront` | float4 | DreamFX | xyz = Sleeper's head, w = front radius (m); −60 = all real, 40 = all dream |
| `_DreamTime` | float | DreamFX | seconds, wraps every 1,000 s; frozen to a fixed value in screenshot tests |
| `_DreamStretch` | float | DreamFX | 0–1.5, per home |
| `_DreamTint`, `_DreamInk`, `_DreamCaustic`, `_DreamLine` | float4 | Home data | per-home drowned palette |
| `_RoomUndertow[16]`, `_RoomBreath[16]`, `_RoomFlesh[16]` | float[] | DreamFX | per-room values by room id |
| `_Peek` | float | DreamFX | 0 eyes open → 1 shut |
| `_LucidityPulse` | float | DreamFX | flash when a pip is earned or spent |
| `_TetherA`, `_TetherB`, `_TetherCol` | float4 | DreamFX | hand anchor (re-projected, §5.4), Sleeper chest, state colour (HDR) |
| `_TetherTension`, `_TetherPxToM` | float | DreamFX | sim tension 0–1; `2·tan(fovY/2)/screenHeight` |
| `_FleshBreath` | float | DreamFX | 0–1 breathing phase synced to the Sleeper |

`Shader.SetGlobalFloatArray` fixes an array's size the first time it is set, so `DreamFX.Awake()` writes all three arrays at
full length 16 before anything else.

**Porting table (three.js lab GLSL → URP HLSL):**

| three.js lab (v1.0) | Unity URP |
|---|---|
| `onBeforeCompile` patching / `#include "res://..."` | Custom Function node, `File` mode, `#include` between our HLSL files |
| `vec2/3/4`, `mix`, `fract`, `mod` | `float2/3/4`, `lerp`, `frac`, `fmod` (careful: `fmod` keeps the sign; use `x - y*floor(x/y)` for GLSL `mod`) |
| world-space vertex (`world_vertex_coords`) | Shader Graph Position node (World) → Custom Function → Transform World→Object → Vertex Position |
| a second varying for the undeformed position | **Custom Interpolator** on the vertex block (`PosWS0`) |
| `EMISSION +=` | Emission output of a Lit graph |
| depth texture (v1.0 reversed-Z convention, Appendix A) | `SampleSceneDepth()` + `LinearEyeDepth(raw, _ZBufferParams)`: compare eye depths, platform-independent |
| `discard` / `ALPHA_SCISSOR` | Alpha Clipping in the graph (ShadowCaster and DepthNormals honour it) |
| `global uniform` / `instance uniform` | global shader values / room id + global arrays |
| `stencil_mode` | Render Objects stencil overrides, or `Stencil {}` in hand-written HLSL (Shader Graph from 6.7) |

### 3.1 Real-to-dream transition (the Undertow front)

**Job:** each night, the real room turns into the dream around the Sleeper, from the pillow outward. The house stays
registered: walls stay where they were and only stretch; the floor never moves.

![Real-to-dream transition in four frames. 1: the real bedroom. 2: a bright meniscus front leaves the pillow and the drowned look spreads behind it. 3: the room floods past the camera with radial smear, walls leaning, wallpaper ink glowing. 4: the settled dream in teal fog with caustic light crawling over every surface.](img/07_transition_strip.png)

**Timeline** (default 2.4 s; "Reduce effects" plays a 0.8 s cross-fade with no smear or CA):

| t | Front radius (m) | What happens | GI | Post |
|---|---:|---|---|---|
| 0.00 | −60 | Real house. The Sleeper settles. | lightmaps, APV scenario 0 | `HomeN_Real` |
| 0.30 | 1.1 | Meniscus leaves the pillow; local caustics; first ink glow | APV blend starts | CA spike |
| 0.65 | 2.9 | Front passes the camera; walls stretch and lean; ceiling rises; fog colour lerps | per-pixel lightmap→APV blend at the front | DreamHDR smear peaks; fog temporal blend 0.75 |
| 1.00 | 40 | Settled dream | APV scenario 1 | `HomeN_Dream` |

**Shader Graph: `SG_RoomSurface` (Lit, Opaque, used by every wall, floor, ceiling and furniture piece)**

| Block | Nodes |
|---|---|
| Vertex | Position (World) → **Custom Function `DreamVertex`** (also adds `FleshOffset`, §3.5) → Transform (World→Object, Position) → Vertex Position. Normal (World) → `FleshNormal` → Vertex Normal. **Custom Interpolator `PosWS0`** = undeformed world position. |
| Fragment inputs | Sample Texture 2D (albedo, sRGB), Sample Texture 2D (packed mask: R metallic, G AO, A smoothness), Normal map, UV1 (lightmap UV), UV3.x (room id), `PosWS0`, Normal (World), View Direction (World) |
| Fragment maths | **`DreamSurface`** (tint, wetness, caustics, ink, meniscus) → **`UndertowApply`** (§3.4) → **`DreamGI`** (§2.3) into Baked GI |
| Outputs | Base Color, Smoothness = 1 − roughness, Normal, Emission, Occlusion, **Baked GI** (Lit target with the *Custom Baked GI* option on) |
| Graph settings | SRP Batcher compatible (no per-renderer properties), Cast Shadows on, Alpha Clipping off. Booleans `_InkFromAlbedo`, `_ProceduralCaustic` are **material floats, not keywords**. |

```hlsl
// Assets/Sleepwalker/Shaders/Include/DreamCommon.hlsl
#ifndef SW_DREAM_COMMON
#define SW_DREAM_COMMON
#include "Noise.hlsl"      // Hash12, VNoise3, Fbm2, Fbm3 (octave count from _SWFbmOctaves, per tier)

float4 _DreamFront;   float _DreamTime;   float _DreamStretch;
float4 _DreamTint, _DreamInk, _DreamCaustic, _DreamLine;
float  _RoomUndertow[16], _RoomBreath[16], _RoomFlesh[16];

// < 0 inside the dream. The noise makes the edge ragged, like damp spreading through paper.
float DreamSD(float3 w)
{
    return length(w - _DreamFront.xyz)
         + (Fbm3(w * 1.7 + float3(0, _DreamTime * 0.1, 0)) - 0.5) * 0.9
         - _DreamFront.w;
}

// Ceiling recedes, walls lean out at the top and sway like weed. The floor (y = 0) never moves (registration).
float3 DreamOffset(float3 w, float a)
{
    float  h = max(w.y, 0.0) / 2.7;
    float3 o = 0;
    o.y  += a * _DreamStretch * h * h * 1.6;
    o.xz += a * _DreamStretch * h * float2(sin(w.y * 1.3 + w.z * 0.8 + _DreamTime * 0.6),
                                           cos(w.y * 1.1 + w.x * 0.9 + _DreamTime * 0.5)) * 0.22;
    float2 outDir = w.xz - _DreamFront.xz;
    o.xz += a * _DreamStretch * outDir * rsqrt(max(dot(outDir, outDir), 1e-6)) * h * h * 0.5;
    return o;
}

float2 Vor(float2 p, float t)
{
    float2 i = floor(p), f = frac(p); float d1 = 8, d2 = 8;
    [unroll] for (int y = -1; y <= 1; y++) [unroll] for (int x = -1; x <= 1; x++) {
        float2 g = float2(x, y);
        float2 o = 0.5 + 0.42 * sin(t + 6.2831 * float2(Hash12(i + g), Hash12(i + g + 17.3)));
        float d = length(g + o - f);
        if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
    }
    return float2(d1, d2);
}
float Caustic(float2 p, float t)
{
    float2 a = Vor(p, t), b = Vor(p * 1.37 + 4.1, t * 1.3 + 2.0);
    float ca = 1 - smoothstep(0, 0.07, a.y - a.x), cb = 1 - smoothstep(0, 0.09, b.y - b.x);
    return ca * ca * 0.6 + cb * cb * 0.4 + ca * cb * 2.0;
}

// ---- Shader Graph entry points ----
void DreamVertex_float(float3 PosWS, out float3 OutWS)
{
    float a = 1 - smoothstep(-0.6, 0.6, DreamSD(PosWS));
    OutWS = PosWS + DreamOffset(PosWS, a);
}

void DreamSurface_float(float3 PosWS0, float3 NormalWS, float3 Albedo, float Rough,
                        float InkFromAlbedo, float WallCaustic, float ProceduralCaustic,
                        UnityTexture2D CausticTex, UnitySamplerState Ss,
                        out float3 AlbedoOut, out float RoughOut, out float3 Emission, out float Dreamness)
{
    float sd = DreamSD(PosWS0);
    float a  = 1 - smoothstep(-0.12, 0.12, sd);
    float lum = dot(Albedo, float3(0.2126, 0.7152, 0.0722));
    AlbedoOut = lerp(Albedo, lum * _DreamTint.rgb * 1.25, a * 0.85);     // keep value, shift hue
    RoughOut  = lerp(Rough, 0.22, a * 0.8);                               // everything is wet in the dream

    float3 n  = SafeNormalize(NormalWS);
    float2 cp = abs(n.y) > 0.6 ? PosWS0.xz : float2(PosWS0.x + PosWS0.z, PosWS0.y);
    float face = n.y > 0.6 ? 1.0 : (n.y < -0.6 ? 0.15 : WallCaustic);
    float cst = ProceduralCaustic > 0.5
        ? Caustic(cp * 3.1, _DreamTime * 0.9)
        : SAMPLE_TEXTURE2D(CausticTex.tex, Ss.samplerstate, cp * 0.45 + _DreamTime * 0.02).r;
    cst *= smoothstep(0.32, 0.72, Fbm2(cp * 0.6 + _DreamTime * 0.05)) * 1.8 * face;

    float ink = InkFromAlbedo > 0.5 ? smoothstep(0.17, 0.09, lum) : 0;
    float3 e = a * (_DreamCaustic.rgb * cst * 0.07
                  + _DreamInk.rgb * ink * (0.55 + 0.45 * sin(_DreamTime * 1.7 + PosWS0.y * 3.0)));
    float line = exp(-abs(sd) * 26.0) * smoothstep(0.25, 0.65, Fbm3(PosWS0 * 6.0 + _DreamTime * 0.3));
    float band = exp(-abs(sd) * 9.0) * 0.035;
    e += _DreamLine.rgb * (line + band) * step(-50.0, _DreamFront.w);
    Emission  = e;
    Dreamness = a;                                                        // feeds DreamGI's blend
}
#endif
```

**Cost and settings:**

| Item | Low/Medium | High/Ultra |
|---|---|---|
| Caustics | 512² tiling texture, 2 offset samples | Procedural Voronoi |
| fbm octaves (`_SWFbmOctaves`, a global int, not a keyword) | 2 / 3 | 5 |
| Vertex stretch | Kit walls subdivided every 40 cm | every 25 cm |
| GPU cost in transition / settled | ≈ 0.4 / 0.2 ms | ≈ 0.6 / 0.35 ms |

**Rules:** the floor never moves. Deforming renderers get **enlarged bounds** (`MeshRenderer.localBounds` grown by 2 m upward
and 0.5 m sideways at build time), or GPU culling drops the stretched tops. The DreamHDR feature does the radial smear on HDR
colour (≤ 8 taps toward screen centre, weight from `_DreamTransitionSmear`).

### 3.2 Ghost house overlay (ghost-lite and Peek)

**Job (02):** show where the real house can hurt the Sleeper while the player watches enemies. **Ghost-lite** is always on:
hazards, rugs, beds, the Sleeper's body and the forecast chevrons. **Walls** appear only in Peek. The real room is placed in the
dream at the registration scale (×2 plan, canon ruling 2).

![Ghost house overlay in a drowned corridor: the real stairs drawn as a pulsing hazard in front of the dream floor, forecast chevrons leading to them, the Sleeper as a warm-white ghost, and the real walls as chalk edge lines (Peek state). Parts behind dream geometry are dimmed with a dither, not hidden.](img/07_ghost_house.png)

| Element | Colour (06 §8) | Style |
|---|---|---|
| Walls, doors, furniture (Peek only) | chalk #B8C8E0 | Crease edges 1.5 px, faint rim, never filled |
| Hazard | red #FF4F45 | Rim + 10 cm contours + **diagonal hatching** + 2 Hz pulse speeding up near the brink |
| Rug / catch | gold #FFC46B | Dotted fill |
| Sleeper's real body | candle white #FFE9C4 | Rim + contours + scan band (uses the Sleeper's skinned mesh) |
| Forecast chevrons | chalk → red on the last step | URP Decal Projectors on a `Ghost` rendering layer |
| Anything hidden by dream geometry | same × 0.25 | 2×2 checker dither: "behind", never invisible |

*Prototype note:* the lab image now uses these ship colours (red hatched hazard, chalk walls, chevrons chalk then red, a sculpted candle-white Sleeper). Earlier versions used an amber hazard; amber now means enemy tell.

**Shader Graph: `SG_Ghost`** (Unlit, Transparent, **Blend Additive**, **Depth Test Always**, Depth Write off, Render Face Both).
Barycentrics come from **UV2.xyz**, baked by the `GhostMeshImporter` AssetPostprocessor: it splits vertices so every triangle
has (1,0,0), (0,1,0), (0,0,1), and pushes a component to 2 on edges whose dihedral angle is < 25° (hidden edges). Skinned
meshes keep UV2 through skinning, so the Sleeper's ghost works the same way.

```hlsl
// Assets/Sleepwalker/Shaders/Include/Ghost.hlsl
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"
float _Peek; float _DreamTime;

void Ghost_float(float3 PosWS, float3 Bary, float4 ScreenPos, float3 Col, float Hazard,
                 float FillLines, float WallsOnlyInPeek, float LinePx, out float3 Out)
{
    // Hidden test in linear eye depth, so it works on D3D, Vulkan and GL alike.
    float2 uv      = ScreenPos.xy / ScreenPos.w;
    float  sceneZ  = LinearEyeDepth(SampleSceneDepth(uv), _ZBufferParams);
    float  fragZ   = -TransformWorldToView(PosWS).z;
    float  hidden  = step(sceneZ + 0.02, fragZ);

    float3 d    = fwidth(Bary);
    float3 e3   = smoothstep(0, d * LinePx, Bary);
    float  edge = 1 - min(min(e3.x, e3.y), e3.z);

    float3 n   = SafeNormalize(cross(ddx(PosWS), ddy(PosWS)));
    float3 v   = SafeNormalize(_WorldSpaceCameraPos - PosWS);
    float  rim = pow(1 - abs(dot(n, v)), 3);
    float  contour = smoothstep(0.93, 1.0, abs(sin(PosWS.y * 31.4159)));          // every 10 cm
    float  scanT   = frac(PosWS.y * 0.25 - _DreamTime * 0.35) - 0.5;
    float  scan    = exp(-scanT * scanT * 220.0);
    float  hatch   = step(0.5, frac((PosWS.x + PosWS.y + PosWS.z) * 8.0)) * Hazard; // pattern, not colour alone

    float a = edge * 0.9 + FillLines * (rim * 1.1 + contour * 0.3 + scan * 0.3 + hatch * 0.25);
    float3 c = lerp(Col, float3(1.0, 0.31, 0.27) * 3.0, Hazard);                     // hazard red, HDR
    a *= lerp(1, 1 + 0.6 * sin(_DreamTime * lerp(6.0, 12.0, Hazard)), Hazard);
    float checker = fmod(floor(ScreenPos.x / ScreenPos.w * _ScreenParams.x)
                       + floor(ScreenPos.y / ScreenPos.w * _ScreenParams.y), 2.0);
    a *= lerp(1, 0.22 + 0.18 * checker, hidden);
    a *= lerp(1, _Peek, WallsOnlyInPeek);
    Out = c * a;
}
```

**Peek** (02): over `PEEK_CLOSE` (0.25 s), `_Peek` rises; SW Final drains the dream to 15% saturation and 35% value; a
Gaussian Depth of Field override (near blur only) fades in through the `SW_Peek` volume; wall lines fade in. Opening reverses
over `PEEK_OPEN` (0.15 s). The rules own the slow-down (`PEEK_SPEED`); the renderer only shows it. The sibling project's
`SleeperView` currently toggles a `ghostHouse` GameObject on Peek. It becomes: ghost-lite objects always active, wall pieces
fading through `_Peek`.

**Lull ring readability:** the ring is UI Toolkit, drawn after everything. Nothing in the dream post (CA, vignette,
desaturation) touches it, and SW Final leaves a 160 px circle at the screen centre undesaturated.

**Cost:** ≈ 0.25 ms ghost-lite, ≈ 0.45 ms with all walls in Peek, at Medium. ≤ 120 ghost meshes per room, combined per room at
build time.

### 3.3 The Tether

**Job (02):** a glowing thread from Theo's left hand to the Sleeper that shows where the body is and its state: held #5FD3D0 →
brink #FF7A2E → into a hazard #FF4F45 → rested #FFC46B.

![The Tether in a drowned living room: a thin glowing thread from Theo's left hand across the flooded floor to the Sleeper's ghost, with pulses running toward her, a cold doorway shaft behind, and the thread staying readable at 7 m.](img/07_tether.png)

**Replace the `LineRenderer`.** The sibling `SleeperView` draws the Tether as a 3-point LineRenderer. LineRenderer billboards
go flat and thin at grazing angles and can't do pixel-width rules. The ship Tether is `TetherRenderer.cs`: a **static tube mesh
built once** (48 segments × 6 sides, UV0.x along, UV0.y around) and placed on the curve by the vertex shader. Two
MeshRenderers share it: **core** and **halo** (3× radius, softer). A third, `hidden`, draws only where the thread is behind
geometry, at 25% with the checker. Bounds are set to a 40 m box so culling never drops it.

**Shader Graph: `SG_Tether`** (Unlit, Transparent, Additive, Depth Write off; `hidden` variant: Depth Test Greater).
Vertex: UV0 → **Custom Function `TetherVertex`** → Transform World→Object → Vertex Position; outputs a Custom Interpolator
`TetherT` (position along) and `Facing`. Fragment: **`TetherFrag`**. A **MotionVectors** pass is on, so STP/TAA tracks the
moving thread.

```hlsl
// Assets/Sleepwalker/Shaders/Include/Tether.hlsl
float4 _TetherA, _TetherB, _TetherCol; float _TetherTension, _TetherPxToM, _DreamTime;

float3 TetherCurve(float s)
{
    float  len = length(_TetherB.xyz - _TetherA.xyz);
    float  sag = lerp(0.45, 0.03, _TetherTension) * len * 0.12;
    float3 p   = lerp(_TetherA.xyz, _TetherB.xyz, s);
    p.y -= sag * 4.0 * s * (1.0 - s);
    float w = 0.04 * (1.0 - _TetherTension) * sin(3.14159 * s);       // slow standing wave: never a laser
    p.x += w * sin(s * 9.0 + _DreamTime * 0.7);
    p.y += w * 0.6 * sin(s * 13.0 + _DreamTime * 0.9);
    return p;
}

void TetherVertex_float(float2 UV, float Halo, out float3 PosWS, out float T, out float Dist)
{
    T = UV.x;
    float3 p  = TetherCurve(T);
    float3 tg = SafeNormalize(TetherCurve(min(T + 0.01, 1)) - TetherCurve(max(T - 0.01, 0)));
    float3 up = abs(tg.y) > 0.95 ? float3(1, 0, 0) : float3(0, 1, 0);
    float3 nx = SafeNormalize(cross(up, tg));
    float3 ny = cross(tg, nx);
    float  ang = UV.y * 6.28318;
    Dist = length(_WorldSpaceCameraPos - p);
    float r = max(0.006, 1.5 * 0.5 * _TetherPxToM * Dist) * lerp(1.0, 3.0, Halo);   // never under 1.5 px
    PosWS = p + (nx * cos(ang) + ny * sin(ang)) * r;
}

void TetherFrag_float(float T, float Dist, float Facing, float Halo, out float3 Out)
{
    float far  = saturate(Dist / 3.0);
    float core = Halo > 0.5 ? pow(Facing, 1.2) : pow(Facing, lerp(6.0, 0.8, far)) * (1.0 + far);
    float sp = lerp(0.35, 1.1, _TetherTension), fq = lerp(5.0, 11.0, _TetherTension);
    float pt = frac(T * fq - _DreamTime * sp) - 0.5;
    float pulse  = exp(-pt * pt * 160.0);                                   // runs hand -> Sleeper
    float fib    = 0.75 + 0.25 * sin(T * 900.0 + _DreamTime * 9.0 + Facing * 4.0);
    float origin = exp(-T * 40.0) * 0.8;                                    // hot where it leaves the hand
    float e = core * fib * (1.0 + 2.5 * pulse) + origin;
    e *= Halo > 0.5 ? 0.3 * smoothstep(0.25, 1.5, Dist) : 1.0;
    e *= smoothstep(1.0, 0.97, T);
    Out = _TetherCol.rgb * e;
}
```

`Facing` = `abs(dot(normalWS, viewDirWS))`, with the tube normal computed in `TetherVertex` the same way as the radial offset.

| State (02) | `_TetherCol` | Pulse speed | Extra |
|---|---|---|---|
| Held | #5FD3D0 × 2.2 | 0.35 | |
| Brink | #FF7A2E × 2.4 | 1.1 | Hand-end light orange, 0.5 Hz throb; dashed in colour-blind modes (06) |
| Into a hazard | #FF4F45 × 2.6 | 1.4 | Matches the red ring notches and chevrons |
| Rested | #FFC46B × 2.0 | 0.2 | Winds onto the wrist as a gold thread |
| Steer spent | lavender #CDB8FF flash 0.3 s | | `_LucidityPulse` |

**Cost:** < 0.05 ms (three 576-vertex tubes) plus one unshadowed point light.

### 3.4 Undertow damp creep

**Job:** the Undertow spreads "like damp through walls" (canon). Water climbs the walls as a night goes badly: the ambient
danger meter, with no UI.

![Undertow damp creep on a wallpapered corner: a ragged wet front with capillary fingers, wet-darkened paper with a dirt rim at the front, older salt tide marks above, blistered paper catching the lamp's specular, black-green mould and faint teal glints where the dream leaks through the seams.](img/07_damp_creep.png)

Layers are unchanged from v1.0: wet front with capillary fingers, wet darkening, wet gloss, dirt rim, three tide marks, mould,
runnels, blisters, seam glint (≤ 0.08 teal). The level comes from `_RoomUndertow[roomId]` (0 m dry → 2.2 m), rises ≤ 0.1 m/s,
never drops in a night.

```hlsl
// Assets/Sleepwalker/Shaders/Include/Undertow.hlsl   (needs Noise.hlsl and DreamCommon.hlsl)
float UwFront(float s, float lvl)
{
    return lvl + (Fbm2(float2(s * 0.9, 3.1)) - 0.5) * 0.55 + 0.36 * pow(Fbm2(float2(s * 5.0, 7.7)), 3.0);
}
float UwWet(float2 p, float lvl)
{
    float fingers = pow(max(0.0, Fbm2(float2(p.x * 7.0, p.y * 1.3)) - 0.45), 1.5) * 1.6;
    return smoothstep(0.0, 0.18, UwFront(p.x, lvl) + fingers * 0.35 - p.y);
}
float UwTide(float2 p, float lvl)
{
    float m = 0;
    [unroll] for (int i = 1; i <= 3; i++) {
        float l = lvl + 0.22 * i + (Fbm2(float2(p.x * 0.8 + i * 13.0, 1.0)) - 0.5) * 0.5;
        float d = abs(p.y - l);
        m += exp(-d * d * 20000.0) * (0.35 - 0.08 * i);
    }
    return m * smoothstep(0.35, 0.65, Fbm2(p * float2(4.0, 0.6)));
}

void UndertowApply_float(float3 PosWS0, float3 NormalWS, float RoomId, float3 Albedo, float Rough, float3 Emission,
                         out float3 AlbedoOut, out float RoughOut, out float3 EmissionOut, out float3 NormalOut)
{
    float  lvl = _RoomUndertow[(int)RoomId];
    float2 p   = float2(PosWS0.x + PosWS0.z, PosWS0.y);
    float wet  = UwWet(p, lvl);
    float tide = UwTide(p, lvl) * (1 - wet);
    float fy   = UwFront(p.x, lvl);
    float rim  = exp(-pow((p.y - fy) * 14.0, 2.0)) * 0.6;
    float mould = smoothstep(0.62, 0.8, Fbm2(p * 14.0)) * smoothstep(0.45, 0.0, abs(p.y - fy + 0.05)) * 0.9
                + smoothstep(0.7, 0.85, Fbm2(p * 30.0 + 4.0)) * wet * 0.5;
    float3 a = lerp(Albedo, pow(Albedo, 2.2) * 0.8 * float3(0.9, 1.0, 0.95), wet * 0.85);
    a = lerp(a, float3(0.30, 0.27, 0.20), saturate(tide));
    a = lerp(a, float3(0.09, 0.07, 0.04), rim);
    AlbedoOut = lerp(a, float3(0.025, 0.035, 0.02), saturate(mould));
    RoughOut  = lerp(Rough, 0.18, wet);

    // Blisters: finite-difference bump in a basis built from the WORLD normal (mesh tangents can be missing: v1.0's black wall).
    float3 n  = SafeNormalize(NormalWS);
    float3 t1 = SafeNormalize(cross(n, abs(n.y) > 0.9 ? float3(1, 0, 0) : float3(0, 1, 0)));
    float3 t2 = cross(n, t1);
    float  e  = 0.01;
    float  b0 = smoothstep(0.55, 0.75, Fbm2(p * float2(9, 7))) * 0.6 * smoothstep(0, 0.3, wet);
    float  bx = smoothstep(0.55, 0.75, Fbm2((p + float2(e, 0)) * float2(9, 7))) * 0.6 * smoothstep(0, 0.3, wet);
    float  by = smoothstep(0.55, 0.75, Fbm2((p + float2(0, e)) * float2(9, 7))) * 0.6 * smoothstep(0, 0.3, wet);
    NormalOut = SafeNormalize(n - (t1 * (bx - b0) + t2 * (by - b0)) / e * 0.004);

    float seam = smoothstep(0.82, 0.95, Fbm2(p * float2(22.0, 3.0))) * wet;
    EmissionOut = Emission + float3(0.15, 0.55, 0.55) * seam * 0.08 * (0.7 + 0.3 * sin(_DreamTime * 2.0 + p.x * 5.0));
}
```

`NormalOut` is world space, so the graph's Fragment Normal Space is set to **World** for `SG_RoomSurface`, and the albedo-map
normal is transformed to world before `UndertowApply`. **Cost:** ≈ 0.15 ms at Medium. On Low, mould and runnels come from a
1K detail texture.

### 3.5 Breathing and melting walls

**Job:** Soft Ruin (06): rooms behave like bodies. A wall inhales and exhales, ribs press through the paper, the top sags and
drips like wet paper. It must look pulled by a hand, never like a broken mesh.

![A breathing, melting wall: an elliptical bulge with arcing ribs pressing through the wallpaper and a faint warm glow where it stretches thinnest; to the left the paper and the wall clock melt and drip down to pool on the floor.](img/07_breathing_wall.png)

Per-wall parameters (centre, outward normal, radius, melt band) can't be global, and MaterialPropertyBlocks are banned, so each
breathing wall gets **its own material instance** of `SG_RoomSurface` with `_FleshOn = 1` and its parameters. One material per
breathing feature, ≤ 4 in view: the SRP Batcher still batches them by shader variant. `_FleshBreath` (global) is the breathing
phase from the rules (4 s calm, 2 s stirring, held 0.5 s on a heavy hit).

```hlsl
// Assets/Sleepwalker/Shaders/Include/Flesh.hlsl   (per-material values live in the graph's UnityPerMaterial block)
float _FleshBreath;

float3 FleshField(float3 w, float3 C, float3 Out, float R, float Melt, float MeltTop, float2 MeltX, out float stretch)
{
    float3 d    = w - C;
    float3 side = SafeNormalize(cross(float3(0, 1, 0), Out));
    float2 q    = float2(dot(d, side) / R, d.y / (R * 0.8));
    float bulge = exp(-dot(q, q) * 2.2) * 0.22 * _FleshBreath;
    float ribs  = 0;
    [unroll] for (int k = -2; k <= 2; k++) { float yy = q.y - k * 0.32 - q.x * q.x * 0.25; ribs += exp(-yy * yy * 120.0); }
    ribs *= exp(-dot(q, q) * 1.6) * 0.04 * _FleshBreath;
    float3 off = Out * (bulge + ribs);
    float sx   = dot(w, side);
    float band = smoothstep(MeltX.x, MeltX.x + 0.1, sx) * smoothstep(MeltX.y, MeltX.y - 0.1, sx);
    float drip = 0.5 + 0.5 * VNoise3(float3(sx * 9.0, 0, 0));
    float sag  = Melt * band * drip * smoothstep(0.0, MeltTop, w.y) * 0.9;
    off.y -= sag;
    off   += Out * smoothstep(0.25, 0.0, w.y) * sag * 0.6;                 // pool spreads at the floor
    stretch = bulge * 4.0 + sag;
    return off;
}

// Shader Graph entry: offset + rebuilt normal (3 field calls, guarded). Output Stretch drives a sub-60%-saturation glow.
void FleshVertex_float(float3 PosWS, float3 NormalWS, float On, float3 C, float3 Out, float R, float Melt,
                       float MeltTop, float2 MeltX, out float3 OffsetWS, out float3 NormalOut, out float Stretch)
{
    OffsetWS = 0; NormalOut = NormalWS; Stretch = 0;
    if (On < 0.5) return;
    float s1, s2;
    float3 off = FleshField(PosWS, C, Out, R, Melt, MeltTop, MeltX, Stretch);
    float3 t1 = SafeNormalize(cross(NormalWS, abs(NormalWS.y) > 0.9 ? float3(1, 0, 0) : float3(0, 1, 0)));
    float3 t2 = cross(NormalWS, t1);
    float  e  = 0.02;
    float3 p0 = PosWS + off;
    float3 p1 = PosWS + t1 * e + FleshField(PosWS + t1 * e, C, Out, R, Melt, MeltTop, MeltX, s1);
    float3 p2 = PosWS + t2 * e + FleshField(PosWS + t2 * e, C, Out, R, Melt, MeltTop, MeltX, s2);
    float3 nn = cross(p1 - p0, p2 - p0);
    float  l2 = dot(nn, nn);
    if (l2 > 1e-12) NormalOut = nn * rsqrt(l2) * sign(dot(nn, NormalWS));
    OffsetWS = off;
}
```

**Rules:** subdivide to 10–20 cm **only inside the deforming area** (06). Bounds grown by 1 m. The ShadowCaster pass runs the
same vertex graph, so shadows breathe with the wall. A breathing wall is **never Occluder Static** (§4.5). The glow colour is
chosen per home by 06 below 60% saturation, so it never reads as hazard red. **Cost:** ≈ 0.1 ms at Medium.

### 3.6 Impossible geometry

Teleports and looping corridors are **rules** (02, 09), run deterministically. The renderer only makes them seamless.

![Impossible geometry and enemy dissolve in the dream bedroom: the wardrobe door opens onto a dusk lake and pier (a render-target portal into another scene), while a wraith struck in the chest burns away from the hit point in a thin teal-white band, shedding motes.](img/07_portal_dissolve.png)

| # | Technique | Use for | Cost (Medium) | URP route |
|---|---|---|---:|---|
| 1 | Vertex stretch (§3.1) | Seven-metre doors, endless ceilings | in 3.1 | `SG_RoomSurface` |
| 2 | Interior mapping | Rooms through windows, keyholes, letterbox slots | 0.05 ms | `SG_InteriorMap` on a quad (cubemap parallax) |
| 3 | **Stencil portals** | "Bigger inside" wardrobes, a bath with no bottom | 0.1–0.3 ms | 3 Render Objects features |
| 4 | **Render-target portals** | A door onto another place (the lake), mirrors | 1.5–3.0 ms | Second camera, oblique near plane |

**Stencil portals with Render Objects.** The interior sits physically inside the wall behind the wardrobe. Layers:
`PortalMask`, `PortalOccluder`, `PortalInterior`. The Universal Renderer's **Opaque Layer Mask excludes all three.**

| Order | Render Objects feature | Event | Layer | Overrides |
|---:|---|---|---|---|
| 1 | `PortalMask` | BeforeRenderingOpaques | PortalMask | Material `M_StencilMask` (ColorMask 0, ZWrite Off). Stencil: Ref 1, Comp Always, Pass Replace |
| 2 | `PortalOccluder` | BeforeRenderingOpaques | PortalOccluder (the wall behind the door) | Stencil: Ref 1, Comp NotEqual |
| 3 | `PortalInterior` | AfterRenderingOpaques | PortalInterior | Stencil: Ref 1, Comp Equal. Depth: test LessEqual, write on |

Interiors get full Forward+ lighting (unlike the v1.0 plan in Appendix A, where stencil forced them into the transparent pass). They miss the
depth prepass, so they get **no SSAO** and the fog treats them at the wall's depth. Rule: **interiors ≤ 30 m², ≤ 150 draws,
lit by unshadowed lights.** On 6.7, Shader Graph stencil can replace features 1–2.

**Render-target portals** (the wardrobe onto the lake):

```csharp
// PortalView.cs: drawing only. The rules decide when Theo crosses; this only shows the other side.
void LateUpdate()
{
    // Camera pose relative to the portal pair, turned to face out of the other portal.
    Matrix4x4 m = other.localToWorldMatrix * Matrix4x4.Rotate(Quaternion.Euler(0, 180, 0))
                * self.worldToLocalMatrix * main.transform.localToWorldMatrix;
    portalCam.transform.SetPositionAndRotation(m.GetPosition(), m.rotation);

    // Oblique near plane on the far portal, so nothing between the camera and that portal draws.
    var plane  = new Plane(-other.forward, other.position);
    var clipWS = new Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.distance);
    var clipCS = Matrix4x4.Transpose(portalCam.cameraToWorldMatrix) * clipWS;
    portalCam.projectionMatrix = main.CalculateObliqueMatrix(clipCS);
}
```

- The camera renders into an HDR RenderTexture at ½ res (Medium), with its own **`PortalRenderer`** (no volumetric fog, no
  SSAO, URP distance fog instead). Post-processing is off on the portal camera; the main camera tonemaps the result, so colours
  match through the opening.
- The portal surface (`SG_PortalView`) samples the texture at **screen UV**, so perspective matches exactly.
- 15 Hz updates when the player is more than 4 m away. **One active render-target portal at a time.** Low uses a
  pre-captured panorama with interior-mapping parallax.
- **Seamless crossing:** when the rules teleport Theo, velocity, view angles and Tether anchors are transformed by the same
  portal matrix on the same frame, and STP/TAA history is reset for that frame (`UniversalAdditionalCameraData.resetHistory`).

### 3.7 Enemy dissolve (skinned enemies)

**Job:** a killed enemy comes apart from where it was hit. The burn edge is the only time a dead enemy glows: teal-white,
never amber (tells) or red (hazards).

**Field:** `f(x) = |x − hit| × 0.42 + (fbm(x × 5) − 0.5) × 0.55 + (fbm(x × 19) − 0.5) × 0.12`, cut where `f < _Dissolve`.
`_Dissolve` runs 0 → 1.4 over 0.6–0.9 s.

**Skinned-mesh detail:** in Shader Graph, a skinned mesh's object-space position is the *animated* position, so a field in
that space swims as limbs move. The `MeshyImport` post-processor (`Editor/MeshyAnimators.cs`, ch11 §11.6) therefore copies each vertex's **bind-pose position into
UV2.xyz** (UV channels are not skinned). The field uses UV2. On the killing blow, `EnemyView.cs` calls
`SkinnedMeshRenderer.BakeMesh` once, finds the vertex nearest the hit point, and sets `_HitPos` to that vertex's UV2. That is a
one-off cost of about 0.1–0.2 ms per kill.

**Shader Graph: `SG_Enemy`** (Lit, Opaque, **Alpha Clipping on**, threshold 0.5): UV2 → **`Dissolve`** → Alpha and an emission
add. Per-enemy `_Dissolve`, `_HitPos` and `_TellGlow` live on a **material instance per spawned enemy** (SRP Batcher friendly).

```hlsl
// Assets/Sleepwalker/Shaders/Include/Dissolve.hlsl
void Dissolve_float(float3 RestPos, float3 HitPos, float Amount, float3 BurnCol, out float Alpha, out float3 Emission)
{
    float f  = length(RestPos - HitPos) * 0.42 + (Fbm3(RestPos * 5.0) - 0.5) * 0.55 + (Fbm3(RestPos * 19.0) - 0.5) * 0.12;
    float dv = f - Amount;
    Alpha    = step(0.0, dv);                                  // alpha clip: correct shadows and depth
    float band  = 1 - smoothstep(0.0, 0.018, dv);
    float ember = 1 - smoothstep(0.0, 0.07, dv);
    Emission = BurnCol * (band * 6.0 + ember * ember * 0.36) * step(0.001, Amount);
}
```

**Motes:** a **VFX Graph** that spawns from a baked point cache of the mesh surface, keeps only points near the threshold
(same field, in a VFX Graph custom HLSL block), drifts up and toward the Sleeper's side, life 1.2 s. Limits 300 / 600 / 900
(Medium / High / Ultra), 120 on Low. **Cost:** ≈ 0.05 ms shader + ≈ 0.2 ms VFX while active; ≤ 3 dissolves at once.

### 3.8 Dream FX budget summary (Medium, 1080p)

| Effect | Settled | Peak | Concurrency rule |
|---|---:|---:|---|
| Dream surface (front, ink, caustic, GI blend) | 0.20 | 0.40 (transition) | always |
| Damp | 0.15 | 0.15 | always |
| Ghost-lite / Peek | 0.25 | 0.45 | Peek replaces combat motes |
| Tether | 0.05 | 0.05 | always |
| Breathing / melting walls | 0.10 | 0.15 | ≤ 4 in view |
| Dissolve + motes | 0.00 | 0.25 | ≤ 3 at once |
| Stencil portal | 0.10 | 0.30 | ≤ 2 in view |
| DreamHDR + SW Final passes | 0.10 | 0.25 | always |
| **Total** | **0.95** | **1.40** | **Budget 1.4 ms** |

Render-target portals (1.5–3.0 ms) don't fit this budget. On Medium a portal borrows from fog and SSAO: while it is in view, its
room drops fog to ¼ res and SSAO off.

---

## 4. Performance budgets

### 4.1 Tiers (canon ruling 6)

![Quality tiers in Unity 6 URP: one URP Asset, one Universal Renderer and one Volume override per tier. Cell shade shows GPU cost.](img/07_unity_tiers.png)

| Tier | Reference GPU | Resolution · rate | Frame target | Graphics API |
|---|---|---|---:|---|
| **Low** | Steam Deck (RDNA2 APU), GTX 1050 Ti, Iris Xe | 1280×800 · 40 fps (FSR 1 at 0.75) | 25.0 ms | D3D11 via DXVK or Vulkan (decided at G2) |
| **Medium** (min spec) | GTX 1060 6 GB | 1920×1080 · 60 fps | 16.7 ms | D3D12 (D3D11 fallback) |
| **High** (target) | RTX 3070 | 2560×1440 · 60 fps | 16.7 ms | D3D12 |
| **Ultra** | RTX 4080 | 1440p native or 4K STP · 60 fps | 16.7 ms | D3D12, HDR output option |

**Implementation:** four **URP Assets** (`URP_Low` … `URP_Ultra`), each assigned to a Quality level, each pointing at a
Universal Renderer with the right feature set (`UR_Low` has no SSAO feature and quarter-res fog). Shared renderer features are
the same ScriptableObject assets referenced by all four, with per-tier settings read from a `RenderTierSettings` asset.

### 4.2 GPU time per pass [start]

![GPU frame budget per tier for Unity 6 URP, in milliseconds per pass, with headroom to each tier's frame-time target.](img/07_urp_frame_budget.png)

| Pass (ms) | Low | Medium | High | Ultra |
|---|---:|---:|---:|---:|
| Depth prepass + opaque (incl. skinning) | 9.0 | 5.8 | 5.0 | 4.6 |
| Shadows | 2.6 | 2.2 | 1.8 | 2.0 |
| GI sampling (lightmaps + APV) + probes | 0.8 | 0.8 | 1.0 | 1.2 |
| SSAO | 0 | 0.9 | 1.1 | 1.3 |
| Volumetric fog | 2.4 | 1.6 | 1.6 | 2.0 |
| Dream FX (§3.8) | 2.2 | 1.4 | 1.2 | 1.2 |
| Post (Uber, SW Final) + AA/upscale | 2.6 | 1.3 | 1.6 | 1.8 |
| **Used** | **19.6** | **14.0** | **13.3** | **14.1** |
| **Headroom** | 5.4 | 2.7 | 3.4 | 2.6 |

No pass borrows another pass's headroom without a written trade in the profiling log.

**CPU budget (60 fps):** main thread ≤ 8 ms (rules tick ≤ 1 ms, game scripts ≤ 3 ms, animation ≤ 1 ms), render thread ≤ 6 ms.
**Graphics Jobs on, Split mode on D3D12.** On the Deck (40 fps) the main thread may take 12 ms.

### 4.3 Scene budgets per frame

| Item | Low | Medium | High | Ultra | Note |
|---|---:|---:|---:|---:|---|
| Batches incl. shadows (Frame Debugger / stats) | 1,200 | 2,000 (aim 1,200) | 3,000 | 3,500 | 06 §14 for Medium |
| SetPass calls | 200 | 300 | 400 | 450 | SRP Batcher cost driver: shader variants, not materials |
| Visible triangles | 0.8 M | 1.2 M | 2.5 M | 4.0 M | 06 |
| Skinned characters on screen | 6 | 10 | 10 | 12 | Sleeper + ≤ 8 enemies (06) + hands |
| Skinned vertices per frame | 120 k | 230 k | 300 k | 400 k | §6.4 |
| Shadow-casting additional lights in view | 1 | 3 | 4 | 5 | Point = 3 spots |
| Unshadowed lights in view (Forward+) | 12 | 24 | 32 | 48 | 06 |
| VFX Graph particles alive | 2,500 | 6,000 | 10,000 | 15,000 | 06 |
| URP decals | 60 | 120 | 200 | 250 | 06 |
| VRAM total | ≤ 2.5 GB | ≤ 3.5 GB | ≤ 6 GB | ≤ 10 GB | Deck shares 16 GB system RAM |
| Texture memory per home (mip streaming) | 500 MB | 900 MB | 1.6 GB | 2.5 GB | 06 |
| Max texture size (Quality → Global Mipmap Limit) | 1K | 2K | 2K (hero 4K) | 4K | |

### 4.4 Batching: SRP Batcher and GPU Resident Drawer

| Object kind | Path | Rules |
|---|---|---|
| Static room kit, props, furniture | **GPU Resident Drawer** (instanced BRG) | MeshRenderer only. No MaterialPropertyBlocks. Shaders SRP Batcher compatible. Static batching **off** (the docs advise it with GRD). |
| Repeated small props (letters, bottles, chalk, teeth) | GRD instancing automatically | Same mesh + same material = one instanced draw |
| Deforming walls | GRD; bounds enlarged at build time | Breathing walls use their own material instance |
| Skinned characters (code-built) | **SRP Batcher** | GRD doesn't take SkinnedMeshRenderers. One material per enemy instance is fine. |
| Ghost meshes | GRD | Combined per room at build |
| Tether, portals | plain MeshRenderer | Few draws |

**Project settings:** Graphics → Shader Stripping → *BatchRendererGroup Variants* = **Keep All**. URP Asset → SRP Batcher on,
GPU Resident Drawer = **Instanced Drawing**, GPU Occlusion Culling on (Medium and up). Lighting → *Fixed Lightmap Size* on,
*Use Mipmap Limits* off (GRD advice). Build times grow with BRG variants; that's accepted.

### 4.5 LOD, culling and occlusion

- **Props:** **Mesh LOD** (6.2+) generated at import, screen-size thresholds per tier through the Mesh LOD bias. Dream pieces
  whose bend is the art (stretch doors, breathing walls) are **excluded** and keep authored loops (06).
- **Characters:** authored **LOD Groups** (§6.3), because Mesh LOD always skins LOD0.
- **Occlusion:** Unity's baked occlusion culling per home from **static, non-deforming walls only** (Occluder Static). Breathing
  walls are never occluders. GPU occlusion culling (GRD) adds dynamic occlusion on Medium and up.
- **Room activation:** `RoomGraph.cs` keeps the current room, its neighbours through open doors and rooms seen through active
  portals enabled. All others are disabled (no draws, no shadow updates). Practical lights in disabled rooms are disabled.
- **Deforming meshes** have enlarged bounds so frustum and GPU culling stay correct.

### 4.6 Shader and PSO stutter

- **Rule:** no frame over 50 ms after the first 3 s of a home.
- Dream effects are **uniforms, not keywords**. Every room shares one `SG_RoomSurface` variant set.
- **Strip variants:** URP Asset feature flags off for unused features; `IPreprocessShaders` strips debug and editor variants.
- **PSO warm-up:** record a **`GraphicsStateCollection`** trace per home during a scripted fly-through, store it in
  `Assets/Sleepwalker/PSO/HomeN_<API>.graphicsstate`, and warm it on that home's loading screen (D3D12 and Vulkan).
  Shader Variant Collections are the D3D11 fallback.

### 4.7 How we measure

| Tool | What for |
|---|---|
| Unity Profiler + **Profile Analyzer** | CPU per system; GPU module where supported |
| `FrameTimingManager` + `ProfilerRecorder` (GPU frame time, batches, SetPass, triangles, VRAM) | Logged each second in development builds to `perf.csv` |
| **Frame Debugger** and **Render Graph Viewer** | Pass order, batch breaks (why the SRP Batcher split), transient textures |
| PIX (D3D12), RenderDoc (D3D11/Vulkan), Radeon GPU Profiler on the Deck | Per-pass GPU timing, overdraw, NaN hunting |
| `tools/ci/perf_report.py` (09) | p50/p95/p99 from a fixed 60 s fly-through per test scene |
| Reference machines | Developer PC; a GTX 1060 6 GB box (also the CI GPU runner); a Steam Deck |

The three.js lab ran on a software GPU, so its timings mean nothing. All [start] numbers are planning estimates. **Gate G2
replaces them with measured numbers.**

---

## 5. First-person viewmodel in URP

### 5.1 Requirements (02, 06)

- World FOV **90° horizontal** (02, slider 70–110°). Hands and weapons at a **70° viewmodel FOV** (06).
- Hands **never clip** into walls, doors or enemies.
- Hands are **lit by the world** (key, practicals, Tether light, fog colour) and receive world shadows. Never emissive.
  A camera fill ≤ 5% of key on the `Viewmodel` rendering layer.
- Screen share ≤ 18% at rest, ≤ 30% mid-swing.
- The Tether leaves the **left hand** and must look attached across FOV settings.

### 5.2 Options in URP

| Option | How | Pros | Cons | Verdict |
|---|---|---|---|---|
| **A. Own projection in the hand shader** | `SW/ViewmodelLit` (hand-written HLSL, a copy of URP Lit's forward pass) outputs clip position from `_VMProjection` and squashes depth into the nearest 5% | One camera, one draw per mesh. World lights and **world shadows** (the hand's true world position is used for lighting). No clipping. | Hand-written shader to keep in step with URP updates. Needs its own MotionVectors pass for STP/TAA. | **Chosen** |
| B. Render Objects with camera override | A Render Objects feature draws the `Viewmodel` layer AfterRenderingOpaques with *Camera → Field of View = 70*, Shader Graph hands | No custom shader; Unity's documented FPS pattern | No depth clear in Render Objects: either depth test Always (hand self-sorting errors) or clipping. Motion vectors use the world FOV. | **Fallback** if A fails G5 |
| C. Camera stacking (Overlay camera) | Second camera renders hands over the base camera | Easiest to reason about | Second cull and renderer setup (~0.3–0.6 ms CPU). Hand shadows only with the overlay's own shadow pass. Post and AA interplay to manage. | Rejected |

### 5.3 Viewmodel shader (option A)

```hlsl
// Assets/Sleepwalker/Shaders/ViewmodelLit.shader  (forward pass vertex; the rest is URP Lit's ForwardLit pass)
float4x4 _VMProjection;        // GL.GetGPUProjectionMatrix(Matrix4x4.Perspective(fovY70, aspect, 0.01, 10), true)
float4x4 _VMProjectionPrev;    // last frame's, for the MotionVectors pass

float4 ViewmodelClip(float3 posWS, float4x4 proj, float4x4 view)
{
    float4 clip = mul(proj, mul(view, float4(posWS, 1.0)));
#if UNITY_REVERSED_Z
    clip.z = (0.95 + 0.05 * (clip.z / clip.w)) * clip.w;           // D3D/Vulkan/Metal: near = 1 → hands in [0.95, 1]
#else
    clip.z = (-1.0 + 0.05 * (clip.z / clip.w + 1.0)) * clip.w;     // OpenGL: near = -1 → hands in [-1, -0.9]
#endif
    return clip;
}

Varyings LitPassVertexViewmodel(Attributes input)
{
    Varyings o = LitPassVertex(input);                              // URP's own: fills positionWS, normals, shadow coords
    o.positionCS = ViewmodelClip(o.positionWS, _VMProjection, UNITY_MATRIX_V);
    return o;                                                       // lighting and shadows use the TRUE positionWS
}
```

**Settings for viewmodel meshes:** Cast Shadows **off** (the shadow pass would use the world projection), Receive Shadows on,
layer `Viewmodel`, rendering layer `Viewmodel` (for the fill light), bounds grown by 1 m. **No DepthOnly/DepthNormals pass**:
hands stay out of the prepass, so SSAO doesn't darken the world behind them or reconstruct wrong positions from the squashed
depth. The fog feature composites using the depth **after** opaques, where the hands sit at their squashed near depth, so they
get almost no fog (they are 0.5 m away). `ViewmodelCamera.cs` rebuilds `_VMProjection` when the window or FOV setting changes,
and copies last frame's into `_VMProjectionPrev`.

**MotionVectors pass:** same `ViewmodelClip` for current and previous (with `_VMProjectionPrev` and the previous view
matrix), so STP/TAA tracks the hands. Gate G5 checks ghosting mid-swing on High.

**Sway and bob** are drawing only, driven by the rules' movement state, with the reduced-motion preset (02).

### 5.4 Attaching the Tether to a hand drawn at a different FOV

The anchor (a socket on the left index finger) is drawn through `_VMProjection`. The world-space thread must start at the world
point that lands on the **same pixel** at the **same view depth** under the world projection:

```csharp
// DreamFX.cs, LateUpdate, after animation
Vector3   hView = cam.worldToCameraMatrix.MultiplyPoint(handSocket.position);      // view space, looks down -Z
Vector4   clip  = vmProjection * new Vector4(hView.x, hView.y, hView.z, 1f);       // non-GPU (GL) convention matrix
Vector2   ndc   = new Vector2(clip.x / clip.w, clip.y / clip.w);
Vector4   ray   = cam.projectionMatrix.inverse * new Vector4(ndc.x, ndc.y, 0.5f, 1f);
Vector3   dir   = new Vector3(ray.x, ray.y, ray.z) / ray.w;
Vector3   anchorView = dir * (hView.z / dir.z);
Shader.SetGlobalVector(TetherA, cam.cameraToWorldMatrix.MultiplyPoint(anchorView));
```

Test scene `Probe_Viewmodel.unity` sweeps FOV 80–110° and asserts the gap between the fingertip and the thread start is
under 1 px (a screenshot test, §7).

### 5.5 Other viewmodel rules

- **Hospital ID band:** the lavender Lucidity window is the only emissive part of the viewmodel (06), ≤ 0.6 per pip.
- **Gold threads** (rested homes) are small static tubes using `SG_Tether` in rested state at 5% intensity.
- **Weapon trails:** ribbon mesh from the last 6 frames of the weapon tip, additive, the weapon's wet colour, never amber or red.
- **Hit feedback** (ink splash, 06) is drawn in SW Final as a screen-space mask, not on the mesh.

---

## 6. Character rendering

Canon v1.2 (ruling 9): characters are **code-built in Blender** by the generator in `characters/src/` (plus CC0 bases and clips), detailed in Blender, and
imported to Unity with Humanoid or Generic rigs. Chapter 11 owns animation and the pipeline; this section owns how they **render**. The sibling project's
`MeshyImport` post-processor in `Editor/MeshyAnimators.cs` (the names predate ruling 9) already sets the rig type and clip names; the rules below extend it (`OnPostprocessModel`,
`OnPostprocessTexture`).

### 6.1 Geometry to budget

| Character | Generator export | Blender detail pass | LOD0 → LOD1 → LOD2 (06 §14) |
|---|---|---|---|
| Sleeper (per dreamer) | **Quad mesh**, rigged (Humanoid) | Merge by distance, fill holes, recalc normals; mitten hands, closed eyes (06) | 25k → 10k → 3k |
| Theo's hands + sleeve | Quad mesh, arms-only rig (Generic) | Hand-tuned knuckles; ID band window as separate material slot | 18k, no LODs |
| Small enemy (e.g. Board Rubbers, Seepling) | Quad mesh | Decimate | 4–8k → 2k |
| Large enemy (e.g. the Wardrobe, the Heroine, the Duty) | Quad mesh | Decimate, keep silhouette loops | 20–35k → 10k → 3k |

Quad meshes deform better when skinned; the generator and the Blender detail pass both work in quads. We stay inside ch06's budgets. Every character must pass ch06's 8 m flat-black
silhouette test (T-ART-056-1) at LOD1.

### 6.2 Materials

| Rule | Why |
|---|---|
| **Pack the PBR maps into URP Lit layout** at import: Base Map (sRGB) · Metallic map RGB = metallic, **A = smoothness = 1 − roughness** · Normal map · Occlusion. | URP Lit expects smoothness in the metallic alpha. One fewer texture fetch. |
| **Keep albedo de-lit.** Albedo comes from CC0 scans and our own paint, so it should carry no baked highlights or shadows. The importer still flags textures whose luminance range is too wide (useful for any CC0 or optional CC BY asset). Review in the neutral grey `Calibration_Board` room. | Baked shading fights our lighting and makes enemies glow in the dark. ch06 rule: enemies are dark until they warn. |
| Enemies use **`SG_Enemy`**: Lit + dissolve (§3.7) + **tell mask** (vertex colour R painted in Blender on the striking part) driving amber #FFA23A emission through `_TellGlow`. | 06: the tell is on the striking part only. |
| Idle enemy albedo clamped to the home palette's darkest two values (ch06 nightmare rule 4) through a per-home tint. | No reserved hues. |
| Sleeper uses **`SG_Sleeper`**: Lit + candle-white emission 0.2–0.3 + soft fresnel rim. Its **ghost** in the real-house overlay reuses the same skinned mesh with `SG_Ghost`. | One mesh, two looks. |
| Texture sizes: Sleeper and large enemies 2K (1K on Low), small enemies 1K, hands 2K. Atlas small enemies' sets. | ch06 texture budgets |
| Tangents: import with **Calculate Mikktspace**; normals "Import" after the Blender recalc. | Matches Blender's bake. Avoids inverted surfaces after the detail pass. |
| Scale 1 unit = 1 m; feet on the origin (the generator builds bodies standing on the ground); root motion off (the sibling importer already locks XZ). | Rules move bodies; clips only animate. |

### 6.3 LODs

- **Authored LOD Groups for every skinned character.** Unity's Mesh LOD ignores skin weights when simplifying and **always
  deforms LOD0** on a SkinnedMeshRenderer, so it saves no skinning cost. Each LOD is a decimated mesh from Blender, sharing the
  same skeleton, exported in the same FBX (`_LOD0/_LOD1/_LOD2` suffix, which Unity turns into a LOD Group).
- **Switch distances** by screen height: 30% / 10% / 3% (06). Tier bias in the tier table.
- **Cross-fade** off (dither cross-fade on skinned LODs breaks TAA history); instead switch only while the character is not
  telegraphing.

### 6.4 Skinning cost

| Setting | Value | Why |
|---|---|---|
| Player → **GPU Skinning** | **GPU (Batched)** | Compute skinning, batched dispatches; frees the main thread |
| Quality → Skin Weights | **2 bones** on Low, **4 bones** elsewhere | Fewer weights, cheaper skinning; the generator's rigid skinning uses 1–2, detailed meshes up to 4 |
| Bones per character | ≤ 75 (Humanoid ~55 + extras) | Keeps skinning buffers small |
| Animator Culling Mode | **Cull Update Transforms** for enemies; **Always Animate** for the Sleeper (the ghost must stay correct off-screen) | CPU |
| `updateWhenOffscreen` | off; bounds set per character from the largest clip | Stops bounds recompute each frame |
| Blend shapes | none in gameplay (faces are simplified, 06) | Blend shapes cost extra compute |
| Budget (Medium) | ≤ 230k skinned vertices/frame ≈ 0.3 ms GPU [start] | Sleeper 25k + 8 enemies × ≤ 20k avg (LOD-weighted) + hands 18k |

### 6.5 Character rendering checks (G4/G5)

1. Every character renders in `Character_Lineup.unity` at LOD0/1/2, in the neutral room and in its home's dream light.
   Screenshot-tested.
2. Silhouette test at 8 m in flat black (06).
3. Dissolve on each enemy keeps correct shadows and doesn't swim during its death clip.
4. Skinned vertex count and GPU skinning time logged in the G5 fly-through.

---

## 7. Graphics milestone ladder (Unity)

Every gate has a **test scene** with a fixed camera path and fixed `_DreamTime`. CI renders **golden screenshots** through the
**Unity Test Framework**, and a GPU-time gate is measured on the GTX 1060-class runner. A gate passes only when all its checks pass.

### 7.1 Screenshot regression with the Unity Test Framework

- **Tests:** PlayMode tests in `Assets/Sleepwalker/Tests/Graphics/` (own asmdef). Each loads a test scene, waits for its
  `GraphicsTestReady` flag (APV loaded, PSO warm, 30 frames settled), then captures the camera.
- **Comparison:** Unity's **Graphics Test Framework** (`com.unity.testframework.graphics`, added from Unity's Graphics GitHub
  repo, not the registry): `ImageAssert.AreEqual(reference, camera, settings)` with
  `ImageComparisonSettings { TargetWidth = 960, TargetHeight = 540, PerPixelCorrectnessThreshold = 0.005,
  AverageCorrectnessThreshold = 0.002 }` (per-scene overrides). If the package misbehaves on 6.3, a 60-line `SWImageAssert`
  (ScreenCapture → per-pixel ΔE → diff PNG artefact) replaces it.
- **References** live per colour space, platform and API: `Assets/ReferenceImages/Linear/WindowsPlayer/Direct3D12/<Test>.png`
  (+ `Direct3D11`, `Vulkan`). Updating a reference needs a PR with before/after images attached.
- **Determinism for pictures:** `Time.captureFramerate = 60`, `_DreamTime` fixed by a test override in `DreamFX`, grain and
  dither seeded, TAA/STP history reset, VFX Graph with a fixed seed and prewarm. (The rules core is deterministic already.)
- **Performance tests:** `com.unity.test-framework.performance` `Measure.Frames()` with `ProfilerRecorder` markers for GPU
  frame time, batches, SetPass and VRAM. Results go to `perf.csv` and the 09 dashboard.
- **CI:** a self-hosted Windows runner with the GTX 1060 runs
  `Unity.exe -batchmode -projectPath sleepwalker-unity -runTests -testPlatform StandaloneWindows64 -testCategory Graphics -testResults gfx.xml`
  (**no `-nographics`**: it needs the GPU). Edit-mode rule tests keep running headless as today.

### 7.2 Gates

| Gate | Name | Builds | Verifiable gates | Test scenes |
|---|---|---|---|---|
| **G0** | Engine spike (1 week) | Unity **6000.6.12f1 pinned** (6.3 LTS fallback), URP Forward+, Render Graph only, Linear, D3D12 + D3D11 + Vulkan in the player, GRD on, Steamworks.NET stub, CLI build (already in the sibling project) | Empty lit room ≥ 200 fps at 1080p on the GTX 1060 box. Fog fork, stencil Render Objects, `DreamGI` custom function and `SW/ViewmodelLit` all compile and render. Player boots on a Steam Deck with each API. Screenshot test harness produces one passing golden image in CI. | `Bench_Empty`, `Probe_Fog`, `Probe_Stencil`, `Probe_DreamGI`, `Probe_Viewmodel` |
| **G1** | Lit greybox | Benchmark bedroom ported from `07_benchmark.html`: key + practicals, lightmaps + APV, fog, SSAO, Volume profile, SW Final | Side-by-side review against `img/07_benchmark.png` (shafts, lamp pool, no light leaks, no ceiling acne). Key-to-fill 6:1–12:1. Medium ≤ 11 ms GPU for the room. Neutral+LUT matches the AgX look on review. | `Bench_Bedroom` |
| **G2** | Pipeline and tiers | Four URP Assets and renderers, auto-detect, HDR output toggle, NaN guards, perf logging, PSO traces. **Decide:** Deck API; **6.7 LTS upgrade** (if released): AgX, Shader Graph stencil | Medium p99 ≤ 16.7 ms on the fly-through; Low p99 ≤ 25 ms on the Deck. `NaN_Torture` shows no blocks. Signals within 3 ΔE on `Calibration_Board`. `Stress_Batches` (2,000 batches) holds. **Measured ms replace the [start] numbers in §4.** | `Bench_Bedroom`, `NaN_Torture`, `Calibration_Board`, `Stress_Batches` |
| **G3** | Dream core | DreamFX globals, `SG_RoomSurface`, transition with APV scenario blend, damp, ghost-lite + Peek, Tether mesh | Transition: no frame > 20 ms in 2.4 s, no visible GI seam on review. Ghost lines ≥ 1.5 px at 12 m, no TAA crawl. Tether readable at 12 m behind a wall. Greyscale and colour-blind checks (06). Dream FX ≤ 1.4 ms at Medium. SRP Batcher stays on for all room draws (Frame Debugger shows no "different MaterialPropertyBlock" breaks). | `FX_Transition`, `FX_Ghost`, `FX_Tether`, `FX_Damp` |
| **G4** | Impossible and alive | Breathing/melting walls, stencil wardrobe, one RT portal, dissolve on a skinned enemy, VFX Graph motes, `Character_Lineup` | Breathing shadows match. No culling pops. Stencil room correct on D3D12, D3D11 and Vulkan. No pop crossing a rules teleport. Dissolve keeps shadows, doesn't swim. Portal room holds Medium p99. | `FX_Flesh`, `FX_Portal`, `FX_Dissolve`, `Character_Lineup` |
| **G5** | Vertical slice (Home 1) | Viewmodel option A, Home 1 at quality, LOD Groups, occlusion, RoomGraph, PSO warm-up | Hands never clip (scripted wall hug). Tether gap < 1 px over FOV 80–110°. No hand ghosting at High. VRAM ≤ 3.5 GB at Medium. Batches ≤ 2,000. No frame > 50 ms after 3 s. Review against 06 key art. | `Probe_Viewmodel`, `Home1_Flythrough` |
| **G6** | Final | All 8 homes, accessibility toggles, Deck Verified checklist, HDR pass | Each home's fly-through within budget. Weekly perf job flags any pass > 10% over budget. Golden screenshots for every home at Low and High per API. | `HomeN_Flythrough` × 8 |

**Order of risk.** Fog fork quality and cost (G0/G1), the per-pixel GI blend (G0 probe, G3 proof), D3D12 on the Deck (G2), and
TAA with the projected viewmodel (G5). Each has a probe scene early.

---

## 8. Prototype reference (three.js look-dev lab)

The images in this chapter are look-dev evidence from the three.js lab, the target the Unity scenes must match at G1, G3 and G4.
Sources are in `src/07/`:

| File | Contents |
|---|---|
| `07_lib.js` | Lab pipeline: HalfFloat MSAA → half-res SSAO → half-res ray-marched volumetric fog (HG phase, shadowed key, ≤ 4 lamps, 8 jittered marches) → 6-level bloom → AgX + split tone, CA, smear, desat, vignette, grain, dither. Procedural textures and the benchmark bedroom. |
| `07_dream.js`, `07_ghost.js`, `07_tether.js`, `07_damp.js`, `07_flesh.js`, `07_dissolve.js` | §3.1, 3.2, 3.3, 3.4, 3.5, 3.7 in GLSL (the HLSL above is a direct port) |
| `07_*.html` (benchmark, transition, ghost_house, tether, damp, breathing, portal_dissolve, post_stack) | One scene per lab image |
| `07_frame_budget.py` | v1.0 Godot budget chart (appendix) |
| `07_urp_frame_budget.py` | v1.1 URP budget chart (§4.2) |
| `07_urp_frame.html`, `07_unity_tiers.html` | v1.1 diagrams (HTML/SVG through the render harness) |
| `07_ghost_house_p2.html`, `07_ghost_p2.js`, `07_urp_frame_p2.html` | Image pass 2: ghost house in the §3.2 colours, URP frame label for code-built characters |
| `godot_v1_0/` | v1.0 Godot shader listings, kept for the record |

Re-render: `cd /home/user/render && node render.mjs scenes/07_benchmark.html out.png 1600 900`.

---

## Appendix A. Godot reference (superseded)

v1.0 recommended **Godot 4.7.2, Forward+, D3D12**. The user chose Unity in canon v1.1. This appendix keeps the record.

### A.0 Scored comparison and v1.1 re-score (moved from §1.2 in the v1.2 consistency pass)

| Engine (Dec 2026) | v1.0 total /100 | v1.1 re-score | Main reason |
|---|---:|---:|---|
| Godot 4.7.2 | **87** | 84.5 | Text files and froxel fog. Loses ground on the new "asset pipeline fit" line. |
| **Unity 6.3 LTS (URP)** | 78 | **83.6** | +1 on AI authoring (scenes from code), +5 on the new line (Meshy plugin, Humanoid retargeting, Unity-licensed packs) |
| three.js + WebGPU in Tauri | 71 | 68.2 | Stays the lab |
| Unreal 5.8 | 60 | 61.8 | Binary assets; Lumen doesn't fit a GTX 1060 |

The v1.1 re-score adds one criterion, **asset pipeline fit** (weight 10: Meshy, retargeting, paid-pack EULAs), to v1.0's
eight criteria and renormalises. Unity 5, Godot 3, Unreal 4, three.js 2. The two leaders end up **within one point**, so the
user's choice decides. Full v1.0 criteria and weights follow below.

*The "Meshy plugin" point in the v1.1 re-score no longer applies (canon ruling 9).*

**v1.0 scored comparison** (weights: AI can write and diff files 20, horror lighting 15, 60 fps on GTX 1060 15, iteration 15,
cost 10, Windows/Steam 10, shader control 10, headless rules 5):

| Engine | AI files | Lighting | GTX 1060 | Iteration | Cost | Steam | Shaders | Headless | Total |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|---:|
| Godot 4.7 | 5 | 4 | 4 | 4 | 5 | 4 | 4 | 5 | 87 |
| Unreal 5.8 | 1 | 5 | 2 | 2 | 4 | 5 | 4 | 3 | 60 |
| Unity 6.3 URP | 3 | 4 | 4 | 4 | 4 | 5 | 4 | 4 | 78 |
| three.js + WebGPU (Tauri) | 5 | 2 | 3 | 3 | 5 | 3 | 3 | 5 | 71 |

**What carried over unchanged into v1.1:** the lighting rig, key-to-fill ratio and closed-shell rule; every effect's maths; the
1.5 px line rule; NaN guards; the 1.4 ms dream-FX budget; the four tiers; the 70° viewmodel with depth squash and Tether
re-projection; the G0–G6 ladder shape.

**What changed with Unity:**

| v1.0 (Godot) | v1.1 (Unity URP) |
|---|---|
| LightmapGI + SDFGI on High/Ultra | Lightmaps + APV on all tiers; SCGI trial later |
| Lightmap swap at transition t ≈ 0.65 | APV scenario blending + per-pixel blend at the front |
| Built-in froxel volumetric fog | Our fog Renderer Feature (forked MIT base) |
| Glow → AgX → LUT → canvas shader | Bloom → Neutral (AgX on 6.7) → LUT → SW Final pass |
| `global uniform` / `instance uniform` | Global shader values + room id in UV3 + global arrays; material instances |
| Stencil via `stencil_mode` (experimental, transparent pass only) | Render Objects stencil overrides; interiors lit in the opaque pass |
| SubViewport portal with a discard clip plane | Second camera with `CalculateObliqueMatrix` |
| Viewmodel via `POSITION` override | `SW/ViewmodelLit` HLSL with `_VMProjection` |
| FSR 2.2 | FSR 1 / STP |
| `.tscn` test scenes and `diff_shots.py` | `.unity` test scenes and the Unity Test Framework |

The v1.0 per-tier budget chart, kept for comparison:

![v1.0 Godot GPU frame budget per tier (superseded by the URP budget in §4.2).](img/07_frame_budget.png)

The Godot shader listings (`dream.gdshaderinc`, `room_surface.gdshader`, `ghost.gdshader`, `tether.gdshader`,
`undertow.gdshaderinc`, `flesh.gdshaderinc`, portal stencil shaders, `dissolve.gdshaderinc`, `viewmodel.gdshaderinc`,
`tether_anchor.gd`) are in `src/07/godot_v1_0/`, byte-for-byte as published in v1.0.

---

## Decisions made

1. **Engine:** Unity 6000.6.12f1 (the user's editor, canon ruling 10) with its URP, Forward+, Render Graph only, C#; 6.3 LTS (6000.3.x, URP 17.3) is the fallback. One upgrade
   window to 6.7 LTS at G2; no Unity 7 before ship. Godot analysis kept in Appendix A.
2. **Graphics APIs:** D3D12 default; D3D11 and Vulkan also in the Windows player; Steam Deck API chosen by measurement at G2.
3. **GI:** baked lightmaps (Real scenario) + APV (dynamic and Dream scenario), APV scenario blending and a per-pixel blend at
   the Undertow front during the transition. No realtime GI on Low/Medium (canon ruling 6).
4. **Lights:** one cold key, ≤ 3 warm shadowed practicals (spots preferred; a shadowed point counts as 3), Sleeper glow
   brightest, closed shadow-casting shells, per-room rendering layers for APV.
5. **Fog:** our `VolumetricFog` Renderer Feature, forked from an MIT URP project, plus temporal blend, height fog and density
   volumes. Paid asset as fallback.
6. **Post:** Volume profiles (Bloom → Neutral/AgX → per-home LUT → CA, vignette) + `DreamHDR` + `SW Final` (24 Hz grain,
   dither, periphery, Peek). No motion blur. No auto-exposure in combat. DOF only for Peek, cutscenes, photo mode.
7. **Effects architecture:** `DreamFX.cs` writes globals from rules state and never writes back. Room id in UV3 + global
   arrays. **No MaterialPropertyBlocks** on anything that should batch.
8. **Seven signature effects** ported to Shader Graph + HLSL Custom Functions (§3), dream-FX ≤ 1.4 ms at Medium.
9. **Ghost-lite hazard colour is 06's red with hatching.** The Tether moves from LineRenderer to a shader-placed tube with
   a ≥ 1.5 px rule and motion vectors.
10. **Impossible geometry:** vertex stretch, interior mapping, Render Objects stencil portals, one render-target portal with an
    oblique near plane. Teleports are rules.
11. **Budgets:** four tiers as URP Assets, per-pass ms, batches and SetPass, skinned-vertex budget; GRD for static, SRP Batcher
    for skinned; Mesh LOD for props; baked occlusion from non-deforming walls only. Measured numbers replace estimates at G2.
12. **Viewmodel:** `SW/ViewmodelLit` with its own 70° projection and squashed depth; Render Objects FOV override as fallback;
    camera stacking rejected; Tether anchor re-projected.
13. **Code-built characters:** quad export from the generator, Blender detail and decimation to 06 budgets, authored LOD Groups, packed URP Lit maps, de-lit
    albedo, tell mask in vertex colour, bind pose in UV2 for dissolve, GPU (Batched) skinning, 2/4 bone weights by tier.
14. **Milestones G0–G6** with Unity test scenes, golden screenshots through the Unity Test Framework on a GPU runner, and
    performance tests.
15. **Robustness:** NaN guards in every shader, Stop NaNs in development builds, `NaN_Torture` as a CI gate.

## Open questions

1. ~~**Unity version in the sibling project.**~~ **Resolved (canon ruling 10):** 6000.6.12f1 on the user's PC; this chapter now pins it, with 6.3 LTS as the fallback
   and a 6.7 LTS move considered at G2.
2. **6.7 LTS timing:** if it isn't released by G2, do we stay on Neutral tonemapping and Render Objects stencil through the
   vertical slice?
3. **Fog:** keep the MIT fork, or spend part of the B+ asset budget on a commercial URP volumetric fog to save about two
   weeks of work? (Decide after the G1 review.)
4. **Steam Deck API:** D3D11 (DXVK), D3D12 (VKD3D-Proton) or Vulkan by default? Measured at G2. A native Linux build is not
   planned.
5. **GTX 1060 reference machine and CI GPU runner:** buy a used one (about £60–90) and host it, or rent a cloud GPU of that class?
   The screenshot tests need a real GPU.
6. **Upscalers:** is FSR 1 good enough on the Deck, or do we need STP there (more cost) or a vendor plugin (DLSS/FSR 3)?
7. ~~**De-lighting Meshy albedo.**~~ **Closed (canon ruling 9):** no Meshy textures on the critical path; the importer's luminance flag stays as a check.
8. **HDR output:** at launch on High/Ultra, or patched in after testing on more monitors?
9. **Photo mode:** in scope? It would reuse DOF and the debug masks.
10. **Unity Pro:** only needed above US$200k revenue and funding. Chapter 10 should hold US$2,310 per seat per year as a
    contingency line.

## Sources

- Unity 6 release and support model (6.3 LTS current, to Dec 2027; 6.0 LTS to Oct 2026): https://unity.com/releases/unity-6-releases
- Unity plans and pricing 2026 (Personal ≤ US$200k, splash optional, Pro US$2,310/yr, runtime fee cancelled): https://unity.com/products/pricing-updates
- Unity 6.5 release notes thread (June 2026; "progressing towards the 6.7 LTS"): https://discussions.unity.com/t/unity-6-5-is-now-available/1723176
- Graphics updates with the Unity 6.7 beta (AgX, SSR, GTAO, SCGI previews, Shader Graph stencil, compute light baker): https://discussions.unity.com/t/graphics-updates-with-the-unity-6-7-beta-release-we-want-to-hear-your-feedback/1737140
- What ships in 6.7 LTS vs Unity 7 (URP volumetric fog listed for Unity 7; 6.3 LTS dates): https://indietooling.com/posts/unity-6-7-lts-unity-7-roadmap
- Unity roadmap 6.4–6.8 (single pipeline, CoreCLR timing): https://daily.dev/posts/unity-s-roadmap-from-6-4-to-6-8-render-pipelines-ai-tools-coreclr-and-web-improvements-feibgy4zs
- Unity version guide, late 2026 (6.6 released Sept 2026; Unity 7 beta Dec 2026): https://makaka.org/unity-tutorials/best-version
- URP 17 what's new (Render Graph, GPU Resident Drawer, GPU occlusion culling, STP, APV scenario blending, 8192 shadows): https://docs.unity3d.com/Manual/urp/whats-new/urp-whats-new.html
- GPU Resident Drawer requirements (Forward+, compute, MeshRenderer only, BRG variants, static batching off): https://docs.unity3d.com/6000.3/Documentation/Manual/urp/gpu-resident-drawer.html
- URP Compatibility Mode (no longer developed): https://docs.unity3d.com/Manual/urp/compatibility-mode.html
- STP upscaler: https://docs.unity3d.com/Manual/urp/stp/stp-upscaler.html
- Mesh LOD (skinned meshes always deform LOD0, ignores skin weights): https://docs.unity3d.com/6000.2/Documentation/Manual/lod/mesh-lod-introduction.html
- DirectX 12 in Unity 6 (default from 6.1, split graphics jobs, GraphicsStateCollection PSO warm-up): https://unity.com/blog/directx-12-improvements-in-unity-6
- Unity-URP-Volumetric-Light (MIT; Render Graph; main/spot/point shadows; APV; 2022.3–6000.6): https://github.com/CristianQiu/Unity-URP-Volumetric-Light
- urp-fog-volumes (MIT; temporal reprojection, shaped volumes): https://github.com/sinnwrig/urp-fog-volumes
- Steam Deck recommendations (Vulkan preferred; Proton translation): https://partner.steamgames.com/doc/steamdeck/recommendations
- Unity DX12/Vulkan performance report (URP, Unity 6.1): https://discussions.unity.com/t/perfomance-issue-on-vulkan-and-dx12-unity-6-1-urp-windows-11/1638432
- *(v1.1, not used after canon ruling 9)* Meshy official Unity plugin (URP materials, Humanoid/Generic, AnimatorController): https://www.meshy.ai/blog/ai-3d-models-for-unity-official-meshy-plugin-2026
- *(v1.1, not used after canon ruling 9)* Meshy: making models game-ready (quad mesh for rigging, PBR maps, triangle budgets): https://intercom.help/meshy/en/articles/15723950-how-to-make-meshy-models-game-ready
- S. Lagarde, physically based wet surfaces: https://seblagarde.wordpress.com/2013/04/14/water-drop-3b-physically-based-wet-surfaces/
- Appendix A (Godot, v1.0): release notes https://godotengine.org/releases/4.5/ · https://godotengine.org/releases/4.6/ · https://godotengine.org/releases/4.7/ ; SDFGI https://docs.godotengine.org/en/stable/tutorials/3d/global_illumination/using_sdfgi.html ; volumetric fog https://docs.godotengine.org/en/stable/tutorials/3d/volumetric_fog.html ; stencil demo https://80.lv/articles/mind-bending-power-of-godot-4-5-s-stencil-support
