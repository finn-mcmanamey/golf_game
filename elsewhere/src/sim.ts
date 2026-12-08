// Authoritative, deterministic simulation. No rendering here: state in, state out.
import roster from './passengers_80.json';
import * as B from './survival';
import * as Soc from './society';
import * as R from './realm';
import * as At from './atlas';
import * as F from './far';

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
  lamp:    {name: 'Oil lamp', base: 900, wear: true},
  oil:     {name: 'Lamp oil', base: 120},
  resin:   {name: 'Overgrowth resin', base: 900},
  thermal: {name: 'Thermal cell', base: 1400, heat: 50},
  salvage: {name: 'Drowned salvage', base: 700},
  lattice: {name: 'Lattice glass', base: 1600},
  ember:   {name: 'Ember ore', base: 1100},
  rawwater:   {name: 'River water (unboiled)', base: 0, water: 30, unsellable: true},
  fish:       {name: 'River trout (raw)', base: 150, food: 10},
  cookedfish: {name: 'Cooked trout', base: 260, food: 32},
  bandage:    {name: 'Bandage', base: 180},
  tonic:      {name: 'Willowbark tonic', base: 350},
  oilskin:    {name: 'Oilskin cape', base: 1600},
  leanto:     {name: 'Lean-to kit', base: 500},
  rations:    {name: 'Trail rations', base: 400, food: 50},
  stove:      {name: 'Ember stove', base: 2600},
  // Tier B research unlocks (far.ts RESEARCH)
  resintorch:  {name: 'Resin torch', base: 600, heat: 30},
  thermalpack: {name: 'Thermal pack', base: 1800, heat: 60},
  curedfish:   {name: 'Brine-cured trout', base: 420, food: 32},
  lens:        {name: 'Lattice lens', base: 3000},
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

// marks: player, market, rail, town · ember scrip (The Beneath): pscrip, deep, etown
type Account = 'player' | 'market' | 'rail' | 'town' | 'pscrip' | 'deep' | 'etown' | 'far';
export interface Tx {t: number; from: Account; to: Account; amt: number; memo: string}

export interface State {
  v: 1; sv?: number; seed: number; minute: number;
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
  tunnel: boolean; shortage: ItemId | null;
  stash: Partial<Record<ItemId, number>>; drops: {id: string; item: ItemId; n: number; x: number; y: number; z: number; f?: number}[];
  coatCond: number; lampOn: boolean; lampFuel: number; deepMarket: Partial<Record<ItemId, {stock: number; target: number}>>;
  pace: number;                     // game minutes per real second multiplier (1 = canon)
  flags: Record<string, boolean>;   // prologue and first-time events
  errands: Errand[]; done: number;  // townsfolk requests
  notes: string[]; visited: WorldId[]; rides: number; traded: number; met: string[];
  // M4 survival: wetness, cape, injury, scheduled illnesses, food freshness by stack
  agents: Record<string, Soc.Agent>;
  // M6: last committed Convergence, its journal, and drops that left with a field
  conv: number; journal: {i: number; pre: number; post: number; salt?: number}[];
  away: Partial<Record<WorldId, State['drops']>>;
  lastOdds: {east: {world: WorldId; p: number}; north: {world: WorldId; p: number}} | null;
  wear: Record<string, number>;      // PH079 building condition
  impact: Record<string, number>;
  chronicle: string[];               // PH119: why the town changed, in order
  rumour: {good: ItemId; day: number} | null; // PH117: talk of tomorrow's shortage    // PRICE_IMPACT per market good, recovering daily
  salt: number;                     // NIGHT_SALT (F-002, user decision 2026-12-08): part of every midnight roll away: Partial<Record<WorldId, State['drops']>>;   // M5: resident needs, packs, memories and trust
  wet: number; cape: boolean; injury: {kind: B.Injury; sev: number; treated: boolean} | null;
  pending: {at: number; kind: 'gut' | 'infection'; min: number}[]; fresh: Record<string, number>;
  far: F.FarState;                  // Tier B: far worlds, voyages, research, construction
}
export interface Errand {npc: string; want: ItemId; n: number; reward: number; at?: number}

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
    ['coat', 3, 4], ['lamp', 2, 3], ['oil', 10, 12], ['berries', 0, 8], ['fish', 0, 4], ['cookedfish', 0, 3], ['bandage', 6, 6], ['tonic', 4, 4], ['oilskin', 2, 2], ['resin', 0, 6], ['thermal', 1, 5], ['salvage', 0, 8], ['lattice', 0, 4], ['ember', 0, 6],
  ];
  for (const [id, stock, target] of stocks) market[id] = {stock, target};
  return {
    v: 1, sv: 3, seed, minute: START_MINUTE, pid, pos: [11, 2, -10], yaw: Math.PI,
    needs: {food: 70, water: 65, warmth: 85, rest: 75, strain: 0},
    ill: 0, wearing: false, carrying: false,
    inv: {bread: 1, water: 1},
    accounts: {player: 1200 + Math.floor(hash(seed, strHash(p.id)) * 2400), market: 60000, rail: 250000, town: 400000, pscrip: 0, deep: 50000, etown: 300000, far: 400000},
    market, zones: {east: 'familiar', north: 'familiar'}, history: [], cooldowns: {}, ledger: [],
    stranded: {}, rescued: [], lost: [], crossed: null,
    tunnel: true, shortage: null, stash: {}, drops: [], coatCond: 100, lampOn: false, lampFuel: 60, deepMarket: Object.fromEntries(DEEP_STOCK.map(([id, n]) => [id, {stock: n, target: Math.max(4, n)}])),
    pace: 5, flags: {}, errands: [], done: 0, notes: [], visited: [], rides: 0, traded: 0, met: [],
    wet: 0, cape: false, injury: null, pending: [], fresh: {}, agents: {}, conv: 0, journal: [], away: {}, salt: 0, lastOdds: null, wear: {}, impact: {}, chronicle: [], rumour: null, far: F.newFar(),
  };
}

