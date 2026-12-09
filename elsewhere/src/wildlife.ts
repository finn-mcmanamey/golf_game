// PH048 wildlife: individuals with daily routines over an abstract population model.
// Positions are pure functions of (seed, animal, minute), so animals persist through any reload.
// No species is ever aggressive; animals only graze, rest and flee.
import {hash, ZONES, type WorldId, type ZoneId} from './sim';
import {FAR, FAR_IDS} from './far';

type P = [number, number];
type Active = 'dawn-dusk' | 'day' | 'night';
export interface Species {id: string; name: string; world: WorldId; active: Active; herd: number; K: number; size: [number, number, number]; color: number; flee: number; aggression: 0}

export const SPECIES: Species[] = [
  {id: 'deer',  name: 'Red deer',     world: 'familiar',   active: 'dawn-dusk', herd: 5, K: 8,  size: [0.5, 1.1, 1.4], color: 0x8a5a36, flee: 25, aggression: 0},
  {id: 'hare',  name: 'Brown hare',   world: 'familiar',   active: 'night',     herd: 1, K: 6,  size: [0.25, 0.3, 0.45], color: 0x7a6a50, flee: 12, aggression: 0},
  {id: 'crow',  name: 'Carrion crow', world: 'familiar',   active: 'day',       herd: 6, K: 10, size: [0.2, 0.25, 0.35], color: 0x1d1d22, flee: 8, aggression: 0},
  {id: 'stag',  name: 'Moss stag',    world: 'overgrowth', active: 'dawn-dusk', herd: 3, K: 5,  size: [0.6, 1.4, 1.7], color: 0x4f6b3a, flee: 30, aggression: 0},
  {id: 'ibex',  name: 'Snow ibex',    world: 'still',      active: 'day',       herd: 4, K: 6,  size: [0.45, 0.9, 1.1], color: 0xd8d2c4, flee: 30, aggression: 0},
  {id: 'heron', name: 'Grey heron',   world: 'drowned',    active: 'day',       herd: 3, K: 5,  size: [0.3, 1.0, 0.6], color: 0x9aa3a8, flee: 18, aggression: 0},
];

// Valley habitats: shelter (woods) and forage (meadows, orchard, riverbank)
const VALLEY: Record<string, {rest: P; feed: P}> = {
  deer: {rest: [-60, 165], feed: [-75, 90]},
  hare: {rest: [-140, 120], feed: [-90, 75]},
  crow: {rest: [20, 170], feed: [-80, 60]},
};

/** Logistic growth with seeded weather noise and a hunting/predation draw: the abstract ecosystem. */
export function population(seed: number, sp: Species, d: number): number {
  let n = sp.K * 0.75;
  for (let i = 1; i <= Math.min(d, 365); i++) n = Math.max(1, n + 0.08 * n * (1 - n / sp.K) - (hash(seed, i, sp.K, 401) - 0.5) * 0.8);
  return Math.round(n);
}

/** 0 at rest, 1 out foraging, by time of day and activity pattern. */
export function activity(sp: Species, h: number): number {
  const bell = (c: number, w: number) => Math.max(0, 1 - Math.abs(((h - c + 36) % 24) - 12) / w);
  return sp.active === 'day' ? bell(13, 6) : sp.active === 'night' ? bell(1, 5) : Math.max(bell(6.5, 2.5), bell(19.5, 2.5));
}

export interface Animal {id: string; sp: Species; x: number; z: number; heading: number}

/** Every animal that exists right now: valley species, plus the species of each zone's current world. */
export function animals(seed: number, minute: number, zones: Record<ZoneId, WorldId>): Animal[] {
  const d = Math.floor(minute / 1440), h = (minute % 1440) / 60, out: Animal[] = [];
  const place = (sp: Species, rest: P, feed: P, spread: number, key: string) => {
    const n = population(seed, sp, d), a = activity(sp, h);
    for (let i = 0; i < n; i++) {
      const g = Math.floor(i / sp.herd), r1 = hash(seed, i, g, 411), r2 = hash(seed, i, g, 412);
      const ox = (r1 - 0.5) * spread + g * 14, oz = (r2 - 0.5) * spread;
      const wob = minute / (30 + r1 * 20) + i;
      const x = rest[0] + (feed[0] - rest[0]) * a + ox + Math.sin(wob) * 2 * a;
      const z = rest[1] + (feed[1] - rest[1]) * a + oz + Math.cos(wob) * 2 * a;
      out.push({id: `${key}:${sp.id}:${i}`, sp, x, z, heading: wob + Math.PI / 2});
    }
  };
  for (const sp of SPECIES.filter((x) => x.world === 'familiar')) place(sp, VALLEY[sp.id]!.rest, VALLEY[sp.id]!.feed, 16, 'valley');
  for (const z of Object.keys(zones) as ZoneId[]) {
    const r = ZONES[z], cx = (r.minX + r.maxX) / 2, cz = (r.minZ + r.maxZ) / 2;
    for (const sp of SPECIES.filter((x) => x.world === zones[z])) place(sp, [cx + 25, cz + 25], [cx - 15, cz - 10], 18, z);
  }
  // Tier B: each far world's home region keeps its own herds, resting far out and feeding nearer the hub
  for (const w of FAR_IDS) for (const sp of SPECIES.filter((x) => x.world === w)) place(sp, [FAR[w].cx - 95, FAR[w].cz - 90], [FAR[w].cx + 70, FAR[w].cz - 75], 30, `far-${w}`);
  return out;
}

/** Drawing-only flight: pushes an animal away from the player. Never changes the simulation. */
export function fleeOffset(a: Animal, px: number, pz: number): P {
  const dx = a.x - px, dz = a.z - pz, d = Math.hypot(dx, dz);
  if (d >= a.sp.flee || d < 1e-6) return [0, 0];
  const k = (a.sp.flee - d) * 1.2 / d;
  return [dx * k, dz * k];
}
