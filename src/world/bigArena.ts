import * as THREE from 'three';
import type { BoxDef, MatKind } from '../core/types';
import { getTexture } from '../render/textures';

/**
 * BIG ARENA — the larger, mirrored Arena variant.
 *
 * The published Big Arena page gives one front-view image, not a top-down:
 * a two-door central gate under a flat cap, two large side blocks, two back
 * blocks and a low front wall on the same white grid. The page says the map
 * is a larger, more complicated mirror of Arena with walls, more walls and
 * ramps. The wiki Maps page publishes the creator, difficulty and mode list;
 * the Big Arena page itself does not.
 *
 * The page publishes no dimensions. The proportions in evidence/
 * big-arena-measurements.txt are pixel readings of that one published image:
 * visible arena width 590 px +/- 15, central gate width 205 px +/- 8, side
 * block width 205 px +/- 10, front wall width 275 px +/- 10, central gate
 * height 60 px +/- 6, gate opening height 55 px +/- 6, back block width
 * 185 px +/- 10. The floor is cropped and seen in perspective, so every
 * fraction is the repo's model, not a published size. The 72 x 84 m floor,
 * every depth, the 8 m wall, the platform heights, the two rotated bars and
 * every coordinate are model choices derived from those readings.
 */

export interface BigArenaPiece extends BoxDef {
  landmark: string;
  part: string;
}

const piece = (
  landmark: string,
  part: string,
  pos: [number, number, number],
  size: [number, number, number],
  rot?: [number, number, number],
): BigArenaPiece => ({
  landmark,
  part,
  pos,
  size,
  rot,
  mat: 'arena' as MatKind,
  bevel: false,
  tag: `big-arena:${landmark}:${part}`,
});