// --- Convergence: deterministic from seed + event index + prior state, unknown in advance to inhabitants
/** Authored destination weights per field (F-002). The prior world is excluded and the rest renormalised. */
export const ZONE_WEIGHTS: Record<ZoneId, Partial<Record<WorldId, number>>> = {
  east:  {overgrowth: 40, drowned: 25, unwritten: 20, still: 10, beneath: 5},
  north: {still: 35, beneath: 30, unwritten: 15, overgrowth: 10, drowned: 10},
};
const options = (z: ZoneId, exclude: WorldId[]) => OTHER_WORLDS.filter((w) => !exclude.includes(w)).map((w) => [w, ZONE_WEIGHTS[z][w] ?? 0] as const);
function weighted(opts: readonly (readonly [WorldId, number])[], r: number): WorldId {
  const sum = opts.reduce((a, [, w]) => a + w, 0);
  let x = r * sum;
  for (const [w, k] of opts) if ((x -= k) < 0) return w;
  return opts.at(-1)![0];
}
export function assignZones(seed: number, index: number, prev: Record<ZoneId, WorldId>, night = 0): Record<ZoneId, WorldId> {
  const east = weighted(options('east', [prev.east]), hash(seed, index, 1, night));
  return {east, north: weighted(options('north', [east, prev.north]), hash(seed, index, 2, night))};
}

// --- money & market: atomic, integer minor units, conserved ------------------
export const money = (m: number) => `₥${(m / 100).toFixed(2)}`;
export const totalMoney = (s: State) => Object.values(s.accounts).reduce((a, b) => a + b, 0);

export function transfer(s: State, from: Account, to: Account, amt: number, memo: string) {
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
/** Traceable prices (F-005, GD-02 rule 5): say why a sale paid what it did. */
function why(s: State, id: ItemId, rotten: boolean) {
  const m = s.market[id]!, k = price(s, id) / item(id).base, out: string[] = [];
  if (s.shortage === id) out.push('a shortage');
  if (k > 1.15) out.push(`the market holds only ${m.stock} against ${m.target} wanted`);
  else if (k < 0.85) out.push(`the market is glutted (${m.stock} on hand)`);
  if (rotten) out.push('it had spoiled (25%)');
  if (impact(s, id) < 0.99) out.push(`recent sales (−${Math.round((1 - impact(s, id)) * 100)}%)`);
  return out.length ? `, because of ${out.join(' and ')}` : '';
}
// Brief §9 economy numbers (user decision: keep the fields, adopt the numbers)
/** EXPERIENCE_STEP: +5% pay per day worked, capped at +50% (rewards staying). */
export const experience = (s: State) => 1 + Math.min(0.5, 0.05 * Object.keys(s.flags).filter((k) => k.startsWith('worked:')).length);
export const worked = (s: State) => { s.flags[`worked:${day(s)}`] = true; };
export const PRICE_IMPACT = 0.96, PRICE_RECOVERY = 0.25, EXCHANGE_SPREAD = 0.1, SEATS = 12;
/** Each unit you sell knocks 4% off what that market pays next time; it recovers a quarter of the gap a day. */
export const impact = (s: State, key: string) => s.impact[key] ?? 1;
const hit = (s: State, key: string) => { s.impact[key] = impact(s, key) * PRICE_IMPACT; };
function recover(s: State) {
  for (const k of Object.keys(s.impact)) { s.impact[k] = s.impact[k]! + (1 - s.impact[k]!) * PRICE_RECOVERY; if (s.impact[k]! > 0.995) delete s.impact[k]; }
}
export const sellPrice = (s: State, id: ItemId) => Math.round(price(s, id) * 0.75 * impact(s, id) / 5) * 5;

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
  const rotten = B.spoiled(s, id), p = Math.max(5, Math.round(sellPrice(s, id) * (rotten ? 0.25 : 1) / 5) * 5);
  if (!transfer(s, 'market', 'player', p, `sell ${id}`)) return 'The market till is empty.';
  m.stock++; give(s, id, -1); unequip(s, id); hit(s, id);
  return `Sold ${item(id).name} for ${money(p)}${why(s, id, rotten)}.`;
}
export const give = (s: State, id: ItemId, n: number, fresh = 1) => {
  B.blendFresh(s, id, s.inv[id] ?? 0, n, fresh);
  s.inv[id] = (s.inv[id] ?? 0) + n; if (!s.inv[id]) delete s.inv[id];
};
export const pay = (s: State, amt: number, memo: string) => transfer(s, 'rail', 'player', amt, memo);

const clamp = (v: number) => Math.min(100, Math.max(0, v));

