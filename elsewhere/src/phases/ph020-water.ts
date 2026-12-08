// PH020 — water bodies: depth, wading, shallow/deep colour and shoreline. Depth and wading are
// authoritative (sim reads them); colour and foam are drawing only.
import {clamp, smoothstep, Vec3} from './core';
import {Heightfield, heightAt} from './ph011-terrain';

/** A flat water body bounded by a box; rivers become several stepped bodies (PROPOSAL). */
export interface WaterBody {id: string; level: number; minX: number; maxX: number; minZ: number; maxZ: number}

/** Metres of water above the ground here (0 on land), from the deepest body covering the point. */
export function depthAt(f: Heightfield, bodies: readonly WaterBody[], x: number, z: number) {
  let d = 0;
  for (const b of bodies) if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) d = Math.max(d, b.level - heightAt(f, x, z));
  return d;
}

export const WADE_DEPTH = 0.4, SWIM_DEPTH = 1.3; // metres, PROPOSAL
export type Footing = 'dry' | 'wading' | 'swimming';
/** Feeds sim.ts `Ctx.wading`; swimming is a later phase's hook. */
export const footing = (depth: number): Footing => (depth >= SWIM_DEPTH ? 'swimming' : depth >= WADE_DEPTH ? 'wading' : 'dry');

/** Beer–Lambert colour: shallow shows the bed, deep goes to the water's own colour. */
export function waterColor(depth: number, bed: Vec3, deep: Vec3 = [0.05, 0.16, 0.2], absorb: Vec3 = [0.45, 0.12, 0.08]): Vec3 {
  const t = (i: 0 | 1 | 2) => Math.exp(-absorb[i] * depth);
  return [bed[0] * t(0) + deep[0] * (1 - t(0)), bed[1] * t(1) + deep[1] * (1 - t(1)), bed[2] * t(2) + deep[2] * (1 - t(2))];
}

/** Foam/wet band strength near the shore; zero on dry land so land never shows through water. */
export const shoreline = (depth: number) => (depth <= 0 ? 0 : 1 - smoothstep(0, 0.25, depth));

/** Grid of which heightfield cells need water geometry; cells fully above the level emit none. */
export function waterMask(f: Heightfield, b: WaterBody) {
  const out: number[] = [];
  for (let j = 0; j < f.h - 1; j++) for (let i = 0; i < f.w - 1; i++) {
    const x = f.x0 + (i + 0.5) * f.cell, z = f.z0 + (j + 0.5) * f.cell;
    if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) continue;
    const lo = Math.min(...[0, 1].flatMap((a) => [0, 1].map((c) => f.cm[(j + c) * f.w + i + a]! / 100)));
    if (lo < b.level) out.push(j * f.w + i);
  }
  return out;
}

export const opacity = (depth: number) => clamp(0.35 + depth * 0.4, 0, 0.95);
