// PH010 — ambient occlusion and temporal stability controls (logic only).
// The renderer reads these numbers; nothing here touches the GPU.
import {clamp} from './core';

export interface AoSettings {radius: number; samples: number; intensity: number; temporalBlend: number}

/** One adaptive preset (PH029 forbids low/high presets), scaled by a 0..1 quality level. */
export const aoFor = (q: number): AoSettings => {
  q = clamp(q);
  return {radius: 0.35 + 0.45 * q, samples: 4 + Math.round(12 * q), intensity: 1, temporalBlend: 0.9 - 0.1 * q};
};

/** Halton (2,3) sub-pixel jitter for temporal AA/AO, centred on 0. */
export function jitter(frame: number, period = 16): [number, number] {
  const h = (i: number, b: number) => { let f = 1, r = 0; for (; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); } return r; };
  const i = (frame % period) + 1;
  return [h(i, 2) - 0.5, h(i, 3) - 0.5];
}

/**
 * Quality governor with hysteresis: steps quality only after a sustained run of slow or fast frames,
 * so AO never flickers between levels frame to frame (temporal stability).
 */
export class QualityGovernor {
  q = 1; private over = 0; private under = 0;
  /** Fast frames needed before stepping up; doubles each time a step up proves too much, so quality can't see-saw. */
  private upPatience: number; private sinceUp = Infinity;
  /** fastMs: frames under this count toward stepping up; keep it above 16.7 ms so a 60 Hz display can earn quality back. */
  constructor(readonly budgetMs = 33.3, readonly patience = 30, readonly step = 0.125, readonly fastMs = budgetMs * 0.7) { this.upPatience = patience * 4; }
  frame(ms: number): number {
    this.over = ms > this.budgetMs ? this.over + 1 : 0;
    this.under = ms < this.fastMs ? this.under + 1 : 0;
    this.sinceUp++;
    if (this.over >= this.patience) {
      if (this.sinceUp < this.patience * 20) this.upPatience = Math.min(this.upPatience * 2, this.patience * 64);
      this.q = clamp(this.q - this.step); this.over = 0;
    }
    if (this.under >= this.upPatience && this.q < 1) { this.q = clamp(this.q + this.step); this.under = 0; this.sinceUp = 0; }
    return this.q;
  }
}

/**
 * Room-corner contact oracle: analytic AO for a point at distance d from two perpendicular walls.
 * Corners must darken more than flat walls, and fade fully by the AO radius.
 */
export const cornerOcclusion = (d: number, radius: number) => {
  const wall = clamp(1 - d / radius);
  return clamp(1 - (1 - 0.5 * wall) * (1 - 0.5 * wall));
};
