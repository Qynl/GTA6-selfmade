/**
 * Procedural material library.
 *
 * Every texture in the game is generated at boot on a 2D canvas: albedo, normal
 * and roughness maps derived from fractal noise. That means the build ships with
 * zero image assets (no CORS, no broken links, instant GitHub Pages deploy) while
 * still giving full PBR response: normal-mapped asphalt, wet-look roughness,
 * metal-flake car paint, emissive windows and neon tube materials.
 */
import * as THREE from 'three';
import { fbm, noise2, makeRng, clamp01, lerp } from './mathx.js';

let maxAniso = 4;
const texCache = new Map();
const matCache = new Map();

/* ------------------------------- utilities ------------------------------- */

function canvas2d(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d', { willReadFrequently: true }) };
}

function textureFromCanvas(canvas, { srgb = true, repeat = [1, 1], wrap = THREE.RepeatWrapping } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = wrap;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = maxAniso;
  t.needsUpdate = true;
  return t;
}

/** Build a tangent-space normal map from a Float32Array height field. */
function normalMapFromHeight(height, size, strength = 2.4) {
  const { c, ctx } = canvas2d(size);
  const img = ctx.createImageData(size, size);
  const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      // Normalize (dx, dy, 1)
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      img.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((-dy / len) * 0.5 + 0.5) * 255;
      img.data[i + 2] = (1 / len) * 0.5 * 255 + 127.5;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return textureFromCanvas(c, { srgb: false });
}

function roughnessMapFromHeight(height, size, lo, hi) {
  const { c, ctx } = canvas2d(size);
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = lerp(lo, hi, clamp01(height[i])) * 255;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return textureFromCanvas(c, { srgb: false });
}

/**
 * Generate an albedo/height pair from a per-pixel callback.
 * fn(x, y, u, v) -> [r, g, b, height] with rgb in 0..255 and height 0..1.
 */
function surface(key, size, fn, { repeat = [1, 1], normalStrength = 2.2, rough = [0.55, 0.95] } = {}) {
  if (texCache.has(key)) return texCache.get(key);
  const { c, ctx } = canvas2d(size);
  const img = ctx.createImageData(size, size);
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const [r, g, b, h] = fn(x, y, u, v);
      const i = (y * size + x) * 4;
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = 255;
      height[y * size + x] = h;
    }
  }
  ctx.putImageData(img, 0, 0);
  const map = textureFromCanvas(c, { repeat });
  const normalMap = normalMapFromHeight(height, size, normalStrength);
  normalMap.repeat.set(repeat[0], repeat[1]);
  const roughnessMap = roughnessMapFromHeight(height, size, rough[0], rough[1]);
  roughnessMap.repeat.set(repeat[0], repeat[1]);
  const set = { map, normalMap, roughnessMap, canvas: c };
  texCache.set(key, set);
  return set;
}

/** Scale UVs of a geometry so tiled textures keep real-world density. */
export function uvScale(geometry, sx, sy) {
  const uv = geometry.attributes.uv;
  if (!uv) return geometry;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy);
  uv.needsUpdate = true;
  return geometry;
}

/** Box-project UVs from world position for merged street geometry. */
export function boxUV(geometry, tile = 4) {
  const pos = geometry.attributes.position;
  const nor = geometry.attributes.normal;
  const uv = geometry.attributes.uv;
  if (!uv) return geometry;
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i));
    const ny = Math.abs(nor.getY(i));
    const nz = Math.abs(nor.getZ(i));
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    let u;
    let v;
    if (ny > 0.5) {
      u = x / tile;
      v = z / tile;
    } else if (nx > nz) {
      u = z / tile;
      v = y / tile;
    } else {
      u = x / tile;
      v = y / tile;
    }
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  return geometry;
}

/* ------------------------------ core surfaces ----------------------------- */

/** Bundled photographic detail map. Keeps the procedural normal/roughness. */
function photoTexture(file, repeat = [8, 8], fallback = null, grade = null) {
  const base = (import.meta.env && import.meta.env.BASE_URL) || './';
  const onError = () => {
    // A missing image must not leave an untextured black/grey ground: fall back
    // to the generated procedural albedo already attached to the material.
    if (fallback?.image) {
      t.image = fallback.image;
      t.needsUpdate = true;
    }
  };
  const t = new THREE.TextureLoader().load(
    `${base}textures/${file}`,
    (texture) => {
      const image = texture?.image;
      if (!grade || !image?.width) return;
      // Grade the sand albedo on a canvas: the photographic shells are useful
      // grain, but at 1 m they were reading as black litter. Lower contrast and
      // lift the darks without throwing away the ripple detail.
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(image, 0, 0);
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = pixels.data;
      const k = grade.contrast ?? 1;
      const lift = (grade.lift ?? 0) * 255;
      for (let i = 0; i < d.length; i += 4) {
        for (let c = 0; c < 3; c++) {
          d[i + c] = Math.max(0, Math.min(255, (d[i + c] - 128) * k + 128 + lift));
        }
      }
      ctx.putImageData(pixels, 0, 0);
      t.image = canvas;
      t.needsUpdate = true;
    },
    undefined,
    onError,
  );
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = maxAniso;
  return t;
}

