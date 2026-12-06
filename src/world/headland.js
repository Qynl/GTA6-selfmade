/**
 * Cape Halcyon — the second landmass.
 *
 * The original 17 x 20 city sits on a flat table at y ~ 0. This module adds a
 * real coastal mountain north of it: a 70 m headland with terraced slopes, a
 * switchback coast road cut into the face, a small spur that reaches into the
 * bay, a causeway bridge and a low island with its own beach and ridge.
 *
 * One height field owns the whole place. The terrain mesh, the road ribbon,
 * the player, every vehicle, pedestrians, police, missions and the map all read
 * the same functions, so nothing can float or sink independently of the
 * ground. The road is graded to a sane maximum slope and the terrain is carved
 * to meet it, which is why the climb reads as a road cut rather than a ribbon
 * hovering over a hill.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { M } from '../core/materials.js';
import { makeRng } from '../core/mathx.js';

const TAU = Math.PI * 2;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;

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
const ISL = REGION.island;
// One surface height shared by the ground query and every road ribbon. The old
// +0.06 carve and +0.08 bridge query sat 4–6 cm under the visible asphalt.
const ROAD_SURFACE = 0.12;

const HEAD_BOUNDS = { x0: 270, x1: 1190, z0: -1710, z1: -870 };
const ISL_BOUNDS = { x0: 1260, x1: 1830, z0: -1630, z1: -970 };

const inBounds = (b, x, z) => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1;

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

function headRaw(x, z) {
  if (z > -860) return 0.05;
  // The city sits at the foot of the mountain: fade the first 170 m of the
  // hill so the north edge of the grid is a coastal apron, not a wall.
  const join = 1 - smoothstep(-1040, -880, z);
  let y = hillHeight(HC, x, z) * join;
  y = Math.max(y, hillHeight(SPUR, x, z));
  return Math.max(y, -3);
}

function islandRaw(x, z) {
  const d = Math.hypot(x - ISL.x, z - ISL.z);
  if (d > ISL.radius + 45) return -3;
  let y = ISL.height * Math.pow(smoothstep(0, 1, (ISL.hillRadius - d) / ISL.hillRadius), 1.2);
  y = lerp(y, terrace(y, 6), clamp01((y - 3) / 8));
  const shelf = 0.35 * (1 - smoothstep(ISL.hillRadius, ISL.radius, d));
  y = Math.max(y, shelf);
  if (d > ISL.radius - 6) y = lerp(y, -3, smoothstep(ISL.radius - 6, ISL.radius + 30, d));
  return y;
}

function rawElevation(x, z) {
  const island = inBounds(ISL_BOUNDS, x, z);
  const head = inBounds(HEAD_BOUNDS, x, z);
  if (island && !head) return islandRaw(x, z);
  if (head) return headRaw(x, z);
  return -3;
}

/* ------------------------------- road paths ------------------------------ */

function catmull(pts, per = 14) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push({
        x: 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        z: 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
        y: 0,
      });
    }
  }
  out.push({ x: pts[pts.length - 1][0], z: pts[pts.length - 1][1], y: 0 });
  return out;
}

function nearestOnPath(path, x, z) {
  const b = path.bounds;
  if (x < b.x0 - 12 || x > b.x1 + 12 || z < b.z0 - 12 || z > b.z1 + 12) {
    return { dist: 1e9, y: 0 };
  }
  let best = 1e9;
  let bestY = 0;
  const pts = path.points;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const c = pts[i];
    const dx = c.x - a.x;
    const dz = c.z - a.z;
    const len2 = dx * dx + dz * dz || 1e-6;
    let t = ((x - a.x) * dx + (z - a.z) * dz) / len2;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = a.x + dx * t;
    const pz = a.z + dz * t;
    const d = Math.hypot(x - px, z - pz);
    if (d < best) {
      best = d;
      bestY = a.y + (c.y - a.y) * t;
    }
  }
  return { dist: best, y: bestY };
}

/** Keep a road profile drivable: no segment steeper than maxGrade. */
function limitGrade(points, maxGrade, passes) {
  for (let pass = 0; pass < passes; pass++) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      const ds = Math.hypot(b.x - a.x, b.z - a.z) || 0.01;
      const maxDy = maxGrade * ds;
      const dy = b.y - a.y;
      if (Math.abs(dy) <= maxDy) continue;
      const excess = dy - Math.sign(dy) * maxDy;
      if (i - 1 === 0) b.y -= excess;
      else if (i === points.length - 1) a.y += excess;
      else {
        b.y -= excess * 0.5;
        a.y += excess * 0.5;
      }
    }
  }
}

function makeLandPath(ctrl, { width, maxGrade, island = false }) {
  const points = catmull(ctrl, 14);
  for (const p of points) p.y = island ? islandRaw(p.x, p.z) : headRaw(p.x, p.z);
  // Three broad smoothing passes remove terrain noise, then the grade limiter
  // turns the profile into a road a car can actually hold.
  for (let pass = 0; pass < 5; pass++) {
    const ys = points.map((p) => p.y);
    for (let i = 1; i < points.length - 1; i++) points[i].y = (ys[i - 1] + ys[i] * 2 + ys[i + 1]) / 4;
  }
  limitGrade(points, maxGrade, 80);
  let length = 0;
  for (let i = 1; i < points.length; i++) length += Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z);
  const bounds = {
    x0: Math.min(...points.map((p) => p.x)),
    x1: Math.max(...points.map((p) => p.x)),
    z0: Math.min(...points.map((p) => p.z)),
    z1: Math.max(...points.map((p) => p.z)),
  };
  return { points, width, length, bounds, island };
}

