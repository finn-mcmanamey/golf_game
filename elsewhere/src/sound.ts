// Procedural sound: every sound is synthesised with WebAudio, so the game stays one offline file.
// Drawing-only, like the renderer: it reads game state and never writes it, so Math.random is fine here.

export type Surface = 'grass' | 'wood' | 'stone' | 'snow' | 'water' | 'metal';
export type Engine = 'road' | 'boat' | 'air' | null;
/** Everything the ambience needs to know about where the player is, once a frame. */
export interface Scene {
  world: string; hour: number; indoors: boolean; raining: boolean; shift: number;
  nearWater: number; rail: number; engine: Engine; throttle: number;
}

const BEDS = ['wind', 'rain', 'water', 'cave', 'rail', 'engine', 'prop', 'hum'] as const;
type Bed = typeof BEDS[number];

export class Sound {
  private ctx: AudioContext;
  private out: GainNode;
  private verb: ConvolverNode;
  private noise: AudioBuffer;
  private beds = {} as Record<Bed, GainNode>;
  private drone: GainNode;
  private engineOsc: OscillatorNode;
  private engineLp: BiquadFilterNode;
  private propLfo: OscillatorNode;
  private nextCritter = 0;
  private lastBeat = 0;
  muted = false;

  constructor() {
    const ctx = this.ctx = new AudioContext();
    const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
    this.out = ctx.createGain(); this.out.gain.value = 0.9; this.out.connect(comp);
    this.noise = this.makeNoise(2);
    this.verb = ctx.createConvolver(); this.verb.buffer = this.makeImpulse(2.4); this.verb.connect(this.out);
    // looping noise beds, each shaped by one filter; the per-frame update only moves their gains
    const shape: Record<Bed, [BiquadFilterType, number, number]> = {
      wind: ['lowpass', 420, 0.7], rain: ['highpass', 2500, 0.7], water: ['bandpass', 520, 0.9], cave: ['lowpass', 160, 0.7],
      rail: ['bandpass', 140, 1.2], engine: ['lowpass', 300, 0.7], prop: ['bandpass', 220, 2], hum: ['bandpass', 1800, 8],
    };
    for (const b of BEDS) this.beds[b] = this.loop(...shape[b]);
    // wind gusts: a slow LFO on the wind filter
    this.lfo(0.07, 160, (this.beds.wind as GainNode & {flt: BiquadFilterNode}).flt.frequency);
    this.lfo(0.13, 180, (this.beds.water as GainNode & {flt: BiquadFilterNode}).flt.frequency);
    // the Convergence drone: three detuned saws under a lowpass
    this.drone = ctx.createGain(); this.drone.gain.value = 0; this.drone.connect(this.out); this.drone.connect(this.verb);
    const dlp = ctx.createBiquadFilter(); dlp.frequency.value = 220; dlp.connect(this.drone);
    for (const f of [41, 61.7, 82.4, 41.3]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(dlp); o.start(); }
    // vehicle engine: a saw through a lowpass whose pitch follows the throttle; the airship adds a pulsing propeller
    this.engineLp = ctx.createBiquadFilter(); this.engineLp.frequency.value = 260; this.engineLp.connect(this.beds.engine);
    this.engineOsc = ctx.createOscillator(); this.engineOsc.type = 'sawtooth'; this.engineOsc.frequency.value = 40;
    const eg = ctx.createGain(); eg.gain.value = 0.5; this.engineOsc.connect(eg).connect(this.engineLp); this.engineOsc.start();
    // propeller: the prop bed passes through a gain that an LFO swings between 0 and 1
    const flt = (this.beds.prop as GainNode & {flt: BiquadFilterNode}).flt, pulse = ctx.createGain(); pulse.gain.value = 0.5;
    flt.disconnect(); flt.connect(pulse).connect(this.beds.prop); this.propLfo = this.lfo(6, 0.5, pulse.gain);
  }

  resume() { if (this.ctx.state === 'suspended') void this.ctx.resume(); }

