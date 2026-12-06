/**
 * Cape Halcyon road + terrain descriptor.
 *
 * This is the shared contract between the headland renderer, the traffic lane
 * graph and the radar. It owns the surveyed centreline control points, the
 * sampled x/z plan, the graded elevation profile, lane widths, offsets, speed
 * limits and the elevation/clearance metadata. `CAPE_ROAD.paths` is the one
 * finalized path set every consumer reads: the renderer draws it, the lane
 * graph stationizes its x/z, and the radar draws its shape. No headland import
 * is needed by the graph, and there is no second lane or path schema.
 */

import { createLane, stationize } from './lane.js';

export const ROAD_SURFACE = 0.12;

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

/* ------------------------------ road plan -------------------------------- */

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
      });
    }
  }
  out.push({ x: pts[pts.length - 1][0], z: pts[pts.length - 1][1] });
  return out;
}

/** Raw plan x/z, retained for tooling/debug; CAPE_ROAD.paths is authoritative. */
// Build-only Catmull samples; the exported CAPE_ROAD.paths below is the sole
// finalized path schema consumed by lanes, radar and the renderer.
const RAW_PATH_POINTS = {
  head: { points: catmull(HEAD_CTRL, 14) },
  island: { points: catmull(ISLE_CTRL, 14) },
  causeway: { points: catmull(BRIDGE_CTRL, 14) },
};

const GROUPS = [
  { key: 'head', path: 'head', district: 'cape', offset: 2.15, speedLimit: 8.8, width: 9.2, maxGrade: 0.12, island: false, station: 7.5 },
  { key: 'bridge', path: 'causeway', district: 'causeway', offset: 2.35, speedLimit: 10.2, width: 10.4, maxGrade: 0.12, island: false, station: 7.5 },
  { key: 'island', path: 'island', district: 'island', offset: 1.95, speedLimit: 7.6, width: 8.2, maxGrade: 0.1, island: true, station: 7.5 },
];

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

