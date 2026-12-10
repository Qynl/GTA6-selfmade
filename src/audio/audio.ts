import type { AudioAPI, WeaponId } from '../core/types';

/**
 * Fully synthesized RIVALS-ish sound design.
 *
 * No audio files: every sound is built from oscillators, filtered noise and a
 * generated reverb impulse. The engine is deliberately lazy because browsers
 * refuse to start an AudioContext before a user gesture.
 */

interface Bus {
  ctx: AudioContext;
  master: GainNode;
  sfx: GainNode;
  music: GainNode;
  comp: DynamicsCompressorNode;
  reverb: ConvolverNode;
  reverbSend: GainNode;
  noise: AudioBuffer;
}

interface NoiseOpts {
  freq: number;
  freqEnd?: number;
  q?: number;
  dur: number;
  gain: number;
  type?: BiquadFilterType;
  attack?: number;
  delay?: number;
  pan?: number;
  reverb?: number;
}

interface ToneOpts {
  freq: number;
  freqEnd?: number;
  dur: number;
  gain: number;
  type?: OscillatorType;
  attack?: number;
  delay?: number;
  pan?: number;
  reverb?: number;
}

const MAX_VOICES = 56;
const SHOT_WINDOW_MS = 130;

/**
 * Roster weapons that reuse an existing synthesised shot.
 *
 * Every id here has its own model and stats; only the sound is shared until a
 * dedicated voice is written, which is far better than a silent gun.
 */
/** Synthesised shot voices; most are a weapon id, a few are shared families. */
type ShotFamily = WeaponId | 'smg' | 'minigun' | 'bow' | 'paint' | 'launcher';

const AUDIO_FAMILY: Partial<Record<WeaponId, ShotFamily>> = {
  uzi: 'smg',
  energyRifle: 'energy',
  minigun: 'minigun',
  bow: 'bow',
  crossbow: 'bow',
  exogun: 'energy',
  freezeRay: 'energy',
  flareGun: 'launcher',
  distortion: 'energy',
  katana: 'knife',
  battleAxe: 'knife',
  chainsaw: 'knife',
  spear: 'knife',
  scythe: 'knife',
  flashbang: 'grenade',
  molotov: 'grenade',
  smoke: 'grenade',
  medkit: 'grenade',
  jumpPad: 'grenade',
  paintball: 'paint',
  spray: 'smg',
  gunblade: 'revolver',
  slingshot: 'bow',
  wildcat: 'smg',
  rpg: 'launcher',
  shorty: 'shotgun',
  permafrost: 'energy',
  daggers: 'knife',
  maul: 'knife',
  trowel: 'knife',
  grappler: 'grenade',
  warper: 'grenade',
  warpstone: 'grenade',
  satchel: 'grenade',
  tripmine: 'grenade',
  riotShield: 'grenade',
  warHorn: 'grenade',
  grenadeLauncher: 'launcher',
};
const SHOT_BUDGET = 14;

function makeImpulse(ctx: AudioContext, seconds = 1.5, decay = 3.2): AudioBuffer {
  const rate = ctx.sampleRate;
  const len = Math.floor(rate * seconds);
  const buf = ctx.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      // Slight stereo decorrelation + early-reflection-ish bumps.
      const env = Math.pow(1 - t, decay) * (1 - 0.35 * Math.sin(t * 40 + ch));
      data[i] = (Math.random() * 2 - 1) * env;
    }
  }
  return buf;
}

function makeNoise(ctx: AudioContext, seconds = 2): AudioBuffer {
  const rate = ctx.sampleRate;
  const len = Math.floor(rate * seconds);
  const buf = ctx.createBuffer(1, len, rate);
  const data = buf.getChannelData(0);
  // Pink-ish noise reads warmer than pure white for gunshots.
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.22;
  }
  return buf;
}