const HEAD_CTRL = [
  [867, -758], [867, -830], [860, -885], [820, -910], [735, -920], [675, -945],
  [700, -975], [790, -990], [885, -1005], [935, -1035], [900, -1070], [820, -1085],
  [755, -1110], [760, -1150], [820, -1165], [890, -1175], [950, -1195], [1010, -1208],
  [1060, -1214], [1085, -1216],
];
const ISLE_CTRL = [
  [1450, -1268], [1478, -1298], [1510, -1325], [1548, -1348], [1580, -1352], [1598, -1325],
];
const BRIDGE_CTRL = [
  [1085, -1216], [1150, -1225], [1220, -1238], [1290, -1250], [1355, -1260], [1420, -1267], [1450, -1268],
];

const HEAD_PATH = makeLandPath(HEAD_CTRL, { width: 9.2, maxGrade: 0.12 });
const ISLAND_PATH = makeLandPath(ISLE_CTRL, { width: 8.2, maxGrade: 0.1, island: true });

const bridgePoints = catmull(BRIDGE_CTRL, 14);
const BRIDGE_WIDTH = 10.4;
const bridgeStartY = HEAD_PATH.points[HEAD_PATH.points.length - 1].y;
const bridgeEndY = ISLAND_PATH.points[0].y;
for (let i = 0; i < bridgePoints.length; i++) {
  const t = i / (bridgePoints.length - 1);
  bridgePoints[i].y = lerp(bridgeStartY, bridgeEndY, t) + Math.sin(Math.PI * t) * 2.4;
}
const BRIDGE_PATH = {
  points: bridgePoints,
  width: BRIDGE_WIDTH,
  length: Math.hypot(1450 - 1085, -1268 + 1216),
  bounds: { x0: 1085, x1: 1450, z0: -1268, z1: -1216 },
  bridge: true,
};

export const HEADLAND_ROAD = HEAD_PATH;
export const ISLAND_ROAD = ISLAND_PATH;
export const CAUSEWAY = BRIDGE_PATH;

/* -------------------------------- building pads -------------------------- */

const PAD_SPECS = [
  { x: 850, z: -950, r: 15, rot: -0.35, kind: 'villa' },
  { x: 745, z: -1000, r: 14, rot: 0.5, kind: 'villa' },
  { x: 742, z: -1040, r: 15, rot: 0.9, kind: 'villa' },
  { x: 790, z: -1085, r: 18, rot: 0.2, kind: 'lookout' },
  { x: 860, z: -1108, r: 14, rot: -0.7, kind: 'villa' },
  { x: 930, z: -1125, r: 14, rot: 0.3, kind: 'villa' },
  { x: 980, z: -1160, r: 14, rot: -0.15, kind: 'villa' },
  { x: 1040, z: -1190, r: 13, rot: 0.8, kind: 'villa' },
  { x: 1500, z: -1360, r: 14, rot: 0.4, kind: 'villa' },
  { x: 1580, z: -1380, r: 15, rot: -0.5, kind: 'villa' },
  { x: 1605, z: -1300, r: 14, rot: 0.9, kind: 'villa' },
  { x: 1490, z: -1240, r: 14, rot: -1.1, kind: 'villa' },
];

export const PADS = PAD_SPECS.map((p) => {
  const y = p.x > 1200 ? islandRaw(p.x, p.z) : headRaw(p.x, p.z);
  return { ...p, y: Math.max(0.6, y) };
});

/* ------------------------------ shared height ---------------------------- */

function applyPads(h, x, z) {
  let y = h;
  for (const p of PADS) {
    const d = Math.hypot(x - p.x, z - p.z);
    if (d > p.r + 7) continue;
    const k = 1 - smoothstep(p.r, p.r + 7, d);
    y = lerp(y, p.y, k);
  }
  return y;
}

function carvePath(h, path, x, z) {
  const half = path.width / 2;
  const n = nearestOnPath(path, x, z);
  if (n.dist > half + 8) return h;
  const k = 1 - smoothstep(half, half + 8, n.dist);
  // A 6 cm lift keeps the road surface above interpolated terrain triangles.
  // Keep the cut terrain below the ribbon so the asphalt never z-fights with
  // grass at the bridge junction; the public ground query adds ROAD_SURFACE.
  return lerp(h, n.y + 0.06, k);
}

/**
 * Public ground height. Returns null outside the new land so the existing city
 * height rules (roads, curbs, beach profile) still own the old map.
 */
export function regionHeightAt(x, z) {
  if (x < REGION.minX || x > REGION.maxX || z > REGION.maxZ || z < REGION.minZ) return null;

  // The causeway deck sits over water, so it wins over the terrain height.
  if (x > 1070 && x < 1465 && z > -1275 && z < -1205) {
    const bn = nearestOnPath(BRIDGE_PATH, x, z);
    if (bn.dist < BRIDGE_WIDTH / 2 + 0.4) return bn.y + ROAD_SURFACE;
  }

  // Every road ribbon is a drivable surface 12 cm above its centreline, while
  // the carved terrain sits at +6 cm. Returning the ribbon height here (not
  // the carved terrain) keeps walkers and cars on the asphalt and 6 cm clear
  // of the grass underneath it.
  const hn = nearestOnPath(HEAD_PATH, x, z);
  if (hn.dist < HEAD_PATH.width / 2 + 0.4) return hn.y + ROAD_SURFACE;
  const islandRoad = nearestOnPath(ISLAND_PATH, x, z);
  if (islandRoad.dist < ISLAND_PATH.width / 2 + 0.4) return islandRoad.y + ROAD_SURFACE;

  const island = inBounds(ISL_BOUNDS, x, z);
  const head = inBounds(HEAD_BOUNDS, x, z);
  if (!island && !head) return null;

  let h = island && !head ? islandRaw(x, z) : headRaw(x, z);
  h = applyPads(h, x, z);
  if (head) h = carvePath(h, HEAD_PATH, x, z);
  if (island) h = carvePath(h, ISLAND_PATH, x, z);
  return h;
}

