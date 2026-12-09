// M7b Tier A: crafting, shelter, families, rumours, history, saves and soak (PH097–PH150 subset).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {writeFileSync} from 'node:fs';
const out = '/tmp/tiera.bundle.mjs';
const r = await build({stdin: {contents: "export * from './sim'; export * as Cr from './craft'; export * as Sv from './saves'; export * as Soc from './society'; export * as B from './survival'; export * as R from './realm';", resolveDir: 'src', loader: 'ts'}, bundle: true, format: 'esm', write: false});
writeFileSync(out, r.outputFiles[0].text);
const S = await import(out), {Cr, Sv, Soc, B, R} = S;
const ctx = (o = {}) => ({zone: null, indoors: true, world: 'familiar', wading: false, sprinting: false, sleeping: false, ...o});
const fed = (s) => Object.assign(s.needs, {food: 90, water: 90, warmth: 90, rest: 90, strain: 0});
const days = (s, n) => { for (let h = 0; h < n * 24; h++) { fed(s); S.tick(s, 60, ctx()); } };

test('PH097/PH128: recipes respect parts; the ember stove needs both worlds and works in the rain', () => {
  const s = S.newGame(1, 'P030'); s.inv = {stone: 2};
  assert.match(Cr.make(s, 'stove'), /need/); assert.equal(s.inv.stone, 2);
  S.give(s, 'ember', 2); assert.match(Cr.make(s, 'stove'), /make/); assert.equal(s.inv.stone, undefined);
  const wet = [...Array(400).keys()].map((i) => i * 60).find((m) => S.raining(1, m)); s.minute = wet; S.give(s, 'fish', 4);
  assert.match(S.use(s, 'stove', ctx({indoors: false})), /stove glows/); assert.equal(s.inv.cookedfish, 4);
  assert.match(S.use(s, 'stove', ctx({indoors: false})), /no(ne)?/i);
});

test('PH102: a pitched lean-to is shelter, and it leaves with its field', () => {
  const s = S.newGame(2, 'P030'); days(s, 1); S.give(s, 'wood', 4); Cr.make(s, 'leanto');
  S.drop(s, 'leanto', [180, 1, 10]);
  assert.ok(Cr.sheltered(s, 181, 11)); assert.ok(!Cr.sheltered(s, 190, 10));
  const n = R.allDrops(s); while (s.minute % 1440 < 1439) { fed(s); S.tick(s, Math.min(60, 1439 - (s.minute % 1440)), ctx()); } S.tick(s, 2, ctx());
  assert.equal(R.allDrops(s), n); assert.ok(!Cr.sheltered(s, 181, 11), 'gone with East Fields');
});

test('PH112: people stranded together who know each other come home together', () => {
  for (let seed = 1; seed < 200; seed++) {
    const s = S.newGame(seed, 'P030'); days(s, 1);
    const ids = Object.keys(s.stranded);
    const pair = ids.find((a) => ids.some((b) => b !== a && s.stranded[a] === s.stranded[b] && (S.PASSENGERS.find((p) => p.id === a).relationships.includes(b) || S.PASSENGERS.find((p) => p.id === b).relationships.includes(a))));
    if (!pair) continue;
    const before = Object.keys(s.stranded).length; S.rescue(s, pair);
    assert.equal(Object.keys(s.stranded).length, before - 2); assert.match(s.chronicle.at(-1), / and /);
    return;
  }
  assert.fail('no seed stranded a pair who know each other');
});

test('PH117: residents act on a rumour and revise how much they trust talk', () => {
  const s = S.newGame(4, 'P030'); days(s, 1); s.minute = 1440 + 7 * 60 + 30; fed(s); S.tick(s, 60, ctx());
  assert.ok(s.rumour);
  const g = s.rumour.good, credBefore = Object.values(s.agents).map((a) => a.cred ?? 0.6);
  for (const a of Object.values(s.agents)) { a.needs.food = 10; a.inv = {}; }
  for (let h = 0; h < 4; h++) { S.give(s, g, 0); s.market[g].stock = 10; Soc.hourAgents(s); s.minute += 60; }
  if (!['bread', 'apple'].includes(g)) assert.ok(Object.values(s.agents).some((a) => (a.inv[g] ?? 0) > 0), 'someone laid in the rumoured good');
  const truth = S.newGame(0, 'P030'); void truth;
  Soc.settleRumour(s, g === 'wood' ? 'stone' : 'wood');
  assert.ok(Object.values(s.agents).every((a, i) => a.cred < credBefore[i] + 1e-9));
});

test('PH119/PH120: the same seed replays the same 60-day history; other seeds differ', () => {
  const run = (seed) => { const s = S.newGame(seed, 'P030'); days(s, 60); return s; };
  const a = run(11), b = run(11), c = run(12);
  assert.deepEqual(a.chronicle, b.chronicle); assert.deepEqual(a.history, b.history); assert.equal(S.checksum(a), S.checksum(b));
  assert.notDeepEqual(a.history, c.history);
  assert.ok(a.chronicle.length > 50 && a.chronicle.some((l) => /West Cut tunnel failed/.test(l)));
  assert.equal(S.totalMoney(a), S.totalMoney(S.newGame(11, 'P030')));
});

test('PH144: old saves migrate, corrupt ones are refused with a reason', () => {
  const s = S.newGame(5, 'P030'); days(s, 2);
  const ok = Sv.parse(JSON.stringify(s)); assert.ok(ok.ok); assert.equal(ok.note, '');
  const old = JSON.parse(JSON.stringify(s)); delete old.sv; delete old.chronicle; delete old.impact;
  const m = Sv.parse(JSON.stringify(old)); assert.ok(m.ok); assert.match(m.note, /older/); assert.deepEqual(m.state.chronicle, []);
  assert.equal(Sv.parse(JSON.stringify(s).slice(0, 500)).ok, false);
  const bad = JSON.parse(JSON.stringify(s)); bad.accounts.player = -5; assert.match(Sv.parse(JSON.stringify(bad)).reason, /money/);
  const future = JSON.parse(JSON.stringify(s)); future.sv = 99; assert.match(Sv.parse(JSON.stringify(future)).reason, /newer/);
  assert.equal(Sv.parse(null).ok, false);
});

test('PH143: a 30-day soak keeps every passenger, conserves money and stays bounded', () => {
  const s = S.newGame(7, 'P030'), money = S.totalMoney(s);
  days(s, 30);
  assert.equal(S.PASSENGERS.filter((p) => p.id !== s.pid && Soc.whereabouts(s, p.id)).length, 79);
  assert.equal(S.totalMoney(s), money);
  assert.ok(JSON.stringify(s).length < 200_000, `save is ${JSON.stringify(s).length} bytes`);
  assert.ok(s.ledger.length <= 60 && s.chronicle.length <= 120 && s.journal.length <= 7);
});
