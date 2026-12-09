// Tier B (GD-08): the four far worlds as permanent regions, reached by road, boat and air when
// tonight's Convergence links them. Pure and deterministic: no rendering, no input.
// Never read sim.ts constants at module top level (sim imports this module).
import * as S from './sim';
import type {ItemId, State, WorldId} from './sim';

export type FarId = 'overgrowth' | 'still' | 'drowned' | 'unwritten';
export const FAR_IDS: FarId[] = ['overgrowth', 'still', 'drowned', 'unwritten'];
type P = {x: number; z: number};
export interface FarDef {
  region: string; hub: string; world: FarId; cx: number; cz: number;
  mode: 'road' | 'boat' | 'air'; vehicle: string; terminal: P; minutes: number; fare: number;
  institution: string; shift: {what: string; pay: number; res: ItemId}; imports: ItemId[]; ground: number;
}
const HALF = 150; // each far region is a 300 m square
export const FAR: Record<FarId, FarDef> = {
  overgrowth: {region: 'R-THORNWALD', hub: 'Thornwald', world: 'overgrowth', cx: -1100, cz: 1200, mode: 'road', vehicle: 'Thornwald carrier',
    terminal: {x: -45, z: 72}, minutes: 70, fare: 450, institution: 'Thornwald Lodge', shift: {what: 'tap resin with a Lodge crew', pay: 520, res: 'resin'}, imports: ['bread', 'stone', 'coat'], ground: 0x2e4a24},
  still: {region: 'R-HIGHCOLD', hub: 'Highcold', world: 'still', cx: -700, cz: 1200, mode: 'air', vehicle: 'airship Kestrel',
    terminal: {x: 58, z: 72}, minutes: 50, fare: 900, institution: 'Highcold Refuge', shift: {what: 'recover thermal cells on a rope team', pay: 760, res: 'thermal'}, imports: ['wood', 'bread', 'apple'], ground: 0xe8eef3},
  drowned: {region: 'R-SALTMERE', hub: 'Saltmere', world: 'drowned', cx: -300, cz: 1200, mode: 'boat', vehicle: 'Saltmere ferry',
    terminal: {x: -104, z: -32}, minutes: 80, fare: 380, institution: 'Saltmere Exchange', shift: {what: 'sort salvage on the Exchange quay', pay: 460, res: 'salvage'}, imports: ['wood', 'apple', 'bandage'], ground: 0x585a48},
  unwritten: {region: 'R-LATTICE', hub: 'the Lattice', world: 'unwritten', cx: 100, cz: 1200, mode: 'air', vehicle: 'airship Merlin',
    terminal: {x: 74, z: 72}, minutes: 55, fare: 950, institution: 'Lattice Archive', shift: {what: 'survey the humming blocks for the Archive', pay: 820, res: 'lattice'}, imports: ['bread', 'apple', 'oil'], ground: 0x8e908c},
};
/** Departures from either end (06:30 … 21:00), never across the midnight lock. */
export const DEPARTURES = [390, 570, 750, 930, 1110, 1260];
export const GUARANTEE = 3; // a far world links at least every third night (no permanent stranding, QG-04)
export const FOLK_PER_WORLD = 100; // 200 Tier A people + 4 × 100 = the canonical 600 (GD-08)

export interface FarState {
  last: Record<FarId, number>; forced: FarId[];
  voyage: {w: FarId; home: boolean; arrive: number} | null;
  settled: Record<string, FarId>; reunited: string[];
  mk: Record<FarId, Partial<Record<ItemId, number>>>;   // stock of what each hub sells
  research: Record<string, number>; known: string[];
  built: {w: FarId; at: number}[];
  shifts: number;
}
export function newFar(): FarState {
  const mk = {} as FarState['mk'];
  for (const w of FAR_IDS) mk[w] = {[S.WORLDS[w].resource!]: 8, rations: 4, water: 10, bread: 2};
  return {last: {overgrowth: 0, still: 0, drowned: 0, unwritten: 0}, forced: [], voyage: null, settled: {}, reunited: [], mk, research: {}, known: [], built: [], shifts: 0};
}
/** Old saves and new games: make sure the Tier B fields exist. */
export function ensure(s: State) {
  s.far ??= newFar();
  s.accounts.far ??= 400000;
}

