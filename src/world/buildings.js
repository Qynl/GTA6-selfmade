/**
 * PARADISE VICE — building generator.
 *
 * Returns world-space geometry lists (never meshes) so the lead can merge a whole
 * district into a handful of draw calls. All dimensions are real metres: floor
 * heights match the facade sheets (3.6 m glass, 3.5 m deco, 3.33 m apartment),
 * doors are 2.1 m, podiums 2–3 retail floors, towers 30–90 m.
 *
 * Material keys map to `M` in src/core/materials.js. Facade UVs are baked in
 * world units (position / FACADE_TILE) so every building shares one material per
 * style and window scale stays physically correct.
 */
import * as THREE from 'three';
import { FACADE_TILE } from '../core/materials.js';
import { makeRng } from '../core/mathx.js';

const TAU = Math.PI * 2;
const PI = Math.PI;

/**
 * World-UV divisor per material key. Materials in materials.js already carry a
 * baked texture.repeat; dividing world metres by (physical tile x repeat) makes
 * one texture tile land at the intended physical size after that multiply.
 */
export const UV_TILE = {
  asphalt: 192,
  concrete: 24,
  sidewalk: 40,
  stucco: 12,
  plaster: 9,
  brick: 14,
  metal: 9,
  metalDark: 6,
  roof: 30,
  tile: 12,
  sand: 300,
  grass: 72,
  hedge: 2,
  wood: 2,
  glass: 2,
  glassDark: 2,
  paintWhite: 2,
  paintYellow: 2,
  rubber: 1,
  neonPink: 1,
  neonCyan: 1,
  neonPurple: 1,
  neonGold: 1,
  bulb: 1,
  default: 4,
};

/* --------------------------------- output -------------------------------- */

export function createOut(lod = 'near') {
  return {
    geometries: [],
    colliders: [],
    lights: [],
    signs: [],
    interiors: [],
    tris: 0,
    limit: lod === 'far' ? 1200 : 9000,
  };
}

export function pushGeometry(out, key, geometry) {
  // District batching merges everything by material, so every geometry must
  // share the same attribute layout. Non-indexed output guarantees that the
  // extruded roofs merge cleanly with the indexed primitives.
  let g = geometry;
  if (g.index) {
    g = g.toNonIndexed();
    geometry.dispose();
  }
  const tris = g.attributes.position.count / 3;
  if (out.tris + tris > out.limit) {
    g.dispose();
    return false;
  }
  out.tris += tris;
  out.geometries.push({ geometry: g, materialKey: key });
  return true;
}

function addCollider(out, x, z, hw, hd, y1, rot = 0) {
  if (!(hw > 0) || !(hd > 0)) return;
  out.colliders.push({ x, z, hw, hd, rot, y0: 0, y1: Math.max(1, y1) });
}

function addLight(out, light) {
  if (out.lights.length >= 2) return;
  out.lights.push(light);
}

function addSign(out, sign) {
  if (out.signs.length >= 6) return;
  if (!sign.text) return;
  out.signs.push({
    text: String(sign.text).slice(0, 22),
    color: sign.color || '#ffe4b0',
    x: sign.x,
    y: sign.y,
    z: sign.z,
    rotY: sign.rotY || 0,
    width: sign.width || 8,
    height: sign.height || 1.6,
  });
}

/* -------------------------------- geometry -------------------------------- */

/** World-space box projection so tiled materials keep a constant physical size. */
export function worldUV(geometry, tileW, tileH = tileW) {
  const pos = geometry.attributes.position;
  const nor = geometry.attributes.normal;
  const uv = geometry.attributes.uv;
  if (!uv || !pos || !nor) return geometry;
  const tw = Math.max(0.2, tileW);
  const th = Math.max(0.2, tileH);
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i));
    const ny = Math.abs(nor.getY(i));
    const nz = Math.abs(nor.getZ(i));
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    let u;
    let v;
    if (ny > 0.55) {
      u = x / tw;
      v = z / tw;
    } else if (nx > nz) {
      u = z / tw;
      v = y / th;
    } else {
      u = x / tw;
      v = y / th;
    }
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  return geometry;
}

function transform(geometry, x, yCenter, z, rotY = 0) {
  const m = new THREE.Matrix4();
  if (rotY) m.makeRotationY(rotY);
  m.setPosition(x, yCenter, z);
  geometry.applyMatrix4(m);
  return geometry;
}

export function addBoxEuler(out, key, w, h, d, x, yCenter, z, rx, ry, rz, tile) {
  if (!(w > 0) || !(h > 0) || !(d > 0)) return null;
  const g = new THREE.BoxGeometry(w, h, d);
  const e = new THREE.Euler(rx || 0, ry || 0, rz || 0, 'YXZ');
  const m = new THREE.Matrix4().makeRotationFromEuler(e);
  m.setPosition(x, yCenter, z);
  g.applyMatrix4(m);
  worldUV(g, tile || UV_TILE[key] || 4);
  return pushGeometry(out, key, g);
}

/** Axis-aligned box placed by its bottom-centre. */
export function addBox(out, key, w, h, d, x, y0, z, rotY = 0, tile = UV_TILE[key] || UV_TILE.default) {
  if (!(w > 0) || !(h > 0) || !(d > 0)) return null;
  const g = new THREE.BoxGeometry(w, h, d);
  transform(g, x, y0 + h / 2, z, rotY);
  worldUV(g, tile);
  return pushGeometry(out, key, g);
}

/** Box with a facade material and correct world-space facade UVs. */
export function addFacadeBox(out, style, variant, w, h, d, x, y0, z, rotY = 0) {
  if (!(w > 0) || !(h > 0) || !(d > 0)) return null;
  const tile = FACADE_TILE[style] || FACADE_TILE.apartment;
  const g = new THREE.BoxGeometry(w, h, d);
  transform(g, x, y0 + h / 2, z, rotY);
  worldUV(g, tile[0], tile[1]);
  const v = ((variant % 3) + 3) % 3;
  return pushGeometry(out, `facade:${style}:${v}`, g);
}

