// M5 people acceptance (PH051–PH060).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {writeFileSync} from 'node:fs';
const out = '/tmp/people.bundle.mjs';
const r = await build({stdin: {contents: "export * from './sim'; export * as Soc from './society'; export * as C from './crowd';", resolveDir: 'src', loader: 'ts'}, bundle: true, format: 'esm', write: false});
writeFileSync(out, r.outputFiles[0].text);
const S = await import(out), {Soc, C} = S;
const ctx = {zone: null, indoors: true, world: 'familiar', wading: false, sprinting: false, sleeping: false};
const fed = (s) => Object.assign(s.needs, {food: 90, water: 90, warmth: 90, rest: 90, strain: 0});
const live = (s, hours) => { for (let h = 0; h < hours; h++) { fed(s); S.tick(s, 60, ctx); } };

test('PH051: one chosen passenger becomes the player; the other 79 all exist somewhere', () => {
  const s = S.newGame(1, 'P030');
  const others = S.PASSENGERS.filter((p) => p.id !== s.pid);
  assert.equal(others.length, 79);
  assert.ok(others.every((p) => Soc.whereabouts(s, p.id).place));
  live(s, 30);
  assert.equal(new Set(S.PASSENGERS.map((p) => p.id)).size, 80);
  assert.ok(others.every((p) => Soc.whereabouts(s, p.id).place), 'still accounted for after a Convergence');
});

test('PH052: named residents keep stable identities and go home to sleep', () => {
  const s = S.newGame(2, 'P030'); live(s, 1440 / 60 + 8); // to 00:37 on day 2... then into the night
  const pid = S.TOWNSFOLK[0];
  s.minute = 1440 * 2 + 3 * 60; live(s, 2);
  assert.equal(s.agents[pid].act, 'sleep');
  assert.ok(Soc.npcPos(s, pid).inside);
  assert.ok(Object.keys(s.agents).every((id) => S.PASSENGERS.some((p) => p.id === id)));
});

test('PH053: agents differ under identical conditions, and needs override motives', () => {
  const s = S.newGame(3, 'P030'); s.minute = 1440 + 11 * 60;
  const acts = new Set(S.TOWNSFOLK.map((pid) => { const a = Soc.agent(s, pid); a.needs = {food: 80, water: 80, rest: 80}; a.inv = {bread: 1}; return Soc.decide(s, pid, a); }));
  assert.ok(acts.size >= 2, `only ${[...acts]}`);
  const a = Soc.agent(s, S.TOWNSFOLK[0]); a.needs.water = 5;
  assert.equal(Soc.decide(s, S.TOWNSFOLK[0], a), 'drink');
});

test('PH054: 20 passengers leave a carriage through two doors without deadlock or clipping', () => {
  const car = {minX: 0, maxX: 20, minZ: -1.4, maxZ: 1.4, doors: [5, 15], side: 1, width: 1.3};
  const ws = [...Array(20).keys()].map((i) => ({x: 0.6 + (i % 10) * 1.9, z: i < 10 ? -0.8 : 0.6, door: (i % 10) < 5 ? 0 : 1, goal: [(i % 10) * 2, 8], out: false}));
  let left = 20, t = 0;
  for (; t < 1200 && left; t++) {
    left = C.step(ws, car);
    for (const w of ws) assert.ok(!C.inWall(w.x, w.z, car), `clipped at ${w.x.toFixed(2)},${w.z.toFixed(2)}`);
  }
  assert.equal(left, 0, `${left} still aboard after ${t} steps`);
});

test('PH055: residents eat, drink and shop; food only comes from the market or the orchard', () => {
  const s = S.newGame(4, 'P030');
  const food = () => ['bread', 'apple', 'cookedfish', 'berries'].reduce((t, k) => t + (s.market[k]?.stock ?? 0) + (s.deepMarket[k]?.stock ?? 0) + Object.values(s.agents).reduce((u, a) => u + (a.inv[k] ?? 0), 0), 0);
  live(s, 1); const res = Soc.residents(s);
  let before = food(), eaten = 0, picked = 0, restock = 0;
  for (let h = 0; h < 72; h++) {
    for (const k of ['bread', 'apple']) { const m = s.market[k]; if (m.stock < 4) { restock += 4 - m.stock; m.stock = 4; } } // the bakery and growers
    fed(s); const r = Soc.hourAgents(s); eaten += r.eaten; picked += r.picked;
    s.minute += 60;
  }
  assert.equal(food(), before - eaten + picked + restock);
  assert.ok(res.every((pid) => s.agents[pid].needs.food > 0 && s.agents[pid].needs.water > 0), 'needs resolved');
  assert.ok(eaten > 0);
});

