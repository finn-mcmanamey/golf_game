// Last Train: the rules of a run, with no rendering, so they can be tested and replayed from a seed.
import roster from '../passengers_80.json';

export const TUNE = {
  STOP_S: 360, UNRAVEL_AT: 240, R0: 140, R_MIN: 10,
  WALK: 5, SPRINT: 7, CARRY_MULT: 0.65, LEASH: 14, PASSENGER_SPEED: 5.5,
  SHOVE: 8, WHISTLE_1: 60, WHISTLE_2: 20, DOOR_R: 4, REACH: 2.2,
  JUMP_COAL: 2, START_COAL: 2, BURN_FARES: 25, STOPS: 3, GALE: 1.6,
  COAL: 4, CARGO: 8, PEOPLE: 3,
};

export type Kind = 'coal' | 'cargo' | 'person';
export type Perk = 'stoker' | 'porter' | 'lookout' | 'conductor';
export type WorldRule = 'fog' | 'gale' | 'dark';
export type Upgrade = 'platform' | 'straps' | 'whistle' | 'lamp';
export type ThingState = 'world' | 'held' | 'following' | 'waiting' | 'loaded' | 'lost';
export interface Thing { id: number; kind: Kind; x: number; z: number; value: number; state: ThingState; name?: string; perk?: Perk }
export interface Stop { world: WorldRule; t: number; things: Thing[]; wind: [number, number]; whistles: number; done: boolean }
export interface Run {
  seed: number; index: number; coal: number; fares: number; perks: Perk[]; upgrades: Upgrade[];
  rescued: string[]; px: number; pz: number; stop: Stop; outcome?: 'arrived' | 'stranded' | 'stalled'; worlds: WorldRule[];
}
export type Event = { type: 'load' | 'lost' | 'shove' | 'whistle' | 'unravel' | 'follow' | 'wait' | 'pickup' | 'depart' | 'burn'; text: string; kind?: Kind };

export const PERKS: Record<Perk, string> = {
  stoker: 'Stoker: each jump burns 1 less coal', porter: 'Porter: crates slow you less',
  lookout: 'Lookout: crates glow through fog and dark', conductor: 'Conductor: +20 s at every stop',
};
export const UPGRADES: Record<Upgrade, {cost: number; text: string}> = {
  platform: {cost: 30, text: 'Longer platform: the world stops unravelling 6 m further out'},
  straps: {cost: 25, text: 'Carry straps: crates slow you less'},
  whistle: {cost: 35, text: 'Early whistle: +15 s at every stop'},
  lamp: {cost: 20, text: 'Lamp: see 40% further'},
};

// mulberry32: small, fast and identical on every machine
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const count = <T>(xs: T[], x: T) => xs.filter((y) => y === x).length;
export const stopLength = (r: Run) => TUNE.STOP_S + 20 * count(r.perks, 'conductor') + 15 * count(r.upgrades, 'whistle');
export const carryMult = (r: Run) => Math.min(0.95, TUNE.CARRY_MULT + 0.1 * (count(r.perks, 'porter') + count(r.upgrades, 'straps')));
export const jumpCost = (r: Run) => Math.max(1, TUNE.JUMP_COAL - count(r.perks, 'stoker'));
export const timeLeft = (r: Run) => Math.max(0, stopLength(r) - r.stop.t);
export const held = (r: Run) => r.stop.things.find((t) => t.state === 'held');

/** World radius: steady until UNRAVEL_AT seconds remain, then shrinks linearly to the platform. */
export function radius(r: Run) {
  const rMin = TUNE.R_MIN + 6 * count(r.upgrades, 'platform'), left = timeLeft(r);
  return left >= TUNE.UNRAVEL_AT ? TUNE.R0 : rMin + (TUNE.R0 - rMin) * (left / TUNE.UNRAVEL_AT);
}