export function use(s: State, id: ItemId, ctx: Ctx): string {
  const d = item(id);
  if (!s.inv[id]) return '';
  if (id === 'lamp') { if (!s.lampFuel) return 'The lamp is dry. Use lamp oil.'; s.lampOn = !s.lampOn; return s.lampOn ? 'You light the lamp.' : 'You put out the lamp.'; }
  if (id === 'oil') { if (!s.inv.lamp) return 'You have no lamp to fill.'; s.lampFuel = Math.min(100, s.lampFuel + 50); give(s, 'oil', -1); return 'You fill the lamp.'; }
  if (id === 'oilskin') { s.cape = !s.cape; return s.cape ? 'You throw on the oilskin. Rain beads off it.' : 'You take off the oilskin.'; }
  if (id === 'bandage' || id === 'tonic') return B.treat(s, id);
  if (id === 'wood') return B.fire(s, ctx);
  if (id === 'stove') return B.fire(s, ctx, true);
  if (id === 'leanto') return 'Drop the kit outdoors to pitch it.';
  if (d.wear) { s.wearing = !s.wearing; return s.wearing ? `You button up the wool coat (${Math.round(s.coatCond)}% condition).` : 'You take off the coat.'; }
  if (d.heat) {
    s.needs.warmth = clamp(s.needs.warmth + d.heat); give(s, id, -1);
    return 'The cell radiates a steady heat.';
  }
  if (d.food || d.water) return B.consume(s, id);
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
    if (local && m.stock < m.target && r > 0.35 && transfer(s, 'market', 'town', Math.round(item(k).base * 0.6), `restock ${k}`)) m.stock++;  }
  freight(s, h);
  // PH117: each morning talk spreads of tomorrow's shortage. Right 60% of the time; nobody knows which.
  if (h % 24 === 8) {
    const truth = SHORTAGE_POOL[Math.floor(hash(s.seed, day(s) + 1, 93, s.salt) * SHORTAGE_POOL.length)]!;
    const wrong = SHORTAGE_POOL.filter((g) => g !== truth)[Math.floor(hash(s.seed, day(s), 94) * (SHORTAGE_POOL.length - 1))]!;
    s.rumour = {good: hash(s.seed, day(s), 95) < 0.6 ? truth : wrong, day: day(s) + 1};
  }
}

// PH067: what can reach each market depends on tonight's connections. Goods from a field's
// world reach Cedar Market only while it sits there; the West Cut carries food down and ember up.
function freight(s: State, h: number) {
  const restock = (mk: State['market'], id: ItemId, from: Account, to: Account, p: number, salt: number) => {
    const m = mk[id];
    if (m && m.stock < m.target && hash(s.seed, h, salt) < p && transfer(s, from, to, Math.round(item(id).base * 0.5), `freight ${id}`)) m.stock++;
  };
  (['east', 'north'] as ZoneId[]).forEach((z, i) => { const r = WORLDS[s.zones[z]].resource; if (r) restock(s.market, r, 'market', 'town', 0.3, 601 + i); });
  for (const [id, salt] of [['ember', 611], ['thermal', 612], ['stone', 613], ['water', 614]] as const) restock(s.deepMarket, id, 'deep', 'etown', 0.4, salt);
  if (!s.tunnel) return;
  restock(s.market, 'ember', 'market', 'town', 0.3, 621);
  for (const [id, salt] of [['apple', 622], ['bread', 623], ['wood', 624]] as const) restock(s.deepMarket, id, 'deep', 'etown', 0.35, salt);
}

// --- tick ------------------------------------------------------------------
export interface Ctx {zone: ZoneId | null; indoors: boolean; underground?: boolean; world: WorldId; wading: boolean; sprinting: boolean; sleeping: boolean}
export type SimEvent = 'hour' | 'convergence' | 'collapse' | 'slip' | 'sick';

export function envTemp(s: State, ctx: Ctx) {
  const h = hourOf(s);
  const seasonal = ctx.world === 'familiar' ? B.season(day(s))[1] : 0;
  let t = 10 + 7 * Math.sin((2 * Math.PI * (h - 9)) / 24) - (raining(s.seed, s.minute) ? 3 : 0) + WORLDS[ctx.world].temp + seasonal;
  if (ctx.indoors) t = Math.max(t, 19);
  return Math.round(t);
}

export function tick(s: State, dtMin: number, ctx: Ctx): SimEvent[] {
  const events: SimEvent[] = [];
  while (dtMin > 1e-9) {
    const step = Math.min(dtMin, 1);
    dtMin -= step;
    const f = step / 60, n = s.needs;
    const eff = B.feltTemp(s, ctx, envTemp(s, ctx));
    if (s.wearing) s.coatCond = Math.max(0, s.coatCond - f * (s.wet > 40 ? 2 : 0.3));    // wear (PH036)
    if (s.lampOn) { s.lampFuel = Math.max(0, s.lampFuel - f * 8); if (!s.lampFuel) s.lampOn = false; }
    const ev = B.body(s, f, ctx, eff);
    if (ev && !events.includes(ev)) events.push(ev);
    const empty = [n.food, n.water, n.warmth, n.rest].filter((v) => v <= 0).length;
    n.strain = clamp(n.strain + f * (empty ? 12 * empty : -6));
    const before = s.minute;
    s.minute += step;
    if (Math.floor(s.minute / 60) > Math.floor(before / 60)) { hourly(s); B.hourlyBody(s); Soc.hourAgents(s); Soc.expireErrands(s); events.push('hour'); }
    if (Math.floor(s.minute / 1440) > Math.floor(before / 1440) && converge(s, ctx.zone)) events.push('convergence');
    if (n.strain >= 100) { events.push('collapse'); break; }
  }
  return events;
}

