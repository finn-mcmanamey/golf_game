// PH018 — cloud coverage over time, moving cloud shadows and one shared light response,
// so the sky (PH017) and terrain lighting read the same numbers and stay coherent.
import {clamp, hash01, lerp, smoothstep, valueNoise} from './core';
import {SunInput, sky} from './ph017-sky';
import {WeatherWind} from './ph016-wind';

/** Interface for PH021's weather controller: target coverage it wants right now (0 clear .. 1 overcast). */
export interface CloudTarget {coverage(minute: number): number}

/** Default seeded weather: a new target every 3 game hours, eased between (no pops). */
export const seededClouds = (seed: number): CloudTarget => ({
  coverage(minute) {
    const k = Math.floor(minute / 180), t = smoothstep(0, 1, (minute % 180) / 180);
    return lerp(hash01(seed, k, 18), hash01(seed, k + 1, 18), t);
  },
});

/** 0..1 shadow at a ground point: clouds drift with the wind, thresholded by coverage. */
export function cloudShadow(seed: number, coverage: number, wind: WeatherWind, x: number, z: number, t: number) {
  const ox = Math.cos(wind.heading) * wind.speed * t, oz = Math.sin(wind.heading) * wind.speed * t;
  const n = valueNoise(seed ^ 0xc10d, (x - ox) / 400, (z - oz) / 400) * 0.65 + valueNoise(seed ^ 0xc10e, (x - ox) / 120, (z - oz) / 120) * 0.35;
  return smoothstep(1 - coverage - 0.08, 1 - coverage + 0.08, n);
}

/** Light at a point: one formula for sky colour and terrain, so a cloud passing dims both. */
export function lightAt(sun: SunInput, coverage: number, shadow: number) {
  const s = sky(sun, clamp(coverage * coverage)); // light thinning ramps up as cover closes
  return {...s, groundDirectLux: s.directLux * (1 - 0.8 * shadow), groundAmbientLux: s.ambientLux};
}