export function newRun(seed: number, rescuedBefore: string[] = []): Run {
  const rand = rng(seed), worlds: WorldRule[] = ['fog', 'gale', 'dark'];
  for (let i = worlds.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [worlds[i], worlds[j]] = [worlds[j]!, worlds[i]!]; }
  const r: Run = {seed, index: 0, coal: TUNE.START_COAL, fares: 0, perks: [], upgrades: [], rescued: [], px: 0, pz: 4, worlds, stop: undefined as unknown as Stop};
  r.stop = newStop(r, rescuedBefore);
  return r;
}

/** Lay out one stop. Coal always sits 40–120 m out, so an average run can always refuel. */
export function newStop(r: Run, exclude: string[] = []): Stop {
  const rand = rng(r.seed * 31 + r.index * 7919 + 1), things: Thing[] = [];
  const place = (kind: Kind, min: number, max: number, value: number, extra: Partial<Thing> = {}) => {
    const a = rand() * Math.PI * 2, d = min + rand() * (max - min);
    things.push({id: things.length, kind, x: Math.cos(a) * d, z: Math.sin(a) * d + (Math.sin(a) < 0 ? -6 : 6), value, state: 'world', ...extra});
  };
  for (let i = 0; i < TUNE.COAL; i++) place('coal', 40, 120, 1);
  for (let i = 0; i < TUNE.CARGO; i++) { const d = 20 + i * 14; place('cargo', d, d + 12, 6 + Math.round(d / 9)); }
  const taken = new Set([...exclude, ...r.rescued]), pool = roster.passengers.filter((p) => !taken.has(p.name));
  const perks: Perk[] = ['stoker', 'porter', 'lookout', 'conductor'];
  for (let i = 0; i < TUNE.PEOPLE && pool.length; i++) {
    const p = pool.splice(Math.floor(rand() * pool.length), 1)[0]!;
    place('person', 30 + i * 30, 50 + i * 30, 0, {name: p.name, perk: perks[Math.floor(rand() * perks.length)]});
  }
  const wa = rand() * Math.PI * 2, world = r.worlds[r.index % r.worlds.length]!;
  return {world, t: 0, things, wind: world === 'gale' ? [Math.cos(wa) * TUNE.GALE, Math.sin(wa) * TUNE.GALE] : [0, 0], whistles: 0, done: false};
}

const dist = (x: number, z: number) => Math.hypot(x, z);
function load(r: Run, t: Thing, ev: Event[]) {
  t.state = 'loaded';
  if (t.kind === 'coal') r.coal++;
  if (t.kind === 'cargo') r.fares += t.value;
  if (t.kind === 'person') { r.rescued.push(t.name!); r.perks.push(t.perk!); }
  ev.push({type: 'load', kind: t.kind, text: t.kind === 'coal' ? '+1 coal' : t.kind === 'cargo' ? `+${t.value} fares` : `${t.name} is aboard. ${PERKS[t.perk!]}`});
}

/** Press E: load at the door, drop, pick up, or ask a passenger to follow. */
export function interact(r: Run): Event[] {
  const ev: Event[] = [], h = held(r), atDoor = dist(r.px, r.pz) < TUNE.DOOR_R;
  if (h && atDoor) { load(r, h, ev); return ev; }
  if (h) { h.state = 'world'; h.x = r.px; h.z = r.pz; return ev; }
  const near = r.stop.things.filter((t) => (t.state === 'world' || t.state === 'waiting') && dist(t.x - r.px, t.z - r.pz) < TUNE.REACH)
    .sort((a, b) => dist(a.x - r.px, a.z - r.pz) - dist(b.x - r.px, b.z - r.pz))[0];
  if (!near) return ev;
  if (near.kind === 'person') { near.state = 'following'; ev.push({type: 'follow', kind: 'person', text: `${near.name} follows you. Don't sprint off.`}); }
  else { near.state = 'held'; ev.push({type: 'pickup', kind: near.kind, text: near.kind === 'coal' ? 'Coal: fuel for the next jump' : `Cargo worth ${near.value} fares`}); }
  return ev;
}