// Midnight Convergence as one atomic, idempotent commit (PH062, PH068, PH069). Each step may be
// interrupted (the fault hook exists for tests): any failure rolls the whole state back to the pre-image.
// --- night salt (F-002): reloading to dodge a midnight gives a fresh roll at the same odds -------
export const LOCK_MIN = 23 * 60 + 30;               // LOCK_TIME 23:30: saves close until the Reveal ends
export const REVEAL_END = 30;                       // 00:30
export const saveLocked = (minute: number) => minute % 1440 >= LOCK_MIN || minute % 1440 < REVEAL_END;
/** Call on every load. A save dated after the last commit and at or before tonight's lock advances the salt once. */
export function onLoad(s: State): boolean {
  if (day(s) !== s.conv || s.minute % 1440 > LOCK_MIN) return false;
  s.salt++; s.journal.push({i: s.conv, pre: 0, post: 0, salt: s.salt}); if (s.journal.length > 7) s.journal.shift();
  return true;
}
export function chronicle(s: State, line: string) { s.chronicle.push(`Day ${day(s) + 1}: ${line}`); if (s.chronicle.length > 120) s.chronicle.shift(); }
export const checksum = (s: State) => strHash(JSON.stringify({...s, journal: []}));
export function converge(s: State, playerZone: ZoneId | null = null, fault?: (step: string) => void): boolean {
  const index = day(s);
  if (s.conv >= index) return false;                 // already committed: replay is a no-op
  const pre = JSON.stringify(s), sum = checksum(s);
  try {
    commit(s, index, playerZone, fault ?? (() => {}));
  } catch (e) {
    for (const k of Object.keys(s)) delete (s as unknown as Record<string, unknown>)[k];
    Object.assign(s, JSON.parse(pre));
    throw e;
  }
  s.conv = index;
  s.journal.push({i: index, pre: sum, post: checksum(s)}); if (s.journal.length > 7) s.journal.shift();
  return true;
}
function commit(s: State, index: number, playerZone: ZoneId | null, fault: (step: string) => void) {
  const next = assignZones(s.seed, index, s.zones, s.salt), odds = trueOdds(s);
  const had = (z: ZoneId) => ({world: next[z], p: odds[z].find((r) => r.world === next[z])?.p ?? 0});
  s.lastOdds = {east: had('east'), north: had('north')};
  for (const k of Object.keys(s.cooldowns)) if (k.startsWith('zone:')) delete s.cooldowns[k];
  R.departDrops(s); fault('drops-out');
  const lostZones = {...s.stranded}, prevZones = {...s.zones};
  for (const pid of Object.keys(s.stranded)) s.lost.push(pid);
  s.traded = 0;
  s.stranded = {}; fault('lost');
  const free = PASSENGERS.filter((p) => p.id !== s.pid && !s.rescued.includes(p.id) && !s.lost.includes(p.id) && !TOWNSFOLK.includes(p.id) && !EMBERFOLK.includes(p.id));
  (['east', 'north'] as ZoneId[]).forEach((z, zi) => {
    for (let k = 0; k < 2 && free.length; k++) {
      // the first midnight always strands someone the player knows, so the search is personal
      const known = index === 1 && zi === 0 && k === 0 ? free.findIndex((p) => knows(s, p.id)) : -1;
      const at = known >= 0 ? known : Math.floor(hash(s.seed, index, zi, k, 77, s.salt) * free.length);
      s.stranded[free.splice(at, 1)[0]!.id] = z;
    }
  });
  fault('stranded');
  s.zones = next; s.crossed = playerZone;
  R.arriveDrops(s); Soc.onConverge(s); At.weather(s); recover(s); fault('zones');
  F.ensure(s); F.onConverge(s, index, prevZones, lostZones); fault('far');
  // the West Cut tunnel to Emberline holds or fails; the first night it always holds (no early loss, QG-04)
  // after a failure the engineers shore it up, so nobody is cut off two nights running by luck (F-006)
  s.tunnel = index <= 1 || !s.tunnel || hash(s.seed, index, 91, s.salt) < TUNNEL_ODDS;
  // one valley good runs short each day: a readable reason for prices to move (GX05)
  const short = SHORTAGE_POOL[Math.floor(hash(s.seed, index, 93, s.salt) * SHORTAGE_POOL.length)]!;
  s.shortage = short; s.market[short]!.stock = Math.min(s.market[short]!.stock, 1);
  if (!s.tunnel) chronicle(s, 'The West Cut tunnel failed at midnight. Emberline is cut off by rail.');
  chronicle(s, `${item(short).name} ran short at Cedar Market.${s.rumour?.day === index ? (s.rumour.good === short ? ' The rumour was right.' : ` The rumour said ${item(s.rumour.good).name}; it was wrong.`) : ''}`);
  Soc.settleRumour(s, short);
  s.history.push(`Day ${index + 1}: East Fields became ${WORLDS[next.east].place}; North Hollow became ${WORLDS[next.north].place}.`);
  fault('history');
}

