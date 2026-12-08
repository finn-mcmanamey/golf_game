// PH010–PH020 acceptance fixtures: BASE / EDGE / REPLAY per phase, at the catalogue seeds.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {writeFileSync} from 'node:fs';
const out = '/tmp/phases.bundle.mjs';
const r = await build({entryPoints: ['src/phases/index.ts'], bundle: true, format: 'esm', write: false});
writeFileSync(out, r.outputFiles[0].text);
const P = await import(out);
const {SEEDS} = P;

// A small Greyhaven landform: rolling hill, flat rail embankment at z=0, a pond basin at (60,60), a cliff at x>100.
const land = (x, z) => {
  let h = 6 * P.valueNoise(SEEDS.base, x / 40, z / 40) + (x > 100 ? (x - 100) * 2 : 0);
  h -= 5 * Math.max(0, 1 - ((x - 60) ** 2 + (z - 60) ** 2) / 400);
  return Math.abs(z) < 4 ? 3 : h;
};
const F = P.sampleHeightfield(land, 129, 129, 1, -10, -10);
const track = P.straightTrack(0);

test('PH010 AO: corners darker than walls, jitter centred, governor steps without flicker', () => {
  assert.ok(P.cornerOcclusion(0, 0.5) > P.cornerOcclusion(0.3, 0.5));
  assert.equal(P.cornerOcclusion(0.6, 0.5), 0);
  const js = Array.from({length: 16}, (_, i) => P.jitter(i));
  assert.ok(Math.abs(js.reduce((a, j) => a + j[0], 0) / 16) < 0.05);
  const g = new P.QualityGovernor(), qs = [];
  for (let i = 0; i < 200; i++) qs.push(g.frame(i % 2 ? 50 : 10)); // alternating spikes must not move quality
  assert.ok(qs.every((q) => q === 1));
  for (let i = 0; i < 30; i++) g.frame(50);
  assert.equal(g.q, 0.875);
  assert.ok(P.aoFor(0).samples < P.aoFor(1).samples && P.aoFor(2).samples === P.aoFor(1).samples);
});

test('PH011 terrain: import, mesh and real collision over the landform', () => {
  const hm = P.importHeightmap(new Uint8Array([0, 255, 0, 255]), 2, 2, 10, 0, 10);
  assert.equal(P.heightAt(hm, 5, 0), 5);
  assert.throws(() => P.importHeightmap(new Uint8Array(3), 2, 2, 1, 0, 1));
  const m = P.tileMesh(F, 0, 0, 16, 2);
  assert.equal(m.positions.length, 9 * 9 * 3); assert.equal(m.indices.length, 8 * 8 * 6);
  let p = {x: -10, z: -10, y: P.heightAt(F, -10, -10)};
  for (let i = 0; i < 100; i++) { p = P.walk(F, p, 1, 0.5); assert.equal(p.y, P.heightAt(F, p.x, p.z)); }
  assert.ok(p.x > 60);
  const cliff = P.walk(F, {x: 110, z: 30, y: 0}, 0.5, 0);
  assert.equal(cliff.blocked, true); assert.equal(cliff.x, 110);
});
test('PH011 edge: outside the map clamps, never NaN', () => {
  for (const [x, z] of [[-1e6, 0], [1e6, 1e6], [-10, -10], [118, 118]]) assert.ok(Number.isFinite(P.heightAt(F, x, z)));
});

test('PH012 materials: embankment has ballast bed, soil flanks, rock on cliffs; weights sum to 1', () => {
  assert.equal(P.dominant(P.layerWeights(F, track, 20, 0)), 'ballast');
  assert.equal(P.dominant(P.layerWeights(F, track, 115, 40)), 'rock');
  for (let x = -10; x < 118; x += 7) for (let z = -10; z < 118; z += 7) {
    const w = P.layerWeights(F, track, x, z), s = w.grass + w.soil + w.rock + w.ballast;
    assert.ok(Math.abs(s - 1) < 1e-9 && Object.values(w).every((v) => v >= 0));
  }
});

