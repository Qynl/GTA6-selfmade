/**
 * PARADISE VICE — procedural audio engine.
 *
 * Everything you hear is synthesized at runtime with the Web Audio API: no
 * samples, no downloads, no network. The module exports a single `audio`
 * singleton and is import-safe (nothing touches `window` until `init()` runs
 * from a user gesture).
 *
 * Signal flow:
 *   sfxBus ─┐
 *   uiBus ──┼─> sfxSum ─> compressor ─> master ─> destination
 *   ambBus ─┤                 ^
 *   engBus ─┤                 │
 *   musicBus ─> duck ─────────┘
 *   reverb send ─> convolver ─> master
 *
 * All gain moves are ramped; voices are pooled/capped so rapid fire never
 * clicks or clips.
 */

import { clamp, clamp01 } from './mathx.js';

const MAX_VOICES = 40;
const LOOKAHEAD = 0.3;
const STEP_LOOKAHEAD = 0.12;

/* ------------------------------ small helpers ----------------------------- */

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function hash(n) {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

function softClipCurve(amount = 2.2, n = 1024) {
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
  }
  return curve;
}

/* --------------------------------- engine --------------------------------- */

class EngineSynth {
  constructor(audio, type = 'sedan') {
    this.audio = audio;
    const ctx = audio.ctx;
    this.ctx = ctx;
    this.type = type;
    this.alive = true;

    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(audio.engBus || audio.sfxBus);

    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 420;
    this.filter.Q.value = 5.5;

    this.shaper = ctx.createWaveShaper();
    this.shaper.curve = audio._softCurve;
    this.shaper.oversample = '2x';

    this.bodyGain = ctx.createGain();
    this.bodyGain.gain.value = 0.75;
    this.filter.connect(this.shaper);
    this.shaper.connect(this.bodyGain);
    this.bodyGain.connect(this.out);

    this.osc1 = ctx.createOscillator();
    this.osc1.type = 'sawtooth';
    this.osc1.frequency.value = 46;
    this.osc2 = ctx.createOscillator();
    this.osc2.type = 'square';
    this.osc2.frequency.value = 92;
    this.osc2.detune.value = 6;
    this.sub = ctx.createOscillator();
    this.sub.type = 'sine';
    this.sub.frequency.value = 30;

    this.osc1Gain = ctx.createGain();
    this.osc1Gain.gain.value = 0.5;
    this.osc2Gain = ctx.createGain();
    this.osc2Gain.gain.value = 0.22;
    this.subGain = ctx.createGain();
    this.subGain.gain.value = 0.6;

    this.osc1.connect(this.osc1Gain).connect(this.filter);
    this.osc2.connect(this.osc2Gain).connect(this.filter);
    this.sub.connect(this.subGain).connect(this.out);

    // intake / exhaust noise layer
    this.noise = ctx.createBufferSource();
    this.noise.buffer = audio.noiseBuffer('brown');
    this.noise.loop = true;
    this.noisePlayback = this.noise.playbackRate;
    this.noiseFilter = ctx.createBiquadFilter();
    this.noiseFilter.type = 'bandpass';
    this.noiseFilter.frequency.value = 700;
    this.noiseFilter.Q.value = 0.9;
    this.noiseGain = ctx.createGain();
    this.noiseGain.gain.value = 0.12;
    this.noise.connect(this.noiseFilter).connect(this.noiseGain).connect(this.out);

    this.osc1.start();
    this.osc2.start();
    this.sub.start();
    this.noise.start();

    this.setType(type);
    this.rpm = 800;
    this.load = 0;
  }

  setType(type) {
    this.type = type || 'sedan';
    const ctx = this.ctx;
    const t = ctx.currentTime + 0.03;
    const cfg = {
      sedan: { cyl: 4, tone: 0.55, noise: 0.1, sub: 0.7, q: 4.4 },
      coupe: { cyl: 6, tone: 0.7, noise: 0.14, sub: 0.6, q: 5.2 },
      super: { cyl: 8, tone: 0.9, noise: 0.2, sub: 0.5, q: 6.4 },
      suv: { cyl: 6, tone: 0.4, noise: 0.16, sub: 0.9, q: 3.8 },
      van: { cyl: 4, tone: 0.35, noise: 0.12, sub: 0.8, q: 3.4 },
      police: { cyl: 8, tone: 0.75, noise: 0.16, sub: 0.7, q: 5.8 },
      taxi: { cyl: 4, tone: 0.5, noise: 0.11, sub: 0.7, q: 4.2 },
      bike: { cyl: 2, tone: 1.0, noise: 0.26, sub: 0.35, q: 8 },
    }[this.type] || { cyl: 4, tone: 0.55, noise: 0.1, sub: 0.7, q: 4.4 };
    this.cfg = cfg;
    this.osc2Gain.gain.setTargetAtTime(0.1 + cfg.tone * 0.24, t, 0.08);
    this.noiseGain.gain.setTargetAtTime(cfg.noise * 0.55, t, 0.1);
    this.subGain.gain.setTargetAtTime(cfg.sub * 0.55, t, 0.1);
    this.filter.Q.setTargetAtTime(cfg.q, t, 0.1);
  }

  update(rpm, load, speed) {
    if (!this.alive) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + 0.02;
    const r = clamp(rpm, 650, 8200);
    this.rpm = r;
    this.load = clamp01(load);
    const cyl = this.cfg.cyl;
    const fire = (r / 60) * (cyl / 2); // firing frequency
    const base = clamp(fire * 0.5, 22, 190);
    const f1 = base;
    const f2 = base * 2.01;
    const f3 = base * 0.5;

    this.osc1.frequency.setTargetAtTime(f1, t, 0.04);
    this.osc2.frequency.setTargetAtTime(f2, t, 0.04);
    this.sub.frequency.setTargetAtTime(f3, t, 0.06);

    const loadF = 0.25 + this.load * 0.75;
    const cut = clamp(200 + base * 9 + loadF * 1200, 240, 5200);
    this.filter.frequency.setTargetAtTime(cut, t, 0.05);
    this.noiseFilter.frequency.setTargetAtTime(400 + base * 6 + loadF * 900, t, 0.08);
    if (this.noisePlayback) {
      this.noisePlayback.setTargetAtTime(clamp(0.7 + r / 7000, 0.7, 1.9), t, 0.1);
    }

    // idle rumble vs throttle bark
    const vol = (0.055 + this.load * 0.13) * clamp01(0.35 + speed / 42);
    this.out.gain.setTargetAtTime(vol, t, 0.07);
  }

  stop() {
    if (!this.alive) return;
    this.alive = false;
    const t = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setTargetAtTime(0, t, 0.09);
    const kill = () => {
      try {
        this.osc1.stop();
        this.osc2.stop();
        this.sub.stop();
        this.noise.stop();
      } catch {
        /* already stopped */
      }
      this.out.disconnect();
    };
    setTimeout(kill, 320);
  }
}

/* ------------------------------ continuous beds ---------------------------- */

