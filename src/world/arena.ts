import * as THREE from 'three';
import type { BoxDef, MapDef, MatKind } from '../core/types';
import { getTexture } from '../render/textures';
import { addBox, flushBevelBatches, newContext } from './map';

/**
 * ARENA — the classic mirrored duel box, enlarged.
 *
 * The old Arena was 30 x 36 m and read as one grey room. This one is 44 x 52 m:
 * a bigger central pavilion, a real outer ring, four corner pads, and two
 * elevated side galleries that give the map a high route worth fighting for.
 * The layout is still mirror-symmetric, so a duel is fair from either spawn.
 *
 * Plan (paver top = y 0):
 *
 *   wall [ spawn pad ]                            [ spawn pad ] wall
 *          corner pad        grey mass    grey mass        corner pad
 *   gallery ==========  open ring   deck   open ring  ========== gallery
 *          corner pad        grey mass    grey mass        corner pad
 *                [ spawn pad ]            [ spawn pad ]
 *
 * Routes (all independent):
 *   1. centre: spawn lane -> pavilion ramp -> deck -> far ramp
 *   2. west/east: 4.6 m channels between the grey masses and the pavilion
 *   3. outer ring: wide floor between the masses and the walls
 *   4. high route: floor -> gallery ramp -> east/west gallery -> drop to a pad
 *
 * Every step is <= 0.42 m and every ramp <= 29 degrees. The shell is sealed to
 * 12 m with an invisible panel and roof so no jump chain can leave the box.
 */

/* -------------------------------------------------------------------------- */
/* Dimensions + spawn exports (main.ts derives every player/bot position)      */
/* -------------------------------------------------------------------------- */

const HALF_X = 22;
const HALF_Z = 26;
const WALL_H = 5.4;
const WALL_T = 0.7;

/** Spawn pads sit against the short walls and face each other. */
const SPAWN_Z = 24.3;
const PAD_TOP = 0.64;
const PAD_CENTER_Z = 24.35;
const APRON_Z = 23.7;

export const ARENA_PLAYER_SPAWN: readonly [number, number, number] = [0, PAD_TOP + 0.005, -SPAWN_Z];
export const ARENA_BOT_SPAWN: readonly [number, number, number] = [0, PAD_TOP + 0.005, SPAWN_Z];
export const ARENA_BOT_BOUNDS: { min: [number, number, number]; max: [number, number, number] } = {
  min: [-HALF_X + 0.8, 0, -HALF_Z + 0.8],
  max: [HALF_X - 0.8, 11, HALF_Z - 0.8],
};

/** Central pavilion proportions, shared by the deck, columns and ramps. */
const DECK_TOP = 1.15;
const DECK_T = 0.36;
const DECK_HALF = 5.1;
const DECK_COLUMN = 3.6;
const DECK_RAMP_RUN = 5.2;

/** Four identical raised corner pads, one per quadrant. */
const PAD_X = 16.1;
const PAD_Z = 19.1;
const PAD_TOP_CORNER = 1.1;
const PAD_W = 6.4;
const PAD_D = 5.4;
const PAD_RAMP_RUN = 4.0;

