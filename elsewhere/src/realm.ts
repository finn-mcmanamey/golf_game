// M6 Convergence (PH061–PH070): the world registry, the transport graph that midnight rewires,
// and what migrates with a field. Pure and deterministic.
import {ZONES, type State, type WorldId, type ZoneId} from './sim';

// --- PH061: stable identities. Never renumber these: saves and journals refer to them ----------
export const WORLD_ID: Record<WorldId, string> = {
  familiar: 'W1-FAMILIAR', overgrowth: 'W2-OVERGROWTH', still: 'W3-STILL', drowned: 'W4-DROWNED', unwritten: 'W5-UNWRITTEN', beneath: 'W6-BENEATH',
};
export const REGIONS = [
  {id: 'R-GREYHAVEN', world: 'familiar', name: 'Greyhaven Valley'},
  {id: 'R-EMBERLINE', world: 'beneath', name: 'Emberline'},
  {id: 'Z-EAST', world: null, name: 'East Fields'},
  {id: 'Z-NORTH', world: null, name: 'North Hollow'},
] as const;
export const GATEWAYS = [
  {id: 'G-EAST-RAIL', from: 'R-GREYHAVEN', to: 'Z-EAST', mode: 'rail'},
  {id: 'G-EAST-FOOT', from: 'R-GREYHAVEN', to: 'Z-EAST', mode: 'foot'},
  {id: 'G-NORTH-FOOT', from: 'R-GREYHAVEN', to: 'Z-NORTH', mode: 'foot'},
  {id: 'G-WESTCUT', from: 'R-GREYHAVEN', to: 'R-EMBERLINE', mode: 'rail'},
  {id: 'G-SERVICE', from: 'R-GREYHAVEN', to: 'R-EMBERLINE', mode: 'foot'},
  {id: 'G-LIFT-EAST', from: 'Z-EAST', to: 'R-EMBERLINE', mode: 'lift'},
  {id: 'G-LIFT-NORTH', from: 'Z-NORTH', to: 'R-EMBERLINE', mode: 'lift'},
] as const;
export type GatewayId = (typeof GATEWAYS)[number]['id'];

/** PH063: which gateways are open tonight, from the zone assignment and the tunnel. */
export function edges(s: Pick<State, 'zones' | 'tunnel'>): Record<GatewayId, boolean> {
  return {
    'G-EAST-RAIL': true, 'G-EAST-FOOT': true, 'G-NORTH-FOOT': true, 'G-SERVICE': true,
    'G-WESTCUT': s.tunnel,
    'G-LIFT-EAST': s.zones.east === 'beneath', 'G-LIFT-NORTH': s.zones.north === 'beneath',
  };
}
/** The region a point belongs to: exactly one, so midnight can never split anyone (PH065). */
export function regionAt(x: number, z: number): (typeof REGIONS)[number]['id'] {
  if (x > 500) return 'R-EMBERLINE';
  for (const k of Object.keys(ZONES) as ZoneId[]) {
    const r = ZONES[k];
    if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) return k === 'east' ? 'Z-EAST' : 'Z-NORTH';
  }
  return 'R-GREYHAVEN';
}
export const worldOf = (s: State, region: string): WorldId =>
  region === 'R-EMBERLINE' ? 'beneath' : region === 'Z-EAST' ? s.zones.east : region === 'Z-NORTH' ? s.zones.north : 'familiar';

// --- PH068: whatever lies in a field leaves with it, and comes back when that world returns ------
type Drop = State['drops'][number];
export function departDrops(s: State) {
  for (const z of Object.keys(ZONES) as ZoneId[]) {
    const r = ZONES[z], w = s.zones[z], here = s.drops.filter((d) => regionAt(d.x, d.z) === (z === 'east' ? 'Z-EAST' : 'Z-NORTH'));
    if (!here.length) continue;
    s.drops = s.drops.filter((d) => !here.includes(d));
    (s.away[w] ??= []).push(...here.map((d) => ({...d, x: (d.x - r.minX) / (r.maxX - r.minX), z: (d.z - r.minZ) / (r.maxZ - r.minZ)})));
  }
}
export function arriveDrops(s: State) {
  for (const z of Object.keys(ZONES) as ZoneId[]) {
    const r = ZONES[z], back: Drop[] = s.away[s.zones[z]] ?? [];
    delete s.away[s.zones[z]];
    s.drops.push(...back.map((d) => ({...d, x: r.minX + d.x * (r.maxX - r.minX), z: r.minZ + d.z * (r.maxZ - r.minZ)})));
  }
}
export const allDrops = (s: State) => s.drops.length + Object.values(s.away).reduce((t, l) => t + (l?.length ?? 0), 0);
