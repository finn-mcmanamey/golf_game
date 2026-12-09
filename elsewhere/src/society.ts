// M5 people (PH051–PH060): named agents with needs, motives, inventories, memories and trust.
// Pure and deterministic. Agents decide hourly; positions stay a function of (agent state, minute).
import {hash, give, item, transfer, forecast, SEATS, railcar, PASSENGERS, TOWNSFOLK, EMBERFOLK, ZONES, WORLDS, day, hourOf, type State, type ItemId, type ZoneId} from './sim';

export type P = [number, number];
export type Act = 'sleep' | 'eat' | 'drink' | 'market' | 'work' | 'gather' | 'socialise' | 'ride' | 'watch';
export type What = 'errand' | 'rescue' | 'haul' | 'repair' | 'gift' | 'broken';
export interface Episode {what: What; when: number; where: P; to: string | null; seen: boolean}
export interface Agent {away?: ZoneId | null; cred?: number; needs: {food: number; water: number; rest: number}; inv: Partial<Record<ItemId, number>>; act: Act; prev: Act; since: number; mem: Episode[]; trust: number}

// --- places ------------------------------------------------------------------------------
export const HOMES: P[] = [[-60, 40], [-42, 40], [-2, 40], [52, 40], [70, 40], [-20, 39]];
const WORK: P[] = [[72, -16], [35, 25], [0, 6], [-30, 27], [20, 28], [-138, -116]];
const PLACE: Record<Exclude<Act, 'sleep' | 'work'>, P> = {eat: [9, 30], drink: [6, 31], market: [35, 22], gather: [-80, 70], socialise: [9, 30], ride: [60, -7], watch: [122, 0]}; // watch: just outside East Fields (minX 130)
const EMBER_SPOTS: P[] = [[690, 24], [630, 2], [605, 44], [720, -50], [650, -20], [585, -36]];
export const home = (i: number) => HOMES[i % HOMES.length]!;
export function spot(pid: string, act: Act): P {
  const i = Number(pid.slice(1));
  if (EMBERFOLK.includes(pid)) return EMBER_SPOTS[(i + (act === 'socialise' ? 3 : 0)) % 6]!;
  return act === 'sleep' ? home(i) : act === 'work' ? WORK[i % WORK.length]! : PLACE[act];
}

// --- PH051: every passenger but the player exists somewhere --------------------------------
export function whereabouts(s: State, pid: string): {tier: 'active' | 'remote'; place: string} {
  if (s.stranded[pid]) return {tier: 'active', place: `stranded in ${ZONES[s.stranded[pid]!].name}`};
  if (EMBERFOLK.includes(pid)) return {tier: tier(s, pid), place: 'Emberline, in The Beneath'};
  if (TOWNSFOLK.includes(pid) || s.rescued.includes(pid)) return {tier: tier(s, pid), place: 'Greyhaven'};
  if (s.lost.includes(pid)) return {tier: 'remote', place: 'carried off by a Convergence'};
  return {tier: 'remote', place: 'somewhere along the Meridian line'};
}
export const residents = (s: State) => [...TOWNSFOLK, ...EMBERFOLK, ...s.rescued].filter((p) => p !== s.pid);

// --- PH059: tiers. Active agents are near the player; remote ones resolve needs abstractly ----
export function tier(s: State, pid: string): 'active' | 'remote' {
  const [x, z] = spot(pid, s.agents[pid]?.act ?? 'work'), [px, , pz] = s.pos;
  return (x > 500) === (px > 500) && Math.hypot(x - px, z - pz) < 150 ? 'active' : 'remote';
}