class NoiseBed {
  constructor(audio, { buffer = 'pink', type = 'lowpass', freq = 500, q = 0.7, gain = 0.1, lfoRate = 0.08, lfoDepth = 0.3, destination }) {
    const ctx = audio.ctx;
    this.audio = audio;
    this.ctx = ctx;
    this.src = ctx.createBufferSource();
    this.src.buffer = audio.noiseBuffer(buffer);
    this.src.loop = true;
    this.filter = ctx.createBiquadFilter();
    this.filter.type = type;
    this.filter.frequency.value = freq;
    this.filter.Q.value = q;
    this.gain = ctx.createGain();
    this.gain.gain.value = 0;
    this.target = gain;
    this.lfo = ctx.createOscillator();
    this.lfo.frequency.value = lfoRate;
    this.lfoGain = ctx.createGain();
    this.lfoGain.gain.value = freq * lfoDepth;
    this.lfo.connect(this.lfoGain).connect(this.filter.frequency);
    this.src.connect(this.filter).connect(this.gain).connect(destination);
    this.src.start();
    this.lfo.start();
    this.filter.frequency.setTargetAtTime(freq, ctx.currentTime, 0.3);
  }

  setGain(v) {
    this.target = v;
    this.gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.35);
  }

  stop() {
    const t = this.ctx.currentTime;
    this.gain.gain.setTargetAtTime(0, t, 0.2);
    setTimeout(() => {
      try {
        this.src.stop();
        this.lfo.stop();
      } catch {
        /* ignore */
      }
      this.src.disconnect();
      this.filter.disconnect();
      this.gain.disconnect();
    }, 700);
  }
}

/* --------------------------------- radio ---------------------------------- */

const STATIONS = [
  {
    name: 'KONA WAVE FM',
    frequency: '98.4',
    style: 'synthwave',
    bpm: 116,
    swing: 0,
    tracks: [
      {
        title: 'Midnight Palms',
        root: 57,
        progression: [
          [57, 60, 64],
          [53, 57, 60],
          [48, 52, 55],
          [55, 59, 62],
        ],
        lead: [0, 3, 7, 10, 7, 3, 12, 10],
        mood: 1,
      },
      {
        title: 'Chrome Coast',
        root: 55,
        progression: [
          [55, 58, 62],
          [51, 55, 58],
          [46, 50, 53],
          [53, 57, 60],
        ],
        lead: [0, 7, 5, 3, 12, 10, 7, 5],
        mood: 0.85,
      },
    ],
  },
  {
    name: 'PALM LOUNGE',
    frequency: '101.9',
    style: 'lofi',
    bpm: 82,
    swing: 0.055,
    tracks: [
      {
        title: 'Late Checkout',
        root: 53,
        progression: [
          [53, 57, 60, 64],
          [55, 59, 62, 65],
          [57, 60, 64, 67],
          [50, 53, 57, 60],
        ],
        lead: [0, 4, 7, 11, 7, 4, 2, 0],
        mood: 0.62,
      },
      {
        title: 'Poolside Static',
        root: 55,
        progression: [
          [55, 59, 62, 65],
          [57, 60, 64, 67],
          [53, 57, 60, 64],
          [52, 55, 59, 62],
        ],
        lead: [0, 3, 7, 5, 10, 7, 3, 0],
        mood: 0.55,
      },
    ],
  },
  {
    name: 'VOID 88.1',
    frequency: '88.1',
    style: 'darkwave',
    bpm: 104,
    swing: 0,
    tracks: [
      {
        title: 'Black Glass',
        root: 50,
        progression: [
          [50, 53, 57],
          [48, 51, 55],
          [46, 50, 53],
          [45, 48, 52],
        ],
        lead: [0, 3, 1, 6, 3, 1, 10, 6],
        mood: 0.5,
      },
      {
        title: 'Afterhours',
        root: 48,
        progression: [
          [48, 51, 55],
          [50, 53, 57],
          [43, 46, 50],
          [45, 49, 52],
        ],
        lead: [0, 7, 10, 7, 3, 6, 1, 0],
        mood: 0.45,
      },
    ],
  },
];

/* ---------------------------------- engine --------------------------------- */

class AudioEngine {
  constructor() {
    this.ready = false;
    this.ctx = null;
    this.listener = null;
    this._listenerPos = { x: 0, y: 0, z: 0, yaw: 0 };
    this._noise = {};
    this._voices = new Map(); // cleanup fn -> scheduled end time, for self-healing
    this._voiceCount = 0;
    this._lastDuck = 0;
    this._musicOn = true;
    this._radioOn = true;
    this._station = 0;
    this._track = 0;
    this._step = 0;
    this._nextNoteTime = 0;
    this._lastSchedule = 0;
    this._trackStartedAt = 0;
    this._engine = null;
    this._engineType = 'sedan';
    this._siren = null;
    this._volume = { master: 0.85, sfx: 0.9, music: 0.55 };
    this._paused = false;
    this._beds = {};
    this._loops = new Map();
    this._lastFootstep = 0;
    this._listenerRight = { x: 1, z: 0 };
  }

  /* ------------------------------- lifecycle ------------------------------ */

  init() {
    if (this.ready) {
      this.resume();
      return this;
    }
    if (typeof window === 'undefined') return this;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) {
      console.warn('[audio] Web Audio unavailable; running silent');
      return this;
    }
    const ctx = new Ctx();
    this.ctx = ctx;
    this.ready = true;

    // master chain
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -16;
    this.comp.knee.value = 22;
    this.comp.ratio.value = 3.2;
    this.comp.attack.value = 0.004;
    this.comp.release.value = 0.22;
    this.limiter = ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -1.5;
    this.limiter.knee.value = 0;
    this.limiter.ratio.value = 20;
    this.limiter.attack.value = 0.002;
    this.limiter.release.value = 0.08;

    this.master.connect(this.comp);
    this.comp.connect(this.limiter);
    this.limiter.connect(ctx.destination);

    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = this._volume.sfx;
    this.sfxBus.connect(this.master);

    this.uiBus = ctx.createGain();
    this.uiBus.gain.value = 0.7;
    this.uiBus.connect(this.sfxBus);

    this.ambBus = ctx.createGain();
    this.ambBus.gain.value = 0.55;
    this.ambBus.connect(this.master);

    this.engBus = ctx.createGain();
    this.engBus.gain.value = 0.9;
    this.engBus.connect(this.sfxBus);

    this.duckGain = ctx.createGain();
    this.duckGain.gain.value = 1;
    this.duckGain.connect(this.master);

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0;
    this.musicBus.connect(this.duckGain);

    // reverb
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this._impulseResponse(1.9, 2.4);
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.16;
    this.reverbSend.connect(this.reverb);
    this.reverbOut = ctx.createGain();
    this.reverbOut.gain.value = 0.32;
    this.reverb.connect(this.reverbOut);
    this.reverbOut.connect(this.master);

    this._softCurve = softClipCurve(2.6);
    this.noiseBuffer('white');
    this.noiseBuffer('pink');
    this.noiseBuffer('brown');