export function addCylinder(
  out,
  key,
  rTop,
  rBottom,
  h,
  segments,
  x,
  y0,
  z,
  rotY = 0,
  tile = UV_TILE[key] || UV_TILE.default,
) {
  if (!(h > 0)) return null;
  const g = new THREE.CylinderGeometry(Math.max(0.01, rTop), Math.max(0.01, rBottom), h, Math.max(3, segments), 1, false);
  const uv = g.attributes.uv;
  const circ = PI * (rTop + rBottom);
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (uv.getX(i) * circ) / tile, (uv.getY(i) * h) / tile);
  }
  transform(g, x, y0 + h / 2, z, rotY);
  return pushGeometry(out, key, g);
}

/** Facade-textured cylinder (art-deco corner turrets). */
export function addFacadeCylinder(out, style, variant, r, h, segments, x, y0, z) {
  const tile = FACADE_TILE[style] || FACADE_TILE.apartment;
  const g = new THREE.CylinderGeometry(r, r, h, Math.max(6, segments), 1, false);
  const uv = g.attributes.uv;
  const circ = TAU * r;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (uv.getX(i) * circ) / tile[0], (uv.getY(i) * h) / tile[1]);
  }
  transform(g, x, y0 + h / 2, z, 0);
  const v = ((variant % 3) + 3) % 3;
  return pushGeometry(out, `facade:${style}:${v}`, g);
}

export function addCone(out, key, r, h, segments, x, y0, z, rotY = 0, tile = UV_TILE[key] || UV_TILE.default) {
  const g = new THREE.ConeGeometry(r, h, Math.max(3, segments), 1, false);
  const uv = g.attributes.uv;
  const circ = TAU * r;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (uv.getX(i) * circ) / tile, (uv.getY(i) * h) / tile);
  }
  transform(g, x, y0 + h / 2, z, rotY);
  return pushGeometry(out, key, g);
}

/** Half-dome (deco crown). */
export function addDome(out, key, r, x, y0, z) {
  const g = new THREE.SphereGeometry(r, 12, 7, 0, TAU, 0, PI / 2);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r, uv.getY(i) * r);
  transform(g, x, y0, z, 0);
  return pushGeometry(out, key, g);
}

/**
 * Gable roof prism with filled gable ends. Ridge runs along X, sloping toward ±Z.
 */
export function addGableRoof(out, key, w, d, rise, x, y0, z, overhang = 0.5, tile = UV_TILE[key] || UV_TILE.default) {
  const dd = d / 2 + overhang;
  const ww = w + overhang * 2;
  const shape = new THREE.Shape();
  shape.moveTo(-dd, 0);
  shape.lineTo(dd, 0);
  shape.lineTo(0, rise);
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth: ww, steps: 1, bevelEnabled: false });
  g.translate(0, 0, -ww / 2);
  g.rotateY(PI / 2);
  g.translate(x, y0, z);
  worldUV(g, tile);
  return pushGeometry(out, key, g);
}

/* --------------------------------- utilities ------------------------------ */

function insetRect(r, d) {
  return {
    x0: r.x0 + d,
    z0: r.z0 + d,
    x1: r.x1 - d,
    z1: r.z1 - d,
    cx: (r.x0 + r.x1) / 2,
    cz: (r.z0 + r.z1) / 2,
  };
}

function splitLots(rect, count, gap = 6) {
  const w = rect.x1 - rect.x0;
  const d = rect.z1 - rect.z0;
  const alongX = w >= d;
  const total = alongX ? w : d;
  const size = (total - gap * (count - 1)) / count;
  const lots = [];
  for (let k = 0; k < count; k++) {
    const start = k * (size + gap);
    lots.push(
      alongX
        ? { x0: rect.x0 + start, x1: rect.x0 + start + size, z0: rect.z0, z1: rect.z1 }
        : { x0: rect.x0, x1: rect.x1, z0: rect.z0 + start, z1: rect.z0 + start + size },
    );
  }
  return lots;
}

const HOTEL_NAMES = [
  'HOTEL SOLARA',
  'CASA PARADISE',
  'TIDEWATER',
  'PALM & PEARL',
  'AZURA',
  'VELVET SANDS',
  'CORALINE',
  'LUNA BLU',
  'THE HALCYON',
  'SEA GLASS',
];
const SHOP_NAMES = [
  'PARADISE MART',
  'ISLAND LIQUOR',
  'SUNSET CAFE',
  'TIDAL RECORDS',
  'PALM TATTOO',
  'GOLD COAST',
  'SUNSET GRILL',
  'BODEGA 9',
  'SALT & SMOKE',
  'LUCKY DRAGON',
  'HIBISCUS ROOM',
  'COASTAL BANK',
];
const TOWER_NAMES = [
  'ORBITAL',
  'HELIOS',
  'MERIDIAN',
  'VANTA',
  'ATLAS',
  'NOVA',
  'EQUINOX',
  'ARCADIA',
  'CIRRUS',
  'PARALLAX',
];
const IND_NAMES = ['DOCKSIDE 7', 'CARGO ONE', 'PARADISE FREIGHT', 'PORT 12', 'STEEL & SALT'];
// Sign palettes are warm cream, coral, lagoon teal and amber. These are the
// colours of painted hotel lettering in the sun, not saturated neon tubing.
const NEON_COLORS = ['#ffe7c2', '#ff9a6e', '#63d3c2', '#ffc46b', '#f6f1e6'];

/* --------------------------------- builders -------------------------------- */