/** Passengers who walked off the train into Greyhaven at 16:37. */
export const TOWNSFOLK = PASSENGERS.slice(1, 15).map((p) => p.id);
/** Passengers who rode the West Cut line before midnight and now live in Emberline. */
export const EMBERFOLK = PASSENGERS.slice(60, 66).map((p) => p.id);

export function rescue(s: State, pid: string): string {
  if (!s.stranded[pid]) return '';
  const zone = s.stranded[pid]!;
  delete s.stranded[pid]; s.rescued.push(pid); Soc.witness(s, 'rescue', pid);
  const p = PASSENGERS.find((x) => x.id === pid)!;
  // PH112: people stranded together who know each other travel home together
  const kin = Object.keys(s.stranded).filter((q) => s.stranded[q] === zone && (p.relationships.includes(q) || PASSENGERS.find((x) => x.id === q)!.relationships.includes(pid)));
  for (const q of kin) { delete s.stranded[q]; s.rescued.push(q); Soc.witness(s, 'rescue', q); }
  chronicle(s, `${p.name}${kin.length ? ` and ${kin.map((q) => PASSENGERS.find((x) => x.id === q)!.name).join(', ')}` : ''} came home from ${ZONES[zone].name}.`);
  const with_ = kin.length ? ` ${kin.map((q) => PASSENGERS.find((x) => x.id === q)!.name).join(' and ')} ${kin.length > 1 ? 'come' : 'comes'} too: they were together.` : '';
  return `${p.name} sets off for Greyhaven.${with_} ${transfer(s, 'town', 'player', 400, `reward ${pid}`) ? 'Their family sends ₥4.00 to thank you.' : ''}`;
}

export const ready = (s: State, id: string) => (s.cooldowns[id] ?? 0) <= s.minute;
export const cool = (s: State, id: string, minutes: number) => { s.cooldowns[id] = s.minute + minutes; };

export const conditions = (s: State) => {
  const n = s.needs, out: string[] = [];
  if (n.food < 20) out.push(n.food ? 'hungry' : 'starving');
  if (n.water < 20) out.push(n.water ? 'thirsty' : 'dehydrated');
  if (n.warmth < 25) out.push(n.warmth ? 'chilled' : 'hypothermic');
  if (n.rest < 20) out.push(n.rest ? 'tired' : 'exhausted');
  if (s.ill > 0) out.push('ill');
  if (s.injury) out.push(`${s.injury.kind}${s.injury.treated ? ' (dressed)' : ''} ${Math.round(s.injury.sev)}%`);
  if (s.wet > 50) out.push(`soaked ${Math.round(s.wet)}%`);
  if (Object.keys(B.SHELF_H).some((id) => B.spoiled(s, id as ItemId) && s.inv[id as ItemId])) out.push('food spoiling');
  if (overloaded(s)) out.push(`overloaded ${Math.round(load(s))}/${CAPACITY} kg`);
  if (s.wearing && s.coatCond < 30) out.push('coat worn through');
  if (n.strain > 0) out.push(`strain ${Math.round(n.strain)}%`);
  return out;
};

// --- people the player knows ---------------------------------------------------
export const me = (s: State) => PASSENGERS.find((p) => p.id === s.pid)!;
export const knows = (s: State, pid: string) =>
  me(s).relationships.includes(pid) || PASSENGERS.find((p) => p.id === pid)!.relationships.includes(s.pid);

// --- forecast (F-003): true weights are knowable, the outcome never is (T-GD09-BOARD) ---------------
/** The true odds of tonight's destinations, from the weights alone. North depends on where East goes. */
export function trueOdds(s: State): Record<ZoneId, {world: WorldId; p: number}[]> {
  const pct = (opts: readonly (readonly [WorldId, number])[]) => { const sum = opts.reduce((a, [, w]) => a + w, 0); return new Map(opts.map(([w, k]) => [w, k / sum])); };
  const east = pct(options('east', [s.zones.east])), north = new Map<WorldId, number>();
  for (const [e, pe] of east) for (const [w, pn] of pct(options('north', [e, s.zones.north]))) north.set(w, (north.get(w) ?? 0) + pe * pn);
  const rows = (m: Map<WorldId, number>) => [...m].map(([world, p]) => ({world, p: Math.round(p * 100)})).sort((a, b) => b.p - a.p);
  return {east: rows(east), north: rows(north)};
}
export const BOARD_NOISE = 15, BOARD_REFRESH = 120, TIP_COST = 250;
/** What the public board shows: true odds plus ±15 noise, rounded to 5%, summing to 100, redrawn every 2 hours. */
export function forecast(s: State, tipped = !!s.flags[`tip:${day(s)}`] || !!s.inv.lens): Record<ZoneId, {world: WorldId; p: number}[]> {
  const t = trueOdds(s);
  if (tipped) return t;
  const slot = Math.floor((s.minute % 1440) / BOARD_REFRESH), out = {} as Record<ZoneId, {world: WorldId; p: number}[]>;
  (['east', 'north'] as ZoneId[]).forEach((z, zi) => {
    const raw = t[z].map((r, i) => Math.max(5, r.p + (hash(s.seed, day(s), slot, zi, i, 5) * 2 - 1) * BOARD_NOISE));
    const sum = raw.reduce((a, b) => a + b, 0);
    const rows = t[z].map((r, i) => ({world: r.world, p: Math.round((raw[i]! / sum) * 20) * 5}));
    rows.sort((a, b) => b.p - a.p); rows[0]!.p += 100 - rows.reduce((a, r) => a + r.p, 0);
    out[z] = rows;
  });
  return out;
}
/** Results of last night with the odds they had (F-003 post-commit column). */
export const lastNight = (s: State) => s.lastOdds;

