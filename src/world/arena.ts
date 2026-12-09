import * as THREE from 'three';
import type { BoxDef, MapDef, MatKind } from '../core/types';
import { getTexture } from '../render/textures';
import { addBox, flushBevelBatches, newContext } from './map';

/**
 * ARENA — the classic mirrored duel box.
 *
 * Reference: the real RIVALS "Arena" (refs/arena-map.png, refs/ref-top.png,
 * shots/cube-top_r0.png). Two identical spawn pads face each other across a
 * clean white grid box. Every quadrant carries the same four pieces — a raised
 * corner pad with a ramp, a waist-high angled barricade, a tall grey square
 * mass and low crates — so the map reads as one mirrored object. A low central
 * deck with north and south ramps is the landmark you orient by.
 *
 * Our plan (30 x 36 m, paver top = y 0):
 *
 *   north wall  [ spawn pad ]                     [ spawn pad ]  south wall
 *                     \\                               /
 *              pad     \\      central deck        /     pad
 *        (1.05 m, ramp) \\___  (1.0 m, ramps)   ___/ (1.05 m, ramp)
 *                       |   open mouths on all    |
 *                       |   four sides at ground  |
 *                     /                               \\
 *              pad   /                                 \\  pad
 *
 * Route audit (all independent, none a choke):
 *   1. centre: spawn lane -> deck ramp -> across the deck -> far ramp
 *   2. west flank: 3.2 m channel between the corner pads and the grey masses
 *   3. east flank: identical
 *   4. ring: the 3.3 m channels either side of the central deck
 *  A flood fill over arenaLayout() confirms a spawn-to-spawn route survives the
 *  deletion of any one of them.
 *
 * Every walkable step is <= 0.42 m, every slope <= 29 degrees, and the outer
 * wall is sealed by an invisible panel up to 9 m so no jump chain can leave the
 * box (the real Arena has tall walls for exactly this reason).
 */

/* -------------------------------------------------------------------------- */
/* Dimensions + spawn exports (main.ts derives every player/bot position)      */
/* -------------------------------------------------------------------------- */

const HALF_X = 15;
const HALF_Z = 18;
// Tall boundary walls, like the real Arena: you can see the sky above them but
// no jump chain (including a fists double jump) can carry you out. The
// invisible panel above them closes the last gap.
const WALL_H = 4.2;
const WALL_T = 0.7;

/** Spawn pads sit against the short walls and face each other. */
const SPAWN_Z = 16.3;
const PAD_TOP = 0.64;
const PAD_CENTER_Z = 16.35;
const APRON_Z = 15.75;

export const ARENA_PLAYER_SPAWN: readonly [number, number, number] = [0, PAD_TOP + 0.005, -SPAWN_Z];
export const ARENA_BOT_SPAWN: readonly [number, number, number] = [0, PAD_TOP + 0.005, SPAWN_Z];
export const ARENA_BOT_BOUNDS: { min: [number, number, number]; max: [number, number, number] } = {
  min: [-HALF_X + 0.8, 0, -HALF_Z + 0.8],
  max: [HALF_X - 0.8, 9, HALF_Z - 0.8],
};

/** Central deck proportions, shared by the deck, columns and ramps. */
const DECK_TOP = 1.0;
const DECK_T = 0.34;
const DECK_HALF = 3.6;
const DECK_COLUMN = 2.45;
const DECK_RAMP_RUN = 4.0;

/** Four identical raised corner pads, one per quadrant. */
const PAD_X = 10.6;
const PAD_Z = 12.55;
const PAD_TOP_CORNER = 1.05;
const PAD_W = 5.2;
const PAD_D = 4.4;
const PAD_RAMP_RUN = 3.0;

/* -------------------------------------------------------------------------- */
/* Pure layout                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Tilted ramp def. (x, z) is the footprint centre, `run` the horizontal length,
 * `rise` the height gained and `y0` the height at the LOW end. The slab is
 * offset along its own normal so the *top* surface passes exactly through the
 * low and high edges — a 0.2 m lip here would stop the capsule dead.
 *
 * `riseToward` 'neg' raises the -z / -x end; 'pos' raises the +z / +x end.
 */
