// Tier B: far worlds, links, voyages, settled passengers, hub markets, institutions, research, construction.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {writeFileSync} from 'node:fs';
const out = '/tmp/tierb.bundle.mjs';
const r = await build({stdin: {contents: "export * from './sim'; export * as F from './far'; export * as Cr from './craft'; export * as Sv from './saves';", resolveDir: 'src', loader: 'ts'}, bundle: true, format: 'esm', write: false});
writeFileSync(out, r.outputFiles[0].text);
const S = await import(out), {F, Cr, Sv} = S;
const ctx = (o = {}) => ({zone: null, indoors: true, world: 'familiar', wading: false, sprinting: false, sleeping: false, ...o});
const fed = (s) => Object.assign(s.needs, {food: 90, water: 90, warmth: 90, rest: 90, strain: 0});
const days = (s, n) => { for (let h = 0; h < n * 24; h++) { fed(s); S.tick(s, 60, ctx()); } };
const linkedNights = (seed, n) => { const s = S.newGame(seed, 'P030'); const out = []; for (let d = 0; d < n; d++) { days(s, 1); out.push(F.FAR_IDS.filter((w) => F.linked(s, w))); } return out; };

test('T-B-POP: 600 people in all: 80 passengers, 120 Tier A residents, 400 far-world residents', () => {
  assert.equal(F.farFolkCount(), 400);
  for (const w of F.FAR_IDS) assert.equal(new Set(F.folk(w).map((f) => f.id)).size, 100);
});
test('T-B-LINK: every far world links at least every third night, for many seeds', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const nights = linkedNights(seed, 12);
    for (const w of F.FAR_IDS) { let gap = 0; for (const l of nights) { gap = l.includes(w) ? 0 : gap + 1; assert.ok(gap < F.GUARANTEE, `${w} unlinked ${gap} nights (seed ${seed})`); } }
  }
});
test('T-B-VOYAGE: board only when linked and at a departure; arrive in the hub; fare is conserved', () => {
  const s = S.newGame(3, 'P030'); days(s, 1);
  const w = F.FAR_IDS.find((x) => F.linked(s, x)) ?? (days(s, 3), F.FAR_IDS.find((x) => F.linked(s, x)));
  s.minute = s.minute - (s.minute % 1440) + 600; s.accounts.player = 5000;
  assert.match(F.board(s, w, false), /leaves at/);
  s.minute = s.minute - (s.minute % 1440) + 750;
  const total = S.totalMoney(s);
  assert.match(F.board(s, w, false), /paid/); assert.equal(S.totalMoney(s), total);
  assert.equal(F.voyageTick(s), null);
  s.minute += F.FAR[w].minutes;
  const a = F.voyageTick(s); assert.ok(a); assert.equal(F.farAt(a.x, a.z), w); assert.ok(s.visited.includes(w));
  const other = F.FAR_IDS.find((x) => !F.linked(s, x));
  if (other) assert.match(F.board(s, other, false), /not linked/);
});
test('T-B-GEO: far regions never overlap the valley or the Beneath; terrain is finite; hubs are level', () => {
  for (const w of F.FAR_IDS) {
    const d = F.FAR[w]; assert.equal(F.farAt(d.cx, d.cz), w); assert.ok(d.cx + 170 < 500);
    for (let i = 0; i < 50; i++) { const x = d.cx - 150 + i * 6, z = d.cz + 40 - i * 3; assert.ok(Number.isFinite(F.farHeight(w, x, z))); }
    assert.ok(Math.abs(F.farHeight(w, d.cx + 10, d.cz + 10) - F.farHeight(w, d.cx, d.cz)) < 0.01);
  }
  assert.equal(F.farAt(0, 0), null); assert.equal(F.farAt(600, 40), null);
});
test('T-B-FOLK: residents are home at night, out by day, and positions are pure', () => {
  for (const w of F.FAR_IDS) {
    assert.equal(F.folkPos(w, 3, 2 * 60).inside, true);
    assert.equal(F.folkPos(w, 3, 12 * 60).inside, false);
    assert.deepEqual(F.folkPos(w, 7, 1000), F.folkPos(w, 7, 1000));
    const p = F.folkPos(w, 9, 13 * 60).p; assert.equal(F.farAt(p[0], p[1]), w);
  }
});
test('T-B-SETTLE: passengers lost to a far world settle there and can be found for the registry bounty', () => {
  let s, pid, w;
  for (let seed = 1; seed < 40 && !pid; seed++) {
    s = S.newGame(seed, 'P030');
    for (let d = 0; d < 6 && !pid; d++) { days(s, 1); [pid, w] = Object.entries(s.far.settled)[0] ?? []; }
  }
  assert.ok(pid, 'some seed settles a passenger in a far world');
  assert.ok(s.lost.includes(pid)); assert.ok(F.FAR_IDS.includes(w));
  const before = s.accounts.player;
  assert.match(F.reunite(s, pid), /alive/); assert.equal(s.accounts.player, before + F.REUNION_BOUNTY);
  assert.equal(F.reunite(s, pid), '');
});
test('T-B-MARKET: valley imports sell high, local goods sell low, money is conserved', () => {
  const s = S.newGame(2, 'P030'); S.give(s, 'bread', 2); S.give(s, 'resin', 1);
  const total = S.totalMoney(s);
  assert.ok(F.farSellPrice(s, 'overgrowth', 'bread') > S.item('bread').base);
  assert.ok(F.farSellPrice(s, 'overgrowth', 'resin') < S.item('resin').base);
  assert.match(F.farSell(s, 'overgrowth', 'bread'), /scarce/);
  assert.match(F.farBuy(s, 'overgrowth', 'resin'), /Bought/);
  assert.equal(S.totalMoney(s), total);
});
test('T-B-INST: one shift per hub per day, in working hours, paid with a sample', () => {
  const s = S.newGame(2, 'P030'); s.minute = 10 * 60;
  assert.match(F.farShift(s, 'still'), /two hours/); assert.equal(s.inv.thermal, 1);
  assert.match(F.farShift(s, 'still'), /no more/);
  s.minute = 22 * 60; assert.match(F.farShift(s, 'drowned'), /only takes/);
});
test('T-B-RESEARCH: samples unlock recipes; the lattice lens reveals the true odds', () => {
  const s = S.newGame(5, 'P030'); days(s, 1);
  assert.match(Cr.make(s, 'lens'), /Research/);
  assert.match(F.contribute(s, 'optics'), /needs/);
  S.give(s, 'lattice', 3); S.give(s, 'stone', 1);
  assert.match(F.contribute(s, 'optics'), /complete/);
  assert.match(Cr.make(s, 'lens'), /make/);
  assert.deepEqual(S.forecast(s), S.forecast(s, true)); // holding a lens reads true odds
});
test('T-B-BUILD: a waystation costs valley wood and stone and is built once per hub', () => {
  const s = S.newGame(5, 'P030');
  assert.match(F.build(s, 'still'), /needs/);
  S.give(s, 'wood', 6); S.give(s, 'stone', 4);
  assert.match(F.build(s, 'still'), /raise/); assert.ok(F.built(s, 'still'));
  assert.match(F.build(s, 'still'), /already/);
});
test('T-B-SAVE: version 2 saves migrate with far fields and a far account', () => {
  const s = S.newGame(9, 'P030'); delete s.far; delete s.accounts.far; s.sv = 2;
  const L = Sv.parse(JSON.stringify(s)); assert.ok(L.ok); assert.ok(L.state.far); assert.equal(typeof L.state.accounts.far, 'number');
});
test('T-B-SOAK: 30 days of crossings and voyages keep money conserved, people placed and saves valid', () => {
  const s = S.newGame(11, 'P030'); s.accounts.player = 20000;
  const total = S.totalMoney(s);
  for (let d = 0; d < 30; d++) {
    days(s, 0.5); // to midday
    const w = F.FAR_IDS.find((x) => F.linked(s, x));
    if (w && !s.far.voyage) { s.minute = s.minute - (s.minute % 1440) + 750; F.board(s, w, d % 2 === 1); s.minute += F.FAR[w].minutes; const a = F.voyageTick(s); if (a) s.pos = [a.x, 0, a.z]; }
    if (w) { S.give(s, F.FAR[w].imports[0], 1); F.farSell(s, w, F.FAR[w].imports[0]); F.farShift(s, w); }
    days(s, 0.5);
    assert.equal(S.totalMoney(s), total, `money leaked on day ${d}`);
  }
  assert.ok(Object.keys(s.far.settled).length > 0, 'a month of midnights settles someone in a far world');
  assert.ok(Object.keys(s.far.settled).every((pid) => s.lost.includes(pid)));
  assert.equal(F.FAR_IDS.reduce((n, w) => n + F.folk(w).length, 0) + 80 + 120, 600);
  const L = Sv.parse(JSON.stringify(s)); assert.ok(L.ok, L.reason);
});
test('T-B-PILOT: an early, clean run returns a share of the fare; money is conserved; scraped or late runs pay nothing', () => {
  const s = S.newGame(7, 'P030'), total = S.totalMoney(s), w = 'overgrowth', before = s.accounts.player;
  assert.match(F.pilotBonus(s, w, 0, 1), /on time/); assert.equal(s.accounts.player, before);
  assert.match(F.pilotBonus(s, w, 3, 20), /keeps the fare/); assert.equal(s.accounts.player, before);
  assert.match(F.pilotBonus(s, w, 1, 20), /splits the fare/);
  assert.ok(s.accounts.player - before < F.FAR[w].fare, 'never more than the fare: no profit loop');
  assert.equal(S.totalMoney(s), total);
});
