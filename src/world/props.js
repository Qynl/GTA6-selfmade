/**
 * PARADISE VICE — block props.
 *
 * Palms, planters, hedges, benches, dumpsters, pools, patio furniture, shipping
 * containers, crates and park furniture. Everything is returned as world-space
 * geometry lists inside the block footprint so the lead can merge it with the
 * building batch for that district.
 *
 * Street lights, traffic lights, road paint and the beach boardwalk are the
 * lead's responsibility; they are deliberately absent here.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeRng } from '../core/mathx.js';
import {
  addBox,
  addBoxEuler,
  addCylinder,
  addCone,
  addGableRoof,
  createOut,
  pushGeometry,
  UV_TILE,
} from './buildings.js';

const TAU = Math.PI * 2;

/* -------------------------------- primitives ------------------------------- */

/**
 * A single tapered palm frond: a folded ribbon that droops under its own weight.
 * Local +Z is the growth direction; the ribbon is split into two half-planes so
 * it catches light like a real frond instead of reading as a flat card.
 */
function frondGeometry(len, droop, width, seed) {
  const segs = 7;
  const rng = makeRng(seed);
  const positions = [];
  const uvs = [];
  const spine = [];
  const twist = rng.range(-0.25, 0.25);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const w = width * (1 - 0.86 * t) * (0.7 + 0.3 * Math.sin(t * Math.PI));
    const y = -droop * len * t * t + 0.08 * Math.sin(t * Math.PI) * len * 0.12;
    spine.push({ z: t * len * 0.98, y, w, twist: twist * t });
  }
  const tri = (ax, ay, az, au, av, bx, by, bz, bu, bv, cx, cy, cz, cu, cv) => {
    positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    uvs.push(au, av, bu, bv, cu, cv);
  };
  for (let i = 0; i < segs; i++) {
    const a = spine[i];
    const b = spine[i + 1];
    const va = i / segs;
    const vb = (i + 1) / segs;
    const aLx = -a.w * Math.cos(a.twist);
    const aLy = a.y - 0.16 * a.w;
    const aRx = a.w * Math.cos(a.twist);
    const aRy = a.y - 0.16 * a.w;
    const bLx = -b.w * Math.cos(b.twist);
    const bLy = b.y - 0.16 * b.w;
    const bRx = b.w * Math.cos(b.twist);
    const bRy = b.y - 0.16 * b.w;
    // left half (spine raised so the frond has a fold)
    tri(aLx, aLy, a.z, 0, va, 0, a.y, a.z, 0.5, va, 0, b.y, b.z, 0.5, vb);
    tri(aLx, aLy, a.z, 0, va, 0, b.y, b.z, 0.5, vb, bLx, bLy, b.z, 0, vb);
    // right half
    tri(0, a.y, a.z, 0.5, va, aRx, aRy, a.z, 1, va, bRx, bRy, b.z, 1, vb);
    tri(0, a.y, a.z, 0.5, va, bRx, bRy, b.z, 1, vb, 0, b.y, b.z, 0.5, vb);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.computeVertexNormals();
  return g;
}

function palm(out, x, z, rng, scale = 1) {
  const h = rng.range(8.5, 13.5) * scale;
  const leanX = rng.range(-0.7, 0.7) * scale;
  const leanZ = rng.range(-0.7, 0.7) * scale;
  const segs = 4;
  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const r = (0.26 - t * 0.1) * scale;
    addCylinder(
      out,
      'wood',
      r * 0.82,
      r,
      h / segs + 0.12,
      7,
      x + leanX * t * t,
      t * h,
      z + leanZ * t * t,
      0,
      1.6,
    );
  }
  const topX = x + leanX * 0.9;
  const topZ = z + leanZ * 0.9;
  const fronds = 9;
  for (let i = 0; i < fronds; i++) {
    const a = (i / fronds) * TAU + rng.range(-0.16, 0.16);
    const len = rng.range(2.7, 3.9) * scale;
    const droop = rng.range(0.18, 0.5);
    const g = frondGeometry(len, droop, 0.42 * scale, i * 977 + Math.floor(rng() * 5000));
    g.rotateX(-0.2 + rng.range(-0.1, 0.14));
    g.rotateY(a);
    g.translate(topX, h + 0.1, topZ);
    pushGeometry(out, i % 2 ? 'frond' : 'frondDark', g);
  }
  // coconut cluster
  for (let i = 0; i < 3; i++) {
    addBox(out, 'wood', 0.17, 0.17, 0.17, topX + rng.range(-0.24, 0.24), h - 0.18, topZ + rng.range(-0.24, 0.24), 0, 1);
  }
  out.colliders.push({ x, z, hw: 0.32, hd: 0.32, rot: 0, y0: 0, y1: h });
}