/** True under the causeway deck, where terrain must stay out of the bridge. */
function underBridge(x, z) {
  if (x < 1045 || x > 1495 || z > -1295 || z < -1185) return false;
  // The terrain grid is 4 m. A 4 m skirt left triangles from the high spur
  // abutment crossing the deck and showing grass through the asphalt; 16 m
  // keeps every interpolated triangle below the ribbon.
  return nearestOnPath(BRIDGE_PATH, x, z).dist < BRIDGE_WIDTH / 2 + 16;
}

function terrainOnlyHeight(x, z) {
  // A rectangular trench under the whole causeway footprint. The path-based
  // cut still let a 4 m terrain triangle from the spur cliff cross the ribbon
  // and z-fight green through the asphalt; the deck and water hide this trench.
  if (x > 1060 && x < 1485 && z > -1310 && z < -1170) return -3.2;
  if (underBridge(x, z)) return -3.2;
  return regionHeightAt(x, z) ?? -3;
}

export function isOnCauseway(x, z) {
  if (x < 1070 || x > 1465 || z > -1275 || z < -1205) return false;
  return nearestOnPath(BRIDGE_PATH, x, z).dist < BRIDGE_WIDTH / 2 + 0.4;
}

export function isRegionLand(x, z) {
  const h = regionHeightAt(x, z);
  return h !== null && h > 0.3;
}

/* -------------------------------- geometry ------------------------------- */

function mergeGeoms(list) {
  if (!list.length) return null;
  const prepared = list.map((g) => {
    if (g.index) {
      const n = g.toNonIndexed();
      g.dispose();
      return n;
    }
    return g;
  });
  const merged = mergeGeometries(prepared, false);
  prepared.forEach((g) => g.dispose());
  return merged;
}

function ribbon(points, width, yOffset = 0.03, uScale = 0.16) {
  const n = points.length;
  const positions = new Float32Array(n * 6);
  const uvs = new Float32Array(n * 4);
  const normals = new Float32Array(n * 6);
  const indices = [];
  let dist = 0;
  for (let i = 0; i < n; i++) {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(n - 1, i + 1)];
    let tx = b.x - a.x;
    let tz = b.z - a.z;
    const tl = Math.hypot(tx, tz) || 1;
    tx /= tl;
    tz /= tl;
    if (i) dist += Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z);
    const nx = -tz;
    const nz = tx;
    const hw = width / 2;
    positions[i * 6 + 0] = points[i].x + nx * hw;
    positions[i * 6 + 1] = points[i].y + yOffset;
    positions[i * 6 + 2] = points[i].z + nz * hw;
    positions[i * 6 + 3] = points[i].x - nx * hw;
    positions[i * 6 + 4] = points[i].y + yOffset;
    positions[i * 6 + 5] = points[i].z - nz * hw;
    normals.fill(0, i * 6, i * 6 + 6);
    normals[i * 6 + 1] = 1;
    normals[i * 6 + 4] = 1;
    uvs[i * 4 + 0] = 0;
    uvs[i * 4 + 1] = dist * uScale;
    uvs[i * 4 + 2] = 1;
    uvs[i * 4 + 3] = dist * uScale;
    if (i < n - 1) {
      const k = i * 2;
      // Counter-clockwise seen from above: the first build wound the ribbon
      // downward, so the asphalt was backface-culled and the lane paint floated
      // on bare grass.
      indices.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  g.setIndex(indices);
  return g;
}

function terrainMesh(x0, x1, z0, z1, step) {
  const cols = Math.ceil((x1 - x0) / step);
  const rows = Math.ceil((z1 - z0) / step);
  const positions = [];
  const colors = [];
  const uvs = [];
  const indices = [];
  const c = new THREE.Color();
  const rock = new THREE.Color(0x8d8474);
  const dry = new THREE.Color(0xa6976d);
  const green = new THREE.Color(0x5a7f45);
  const deep = new THREE.Color(0x355533);
  const sand = new THREE.Color(0xd2b98d);
  const seabed = new THREE.Color(0x233f3c);

  for (let j = 0; j <= rows; j++) {
    const z = z0 + j * step;
    for (let i = 0; i <= cols; i++) {
      const x = x0 + i * step;
      const y = terrainOnlyHeight(x, z);
      positions.push(x, y, z);
      uvs.push(x / 18, z / 18);
      if (y < 0.15) c.copy(seabed);
      else if (y < 2.2) c.copy(sand);
      else {
        const dx = (terrainOnlyHeight(x + 2, z) ?? y) - (terrainOnlyHeight(x - 2, z) ?? y);
        const dz = (terrainOnlyHeight(x, z + 2) ?? y) - (terrainOnlyHeight(x, z - 2) ?? y);
        const slope = Math.hypot(dx, dz) / 4;
        const noise = Math.sin(x * 0.09 + z * 0.055) * 0.5 + 0.5;
        if (slope > 0.46 || y > 64) c.copy(rock).lerp(dry, noise * 0.28);
        else if (y > 34) c.copy(dry).lerp(rock, 0.22 + 0.3 * noise);
        else c.copy(green).lerp(deep, noise * 0.5).lerp(dry, slope * 0.4);
        if (y > 8 && slope < 0.32) c.lerp(green, 0.14 * noise);
        // The low bench between the city beach and the first climb is a dry
        // coastal shelf, not lawn: tint it toward sand so the approach reads
        // as a shore and the road no longer looks dropped on a golf course.
        if (z > -915 && y < 7) {
          const bench = (1 - smoothstep(0.08, 0.42, slope)) * smoothstep(-930, -880, z);
          c.lerp(dry, bench * 0.62).lerp(sand, bench * 0.3);
        }
      }
      colors.push(c.r, c.g, c.b);
    }
  }
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i;
      const b = a + 1;
      const d = a + cols + 1;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function makeGroundDetail() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  const img = g.createImageData(256, 256);
  let seed = 7331;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 150 + rnd() * 95;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // A few broad dark seams so the ground is not a uniform noise field.
  g.globalAlpha = 0.05;
  for (let i = 0; i < 16; i++) {
    g.strokeStyle = '#1b2118';
    g.lineWidth = 1 + rnd() * 3;
    g.beginPath();
    g.moveTo(rnd() * 256, rnd() * 256);
    g.bezierCurveTo(rnd() * 256, rnd() * 256, rnd() * 256, rnd() * 256, rnd() * 256, rnd() * 256);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeTerrain() {
  const group = new THREE.Group();
  group.name = 'CapeHalcyon';
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: makeGroundDetail(),
    roughness: 0.97,
    metalness: 0.01,
    emissive: 0x101810,
    emissiveIntensity: 0.22,
  });
  const head = new THREE.Mesh(terrainMesh(HEAD_BOUNDS.x0, HEAD_BOUNDS.x1, HEAD_BOUNDS.z0, HEAD_BOUNDS.z1, 4), mat);
  head.name = 'CapeTerrain';
  head.receiveShadow = true;
  group.add(head);
  const island = new THREE.Mesh(terrainMesh(ISL_BOUNDS.x0, ISL_BOUNDS.x1, ISL_BOUNDS.z0, ISL_BOUNDS.z1, 4), mat);
  island.name = 'IslandTerrain';
  island.receiveShadow = true;
  group.add(island);
  return group;
}

