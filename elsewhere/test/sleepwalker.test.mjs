import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {writeFileSync} from 'node:fs';
const out = '/tmp/sleepwalker.bundle.mjs';
const r = await build({entryPoints: ['src/sleepwalker/rules.ts'], bundle: true, format: 'esm', write: false});
writeFileSync(out, r.outputFiles[0].text);
export const R = await import(out);

const idle = () => ({mx: 0, my: 0, aim: 0, swing: false, dash: false, block: false, lucid: false});
/** A fighter: swings at the nearest nightmare, dashes away from telegraphs, spends lucidity when the body is near a hazard. */
export function fighter(n, steer = true) {
  const me = n.me, inp = idle();
  const near = n.enemies.map((e) => ({e, d: Math.hypot(e.x - me.x, e.y - me.y)})).sort((a, b) => a.d - b.d)[0];
  if (near) {
    inp.aim = Math.atan2(near.e.y - me.y, near.e.x - me.x);
    if (near.d < R.TUNE.SWING_RANGE) inp.swing = true;
    const danger = n.enemies.find((e) => (e.state === 'windup' && e.t < 0.2 && Math.hypot(e.x - me.x, e.y - me.y) < 2.4) || e.state === 'dive');
    if (danger) { inp.mx = -(danger.y - me.y); inp.my = danger.x - me.x; inp.dash = true; }
    else if (near.d > 1.1) { inp.mx = near.e.x - me.x; inp.my = near.e.y - me.y; }
  }
  for (const t of n.teeth) if (t.t < 0.4 && Math.hypot(t.x - me.x, t.y - me.y) < 1) { inp.mx = me.x - t.x; inp.my = me.y - t.y; }
  if (steer) inp.lucid = R.driftPath(n.prep, n.body).length <= 2;
  return inp;
}
export function play(seed, brain, setup = () => {}) {
  const run = R.newRun(seed), res = [];
  while (!run.over) {
    setup(run); const n = R.startNight(run);
    while (!n.outcome) R.step(n, brain(n));
    res.push({o: n.outcome.kind === 'hazard' ? n.outcome.hazard : n.outcome.kind, s: n.stats, t: n.t | 0});
    R.endNight(run, n);
  }
  return {run, res};
}

test('every bed has a hazard within reach, so no prep makes a night unlosable', () => {
  for (const b of Object.values(R.BEDS)) {
    const all = {locked: [0, 1, 2].map((i) => R.key(R.DOORS[i].x, R.DOORS[i].y)), rugs: [], pillows: false};
    const p = R.driftPath(all, b); assert.ok(p.length > 0 && p.length <= 4, `path ${p.length}`);
  }
});

test('a push into a wall does nothing, a rug catches a multi-step push, a hazard ends the night', () => {
  const run = R.newRun(1), n = R.startNight(run);
  R.pushBody(n, [-1, 0], 1); assert.deepEqual([n.body.x, n.body.y], [1, 1]);
  run.prep.rugs.push(R.key(2, 1)); R.pushBody(n, [1, 0], 3); assert.deepEqual([n.body.x, n.body.y], [2, 1]);
  R.pushBody(n, [0, 1], 3); assert.equal(n.outcome?.hazard, undefined); // (2,2) floor, (2,3) floor, (2,4) floor
  const n2 = R.startNight(R.newRun(1)); R.pushBody(n2, [1, 0], 2); R.pushBody(n2, [0, 1], 1); assert.equal(n2.outcome.hazard, 'stairs');
});

test('nights replay identically from the same seed', () => {
  const a = play(7, fighter), b = play(7, fighter);
  assert.deepEqual(a.res, b.res);
});

/** A sensible day: a rug on the first drift step anchors the body, pillows on the stairs, lock the door toward the hall. */
export function sensiblePrep(run) {
  const first = R.driftPath(run.prep, R.BEDS[run.bed])[0];
  R.prep(run, {kind: 'rug', x: first.x, y: first.y});
  R.prep(run, run.injuries ? {kind: 'tend'} : {kind: 'pillows'});
  R.prep(run, {kind: 'lock', door: 1});
}

test('balance: idle loses, prep matters, a prepared fighter usually wins', () => {
  let idleClean = 0, fightClean = 0, n1 = 0, prepped = 0; const why = {};
  for (let s = 1; s <= 20; s++) {
    idleClean += play(s, idle).run.clean;
    const f = play(s, fighter); fightClean += f.run.clean; if (f.res[0].o === 'dawn') n1++;
    const p = play(s, fighter, sensiblePrep); prepped += p.run.clean; for (const x of p.res) why[x.o] = (why[x.o] || 0) + 1;
  }
  console.log(`idle clean nights ${idleClean}/60, fighter ${fightClean}/60, fighter night-1 ${n1}/20, fighter+prep ${prepped}/60`, why);
  assert.ok(idleClean <= 6, 'standing still must lose');
  assert.ok(prepped >= 36, 'a fighter who preps should usually win');
  assert.ok(prepped - fightClean >= 15, 'prep must matter');
});
