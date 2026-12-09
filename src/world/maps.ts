import * as THREE from 'three';
import type { BoxDef, MapDef, MatKind } from '../core/types';
import { ARENA_BOT_BOUNDS, ARENA_BOT_SPAWN, ARENA_PLAYER_SPAWN, arenaLayout, buildArena } from './arena';
import { addBox, flushBevelBatches, newContext } from './map';

/**
 * The duel map registry.
 *
 * RIVALS opens every casual match with a map vote over a handful of real maps.
 * Arena is the default mirrored box; the three additions below are fan-built
 * recreations of the other classic RIVALS layouts:
 *
 *  - CROSSROADS: the 2006 Roblox intersection. Grass, a grey road cross, four
 *    brick buildings, parked cars and trees. Fast and open with strong cover.
 *  - DOCKS: a concrete quay in open water, four warehouses, containers, a
 *    loading dock and a harbour crane. Tight lanes and roof-height sightlines.
 *  - BRIDGE: a mirrored road bridge over a river, steel trusses, a central
 *    gantry and land at both ends. Long sightlines down the deck, cover at the
 *    centre.
 *
 * Each spec keeps its `layout` BoxDefs so the map-vote screen can draw a real
 * top-down picture of the map instead of stock art. `buildDuelMaps()` is the
 * only builder: collision and render meshes come from the same layout list.
 */

export interface DuelMap {
  id: string;
  name: string;
  tagline: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  accent: string;
  /** Pure layout, also used to render the vote-card picture. */
  layout: BoxDef[];
  spawn: [number, number, number];
  spawnYaw: number;
  opponentSpawn: [number, number, number];
  opponentYaw: number;
  botBounds: { min: [number, number, number]; max: [number, number, number] };
  map: MapDef;
}

type Vec3 = [number, number, number];
type Bounds = { min: Vec3; max: Vec3 };

export interface MapSpec {
  id: string;
  name: string;
  tagline: string;
  difficulty: DuelMap['difficulty'];
  accent: string;
  layout: BoxDef[];
  spawn: Vec3;
  spawnYaw: number;
  opponentSpawn: Vec3;
  opponentYaw: number;
  botSpawns: Vec3[];
  botBounds: Bounds;
  /** Extra scenery that is not collision (distant hills, ships, skyline). */
  decor?: (group: THREE.Group) => void;
}

/* -------------------------------------------------------------------------- */
/* Small layout helpers                                                       */
/* -------------------------------------------------------------------------- */

const box = (
  out: BoxDef[],
  pos: Vec3,
  size: Vec3,
  mat: MatKind,
  opts: Partial<BoxDef> = {},
): void => {
  out.push({ pos, size, mat, bevel: false, ...opts });
};

/** A solid block standing on `y0`. */
const block = (
  out: BoxDef[],
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  mat: MatKind,
  y0 = 0,
  opts: Partial<BoxDef> = {},
): void => {
  box(out, [x, y0 + h / 2, z], [w, h, d], mat, opts);
};

/**
 * Invisible map boundary, floor to `top`. The extra maps are open-air, so the
 * visible edge is a hedge, parapet, rail or river bank and this is what really
 * keeps every jump inside the play space.
 */
function seal(out: BoxDef[], halfX: number, halfZ: number, top = 9): void {
  const t = 1;
  box(out, [0, top / 2, -halfZ - t / 2], [halfX * 2 + t * 2, top, t], 'stone', { render: false });
  box(out, [0, top / 2, halfZ + t / 2], [halfX * 2 + t * 2, top, t], 'stone', { render: false });
  box(out, [-halfX - t / 2, top / 2, 0], [t, top, halfZ * 2], 'stone', { render: false });
  box(out, [halfX + t / 2, top / 2, 0], [t, top, halfZ * 2], 'stone', { render: false });
  // Ceiling: keeps a runaway theatre / debug camera from seeing the void.
  box(out, [0, top + 0.2, 0], [halfX * 2 + t * 2, 0.4, halfZ * 2 + t * 2], 'stone', { render: false });
}