/**
 * A single instanced palm prototype (trunk + fronds as separate draw batches).
 * The Oceanfront promenade uses this so 46 palms cost two draw calls.
 */
export function palmPrototype(seed = 5) {
  const out = createOut('near');
  out.limit = 1e9;
  palm(out, 0, 0, makeRng(seed), 1);
  const pick = (key) =>
    mergeGeometries(
      out.geometries.filter((g) => g.materialKey === key).map((g) => g.geometry),
      false,
    );
  return { trunk: pick('wood'), fronds: pick('frond'), frondsDark: pick('frondDark') };
}

function planter(out, x, z, rng) {
  const s = rng.range(1.5, 2.2);
  addBox(out, 'concrete', s, 0.72, s, x, 0, z, 0, UV_TILE.concrete);
  addBox(out, 'soil', s * 0.86, 0.08, s * 0.86, x, 0.66, z, 0, 2);
  addBox(out, 'hedge', s * 0.82, rng.range(0.6, 1.1), s * 0.82, x, 0.72, z, 0, 2);
  out.colliders.push({ x, z, hw: s / 2, hd: s / 2, rot: 0, y0: 0, y1: 1.2 });
}

function hedgeRow(out, x, z, len, rotY = 0) {
  addBox(out, 'hedge', len, 1.05, 0.9, x, 0, z, rotY, 2);
  out.colliders.push({ x, z, hw: len / 2, hd: 0.45, rot: rotY, y0: 0, y1: 1.05 });
}

function bench(out, x, z, rotY = 0) {
  addBox(out, 'wood', 1.9, 0.1, 0.58, x, 0.42, z, rotY, 2);
  addBox(out, 'wood', 1.9, 0.52, 0.1, x - Math.sin(rotY) * 0.26, 0.66, z - Math.cos(rotY) * 0.26, rotY, 2);
  for (const s of [-0.78, 0.78]) {
    addBox(out, 'metalDark', 0.1, 0.42, 0.5, x + Math.cos(rotY) * s, 0, z - Math.sin(rotY) * s);
  }
}

function dumpster(out, x, z, rotY = 0) {
  addBox(out, 'metalDark', 2.3, 1.35, 1.5, x, 0.1, z, rotY, 3);
  addBoxEuler(out, 'metalDark', 2.3, 0.08, 1.5, x, 1.5, z, -0.14, rotY, 0, 3);
  addBox(out, 'rubber', 0.22, 0.14, 0.22, x - 0.8, 0, z + 0.55, 0, 1);
  addBox(out, 'rubber', 0.22, 0.14, 0.22, x + 0.8, 0, z + 0.55, 0, 1);
  out.colliders.push({ x, z, hw: 1.15, hd: 0.75, rot: rotY, y0: 0, y1: 1.6 });
}

function umbrella(out, x, z, rng) {
  const r = rng.range(1.5, 2.1);
  addCylinder(out, 'metalDark', 0.05, 0.05, 2.35, 6, x, 0, z, 0, 2);
  addCone(out, rng.pick(['paintWhite', 'neonPink', 'neonCyan']), r, 0.55, 8, x, 2.3, z, 0, 2);
  addBox(out, 'wood', 0.72, 0.06, 0.72, x, 0.72, z, 0, 2);
  addCylinder(out, 'metalDark', 0.04, 0.04, 0.72, 5, x, 0, z, 0, 2);
}