function buildTower(block, out, lot) {
  const rng = block.rng;
  const lotW = lot.x1 - lot.x0;
  const lotD = lot.z1 - lot.z0;
  const cx = (lot.x0 + lot.x1) / 2;
  const cz = (lot.z0 + lot.z1) / 2;
  const w = Math.min(lotW * 0.9, rng.range(24, 40));
  const d = Math.min(lotD * 0.86, rng.range(20, 34));
  if (w < 10 || d < 10) return;

  const variant = rng.int(0, 2);
  const floors = rng.int(9, 24);
  const floorH = 3.6;
  const height = floors * floorH;
  const podiumH = rng.int(2, 3) * 4.2;
  const podiumW = Math.min(lotW * 0.97, w * 1.22);
  const podiumD = Math.min(lotD * 0.94, d * 1.22);

  // podium + retail base
  addFacadeBox(out, 'apartment', variant, podiumW, podiumH, podiumD, cx, 0, cz);
  addBox(out, 'glassDark', podiumW + 0.16, 3.3, podiumD + 0.16, cx, 0.16, cz, 0, 1.6);
  addBox(out, 'metalDark', podiumW + 0.7, 0.4, podiumD + 0.7, cx, 3.5, cz);
  addBox(out, 'roof', podiumW + 0.55, 0.35, podiumD + 0.55, cx, podiumH, cz, 0, UV_TILE.roof);
  addCollider(out, cx, cz, podiumW / 2, podiumD / 2, podiumH);

  // entrance canopy facing +Z
  const canopyZ = cz + podiumD / 2 + 1.6;
  addBox(out, 'metalDark', Math.min(9, podiumW * 0.4), 0.3, 3.2, cx, 3.6, canopyZ);
  addCylinder(out, 'metalDark', 0.12, 0.12, 3.6, 6, cx - 2.6, 0, canopyZ + 1.1, 0, 2);
  addCylinder(out, 'metalDark', 0.12, 0.12, 3.6, 6, cx + 2.6, 0, canopyZ + 1.1, 0, 2);
  addBox(out, 'concrete', 9, 0.18, 2.4, cx, 0.15, canopyZ - 0.2, 0, UV_TILE.concrete);

  // corner columns
  const pw = podiumW / 2 - 0.45;
  const pd = podiumD / 2 - 0.45;
  for (const [sx, sz] of [-1, 1].flatMap((a) => [[a, -1], [a, 1]])) {
    addBox(out, 'concrete', 0.9, podiumH, 0.9, cx + sx * pw, 0, cz + sz * pd, 0, UV_TILE.concrete);
  }

  // stepped glass tower
  const segs = [
    { f: 0.5, s: 1.0 },
    { f: 0.32, s: 0.84 },
    { f: 0.18, s: 0.68 },
  ];
  let y = podiumH;
  let sw = w;
  let sd = d;
  for (const seg of segs) {
    const segH = height * seg.f;
    sw *= seg.s;
    sd *= seg.s;
    addFacadeBox(out, 'glass', variant, sw, segH, sd, cx, y, cz);
    addBox(out, 'roof', sw + 0.5, 0.3, sd + 0.5, cx, y + segH, cz, 0, UV_TILE.roof);
    if (y + segH > 30) {
      // structural corner mullions read at distance
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        addBox(out, 'metalDark', 0.45, segH, 0.45, cx + (sx * sw) / 2, y, cz + (sz * sd) / 2);
      }
    }
    y += segH;
  }

  // Warm crown band: a lit parapet, not a coloured LED strip.
  addBox(out, rng.pick(['neonGold', 'paintWhite', 'neonCyan']), sw + 0.2, 0.55, sd + 0.2, cx, y - 2.2, cz);
  addBox(out, 'metalDark', sw * 0.5, 2.4, sd * 0.5, cx, y, cz);
  addBox(out, 'roof', sw * 0.55, 0.25, sd * 0.55, cx, y + 2.4, cz, 0, UV_TILE.roof);
  addCollider(out, cx, cz, w / 2, d / 2, height + podiumH);

  // antenna + aviation light
  if (floors > 15) {
    addCylinder(out, 'metalDark', 0.12, 0.3, 12, 6, cx, y + 2.4, cz, 0, 2);
    addBox(out, 'bulb', 0.5, 0.5, 0.5, cx, y + 14.4, cz);
  }

  // helipad on some crowns
  if (rng.chance(0.18)) {
    addCylinder(out, 'concrete', sw * 0.33, sw * 0.33, 0.35, 20, cx, y + 0.15, cz, 0, UV_TILE.concrete);
    addCylinder(out, 'paintWhite', sw * 0.24, sw * 0.24, 0.1, 20, cx, y + 0.5, cz, 0, 2);
  }

  // rooftop plant
  for (let i = 0; i < rng.int(2, 4); i++) {
    addBox(
      out,
      'metalDark',
      rng.range(1.2, 3),
      0.8,
      rng.range(1.2, 2.4),
      cx + rng.range(-sw * 0.3, sw * 0.3),
      y + 0.3,
      cz + rng.range(-sd * 0.3, sd * 0.3),
    );
  }

  addSign(out, {
    text: rng.pick(TOWER_NAMES),
    color: rng.pick(NEON_COLORS),
    x: cx,
    y: 5.1,
    z: cz + podiumD / 2 + 0.18,
    rotY: 0,
    width: Math.min(10, podiumW * 0.5),
    height: 1.3,
  });
  addLight(out, {
    x: cx,
    y: 4.2,
    z: cz + podiumD / 2 + 2.5,
    color: 0xffd7a8,
    intensity: 55,
    distance: 26,
    kind: 'lobby',
  });
}

