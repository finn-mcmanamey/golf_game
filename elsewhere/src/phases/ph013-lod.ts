// PH013 — static geometry LOD selection with hysteresis and timed cross-fades (no popping).
import {clamp} from './core';

/** A level is used while its geometric error (metres) projects under `maxPixelError` on screen. */
export interface LodLevel {error: number}
export interface View {fovY: number; screenH: number}

/** Pixels that `errorM` metres covers at distance `d`. */
export const projectedPx = (errorM: number, d: number, v: View) => (errorM * v.screenH) / (2 * Math.max(d, 1e-3) * Math.tan(v.fovY / 2));

/** Coarsest level within the error budget; `bias` < 1 makes switching back to coarse harder (hysteresis). */
export function pickLod(levels: readonly LodLevel[], d: number, v: View, maxPx = 2, prev = -1, bias = 0.8) {
  for (let i = levels.length - 1; i > 0; i--) {
    const limit = i > prev && prev >= 0 ? maxPx * bias : maxPx;
    if (projectedPx(levels[i]!.error, d, v) <= limit) return i;
  }
  return 0;
}

/** Tracks one object's LOD; a change starts a dithered cross-fade instead of a hard swap. */
export class LodTracker {
  cur: number; from: number; fade = 1;
  constructor(readonly levels: readonly LodLevel[], readonly fadeSec = 0.35, start = levels.length - 1) { this.cur = this.from = start; }
  update(d: number, v: View, dt: number, maxPx = 2) {
    const want = pickLod(this.levels, d, v, maxPx, this.cur);
    if (want !== this.cur && this.fade >= 1) { this.from = this.cur; this.cur = want; this.fade = 0; }
    this.fade = clamp(this.fade + dt / this.fadeSec);
    return {level: this.cur, from: this.from, fade: this.fade};
  }
}
