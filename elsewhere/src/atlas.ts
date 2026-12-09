// M7 Tier A atlas and travel (PH071, PH072, PH077, PH079, PH081, PH085, PH088).
// Landmarks, districts and a time-aware route planner over foot, rail, lift and tunnel links.
// Pure and deterministic: the planner reads the timetable and tonight's gateways from state.
import {nextDeparture, nextShuttle, LEG_MIN, WLEG, day, type State, type ZoneId} from './sim';
import {edges} from './realm';

export type Node = 'station' | 'westPlatform' | 'market' | 'lodging' | 'pump' | 'yard' | 'points' | 'orchard' | 'woods' | 'quarry' | 'river'
  | 'halt' | 'eastFields' | 'northHollow' | 'tunnelMouth' | 'emberStation' | 'deepMarket' | 'emberLift' | 'serviceEnd';

// PH071: landmarks with positions; PH072: three functional districts plus the countryside
export const LANDMARKS: Record<Node, {name: string; x: number; z: number; district: string}> = {
  station:      {name: 'Greyhaven Central',     x: 0,    z: 4,    district: 'Station quarter'},
  westPlatform: {name: 'West Cut platform',     x: -80, z: -6, district: 'Station quarter'},
  market:       {name: 'Cedar Market',          x: 35,   z: 18,   district: 'Market street'},
  lodging:      {name: 'Rowan Lodging',         x: -20,  z: 40,   district: 'Market street'},
  pump:         {name: 'Town pump',             x: 6,    z: 32,   district: 'Market street'},
  yard:         {name: 'Freight yard',          x: 70,   z: -20,  district: 'Freight yard'},
  points:       {name: 'Yard points',           x: 104,  z: -14,  district: 'Freight yard'},
  orchard:      {name: 'Hillside Orchard',      x: -78,  z: 70,   district: 'Countryside'},
  woods:        {name: 'South woods',           x: -20,  z: 160,  district: 'Countryside'},
  quarry:       {name: 'North Quarry',          x: -150, z: -150, district: 'Countryside'},
  river:        {name: 'River ford',            x: -112, z: 0,    district: 'Countryside'},
  halt:         {name: 'East Fields Halt',      x: 176,  z: -6,   district: 'East Fields'},
  eastFields:   {name: 'East Fields',           x: 176,  z: 30,   district: 'East Fields'},
  northHollow:  {name: 'North Hollow',          x: 0,    z: -176, district: 'North Hollow'},
  tunnelMouth:  {name: 'Service tunnel (valley end)', x: -209, z: 6, district: 'Countryside'},
  emberStation: {name: 'Emberline station',     x: 640,  z: -6,   district: 'Emberline'},
  deepMarket:   {name: 'Deep Quarry Market',    x: 690,  z: 18,   district: 'Emberline'},
  emberLift:    {name: 'Vertical Freight Lift', x: 745,  z: 62,   district: 'Emberline'},
  serviceEnd:   {name: 'Service tunnel (Emberline end)', x: 563, z: 40, district: 'Emberline'},
};

export type Mode = 'foot' | 'railcar' | 'shuttle' | 'lift' | 'service';
interface Link {a: Node; b: Node; mode: Mode}
const FOOT: [Node, Node][] = [
  ['station', 'westPlatform'], ['station', 'market'], ['station', 'pump'], ['station', 'yard'], ['market', 'pump'], ['pump', 'lodging'],
  ['market', 'yard'], ['yard', 'points'], ['points', 'halt'], ['halt', 'eastFields'], ['lodging', 'orchard'], ['orchard', 'woods'],
  ['orchard', 'river'], ['westPlatform', 'river'], ['river', 'quarry'], ['river', 'tunnelMouth'], ['station', 'northHollow'], ['quarry', 'northHollow'],
  ['emberStation', 'deepMarket'], ['deepMarket', 'emberLift'], ['emberStation', 'serviceEnd'],
];
const LINKS: Link[] = [
  ...FOOT.map(([a, b]) => ({a, b, mode: 'foot' as const})),
  {a: 'station', b: 'halt', mode: 'railcar'}, {a: 'westPlatform', b: 'emberStation', mode: 'shuttle'},
  {a: 'tunnelMouth', b: 'serviceEnd', mode: 'service'},
  {a: 'eastFields', b: 'emberLift', mode: 'lift'}, {a: 'northHollow', b: 'emberLift', mode: 'lift'},
];

const WALK_MPS = 4.3, GAME_MIN_PER_M = 0.2 / WALK_MPS;   // canon pace: 12 game min per real min
const dist = (a: Node, b: Node) => Math.hypot(LANDMARKS[a].x - LANDMARKS[b].x, LANDMARKS[a].z - LANDMARKS[b].z);
/** Foot paths wind: 1.3× the straight line. */
export const walkMin = (a: Node, b: Node) => Math.ceil(dist(a, b) * 1.3 * GAME_MIN_PER_M);

/** PH071: every landmark can reach every other on foot or by fixed links (ignoring tonight's gates). */
export function connected(): boolean {
  const seen = new Set<Node>(['station']), q: Node[] = ['station'];
  while (q.length) { const n = q.pop()!; for (const l of LINKS) for (const [x, y] of [[l.a, l.b], [l.b, l.a]] as const) if (x === n && !seen.has(y)) { seen.add(y); q.push(y); } }
  return seen.size === Object.keys(LANDMARKS).length;
}

