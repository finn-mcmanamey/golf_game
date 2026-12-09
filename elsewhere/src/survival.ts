// M4 survival (PH041–PH050): water quality, spoilage, wetness, clothing, sleep, injury, illness, hazards.
// Pure and deterministic like sim.ts: every chance roll is a hash of seed and minute.
import {hash, give, item, raining, hourOf, day, type State, type Ctx, type ItemId} from './sim';

const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
const roll = (s: State, salt: number) => hash(s.seed, Math.floor(s.minute), salt);

// --- weather and seasons (PH044) ---------------------------------------------------------
export const SEASONS = [['autumn', -2], ['winter', -8], ['spring', 0], ['summer', 5]] as const;
export const season = (d: number) => SEASONS[Math.floor(d / 15) % 4]!;
/** Wind strength 0..1, changing every two hours. */
export const wind = (seed: number, minute: number) => hash(seed, Math.floor(minute / 120), 11);
/** River flood level 0..3: how many of the last three weather blocks were rainy. In spate at 2+. */
export const flood = (seed: number, minute: number) => [0, 180, 360].filter((d) => raining(seed, minute - d)).length;
export const inSpate = (s: State) => flood(s.seed, s.minute) >= 2;

// --- food freshness (PH043): 1 fresh, 0 rotten; the chest is a cool larder at half the rate ----
export const SHELF_H: Partial<Record<ItemId, number>> = {apple: 120, berries: 48, bread: 72, fish: 12, cookedfish: 48};
export const freshKey = (id: ItemId, stash = false) => (stash ? `stash:${id}` : id);
export const freshness = (s: State, id: ItemId, stash = false) => s.fresh[freshKey(id, stash)] ?? 1;
export const spoiled = (s: State, id: ItemId) => !!SHELF_H[id] && freshness(s, id) < 0.2;

/** Blend a stack's freshness when units are added, so mixing old and new food averages out. */
export function blendFresh(s: State, id: ItemId, have: number, n: number, f: number, stash = false) {
  if (!SHELF_H[id] || n <= 0) return;
  const k = freshKey(id, stash);
  s.fresh[k] = have > 0 ? ((s.fresh[k] ?? 1) * have + f * n) / (have + n) : f;
}
function age(s: State) {
  for (const [id, h] of Object.entries(SHELF_H) as [ItemId, number][]) {
    if (s.inv[id]) s.fresh[id] = clamp((s.fresh[id] ?? 1) - 1 / h, 0, 1); else delete s.fresh[id];
    const k = freshKey(id, true);
    if (s.stash[id]) s.fresh[k] = clamp((s.fresh[k] ?? 1) - 0.5 / h, 0, 1); else delete s.fresh[k];
  }
}

// --- delayed outcomes (PH042, PH046): bad water and food make you ill hours later ----------
/** Schedule an illness 2–5 hours out with chance p. Returns whether it was scheduled. */
function risk(s: State, p: number, kind: 'gut' | 'infection', salt: number, minutes = 360) {
  if (roll(s, salt) >= p) return false;
  s.pending.push({at: s.minute + 120 + Math.floor(roll(s, salt + 1) * 180), kind, min: minutes});
  return true;
}

export function drinkRiver(s: State, medic: boolean): string {
  if (inSpate(s)) return 'The river is in spate: brown, fast and full of silt. Wait for it to drop.';
  s.needs.water = clamp(s.needs.water + 25);
  if (!medic) risk(s, 0.4, 'gut', 31);
  return medic ? 'You drink only where it runs clear over gravel. A trick from the ward.' : 'You drink from the river. Cold, a little silty. You hope it was clean.';
}
export function fillFlask(s: State): string {
  if (inSpate(s)) return 'The river is in spate. Any water you scoop now would be mostly mud.';
  give(s, 'rawwater', 1); return 'You fill a flask with river water. Boil it at a fire before you trust it.';
}
/** Fishing takes half an hour; catches depend on time of day and the river. */
export function fish(s: State): string {
  if (inSpate(s)) return 'Nothing bites in a river this muddy.';
  const h = hourOf(s), dawnDusk = (h > 5 && h < 9) || (h > 17 && h < 21);
  if (roll(s, 41) < (dawnDusk ? 0.75 : 0.4)) { give(s, 'fish', 1); return 'A trout! Cook it before you eat it.'; }
  return dawnDusk ? 'A bite, then nothing.' : 'Nothing. Fish bite best at dawn and dusk.';
}