/** A flat, non-colliding decal strip on the ground (road paint, kerbs). */
function decal(
  out: BoxDef[],
  x: number,
  z: number,
  w: number,
  d: number,
  mat: MatKind,
  y = 0.035,
): void {
  box(out, [x, y, z], [w, 0.03, d], mat, { collide: false });
}

/**
 * Open-ground building: four walls with a doorway on `door` side, a solid
 * floor and a roof. Doors are wide enough for two players and every room is
 * one open space, so it is cover rather than a maze.
 */
function building(
  out: BoxDef[],
  cx: number,
  cz: number,
  w: number,
  d: number,
  h: number,
  wallMat: MatKind,
  door: 'north' | 'south' | 'east' | 'west',
  roofMat: MatKind = 'roof',
): void {
  const t = 0.32;
  const doorW = 2.6;
  // Floor and roof.
  box(out, [cx, -0.5, cz], [w, 1, d], 'stone');
  box(out, [cx, h + 0.15, cz], [w + 0.3, 0.3, d + 0.3], roofMat);
  // Parapet on the roof (0.6 m, climbable with a jump from a crate).
  const ph = 0.55;
  block(out, cx, cz - d / 2 + t / 2, w, t, ph, wallMat, h + 0.3, { collide: false });
  block(out, cx, cz + d / 2 - t / 2, w, t, ph, wallMat, h + 0.3, { collide: false });
  block(out, cx - w / 2 + t / 2, cz, t, d, ph, wallMat, h + 0.3, { collide: false });
  block(out, cx + w / 2 - t / 2, cz, t, d, ph, wallMat, h + 0.3, { collide: false });
  // Side walls (full depth).
  block(out, cx - w / 2 + t / 2, cz, t, d, h, wallMat);
  block(out, cx + w / 2 - t / 2, cz, t, d, h, wallMat);
  // Front/back walls with the doorway split into two piers.
  for (const sz of [-1, 1]) {
    const side = sz > 0 ? 'south' : 'north';
    if (side === door) {
      const pier = Math.max(0.4, (w - doorW) / 2);
      block(out, cx - w / 2 + pier / 2, cz + sz * (d / 2 - t / 2), pier, t, h, wallMat);
      block(out, cx + w / 2 - pier / 2, cz + sz * (d / 2 - t / 2), pier, t, h, wallMat);
      // Door header, so the opening reads as a doorway rather than a notch.
      block(out, cx, cz + sz * (d / 2 - t / 2), doorW + 0.2, t, 0.7, wallMat, h - 0.7);
    } else {
      block(out, cx, cz + sz * (d / 2 - t / 2), w, t, h, wallMat);
    }
  }
  // Window bands on the two end walls: glass, no collision.
  const winY = Math.min(2.6, h - 1.2);
  for (const sx of [-1, 1]) {
    block(out, cx + sx * (w / 2 - t / 2), cz, t + 0.04, Math.min(d - 1.4, 5.4), 1.1, 'glass', winY, {
      collide: false,
    });
    block(out, cx + sx * (w / 2 - t / 2), cz, t + 0.1, 0.22, 1.3, 'trim', winY - 0.1, {
      collide: false,
    });
  }
}

/** A blocky tree: collision trunk, non-colliding canopy for the read. */
function tree(out: BoxDef[], x: number, z: number, s = 1): void {
  block(out, x, z, 0.45 * s, 0.45 * s, 3.1 * s, 'brick');
  block(out, x, z, 2.5 * s, 2.5 * s, 1.5 * s, 'grass', 3.0 * s, { collide: false });
  block(out, x, z, 1.5 * s, 1.5 * s, 1.1 * s, 'grass', 4.4 * s, { collide: false, rot: [0, 0.6, 0] });
}

/** A parked car: coloured body, dark glass cabin, four dark wheels. */
function car(out: BoxDef[], x: number, z: number, rot: number, bodyMat: MatKind): void {
  box(out, [x, 0.62, z], [4.1, 0.85, 1.9], bodyMat, { rot: [0, rot, 0] });
  box(out, [x, 1.35, z], [2.1, 0.62, 1.66], 'glass', { rot: [0, rot, 0], collide: false });
  box(out, [x, 0.36, z], [4.0, 0.34, 1.8], 'arenaDark', { rot: [0, rot, 0] });
  for (const [dx, dz] of [
    [-1.2, -0.86],
    [1.2, -0.86],
    [-1.2, 0.86],
    [1.2, 0.86],
  ] as Array<[number, number]>) {
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    box(out, [x + dx * c + dz * s, 0.36, z - dx * s + dz * c], [0.72, 0.68, 0.2], 'arenaDark', {
      collide: false,
      rot: [0, rot, 0],
    });
  }
}

