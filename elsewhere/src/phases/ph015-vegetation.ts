// PH015 — vegetation masks and deterministic instanced placement of trees and grass.
// Placement depends only on (seed, chunk), never on load order, so a chunk regrows identically.
import {hash01, valueNoise} from './core';
import {Heightfield, heightAt} from './ph011-terrain';
import {layerWeights, TrackQuery} from './ph012-materials';

export interface Species {id: string; spacing: number; layer: 'grass' | 'soil'; minMask: number; lods: number}
/** PROPOSAL species table for the Familiar; spacing in metres between candidates. */
export const SPECIES: readonly Species[] = [
  {id: 'oak', spacing: 9, layer: 'grass', minMask: 0.55, lods: 3},
  {id: 'birch', spacing: 7, layer: 'grass', minMask: 0.65, lods: 3},
  {id: 'shrub', spacing: 3, layer: 'soil', minMask: 0.4, lods: 2},
  {id: 'grass', spacing: 0.8, layer: 'grass', minMask: 0.2, lods: 2},
];

export interface Plant {species: string; x: number; y: number; z: number; rot: number; scale: number}
/** Interface for later water bodies (PH020) and building footprints (PH023): true where nothing may grow. */
export type Exclusion = (x: number, z: number) => boolean;

/** 0..1 density: forest-scale noise × how much of the species' preferred layer is here. */
export const mask = (seed: number, f: Heightfield, track: TrackQuery | null, s: Species, x: number, z: number) =>
  (valueNoise(seed ^ 0x5eed, x / 60, z / 60) * 0.7 + valueNoise(seed ^ 0xf0e5, x / 15, z / 15) * 0.3) * layerWeights(f, track, x, z)[s.layer] * 1.6;

/** Jittered-grid placement for one chunk; `cap` bounds instances per species (residency budget). */
export function placeChunk(seed: number, f: Heightfield, track: TrackQuery | null, cx: number, cz: number, size: number,
  exclude: Exclusion = () => false, cap = 4000): Plant[] {
  const out: Plant[] = [];
  SPECIES.forEach((s, si) => {
    const n = Math.floor(size / s.spacing); let placed = 0;
    for (let j = 0; j < n && placed < cap; j++) for (let i = 0; i < n && placed < cap; i++) {
      const gi = Math.floor(cx * size / s.spacing) + i, gj = Math.floor(cz * size / s.spacing) + j, r = (k: number) => hash01(seed, si, gi, gj, k);
      const x = (gi + r(0)) * s.spacing, z = (gj + r(1)) * s.spacing;
      if (exclude(x, z) || mask(seed, f, track, s, x, z) < s.minMask + r(2) * 0.3) continue;
      out.push({species: s.id, x, y: heightAt(f, x, z), z, rot: r(3) * 6.2832, scale: 0.8 + r(4) * 0.4}); placed++;
    }
  });
  return out;
}

/** Upper bound on draw calls for vegetation: one instanced draw per species × LOD, whatever the count. */
export const maxVegetationDraws = () => SPECIES.reduce((n, s) => n + s.lods, 0);