// --- PH052/PH053: agent state and the utility decision ------------------------------------------
const MOTIVE = {risk: /risk|curious|ambitious|adventur|bold|brave|restless|confident/, social: /sociable|affable|cheerful|outspoken|diplomatic|warm|friendly/, work: /ambitious|dedicated|decisive|driven|diligent|authoritative/, alone: /solitary|private|shy|careful|reserved|independent/};
export function motives(pid: string) {
  const p = PASSENGERS.find((x) => x.id === pid)!, t = p.temperament, i = Number(pid.slice(1));
  return {
    social: 0.3 + (MOTIVE.social.test(t) ? 0.4 : 0) + hash(i, 501) * 0.2,
    work: 0.4 + (MOTIVE.work.test(t) ? 0.35 : 0) + hash(i, 502) * 0.2,
    gather: 0.2 + (MOTIVE.alone.test(t) ? 0.35 : 0) + hash(i, 503) * 0.2,
    risk: (MOTIVE.risk.test(t) ? 0.6 : 0.1) + hash(i, 504) * 0.3,
  };
}
export function agent(s: State, pid: string): Agent {
  return s.agents[pid] ??= {needs: {food: 70, water: 70, rest: 70}, inv: {bread: 1}, act: 'work', prev: 'work', since: s.minute, mem: [], trust: 0};
}
const FOOD: ItemId[] = ['bread', 'apple', 'cookedfish', 'berries'];
const SHOP: ItemId[] = ['bread', 'apple', 'berries'];
const has = (a: Agent) => FOOD.find((f) => a.inv[f]);

/** Score every option and take the best. Needs scale urgency; motives make people differ. */
export function decide(s: State, pid: string, a: Agent): Act {
  const h = hourOf(s), m = motives(pid), n = a.needs, dayTime = h >= 7 && h < 19, night = h >= 22 || h < 6;
  // a personal routine: each person leans differently at each hour of their day
  const lean = (k: number) => hash(Number(pid.slice(1)), Math.floor(h), k) * 0.35;
  const mk = EMBERFOLK.includes(pid) ? s.deepMarket : s.market, stocked = SHOP.some((k) => (mk[k]?.stock ?? 0) > 0);
  const hunger = has(a) ? 0 : (100 - n.food) / 100 * 1.3;
  // PH066: in the evening people read the board. The bold ride the Midnight Service toward a
  // promising world; the curious watch from the field edge; everyone else stays out of it.
  const late = h >= 22 && h < 24 && !EMBERFOLK.includes(pid), odds = late ? forecast(s).east[0]! : null;
  // odds against an even 1-in-5 spread: a clear favourite on the board is worth the ride
  const prize = odds && odds.world !== 'still' && odds.world !== 'beneath' ? odds.p / 20 : 0;
  const u: Record<Act, number> = {
    ride: late && n.food > 30 && seatsTaken(s) < SEATS - 1 ? m.risk * prize * 1.6 : 0, // one seat kept for the player
    watch: late ? m.risk * 0.6 + m.social * 0.3 : 0,
    sleep: (100 - n.rest) / 100 * 1.4 + (h < 6 ? 1.2 : night ? 0.5 : 0),
    eat: has(a) ? (100 - n.food) / 100 * 1.6 : 0,
    drink: (100 - n.water) / 100 * 1.7,
    market: stocked && dayTime ? hunger + 0.1 : 0,
    work: dayTime ? m.work + lean(1) : 0,
    gather: (dayTime ? m.gather + lean(2) : 0) + (stocked && dayTime ? 0 : hunger),
    socialise: (h >= 17 && h < 23 ? m.social + 0.2 : m.social * 0.3) + lean(3),
  };
  return (Object.keys(u) as Act[]).reduce((b, k) => (u[k] > u[b] ? k : b));
}