/* -------------------------------------------------------------------------- */
/* CROSSROADS                                                                 */
/* -------------------------------------------------------------------------- */

const CROSS_HALF = 22;

export function crossroadsLayout(): BoxDef[] {
  const out: BoxDef[] = [];
  seal(out, CROSS_HALF, CROSS_HALF);

  // Grass baseplate with a stone rim, then the asphalt cross.
  box(out, [0, -0.5, 0], [CROSS_HALF * 2, 1, CROSS_HALF * 2], 'grass');
  box(out, [0, 0.01, 0], [CROSS_HALF * 2, 0.03, 14], 'asphalt', { collide: false });
  box(out, [0, 0.012, 0], [14, 0.03, CROSS_HALF * 2], 'asphalt', { collide: false });
  // Kerbs and lane paint.
  for (const s of [-1, 1]) {
    box(out, [0, 0.05, s * 7.25], [CROSS_HALF * 2, 0.1, 0.5], 'stone', { collide: false });
    box(out, [s * 7.25, 0.05, 0], [0.5, 0.1, CROSS_HALF * 2], 'stone', { collide: false });
    decal(out, 0, s * 17.5, 0.2, 7.6, 'accent', 0.04);
    decal(out, s * 17.5, 0, 7.6, 0.2, 'accent', 0.04);
  }
  for (let i = -4; i <= 4; i++) {
    decal(out, i * 4.8, 0, 2.4, 0.16, 'trim', 0.045);
    decal(out, 0, i * 4.8, 0.16, 2.4, 'trim', 0.045);
  }
  // Zebra crossings at the intersection.
  for (const s of [-1, 1]) {
    for (let i = -3; i <= 3; i++) {
      decal(out, i * 1.5, s * 8.9, 0.7, 2.6, 'trim', 0.045);
      decal(out, s * 8.9, i * 1.5, 2.6, 0.7, 'trim', 0.045);
    }
  }

  // Central plaza: a low planter with a tree, and a stone bench ring.
  block(out, 0, 0, 7.2, 7.2, 0.42, 'stone');
  block(out, 0, 0, 5.4, 5.4, 0.5, 'grass', 0.42, { collide: false });
  tree(out, 0, 0, 1.25);
  for (const s of [-1, 1]) {
    block(out, s * 3.05, 0, 0.55, 4.4, 0.9, 'stone');
    block(out, 0, s * 3.05, 4.4, 0.55, 0.9, 'stone');
  }

  // Four corner buildings. Brick on the north side, stone on the south, so the
  // two spawn views do not look identical even though the routes are.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * 13.1;
      const cz = sz * 13.1;
      building(
        out,
        cx,
        cz,
        10,
        8.6,
        6.1,
        sz > 0 ? 'brick' : 'stone',
        sz > 0 ? 'south' : 'north',
        'roof',
      );
      // Awning over the door: a coloured slab and two posts.
      block(out, cx, cz - sz * 4.6, 5.0, 1.8, 0.3, 'roof', 3.1, { collide: false });
      for (const ox of [-2.2, 2.2]) {
        block(out, cx + ox, cz - sz * 5.3, 0.2, 0.2, 3.0, 'metal');
      }
      // Planter beside each building.
      block(out, cx + sx * 4.2, cz - sz * 6.2, 2.6, 1.4, 0.7, 'stone');
      block(out, cx + sx * 4.2, cz - sz * 6.2, 2.2, 1.0, 0.3, 'grass', 0.7, { collide: false });
      tree(out, cx + sx * 4.2, cz - sz * 6.2, 0.72);
    }
  }

  // Parked cars: cover on the road, never blocking the crossing.
  car(out, 0, 5.4, 0, 'red');
  car(out, -5.6, 0, Math.PI / 2, 'metal');
  car(out, 5.4, -8.6, 0, 'accent');
  car(out, -13.4, 9.2, 0.18, 'arenaDark');

  // Street trees on the grass verges.
  for (const [tx, tz] of [
    [-18.2, -18.2],
    [18.2, -18.2],
    [-18.2, 18.2],
    [18.2, 18.2],
    [-18.2, 4.2],
    [18.2, -4.2],
  ] as Array<[number, number]>) {
    tree(out, tx, tz);
  }

  // Hedge line on the boundary, with a stone cap at the road mouths. It hides
  // the sealed edge without turning the map into a walled garden.
  for (let i = -5; i <= 5; i++) {
    if (Math.abs(i) <= 1) continue;
    block(out, i * 4, -CROSS_HALF + 0.6, 3.6, 1.0, 1.05, 'grass');
    block(out, i * 4, CROSS_HALF - 0.6, 3.6, 1.0, 1.05, 'grass');
    block(out, -CROSS_HALF + 0.6, i * 4, 1.0, 3.6, 1.05, 'grass');
    block(out, CROSS_HALF - 0.6, i * 4, 1.0, 3.6, 1.05, 'grass');
  }
  // Low stone barriers across the four road exits (the "map edge" read).
  for (const s of [-1, 1]) {
    block(out, 0, s * (CROSS_HALF - 0.5), 14.6, 0.9, 0.9, 'stone');
    block(out, s * (CROSS_HALF - 0.5), 0, 0.9, 14.6, 0.9, 'stone');
  }

  // Street lamps at the corners of the intersection.
  for (const [lx, lz] of [
    [-9.6, -9.6],
    [9.6, -9.6],
    [-9.6, 9.6],
    [9.6, 9.6],
  ] as Array<[number, number]>) {
    block(out, lx, lz, 0.24, 0.24, 5.4, 'metal');
    block(out, lx, lz, 1.4, 0.24, 0.24, 'metal', 5.2, { collide: false });
    block(out, lx, lz, 0.5, 0.5, 0.24, 'accent', 5.0, { collide: false });
  }

  return out;
}