    // motor / ambience beds
    this._beds.city = new NoiseBed(this, {
      buffer: 'brown',
      type: 'lowpass',
      freq: 320,
      q: 0.6,
      gain: 0.085,
      lfoRate: 0.045,
      lfoDepth: 0.3,
      destination: this.ambBus,
    });
    this._beds.ocean = new NoiseBed(this, {
      buffer: 'pink',
      type: 'lowpass',
      freq: 850,
      q: 0.5,
      gain: 0.0,
      lfoRate: 0.11,
      lfoDepth: 0.35,
      destination: this.ambBus,
    });
    this._beds.rain = new NoiseBed(this, {
      buffer: 'white',
      type: 'bandpass',
      freq: 2600,
      q: 0.4,
      gain: 0,
      lfoRate: 0.7,
      lfoDepth: 0.08,
      destination: this.ambBus,
    });
    this._beds.vinyl = new NoiseBed(this, {
      buffer: 'pink',
      type: 'highpass',
      freq: 1800,
      q: 0.4,
      gain: 0,
      lfoRate: 0.35,
      lfoDepth: 0.1,
      destination: this.musicBus,
    });

    // gentle fade-in
    this.master.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.master.gain.exponentialRampToValueAtTime(Math.max(0.02, this._volume.master), ctx.currentTime + 1.4);