const asph = surface(
  'asphalt',
  512,
  (x, y, u, v) => {
    const grain = noise2(x * 1.4, y * 1.4);
    const coarse = fbm(u * 7, v * 7, 4);
    const patch = fbm(u * 18, v * 18, 3);
    const speck = grain > 0.86 ? 40 : 0;
    // Sun-bleached tropical asphalt: mid grey with pale aggregate, not black.
    let base = 54 + coarse * 22 + (grain - 0.5) * 28 + speck;
    // subtle oil/tar patches, softened by the bleaching
    if (patch > 0.68) base -= (patch - 0.68) * 62;
    base = Math.max(26, base);
    return [base * 1.02, base, base * 0.96, clamp01(coarse * 0.5 + grain * 0.6)];
  },
  { repeat: [24, 24], normalStrength: 1.6, rough: [0.72, 0.96] },
);
// Photographic aggregate over the procedural base. 14 repeats keeps the larger
// cracks from visibly stamping while the normal map still carries the grain.
asph.map = photoTexture('asphalt.jpg', [38, 38], asph.map);
asph.normalMap?.repeat.set(38, 38);
asph.roughnessMap?.repeat.set(38, 38);

const concrete = surface(
  'concrete',
  256,
  (x, y, u, v) => {
    const n = fbm(u * 9, v * 9, 4);
    const grain = noise2(x * 1.9, y * 1.9);
    const stain = fbm(u * 3 + 11, v * 3, 3);
    let b = 150 + n * 34 + (grain - 0.5) * 16;
    b -= Math.max(0, stain - 0.55) * 80;
    return [b, b * 0.995, b * 0.97, clamp01(n * 0.6 + grain * 0.4)];
  },
  { repeat: [6, 6], normalStrength: 1.1, rough: [0.6, 0.92] },
);

const sidewalk = surface(
  'sidewalk',
  512,
  (x, y, u, v) => {
    // 1m x 1m pavers with 2cm joints, at 8 pavers per tile
    const px = (u * 8) % 1;
    const py = (v * 8) % 1;
    const joint = px < 0.022 || py < 0.022 ? 0.42 : 1;
    const n = fbm(u * 14, v * 14, 4);
    const chip = noise2(x * 0.9 + 3, y * 0.9) > 0.93 ? 0.85 : 1;
    let b = (138 + n * 40) * joint * chip;
    const gum = noise2(x * 0.3 + 77, y * 0.3 + 22) > 0.985 ? 0.6 : 1;
    b *= gum;
    const h = (joint === 1 ? 0.65 : 0.1) + n * 0.35 + (chip < 1 ? -0.1 : 0);
    return [b, b * 0.99, b * 0.95, clamp01(h)];
  },
  { repeat: [10, 10], normalStrength: 2.6, rough: [0.55, 0.9] },
);

const stucco = surface(
  'stucco',
  256,
  (x, y, u, v) => {
    const grain = noise2(x * 2.6, y * 2.6);
    const trowel = Math.sin((u * 22 + fbm(u * 5, v * 5, 3) * 4) * Math.PI) * 0.5 + 0.5;
    const n = fbm(u * 26, v * 26, 3);
    const b = 232 + (grain - 0.5) * 16 + (n - 0.5) * 16 - trowel * 3;
    return [b, b, b, clamp01(grain * 0.6 + trowel * 0.3)];
  },
  { repeat: [4, 4], normalStrength: 1.0, rough: [0.75, 0.96] },
);

const deck = surface(
  'deck',
  512,
  (x, y, u, v) => {
    // Eight sun-bleached planks per tile, running across the boardwalk.
    const planks = 8;
    const plank = Math.floor(v * planks);
    const pv = (v * planks) % 1;
    const rng = makeRng(plank * 977 + 13);
    const tone = rng.range(0.86, 1.08);
    const seam = pv < 0.028 ? 0.44 : 1;
    const grain = noise2(u * 3.2, v * 86);
    const n = fbm(u * 7, v * 28, 3);
    const knot = noise2(u * 9 + plank, v * 40) > 0.985 ? 0.78 : 1;
    const silver = 0.9 + grain * 0.16;
    const b = (132 + n * 20 + grain * 16) * tone * seam * knot * silver;
    return [b * 1.05, b * 0.9, b * 0.7, clamp01(0.55 + grain * 0.3 - (seam < 1 ? 0.4 : 0))];
  },
  { repeat: [1, 1], normalStrength: 1.8, rough: [0.62, 0.94] },
);

const brick = surface(
  'brick',
  512,
  (x, y, u, v) => {
    const rows = 16;
    const cols = 8;
    const row = Math.floor(v * rows);
    const offset = row % 2 ? 0.5 / cols : 0;
    const bx = (u * cols + offset) % 1;
    const by = (v * rows) % 1;
    const mortar = bx < 0.05 || by < 0.09;
    const rng = makeRng(row * 977 + Math.floor(u * cols + offset) * 131);
    const tone = rng.range(0.82, 1.1);
    const n = fbm(u * 30, v * 30, 3);
    if (mortar) {
      const m = 132 + n * 22;
      return [m, m * 0.98, m * 0.94, 0.15];
    }
    const r = 128 * tone + n * 22;
    const g = 58 * tone + n * 16;
    const b = 46 * tone + n * 14;
    return [r, g, b, 0.72 + n * 0.25];
  },
  { repeat: [5, 5], normalStrength: 3.2, rough: [0.6, 0.95] },
);