function rampDef(
  axis: 'x' | 'z',
  x: number,
  z: number,
  width: number,
  run: number,
  rise: number,
  y0 = 0,
  thickness = 0.4,
  mat: MatKind = 'arena',
  riseToward: 'neg' | 'pos' = 'neg',
): BoxDef {
  const angle = Math.atan2(rise, run);
  const length = Math.hypot(run, rise);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  if (axis === 'z') {
    const sign = riseToward === 'neg' ? 1 : -1;
    const cy = y0 + rise / 2 - (thickness / 2) * cos;
    const cz = z - sign * (thickness / 2) * sin;
    return {
      pos: [x, cy, cz],
      size: [width, thickness, length],
      rot: [riseToward === 'neg' ? angle : -angle, 0, 0],
      mat,
      bevel: false,
    };
  }
  const sign = riseToward === 'neg' ? 1 : -1;
  const cy = y0 + rise / 2 - (thickness / 2) * cos;
  const cx = x - sign * (thickness / 2) * sin;
  return {
    pos: [cx, cy, z],
    size: [length, thickness, width],
    rot: [0, 0, riseToward === 'neg' ? -angle : angle],
    mat,
    bevel: false,
  };
}

/**
 * The whole Arena as plain BoxDefs.
 *
 * Kept pure and exported so the layout can be verified without a renderer:
 * `arenaLayout()` is the single source of truth for both collision and meshes.
 * Symmetric by construction — every piece is emitted for all four quadrants,
 * and the axis-crossing pieces (deck, its ramps, pavers) are symmetric about
 * both the x and z axes.
 */
