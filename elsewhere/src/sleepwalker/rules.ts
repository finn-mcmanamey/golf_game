// SLEEPWALKER rules: pure and deterministic (seeded RNG, fixed 60 Hz tick), so bots and tests can replay any night.
// Units are tiles. x runs east, y runs south. The renderer reads this state and never writes it.

export const DT = 1 / 60;

/** Every tuning number in one place (design/sleepwalker.md, Feel and MVP content). */
export const TUNE = {
  MOVE_SPEED: 4.2, DASH_SPEED: 11, DASH_TIME: 0.16, DASH_IFRAMES: 0.2, DASH_COOLDOWN: 0.55,
  SWING_RANGE: 1.5, SWING_ARC: (110 * Math.PI) / 180, SWING_COOLDOWN: 0.32, PARRY_WINDOW: 0.2,
  LUCIDITY_PER_PARRY: 34, LUCIDITY_PER_KILL: 10, LUCIDITY_COST: 100, MUD_SLOW: 0.55, DRIFT_PERIOD: [20, 12, 10],
  HP_BASE: 100, HP_PER_DEBT: 15, MAX_DEBT: 3, MAX_INJURIES: 3, PREP_POINTS: 3,
  HITSTOP_LIGHT: 3, HITSTOP_HEAVY: 8, BODY_STEP_TIME: 0.14, RADIUS: 0.3,
  BILL: {hp: 1, speed: 3.6, orbit: 2.3, windup: 0.45, diveSpeed: 8, diveTime: 0.35, recover: 0.6, dmg: 4, push: 1, max: 9},
  WARDROBE: {hp: 6, speed: 1.3, reach: 1.6, windup: 0.9, radius: 1.8, recover: 1.2, dmg: 16, push: 3},
  TOOTH: {shadow: 1.0, radius: 0.6, dmg: 6, push: 1},
};

// ---- The house ---------------------------------------------------------------------------------
// # wall · floor · b loft bed · c couch · s stairs · k stove · h hearth · f front door · d door · t table
export const MAP = [
  '################',
  '#b.....#.....kk#',
  '#..ss..#.......#',
  '#..ss..d.......#',
  '#......#...t...#',
  '####d####d######',
  '#h.............#',
  '#..............#',
  '#c.....t.......#',
  '#c.............#',
  '######f#########',
];
export const W = MAP[0]!.length, H = MAP.length;
export const tileAt = (x: number, y: number): string => (x < 0 || y < 0 || x >= W || y >= H ? '#' : MAP[y]![x]!);
/** Reads a distance field; -1 means unreached or off the map. */
export const at = (a: Int16Array, k: number) => a[k] ?? -1;
export const key = (x: number, y: number) => y * W + x;

export type Hazard = 'stairs' | 'stove' | 'hearth' | 'door';
export const HAZARD: Record<string, Hazard> = {s: 'stairs', k: 'stove', h: 'hearth', f: 'door'};
export const BEDS = {loft: {x: 1, y: 1, name: 'loft bed'}, couch: {x: 1, y: 8, name: 'couch'}};
export type Bed = keyof typeof BEDS;
export const DOORS = [{x: 7, y: 3, name: 'loft ↔ kitchen'}, {x: 4, y: 5, name: 'loft ↔ lounge'}, {x: 9, y: 5, name: 'kitchen ↔ lounge'}];
/** Where nightmares climb out. Spawns use one in the dreamer's part of the house, so locking doors never empties a night. */
const RIFTS = [{x: 6, y: 1}, {x: 14, y: 4}, {x: 13, y: 8}, {x: 6, y: 9}];

// ---- Run state (days, prep, injuries) -----------------------------------------------------------
export interface Prep { locked: number[]; rugs: number[]; pillows: boolean }
export interface Run {
  seed: number; night: number; injuries: number; debt: number; clean: number;
  prep: Prep; points: number; bed: Bed; log: string[]; over: boolean;
}
export const NIGHTS = 3;
export const CLUES = [
  'The paper bats are envelopes. They are all addressed to Mum.',
  'The wardrobe smells of Grandad’s coat. It was moved into your room the week he left.',
  'Every falling tooth is one you have not lost yet. You are scared of growing up too fast.',
];

