// Authoritative, deterministic simulation. No rendering here: state in, state out.
import roster from './passengers_80.json';

export interface Passenger {
  id: string; name: string; age: number; occupation: string; temperament: string;
  immediateGoal: string; carriedItem: string; relationships: string[];
}
export const PASSENGERS: Passenger[] = roster.passengers;

export const ITEMS = {
  apple:   {name: 'Orchard apple', base: 60, food: 12, water: 3},
  berries: {name: 'Fold berries', base: 70, food: 8, water: 5},
  bread:   {name: 'Cedar loaf', base: 220, food: 35},
  water:   {name: 'Water flask', base: 90, water: 35, unsellable: true},
  wood:    {name: 'Firewood', base: 80, heat: 25},
  stone:   {name: 'Quarry stone', base: 110},
  coat:    {name: 'Wool coat', base: 2400, wear: true},
  resin:   {name: 'Overgrowth resin', base: 900},
  thermal: {name: 'Thermal cell', base: 1400, heat: 50},
  salvage: {name: 'Drowned salvage', base: 700},
  lattice: {name: 'Lattice glass', base: 1600},
  ember:   {name: 'Ember ore', base: 1100},
} as const;
export type ItemId = keyof typeof ITEMS;
type ItemDef = {name: string; base: number; food?: number; water?: number; heat?: number; wear?: boolean; unsellable?: boolean};
export const item = (id: ItemId): ItemDef => ITEMS[id];

export const WORLDS = {
  familiar:   {name: 'The Familiar',   place: 'Greyhaven Valley',       temp: 0,   resource: null},
  overgrowth: {name: 'The Overgrowth', place: 'old-growth forest',      temp: 3,   resource: 'resin'},
  still:      {name: 'The Still',      place: 'alpine snowfield',       temp: -20, resource: 'thermal'},
  drowned:    {name: 'The Drowned',    place: 'flooded shallows',       temp: -3,  resource: 'salvage'},
  unwritten:  {name: 'The Unwritten',  place: 'humming concrete lattice', temp: 1, resource: 'lattice'},
  beneath:    {name: 'The Beneath',    place: 'ember-lit cavern',       temp: 16,  resource: 'ember'},
} as const satisfies Record<string, {name: string; place: string; temp: number; resource: ItemId | null}>;
export type WorldId = keyof typeof WORLDS;
export const OTHER_WORLDS = (Object.keys(WORLDS) as WorldId[]).filter((w) => w !== 'familiar');

export const ZONES = {
  east:  {name: 'East Fields',  minX: 130, maxX: 222, minZ: -60, maxZ: 60},
  north: {name: 'North Hollow', minX: -60, maxX: 60, minZ: -222, maxZ: -130},
} as const;
export type ZoneId = keyof typeof ZONES;

type Account = 'player' | 'market' | 'rail' | 'town';
export interface Tx {t: number; from: Account; to: Account; amt: number; memo: string}

export interface State {
  v: 1; seed: number; minute: number;
  pid: string; pos: [number, number, number]; yaw: number;
  needs: {food: number; water: number; warmth: number; rest: number; strain: number};
  ill: number; wearing: boolean; carrying: boolean;
  inv: Partial<Record<ItemId, number>>;
  accounts: Record<Account, number>;
  market: Partial<Record<ItemId, {stock: number; target: number}>>;
  zones: Record<ZoneId, WorldId>; history: string[];
  cooldowns: Record<string, number>;
  ledger: Tx[];
  stranded: Record<string, ZoneId>; rescued: string[]; lost: string[];
  crossed: ZoneId | null; // zone the player rode through the last Convergence: double yield there
}

// --- deterministic hashing --------------------------------------------------
export const hash = (...n: number[]) => {
  let h = 2166136261;
  for (const v of n) { h ^= v | 0; h = Math.imul(h, 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); }
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
const strHash = (s: string) => [...s].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261) | 0;