// --- the Midnight Service railcar: Greyhaven (G) <-> East Fields Halt (E) ------------
export const STOPS = {G: 62, E: 176} as const;
export const LEGS: [number, 'G' | 'E', 'G' | 'E', string][] = [
  [390, 'E', 'G', 'Morning shuttle'], [420, 'G', 'E', 'Field shuttle'], [1050, 'E', 'G', 'Evening shuttle'],
  [1080, 'G', 'E', 'Field shuttle'], [1336, 'E', 'G', 'Midnight Service (empty run)'], [1400, 'G', 'E', 'Midnight Service'],
];
export const LEG_MIN = 14;
/** Railcar x and state at a minute of the day: deterministic, so it needs no saved state. */
export function railcar(minute: number): {x: number; at: 'G' | 'E' | null; leg: number} {
  const mm = minute % 1440;
  for (let i = 0; i < LEGS.length; i++) {
    const [t, a, b] = LEGS[i]!, m = mm < LEG_MIN && t + LEG_MIN > 1440 ? mm + 1440 : mm; // the Midnight Service runs past 00:00
    if (m >= t && m < t + LEG_MIN) { const k = (m - t) / LEG_MIN, e = k * k * (3 - 2 * k); return {x: STOPS[a] + (STOPS[b] - STOPS[a]) * e, at: null, leg: i}; }
  }
  const last = [...LEGS].reverse().find(([t]) => t + LEG_MIN <= mm) ?? LEGS[LEGS.length - 1]!;
  return {x: STOPS[last[2]], at: last[2], leg: -1};
}
export function nextDeparture(minute: number, from: 'G' | 'E') {
  const m = minute % 1440;
  const leg = LEGS.find(([t, a]) => a === from && t >= m) ?? LEGS.find(([, a]) => a === from)!;
  return leg;
}
export const FARE = 200;
export const buyFare = (s: State) => transfer(s, 'player', 'rail', FARE, 'rail fare');

// --- tonight-only trader: one per Convergence, pays for valley cargo (GD-02 rules 2-3) ----
const WANTS: Record<WorldId, Partial<Record<ItemId, number>>> = {
  familiar: {}, still: {wood: 5, bread: 2.5, coat: 1.6}, beneath: {apple: 5, water: 0, bread: 2}, drowned: {bread: 3.5, wood: 2.5, stone: 3},
  overgrowth: {stone: 4, bread: 2.5, apple: 1.5}, unwritten: {apple: 4, stone: 3, wood: 2},
};
export function trader(s: State) {
  if (!s.history.length) return null;
  const zone: ZoneId = hash(s.seed, s.history.length, 61) < 0.5 ? 'east' : 'north', world = s.zones[zone];
  const r = ZONES[zone];
  return {zone, world, x: (r.minX + r.maxX) / 2 + 8, z: (r.minZ + r.maxZ) / 2 - 6, wants: WANTS[world], sells: WORLDS[world].resource as ItemId};
}
export const TRADER_CAP = 12;
export function sellToTrader(s: State, id: ItemId): string {
  const t = trader(s), mult = t?.wants[id];
  if (!t || !mult) return 'The trader has no use for that.';
  if (!s.inv[id]) return `You have no ${item(id).name}.`;
  if (s.traded >= TRADER_CAP) return 'The trader has bought all they can carry tonight.';
  const p = Math.round(item(id).base * mult / 5) * 5;
  if (!transfer(s, 'town', 'player', p, `trader buys ${id}`)) return 'The trader is out of coin.';
  give(s, id, -1); s.traded++;
  return `The trader pays ${money(p)} for your ${item(id).name.toLowerCase()}.`;
}
export function buyFromTrader(s: State): string {
  const t = trader(s); if (!t) return '';
  const p = Math.round(item(t.sells).base * 0.55 / 5) * 5;
  if (!transfer(s, 'player', 'town', p, `trader sells ${t.sells}`)) return `You can't afford it (${money(p)}).`;
  give(s, t.sells, 1); return `Bought ${item(t.sells).name} for ${money(p)}. Cedar Market pays more.`;
}