// --- PH081/PH088: earliest-arrival planner over a timetabled network ---------------------------
export interface Step {mode: Mode; from: Node; to: Node; depart: number; arrive: number}
/** When can you leave `from` along this link at or after `t`, and when do you arrive? Null if closed. */
function traverse(s: State, l: Link, from: Node, t: number): {depart: number; arrive: number} | null {
  const to = from === l.a ? l.b : l.a, open = edges(s);
  if (l.mode === 'foot') return {depart: t, arrive: t + walkMin(from, to)};
  if (l.mode === 'service') return {depart: t, arrive: t + 360};
  if (l.mode === 'lift') {
    const z: ZoneId = (from === 'eastFields' || to === 'eastFields') ? 'east' : 'north';
    return open[z === 'east' ? 'G-LIFT-EAST' : 'G-LIFT-NORTH'] && day(s) === Math.floor(t / 1440) ? {depart: t, arrive: t + 5} : null;
  }
  if (l.mode === 'railcar') {
    const stop = from === 'station' ? 'G' : 'E';
    const [dep] = nextDeparture(t, stop), base = Math.floor(t / 1440) * 1440;
    const at = base + dep + (dep < t % 1440 ? 1440 : 0);
    return {depart: at, arrive: at + LEG_MIN};
  }
  // the West Cut shuttle runs only while the tunnel holds
  if (!open['G-WESTCUT']) return null;
  const stop = from === 'westPlatform' ? 'W' : 'B', dep = nextShuttle(t, stop), base = Math.floor(t / 1440) * 1440;
  const at = base + dep + (dep < t % 1440 ? 1440 : 0);
  if (Math.floor(at / 1440) !== day(s)) return null;        // tomorrow's tunnel is not known yet
  return {depart: at, arrive: at + WLEG};
}

/** The fastest itinerary from one landmark to another, leaving at `t` (game minutes). */
export function plan(s: State, from: Node, to: Node, t = s.minute): Step[] | null {
  const best = new Map<Node, number>([[from, t]]), prev = new Map<Node, Step>(), open: Node[] = [from];
  while (open.length) {
    open.sort((a, b) => best.get(a)! - best.get(b)!);
    const n = open.shift()!;
    if (n === to) break;
    for (const l of LINKS) {
      if (l.a !== n && l.b !== n) continue;
      const nxt = l.a === n ? l.b : l.a, r = traverse(s, l, n, best.get(n)!);
      if (!r || r.arrive >= (best.get(nxt) ?? Infinity)) continue;
      best.set(nxt, r.arrive); prev.set(nxt, {mode: l.mode, from: n, to: nxt, ...r});
      if (!open.includes(nxt)) open.push(nxt);
    }
  }
  if (!best.has(to)) return null;
  const out: Step[] = [];
  for (let n: Node = to; n !== from; n = prev.get(n)!.from) out.unshift(prev.get(n)!);
  return out;
}
const hhmm = (m: number) => `${String(Math.floor((m % 1440) / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
const VERB: Record<Mode, string> = {foot: 'Walk to', railcar: 'Railcar to', shuttle: 'West Cut shuttle to', lift: 'Freight lift to', service: 'Walk the service tunnel to'};
/** Plain-language itinerary, merging consecutive walks. */
export function describe(steps: Step[]): string[] {
  const out: Step[] = [];
  for (const st of steps) { const last = out.at(-1); if (last && last.mode === 'foot' && st.mode === 'foot') { last.to = st.to; last.arrive = st.arrive; } else out.push({...st}); }
  return out.map((st) => `${st.mode === 'foot' ? '' : `${hhmm(st.depart)} `}${VERB[st.mode]} ${LANDMARKS[st.to].name} (arrive ${hhmm(st.arrive)})`);
}
/** The landmark nearest a point, for planning from where the player stands. */
export function nearest(x: number, z: number): Node {
  return (Object.keys(LANDMARKS) as Node[]).reduce((b, n) => (Math.hypot(LANDMARKS[n].x - x, LANDMARKS[n].z - z) < Math.hypot(LANDMARKS[b].x - x, LANDMARKS[b].z - z) ? n : b));
}

// --- PH079: buildings wear; the occupied ones are kept up ------------------------------------------
export const BUILDINGS = {station: true, market: true, lodging: true, houses: true, shed: true, halt: false, meridianOffice: false} as const;
export type Building = keyof typeof BUILDINGS;
/** Daily upkeep at the Convergence: everything weathers, occupied buildings are repaired by their users. */
export function weather(s: State) {
  for (const b of Object.keys(BUILDINGS) as Building[]) {
    const c = s.wear[b] ?? 100, kept = BUILDINGS[b];
    s.wear[b] = Math.max(0, Math.min(100, c - 0.6 + (kept ? Math.min(0.6, (100 - c) * 0.2 + 0.4) : 0)));
  }
}
export const condition = (s: State, b: Building) => s.wear[b] ?? 100;
