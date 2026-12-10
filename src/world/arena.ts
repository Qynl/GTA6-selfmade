import * as THREE from 'three';
import type { BoxDef, MapDef, MatKind } from '../core/types';
import { getTexture } from '../render/textures';
import { addBox, newContext } from './map';

/**
 * ARENA — the published clean white grid box.
 *
 * The RIVALS Arena page describes a clean grid design with angled blocks and
 * cover. Its published top-down layout and side view show one flat, open box:
 * white gridded floor and walls, open sky, and thirteen cover structures
 * arranged with 180-degree symmetry around a central square tower with a
 * doorway. That is what this module builds. The old enlarged galleries,
 * raised end pads, pavilion deck and coloured pool lights are gone: the page
 * publishes none of them.
 *
 * The page publishes no dimensions, spawn coordinates or cover sizes. The
 * 34 x 46 m floor, wall height and every coordinate below are this repo's
 * model, scaled from the published top-down and side-view proportions. The
 * row in rivals-maps-reference.ts records that limit.
 */

/* -------------------------------------------------------------------------- */
/* The single owning record for Arena's layout                                */
/* -------------------------------------------------------------------------- */


export interface ArenaCoverBox extends BoxDef {
  /** The published cover group this box belongs to. */
  landmark: ArenaLandmark;
  /** Which part of that group: one solid block, an L wing, a gate jamb, etc. */
  part: string;
}

export type ArenaLandmark =
  | 'centreTower'
  | 'northBlock'
  | 'southBlock'
  | 'westBlock'
  | 'eastBlock'
  | 'northWestL'
  | 'southEastL'
  | 'northEastGate'
  | 'southWestGate'
  | 'northWestBar'
  | 'southEastBar'
  | 'northEastWedge'
  | 'southWestWedge';

const cover = (
  landmark: ArenaLandmark,
  part: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  rot = 0,
): ArenaCoverBox => ({
  landmark,
  part,
  pos: [x, y, z],
  size: [w, h, d],
  rot: [0, rot, 0],
  mat: 'arena' as MatKind,
  bevel: false,
  tag: `arena:${landmark}:${part}`,
});

/**
 * Every published cover mass, in absolute floor coordinates. The centre tower
 * is a 5.6 m square with a north-south tunnel: two side walls, two face
 * lintels and a flat roof. The other twelve masses form the two L corners, the
 * two gated corners, the two side blocks, the two thin angled bars, the two
 * thick angled wedges, and the two end blocks shown by the page.
 */
const ARENA_COVER: readonly ArenaCoverBox[] = [
  /* Centre tower: 7 x 7 m, 4.2 m tall, 4.2 m wide tunnel. */
  cover('centreTower', 'westWall', -2.8, 2.1, 0, 1.4, 4.2, 7.0),
  cover('centreTower', 'eastWall', 2.8, 2.1, 0, 1.4, 4.2, 7.0),
  cover('centreTower', 'northLintel', 0, 3.4, -3.1, 4.2, 1.6, 0.8),
  cover('centreTower', 'southLintel', 0, 3.4, 3.1, 4.2, 1.6, 0.8),
  cover('centreTower', 'roof', 0, 4.0, 0, 7.0, 0.4, 7.0),

  /* Two end blocks, at z = -14.5 and +14.5. */
  cover('northBlock', 'block', 0, 0.7, -14.5, 8.0, 1.4, 3.4),
  cover('southBlock', 'block', 0, 0.7, 14.5, 8.0, 1.4, 3.4, Math.PI),

  /* Two side blocks, at x = -10.8 and +10.8. */
  cover('westBlock', 'block', -10.8, 1.1, 0, 4.4, 2.2, 3.4),
  cover('eastBlock', 'block', 10.8, 1.1, 0, 4.4, 2.2, 3.4),

  /* Two tall L corners: north-west and its 180-degree copy south-east. */
  cover('northWestL', 'wing', -13.2, 1.7, -13.4, 1.4, 3.4, 4.0),
  cover('northWestL', 'base', -10.4, 0.6, -13.4, 4.4, 1.2, 4.0),
  cover('southEastL', 'wing', 13.2, 1.7, 13.4, 1.4, 3.4, 4.0),
  cover('southEastL', 'base', 10.4, 0.6, 13.4, 4.4, 1.2, 4.0),

  /* Two gated corners: north-east and its 180-degree copy south-west. */
  cover('northEastGate', 'westJamb', 8.6, 1.25, -13.0, 2.4, 2.5, 1.2),
  cover('northEastGate', 'eastJamb', 12.6, 1.25, -13.0, 2.4, 2.5, 1.2),
  cover('northEastGate', 'lintel', 10.6, 2.25, -13.0, 6.4, 0.5, 1.2),
  cover('southWestGate', 'westJamb', -8.6, 1.25, 13.0, 2.4, 2.5, 1.2),
  cover('southWestGate', 'eastJamb', -12.6, 1.25, 13.0, 2.4, 2.5, 1.2),
  cover('southWestGate', 'lintel', -10.6, 2.25, 13.0, 6.4, 0.5, 1.2),

  /* Two thin angled bars, 180 degrees apart. */
  cover('northWestBar', 'bar', -6.4, 0.8, -7.2, 6.0, 1.6, 0.9, 0.55),
  cover('southEastBar', 'bar', 6.4, 0.8, 7.2, 6.0, 1.6, 0.9, 0.55 + Math.PI),

  /* Two thick angled wedges, 180 degrees apart. */
  cover('northEastWedge', 'wedge', 6.4, 1.1, -7.2, 5.6, 2.2, 1.8, -0.55),
  cover('southWestWedge', 'wedge', -6.4, 1.1, 7.2, 5.6, 2.2, 1.8, -0.55 + Math.PI),
];