    this.setRadio(this._radioOn);
    this._nextNoteTime = ctx.currentTime + 0.12;
    this._lastSchedule = ctx.currentTime;

    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend().catch(() => {});
      else if (!this._paused) this.ctx.resume().catch(() => {});
    });

    return this;
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended' && !this._paused) {
      this.ctx.resume().then(() => {
        this.master.gain.setTargetAtTime(Math.max(0.02, this._volume.master), this.ctx.currentTime, 0.25);
      }).catch(() => {});
    }
  }

  suspend() {
    if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
  }

  dispose() {
    if (this._engine) this._engine.stop();
    if (this._siren) this._siren.stop();
    for (const bed of Object.values(this._beds)) bed.stop?.();
    if (this.ctx) this.ctx.close().catch(() => {});
    this.ready = false;
    this.ctx = null;
  }

  _impulseResponse(seconds, decay) {
    const ctx = this.ctx;
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, decay);
        const n = Math.random() * 2 - 1;
        lp += (n - lp) * (0.35 - t * 0.2);
        data[i] = lp * env;
      }
    }
    return buf;
  }

  noiseBuffer(kind = 'white') {
    if (this._noise[kind]) return this._noise[kind];
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * 2.4);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      if (kind === 'white') data[i] = white * 0.5;
      else if (kind === 'pink') {
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.3;
      } else {
        last = (last + white * 0.02) * 0.998;
        data[i] = last * 1.5;
      }
    }
    this._noise[kind] = buf;
    return buf;
  }

  /* ------------------------------- volume/mix ----------------------------- */

  setVolumes({ master, sfx, music, masterVolume, sfxVolume, musicVolume } = {}) {
    const m = master ?? masterVolume;
    const s = sfx ?? sfxVolume;
    const mu = music ?? musicVolume;
    if (m !== undefined) this._volume.master = clamp01(m);
    if (s !== undefined) this._volume.sfx = clamp01(s);
    if (mu !== undefined) this._volume.music = clamp01(mu);
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(Math.max(0.0001, this._volume.master), t, 0.08);
    this.sfxBus.gain.setTargetAtTime(this._volume.sfx, t, 0.08);
    if (this._radioOn && this._musicOn) {
      this.musicBus.gain.setTargetAtTime(this._volume.music * 0.9, t, 0.12);
    }
  }

  setListener(camera) {
    this.listener = camera;
    if (!camera || !camera.position) return;
    this._listenerPos.x = camera.position.x;
    this._listenerPos.y = camera.position.y;
    this._listenerPos.z = camera.position.z;
    const yaw = camera.rotation?.y ?? 0;
    this._listenerPos.yaw = yaw;
    // local +X of a Y-rotated camera in world space
    this._listenerRight.x = Math.cos(yaw);
    this._listenerRight.z = -Math.sin(yaw);
  }

  _spatial(opts = {}) {
    if (!opts.position) return { gain: 1, pan: 0 };
    const p = opts.position;
    const dx = p.x - this._listenerPos.x;
    const dy = (p.y ?? 0) - this._listenerPos.y;
    const dz = p.z - this._listenerPos.z;
    const dist = Math.max(0.5, Math.hypot(dx, dy, dz));
    const maxDist = opts.maxDistance ?? 90;
    const gain = clamp01(1 - dist / maxDist) ** 1.6;
    const pan = clamp((dx * this._listenerRight.x + dz * this._listenerRight.z) / dist, -1, 1) * 0.75;
    return { gain, pan };
  }

  _duck(amount = 0.22) {
    if (!this.ctx || !this._radioOn) return;
    const now = this.ctx.currentTime;
    if (now - this._lastDuck < 0.12) return;
    this._lastDuck = now;
    const g = this.duckGain.gain;
    g.cancelScheduledValues(now);
    g.setTargetAtTime(1 - amount, now, 0.02);
    g.setTargetAtTime(1, now + 0.18, 0.18);
  }

  _trackVoice(nodes, stopAt) {
    this._voiceCount++;
    const endAt = stopAt || this.ctx.currentTime + 2.5;
    const cleanup = () => {
      if (this._voices.delete(cleanup)) this._voiceCount = Math.max(0, this._voiceCount - 1);
    };
    this._voices.set(cleanup, endAt);
    // Prefer the browser's own end event over timers: exact, and it cannot
    // leak if the context is backgrounded.
    const node = Array.isArray(nodes) ? nodes[0] : nodes;
    if (node && 'onended' in node) {
      node.onended = cleanup;
    } else {
      const ms = Math.max(0, (endAt - this.ctx.currentTime) * 1000 + 120);
      setTimeout(cleanup, ms);
    }
    return nodes;
  }

  /** Safety net: drop voices whose end time has passed but never fired ended. */
  _pruneVoices() {
    if (!this._voices.size) return;
    const cutoff = this.ctx.currentTime - 0.6;
    for (const [fn, endAt] of this._voices) {
      if (endAt < cutoff) {
        this._voices.delete(fn);
        this._voiceCount = Math.max(0, this._voiceCount - 1);
      }
    }
  }

  /* ------------------------------- primitives ----------------------------- */

  _env(gain, t, attack, decay, peak, startAt = 0) {
    const g = gain.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(0.0001 + startAt, t);
    g.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + Math.max(0.001, attack));
    g.exponentialRampToValueAtTime(0.0001, t + attack + Math.max(0.01, decay));
  }

  _noiseHit({ t, dur = 0.12, type = 'bandpass', freq = 1200, q = 1, gain = 0.5, pan = 0, playback = 1, buffer = 'white', send = 0.12 }) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(buffer);
    src.playbackRate.value = playback;
    const filt = ctx.createBiquadFilter();
    filt.type = type;
    filt.frequency.value = freq;
    filt.Q.value = q;
    const g = ctx.createGain();
    const p = ctx.createStereoPanner();
    p.pan.value = clamp(pan, -1, 1);
    src.connect(filt).connect(g).connect(p);
    p.connect(this.sfxBus);
    if (send > 0) {
      const s = ctx.createGain();
      s.gain.value = send;
      p.connect(s);
      s.connect(this.reverbSend);
    }
    const when = t ?? ctx.currentTime;
    const peak = Math.max(0.001, gain * this._volume.sfx);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(peak, when + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.start(when, Math.random() * 0.6);
    src.stop(when + dur + 0.05);
    this._trackVoice([src], when + dur);
    return { src, filt, g };
  }

  _tone({ t, freq = 440, type = 'sine', dur = 0.2, gain = 0.2, attack = 0.005, pan = 0, slideTo = null, send = 0.1, dest = null }) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = type;
    const when = t ?? ctx.currentTime;
    osc.frequency.setValueAtTime(freq, when);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), when + dur);
    const g = ctx.createGain();
    const p = ctx.createStereoPanner();
    p.pan.value = clamp(pan, -1, 1);
    osc.connect(g).connect(p);
    p.connect(dest || this.sfxBus);
    if (send > 0) {
      const s = ctx.createGain();
      s.gain.value = send;
      p.connect(s);
      s.connect(this.reverbSend);
    }
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), when + Math.max(0.002, attack));
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.start(when);
    osc.stop(when + dur + 0.04);
    this._trackVoice([osc], when + dur);
    return { osc, g };
  }

  /* ---------------------------------- SFX --------------------------------- */

  play(name, opts = {}) {
    if (!this.ready) return;
    if (this._paused && !opts.force) return;
    if (this._voiceCount > MAX_VOICES && !opts.priority) return;
    const spatial = this._spatial(opts);
    if (opts.position && spatial.gain < 0.015) return;
    const vol = (opts.volume ?? 1) * spatial.gain;
    if (vol <= 0.001) return;
    const pan = opts.pan ?? spatial.pan;
    const t = this.ctx.currentTime + (opts.delay ?? 0);
    const fn = SFX[name];
    if (!fn) {
      console.warn('[audio] unknown sfx', name);
      return;
    }
    try {
      fn.call(this, { t, vol, pan, opts });
      if (vol > 0.35 && LOUD.has(name)) this._duck(0.16);
    } catch (err) {
      console.warn('[audio] sfx failed', name, err);
    }
  }

  loop(name, on, opts = {}) {
    if (!this.ready) return;
    const existing = this._loops.get(name);
    if (on) {
      if (existing) {
        existing.setGain?.(opts.gain ?? 0.5);
        return;
      }
      const fn = LOOPS[name];
      if (!fn) {
        console.warn('[audio] unknown loop', name);
        return;
      }
      try {
        const node = fn.call(this, opts);
        if (node) this._loops.set(name, node);
      } catch (err) {
        console.warn('[audio] loop failed', name, err);
      }
    } else if (existing) {
      existing.stop?.();
      this._loops.delete(name);
    }
  }

  uiClick() {
    this.play('ui_click', { volume: 0.7, force: true });
  }
  uiHover() {
    this.play('ui_hover', { volume: 0.35, force: true });
  }
  uiBack() {
    this.play('ui_back', { volume: 0.65, force: true });
  }

  /* -------------------------------- engine -------------------------------- */

  engine(on, type = 'sedan') {
    if (!this.ready) return;
    if (!on) {
      if (this._engine) {
        this._engine.stop();
        this._engine = null;
        this.play('engine_stop', { volume: 0.5 });
      }
      return;
    }
    if (this._engine && this._engine.type === type) return;
    if (this._engine) this._engine.stop();
    this._engine = new EngineSynth(this, type);
    this._engineType = type;
    this.play('engine_start', { volume: 0.55, force: true });
  }

  siren(on, proximity = 0.5, pan = 0) {
    if (!this.ready) return;
    if (!on) {
      if (this._siren) {
        this._siren.stop();
        this._siren = null;
      }
      return;
    }
    if (!this._siren) this._siren = this._makeSiren();
    this._siren.set(proximity, pan);
  }

  _makeSiren() {
    const ctx = this.ctx;
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(this.sfxBus);
    const pan = ctx.createStereoPanner();
    pan.connect(out);
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 900;
    filt.Q.value = 3.5;
    filt.connect(pan);

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 680;
    const oscGain = ctx.createGain();
    oscGain.gain.value = 0.5;
    osc.connect(oscGain).connect(filt);

    const sub = ctx.createOscillator();
    sub.type = 'square';
    sub.frequency.value = 340;
    const subGain = ctx.createGain();
    subGain.gain.value = 0.16;
    sub.connect(subGain).connect(filt);

    // two-tone wail: square-wave LFO yanks the pitch between two tones
    const lfo = ctx.createOscillator();
    lfo.type = 'square';
    lfo.frequency.value = 0.62;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 190;
    lfo.connect(lfoGain).connect(osc.frequency);
    const lfo2 = ctx.createGain();
    lfo2.gain.value = 95;
    lfo.connect(lfo2).connect(sub.frequency);

    // wail sweep layer
    const wail = ctx.createOscillator();
    wail.type = 'triangle';
    wail.frequency.value = 720;
    const wailLfo = ctx.createOscillator();
    wailLfo.frequency.value = 0.17;
    const wailDepth = ctx.createGain();
    wailDepth.gain.value = 120;
    wailLfo.connect(wailDepth).connect(wail.frequency);
    const wailGain = ctx.createGain();
    wailGain.gain.value = 0.16;
    wail.connect(wailGain).connect(filt);

    osc.start();
    sub.start();
    lfo.start();
    wail.start();
    wailLfo.start();

    let lastSet = -1;
    return {
      set: (prox, p) => {
        const now = ctx.currentTime;
        if (now - lastSet < 0.08) return; // police calls this every frame
        lastSet = now;
        const v = clamp01(prox);
        out.gain.setTargetAtTime(0.0001 + v * 0.34, now, 0.18);
        pan.pan.setTargetAtTime(clamp(p, -1, 1) * 0.8, now, 0.2);
        filt.frequency.setTargetAtTime(700 + v * 800, now, 0.3);
      },
      stop: () => {
        const now = ctx.currentTime;
        out.gain.setTargetAtTime(0, now, 0.2);
        setTimeout(() => {
          try {
            osc.stop();
            sub.stop();
            lfo.stop();
            wail.stop();
            wailLfo.stop();
          } catch {
            /* ignore */
          }
          out.disconnect();
        }, 700);
      },
    };
  }

  /* --------------------------------- radio -------------------------------- */

  stationName() {
    return STATIONS[this._station]?.name ?? 'OFF AIR';
  }

  trackName() {
    return STATIONS[this._station]?.tracks[this._track]?.title ?? '';
  }

  setRadio(on) {
    this._radioOn = !!on;
    this._musicOn = !!on;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const target = on ? this._volume.music * 0.9 : 0;
    this.musicBus.gain.setTargetAtTime(target, t, 0.25);
    if (on) {
      this._nextNoteTime = Math.max(this._nextNoteTime, t + 0.08);
      this._musicRestartAt = t;
      this._beds.vinyl?.setGain(STATIONS[this._station]?.style === 'lofi' ? 0.035 : 0);
    } else {
      this._beds.vinyl?.setGain(0);
    }
  }

  setStation(i) {
    const idx = ((i % STATIONS.length) + STATIONS.length) % STATIONS.length;
    if (idx === this._station) return;
    this._station = idx;
    this._track = 0;
    this._step = 0;
    this._radioOn = true;
    if (!this.ctx) return;
    this._restartMusic();
  }

  nextStation() {
    this._station = (this._station + 1) % STATIONS.length;
    this._track = 0;
    this._step = 0;
    this._radioOn = true;
    if (!this.ctx) return;
    this._restartMusic();
  }

  _restartMusic() {
    const t = this.ctx.currentTime;
    this.musicBus.gain.cancelScheduledValues(t);
    this.musicBus.gain.setTargetAtTime(0.0001, t, 0.06);
    this._nextNoteTime = t + 0.22;
    this._step = 0;
    this._trackStartedAt = t;
    this._musicRestartAt = t;
    this._beds.vinyl?.setGain(0);
    setTimeout(() => {
      if (!this._radioOn || !this.ctx) return;
      this.musicBus.gain.setTargetAtTime(this._volume.music * 0.9, this.ctx.currentTime, 0.22);
      this._beds.vinyl?.setGain(STATIONS[this._station]?.style === 'lofi' ? 0.035 : 0);
    }, 240);
  }

  _scheduleMusic() {
    if (!this.ready || !this._radioOn || this._paused) return;
    const ctx = this.ctx;
    const station = STATIONS[this._station];
    const track = station.tracks[this._track];
    const stepDur = 60 / station.bpm / 4;
    if (this._nextNoteTime < ctx.currentTime - 1) {
      // tab was backgrounded; resync rather than firing a burst
      this._nextNoteTime = ctx.currentTime + 0.05;
    }
    let guard = 0;
    while (this._nextNoteTime < ctx.currentTime + LOOKAHEAD && guard++ < 64) {
      this._playStep(track, station, this._step, this._nextNoteTime);
      this._nextNoteTime += stepDur;
      this._step++;
      if (this._step >= 64) {
        this._step = 0;
        this._track = (this._track + 1) % station.tracks.length;
      }
    }
  }

  _playStep(track, station, step, time) {
    const ctx = this.ctx;
    const style = station.style;
    const bar = Math.floor(step / 16) % 4;
    const beat = step % 16;
    const chord = track.progression[bar % track.progression.length];
    const swing = station.swing && beat % 2 === 1 ? station.swing : 0;
    const t = time + swing;

    const out = this.musicBus;
    const isLofi = style === 'lofi';
    const isDark = style === 'darkwave';
    const intensity = track.mood;

    const note = (freq, dur, type, gain, dest = out, attack = 0.01, send = 0.08) => {
      if (this._voiceCount > MAX_VOICES + 8) return null;
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(dest);
      if (send > 0) {
        const s = ctx.createGain();
        s.gain.value = send;
        g.connect(s);
        s.connect(this.reverbSend);
      }
      osc.start(t);
      osc.stop(t + dur + 0.03);
      this._trackVoice([osc], t + dur);
      return { osc, g };
    };

    const noiseDrum = (dur, filterType, freq, q, gain, send = 0.1) => {
      if (this._voiceCount > MAX_VOICES + 10) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer('white');
      src.playbackRate.value = 0.9 + Math.random() * 0.2;
      const f = ctx.createBiquadFilter();
      f.type = filterType;
      f.frequency.value = freq;
      f.Q.value = q;
      const g = ctx.createGain();
      src.connect(f).connect(g).connect(out);
      if (send > 0) {
        const s = ctx.createGain();
        s.gain.value = send;
        g.connect(s);
        s.connect(this.reverbSend);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.start(t);
      src.stop(t + dur + 0.02);
      this._trackVoice([src], t + dur);
    };

    /* ---- drums ---- */
    if (!isLofi || beat % 2 === 0) {
      if (beat === 0 || beat === 8 || (isDark && beat === 11) || (style === 'synthwave' && beat === 14)) {
        // kick
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(isLofi ? 105 : 135, t);
        osc.frequency.exponentialRampToValueAtTime(isLofi ? 42 : 34, t + 0.11);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.5 * intensity, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (isLofi ? 0.32 : 0.24));
        osc.connect(g).connect(out);
        osc.start(t);
        osc.stop(t + 0.4);
        this._trackVoice([osc], t + 0.4);
      }
    }
    if (beat === 4 || beat === 12) {
      noiseDrum(isLofi ? 0.14 : 0.12, 'bandpass', isLofi ? 1500 : 2100, 0.8, 0.16 * intensity, 0.2);
      if (!isLofi) {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(190, t);
        osc.frequency.exponentialRampToValueAtTime(120, t + 0.09);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.14 * intensity, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        osc.connect(g).connect(out);
        osc.start(t);
        osc.stop(t + 0.16);
        this._trackVoice([osc], t + 0.16);
      }
    }
    if (beat % 2 === 0) {
      noiseDrum(isLofi ? 0.06 : 0.035, 'highpass', isLofi ? 5200 : 8200, 0.6, 0.06 * intensity, 0.03);
    }
    if (isDark && (beat === 6 || beat === 14)) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(85, t);
      osc.frequency.exponentialRampToValueAtTime(62, t + 0.18);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.17, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      osc.connect(g).connect(out);
      osc.start(t);
      osc.stop(t + 0.28);
      this._trackVoice([osc], t + 0.28);
    }

    /* ---- bass ---- */
    const bassRoot = chord[0] - 24;
    if (isLofi) {
      if (beat === 0 || beat === 6 || beat === 10) {
        note(midiToFreq(bassRoot), 0.85, 'sine', 0.2 * intensity, out, 0.02, 0.05);
      }
    } else if (isDark) {
      if (beat % 2 === 0) {
        const o = note(midiToFreq(bassRoot + (beat === 8 ? 0 : 0)), 0.22, 'sawtooth', 0.16 * intensity, out, 0.004, 0.06);
        if (o) {
          const f = ctx.createBiquadFilter();
          f.type = 'lowpass';
          f.frequency.setValueAtTime(400 + (beat % 4 === 0 ? 500 : 0), t);
          f.frequency.exponentialRampToValueAtTime(140, t + 0.22);
          f.Q.value = 6;
          // re-route through a filter
          o.g.disconnect();
          o.g.connect(f).connect(out);
        }
      }
    } else {
      const pattern = [0, 0, 7, 0, 0, 3, 0, 7];
      const n = pattern[(beat / 2) % 8];
      if (beat % 2 === 0) note(midiToFreq(bassRoot + n), 0.22, 'sawtooth', 0.15 * intensity, out, 0.006, 0.05);
    }

    /* ---- pad / keys ---- */
    if (beat === 0) {
      if (isLofi) {
        chord.forEach((n, i) => {
          note(midiToFreq(n + 12), 3.2, 'triangle', 0.055 * intensity, out, 0.08, 0.18);
        });
      } else {
        const attack = isDark ? 0.05 : 0.5;
        chord.forEach((n, i) => {
          note(midiToFreq(n), isDark ? 3.5 : 3.8, 'sawtooth', (isDark ? 0.045 : 0.032) * intensity, out, attack, 0.22);
        });
      }
    }

    /* ---- arp / lead ---- */
    if (style === 'synthwave') {
      const arpNote = chord[(Math.floor(beat / 2) + bar) % chord.length] + 12;
      if (beat % 2 === 0) note(midiToFreq(arpNote), 0.16, 'square', 0.045 * intensity, out, 0.003, 0.12);
      // melody every other bar
      if (bar % 2 === 1 && beat % 4 === 0) {
        const idx = Math.floor(beat / 4) % track.lead.length;
        note(midiToFreq(chord[0] + track.lead[idx] + 12), 0.45, 'sawtooth', 0.05 * intensity, out, 0.02, 0.2);
      }
    } else if (isLofi) {
      if (beat === 4 || beat === 12) {
        const n = chord[(bar + 1) % chord.length] + 12;
        note(midiToFreq(n), 0.6, 'sine', 0.075 * intensity, out, 0.02, 0.15);
        note(midiToFreq(n + 7), 0.6, 'sine', 0.04 * intensity, out, 0.025, 0.15);
      }
    } else if (isDark) {
      if (bar % 2 === 1 && (beat === 0 || beat === 6 || beat === 10)) {
        const idx = Math.floor(beat / 4) % track.lead.length;
        note(midiToFreq(chord[0] + track.lead[idx] + 12), 0.9, 'triangle', 0.05, out, 0.05, 0.28);
      }
      if (beat === 15) {
        noiseDrum(0.5, 'bandpass', 900, 1.2, 0.05, 0.4);
      }
    }
  }

  /* --------------------------------- update ------------------------------- */

  update(dt, ctx = {}) {
    if (!this.ready) return;
    const now = this.ctx.currentTime;
    this._paused = !!ctx.paused;
    this._pruneVoices();

    if (this._engine) {
      const speedKph = Math.abs(ctx.speed ?? 0);
      const rpm = ctx.rpm ?? clamp(800 + speedKph * 40, 700, 7600);
      const load = ctx.throttle !== undefined ? clamp01(Math.abs(ctx.throttle)) : clamp01(speedKph / 120);
      this._engine.update(rpm, load, speedKph / 3.6);
      this.engBus.gain.setTargetAtTime(ctx.inVehicle ? 0.9 : 0.15, now, 0.15);
    }

    // tyre screech follows slip
    const screech = clamp01(ctx.slip ?? 0) * (ctx.inVehicle ? 1 : 0);
    this.loop('tire_screech', screech > 0.02, { gain: screech });
    const loopNode = this._loops.get('tire_screech');
    if (loopNode?.setGain) loopNode.setGain(screech * 0.5);

    // ambience mix, throttled to 4 Hz: no need to automate every frame
    this._ambTimer = (this._ambTimer || 0) + dt;
    if (this._ambTimer > 0.25) {
      this._ambTimer = 0;
      const oceanProx = clamp01(ctx.oceanProximity ?? 0.25);
      const night = clamp01(ctx.night ?? 0.4);
      this._beds.city?.setGain(0.055 + (1 - night) * 0.035);
      this._beds.ocean?.setGain(oceanProx * 0.16);
      this._beds.rain?.setGain(clamp01(ctx.rain ?? 0) * 0.12);
      if (ctx.rain > 0.05 && Math.random() < 0.006) {
        this.play('thunder', { volume: 0.35, force: true });
      }
      if (this._radioOn) {
        this.musicBus.gain.setTargetAtTime(this._volume.music * 0.9, now, 0.5);
      }
    }

    if (this._radioOn && !this._paused) {
      if (now - this._lastSchedule > STEP_LOOKAHEAD) {
        this._lastSchedule = now;
        this._scheduleMusic();
      }
    }
  }
}

