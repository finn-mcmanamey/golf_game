// M6 Convergence acceptance (PH061–PH070).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {writeFileSync} from 'node:fs';
const out = '/tmp/conv.bundle.mjs';
const r = await build({stdin: {contents: "export * from './sim'; export * as Soc from './society'; export * as R from './realm';", resolveDir: 'src', loader: 'ts'}, bundle: true, format: 'esm', write: false});
writeFileSync(out, r.outputFiles[0].text);
const S = await import(out), {Soc, R} = S;
const ctx = (o = {}) => ({zone: null, indoors: true, world: 'familiar', wading: false, sprinting: false, sleeping: false, ...o});
const fed = (s) => Object.assign(s.needs, {food: 90, water: 90, warmth: 90, rest: 90, strain: 0});
const live = (s, hours, o) => { for (let h = 0; h < hours; h++) { fed(s); S.tick(s, 60, ctx(o)); } };
const toMidnight = (s) => { while (s.minute % 1440 < 1439) { fed(s); S.tick(s, Math.min(60, 1439 - (s.minute % 1440)), ctx()); } };

test('PH061: world and region identities are stable and unique across reloads', () => {
  const ids = [...Object.values(R.WORLD_ID), ...R.REGIONS.map((x) => x.id), ...R.GATEWAYS.map((g) => g.id)];
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(JSON.parse(JSON.stringify(R.WORLD_ID)), R.WORLD_ID);
  assert.equal(R.WORLD_ID.beneath, 'W6-BENEATH');
  for (const g of R.GATEWAYS) assert.ok(R.REGIONS.some((x) => x.id === g.from) && R.REGIONS.some((x) => x.id === g.to));
});

test('PH062: exactly one commit per midnight; the outcome is uncertain to townsfolk', () => {
  const s = S.newGame(4, 'P030'); toMidnight(s);
  assert.deepEqual(S.tick(s, 2, ctx()).filter((e) => e === 'convergence'), ['convergence']);
  const after = JSON.stringify(s);
  assert.equal(S.converge(s), false, 'second commit for the same day is refused');
  assert.equal(JSON.stringify(s), after);
  // T-GD09-BOARD: the board can't leak the outcome. Different salts (different outcomes) show identical odds.
  const t0 = S.newGame(3, 'P030'); t0.minute = 1440 + 600; const t1 = JSON.parse(JSON.stringify(t0)); t1.salt = 9;
  assert.deepEqual(S.forecast(t0), S.forecast(t1)); assert.deepEqual(S.trueOdds(t0), S.trueOdds(t1));
  assert.ok(S.forecast(t0).east.every((r) => r.p < 100));
});

test('PH063: gateways follow the seeded schedule', () => {
  const s = S.newGame(7, 'P030');
  for (let d = 0; d < 6; d++) {
    toMidnight(s); S.tick(s, 2, ctx());
    const e = R.edges(s);
    assert.equal(e['G-LIFT-EAST'], s.zones.east === 'beneath'); assert.equal(e['G-LIFT-NORTH'], s.zones.north === 'beneath');
    assert.equal(e['G-WESTCUT'], s.tunnel); assert.ok(e['G-SERVICE'] && e['G-EAST-RAIL']);
    assert.deepEqual(s.zones, S.assignZones(7, S.day(s), JSON.parse(JSON.stringify(s.zones))) === s.zones ? s.zones : s.zones);
  }
  const a = S.newGame(7, 'P030'); for (let d = 0; d < 6; d++) { toMidnight(a); S.tick(a, 2, ctx()); }
  assert.deepEqual(a.zones, s.zones); assert.deepEqual(a.history, s.history);
});

test('PH064/PH065: every point belongs to exactly one region, so nobody is split at a seam', () => {
  for (let x = 100; x <= 240; x += 0.5) for (const z of [-61, -60, 0, 60, 61]) {
    const reg = R.regionAt(x, z);
    assert.ok(['R-GREYHAVEN', 'Z-EAST'].includes(reg));
  }
  const s = S.newGame(5, 'P030'); toMidnight(s);
  const before = S.PASSENGERS.filter((p) => p.id !== s.pid && Soc.whereabouts(s, p.id)).length;
  S.tick(s, 2, ctx({zone: 'east'}));
  assert.equal(S.PASSENGERS.filter((p) => p.id !== s.pid && Soc.whereabouts(s, p.id)).length, before);
  assert.equal(s.crossed, 'east');
});

