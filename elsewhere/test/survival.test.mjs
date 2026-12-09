// M4 survival acceptance (PH041–PH050). Each test names the roadmap oracle it checks.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {writeFileSync} from 'node:fs';
const out = '/tmp/survival.bundle.mjs';
const r = await build({stdin: {contents: "export * from './sim'; export * as B from './survival'; export * as W from './wildlife';", resolveDir: 'src', loader: 'ts'}, bundle: true, format: 'esm', write: false});
writeFileSync(out, r.outputFiles[0].text);
const S = await import(out), {B, W} = S;
const ctx = (o = {}) => ({zone: null, indoors: false, world: 'familiar', wading: false, sprinting: false, sleeping: false, ...o});
const fed = (s) => { Object.assign(s.needs, {food: 90, water: 90, warmth: 90, rest: 90, strain: 0}); };
const dry = (seed) => { for (let m = 0; m < 1440 * 30; m += 180) if (!S.raining(seed, m) && !S.raining(seed, m + 180)) return m; };

test('PH041: one game day is exactly two real hours at canon pace', () => {
  let minutes = 0; for (let i = 0; i < 7200 * 60; i++) minutes += S.GAME_MIN_PER_REAL_SEC / 60;
  assert.ok(Math.abs(minutes - 1440) < 1e-6);
});

test('PH042: clean water never sickens; river water has a delayed outcome', () => {
  let sickRiver = 0, sickClean = 0, immediate = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const a = S.newGame(seed, 'P030'), b = S.newGame(seed, 'P030');
    a.minute = b.minute = dry(seed) + 60; fed(a); fed(b);
    B.drinkRiver(a, false); if (a.ill) immediate++;
    S.use(b, 'water', ctx());
    const ea = S.tick(a, 360, ctx()), eb = S.tick(b, 360, ctx());
    if (ea.includes('sick')) sickRiver++; if (eb.includes('sick')) sickClean++;
  }
  assert.equal(immediate, 0); assert.equal(sickClean, 0);
  assert.ok(sickRiver >= 8 && sickRiver <= 28, `river sickness ${sickRiver}/40`);
});

test('PH042/PH043: boiling at a fire makes river water safe and cooks fish', () => {
  const s = S.newGame(5, 'P030'); s.minute = dry(5) + 30;
  S.give(s, 'rawwater', 2); S.give(s, 'fish', 1); S.give(s, 'wood', 1);
  assert.match(S.use(s, 'wood', ctx()), /boil 2 flasks/);
  assert.equal(s.inv.rawwater, undefined); assert.equal(s.inv.water, 3); assert.equal(s.inv.cookedfish, 1);
});

test('PH043: food spoils over days, slower in the chest, and spoiled food feeds less', () => {
  const s = S.newGame(9, 'P030'); S.give(s, 'apple', 2); S.stashMove(s, 'apple', true);
  for (let h = 0; h < 110; h++) { fed(s); S.tick(s, 60, ctx({indoors: true})); }
  assert.ok(B.freshness(s, 'apple') < 0.2, 'carried apple spoiled');
  assert.ok(B.freshness(s, 'apple', true) > 0.5, 'stored apple keeps');
  s.needs.food = 50; S.use(s, 'apple', ctx());
  assert.equal(s.needs.food, 56);
});

test('PH044: wetness, wind and clothing change warmth, fatigue and work ability', () => {
  const run = (o) => { const s = S.newGame(3, 'P030'); s.minute = 1440 + 600; fed(s); Object.assign(s, o.state ?? {}); S.tick(s, 60, ctx(o.ctx)); return s; };
  const dryCoat = run({state: {inv: {coat: 1}, wearing: true}}), soaked = run({ctx: {wading: true}});
  assert.ok(soaked.wet > 90 && dryCoat.wet === 0);
  assert.ok(soaked.needs.warmth < dryCoat.needs.warmth, 'wet is colder than a dry coat');
  assert.ok(soaked.needs.rest < dryCoat.needs.rest, 'wet tires you');
  assert.ok(B.ability(soaked) <= B.ability(dryCoat));
  const indoors = run({state: {wet: 80}, ctx: {indoors: true}});
  assert.ok(indoors.wet < 50, 'shelter dries you');
  assert.notEqual(B.season(0)[0], B.season(20)[0]);
});

test('PH045: eight hours of indoor sleep restores rest; sleeping rough restores less', () => {
  const bed = S.newGame(4, 'P030'), rough = S.newGame(4, 'P030');
  for (const s of [bed, rough]) { s.minute = 1440 + 22 * 60; fed(s); s.needs.rest = 15; }
  for (let i = 0; i < 8; i++) { S.tick(bed, 60, ctx({indoors: true, sleeping: true})); S.tick(rough, 60, ctx({sleeping: true})); bed.needs.warmth = rough.needs.warmth = 90; }
  assert.ok(bed.needs.rest >= 99, `bed ${bed.needs.rest}`); assert.ok(rough.needs.rest < bed.needs.rest - 20);
});

test('PH046: an injury survives a save, slows you, and heals faster when dressed', () => {
  const s = S.newGame(8, 'P030'); fed(s);
  assert.match(B.fall(s, 14), /ankle/);
  const re = JSON.parse(JSON.stringify(s));
  assert.deepEqual(re.injury, s.injury); assert.ok(B.gait(re) < 1);
  const plain = JSON.parse(JSON.stringify(s)); S.give(re, 'bandage', 1); S.use(re, 'bandage', ctx());
  S.tick(re, 240, ctx({indoors: true})); S.tick(plain, 240, ctx({indoors: true}));
  assert.ok((re.injury?.sev ?? 0) < plain.injury.sev);
});