function makeLandPath(sourcePoints, { width, maxGrade, island = false }) {
  const points = sourcePoints.map((p) => ({ x: p.x, z: p.z, y: 0 }));
  for (const p of points) p.y = island ? islandRaw(p.x, p.z) : headRaw(p.x, p.z);
  // Five broad smoothing passes remove terrain noise, then the grade limiter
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

const headGroup = GROUPS.find((g) => g.key === 'head');
const islandGroup = GROUPS.find((g) => g.key === 'island');
const bridgeGroup = GROUPS.find((g) => g.key === 'bridge');

const HEAD_PATH = makeLandPath(RAW_PATH_POINTS.head.points, {
  width: headGroup.width,
  maxGrade: headGroup.maxGrade,
});
const ISLAND_PATH = makeLandPath(RAW_PATH_POINTS.island.points, {
  width: islandGroup.width,
  maxGrade: islandGroup.maxGrade,
  island: true,
});

const bridgePoints = RAW_PATH_POINTS.causeway.points.map((p) => ({ x: p.x, z: p.z, y: 0 }));
const bridgeStartY = HEAD_PATH.points[HEAD_PATH.points.length - 1].y;
const bridgeEndY = ISLAND_PATH.points[0].y;
for (let i = 0; i < bridgePoints.length; i++) {
  const t = i / (bridgePoints.length - 1);
  bridgePoints[i].y = lerp(bridgeStartY, bridgeEndY, t) + Math.sin(Math.PI * t) * 2.4;
}
const BRIDGE_PATH = {
  points: bridgePoints,
  width: bridgeGroup.width,
  length: Math.hypot(1450 - 1085, -1268 + 1216),
  bounds: { x0: 1085, x1: 1450, z0: -1268, z1: -1216 },
  bridge: true,
};

export const CAPE_ROAD = {
  elevation: {
    clearance: ROAD_SURFACE,
  },
  turnSpeed: 4.0,
  groups: GROUPS,
  paths: {
    head: HEAD_PATH,
    island: ISLAND_PATH,
    causeway: BRIDGE_PATH,
  },
};

/** The two places where the cape resident crowd wakes up. */
export const CAPE_ACTIVATION = [
  { x: 790, z: -1085, radius: 165 },
  { x: 1490, z: -1300, radius: 165 },
];

/** Cape public-space loops; roads appends these to the shared sidewalk list. */
export const CAPE_WALK_LOOPS = [
  { x: 790, z: -1085, radius: 10, district: 'cape' },
  { x: 790, z: -1140, radius: 5.5, district: 'cape' },
  // Shoulder pocket on the open switchback, where the climb opens over the bay.
  { x: 756, z: -988, radius: 2.5, district: 'cape' },
  { x: 850, z: -950, radius: 7, district: 'cape' },
  { x: 1490, z: -1300, radius: 8, district: 'island' },
];

/** Pure predicate shared by the ped lifecycle; no main-loop geometry remains. */
export function isCapeActive(x, z) {
  for (const spot of CAPE_ACTIVATION) {
    if (Math.hypot(x - spot.x, z - spot.z) < spot.radius) return true;
  }
  return false;
}

/**
 * Assemble the complete cape cycle beside the descriptor that owns it.
 * Roads, radar and the renderer all read the same `paths`; this function is
 * the only place that knows the chain order, both dead-end turnarounds and the
 * one-way wiring that closes the cycle. It returns plain lanes created by the
 * shared factory, so RoadGraph only has to append them.
 */
export function assembleCapeRoute(startId = 0) {
  const lanes = [];
  const parts = {};
  for (const g of CAPE_ROAD.groups) {
    const segs = stationize(CAPE_ROAD.paths[g.path].points, g.station);
    const make = (s, dir) => {
      const lane = createLane({
        id: startId + lanes.length,
        axis: 'cape',
        dir,
        offset: 0,
        district: g.district,
        cape: true,
        speedLimit: g.speedLimit,
        ax: dir === 1 ? s.a.x + s.rx * g.offset : s.b.x - s.rx * g.offset,
        az: dir === 1 ? s.a.z + s.rz * g.offset : s.b.z - s.rz * g.offset,
        bx: dir === 1 ? s.b.x + s.rx * g.offset : s.a.x - s.rx * g.offset,
        bz: dir === 1 ? s.b.z + s.rz * g.offset : s.a.z - s.rz * g.offset,
      });
      lane.planY = dir === 1 ? s.a.y : s.b.y;
      lane.planYEnd = dir === 1 ? s.b.y : s.a.y;
      lanes.push(lane);
      return lane;
    };
    const fwd = segs.map((s) => make(s, 1));
    const ret = segs.slice().reverse().map((s) => make(s, -1));
    parts[g.key] = { fwd, ret };
  }

  const fwdAll = [...parts.head.fwd, ...parts.bridge.fwd, ...parts.island.fwd];
  const retAll = [...parts.island.ret, ...parts.bridge.ret, ...parts.head.ret];
  const islandEnd = fwdAll[fwdAll.length - 1];
  const islandBack = retAll[0];
  const bottomEnd = retAll[retAll.length - 1];
  const bottomStart = fwdAll[0];

  const turnIsland = createLane({
    id: startId + lanes.length,
    axis: 'cape',
    dir: 1,
    district: 'island',
    cape: true,
    turn: true,
    speedLimit: CAPE_ROAD.turnSpeed,
    ax: islandEnd.bx,
    az: islandEnd.bz,
    bx: islandBack.ax,
    bz: islandBack.az,
  });
  const turnBottom = createLane({
    id: startId + lanes.length + 1,
    axis: 'cape',
    dir: 1,
    district: 'cape',
    cape: true,
    turn: true,
    speedLimit: CAPE_ROAD.turnSpeed,
    ax: bottomEnd.bx,
    az: bottomEnd.bz,
    bx: bottomStart.ax,
    bz: bottomStart.az,
  });
  lanes.push(turnIsland, turnBottom);

  const route = [...fwdAll, turnIsland, ...retAll, turnBottom];
  for (let i = 0; i < route.length; i++) route[i].next = [route[(i + 1) % route.length].id];
  return { lanes, route };
}