/** Advance the stop by dt seconds. The caller has already moved the player (px, pz). */
export function tick(r: Run, dt: number): Event[] {
  const ev: Event[] = [], s = r.stop;
  if (s.done || r.outcome) return ev;
  const before = timeLeft(r); s.t += dt; const left = timeLeft(r), rad = radius(r);
  if (before > TUNE.UNRAVEL_AT && left <= TUNE.UNRAVEL_AT) ev.push({type: 'unravel', text: 'The world is unravelling. Get back before it reaches you.'});
  for (const w of [TUNE.WHISTLE_1, TUNE.WHISTLE_2]) if (before > w && left <= w) ev.push({type: 'whistle', text: `Whistle: ${w} seconds to departure`});
  const h = held(r);
  if (h) { h.x = r.px; h.z = r.pz; }
  for (const t of s.things) {
    if (t.state === 'following') {
      const dx = r.px - t.x, dz = r.pz - t.z, d = Math.hypot(dx, dz);
      if (d > TUNE.LEASH) { t.state = 'waiting'; ev.push({type: 'wait', kind: 'person', text: `${t.name} lost you and is waiting`}); }
      else if (d > 1.8) { const step = Math.min(d - 1.8, TUNE.PASSENGER_SPEED * dt); t.x += (dx / d) * step; t.z += (dz / d) * step; }
      if (t.state === 'following' && dist(t.x, t.z) < TUNE.DOOR_R) load(r, t, ev);
    }
    if ((t.state === 'world' || t.state === 'waiting' || t.state === 'following') && dist(t.x, t.z) > rad) {
      t.state = 'lost'; ev.push({type: 'lost', kind: t.kind, text: t.kind === 'person' ? `${t.name} was lost to the edge` : 'A crate fell into the void'});
    }
  }
  const pd = dist(r.px, r.pz);
  if (pd > rad - 0.5) {
    // throw the player inward, but never through the door at departure
    const k = Math.max(rad - TUNE.SHOVE, rad * 0.6) / pd; r.px *= k; r.pz *= k;
    if (h) h.state = 'lost';
    ev.push({type: 'shove', text: h ? 'The edge threw you back, and your crate is gone' : 'The edge threw you back'});
  }
  if (left <= 0) depart(r, ev);
  return ev;
}

function depart(r: Run, ev: Event[]) {
  const s = r.stop; s.done = true;
  const aboard = dist(r.px, r.pz) < TUNE.DOOR_R;
  for (const t of s.things) if (t.state === 'following' && dist(t.x, t.z) < TUNE.DOOR_R + 3) load(r, t, ev);
  if (!aboard) { r.outcome = 'stranded'; ev.push({type: 'depart', text: 'The doors shut without you. Stranded.'}); return; }
  let need = jumpCost(r);
  while (r.coal < need && r.fares >= TUNE.BURN_FARES) { r.fares -= TUNE.BURN_FARES; need--; ev.push({type: 'burn', text: `Short of coal: burnt ${TUNE.BURN_FARES} fares of cargo`}); }
  if (r.coal < need) { r.outcome = 'stalled'; ev.push({type: 'depart', text: 'Not enough coal. The train stalls between worlds.'}); return; }
  r.coal -= need;
  if (r.index + 1 >= TUNE.STOPS) { r.outcome = 'arrived'; ev.push({type: 'depart', text: 'Next stop: Greyhaven'}); return; }
  ev.push({type: 'depart', text: 'Departing'});
}

/** Between stops: buy upgrades, then roll into the next world. */
export function buy(r: Run, u: Upgrade) {
  const c = UPGRADES[u].cost; if (r.fares < c) return false;
  r.fares -= c; r.upgrades.push(u); return true;
}
export function nextStop(r: Run) { r.index++; r.px = 0; r.pz = 4; r.stop = newStop(r); }