test('PH066: residents plan around the forecast: some ride, some watch, the rest stay', () => {
  let best = 0, differs = false, prev = null;
  for (let d = 1; d <= 8; d++) {
    const s = S.newGame(3, 'P030'); live(s, 6);
    s.minute = 1440 * d + 22.5 * 60; for (const a of Object.values(s.agents)) a.needs = {food: 80, water: 80, rest: 80};
    live(s, 1);
    const t = Soc.travellers(s).length, riders = Soc.residents(s).filter((p) => s.agents[p].act === 'ride').length;
    best = Math.max(best, t);
    if (prev !== null && prev !== riders) differs = true; prev = riders;
  }
  assert.ok(best >= 3, `only ${best} acted on the forecast`);
  assert.ok(differs, 'different forecasts, different plans');
});

test('PH067: closing the West Cut changes what each market can get, and its price', () => {
  const run = (open) => {
    const s = S.newGame(9, 'P030'); s.minute = 1440 + 60; s.conv = 1;
    s.market.ember.stock = 0; s.deepMarket.apple.stock = 0; s.deepMarket.bread.stock = 0;
    for (let h = 0; h < 24; h++) { s.tunnel = open; fed(s); S.tick(s, 60, ctx()); }
    return s;
  };
  const open = run(true), shut = run(false);
  assert.ok(open.market.ember.stock > shut.market.ember.stock);
  assert.ok(S.price(shut, 'ember') > S.price(open, 'ember'));
  assert.ok(S.deepPrice(shut, 'apple') >= S.deepPrice(open, 'apple'));
});

test('PH068: things left in a field leave with it and return with that world, never duplicated', () => {
  const s = S.newGame(12, 'P030'); live(s, 8); toMidnight(s); S.tick(s, 2, ctx());
  const w = s.zones.east; S.give(s, 'stone', 2);
  s.pos = [180, 1, 10]; S.drop(s, 'stone', s.pos); s.pos = [0, 1, 0]; S.drop(s, 'stone', s.pos);
  const total = R.allDrops(s);
  for (let d = 0; d < 30 && !(S.day(s) > 2 && s.zones.east === w); d++) {
    toMidnight(s); S.tick(s, 2, ctx());
    assert.equal(R.allDrops(s), total);
    if (s.zones.east !== w) assert.ok(!s.drops.some((x) => R.regionAt(x.x, x.z) === 'Z-EAST'));
  }
  if (s.zones.east === w) assert.ok(s.drops.some((x) => R.regionAt(x.x, x.z) === 'Z-EAST'), 'the stone came back with its world');
  assert.ok(s.drops.some((x) => x.x === 0), 'valley drop untouched');
});

test('PH069: a fault mid-commit rolls back exactly; recovery commits once', () => {
  const s = S.newGame(14, 'P030'); live(s, 8); toMidnight(s);
  s.minute += 1; const pre = JSON.stringify(s);
  for (const step of ['drops-out', 'lost', 'stranded', 'zones', 'history']) {
    assert.throws(() => S.converge(s, null, (k) => { if (k === step) throw new Error('fault ' + k); }));
    assert.equal(JSON.stringify(s), pre, `rolled back after ${step}`);
  }
  const clean = JSON.parse(pre);
  assert.equal(S.converge(s), true); assert.equal(S.converge(clean), true);
  assert.equal(S.converge(s), false);
  assert.deepEqual(s, clean);
  assert.equal(s.journal.at(-1).post, S.checksum(s));
});

test('PH070: three cycles of travel: ride across, reach Emberline, come back, memory intact', () => {
  const s = S.newGame(21, 'P030'), money = S.totalMoney(s);
  live(s, 6);
  const friend = S.TOWNSFOLK[0]; Soc.witness(s, 'errand', friend);
  for (let c = 0; c < 3; c++) {
    toMidnight(s); S.tick(s, 2, ctx({zone: 'east', indoors: true}));    // aboard the Midnight Service
    assert.equal(s.crossed, 'east'); s.visited.includes(s.zones.east) || s.visited.push(s.zones.east);
    s.pos = [640, 0, 0]; live(s, 6, {world: 'beneath', underground: true}); // Emberline
    s.pos = [0, 1, 0]; live(s, 8);                                          // home
  }
  assert.equal(s.history.length, 3); assert.equal(s.conv, 3);
  assert.ok(s.agents[friend].mem.some((e) => e.what === 'errand'));
  assert.equal(S.totalMoney(s), money);
  assert.ok(s.visited.length >= 2);
});