/* -------------------------------------------------------------------------- */
/* DOCKS                                                                      */
/* -------------------------------------------------------------------------- */

const DOCK_HALF_X = 21;
const DOCK_HALF_Z = 16;

export function docksLayout(): BoxDef[] {
  const out: BoxDef[] = [];
  seal(out, DOCK_HALF_X, DOCK_HALF_Z);

  // Open water, then the quay slab and its visible stone edge.
  box(out, [0, -2.9, 0], [90, 0.2, 70], 'water', { collide: false });
  box(out, [0, -0.5, 0], [DOCK_HALF_X * 2, 1, DOCK_HALF_Z * 2], 'stone');
  for (const s of [-1, 1]) {
    block(out, 0, s * (DOCK_HALF_Z + 0.35), DOCK_HALF_X * 2 + 0.7, 0.7, 1.6, 'stone', -1.6, {
      collide: false,
    });
    block(out, s * (DOCK_HALF_X + 0.35), 0, 0.7, DOCK_HALF_Z * 2 + 0.7, 1.6, 'stone', -1.6, {
      collide: false,
    });
  }
  // Concrete apron marks and dock lines.
  for (let i = -4; i <= 4; i++) {
    decal(out, 0, i * 3.4, DOCK_HALF_X * 2 - 2, 0.12, 'trim', 0.04);
  }
  decal(out, 0, 0, 0.16, DOCK_HALF_Z * 2 - 2, 'accent', 0.04);

  // Steel parapet around the quay (visible edge + collision). The invisible
  // seal above it closes the rest.
  for (const s of [-1, 1]) {
    block(out, 0, s * (DOCK_HALF_Z - 0.2), DOCK_HALF_X * 2 - 0.4, 0.32, 1.0, 'metal');
    block(out, s * (DOCK_HALF_X - 0.2), 0, 0.32, DOCK_HALF_Z * 2 - 0.4, 1.0, 'metal');
  }
  // Bollards.
  for (let i = -4; i <= 4; i++) {
    for (const s of [-1, 1]) {
      block(out, i * 4.6, s * (DOCK_HALF_Z - 0.85), 0.5, 0.5, 0.55, 'arenaDark');
    }
  }

  // Four warehouses in the corners, doors facing the yard.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * 13.2;
      const cz = sz * 9.8;
      building(
        out,
        cx,
        cz,
        10.4,
        7.6,
        5.6,
        sx > 0 ? 'brick' : 'stone',
        sz > 0 ? 'south' : 'north',
        'roof',
      );
      // Rooftop vent + a small stair stack you can climb to the parapet.
      block(out, cx - sx * 2.4, cz + sz * 1.4, 1.4, 1.4, 1.2, 'metal', 5.9);
      block(out, cx + sx * 2.6, cz - sz * 2.2, 2.0, 1.2, 0.55, 'arenaDark', 0.0);
    }
  }

  // West loading dock: a 1.2 m platform with a two-step approach at each end.
  // It sits in the gap between the west warehouses so nothing clips.
  block(out, -17.4, 0, 6.0, 8.0, 1.2, 'stone');
  for (const s of [-1, 1]) {
    // Three 0.4 m steps: every rise is inside the controller's step height.
    block(out, -17.4, s * 4.5, 5.4, 0.5, 0.4, 'stone');
    block(out, -17.4, s * 5.0, 5.4, 0.5, 0.8, 'stone');
    block(out, -17.4, s * 5.5, 5.4, 0.5, 1.2, 'stone');
  }
  block(out, -17.4, 0, 4.6, 0.3, 0.3, 'trim', 1.2, { collide: false });
  for (const [x, z, m] of [
    [-17.6, 2.2, 'red'],
    [-17.2, -2.2, 'accent'],
  ] as Array<[number, number, MatKind]>) {
    block(out, x, z, 4.8, 4.0, 2.2, m, 1.2);
  }

  // Containers: the main cover in the yard. Two stacks, both climbable from a
  // crate stair so high ground is earned but not a dead end.
  const containers: Array<[number, number, MatKind, number]> = [
    [7.6, 5.4, 'red', 0],
    [7.6, 2.0, 'metal', 0],
    [7.6, 3.7, 'accent', 2.6],
    [-7.2, 6.2, 'accent', 0],
    [-7.2, 2.8, 'metal', 0],
    [-7.2, 4.5, 'red', 2.6],
    // The south pair frames a 5 m spawn lane. At their old x positions they
    // left a 0.8 m slot directly in front of the spawn, which read as a wall
    // with a mouse hole and was the worst choke on the map.
    [5.8, -6.4, 'metal', 0],
    [-5.6, -6.6, 'red', 0],
    [12.0, 0.6, 'arenaDark', 0],
  ];
  for (const [x, z, m, y] of containers) {
    block(out, x, z, 6.2, 2.6, 2.5, m, y);
    block(out, x, z, 6.3, 0.2, 0.14, 'trim', y + 2.48, { collide: false });
  }
  // Crate stairs beside each stack.
  for (const s of [-1, 1]) {
    block(out, s * 4.9, 6.8, 1.5, 1.5, 0.7, 'arenaDark');
    block(out, s * 4.9, 7.8, 1.5, 1.5, 1.35, 'arenaDark');
  }

  // Harbour crane: tower, boom, cable and hook. It stands in the open gap
  // between the east warehouses, so the tower never clips a roof.
  block(out, 17.5, 0, 2.4, 2.4, 1.0, 'stone');
  block(out, 17.5, 0, 1.1, 1.1, 14.0, 'metal');
  box(out, [12.1, 14.2, 0], [11.0, 0.55, 0.9], 'metal', { collide: false });
  box(out, [7.9, 14.2, 0], [1.6, 1.2, 1.8], 'arenaDark', { collide: false });
  box(out, [7.9, 9.6, 0], [0.08, 8.6, 0.08], 'metal', { collide: false });
  block(out, 7.9, 0, 0.7, 0.7, 0.7, 'metal', 5.0, { collide: false });

  // Spawn markings on the two apron ends.
  for (const sz of [-1, 1]) {
    box(out, [0, 0.045, sz * 13.1], [7.0, 0.03, 3.4], 'accent', { collide: false });
    box(out, [0, 0.047, sz * 13.1], [4.6, 0.02, 0.14], 'arenaDark', { collide: false });
  }

  return out;
}