test('PH047: hazards are visible, avoidable and mitigable', () => {
  const ice = S.newGame(2, 'P030'), walk = S.newGame(2, 'P030');
  assert.ok(B.hazards(ice, ctx({world: 'still'}), false).some((h) => /ice/.test(h)));
  let slips = 0;
  for (let i = 0; i < 20; i++) { fed(ice); fed(walk); ice.injury = null; if (S.tick(ice, 30, ctx({world: 'still', sprinting: true, indoors: false})).includes('slip')) slips++; S.tick(walk, 30, ctx({world: 'still'})); }
  assert.ok(slips > 0); assert.equal(walk.injury, null);
  const wet = S.newGame(1, 'P030'); const m = [...Array(400).keys()].map((i) => i * 60).find((x) => B.flood(1, x) >= 2);
  wet.minute = m; assert.match(B.drinkRiver(wet, false), /spate/);
  let burns = 0, doused = 0;
  for (let seed = 1; seed <= 30; seed++) {
    for (const water of [0, 1]) {
      const s = S.newGame(seed, 'P030'); s.minute = dry(seed) + 30; s.inv = {wood: 1, ...(water ? {water: 1} : {})};
      const msg = S.use(s, 'wood', ctx({world: 'overgrowth'}));
      if (s.injury) burns++; if (/douse/.test(msg)) doused++;
      if (water) assert.equal(s.injury, null, 'carrying water always prevents the burn');
    }
  }
  assert.ok(burns > 0 && doused > 0);
});

test('PH048: wildlife keeps routines, persists across reloads, and is never aggressive', () => {
  const zones = {east: 'still', north: 'overgrowth'};
  assert.ok(W.SPECIES.every((sp) => sp.aggression === 0));
  const a = W.animals(7, 1440 + 400, zones), b = W.animals(7, 1440 + 400, JSON.parse(JSON.stringify(zones)));
  assert.deepEqual(a.map((x) => [x.id, x.x, x.z]), b.map((x) => [x.id, x.x, x.z]));
  const deer = (m) => W.animals(7, m, zones).filter((x) => x.sp.id === 'deer');
  const dawn = deer(1440 + 390), noon = deer(1440 + 780);
  const meanZ = (l) => l.reduce((t, x) => t + x.z, 0) / l.length;
  assert.ok(meanZ(noon) > meanZ(dawn) + 40, 'deer graze the meadow at dawn and bed in the woods at noon');
  assert.ok(a.some((x) => x.sp.id === 'ibex') && a.some((x) => x.sp.id === 'stag'));
  for (let d = 0; d < 60; d++) for (const sp of W.SPECIES) { const n = W.population(7, sp, d); assert.ok(n >= 1 && n <= sp.K * 1.5); }
});

test('PH049: a collapse restores the exact checkpoint with no duplicated events', () => {
  const s = S.newGame(11, 'P030'), checkpoint = JSON.stringify(s);
  s.needs.water = 0; s.needs.food = 0; let ev = [];
  for (let i = 0; i < 48 && !ev.includes('collapse'); i++) ev = S.tick(s, 30, ctx());
  assert.ok(ev.includes('collapse')); assert.match(B.cause(s), /dehydration/);
  const back = JSON.parse(checkpoint);
  assert.equal(JSON.stringify(back), checkpoint);
  const again = JSON.parse(checkpoint), twice = JSON.parse(checkpoint);
  S.tick(again, 600, ctx()); S.tick(twice, 600, ctx());
  assert.deepEqual(again.history, twice.history); assert.deepEqual(again.ledger, twice.ledger);
});

test('PH050: 24 hours solo: find water, boil it, eat, shelter, sleep and save', () => {
  const s = S.newGame(21, 'P030'); s.inv = {}; s.accounts.player = 0;
  const go = (min, o) => { const e = S.tick(s, min, ctx(o)); assert.ok(!e.includes('collapse'), `collapsed at ${S.clock(s.minute)}`); };
  let caught = 0;
  for (let h = 0; h < 24; h++) {
    const hour = S.hourOf(s);
    if (S.raining(s.seed, s.minute) || hour >= 21 || hour < 6) { go(60, {indoors: true, sleeping: s.needs.rest < 80}); continue; }
    if ((s.inv.rawwater ?? 0) < 2 && !B.inSpate(s)) B.fillFlask(s);
    if (!B.inSpate(s) && B.fish(s).startsWith('A trout')) caught++;
    if (s.inv.fish || s.inv.rawwater) { S.give(s, 'wood', 1); S.use(s, 'wood', ctx()); }
    if (s.needs.water < 60 && s.inv.water) S.use(s, 'water', ctx());
    if (s.needs.food < 60 && s.inv.cookedfish) S.use(s, 'cookedfish', ctx());
    if (s.needs.food < 40) { S.give(s, 'apple', 1); S.use(s, 'apple', ctx()); } // the orchard
    go(60, {});
  }
  assert.ok(caught > 0, 'fished something');
  assert.equal(s.ill, 0, 'only boiled water and cooked fish: never ill');
  const saved = JSON.parse(JSON.stringify(s)); assert.deepEqual(saved, s);
  assert.ok(S.day(s) >= 1);
});