/** One hour of life for every resident. Food comes only from the market or the orchard. */
export function hourAgents(s: State): {eaten: number; bought: number; picked: number} {
  const r = {eaten: 0, bought: 0, picked: 0};
  for (const pid of residents(s)) {
    const a = agent(s, pid);
    if (a.away) { if (hourOf(s) >= 7 && hourOf(s) < 8) comeHome(s, a); continue; }
    if (a.act === 'ride' && hourOf(s) < 1) continue;   // aboard: the Convergence takes them at 00:00
    const act = decide(s, pid, a);
    if (act !== a.act) { a.prev = a.act; a.act = act; a.since = s.minute; }
    a.needs.food = Math.max(0, a.needs.food - 2.5); a.needs.water = Math.max(0, a.needs.water - 4);
    a.needs.rest = Math.min(100, Math.max(0, a.needs.rest + (act === 'sleep' ? 12 : -4)));
    if (act === 'eat') { const f = has(a)!; a.inv[f]!--; if (!a.inv[f]) delete a.inv[f]; a.needs.food = Math.min(100, a.needs.food + (item(f).food ?? 0) * 3); r.eaten++; }
    if (act === 'drink') a.needs.water = 100;
    if (act === 'market') {
      // valley folk shop at Cedar Market; Emberline folk at the deep market (both conserved)
      const deep = EMBERFOLK.includes(pid), mk = deep ? s.deepMarket : s.market;
      const f = SHOP.find((k) => (mk[k]?.stock ?? 0) > 0);
      if (f && transfer(s, deep ? 'etown' : 'town', deep ? 'deep' : 'market', item(f).base, `${pid} buys ${f}`)) { mk[f]!.stock--; a.inv[f] = (a.inv[f] ?? 0) + 1; r.bought++; }
      // PH117: people who trust rumours lay in what they hear will run short
      const g = s.rumour?.good;
      if (g && !deep && (a.cred ?? 0.6) > 0.5 && (a.inv[g] ?? 0) < 2 && (mk[g]?.stock ?? 0) > 0 && transfer(s, 'town', 'market', item(g).base, `${pid} hoards ${g}`)) { mk[g]!.stock--; a.inv[g] = (a.inv[g] ?? 0) + 1; }
      // goods brought back from another world go on sale (PH067: travellers move supply)
      for (const k of Object.keys(a.inv) as ItemId[]) if (!FOOD.includes(k) && k !== s.rumour?.good && k !== 'water' && mk[k] && transfer(s, deep ? 'deep' : 'market', deep ? 'etown' : 'town', Math.round(item(k).base * 0.5), `${pid} sells ${k}`)) { mk[k]!.stock += a.inv[k]!; delete a.inv[k]; }
    }
    // the orchard in the valley, cave fungus (sold as berries) in Emberline
    if (act === 'gather' && hash(s.seed, Math.floor(s.minute / 60), Number(pid.slice(1)), 505) < 0.6) {
      const g: ItemId = EMBERFOLK.includes(pid) ? 'berries' : 'apple'; a.inv[g] = (a.inv[g] ?? 0) + 1; r.picked++;
    }
    // trust drifts slowly back toward neutral
    a.trust = Math.trunc(a.trust * 0.995);
  }
  return r;
}

/** After midnight, everyone who heard the rumour revises how much they trust talk (PH117). */
export function settleRumour(s: State, actual: ItemId) {
  if (!s.rumour) return;
  const right = s.rumour.good === actual;
  for (const pid of residents(s)) { const a = agent(s, pid); a.cred = Math.max(0, Math.min(1, (a.cred ?? 0.6) + (right ? 0.1 : -0.2))); }
  s.rumour = null;
}
/** At midnight, riders are carried with the railcar into East Fields and camp there till morning. */
export function onConverge(s: State) {
  for (const pid of residents(s)) {
    const a = s.agents[pid];
    if (a?.act === 'ride') { a.away = 'east'; a.since = s.minute; }
  }
}
/** Riders walk home on the morning shuttle with what the new world gave them, to sell at market. */
function comeHome(s: State, a: Agent) {
  const r = WORLDS[s.zones[a.away!]].resource;
  if (r) a.inv[r] = (a.inv[r] ?? 0) + 1;
  a.away = null; a.prev = 'ride'; a.act = 'market'; a.since = s.minute;
}
/** PH085: the Midnight Service has a fixed number of seats. */
export const seatsTaken = (s: State) => residents(s).filter((p) => s.agents[p]?.act === 'ride').length;
export const travellers = (s: State) => residents(s).filter((p) => ['ride', 'watch'].includes(s.agents[p]?.act ?? '') || s.agents[p]?.away);

