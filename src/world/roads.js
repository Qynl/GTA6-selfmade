/**
 * Road network + city layout at 1:1 real-world scale.
 *
 * Real-world references used throughout:
 *  - travel lane 3.5 m (11'6"), standard US urban lane
 *  - parallel parking / shoulder 2 m (6'7")
 *  - sidewalk 5 m (16') in the entertainment districts, 3.5 m elsewhere
 *  - curb height 0.15 m (6")
 *  - city block 84 m x 58 m, roadway 18 m  => 102 m x 76 m pitch
 *
 * Coordinate system: +X east, +Z south, +Y up, metres. The city is centred on
 * the origin so world coordinates stay intuitive. Ocean lies east of the city.
 */
import { makeRng, clamp } from '../core/mathx.js';
import { assembleCapeRoute, CAPE_WALK_LOOPS, assertCapeWalkLoops } from './capeRoad.js';
import { CAPE_ROAD, CAPE_LANE_PATHS } from './capeContract.js';
import { createLane } from './lane.js';

export const LANE_CAPE_PATHS = CAPE_LANE_PATHS;

export const CITY = {
  seed: 20261204,
  cols: 17,
  rows: 20,
  blockW: 84,
  blockD: 58,
  roadW: 18,
  laneW: 3.5,
  laneOffsets: [-6.25, -2.75, 2.75, 6.25],
  sidewalkW: 4.5,
  curbH: 0.15,
  beachWidth: 34,
  oceanDepth: 1400,
};

CITY.pitchX = CITY.blockW + CITY.roadW;
CITY.pitchZ = CITY.blockD + CITY.roadW;
CITY.width = CITY.cols * CITY.pitchX + CITY.roadW;
CITY.depth = CITY.rows * CITY.pitchZ + CITY.roadW;
CITY.minX = -CITY.width / 2;
CITY.maxX = CITY.width / 2;
CITY.minZ = -CITY.depth / 2;
CITY.maxZ = CITY.depth / 2;
CITY.beachX = CITY.maxX + CITY.beachWidth;

/** Centre line of road index i (0..cols) on the X axis. */
export const roadX = (i) => CITY.minX + CITY.roadW / 2 + i * CITY.pitchX;
export const roadZ = (j) => CITY.minZ + CITY.roadW / 2 + j * CITY.pitchZ;

/** Block rectangle in world metres (i,j) for i<cols, j<rows. */
export function blockRect(i, j) {
  const x0 = roadX(i) + CITY.roadW / 2;
  const z0 = roadZ(j) + CITY.roadW / 2;
  return { x0, z0, x1: x0 + CITY.blockW, z1: z0 + CITY.blockD, cx: x0 + CITY.blockW / 2, cz: z0 + CITY.blockD / 2 };
}

/* ------------------------------- districts ------------------------------- */

/**
 * District map. Deliberately not a copy of any existing game's map: an original
 * coastal grid, with a neon beachfront east, a glass downtown core, sleepy
 * bungalow suburbs west, docks south and a park belt north.
 */
export function districtAt(i, j) {
  // Keep the districts proportional when the grid grows: the oceanfront stays
  // the eastern three columns, the glass core stays a compact downtown, and
  // the southern rows remain docks and marina. A larger map should feel like
  // more city, not like a stretched copy of the same six blocks.
  const east = CITY.cols - 3;
  const core0 = Math.round(CITY.cols * 0.35);
  const core1 = core0 + 5;
  const south = CITY.rows - 3;
  const marina = CITY.rows - 4;
  const beachJ1 = CITY.rows - 5;

  if (j === 5 && (i === 6 || i === 7)) return 'park';
  if (i === CITY.cols - 5 && j === CITY.rows - 7) return 'park';
  if (i >= east && j >= 3 && j <= beachJ1) return 'beach';
  if (i >= core0 && i <= core1 && j >= 5 && j <= CITY.rows - 6) return 'downtown';
  if (j >= south) return 'industrial';
  if (i <= 3) return 'suburb';
  if (j <= 2) return 'uptown';
  if (j >= marina) return 'marina';
  return 'midtown';
}

const DISTRICT_LABEL = {
  beach: 'Oceanfront',
  downtown: 'Downtown',
  industrial: 'Docks',
  suburb: 'Palmetto Heights',
  uptown: 'Northshore',
  midtown: 'Paradise Center',
  park: 'Botanic Park',
  marina: 'Marina',
  cape: 'Cape Halcyon',
  island: 'Isla Verano',
  causeway: 'Causeway',
};
export const districtLabel = (d) => DISTRICT_LABEL[d] || d;