// --- geography --------------------------------------------------------------------------------
export function farAt(x: number, z: number): FarId | null {
  if (z < 1000) return null;
  for (const w of FAR_IDS) { const d = FAR[w]; if (Math.abs(x - d.cx) <= HALF + 20 && Math.abs(z - d.cz) <= HALF + 20) return w; }
  return null;
}
export const clampFar = (w: FarId, x: number, z: number): [number, number] =>
  [Math.max(FAR[w].cx - HALF + 4, Math.min(FAR[w].cx + HALF - 4, x)), Math.max(FAR[w].cz - HALF + 4, Math.min(FAR[w].cz + HALF - 4, z))];
const wave = (x: number, z: number, a: number, f: number) => a * Math.sin(x * f + 1.3) * Math.cos(z * f * 0.8 + 0.4);
/** Terrain of a far region in local metres; the hub (radius 40) is level enough to build on. */
export function farHeight(w: FarId, x: number, z: number) {
  const d = FAR[w], lx = x - d.cx, lz = z - d.cz, r = Math.hypot(lx, lz), flat = Math.min(1, Math.max(0, (r - 35) / 30));
  const rim = Math.max(0, Math.max(Math.abs(lx), Math.abs(lz)) - HALF + 25) ** 2 * 0.06;
  if (w === 'overgrowth') return (wave(x, z, 3, 0.03) + wave(z, x, 1.2, 0.09)) * flat + rim;
  if (w === 'still') return (wave(x, z, 6, 0.022) + r * 0.03) * flat + rim;
  if (w === 'drowned') return 0.6 - (wave(x, z, 2.2, 0.04) < -0.6 ? 0 : 1.9) * flat + rim; // shallows with islands
  return (Math.round(wave(x, z, 4, 0.02)) * 0.8) * flat + rim; // the Lattice: stepped terraces
}
export const FAR_WATER = 0; // the Drowned sea level

// --- links and voyages --------------------------------------------------------------------------
export const linked = (s: State, w: FarId) => s.zones.east === w || s.zones.north === w || s.far.forced.includes(w);
export const BOARDING = 5; // vehicles wait five minutes at the stop
export const nextDeparture = (minute: number) => {
  const m = minute % 1440, t = DEPARTURES.find((d) => d >= m - BOARDING);
  return t === undefined ? null : minute - m + t;
};
/** Board a vehicle at the valley terminal (home = false) or at the far hub (home = true). */
export function board(s: State, w: FarId, home: boolean): string {
  const d = FAR[w];
  if (s.far.voyage) return 'You are already under way.';
  if (!linked(s, w)) return `No ${d.vehicle} tonight: ${S.WORLDS[w].name} is not linked to the valley. It links when a field becomes it, and at least every ${GUARANTEE} nights.`;
  const dep = nextDeparture(s.minute);
  if (dep === null || dep - s.minute > 0.5) return dep === null ? `The last ${d.vehicle} has gone. First departure 06:30.` : `The ${d.vehicle} leaves at ${S.clock(dep).slice(-5)}. Press Z to wait for it.`;
  if (!S.transfer(s, 'player', 'far', d.fare, `${d.mode} fare ${w}`)) return `The fare is ${S.money(d.fare)}. You can't afford it.`;
  s.far.voyage = {w, home, arrive: s.minute + d.minutes};
  return `${S.money(d.fare)} paid. The ${d.vehicle} ${({road: 'rolls out along the old road', boat: 'casts off into the river mist', air: 'lifts off the mast'})[d.mode]}. Arrival in ${d.minutes} minutes.`;
}
/** Pilots who bring a vehicle in early and clean get a share of the fare back (the crew's tip, not a profit). */
export const PILOT_SHARE = 0.25, PILOT_EARLY = 3, PILOT_KNOCKS = 1;
export function pilotBonus(s: State, w: FarId, knocks: number, early: number): string {
  const d = FAR[w], mins = Math.round(early);
  if (early < PILOT_EARLY) return `You bring the ${d.vehicle} in on time.`;
  if (knocks > PILOT_KNOCKS) return `You bring the ${d.vehicle} in ${mins} minutes early, but with ${knocks} knocks. The crew keeps the fare.`;
  const amt = Math.round(d.fare * PILOT_SHARE / 5) * 5;
  if (!S.transfer(s, 'far', 'player', amt, `pilot share ${w}`)) return `A clean run, ${mins} minutes early.`;
  return `A clean run, ${mins} minutes early. The crew splits the fare with you: +${S.money(amt)}.`;
}
export const hubSpawn = (w: FarId): [number, number] => [FAR[w].cx + 6, FAR[w].cz + 52];
/** Advance a voyage; returns where to put the player on arrival, or null. */
export function voyageTick(s: State): {x: number; z: number; msg: string} | null {
  const v = s.far.voyage;
  if (!v || s.minute < v.arrive) return null;
  s.far.voyage = null;
  const d = FAR[v.w];
  if (v.home) return {x: d.terminal.x + 2, z: d.terminal.z + 2, msg: `The ${d.vehicle} sets you down in Greyhaven.`};
  if (!s.visited.includes(v.w)) s.visited.push(v.w);
  const [x, z] = hubSpawn(v.w);
  return {x, z, msg: `You arrive in ${d.hub}, ${S.WORLDS[v.w].place}. The ${d.vehicle} returns at the next departure.`};
}

