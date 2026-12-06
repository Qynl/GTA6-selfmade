/**
 * Cape Halcyon terrain: region constants and the shared height field.
 *
 * This module is deliberately free of Three and of road-lane logic. The
 * build-only path builder and the headland renderer both sample the same
 * functions, so the road grade and the visible hillside can never disagree.
 */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const lerp = (a, b, t) => a + (b - a) * t;

/* --------------------------------- layout -------------------------------- */

export const REGION = {
  minX: 260,
  maxX: 1820,
  minZ: -1700,
  maxZ: -730,
  seaLevel: 0.0,
  headland: { x: 760, z: -1080, radius: 440, height: 70 },
  island: { x: 1540, z: -1290, radius: 235, hillRadius: 185, height: 32, name: 'ISLA VERANO' },
  capeName: 'CAPE HALCYON',
};

const HC = REGION.headland;
const SPUR = { x: 1050, z: -1210, radius: 150, height: 20 };
export const ISL = REGION.island;
export const HEAD_BOUNDS = { x0: 270, x1: 1190, z0: -1710, z1: -870 };
export const ISL_BOUNDS = { x0: 1260, x1: 1830, z0: -1630, z1: -970 };
export const inBounds = (b, x, z) => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1;

/* ------------------------------- height field ---------------------------- */

function terrace(h, step) {
  if (h < 4) return h;
  const k = Math.floor(h / step);
  const f = h / step - k;
  return (k + smoothstep(0.25, 0.75, f)) * step;
}

/** One conical hill with a terraced upper face and a drowned apron. */
function hillHeight(h, x, z) {
  const d = Math.hypot(x - h.x, (z - h.z) * 1.03);
  let y = h.height * Math.pow(smoothstep(0, 1, (h.radius - d) / h.radius), 1.18);
  y = lerp(y, terrace(y, 8), clamp01((y - 3) / 8));
  if (d > h.radius) y -= 3 * smoothstep(h.radius, h.radius + 55, d);
  return y;
}

export function headRaw(x, z) {
  if (z > -860) return 0.05;
  // The city sits at the foot of the mountain: fade the first 170 m of the
  // hill so the north edge of the grid is a coastal apron, not a wall.
  const join = 1 - smoothstep(-1040, -880, z);
  let y = hillHeight(HC, x, z) * join;
  y = Math.max(y, hillHeight(SPUR, x, z));
  return Math.max(y, -3);
}

export function islandRaw(x, z) {
  const d = Math.hypot(x - ISL.x, z - ISL.z);
  if (d > ISL.radius + 45) return -3;
  let y = ISL.height * Math.pow(smoothstep(0, 1, (ISL.hillRadius - d) / ISL.hillRadius), 1.2);
  y = lerp(y, terrace(y, 6), clamp01((y - 3) / 8));
  const shelf = 0.35 * (1 - smoothstep(ISL.hillRadius, ISL.radius, d));
  y = Math.max(y, shelf);
  if (d > ISL.radius - 6) y = lerp(y, -3, smoothstep(ISL.radius - 6, ISL.radius + 30, d));
  return y;
}