function lounger(out, x, z, rotY = 0) {
  addBox(out, 'paintWhite', 0.72, 0.1, 1.85, x, 0.34, z, rotY, 2);
  addBoxEuler(out, 'paintWhite', 0.72, 0.08, 0.75, x - Math.sin(rotY) * 0.62, 0.62, z - Math.cos(rotY) * 0.62, 0.9, rotY, 0, 2);
  for (const s of [-0.28, 0.28]) {
    addBox(out, 'metalDark', 0.07, 0.34, 1.7, x + Math.cos(rotY) * s, 0, z - Math.sin(rotY) * s);
  }
}

function pool(out, x, z, w, d, rotY = 0) {
  addBox(out, 'tile', w + 2.4, 0.06, d + 2.4, x, 0.02, z, rotY, UV_TILE.tile);
  addBox(out, 'glass', w, 0.18, d, x, 0.05, z, rotY, 2);
  addBox(out, 'paintWhite', 0.35, 0.3, d + 0.35, x - w / 2 - 0.15, 0.02, z, 0, 2);
  addBox(out, 'paintWhite', 0.35, 0.3, d + 0.35, x + w / 2 + 0.15, 0.02, z, 0, 2);
}

function fenceLine(out, x0, z0, x1, z1, height = 1.2, key = 'paintWhite') {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  if (len < 1) return;
  const rotY = Math.atan2(dx, dz);
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  addBox(out, key, 0.08, height, len, cx, 0, cz, rotY, 2);
  addBox(out, key, 0.16, 0.1, len, cx, height - 0.1, cz, rotY, 2);
  out.colliders.push({ x: cx, z: cz, hw: 0.05, hd: len / 2, rot: rotY, y0: 0, y1: height });
}

function chainFence(out, x0, z0, x1, z1, height = 2.4) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  if (len < 2) return;
  const rotY = Math.atan2(dx, dz);
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  addBox(out, 'metalDark', 0.05, 0.05, len, cx, height - 0.05, cz, rotY, 2);
  addBox(out, 'metalDark', 0.05, 0.05, len, cx, 0.25, cz, rotY, 2);
  const n = Math.max(1, Math.round(len / 3));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    addCylinder(out, 'metalDark', 0.06, 0.06, height, 5, x0 + dx * t, 0, z0 + dz * t, 0, 2);
  }
  out.colliders.push({ x: cx, z: cz, hw: 0.06, hd: len / 2, rot: rotY, y0: 0, y1: height });
}

function container(out, x, z, rotY, rng, stack = 1) {
  const L = 12.2;
  const W = 2.44;
  const H = 2.6;
  for (let s = 0; s < stack; s++) {
    const key = s === 0 ? (rng.chance(0.5) ? 'metal' : 'metalDark') : rng.chance(0.5) ? 'metalDark' : 'metal';
    addBox(out, key, L, H, W, x, s * (H + 0.05), z, rotY, 4);
    // corrugation ribs read as industrial detail
    for (let i = -2; i <= 2; i++) {
      addBox(out, key, 0.18, H * 0.9, W + 0.06, x + Math.cos(rotY) * i * 2.2, s * (H + 0.05) + 0.2, z - Math.sin(rotY) * i * 2.2, rotY, 4);
    }
  }
  const hw = rotY === 0 ? L / 2 : W / 2;
  const hd = rotY === 0 ? W / 2 : L / 2;
  out.colliders.push({ x, z, hw, hd, rot: 0, y0: 0, y1: H * stack });
}

function crateStack(out, x, z, rng) {
  const n = rng.int(2, 5);
  let y = 0;
  for (let i = 0; i < n; i++) {
    const s = rng.range(0.9, 1.35);
    addBox(out, 'wood', s, s, s, x + rng.range(-0.5, 0.5), y, z + rng.range(-0.4, 0.4), rng.range(0, 0.4), 2);
    y += s;
  }
  out.colliders.push({ x, z, hw: 0.8, hd: 0.8, rot: 0, y0: 0, y1: y });
}

function barrel(out, x, z, rng) {
  addCylinder(out, rng.chance(0.5) ? 'metal' : 'metalDark', 0.3, 0.3, 0.92, 8, x, 0, z, 0, 2);
  addCylinder(out, 'metalDark', 0.32, 0.32, 0.05, 8, x, 0.3, z, 0, 2);
  addCylinder(out, 'metalDark', 0.32, 0.32, 0.05, 8, x, 0.62, z, 0, 2);
}