/* --------------------------------- SFX bank -------------------------------- */

const LOUD = new Set([
  'gunshot_pistol',
  'gunshot_smg',
  'gunshot_shotgun',
  'crash_heavy',
  'crash_light',
  'thunder',
  'explosion',
]);

const SFX = {
  gunshot_pistol({ t, vol, pan }) {
    this._noiseHit({ t, dur: 0.12, type: 'bandpass', freq: 2400, q: 0.8, gain: 0.55 * vol, pan, send: 0.16 });
    this._noiseHit({ t, dur: 0.05, type: 'highpass', freq: 5200, q: 0.7, gain: 0.35 * vol, pan, send: 0.1 });
    this._tone({ t, freq: 190, slideTo: 55, dur: 0.11, gain: 0.4 * vol, type: 'sine', pan, send: 0.05 });
    this._noiseHit({ t: t + 0.035, dur: 0.22, type: 'lowpass', freq: 900, q: 0.6, gain: 0.12 * vol, pan, send: 0.3, buffer: 'pink' });
  },
  gunshot_smg({ t, vol, pan }) {
    this._noiseHit({ t, dur: 0.07, type: 'bandpass', freq: 3200, q: 0.9, gain: 0.4 * vol, pan, send: 0.1 });
    this._tone({ t, freq: 240, slideTo: 90, dur: 0.06, gain: 0.26 * vol, type: 'square', pan, send: 0.03 });
  },
  gunshot_shotgun({ t, vol, pan }) {
    this._noiseHit({ t, dur: 0.3, type: 'lowpass', freq: 1700, q: 0.6, gain: 0.62 * vol, pan, send: 0.32, buffer: 'pink' });
    this._tone({ t, freq: 120, slideTo: 34, dur: 0.28, gain: 0.5 * vol, type: 'sine', pan, send: 0.08 });
    this._noiseHit({ t: t + 0.01, dur: 0.44, type: 'bandpass', freq: 700, q: 0.5, gain: 0.16 * vol, pan, send: 0.45, playback: 0.7 });
  },
  reload({ t, vol }) {
    for (let i = 0; i < 3; i++) {
      this._noiseHit({ t: t + i * 0.11, dur: 0.04, type: 'bandpass', freq: 2600 - i * 300, q: 3, gain: 0.16 * vol, pan: 0.1, send: 0.06 });
      this._tone({ t: t + i * 0.11, freq: 900 + i * 130, dur: 0.03, gain: 0.05 * vol, type: 'square' });
    }
  },
  dryfire({ t, vol }) {
    this._noiseHit({ t, dur: 0.025, type: 'highpass', freq: 4200, q: 1, gain: 0.14 * vol, send: 0.02 });
  },
  hit_flesh({ t, vol, pan }) {
    this._noiseHit({ t, dur: 0.11, type: 'lowpass', freq: 700, q: 0.7, gain: 0.4 * vol, pan, send: 0.05, buffer: 'pink' });
    this._tone({ t, freq: 110, slideTo: 60, dur: 0.12, gain: 0.2 * vol, type: 'sine', pan });
  },
  hit_metal({ t, vol, pan }) {
    this._noiseHit({ t, dur: 0.09, type: 'bandpass', freq: 3400, q: 4, gain: 0.24 * vol, pan, send: 0.18 });
    this._tone({ t, freq: 2100, dur: 0.16, gain: 0.08 * vol, type: 'triangle', pan, send: 0.15 });
  },
  hit_glass({ t, vol, pan }) {
    this._noiseHit({ t, dur: 0.16, type: 'highpass', freq: 3800, q: 0.8, gain: 0.28 * vol, pan, send: 0.2 });
    for (let i = 0; i < 4; i++) {
      this._tone({ t: t + i * 0.021, freq: 2600 + Math.random() * 2600, dur: 0.12, gain: 0.03 * vol, type: 'triangle', pan, send: 0.2 });
    }
  },
  footstep_concrete({ t, vol }) {
    this._noiseHit({ t, dur: 0.055, type: 'bandpass', freq: 1300, q: 1.4, gain: 0.1 * vol, send: 0.03 });
    this._tone({ t, freq: 92, slideTo: 55, dur: 0.06, gain: 0.05 * vol, type: 'sine' });
  },
  footstep_sand({ t, vol }) {
    this._noiseHit({ t, dur: 0.12, type: 'lowpass', freq: 1700, q: 0.5, gain: 0.09 * vol, send: 0.01, buffer: 'pink' });
  },
  footstep_grass({ t, vol }) {
    this._noiseHit({ t, dur: 0.1, type: 'bandpass', freq: 2800, q: 0.7, gain: 0.07 * vol, send: 0.01 });
  },
  splash({ t, vol }) {
    // Body hitting tropical water: a soft low slap and a long wash.
    this._noiseHit({ t, dur: 0.3, type: 'lowpass', freq: 2200, q: 0.55, gain: 0.2 * vol, send: 0.06, buffer: 'pink' });
    this._noiseHit({ t: t + 0.02, dur: 0.55, type: 'bandpass', freq: 1000, q: 0.45, gain: 0.12 * vol, send: 0.04, buffer: 'pink' });
    this._tone({ t, freq: 170, slideTo: 65, dur: 0.22, gain: 0.06 * vol, type: 'sine' });
  },
  jump({ t, vol }) {
    this._noiseHit({ t, dur: 0.16, type: 'bandpass', freq: 900, q: 0.8, gain: 0.12 * vol, send: 0.02 });
  },
  land({ t, vol }) {
    this._noiseHit({ t, dur: 0.14, type: 'lowpass', freq: 600, q: 0.7, gain: 0.22 * vol, send: 0.04, buffer: 'pink' });
    this._tone({ t, freq: 80, slideTo: 42, dur: 0.14, gain: 0.16 * vol });
  },
  car_door_open({ t, vol, pan }) {
    this._noiseHit({ t, dur: 0.09, type: 'bandpass', freq: 1500, q: 3, gain: 0.14 * vol, pan });
    this._tone({ t, freq: 420, slideTo: 260, dur: 0.12, gain: 0.05 * vol, type: 'square', pan });
  },
  car_door_close({ t, vol, pan }) {
    this._noiseHit({ t, dur: 0.11, type: 'lowpass', freq: 1200, q: 1, gain: 0.24 * vol, pan, send: 0.06 });
    this._tone({ t, freq: 120, slideTo: 48, dur: 0.13, gain: 0.2 * vol, type: 'sine', pan });
  },
  engine_start({ t, vol }) {
    this._noiseHit({ t, dur: 0.5, type: 'bandpass', freq: 320, q: 2, gain: 0.12 * vol, send: 0.1, buffer: 'brown' });
    this._tone({ t, freq: 34, slideTo: 58, dur: 0.45, gain: 0.16 * vol, type: 'sawtooth', send: 0.05 });
    this._tone({ t: t + 0.25, freq: 70, slideTo: 110, dur: 0.5, gain: 0.1 * vol, type: 'square', send: 0.05 });
  },
  engine_stop({ t, vol }) {
    this._tone({ t, freq: 90, slideTo: 26, dur: 0.5, gain: 0.12 * vol, type: 'sawtooth', send: 0.04 });
    this._noiseHit({ t, dur: 0.3, type: 'lowpass', freq: 500, q: 0.8, gain: 0.08 * vol, buffer: 'brown' });
  },
  horn({ t, vol }) {
    this._tone({ t, freq: 392, dur: 0.42, gain: 0.09 * vol, type: 'square', send: 0.1 });
    this._tone({ t, freq: 494, dur: 0.42, gain: 0.07 * vol, type: 'square', send: 0.1 });
  },
  tire_screech({ t, vol, opts }) {
    // one-shot variant of the loop
    this._noiseHit({ t, dur: 0.4, type: 'bandpass', freq: 1900, q: 6, gain: 0.12 * vol, send: 0.05, playback: 1.1 });
  },
  crash_light({ t, vol, pan }) {
    this._noiseHit({ t, dur: 0.22, type: 'bandpass', freq: 1800, q: 1.2, gain: 0.32 * vol, pan, send: 0.18 });
    this._tone({ t, freq: 280, slideTo: 90, dur: 0.2, gain: 0.14 * vol, type: 'triangle', pan });
    for (let i = 0; i < 3; i++) {
      this._tone({ t: t + 0.02 + i * 0.017, freq: 2300 + i * 700, dur: 0.16, gain: 0.035 * vol, type: 'triangle', pan, send: 0.2 });
    }
  },
  crash_heavy({ t, vol, pan }) {
    this._noiseHit({ t, dur: 0.5, type: 'lowpass', freq: 900, q: 0.7, gain: 0.55 * vol, pan, send: 0.3, buffer: 'pink' });
    this._tone({ t, freq: 90, slideTo: 30, dur: 0.45, gain: 0.4 * vol, type: 'sine', pan, send: 0.1 });
    this._noiseHit({ t, dur: 0.35, type: 'bandpass', freq: 2600, q: 2, gain: 0.18 * vol, pan, send: 0.2 });
  },
  explosion({ t, vol, pan }) {
    this._noiseHit({ t, dur: 1.1, type: 'lowpass', freq: 700, q: 0.6, gain: 0.7 * vol, pan, send: 0.5, buffer: 'brown' });
    this._tone({ t, freq: 70, slideTo: 22, dur: 0.9, gain: 0.5 * vol, type: 'sine', pan, send: 0.2 });
    this._noiseHit({ t: t + 0.02, dur: 0.5, type: 'bandpass', freq: 1500, q: 0.6, gain: 0.3 * vol, pan, send: 0.4 });
  },
  siren_wail({ t, vol }) {
    this._tone({ t, freq: 680, slideTo: 880, dur: 0.7, gain: 0.07 * vol, type: 'square', send: 0.2 });
    this._tone({ t: t + 0.7, freq: 880, slideTo: 680, dur: 0.7, gain: 0.07 * vol, type: 'square', send: 0.2 });
  },
  police_radio({ t, vol }) {
    this._noiseHit({ t, dur: 0.05, type: 'bandpass', freq: 2200, q: 2, gain: 0.1 * vol, send: 0.02 });
    for (let i = 0; i < 5; i++) {
      this._tone({ t: t + 0.08 + i * 0.055, freq: 700 + hash(i * 7.3) * 900, dur: 0.045, gain: 0.035 * vol, type: 'square', send: 0.03 });
    }
    this._noiseHit({ t: t + 0.42, dur: 0.05, type: 'bandpass', freq: 2600, q: 2, gain: 0.08 * vol, send: 0.02 });
  },
  cash({ t, vol }) {
    this._tone({ t, freq: 1320, dur: 0.14, gain: 0.08 * vol, type: 'sine', send: 0.2 });
    this._tone({ t: t + 0.09, freq: 1760, dur: 0.22, gain: 0.08 * vol, type: 'sine', send: 0.2 });
    this._tone({ t: t + 0.09, freq: 2640, dur: 0.16, gain: 0.03 * vol, type: 'sine', send: 0.2 });
  },
  xp({ t, vol }) {
    [0, 4, 7, 12].forEach((n, i) => {
      this._tone({ t: t + i * 0.055, freq: midiToFreq(72 + n), dur: 0.16, gain: 0.05 * vol, type: 'triangle', send: 0.18 });
    });
  },
  mission_pass({ t, vol }) {
    const notes = [60, 64, 67, 72, 76];
    notes.forEach((n, i) => {
      this._tone({ t: t + i * 0.12, freq: midiToFreq(n), dur: 0.7, gain: 0.07 * vol, type: 'sawtooth', send: 0.3 });
      this._tone({ t: t + i * 0.12, freq: midiToFreq(n + 12), dur: 0.5, gain: 0.03 * vol, type: 'triangle', send: 0.3 });
    });
  },
  mission_fail({ t, vol }) {
    [57, 56, 53, 45].forEach((n, i) => {
      this._tone({ t: t + i * 0.19, freq: midiToFreq(n), dur: 0.8, gain: 0.07 * vol, type: 'sawtooth', send: 0.32 });
    });
  },
  phone_ring({ t, vol }) {
    for (let i = 0; i < 2; i++) {
      this._tone({ t: t + i * 0.42, freq: 1040, dur: 0.15, gain: 0.055 * vol, type: 'sine', send: 0.1 });
      this._tone({ t: t + i * 0.42, freq: 1320, dur: 0.15, gain: 0.04 * vol, type: 'sine', send: 0.1 });
    }
  },
  phone_answer({ t, vol }) {
    this._tone({ t, freq: 760, dur: 0.09, gain: 0.05 * vol, type: 'sine' });
    this._tone({ t: t + 0.09, freq: 1040, dur: 0.12, gain: 0.05 * vol, type: 'sine' });
  },
  ui_click({ t, vol }) {
    this._tone({ t, freq: 1450, dur: 0.035, gain: 0.05 * vol, type: 'triangle', send: 0.02 });
    this._noiseHit({ t, dur: 0.02, type: 'highpass', freq: 5000, q: 1, gain: 0.04 * vol, send: 0 });
  },
  ui_hover({ t, vol }) {
    this._tone({ t, freq: 980, dur: 0.03, gain: 0.022 * vol, type: 'sine', send: 0.02 });
  },
  ui_back({ t, vol }) {
    this._tone({ t, freq: 700, dur: 0.07, gain: 0.04 * vol, type: 'triangle', send: 0.02 });
    this._tone({ t: t + 0.05, freq: 480, dur: 0.09, gain: 0.035 * vol, type: 'triangle', send: 0.02 });
  },
  whoosh({ t, vol }) {
    const s = this._noiseHit({ t, dur: 0.34, type: 'bandpass', freq: 500, q: 1.2, gain: 0.12 * vol, send: 0.18 });
    if (s?.filt) {
      s.filt.frequency.setValueAtTime(320, t);
      s.filt.frequency.exponentialRampToValueAtTime(2800, t + 0.22);
      s.filt.frequency.exponentialRampToValueAtTime(420, t + 0.34);
    }
  },
  thunder({ t, vol }) {
    this._noiseHit({ t, dur: 1.7, type: 'lowpass', freq: 340, q: 0.7, gain: 0.42 * vol, send: 0.55, buffer: 'brown' });
    this._noiseHit({ t: t + 0.03, dur: 0.5, type: 'bandpass', freq: 1200, q: 0.8, gain: 0.2 * vol, send: 0.4 });
    this._tone({ t, freq: 42, slideTo: 24, dur: 1.4, gain: 0.18 * vol, type: 'sine', send: 0.1 });
  },
  rain_loop({ t, vol }) {
    this._noiseHit({ t, dur: 1.6, type: 'bandpass', freq: 2400, q: 0.4, gain: 0.09 * vol, send: 0.1 });
  },
  city_ambience({ t, vol }) {
    this._noiseHit({ t, dur: 2, type: 'lowpass', freq: 600, q: 0.5, gain: 0.05 * vol, buffer: 'brown' });
  },
  ocean_ambience({ t, vol }) {
    this._noiseHit({ t, dur: 2.4, type: 'lowpass', freq: 900, q: 0.4, gain: 0.06 * vol, buffer: 'pink' });
  },
  pickup({ t, vol }) {
    this._tone({ t, freq: 880, dur: 0.09, gain: 0.06 * vol, type: 'triangle', send: 0.1 });
    this._tone({ t: t + 0.07, freq: 1320, dur: 0.14, gain: 0.05 * vol, type: 'triangle', send: 0.1 });
  },
  wanted_up({ t, vol }) {
    this._tone({ t, freq: 420, slideTo: 630, dur: 0.22, gain: 0.09 * vol, type: 'square', send: 0.12 });
    this._tone({ t: t + 0.2, freq: 630, slideTo: 840, dur: 0.24, gain: 0.075 * vol, type: 'square', send: 0.12 });
    this._noiseHit({ t, dur: 0.3, type: 'bandpass', freq: 3000, q: 1, gain: 0.05 * vol, send: 0.1 });
  },
};