/** Eat or drink a consumable, with freshness, raw food and unboiled water taken into account. */
export function consume(s: State, id: ItemId): string {
  const d = item(id), bad = spoiled(s, id), raw = id === 'fish' || id === 'rawwater';
  const k = bad ? 0.5 : 1;
  s.needs.food = clamp(s.needs.food + (d.food ?? 0) * k); s.needs.water = clamp(s.needs.water + (d.water ?? 0) * k);
  give(s, id, -1);
  // the outcome is delayed on purpose: you only find out hours later
  if (bad) risk(s, 0.6, 'gut', 33); else if (raw) risk(s, id === 'fish' ? 0.5 : 0.4, 'gut', 35);
  if (bad) return `The ${d.name.toLowerCase()} has turned. You eat it anyway.`;
  if (raw) return id === 'fish' ? 'You eat the trout raw. Chewy.' : 'You drink the unboiled river water.';
  return `You have the ${d.name.toLowerCase()}.`;
}

// --- fire (PH043, PH044, PH047): warms, dries, cooks and boils; can spread in dry forest ------
export function fire(s: State, ctx: Ctx, stove = false): string {
  if (stove && !s.inv.ember) return 'The stove burns ember ore. You have none.';
  if (!stove && raining(s.seed, s.minute) && !ctx.indoors && !ctx.underground) return 'Too wet to light a fire out here.';
  give(s, stove ? 'ember' : 'wood', -1);
  s.needs.warmth = clamp(s.needs.warmth + (stove ? 40 : 25)); s.wet = clamp(s.wet - 60);
  const cap = stove ? 6 : 3, cooked = Math.min(cap, s.inv.fish ?? 0), boiled = Math.min(cap, s.inv.rawwater ?? 0);
  if (cooked) { give(s, 'fish', -cooked); give(s, 'cookedfish', cooked); }
  if (boiled) { give(s, 'rawwater', -boiled); give(s, 'water', boiled); }
  const out = [stove ? 'The ember stove glows red. You warm through and dry out.' : 'You build a small fire, warm your hands and dry out.'];
  if (cooked) out.push(`You cook ${cooked} trout.`);
  if (boiled) out.push(`You boil ${boiled} flask${boiled > 1 ? 's' : ''} of river water. Safe now.`);
  if (!stove && ctx.world === 'overgrowth' && !ctx.indoors && roll(s, 51) < 0.3) {
    const douse: ItemId | null = s.inv.water ? 'water' : s.inv.rawwater ? 'rawwater' : null;
    if (douse) { give(s, douse, -1); out.push('Sparks catch the dry moss. You douse it with a flask.'); }
    else { hurt(s, 'burn', 30); out.push('Sparks catch the dry moss and flare up your sleeve. You are burned.'); }
  }
  return out.join(' ');
}

// --- injury (PH046, PH047) -----------------------------------------------------------------
export type Injury = 'sprain' | 'burn' | 'cut' | 'bruise';
export function hurt(s: State, kind: Injury, sev: number) {
  const cur = s.injury;
  s.injury = cur && cur.sev >= sev ? {...cur, sev: clamp(cur.sev + sev / 3)} : {kind, sev: clamp(sev), treated: false};
}
/** Hard landings hurt: impact speed in m/s from the movement code. */
export function fall(s: State, impact: number): string {
  if (impact <= 10) return '';
  const sev = Math.round((impact - 10) * 14);
  hurt(s, sev > 25 ? 'sprain' : 'bruise', sev);
  return sev > 25 ? 'You land badly and turn your ankle.' : 'A hard landing. That will bruise.';
}
export function treat(s: State, id: ItemId): string {
  if (id === 'bandage') {
    if (!s.injury) return 'You have no injury to dress.';
    give(s, 'bandage', -1); s.injury.treated = true; s.pending = s.pending.filter((p) => p.kind !== 'infection');
    return `You dress the ${s.injury.kind}. It will heal faster now.`;
  }
  if (!s.ill && !s.pending.length) return 'You feel well. Save the tonic.';
  give(s, 'tonic', -1); s.ill = Math.max(0, s.ill - 240); s.pending = s.pending.filter((p) => p.kind !== 'gut');
  return 'Bitter willowbark. Your stomach settles.';
}

/** How well you can work, 0.35..1 (PH044 "occupational ability"). Scales wages. */
export function ability(s: State) {
  const n = s.needs;
  const pen = (n.warmth < 30 ? 0.25 : 0) + (s.wet > 60 ? 0.15 : 0) + (n.rest < 20 ? 0.2 : 0) + (s.ill ? 0.3 : 0) + (s.injury ? s.injury.sev / 200 : 0);
  return Math.max(0.35, 1 - pen);
}
/** Movement multiplier from injuries: a bad sprain halves your speed. */
export const gait = (s: State) => (s.injury ? 1 - Math.min(0.5, s.injury.sev / (s.injury.kind === 'sprain' ? 100 : 250)) : 1);