/* -------------------------------------------------------------------------- */
/* BRIDGE                                                                     */
/* -------------------------------------------------------------------------- */

const BRIDGE_HALF_X = 10.5;
const BRIDGE_HALF_Z = 24;

export function bridgeLayout(): BoxDef[] {
  const out: BoxDef[] = [];
  seal(out, BRIDGE_HALF_X + 2.0, BRIDGE_HALF_Z + 1.5);

  // River far below, then the deck, sidewalks and land at each end.
  box(out, [0, -6.2, 0], [90, 0.2, 80], 'water', { collide: false });
  box(out, [0, -0.5, 0], [BRIDGE_HALF_X * 2, 1, 34], 'asphalt');
  for (const s of [-1, 1]) {
    box(out, [0, -0.5, s * 21], [26, 1, 8], 'stone');
    box(out, [0, 0.01, s * 21], [26, 0.03, 7.6], 'grass', { collide: false });
    // Land checkpoint walls, so the ends read as a road, not a floating slab.
    block(out, 0, s * 17.4, 21, 0.5, 0.6, 'stone');
  }
  for (const s of [-1, 1]) {
    block(out, s * 8.9, 0, 2.6, 34, 0.18, 'stone');
    // Sidewalks get a kerb.
    block(out, s * 7.55, 0, 0.18, 34, 0.28, 'stone');
  }
  // Centre line and lane dashes.
  for (let i = -7; i <= 7; i++) {
    decal(out, 0, i * 2.2, 0.18, 1.1, 'accent', 0.04);
    decal(out, -4.2, i * 2.2 + 1.1, 0.14, 1.0, 'trim', 0.04);
    decal(out, 4.2, i * 2.2 + 1.1, 0.14, 1.0, 'trim', 0.04);
  }

  // Steel parapet along both deck edges: solid rail + posts, sealed above.
  for (const s of [-1, 1]) {
    block(out, s * 10.15, 0, 0.35, 34, 1.15, 'metal');
    for (let i = -7; i <= 7; i++) {
      block(out, s * 10.15, i * 2.4, 0.55, 0.55, 1.45, 'arenaDark');
    }
    // Land rails.
    block(out, s * 10.15, 21, 0.35, 7.6, 1.15, 'metal');
  }

  // Two portal towers with cables, the bridge's landmark.
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) {
      block(out, sx * 7.2, sz * 11, 1.0, 1.0, 8.6, 'metal');
      block(out, sx * 7.2, sz * 11, 1.8, 1.8, 1.0, 'stone');
    }
    box(out, [0, 8.8, sz * 11], [15.4, 1.2, 1.2], 'metal');
    block(out, 0, sz * 11, 3.4, 1.2, 0.9, 'arenaDark', 7.9, { collide: false });
    for (const sx of [-1, 1]) {
      for (const dir of [-1, 1]) {
        // Cables: thin bars from the tower top down to the deck edge.
        const z0 = sz * 11;
        const z1 = sz * (11 + dir * 5.6);
        const dz = z1 - z0;
        const dy = -7.0;
        const len = Math.hypot(dz, dy);
        const ang = Math.atan2(dy, Math.abs(dz)) * (dz > 0 ? 1 : -1);
        box(out, [sx * 9.55, 5.3, (z0 + z1) / 2], [0.1, 0.1, len], 'arenaDark', {
          rot: [ang, 0, 0],
          collide: false,
        });
      }
    }
  }

  // Central gantry: two columns, a crossbeam, a raised toll island and a booth.
  for (const sx of [-1, 1]) {
    block(out, sx * 5.1, 0, 0.9, 0.9, 7.4, 'metal');
    block(out, sx * 5.1, 0, 1.8, 1.8, 0.7, 'stone');
  }
  box(out, [0, 7.6, 0], [11.4, 1.1, 1.1], 'metal');
  block(out, 0, 0, 1.8, 1.0, 0.8, 'accent', 7.1, { collide: false });
  block(out, 0, 0, 7.6, 5.2, 0.32, 'stone');
  block(out, 0, 0, 6.8, 4.4, 0.08, 'trim', 0.32, { collide: false });
  building(out, 0, 0, 3.2, 2.8, 2.7, 'stone', 'east', 'roof');
  // The booth walls are double-built by `building`; keep the island low so it
  // reads as a toll booth rather than a second tower.
  for (const s of [-1, 1]) {
    block(out, s * 4.3, 0, 1.4, 1.4, 1.1, 'arenaDark');
  }
  // Cover crates on the approaches.
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) {
      block(out, sx * 4.5, sz * 7.4, 1.6, 1.6, 1.2, 'arenaDark');
    }
    block(out, 0, sz * 15.2, 2.0, 1.4, 1.1, 'arenaDark');
  }

  // Spawn pads on the land at both ends.
  for (const sz of [-1, 1]) {
    block(out, 0, sz * 21.6, 7.0, 3.2, 0.28, 'stone');
    decal(out, 0, sz * 21.6, 5.4, 0.16, 'accent', 0.34);
    decal(out, 0, sz * 21.6, 0.16, 2.4, 'accent', 0.34);
  }

  return out;
}