function bollard(out, x, z) {
  addCylinder(out, 'metalDark', 0.1, 0.12, 0.95, 8, x, 0, z, 0, 2);
  addCylinder(out, 'neonCyan', 0.105, 0.105, 0.05, 8, x, 0.9, z, 0, 1);
}

function bikeRack(out, x, z, rotY = 0) {
  for (let i = 0; i < 3; i++) {
    addBox(out, 'metal', 0.06, 0.8, 0.06, x + Math.cos(rotY) * (i * 0.5 - 0.5), 0, z - Math.sin(rotY) * (i * 0.5 - 0.5), rotY, 2);
  }
  addBox(out, 'metal', 0.06, 0.06, 1.3, x, 0.78, z, rotY, 2);
}

function bandshell(out, x, z, rotY = 0) {
  addBox(out, 'concrete', 15, 0.5, 10, x, 0, z, rotY, UV_TILE.concrete);
  addBox(out, 'paintWhite', 15, 6.2, 0.5, x, 0.5, z - 4.3, rotY, 2);
  addBox(out, 'paintWhite', 0.5, 5.6, 9, x - 7.2, 0.5, z, rotY, 2);
  addBox(out, 'paintWhite', 0.5, 5.6, 9, x + 7.2, 0.5, z, rotY, 2);
  addBox(out, 'roof', 16, 0.35, 11, x, 6.7, z, rotY, UV_TILE.roof);
  addBox(out, 'neonPink', 13, 0.18, 0.12, x, 5.9, z - 4.05, rotY, 1);
}

function fountain(out, x, z) {
  addCylinder(out, 'concrete', 4.2, 4.4, 0.75, 18, x, 0, z, 0, UV_TILE.concrete);
  addCylinder(out, 'glass', 3.9, 3.9, 0.1, 18, x, 0.66, z, 0, 2);
  addCylinder(out, 'concrete', 0.5, 0.8, 2.1, 10, x, 0.7, z, 0, UV_TILE.concrete);
  addCylinder(out, 'concrete', 1.35, 0.9, 0.35, 14, x, 2.7, z, 0, UV_TILE.concrete);
  addCylinder(out, 'glass', 1.2, 1.2, 0.08, 14, x, 3.0, z, 0, 2);
  out.colliders.push({ x, z, hw: 4.3, hd: 4.3, rot: 0, y0: 0, y1: 0.8 });
}

function pathSegment(out, x0, z0, x1, z1, width = 3) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  if (len < 0.5) return;
  const rotY = Math.atan2(dx, dz);
  addBox(out, 'tile', width, 0.05, len, (x0 + x1) / 2, 0.02, (z0 + z1) / 2, rotY, UV_TILE.tile);
}

/* --------------------------------- layout --------------------------------- */

/** Points just inside the block edge, in the building setback strip. */
function ringPoints(rect, spacing, inset = 2.7) {
  const x0 = rect.x0 + inset;
  const x1 = rect.x1 - inset;
  const z0 = rect.z0 + inset;
  const z1 = rect.z1 - inset;
  const edges = [
    [x0, z0, x1, z0, 'n'],
    [x1, z0, x1, z1, 'e'],
    [x1, z1, x0, z1, 's'],
    [x0, z1, x0, z0, 'w'],
  ];
  const pts = [];
  for (const [ax, az, bx, bz, edge] of edges) {
    const len = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.floor(len / spacing));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      pts.push({ x: ax + (bx - ax) * t, z: az + (bz - az) * t, edge, rotY: Math.atan2(bx - ax, bz - az) });
    }
  }
  return pts;
}

function addPalms(out, block, spacing, chance, inset = 2.7) {
  const pts = ringPoints(block.rect, spacing, inset);
  for (const p of pts) {
    if (!block.rng.chance(chance)) continue;
    palm(out, p.x, p.z, block.rng, block.rng.range(0.85, 1.15));
  }
}

/* -------------------------------- districts -------------------------------- */