/* ------------------------------ road furniture --------------------------- */

function capeAsphalt() {
  const m = M.asphalt.clone();
  m.color.setHex(0x969792);
  m.roughness = 0.93;
  return m;
}

function offsetPath(points, off) {
  return points.map((p, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const tx = b.x - a.x;
    const tz = b.z - a.z;
    const len = Math.hypot(tx, tz) || 1;
    return { x: p.x + (-tz / len) * off, z: p.z + (tx / len) * off, y: p.y };
  });
}

function addRoadRibbons(group, path, mat, { bridge = false } = {}) {
  const pts = path.points;
  const asphalt = new THREE.Mesh(ribbon(pts, path.width, ROAD_SURFACE, 0.14), mat);
  asphalt.receiveShadow = true;
  asphalt.name = bridge ? 'CausewayDeck' : 'CapeRoad';
  group.add(asphalt);

  for (const side of [-1, 1]) {
    const edge = new THREE.Mesh(ribbon(offsetPath(pts, side * (path.width / 2 - 0.38)), 0.16, 0.152, 0.5), M.paintWhite);
    edge.receiveShadow = true;
    group.add(edge);
  }

  const lines = [];
  const centre = [];
  const lineW = 0.16;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (i % 5 === 0) {
      const mid = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, y: (a.y + b.y) / 2 };
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz) || 0.1;
      const nx = -dz / len;
      const nz = dx / len;
      for (const side of [-1, 1]) {
        const g = new THREE.BoxGeometry(lineW, 0.02, 4.2);
        g.rotateY(Math.atan2(dx, dz));
        g.translate(mid.x + nx * side * (path.width / 2 - 0.55), mid.y + 0.155, mid.z + nz * side * (path.width / 2 - 0.55));
        lines.push(g);
      }
      if (i % 10 === 0) {
        const c = new THREE.BoxGeometry(lineW, 0.02, 4.2);
        c.rotateY(Math.atan2(dx, dz));
        c.translate(mid.x, mid.y + 0.158, mid.z);
        centre.push(c);
      }
    }
  }
  const lineGeo = mergeGeoms(lines);
  if (lineGeo) {
    const m = new THREE.Mesh(lineGeo, M.paintWhite);
    m.receiveShadow = true;
    group.add(m);
  }
  const centreGeo = mergeGeoms(centre);
  if (centreGeo) {
    const m = new THREE.Mesh(centreGeo, M.paintYellow);
    m.receiveShadow = true;
    group.add(m);
  }
}