// --- clock -----------------------------------------------------------------
export const START_MINUTE = 16 * 60 + 37;
export const GAME_MIN_PER_REAL_SEC = 12 / 60; // canon: 12 game minutes per real minute
export const day = (s: State) => Math.floor(s.minute / 1440);
export const hourOf = (s: State) => (s.minute % 1440) / 60;
export const clock = (m: number) => {
  const d = m % 1440;
  return `Day ${Math.floor(m / 1440) + 1} · ${String(Math.floor(d / 60)).padStart(2, '0')}:${String(Math.floor(d % 60)).padStart(2, '0')}`;
};
export const raining = (seed: number, minute: number) => hash(seed, Math.floor(minute / 180), 7) < 0.25;

// --- creation --------------------------------------------------------------
export function newGame(seed: number, pid: string): State {
  const p = PASSENGERS.find((x) => x.id === pid)!;
  const market: State['market'] = {};
  const stocks: [ItemId, number, number][] = [
    ['apple', 30, 40], ['bread', 20, 24], ['water', 30, 30], ['wood', 14, 20], ['stone', 8, 16],
    ['coat', 3, 4], ['berries', 0, 8], ['resin', 0, 6], ['thermal', 1, 5], ['salvage', 0, 8], ['lattice', 0, 4], ['ember', 0, 6],
  ];
  for (const [id, stock, target] of stocks) market[id] = {stock, target};
  return {
    v: 1, seed, minute: START_MINUTE, pid, pos: [11, 2, -10], yaw: Math.PI,
    needs: {food: 70, water: 65, warmth: 85, rest: 75, strain: 0},
    ill: 0, wearing: false, carrying: false,
    inv: {bread: 1, water: 1},
    accounts: {player: 1200 + Math.floor(hash(seed, strHash(p.id)) * 2400), market: 60000, rail: 250000, town: 400000},
    market, zones: {east: 'familiar', north: 'familiar'}, history: [], cooldowns: {}, ledger: [],
    stranded: {}, rescued: [], lost: [], crossed: null,
  };
}

// --- Convergence: deterministic from seed + event index + prior state, unknown in advance to inhabitants
export function assignZones(seed: number, index: number, prev: Record<ZoneId, WorldId>): Record<ZoneId, WorldId> {
  const pick = (salt: number, exclude: WorldId[]) => {
    const opts = OTHER_WORLDS.filter((w) => !exclude.includes(w));
    return opts[Math.floor(hash(seed, index, salt) * opts.length)]!;
  };
  const east = pick(1, [prev.east]);
  return {east, north: pick(2, [east, prev.north])};
}

// --- money & market: atomic, integer minor units, conserved ------------------
export const money = (m: number) => `₥${(m / 100).toFixed(2)}`;
export const totalMoney = (s: State) => Object.values(s.accounts).reduce((a, b) => a + b, 0);

function transfer(s: State, from: Account, to: Account, amt: number, memo: string) {
  if (!Number.isInteger(amt) || amt <= 0 || s.accounts[from] < amt) return false;
  s.accounts[from] -= amt; s.accounts[to] += amt;
  s.ledger.push({t: s.minute, from, to, amt, memo});
  if (s.ledger.length > 60) s.ledger.shift();
  return true;
}

export function price(s: State, id: ItemId) {
  const m = s.market[id]!;
  const scarcity = Math.min(3, Math.max(0.5, (m.target / Math.max(m.stock, 0.5)) ** 0.6));
  return Math.max(5, Math.round((item(id).base * scarcity) / 5) * 5);
}
export const sellPrice = (s: State, id: ItemId) => Math.round(price(s, id) * 0.75 / 5) * 5;