function propsBeach(block, out) {
  const rng = block.rng;
  const { rect } = block;
  addPalms(out, block, 11, 0.62, 2.4);

  // Courtyard pool in the free strip south of the hotels (hotels are centred in
  // their lots and leave ~12 m at the block edge).
  const poolW = Math.min(11, (rect.x1 - rect.x0) * 0.2);
  const poolD = 4.2;
  const px = rect.cx + (rng.chance(0.5) ? -1 : 1) * 16;
  const pz = rect.z1 - 7.4;
  pool(out, px, pz, poolW, poolD, 0);
  for (let i = 0; i < 3; i++) {
    lounger(out, px - poolW / 2 - 1.6 - i * 1.05, pz, Math.PI / 2);
  }
  umbrella(out, px + poolW / 2 + 2.4, pz - 1.8, rng);
  umbrella(out, px - poolW / 2 - 5.4, pz + 1.6, rng);

  const pts = ringPoints(rect, 17, 3.2);
  for (const p of pts) {
    if (rng.chance(0.35)) planter(out, p.x, p.z, rng);
    else if (rng.chance(0.3)) bench(out, p.x, p.z, p.rotY + Math.PI / 2);
  }
  if (rng.chance(0.5)) {
    dumpster(out, rect.x0 + 7, rect.z1 - 4.2, Math.PI / 2);
  }
}

function propsDowntown(block, out) {
  const rng = block.rng;
  const { rect } = block;
  addPalms(out, block, 22, 0.34, 3.1);

  const pts = ringPoints(rect, 13, 3.1);
  for (const p of pts) {
    if (rng.chance(0.3)) planter(out, p.x, p.z, rng);
    else if (rng.chance(0.22)) bench(out, p.x, p.z, p.rotY + Math.PI / 2);
    else if (rng.chance(0.14)) bollard(out, p.x, p.z);
    else if (rng.chance(0.08)) bikeRack(out, p.x, p.z, p.rotY);
  }
  if (rng.chance(0.55)) dumpster(out, rect.x0 + 6, rect.z1 - 4.5, Math.PI / 2);
  // forecourt sculpture / planter cluster
  if (rng.chance(0.45)) {
    const s = rng.range(2.4, 3.6);
    const sz = rect.z1 - 2.2 - s / 2;
    addBox(out, 'metalDark', s, 0.35, s, rect.cx, 0, sz, 0, 4);
    addBox(out, 'neonCyan', s * 0.5, 4.2, s * 0.5, rect.cx, 0.35, sz, 0, 1);
    out.colliders.push({ x: rect.cx, z: sz, hw: s / 2, hd: s / 2, rot: 0, y0: 0, y1: 4.6 });
  }
}

function propsMidtown(block, out) {
  const rng = block.rng;
  const { rect } = block;
  addPalms(out, block, 18, 0.45, 2.4);
  const pts = ringPoints(rect, 12, 3.0);
  for (const p of pts) {
    if (rng.chance(0.26)) hedgeRow(out, p.x, p.z, rng.range(3, 6), p.rotY);
    else if (rng.chance(0.22)) planter(out, p.x, p.z, rng);
    else if (rng.chance(0.18)) bench(out, p.x, p.z, p.rotY + Math.PI / 2);
    else if (rng.chance(0.1)) bollard(out, p.x, p.z);
  }
  if (rng.chance(0.6)) dumpster(out, rect.x0 + 6.5, rect.z0 + 4.5, 0);
  // corner shop patio
  if (rng.chance(0.4)) {
    const tx = rect.x1 - 9;
    const tz = rect.z1 - 8;
    for (let i = 0; i < 3; i++) umbrella(out, tx - i * 3.2, tz, rng);
  }
  if (rng.chance(0.35)) {
    const px = rect.cx + 10;
    const pz = rect.cz + 8;
    pool(out, px, pz, 5, 3, 0);
    lounger(out, px - 4, pz, -Math.PI / 2);
  }
}

