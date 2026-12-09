import type { BotEntity } from '../core/types';
import type { Player } from '../player/player';

/**
 * In-engine match recorder.
 *
 * Nothing leaves the browser: the last ~90 seconds of every session are kept as
 * a compact Int16 stream (positions in centimetres, angles in 1/10000 rad) and
 * handed to the in-game THEATRE, which replays it in real 3D with cinematic
 * cameras. The user asked for "vids that live in the game", not device videos —
 * this is exactly that: a replay, not a screen capture.
 */

export const MAX_BOT_SLOTS = 6;
export const SAMPLE_RATE = 12; // Hz
export const MAX_SECONDS = 120;
export const MAX_AUTO_SECONDS = 55;
const STRIDE = 1 + 6 + MAX_BOT_SLOTS * 5; // 37 int16 per frame
const MAX_FRAMES = SAMPLE_RATE * MAX_SECONDS;
const STORE_KEY = 'rivals-theatre-v1';
const MAX_CLIPS = 4;

export interface ReplayEvent {
  t: number;
  kind: 'kill' | 'death';
  x: number;
  y: number;
  z: number;
  slot?: number;
  head?: boolean;
  weapon?: string;
}

export interface ReplayBotInfo {
  name: string;
  color: number;
}

export interface ReplayMeta {
  map: string;
  mode: string;
  date: number;
  duration: number;
  kills: number;
  deaths: number;
  accuracy: number;
  bestTTK: number;
  streak: number;
  bots: ReplayBotInfo[];
  /** Which key-art thumbnail the gallery should use. */
  art: string;
}

export interface ReplayClip extends ReplayMeta {
  id: string;
  title: string;
  /** Base64 of the Int16 frame buffer. */
  data: string;
  events: ReplayEvent[];
  frameCount: number;
}

export interface DecodedReplay {
  times: Float32Array;
  /** stride 6: x, y, z, yaw, pitch, alive */
  player: Float32Array;
  /** stride 30: per slot [alive, x, y, z, yaw] */
  bots: Float32Array;
  frameCount: number;
}

const BOT_COLORS = [0x9b5cff, 0xff4545, 0x66f0f5, 0xffc83d, 0x6ee23f, 0xff8ad8];

export function botColor(index: number): number {
  return BOT_COLORS[index % BOT_COLORS.length];
}

const q = (v: number, scale: number): number =>
  Math.max(-32767, Math.min(32767, Math.round(v * scale)));

function encodeFrames(frames: number[][]): string {
  const data = new Int16Array(frames.length * STRIDE);
  let o = 0;
  for (const f of frames) {
    for (let i = 0; i < STRIDE; i++) data[o++] = f[i] ?? 0;
  }
  return bytesToBase64(new Uint8Array(data.buffer));
}