const metal = surface(
  'metal',
  256,
  (x, y, u, v) => {
    const brushed = noise2(x * 0.35, y * 9.0);
    const n = fbm(u * 12, v * 12, 3);
    const rust = fbm(u * 6 + 20, v * 6, 4);
    let b = 158 + brushed * 34 + n * 12;
    let r = b;
    let g = b;
    let bl = b;
    if (rust > 0.7) {
      const t = (rust - 0.7) / 0.3;
      r = lerp(b, 118, t);
      g = lerp(b, 64, t);
      bl = lerp(b, 36, t);
    }
    return [r, g, bl, clamp01(brushed * 0.7 + n * 0.3)];
  },
  { repeat: [3, 3], normalStrength: 0.8, rough: [0.3, 0.72] },
);

const sand = surface(
  'sand',
  256,
  (x, y, u, v) => {
    const ripple = Math.sin((v * 26 + fbm(u * 6, v * 6, 3) * 5) * Math.PI * 0.5) * 0.5 + 0.5;
    const grain = noise2(x * 2.2, y * 2.2);
    const n = fbm(u * 22, v * 22, 4);
    const shell = noise2(x * 0.37 + 19, y * 0.37 + 7) > 0.992 ? 22 : 0;
    const b = 176 + ripple * 12 + (grain - 0.5) * 34 + n * 22 + shell;
    // Pale coral-sand cream, not desert ochre: the blue channel stays high.
    return [b, b * 0.97, b * 0.875, clamp01(ripple * 0.55 + grain * 0.8)];
  },
  // Wind ripples and footprints need a real normal, not the old flat 0.45.
  { repeat: [34, 34], normalStrength: 2.0, rough: [0.86, 1.0] },
);
// Real coral sand albedo (shells, ripples, grain) over the procedural normals.
sand.map = photoTexture('sand.jpg', [34, 34], sand.map, { contrast: 0.8, lift: 0.025 });
sand.normalMap?.repeat.set(34, 34);
sand.roughnessMap?.repeat.set(34, 34);

const tile = surface(
  'tile',
  256,
  (x, y, u, v) => {
    const cols = 6;
    const px = (u * cols) % 1;
    const py = (v * cols) % 1;
    const grout = px < 0.05 || py < 0.05;
    const n = fbm(u * 16, v * 16, 3);
    if (grout) {
      const g = 168 + n * 20;
      return [g, g * 0.99, g * 0.95, 0.1];
    }
    const b = 206 + n * 30;
    return [b * 0.96, b, b * 0.98, 0.55 + n * 0.2];
  },
  { repeat: [4, 4], normalStrength: 2.0, rough: [0.3, 0.75] },
);

const grass = surface(
  'grass',
  256,
  (x, y, u, v) => {
    const n = fbm(u * 30, v * 30, 4);
    const blade = noise2(x * 1.2, y * 2.4);
    const b = 42 + n * 60 + blade * 26;
    return [b * 0.66, b, b * 0.5, clamp01(blade)];
  },
  { repeat: [12, 12], normalStrength: 1.6, rough: [0.85, 1.0] },
);

const roof = surface(
  'roof',
  256,
  (x, y, u, v) => {
    const seam = (v * 6) % 1 < 0.04 ? 0.6 : 1;
    const n = fbm(u * 16, v * 16, 4);
    const gravel = noise2(x * 2.4, y * 2.4);
    const b = (72 + n * 38 + gravel * 20) * seam;
    return [b, b * 0.99, b * 0.96, clamp01(n * 0.7 + seam * 0.3)];
  },
  { repeat: [6, 6], normalStrength: 2.0, rough: [0.82, 1.0] },
);

const wood = surface(
  'wood',
  256,
  (x, y, u, v) => {
    const plank = (v * 4) % 1;
    const seam = plank < 0.035 ? 0.42 : 1;
    const grain = noise2(u * 5.5, v * 44);
    const n = fbm(u * 10, v * 26, 3);
    const base = 112 + grain * 30 + n * 20;
    const r = base * 1.02 * seam;
    const g = base * 0.66 * seam;
    const b = base * 0.4 * seam;
    return [r, g, b, clamp01(0.55 + grain * 0.35 - (seam < 1 ? 0.35 : 0))];
  },
  { repeat: [1, 1], normalStrength: 1.5, rough: [0.55, 0.9] },
);

const plaster = surface(
  'plaster',
  256,
  (x, y, u, v) => {
    const n = fbm(u * 20, v * 20, 4);
    const stain = fbm(u * 4 + 9, v * 4, 3);
    const b = 226 + n * 18 - Math.max(0, stain - 0.6) * 60;
    return [b, b * 0.99, b * 0.96, clamp01(n)];
  },
  { repeat: [3, 3], normalStrength: 0.9, rough: [0.7, 0.95] },
);