/* --------------------------------- Loops ---------------------------------- */

const LOOPS = {
  tire_screech(opts = {}) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer('white');
    src.loop = true;
    src.playbackRate.value = 1.05;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 2100;
    filt.Q.value = 7;
    const g = ctx.createGain();
    g.gain.value = 0.0001;
    g.connect(this.sfxBus);
    src.connect(filt).connect(g);
    src.start();
    let forced = false;
    return {
      setGain: (v) => {
        if (forced) return;
        g.gain.setTargetAtTime(Math.max(0.0001, clamp01(v) * 0.34), ctx.currentTime, 0.06);
      },
      stop: () => {
        forced = true;
        g.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
        setTimeout(() => {
          try {
            src.stop();
          } catch {
            /* ignore */
          }
          src.disconnect();
          filt.disconnect();
          g.disconnect();
        }, 400);
      },
    };
  },
  rain_loop() {
    const bed = new NoiseBed(this, {
      buffer: 'white',
      type: 'bandpass',
      freq: 3000,
      q: 0.5,
      gain: 0,
      destination: this.ambBus,
    });
    return { setGain: (v) => bed.setGain(clamp01(v) * 0.12), stop: () => bed.stop() };
  },
  city_ambience() {
    const bed = new NoiseBed(this, {
      buffer: 'brown',
      type: 'lowpass',
      freq: 260,
      q: 0.5,
      gain: 0,
      lfoRate: 0.05,
      lfoDepth: 0.2,
      destination: this.ambBus,
    });
    return { setGain: (v) => bed.setGain(clamp01(v) * 0.14), stop: () => bed.stop() };
  },
  ocean_ambience() {
    const bed = new NoiseBed(this, {
      buffer: 'pink',
      type: 'lowpass',
      freq: 700,
      q: 0.4,
      gain: 0,
      lfoRate: 0.12,
      lfoDepth: 0.4,
      destination: this.ambBus,
    });
    return { setGain: (v) => bed.setGain(clamp01(v) * 0.18), stop: () => bed.stop() };
  },
};

export const audio = new AudioEngine();
export default audio;