function buildApartment(block, out, lot, opts) {
  const rng = block.rng;
  const lotW = lot.x1 - lot.x0;
  const lotD = lot.z1 - lot.z0;
  const cx = (lot.x0 + lot.x1) / 2;
  const cz = (lot.z0 + lot.z1) / 2;
  const w = Math.min(lotW * 0.88, rng.range(opts.minW ?? 14, opts.maxW ?? 32));
  const d = Math.min(lotD * 0.72, rng.range(12, 20));
  if (w < 8 || d < 8) return;
  const floors = rng.int(opts.minFloors, opts.maxFloors);
  const floorH = 3.33;
  const h = floors * floorH;
  const style = rng.chance(0.55) ? 'apartment' : 'brick';
  const variant = rng.int(0, 2);
  const tint = rng.chance(0.5);

  addFacadeBox(out, style, variant, w, h, d, cx, 0, cz);
  addBox(out, 'glassDark', w + 0.16, 3.35, d + 0.16, cx, 0.15, cz, 0, 1.6);
  addBox(out, 'metalDark', w + 0.6, 0.3, d + 0.6, cx, 3.5, cz);
  addBox(out, 'roof', w + 0.45, 0.3, d + 0.45, cx, h, cz, 0, UV_TILE.roof);
  addCollider(out, cx, cz, w / 2, d / 2, h);

  // A shallow ledge and a pair of AC boxes per floor give the flat facade
  // real shadow depth from the street instead of a painted window grid.
  const frontZ = cz + d / 2;
  for (let f = 1; f < floors; f++) {
    const by = f * floorH;
    addBox(out, 'concrete', w * 0.94, 0.11, 0.22, cx, by + 2.92, frontZ + 0.11, 0, UV_TILE.concrete);
    for (const side of [-1, 1]) {
      addBox(out, 'metal', 0.58, 0.42, 0.3, cx + side * w * 0.27, by + 1.42, frontZ + 0.18);
    }
  }

  // balconies on the street face
  for (let f = 1; f < floors; f += 2) {
    const by = f * floorH;
    addBox(out, 'concrete', w * 0.56, 0.18, 1.1, cx, by, frontZ + 0.55, 0, UV_TILE.concrete);
    addBox(out, tint ? 'glass' : 'paintWhite', w * 0.56, 0.9, 0.08, cx, by + 0.18, frontZ + 1.06, 0, 2);
    addBox(out, 'metalDark', 0.1, 0.9, 1.1, cx - w * 0.28, by + 0.18, frontZ + 0.55);
    addBox(out, 'metalDark', 0.1, 0.9, 1.1, cx + w * 0.28, by + 0.18, frontZ + 0.55);
  }

  // Frangipani hedge at the kerb, softening the apartment base.
  addBox(out, 'hedge', w * 0.82, 0.7, 0.6, cx, 0.35, frontZ + 0.9);

  // parapet
  addBox(out, 'concrete', w + 0.5, 0.9, 0.3, cx, h, frontZ + 0.1, 0, UV_TILE.concrete);
  addBox(out, 'concrete', w + 0.5, 0.9, 0.3, cx, h, cz - d / 2 - 0.1, 0, UV_TILE.concrete);

  // rooftop: AC units + water tank
  for (let i = 0; i < rng.int(1, 3); i++) {
    addBox(out, 'metal', 1.6, 1.1, 1.2, cx + rng.range(-w * 0.25, w * 0.25), h + 0.3, cz + rng.range(-d * 0.25, d * 0.25), 0, 4);
  }
  if (rng.chance(0.4)) {
    const tx = cx + rng.range(-w * 0.2, w * 0.2);
    const tz = cz - d * 0.2;
    addCylinder(out, 'wood', 2.1, 2.1, 3.6, 10, tx, h + 0.6, tz, 0, 3);
    addCone(out, 'wood', 2.2, 0.9, 10, tx, h + 4.2, tz, 0, 3);
    addBox(out, 'metalDark', 1.6, 0.6, 1.6, tx, h, tz);
  }

  // ground-floor awnings and painted shop sign
  const awningKey = rng.pick(['paintWhite', 'neonGold', 'neonCyan', 'neonPink']);
  const awnCount = Math.max(2, Math.floor(w / 9));
  for (let i = 0; i < awnCount; i++) {
    const ax = cx - w / 2 + (w / awnCount) * (i + 0.5);
    addBoxEuler(out, awningKey, w / awnCount - 1.2, 0.16, 2.1, ax, 3.15, frontZ + 1.05, -0.28, 0, 0, 2);
  }
  addSign(out, {
    text: rng.pick(SHOP_NAMES),
    color: rng.pick(NEON_COLORS),
    x: cx + rng.range(-w * 0.2, w * 0.2),
    y: 4.15,
    z: frontZ + 0.18,
    rotY: 0,
    width: Math.min(9, w * 0.55),
    height: 1.1,
  });
  addLight(out, {
    x: cx,
    y: 4.6,
    z: frontZ + 2.4,
    color: rng.pick([0xffcf9e, 0xffe3c4, 0xd8f0e8]),
    intensity: 40,
    distance: 22,
    kind: 'shop',
  });
}