function addBridge(group, mat) {
  const pts = BRIDGE_PATH.points;
  const deck = new THREE.Mesh(ribbon(pts, BRIDGE_WIDTH, ROAD_SURFACE, 0.13), mat);
  deck.receiveShadow = true;
  deck.name = 'CausewayDeckTop';
  group.add(deck);
  for (const side of [-1, 1]) {
    const edge = new THREE.Mesh(ribbon(offsetPath(pts, side * (BRIDGE_WIDTH / 2 - 0.45)), 0.16, 0.152, 0.5), M.paintWhite);
    group.add(edge);
  }

  const fascia = [];
  const rails = [];
  const posts = [];
  const pylons = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 0.1;
    const heading = Math.atan2(dx, dz);
    const nx = dz / len;
    const nz = -dx / len;
    const mx = (a.x + b.x) / 2;
    const mz = (a.z + b.z) / 2;
    const my = (a.y + b.y) / 2;
    for (const side of [-1, 1]) {
      const f = new THREE.BoxGeometry(0.55, 1.3, len + 0.05);
      f.rotateY(heading);
      f.translate(mx + nx * side * (BRIDGE_WIDTH / 2 + 0.15), my - 0.62, mz + nz * side * (BRIDGE_WIDTH / 2 + 0.15));
      fascia.push(f);
      const rail = new THREE.BoxGeometry(0.14, 0.12, len + 0.05);
      rail.rotateY(heading);
      rail.translate(mx + nx * side * (BRIDGE_WIDTH / 2 + 0.05), my + 1.05, mz + nz * side * (BRIDGE_WIDTH / 2 + 0.05));
      rails.push(rail);
    }
    if (i % 3 === 0) {
      for (const side of [-1, 1]) {
        const p = new THREE.BoxGeometry(0.14, 1.1, 0.14);
        p.translate(a.x + nx * side * (BRIDGE_WIDTH / 2 + 0.05), a.y + 0.55, a.z + nz * side * (BRIDGE_WIDTH / 2 + 0.05));
        posts.push(p);
      }
    }
  }
  const step = Math.max(4, Math.floor(pts.length / 9));
  for (let i = step; i < pts.length - 2; i += step) {
    const p = pts[i];
    const depth = p.y + 3.2;
    const c = new THREE.CylinderGeometry(1.0, 1.25, depth, 8);
    c.translate(p.x, p.y - depth / 2 - 0.4, p.z);
    pylons.push(c);
    const cap = new THREE.BoxGeometry(4.4, 0.8, 3.2);
    cap.translate(p.x, p.y - 0.7, p.z);
    pylons.push(cap);
  }
  const fasciaMesh = new THREE.Mesh(mergeGeoms(fascia), M.concrete);
  fasciaMesh.castShadow = true;
  fasciaMesh.receiveShadow = true;
  group.add(fasciaMesh);
  const railMesh = new THREE.Mesh(mergeGeoms([...rails, ...posts]), M.metalDark);
  railMesh.castShadow = true;
  group.add(railMesh);

  const dashes = [];
  for (let i = 0; i < pts.length - 1; i += 8) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const g = new THREE.BoxGeometry(0.16, 0.02, 4.2);
    g.rotateY(Math.atan2(dx, dz));
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.158, (a.z + b.z) / 2);
    dashes.push(g);
  }
  const dashMesh = new THREE.Mesh(mergeGeoms(dashes), M.paintYellow);
  group.add(dashMesh);
  const pylonMesh = new THREE.Mesh(mergeGeoms(pylons), M.concrete);
  pylonMesh.receiveShadow = true;
  group.add(pylonMesh);

  // Bridge-edge colliders keep the player and cars on the deck.
  const colliders = [];
  for (let i = 0; i < pts.length - 1; i += 4) {
    const a = pts[i];
    const b = pts[Math.min(pts.length - 1, i + 4)];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 0.1;
    const heading = Math.atan2(dx, dz);
    const nx = dz / len;
    const nz = -dx / len;
    for (const side of [-1, 1]) {
      colliders.push({
        x: (a.x + b.x) / 2 + nx * side * (BRIDGE_WIDTH / 2 + 0.1),
        z: (a.z + b.z) / 2 + nz * side * (BRIDGE_WIDTH / 2 + 0.1),
        hw: 0.18,
        hd: len / 2,
        rot: heading,
        y0: (a.y + b.y) / 2,
        y1: (a.y + b.y) / 2 + 1.2,
      });
    }
  }
  return colliders;
}

/* --------------------------------- villas -------------------------------- */

function buildVilla(pad, rng, geoms, colliders) {
  const { x, z, y, rot } = pad;
  const w = rng.range(9, 12.5);
  const d = rng.range(7, 9.5);
  const hgt = rng.range(3.2, 4.2);
  const wall = rng.chance(0.45) ? 'warm' : 'white';
  const parts = [];

  const body = new THREE.BoxGeometry(w, hgt, d);
  body.translate(0, hgt / 2, 0);
  const upper = new THREE.BoxGeometry(w * 0.72, hgt * 0.62, d * 0.78);
  upper.translate(-w * 0.08, hgt + (hgt * 0.62) / 2, 0);
  const roof = new THREE.BoxGeometry(w + 1.5, 0.32, d + 1.5);
  roof.translate(0, hgt * 1.64 + 0.16, 0);
  const roofUpper = new THREE.BoxGeometry(w * 0.8, 0.26, d * 0.9);
  roofUpper.translate(-w * 0.08, hgt * 1.64 + 0.13, 0);
  const balcony = new THREE.BoxGeometry(w + 2.2, 0.18, 2.1);
  balcony.translate(0, hgt * 0.98, d / 2 + 0.9);
  const pool = new THREE.BoxGeometry(w * 0.55, 0.18, 3.2);
  pool.translate(-w * 0.2, 0.1, d / 2 + 4.4);

  // Full-height glazing bands on the front and both flanks. The old villa had
  // one small pane, so from any three-quarter angle it read as a white box.
  const glass = [];
  for (let k = 0; k < 3; k++) {
    const g = new THREE.BoxGeometry(w * 0.22, hgt * 0.66, 0.16);
    g.translate(-w * 0.28 + k * w * 0.28, hgt * 0.5, d / 2 + 0.06);
    glass.push(g);
  }
  for (const side of [-1, 1]) {
    const g = new THREE.BoxGeometry(0.16, hgt * 0.52, d * 0.56);
    g.translate(side * (w / 2 + 0.05), hgt * 0.5, 0);
    glass.push(g);
  }
  for (let k = 0; k < 2; k++) {
    const g = new THREE.BoxGeometry(w * 0.18, hgt * 0.4, 0.16);
    g.translate(-w * 0.24 + k * w * 0.34, hgt * 1.28, (d * 0.78) / 2 + 0.06);
    glass.push(g);
  }
  const slab = new THREE.BoxGeometry(w + 2.6, 0.16, d + 2.6);
  slab.translate(0, 0.04, 0);

  for (const g of [body, upper, roof, roofUpper, balcony, pool, ...glass, slab]) {
    g.rotateY(rot);
    g.translate(x, y, z);
  }
  geoms[wall].push(body, upper, balcony);
  geoms.roof.push(roof, roofUpper, slab);
  geoms.glass.push(...glass);
  geoms.pool.push(pool);
  colliders.push({ x, z, hw: w / 2 + 0.2, hd: d / 2 + 0.2, rot, y0: y - 1, y1: y + hgt * 1.7 + 0.4 });
}