export function newRun(seed = 1): Run {
  return {seed, night: 0, injuries: 0, debt: 0, clean: 0, prep: {locked: [], rugs: [], pillows: false}, points: TUNE.PREP_POINTS, bed: 'loft', log: [], over: false};
}

export type PrepAction = {kind: 'lock'; door: number} | {kind: 'rug'; x: number; y: number} | {kind: 'pillows'} | {kind: 'tend'};
export const PREP_COST = {lock: 1, rug: 1, pillows: 1, tend: 2} as const;

/** Applies one day action; returns false (and changes nothing) if it isn't allowed. Re-applying a lock or rug undoes it. */
export function prep(run: Run, a: PrepAction): boolean {
  const p = run.prep;
  if (a.kind === 'lock') {
    const d = DOORS[a.door]; if (!d) return false;
    const k = key(d.x, d.y), i = p.locked.indexOf(k);
    if (i >= 0) { p.locked.splice(i, 1); run.points++; return true; }
    if (run.points < 1) return false;
    p.locked.push(k); run.points--; return true;
  }
  if (a.kind === 'rug') {
    const k = key(a.x, a.y), i = p.rugs.indexOf(k);
    if (i >= 0) { p.rugs.splice(i, 1); run.points++; return true; }
    if (run.points < 1 || tileAt(a.x, a.y) !== '.') return false;
    p.rugs.push(k); run.points--; return true;
  }
  if (a.kind === 'pillows') {
    if (p.pillows) { p.pillows = false; run.points++; return true; }
    if (run.points < 1) return false;
    p.pillows = true; run.points--; return true;
  }
  if (run.points < 2 || run.injuries === 0) return false;
  run.injuries--; run.points -= 2; return true;
}

// ---- Passability ---------------------------------------------------------------------------------
/** Solid for the dreamer and the nightmares: walls, tables, locked doors and the front door's frame. */
export function solid(p: Prep, x: number, y: number): boolean {
  const t = tileAt(x, y);
  return t === '#' || t === 't' || t === 'f' || (t === 'd' && p.locked.includes(key(x, y)));
}
/** The body can shuffle out of the front door, but never through a locked door, wall or table. */
const bodyBlocked = (p: Prep, x: number, y: number) => { const t = tileAt(x, y); return t !== 'f' && solid(p, x, y); };

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
/** Breadth-first distances over a passability test, from one start tile. */
export function bfs(from: {x: number; y: number}, open: (x: number, y: number) => boolean, stopAtHazards = false): Int16Array {
  const dist = new Int16Array(W * H).fill(-1), q = [key(from.x, from.y)];
  dist[q[0]!] = 0;
  for (let i = 0; i < q.length; i++) {
    const cur = q[i]!, x = cur % W, y = (cur / W) | 0;
    if (stopAtHazards && i > 0 && HAZARD[tileAt(x, y)]) continue; // paths stop at a hazard: the body never walks through one
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy, k = key(nx, ny);
      if (at(dist, k) < 0 && open(nx, ny) && nx >= 0 && ny >= 0 && nx < W && ny < H) { dist[k] = at(dist, cur) + 1; q.push(k); }
    }
  }
  return dist;
}
/** The path the sleepwalking body drifts along: to the nearest hazard it can reach. Empty if none. */
export function driftPath(p: Prep, from: {x: number; y: number}): {x: number; y: number}[] {
  const dist = bfs(from, (x, y) => !bodyBlocked(p, x, y), true);
  let best = -1;
  for (let k = 0; k < W * H; k++) if (at(dist, k) > 0 && HAZARD[tileAt(k % W, (k / W) | 0)] && (best < 0 || at(dist, k) < at(dist, best))) best = k;
  if (best < 0) return [];
  const path = [];
  for (let k = best; at(dist, k) > 0;) {
    path.unshift({x: k % W, y: (k / W) | 0});
    const x = k % W, y = (k / W) | 0, want = at(dist, k) - 1;
    k = DIRS.map(([dx, dy]) => key(x + dx, y + dy)).find((n) => at(dist, n) === want)!;
  }
  return path;
}