test('PH013 LOD: finer when close, hysteresis prevents ping-pong, fades instead of popping', () => {
  const lv = [{error: 0.01}, {error: 0.1}, {error: 1}], v = {fovY: 1, screenH: 1080};
  assert.ok(P.pickLod(lv, 5, v) < P.pickLod(lv, 2000, v));
  const d = 0.1 * 1080 / (2 * 2 * Math.tan(0.5)); // exactly at the level-1 boundary
  assert.equal(P.pickLod(lv, d * 1.05, v, 2, 0), 0); // coming from finer, needs margin to coarsen
  const t = new P.LodTracker(lv); let last;
  for (let i = 0; i < 10; i++) last = t.update(5, v, 0.1);
  assert.equal(last.level, 0); assert.equal(last.fade, 1);
  assert.ok(t.update(2000, v, 0.1).fade < 1);
});

test('PH014 culling: off-screen chunks submit nothing; portals gate interiors', () => {
  // Orthographic box x,y,z in [-1,1] (identity view-projection).
  const planes = P.frustumPlanes([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  assert.ok(P.boxVisible(planes, {min: [-0.5, -0.5, -0.5], max: [0.5, 0.5, 0.5]}));
  assert.ok(!P.boxVisible(planes, {min: [2, 0, 0], max: [3, 1, 1]}));
  const box = (x) => ({min: [x, 0, 0], max: [x + 0.2, 0.2, 0.2]});
  const cells = new Map([['a', {id: 'a', box: box(0), portals: [{to: 'b', box: box(0.5)}, {to: 'c', box: box(5)}]}], ['b', {id: 'b', box: box(0.5), portals: []}], ['c', {id: 'c', box: box(5), portals: []}]]);
  assert.deepEqual([...P.visibleCells(cells, 'a', planes)].sort(), ['a', 'b']);
  const inst = [{mesh: 'tree', material: 'bark', lod: 0, chunk: 'a'}, {mesh: 'tree', material: 'bark', lod: 0, chunk: 'a'}, {mesh: 'tree', material: 'bark', lod: 0, chunk: 'c'}];
  assert.deepEqual(P.batchDraws(inst, new Set(['a'])), [{key: 'tree|bark|0', count: 2}]);
});

test('PH015 vegetation: deterministic, load-order independent, bounded draws, nothing on ballast or water', () => {
  const pond = (x, z) => P.depthAt(F, [{id: 'p', level: 1, minX: 40, maxX: 80, minZ: 40, maxZ: 80}], x, z) > 0;
  const a = P.placeChunk(SEEDS.base, F, track, 0, 0, 64, pond), b = P.placeChunk(SEEDS.base, F, track, 0, 0, 64, pond);
  assert.deepEqual(a, b); assert.ok(a.length > 50);
  P.placeChunk(SEEDS.base, F, track, 1, 1, 64); // loading another chunk first must not change this one
  assert.deepEqual(P.placeChunk(SEEDS.base, F, track, 0, 0, 64, pond), a);
  assert.ok(a.every((p) => Math.abs(p.z) > P.BALLAST_HALF && !pond(p.x, p.z)));
  assert.equal(P.batchDraws(a.map((p) => ({mesh: p.species, material: 'm', lod: 0, chunk: 'x'})), new Set(['x'])).length <= P.maxVegetationDraws(), true);
});
test('PH015 edge: species cap bounds residency', () => {
  const capped = P.placeChunk(SEEDS.edge, F, null, 0, 0, 128, undefined, 10);
  assert.ok(capped.length <= 10 * P.SPECIES.length);
});

test('PH016 wind: stronger weather bends more, distant foliage still responds but less', () => {
  const calm = P.windAt(P.CALM, SEEDS.base, 0, 0, 0), gale = P.windAt({speed: 20, heading: 0, gustiness: 0.3}, SEEDS.base, 0, 0, 0);
  assert.ok(gale[0] > calm[0]);
  assert.ok(P.bend(20, 1) > P.bend(2, 1) && P.bend(1e6, 1) <= 0.6);
  assert.deepEqual(['full', 'vertex', 'billboard', 'none'], [10, 100, 300, 900].map(P.foliageLod));
  assert.ok(P.swayScale(10) > P.swayScale(300) && P.swayScale(300) > 0);
});

test('PH017 sky: noon high and bright, dawn low and warm, overcast grey and dim', () => {
  const noon = P.sky(P.fallbackSun(720, 172)), dawn = P.sky(P.fallbackSun(5 * 60, 172)), over = P.sky(P.fallbackSun(720, 172), 1);
  assert.ok(noon.elevation > 1 && dawn.elevation < 0.3);
  assert.ok(dawn.horizon[0] / dawn.horizon[2] > noon.horizon[0] / noon.horizon[2]); // redder near horizon
  assert.ok(over.directLux < noon.directLux * 0.2 && Math.abs(over.zenith[0] - over.zenith[1]) < 1e-9);
  const east = P.sunDir(8 * 60, 80);
  assert.ok(east[0] > 0); // morning sun in the east
});

test('PH018 clouds: coverage eases, shadows dim ground and sky together', () => {
  const c = P.seededClouds(SEEDS.base);
  for (let m = 0; m < 2000; m += 10) assert.ok(Math.abs(c.coverage(m + 1) - c.coverage(m)) < 0.02);
  const sun = P.fallbackSun(720, 172), clear = P.lightAt(sun, 0, 0), shaded = P.lightAt(sun, 0.6, 1);
  assert.ok(shaded.groundDirectLux < clear.groundDirectLux && shaded.directLux < clear.directLux);
  assert.equal(P.cloudShadow(SEEDS.base, 0, P.CALM, 10, 10, 0), 0);
});

test('PH019 fog: smooth falloff, valley stays visible, no opaque wall', () => {
  const p = P.VALLEY_HAZE; let prev = 1;
  for (let d = 0; d <= 50000; d += 250) { const t = P.transmittance(p, d, 2, 2); assert.ok(t <= prev && t >= p.minTransmit); prev = t; }
  assert.ok(P.transmittance(p, 2000, 2, 2) > 0.4);
  assert.ok(P.transmittance(p, 2000, 200, 200) > P.transmittance(p, 2000, 2, 2)); // thinner up high
  assert.ok(P.visibility(p) > 5000);
});

test('PH020 water: depth only where water is, wading thresholds, shore foam never on land', () => {
  const pond = [{id: 'p', level: 1, minX: 40, maxX: 80, minZ: 40, maxZ: 80}];
  assert.ok(P.depthAt(F, pond, 60, 60) > 0); assert.equal(P.depthAt(F, pond, 0, 30), 0);
  assert.deepEqual(['dry', 'wading', 'swimming'], [0.1, 0.6, 2].map(P.footing));
  assert.equal(P.shoreline(0), 0); assert.equal(P.shoreline(0.01) > 0.9, true);
  const shallow = P.waterColor(0.1, [0.6, 0.5, 0.3]), deep = P.waterColor(20, [0.6, 0.5, 0.3]);
  assert.ok(shallow[0] > deep[0]);
  const cells = P.waterMask(F, pond[0]);
  assert.ok(cells.length > 0 && cells.every((k) => Math.min(F.cm[k], F.cm[k + 1], F.cm[k + F.w], F.cm[k + F.w + 1]) / 100 < 1));
});

test('REPLAY: every authoritative output is identical across a fresh restore at seed 271828', () => {
  const run = () => {
    const f = P.sampleHeightfield(land, 129, 129, 1, -10, -10);
    let p = {x: 0, z: 20, y: 0}; const path = [];
    for (let i = 0; i < 200; i++) { p = P.walk(f, p, P.hash01(SEEDS.replay, i) - 0.3, P.hash01(SEEDS.replay, i, 1) - 0.5); path.push(p); }
    return {path, veg: P.placeChunk(SEEDS.replay, f, track, 0, 0, 64), clouds: [0, 500, 1000].map(P.seededClouds(SEEDS.replay).coverage)};
  };
  assert.equal(P.signature(run()), P.signature(run()));
});