function buildLookout(pad, geoms, colliders) {
  const { x, z, y, rot } = pad;
  const plaza = new THREE.CylinderGeometry(11, 11.4, 0.16, 18);
  plaza.translate(x, y - 0.06, z);
  geoms.concrete.push(plaza);
  const wall = new THREE.BoxGeometry(16, 1.0, 0.55);
  wall.translate(0, 0.5, -8);
  wall.rotateY(rot);
  wall.translate(x, y, z);
  geoms.concrete.push(wall);
  for (const side of [-1, 1]) {
    const w2 = new THREE.BoxGeometry(0.55, 1.0, 12);
    w2.translate(side * 8, 0.5, 0);
    w2.rotateY(rot);
    w2.translate(x, y, z);
    geoms.concrete.push(w2);
  }
  for (const side of [-5.5, 5.5]) {
    const post = new THREE.BoxGeometry(0.4, 3.2, 0.4);
    post.translate(side, 1.6, 4.5);
    post.rotateY(rot);
    post.translate(x, y, z);
    geoms.roof.push(post);
  }
  const beam = new THREE.BoxGeometry(12, 0.35, 0.5);
  beam.translate(0, 3.3, 4.5);
  beam.rotateY(rot);
  beam.translate(x, y, z);
  geoms.roof.push(beam);
  // The perimeter walls are detected by the walls themselves; a single large
  // plaza collider would lock the player out of the lookout.
}

function buildLighthouse(geoms, colliders) {
  const x = ISL.x + 4;
  const z = ISL.z + 2;
  const y = islandRaw(x, z);
  const tower = new THREE.CylinderGeometry(2.2, 3.2, 13, 14);
  tower.translate(x, y + 6.5, z);
  geoms.white.push(tower);
  for (const [height, color] of [[4.5, 'red'], [8.2, 'red'], [11.4, 'white']]) {
    const band = new THREE.CylinderGeometry(3.0 - height * 0.055, 3.1 - height * 0.055, 1.1, 14);
    band.translate(x, y + height, z);
    geoms[color].push(band);
  }
  const lantern = new THREE.CylinderGeometry(1.8, 1.8, 1.6, 10);
  lantern.translate(x, y + 14, z);
  geoms.glass.push(lantern);
  const cap = new THREE.ConeGeometry(2.2, 2.1, 12);
  cap.translate(x, y + 15.9, z);
  geoms.red.push(cap);
  const base = new THREE.CylinderGeometry(5.2, 5.8, 0.8, 16);
  base.translate(x, y + 0.4, z);
  geoms.concrete.push(base);
  colliders.push({ x, z, hw: 3.2, hd: 3.2, rot: 0, y0: y, y1: y + 16 });
}