// ---- Night state -----------------------------------------------------------------------------------
export type EnemyKind = 'bill' | 'wardrobe';
export interface Enemy { id: number; kind: EnemyKind; x: number; y: number; hp: number; state: 'move' | 'windup' | 'dive' | 'recover' | 'stun'; t: number; dx: number; dy: number; cd: number }
export interface Tooth { x: number; y: number; t: number }
export interface Input { mx: number; my: number; aim: number; swing: boolean; dash: boolean; block: boolean; lucid: boolean }
export type FxKind = 'swing' | 'kill' | 'hit' | 'block' | 'parry' | 'dash' | 'push' | 'bump' | 'rug' | 'drift' | 'lucid' | 'slam' | 'tooth' | 'spawn' | 'alarm' | 'hazard';
export interface Fx { kind: FxKind; x: number; y: number; heavy?: boolean }
export type Outcome = {kind: 'dawn'} | {kind: 'hazard'; hazard: Hazard} | {kind: 'panic'};

export interface Night {
  t: number; len: number; rng: number; prep: Prep; nightNo: number; bed: Bed;
  me: {x: number; y: number; hp: number; maxHp: number; aim: number; mvx: number; mvy: number; dash: number; dashCd: number; iframes: number; swingCd: number; swingT: number; blockAt: number; blocking: boolean; lucidity: number};
  body: {x: number; y: number; drift: number; moves: {x: number; y: number; at: number}[]};
  enemies: Enemy[]; teeth: Tooth[]; nextId: number; hitstop: number; schedule: {t: number; kind: 'bill' | 'trio' | 'wardrobe' | 'tooth'}[];
  fx: Fx[]; outcome: Outcome | null; stats: {hits: number; parries: number; pushes: number; kills: number};
}

