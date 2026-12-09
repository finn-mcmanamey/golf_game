// Shared, renderer-free helpers for the PH010–PH020 logic cores.
// Authoritative code here uses only + − × ÷ and integer hashing, so results match on every machine.

export type Vec3 = readonly [number, number, number];

export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Integer hash → [0,1). Same algorithm as sim.ts `hash`, so seeds mean the same thing everywhere. */
export const hash01 = (...n: number[]) => {
  let h = 2166136261;
  for (const v of n) { h ^= v | 0; h = Math.imul(h, 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); }
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};

/** Seeded stream partitioned by (seed, system, key) so draw order elsewhere can't shift results (contract C). */
export function stream(seed: number, system: number, ...key: number[]) {
  let i = 0;
  return () => hash01(seed, system, ...key, i++);
}

/** Smooth 2D value noise from integer lattice hashes; deterministic, no trig. */
export function valueNoise(seed: number, x: number, z: number) {
  const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const c = (dx: number, dz: number) => hash01(seed, xi + dx, zi + dz);
  return lerp(lerp(c(0, 0), c(1, 0), u), lerp(c(0, 1), c(1, 1), u), v);
}

/** Stable FNV-1a signature of any JSON-able state, for replay equality checks. */
export const signature = (x: unknown) => [...JSON.stringify(x)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

/** Canonical fixture seeds from the test catalogue. */
export const SEEDS = {base: 104729, edge: 99991, replay: 271828} as const;