export interface ArenaSpawn {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

/** The two published team sides: open floor at the short ends. */
const SPAWNS: { player: ArenaSpawn; opponent: ArenaSpawn } = {
  player: { x: 0, y: 0.02, z: -20, yaw: Math.PI },
  opponent: { x: 0, y: 0.02, z: 20, yaw: 0 },
};

/** Open, cover-free bot lanes inside the same bounds. */
const BOT_SPAWNS: [number, number, number][] = [
  [0, 0, 18.6],
  [0, 0, -18.6],
  [7, 0, 18.6],
  [-7, 0, 18.6],
  [7, 0, -18.6],
  [-7, 0, -18.6],
  [13.6, 0, 8],
  [-13.6, 0, 8],
  [13.6, 0, -8],
  [-13.6, 0, -8],
  [0, 0, 10.8],
  [0, 0, -10.8],
  [6.4, 0, 0],
  [-6.4, 0, 0],
];

export const ARENA_AREAS = {
  /** Floor rectangle, in metres. */
  floor: { width: 34, depth: 46 },
  wall: { height: 6, thickness: 0.7, ceiling: 12 },
  bounds: { min: [-16.2, 0, -22.2], max: [16.2, 11, 22.2] },
  spawns: SPAWNS,
  cover: ARENA_COVER,
  botSpawns: BOT_SPAWNS,
} as const;

/* Derived views of the owning record. Nothing here is a second source. */
const HALF_X = ARENA_AREAS.floor.width / 2;
const HALF_Z = ARENA_AREAS.floor.depth / 2;
const WALL_H = ARENA_AREAS.wall.height;
const WALL_T = ARENA_AREAS.wall.thickness;
const CEILING = ARENA_AREAS.wall.ceiling;

export const ARENA_PLAYER_SPAWN: readonly [number, number, number] = [SPAWNS.player.x, SPAWNS.player.y, SPAWNS.player.z];
export const ARENA_BOT_SPAWN: readonly [number, number, number] = [SPAWNS.opponent.x, SPAWNS.opponent.y, SPAWNS.opponent.z];
export const ARENA_PLAYER_YAW = SPAWNS.player.yaw;
export const ARENA_OPPONENT_YAW = SPAWNS.opponent.yaw;
export const ARENA_BOT_SPAWNS: readonly (readonly [number, number, number])[] = BOT_SPAWNS;
export const ARENA_BOT_BOUNDS: { min: [number, number, number]; max: [number, number, number] } = {
  min: [...ARENA_AREAS.bounds.min] as [number, number, number],
  max: [...ARENA_AREAS.bounds.max] as [number, number, number],
};

/* -------------------------------------------------------------------------- */
/* Pure layout                                                                */
/* -------------------------------------------------------------------------- */

/**
 * The full Arena collision and render layout. The envelope is the published
 * white wall box; the cover comes straight from ARENA_AREAS. Kept pure and
 * exported so the map guard and the map-vote preview use the same boxes as
 * the real collision world.
 */
export function arenaLayout(): BoxDef[] {
  const out: BoxDef[] = [];
  const box = (pos: [number, number, number], size: [number, number, number], opts: Partial<BoxDef> = {}): void => {
    out.push({ bevel: false, mat: 'arena', ...opts, pos, size });
  };

  /* Floor and its floating base. The floor top is y = 0. */
  box([0, -0.6, 0], [HALF_X * 2, 1.2, HALF_Z * 2], { render: false, tag: 'arena:shell:floor' });
  box([0, -0.35, 0], [HALF_X * 2 + 0.8, 0.7, HALF_Z * 2 + 0.8], {
    collide: false,
    tag: 'arena:shell:base',
  });

  /* Four white walls, open sky above. */
  const spanX = HALF_X * 2 + WALL_T * 2;
  const spanZ = HALF_Z * 2;
  box([0, WALL_H / 2, -HALF_Z - WALL_T / 2], [spanX, WALL_H, WALL_T], { tag: 'arena:shell:northWall' });
  box([0, WALL_H / 2, HALF_Z + WALL_T / 2], [spanX, WALL_H, WALL_T], { tag: 'arena:shell:southWall' });
  box([-HALF_X - WALL_T / 2, WALL_H / 2, 0], [WALL_T, WALL_H, spanZ], { tag: 'arena:shell:westWall' });
  box([HALF_X + WALL_T / 2, WALL_H / 2, 0], [WALL_T, WALL_H, spanZ], { tag: 'arena:shell:eastWall' });

  /* Invisible escape barrier and roof: the arena is visually open. */
  box([0, (CEILING + WALL_H) / 2, -HALF_Z - WALL_T / 2], [spanX, CEILING - WALL_H, WALL_T], {
    render: false,
    tag: 'arena:seal:north',
  });
  box([0, (CEILING + WALL_H) / 2, HALF_Z + WALL_T / 2], [spanX, CEILING - WALL_H, WALL_T], {
    render: false,
    tag: 'arena:seal:south',
  });
  box([-HALF_X - WALL_T / 2, (CEILING + WALL_H) / 2, 0], [WALL_T, CEILING - WALL_H, spanZ], {
    render: false,
    tag: 'arena:seal:west',
  });
  box([HALF_X + WALL_T / 2, (CEILING + WALL_H) / 2, 0], [WALL_T, CEILING - WALL_H, spanZ], {
    render: false,
    tag: 'arena:seal:east',
  });
  box([0, CEILING + 0.1, 0], [spanX, 0.2, spanZ], { render: false, tag: 'arena:seal:roof' });

  /* The published cover, exactly as recorded in ARENA_AREAS. */
  for (const piece of ARENA_COVER) {
    const { landmark, part, ...def } = piece;
    out.push({ ...def, tag: `arena:${landmark}:${part}`, bevel: false });
  }
  return out;
}

/* -------------------------------------------------------------------------- */
/* Build                                                                      */
/* -------------------------------------------------------------------------- */

export function buildArena(scene: THREE.Scene): MapDef {
  const group = new THREE.Group();
  group.name = 'Arena';
  scene.add(group);
  const ctx = newContext(group);

  /* White gridded floor, using Arena's own published white texture. */
  const floorTexture = getTexture('arena').clone();
  floorTexture.wrapS = THREE.RepeatWrapping;
  floorTexture.wrapT = THREE.RepeatWrapping;
  floorTexture.repeat.set((HALF_X * 2) / 1.8, (HALF_Z * 2) / 1.8);
  floorTexture.needsUpdate = true;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(HALF_X * 2, HALF_Z * 2),
    new THREE.MeshLambertMaterial({ map: floorTexture, color: 0xffffff }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.021;
  floor.name = 'Arena Floor';
  group.add(floor);

  /* Same boxes drive collision, rendering and the map-vote picture. */
  for (const def of arenaLayout()) addBox(ctx, def);

  /* Neutral white fill; the published arena has no coloured event lighting. */
  for (const [lx, lz] of [
    [-13.5, -19.0],
    [13.5, 19.0],
    [-13.5, 19.0],
    [13.5, -19.0],
  ] as Array<[number, number]>) {
    const lamp = new THREE.PointLight(0xffffff, 13, 34, 2);
    lamp.position.set(lx, 5.4, lz);
    group.add(lamp);
  }

  ctx.botSpawns.push(...ARENA_BOT_SPAWNS.map(([x, y, z]) => [x, y, z] as [number, number, number]));

  return {
    name: 'Arena',
    spawn: [...ARENA_PLAYER_SPAWN],
    boxes: ctx.boxes,
    dummySpots: ctx.dummySpots,
    botSpawns: ctx.botSpawns,
    group,
  };
}