// --- errands from townsfolk: small paid requests, one per person per day ------------
const ERRAND_ITEMS: [ItemId, number][] = [['apple', 3], ['wood', 2], ['stone', 2], ['bread', 1], ['water', 2], ['berries', 2], ['resin', 1], ['salvage', 1], ['thermal', 1], ['ember', 1], ['lattice', 1]];
export function errandFor(s: State, npc: string): Errand {
  const pool = day(s) === 0 ? ERRAND_ITEMS.slice(0, 3) : ERRAND_ITEMS;
  const [want, n] = pool[Math.floor(hash(s.seed, strHash(npc), day(s), 13) * pool.length)]!;
  return {npc, want, n, reward: Math.round((item(want).base * n * 1.8 + 150) * Soc.rewardScale(s, npc) / 5) * 5, at: s.minute};
}
export function completeErrand(s: State, e: Errand): string {
  if ((s.inv[e.want] ?? 0) < e.n) return '';
  if (!transfer(s, 'town', 'player', e.reward, `errand ${e.npc}`)) return 'They cannot pay right now.';
  give(s, e.want, -e.n); s.errands = s.errands.filter((x) => x !== e); s.done++;
  Soc.witness(s, 'errand', e.npc);
  return `Errand done: +${money(e.reward)}.`;
}

// --- The Beneath: Emberline, a second persistent world reached through the West Cut tunnel ----
export const TUNNEL_ODDS = 0.7;
const SHORTAGE_POOL: ItemId[] = ['bread', 'apple', 'wood', 'stone', 'water'];
const DEEP_STOCK: [ItemId, number][] = [['ember', 12], ['thermal', 8], ['water', 20], ['berries', 0], ['apple', 0], ['bread', 2], ['wood', 0], ['stone', 30], ['coat', 2]];
/** How valuable each good is underground, relative to its valley base price. */
const DEEP_FACTOR: Partial<Record<ItemId, number>> = {ember: 0.35, thermal: 0.45, water: 0.5, stone: 0.4, apple: 3.2, berries: 3, bread: 2.6, wood: 4, coat: 1.3};
export const EMBER = {minX: 560, maxX: 760, minZ: -90, maxZ: 90} as const;
export const inEmber = (x: number, z: number) => x > EMBER.minX && x < EMBER.maxX && z > EMBER.minZ && z < EMBER.maxZ;
/** Scrip per mark: drifts each day so exchanging is a small bet too. */
export const scripRate = (s: State) => 0.8 + hash(s.seed, day(s), 97) * 0.6;
export const scrip = (m: number) => `§${(m / 100).toFixed(2)}`;

export function deepPrice(s: State, id: ItemId) {
  const m = s.deepMarket[id]!, scarcity = Math.min(3, Math.max(0.5, (m.target / Math.max(m.stock, 0.5)) ** 0.6));
  return Math.max(5, Math.round((item(id).base * (DEEP_FACTOR[id] ?? 1) * scarcity) / 5) * 5);
}
export const deepSellPrice = (s: State, id: ItemId) => Math.round(deepPrice(s, id) * 0.8 * impact(s, `deep:${id}`) / 5) * 5;
export function deepBuy(s: State, id: ItemId): string {
  const m = s.deepMarket[id];
  if (!m || m.stock < 1) return `Deep Quarry Market has no ${item(id).name}.`;
  const p = deepPrice(s, id);
  if (!transfer(s, 'pscrip', 'deep', p, `deep buy ${id}`)) return `You need ${scrip(p)} in ember scrip. Exchange marks at the desk.`;
  m.stock--; give(s, id, 1); return `Bought ${item(id).name} for ${scrip(p)}.`;
}
export function deepSell(s: State, id: ItemId): string {
  const m = s.deepMarket[id];
  if (!m) return "Deep Quarry Market won't buy that.";
  if (!s.inv[id]) return `You have no ${item(id).name}.`;
  const p = deepSellPrice(s, id);
  if (!transfer(s, 'deep', 'pscrip', p, `deep sell ${id}`)) return 'The deep till is empty.';
  m.stock++; give(s, id, -1); unequip(s, id); hit(s, `deep:${id}`);
  return `Sold ${item(id).name} for ${scrip(p)}.`;
}
/** Exchange is two same-currency transfers, so each currency stays conserved. */
export function exchange(s: State, marks: number, toScrip: boolean): string {
  const r = scripRate(s), other = Math.round((toScrip ? marks * r : marks / r) * (1 - EXCHANGE_SPREAD)); // 10% spread each way
  if (toScrip) {
    if (s.accounts.player < marks || s.accounts.etown < other) return 'Not enough to exchange.';
    transfer(s, 'player', 'town', marks, 'exchange out'); transfer(s, 'etown', 'pscrip', other, 'exchange in');
    return `Exchanged ${money(marks)} for ${scrip(other)}.`;
  }
  if (s.accounts.pscrip < marks || s.accounts.town < other) return 'Not enough to exchange.';
  transfer(s, 'pscrip', 'etown', marks, 'exchange out'); transfer(s, 'town', 'player', other, 'exchange in');
  return `Exchanged ${scrip(marks)} for ${money(other)}.`;
}