/* -------------------------------------------------------------------------- */
/* Builders                                                                   */
/* -------------------------------------------------------------------------- */

function buildExtra(scene: THREE.Scene, spec: MapSpec): DuelMap {
  const group = new THREE.Group();
  group.name = spec.name;
  scene.add(group);
  const ctx = newContext(group);
  for (const def of spec.layout) addBox(ctx, def);
  flushBevelBatches(ctx);
  spec.decor?.(group);

  const map: MapDef = {
    name: spec.name,
    spawn: [...spec.spawn],
    boxes: ctx.boxes,
    dummySpots: ctx.dummySpots,
    botSpawns: spec.botSpawns,
    group,
  };
  return {
    id: spec.id,
    name: spec.name,
    tagline: spec.tagline,
    difficulty: spec.difficulty,
    accent: spec.accent,
    layout: spec.layout,
    spawn: spec.spawn,
    spawnYaw: spec.spawnYaw,
    opponentSpawn: spec.opponentSpawn,
    opponentYaw: spec.opponentYaw,
    botBounds: spec.botBounds,
    map,
  };
}

/** Distant, non-colliding scenery. Kept cheap: a handful of big boxes. */
function addDistant(
  group: THREE.Group,
  boxes: Array<{ pos: Vec3; size: Vec3; color: number }>,
): void {
  for (const b of boxes) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(b.size[0], b.size[1], b.size[2]),
      new THREE.MeshLambertMaterial({ color: b.color, fog: false }),
    );
    mesh.position.set(b.pos[0], b.pos[1], b.pos[2]);
    group.add(mesh);
  }
}

