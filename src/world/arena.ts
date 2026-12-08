import * as THREE from 'three';
import type { BoxDef, MapDef } from '../core/types';
import { getTexture } from '../render/textures';
import { addBox, flushBevelBatches, newContext } from './map';

// Spawn pad and spawn point are one definition: the pad is centred at SPAWN_Z,
// its top is derived from the pad geometry, and the spawn sits 0.4 m toward the
// centre of the map just above that surface. main.ts derives local, online and
// bot positions from these exports.
const SPAWN_Z = 15.2;
const PAD_CENTER_Y = 0.72;
const PAD_HEIGHT = 0.85;
const PAD_TOP = PAD_CENTER_Y + PAD_HEIGHT / 2;
const SPAWN_Y = PAD_TOP + 0.005;
const SPAWN_INSET = 0.4;
export const ARENA_PLAYER_SPAWN: readonly [number, number, number] = [0, SPAWN_Y, -(SPAWN_Z + SPAWN_INSET)];
export const ARENA_BOT_SPAWN: readonly [number, number, number] = [0, SPAWN_Y, SPAWN_Z + SPAWN_INSET];
export const ARENA_BOT_BOUNDS: { min: [number, number, number]; max: [number, number, number] } = {
  min: [-12.4, 0, -18.4],
  max: [12.4, 9, 18.4],
};

/**
 * Arena, built from the public top-down and side references.
 *
 * The plan is deliberately asymmetric: a central two-arch table/cross, a
 * hollow north-west block, a single L-shaped north-east return, one heavy
 * south-east mass and a sparse set of unequal diagonal covers, with compact
 * raised spawn pads at the short ends.
 * All meshes and textures remain original procedural work.
 */