export function districtAtWorld(x, z) {
  // The second landmass has its own labels; the old grid clamp would file the
  // whole cape under NORTHSHORE because it sits beyond the northern edge.
  if (x > 1080 && x < 1465 && z > -1280 && z < -1200) return 'causeway';
  if (x > 1250 && z < -1000 && z > -1600) return 'island';
  if (z < CITY.minZ - 10 && x > 250) return 'cape';
  const i = clamp(Math.floor((x - CITY.minX) / CITY.pitchX), 0, CITY.cols - 1);
  const j = clamp(Math.floor((z - CITY.minZ) / CITY.pitchZ), 0, CITY.rows - 1);
  return districtAt(i, j);
}

/* ------------------------------- road graph ------------------------------ */

export class RoadGraph {
  constructor() {
    this.rng = makeRng(CITY.seed);
    this.nodes = [];
    this.nodeGrid = [];
    this.lanes = [];
    this.laneGrid = [];
    this.sidewalkLoops = [];
    this.crosswalks = [];
    this.build();
  }

  nodeId(i, j) {
    return j * (CITY.cols + 1) + i;
  }

  build() {
    const { cols, rows } = CITY;
    // intersections
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const node = {
          id: this.nodeId(i, j),
          i,
          j,
          x: roadX(i),
          z: roadZ(j),
          lanesOut: [],
          lanesIn: [],
        };
        this.nodes.push(node);
      }
    }

    const connect = (axis) => {
      const along = axis === 'x' ? cols : rows;
      // Every road, including the boundary rows/columns. The old loop stopped
      // one short, which is why the easternmost Oceanfront boulevard had no
      // lanes at all and its traffic could never exist.
      const across = axis === 'x' ? rows + 1 : cols + 1;
      for (let a = 0; a < across; a++) {
        for (let k = 0; k < along; k++) {
          const n1 = axis === 'x' ? this.nodes[this.nodeId(k, a)] : this.nodes[this.nodeId(a, k)];
          const n2 = axis === 'x' ? this.nodes[this.nodeId(k + 1, a)] : this.nodes[this.nodeId(a, k + 1)];
          for (const dir of [1, -1]) {
            for (const off of [-6.25, -2.75, 2.75, 6.25]) {
              // right-hand traffic: positive travel direction keeps to the
              // positive perpendicular side.
              const wantedSign = axis === 'x' ? Math.sign(off) === dir : Math.sign(off) === -dir;
              if (!wantedSign) continue;
              const from = dir === 1 ? n1 : n2;
              const to = dir === 1 ? n2 : n1;
              const lane = createLane({
                id: this.lanes.length,
                axis,
                dir,
                offset: off,
                from,
                to,
              });
              lane.fromNode = from.id;
              lane.toNode = to.id;
              this.lanes.push(lane);
              from.lanesOut.push(lane.id);
              to.lanesIn.push(lane.id);
            }
          }
        }
      }
    };
    connect('x');
    connect('z');

    // lanes leaving an intersection: straight first, then right, then left.
    for (const node of this.nodes) {
      for (const inId of node.lanesIn) {
        const lane = this.lanes[inId];
        const options = [];
        for (const outId of node.lanesOut) {
          const out = this.lanes[outId];
          if (out.dir === -lane.dir && out.axis === lane.axis) continue; // no U-turn in traffic
          let weight = 0.08;
          if (out.axis === lane.axis && out.dir === lane.dir) weight = 0.62;
          else {
            const cross = lane.axis !== out.axis;
            if (cross) {
              // right turn in right-hand traffic
              const right = (lane.axis === 'x' && lane.dir === 1 && out.dir === 1) ||
                (lane.axis === 'x' && lane.dir === -1 && out.dir === -1) ||
                (lane.axis === 'z' && lane.dir === -1 && out.dir === 1) ||
                (lane.axis === 'z' && lane.dir === 1 && out.dir === -1);
              weight = right ? 0.22 : 0.1;
            }
          }
          options.push({ id: outId, weight });
        }
        if (!options.length) {
          // dead end: allow a U-turn
          for (const outId of node.lanesOut) options.push({ id: outId, weight: 1 });
        }
        const total = options.reduce((s, o) => s + o.weight, 0);
        let r = this.rng() * total;
        let chosen = options[options.length - 1];
        for (const o of options) {
          r -= o.weight;
          if (r <= 0) {
            chosen = o;
            break;
          }
        }
        lane.next = [chosen.id];
      }
    }

    this.buildCapeTraffic();

    // A long promenade loop on the sand side of the Oceanfront boardwalk, so
    // pedestrians and crowds walk the beach instead of only the city blocks.
    this.sidewalkLoops.push({
      i: -1,
      j: -1,
      district: 'beach',
      points: [
        { x: CITY.maxX + 2.4, z: CITY.minZ + 10 },
        { x: CITY.maxX + 7.2, z: CITY.minZ + 10 },
        { x: CITY.maxX + 7.2, z: CITY.maxZ - 10 },
        { x: CITY.maxX + 2.4, z: CITY.maxZ - 10 },
      ],
    });

    // Cape public space belongs to the cape descriptor. This loop only turns
    // its exported pads into the shared sidewalk schema.
    for (const { x: cx, z: cz, radius: r, district } of CAPE_WALK_LOOPS) {
      this.sidewalkLoops.push({
        i: -1,
        j: -1,
        district,
        points: [
          { x: cx - r, z: cz - r },
          { x: cx + r, z: cz - r },
          { x: cx + r, z: cz + r },
          { x: cx - r, z: cz + r },
        ],
      });
    }

    // sidewalk loops: one closed rectangle per block, inset from the curb
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const r = blockRect(i, j);
        const inset = 1.6;
        const x0 = r.x0 + inset;
        const z0 = r.z0 + inset;
        const x1 = r.x1 - inset;
        const z1 = r.z1 - inset;
        this.sidewalkLoops.push({
          i,
          j,
          district: districtAt(i, j),
          points: [
            { x: x0, z: z0 },
            { x: x1, z: z0 },
            { x: x1, z: z1 },
            { x: x0, z: z1 },
          ],
        });
        this.crosswalks.push(
          { x: r.cx, z: r.z0 + 2.6, horizontal: true },
          { x: r.cx, z: r.z1 - 2.6, horizontal: true },
          { x: r.x0 + 2.6, z: r.cz, horizontal: false },
          { x: r.x1 - 2.6, z: r.cz, horizontal: false },
        );
      }
    }
  }

  /**
   * Put the cape's real coast road into the same lane graph as the city.
   *
   * The road is sampled from the height-field centerline into short straight
   * lane stations. Each station keeps the centerline tangent and a right-hand
   * lane offset; two ordered chains give uphill and downhill traffic, joined
   * by slow turnaround stations at the two dead ends. Nothing here knows about
   * rendering or elevation: the shared traffic controller reads the station,
   * the world ground query supplies y, and the vehicle visual samples the
   * slope. That keeps one traffic system, one spawn/cull policy and one set of
   * player collision rules for the whole map.
   */
  buildCapeTraffic() {
    // The descriptor owns chain order, both turnarounds and route wiring. The
    // graph only appends the shared-factory lanes and keeps the runtime route
    // handle its traffic controller and assertion consume.
    const plan = assembleCapeRoute(this.lanes.length);
    this.lanes.push(...plan.lanes);
    this.capeRoute = plan.route;
    this.capeDescriptor = CAPE_ROAD;
    this.capeLanes = plan.route.length;
  }

  /** One runtime contract for the cycle, descriptor identity and walk pads. */
  verifyCapeContract(city) {
    if (!city?.isWalkable || !city?.groundHeightAt) throw new Error('cape contract needs the live city');
    const route = this.assertCapeRoute();
    if (!route.ok) throw new Error('cape route contract failed');
    if (this.capeDescriptor !== CAPE_ROAD) throw new Error('lane graph holds a different cape descriptor');
    if (LANE_CAPE_PATHS !== CAPE_ROAD.paths) throw new Error('lane graph holds different cape paths');
    const walk = assertCapeWalkLoops(city.isWalkable.bind(city), city.groundHeightAt.bind(city));
    return { ok: true, descriptor: CAPE_ROAD, paths: CAPE_ROAD.paths, route, walk };
  }

  /** Verify the cape is one connected cycle with traffic in both directions. */
  assertCapeRoute() {
    const route = this.capeRoute || [];
    const ids = new Set(route.map((lane) => lane.id));
    const forward = route.filter((lane) => lane.dir === 1 && !lane.turn).length;
    const back = route.filter((lane) => lane.dir === -1 && !lane.turn).length;
    let connected = route.length > 0;
    const seen = new Set();
    let cursor = route[0];
    for (let i = 0; i < route.length; i++) {
      if (!cursor || seen.has(cursor.id) || cursor.next.length !== 1 || !ids.has(cursor.next[0])) {
        connected = false;
        break;
      }
      seen.add(cursor.id);
      cursor = this.lanes[cursor.next[0]];
    }
    if (cursor !== route[0]) connected = false;
    return { ok: connected && forward > 0 && back > 0 && seen.size === route.length, lanes: route.length, forward, back, connected };
  }

  lanePoint(laneId, t) {
    const l = this.lanes[laneId];
    return { x: l.ax + (l.bx - l.ax) * t, z: l.az + (l.bz - l.az) * t };
  }

  /** Nearest lane centre to a world position (used for AI spawning). */
  nearestLane(x, z) {
    let best = null;
    let bestD = Infinity;
    for (const l of this.lanes) {
      const dx = l.bx - l.ax;
      const dz = l.bz - l.az;
      const len2 = dx * dx + dz * dz;
      const t = clamp(((x - l.ax) * dx + (z - l.az) * dz) / len2, 0, 1);
      const px = l.ax + dx * t;
      const pz = l.az + dz * t;
      const d = (px - x) ** 2 + (pz - z) ** 2;
      if (d < bestD) {
        bestD = d;
        best = { lane: l, t, x: px, z: pz };
      }
    }
    return best;
  }

  /** Traffic-light phase at an intersection. Axis 'x' or 'z'. */
  signal(nodeId, axis, time) {
    const cycle = 26;
    const t = (time + (nodeId % 7) * 1.7) % cycle;
    const phaseX = t < 11;
    const phaseZ = t >= 13 && t < 24;
    if (axis === 'x') return phaseX ? 'green' : t >= 11 && t < 12.5 ? 'amber' : 'red';
    return phaseZ ? 'green' : t >= 24 && t < 25.5 ? 'amber' : 'red';
  }

  /** True when a world position lies on drivable asphalt. */
  isRoad(x, z) {
    const gx = (x - CITY.minX - CITY.roadW / 2) / CITY.pitchX;
    const gz = (z - CITY.minZ - CITY.roadW / 2) / CITY.pitchZ;
    const rx = Math.abs(gx - Math.round(gx)) * CITY.pitchX;
    const rz = Math.abs(gz - Math.round(gz)) * CITY.pitchZ;
    const insideGrid =
      x > CITY.minX && x < CITY.maxX && z > CITY.minZ && z < CITY.maxZ;
    return insideGrid && (rx < CITY.roadW / 2 + 0.1 || rz < CITY.roadW / 2 + 0.1);
  }

  /** Nearest point on the asphalt grid to an arbitrary position. */
  nearestRoadPoint(x, z) {
    const gx = (x - CITY.minX - CITY.roadW / 2) / CITY.pitchX;
    const gz = (z - CITY.minZ - CITY.roadW / 2) / CITY.pitchZ;
    const ni = Math.round(gx);
    const nj = Math.round(gz);
    const px = CITY.minX + CITY.roadW / 2 + ni * CITY.pitchX;
    const pz = CITY.minZ + CITY.roadW / 2 + nj * CITY.pitchZ;
    const dx = Math.abs(x - px);
    const dz = Math.abs(z - pz);
    if (dx < dz) return { x: px, z };
    return { x, z: pz };
  }

  randomLane(rng = Math.random) {
    return this.lanes[Math.floor(rng() * this.lanes.length)];
  }

  /** Spawn pose on a lane, far enough from the player to be unseen. */
  spawnLane(x, z, minDist = 60, maxDist = 180) {
    for (let attempt = 0; attempt < 60; attempt++) {
      const lane = this.randomLane();
      const t = 0.15 + Math.random() * 0.7;
      const p = this.lanePoint(lane.id, t);
      const d = Math.hypot(p.x - x, p.z - z);
      if (d >= minDist && d <= maxDist) return { x: p.x, z: p.z, heading: lane.heading, lane };
    }
    const lane = this.randomLane();
    const p = this.lanePoint(lane.id, 0.5);
    return { x: p.x, z: p.z, heading: lane.heading, lane };
  }

  /** A pedestrian spawn on a random sidewalk loop. */
  spawnSidewalk(x, z, minDist = 25, maxDist = 120) {
    for (let attempt = 0; attempt < 60; attempt++) {
      const loop = this.sidewalkLoops[Math.floor(Math.random() * this.sidewalkLoops.length)];
      const p = loop.points[Math.floor(Math.random() * 4)];
      const jitterX = p.x + (Math.random() - 0.5) * 6;
      const jitterZ = p.z + (Math.random() - 0.5) * 6;
      const d = Math.hypot(jitterX - x, jitterZ - z);
      if (d >= minDist && d <= maxDist) return { x: jitterX, z: jitterZ, loop };
    }
    const loop = this.sidewalkLoops[0];
    return { x: loop.points[0].x, z: loop.points[0].z, loop };
  }

  /** Clamp a position to the city bounds so nothing falls into the void. */
  clampToCity(x, z) {
    return {
      x: clamp(x, CITY.minX + 2, CITY.beachX),
      z: clamp(z, CITY.minZ + 2, CITY.maxZ - 2),
    };
  }
}

export const graph = new RoadGraph();

/**
 * Player start: on the Oceanfront boardwalk, between the avenue and the sand.
 *
 * The camera faces north up the coast with the two near traffic lanes only a
 * few metres to the left, so cars pass in the opening frame instead of being
 * parked dots up the street. The beach, surf, pier and Ferris wheel fill the
 * right half of the frame.
 */
export const SPAWN = {
  x: CITY.maxX + 3.4,
  z: roadZ(7) + 38, // mid-block, clear of the crosswalk and the surf zone
  heading: Math.PI - 0.12,
};