// West Cut shuttle: Greyhaven west platform (W) <-> Emberline (B). Runs only while the tunnel holds.
export const WSTOP = -80, TUNNEL_X = -214, BSTOP = 640, WLEG = 16;
export const WLEGS: [number, 'W' | 'B'][] = [[480, 'W'], [600, 'B'], [780, 'W'], [900, 'B'], [1200, 'W'], [1320, 'B']];
/** Where the shuttle is. In the tunnel it is between worlds and drawn nowhere. */
export function shuttle(minute: number): {x: number | null; at: 'W' | 'B' | null; leg: number} {
  const m = minute % 1440;
  for (let i = 0; i < WLEGS.length; i++) {
    const [t, from] = WLEGS[i]!, k = (m - t) / WLEG;
    if (k < 0 || k >= 1) continue;
    const toB = from === 'W', p = toB ? k : 1 - k;  // p: 0 at Greyhaven, 1 at Emberline
    const x = p < 0.45 ? WSTOP + (TUNNEL_X - WSTOP) * (p / 0.45) : p > 0.7 ? BSTOP - 60 + 60 * ((p - 0.7) / 0.3) : null;
    return {x, at: null, leg: i};
  }
  const last = [...WLEGS].reverse().find(([t]) => t + WLEG <= m) ?? WLEGS[WLEGS.length - 1]!;
  return {x: last[1] === 'W' ? BSTOP : WSTOP, at: last[1] === 'W' ? 'B' : 'W', leg: -1};
}
export const nextShuttle = (minute: number, from: 'W' | 'B') => (WLEGS.find(([t, f]) => f === from && t >= minute % 1440) ?? WLEGS.find(([, f]) => f === from)!)[0];
/** The tunnel's odds: 70% (always holds the first night). Public boards add noise; tips show the truth. */
export function tunnelForecast(s: State, tipped = !!s.flags[`tip:${day(s)}`] || !!s.inv.lens) {
  if (day(s) + 1 <= 1 || !s.tunnel) return 100;
  if (tipped) return Math.round(TUNNEL_ODDS * 100);
  const slot = Math.floor((s.minute % 1440) / BOARD_REFRESH);
  return Math.round((TUNNEL_ODDS * 100 + (hash(s.seed, day(s), slot, 95) * 2 - 1) * BOARD_NOISE) / 5) * 5;
}
/** Emberline always has local work (F-006 recovery): an hour shovelling slag pays half a valley wage in scrip. */
export const SLAG_PAY = 120;
export const slagShift = (s: State) => transfer(s, 'deep', 'pscrip', SLAG_PAY, 'slag shift') ? `You shovel slag for an hour. +${scrip(SLAG_PAY)}` : 'The foreman has no scrip to pay today.';
/** Buy the true odds from a rail worker for the rest of the day (F-003 tips). */
export function buyTip(s: State, free: boolean): string {
  const k = `tip:${day(s)}`;
  if (s.flags[k]) return 'You already have the signal office\'s figures for tonight.';
  if (!free && !transfer(s, 'player', 'town', TIP_COST, 'tip')) return `A tip costs ${money(TIP_COST)}.`;
  s.flags[k] = true; return 'They pencil the signal office\'s true figures on your timetable. The board will show them until midnight.';
}

// --- carrying, storage and dropped items (PH035, PH037) ---------------------------------
const WEIGHT: Partial<Record<ItemId, number>> = {wood: 3, stone: 4, coat: 1.5, salvage: 5, ember: 2, thermal: 3, lattice: 2, water: 1, bread: 0.5, apple: 0.2, berries: 0.2, resin: 1, lamp: 1, oil: 0.5, rawwater: 1, fish: 0.6, cookedfish: 0.5, bandage: 0.1, tonic: 0.3, oilskin: 1.2, leanto: 6, rations: 0.6, stove: 5};
export const CAPACITY = 25;
export const load = (s: State) => Object.entries(s.inv).reduce((a, [id, n]) => a + (WEIGHT[id as ItemId] ?? 0.5) * (n ?? 0), 0) + (s.carrying ? 12 : 0);
export const overloaded = (s: State) => load(s) > CAPACITY;
export function stashMove(s: State, id: ItemId, toStash: boolean) {
  const from = toStash ? s.inv : s.stash, to = toStash ? s.stash : s.inv;
  if (!from[id]) return;
  const f = B.freshness(s, id, !toStash);
  B.blendFresh(s, id, to[id] ?? 0, 1, f, toStash);
  from[id]!--; if (!from[id]) delete from[id];
  to[id] = (to[id] ?? 0) + 1;
  unequip(s, id);
}
const unequip = (s: State, id: ItemId) => {
  if (id === 'coat' && !s.inv.coat) s.wearing = false;
  if (id === 'lamp' && !s.inv.lamp) s.lampOn = false;
  if (id === 'oilskin' && !s.inv.oilskin) s.cape = false;
};
export function drop(s: State, id: ItemId, at: [number, number, number]) {
  if (!s.inv[id]) return '';
  const f = B.freshness(s, id);
  give(s, id, -1); unequip(s, id);
  s.drops.push({id: `drop:${s.minute.toFixed(3)}:${s.drops.length}`, item: id, n: 1, x: at[0], y: at[1], z: at[2], f});
  return `You put down the ${item(id).name.toLowerCase()}.`;
}
export function pickUp(s: State, dropId: string) {
  const d = s.drops.find((x) => x.id === dropId);
  if (!d) return '';
  s.drops = s.drops.filter((x) => x !== d); give(s, d.item, d.n, d.f);
  return `Picked up ${item(d.item).name}.`;
}
export const REPAIR = 300;
export function repairCoat(s: State) {
  if (!s.inv.coat || s.coatCond >= 99) return 'Your coat needs no mending.';
  if (!transfer(s, 'player', 'town', REPAIR, 'coat repair')) return `Mending costs ${money(REPAIR)}.`;
  s.coatCond = 100; return `The tailor mends your coat for ${money(REPAIR)}.`;
}