function propsSuburb(block, out) {
  const rng = block.rng;
  const { rect } = block;
  addPalms(out, block, 16, 0.5, 2.4);

  // picket fences along parts of the block edge
  const x0 = rect.x0 + 2.6;
  const x1 = rect.x1 - 2.6;
  const z0 = rect.z0 + 2.6;
  const z1 = rect.z1 - 2.6;
  if (rng.chance(0.55)) fenceLine(out, x0, z0, x1, z0, 1.15);
  if (rng.chance(0.35)) fenceLine(out, x1, z0, x1, z1, 1.15);
  if (rng.chance(0.5)) fenceLine(out, x0, z1, x1, z1, 1.15);

  // Backyard pools: houses sit at the north of each lot with a driveway running
  // south, so the pool goes in the south-west corner of each lot, clear of both.
  const cols = rect.x1 - rect.x0 > 60 ? 2 : 1;
  const rows = rect.z1 - rect.z0 > 40 ? 2 : 1;
  const cw = (rect.x1 - rect.x0) / cols;
  const rh = (rect.z1 - rect.z0) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!rng.chance(0.75)) continue;
      const lx = rect.x0 + c * cw + 2;
      const lz = rect.z0 + r * rh + 2;
      const px = lx + 6.2;
      const pz = lz + rh - 9.5;
      pool(out, px, pz, 5.2, 2.9, 0);
      if (rng.chance(0.6)) umbrella(out, px + 3.6, pz, rng);
      if (rng.chance(0.7)) lounger(out, px - 0.2, pz + 3.2, 0);
    }
  }

  // garden hedges & mailboxes near the street edge
  const pts = ringPoints(rect, 14, 3.0);
  for (const p of pts) {
    if (rng.chance(0.3)) hedgeRow(out, p.x, p.z, rng.range(3, 5.5), p.rotY);
    else if (rng.chance(0.2)) {
      addCylinder(out, 'wood', 0.06, 0.06, 1.1, 5, p.x, 0, p.z, 0, 2);
      addBox(out, 'metalDark', 0.34, 0.26, 0.5, p.x, 1.05, p.z, 0, 2);
    } else if (rng.chance(0.14)) {
      // garden shed
      const s = 2.4;
      addBox(out, 'wood', s, 2.1, s, p.x, 0, p.z, p.rotY, 2);
      addGableRoof(out, 'roof', s, s, 0.8, p.x, 2.1, p.z, 0.35, UV_TILE.roof);
      out.colliders.push({ x: p.x, z: p.z, hw: s / 2, hd: s / 2, rot: 0, y0: 0, y1: 2.9 });
    }
  }
}

function propsIndustrial(block, out) {
  const rng = block.rng;
  const { rect } = block;
  const x0 = rect.x0 + 2.9;
  const x1 = rect.x1 - 2.9;
  const z0 = rect.z0 + 2.9;
  const z1 = rect.z1 - 2.9;

  chainFence(out, x0, z0, x1, z0, 2.4);
  chainFence(out, x0, z1, x1, z1, 2.4);

  // container yard along the south edge
  const count = rng.int(2, 4);
  for (let i = 0; i < count; i++) {
    const cx = x0 + 8 + i * 13.5;
    if (cx + 7 > x1) break;
    container(out, cx, z1 - 2.4, 0, rng, rng.chance(0.35) ? 2 : 1);
  }
  // crates and barrels near the loading dock
  for (let i = 0; i < rng.int(2, 4); i++) {
    crateStack(out, x0 + rng.range(4, 20), z0 + rng.range(5, 12), rng);
  }
  for (let i = 0; i < rng.int(3, 6); i++) {
    barrel(out, x1 - rng.range(3, 14), z0 + rng.range(4, 14), rng);
  }
  // roofed pallet rack
  if (rng.chance(0.4)) {
    addBox(out, 'metalDark', 0.2, 4.5, 0.2, x0 + 5, 0, z0 + 4);
    addBox(out, 'metalDark', 0.2, 4.5, 0.2, x0 + 12, 0, z0 + 4);
    addBox(out, 'roof', 8, 0.15, 3, x0 + 8.5, 4.3, z0 + 4, 0, UV_TILE.roof);
  }
}