/* ------------------------------ facade sheets ----------------------------- */

/**
 * Facade textures: a grid of windows drawn in 2D, with a matching emissive map so
 * lit windows glow at night. Buildings clone the texture and set `repeat` to the
 * real floor/bay count, so one 512x512 sheet can dress a whole skyline.
 */
function makeFacade(style, variant) {
  const key = `facade:${style}:${variant}`;
  if (texCache.has(key)) return texCache.get(key);
  const W = 512;
  const H = 512;
  const { c, ctx } = canvas2d(W, H);
  const { c: e, ctx: ectx } = canvas2d(W, H);
  const rng = makeRng(4400 + variant * 97 + style.length * 31);
  ectx.fillStyle = '#000';
  ectx.fillRect(0, 0, W, H);

  if (style === 'glass') {
    // Lighter, salt-hazed glazing: tropical towers reflect a bright sky instead
    // of reading as black slabs at dusk.
    ctx.fillStyle = variant === 0 ? '#2b3d45' : variant === 1 ? '#33474c' : '#26363c';
    ctx.fillRect(0, 0, W, H);
    const cols = 14;
    const rows = 22;
    const cw = W / cols;
    const rh = H / rows;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const lit = rng.chance(variant === 2 ? 0.3 : 0.42);
        const x = i * cw + 2;
        const y = j * rh + 2;
        const w = cw - 4;
        const h = rh - 4;
        const g = ctx.createLinearGradient(x, y, x, y + h);
        const sky = 104 + rng.range(-24, 30);
        g.addColorStop(0, `rgba(${sky * 0.7},${sky * 0.95},${sky * 1.15},0.92)`);
        g.addColorStop(0.5, 'rgba(22,36,48,0.95)');
        g.addColorStop(1, `rgba(${sky * 0.4},${sky * 0.55},${sky * 0.7},0.9)`);
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
        if (lit) {
          const warm = rng.chance(0.6);
          const a = rng.range(0.45, 1);
          ectx.fillStyle = warm
            ? `rgba(255,${Math.round(rng.range(176, 226))},${Math.round(rng.range(110, 168))},${a})`
            : `rgba(${Math.round(rng.range(150, 205))},${Math.round(rng.range(210, 245))},255,${a})`;
          ectx.fillRect(x, y, w, h);
        }
      }
    }
    // mullions
    ctx.strokeStyle = 'rgba(12,18,24,0.9)';
    ctx.lineWidth = 4;
    for (let i = 0; i <= cols; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cw, 0);
      ctx.lineTo(i * cw, H);
      ctx.stroke();
    }
    for (let j = 0; j <= rows; j++) {
      ctx.beginPath();
      ctx.moveTo(0, j * rh);
      ctx.lineTo(W, j * rh);
      ctx.stroke();
    }
  } else if (style === 'deco') {
    const base = variant === 0 ? '#f2d3c4' : variant === 1 ? '#cfe4d8' : '#f8ecd8';
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);
    const cols = 5;
    const rows = 8;
    const cw = W / cols;
    const rh = H / rows;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = i * cw;
        const y = j * rh;
        // pilaster shading
        ctx.fillStyle = 'rgba(0,0,0,0.05)';
        ctx.fillRect(x, y, 6, rh);
        const winW = cw * 0.44;
        const winH = rh * 0.52;
        const wx = x + (cw - winW) / 2;
        const wy = y + rh * 0.26;
        ctx.fillStyle = '#16232c';
        ctx.fillRect(wx, wy, winW, winH);
        ctx.fillStyle = 'rgba(140,200,225,0.28)';
        ctx.fillRect(wx + 3, wy + 3, winW - 6, winH * 0.42);
        ctx.strokeStyle = 'rgba(250,250,245,0.85)';
        ctx.lineWidth = 3;
        ctx.strokeRect(wx - 2, wy - 2, winW + 4, winH + 4);
        // eyebrow ledge
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fillRect(wx - 8, wy - 8, winW + 16, 5);
        if (rng.chance(0.68)) {
          ectx.fillStyle = `rgba(255,${Math.round(rng.range(196, 226))},${Math.round(rng.range(140, 178))},${rng.range(0.6, 1)})`;
          ectx.fillRect(wx, wy, winW, winH);
        }
      }
      // pale seafoam pilaster accent, painted rather than glowing
      if (variant === 1) {
        ctx.fillStyle = 'rgba(96,190,178,0.18)';
        ctx.fillRect(i * cw + cw - 4, 0, 4, H);
      }
    }
  } else if (style === 'brick') {
    ctx.fillStyle = '#3d221c';
    ctx.fillRect(0, 0, W, H);
    const cols = 4;
    const rows = 6;
    const cw = W / cols;
    const rh = H / rows;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = i * cw + cw * 0.2;
        const y = j * rh + rh * 0.18;
        const w = cw * 0.6;
        const h = rh * 0.56;
        ctx.fillStyle = '#101a21';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(120,160,180,0.16)';
        ctx.fillRect(x + 4, y + 4, w - 8, h * 0.4);
        ctx.strokeStyle = 'rgba(228,216,196,0.8)';
        ctx.lineWidth = 4;
        ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
        if (rng.chance(0.45)) {
          ectx.fillStyle = `rgba(255,200,140,${rng.range(0.45, 1)})`;
          ectx.fillRect(x, y, w, h);
        }
      }
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(i * cw + cw - 6, 0, 6, H);
    }
  } else if (style === 'industrial') {
    ctx.fillStyle = variant === 0 ? '#5a6068' : '#4c5158';
    ctx.fillRect(0, 0, W, H);
    const cols = 8;
    const rows = 10;
    const cw = W / cols;
    const rh = H / rows;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = i * cw + 3;
        const y = j * rh + 3;
        ctx.fillStyle = '#161b1f';
        ctx.fillRect(x, y, cw - 6, rh - 6);
        ctx.fillStyle = 'rgba(150,170,180,0.18)';
        ctx.fillRect(x, y, cw - 6, 6);
        if (rng.chance(0.22)) {
          ectx.fillStyle = 'rgba(190,225,255,0.55)';
          ectx.fillRect(x, y, cw - 6, rh - 6);
        }
      }
      ctx.fillStyle = 'rgba(20,24,28,0.6)';
      ctx.fillRect(0, j * rh + rh - 4, W, 4);
    }
  } else {
    // painted concrete / apartment
    ctx.fillStyle = variant === 0 ? '#b9c3c6' : '#c9bfae';
    ctx.fillRect(0, 0, W, H);
    const cols = 6;
    const rows = 9;
    const cw = W / cols;
    const rh = H / rows;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = i * cw + cw * 0.22;
        const y = j * rh + rh * 0.2;
        const w = cw * 0.56;
        const h = rh * 0.55;
        ctx.fillStyle = '#0d161c';
        ctx.fillRect(x, y, w, h);
        const glassGrad = ctx.createLinearGradient(x, y, x, y + h);
        glassGrad.addColorStop(0, 'rgba(150,196,218,0.34)');
        glassGrad.addColorStop(0.45, 'rgba(70,110,130,0.16)');
        glassGrad.addColorStop(1, 'rgba(20,34,44,0.05)');
        ctx.fillStyle = glassGrad;
        ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
        // aluminium frame + sill + occasional AC unit
        ctx.strokeStyle = 'rgba(46,48,48,0.95)';
        ctx.lineWidth = 3;
        ctx.strokeRect(x - 1, y - 1, w + 2, h + 2);
        ctx.fillStyle = 'rgba(236,236,228,0.8)';
        ctx.fillRect(x - 3, y + h + 2, w + 6, 3);
        ctx.fillStyle = 'rgba(28,24,22,0.28)';
        ctx.fillRect(x - 3, y + h + 5, w + 6, 2);
        if (rng.chance(0.3)) {
          ctx.fillStyle = '#8d949a';
          ctx.fillRect(x + w * 0.58, y + h * 0.6, w * 0.34, h * 0.3);
          ctx.strokeStyle = 'rgba(40,42,44,0.8)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + w * 0.58, y + h * 0.6, w * 0.34, h * 0.3);
        }
        if (rng.chance(0.52)) {
          ectx.fillStyle = `rgba(255,204,146,${rng.range(0.6, 1)})`;
          ectx.fillRect(x, y, w, h);
        }
        // balcony rail
        if (variant === 1 && j % 2 === 0) {
          ctx.fillStyle = 'rgba(240,240,235,0.75)';
          ctx.fillRect(x - cw * 0.14, y + h + 8, w + cw * 0.28, 4);
          ctx.fillStyle = 'rgba(0,0,0,0.25)';
          ctx.fillRect(x - cw * 0.14, y + h + 12, w + cw * 0.28, 3);
        }
      }
    }
  }

  // grime overlay for all styles
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#2a1f18';
  for (let i = 0; i < 40; i++) {
    const gx = rng.range(0, W);
    const gy = rng.range(0, H);
    ctx.fillRect(gx, gy, rng.range(2, 20), rng.range(8, 80));
  }
  ctx.globalAlpha = 1;

  const map = textureFromCanvas(c);
  const emissiveMap = textureFromCanvas(e);
  // Recessed windows and proud pilasters need surface normals. Without this
  // every facade was a flat painted billboard, the single biggest reason the
  // city read as low-poly. Height comes from the drawn luminance: bright wall
  // sits out, dark glazing sits in.
  const pixels = ctx.getImageData(0, 0, W, H).data;
  const height = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const r = pixels[i * 4];
    const g = pixels[i * 4 + 1];
    const b = pixels[i * 4 + 2];
    height[i] = clamp01((r * 0.3 + g * 0.59 + b * 0.11) / 255);
  }
  const normalMap = normalMapFromHeight(height, W, 2.1);
  const set = { map, emissiveMap, normalMap };
  texCache.set(key, set);
  return set;
}