/** East/west elevated galleries: 4 m wide, 16 m long, 2.6 m up. */
const GAL_X = 19.7;
const GAL_TOP = 2.6;
const GAL_HALF_W = 2.1;
const GAL_HALF_Z = 8.4;
const GAL_RAMP_RUN = 7.0;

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
  box([0, -0.48, 0], [HALF_X * 2, 1, HALF_Z * 2], { mat: 'arena', render: false });

  // Dark hairline rim just under the pavers, so the platform edge reads.
  box([0, -0.08, -HALF_Z - 0.05], [HALF_X * 2 + 0.4, 0.16, 0.3], { mat: 'arenaDark', collide: false, bevel: false });
  box([0, -0.08, HALF_Z + 0.05], [HALF_X * 2 + 0.4, 0.16, 0.3], { mat: 'arenaDark', collide: false, bevel: false });
  box([-HALF_X - 0.05, -0.08, 0], [0.3, 0.16, HALF_Z * 2], { mat: 'arenaDark', collide: false, bevel: false });
  box([HALF_X + 0.05, -0.08, 0], [0.3, 0.16, HALF_Z * 2], { mat: 'arenaDark', collide: false, bevel: false });

  // Floating-box skirt under the platform.
  box([0, -0.62, -HALF_Z - 0.22], [HALF_X * 2 + 0.44, 1.1, 0.44], { mat: 'arena', collide: false, bevel: false });
  box([0, -0.62, HALF_Z + 0.22], [HALF_X * 2 + 0.44, 1.1, 0.44], { mat: 'arena', collide: false, bevel: false });
  box([-HALF_X - 0.22, -0.62, 0], [0.44, 1.1, HALF_Z * 2], { mat: 'arena', collide: false, bevel: false });
  box([HALF_X + 0.22, -0.62, 0], [0.44, 1.1, HALF_Z * 2], { mat: 'arena', collide: false, bevel: false });
  box([0, -1.16, 0], [HALF_X * 2 + 0.4, 0.12, HALF_Z * 2 + 0.4], { mat: 'arenaDark', collide: false, bevel: false });

  /* ----------------------------------------------------------------- shell --- */
  const wallSpanX = HALF_X * 2 + WALL_T * 2;
  const wallSpanZ = HALF_Z * 2;
  box([0, WALL_H / 2, -HALF_Z - WALL_T / 2], [wallSpanX, WALL_H, WALL_T], { mat: 'arena' });
  box([0, WALL_H / 2, HALF_Z + WALL_T / 2], [wallSpanX, WALL_H, WALL_T], { mat: 'arena' });
  box([-HALF_X - WALL_T / 2, WALL_H / 2, 0], [WALL_T, WALL_H, wallSpanZ], { mat: 'arena' });
  box([HALF_X + WALL_T / 2, WALL_H / 2, 0], [WALL_T, WALL_H, wallSpanZ], { mat: 'arena' });

  // Coping band.
  box([0, WALL_H + 0.05, -HALF_Z - WALL_T / 2], [wallSpanX + 0.12, 0.1, WALL_T + 0.12], { mat: 'arena', collide: false, bevel: false });
  box([0, WALL_H + 0.05, HALF_Z + WALL_T / 2], [wallSpanX + 0.12, 0.1, WALL_T + 0.12], { mat: 'arena', collide: false, bevel: false });
  box([-HALF_X - WALL_T / 2, WALL_H + 0.05, 0], [WALL_T + 0.12, 0.1, wallSpanZ], { mat: 'arena', collide: false, bevel: false });
  box([HALF_X + WALL_T / 2, WALL_H + 0.05, 0], [WALL_T + 0.12, 0.1, wallSpanZ], { mat: 'arena', collide: false, bevel: false });

  // Eye-height score line around the shell.
  box([0, 1.42, -HALF_Z + 0.01], [wallSpanX, 0.07, 0.04], { mat: 'trim', collide: false, bevel: false });
  box([0, 1.42, HALF_Z - 0.01], [wallSpanX, 0.07, 0.04], { mat: 'trim', collide: false, bevel: false });
  box([-HALF_X + 0.01, 1.42, 0], [0.04, 0.07, wallSpanZ], { mat: 'trim', collide: false, bevel: false });
  box([HALF_X + 0.01, 1.42, 0], [0.04, 0.07, wallSpanZ], { mat: 'trim', collide: false, bevel: false });

  // Invisible escape barrier (WALL_H -> 12 m) and roof.
  box([0, (12 + WALL_H) / 2, -HALF_Z - WALL_T / 2], [wallSpanX, 12 - WALL_H, WALL_T], { render: false });
  box([0, (12 + WALL_H) / 2, HALF_Z + WALL_T / 2], [wallSpanX, 12 - WALL_H, WALL_T], { render: false });
  box([-HALF_X - WALL_T / 2, (12 + WALL_H) / 2, 0], [WALL_T, 12 - WALL_H, wallSpanZ], { render: false });
  box([HALF_X + WALL_T / 2, (12 + WALL_H) / 2, 0], [WALL_T, 12 - WALL_H, wallSpanZ], { render: false });
  box([0, 12.1, 0], [wallSpanX, 0.2, wallSpanZ], { render: false });

  /* ------------------------------------------------------------ spawn pads --- */
  for (const sz of [-1, 1]) {
    box([0, 0.15, sz * APRON_Z], [10.4, 0.3, 5.0], { mat: 'arena' });
    box([0, 0.47, sz * PAD_CENTER_Z], [8.0, 0.34, 3.2], { mat: 'arena' });
    box([0, 0.79, sz * (HALF_Z - 0.75)], [8.4, 0.3, 0.6], { mat: 'arena' });
    for (const sx of [-1, 1]) {
      box([sx * 3.8, 0.77, sz * PAD_CENTER_Z], [0.3, 0.26, 3.2], { mat: 'trim' });
    }
    box([0, 0.646, sz * 22.95], [7.4, 0.012, 0.14], { mat: 'accent', collide: false, bevel: false });
    box([0, 0.647, sz * SPAWN_Z], [2.8, 0.012, 0.12], { mat: 'accent', collide: false, bevel: false });
    box([0, 0.647, sz * SPAWN_Z], [0.12, 0.012, 2.8], { mat: 'accent', collide: false, bevel: false });
  }

  /* ------------------------------------------------------- central pavilion --- */
  box([0, DECK_TOP - DECK_T / 2, 0], [DECK_HALF * 2, DECK_T, DECK_HALF * 2], { mat: 'arena' });
  const columnH = DECK_TOP - DECK_T;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      box([sx * DECK_COLUMN, columnH / 2, sz * DECK_COLUMN], [0.8, columnH, 0.8], { mat: 'arena' });
      box([sx * DECK_COLUMN, 1.5, sz * DECK_COLUMN], [0.9, 0.1, 0.9], { mat: 'trim', collide: false, bevel: false });
    }
  }

  // Deck edge trims.
  box([0, DECK_TOP - 0.06, -DECK_HALF + 0.06], [DECK_HALF * 2 - 0.2, 0.1, 0.1], { mat: 'trim', collide: false, bevel: false });
  box([0, DECK_TOP - 0.06, DECK_HALF - 0.06], [DECK_HALF * 2 - 0.2, 0.1, 0.1], { mat: 'trim', collide: false, bevel: false });
  box([-DECK_HALF + 0.06, DECK_TOP - 0.06, 0], [0.1, 0.1, DECK_HALF * 2 - 0.2], { mat: 'trim', collide: false, bevel: false });
  box([DECK_HALF - 0.06, DECK_TOP - 0.06, 0], [0.1, 0.1, DECK_HALF * 2 - 0.2], { mat: 'trim', collide: false, bevel: false });

  // Two-tier centre: a climbable step block under a broad tower.
  box([0, DECK_TOP + 0.3, 0], [2.8, 0.6, 2.8], { mat: 'arena' });
  box([0, DECK_TOP + 0.6 + 0.9, 0], [4.4, 1.8, 4.4], { mat: 'arenaDark' });
  box([0, DECK_TOP + 0.6 + 0.9, 0], [3.5, 1.82, 3.5], { mat: 'arena', collide: false, bevel: false });
  // Accent band around the tower base.
  for (const s of [-1, 1]) {
    box([0, DECK_TOP + 0.66, s * 2.21], [4.5, 0.1, 0.06], { mat: 'accent', collide: false, bevel: false });
    box([s * 2.21, DECK_TOP + 0.66, 0], [0.06, 0.1, 4.5], { mat: 'accent', collide: false, bevel: false });
  }

  // Pavilion ramps: 4.2 m wide, 5.2 m run, 1.15 m rise.
  ramp('z', 0, DECK_HALF + DECK_RAMP_RUN / 2, 4.2, DECK_RAMP_RUN, DECK_TOP, 0, 0.4, 'arena', 'neg');
  ramp('z', 0, -(DECK_HALF + DECK_RAMP_RUN / 2), 4.2, DECK_RAMP_RUN, DECK_TOP, 0, 0.4, 'arena', 'pos');

  // Pavilion footprint inlay.
  for (const s of [-1, 1]) {
    box([s * (DECK_HALF + 0.35), 0.026, 0], [0.12, 0.012, DECK_HALF * 2 + 0.6], { mat: 'trim', collide: false, bevel: false });
    box([0, 0.026, s * (DECK_HALF + 0.35)], [DECK_HALF * 2 + 0.6, 0.012, 0.12], { mat: 'trim', collide: false, bevel: false });
  }

  /* ------------------------------------------- four mirrored corner pads --- */
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx * PAD_X;
      const pz = sz * PAD_Z;
      box([px, PAD_TOP_CORNER / 2, pz], [PAD_W, PAD_TOP_CORNER, PAD_D], { mat: 'arena' });
      ramp('z', px, sz * (PAD_Z - PAD_D / 2 - PAD_RAMP_RUN / 2), 3.2, PAD_RAMP_RUN, PAD_TOP_CORNER, 0, 0.4, 'arena', sz > 0 ? 'pos' : 'neg');
      // Low cover on the pad, set back from the ramp landing.
      box([px + sx * 1.1, PAD_TOP_CORNER + 0.55, pz + sz * 1.0], [1.7, 1.1, 1.6], { mat: 'arenaDark' });
      box([px - sx * (PAD_W / 2 + 0.01), 0.55, pz], [0.05, 1.1, PAD_D - 0.2], { mat: 'trim', collide: false, bevel: false });
      box([px, 0.026, pz + sz * (PAD_D / 2 + 0.06)], [PAD_W - 0.2, 0.012, 0.1], { mat: 'trim', collide: false, bevel: false });
    }
  }

  /* ------------------------------------------------- four grey masses + bars --- */
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      // Tall square blocks either side of the centre. The 5 m channels to the
      // pavilion and the outer ring both stay full width.
      box([sx * 12.4, 1.5, sz * 3.4], [4.2, 3.0, 3.6], { mat: 'arenaDark' });
      box([sx * 12.4, 3.02, sz * 3.4], [4.4, 0.1, 3.8], { mat: 'trim', collide: false, bevel: false });
      // Accent strip on the inner face.
      box([sx * 10.28, 1.5, sz * 3.4], [0.05, 1.4, 2.6], { mat: 'accent', collide: false, bevel: false });

      // Long angled barricade in every quadrant.
      box([sx * 8.6, 1.2, sz * 14.0], [7.6, 2.4, 1.0], {
        mat: 'arenaDark',
        rot: [0, -sx * sz * 0.5, 0],
        bevel: false,
      });

      // Short angled barricade flanking the spawn lane.
      box([sx * 10.2, 0.8, sz * 21.2], [4.0, 1.6, 0.9], {
        mat: 'arena',
        rot: [0, -sx * sz * 0.34, 0],
        bevel: false,
      });

      // Climbable crate stack on the outer ring.
      box([sx * 4.6, 0.6, sz * 17.4], [1.6, 1.2, 1.6], { mat: 'arenaDark' });
      box([sx * 5.6, 0.35, sz * 17.0], [1.2, 0.7, 1.2], { mat: 'arena' });
      box([sx * 4.6, 0.05, sz * 17.4], [1.7, 0.1, 1.7], { mat: 'trim', collide: false, bevel: false });

      // Mid ring cover, low enough to slide into.
      box([sx * 16.8, 0.55, sz * 9.4], [2.2, 1.1, 0.9], { mat: 'arenaDark', rot: [0, sx * 0.35, 0], bevel: false });
    }
  }

  /* -------------------------------------------------- elevated side galleries --- */
  // One gallery on each side, mirrored. The inner parapet is 0.55 m: too tall
  // to walk over, low enough to jump, so the high route has a real edge.
  for (const sx of [-1, 1]) {
    const gx = sx * GAL_X;
    // Deck slab.
    box([gx, GAL_TOP - 0.15, 0], [GAL_HALF_W * 2, 0.3, GAL_HALF_Z * 2 + 0.6], { mat: 'arena' });
    // Support columns.
    for (const gz of [-GAL_HALF_Z + 1.2, 0, GAL_HALF_Z - 1.2]) {
      box([gx, (GAL_TOP - 0.3) / 2, gz], [0.6, GAL_TOP - 0.3, 0.6], { mat: 'arena' });
    }
    // Inner parapet (toward the arena floor).
    box([gx - sx * (GAL_HALF_W - 0.12), GAL_TOP + 0.275, 0], [0.24, 0.55, GAL_HALF_Z * 2 + 0.6], { mat: 'arenaDark' });
    box([gx - sx * (GAL_HALF_W - 0.12), GAL_TOP + 0.58, 0], [0.3, 0.06, GAL_HALF_Z * 2 + 0.6], { mat: 'trim', collide: false, bevel: false });
    // Outer edge rail.
    box([gx + sx * (GAL_HALF_W - 0.1), GAL_TOP + 0.2, 0], [0.16, 0.4, GAL_HALF_Z * 2 + 0.6], { mat: 'trim', collide: false, bevel: false });

    // Access ramps at both ends: 3.4 m wide, 7 m run, 2.6 m rise (20 degrees).
    for (const gz of [-1, 1]) {
      ramp(
        'z',
        gx,
        gz * (GAL_HALF_Z + GAL_RAMP_RUN / 2),
        3.4,
        GAL_RAMP_RUN,
        GAL_TOP,
        0,
        0.4,
        'arena',
        gz > 0 ? 'pos' : 'neg',
      );
      // Ramp side kerbs, so the climb reads and nobody slides off the edge.
      for (const side of [-1, 1]) {
        const kx = gx + side * 1.78;
        const kz = gz * (GAL_HALF_Z + GAL_RAMP_RUN / 2);
        box([kx, GAL_TOP / 2 + 0.15, kz], [0.14, GAL_TOP + 0.3, 0.2], { mat: 'trim', collide: false, bevel: false });
      }
    }

    // Accent line under the lip.
    box([gx, GAL_TOP - 0.32, 0], [GAL_HALF_W * 2 - 0.2, 0.06, GAL_HALF_Z * 2], { mat: 'accent', collide: false, bevel: false });
  }

  /* ------------------------------------------------------------ signage --- */
  for (const sz of [-1, 1]) {
    box([0, 3.1, sz * (HALF_Z - 0.02)], [8.4, 1.9, 0.05], { mat: 'arenaDark', collide: false, bevel: false });
    box([0, 3.1, sz * (HALF_Z - 0.05)], [7.6, 0.18, 0.04], { mat: 'accent', collide: false, bevel: false });
    box([0, 4.22, sz * (HALF_Z - 0.02)], [8.6, 0.06, 0.06], { mat: 'trim', collide: false, bevel: false });
    for (const sx of [-1, 1]) {
      box([sx * 9.2, 4.82, sz * (HALF_Z - 0.03)], [5.6, 0.14, 0.1], { mat: 'pad', collide: false, bevel: false });
    }
  }
  for (const sx of [-1, 1]) {
    box([sx * (HALF_X - 0.02), 3.1, 0], [0.05, 1.9, 8.4], { mat: 'arenaDark', collide: false, bevel: false });
    box([sx * (HALF_X - 0.05), 3.1, 0], [0.04, 0.18, 7.6], { mat: 'accent', collide: false, bevel: false });
    for (const sz of [-1, 1]) {
      box([sx * (HALF_X - 0.03), 4.82, sz * 12.4], [0.1, 0.14, 4.6], { mat: 'pad', collide: false, bevel: false });
    }
  }
  // Accent inlays on the pavers.
  for (const s of [-1, 1]) {
    box([s * 6.3, 0.028, 0], [0.1, 0.012, 11.6], { mat: 'accent', collide: false, bevel: false });
    box([0, 0.028, s * 6.3], [11.6, 0.012, 0.1], { mat: 'accent', collide: false, bevel: false });
    box([0, 0.026, s * 16.6], [0.14, 0.012, 7.2], { mat: 'accent', collide: false, bevel: false });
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

  /* ---------------------------------------------------------------- lights */
  for (const [lx, lz] of [
    [-17.2, -22.0],
    [17.2, 22.0],
    [-17.2, 22.0],
    [17.2, -22.0],
  ] as Array<[number, number]>) {
    const lamp = new THREE.PointLight(0xfff0d8, 14, 30, 2);
    lamp.position.set(lx, 5.0, lz);
    group.add(lamp);
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.18, 0.55),
      new THREE.MeshBasicMaterial({ color: 0xffe3b0 }),
    );
    cap.position.set(lx, 4.92, lz);
    group.add(cap);
  }

  // Two cool accent pools under the galleries. They break the white box into
  // warm floor / cool high ground, which is what makes the new map read at a
  // glance instead of as one grey room.
  for (const [sx, color] of [
    [-1, 0x6fe6ff],
    [1, 0xff7ad9],
  ] as Array<[number, number]>) {
    for (const gz of [-1, 1]) {
      const lamp = new THREE.PointLight(color, 9, 20, 2);
      lamp.position.set(sx * GAL_X, GAL_TOP + 1.1, gz * (GAL_HALF_Z - 1.2));
      group.add(lamp);
    }
  }

  /* ------------------------------------------------------------------ bots */
  // Open floor only, clear of the pavilion, pads, galleries and ramps. Kept
  // to the wide ring and the two spawn lanes so a bot never wakes on a slope.
  ctx.botSpawns.push(
    [0, 0, 18.2],
    [0, 0, -18.2],
    [0, 0, 11.5],
    [0, 0, -11.5],
    [7.0, 0, 18.6],
    [-7.0, 0, 18.6],
    [7.0, 0, -18.6],
    [-7.0, 0, -18.6],
    [9.0, 0, 6.0],
    [-9.0, 0, 6.0],
    [9.0, 0, -6.0],
    [-9.0, 0, -6.0],
    [7.4, 0, 0],
    [-7.4, 0, 0],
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