function propsPark(block, out) {
  const rng = block.rng;
  const { rect } = block;
  const cx = rect.cx;
  const cz = rect.cz;

  pathSegment(out, rect.x0 + 3, cz, rect.x1 - 3, cz, 3.4);
  pathSegment(out, cx, rect.z0 + 3, cx, rect.z1 - 3, 3.4);
  fountain(out, cx, cz);

  addPalms(out, block, 12, 0.75, 4.5);
  bandshell(out, Math.min(cx + 20, rect.x1 - 12), rect.z0 + 14, 0);

  const pts = ringPoints(rect, 10, 5.5);
  for (const p of pts) {
    if (rng.chance(0.4)) bench(out, p.x, p.z, p.rotY + Math.PI / 2);
    else if (rng.chance(0.3)) hedgeRow(out, p.x, p.z, rng.range(3, 6), p.rotY);
    else if (rng.chance(0.2)) planter(out, p.x, p.z, rng);
  }
  // flower beds
  for (let i = 0; i < 4; i++) {
    const bx = rect.x0 + 10 + i * ((rect.x1 - rect.x0 - 20) / 3);
    addBox(out, 'soil', 5, 0.12, 0.9, bx, 0.03, cz + 7.5, 0, 2);
    addBox(out, 'hedge', 4.6, 0.5, 0.7, bx, 0.12, cz + 7.5, 0, 2);
  }
}

function propsMarina(block, out) {
  const rng = block.rng;
  const { rect } = block;
  addPalms(out, block, 15, 0.4, 2.4);

  // timber deck along the water-side edge
  addBox(out, 'wood', rect.x1 - rect.x0 - 12, 0.22, 5, rect.cx, 0.02, rect.z1 - 5.5, 0, 3);
  for (let i = 0; i < 6; i++) {
    addCylinder(out, 'wood', 0.22, 0.22, 1.6, 6, rect.x0 + 8 + i * 6, -1.2, rect.z1 - 3.2, 0, 2);
  }
  for (let i = 0; i < rng.int(3, 6); i++) {
    crateStack(out, rect.x0 + rng.range(5, 22), rect.z0 + rng.range(5, 16), rng);
  }
  for (let i = 0; i < rng.int(2, 4); i++) {
    barrel(out, rect.x1 - rng.range(4, 12), rect.z0 + rng.range(5, 14), rng);
  }
  const pts = ringPoints(rect, 16, 3.2);
  for (const p of pts) {
    if (rng.chance(0.28)) planter(out, p.x, p.z, rng);
    else if (rng.chance(0.2)) bench(out, p.x, p.z, p.rotY + Math.PI / 2);
  }
  addCylinder(out, 'metalDark', 0.14, 0.16, 1.0, 8, rect.x0 + 6, 0, rect.z1 - 6.5, 0, 2);
}

function propsFar(block, out) {
  const rng = block.rng;
  const { rect } = block;
  if (block.district === 'beach' || block.district === 'park' || block.district === 'suburb') {
    const pts = ringPoints(rect, 22, 3);
    for (const p of pts) if (rng.chance(0.5)) palm(out, p.x, p.z, rng, 1);
  } else if (block.district === 'industrial' || block.district === 'marina') {
    const count = 2;
    for (let i = 0; i < count; i++) {
      container(out, rect.x0 + 10 + i * 14, rect.z1 - 4, 0, rng, 1);
    }
  }
}

/* --------------------------------- export --------------------------------- */

/**
 * Props for one block. Same contract as buildBlockBuildings.
 * @param {{i:number,j:number,district:string,rect:object,rng:Function,lod:string}} block
 */
export function buildBlockProps(block) {
  const out = createOut(block?.lod || 'near');
  out.limit = block?.lod === 'far' ? 500 : 3400;
  if (!block || !block.rect) return out;
  const rng = typeof block.rng === 'function' ? block.rng : makeRng(5171 + (block.i || 0) * 71 + (block.j || 0) * 13);
  const b = {
    i: block.i || 0,
    j: block.j || 0,
    district: block.district || 'midtown',
    rect: block.rect,
    rng,
    lod: block.lod || 'near',
  };
  try {
    if (b.lod === 'far') {
      propsFar(b, out);
    } else {
      switch (b.district) {
        case 'beach':
          propsBeach(b, out);
          break;
        case 'downtown':
          propsDowntown(b, out);
          break;
        case 'suburb':
          propsSuburb(b, out);
          break;
        case 'industrial':
          propsIndustrial(b, out);
          break;
        case 'park':
          propsPark(b, out);
          break;
        case 'marina':
          propsMarina(b, out);
          break;
        default:
          propsMidtown(b, out);
          break;
      }
    }
  } catch (err) {
    console.warn(`[props] block ${b.i},${b.j} failed`, err);
  }
  return out;
}