function buildDecoHotel(block, out, lot, index) {
  const rng = block.rng;
  const lotW = lot.x1 - lot.x0;
  const lotD = lot.z1 - lot.z0;
  const w = Math.min(lotW * 0.9, rng.range(22, 36));
  const d = Math.min(lotD * 0.72, rng.range(16, 24));
  if (w < 14 || d < 12) return;
  const cx = (lot.x0 + lot.x1) / 2;
  const cz = (lot.z0 + lot.z1) / 2;
  const floors = rng.int(4, 8);
  const floorH = 3.5;
  const h = floors * floorH;
  const variant = rng.int(0, 2);

  addFacadeBox(out, 'deco', variant, w, h, d, cx, 0, cz);
  addBox(out, 'glassDark', w + 0.18, 3.5, d + 0.18, cx, 0.15, cz, 0, 1.6);
  addBox(out, 'roof', w + 0.6, 0.4, d + 0.6, cx, h, cz, 0, UV_TILE.roof);
  addCollider(out, cx, cz, w / 2, d / 2, h + 4);

  // rounded ocean-corner turret
  const tr = Math.min(4.4, w * 0.17);
  const tx = cx + w / 2 - tr * 0.25;
  const tz = cz - d / 2 + tr * 0.25;
  addFacadeCylinder(out, 'deco', variant, tr, h + 1.6, 16, tx, 0, tz);
  addCylinder(out, 'concrete', tr + 0.18, tr + 0.18, 0.5, 16, tx, h + 1.6, tz, 0, UV_TILE.concrete);
  addDome(out, 'concrete', tr * 0.72, tx, h + 2.1, tz);
  addCollider(out, tx, tz, tr, tr, h + 2);

  const frontX = cx + w / 2;
  const name = HOTEL_NAMES[index % HOTEL_NAMES.length];

  // eyebrow ledges: the signature deco shadow line
  for (let f = 1; f <= floors; f++) {
    const y = f * floorH;
    addBox(out, 'paintWhite', 0.75, 0.22, d + 1.1, cx + w / 2 + 0.3, y, cz, 0, 2);
    addBox(out, 'paintWhite', w + 1.1, 0.22, 0.75, cx, y, cz - d / 2 - 0.3, 0, 2);
    if (f % 2 === 0) {
      addBox(out, 'paintWhite', w + 1.1, 0.2, 0.7, cx, y, cz + d / 2 + 0.28, 0, 2);
    }
  }

  // Deep ocean-facing balconies every other floor. The slab+rail pair casts
  // the horizontal banding that makes Miami deco read at street level.
  for (let f = 2; f <= floors; f += 2) {
    const y = f * floorH;
    const bd = Math.min(d * 0.84, 17);
    addBox(out, 'concrete', 1.15, 0.16, bd, frontX + 0.58, y, cz, 0, UV_TILE.concrete);
    addBox(out, 'paintWhite', 0.07, 0.9, bd, frontX + 1.12, y + 0.18, cz, 0, 2);
    for (let k = 0; k < 3; k++) {
      addBox(out, 'metalDark', 0.08, 0.9, 0.08, frontX + 1.12, y + 0.18, cz - bd * 0.4 + (bd * 0.8 / 2) * k);
    }
  }

  // Street-level awning band, kept clear of the entrance bay, so the base of
  // the hotel is layered instead of one blank wall of glass.
  const awningKeys = ['neonPink', 'paintWhite', 'neonCyan', 'neonGold'];
  for (let i = 0; i < 4; i++) {
    const side = i < 2 ? -1 : 1;
    const az = cz + side * (4.6 + (i % 2) * (d * 0.3));
    addBox(out, awningKeys[(index + i) % 4], 2.1, 0.14, 4.6, frontX + 1.05, 3.25, az, 0, 2);
    addBox(out, 'metalDark', 0.06, 0.9, 4.6, frontX + 2.08, 3.4, az);
  }

  // Lit lobby / storefront glazing behind dark mullions.
  for (let i = 0; i < 6; i++) {
    const gz = cz - d * 0.33 + (d * 0.66 / 6) * (i + 0.5);
    if (Math.abs(gz - cz) < 3.4) continue;
    addBox(out, 'lobbyLit', 0.1, 2.7, d * 0.66 / 6 - 0.4, frontX + 0.05, 0.35, gz, 0, 2);
    addBox(out, 'metalDark', 0.14, 2.9, 0.16, frontX + 0.12, 0.3, gz - d * 0.66 / 12);
  }

  // Planted terraces: bougainvillea and hedge boxes on the ocean balconies.
  // This is what makes a Hawaiian hotel read as lush rather than as a slab.
  for (let f = 2; f <= floors; f += 2) {
    const y = f * floorH;
    const bd = Math.min(d * 0.84, 17);
    addBox(out, 'hedge', 0.62, 0.5, Math.min(3.2, bd * 0.3), frontX + 0.86, y + 0.34, cz - bd * 0.3);
    addBox(out, 'blossom', 0.5, 0.4, 1.5, frontX + 0.9, y + 0.46, cz + bd * 0.24);
  }
  // Low planting either side of the entrance portico.
  for (const side of [-1, 1]) {
    addBox(out, 'hedge', 0.8, 0.62, Math.min(5.2, d * 0.3), frontX + 1.0, 0.31, cz + side * (d * 0.34));
    addBox(out, 'blossom', 0.72, 0.34, Math.min(2.2, d * 0.14), frontX + 1.05, 0.62, cz + side * (d * 0.38));
  }

  // One warm lit reveal up the ocean corner. Enough to draw the roofline at
  // dusk, nothing like the old two-tube pink/cyan treatment.
  addBox(out, 'neonGold', 0.09, Math.min(h - 5, 12), 0.09, frontX + 0.09, 4.2, cz - (d / 2 - 0.7));

  // Projecting marquee perpendicular to the facade. The old blade sign faced
  // the ocean, so it vanished edge-on from the avenue; this one reads from
  // both directions along the street.
  const marqueeZ = cz - d * 0.3;
  const marqueeY = 5.35;
  addBox(out, 'metalDark', 0.9, 0.1, 0.1, frontX + 0.45, marqueeY + 1.15, marqueeZ);
  addBox(out, 'metalDark', 0.9, 0.1, 0.1, frontX + 0.45, marqueeY - 1.15, marqueeZ);
  addBox(out, 'metalDark', 2.9, 1.4, 0.16, frontX + 1.25, marqueeY - 0.7, marqueeZ);
  addBox(out, 'neonGold', 2.9, 0.06, 0.2, frontX + 1.25, marqueeY - 1.42, marqueeZ);
  addBox(out, 'neonGold', 2.9, 0.06, 0.2, frontX + 1.25, marqueeY + 0.7, marqueeZ);
  addSign(out, {
    text: name.split(' ').slice(-1)[0],
    color: '#ffe4b0',
    x: frontX + 1.25,
    y: marqueeY,
    z: marqueeZ + 0.1,
    rotY: 0,
    width: 2.5,
    height: 0.85,
  });

  // rooftop signage on posts, facing the ocean
  const signW = Math.min(w * 0.85, 20);
  const signY = h + 2.6;
  // the panel is rotated to face +X, so its posts sit along Z under its width
  addCylinder(out, 'metalDark', 0.12, 0.12, 2.6, 6, cx, h + 0.4, cz - 0.6 - signW * 0.3, 0, 2);
  addCylinder(out, 'metalDark', 0.12, 0.12, 2.6, 6, cx, h + 0.4, cz - 0.6 + signW * 0.3, 0, 2);
  addSign(out, {
    text: name,
    color: rng.pick(['#ffe7c2', '#ffb27a', '#7ad8c8']),
    x: cx,
    y: signY,
    z: cz - 0.6,
    rotY: PI / 2,
    width: signW,
    height: 2.2,
  });

  // vertical blade sign on the turret, warm white on painted metal
  addBox(out, 'neonGold', 0.18, Math.min(9, h * 0.55), 1.3, tx + tr + 0.1, 4.4, tz);
  addSign(out, {
    text: name.split(' ').slice(-1)[0],
    color: '#ffe7c2',
    x: tx + tr + 0.2,
    y: 7.2,
    z: tz,
    rotY: PI / 2,
    width: Math.min(5.4, h * 0.36),
    height: 1.1,
  });

  // entrance portico facing the ocean
  addBox(out, 'paintWhite', 0.35, 3.9, Math.min(8, d * 0.55), cx + w / 2 + 0.9, 0, cz, 0, 2);
  addBox(out, 'paintWhite', 0.35, 3.9, Math.min(8, d * 0.55), cx + w / 2 + 4.2, 0, cz, 0, 2);
  addBox(out, 'paintWhite', 4.4, 0.4, Math.min(8.6, d * 0.6), cx + w / 2 + 2.5, 3.9, cz, 0, 2);
  addBox(out, 'concrete', 5.6, 0.15, Math.min(9, d * 0.62), cx + w / 2 + 2.8, 0.15, cz, 0, UV_TILE.concrete);
  addBox(out, 'bulb', 4.2, 0.16, 0.5, cx + w / 2 + 2.5, 3.72, cz);

  addLight(out, {
    x: cx + w / 2 + 2.6,
    y: 3.4,
    z: cz,
    color: 0xffcf9c,
    intensity: 46,
    distance: 22,
    kind: 'lobby',
  });

  if (out.interiors.length === 0) {
    out.interiors.push({
      id: `lobby-${block.i}-${block.j}`,
      x: cx + w / 2 + 1.4,
      z: cz,
      rot: PI / 2,
      kind: 'lobby',
    });
  }
}