  // --- building blocks ---------------------------------------------------------------------
  private makeNoise(seconds: number) {
    const n = this.ctx.sampleRate * seconds, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  private makeImpulse(seconds: number) {
    const n = this.ctx.sampleRate * seconds, b = this.ctx.createBuffer(2, n, this.ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    return b;
  }
  private loop(type: BiquadFilterType, f: number, q: number) {
    const src = this.ctx.createBufferSource(); src.buffer = this.noise; src.loop = true; src.loopStart = Math.random();
    const flt = this.ctx.createBiquadFilter(); flt.type = type; flt.frequency.value = f; flt.Q.value = q;
    const g = Object.assign(this.ctx.createGain(), {flt}); g.gain.value = 0;
    src.connect(flt).connect(g).connect(this.out); src.start();
    return g;
  }
  /** A sine LFO added onto a parameter. */
  private lfo(rate: number, depth: number, param: AudioParam) {
    const o = this.ctx.createOscillator(), d = this.ctx.createGain();
    o.frequency.value = rate; d.gain.value = depth; o.connect(d).connect(param); o.start();
    return o;
  }
  private set(g: AudioParam, v: number, k = 0.15) { g.setTargetAtTime(v, this.ctx.currentTime, k); }
  /** A short filtered noise burst: footsteps, splashes, thuds. */
  private burst(f: number, type: BiquadFilterType, len: number, vol: number, q = 1, wet = 0) {
    const t = this.ctx.currentTime, src = this.ctx.createBufferSource(), flt = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    src.buffer = this.noise; flt.type = type; flt.frequency.value = f * (0.85 + Math.random() * 0.3); flt.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    src.connect(flt).connect(g).connect(this.out); if (wet) { const w = this.ctx.createGain(); w.gain.value = wet; g.connect(w).connect(this.verb); }
    src.start(t, Math.random() * 1.5); src.stop(t + len + 0.05);
  }
  /** A pitched tone with an envelope; `to` sweeps the pitch (birdsong, sirens). */
  tone(f: number, len: number, vol = 0.08, type: OscillatorType = 'sine', to = f, wet = 0, delay = 0) {
    const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len * 0.8);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(this.out); if (wet) { const w = this.ctx.createGain(); w.gain.value = wet; g.connect(w).connect(this.verb); }
    o.start(t); o.stop(t + len + 0.05);
  }

  // --- one-shots -------------------------------------------------------------------------
  step(on: Surface, run: boolean) {
    const v = run ? 0.16 : 0.1;
    if (on === 'grass') this.burst(700, 'lowpass', 0.09, v);
    else if (on === 'wood') { this.burst(380, 'bandpass', 0.07, v * 1.4, 3); this.tone(140, 0.05, v * 0.4, 'triangle'); }
    else if (on === 'stone') this.burst(2200, 'bandpass', 0.05, v * 1.1, 2, 0.3);
    else if (on === 'snow') this.burst(3200, 'highpass', 0.14, v * 0.8);
    else if (on === 'water') this.burst(900, 'bandpass', 0.22, v * 1.3, 0.8);
    else this.burst(3000, 'bandpass', 0.06, v, 6, 0.2);
  }
  thud(big = 1) { this.burst(120, 'lowpass', 0.3 * big, 0.5 * big); this.tone(70, 0.25, 0.2 * big, 'sine', 40); }
  click() { this.tone(1800, 0.03, 0.05, 'square'); }
  open() { this.burst(1500, 'bandpass', 0.12, 0.05, 1.5); this.tone(520, 0.08, 0.03, 'triangle', 700); }
  coin() { this.tone(880, 0.12, 0.08, 'triangle'); this.tone(1320, 0.2, 0.08, 'triangle', 1320, 0.2, 0.09); }
  chime() { [523, 659, 784].forEach((f, i) => this.tone(f, 0.6, 0.06, 'sine', f, 0.3, i * 0.12)); }
  alert(f = 330) { this.tone(f, 0.5, 0.06, 'triangle', f, 0.3); }
  /** A struck bell: inharmonic partials, long decay, plenty of room. */
  bell(f = 196, vol = 0.12) { [1, 2.76, 5.4, 8.93].forEach((m, i) => this.tone(f * m, 4 / (i + 1), vol / (i + 1.5), 'sine', f * m, 0.6)); }
  horn(f = 110) { for (const m of [1, 1.26]) this.tone(f * m, 1.4, 0.07, 'sawtooth', f * m * 0.98, 0.5); }
  whistle() { this.tone(1400, 0.9, 0.05, 'sine', 1300, 0.4); this.tone(1750, 0.9, 0.04, 'sine', 1650, 0.4); }
  /** The midnight Convergence: a reversed swell into a deep bell, then a shimmer. */
  convergence() {
    this.burst(300, 'lowpass', 1.2, 0.25, 0.7, 0.8);
    this.bell(98, 0.2); this.bell(147, 0.08);
    [1568, 1976, 2349, 2637].forEach((f, i) => this.tone(f, 2.2, 0.02, 'sine', f * 1.02, 0.8, 0.6 + i * 0.15));
  }

  // --- ambience, once a frame ---------------------------------------------------------------
  update(sc: Scene, dt: number) {
    if (this.muted) { this.set(this.out.gain, 0); return; }
    this.set(this.out.gain, 0.9);
    const out = sc.indoors && !sc.engine ? 0.25 : 1, night = sc.hour < 5.5 || sc.hour > 20.5, w = sc.world;
    this.set(this.beds.wind.gain, (w === 'still' ? 0.16 : w === 'beneath' ? 0.01 : sc.engine === 'air' ? 0.12 : 0.05) * out + sc.shift * 0.2);
    this.set(this.beds.rain.gain, sc.raining && w !== 'beneath' ? 0.05 * out : 0);
    this.set(this.beds.water.gain, (w === 'drowned' ? 0.08 : 0) + sc.nearWater * 0.09 * out + (sc.engine === 'boat' ? 0.08 : 0));
    this.set(this.beds.cave.gain, w === 'beneath' ? 0.22 : 0);
    this.set(this.beds.hum.gain, w === 'unwritten' ? 0.03 : 0);
    this.set(this.beds.rail.gain, sc.rail);
    this.set(this.drone.gain, sc.shift * 0.1);
    // engine note rises with throttle; the airship's propeller pulses faster as it speeds up
    const e = sc.engine, th = Math.max(0, Math.min(1, sc.throttle));
    this.set(this.beds.engine.gain, e === 'road' ? 0.22 : e === 'boat' ? 0.16 : e === 'air' ? 0.08 : 0, 0.3);
    this.set(this.engineOsc.frequency, (e === 'air' ? 55 : e === 'boat' ? 34 : 42) * (1 + th * 1.3), 0.2);
    this.set(this.engineLp.frequency, 220 + th * 600, 0.2);
    this.set(this.beds.prop.gain, e === 'air' ? 0.12 + th * 0.1 : 0, 0.3); this.set(this.propLfo.frequency, 4 + th * 10, 0.3);
    this.critters(sc, dt, night, out);
    // the last two minutes before midnight: a heartbeat under the drone
    if (sc.shift > 0.85 && this.ctx.currentTime - this.lastBeat > 0.9) { this.lastBeat = this.ctx.currentTime; this.tone(55, 0.18, 0.18, 'sine', 40); this.tone(50, 0.2, 0.12, 'sine', 36, 0, 0.22); }
  }
  /** Occasional living sounds: birds by day, crickets and owls by night, creaks and drips by world. */
  private critters(sc: Scene, dt: number, night: boolean, out: number) {
    this.nextCritter -= dt;
    if (this.nextCritter > 0 || sc.engine === 'air' || out < 1) return;
    this.nextCritter = 0.8 + Math.random() * 3;
    const w = sc.world, r = Math.random;
    if (w === 'beneath') { this.tone(1200 + r() * 900, 0.25, 0.02, 'sine', 600, 0.7); return; } // drips in the cavern
    if (w === 'still') { if (r() < 0.4) this.burst(180, 'lowpass', 0.6, 0.06, 4, 0.5); return; } // ice creaks
    if (w === 'unwritten') { this.tone(440 * 2 ** (Math.floor(r() * 12) / 12), 1.2, 0.015, 'sine', undefined, 0.8); return; }
    if (w === 'drowned') { if (r() < 0.5) this.tone(2400, 0.3, 0.02, 'sine', 1800, 0.4); return; } // gulls far off
    if (night) { // crickets: quick high pulses; sometimes an owl
      for (let i = 0; i < 3 + r() * 4; i++) this.tone(4200, 0.03, 0.012, 'sine', 4200, 0, i * 0.07);
      if (r() < 0.1) { this.tone(380, 0.35, 0.04, 'sine', 340, 0.5); this.tone(380, 0.5, 0.04, 'sine', 320, 0.5, 0.5); }
    } else { // songbirds: two or three quick sweeps
      const f = 2200 + r() * 1800, n = 2 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) this.tone(f * (1 + i * 0.08), 0.09, w === 'overgrowth' ? 0.035 : 0.025, 'sine', f * 1.4, 0.2, i * 0.11);
    }
  }
}