/* -------------------------------- materials ------------------------------- */

function std(opts) {
  return new THREE.MeshStandardMaterial(opts);
}

export const M = {};

/**
 * Build every shared material. Call once after the renderer exists so texture
 * anisotropy can match the GPU.
 */
export function initMaterials(renderer) {
  if (Object.keys(M).length) return M;
  maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  M.asphalt = std({
    map: asph.map,
    normalMap: asph.normalMap,
    roughnessMap: asph.roughnessMap,
    // Sun-bleached asphalt still takes a warm specular from a low sun, but
    // without the wet-mirror black of the old neon-street look.
    roughness: 0.88,
    metalness: 0.08,
    envMapIntensity: 0.7,
    color: 0xd2d0c8,
  });
  M.asphaltWet = M.asphalt.clone();
  M.asphaltWet.roughness = 0.42;
  M.asphaltWet.metalness = 0.18;
  M.asphaltWet.color = new THREE.Color(0xa7a8a4);

  M.concrete = std({
    map: concrete.map,
    normalMap: concrete.normalMap,
    roughnessMap: concrete.roughnessMap,
    roughness: 1,
    metalness: 0.02,
  });
  M.sidewalk = std({
    map: sidewalk.map,
    normalMap: sidewalk.normalMap,
    roughnessMap: sidewalk.roughnessMap,
    roughness: 1,
    metalness: 0.02,
  });
  M.curb = std({ color: 0xc9c6bb, roughness: 0.82, metalness: 0.02 });
  M.stucco = std({
    map: stucco.map,
    normalMap: stucco.normalMap,
    roughnessMap: stucco.roughnessMap,
    roughness: 1,
    metalness: 0.0,
  });
  M.plaster = std({
    map: plaster.map,
    normalMap: plaster.normalMap,
    roughnessMap: plaster.roughnessMap,
    roughness: 1,
    metalness: 0.0,
  });
  M.brick = std({
    map: brick.map,
    normalMap: brick.normalMap,
    roughnessMap: brick.roughnessMap,
    roughness: 1,
    metalness: 0.0,
  });
  M.metal = std({
    map: metal.map,
    normalMap: metal.normalMap,
    roughnessMap: metal.roughnessMap,
    roughness: 1,
    metalness: 0.82,
  });
  M.metalDark = std({ color: 0x2a2f36, roughness: 0.55, metalness: 0.8 });
  M.chrome = new THREE.MeshStandardMaterial({ color: 0xdfe6ee, roughness: 0.07, metalness: 1 });
  M.roof = std({
    map: roof.map,
    normalMap: roof.normalMap,
    roughnessMap: roof.roughnessMap,
    roughness: 1,
    metalness: 0.05,
  });
  M.tile = std({
    map: tile.map,
    normalMap: tile.normalMap,
    roughnessMap: tile.roughnessMap,
    roughness: 1,
    metalness: 0.03,
  });
  M.sand = std({
    map: sand.map,
    normalMap: sand.normalMap,
    roughnessMap: sand.roughnessMap,
    roughness: 1,
    metalness: 0.0,
    envMapIntensity: 0.55,
  });
  // Boardwalk timber: individual planks, grain and silvered weathering.
  M.boardwalk = std({
    map: deck.map,
    normalMap: deck.normalMap,
    roughnessMap: deck.roughnessMap,
    roughness: 0.9,
    metalness: 0.02,
  });
  M.grass = std({
    map: grass.map,
    normalMap: grass.normalMap,
    roughnessMap: grass.roughnessMap,
    roughness: 1,
    metalness: 0.0,
  });
  M.hedge = std({ color: 0x2f5a2c, roughness: 0.92, metalness: 0 });
  // Bougainvillea: the one saturated colour a real Hawaiian hotel facade has.
  M.blossom = std({ color: 0xb8475f, roughness: 0.9, metalness: 0 });
  // Palm fronds are thin ribbons, so they need to be visible from below.
  M.frond = std({
    color: 0x3f7d3c,
    roughness: 0.82,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  M.frondDark = std({
    color: 0x224d24,
    roughness: 0.86,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  M.soil = std({ color: 0x2c2119, roughness: 1 });
  M.wood = std({
    map: wood.map,
    normalMap: wood.normalMap,
    roughnessMap: wood.roughnessMap,
    roughness: 1,
    metalness: 0.0,
  });
  M.rubber = std({ color: 0x121417, roughness: 0.94, metalness: 0.02 });
  M.plastic = std({ color: 0x1b1f24, roughness: 0.62, metalness: 0.08 });
  M.paintWhite = std({ color: 0xe8e6df, roughness: 0.55, metalness: 0.05 });
  M.paintYellow = std({ color: 0xf0c04a, roughness: 0.6, metalness: 0.03 });
  M.glass = new THREE.MeshStandardMaterial({
    color: 0x8fb6c9,
    roughness: 0.08,
    metalness: 0.55,
    transparent: true,
    opacity: 0.42,
    envMapIntensity: 1.5,
  });
  M.glassDark = new THREE.MeshStandardMaterial({
    color: 0x0d1a22,
    roughness: 0.07,
    metalness: 0.8,
    transparent: true,
    opacity: 0.86,
    envMapIntensity: 1.8,
  });
  M.towerGlass = new THREE.MeshStandardMaterial({
    color: 0x22323c,
    roughness: 0.1,
    metalness: 0.86,
    envMapIntensity: 1.6,
  });
  M.waterEdge = std({ color: 0x1d5c66, roughness: 0.15, metalness: 0.6 });

  // Accent lighting. These keys are used all over the city as "neon", but the
  // colours are now coral, lagoon turquoise and hibiscus rose at low intensity:
  // warm resort trim and illuminated signage, not a nightclub strip.
  M.neonPink = new THREE.MeshStandardMaterial({
    color: 0x140a07,
    emissive: 0xff6a4d,
    emissiveIntensity: 1.25,
    roughness: 0.45,
  });
  M.neonCyan = new THREE.MeshStandardMaterial({
    color: 0x04110f,
    emissive: 0x3fc9b6,
    emissiveIntensity: 1.2,
    roughness: 0.45,
  });
  M.neonPurple = new THREE.MeshStandardMaterial({
    color: 0x12080b,
    emissive: 0xd16a86,
    emissiveIntensity: 0.95,
    roughness: 0.45,
  });
  M.neonGold = new THREE.MeshStandardMaterial({
    color: 0x140d05,
    emissive: 0xffb765,
    emissiveIntensity: 1.35,
    roughness: 0.42,
  });
  M.bulb = new THREE.MeshStandardMaterial({
    color: 0x0a0906,
    emissive: 0xfff0d6,
    emissiveIntensity: 2.2,
    roughness: 0.35,
  });
  // Warm interior light seen through the hotel's ground-floor glazing.
  M.lobbyLit = new THREE.MeshStandardMaterial({
    color: 0x1b130d,
    emissive: 0xffc48a,
    emissiveIntensity: 1.05,
    roughness: 0.32,
    metalness: 0.12,
  });
  M.lampOff = std({ color: 0x2a2d31, roughness: 0.5, metalness: 0.4 });
  M.headlight = new THREE.MeshStandardMaterial({
    color: 0x111418,
    emissive: 0xfff6e0,
    emissiveIntensity: 2.4,
    roughness: 0.2,
  });
  M.taillight = new THREE.MeshStandardMaterial({
    color: 0x180303,
    emissive: 0xff2a1a,
    emissiveIntensity: 1.8,
    roughness: 0.3,
  });
  M.sirenRed = new THREE.MeshStandardMaterial({
    color: 0x120202,
    emissive: 0xff1030,
    emissiveIntensity: 3,
  });
  M.sirenBlue = new THREE.MeshStandardMaterial({
    color: 0x020612,
    emissive: 0x2478ff,
    emissiveIntensity: 3,
  });
  M.signWhite = new THREE.MeshStandardMaterial({
    color: 0x0b0b0c,
    emissive: 0xfff2dc,
    emissiveIntensity: 1.8,
    roughness: 0.5,
  });

  // character / clothing
  M.skinLight = std({ color: 0xc98d6b, roughness: 0.62, metalness: 0.0 });
  M.skinMid = std({ color: 0x9a6444, roughness: 0.6, metalness: 0.0 });
  M.skinDark = std({ color: 0x6a4128, roughness: 0.58, metalness: 0.0 });
  M.hair = std({ color: 0x15100d, roughness: 0.78, metalness: 0.02 });
  M.shirt = std({ color: 0xe8e3d9, roughness: 0.82, metalness: 0.0 });
  M.jacket = std({ color: 0x3f7078, roughness: 0.68, metalness: 0.03 });
  M.pants = std({ color: 0x333a44, roughness: 0.85, metalness: 0.0 });
  M.shoes = std({ color: 0x101215, roughness: 0.6, metalness: 0.05 });

  // facades
  const styles = ['glass', 'deco', 'brick', 'industrial', 'apartment'];
  M.facades = {};
  for (const style of styles) {
    M.facades[style] = [0, 1, 2].map((v) => {
      const set = makeFacade(style, v);
      const emissive = new THREE.MeshStandardMaterial({
        map: set.map,
        emissiveMap: set.emissiveMap,
        normalMap: set.normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        emissive: 0xffffff,
        emissiveIntensity: 1.0,
        roughness: style === 'glass' ? 0.16 : 0.72,
        metalness: style === 'glass' ? 0.72 : 0.06,
        envMapIntensity: style === 'glass' ? 1.5 : 0.6,
      });
      return { material: emissive, map: set.map, emissiveMap: set.emissiveMap };
    });
  }

  M.carGlass = new THREE.MeshPhysicalMaterial({
    color: 0x1b2b32,
    roughness: 0.05,
    metalness: 0.45,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.4,
    envMapIntensity: 2.0,
  });
  // Used for the cabin interior on high-detail cars: warm tan leather, not the
  // near-black exterior trim the name suggests.
  M.carTrim = std({ color: 0x6d5a48, roughness: 0.78, metalness: 0.05 });
  M.licensePlate = std({ color: 0xe4e2d8, roughness: 0.6, metalness: 0.1 });

  M.default = std({ color: 0x8a8f96, roughness: 0.8 });
  return M;
}

/** Per-color metal-flake car paint, cached. */
export function carPaint(hex, { metalness = 0.38, roughness = 0.28, clearcoat = 1 } = {}) {
  const key = `paint:${hex}:${metalness}:${roughness}:${clearcoat}`;
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hex),
    metalness,
    roughness,
    clearcoat,
    clearcoatRoughness: 0.035,
    envMapIntensity: 1.35,
  });
  matCache.set(key, m);
  return m;
}

/** Neon material for a given color, cached. */
export function neonMaterial(hex, intensity = 1.8) {
  const key = `neon:${hex}:${intensity}`;
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color: 0x050505,
    emissive: new THREE.Color(hex),
    emissiveIntensity: intensity,
    roughness: 0.35,
    metalness: 0.1,
  });
  matCache.set(key, m);
  return m;
}