// --- PH056/PH057: memory and trust ---------------------------------------------------------------
const GAIN: Record<What, [number, number]> = {errand: [12, 4], rescue: [25, 8], haul: [0, 3], repair: [10, 6], gift: [8, 2], broken: [-15, -3]};

/** Record something the player did. Only the person it was for, and people close enough to see it, remember. */
export function witness(s: State, what: What, to: string | null) {
  const where: P = [s.pos[0], s.pos[2]], seen: string[] = [];
  for (const pid of residents(s)) {
    const p = npcPos(s, pid), direct = pid === to;
    const sees = what !== 'broken' && !p.inside && Math.hypot(p.p[0] - where[0], p.p[1] - where[1]) < 25;
    if (!direct && !sees) continue;
    const a = agent(s, pid);
    a.mem.push({what, when: s.minute, where, to, seen: !direct});
    if (a.mem.length > 12) a.mem.shift();
    a.trust = Math.max(-100, Math.min(100, a.trust + GAIN[what][direct ? 0 : 1]));
    seen.push(pid);
  }
  return seen;
}
export const trust = (s: State, pid: string) => s.agents[pid]?.trust ?? 0;
export const reputation = (s: State) => {
  const r = residents(s); return Math.round(r.reduce((t, p) => t + trust(s, p), 0) / Math.max(1, r.length));
};
/** Trusted people pay more for errands; distrusted people stop asking. */
export const rewardScale = (s: State, pid: string) => 1 + Math.max(-0.3, trust(s, pid) / 200);
export const willAsk = (s: State, pid: string) => trust(s, pid) > -20;

/** A trusted friend shares food when you are hungry (PH057 "future assistance"). Conserved: from their pack. */
export function share(s: State, pid: string): string {
  const a = agent(s, pid), f = has(a);
  if (trust(s, pid) < 30 || !f || (s.needs.food > 40 && s.needs.water > 40)) return '';
  a.inv[f]!--; if (!a.inv[f]) delete a.inv[f]; give(s, f, 1);
  return `"You look hungry. Have this, after what you've done for us." (+1 ${item(f).name})`;
}

// --- PH058: dialogue from memory ----------------------------------------------------------------
const ago = (s: State, m: number) => {
  const d = day(s) - Math.floor(m / 1440);
  return d === 0 ? (m % 1440 < 720 ? 'this morning' : 'today') : d === 1 ? 'yesterday' : `${d} days ago`;
};
const LINES: Record<What, (e: Episode, s: State) => string> = {
  repair: (e, s) => `I watched you free the jammed points in the yard ${ago(s, e.when)}. The railcar ran on time because of you.`,
  rescue: (e, s) => e.seen ? `I saw you bring someone back from the changed fields ${ago(s, e.when)}. People are talking.` : `You came for me ${ago(s, e.when)}. I won't forget it.`,
  errand: (e, s) => e.seen ? `You're the one who runs errands for folk. Saw you ${ago(s, e.when)}.` : `Those things you brought me ${ago(s, e.when)}: exactly right. Thank you.`,
  haul: (e, s) => `Saw you hauling crates to the shed ${ago(s, e.when)}. Hard graft.`,
  gift: (e, s) => `You helped me out ${ago(s, e.when)}.`,
  broken: (e, s) => e.seen ? 'I heard you let someone down. Promises matter here.' : `You said you'd help me ${ago(s, e.when)}, and you never came. I'll find someone else.`,
};
/** What this person says about the player, from what they actually remember. Null if nothing. */
export function remark(s: State, pid: string): string | null {
  const e = s.agents[pid]?.mem.at(-1);
  return e && s.minute - e.when < 3 * 1440 ? LINES[e.what](e, s) : null;
}
export const doing = (s: State, pid: string) => {
  const act = s.agents[pid]?.act ?? 'work';
  if (s.agents[pid]?.away) return 'camped out in East Fields after riding the Midnight Service';
  return ({sleep: 'turning in', eat: 'having a bite', drink: 'fetching water', market: 'off to the market', work: 'at work', gather: 'picking apples', socialise: 'catching up with folk', ride: 'riding the Midnight Service tonight, the board looks good', watch: 'going to watch the fields change'} as const)[act];
};