export const BIGARENA_AREAS = {
  /** 72 x 84 m model floor, scaled from the published front view. */
  floor: { width: 72, depth: 84 },
  wall: { height: 8, thickness: 0.8, ceiling: 16 },
  bounds: { min: [-36, 0, -42] as [number, number, number], max: [36, 16, 42] as [number, number, number] },
  /** Mirrored team ends. The page publishes no spawn coordinate. */
  spawns: {
    player: { x: 0, y: 0.02, z: -36, yaw: Math.PI },
    opponent: { x: 0, y: 0.02, z: 36, yaw: 0 },
  },
  spawnPad: { size: [7, 0.06, 7] as [number, number, number] },
  cover: [
    /* Central gate: measured 205 px / 590 px = 0.3475 of the visible width,
       i.e. 25.02 m on the 72 m model floor. Two doorways sit between three
       piers under one flat cap. */
    piece('centralGate', 'westPier', [-10.4, 2.75, 0], [4.2, 5.5, 11]),
    piece('centralGate', 'centrePier', [0, 2.75, 0], [5.0, 5.5, 11]),
    piece('centralGate', 'eastPier', [10.4, 2.75, 0], [4.2, 5.5, 11]),
    piece('centralGate', 'cap', [0, 6.25, 0], [25.0169491525, 1.5, 11]),
    piece('centralGate', 'westLintel', [-5.4, 4.75, 5.45], [6.0, 1.0, 0.5]),
    piece('centralGate', 'eastLintel', [5.4, 4.75, 5.45], [6.0, 1.0, 0.5]),

    /* Two side blocks: measured 205 px / 590 px = 0.3475, i.e. 25.02 m. */
    piece('sideBlockW', 'body', [-25.0, 1.4, 12], [25.0169491525, 2.8, 10]),
    piece('sideBlockE', 'body', [25.0, 1.4, 12], [25.0169491525, 2.8, 10]),
    piece('sideBlockW', 'deck', [-25.0, 3.1, 12], [10, 0.6, 8]),
    piece('sideBlockE', 'deck', [25.0, 3.1, 12], [10, 0.6, 8]),

    /* Two back blocks: measured 185 px / 590 px = 0.3136, i.e. 22.58 m. */
    piece('backBlockW', 'body', [-17.4, 1.4, -22], [22.5762711864, 2.8, 9]),
    piece('backBlockE', 'body', [17.4, 1.4, -22], [22.5762711864, 2.8, 9]),
    piece('backBlockW', 'deck', [-17.4, 3.1, -22], [9, 0.6, 7]),
    piece('backBlockE', 'deck', [17.4, 3.1, -22], [9, 0.6, 7]),

    /* Low front wall: measured 275 px / 590 px = 0.4661, i.e. 33.56 m. */
    piece('frontWall', 'body', [0, 0.9, 26], [33.5593220339, 1.8, 1.2]),

    /* Ramps are a model choice: the page names ramps but the image does not
       publish their run, rise or angle. */
    piece('sideBlockW', 'ramp', [-25.0, 1.6, 20.7], [8, 0.4, 8.6], [0.4315, 0, 0]),
    piece('sideBlockE', 'ramp', [25.0, 1.6, 20.7], [8, 0.4, 8.6], [0.4315, 0, 0]),
    piece('sideBlockW', 'rampTop', [-25.0, 3.2, 16.6], [8, 0.4, 1.2]),
    piece('sideBlockE', 'rampTop', [25.0, 3.2, 16.6], [8, 0.4, 1.2]),
    piece('backBlockW', 'ramp', [-17.4, 1.4, -30.5], [8, 0.4, 8.6], [-0.3367, 0, 0]),
    piece('backBlockE', 'ramp', [17.4, 1.4, -30.5], [8, 0.4, 8.6], [-0.3367, 0, 0]),

    /* Two rotated bars. The front view does not show a readable angle, so
       these are labelled model cover, not a measurement. */
    piece('barNE', 'bar', [14, 0.8, 2], [10, 1.6, 0.9], [0, -0.42, 0]),
    piece('barSW', 'bar', [-14, 0.8, 2], [10, 1.6, 0.9], [0, -0.42 + Math.PI, 0]),

    /* Two low centre crates for the inner lane. */
    piece('crateW', 'body', [-7, 1, -7], [4, 2, 4]),
    piece('crateE', 'body', [7, 1, -7], [4, 2, 4]),
  ] as BigArenaPiece[],
  botSpawns: [
    [0, 0, 30],
    [0, 0, -30],
    [-22, 0, 24],
    [22, 0, 24],
    [-22, 0, -24],
    [22, 0, -24],
    [-32, 0, 0],
    [32, 0, 0],
    [-18, 0, 8],
    [18, 0, 8],
    [-18, 0, -8],
    [18, 0, -8],
    [0, 0, 12],
    [0, 0, -12],
  ] as [number, number, number][],
};

const HALF_X = BIGARENA_AREAS.floor.width / 2;
const HALF_Z = BIGARENA_AREAS.floor.depth / 2;
const WALL_H = BIGARENA_AREAS.wall.height;
const WALL_T = BIGARENA_AREAS.wall.thickness;
const CEILING = BIGARENA_AREAS.wall.ceiling;

export const BIGARENA_PLAYER_SPAWN: readonly [number, number, number] = [
  BIGARENA_AREAS.spawns.player.x,
  BIGARENA_AREAS.spawns.player.y,
  BIGARENA_AREAS.spawns.player.z,
];
export const BIGARENA_BOT_SPAWN: readonly [number, number, number] = [
  BIGARENA_AREAS.spawns.opponent.x,
  BIGARENA_AREAS.spawns.opponent.y,
  BIGARENA_AREAS.spawns.opponent.z,
];
export const BIGARENA_PLAYER_YAW = BIGARENA_AREAS.spawns.player.yaw;
export const BIGARENA_OPPONENT_YAW = BIGARENA_AREAS.spawns.opponent.yaw;
export const BIGARENA_BOT_SPAWNS: readonly (readonly [number, number, number])[] = BIGARENA_AREAS.botSpawns;
export const BIGARENA_BOT_BOUNDS: { min: [number, number, number]; max: [number, number, number] } = {
  min: [...BIGARENA_AREAS.bounds.min] as [number, number, number],
  max: [...BIGARENA_AREAS.bounds.max] as [number, number, number],
};

