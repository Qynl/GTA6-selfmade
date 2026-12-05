/** Math helpers used across the game. All angles are radians unless stated. */

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => (b === a ? 0 : (v - a) / (b - a));
export const smoothstep = (a, b, v) => {
  const t = clamp01(invLerp(a, b, v));
  return t * t * (3 - 2 * t);
};
/** Frame-rate independent exponential smoothing. */
export const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
export const sign = (v) => (v < 0 ? -1 : 1);
export const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
export const randInt = (a, b) => Math.floor(rand(a, b + 1));
export const pick = (arr) => arr[(Math.random() * arr.length) | 0];
export const chance = (p) => Math.random() < p;
export const dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
export const distSq2 = (ax, az, bx, bz) => (ax - bx) ** 2 + (az - bz) ** 2;

/** Shortest signed angular difference from a to b, in (-PI, PI]. */
export function angleDelta(a, b) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}
export function angleLerp(a, b, t) {
  return a + angleDelta(a, b) * t;
}
export function dampAngle(a, b, lambda, dt) {
  return a + angleDelta(a, b) * (1 - Math.exp(-lambda * dt));
}

/** Deterministic PRNG (mulberry32) so the same seed rebuilds the same city. */
export function makeRng(seed = 1337) {
  let s = seed >>> 0;
  const rng = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rng.range = (a, b) => a + rng() * (b - a);
  rng.int = (a, b) => Math.floor(rng.range(a, b + 1));
  rng.pick = (arr) => arr[Math.floor(rng() * arr.length) % arr.length];
  rng.chance = (p) => rng() < p;
  rng.fork = () => makeRng(Math.floor(rng() * 0xffffffff));
  return rng;
}

/* ------------------------------ value noise ------------------------------ */

const NOISE_SIZE = 256;
const NOISE_MASK = NOISE_SIZE - 1;
const noiseTable = new Float32Array(NOISE_SIZE * NOISE_SIZE);
const perm = new Uint8Array(NOISE_SIZE * 2);
{
  const rng = makeRng(90210);
  for (let i = 0; i < NOISE_SIZE * NOISE_SIZE; i++) noiseTable[i] = rng();
  for (let i = 0; i < NOISE_SIZE; i++) perm[i] = i;
  for (let i = NOISE_SIZE - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = perm[i];
    perm[i] = perm[j];
    perm[j] = t;
  }
  for (let i = 0; i < NOISE_SIZE; i++) perm[i + NOISE_SIZE] = perm[i];
}
const fade = (t) => t * t * (3 - 2 * t);
const nval = (ix, iy) => noiseTable[(perm[ix & NOISE_MASK] << 8) + (perm[(iy + 37) & NOISE_MASK])] || 0;

/** Smooth 2D value noise in [0,1]. */
export function noise2(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = fade(xf);
  const v = fade(yf);
  const a = nval(xi, yi);
  const b = nval(xi + 1, yi);
  const c = nval(xi, yi + 1);
  const d = nval(xi + 1, yi + 1);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}

/** Fractal brownian motion value noise in [0,1]. */
export function fbm(x, y, octaves = 4, lacunarity = 2, gain = 0.5) {
  let amp = 1;
  let freq = 1;
  let sum = 0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise2(x * freq, y * freq);
    norm += amp;
    amp *= gain;
    freq *= lacunarity;
  }
  return sum / norm;
}

/** Rotate a point around the Y axis. */
export function rotateY(x, z, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [x * c + z * s, -x * s + z * c];
}

/** Move `current` toward `target` by at most `maxDelta`. */
export function moveToward(current, target, maxDelta) {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}

/** Wrap a number into [0, m). */
export const wrap = (v, m) => ((v % m) + m) % m;

/** Convert m/s to a display speed value (km/h). */
export const msToKph = (v) => v * 3.6;
