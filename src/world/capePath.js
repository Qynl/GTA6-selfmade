/**
 * Build-only Cape Halcyon road plan.
 *
 * Raw control points, Catmull sampling, terrain smoothing and grade limiting
 * live here. The result is one finalized `CAPE_PATHS` object; the runtime owner
 * (`capeRoad.js`) references it and never keeps a second path representation.
 */

import { headRaw, islandRaw, lerp } from './capeTerrain.js';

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

/** One finalized path object; this exact object is the runtime descriptor. */
export const CAPE_PATHS = Object.freeze({
  head: HEAD_PATH,
  island: ISLAND_PATH,
  causeway: BRIDGE_PATH,
});

/** Lane-group metadata used by the runtime assembler. */
export const CAPE_GROUPS = GROUPS;