export function buildDuelMaps(scene: THREE.Scene): DuelMap[] {
  // Arena is built by its own module (bevel modules + paver floor); wrap it in
  // the same metadata shape the vote screen and duel flow use.
  const arenaMap = buildArena(scene);
  const arena: DuelMap = {
    id: 'arena',
    name: 'Arena',
    tagline: 'Clean, mirrored and open. The default duel box.',
    difficulty: 'Easy',
    accent: '#ffc531',
    layout: arenaLayout(),
    spawn: [...ARENA_PLAYER_SPAWN],
    spawnYaw: Math.PI,
    opponentSpawn: [...ARENA_BOT_SPAWN],
    opponentYaw: 0,
    botBounds: ARENA_BOT_BOUNDS,
    map: arenaMap,
  };
  return [arena, ...EXTRA_MAP_SPECS.map((spec) => buildExtra(scene, spec))];
}

export const CROSSROADS_SPEC: MapSpec = {
    id: 'crossroads',
    name: 'Crossroads',
    tagline: 'Classic Roblox intersection. Cars, brick and open roads.',
    difficulty: 'Easy',
    accent: '#7fd06a',
    layout: crossroadsLayout(),
    spawn: [0, 0.02, -18.6],
    spawnYaw: Math.PI,
    opponentSpawn: [0, 0.02, 18.6],
    opponentYaw: 0,
    botSpawns: [
      [0, 0, 12.4],
      [0, 0, -12.4],
      [-4.4, 0, 3.6],
      [4.4, 0, -3.6],
      [-11.2, 0, 0],
      [11.2, 0, 0],
      [-4.6, 0, 17.2],
      [4.6, 0, -17.2],
      [-18.0, 0, 8.0],
      [18.0, 0, -8.0],
    ],
    botBounds: { min: [-CROSS_HALF + 1, 0, -CROSS_HALF + 1], max: [CROSS_HALF - 1, 9, CROSS_HALF - 1] },
    decor: (group) => {
      addDistant(group, [
        { pos: [-46, 3, -34], size: [30, 6, 18], color: 0x4f7a42 },
        { pos: [48, 2, 30], size: [26, 4, 22], color: 0x557f45 },
        { pos: [40, 8, -44], size: [18, 16, 14], color: 0x8a9099 },
        { pos: [-40, 6, 42], size: [16, 12, 16], color: 0x9c5246 },
      ]);
    },
};

