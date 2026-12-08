// PH011 — authored heightfield import, terrain mesh arrays and ground collision.
// Heights are stored as integer centimetres so collision is exact and replayable.
import {clamp, lerp} from './core';

export interface Heightfield {w: number; h: number; cell: number; x0: number; z0: number; cm: Int32Array}

/** Import an authored greyscale map (8 or 16 bit) spanning minY..maxY metres. */
export function importHeightmap(px: Uint8Array | Uint16Array, w: number, h: number, cell: number, minY: number, maxY: number, x0 = 0, z0 = 0): Heightfield {
  if (px.length !== w * h || w < 2 || h < 2) throw new Error(`heightmap ${w}×${h} needs ${w * h} samples, got ${px.length}`);
  const max = px instanceof Uint16Array ? 65535 : 255;
  return {w, h, cell, x0, z0, cm: Int32Array.from(px, (p) => Math.round((minY + (maxY - minY) * p / max) * 100))};
}

/** Bake any height function (e.g. world.ts `height`) into a heightfield, so live terrain can migrate gradually. */
export function sampleHeightfield(fn: (x: number, z: number) => number, w: number, h: number, cell: number, x0 = 0, z0 = 0): Heightfield {
  const cm = new Int32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cm[j * w + i] = Math.round(fn(x0 + i * cell, z0 + j * cell) * 100);
  return {w, h, cell, x0, z0, cm};
}

const at = (f: Heightfield, i: number, j: number) => f.cm[clamp(j, 0, f.h - 1) * f.w + clamp(i, 0, f.w - 1)]! / 100;

/** Bilinear height in metres; clamps at the edges instead of falling off the world. */
export function heightAt(f: Heightfield, x: number, z: number) {
  const gx = clamp((x - f.x0) / f.cell, 0, f.w - 1), gz = clamp((z - f.z0) / f.cell, 0, f.h - 1);
  const i = Math.min(Math.floor(gx), f.w - 2), j = Math.min(Math.floor(gz), f.h - 2), u = gx - i, v = gz - j;
  return lerp(lerp(at(f, i, j), at(f, i + 1, j), u), lerp(at(f, i, j + 1), at(f, i + 1, j + 1), u), v);
}

/** Rise over run (0 flat, 1 = 45°) from central differences. */
export function slopeAt(f: Heightfield, x: number, z: number) {
  const e = f.cell, dx = (heightAt(f, x + e, z) - heightAt(f, x - e, z)) / (2 * e), dz = (heightAt(f, x, z + e) - heightAt(f, x, z - e)) / (2 * e);
  return Math.sqrt(dx * dx + dz * dz);
}

/** Renderer-agnostic grid mesh for one square tile; `step` is the LOD stride in cells. */
export function tileMesh(f: Heightfield, ci: number, cj: number, cells: number, step = 1) {
  const n = Math.floor(cells / step) + 1, pos = new Float32Array(n * n * 3), idx = new Uint32Array((n - 1) * (n - 1) * 6);
  for (let b = 0, k = 0; b < n; b++) for (let a = 0; a < n; a++, k += 3) {
    const i = ci + a * step, j = cj + b * step;
    pos[k] = f.x0 + i * f.cell; pos[k + 1] = at(f, i, j); pos[k + 2] = f.z0 + j * f.cell;
  }
  for (let b = 0, k = 0; b < n - 1; b++) for (let a = 0; a < n - 1; a++) {
    const p = b * n + a; idx.set([p, p + n, p + 1, p + 1, p + n, p + n + 1], k); k += 6;
  }
  return {positions: pos, indices: idx};
}

export const MAX_WALK_SLOPE = 0.9; // PROPOSAL: ~42°, steeper ground blocks walking

/** Move a ground-bound walker; refuses steps onto too-steep ground and snaps feet to the surface. */
export function walk(f: Heightfield, p: Vec2Y, dx: number, dz: number): Vec2Y {
  const nx = p.x + dx, nz = p.z + dz;
  const rise = heightAt(f, nx, nz) - heightAt(f, p.x, p.z), run = Math.sqrt(dx * dx + dz * dz); // sqrt is exact IEEE; hypot is not
  if (run > 0 && rise / run > MAX_WALK_SLOPE) return {...p, y: heightAt(f, p.x, p.z), blocked: true};
  return {x: nx, z: nz, y: heightAt(f, nx, nz), blocked: false};
}
export interface Vec2Y {x: number; z: number; y: number; blocked?: boolean}
