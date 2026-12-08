// PH017 — physical-look sky: sun position, sky/horizon colour and illumination. Drawing only.
import {clamp, lerp, smoothstep, Vec3} from './core';

/** Sun as supplied by the lighting module (PH008 `lightingAt().sun` fits this). */
export interface SunInput {dir: Vec3; illuminanceLux: number}

export const GREYHAVEN_LAT = 52; // degrees, PROPOSAL: canon gives a temperate valley, no latitude

/** Fallback NOAA-lite sun direction (y up, x east, z south) for tests and until PH008 lands. */
export function sunDir(minuteOfDay: number, dayOfYear: number, latDeg = GREYHAVEN_LAT): Vec3 {
  const r = Math.PI / 180, decl = -23.44 * r * Math.cos((2 * Math.PI / 365) * (dayOfYear + 10));
  const ha = (minuteOfDay / 4 - 180) * r, lat = latDeg * r;
  const y = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha);
  const x = -Math.cos(decl) * Math.sin(ha);
  const z = Math.cos(lat) * Math.sin(decl) - Math.sin(lat) * Math.cos(decl) * Math.cos(ha);
  return [x, y, -z];
}

export const fallbackSun = (minute: number, doy: number): SunInput => {
  const dir = sunDir(minute, doy);
  return {dir, illuminanceLux: 110000 * clamp(dir[1] * 1.2 + 0.05)};
};

/** Optical air mass (Kasten–Young); larger near the horizon, so light reddens and dims there. */
export const airMass = (elev: number) => 1 / (Math.sin(Math.max(elev, 0)) + 0.50572 * Math.pow(Math.max(elev, 0) * 57.2958 + 6.07995, -1.6364));

/** Sky look for one frame: zenith and horizon colours plus ambient. `overcast` 0..1 comes from PH018. */
export function sky(sun: SunInput, overcast = 0) {
  const elev = Math.asin(clamp(sun.dir[1], -1, 1)), m = airMass(elev);
  const day = smoothstep(-0.1, 0.1, elev);
  const tint: Vec3 = [Math.exp(-0.02 * m), Math.exp(-0.05 * m), Math.exp(-0.11 * m)]; // Rayleigh-ish: blue scatters out first
  const clearZenith: Vec3 = [0.18 * day, 0.32 * day, 0.62 * day];
  const clearHorizon: Vec3 = [lerp(0.15, 0.95, tint[0]) * day, lerp(0.1, 0.8, tint[1]) * day, lerp(0.1, 0.75, tint[2]) * day];
  const grey = 0.55 * day;
  const mix = (c: Vec3): Vec3 => [lerp(c[0], grey, overcast), lerp(c[1], grey, overcast), lerp(c[2], grey * 1.04, overcast)];
  return {elevation: elev, sunColor: tint, zenith: mix(clearZenith), horizon: mix(clearHorizon),
    ambientLux: sun.illuminanceLux * lerp(0.15, 0.45, overcast) + 5, directLux: sun.illuminanceLux * (1 - 0.85 * overcast)};
}