/** The full collision and render layout. Every number comes from BIGARENA_AREAS. */
export function bigArenaLayout(): BoxDef[] {
  const out: BoxDef[] = [];
  const box = (
    pos: [number, number, number],
    size: [number, number, number],
    opts: Partial<BoxDef> = {},
  ): void => {
    out.push({ bevel: false, mat: 'arena', ...opts, pos, size });
  };

  box([0, -0.6, 0], [HALF_X * 2, 1.2, HALF_Z * 2], { render: false, tag: 'big-arena:shell:floor' });
  box([0, -0.35, 0], [HALF_X * 2 + 0.8, 0.7, HALF_Z * 2 + 0.8], {
    collide: false,
    tag: 'big-arena:shell:base',
  });

  const spanX = HALF_X * 2 + WALL_T * 2;
  const spanZ = HALF_Z * 2;
  box([0, WALL_H / 2, -HALF_Z - WALL_T / 2], [spanX, WALL_H, WALL_T], { tag: 'big-arena:shell:northWall' });
  box([0, WALL_H / 2, HALF_Z + WALL_T / 2], [spanX, WALL_H, WALL_T], { tag: 'big-arena:shell:southWall' });
  box([-HALF_X - WALL_T / 2, WALL_H / 2, 0], [WALL_T, WALL_H, spanZ], { tag: 'big-arena:shell:westWall' });
  box([HALF_X + WALL_T / 2, WALL_H / 2, 0], [WALL_T, WALL_H, spanZ], { tag: 'big-arena:shell:eastWall' });

  box([0, (CEILING + WALL_H) / 2, -HALF_Z - WALL_T / 2], [spanX, CEILING - WALL_H, WALL_T], {
    render: false,
    tag: 'big-arena:seal:north',
  });
  box([0, (CEILING + WALL_H) / 2, HALF_Z + WALL_T / 2], [spanX, CEILING - WALL_H, WALL_T], {
    render: false,
    tag: 'big-arena:seal:south',
  });
  box([-HALF_X - WALL_T / 2, (CEILING + WALL_H) / 2, 0], [WALL_T, CEILING - WALL_H, spanZ], {
    render: false,
    tag: 'big-arena:seal:west',
  });
  box([HALF_X + WALL_T / 2, (CEILING + WALL_H) / 2, 0], [WALL_T, CEILING - WALL_H, spanZ], {
    render: false,
    tag: 'big-arena:seal:east',
  });
  box([0, CEILING + 0.1, 0], [spanX, 0.2, spanZ], { render: false, tag: 'big-arena:seal:roof' });

  for (const def of BIGARENA_AREAS.cover) {
    const { landmark, part, ...rest } = def;
    out.push({ ...rest, tag: `big-arena:${landmark}:${part}`, bevel: false });
  }

  for (const [i, spawn] of [BIGARENA_AREAS.spawns.player, BIGARENA_AREAS.spawns.opponent].entries()) {
    box([spawn.x, 0.03, spawn.z], BIGARENA_AREAS.spawnPad.size, {
      collide: false,
      tag: `big-arena:spawn:${i === 0 ? 'player' : 'opponent'}`,
    });
  }
  return out;
}

/** White grid floor, the same published Arena floor texture. */
export function addBigArenaFloor(group: THREE.Group): void {
  const texture = getTexture('arena').clone();
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(BIGARENA_AREAS.floor.width / 1.8, BIGARENA_AREAS.floor.depth / 1.8);
  texture.needsUpdate = true;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(BIGARENA_AREAS.floor.width, BIGARENA_AREAS.floor.depth),
    new THREE.MeshLambertMaterial({ map: texture, color: 0xffffff }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.021;
  floor.name = 'Big Arena Floor';
  group.add(floor);
}