test('PH056: a witness remembers real help; someone far away does not', () => {
  const s = S.newGame(5, 'P030'); live(s, 20); s.minute = 1440 + 12 * 60; live(s, 1);
  const pid = S.TOWNSFOLK.find((p) => !Soc.npcPos(s, p).inside);
  const at = Soc.npcPos(s, pid).p; s.pos = [at[0] + 3, 0, at[1]];
  const far = Soc.residents(s).filter((p) => { const q = Soc.npcPos(s, p); return q.inside || Math.hypot(q.p[0] - at[0], q.p[1] - at[1]) > 60; });
  assert.ok(far.length > 0);
  Soc.witness(s, 'haul', null);
  assert.ok(s.agents[pid].mem.some((e) => e.what === 'haul' && e.seen));
  for (const p of far) assert.ok(!(s.agents[p]?.mem ?? []).some((e) => e.what === 'haul'));
});

test('PH057: repeated help raises trust, which changes future assistance', () => {
  const s = S.newGame(6, 'P030'); live(s, 2);
  const pid = S.TOWNSFOLK[2], base = S.errandFor(s, pid).reward;
  for (let i = 0; i < 4; i++) Soc.witness(s, 'errand', pid);
  assert.ok(Soc.trust(s, pid) >= 40);
  assert.ok(S.errandFor(s, pid).reward > base, 'trusted people pay more');
  s.needs.food = 10; Soc.agent(s, pid).inv = {bread: 2};
  assert.match(Soc.share(s, pid), /hungry/); assert.equal(s.inv.bread, 2);
  const cold = S.TOWNSFOLK[3]; for (let i = 0; i < 3; i++) Soc.witness(s, 'broken', cold);
  assert.ok(!Soc.willAsk(s, cold));
});

test('PH058: a witnessed rail repair changes the conversation', () => {
  const s = S.newGame(7, 'P030'); live(s, 20);
  let d = 1; while (!(s.minute = 1440 * d + 10 * 60, Soc.pointsFault(s))) d++;
  live(s, 1);
  const pid = Soc.residents(s).find((p) => !Soc.npcPos(s, p).inside);
  const before = Soc.remark(s, pid), q = Soc.npcPos(s, pid).p;
  s.pos = [q[0] + 2, 0, q[1]];
  assert.match(Soc.repairPoints(s), /saw you/);
  assert.notEqual(Soc.remark(s, pid), before);
  assert.match(Soc.remark(s, pid), /points/);
  assert.ok(!Soc.pointsFault(s));
});

test('PH059: identity, goal and pack survive moving between active and remote tiers', () => {
  const s = S.newGame(8, 'P030'); live(s, 5);
  const pid = S.TOWNSFOLK[1], a = JSON.stringify(s.agents[pid]);
  s.pos = [0, 0, 0]; const t1 = Soc.tier(s, pid);
  s.pos = [700, 0, 0]; const t2 = Soc.tier(s, pid);
  s.pos = [0, 0, 0];
  assert.notEqual(t1, t2); assert.equal(JSON.stringify(s.agents[pid]), a);
});

test('PH060: passenger social scene: selection, 79 autonomous passengers and a remembered event', () => {
  const s = S.newGame(9, 'P045'); live(s, 26);
  const pid = Object.keys(s.stranded)[0]; assert.ok(pid);
  S.rescue(s, pid); live(s, 3);
  assert.equal(S.PASSENGERS.filter((p) => p.id !== s.pid && Soc.whereabouts(s, p.id)).length, 79);
  assert.ok(s.agents[pid].mem.some((e) => e.what === 'rescue'));
  assert.ok(Soc.residents(s).every((p) => s.agents[p]?.act));
  assert.match(Soc.remark(s, pid), /came for me/);
});