/** Emissive text sign built from a canvas (used for shop signs and hotel names). */
export function signMaterial(text, color = '#ffe9c6', { bg = 'transparent', font = 'bold 84px Arial Black, Arial, sans-serif' } = {}) {
  const key = `sign:${text}:${color}:${bg}:${font}`;
  if (matCache.has(key)) return matCache.get(key);
  const { c, ctx } = canvas2d(1024, 256);
  if (bg !== 'transparent') {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 256);
  }
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;
  ctx.fillStyle = color;
  ctx.fillText(text, 512, 136);
  // A soft warm core instead of a white-hot centre: painted/illuminated resort
  // signage, not a clipped neon tube.
  ctx.fillStyle = '#fff4e2';
  ctx.globalAlpha = 0.32;
  ctx.fillText(text, 512, 136);
  const tex = textureFromCanvas(c, { wrap: THREE.ClampToEdgeWrapping });
  const m = new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: 0xffffff,
    emissiveIntensity: 1.25,
    transparent: true,
    depthWrite: false,
    roughness: 0.5,
    // Signs are single planes; double-side them so projecting marquees read
    // from both directions along the street instead of vanishing edge-on.
    side: THREE.DoubleSide,
  });
  matCache.set(key, m);
  return m;
}

/**
 * Real-world size of one facade texture tile, in metres, per style. Building
 * geometry bakes UVs as size / tile so every building in the city shares just
 * one material per style+variant and can be merged into district batches.
 */