export class AudioEngine implements AudioAPI {
  private busRef: Bus | null = null;
  private masterVol = 0.8;
  private sfxVol = 1;
  private musicVol = 0.5;
  private voices = 0;
  private shotTimes: number[] = [];
  private lastFootstep = 0;
  private shotPitch = 1;
  private ambientWanted = false;
  private ambientNodes: { src: AudioBufferSourceNode; gain: GainNode; filter: BiquadFilterNode } | null = null;

  /* ------------------------------------------------------------------ */

  unlock(): void {
    if (!this.busRef) {
      this.busRef = this.init();
      this.applyVolumes();
    }
    const ctx = this.busRef?.ctx;
    if (ctx && ctx.state !== 'running') void ctx.resume();
    if (this.ambientWanted) this.ambientNodes = this.startAmbient();
  }

  private init(): Bus | null {
    const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
    const Ctor = w.AudioContext ?? w.webkitAudioContext;
    if (!Ctor) return null;
    let ctx: AudioContext;
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }

    const master = ctx.createGain();
    master.gain.value = this.masterVol;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 22;
    comp.ratio.value = 7;
    comp.attack.value = 0.0025;
    comp.release.value = 0.16;

    const sfx = ctx.createGain();
    sfx.gain.value = this.sfxVol;

    const music = ctx.createGain();
    music.gain.value = this.musicVol;

    const reverb = ctx.createConvolver();
    reverb.buffer = makeImpulse(ctx);

    const reverbSend = ctx.createGain();
    reverbSend.gain.value = 0.25;

    sfx.connect(comp);
    music.connect(comp);
    reverbSend.connect(reverb);
    reverb.connect(comp);
    comp.connect(master);
    master.connect(ctx.destination);

