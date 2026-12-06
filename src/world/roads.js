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
import { HEADLAND_ROAD, ISLAND_ROAD, CAUSEWAY } from './headland.js';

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

class Lane {
  constructor(axis, dir, offset, a, b, index) {
    this.id = index;
    this.axis = axis;
    this.dir = dir;
    this.offset = offset;
    this.from = a;
    this.to = b;
    this.length = axis === 'x' ? Math.abs(b.x - a.x) : Math.abs(b.z - a.z);
    this.speedLimit = dir === 1 && axis === 'x' ? 13.4 : 11.2; // ~48 / 40 km/h
    this.next = [];
    if (axis === 'x') {
      this.ax = a.x;
      this.az = a.z + offset;
      this.bx = b.x;
      this.bz = b.z + offset;
    } else {
      this.ax = a.x + offset;
      this.az = a.z;
      this.bx = b.x + offset;
      this.bz = b.z;
    }
    this.heading = Math.atan2(this.bx - this.ax, this.bz - this.az);
  }
}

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
              const lane = new Lane(axis, dir, off, from, to, this.lanes.length);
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

    // The cape's lookout and villa pads are the new land's public space; give
    // them walk loops so pedestrians use the same path/ground logic as the
    // city instead of leaving the headland as empty scenery. Points stay
    // inside the flattened pad radius, so walkers never climb a cut face.
    for (const [cx, cz, r, district] of [
      [790, -1085, 10, 'cape'],
      // A short shoulder loop on the lookout bend: residents wait at the edge
      // of the asphalt while traffic climbs past, instead of living only on
      // the detached villa pads.
      [790, -1140, 5.5, 'cape'],
      [850, -950, 7, 'cape'],
      [1490, -1300, 8, 'island'],
    ]) {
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
    const groups = [
      { key: 'head', road: HEADLAND_ROAD, district: 'cape', offset: 2.15, limit: 8.8 },
      { key: 'bridge', road: CAUSEWAY, district: 'causeway', offset: 2.35, limit: 10.2 },
      { key: 'island', road: ISLAND_ROAD, district: 'island', offset: 1.95, limit: 7.6 },
    ];

    const makeLane = (ax, az, bx, bz, district, limit, dir) => {
      const length = Math.hypot(bx - ax, bz - az);
      const lane = {
        id: this.lanes.length,
        axis: 'cape',
        dir,
        offset: 0,
        district,
        cape: true,
        length,
        speedLimit: limit,
        ax,
        az,
        bx,
        bz,
        heading: Math.atan2(bx - ax, bz - az),
        next: [],
        fromNode: null,
        toNode: null,
      };
      this.lanes.push(lane);
      return lane;
    };

    const build = (g) => {
      const pts = g.road.points;
      const segs = [];
      let i = 0;
      while (i < pts.length - 1) {
        // 7.5 m stations follow the switchbacks without cutting the hairpins;
        // at 8.8 m/s a station is under a second, so the existing lookahead
        // steering still works on the short segments.
        let j = i + 1;
        while (j < pts.length - 1 && Math.hypot(pts[j].x - pts[i].x, pts[j].z - pts[i].z) < 7.5) j++;
        const a = pts[i];
        const b = pts[j];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const len = Math.hypot(dx, dz);
        if (len > 1.2) segs.push({ a, b, rx: -dz / len, rz: dx / len, len });
        i = j;
      }
      const fwd = segs.map((s) => makeLane(
        s.a.x + s.rx * g.offset, s.a.z + s.rz * g.offset,
        s.b.x + s.rx * g.offset, s.b.z + s.rz * g.offset,
        g.district, g.limit, 1,
      ));
      const ret = segs.slice().reverse().map((s) => makeLane(
        s.b.x - s.rx * g.offset, s.b.z - s.rz * g.offset,
        s.a.x - s.rx * g.offset, s.a.z - s.rz * g.offset,
        g.district, g.limit, -1,
      ));
      return { fwd, ret };
    };

    const parts = Object.fromEntries(groups.map((g) => [g.key, build(g)]));
    const head = parts.head;
    const bridge = parts.bridge;
    const island = parts.island;
    const fwdAll = [...head.fwd, ...bridge.fwd, ...island.fwd];
    const retAll = [...island.ret, ...bridge.ret, ...head.ret];

    // Dead ends need a physical turnaround; without it a car reaching the
    // island or the city edge resets to t=0 and teleports. These short, slow
    // connectors are still ordinary lanes, so they are culled and spawned the
    // same way as every other station.
    const islandEnd = fwdAll[fwdAll.length - 1];
    const islandBack = retAll[0];
    const bottomEnd = retAll[retAll.length - 1];
    const bottomStart = fwdAll[0];
    const turnIsland = makeLane(
      islandEnd.bx, islandEnd.bz, islandBack.ax, islandBack.az,
      'island', 4.0, 1,
    );
    const turnBottom = makeLane(
      bottomEnd.bx, bottomEnd.bz, bottomStart.ax, bottomStart.az,
      'cape', 4.0, 1,
    );
    // These are transitions, not places a car should pop into existence.
    turnIsland.turn = true;
    turnBottom.turn = true;

    const route = [...fwdAll, turnIsland, ...retAll, turnBottom];
    for (let i = 0; i < route.length; i++) {
      route[i].next = [route[(i + 1) % route.length].id];
    }
    this.capeLanes = route.length;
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