function buildBungalow(block, out, lot) {
  const rng = block.rng;
  const lotW = lot.x1 - lot.x0;
  const lotD = lot.z1 - lot.z0;
  const w = Math.min(lotW * 0.62, rng.range(11, 16));
  const d = Math.min(lotD * 0.52, rng.range(9, 13));
  if (w < 7 || d < 7) return;
  const cx = (lot.x0 + lot.x1) / 2 + rng.range(-2.5, 2.5);
  const cz = lot.z0 + d / 2 + 3.5;
  const floors = rng.chance(0.32) ? 2 : 1;
  const floorH = 3.1;
  const h = floors * floorH;
  const wall = rng.pick(['stucco', 'plaster', 'brick', 'stucco']);
  const roofKey = rng.chance(0.5) ? 'roof' : 'tile';

  addBox(out, wall, w, h, d, cx, 0, cz, 0, UV_TILE[wall]);
  addBox(out, 'concrete', w + 0.3, 0.35, d + 0.3, cx, 0, cz, 0, UV_TILE.concrete);
  addCollider(out, cx, cz, w / 2, d / 2, h + 2.5);

  // windows on the street face and one side
  const winY = floors > 1 ? 1.1 : 1.15;
  const winCount = Math.max(2, Math.floor(w / 4));
  for (let i = 0; i < winCount; i++) {
    const wx = cx - w / 2 + (w / winCount) * (i + 0.5);
    addBox(out, 'paintWhite', 1.7, 1.5, 0.12, wx, winY, cz + d / 2 + 0.02, 0, 2);
    addBox(out, 'glassDark', 1.45, 1.25, 0.14, wx, winY + 0.12, cz + d / 2 + 0.05, 0, 2);
    if (floors > 1) {
      addBox(out, 'paintWhite', 1.7, 1.5, 0.12, wx, winY + floorH, cz + d / 2 + 0.02, 0, 2);
      addBox(out, 'glassDark', 1.45, 1.25, 0.14, wx, winY + floorH + 0.12, cz + d / 2 + 0.05, 0, 2);
    }
  }

  // door + porch
  const doorX = cx - w / 2 + 2.2;
  addBox(out, 'wood', 1.1, 2.15, 0.16, doorX, 0.15, cz + d / 2 + 0.06, 0, 2);
  addBox(out, 'concrete', 4.2, 0.25, 2.2, doorX + 0.6, 0.15, cz + d / 2 + 1.2, 0, UV_TILE.concrete);
  addBox(out, 'paintWhite', 0.16, 2.5, 0.16, doorX + 2.2, 0.4, cz + d / 2 + 2.1, 0, 2);
  addBox(out, 'paintWhite', 0.16, 2.5, 0.16, doorX - 1.0, 0.4, cz + d / 2 + 2.1, 0, 2);
  addBox(out, 'paintWhite', 4.2, 0.22, 2.6, doorX + 0.6, 2.9, cz + d / 2 + 1.1, 0, 2);

  // hipped/gable roof
  addGableRoof(out, roofKey, w, d, 2.3, cx, h, cz, 0.55, UV_TILE[roofKey]);

  // chimney
  if (rng.chance(0.6)) {
    addBox(out, 'brick', 0.9, 2.4, 0.9, cx + w * 0.3, h + 1.2, cz - d * 0.2, 0, UV_TILE.brick);
  }

  // garage + driveway to the street edge
  if (rng.chance(0.6)) {
    const gw = 5.6;
    const gd = 5.8;
    const gx = cx + w / 2 + gw / 2 + 1.4;
    const gz = cz + d / 2 - gd / 2;
    addBox(out, wall, gw, 3.0, gd, gx, 0, gz, 0, UV_TILE[wall]);
    addBox(out, 'roof', gw + 0.4, 0.28, gd + 0.4, gx, 3.0, gz, 0, UV_TILE.roof);
    addBox(out, 'metalDark', gw * 0.72, 2.3, 0.14, gx, 0.15, gz + gd / 2 + 0.04);
    addCollider(out, gx, gz, gw / 2, gd / 2, 3.4);
    addBox(out, 'concrete', 4.2, 0.08, 7.5, gx, 0.02, gz + gd / 2 + 4.0, 0, UV_TILE.concrete);
  } else {
    addBox(out, 'concrete', 3.4, 0.08, 5.5, doorX + 0.6, 0.02, cz + d / 2 + 3.8, 0, UV_TILE.concrete);
  }
}