    return {
      ctx,
      master,
      sfx,
      music,
      comp,
      reverb,
      reverbSend,
      noise: makeNoise(ctx),
    };
  }

  private applyVolumes(): void {
    const b = this.busRef;
    if (!b) return;
    const t = b.ctx.currentTime;
    b.master.gain.setTargetAtTime(this.masterVol, t, 0.03);
    b.sfx.gain.setTargetAtTime(this.sfxVol, t, 0.03);
    b.music.gain.setTargetAtTime(this.musicVol, t, 0.03);
  }

  setMasterVolume(v: number): void {
    this.masterVol = Math.min(1, Math.max(0, v));
    this.applyVolumes();
  }

  setSfxVolume(v: number): void {
    this.sfxVol = Math.min(1, Math.max(0, v));
    this.applyVolumes();
  }

  setMusicVolume(v: number): void {
    this.musicVol = Math.min(1, Math.max(0, v));
    this.applyVolumes();
  }

  /** Live context that can actually play right now, or null. */
  private ready(): Bus | null {
    const b = this.busRef;
    if (!b) return null;
    if (b.ctx.state !== 'running') return null;
    if (this.voices >= MAX_VOICES) return null;
    return b;
  }

  private countVoice(node: AudioScheduledSourceNode): void {
    this.voices++;
    node.onended = () => {
      this.voices = Math.max(0, this.voices - 1);
    };
  }

  private connectOut(b: Bus, gain: GainNode, pan: number | undefined, reverb: number): void {
    let tail: AudioNode = gain;
    if (pan && pan !== 0 && typeof b.ctx.createStereoPanner === 'function') {
      const p = b.ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      tail.connect(p);
      tail = p;
    }
    tail.connect(b.sfx);
    if (reverb > 0) {
      const send = b.ctx.createGain();
      send.gain.value = reverb;
      tail.connect(send);
      send.connect(b.reverbSend);
    }
  }

  private noiseHit(o: NoiseOpts): void {
    const b = this.ready();
    if (!b) return;
    const ctx = b.ctx;
    const t0 = ctx.currentTime + (o.delay ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = b.noise;
    src.loop = true;

    const filt = ctx.createBiquadFilter();
    filt.type = o.type ?? 'lowpass';
    filt.frequency.setValueAtTime(Math.max(20, o.freq * this.shotPitch), t0);
    if (o.freqEnd !== undefined) {
      filt.frequency.exponentialRampToValueAtTime(Math.max(20, o.freqEnd * this.shotPitch), t0 + o.dur);
    }
    filt.Q.value = o.q ?? 0.8;

    const g = ctx.createGain();
    const peak = Math.max(0.0004, o.gain);
    const attack = o.attack ?? 0.002;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);

    src.connect(filt);
    filt.connect(g);
    this.connectOut(b, g, o.pan, o.reverb ?? 0.14);

    src.start(t0, Math.random() * Math.max(0.01, b.noise.duration - o.dur - 0.1), o.dur + 0.05);
    src.stop(t0 + o.dur + 0.06);
    this.countVoice(src);
  }

  private toneHit(o: ToneOpts): void {
    const b = this.ready();
    if (!b) return;
    const ctx = b.ctx;
    const t0 = ctx.currentTime + (o.delay ?? 0);
    const osc = ctx.createOscillator();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(Math.max(20, o.freq * this.shotPitch), t0);
    if (o.freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.freqEnd * this.shotPitch), t0 + o.dur);
    }
    const g = ctx.createGain();
    const peak = Math.max(0.0004, o.gain);
    const attack = o.attack ?? 0.003;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    osc.connect(g);
    this.connectOut(b, g, o.pan, o.reverb ?? 0.1);
    osc.start(t0);
    osc.stop(t0 + o.dur + 0.02);
    this.countVoice(osc);
  }

  private click(freq: number, dur: number, gain: number, delay = 0): void {
    this.noiseHit({ freq, type: 'bandpass', q: 2.2, dur, gain, delay, attack: 0.001 });
    this.toneHit({ freq: freq * 1.6, dur: dur * 1.4, gain: gain * 0.35, type: 'triangle', delay });
  }

  /* ------------------------------------------------------------------ */
  /* Guns                                                                */
  /* ------------------------------------------------------------------ */

  shot(id: WeaponId, pitch = 1): void {
    const b = this.ready();
    if (!b) return;
    const now = performance.now();
    this.shotTimes = this.shotTimes.filter((t) => now - t < SHOT_WINDOW_MS);
    if (this.shotTimes.length >= SHOT_BUDGET) return;
    this.shotTimes.push(now);
    const previousPitch = this.shotPitch;
    this.shotPitch = Math.max(0.7, Math.min(1.35, pitch));

    // New roster weapons borrow the closest synthesised family so every gun
    // has a voice before a bespoke sample exists.
    switch (AUDIO_FAMILY[id] ?? (id as ShotFamily)) {
      case 'assault':
        this.noiseHit({ freq: 2600, freqEnd: 700, type: 'bandpass', q: 0.7, dur: 0.11, gain: 0.5, reverb: 0.2 });
        this.noiseHit({ freq: 5200, freqEnd: 1800, type: 'highpass', dur: 0.03, gain: 0.16, reverb: 0.05 });
        this.toneHit({ freq: 128, freqEnd: 48, dur: 0.14, gain: 0.62, reverb: 0.16 });
        this.click(3400, 0.018, 0.12);
        break;
      case 'burst':
        this.noiseHit({ freq: 3200, freqEnd: 1100, type: 'bandpass', q: 0.9, dur: 0.085, gain: 0.44, reverb: 0.16 });
        this.toneHit({ freq: 180, freqEnd: 70, dur: 0.1, gain: 0.45, reverb: 0.12 });
        this.click(4200, 0.014, 0.1);
        break;
      case 'handgun':
        this.noiseHit({ freq: 3400, freqEnd: 1200, type: 'bandpass', q: 0.8, dur: 0.07, gain: 0.4, reverb: 0.12 });
        this.toneHit({ freq: 210, freqEnd: 90, dur: 0.08, gain: 0.4, reverb: 0.1 });
        this.click(4600, 0.012, 0.08);
        break;
      case 'energy':
        this.toneHit({ freq: 1600, freqEnd: 420, dur: 0.08, gain: 0.22, type: 'square', reverb: 0.2 });
        this.noiseHit({ freq: 4200, freqEnd: 1800, type: 'bandpass', q: 1.2, dur: 0.05, gain: 0.28, reverb: 0.1 });
        this.toneHit({ freq: 280, freqEnd: 120, dur: 0.06, gain: 0.2, reverb: 0.1 });
        break;
      case 'revolver':
        this.noiseHit({ freq: 2200, freqEnd: 600, type: 'bandpass', q: 0.6, dur: 0.16, gain: 0.6, reverb: 0.3 });
        this.toneHit({ freq: 150, freqEnd: 52, dur: 0.24, gain: 0.62, reverb: 0.26 });
        this.toneHit({ freq: 1380, freqEnd: 900, dur: 0.18, gain: 0.05, type: 'triangle', reverb: 0.3 });
        break;
      case 'shotgun':
        this.noiseHit({ freq: 1400, freqEnd: 180, type: 'lowpass', q: 1.1, dur: 0.3, gain: 0.72, reverb: 0.35 });
        this.noiseHit({ freq: 4200, freqEnd: 900, type: 'bandpass', dur: 0.12, gain: 0.28, reverb: 0.2 });
        this.toneHit({ freq: 84, freqEnd: 32, dur: 0.34, gain: 0.68, reverb: 0.3 });
        break;
      case 'sniper':
        this.noiseHit({ freq: 6000, freqEnd: 900, type: 'bandpass', q: 0.5, dur: 0.09, gain: 0.8, reverb: 0.4 });
        this.noiseHit({ freq: 1200, freqEnd: 260, type: 'lowpass', dur: 0.7, gain: 0.32, reverb: 0.55 });
        this.toneHit({ freq: 95, freqEnd: 30, dur: 0.55, gain: 0.75, reverb: 0.45 });
        this.click(5200, 0.02, 0.16);
        break;
      case 'fists':
      case 'knife':
        this.meleeSwing(pitch);
        break;
      case 'grenade':
        this.noiseHit({ freq: 900, freqEnd: 2400, type: 'bandpass', q: 0.6, dur: 0.22, gain: 0.2, attack: 0.03, reverb: 0.1 });
        break;
      case 'flamethrower':
        this.noiseHit({ freq: 700, freqEnd: 1800, type: 'lowpass', q: 0.5, dur: 0.16, gain: 0.3, attack: 0.02, reverb: 0.12 });
        this.toneHit({ freq: 120, freqEnd: 90, dur: 0.12, gain: 0.16, reverb: 0.1 });
        break;
      case 'smg':
        // Sharp, fast and thin: the Uzi and Wildcat chatter instead of booming.
        this.noiseHit({ freq: 3600, freqEnd: 1100, type: 'bandpass', q: 0.8, dur: 0.055, gain: 0.34, reverb: 0.1 });
        this.toneHit({ freq: 168, freqEnd: 72, dur: 0.07, gain: 0.34, reverb: 0.08 });
        this.click(5200, 0.01, 0.07);
        break;
      case 'minigun':
        // A low mechanical hose, not a rifle shot.
        this.noiseHit({ freq: 2200, freqEnd: 600, type: 'bandpass', q: 0.6, dur: 0.06, gain: 0.42, reverb: 0.18 });
        this.toneHit({ freq: 110, freqEnd: 46, dur: 0.09, gain: 0.5, reverb: 0.12 });
        this.click(3000, 0.012, 0.08);
        break;
      case 'bow':
        // String twang and a short arrow hiss.
        this.toneHit({ freq: 240, freqEnd: 120, dur: 0.14, gain: 0.22, type: 'triangle', reverb: 0.2 });
        this.noiseHit({ freq: 2600, freqEnd: 900, type: 'bandpass', q: 0.4, dur: 0.18, gain: 0.16, attack: 0.01, reverb: 0.15 });
        break;
      case 'paint':
        this.noiseHit({ freq: 1500, freqEnd: 400, type: 'lowpass', q: 0.9, dur: 0.07, gain: 0.3, reverb: 0.08 });
        this.toneHit({ freq: 320, freqEnd: 160, dur: 0.06, gain: 0.16, type: 'sine' });
        break;
      case 'launcher':
        // Whoosh and a heavy tube thump.
        this.noiseHit({ freq: 500, freqEnd: 1400, type: 'bandpass', q: 0.5, dur: 0.2, gain: 0.3, attack: 0.02, reverb: 0.25 });
        this.toneHit({ freq: 70, freqEnd: 34, dur: 0.3, gain: 0.6, reverb: 0.3 });
        break;
      default:
        this.noiseHit({ freq: 2400, freqEnd: 800, dur: 0.08, gain: 0.4 });
        this.toneHit({ freq: 150, freqEnd: 60, dur: 0.1, gain: 0.4 });
    }
    this.shotPitch = previousPitch;
  }

  dryFire(): void {
    this.click(2600, 0.03, 0.16);
    this.toneHit({ freq: 320, freqEnd: 180, dur: 0.05, gain: 0.08, type: 'square', reverb: 0.05 });
  }

  reload(id: WeaponId, pitch = 1): void {
    const heavy = id === 'shotgun' || id === 'sniper' || id === 'revolver';
    const t = heavy ? 1.3 : 0.9;
    this.shotPitch = Math.max(0.7, Math.min(1.35, pitch));
    this.click(1800, 0.03, 0.13, 0.02);
    this.noiseHit({ freq: 900, freqEnd: 500, type: 'bandpass', dur: 0.12, gain: 0.12, delay: 0.06, reverb: 0.08 });
    this.click(2600, 0.025, 0.11, t * 0.44);
    this.noiseHit({ freq: 1400, freqEnd: 700, type: 'bandpass', dur: 0.16, gain: 0.1, delay: t * 0.5, reverb: 0.1 });
    if (heavy) this.click(1200, 0.04, 0.12, t * 0.72);
    this.shotPitch = 1;
  }

  reloadDone(id: WeaponId, pitch = 1): void {
    const heavy = id === 'shotgun' || id === 'sniper' || id === 'revolver';
    this.shotPitch = Math.max(0.7, Math.min(1.35, pitch));
    this.click(heavy ? 2200 : 3200, 0.028, 0.18);
    this.click(heavy ? 1500 : 2400, 0.02, 0.12, 0.07);
    this.toneHit({ freq: heavy ? 220 : 320, freqEnd: 120, dur: 0.06, gain: 0.08, type: 'triangle' });
    this.shotPitch = 1;
  }

  equip(id: WeaponId, pitch = 1): void {
    const metal = id !== 'fists';
    this.shotPitch = Math.max(0.7, Math.min(1.35, pitch));
    this.noiseHit({ freq: 1200, freqEnd: 500, type: 'bandpass', dur: 0.09, gain: 0.1, reverb: 0.06 });
    if (metal) this.click(2200, 0.02, 0.1);
    this.shotPitch = 1;
  }

  /* ------------------------------------------------------------------ */
  /* Feedback                                                            */
  /* ------------------------------------------------------------------ */

  hitmarker(crit: boolean): void {
    const f = crit ? 2350 : 1680;
    this.toneHit({ freq: f, freqEnd: f * 0.86, dur: 0.05, gain: crit ? 0.22 : 0.16, type: 'triangle', reverb: 0.04 });
    this.noiseHit({ freq: crit ? 5200 : 4200, type: 'bandpass', q: 3, dur: 0.02, gain: 0.1 });
  }

  hitmarkerKill(): void {
    this.toneHit({ freq: 950, dur: 0.09, gain: 0.2, type: 'triangle', reverb: 0.2 });
    this.toneHit({ freq: 1420, dur: 0.14, gain: 0.18, type: 'triangle', delay: 0.075, reverb: 0.25 });
    this.noiseHit({ freq: 6000, type: 'highpass', dur: 0.05, gain: 0.08, delay: 0.075 });
  }

  footstep(speed: number): void {
    const b = this.ready();
    if (!b) return;
    const now = b.ctx.currentTime;
    if (now - this.lastFootstep < 0.19) return;
    this.lastFootstep = now;
    const s = Math.max(0, Math.min(1.6, speed / 8.5));
    if (s < 0.15) return;
    this.noiseHit({
      freq: 1100 + Math.random() * 500,
      freqEnd: 380,
      type: 'lowpass',
      q: 0.9,
      dur: 0.055,
      gain: 0.035 + s * 0.055,
      pan: (Math.random() - 0.5) * 0.5,
      reverb: 0.05,
    });
    this.toneHit({ freq: 110, freqEnd: 70, dur: 0.05, gain: 0.02 + s * 0.03 });
  }

  jump(): void {
    this.noiseHit({ freq: 700, freqEnd: 2000, type: 'bandpass', q: 0.7, dur: 0.16, gain: 0.1, attack: 0.02, reverb: 0.05 });
  }

  doubleJump(): void {
    this.noiseHit({ freq: 1200, freqEnd: 3200, type: 'bandpass', q: 0.8, dur: 0.2, gain: 0.14, attack: 0.02, reverb: 0.12 });
    this.toneHit({ freq: 520, freqEnd: 900, dur: 0.12, gain: 0.06, type: 'sine' });
  }

  land(impact: number): void {
    const k = Math.max(0, Math.min(1, impact));
    this.noiseHit({ freq: 700, freqEnd: 180, type: 'lowpass', dur: 0.11, gain: 0.08 + k * 0.22, reverb: 0.08 });
    this.toneHit({ freq: 105, freqEnd: 48, dur: 0.14, gain: 0.1 + k * 0.35 });
  }

  slide(): void {
    this.noiseHit({ freq: 1000, freqEnd: 320, type: 'bandpass', q: 0.75, dur: 0.42, gain: 0.15, attack: 0.012, reverb: 0.08 });
    this.noiseHit({ freq: 260, type: 'lowpass', dur: 0.36, gain: 0.07, attack: 0.02 });
  }

  whizz(): void {
    this.noiseHit({
      freq: 4200,
      freqEnd: 900,
      type: 'bandpass',
      q: 4,
      dur: 0.13,
      gain: 0.13,
      attack: 0.01,
      pan: (Math.random() - 0.5) * 1.4,
      reverb: 0.06,
    });
  }

  explosion(pitch = 1): void {
    this.shotPitch = Math.max(0.7, Math.min(1.35, pitch));
    this.noiseHit({ freq: 900, freqEnd: 90, type: 'lowpass', q: 0.9, dur: 0.85, gain: 0.85, reverb: 0.5 });
    this.toneHit({ freq: 68, freqEnd: 24, dur: 0.8, gain: 0.9, reverb: 0.4 });
    this.noiseHit({ freq: 3200, freqEnd: 500, type: 'bandpass', dur: 0.25, gain: 0.2, delay: 0.02, reverb: 0.3 });
    for (let i = 0; i < 4; i++) {
      this.click(1400 + Math.random() * 1800, 0.03, 0.07, 0.15 + Math.random() * 0.45);
    }
    this.shotPitch = 1;
  }

  meleeSwing(pitch = 1): void {
    this.shotPitch = Math.max(0.7, Math.min(1.35, pitch));
    this.noiseHit({ freq: 1400, freqEnd: 380, type: 'bandpass', q: 1.2, dur: 0.18, gain: 0.18, attack: 0.02, reverb: 0.05 });
    this.shotPitch = 1;
  }

  meleeHit(crit: boolean, pitch = 1): void {
    this.shotPitch = Math.max(0.7, Math.min(1.35, pitch));
    this.toneHit({ freq: 150, freqEnd: 58, dur: 0.16, gain: crit ? 0.5 : 0.36, reverb: 0.08 });
    this.noiseHit({ freq: 1800, freqEnd: 500, type: 'lowpass', dur: 0.1, gain: crit ? 0.32 : 0.22, reverb: 0.06 });
    if (crit) this.click(3200, 0.03, 0.16);
    this.shotPitch = 1;
  }

  scope(on: boolean): void {
    this.click(on ? 2800 : 2000, 0.025, 0.08);
    this.toneHit({ freq: on ? 640 : 420, freqEnd: on ? 880 : 300, dur: 0.06, gain: 0.04, type: 'sine' });
  }

  grenadeBounce(pitch = 1): void {
    this.shotPitch = Math.max(0.7, Math.min(1.35, pitch));
    this.toneHit({ freq: 720, freqEnd: 480, dur: 0.09, gain: 0.08, type: 'triangle', reverb: 0.2 });
    this.noiseHit({ freq: 2400, type: 'bandpass', dur: 0.03, gain: 0.06 });
    this.shotPitch = 1;
  }

  uiClick(): void {
    this.toneHit({ freq: 1250, freqEnd: 900, dur: 0.035, gain: 0.07, type: 'triangle' });
    this.noiseHit({ freq: 5200, type: 'highpass', dur: 0.012, gain: 0.03 });
  }

  uiHover(): void {
    this.toneHit({ freq: 760, freqEnd: 820, dur: 0.025, gain: 0.025, type: 'sine' });
  }

  countdownTick(): void {
    this.toneHit({ freq: 880, dur: 0.11, gain: 0.1, type: 'triangle', reverb: 0.15 });
    this.toneHit({ freq: 1760, dur: 0.06, gain: 0.03, type: 'sine' });
  }

  oobBeep(): void {
    this.toneHit({ freq: 880, freqEnd: 760, dur: 0.09, gain: 0.5, type: 'square', reverb: 0.1 });
    this.toneHit({ freq: 620, freqEnd: 560, dur: 0.12, gain: 0.32, type: 'square', reverb: 0.1 });
  }

  damageTaken(): void {
    this.toneHit({ freq: 120, freqEnd: 52, dur: 0.22, gain: 0.35, reverb: 0.1 });
    this.noiseHit({ freq: 900, freqEnd: 200, type: 'lowpass', dur: 0.16, gain: 0.18 });
    this.toneHit({ freq: 60, dur: 0.16, gain: 0.18, delay: 0.16, type: 'sine' });
  }

  respawn(): void {
    this.toneHit({ freq: 420, freqEnd: 620, dur: 0.28, gain: 0.09, type: 'sine', reverb: 0.3 });
    this.toneHit({ freq: 630, freqEnd: 940, dur: 0.32, gain: 0.06, type: 'sine', delay: 0.06, reverb: 0.35 });
    this.noiseHit({ freq: 600, freqEnd: 2600, type: 'bandpass', dur: 0.35, gain: 0.05, attack: 0.1, reverb: 0.3 });
  }

  /* ------------------------------------------------------------------ */
  /* Ambient                                                             */
  /* ------------------------------------------------------------------ */

  ambient(on: boolean): void {
    this.ambientWanted = on;
    if (on) {
      if (!this.ambientNodes && this.busRef && this.busRef.ctx.state === 'running') {
        this.ambientNodes = this.startAmbient();
      }
      return;
    }
    const a = this.ambientNodes;
    this.ambientNodes = null;
    if (!a) return;
    const t = a.gain.context.currentTime;
    a.gain.gain.cancelScheduledValues(t);
    a.gain.gain.setTargetAtTime(0.0001, t, 0.25);
    try {
      a.src.stop(t + 1.2);
    } catch {
      /* already stopped */
    }
  }

  private startAmbient(): { src: AudioBufferSourceNode; gain: GainNode; filter: BiquadFilterNode } | null {
    const b = this.busRef;
    if (!b || b.ctx.state !== 'running') return null;
    const ctx = b.ctx;
    const src = ctx.createBufferSource();
    src.buffer = b.noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 380;
    filter.Q.value = 0.35;
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    gain.gain.setTargetAtTime(0.032, ctx.currentTime, 0.8);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(b.sfx);
    src.start();

    // Slow wind movement.
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    return { src, gain, filter };
  }
}

export function createAudio(): AudioEngine {
  return new AudioEngine();
}
