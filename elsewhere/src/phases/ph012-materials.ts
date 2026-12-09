// PH012 — terrain layer blending: rock / soil / grass / ballast weights and real-world texel scale.
import {clamp, smoothstep} from './core';
import {Heightfield, heightAt, slopeAt} from './ph011-terrain';

export const LAYERS = ['grass', 'soil', 'rock', 'ballast'] as const;
export type Layer = typeof LAYERS[number];
export type Weights = Record<Layer, number>;

/** Metres covered by one texture repeat, so stones and soil read at true scale (PROPOSAL values). */
export const TEXEL_METRES: Record<Layer, number> = {grass: 2, soil: 1.5, rock: 4, ballast: 0.6};

/** Interface for the not-yet-built rail network (PH023): signed distance to the nearest track centreline. */
export interface TrackQuery {distance(x: number, z: number): number}
export const straightTrack = (z0: number): TrackQuery => ({distance: (_x, z) => Math.abs(z - z0)});

export const BALLAST_HALF = 2.2, SHOULDER = 1.2; // metres, PROPOSAL

/** Blend weights summing to 1. Ballast owns the track bed, rock takes steep faces, soil the embankment flanks. */
export function layerWeights(f: Heightfield, track: TrackQuery | null, x: number, z: number): Weights {
  const s = slopeAt(f, x, z), d = track ? track.distance(x, z) : Infinity;
  const ballast = 1 - smoothstep(BALLAST_HALF, BALLAST_HALF + SHOULDER, d);
  const rock = smoothstep(0.7, 1.1, s) * (1 - ballast);
  const embank = (1 - smoothstep(BALLAST_HALF + SHOULDER, BALLAST_HALF + SHOULDER + 6, d)) * smoothstep(0.15, 0.35, s);
  const soil = clamp(Math.max(embank, smoothstep(0.35, 0.7, s) * 0.6)) * (1 - ballast - rock);
  const grass = clamp(1 - ballast - rock - soil);
  const sum = grass + soil + rock + ballast;
  return {grass: grass / sum, soil: soil / sum, rock: rock / sum, ballast: ballast / sum};
}

export const dominant = (w: Weights): Layer => LAYERS.reduce((a, b) => (w[b] > w[a] ? b : a));

/** Gameplay hook: footing and sound read the dominant layer, with height for context. */
export const surfaceAt = (f: Heightfield, track: TrackQuery | null, x: number, z: number) =>
  ({layer: dominant(layerWeights(f, track, x, z)), y: heightAt(f, x, z)});