function buildWarehouse(block, out, lot) {
  const rng = block.rng;
  const lotW = lot.x1 - lot.x0;
  const lotD = lot.z1 - lot.z0;
  const cx = (lot.x0 + lot.x1) / 2;
  const cz = (lot.z0 + lot.z1) / 2;
  const w = Math.min(lotW * 0.92, rng.range(40, 62));
  const d = Math.min(lotD * 0.76, rng.range(26, 40));
  if (w < 16 || d < 12) return;
  const h = rng.range(9, 13);
  const variant = rng.int(0, 2);

  addFacadeBox(out, 'industrial', variant, w, h, d, cx, 0, cz);
  addBox(out, 'roof', w + 0.5, 0.35, d + 0.5, cx, h, cz, 0, UV_TILE.roof);
  addBox(out, 'metalDark', w + 0.3, 0.5, 0.35, cx, h - 0.2, cz + d / 2);
  addCollider(out, cx, cz, w / 2, d / 2, h);

  // loading dock facing +Z
  const dockZ = cz + d / 2 + 3.2;
  addBox(out, 'concrete', w * 0.82, 1.2, 6, cx, 0, dockZ, 0, UV_TILE.concrete);
  const doors = Math.max(2, Math.floor(w / 13));
  for (let i = 0; i < doors; i++) {
    const dx = cx - (w * 0.82) / 2 + ((w * 0.82) / doors) * (i + 0.5);
    addBox(out, 'metalDark', 4.4, 4.4, 0.18, dx, 1.2, cz + d / 2 + 0.12);
    addBox(out, 'paintYellow', 0.12, 0.15, 5.6, dx - 2.6, 1.2, dockZ, 0, 2);
  }
  addBox(out, 'metalDark', w * 0.86, 0.3, 7.5, cx, 6.2, cz + d / 2 + 3.4);
  addCylinder(out, 'metalDark', 0.16, 0.16, 5.4, 6, cx - w * 0.35, 1.2, dockZ + 2.6, 0, 2);
  addCylinder(out, 'metalDark', 0.16, 0.16, 5.4, 6, cx + w * 0.35, 1.2, dockZ + 2.6, 0, 2);

  // office annex
  const aw = Math.min(14, w * 0.3);
  const ad = Math.min(10, d * 0.36);
  const ax = cx - w / 2 + aw / 2;
  // annex protrudes from the back wall instead of hiding inside the shed
  const az = cz - d / 2 - ad / 2 + 1.5;
  addFacadeBox(out, 'glass', variant, aw, 7.2, ad, ax, 0, az);
  addBox(out, 'roof', aw + 0.4, 0.3, ad + 0.4, ax, 7.2, az, 0, UV_TILE.roof);
  addCollider(out, ax, az, aw / 2, ad / 2, 7.5);

  // roof vents and pipes
  for (let i = 0; i < rng.int(3, 6); i++) {
    const vx = cx + rng.range(-w * 0.4, w * 0.4);
    const vz = cz + rng.range(-d * 0.35, d * 0.35);
    addBox(out, 'metal', rng.range(1, 2.6), rng.range(0.6, 1.6), rng.range(1, 2), vx, h + 0.3, vz, 0, 4);
  }
  addCylinder(out, 'metal', 0.45, 0.45, 9, 8, cx + w * 0.34, h, cz - d * 0.25, 0, 4);
  addCylinder(out, 'metal', 0.45, 0.45, 7.5, 8, cx + w * 0.3, h, cz - d * 0.1, 0, 4);

  addSign(out, {
    text: rng.pick(IND_NAMES),
    color: rng.pick(['#ffc46b', '#7ad8c8', '#f6f1e6']),
    x: cx,
    y: h - 1.6,
    z: cz + d / 2 + 0.2,
    rotY: 0,
    width: Math.min(14, w * 0.4),
    height: 1.8,
  });
  addLight(out, {
    x: cx,
    y: 5.5,
    z: dockZ + 2,
    color: 0xcfe6ff,
    intensity: 50,
    distance: 28,
    kind: 'dock',
  });
}

function buildMarinaShed(block, out, lot) {
  const rng = block.rng;
  const lotW = lot.x1 - lot.x0;
  const lotD = lot.z1 - lot.z0;
  const w = Math.min(lotW * 0.6, rng.range(9, 14));
  const d = Math.min(lotD * 0.55, rng.range(7, 10));
  if (w < 6 || d < 5) return;
  const cx = (lot.x0 + lot.x1) / 2;
  const cz = (lot.z0 + lot.z1) / 2 - 3;
  const h = rng.range(3.8, 5.2);
  const wall = rng.chance(0.5) ? 'wood' : 'metal';

  addBox(out, wall, w, h, d, cx, 0, cz, 0, UV_TILE[wall]);
  addBox(out, 'glassDark', w * 0.4, 1.1, 0.12, cx, 2.0, cz + d / 2 + 0.04, 0, 1.6);
  addBox(out, 'metalDark', w * 0.45, 2.3, 0.14, cx - w * 0.18, 0.1, cz + d / 2 + 0.05);
  addGableRoof(out, 'metalDark', w, d, 1.7, cx, h, cz, 0.6, 3);
  addBox(out, 'wood', w + 1.2, 0.28, 3.2, cx, 0, cz + d / 2 + 1.6, 0, 2);
  addCollider(out, cx, cz, w / 2, d / 2, h + 1.8);
  addSign(out, {
    text: rng.pick(['TIDEWATER', 'DOCK 9', 'SALT MARINE', 'BLUE ANCHOR']),
    color: rng.pick(NEON_COLORS),
    x: cx,
    y: h - 0.6,
    z: cz + d / 2 + 0.16,
    rotY: 0,
    width: Math.min(7, w * 0.7),
    height: 1.0,
  });
}