function makeBuildings(group, addCollider) {
  const geoms = { warm: [], white: [], glass: [], roof: [], pool: [], concrete: [], stone: [], red: [], metal: [] };
  const colliders = [];
  const rng = makeRng(90210);
  for (const pad of PADS) {
    // A retaining drum turns the flattened building pad into a built terrace
    // instead of a clean circular bite out of the hillside.
    const drum = new THREE.CylinderGeometry(pad.r * 0.82, pad.r * 1.02, 2.2, 18);
    drum.translate(pad.x, pad.y - 1.08, pad.z);
    geoms.stone.push(drum);
    if (pad.kind === 'lookout') buildLookout(pad, geoms, colliders);
    else buildVilla(pad, rng, geoms, colliders);
  }
  buildLighthouse(geoms, colliders);

  const mats = {
    warm: M.stucco,
    white: new THREE.MeshStandardMaterial({ color: 0xe0d3b8, roughness: 0.9, metalness: 0.01 }),
    glass: M.glassDark,
    roof: new THREE.MeshStandardMaterial({ color: 0x4a453d, roughness: 0.78, metalness: 0.08 }),
    pool: new THREE.MeshStandardMaterial({ color: 0x2d93a5, roughness: 0.12, metalness: 0.35 }),
    concrete: M.concrete,
    stone: new THREE.MeshStandardMaterial({ color: 0x71685a, roughness: 0.98, metalness: 0.01 }),
    red: new THREE.MeshStandardMaterial({ color: 0xa44237, roughness: 0.8, metalness: 0.03 }),
    metal: M.metalDark,
  };
  for (const [key, list] of Object.entries(geoms)) {
    if (!list.length) continue;
    const mesh = new THREE.Mesh(mergeGeoms(list), mats[key]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = `Cape_${key}`;
    mesh.userData.capeDetail = true;
    group.add(mesh);
  }
  for (const c of colliders) addCollider(c);
  return colliders.length;
}

/* ----------------------------- cut retaining walls ----------------------- */

function addCutWalls(group) {
  const stone = new THREE.MeshStandardMaterial({ color: 0x766b5a, roughness: 0.98, metalness: 0.01 });
  const boxes = [];
  const colliders = [];
  for (const path of [HEAD_PATH, ISLAND_PATH]) {
    const pts = path.points;
    for (let i = 2; i < pts.length - 2; i += 2) {
      const p = pts[i];
      const a = pts[i - 1];
      const b = pts[i + 1];
      const tx = b.x - a.x;
      const tz = b.z - a.z;
      const len = Math.hypot(tx, tz) || 1;
      const nx = -tz / len;
      const nz = tx / len;
      const heading = Math.atan2(tx, tz);
      for (const side of [-1, 1]) {
        const sx = p.x + nx * side * (path.width / 2 + 3.4);
        const sz = p.z + nz * side * (path.width / 2 + 3.4);
        const th = regionHeightAt(sx, sz);
        if (th === null || th < p.y + 1.3) continue;
        const h = Math.min(7.5, th - p.y);
        const wall = new THREE.BoxGeometry(0.45, h, 4.8);
        wall.rotateY(heading);
        wall.translate(
          p.x + nx * side * (path.width / 2 + 0.32),
          p.y + h / 2,
          p.z + nz * side * (path.width / 2 + 0.32),
        );
        boxes.push(wall);
        if (h > 2.2) {
          colliders.push({
            x: p.x + nx * side * (path.width / 2 + 0.32),
            z: p.z + nz * side * (path.width / 2 + 0.32),
            hw: 0.3,
            hd: 2.4,
            rot: heading,
            y0: p.y,
            y1: p.y + h,
          });
        }
      }
    }
  }
  if (boxes.length) {
    const mesh = new THREE.Mesh(mergeGeoms(boxes), stone);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = 'CapeCutWalls';
    mesh.userData.capeDetail = true;
    group.add(mesh);
  }
  return colliders;
}

/* --------------------------- terrace contour walls ----------------------- */

function addTerraceWalls(group) {
  const levels = [24, 40, 56];
  const step = 7;
  const stone = new THREE.MeshStandardMaterial({ color: 0x7d7160, roughness: 0.98, metalness: 0.01 });
  const boxes = [];
  const at = (x, z) => headRaw(x, z);
  for (const level of levels) {
    for (let z = HEAD_BOUNDS.z0; z < HEAD_BOUNDS.z1; z += step) {
      for (let x = HEAD_BOUNDS.x0; x < HEAD_BOUNDS.x1; x += step) {
        const h00 = at(x, z);
        const h10 = at(x + step, z);
        const h11 = at(x + step, z + step);
        const h01 = at(x, z + step);
        const above = [h00 > level, h10 > level, h11 > level, h01 > level];
        const n = above.filter(Boolean).length;
        if (n === 0 || n === 4) continue;
        const pts = [];
        const edge = (a, b, ha, hb, ax, az, bx, bz) => {
          if ((ha > level) === (hb > level)) return;
          const t = (level - ha) / (hb - ha);
          pts.push([ax + (bx - ax) * t, az + (bz - az) * t]);
        };
        edge(0, 1, h00, h10, x, z, x + step, z);
        edge(1, 2, h10, h11, x + step, z, x + step, z + step);
        edge(2, 3, h11, h01, x + step, z + step, x, z + step);
        edge(3, 0, h01, h00, x, z + step, x, z);
        if (pts.length < 2) continue;
        const [ax, az] = pts[0];
        const [bx, bz] = pts[1];
        const mx = (ax + bx) / 2;
        const mz = (az + bz) / 2;
        if (nearestOnPath(HEAD_PATH, mx, mz).dist < 11) continue;
        if (PADS.some((p) => Math.hypot(mx - p.x, mz - p.z) < p.r + 3)) continue;
        if (mx > 1080 && mz < -1180) continue;
        const len = Math.hypot(bx - ax, bz - az) + 0.5;
        if (len < 1 || len > step * 1.8) continue;
        const wall = new THREE.BoxGeometry(0.55, 1.5, len);
        wall.rotateY(Math.atan2(bx - ax, bz - az));
        wall.translate(mx, level + 0.05, mz);
        boxes.push(wall);
      }
    }
  }
  if (boxes.length) {
    const mesh = new THREE.Mesh(mergeGeoms(boxes), stone);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = 'CapeTerraces';
    mesh.userData.capeDetail = true;
    group.add(mesh);
  }
}

/* ------------------------------- vegetation ------------------------------- */

function palmGeometries() {
  const trunkParts = [];
  for (let i = 0; i < 4; i++) {
    const seg = new THREE.CylinderGeometry(0.2 - i * 0.025, 0.25 - i * 0.025, 1.45, 7);
    seg.translate(Math.sin(i * 0.5) * 0.28, 0.7 + i * 1.35, Math.cos(i * 0.4) * 0.12);
    trunkParts.push(seg);
  }
  const fronds = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    const g = new THREE.PlaneGeometry(0.75, 3.8, 1, 5);
    const pos = g.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v) + 1.9;
      pos.setZ(v, -Math.pow(y / 3.8, 2) * 0.9);
      pos.setY(v, y - 0.35);
    }
    g.rotateX(-0.9);
    g.rotateY(a);
    g.translate(Math.sin(a) * 0.9, 5.7, Math.cos(a) * 0.9);
    fronds.push(g);
  }
  return { trunk: mergeGeoms(trunkParts), crown: mergeGeoms(fronds) };
}

