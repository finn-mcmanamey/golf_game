// PH016 — wind field and foliage LOD. Drawing only: sway never feeds back into simulation.
import {clamp, smoothstep, valueNoise, Vec3} from './core';

/** Interface for the weather controller (PH021): mean wind in m/s and heading in radians. */
export interface WeatherWind {speed: number; heading: number; gustiness: number}
export const CALM: WeatherWind = {speed: 1, heading: 0, gustiness: 0.2};

/** Wind vector at a point and time: mean flow plus gust cells that travel downwind. */
export function windAt(w: WeatherWind, seed: number, x: number, z: number, t: number): Vec3 {
  const dx = Math.cos(w.heading), dz = Math.sin(w.heading);
  const along = x * dx + z * dz - w.speed * t, across = -x * dz + z * dx;
  const gust = 1 + w.gustiness * (2 * valueNoise(seed, along / 25, across / 25) - 1);
  const s = w.speed * gust;
  return [dx * s, 0, dz * s];
}

/** Bend angle (radians) for foliage of a given stiffness; saturates so trees never fold flat. */
export const bend = (windSpeed: number, stiffness: number) => 0.6 * (1 - Math.exp(-windSpeed / (8 * stiffness)));

export type FoliageLod = 'full' | 'vertex' | 'billboard' | 'none';
/** Near: per-branch sway; mid: whole-mesh vertex sway; far: billboard tilt; beyond: hidden. Metres, PROPOSAL. */
export const foliageLod = (d: number): FoliageLod => (d < 40 ? 'full' : d < 150 ? 'vertex' : d < 600 ? 'billboard' : 'none');

/** Sway amplitude multiplier per LOD, blended at boundaries so distant trees still respond, just less. */
export const swayScale = (d: number) => clamp(1 - 0.5 * smoothstep(30, 50, d) - 0.3 * smoothstep(140, 160, d) - 0.2 * smoothstep(580, 620, d));