export const DOCKS_SPEC: MapSpec = {
    id: 'docks',
    name: 'Docks',
    tagline: 'Concrete quay, four warehouses and container cover.',
    difficulty: 'Medium',
    accent: '#54c8e8',
    layout: docksLayout(),
    spawn: [0, 0.02, -13.6],
    spawnYaw: Math.PI,
    opponentSpawn: [0, 0.02, 13.6],
    opponentYaw: 0,
    botSpawns: [
      [0, 0, 9.0],
      [0, 0, -9.0],
      [-1.2, 0, 0],
      [4.6, 0, -2.0],
      [-11.6, 0, 0],
      [-2.4, 0, 3.8],
      [-4.8, 0, 8.6],
      [3.6, 0, 8.9],
      [-4.6, 0, -9.2],
      [4.8, 0, -9.4],
      [16.2, 0, -4.4],
      [-12.6, 0, 3.6],
    ],
    botBounds: { min: [-DOCK_HALF_X + 1, 0, -DOCK_HALF_Z + 1], max: [DOCK_HALF_X - 1, 9, DOCK_HALF_Z - 1] },
    decor: (group) => {
      addDistant(group, [
        { pos: [-30, -1.2, -22], size: [22, 6, 10], color: 0x3e4753 },
        { pos: [-30, 1.2, -22], size: [18, 4, 8], color: 0x9c5246 },
        { pos: [32, -0.8, 24], size: [26, 8, 12], color: 0x4a5361 },
        { pos: [0, -1.4, -52], size: [70, 4, 20], color: 0x35506a },
      ]);
    },
};

export const BRIDGE_SPEC: MapSpec = {
    id: 'bridge',
    name: 'Bridge',
    tagline: 'Mirrored road bridge over a river. Hold the centre gantry.',
    difficulty: 'Medium',
    accent: '#ff8a5c',
    layout: bridgeLayout(),
    spawn: [0, 0.3, -21.6],
    spawnYaw: Math.PI,
    opponentSpawn: [0, 0.3, 21.6],
    opponentYaw: 0,
    botSpawns: [
      [0, 0, 16.4],
      [0, 0, -16.4],
      [-6.4, 0, 8.6],
      [6.4, 0, -8.6],
      [-5.6, 0, -4.2],
      [5.6, 0, 4.2],
      [0, 0, 5.2],
      [0, 0, -5.2],
      [-3.6, 0, 18.8],
      [3.6, 0, -18.8],
    ],
    botBounds: {
      min: [-BRIDGE_HALF_X + 0.4, 0, -BRIDGE_HALF_Z + 0.4],
      max: [BRIDGE_HALF_X - 0.4, 9, BRIDGE_HALF_Z - 0.4],
    },
    decor: (group) => {
      addDistant(group, [
        { pos: [-36, -2.4, 0], size: [16, 10, 60], color: 0x3c5f78 },
        { pos: [38, -1.6, 0], size: [18, 12, 56], color: 0x335468 },
        { pos: [-30, 4, -40], size: [14, 14, 14], color: 0x46505e },
        { pos: [30, 3, 42], size: [16, 12, 16], color: 0x4b5563 },
      ]);
    },
};

export const EXTRA_MAP_SPECS: readonly MapSpec[] = [CROSSROADS_SPEC, DOCKS_SPEC, BRIDGE_SPEC];
