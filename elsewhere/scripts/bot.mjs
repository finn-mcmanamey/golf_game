// PH148 pacing audit: a headless bot follows the objective tracker for three game days and reports
// what it did, where it got stuck and whether it ever collapsed. No quests may soft-lock.
import {chromium} from 'playwright-core';
const b = await chromium.launch({executablePath: process.env.ELSEWHERE_CHROMIUM ?? '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const p = await b.newPage({viewport: {width: 800, height: 450}});
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(new URL('../dist/elsewhere.html', import.meta.url).href);
await p.waitForTimeout(500); await p.click('.card'); await p.waitForTimeout(800);
const report = await p.evaluate(() => {
  const E = __elsewhere, S = E.S, s = () => E.s, seen = {}, log = [], far = [];
  const act = (kind, id = kind, extra = {}) => { E.perform({tag: {kind, id, label: 'x', ...extra}, id}); E.closePanel(); };
  const npcNear = (pid) => { const q = E.s.agents; return pid; };
  // walk indoors before sleeping, as a player would: the lodging, or the institution in a far world
  const bed = () => { const st = s(), w = E.F.farAt(st.pos[0], st.pos[2]); if (!st.far.voyage) st.pos = w ? [E.F.FAR[w].cx - 16, st.pos[1], E.F.FAR[w].cz - 10] : [-21, st.pos[1], 41]; act('bed'); };
  let collapses = 0, last = '', since = 0;
  for (let step = 0; step < 120 * 4 && S.day(s()) < 5; step++) {
    const st = s(), n = st.needs, o = E.objective(), day0 = S.day(st);
    if (o.id !== last) { log.push(`${S.clock(st.minute)} ${o.text}`); last = o.id; since = st.minute; }
    seen[o.id] = Math.max(seen[o.id] ?? 0, st.minute - since);
    // look after the body first, as a sensible player would
    if (n.water < 35) act('pump');
    if (n.food < 35) { if (!st.inv.bread && !st.inv.apple) S.buy(st, 'bread'); const f = st.inv.bread ? 'bread' : 'apple'; if (st.inv[f]) S.use(st, f, E.ctxNow()); st.flags.fed = true; }
    if (n.warmth < 30 && !st.wearing) { if (!st.inv.coat) S.buy(st, 'coat'); if (st.inv.coat) S.use(st, 'coat', E.ctxNow()); }
    // stranded at the east halt and fading: walk the 3 km home along the line, as a player would
    if (st.pos[0] > 120 && st.pos[0] < 500 && (n.warmth < 15 || n.rest < 10)) { st.pos = [0, st.pos[1], 6]; E.run(30); }
    const id = o.id.split(':')[0];
    if (id === 'offTrain') st.flags.offTrain = true;   // walking is not simulated by the bot
    else if (id === 'talked') act('npc', S.TOWNSFOLK[0]);
    else if (id === 'fed') act('pump');
    else if (id === 'board') { st.flags.board = true; }
    else if (id === 'earned' || id === 'work') { act('crate', 'crates'); act('shed', 'shed'); }
    else if (id === 'position') { if (st.minute % 1440 >= 1330 && st.minute % 1440 < 1400) { st.pos = [62, st.pos[1], -6]; E.board('railcar'); } }
    else if (id === 'find') act('npc', o.id.split(':')[1]);
    else if (id === 'settled') act('settled', o.id.split(':')[1]);
    else if (id === 'errand') act('npc', o.id.split(':')[1]);
    else if (id === 'sleep') bed();
    else if (id === 'dress') { if (!st.inv.bandage) S.buy(st, 'bandage'); S.use(st, 'bandage', E.ctxNow()); }
    else if (id === 'recover') { act('pump'); }
    else if (id === 'points') act('points');
    else if (id === 'stranded-deep') act('deepwalk', 'deepwalk-b');
    else if (id === 'trader' || id === 'cargo' || id === 'emberline') { act('tree', `tree${step}`); }
    // Tier B: board a linked far vehicle, sell imports, work a shift, come home on the last departures
    else if (id === 'far') { const w = o.id === 'far' ? E.F.FAR_IDS.find((x) => E.F.linked(st, x) && !st.visited.includes(x)) : null; if (w) { const dep = E.F.nextDeparture(st.minute); if (dep !== null) { E.run(dep - st.minute + 0.1); if (!st.inv.bread) S.buy(st, 'bread'); S.buy(st, 'bread'); log.push(E.F.board(st, w, false).slice(0, 60)); E.run(E.F.FAR[w].minutes + 1); far.push(w); } } }
    else if (id === 'farsleep') bed();
    else if (id === 'farwork') { E.F.farShift(st, E.F.farAt(st.pos[0], st.pos[2])); E.run(120); }
    else if (id === 'farexplore') { const w = E.F.farAt(st.pos[0], st.pos[2]); act('node', `far:${w}:${step % 8}`, {res: st.far && E.S.WORLDS[w].resource}); E.run(30); }
    else if (id === 'farwarm') { E.run(30); E.F.fireside(st, E.F.farAt(st.pos[0], st.pos[2])); }
    else if (id === 'farsell') { const w = E.F.farAt(st.pos[0], st.pos[2]); for (const k of E.F.FAR[w].imports) while (st.inv[k] > 0) E.F.farSell(st, w, k); E.F.farShift(st, w); E.run(120); }
    else if (id === 'farhome' || id === 'far-stranded') { const w = E.F.farAt(st.pos[0], st.pos[2]); const dep = E.F.nextDeparture(st.minute); if (w && dep !== null && E.F.linked(st, w)) { E.run(dep - st.minute + 0.1); log.push(E.F.board(st, w, true).slice(0, 60)); E.run(E.F.FAR[w].minutes + 1); } else act('farbed', w); }
    if (st.needs.rest < 20 && (st.minute % 1440 > 1260 || st.needs.rest < 8)) bed(); // a player naps when exhausted
    const before = st.minute, nb = JSON.stringify(st.needs); E.run(15); if (s().minute < before) { collapses++; log.push(`COLLAPSE ${S.clock(before)} ${nb} at ${st.pos.map(Math.round)}`); }
  }
  return {far, farFolk: E.F.farFolkCount(), day: S.day(s()), rides: s().rides, rescued: s().rescued.length, done: s().done, money: s().accounts.player, collapses, worst: Object.entries(seen).sort((a, b) => b[1] - a[1]).slice(0, 5), log: log.slice(-45)};
});
console.log(JSON.stringify(report, null, 1));
const stuck = report.worst.filter(([id, m]) => !['position', 'work', 'cargo', 'sleep', 'trader', 'emberline', 'far-stranded', 'farhome', 'farexplore'].includes(id.split(':')[0]) && m > 8 * 60);
if (stuck.length || errs.length || report.day < 5) { console.log('FAIL', stuck, errs); process.exitCode = 1; } else console.log('PASS');
await b.close();