export function buy(s: State, id: ItemId): string {
  const m = s.market[id];
  if (!m || m.stock < 1) return `Cedar Market has no ${item(id).name} left.`;
  const p = price(s, id);
  if (!transfer(s, 'player', 'market', p, `buy ${id}`)) return `You can't afford ${item(id).name} (${money(p)}).`;
  m.stock--; give(s, id, 1);
  return `Bought ${item(id).name} for ${money(p)}.`;
}
export function sell(s: State, id: ItemId): string {
  const m = s.market[id];
  if (!m || item(id).unsellable) return `The market won't buy ${item(id).name}.`;
  if (!s.inv[id]) return `You have no ${item(id).name}.`;
  const p = sellPrice(s, id);
  if (!transfer(s, 'market', 'player', p, `sell ${id}`)) return 'The market till is empty.';
  m.stock++; give(s, id, -1);
  if (id === 'coat' && !s.inv.coat) s.wearing = false;
  return `Sold ${item(id).name} for ${money(p)}.`;
}
export const give = (s: State, id: ItemId, n: number) => { s.inv[id] = (s.inv[id] ?? 0) + n; if (!s.inv[id]) delete s.inv[id]; };
export const pay = (s: State, amt: number, memo: string) => transfer(s, 'rail', 'player', amt, memo);

const clamp = (v: number) => Math.min(100, Math.max(0, v));

export function use(s: State, id: ItemId, ctx: {indoors: boolean}): string {
  const d = item(id);
  if (!s.inv[id]) return '';
  if (d.wear) { s.wearing = !s.wearing; return s.wearing ? 'You button up the wool coat.' : 'You take off the coat.'; }
  if (d.heat) {
    if (id === 'wood' && raining(s.seed, s.minute) && !ctx.indoors) return 'Too wet to light a fire out here.';
    s.needs.warmth = clamp(s.needs.warmth + d.heat); give(s, id, -1);
    return id === 'wood' ? 'You build a small fire and warm your hands.' : 'The cell radiates a steady heat.';
  }
  if (d.food || d.water) {
    s.needs.food = clamp(s.needs.food + (d.food ?? 0)); s.needs.water = clamp(s.needs.water + (d.water ?? 0));
    give(s, id, -1); return `You have the ${d.name.toLowerCase()}.`;
  }
  return `${d.name} is a trade good. Cedar Market pays well for it.`;
}

// --- hourly society: townsfolk buy, workshops restock (money conserved) -------
function hourly(s: State) {
  const h = Math.floor(s.minute / 60);
  for (const [k, m] of Object.entries(s.market) as [ItemId, {stock: number; target: number}][]) {
    const r = hash(s.seed, h, strHash(k));
    const food = 'food' in ITEMS[k] || k === 'water';
    if (m.stock > 0 && r < (food ? 0.7 : 0.15) && transfer(s, 'town', 'market', price(s, k), `town buys ${k}`)) m.stock--;
    const local = ['apple', 'bread', 'water', 'wood', 'stone', 'coat'].includes(k);
    if (local && m.stock < m.target && r > 0.35 && transfer(s, 'market', 'town', Math.round(item(k).base * 0.6), `restock ${k}`)) m.stock++;
  }
}

// --- tick ------------------------------------------------------------------
export interface Ctx {zone: ZoneId | null; indoors: boolean; world: WorldId; wading: boolean; sprinting: boolean; sleeping: boolean}
export type SimEvent = 'hour' | 'convergence' | 'collapse';

export function envTemp(s: State, ctx: Ctx) {
  const h = hourOf(s);
  let t = 10 + 7 * Math.sin((2 * Math.PI * (h - 9)) / 24) - (raining(s.seed, s.minute) ? 3 : 0) + WORLDS[ctx.world].temp;
  if (ctx.indoors) t = Math.max(t, 19);
  return Math.round(t);
}