function buildMassing(block, out) {
  const rng = block.rng;
  const inner = insetRect(block.rect, 4.5);
  const w = inner.x1 - inner.x0;
  const d = inner.z1 - inner.z0;
  if (w < 8 || d < 8) return;

  const spec = {
    downtown: { h: [32, 82], style: 'glass', fill: 0.72 },
    beach: { h: [14, 28], style: 'deco', fill: 0.8 },
    midtown: { h: [18, 44], style: 'apartment', fill: 0.75 },
    uptown: { h: [12, 32], style: 'apartment', fill: 0.7 },
    suburb: { h: [4, 7], style: 'brick', fill: 0.45 },
    industrial: { h: [9, 13], style: 'industrial', fill: 0.8 },
    marina: { h: [4, 6], style: 'metal', fill: 0.5 },
    park: { h: [0, 0], style: 'apartment', fill: 0 },
  }[block.district] || { h: [10, 24], style: 'apartment', fill: 0.7 };

  if (spec.fill <= 0) return;
  const count = block.district === 'downtown' ? 2 : 1;
  const lots = splitLots(inner, count, 6);
  for (const lot of lots) {
    const bw = (lot.x1 - lot.x0) * spec.fill;
    const bd = (lot.z1 - lot.z0) * spec.fill;
    const cx = (lot.x0 + lot.x1) / 2;
    const cz = (lot.z0 + lot.z1) / 2;
    const h = rng.range(spec.h[0], spec.h[1]);
    if (spec.style === 'metal') {
      addBox(out, 'metal', bw, h, bd, cx, 0, cz, 0, 3);
    } else {
      addFacadeBox(out, spec.style, rng.int(0, 2), bw, h, bd, cx, 0, cz);
    }
    addBox(out, 'roof', bw + 0.4, 0.3, bd + 0.4, cx, h, cz, 0, UV_TILE.roof);
    addCollider(out, cx, cz, bw / 2, bd / 2, h);
  }
}

/* -------------------------------- district -------------------------------- */

function buildBeachBlock(block, out) {
  const inner = insetRect(block.rect, 5);
  const count = inner.x1 - inner.x0 > 70 ? 2 : 1;
  const lots = splitLots(inner, count, 7);
  for (let i = 0; i < lots.length; i++) buildDecoHotel(block, out, lots[i], block.i * 3 + block.j + i);
}

function buildDowntownBlock(block, out) {
  const inner = insetRect(block.rect, 5.5);
  const count = inner.x1 - inner.x0 > 66 ? 2 : 1;
  const lots = splitLots(inner, count, 8);
  for (const lot of lots) buildTower(block, out, lot);
}

function buildApartmentBlock(block, out) {
  const inner = insetRect(block.rect, 4.5);
  const big = inner.x1 - inner.x0 > 60 && inner.z1 - inner.z0 > 40;
  const count = big ? 3 : 2;
  const lots = splitLots(inner, count, 6);
  const uptown = block.district === 'uptown';
  for (const lot of lots) {
    buildApartment(block, out, lot, {
      minFloors: uptown ? 4 : 6,
      maxFloors: uptown ? 10 : 16,
      minW: 14,
      maxW: uptown ? 26 : 32,
    });
  }
}

function buildSuburbBlock(block, out) {
  const inner = insetRect(block.rect, 4.5);
  const cols = inner.x1 - inner.x0 > 60 ? 2 : 1;
  const rows = inner.z1 - inner.z0 > 40 ? 2 : 1;
  const cw = (inner.x1 - inner.x0) / cols;
  const rh = (inner.z1 - inner.z0) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lot = {
        x0: inner.x0 + c * cw + 2,
        x1: inner.x0 + (c + 1) * cw - 2,
        z0: inner.z0 + r * rh + 2,
        z1: inner.z0 + (r + 1) * rh - 2,
      };
      buildBungalow(block, out, lot);
    }
  }
}

function buildIndustrialBlock(block, out) {
  const inner = insetRect(block.rect, 4.5);
  buildWarehouse(block, out, {
    x0: inner.x0,
    x1: inner.x1 - (inner.x1 - inner.x0) * 0.18,
    z0: inner.z0,
    z1: inner.z1,
  });
  if (block.rng.chance(0.5)) {
    const shed = {
      x0: inner.x1 - (inner.x1 - inner.x0) * 0.16,
      x1: inner.x1,
      z0: inner.z0 + 6,
      z1: inner.z0 + 24,
    };
    const cx = (shed.x0 + shed.x1) / 2;
    const cz = (shed.z0 + shed.z1) / 2;
    addBox(out, 'metal', shed.x1 - shed.x0 - 2, 5, shed.z1 - shed.z0 - 2, cx, 0, cz, 0, 3);
    addBox(out, 'roof', shed.x1 - shed.x0, 0.3, shed.z1 - shed.z0, cx, 5, cz, 0, UV_TILE.roof);
    addCollider(out, cx, cz, (shed.x1 - shed.x0) / 2, (shed.z1 - shed.z0) / 2, 5.3);
  }
}

function buildMarinaBlock(block, out) {
  const inner = insetRect(block.rect, 5);
  const lots = splitLots(inner, 2, 8);
  for (const lot of lots) buildMarinaShed(block, out, lot);
}

/* --------------------------------- export --------------------------------- */

/**
 * Build every building on one city block.
 * @param {{i:number,j:number,district:string,rect:object,rng:Function,lod:string}} block
 */
export function buildBlockBuildings(block) {
  const out = createOut(block?.lod || 'near');
  if (!block || !block.rect) return out;
  const rng = typeof block.rng === 'function' ? block.rng : makeRng(9173 + (block.i || 0) * 131 + (block.j || 0) * 17);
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
      buildMassing(b, out);
    } else {
      switch (b.district) {
        case 'beach':
          buildBeachBlock(b, out);
          break;
        case 'downtown':
          buildDowntownBlock(b, out);
          break;
        case 'suburb':
          buildSuburbBlock(b, out);
          break;
        case 'industrial':
          buildIndustrialBlock(b, out);
          break;
        case 'marina':
          buildMarinaBlock(b, out);
          break;
        case 'park':
          break;
        default:
          buildApartmentBlock(b, out);
          break;
      }
    }
  } catch (err) {
    console.warn(`[buildings] block ${b.i},${b.j} failed`, err);
  }
  return out;
}
