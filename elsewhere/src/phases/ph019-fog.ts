// PH019 — exponential height fog and aerial perspective. Drawing only.
import {clamp, lerp, Vec3} from './core';

/** Density in 1/m at sea level, how fast it thins with height, and a floor so distance never goes fully opaque. */
export interface FogParams {density: number; falloff: number; baseY: number; minTransmit: number}
/** PROPOSAL: light valley haze; ~10 km visibility at ground level. */
export const VALLEY_HAZE: FogParams = {density: 0.00035, falloff: 0.012, baseY: 0, minTransmit: 0.08};

/** Optical depth along a ray between two heights, integrated analytically for exp(-falloff·y). */
export function opticalDepth(p: FogParams, dist: number, y0: number, y1: number) {
  const k = p.falloff, a = Math.exp(-k * (y0 - p.baseY)), dy = y1 - y0;
  const integral = Math.abs(dy) < 1e-3 ? a : (a - Math.exp(-k * (y1 - p.baseY))) / (k * dy);
  return p.density * dist * integral;
}

/** Fraction of surface light that reaches the eye (1 near, falling smoothly, floored by minTransmit). */
export const transmittance = (p: FogParams, dist: number, eyeY: number, targetY: number) =>
  lerp(p.minTransmit, 1, Math.exp(-opticalDepth(p, dist, eyeY, targetY)));

/** Final colour: surface fades toward the horizon sky colour (from PH017) with distance. */
export function aerial(surface: Vec3, horizon: Vec3, p: FogParams, dist: number, eyeY: number, targetY: number): Vec3 {
  const t = transmittance(p, dist, eyeY, targetY);
  return [lerp(horizon[0], surface[0], t), lerp(horizon[1], surface[1], t), lerp(horizon[2], surface[2], t)];
}

/** Distance (m) at which contrast drops to 5% at ground level, for tuning and the PT gate notes. */
export const visibility = (p: FogParams) => clamp(-Math.log(0.05) / p.density, 0, 1e6);