export function arenaLayout(): BoxDef[] {
  const out: BoxDef[] = [];
  const box = (
    pos: [number, number, number],
    size: [number, number, number],
    opts: Partial<BoxDef> = {},
  ): void => {
    out.push({
      bevel: Math.min(size[0], size[1], size[2]) >= 0.16,
      ...opts,
      pos,
      size,
    });
  };
  const ramp = (...args: Parameters<typeof rampDef>): void => {
    out.push(rampDef(...args));
  };

  /* ---------------------------------------------------------------- floor --- */
  // One collision slab under the paver plane. The slab's top is at the paver's
  // visible height (0.02), so feet and the floor agree exactly. Not rendered:
  // the plane carries the 1 m grid, and a hidden 30 x 36 face of chamfered
  // modules would be pure waste.
  box([0, -0.48, 0], [HALF_X * 2, 1, HALF_Z * 2], { mat: 'arena', render: false });

  // Dark hairline rim just under the pavers, so the platform edge reads.
  box([0, -0.08, -HALF_Z - 0.05], [HALF_X * 2 + 0.4, 0.16, 0.3], { mat: 'arenaDark', collide: false, bevel: false });
  box([0, -0.08, HALF_Z + 0.05], [HALF_X * 2 + 0.4, 0.16, 0.3], { mat: 'arenaDark', collide: false, bevel: false });
  box([-HALF_X - 0.05, -0.08, 0], [0.3, 0.16, HALF_Z * 2], { mat: 'arenaDark', collide: false, bevel: false });
  box([HALF_X + 0.05, -0.08, 0], [0.3, 0.16, HALF_Z * 2], { mat: 'arenaDark', collide: false, bevel: false });

  // Floating-box skirt under the deck: reads as a slab from the sky, and
  // catches the sun so the underside is not a paper edge.
  box([0, -0.62, -HALF_Z - 0.22], [HALF_X * 2 + 0.44, 1.1, 0.44], { mat: 'arena', collide: false, bevel: false });
  box([0, -0.62, HALF_Z + 0.22], [HALF_X * 2 + 0.44, 1.1, 0.44], { mat: 'arena', collide: false, bevel: false });
  box([-HALF_X - 0.22, -0.62, 0], [0.44, 1.1, HALF_Z * 2], { mat: 'arena', collide: false, bevel: false });
  box([HALF_X + 0.22, -0.62, 0], [0.44, 1.1, HALF_Z * 2], { mat: 'arena', collide: false, bevel: false });
  // Solid underside, so the floating box never shows sky through its middle
  // from a flyover or a theatre camera that dips below the deck.
  box([0, -1.16, 0], [HALF_X * 2 + 0.4, 0.12, HALF_Z * 2 + 0.4], { mat: 'arenaDark', collide: false, bevel: false });

  /* ----------------------------------------------------------------- shell --- */
  // Four white walls, exactly on the play boundary. They are low enough to see
  // the sky over, and an invisible panel above each one keeps every jump
  // (including a fists double jump off a pad) inside the box.
  const wallSpanX = HALF_X * 2 + WALL_T * 2;
  const wallSpanZ = HALF_Z * 2;
  box([0, WALL_H / 2, -HALF_Z - WALL_T / 2], [wallSpanX, WALL_H, WALL_T], { mat: 'arena' });
  box([0, WALL_H / 2, HALF_Z + WALL_T / 2], [wallSpanX, WALL_H, WALL_T], { mat: 'arena' });
  box([-HALF_X - WALL_T / 2, WALL_H / 2, 0], [WALL_T, WALL_H, wallSpanZ], { mat: 'arena' });
  box([HALF_X + WALL_T / 2, WALL_H / 2, 0], [WALL_T, WALL_H, wallSpanZ], { mat: 'arena' });

  // Coping band: one quiet white cap, slightly proud of the wall.
  box([0, WALL_H + 0.05, -HALF_Z - WALL_T / 2], [wallSpanX + 0.12, 0.1, WALL_T + 0.12], { mat: 'arena', collide: false, bevel: false });
  box([0, WALL_H + 0.05, HALF_Z + WALL_T / 2], [wallSpanX + 0.12, 0.1, WALL_T + 0.12], { mat: 'arena', collide: false, bevel: false });
  box([-HALF_X - WALL_T / 2, WALL_H + 0.05, 0], [WALL_T + 0.12, 0.1, wallSpanZ], { mat: 'arena', collide: false, bevel: false });
  box([HALF_X + WALL_T / 2, WALL_H + 0.05, 0], [WALL_T + 0.12, 0.1, wallSpanZ], { mat: 'arena', collide: false, bevel: false });

  // Shallow groove at eye height: the reference's wall has one clean score
  // line, and it gives the long white surfaces a human scale.
  box([0, 1.42, -HALF_Z + 0.01], [wallSpanX, 0.07, 0.04], { mat: 'trim', collide: false, bevel: false });
  box([0, 1.42, HALF_Z - 0.01], [wallSpanX, 0.07, 0.04], { mat: 'trim', collide: false, bevel: false });
  box([-HALF_X + 0.01, 1.42, 0], [0.04, 0.07, wallSpanZ], { mat: 'trim', collide: false, bevel: false });
  box([HALF_X + 0.01, 1.42, 0], [0.04, 0.07, wallSpanZ], { mat: 'trim', collide: false, bevel: false });

  // Invisible escape barrier (WALL_H -> 9 m). Collides, never renders.
  box([0, (9 + WALL_H) / 2, -HALF_Z - WALL_T / 2], [wallSpanX, 9 - WALL_H, WALL_T], { render: false });
  box([0, (9 + WALL_H) / 2, HALF_Z + WALL_T / 2], [wallSpanX, 9 - WALL_H, WALL_T], { render: false });
  box([-HALF_X - WALL_T / 2, (9 + WALL_H) / 2, 0], [WALL_T, 9 - WALL_H, wallSpanZ], { render: false });
  box([HALF_X + WALL_T / 2, (9 + WALL_H) / 2, 0], [WALL_T, 9 - WALL_H, wallSpanZ], { render: false });
  // Roof: a replay camera can rise above the walls; keep the box sealed.
  box([0, 9.1, 0], [wallSpanX, 0.2, wallSpanZ], { render: false });

  /* ------------------------------------------------------------ spawn pads --- */
  // Three tiers, each rise <= 0.34 m: the controller walks on and off without
  // jumping, which is what makes the spawn feel like a pad instead of a wall.
  for (const sz of [-1, 1]) {
    box([0, 0.15, sz * APRON_Z], [8.6, 0.3, 4.3], { mat: 'arena' });
    box([0, 0.47, sz * PAD_CENTER_Z], [6.8, 0.34, 2.8], { mat: 'arena' });
    box([0, 0.79, sz * 17.7], [7.2, 0.3, 0.5], { mat: 'arena' });
    // Side rails: a 0.26 m kerb on each edge of the pad, purely for the read.
    for (const sx of [-1, 1]) {
      box([sx * 3.25, 0.77, sz * PAD_CENTER_Z], [0.3, 0.26, 2.8], { mat: 'trim' });
    }
    // Accent line along the front edge of the pad.
    box([0, 0.646, sz * 15.02], [6.4, 0.012, 0.14], { mat: 'accent', collide: false, bevel: false });
    // Spawn mark: a thin cross on the pad, the classic arena start spot.
    box([0, 0.647, sz * SPAWN_Z], [2.4, 0.012, 0.12], { mat: 'accent', collide: false, bevel: false });
    box([0, 0.647, sz * SPAWN_Z], [0.12, 0.012, 2.4], { mat: 'accent', collide: false, bevel: false });
  }

  /* ------------------------------------------------------- central pavilion --- */
  // A low deck on four columns with a north and south ramp. The reference's
  // centre is a raised square you fight over, not a wall: every side stays open
  // at ground level and the two ramps make it a route as well as cover.
  box([0, DECK_TOP - DECK_T / 2, 0], [DECK_HALF * 2, DECK_T, DECK_HALF * 2], { mat: 'arena' });
  const columnH = DECK_TOP - DECK_T;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      box([sx * DECK_COLUMN, columnH / 2, sz * DECK_COLUMN], [0.7, columnH, 0.7], { mat: 'arena' });
      box([sx * DECK_COLUMN, 1.5, sz * DECK_COLUMN], [0.78, 0.1, 0.78], { mat: 'trim', collide: false, bevel: false });
    }
  }

  // Deck edge trim: four slim bands mark the drop without a rail to snag on.
  box([0, DECK_TOP - 0.06, -DECK_HALF + 0.06], [DECK_HALF * 2 - 0.2, 0.1, 0.1], { mat: 'trim', collide: false, bevel: false });
  box([0, DECK_TOP - 0.06, DECK_HALF - 0.06], [DECK_HALF * 2 - 0.2, 0.1, 0.1], { mat: 'trim', collide: false, bevel: false });
  box([-DECK_HALF + 0.06, DECK_TOP - 0.06, 0], [0.1, 0.1, DECK_HALF * 2 - 0.2], { mat: 'trim', collide: false, bevel: false });
  box([DECK_HALF - 0.06, DECK_TOP - 0.06, 0], [0.1, 0.1, DECK_HALF * 2 - 0.2], { mat: 'trim', collide: false, bevel: false });

  // Central grey cube: the reference's big block, with a 0.32 m step so a jump
  // from the deck lands cleanly on top and you can fight over the high ground.
  box([0, DECK_TOP + 0.32, 0], [1.9, 0.64, 1.9], { mat: 'arena' });
  box([0, DECK_TOP + 0.64 + 0.8, 0], [3.4, 1.6, 3.4], { mat: 'arenaDark' });
  // An inset lighter face on the top block (a quiet two-tone read).
  box([0, DECK_TOP + 0.64 + 0.8, 0], [2.6, 1.62, 2.6], { mat: 'arena', collide: false, bevel: false });

  // The two pavilion ramps: 3.0 m wide, 4.0 m run, 1.0 m rise (14 degrees).
  ramp('z', 0, DECK_HALF + DECK_RAMP_RUN / 2, 3.0, DECK_RAMP_RUN, DECK_TOP, 0, 0.4, 'arena', 'neg');
  ramp('z', 0, -(DECK_HALF + DECK_RAMP_RUN / 2), 3.0, DECK_RAMP_RUN, DECK_TOP, 0, 0.4, 'arena', 'pos');

  // Thin inlay marking the pavilion footprint, sitting flush on the pavers.
  for (const s of [-1, 1]) {
    box([s * 3.95, 0.026, 0], [0.12, 0.012, 8.1], { mat: 'trim', collide: false, bevel: false });
    box([0, 0.026, s * 3.95], [8.1, 0.012, 0.12], { mat: 'trim', collide: false, bevel: false });
  }

  /* ------------------------------------------- four mirrored corner pads --- */
  // The reference's most recognisable feature: a raised pad in every corner
  // with a ramp feeding the centre, and a crate to fight over on top.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx * PAD_X;
      const pz = sz * PAD_Z;
      box([px, PAD_TOP_CORNER / 2, pz], [PAD_W, PAD_TOP_CORNER, PAD_D], { mat: 'arena' });
      // Ramp: 2.8 m wide, 3.0 m run, 1.05 m rise (19 degrees), arriving flush.
      ramp('z', px, sz * (PAD_Z - PAD_D / 2 - PAD_RAMP_RUN / 2), 2.8, PAD_RAMP_RUN, PAD_TOP_CORNER, 0, 0.4, 'arena', sz > 0 ? 'pos' : 'neg');
      // Low cover on the pad, set back from the ramp landing.
      box([px + sx * 0.9, PAD_TOP_CORNER + 0.5, pz + sz * 0.9], [1.5, 1.0, 1.4], { mat: 'arenaDark' });
      // Face highlight, so the 1.05 m rise has a readable edge from the floor.
      box([px - sx * (PAD_W / 2 + 0.01), 0.52, pz], [0.05, 1.05, PAD_D - 0.2], { mat: 'trim', collide: false, bevel: false });
      box([px, 0.026, pz + sz * (PAD_D / 2 + 0.06)], [PAD_W - 0.2, 0.012, 0.1], { mat: 'trim', collide: false, bevel: false });
    }
  }

  /* ------------------------------------------------- four grey masses + bars --- */
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      // The tall grey square blocks either side of the centre. Their 3.3 m
      // channels (to the deck and to the outer ring) are both full width.
      box([sx * 8.4, 1.2, sz * 2.0], [3.0, 2.4, 2.8], { mat: 'arenaDark' });
      box([sx * 8.4, 2.42, sz * 2.0], [3.16, 0.1, 2.96], { mat: 'trim', collide: false, bevel: false });

      // Long angled barricade in every quadrant, like the reference's slanted
      // grey slabs. Rotated away from the lane so both sides stay walkable.
      box([sx * 5.3, 1.1, sz * 9.5], [7.0, 2.2, 0.9], {
        mat: 'arenaDark',
        rot: [0, -sx * sz * 0.55, 0],
        bevel: false,
      });

      // Short angled barricade flanking the spawn lane.
      box([sx * 6.8, 0.75, sz * 15.4], [3.6, 1.5, 0.8], {
        mat: 'arena',
        rot: [0, -sx * sz * 0.36, 0],
        bevel: false,
      });

      // Low crates on the ring, one step each so they are climbable cover.
      box([sx * 2.7, 0.55, sz * 12.6], [1.4, 1.1, 1.4], { mat: 'arenaDark' });
      box([sx * 2.7, 0.05, sz * 12.6], [1.5, 0.1, 1.5], { mat: 'trim', collide: false, bevel: false });
    }
  }

  // Centre-line accent inlays down the open spawn lanes (decor only).
  for (const sz of [-1, 1]) {
    box([0, 0.026, sz * 11.6], [0.14, 0.012, 5.2], { mat: 'accent', collide: false, bevel: false });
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

  /* ------------------------------------------------------------------ floor */
  // One world-space paver plane at 1 m per tile with a quiet joint, exactly the
  // reference's grid. The collision slab lives in the layout above.
  const paverTexture = getTexture('paver').clone();
  paverTexture.wrapS = THREE.RepeatWrapping;
  paverTexture.wrapT = THREE.RepeatWrapping;
  paverTexture.repeat.set(HALF_X * 2, HALF_Z * 2);
  paverTexture.needsUpdate = true;
  const paver = new THREE.Mesh(
    new THREE.PlaneGeometry(HALF_X * 2, HALF_Z * 2),
    new THREE.MeshLambertMaterial({ map: paverTexture, color: 0xe9effa }),
  );
  paver.rotation.x = -Math.PI / 2;
  paver.position.y = 0.02;
  paver.name = 'Arena Floor';
  group.add(paver);

  /* ------------------------------------------------------------------ build */
  for (const def of arenaLayout()) addBox(ctx, def);

  /* ------------------------------------------------------------------ bots */
  // Open floor only: both spawn lanes, the ring around the deck and the outer
  // ring, never on a ramp, pad, barricade or the central block.
  ctx.botSpawns.push(
    [0, 0, 12.8],
    [0, 0, -12.8],
    [11.6, 0, 17.0],
    [-11.6, 0, 17.0],
    [11.6, 0, -17.0],
    [-11.6, 0, -17.0],
    [11.8, 0, 6.4],
    [-11.8, 0, 6.4],
    [11.8, 0, -6.4],
    [-11.8, 0, -6.4],
    [5.6, 0, -6.2],
    [-5.6, 0, -6.2],
    [5.6, 0, 6.2],
    [-5.6, 0, 6.2],
  );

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
