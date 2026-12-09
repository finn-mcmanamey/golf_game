import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {writeFileSync} from 'node:fs';
const r = await build({entryPoints: ['src/phases/ph009-shadows.ts'], bundle: true, format: 'esm', write: false});
writeFileSync('/tmp/ph009.bundle.mjs', r.outputFiles[0].text);
const S = await import('/tmp/ph009.bundle.mjs');
const r8 = await build({entryPoints: ['src/phases/ph008-lighting.ts'], bundle: true, format: 'esm', write: false});
writeFileSync('/tmp/ph008s.bundle.mjs', r8.outputFiles[0].text);
const L = await import('/tmp/ph008s.bundle.mjs');

const SEEDS = {base: 104729, edge: 99991, replay: 271828};
const rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const QS = [0, 0.25, 0.5, 0.75, 1];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sun = L.lightingAt(600, {latitudeDeg: 52, dayOfYear: 172, cloud: 0});
const cam = (pos, yaw, pitch = -0.1) => ({pos, forward: [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)],
  fovY: 1.05, aspect: 16 / 9, near: 0.1, far: 1000});
/** Walk along a 120 m platform with seeded wobble: the camera path a player would take. */
const platformWalk = (seed, n = 600) => { const rand = rng(seed);
  return Array.from({length: n}, (_, i) => cam([i * 0.2 + rand() * 0.01, 1.7 + rand() * 0.02, rand() * 0.5], (rand() - 0.5) * 2)); };

/** No shimmer: every centre sits on the texel grid and radii never change while the view turns or moves. */
function assertStable(path, dir, q) {
  const [lx, ly] = S.lightBasis(dir), radii = S.shadowCascades(path[0], dir, q).map((c) => c.radius);
  for (const c of path) S.shadowCascades(c, dir, q).forEach((k, i) => {
    assert.equal(k.radius, radii[i]);
    for (const a of [lx, ly]) { const t = dot(k.center, a) / k.texel; assert.ok(Math.abs(t - Math.round(t)) < 1e-6); }
  });
}

test('T-PH009-BASE: moving camera keeps cascades snapped and contiguous at every quality', () => {
  const light = S.shadowLight(sun), path = platformWalk(SEEDS.base);
  let prev;
  for (const q of QS) {
    assertStable(path, light.dir, q);
    const cs = S.shadowCascades(path[0], light.dir, q), st = S.shadowSettings(q);
    assert.equal(cs.length, st.cascades); assert.equal(cs[0].near, 0.1); assert.equal(cs.at(-1).far, st.distance);
    cs.slice(1).forEach((c, i) => assert.equal(c.near, cs[i].far));
    if (prev) assert.ok(cs.length >= prev.length && cs[0].texel <= prev[0].texel + 1e-12); // more quality, never less detail
    prev = cs;
  }
});

test('T-PH009-BASE: contact shading always closes the bias gap, so nothing floats', () => {
  for (const q of QS) {
    const cs = S.shadowCascades(cam([0, 1.7, 0], 0), S.shadowLight(sun).dir, q), cx = S.contactShading(cs, q);
    for (const c of cs.filter((c) => c.near < S.CONTACT_DISTANCE)) assert.ok(cx.length >= c.depthBias + c.normalBias);
    assert.ok(cx.steps >= 6 && cx.length < 1.5);
  }
  assert.deepEqual(S.cascadeAt(0.05, S.shadowCascades(cam([0, 0, 0], 0), [0, 1, 0], 0.5)), {index: 0, blend: 0});
});

test('T-PH009-EDGE: overhead, grazing and night lights, odd cameras and bad input', () => {
  const rand = rng(SEEDS.edge);
  assert.doesNotThrow(() => S.shadowCascades(cam([0, 0, 0], 0, Math.PI / 2 - 1e-3), [0, 1, 0], 1)); // light straight down, camera up
  const low = S.shadowLight({...sun, sun: {...sun.sun, dir: [1, 0.001, 0]}});
  assert.ok(Math.asin(low.dir[1]) >= S.MIN_SHADOW_ELEVATION - 1e-12 && low.strength < 0.01);
  const midnight = L.lightingAt(0, {latitudeDeg: 52, dayOfYear: 172 + 29.53 / 2, cloud: 0});
  assert.ok(S.shadowLight(midnight).strength <= 1);
  for (let i = 0; i < 300; i++) {
    const q = rand() * 3 - 1, c = {...cam([rand() * 1e4, rand() * 100, rand() * 1e4], rand() * 7), near: 0.01 + rand(), far: rand() * 5};
    const cs = S.shadowCascades(c, [rand() - 0.5, rand() + 0.01, rand() - 0.5], q);
    assert.ok(cs.every((k) => k.radius > 0 && k.texel > 0 && k.far > k.near));
  }
  assert.throws(() => S.shadowCascades(cam([0, 0, 0], 0), [0, 0, 0], 0.5), RangeError);
  assert.equal(S.shadowSettings(NaN).cascades, 2);
});

test('T-PH009-REPLAY: cascades from a restored checkpoint match the live run', () => {
  const path = platformWalk(SEEDS.replay), dir = S.shadowLight(sun).dir;
  const live = path.map((c) => S.shadowCascades(c, dir, 0.6));
  const restored = JSON.parse(JSON.stringify(path.slice(300))).map((c) => S.shadowCascades(c, dir, 0.6));
  assert.deepEqual(restored, live.slice(300));
});

test('T-RENDER-02: walking past a moving train, the ground at your feet stays in the sharpest cascade', () => {
  for (const seed of Object.values(SEEDS)) {
    const path = platformWalk(seed), dir = S.shadowLight(sun).dir;
    assertStable(path, dir, 0.5);
    for (const c of path) {
      const [c0] = S.shadowCascades(c, dir, 0.5), feet = [c.pos[0], 0, c.pos[2]];
      const wheel = [c.pos[0] + 3, 0, c.pos[2] - 2]; // train wheel on the near rail, 3.6 m away
      for (const p of [feet, wheel]) assert.ok(Math.hypot(p[0] - c0.center[0], p[1] - c0.center[1], p[2] - c0.center[2]) < c0.radius);
    }
  }
});