export function decodeReplay(clip: ReplayClip): DecodedReplay {
  const bin = base64ToBytes(clip.data);
  const data = new Int16Array(bin.buffer, bin.byteOffset, Math.floor(bin.byteLength / 2));
  const count = Math.min(clip.frameCount, Math.floor(data.length / STRIDE));
  const times = new Float32Array(count);
  const player = new Float32Array(count * 6);
  const bots = new Float32Array(count * MAX_BOT_SLOTS * 5);
  for (let f = 0; f < count; f++) {
    const base = f * STRIDE;
    times[f] = data[base] / 100;
    const p = f * 6;
    player[p] = data[base + 1] / 100;
    player[p + 1] = data[base + 2] / 100;
    player[p + 2] = data[base + 3] / 100;
    player[p + 3] = data[base + 4] / 10000;
    player[p + 4] = data[base + 5] / 10000;
    player[p + 5] = data[base + 6];
    const b = f * MAX_BOT_SLOTS * 5;
    for (let s = 0; s < MAX_BOT_SLOTS; s++) {
      const src = base + 7 + s * 5;
      const dst = b + s * 5;
      bots[dst] = data[src];
      bots[dst + 1] = data[src + 1] / 100;
      bots[dst + 2] = data[src + 2] / 100;
      bots[dst + 3] = data[src + 3] / 100;
      bots[dst + 4] = data[src + 4] / 10000;
    }
  }
  // Clips saved before the producer-side rebase carry absolute session times.
  // Normalise here so old localStorage clips still play from 0 instead of
  // freezing on their first frame.
  const t0 = times.length > 0 ? times[0] : 0;
  if (t0 > 0.001) {
    for (let f = 0; f < count; f++) times[f] -= t0;
  }
  return { times, player, bots, frameCount: count };
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export class ReplayRecorder {
  private frames: number[][] = [];
  private events: ReplayEvent[] = [];
  private elapsed = 0;
  private sampleAccum = 0;
  private active = false;
  private meta: ReplayMeta = emptyMeta();
  private botInfo: ReplayBotInfo[] = [];
  private botIds: number[] = [];

  get recording(): boolean {
    return this.active;
  }

  get time(): number {
    return this.elapsed;
  }

  start(bots: BotEntity[], map: string, art = 'loading-arena', mode = 'TRAINING'): void {
    this.frames = [];
    this.events = [];
    this.elapsed = 0;
    this.sampleAccum = 0;
    this.active = true;
    this.botInfo = bots.slice(0, MAX_BOT_SLOTS).map((b, i) => ({ name: b.name, color: botColor(i) }));
    this.botIds = bots.slice(0, MAX_BOT_SLOTS).map((b) => b.id);
    this.meta = {
      map,
      mode,
      date: Date.now(),
      duration: 0,
      kills: 0,
      deaths: 0,
      accuracy: 0,
      bestTTK: 0,
      streak: 0,
      bots: this.botInfo,
      art,
    };
  }

  /** Record a rolling frame at a fixed 12 Hz. */
  sample(dt: number, player: Player, bots: BotEntity[], weaponId: string): void {
    if (!this.active) return;
    void weaponId;
    this.elapsed += dt;
    this.sampleAccum += dt;
    const interval = 1 / SAMPLE_RATE;
    while (this.sampleAccum >= interval) {
      this.sampleAccum -= interval;
      this.frames.push(this.frame(player, bots));
      if (this.frames.length > MAX_FRAMES) this.frames.shift();
    }
  }

  private frame(player: Player, bots: BotEntity[]): number[] {
    const f = new Array<number>(STRIDE).fill(0);
    f[0] = q(this.elapsed, 100);
    f[1] = q(player.pos.x, 100);
    f[2] = q(player.pos.y, 100);
    f[3] = q(player.pos.z, 100);
    f[4] = q(player.yaw, 10000);
    f[5] = q(player.pitch, 10000);
    f[6] = player.alive ? 1 : 0;
    for (let s = 0; s < MAX_BOT_SLOTS; s++) {
      const id = this.botIds[s];
      // Ids are captured when the session starts; a respawn or roster rebuild
      // can mint new ones, so fall back to the slot the bot was recorded in
      // instead of writing an empty column for the rest of the match.
      const bot = bots.find((b) => b.id === id) ?? bots[s];
      const o = 7 + s * 5;
      if (!bot) continue;
      f[o] = bot.alive ? 1 : 0;
      f[o + 1] = q(bot.pos.x, 100);
      f[o + 2] = q(bot.pos.y, 100);
      f[o + 3] = q(bot.pos.z, 100);
      f[o + 4] = q(bot.faceYaw, 10000);
    }
    return f;
  }

  addKill(bot: BotEntity, head: boolean, weapon: string): void {
    if (!this.active) return;
    const slot = this.botIds.indexOf(bot.id);
    this.events.push({
      t: this.elapsed,
      kind: 'kill',
      x: bot.pos.x,
      y: bot.pos.y + 1.2,
      z: bot.pos.z,
      slot: slot >= 0 ? slot : undefined,
      head,
      weapon,
    });
    this.meta.kills += 1;
  }

  addDeath(): void {
    if (!this.active) return;
    this.events.push({ t: this.elapsed, kind: 'death', x: 0, y: 0, z: 0 });
    this.meta.deaths += 1;
  }

  /** Copy the live counters into the recording metadata. */
  updateStats(accuracy: number, bestTTK: number, streak: number): void {
    this.meta.accuracy = accuracy;
    this.meta.bestTTK = bestTTK;
    this.meta.streak = Math.max(this.meta.streak, streak);
  }

  /**
   * Build a clip from the rolling buffer. `since` limits it to the last N
   * seconds (the V highlight key asks for 30 s).
   */
  makeClip(since?: number): ReplayClip | null {
    if (!this.active || this.frames.length < 8) return null;
    const cutoff = since ? Math.max(0, this.elapsed - since) : 0;
    let kept = this.frames.filter((f) => f[0] / 100 >= cutoff);
    if (kept.length < 4) return null;
    if (!since) {
      // Auto-saved clips used to open with up to two minutes of the player
      // standing in spawn. Start where the fight starts and cap the length so
      // the gallery is highlights, not idle footage.
      if (!this.hasAction(kept)) return null;
      kept = this.trimToAction(kept);
      if (kept.length < 8) return null;
    }
    const first = kept[0][0] / 100;
    // Rebase frame times to the clip start. Without this a 30 s highlight of a
    // 2 min session keeps absolute timestamps and the player freezes on frame 0.
    const frames = kept.map((f) => {
      const copy = f.slice();
      copy[0] = q(f[0] / 100 - first, 100);
      return copy;
    });
    const last = frames[frames.length - 1][0] / 100;
    const events = this.events.filter((e) => e.t >= first).map((e) => ({ ...e, t: e.t - first }));
    const duration = Math.max(0.5, last);
    const kills = events.filter((e) => e.kind === 'kill').length;
    const deaths = events.filter((e) => e.kind === 'death').length;
    const title = kills > 0 ? `${this.meta.mode} · ${kills} ELIM${kills === 1 ? '' : 'S'}` : `${this.meta.mode} HIGHLIGHT`;
    const arts =
      kills >= 2
        ? ['loading-duel', 'loading-arena']
        : deaths > 0
          ? ['loading-agent', 'loading-duel']
          : ['loading-hero', 'loading-arena', 'loading-duel'];
    const art = arts[Math.floor(this.elapsed) % arts.length];
    return {
      ...this.meta,
      id: `clip-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e4).toString(36)}`,
      title,
      data: encodeFrames(frames),
      events,
      frameCount: frames.length,
      duration,
      kills,
      deaths,
      art,
      date: Date.now(),
      bots: this.botInfo,
    };
  }

  /** Anything worth watching: a kill/death, or actual movement. */
  private hasAction(frames: number[][]): boolean {
    if (this.events.length > 0) return true;
    let travel = 0;
    for (let i = 1; i < frames.length; i++) {
      travel += Math.hypot(frames[i][1] - frames[i - 1][1], frames[i][3] - frames[i - 1][3]) / 100;
      if (travel > 2.5) return true;
    }
    return false;
  }

  /**
   * Drop the dead lead-in: start at the first movement or the first event
   * (with a short run-up) and keep at most MAX_AUTO_SECONDS of clip.
   */
  private trimToAction(frames: number[][]): number[][] {
    const window = SAMPLE_RATE;
    let start = 0;
    for (let i = 0; i < frames.length - window; i++) {
      const t = frames[i][0] / 100;
      const nearEvent = this.events.some((e) => e.t >= t - 1.5 && e.t <= t + 3);
      const moved =
        Math.hypot(frames[i + window][1] - frames[i][1], frames[i + window][3] - frames[i][3]) / 100;
      if (nearEvent || moved > 0.7) {
        start = i;
        break;
      }
    }
    if (start > 0) start = Math.max(0, start - Math.round(SAMPLE_RATE * 0.6));
    const trimmed = frames.slice(start);
    const maxFrames = MAX_AUTO_SECONDS * SAMPLE_RATE;
    return trimmed.length > maxFrames ? trimmed.slice(trimmed.length - maxFrames) : trimmed;
  }

  finish(): ReplayClip | null {
    const clip = this.makeClip();
    this.active = false;
    return clip;
  }

  reset(): void {
    this.frames = [];
    this.events = [];
    this.elapsed = 0;
    this.active = false;
  }
}

function emptyMeta(): ReplayMeta {
  return {
    map: 'Training Range',
    mode: 'TRAINING',
    date: Date.now(),
    duration: 0,
    kills: 0,
    deaths: 0,
    accuracy: 0,
    bestTTK: 0,
    streak: 0,
    bots: [],
    art: 'loading-arena',
  };
}

/* -------------------------------------------------------------------------- */
/* Storage                                                                    */
/* -------------------------------------------------------------------------- */

export function loadClips(): ReplayClip[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((c): c is ReplayClip => {
      if (!c || typeof c !== 'object') return false;
      const r = c as Partial<ReplayClip>;
      return typeof r.id === 'string' && typeof r.data === 'string' && typeof r.title === 'string';
    });
  } catch {
    return [];
  }
}

export function saveClip(clip: ReplayClip): ReplayClip[] {
  const clips = loadClips().filter((c) => c.id !== clip.id);
  clips.unshift(clip);
  while (clips.length > MAX_CLIPS) clips.pop();
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(clips));
  } catch {
    // Quota: drop the oldest and try once more.
    clips.pop();
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(clips));
    } catch {
      /* give up silently — the game keeps running */
    }
  }
  return clips;
}

export function deleteClip(id: string): ReplayClip[] {
  const clips = loadClips().filter((c) => c.id !== id);
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(clips));
  } catch {
    /* ignore */
  }
  return clips;
}

export function formatClipDate(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) +
    ' · ' +
    d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