/** Midnight hook, run inside the atomic commit. prevZones are the fields' worlds before tonight's roll. */
export function onConverge(s: State, index: number, prevZones: State['zones'], lostZones: Record<string, keyof State['zones']>) {
  // the newly lost settle in whichever far world their field became (GD-04: scattered across all six)
  for (const [pid, z] of Object.entries(lostZones)) { const w = prevZones[z] as WorldId; if ((FAR_IDS as string[]).includes(w)) s.far.settled[pid] = w as FarId; }
  s.far.forced = [];
  for (const w of FAR_IDS) {
    if (s.zones.east === w || s.zones.north === w) s.far.last[w] = index;
    else if (index - s.far.last[w] >= GUARANTEE) { s.far.forced.push(w); s.far.last[w] = index; }
  }
  for (const w of FAR_IDS) { const m = s.far.mk[w], r = S.WORLDS[w].resource!; m[r] = Math.min(12, (m[r] ?? 0) + 4); m.rations = Math.min(6, (m.rations ?? 0) + 2); m.water = 10; }
}

// --- people: 100 residents per far world, on authored routines ----------------------------------
const FIRST = ['Ash', 'Bryn', 'Cael', 'Dara', 'Eli', 'Fen', 'Gale', 'Hale', 'Ines', 'Jory', 'Kit', 'Lark', 'Mara', 'Nell', 'Oren', 'Pell', 'Quin', 'Rhea', 'Sol', 'Tamsin', 'Uma', 'Vale', 'Wren', 'Yara'];
const LAST: Record<FarId, string[]> = {
  overgrowth: ['Thorne', 'Mossgrave', 'Ashlock', 'Fernley', 'Rootham'], still: ['Frost', 'Hallow', 'Whitcombe', 'Ridley', 'Coldby'],
  drowned: ['Tidewell', 'Marsh', 'Saltash', 'Brackwater', 'Keel'], unwritten: ['Vector', 'Sable', 'Index', 'Null', 'Grid'],
};
const JOBS: Record<FarId, string[]> = {
  overgrowth: ['resin tapper', 'ranger', 'woodwright', 'forager', 'Lodge cook'], still: ['rope guide', 'cell rigger', 'hut warden', 'snow cutter', 'refuge medic'],
  drowned: ['diver', 'ferryhand', 'quay sorter', 'net mender', 'exchange clerk'], unwritten: ['surveyor', 'archivist', 'pylon tender', 'signal reader', 'glasscutter'],
};
export interface Folk {id: string; w: FarId; name: string; job: string; i: number}
const folkCache = new Map<FarId, Folk[]>();
export function folk(w: FarId): Folk[] {
  const k = FAR_IDS.indexOf(w), hit = folkCache.get(w);
  if (hit) return hit;
  const list = Array.from({length: FOLK_PER_WORLD}, (_, i) => ({
    id: `F${k}${String(i).padStart(2, '0')}`, w, i, job: JOBS[w][i % 5]!,
    name: `${FIRST[(i * 7 + k * 5) % FIRST.length]} ${LAST[w][Math.floor(S.hash(k, i, 3) * 5)]}`,
  }));
  folkCache.set(w, list); return list;
}
export const farFolkCount = () => FAR_IDS.length * FOLK_PER_WORLD;
const ring = (w: FarId, i: number, r: number, salt: number): [number, number] => {
  const a = S.hash(FAR_IDS.indexOf(w), i, salt) * Math.PI * 2;
  return [FAR[w].cx + Math.cos(a) * r, FAR[w].cz + Math.sin(a) * r];
};
const HOUSES = 10;
/** Home door, workplace and square for resident i: a pure function of (world, i, minute). */
export function folkPos(w: FarId, i: number, minute: number): {p: [number, number]; inside: boolean} {
  const h = (minute % 1440) / 60, house = i % HOUSES, a = house / HOUSES * Math.PI * 2;
  const home: [number, number] = [FAR[w].cx + Math.cos(a) * 30, FAR[w].cz + Math.sin(a) * 30];
  const work = ring(w, i, 45 + S.hash(i, 5) * 60, 9), square = ring(w, i, 6 + S.hash(i, 6) * 10, 11);
  const shift = S.hash(FAR_IDS.indexOf(w), i, 2) * 2; // not everyone keeps the same hours
  const lerp = (p: [number, number], q: [number, number], t: number): [number, number] => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const leg = (from: number, t0: number) => Math.min(1, Math.max(0, (h - t0 - shift) / 0.5 + from));
  if (h < 7 + shift || h >= 22 + shift / 2) return {p: home, inside: true};
  if (h < 7.5 + shift) return {p: lerp(home, work, leg(0, 7)), inside: false};
  if (h < 17 + shift) return {p: work, inside: false};
  if (h < 17.5 + shift) return {p: lerp(work, square, leg(0, 17)), inside: false};
  if (h < 21.5) return {p: square, inside: false};
  return {p: lerp(square, home, Math.min(1, (h - 21.5) / 0.5)), inside: false};
}
export function folkLine(s: State, f: Folk): string {
  const settled = Object.entries(s.far.settled).filter(([pid, w]) => w === f.w && !s.far.reunited.includes(pid));
  if (settled.length && S.hash(f.i, S.day(s), 4) < 0.6) {
    const p = S.PASSENGERS.find((q) => q.id === settled[0]![0])!;
    return `"A newcomer called ${p.name} turned up after a Convergence. They're working at the ${FAR[f.w].institution} now."`;
  }
  const lines: Record<FarId, string[]> = {
    overgrowth: ['"The trees here remember being somewhere else. So do we."', '"Resin buys bread. Bread is what we lack."', '"Stay on the paths after dark. The paths move less."'],
    still: ['"Cold is honest. It tells you exactly how long you have."', '"Wood is worth more than glass up here."', '"The Kestrel never misses a linked day."'],
    drowned: ['"Everything we own was found under water."', '"Fresh apples? Name your price."', '"The Exchange keeps the only honest scales on the sea."'],
    unwritten: ['"The blocks hum louder before a Convergence."', '"We write everything down. Nothing writes itself here."', '"Bread from a real oven. You have no idea."'],
  };
  return `"${f.name}, ${f.job}." ${lines[f.w][(f.i + S.day(s)) % 3]}`;
}
/** Where a settled passenger can be found: at their world's institution. */
export const settledPos = (w: FarId, k: number): [number, number] => [FAR[w].cx - 18 + (k % 4) * 2, FAR[w].cz - 12 + Math.floor(k / 4) * 2];
export const REUNION_BOUNTY = 1500;
/** Find a settled passenger: a reunion reveals how they adapted; the Crossing Office pays for each one registered. */
export function reunite(s: State, pid: string): string {
  const w = s.far.settled[pid];
  if (!w || s.far.reunited.includes(pid)) return '';
  s.far.reunited.push(pid);
  const p = S.PASSENGERS.find((q) => q.id === pid)!, paid = S.transfer(s, 'town', 'player', REUNION_BOUNTY, `reunion ${pid}`);
  S.chronicle(s, `${p.name}, lost to ${S.WORLDS[w].name}, was found working at the ${FAR[w].institution}.`);
  return `${p.name} (${p.occupation}) is alive and has made a life at the ${FAR[w].institution}. They give you news for the Crossing Office registry${paid ? ` (${S.money(REUNION_BOUNTY)} registry bounty)` : ''}.`;
}

