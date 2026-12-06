/**
 * Cape Halcyon runtime road descriptor.
 *
 * The build-only planner in `capePath.js` produces one finalized `CAPE_PATHS`
 * object. This module references that exact object in `CAPE_ROAD.paths`, owns
 * the activation/walk-pad data and assembles the runtime lane cycle. There is
 * no raw control-point or grade-building code here, and no second path schema.
 */

import { createLane, stationize } from './lane.js';
import { CAPE_PATHS, CAPE_GROUPS } from './capePath.js';

export const CAPE_ROAD = Object.freeze({
  elevation: {
    clearance: 0.12,
  },
  turnSpeed: 4.0,
  groups: CAPE_GROUPS,
  paths: CAPE_PATHS,
});

/** The same object consumers compare against; exported for runtime contracts. */

/**
 * Open switchback anchor used by the ambient cape convoy. It is scenery, not a
 * capture target: the traffic system seeds ordinary cars on the downhill lanes
 * around this bend when the player first activates the cape, long before the
 * open-switchback shot is reached.
 */
export const CAPE_TRAFFIC_ANCHOR = { x: 790, z: -988 };

/** The one deliberate switchback shoulder pocket, shared by world and peds. */
export const CAPE_POCKET = Object.freeze({ x: 734, z: -984, radius: 2.5 });

/** The two places where the cape resident crowd wakes up. */
export const CAPE_ACTIVATION = [
  { x: 790, z: -1085, radius: 165 },
  { x: 1490, z: -1300, radius: 165 },
];

/** Cape public-space loops; roads appends these to the shared sidewalk list. */
export const CAPE_WALK_LOOPS = [
  { x: 790, z: -1085, radius: 10, district: 'cape' },
  { x: 790, z: -1140, radius: 5.5, district: 'cape' },
  // Deliberate cape content: a tiny shoulder pocket on the open switchback
  // gives the climb pedestrian life rather than scenery-only asphalt.
  { ...CAPE_POCKET, district: 'cape' },
  // The old 850,-950 pad enclosed a villa collider; its corners were walkable
  // but a pedestrian crossing the edge hit the building. The villa keeps its
  // collider and the walkable crowd now uses the lookout and switchback pads.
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
 * Runtime walk contract. Every corner of every cape walk pad must be walkable
 * at the same ground height a pedestrian would stand on.
 */
export function assertCapeWalkLoops(isWalkable, groundHeightAt) {
  const checked = [];
  for (const loop of CAPE_WALK_LOOPS) {
    const r = loop.radius;
    const corners = [
      [loop.x - r, loop.z - r],
      [loop.x + r, loop.z - r],
      [loop.x + r, loop.z + r],
      [loop.x - r, loop.z + r],
    ];
    for (const [x, z] of corners) {
      if (!isWalkable(x, z, 0.05)) {
        throw new Error(`cape walk loop ${loop.x},${loop.z} has non-walkable corner ${x},${z}`);
      }
      const ground = groundHeightAt(x, z);
      if (!Number.isFinite(ground)) throw new Error(`cape walk loop has invalid ground at ${x},${z}`);
      checked.push({ loop, x, z, ground });
    }
  }
  return { ok: true, loops: CAPE_WALK_LOOPS.length, points: checked };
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
