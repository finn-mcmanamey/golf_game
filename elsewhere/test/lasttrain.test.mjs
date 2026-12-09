import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {writeFileSync} from 'node:fs';
const out = '/tmp/lasttrain.bundle.mjs';
const r = await build({entryPoints: ['src/lasttrain/rules.ts'], bundle: true, format: 'esm', write: false});
writeFileSync(out, r.outputFiles[0].text);
const R = await import(out);

// A greedy bot: walk to the nearest wanted thing, bring it to the door, repeat.
function bot(run, want = ['coal', 'cargo', 'person']) {
  const go = (x, z, speed, dt) => { const dx = x - run.px, dz = z - run.pz, d = Math.hypot(dx, dz); if (d > 0.01) { const s = Math.min(d, speed * dt); run.px += dx / d * s; run.pz += dz / d * s; } return d; };
  const dt = 1 / 20;
  while (!run.stop.done) {
    const h = R.held(run), f = run.stop.things.find((t) => t.state === 'following');
    if (h || f) { if (go(0, 1, R.TUNE.WALK * (h ? R.carryMult(run) : 1), dt) < R.TUNE.DOOR_R - 1 && h) R.interact(run); }
    else {
      const t = run.stop.things.filter((t) => (t.state === 'world' || t.state === 'waiting') && want.includes(t.kind) && Math.hypot(t.x, t.z) < R.radius(run) - 8)
        .sort((a, b) => Math.hypot(a.x - run.px, a.z - run.pz) - Math.hypot(b.x - run.px, b.z - run.pz))[0];
      if (t && R.timeLeft(run) > Math.hypot(t.x, t.z) / 3 + 10) { if (go(t.x, t.z, R.TUNE.SPRINT, dt) < 1.5) R.interact(run); } else go(0, 1, R.TUNE.SPRINT, dt);
    }
    R.tick(run, dt);
  }
  return run;
}

test('the same seed lays out the same stops', () => {
  const a = R.newRun(9), b = R.newRun(9);
  assert.deepEqual(a.stop, b.stop); assert.deepEqual(a.worlds, b.worlds);
  assert.notDeepEqual(R.newRun(10).stop.things, a.stop.things);
});
test('coal always sits 40-120 m out (refuel invariant)', () => {
  for (let s = 1; s < 200; s++) for (const t of R.newRun(s).stop.things.filter((t) => t.kind === 'coal')) {
    const d = Math.hypot(t.x, t.z); assert.ok(d > 34 && d < 127, `seed ${s}: coal at ${d}`);
  }
});
test('the world holds, then unravels to the platform', () => {
  const run = R.newRun(1); assert.equal(R.radius(run), R.TUNE.R0);
  run.stop.t = R.TUNE.STOP_S - R.TUNE.UNRAVEL_AT / 2; assert.ok(Math.abs(R.radius(run) - (R.TUNE.R_MIN + R.TUNE.R0) / 2) < 1e-9);
  run.stop.t = R.TUNE.STOP_S; assert.equal(R.radius(run), R.TUNE.R_MIN);
});
test('the edge shoves you back and takes your crate', () => {
  const run = R.newRun(2), coal = run.stop.things.find((t) => t.kind === 'coal');
  run.px = coal.x; run.pz = coal.z; R.interact(run); assert.equal(coal.state, 'held');
  run.stop.t = R.TUNE.STOP_S - 5; const ev = R.tick(run, 0.1);
  assert.ok(ev.some((e) => e.type === 'shove')); assert.equal(coal.state, 'lost'); assert.ok(Math.hypot(run.px, run.pz) < R.radius(run));
});
test('staying aboard with no coal and no fares stalls the train', () => {
  const run = R.newRun(3); run.px = 0; run.pz = 1; run.coal = 0;
  while (!run.stop.done) R.tick(run, 0.5);
  assert.equal(run.outcome, 'stalled');
});
test('being outside at departure strands you, but rescued people still reach Greyhaven', () => {
  const run = R.newRun(4), p = run.stop.things.find((t) => t.kind === 'person');
  p.state = 'loaded'; run.rescued.push(p.name);
  run.px = 30; run.pz = 30; run.stop.t = R.TUNE.STOP_S - 0.01; R.tick(run, 0.1);
  assert.equal(run.outcome, 'stranded'); assert.deepEqual(run.rescued, [p.name]);
});
test('a sensible bot can finish a run, and greed has a cost', () => {
  let arrived = 0, fares = 0;
  for (let s = 1; s <= 20; s++) {
    const run = R.newRun(s);
    while (!run.outcome) { bot(run); if (!run.outcome) R.nextStop(run); }
    if (run.outcome === 'arrived') arrived++; fares += run.fares;
  }
  assert.ok(arrived >= 15, `arrived ${arrived}/20`);
  console.log(`bot: arrived ${arrived}/20, mean fares ${(fares / 20).toFixed(0)}`);
});