// --- the yard points: a rail job that people see you do (PH058 oracle) ---------------------------
export const POINTS = {x: 104, z: -14};
export const pointsFault = (s: State) => day(s) >= 1 && hourOf(s) >= 6 && !s.flags[`fixed:${day(s)}`] && hash(s.seed, day(s), 511) < 0.6;
export const REPAIR_PAY = 300;
export function repairPoints(s: State): string {
  if (!pointsFault(s)) return 'The points are set and greased. Nothing to do.';
  s.flags[`fixed:${day(s)}`] = true;
  transfer(s, 'rail', 'player', REPAIR_PAY, 'points repair');
  const seen = witness(s, 'repair', null).length;
  return `You lever the frozen points free and reset the lamp. The yard foreman pays ₥3.00.${seen ? ` ${seen} ${seen > 1 ? 'people' : 'person'} saw you do it.` : ''}`;
}

/** Errands not done by the second midnight are broken promises. */
export function expireErrands(s: State) {
  for (const e of s.errands.filter((x) => s.minute - (x.at ?? s.minute) >= 2 * 1440)) {
    s.errands = s.errands.filter((x) => x !== e); witness(s, 'broken', e.npc);
  }
}

// --- positions: a pure function of the agent's current activity and the time -----------------------
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function along(path: P[], t: number): P {
  const segs = path.length - 1, k = Math.min(segs - 1, Math.floor(t * segs));
  return lerp(path[k]!, path[k + 1]!, t * segs - k);
}
export function npcPos(s: State, pid: string): {p: P; inside: boolean} {
  const zone = s.stranded[pid], i = Number(pid.slice(1)), m = s.minute;
  if (zone) {
    const r = ZONES[zone];
    return {p: [r.minX + 15 + hash(s.seed, i, 31) * (r.maxX - r.minX - 30), r.minZ + 15 + hash(s.seed, i, 32) * (r.maxZ - r.minZ - 30)], inside: false};
  }
  const wander = (c: P, k = 1): P => [c[0] + Math.sin(m / 40 + i) * 3 * k, c[1] + Math.cos(m / 55 + i) * 3 * k];
  if (!EMBERFOLK.includes(pid) && m < 1035) return {p: along([[-11 + (i % 4) * 4, -8], [0, -3], [0, 1], [0, 14], wander(spot(pid, 'work'))], Math.max(0, (m - 997) / 38)), inside: false};
  const a = s.agents[pid], h = hourOf(s);
  if (a?.away) { const r = ZONES[a.away]; return {p: wander([r.minX + 14 + (i % 4) * 3, (i % 5) * 3 - 6]), inside: false}; }
  if (a?.act === 'ride') { const x = railcar(m).x; return {p: [x - 3 + (i % 4) * 2, -7], inside: false}; }
  const act: Act = a?.act ?? (h >= 7 && h < 19 ? 'work' : 'sleep'), prev = a?.prev ?? act, since = a?.since ?? 0;
  // curious onlookers drift to the edge of East Fields to watch the changed land
  const at = (x: Act): P => (x === 'socialise' && day(s) >= 1 && hash(s.seed, i, day(s)) < 0.25 ? [ZONES.east.minX - 8, (i % 7) * 6 - 18] : spot(pid, x));
  const k = Math.min(1, (m - since) / 25);
  return {p: wander(lerp(at(prev), at(act), k), act === 'sleep' ? 0 : 1), inside: act === 'sleep' && k >= 1};
}
