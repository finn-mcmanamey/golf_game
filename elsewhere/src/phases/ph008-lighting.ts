// PH008: sun/moon lighting, area-light approximation and exposure.
// Pure maths for the renderer to read; never writes game state. Frame: x east, y up, z south.
export type Vec3 = readonly [number, number, number];

export interface Site { latitudeDeg: number; dayOfYear: number; cloud: number } // cloud 0 clear .. 1 overcast
export interface LightSource { dir: Vec3; altitudeDeg: number; illuminanceLux: number; colorK: number; rgb: Vec3; angularRadius: number }
export interface LightState { sun: LightSource; moon: LightSource; key: 'sun' | 'moon'; ambient: {lux: number; colorK: number; rgb: Vec3}; ev100: number }
export interface ExposureLimits { evMin: number; evMax: number; compensation: number }

export const DAY_MINUTES = 1440;                 // one game day; 12:1 means two real hours (PH041)
export const SUN_RADIUS = 0.00465, MOON_RADIUS = 0.0045; // angular radii, radians
export const LUNAR_DAYS = 29.53;
// Dark nights stay dark, but never so dark that a danger can't be seen (06 graphics standards).
export const DEFAULT_LIMITS: ExposureLimits = {evMin: -2, evMax: 16, compensation: 0};

const D = Math.PI / 180, clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const finite = (...xs: number[]) => { if (!xs.every(Number.isFinite)) throw new RangeError('lighting input must be finite'); };

/** Direction toward a body with declination `decl` at hour angle `h` (radians), seen from latitude `lat`. */
function skyDir(lat: number, decl: number, h: number): Vec3 {
  const east = -Math.cos(decl) * Math.sin(h);
  const north = Math.cos(lat) * Math.sin(decl) - Math.sin(lat) * Math.cos(decl) * Math.cos(h);
  const up = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(h);
  return [east, up, -north];
}

/** Blackbody colour (Tanner Helland fit), scaled so the brightest channel is 1. */
export function kelvinToRgb(k: number): Vec3 {
  const t = clamp(k, 1000, 40000) / 100;
  const r = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332;
  const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -0.0755;
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  const c = [r, g, b].map((v) => clamp(v, 0, 255)), m = Math.max(...c);
  return [c[0]! / m, c[1]! / m, c[2]! / m];
}

/** Clear-sky direct illuminance on a surface facing the body, with a simple airmass falloff. */
const directLux = (peak: number, sinAlt: number) =>
  sinAlt <= -0.0145 ? 0 : peak * Math.exp(-0.2 / Math.max(sinAlt, 0.01)) * smooth(-0.0145, 0.035, sinAlt);

/** Sky light from the sun: daylight above the horizon, then roughly one decade per 2.4° of twilight. */
const skyLux = (altDeg: number) => altDeg >= 0 ? 400 + 20000 * Math.sin(altDeg * D) ** 0.6 : 400 * 10 ** (altDeg / 2.4);

export const moonPhase = (dayOfYear: number) => (((dayOfYear / LUNAR_DAYS) % 1) + 1) % 1; // 0 new, .5 full

function source(dir: Vec3, lux: number, colorK: number, angularRadius: number): LightSource {
  return {dir, altitudeDeg: Math.asin(clamp(dir[1], -1, 1)) / D, illuminanceLux: lux, colorK, rgb: kelvinToRgb(colorK), angularRadius};
}

/** Full lighting for a game minute. Same inputs always give the same output. */
export function lightingAt(minute: number, site: Site, limits = DEFAULT_LIMITS): LightState {
  finite(minute, site.latitudeDeg, site.dayOfYear, site.cloud);
  const lat = clamp(site.latitudeDeg, -90, 90) * D, cloud = clamp(site.cloud);
  const h = ((((minute % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES) / DAY_MINUTES - 0.5) * 2 * Math.PI;
  const decl = -23.44 * D * Math.cos((2 * Math.PI * (site.dayOfYear + 10)) / 365);
  const phase = moonPhase(site.dayOfYear), lit = (1 - Math.cos(2 * Math.PI * phase)) / 2;

  const sunDir = skyDir(lat, decl, h), moonDir = skyDir(lat, decl * Math.cos(2 * Math.PI * phase), h - phase * 2 * Math.PI);
  const sunAlt = Math.asin(sunDir[1]) / D;
  // Cloud blocks the direct beam but scatters part of it into the sky.
  const sunDirect = directLux(110000, sunDir[1]), moonDirect = directLux(0.32, moonDir[1]) * lit;
  const ambientLux = skyLux(sunAlt) * (1 - 0.4 * cloud) + 0.25 * cloud * (sunDirect + moonDirect)
    + moonDirect * 0.15 + 0.002; // starlight floor
  const block = 1 - 0.95 * cloud;

  const sunK = lerp(lerp(2000, 5800, smooth(0, 0.6, sunDir[1])), 6500, cloud);
  const ambientK = lerp(lerp(9000, 7000, smooth(-0.1, 0.3, sunDir[1])), 6500, cloud * smooth(0, 0.2, sunDir[1]));
  const sun = source(sunDir, sunDirect * block, sunK, SUN_RADIUS);
  const moon = source(moonDir, moonDirect * block, 4100, MOON_RADIUS);
  const total = sun.illuminanceLux + moon.illuminanceLux + ambientLux;
  return {
    sun, moon, key: sun.illuminanceLux >= moon.illuminanceLux && sunAlt > -0.833 ? 'sun' : 'moon',
    ambient: {lux: ambientLux, colorK: ambientK, rgb: kelvinToRgb(ambientK)},
    ev100: targetEv(total, limits),
  };
}

// --- Exposure: incident-light metering, then a clamp so night stays playable ---

/** EV100 an incident meter (C = 250) would read, clamped to the allowed range. */
export const targetEv = (lux: number, l = DEFAULT_LIMITS) =>
  clamp(Math.log2(Math.max(lux, 1e-6) * 100 / 250) - l.compensation, l.evMin, l.evMax);

/** Linear multiplier the tonemapper applies (Lagarde & de Rousiers 2014). */
export const exposureScale = (ev100: number) => 1 / (1.2 * 2 ** ev100);

/** Eyes adapt to brightness faster than to darkness; dt in real seconds. */
export function adaptEv(current: number, target: number, dt: number, tauBright = 0.6, tauDark = 2.5): number {
  finite(current, target, dt);
  const tau = target > current ? tauBright : tauDark;
  return current + (target - current) * (1 - Math.exp(-Math.max(dt, 0) / tau));
}

// --- Area-light approximation for a body with a visible disc ---

/** Karis' representative-point trick: a light with size looks like a rougher specular lobe. */
export const widenRoughness = (roughness: number, angularRadius: number) => clamp(roughness + Math.sin(angularRadius) / 2, 0.002);

/** Energy to scale the widened lobe by so total reflected light is unchanged. */
export const areaNormalization = (roughness: number, angularRadius: number) =>
  (Math.max(roughness, 0.002) / widenRoughness(roughness, angularRadius)) ** 2;

/** World-space penumbra width behind a blocker `blockerDist` away from the receiver. */
export const penumbraWidth = (blockerDist: number, angularRadius: number) => 2 * Math.max(blockerDist, 0) * Math.tan(angularRadius);
