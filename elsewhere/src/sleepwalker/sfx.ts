// Tiny synthesised sound set: one distinct blip per verb and state change. Drawing-only, so Math.random is fine.
import type {FxKind} from './rules';

type Blip = [type: OscillatorType, from: number, to: number, dur: number, vol: number];
const SOUNDS: Partial<Record<FxKind, Blip>> = {
  swing: ['triangle', 520, 260, 0.08, 0.12], kill: ['square', 900, 1400, 0.09, 0.1], hit: ['sawtooth', 160, 60, 0.18, 0.25],
  block: ['square', 300, 200, 0.1, 0.15], parry: ['sine', 1200, 1800, 0.22, 0.25], dash: ['sine', 300, 700, 0.1, 0.08],
  push: ['sine', 110, 70, 0.22, 0.3], drift: ['sine', 90, 80, 0.4, 0.18], bump: ['square', 80, 60, 0.06, 0.12], rug: ['sine', 220, 180, 0.2, 0.15],
  lucid: ['sine', 600, 900, 0.5, 0.2], slam: ['sawtooth', 70, 35, 0.35, 0.35], tooth: ['triangle', 1600, 700, 0.06, 0.08],
  spawn: ['triangle', 1300, 1700, 0.05, 0.04], alarm: ['square', 880, 880, 0.9, 0.15], hazard: ['sawtooth', 400, 50, 0.8, 0.3],
};

export class Sfx {
  muted = false;
  private ctx: AudioContext | null = null;
  private pad: GainNode | null = null;
  /** Browsers only allow audio after a click, so the first gesture creates the context. */
  unlock() {
    if (this.ctx) { void this.ctx.resume(); return; }
    this.ctx = new AudioContext();
    this.pad = this.ctx.createGain(); this.pad.gain.value = 0; this.pad.connect(this.ctx.destination);
    for (const f of [55, 82.4, 110.3]) { const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(this.pad); o.start(); }
  }
  /** A low dream drone while asleep. */
  night(on: boolean) { if (this.pad && this.ctx) this.pad.gain.setTargetAtTime(on && !this.muted ? 0.035 : 0, this.ctx.currentTime, 0.8); }
  ui(ok: boolean) { this.tone(ok ? ['sine', 660, 880, 0.07, 0.1] : ['square', 200, 150, 0.08, 0.08]); }
  play(kind: FxKind, heavy?: boolean) {
    const s = SOUNDS[kind]; if (!s) return;
    const v = 1 + (Math.random() - 0.5) * 0.14; // ±7% pitch so repeats don't grate
    this.tone([s[0], s[1] * v * (heavy ? 0.6 : 1), s[2] * v * (heavy ? 0.6 : 1), s[3] * (heavy ? 1.6 : 1), s[4]]);
  }
  private tone([type, from, to, dur, vol]: Blip) {
    const c = this.ctx; if (!c || this.muted) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
}