function addVegetation(group) {
  const rng = makeRng(424242);
  const palmSpots = [];
  const shrubSpots = [];
  const boulderSpots = [];

  // A palm-lined island beach. The slope filter further down rightly rejects
  // the shoreline, so the strand needs its own pass.
  for (let guard = 0; guard < 500 && palmSpots.length < 14; guard++) {
    const a = rng.range(0, TAU);
    const r = ISL.radius - 4 - rng.range(0, 34);
    const x = ISL.x + Math.cos(a) * r;
    const z = ISL.z + Math.sin(a) * r;
    const y = regionHeightAt(x, z);
    if (y === null || y < 0.22 || y > 1.2) continue;
    if (nearestOnPath(ISLAND_PATH, x, z).dist < 8) continue;
    palmSpots.push({ x, y, z, s: rng.range(1.0, 1.55), rot: rng.range(0, TAU) });
  }

  for (let guard = 0; guard < 700 && boulderSpots.length < 46; guard++) {
    const head = boulderSpots.length < 30;
    const x = head ? rng.range(320, 1140) : rng.range(1300, 1790);
    const z = head ? rng.range(-1620, -890) : rng.range(-1540, -1030);
    const y = regionHeightAt(x, z);
    if (y === null || y < 0.2) continue;
    if (nearestOnPath(head ? HEAD_PATH : ISLAND_PATH, x, z).dist < 7) continue;
    if (PADS.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + 2)) continue;
    boulderSpots.push({ x, y, z, s: rng.range(0.7, 2.5), rot: rng.range(0, TAU) });
  }
  for (let guard = 0; guard < 1400 && palmSpots.length < 70; guard++) {
    const head = palmSpots.length < 50;
    const x = head ? rng.range(330, 1140) : rng.range(1310, 1780);
    const z = head ? rng.range(-1600, -900) : rng.range(-1520, -1060);
    const y = regionHeightAt(x, z);
    if (y === null || y < 1.4 || y > 66) continue;
    const n = nearestOnPath(head ? HEAD_PATH : ISLAND_PATH, x, z);
    if (n.dist < 7.5) continue;
    if (PADS.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + 3)) continue;
    if (Math.hypot(x - BRIDGE_PATH.bounds.x0, z - BRIDGE_PATH.bounds.z0) < 25) continue;
    if (palmSpots.some((p) => Math.hypot(x - p.x, z - p.z) < 9)) continue;
    palmSpots.push({ x, y, z, s: rng.range(0.95, 1.7), rot: rng.range(0, TAU) });
  }
  for (let guard = 0; guard < 2400 && shrubSpots.length < 190; guard++) {
    const head = rng.chance(0.68);
    const x = head ? rng.range(330, 1140) : rng.range(1310, 1780);
    const z = head ? rng.range(-1620, -900) : rng.range(-1540, -1040);
    const y = regionHeightAt(x, z);
    if (y === null || y < 1.0 || y > 64) continue;
    if (nearestOnPath(head ? HEAD_PATH : ISLAND_PATH, x, z).dist < 6) continue;
    if (PADS.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + 1)) continue;
    shrubSpots.push({ x, y, z, s: rng.range(0.45, 1.15), rot: rng.range(0, TAU) });
  }

  const { trunk, crown } = palmGeometries();
  const trunkMesh = new THREE.InstancedMesh(trunk, M.wood, palmSpots.length);
  const crownMat = M.frond.clone();
  crownMat.side = THREE.DoubleSide;
  const crownMesh = new THREE.InstancedMesh(crown, crownMat, palmSpots.length);
  const dummy = new THREE.Object3D();
  palmSpots.forEach((p, i) => {
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, p.rot, 0);
    dummy.scale.setScalar(p.s);
    dummy.updateMatrix();
    trunkMesh.setMatrixAt(i, dummy.matrix);
    crownMesh.setMatrixAt(i, dummy.matrix);
  });
  trunkMesh.castShadow = true;
  crownMesh.castShadow = true;
  trunkMesh.receiveShadow = true;
  crownMesh.receiveShadow = true;
  trunkMesh.userData.capeDetail = true;
  crownMesh.userData.capeDetail = true;
  group.add(trunkMesh, crownMesh);

  const shrubGeo = new THREE.IcosahedronGeometry(1, 0);
  const shrubMat = new THREE.MeshStandardMaterial({ color: 0x4b6a3b, roughness: 0.95, flatShading: true });
  const shrubs = new THREE.InstancedMesh(shrubGeo, shrubMat, shrubSpots.length);
  const color = new THREE.Color();
  shrubSpots.forEach((p, i) => {
    dummy.position.set(p.x, p.y + p.s * 0.55, p.z);
    dummy.rotation.set(0, p.rot, 0);
    dummy.scale.set(p.s, p.s * 0.7, p.s);
    dummy.updateMatrix();
    shrubs.setMatrixAt(i, dummy.matrix);
    color.setHSL(0.26 + rng.range(-0.03, 0.03), 0.28, 0.26 + rng.range(-0.04, 0.05));
    shrubs.setColorAt(i, color);
  });
  shrubs.castShadow = true;
  shrubs.receiveShadow = true;
  shrubs.userData.capeDetail = true;
  group.add(shrubs);

  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x6d6455, roughness: 0.98, flatShading: true });
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, boulderSpots.length);
  boulderSpots.forEach((p, i) => {
    dummy.position.set(p.x, p.y + p.s * 0.45, p.z);
    dummy.rotation.set(p.rot * 0.2, p.rot, p.rot * 0.13);
    dummy.scale.set(p.s, p.s * 0.72, p.s * 0.9);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
  });
  rocks.castShadow = true;
  rocks.receiveShadow = true;
  rocks.userData.capeDetail = true;
  group.add(rocks);
}

function addIslandSurf(group) {
  const ring = new THREE.RingGeometry(ISL.radius + 5, ISL.radius + 17, 72);
  ring.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xd9f2ee,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(ring, mat);
  mesh.position.set(ISL.x, 0.015, ISL.z);
  mesh.userData.capeDetail = true;
  group.add(mesh);
}

/* --------------------------------- assembly ------------------------------ */

export function createHeadland({ parent, addCollider }) {
  const group = new THREE.Group();
  group.name = 'CapeHalcyonDistrict';
  parent.add(group);
  const roadMat = capeAsphalt();

  group.add(makeTerrain());


  addRoadRibbons(group, HEAD_PATH, roadMat);
  addRoadRibbons(group, ISLAND_PATH, roadMat);
  const bridgeColliders = addBridge(group, roadMat);
  for (const c of bridgeColliders) addCollider(c);
  const cutColliders = addCutWalls(group);
  for (const c of cutColliders) addCollider(c);
  addTerraceWalls(group);
  makeBuildings(group, addCollider);
  addVegetation(group);
  addIslandSurf(group);

  return {
    group,
    center: REGION.headland,
    island: ISL,
    capeName: REGION.capeName,
    islandName: ISL.name,
    dispose() {
      group.removeFromParent();
      group.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
      });
    },
  };
}