// --- hub markets: each world sells its own goods cheaply and pays well for valley imports --------
export const farBuyPrice = (s: State, w: FarId, id: ItemId) => Math.round(S.item(id).base * (id === S.WORLDS[w].resource ? 0.6 : 1.3) / 5) * 5;
export const farSellPrice = (s: State, w: FarId, id: ItemId) => {
  const imp = FAR[w].imports.includes(id), own = id === S.WORLDS[w].resource;
  return Math.max(5, Math.round(S.item(id).base * (own ? 0.4 : imp ? 1.9 : 0.8) / 5) * 5);
};
export function farBuy(s: State, w: FarId, id: ItemId): string {
  const m = s.far.mk[w];
  if (!m[id]) return `${FAR[w].hub} has no ${S.item(id).name} left.`;
  const p = farBuyPrice(s, w, id);
  if (!S.transfer(s, 'player', 'far', p, `far buy ${id}`)) return `You can't afford ${S.item(id).name} (${S.money(p)}).`;
  m[id]!--; S.give(s, id, 1);
  return `Bought ${S.item(id).name} for ${S.money(p)}.`;
}
export function farSell(s: State, w: FarId, id: ItemId): string {
  if (!s.inv[id] || S.item(id).unsellable) return `${FAR[w].hub} won't buy that.`;
  const p = farSellPrice(s, w, id);
  if (!S.transfer(s, 'far', 'player', p, `far sell ${id}`)) return 'The hub has no money left today.';
  S.give(s, id, -1); s.traded++;
  return `Sold ${S.item(id).name} for ${S.money(p)}${FAR[w].imports.includes(id) ? ': valley goods are scarce here' : ''}.`;
}