function rand(n: Night): number { // mulberry32
  let t = (n.rng = (n.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Night 1 teaches bills alone; 2 adds the Wardrobe; 3 adds Tooth Rain. */
export function schedule(nightNo: number): {len: number; events: Night['schedule']} {
  const ev: Night['schedule'] = [];
  const trios = (from: number, every: number, until: number) => { for (let t = from; t < until; t += every) ev.push({t, kind: 'trio'}); };
  if (nightNo === 0) { ev.push({t: 2, kind: 'bill'}); trios(10, 12, 66); return {len: 70, events: ev}; }
  if (nightNo === 1) { trios(5, 14, 70); ev.push({t: 10, kind: 'wardrobe'}, {t: 45, kind: 'wardrobe'}); return {len: 75, events: ev.sort((a, b) => a.t - b.t)}; }
  trios(5, 13, 76); ev.push({t: 12, kind: 'wardrobe'}, {t: 50, kind: 'wardrobe'});
  for (let t = 15; t < 78; t += 3) ev.push({t, kind: 'tooth'});
  return {len: 80, events: ev.sort((a, b) => a.t - b.t)};
}

export function startNight(run: Run): Night {
  const bed = BEDS[run.bed], {len, events} = schedule(run.night);
  const maxHp = TUNE.HP_BASE - TUNE.HP_PER_DEBT * run.debt;
  return {
    t: 0, len, rng: (run.seed * 7919 + run.night * 104729) | 0, prep: run.prep, nightNo: run.night, bed: run.bed,
    me: {x: bed.x + 1.5, y: bed.y + 0.5, hp: maxHp, maxHp, aim: 0, mvx: 0, mvy: 0, dash: 0, dashCd: 0, iframes: 0, swingCd: 0, swingT: 0, blockAt: -9, blocking: false, lucidity: 0},
    body: {x: bed.x, y: bed.y, drift: 0, moves: []}, enemies: [], teeth: [], nextId: 1, hitstop: 0, schedule: events,
    fx: [], outcome: null, stats: {hits: 0, parries: 0, pushes: 0, kills: 0},
  };
}

// ---- Movement helpers --------------------------------------------------------------------------------
const mud = (n: Night, x: number, y: number) => n.prep.rugs.includes(key(Math.floor(x), Math.floor(y)));
/** Moves a circle through the grid, sliding along solid tiles one axis at a time. */
function slide(n: Night, o: {x: number; y: number}, dx: number, dy: number, r: number) {
  const free = (x: number, y: number) => {
    for (const [cx, cy] of [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]] as const) if (solid(n.prep, Math.floor(cx), Math.floor(cy))) return false;
    return true;
  };
  if (free(o.x + dx, o.y)) o.x += dx;
  if (free(o.x, o.y + dy)) o.y += dy;
}
/** Snaps a vector to the nearest of the 4 grid directions: how a hit's angle becomes one step of the body. */
export function snap(dx: number, dy: number): [number, number] {
  if (dx === 0 && dy === 0) return [0, 1];
  return Math.abs(dx) >= Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
}

// ---- The body ------------------------------------------------------------------------------------------
/** Pushes the body `steps` tiles. Walls stop it, a rug catches it, a hazard ends the night. */
export function pushBody(n: Night, dir: [number, number], steps: number, why: FxKind = 'push') {
  const b = n.body;
  for (let i = 0; i < steps && !n.outcome; i++) {
    const nx = b.x + dir[0], ny = b.y + dir[1];
    if (bodyBlocked(n.prep, nx, ny)) { n.fx.push({kind: 'bump', x: b.x + 0.5, y: b.y + 0.5}); return; }
    b.x = nx; b.y = ny; b.moves.push({x: nx, y: ny, at: n.t}); n.stats.pushes++;
    n.fx.push({kind: why, x: nx + 0.5, y: ny + 0.5});
    const hz = HAZARD[tileAt(nx, ny)];
    if (hz) { n.outcome = {kind: 'hazard', hazard: hz}; n.fx.push({kind: 'hazard', x: nx + 0.5, y: ny + 0.5}); return; }
    if (n.prep.rugs.includes(key(nx, ny))) { n.fx.push({kind: 'rug', x: nx + 0.5, y: ny + 0.5}); return; }
  }
}

/** Resolves a hit on the dreamer. `from` is where the blow came from, or a direction for teeth. */
function hitMe(n: Night, dmg: number, push: number, dir: [number, number], heavy: boolean, src?: Enemy) {
  const me = n.me;
  if (me.iframes > 0) return;
  if (me.blocking && n.t - me.blockAt <= TUNE.PARRY_WINDOW) { // perfect parry: nothing lands, lucidity banks
    me.lucidity = Math.min(TUNE.LUCIDITY_COST, me.lucidity + TUNE.LUCIDITY_PER_PARRY);
    n.stats.parries++; n.fx.push({kind: 'parry', x: me.x, y: me.y});
    if (src) { src.state = 'stun'; src.t = src.kind === 'bill' ? 0.6 : 1.0; }
    n.hitstop = TUNE.HITSTOP_LIGHT; return;
  }
  me.hp -= me.blocking ? dmg / 2 : dmg; me.iframes = 0.25; n.stats.hits++;
  n.fx.push({kind: me.blocking ? 'block' : 'hit', x: me.x, y: me.y, heavy});
  n.hitstop = heavy ? TUNE.HITSTOP_HEAVY : TUNE.HITSTOP_LIGHT;
  pushBody(n, dir, push);
  if (me.hp <= 0 && !n.outcome) n.outcome = {kind: 'panic'};
}

// ---- Spawning -------------------------------------------------------------------------------------------
function spawnPoint(n: Night) {
  const reach = bfs({x: Math.floor(n.me.x), y: Math.floor(n.me.y)}, (x, y) => !solid(n.prep, x, y));
  const ok = RIFTS.filter((r) => at(reach, key(r.x, r.y)) >= 0);
  const pool = ok.length ? ok : RIFTS;
  let best = pool[0]!, far = -1;
  for (const r of pool) { const d = Math.hypot(r.x + 0.5 - n.me.x, r.y + 0.5 - n.me.y) + rand(n) * 2; if (d > far) { far = d; best = r; } }
  return best;
}
function spawn(n: Night, kind: EnemyKind) {
  if (kind === 'bill' && n.enemies.filter((e) => e.kind === 'bill').length >= TUNE.BILL.max) return;
  const s = spawnPoint(n), T = kind === 'bill' ? TUNE.BILL : TUNE.WARDROBE;
  const e: Enemy = {id: n.nextId++, kind, x: s.x + 0.3 + rand(n) * 0.4, y: s.y + 0.3 + rand(n) * 0.4, hp: T.hp, state: 'move', t: 0, dx: 0, dy: 0, cd: 0.8 + rand(n) * 1.2};
  n.enemies.push(e); n.fx.push({kind: 'spawn', x: e.x, y: e.y});
}

// ---- Enemy brains -----------------------------------------------------------------------------------------
let flow: Int16Array | null = null;
/** Steers toward the dreamer through doorways using a distance field, then directly once close. */
function steer(n: Night, e: Enemy, speed: number, keepAway = 0) {
  const me = n.me, dx = me.x - e.x, dy = me.y - e.y, d = Math.hypot(dx, dy) || 1;
  let tx = dx / d, ty = dy / d;
  const ex = Math.floor(e.x), ey = Math.floor(e.y);
  if (keepAway && d < keepAway + 0.6) { // bills circle at their orbit (drifting outward if too close) until they dive
    const out = d < keepAway ? -0.7 : 0; const cw = e.id % 2 ? 1 : -1;
    const ox = -ty * cw + tx * out, oy = tx * cw + ty * out, l = Math.hypot(ox, oy) || 1; tx = ox / l; ty = oy / l;
  } else if (flow && at(flow, key(ex, ey)) > 1) {
    let best = at(flow, key(ex, ey));
    for (const [ox, oy] of DIRS) { const v = at(flow, key(ex + ox, ey + oy)); if (v >= 0 && v < best) { best = v; tx = ex + ox + 0.5 - e.x; ty = ey + oy + 0.5 - e.y; } }
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
  }
  const v = speed * DT * (mud(n, e.x, e.y) ? TUNE.MUD_SLOW : 1);
  slide(n, e, tx * v, ty * v, 0.25);
}

function bill(n: Night, e: Enemy) {
  const B = TUNE.BILL, me = n.me, d = Math.hypot(me.x - e.x, me.y - e.y);
  e.t -= DT;
  if (e.state === 'move') {
    steer(n, e, B.speed, B.orbit);
    e.cd -= DT;
    if (e.cd <= 0 && d < B.orbit + 1.2 && at(flow!, key(Math.floor(e.x), Math.floor(e.y))) <= 3) {
      e.state = 'windup'; e.t = B.windup; e.dx = (me.x - e.x) / d; e.dy = (me.y - e.y) / d; // the dive line locks at windup: dodge sideways
    }
  } else if (e.state === 'windup') { if (e.t <= 0) { e.state = 'dive'; e.t = B.diveTime; } }
  else if (e.state === 'dive') {
    const v = B.diveSpeed * DT; const ox = e.x, oy = e.y;
    slide(n, e, e.dx * v, e.dy * v, 0.2);
    if (Math.hypot(me.x - e.x, me.y - e.y) < 0.5) { hitMe(n, B.dmg, B.push, snap(me.x - ox, me.y - oy), false, e); if (e.state === 'dive') { e.state = 'recover'; e.t = B.recover; } }
    else if (e.t <= 0) { e.state = 'recover'; e.t = B.recover; }
  } else if (e.t <= 0) { e.state = 'move'; e.cd = 1.2 + rand(n) * 1.2; }
}

function wardrobe(n: Night, e: Enemy) {
  const Wd = TUNE.WARDROBE, me = n.me, d = Math.hypot(me.x - e.x, me.y - e.y);
  e.t -= DT;
  if (e.state === 'move') { steer(n, e, Wd.speed); if (d < Wd.reach) { e.state = 'windup'; e.t = Wd.windup; } }
  else if (e.state === 'windup') {
    if (e.t <= 0) {
      n.fx.push({kind: 'slam', x: e.x, y: e.y, heavy: true});
      if (d < Wd.radius) hitMe(n, Wd.dmg, Wd.push, snap(me.x - e.x, me.y - e.y), true, e);
      if (e.state === 'windup') { e.state = 'recover'; e.t = Wd.recover; }
    }
  } else if (e.t <= 0) e.state = 'move';
}

// ---- The tick -----------------------------------------------------------------------------------------------
export function step(n: Night, input: Input) {
  n.fx.length = 0;
  if (n.outcome) return;
  if (n.hitstop > 0) { n.hitstop--; return; }
  const me = n.me;
  n.t += DT;
  while (n.schedule.length && n.schedule[0]!.t <= n.t) {
    const ev = n.schedule.shift()!;
    if (ev.kind === 'trio') for (let i = 0; i < 3; i++) spawn(n, 'bill');
    else if (ev.kind === 'tooth') {
      const lead = Math.hypot(me.mvx, me.mvy) > 0 ? 0.8 : 0;
      n.teeth.push({x: me.x + me.mvx * lead + (rand(n) - 0.5) * 2.4, y: me.y + me.mvy * lead + (rand(n) - 0.5) * 2.4, t: TUNE.TOOTH.shadow});
    } else spawn(n, ev.kind);
  }
  flow = bfs({x: Math.floor(me.x), y: Math.floor(me.y)}, (x, y) => !solid(n.prep, x, y));

  // you
  me.aim = input.aim;
  me.dashCd -= DT; me.iframes -= DT; me.swingCd -= DT; me.swingT -= DT;
  const ml = Math.hypot(input.mx, input.my);
  if (ml > 0) { me.mvx = input.mx / ml; me.mvy = input.my / ml; } else { me.mvx = 0; me.mvy = 0; }
  if (input.dash && me.dashCd <= 0) {
    me.dash = TUNE.DASH_TIME; me.dashCd = TUNE.DASH_COOLDOWN; me.iframes = TUNE.DASH_IFRAMES;
    if (!ml) { me.mvx = Math.cos(me.aim); me.mvy = Math.sin(me.aim); }
    n.fx.push({kind: 'dash', x: me.x, y: me.y});
  }
  if (input.block && !me.blocking) me.blockAt = n.t;
  me.blocking = input.block && me.dash <= 0;
  const slow = mud(n, me.x, me.y) ? TUNE.MUD_SLOW : 1;
  if (me.dash > 0) { me.dash -= DT; slide(n, me, me.mvx * TUNE.DASH_SPEED * DT * slow, me.mvy * TUNE.DASH_SPEED * DT * slow, TUNE.RADIUS); }
  else slide(n, me, me.mvx * TUNE.MOVE_SPEED * DT * slow * (me.blocking ? 0.5 : 1), me.mvy * TUNE.MOVE_SPEED * DT * slow * (me.blocking ? 0.5 : 1), TUNE.RADIUS);

  if (input.swing && me.swingCd <= 0 && !me.blocking) {
    me.swingCd = TUNE.SWING_COOLDOWN; me.swingT = 0.12; n.fx.push({kind: 'swing', x: me.x, y: me.y});
    for (const e of n.enemies) {
      const dx = e.x - me.x, dy = e.y - me.y, d = Math.hypot(dx, dy);
      let da = Math.atan2(dy, dx) - me.aim; da = Math.atan2(Math.sin(da), Math.cos(da));
      if (d < TUNE.SWING_RANGE + (e.kind === 'wardrobe' ? 0.35 : 0) && Math.abs(da) < TUNE.SWING_ARC / 2) {
        e.hp--; n.hitstop = Math.max(n.hitstop, 2);
        if (e.kind === 'wardrobe') slide(n, e, (dx / d) * 0.15, (dy / d) * 0.15, 0.25);
        n.fx.push({kind: e.hp <= 0 ? 'kill' : 'hit', x: e.x, y: e.y});
      }
    }
    const before = n.enemies.length;
    n.enemies = n.enemies.filter((e) => e.hp > 0);
    n.stats.kills += before - n.enemies.length;
    me.lucidity = Math.min(TUNE.LUCIDITY_COST, me.lucidity + (before - n.enemies.length) * TUNE.LUCIDITY_PER_KILL);
  }
  if (input.lucid && me.lucidity >= TUNE.LUCIDITY_COST) { // spend lucidity: one deliberate step back toward bed
    const bed = BEDS[n.bed], dist = bfs(bed, (x, y) => !bodyBlocked(n.prep, x, y) && !HAZARD[tileAt(x, y)]);
    const here = at(dist, key(n.body.x, n.body.y));
    const nxt = DIRS.find(([dx, dy]) => { const v = at(dist, key(n.body.x + dx, n.body.y + dy)); return v >= 0 && (here < 0 || v < here); });
    if (nxt) { me.lucidity -= TUNE.LUCIDITY_COST; n.body.x += nxt[0]; n.body.y += nxt[1]; n.body.moves.push({x: n.body.x, y: n.body.y, at: n.t}); n.fx.push({kind: 'lucid', x: n.body.x + 0.5, y: n.body.y + 0.5}); }
  }

  // nightmares
  for (const e of n.enemies) {
    if (e.state === 'stun') { e.t -= DT; if (e.t <= 0) { e.state = 'move'; e.cd = 1; } continue; }
    if (e.kind === 'bill') bill(n, e); else wardrobe(n, e);
    if (n.outcome || n.hitstop) break;
  }
  for (const th of n.teeth) {
    th.t -= DT;
    if (th.t <= 0) {
      n.fx.push({kind: 'tooth', x: th.x, y: th.y});
      if (Math.hypot(me.x - th.x, me.y - th.y) < TUNE.TOOTH.radius) {
        const dir: [number, number] = me.mvx || me.mvy ? snap(me.mvx, me.mvy) : snap(Math.cos(me.aim), Math.sin(me.aim));
        hitMe(n, TUNE.TOOTH.dmg, TUNE.TOOTH.push, dir, false); // teeth push the body the way *you* were going
      }
    }
  }
  n.teeth = n.teeth.filter((th) => th.t > 0);

  // the sleepwalk: the body drifts toward the nearest hazard on its own, unless it is lying on a rug
  if (!n.prep.rugs.includes(key(n.body.x, n.body.y))) n.body.drift += DT;
  if (n.body.drift >= (TUNE.DRIFT_PERIOD[n.nightNo] ?? 10) && !n.outcome) {
    n.body.drift = 0;
    const path = driftPath(n.prep, n.body);
    if (path[0]) pushBody(n, [path[0].x - n.body.x, path[0].y - n.body.y] as [number, number], 1, 'drift');
  }
  if (!n.outcome && n.t >= n.len) { n.outcome = {kind: 'dawn'}; n.fx.push({kind: 'alarm', x: me.x, y: me.y}); }
}

/** Where the next hit would most likely push the body: the threat closest to landing. Drawing and bots use it. */
export function nextPush(n: Night): {dir: [number, number]; steps: number; eta: number} | null {
  let best: {dir: [number, number]; steps: number; eta: number} | null = null;
  const me = n.me;
  for (const e of n.enemies) {
    const eta = e.state === 'windup' ? e.t + (e.kind === 'bill' ? 0.15 : 0) : e.state === 'dive' ? 0 : 1 + Math.hypot(me.x - e.x, me.y - e.y) / 3;
    if (!best || eta < best.eta) best = {dir: snap(me.x - e.x, me.y - e.y), steps: e.kind === 'bill' ? TUNE.BILL.push : TUNE.WARDROBE.push, eta};
  }
  return best;
}

/** Applies a finished night to the run and returns a plain-words report with the cause and its counter. */
export function endNight(run: Run, n: Night): {title: string; lines: string[]} {
  const o = n.outcome!, lines: string[] = [];
  let title = '';
  if (o.kind === 'dawn') {
    title = 'Morning. You slept through.'; run.clean++; run.debt = Math.max(0, run.debt - 1);
    lines.push(`Clue: ${CLUES[run.night]}`);
  } else if (o.kind === 'panic') {
    title = 'You woke up screaming.'; run.debt = Math.min(TUNE.MAX_DEBT, run.debt + 1);
    lines.push('The nightmares wore you down. Dash through dives and parry (tap block just before a hit) to take less damage.', 'Sleep debt +1: next night you have less dream health.');
  } else {
    const hz = o.hazard;
    if (hz === 'stairs') {
      const hurt = run.prep.pillows ? 1 : 2; run.injuries += hurt;
      title = run.prep.pillows ? 'You tumbled down the stairs onto the pillows.' : 'You fell down the stairs.';
      lines.push(`Injuries +${hurt}. A rug in front of the stairs catches a push; pillows soften the fall.`);
    } else if (hz === 'door') {
      title = 'You woke up on the front lawn.'; run.debt = Math.min(TUNE.MAX_DEBT, run.debt + 1);
      lines.push('Sleep debt +1. Lock the door between your bed and the hall, or keep hits coming from the hall side.');
    } else {
      run.injuries++; title = hz === 'stove' ? 'You burned your hand on the stove.' : 'You stumbled into the hearth.';
      lines.push('Injuries +1. Lock the door to that room, or lay a rug in the way.');
    }
    lines.push('The nightmare keeps its secret tonight.');
  }
  lines.push(`You were hit ${n.stats.hits} times, parried ${n.stats.parries}, and your body moved ${n.stats.pushes} tiles.`);
  run.log.push(title);
  run.night++; run.points = TUNE.PREP_POINTS; run.prep = {locked: [], rugs: [], pillows: false}; // the family tidies up each morning
  if (run.injuries >= TUNE.MAX_INJURIES || run.night >= NIGHTS) run.over = true;
  return {title, lines};
}