export const FACADE_TILE = {
  glass: [42, 79],
  deco: [16, 28],
  brick: [14, 20],
  industrial: [24, 26],
  apartment: [21, 30],
};

/** Clone a facade material with real-world repeat counts (shares GPU textures). */
export function facadeMaterial(style, variant, repeatX, repeatY) {
  const base = M.facades[style][variant % 3].material;
  const key = `facadeMat:${style}:${variant}:${repeatX}:${repeatY}`;
  if (matCache.has(key)) return matCache.get(key);
  const m = base.clone();
  m.map = base.map.clone();
  m.map.repeat.set(repeatX, repeatY);
  m.map.needsUpdate = true;
  m.emissiveMap = base.emissiveMap.clone();
  m.emissiveMap.repeat.set(repeatX, repeatY);
  m.emissiveMap.needsUpdate = true;
  m.normalMap = base.normalMap.clone();
  m.normalMap.repeat.set(repeatX, repeatY);
  m.normalMap.needsUpdate = true;
  matCache.set(key, m);
  return m;
}

/**
 * Night response: dim the window emissive during the day, ramp it up at dusk.
 * Called by the sky/time-of-day system a few times per minute, not per frame.
 */
export function setNightFactor(night) {
  const n = clamp01(night);
  // Wall tints keep each district readable; the multiplier darkens masonry at
  // night so only the windows and neon carry the image.
  const tints = {
    glass: 0x9fb6c8,
    deco: 0xfff0e2,
    brick: 0xd0b4a2,
    industrial: 0xb0b6bd,
    apartment: 0xdcd4c4,
  };
  const wall = 0.3 + (1 - n) * 0.7;
  for (const style of Object.keys(M.facades || {})) {
    for (const f of M.facades[style]) {
      f.material.emissiveIntensity = 0.06 + n * 0.85;
      f.material.color.setHex(tints[style] || 0xffffff).multiplyScalar(wall);
    }
  }
  // Resort trim: visible at dusk, never a wall of glow.
  const neon = 0.3 + n * 1.3;
  M.neonPink.emissiveIntensity = neon;
  M.neonCyan.emissiveIntensity = neon;
  M.neonPurple.emissiveIntensity = neon * 0.85;
  M.neonGold.emissiveIntensity = neon * 0.95;
  M.bulb.emissiveIntensity = 0.5 + n * 2.1;
  if (M.lobbyLit) M.lobbyLit.emissiveIntensity = 0.6 + n * 0.9;
  M.headlight.emissiveIntensity = 1.0 + n * 1.9;
  M.taillight.emissiveIntensity = 0.8 + n * 1.2;
}

/** Clear cached textures/materials (used by a full rebuild). */
export function disposeMaterialCaches() {
  for (const set of texCache.values()) {
    if (set.map) set.map.dispose?.();
    if (set.normalMap) set.normalMap.dispose?.();
    if (set.roughnessMap) set.roughnessMap.dispose?.();
    if (set.emissiveMap) set.emissiveMap.dispose?.();
  }
  for (const m of matCache.values()) m.dispose?.();
  texCache.clear();
  matCache.clear();
}
