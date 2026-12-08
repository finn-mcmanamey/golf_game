import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {writeFileSync} from 'node:fs';
const out = '/tmp/sim.bundle.mjs';
const r = await build({entryPoints: ['src/sim.ts'], bundle: true, format: 'esm', write: false});
writeFileSync(out, r.outputFiles[0].text);
const S = await import(out);
const ctx = {zone: null, indoors: false, world: 'familiar', wading: false, sprinting: false, sleeping: false};

test('convergence is deterministic and never repeats a zone', () => {
  const a = S.newGame(42, 'P020'), b = S.newGame(42, 'P020');
  for (let d = 0; d < 5; d++) { for (const x of [a, b]) x.needs = {food: 100, water: 100, warmth: 100, rest: 100, strain: 0}; S.tick(a, 1440, ctx); S.tick(b, 1440, ctx); }
  assert.deepEqual(a.zones, b.zones); assert.deepEqual(a.history, b.history);
  assert.notEqual(a.zones.east, a.zones.north);
});
test('money is conserved across days of trade', () => {
  const s = S.newGame(7, 'P030'), total = S.totalMoney(s);
  s.needs.strain = -1e9;
  for (let i = 0; i < 20; i++) { S.buy(s, 'bread'); S.sell(s, 'apple'); S.give(s, 'resin', 1); S.sell(s, 'resin'); S.tick(s, 180, ctx); s.needs.strain = 0; }
  assert.equal(S.totalMoney(s), total);
  assert.ok(Object.values(s.market).every((m) => m.stock >= 0));
});
test('cannot sell what you do not have, or buy beyond stock', () => {
  const s = S.newGame(1, 'P030');
  assert.match(S.sell(s, 'lattice'), /no/);
  s.market.coat.stock = 0; assert.match(S.buy(s, 'coat'), /no Wool coat/);
});
test('unfound passengers are lost at the next midnight', () => {
  const s = S.newGame(3, 'P030');
  const keep = () => (s.needs = {food: 100, water: 100, warmth: 100, rest: 100, strain: 0});
  const run = (m) => { for (let i = 0; i < m; i += 60) { keep(); S.tick(s, Math.min(60, m - i), ctx); } };
  run(1440 - s.minute % 1440 + 1);
  const first = Object.keys(s.stranded); assert.equal(first.length, 4);
  S.rescue(s, first[0]); run(1440);
  assert.deepEqual(s.rescued, [first[0]]); assert.deepEqual(s.lost.sort(), first.slice(1).sort());
  assert.equal(Object.keys(s.stranded).length, 4);
});
test('starvation leads to collapse', () => {
  const s = S.newGame(5, 'P030'); s.needs.food = 0; s.needs.water = 0;
  assert.ok(S.tick(s, 1440, ctx).includes('collapse'));
});
test('the Midnight Service leaves at 23:20 and stands at the halt, inside East Fields, at 00:00 (F-004)', () => {
  assert.equal(S.railcar(1399).at, 'G');
  assert.equal(S.railcar(1405).at, null);
  assert.equal(S.railcar(1439).at, 'E'); assert.equal(S.railcar(1440).at, 'E');
  assert.ok(S.STOPS.E > S.ZONES.east.minX && S.STOPS.E < S.ZONES.east.maxX);
});
test('forecast gives probabilities, and errands and traders conserve money', () => {
  const s = S.newGame(9, 'P045'), total = S.totalMoney(s);
  for (const z of ['east', 'north']) { const sum = S.forecast(s)[z].reduce((a, f) => a + f.p, 0); assert.ok(sum >= 97 && sum <= 103); }
  const e = S.errandFor(s, 'P003'); s.errands.push(e); S.give(s, e.want, e.n);
  assert.match(S.completeErrand(s, e), /Errand done/);
  S.converge(s); S.give(s, 'apple', 3); S.give(s, 'wood', 3); S.give(s, 'stone', 3); S.give(s, 'bread', 3);
  for (const id of ['apple', 'wood', 'stone', 'bread']) S.sellToTrader(s, id);
  S.buyFromTrader(s);
  assert.equal(S.totalMoney(s), total);
});
test('the first midnight strands someone the player knows', () => {
  const s = S.newGame(11, 'P002'); s.minute = 1439; S.tick(s, 2, {...ctx});
  assert.ok(Object.keys(s.stranded).some((p) => S.knows(s, p)));
});
test('Emberline: exchange and deep trade conserve each currency, shuttle runs through the tunnel', () => {
  const s = S.newGame(21, 'P045'), marks = () => s.accounts.player + s.accounts.market + s.accounts.rail + s.accounts.town, scrip = () => s.accounts.pscrip + s.accounts.deep + s.accounts.etown;
  const m0 = marks(), c0 = scrip();
  S.exchange(s, 1000, true); S.give(s, 'apple', 3); S.deepSell(s, 'apple'); S.deepBuy(s, 'ember'); S.exchange(s, 200, false);
  assert.equal(marks(), m0); assert.equal(scrip(), c0); assert.ok(s.accounts.pscrip > 0);
  assert.equal(S.shuttle(480 + 10).x, null);                   // in the tunnel, between worlds
  assert.equal(S.shuttle(480 + 16).at, 'B');
  assert.equal(S.shuttle(479).at, 'W');
});
test('the tunnel always holds on the first night (no early loss)', () => {
  for (let seed = 0; seed < 30; seed++) { const s = S.newGame(seed, 'P045'); s.minute = 1439; S.tick(s, 2, {...ctx}); assert.equal(s.tunnel, true); }
});
test('storage, drops and weight (PH035/PH037)', () => {
  const s = S.newGame(4, 'P045'); S.give(s, 'stone', 7);
  assert.ok(S.overloaded(s));
  S.stashMove(s, 'stone', true); S.stashMove(s, 'stone', true);
  assert.equal(s.stash.stone, 2); assert.ok(!S.overloaded(s));
  S.drop(s, 'stone', [1, 0, 1]); assert.equal(s.drops.length, 1);
  S.pickUp(s, s.drops[0].id); assert.equal(s.inv.stone, 5); assert.equal(s.drops.length, 0);
});