export function buildArena(scene: THREE.Scene): MapDef {
  const group = new THREE.Group();
  group.name = 'Arena';
  scene.add(group);
  const ctx = newContext(group);

  const HALF_X = 13;
  const HALF_Z = 19;
  const WALL_H = 1.8;
  const WALL_T = 0.85;

  const box = (def: BoxDef): BoxDef =>
    addBox(ctx, {
      // Every structural face is built from real beveled modules; thin trim
      // strips and decals keep their flat geometry.
      bevel: Math.min(def.size[0], def.size[1], def.size[2]) >= 0.14,
      ...def,
    });

  /* ------------------------------------------------------------ floating box */
  box({ pos: [0, -0.35, 0], size: [HALF_X * 2, 0.7, HALF_Z * 2], mat: 'arena' });

  // Real panel construction instead of a painted grid on one slab. Each
  // 1 m paver body carries a 1:1 rounded star texture and a 2 mm light reveal; a
  // dark underlay shows through the seams so the grid has actual depth.
  const seamMat = new THREE.MeshBasicMaterial({ color: 0xc7cfdb });
  const seamFloor = new THREE.Mesh(new THREE.PlaneGeometry(HALF_X * 2 - 0.2, HALF_Z * 2 - 0.2), seamMat);
  seamFloor.rotation.x = -Math.PI / 2;
  seamFloor.position.y = 0.004;
  group.add(seamFloor);

  const PAVER_TOP = 0.06;
  // 1 m paver bodies with a 1:1 texture keep the reference's real module
  // grid. Surface-only Arena modules freed enough budget for the finer floor.
  const paverSize = 0.998;
  const paverTexture = getTexture('paver').clone();
  paverTexture.wrapS = THREE.RepeatWrapping;
  paverTexture.wrapT = THREE.RepeatWrapping;
  paverTexture.repeat.set(HALF_X * 2, HALF_Z * 2);
  paverTexture.needsUpdate = true;
  const paverMat = new THREE.MeshLambertMaterial({
    map: paverTexture,
    color: 0xe9effa,
  });
  // One textured plane carries the same 1 m star-joint rhythm as the reference
  // while removing 988 box meshes (~12k triangles) from every frame.
  const paverMesh = new THREE.Mesh(new THREE.PlaneGeometry(HALF_X * 2, HALF_Z * 2), paverMat);
  paverMesh.rotation.x = -Math.PI / 2;
  paverMesh.position.y = PAVER_TOP;
  group.add(paverMesh);

  // Collision follows the visible paver top so feet, ground rays and bullets
  // all agree with the rendered floor instead of sinking 6 cm into it.
  box({
    pos: [0, PAVER_TOP / 2, 0],
    size: [HALF_X * 2 - 0.1, PAVER_TOP, HALF_Z * 2 - 0.1],
    mat: 'arena',
    render: false,
  });

  box({ pos: [0, WALL_H / 2, -HALF_Z - WALL_T / 2], size: [HALF_X * 2 + WALL_T * 2, WALL_H, WALL_T], mat: 'arena' });
  box({ pos: [0, WALL_H / 2, HALF_Z + WALL_T / 2], size: [HALF_X * 2 + WALL_T * 2, WALL_H, WALL_T], mat: 'arena' });
  box({ pos: [-HALF_X - WALL_T / 2, WALL_H / 2, 0], size: [WALL_T, WALL_H, HALF_Z * 2], mat: 'arena' });
  box({ pos: [HALF_X + WALL_T / 2, WALL_H / 2, 0], size: [WALL_T, WALL_H, HALF_Z * 2], mat: 'arena' });

  for (const [px, pz, sx, sz] of [
    [0, -HALF_Z - WALL_T / 2, HALF_X * 2 + WALL_T * 2 + 0.12, WALL_T + 0.12],
    [0, HALF_Z + WALL_T / 2, HALF_X * 2 + WALL_T * 2 + 0.12, WALL_T + 0.12],
    [-HALF_X - WALL_T / 2, 0, WALL_T + 0.12, HALF_Z * 2],
    [HALF_X + WALL_T / 2, 0, WALL_T + 0.12, HALF_Z * 2],
  ] as Array<[number, number, number, number]>) {
    box({ pos: [px, WALL_H + 0.04, pz], size: [sx, 0.08, sz], mat: 'arena', collide: false });
  }

  /* ------------------------------------------------------------- centre arch */
  // A compact cube with two tunnels cut through it, not four freestanding
  // columns. Thick side walls and a central spine carry a solid top band, so
  // the silhouette stays chunky from the side and the two openings stay
  // genuinely traversable from end to end.
  const ARCH = 4.6;
  const ARCH_H = 2.6;
  const LINTEL = 0.62;
  const ROOF = 0.24;
  const WALL = 0.78;

  // Flush with the paver top: the earlier 0.22 m plinth was a 16 cm curb that
  // stopped capsule movement at the tunnel mouths instead of being walkable.
  box({ pos: [0, 0.03, 0], size: [ARCH + 0.4, 0.06, ARCH + 0.4], mat: 'arena' });

  for (const s of [1, -1]) {
    box({ pos: [s * (ARCH / 2 - WALL / 2), ARCH_H / 2, 0], size: [WALL, ARCH_H, ARCH], mat: 'arena' });
  }
  box({ pos: [0, ARCH_H / 2, 0], size: [0.6, ARCH_H, ARCH], mat: 'arena' });

  // Plus-shaped roof decks. The old full square plate is replaced by a center
  // block and four inset arms, leaving four real open quadrants. The two
  // longitudinal tunnel lanes still sit under the wide cross bar.
  const lintelY = ARCH_H + LINTEL / 2;
  box({ pos: [0, lintelY, 0], size: [2.2, LINTEL, 2.2], mat: 'arena' });
  for (const s of [1, -1]) {
    box({ pos: [s * 1.7, lintelY, 0], size: [1.2, LINTEL, 2.2], mat: 'arena' });
    box({ pos: [0, lintelY, s * 1.7], size: [2.2, LINTEL, 1.2], mat: 'arena' });
  }

  const roofLayerY = ARCH_H + LINTEL + ROOF / 2;
  box({ pos: [0, roofLayerY, 0], size: [2.1, ROOF, 2.1], mat: 'arena' });
  for (const s of [1, -1]) {
    box({ pos: [s * 1.675, roofLayerY, 0], size: [1.25, ROOF, 2.1], mat: 'arena' });
    box({ pos: [0, roofLayerY, s * 1.675], size: [2.1, ROOF, 1.25], mat: 'arena' });
  }

  // Thick stepped cross tiers make the centre read as a real table/pavilion
  // volume, not a paper-thin plate. The layers keep the plus plan from above.
  // Dominant stepped pavilion: a solid readable base with broad stepped
  // tiers and four substantial corner columns. It is the largest single mass
  // in the plan; the tunnels pass beneath the arches and between the columns.
  const pavilionY = ARCH_H + LINTEL + ROOF;
  box({ pos: [0, pavilionY + 0.6, 0], size: [5.2, 1.2, 5.2], mat: 'arena' });
  box({ pos: [0, pavilionY + 1.55, 0], size: [3.6, 0.7, 3.6], mat: 'arena' });
  box({ pos: [0, pavilionY + 2.15, 0], size: [2.4, 0.45, 2.4], mat: 'arena' });
  for (const sx of [1, -1]) {
    for (const sz of [1, -1]) {
      box({ pos: [sx * 2.65, 1.7, sz * 2.65], size: [1.1, 3.4, 1.1], mat: 'arena' });
    }
  }

  /* ---------------------------------------------------------- sparse cover set */
  // Reference-derived, deliberately unequal low masses: no paired covers, no
  // matching corner pavilions. Large lanes stay open; every surviving diagonal
  // mass is unique in length, height and rotation.
  const cover = (x: number, z: number, w: number, h: number, d: number, turn = 0): void => {
    // Reference masses are chunky volumes, not paper-thin slabs. Scale the
    // authored plan up in depth/height while preserving every unique footprint
    // and rotation.
    const W = w * 1.6;
    const D = d * 1.6;
    const H = h * 3.6 + 0.22;
    box({ pos: [x, 0.1, z], size: [W + 0.18, 0.2, D + 0.18], rot: [0, turn, 0], mat: 'arena' });
    box({ pos: [x, 0.2 + H / 2, z], size: [W, H, D], rot: [0, turn, 0], mat: 'arena' });
    box({ pos: [x, 0.2 + H + 0.08, z], size: [W + 0.1, 0.16, D + 0.1], rot: [0, turn, 0], mat: 'arena', collide: false });
  };

  // One heavy north-west cluster, a long north-east diagonal, a single
  // south-east mass, a south-west shelf and a scattering of unique midfield
  // pieces. Nothing is mirrored or paired across the centre.
  // Hollow north-west block: a low square rim around a dark open well, with
  // two unequal pieces stacked against its south side.
  cover(-8.9, -14.35, 4.4, 1.05, 0.5, 0.05);
  cover(-8.9, -11.85, 4.4, 1.05, 0.5, 0.05);
  cover(-10.85, -13.1, 0.5, 1.05, 2.2, 0.05);
  cover(-6.95, -13.1, 0.5, 1.05, 2.2, 0.05);
  box({ pos: [-8.9, 0.11, -13.1], size: [3.3, 0.18, 2.1], mat: 'arenaDark', collide: false });
  cover(-7.8, -10.8, 2.2, 1.55, 1.3, -0.08);
  // Long diagonal with a short return makes a single L, not a mirrored pair.
  cover(9.4, -10.6, 5.4, 1.2, 1.5, -0.5);
  cover(11.6, -8.2, 1.1, 0.8, 2.6, 0.12);
  cover(-8.6, 11.9, 4.8, 1.0, 1.4, 0.44);
  cover(-11.0, 8.4, 1.1, 0.65, 1.8, -0.2);
  cover(-10.3, 10.0, 0.9, 0.85, 2.2, 0.44);
  cover(9.2, 12.9, 4.3, 1.35, 3.0, 0.14);
  cover(11.05, 15.2, 1.0, 0.9, 2.7, 0.54);
  // One long, high west-side mass; its shorter return makes an asymmetric
  // ground enclosure for the central view without closing either tunnel.
  cover(-7.6, 0.8, 3.0, 1.8, 4.8, -0.12);
  cover(-6.0, 3.8, 1.2, 0.9, 2.4, 0.3);
  cover(7.8, 0.5, 2.0, 1.5, 4.6, 0.22);
  cover(-4.7, -6.3, 4.7, 1.1, 1.3, 0.5);
  cover(-4.2, 7.2, 2.0, 1.1, 2.0, 0.1);
  cover(4.8, -6.0, 1.6, 0.9, 2.6, -0.2);
  cover(5.6, -3.6, 1.8, 1.55, 1.7, -0.18);
  cover(6.4, 5.7, 3.8, 0.8, 1.0, -0.72);
  cover(-11.2, -1.4, 1.2, 1.05, 4.1, 0.02);

  // North sightline gateway: a real collidable lintel over the central lane,
  // with piers outside both tunnel mouths. It closes the long empty view from
  // the enclosed ground standpoint without blocking either tunnel lane.
  box({ pos: [0, 3.1, -17.1], size: [6.4, 1.8, 1.0], mat: 'arena' });
  for (const s of [1, -1]) {
    box({ pos: [s * 3.4, 1.1, -17.1], size: [0.9, 2.2, 1.0], mat: 'arena' });
  }

  /* ------------------------------------------------------------- spawn plinths */
  // One solid platform, one front step and a low back ledge. The earlier build
  // stacked three thin shelves; this is the compact two-tier pad in the
  // reference.
  for (const s of [1, -1]) {
    const z = s * SPAWN_Z;
    box({ pos: [0, 0.15, z], size: [7.6, 0.3, 3.6], mat: 'arena' });
    box({ pos: [0, PAD_CENTER_Y, z + s * 0.15], size: [6.8, PAD_HEIGHT, 2.9], mat: 'arena' });
    box({ pos: [0, 0.375, z - s * 1.92], size: [5.4, 0.75, 1.0], mat: 'arena' });
    box({ pos: [0, 0.9, z + s * 1.65], size: [6.9, 1.2, 0.35], mat: 'arena' });
  }

  /* ------------------------------------------------------------------- spawns */
  ctx.botSpawns.push([...ARENA_BOT_SPAWN], [...ARENA_PLAYER_SPAWN]);
  flushBevelBatches(ctx);

  return {
    name: 'Arena',
    spawn: [...ARENA_PLAYER_SPAWN],
    boxes: ctx.boxes,
    dummySpots: ctx.dummySpots,
    botSpawns: ctx.botSpawns,
    group,
  };
}