// --- the per-minute body model (called from sim.tick) -----------------------------------------
export function body(s: State, f: number, ctx: Ctx, effTemp: number): 'slip' | 'sick' | null {
  const n = s.needs, sheltered = ctx.indoors || !!ctx.underground, h = hourOf(s);
  // wetness: rain and wading soak you, shelter and the Beneath's heat dry you (PH044)
  const rain = raining(s.seed, s.minute) && !sheltered ? (s.cape ? 8 : 35) : 0;
  const soak = (ctx.wading ? (inSpate(s) ? 300 : 150) : 0) + rain;
  s.wet = clamp(s.wet + f * (soak || -(sheltered || ctx.world === 'beneath' ? 40 : 12)));
  // sleep: quality depends on shelter, warmth and health; staying up late drains more (PH045)
  const quality = (ctx.indoors ? 1 : 0.55) * (n.warmth > 35 ? 1 : 0.6) * (s.ill ? 0.7 : 1);
  const lateNight = h < 5 ? 2 : 0;
  const drain = 4.5 + lateNight + (ctx.sprinting ? 6 : 0) + (s.carrying ? 3 : 0) + s.wet * 0.03 + (s.injury?.sev ?? 0) * 0.02;
  n.rest = clamp(n.rest + f * (ctx.sleeping ? 14 * quality : -drain));
  n.water = clamp(n.water - f * (6 + (ctx.sprinting ? 3 : 0) + (effTemp > 28 ? 6 : 0) + (s.ill ? 3 : 0)) * (ctx.sleeping ? 0.5 : 1));
  n.food = clamp(n.food - f * 4 * (s.ill ? 2 : 1) * (ctx.sleeping ? 0.5 : 1));
  n.warmth = clamp(n.warmth + f * (effTemp < 12 ? -(12 - effTemp) * 0.9 : 15));
  // illness worsens while dehydrated, otherwise runs its course (PH046)
  if (s.ill) s.ill = n.water < 25 ? s.ill + f * 30 : Math.max(0, s.ill - f * 60);
  // injuries heal, faster when dressed and asleep; an undressed deep wound can turn septic
  if (s.injury) {
    s.injury.sev -= f * (s.injury.treated ? 2.5 : 0.8) * (ctx.sleeping ? 2 : 1);
    if (s.injury.sev <= 0) s.injury = null;
  }
  let ev: 'slip' | 'sick' | null = null;
  const due = s.pending.filter((p) => p.at <= s.minute);
  if (due.length) { s.pending = s.pending.filter((p) => p.at > s.minute); for (const p of due) s.ill = Math.max(s.ill, p.min); ev = 'sick'; }
  // ice: sprinting on the Still's snowfield risks a fall (PH047); walking is safe
  if (ctx.world === 'still' && ctx.sprinting && !sheltered && roll(s, 61) < 0.04 * f * 60) { hurt(s, 'sprain', 25); ev = 'slip'; }
  return ev;
}
/** Hourly upkeep: food ages, open wounds may turn. */
export function hourlyBody(s: State) {
  age(s);
  const inj = s.injury;
  if (inj && !inj.treated && inj.sev > 25 && (inj.kind === 'cut' || inj.kind === 'burn') && !s.pending.some((p) => p.kind === 'infection')) risk(s, 0.08, 'infection', 71, 600);
}

/** Effective temperature against the body: clothing layers, wind and wetness (PH044). */
export function feltTemp(s: State, ctx: Ctx, air: number) {
  const out = !ctx.indoors && !ctx.underground;
  const chill = out ? 5 * wind(s.seed, s.minute) * (s.wet > 30 ? 1.5 : 1) * (s.wearing ? 0.5 : 1) * (s.cape ? 0.6 : 1) : 0;
  return air + (s.wearing ? 10 * s.coatCond / 100 : 0) + (s.cape ? 2 : 0) - 8 * s.wet / 100 - chill;
}

/** Visible risks where you stand, so they can be seen and avoided (PH047). */
export function hazards(s: State, ctx: Ctx, nearRiver: boolean): string[] {
  const out: string[] = [];
  if (nearRiver && inSpate(s)) out.push('river in spate');
  if (ctx.world === 'still' && !ctx.indoors) out.push('ice underfoot: walk, don\'t run');
  if (ctx.world === 'overgrowth' && !raining(s.seed, s.minute)) out.push('dry undergrowth: fires spread');
  if (s.wet > 50) out.push(`soaked ${Math.round(s.wet)}%`);
  return out;
}

/** Salvage and lattice glass have sharp edges (PH046). */
export function edges(s: State, res: ItemId): string {
  if ((res === 'salvage' || res === 'lattice') && roll(s, 81) < 0.15) { hurt(s, 'cut', 30); return ' A sharp edge opens your palm. Dress it.'; }
  return '';
}

/** Why you collapsed, for the death screen (PH049). */
export function cause(s: State): string {
  const n = s.needs, c: string[] = [];
  if (!n.water) c.push(s.ill ? 'dehydration from a stomach illness' : 'dehydration');
  if (!n.food) c.push('hunger');
  if (!n.warmth) c.push(s.wet > 50 ? 'cold, soaked through' : 'cold');
  if (!n.rest) c.push('exhaustion');
  return c.join(' and ') || 'strain';
}
export const seasonName = (s: State) => season(day(s))[0];