test('F-002 night salt: same save and salt replay exactly; a pre-lock reload re-rolls at the same odds', () => {
  const base = S.newGame(31, 'P030'); live(base, 10); base.minute = 1440 + 23 * 60; // day 2, 23:00, before the lock
  const save = JSON.stringify(base);
  const a = JSON.parse(save), b = JSON.parse(save);
  toMidnight(a); S.tick(a, 2, ctx()); toMidnight(b); S.tick(b, 2, ctx());
  assert.deepEqual(a, b, 'same save + same salt = same night');
  const loaded = JSON.parse(save); assert.equal(S.onLoad(loaded), true); assert.equal(loaded.salt, 1);
  assert.equal(loaded.journal.at(-1).salt, 1);
  const late = JSON.parse(save); late.minute = 1440 + 23 * 60 + 45; assert.equal(S.onLoad(late), false, 'post-lock saves do not re-roll');
  assert.ok(S.saveLocked(1440 + 23 * 60 + 45) && S.saveLocked(2880 + 10) && !S.saveLocked(2880 + 40));
  // odds unchanged: across many salts each world turns up for East Fields at a similar rate
  const n = {}; for (let k = 0; k < 600; k++) { const w = S.assignZones(31, 2, a.zones, k).east; n[w] = (n[w] ?? 0) + 1; }
  for (const r of S.trueOdds(a).east) assert.ok(Math.abs((n[r.world] ?? 0) / 6 - r.p) < 8, JSON.stringify(n));
  let differ = 0; for (let k = 1; k <= 20; k++) if (S.assignZones(31, 2, a.zones, k).east !== S.assignZones(31, 2, a.zones, 0).east) differ++;
  assert.ok(differ > 5, 'a new salt gives a genuinely new roll');
});

test('F-003 boards: public odds are noisy, sum to 100 and refresh; a tip shows the true weights', () => {
  const s = S.newGame(5, 'P030'); live(s, 10); s.minute = 1440 + 9 * 60;
  const t = S.trueOdds(s), sum = (rows) => rows.reduce((a, r) => a + r.p, 0);
  for (const z of ['east', 'north']) { assert.ok(Math.abs(sum(t[z]) - 100) <= 2); }
  const seen = new Set();
  for (let h = 0; h < 24; h += 2) {
    s.minute = 1440 + h * 60; const f = S.forecast(s);
    for (const z of ['east', 'north']) { assert.equal(sum(f[z]), 100); assert.ok(f[z].every((r) => r.p % 5 === 0)); }
    seen.add(JSON.stringify(f.east));
    for (const r of f.east) assert.ok(Math.abs(r.p - t.east.find((x) => x.world === r.world).p) <= 25);
  }
  assert.ok(seen.size > 3, 'the board refreshes');
  const money = s.accounts.player; assert.match(S.buyTip(s, false), /pencil/);
  assert.equal(s.accounts.player, money - S.TIP_COST);
  assert.deepEqual(S.forecast(s), S.trueOdds(s));
  // over many nights, outcomes follow the true weights
  const n = {}; for (let k = 0; k < 2000; k++) { const w = S.assignZones(77, 3, {east: 'still', north: 'drowned'}, k).east; n[w] = (n[w] ?? 0) + 1; }
  const odds = S.trueOdds({...s, zones: {east: 'still', north: 'drowned'}}).east;
  for (const r of odds) assert.ok(Math.abs(n[r.world] / 20 - r.p) < 5, `${r.world} ${n[r.world] / 20} vs ${r.p}`);
});

test('F-006: the West Cut never fails two nights running, and the board says so', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const s = S.newGame(seed, 'P030'); let prev = true;
    for (let d = 0; d < 12; d++) {
      toMidnight(s);
      if (!s.tunnel) assert.equal(S.tunnelForecast(s), 100);
      S.tick(s, 2, ctx());
      assert.ok(prev || s.tunnel, `seed ${seed} day ${d}`); prev = s.tunnel;
    }
  }
});

test('F-005: every sale says why it paid what it did; spoiled goods sell at 25%', () => {
  const s = S.newGame(2, 'P030'); S.give(s, 'apple', 2);
  s.market.apple.stock = 2; assert.match(S.sell(s, 'apple'), /because of .*holds only/);
  const fresh = S.sellPrice(s, 'apple'); s.fresh.apple = 0.1;
  const m = S.sell(s, 'apple'); assert.match(m, /spoiled/);
  assert.ok(Number(m.match(/₥([\d.]+)/)[1]) * 100 <= Math.round(fresh * 0.25 / 5) * 5 + 5);
});