export function tick(s: State, dtMin: number, ctx: Ctx): SimEvent[] {
  const events: SimEvent[] = [];
  while (dtMin > 1e-9) {
    const step = Math.min(dtMin, 1);
    dtMin -= step;
    const f = step / 60, n = s.needs;
    const wet = (ctx.wading || raining(s.seed, s.minute)) && !ctx.indoors;
    const eff = envTemp(s, ctx) + (s.wearing ? 10 : 0) - (wet ? 5 : 0);
    n.food = clamp(n.food - f * 4 * (s.ill > 0 ? 2 : 1) * (ctx.sleeping ? 0.5 : 1));
    n.water = clamp(n.water - f * (6 + (ctx.sprinting ? 3 : 0) + (eff > 28 ? 6 : 0)) * (ctx.sleeping ? 0.5 : 1));
    n.rest = clamp(n.rest + f * (ctx.sleeping ? 14 : -(4.5 + (ctx.sprinting ? 6 : 0) + (s.carrying ? 3 : 0))));
    n.warmth = clamp(n.warmth + f * (eff < 12 ? -(12 - eff) * 0.9 : 15));
    const empty = [n.food, n.water, n.warmth, n.rest].filter((v) => v <= 0).length;
    n.strain = clamp(n.strain + f * (empty ? 12 * empty : -6));
    s.ill = Math.max(0, s.ill - step);
    const before = s.minute;
    s.minute += step;
    if (Math.floor(s.minute / 60) > Math.floor(before / 60)) { hourly(s); events.push('hour'); }
    if (Math.floor(s.minute / 1440) > Math.floor(before / 1440)) { converge(s, ctx.zone); events.push('convergence'); }
    if (n.strain >= 100) { events.push('collapse'); break; }
  }
  return events;
}

// Midnight Convergence as one atomic commit: assign, clear zone node cooldowns, record history.
// Passengers left unfound are carried off; new ones are stranded in the arriving land.
export function converge(s: State, playerZone: ZoneId | null = null) {
  const index = day(s);
  const next = assignZones(s.seed, index, s.zones);
  for (const k of Object.keys(s.cooldowns)) if (k.startsWith('zone:')) delete s.cooldowns[k];
  for (const pid of Object.keys(s.stranded)) s.lost.push(pid);
  s.stranded = {};
  const free = PASSENGERS.filter((p) => p.id !== s.pid && !s.rescued.includes(p.id) && !s.lost.includes(p.id) && !TOWNSFOLK.includes(p.id));
  (['east', 'north'] as ZoneId[]).forEach((z, zi) => {
    for (let k = 0; k < 2 && free.length; k++) s.stranded[free.splice(Math.floor(hash(s.seed, index, zi, k, 77) * free.length), 1)[0]!.id] = z;
  });
  s.zones = next; s.crossed = playerZone;
  s.history.push(`Day ${index + 1}: East Fields became ${WORLDS[next.east].place}; North Hollow became ${WORLDS[next.north].place}.`);
}

/** Passengers who walked off the train into Greyhaven at 16:37. */
export const TOWNSFOLK = PASSENGERS.slice(1, 15).map((p) => p.id);

export function rescue(s: State, pid: string): string {
  if (!s.stranded[pid]) return '';
  delete s.stranded[pid]; s.rescued.push(pid);
  const p = PASSENGERS.find((x) => x.id === pid)!;
  return `${p.name} sets off for Greyhaven. ${transfer(s, 'town', 'player', 400, `reward ${pid}`) ? 'Their family sends ₥4.00 to thank you.' : ''}`;
}

export const ready = (s: State, id: string) => (s.cooldowns[id] ?? 0) <= s.minute;
export const cool = (s: State, id: string, minutes: number) => { s.cooldowns[id] = s.minute + minutes; };

export const conditions = (s: State) => {
  const n = s.needs, out: string[] = [];
  if (n.food < 20) out.push(n.food ? 'hungry' : 'starving');
  if (n.water < 20) out.push(n.water ? 'thirsty' : 'dehydrated');
  if (n.warmth < 25) out.push(n.warmth ? 'chilled' : 'hypothermic');
  if (n.rest < 20) out.push(n.rest ? 'tired' : 'exhausted');
  if (s.ill > 0) out.push('stomach upset');
  if (n.strain > 0) out.push(`strain ${Math.round(n.strain)}%`);
  return out;
};
