# PH010–PH020 logic cores

Built ahead of the roadmap so they can be wired in later. Renderer-free: no three.js, no DOM, plain data in and out.
Shaders, meshes and art for these phases are deferred to the graphics pass.

| Phase | File | Ready to wire | Authoritative? |
|---|---|---|---|
| PH010 AO + temporal stability | `ph010-quality.ts` | `QualityGovernor`, `aoFor(q)`, `jitter` → renderer settings | No (drawing) |
| PH011 Heightfield + collision | `ph011-terrain.ts` | `sampleHeightfield(world.height, …)` then `heightAt`/`walk` replace raw `height()` | **Yes** (integer cm) |
| PH012 Terrain layers | `ph012-materials.ts` | `layerWeights` → vertex colours; `surfaceAt` → footsteps | Layer: yes |
| PH013 LOD | `ph013-lod.ts` | `LodTracker` per static object; `fade` → dither | No |
| PH014 Culling + batching | `ph014-culling.ts` | `frustumPlanes(camera.projViewMatrix)`, `batchDraws` → InstancedMesh counts | No |
| PH015 Vegetation | `ph015-vegetation.ts` | `placeChunk` → InstancedMesh matrices | **Yes** (placement) |
| PH016 Wind + foliage LOD | `ph016-wind.ts` | `windAt`, `bend`, `foliageLod` → shader uniforms | No |
| PH017 Sky | `ph017-sky.ts` | `sky(sun, overcast)` → background, hemi light | No |
| PH018 Clouds | `ph018-clouds.ts` | `seededClouds`, `cloudShadow`, `lightAt` | Coverage: yes |
| PH019 Fog | `ph019-fog.ts` | `transmittance`/`aerial` → fog uniforms | No |
| PH020 Water | `ph020-water.ts` | `depthAt` + `footing` → `Ctx.wading`; `waterColor`, `waterMask` | Depth: yes |

## Stub interfaces for phases not built yet

- `TrackQuery` (PH023 rail network) — `straightTrack(z)` matches today's line at z = −10.
- `WeatherWind`, `CloudTarget` (PH021 weather controller) — `CALM`, `seededClouds(seed)` as defaults.
- `SunInput` (PH008 lighting, built in a parallel thread) — `fallbackSun` until then.
- `Exclusion` (PH020 water / PH023 buildings) — pass `depthAt(...) > 0` to keep trees out of ponds.

Numbers marked PROPOSAL are guesses (latitude 52°, walk slope, wade depth, haze density, species table).

Test: `npm run test:phases` (BASE / EDGE / REPLAY at seeds 104729 / 99991 / 271828). Playtest gate PT-02: NOT RUN.