// --- institutions: a paid shift at each hub, and research at the Crossing Office ----------------
export const SHIFT_MIN = 120;
export function farShift(s: State, w: FarId): string {
  const k = `shift:${w}:${S.day(s)}`;
  if (s.flags[k]) return `The ${FAR[w].institution} has no more shifts for you today.`;
  const h = (s.minute % 1440) / 60;
  if (h < 7 || h > 18) return `The ${FAR[w].institution} only takes on hands from 07:00 to 18:00.`;
  if (!S.transfer(s, 'far', 'player', FAR[w].shift.pay, `shift ${w}`)) return 'No wages today.';
  s.flags[k] = true; s.far.shifts++; S.give(s, FAR[w].shift.res, 1);
  return `You ${FAR[w].shift.what} for two hours: ${S.money(FAR[w].shift.pay)} and 1 ${S.item(FAR[w].shift.res).name}.`;
}
export interface Research {id: string; name: string; needs: Partial<Record<ItemId, number>>; unlocks: ItemId; why: string}
export const RESEARCH: Research[] = [
  {id: 'resin', name: 'Resin chemistry', needs: {resin: 3}, unlocks: 'resintorch', why: 'A resin torch: burns hot and long, warming you anywhere.'},
  {id: 'cells', name: 'Cell rewiring', needs: {thermal: 2, ember: 1}, unlocks: 'thermalpack', why: 'A thermal pack: a body warmer that beats the Still\'s cold.'},
  {id: 'brine', name: 'Brine curing', needs: {salvage: 2}, unlocks: 'curedfish', why: 'Cure trout in Drowned brine: food that never spoils.'},
  {id: 'optics', name: 'Lattice optics', needs: {lattice: 2}, unlocks: 'lens', why: 'A lattice lens: read the true Convergence odds on any board.'},
];
/** Hand samples to the Crossing Office desk. Research completes when all samples are in. */
export function contribute(s: State, id: string): string {
  const r = RESEARCH.find((x) => x.id === id)!;
  if (s.far.known.includes(r.unlocks)) return `${r.name} is already done.`;
  const need = Object.entries(r.needs).find(([k, n]) => (s.inv[k as ItemId] ?? 0) < n!);
  if (need) return `${r.name} needs ${Object.entries(r.needs).map(([k, n]) => `${n} ${S.item(k as ItemId).name}`).join(' and ')}.`;
  for (const [k, n] of Object.entries(r.needs)) S.give(s, k as ItemId, -n!);
  s.far.known.push(r.unlocks);
  S.chronicle(s, `The Crossing Office completed ${r.name}.`);
  return `${r.name} complete. New recipe at the workbench: ${S.item(r.unlocks).name}. ${r.why}`;
}

/** Every institution keeps a fire: free warmth and a chance to dry out, half an hour at a time. */
export function fireside(s: State, w: FarId): string {
  s.needs.warmth = Math.min(100, s.needs.warmth + 60); s.wet = 0;
  return `You thaw out by the fire at the ${FAR[w].institution}. Warm and dry.`;
}

// --- construction: a waystation at a far hub (shelter, bed and a link-proof stash) --------------
export const WAYSTATION: Partial<Record<ItemId, number>> = {wood: 6, stone: 4};
export const built = (s: State, w: FarId) => s.far.built.some((b) => b.w === w);
export function build(s: State, w: FarId): string {
  if (built(s, w)) return `You already have a waystation in ${FAR[w].hub}.`;
  if (Object.entries(WAYSTATION).some(([k, n]) => (s.inv[k as ItemId] ?? 0) < n!)) return 'A waystation needs 6 Firewood and 4 Quarry stone, carried from the valley.';
  for (const [k, n] of Object.entries(WAYSTATION)) S.give(s, k as ItemId, -n!);
  s.far.built.push({w, at: s.minute});
  S.chronicle(s, `You raised a waystation in ${FAR[w].hub}.`);
  return `You raise a waystation in ${FAR[w].hub}: a roof, a bunk and a place that is yours on this side.`;
}
