// M7 Tier A: atlas, districts, deterioration and travel planning (PH071–PH090, foot and rail only).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {writeFileSync} from 'node:fs';
const out = '/tmp/atlas.bundle.mjs';
const r = await build({stdin: {contents: "export * from './sim'; export * as At from './atlas';", resolveDir: 'src', loader: 'ts'}, bundle: true, format: 'esm', write: false});
writeFileSync(out, r.outputFiles[0].text);
const S = await import(out), {At} = S;
const ctx = {zone: null, indoors: true, world: 'familiar', wading: false, sprinting: false, sleeping: false};
const fed = (s) => Object.assign(s.needs, {food: 90, water: 90, warmth: 90, rest: 90, strain: 0});

test('PH071/PH072: landmarks form one connected network across at least three functional districts', () => {
  assert.ok(At.connected());
  const d = new Set(Object.values(At.LANDMARKS).map((l) => l.district));
  for (const k of ['Station quarter', 'Market street', 'Freight yard']) assert.ok(d.has(k));
});

test('PH077/PH081: Emberline is reachable by shuttle while the tunnel holds, and on foot when it fails', () => {
  const s = S.newGame(3, 'P030'); s.minute = 1440 + 7 * 60; s.tunnel = true;
  const open = At.plan(s, 'station', 'deepMarket');
  assert.ok(open.some((x) => x.mode === 'shuttle'));
  s.tunnel = false; const shut = At.plan(s, 'station', 'deepMarket');
  assert.ok(shut && !shut.some((x) => x.mode === 'shuttle') && shut.some((x) => x.mode === 'service'));
  assert.ok(shut.at(-1).arrive > open.at(-1).arrive);
  for (let i = 1; i < open.length; i++) assert.ok(open[i].depart >= open[i - 1].arrive, 'no step leaves before the last arrives');
});

test('PH088: the planner waits for the timetable and uses a lift only when a field is Beneath', () => {
  const s = S.newGame(4, 'P030'); s.minute = 1440 + 8 * 60 + 10;
  const p = At.plan(s, 'station', 'halt');
  const rail = p.find((x) => x.mode === 'railcar');
  if (rail) assert.ok(rail.depart >= s.minute);
  s.zones = {east: 'beneath', north: 'still'}; s.tunnel = false;
  const viaLift = At.plan(s, 'eastFields', 'deepMarket'); assert.equal(viaLift[0].mode, 'lift');
  s.zones = {east: 'drowned', north: 'still'};
  assert.ok(!At.plan(s, 'eastFields', 'deepMarket').some((x) => x.mode === 'lift'));
  assert.ok(At.describe(viaLift).every((t) => typeof t === 'string' && t.length));
});

test('PH079: after 180 days a kept building is in far better shape than an abandoned one', () => {
  const s = S.newGame(5, 'P030');
  for (let d = 0; d < 180; d++) At.weather(s);
  assert.ok(At.condition(s, 'lodging') > 90, `lodging ${At.condition(s, 'lodging')}`);
  assert.ok(At.condition(s, 'meridianOffice') < 10);
});

test('PH080: both Tier A realms reachable on every scheduled day for 30 days, and return trips persist', () => {
  const s = S.newGame(6, 'P030');
  for (let d = 0; d < 30; d++) {
    while (s.minute % 1440 < 1439) { fed(s); S.tick(s, Math.min(60, 1439 - (s.minute % 1440)), ctx); }
    fed(s); S.tick(s, 2 + 7 * 60, ctx);
    const go = At.plan(s, 'station', 'deepMarket'), back = At.plan(s, 'deepMarket', 'station');
    assert.ok(go && back, `day ${d}`);
  }
  assert.equal(s.history.length, 30);
});

test('PH092/PH094 (brief §9): price impact caps dumping, recovers daily; exchange spread kills round trips', () => {
  const s = S.newGame(8, 'P030'); S.give(s, 'stone', 6); s.market.stone.stock = 8;
  const first = S.sellPrice(s, 'stone'); for (let i = 0; i < 5; i++) { S.sell(s, 'stone'); s.market.stone.stock = 8; }
  const sixth = S.sellPrice(s, 'stone');
  assert.ok(sixth <= Math.round(first * 0.96 ** 5 / 5) * 5 + 5 && sixth < first, `${first} → ${sixth}`);
  s.minute = 1439; fed(s); S.tick(s, 2, ctx);
  assert.ok(S.impact(s, 'stone') > 0.96 ** 5, 'recovers a quarter of the gap at midnight');
  const t = S.newGame(9, 'P030'), m0 = t.accounts.player;
  S.exchange(t, 1000, true); S.exchange(t, t.accounts.pscrip, false);
  assert.ok(t.accounts.player < m0 - 150, 'a round trip loses about 19%');
});

test('PH085: the Midnight Service never seats more than its capacity', () => {
  const s = S.newGame(3, 'P030');
  for (let d = 1; d <= 6; d++) {
    s.minute = 1440 * d + 22 * 60;
    for (const a of Object.values(s.agents)) { a.needs = {food: 90, water: 90, rest: 90}; a.away = null; a.act = 'work'; }
    fed(s); S.tick(s, 60, ctx);
    const riding = Object.values(s.agents).filter((a) => a.act === 'ride').length;
    assert.ok(riding <= S.SEATS - 1, `${riding} riders`);
  }
});
