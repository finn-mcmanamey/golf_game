import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {writeFileSync} from 'node:fs';
const r = await build({entryPoints: ['src/phases/ph008-lighting.ts'], bundle: true, format: 'esm', write: false});
writeFileSync('/tmp/ph008.bundle.mjs', r.outputFiles[0].text);
const L = await import('/tmp/ph008.bundle.mjs');

const SEEDS = {base: 104729, edge: 99991, replay: 271828};
const rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const site = {latitudeDeg: 52, dayOfYear: 172, cloud: 0};
const grey = (st) => 0.18 * (st.sun.illuminanceLux + st.moon.illuminanceLux + st.ambient.lux) / Math.PI * L.exposureScale(st.ev100);
const unit = (v) => Math.abs(Math.hypot(...v) - 1) < 1e-9;
const minuteAtSunAlt = (deg, s = site) => { // first minute after midnight the sun reaches deg
  for (let m = 0; m < 720; m++) if (L.lightingAt(m, s).sun.altitudeDeg >= deg) return m;
};

test('T-PH008-BASE: one scene under noon, dusk and full-moon midnight', () => {
  const full = {...site, dayOfYear: 14.765 + 29.53 * 5};
  const noon = L.lightingAt(720, site), dusk = L.lightingAt(1440 - minuteAtSunAlt(2), site), night = L.lightingAt(0, full);
  assert.ok(noon.sun.illuminanceLux > 50000 && noon.sun.altitudeDeg > 55);
  assert.ok(dusk.sun.illuminanceLux < noon.sun.illuminanceLux / 20 && dusk.sun.colorK < 3000 && noon.sun.colorK > 5000);
  assert.equal(night.key, 'moon'); assert.ok(night.moon.illuminanceLux > 0.1 && night.sun.illuminanceLux === 0);
  // Auto-exposure makes a grey card read the same by day and dusk; night is clamped darker but not black.
  assert.ok(Math.abs(grey(noon) - grey(dusk)) < 1e-9);
  assert.ok(grey(night) < grey(noon) / 2 && grey(night) > grey(noon) / 64);
  for (const s of [noon, dusk, night]) assert.ok(unit(s.sun.dir) && unit(s.moon.dir) && s.sun.rgb.every((c) => c >= 0 && c <= 1));
});

test('T-PH008-BASE: overcast flattens light and whitens it', () => {
  const clear = L.lightingAt(720, site), grey_ = L.lightingAt(720, {...site, cloud: 1});
  assert.ok(grey_.sun.illuminanceLux < clear.sun.illuminanceLux * 0.1);
  assert.ok(grey_.ambient.lux / grey_.sun.illuminanceLux > 1 && grey_.sun.colorK === 6500);
});

test('T-PH008-BASE: area light widens highlights without adding energy', () => {
  for (const r0 of [0.01, 0.2, 0.8]) {
    const w = L.widenRoughness(r0, L.SUN_RADIUS);
    assert.ok(w > r0 && L.areaNormalization(r0, L.SUN_RADIUS) <= 1);
  }
  assert.ok(Math.abs(L.penumbraWidth(1, L.SUN_RADIUS) - 0.0093) < 1e-4); // ~9 mm per metre of gap
});

test('T-PH008-EDGE: polar day and night, wraparound minutes and bad input', () => {
  const rand = rng(SEEDS.edge);
  const polarDay = {latitudeDeg: 80, dayOfYear: 172, cloud: 0}, polarNight = {...polarDay, dayOfYear: 355};
  for (let m = 0; m < 1440; m += 30) {
    assert.ok(L.lightingAt(m, polarDay).sun.altitudeDeg > 0);
    assert.equal(L.lightingAt(m, polarNight).sun.illuminanceLux, 0);
  }
  for (let i = 0; i < 500; i++) {
    const s = {latitudeDeg: rand() * 200 - 100, dayOfYear: rand() * 4000, cloud: rand() * 3 - 1};
    const m = (rand() - 0.5) * 1e7, st = L.lightingAt(m, s);
    assert.deepEqual(st, L.lightingAt(m + 1440 * 7, s));
    assert.ok(unit(st.sun.dir) && st.sun.illuminanceLux >= 0 && st.ambient.lux > 0);
    assert.ok(st.ev100 >= L.DEFAULT_LIMITS.evMin && st.ev100 <= L.DEFAULT_LIMITS.evMax);
  }
  assert.throws(() => L.lightingAt(NaN, site), RangeError);
  assert.throws(() => L.lightingAt(0, {...site, cloud: Infinity}), RangeError);
});

test('T-PH008-EDGE: light rises without jumps through dawn', () => {
  let prev = 0;
  for (let m = 180; m <= 720; m++) {
    const lux = L.lightingAt(m, site).sun.illuminanceLux;
    assert.ok(lux >= prev && lux - prev < 1000, `minute ${m}`); prev = lux;
  }
});

test('T-PH008-REPLAY: adaptive exposure restored from a checkpoint replays exactly', () => {
  const rand = rng(SEEDS.replay), tape = Array.from({length: 400}, () => ({minute: rand() * 1440, dt: rand() / 10}));
  const run = (ev, steps) => steps.reduce((e, s) => L.adaptEv(e, L.lightingAt(s.minute, site).ev100, s.dt), ev);
  const mid = JSON.parse(JSON.stringify({ev: run(10, tape.slice(0, 200))}));
  assert.equal(run(mid.ev, tape.slice(200)), run(10, tape));
  assert.ok(L.adaptEv(0, 10, 0.6) - 0 > 10 - L.adaptEv(10, 0, 0.6)); // brighten faster than darken
});
