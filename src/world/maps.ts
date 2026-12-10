import * as THREE from 'three';
import type { BoxDef, LadderDef, MapDef, MatKind, OobZone } from '../core/types';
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
  /** Roof ladders (Docks publishes one per building). */
  ladders?: LadderDef[];
  /** Out-of-bounds terminal with its warning timer (Docks, Bridge). */
  oob?: OobZone;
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
  // A large UV scale samples only a small patch of the brick/bark texture, so
  // the trunk reads as solid bark rather than a miniature brick column.
  block(out, x, z, 0.45 * s, 0.45 * s, 3.1 * s, 'brick', 0, { uv: 6 });
  block(out, x, z, 2.5 * s, 2.5 * s, 1.5 * s, 'grass', 3.0 * s, { collide: false, uv: 8 });
  block(out, x, z, 1.5 * s, 1.5 * s, 1.1 * s, 'grass', 4.4 * s, { collide: false, uv: 8, rot: [0, 0.6, 0] });
}

/**
 * A straight run of steps. Every rise is 0.36 m or less, so the controller
 * walks up without a jump and bots path over it. `toward` is the high end.
 * The outer side gets a stepped parapet; the inner side stays open.
 */
function stairsRun(
  out: BoxDef[],
  x: number,
  z: number,
  width: number,
  run: number,
  rise: number,
  y0 = 0,
  mat: MatKind = 'stone',
  toward: 'neg' | 'pos' = 'neg',
  parapet: 'neg' | 'pos' | null = null,
): void {
  const n = Math.max(2, Math.ceil(rise / 0.36));
  const stepRun = run / n;
  const stepRise = rise / n;
  for (let i = 0; i < n; i++) {
    const h = (i + 1) * stepRise;
    const zz = toward === 'neg'
      ? z + run / 2 - (i + 0.5) * stepRun
      : z - run / 2 + (i + 0.5) * stepRun;
    block(out, x, zz, width, stepRun + 0.03, h, mat, y0);
    if (parapet) {
      const px = parapet === 'neg' ? x - width / 2 + 0.09 : x + width / 2 - 0.09;
      block(out, px, zz, 0.18, stepRun + 0.03, h + 0.95, mat, y0);
    }
  }
}

/** Thin metal top rail with posts. Collides, so you cannot walk off a catwalk. */
function railing(
  out: BoxDef[],
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  y: number,
  mat: MatKind = 'metal',
): void {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  if (len < 0.2) return;
  const yaw = -Math.atan2(dz, dx);
  box(out, [(x0 + x1) / 2, y + 1.0, (z0 + z1) / 2], [len, 0.08, 0.08], mat, {
    rot: [0, yaw, 0],
    collide: true,
  });
  box(out, [(x0 + x1) / 2, y + 0.52, (z0 + z1) / 2], [len, 0.05, 0.05], mat, {
    rot: [0, yaw, 0],
    collide: false,
  });
  const posts = Math.max(2, Math.ceil(len / 2.2));
  for (let i = 0; i <= posts; i++) {
    const t = i / posts;
    box(out, [x0 + dx * t, y + 0.5, z0 + dz * t], [0.08, 1.0, 0.08], mat, { collide: false });
  }
}

/** Four-sided railing around a platform edge. */
function railBox(
  out: BoxDef[],
  x: number,
  z: number,
  w: number,
  d: number,
  y: number,
  mat: MatKind = 'metal',
): void {
  railing(out, x - w / 2, z - d / 2, x + w / 2, z - d / 2, y, mat);
  railing(out, x - w / 2, z + d / 2, x + w / 2, z + d / 2, y, mat);
  railing(out, x - w / 2, z - d / 2, x - w / 2, z + d / 2, y, mat);
  railing(out, x + w / 2, z - d / 2, x + w / 2, z + d / 2, y, mat);
}

/** A street lamp: pole, short arm and an emissive head. */
function lampPost(out: BoxDef[], x: number, z: number, h = 5.2, arm = 1.3): void {
  block(out, x, z, 0.22, 0.22, h, 'metal');
  block(out, x + arm / 2, z, arm, 0.16, 0.16, 'metal', h - 0.2, { collide: false });
  block(out, x + arm, z, 0.46, 0.34, 0.2, 'pad', h - 0.14, { collide: false, glow: 1 });
}

/** Traffic light on a corner, facing the junction. */
function trafficLight(out: BoxDef[], x: number, z: number, armX: number, armZ: number): void {
  block(out, x, z, 0.24, 0.24, 4.6, 'metal');
  const ax = x + armX / 2;
  const az = z + armZ / 2;
  block(out, ax, az, Math.abs(armX) + 0.16, 0.14, 0.14, 'metal', 4.4, { collide: false });
  const hx = x + armX;
  const hz = z + armZ;
  block(out, hx, hz, 0.42, 0.34, 1.05, 'arenaDark', 3.2, { collide: false });
  for (let i = 0; i < 3; i++) {
    block(out, hx, hz, 0.2, 0.06, 0.2, i === 2 ? 'pad' : 'trim', 3.32 + i * 0.31, {
      collide: false,
      glow: i === 2 ? 1 : 0,
    });
  }
}

/** A box truck: cab, cargo box, wheels. Cover you can slide under? No, over. */
function truck(out: BoxDef[], x: number, z: number, rot: number): void {
  box(out, [x, 1.55, z], [5.2, 2.3, 2.3], 'tile', { rot: [0, rot, 0] });
  box(out, [x, 2.65, z], [5.1, 0.12, 2.2], 'trim', { rot: [0, rot, 0], collide: false });
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const cabX = x + 3.2 * c;
  const cabZ = z - 3.2 * s;
  box(out, [cabX, 1.15, cabZ], [2.0, 1.7, 2.1], 'metal', { rot: [0, rot, 0] });
  box(out, [cabX, 1.75, cabZ], [1.0, 0.7, 2.0], 'glass', { rot: [0, rot, 0], collide: false });
  for (const [dx, dz] of [
    [-1.9, -1.1],
    [1.7, -1.1],
    [-1.9, 1.1],
    [1.7, 1.1],
    [3.4, -1.1],
    [3.4, 1.1],
  ] as Array<[number, number]>) {
    box(out, [x + dx * c + dz * s, 0.5, z - dx * s + dz * c], [0.86, 1.0, 0.3], 'arenaDark', {
      rot: [0, rot, 0],
      collide: false,
    });
  }
}

/**
 * A landscape sign panel, built as a canvas texture at decor time. Cheap (one
 * 512 px canvas) and it gives each map a readable name from the spawn.
 */
function addSign(
  group: THREE.Group,
  text: string,
  sub: string,
  x: number,
  y: number,
  z: number,
  rotY: number,
  w: number,
  h: number,
  bg: string,
  fg: string,
): void {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return;
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = fg;
  g.lineWidth = 10;
  g.strokeRect(14, 14, 484, 228);
  g.fillStyle = fg;
  g.font = 'bold 74px "Trebuchet MS", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 256, 106);
  g.font = 'bold 28px "Trebuchet MS", Arial, sans-serif';
  g.globalAlpha = 0.7;
  g.fillText(sub, 256, 178);
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: false }),
  );
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  mesh.name = `sign-${text}`;
  group.add(mesh);
}

/** A fence-mounted side sign with the published bottom-left / bottom-right labels. */
function addSideSign(
  group: THREE.Group,
  title: string,
  left: string,
  right: string,
  x: number,
  y: number,
  z: number,
  rotY: number,
  w: number,
  h: number,
  bg: string,
  fg: string,
): void {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return;
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = fg;
  g.lineWidth = 10;
  g.strokeRect(14, 14, 484, 228);
  g.fillStyle = fg;
  g.font = 'bold 74px "Trebuchet MS", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(title, 256, 96);
  g.font = 'bold 28px "Trebuchet MS", Arial, sans-serif';
  g.textAlign = 'left';
  g.fillText(left, 26, 212);
  g.textAlign = 'right';
  g.fillText(right, 486, 212);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: false }),
  );
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  mesh.name = `sign-${title}`;
  group.add(mesh);
}

/** Two posts and a frame for a landscape billboard. The panel is a decor sign. */
function billboardFrame(out: BoxDef[], x: number, z: number, w: number): void {
  for (const s of [-1, 1]) {
    block(out, x + s * (w / 2 - 0.4), z, 0.32, 0.32, 7.0, 'metal');
  }
  block(out, x, z, w + 0.5, 0.24, 0.24, 'metal', 3.6, { collide: false });
  block(out, x, z, w + 0.5, 0.24, 0.24, 'metal', 7.2, { collide: false });
  for (const s of [-1, 1]) {
    block(out, x + s * (w / 2 + 0.1), z, 0.24, 0.24, 3.8, 'metal', 3.6, { collide: false });
  }
}

/**
 * Local light rig for one open-air map. It lives inside the map group, so it
 * switches off with the group when another map is selected. Low intensities:
 * the shared sky already lights the map; this only adds mood and lamp pools.
 */
function addThemeLights(
  group: THREE.Group,
  sky: number,
  ground: number,
  spots: Array<[number, number, number, number, number]>,
): void {
  const hemi = new THREE.HemisphereLight(sky, ground, 0.16);
  hemi.position.set(0, 26, 0);
  group.add(hemi);
  for (const [x, y, z, intensity, color] of spots) {
    const light = new THREE.PointLight(color, intensity, 24, 2);
    light.position.set(x, y, z);
    group.add(light);
  }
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

const CROSS_HALF = 27;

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

  // Central plaza: a real two-tier fountain. The rim is cover; the water is a
  // landmark you can call out from either spawn, and the open ring around it
  // keeps the crossing clear.
  block(out, 0, 0, 7.6, 7.6, 0.4, 'stone');
  // Rim walls, 0.55 m above the plinth.
  block(out, 0, -3.5, 7.6, 0.6, 0.55, 'stone', 0.4);
  block(out, 0, 3.5, 7.6, 0.6, 0.55, 'stone', 0.4);
  block(out, -3.5, 0, 0.6, 6.4, 0.55, 'stone', 0.4);
  block(out, 3.5, 0, 0.6, 6.4, 0.55, 'stone', 0.4);
  block(out, 0, 0, 6.4, 6.4, 0.34, 'water', 0.4, { collide: false });
  // Centrepiece: a stone pedestal and two bowls.
  block(out, 0, 0, 1.5, 1.5, 1.0, 'stone', 0.4);
  block(out, 0, 0, 2.9, 2.9, 0.18, 'stone', 1.4);
  block(out, 0, 0, 0.8, 0.8, 0.8, 'stone', 1.58);
  block(out, 0, 0, 1.8, 1.8, 0.14, 'stone', 2.38);
  for (const s of [-1, 1]) {
    block(out, s * 1.2, 0, 0.1, 0.1, 1.0, 'glass', 2.45, { collide: false });
    block(out, 0, s * 1.2, 0.1, 0.1, 1.0, 'glass', 2.45, { collide: false });
  }
  // Bench ring and four plaza trees.
  for (const s of [-1, 1]) {
    block(out, s * 5.0, 0, 2.6, 0.7, 0.55, 'stone');
    block(out, 0, s * 5.0, 0.7, 2.6, 0.55, 'stone');
  }
  for (const [tx, tz] of [
    [-5.6, -5.6],
    [5.6, -5.6],
    [-5.6, 5.6],
    [5.6, 5.6],
  ] as Array<[number, number]>) {
    tree(out, tx, tz, 0.8);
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
      // Rooftop clutter: an AC unit and a crate. Both are cover up there.
      block(out, cx + sx * 1.8, cz + sz * 2.4, 2.4, 1.5, 1.1, 'metal', 6.4);
      block(out, cx - sx * 2.8, cz - sz * 2.6, 1.4, 1.4, 1.2, 'arenaDark', 6.4);
      block(out, cx - sx * 2.8, cz - sz * 2.6, 1.5, 1.5, 0.08, 'trim', 7.6, { collide: false });
    }
  }

  // Outer city blocks: four more buildings in the new ring between the old
  // corner shops and the hedge. They give the map a second street loop, extra
  // doorways to fight through and rooftop cover, without walling off the roads.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const ox = sx * 22.4;
      const oz = sz * 22.4;
      building(out, ox, oz, 7.2, 7.2, 5.0, sz > 0 ? 'brick' : 'stone', sz > 0 ? 'north' : 'south', 'roof');
      // Low planter and a tree on the corner facing the road, so the new ring
      // has cover at ground level as well.
      block(out, ox - sx * 4.4, oz, 1.6, 3.2, 0.9, 'stone');
      block(out, ox - sx * 4.4, oz, 1.3, 2.9, 0.25, 'grass', 0.9, { collide: false });
      tree(out, ox - sx * 4.4, oz + sz * 2.6, 0.68);
    }
  }

  // Two rooftop routes, one beside each spawn. A stepped stone stair on the
  // outer edge climbs to a roof at 6.4 m; the stair is 0.36 m per step so it
  // is a route, not a wall. The other two roofs get a water tank and vents.
  stairsRun(out, -19.0, -12.2, 1.8, 8.8, 6.4, 0, 'stone', 'neg', 'neg');
  block(out, -19.0, -16.9, 1.8, 1.4, 6.55, 'stone', 0, { uv: 2 });
  stairsRun(out, 19.0, 12.2, 1.8, 8.8, 6.4, 0, 'stone', 'pos', 'pos');
  block(out, 19.0, 16.9, 1.8, 1.4, 6.55, 'stone', 0, { uv: 2 });
  // Water tank on the north-west roof (landmark seen from the south spawn).
  block(out, -13.1, 15.0, 2.6, 2.6, 1.8, 'metal', 6.4);
  block(out, -13.1, 15.0, 2.8, 2.8, 0.14, 'trim', 8.2, { collide: false });
  for (const s of [-1, 1]) {
    block(out, -13.1 + s * 0.9, 13.9, 0.22, 0.22, 1.4, 'metal', 6.4);
  }
  // Stair landing markers, so the route reads from the ground.
  for (const s of [-1, 1]) {
    block(out, s * 19.0, s * 6.9, 1.8, 0.22, 0.06, 'pad', 0.02, { collide: false, glow: 1 });
  }

  // Bus shelters on the grass verges, clear of the road and the crossing.
  for (const s of [-1, 1]) {
    const bx = s * 10.6;
    for (const bz of [-3.2, 3.2]) {
      block(out, bx, bz, 3.4, 0.18, 2.5, 'metal', 0, { collide: false });
      block(out, bx, bz, 3.6, 1.8, 0.14, 'roof', 2.55);
      block(out, bx, bz + 0.9, 2.8, 0.6, 0.45, 'stone');
      for (const px of [-1.6, 1.6]) {
        block(out, bx + px, bz, 0.14, 0.14, 2.6, 'metal');
      }
    }
  }

  // Parked cars: cover on the road, never blocking the crossing. The truck is
  // the north-road landmark; the centre lane stays open on both approaches.
  car(out, 0, 5.4, 0, 'red');
  car(out, -5.6, 0, Math.PI / 2, 'metal');
  car(out, 5.4, -8.6, 0, 'accent');
  car(out, -13.4, 9.2, 0.18, 'arenaDark');
  truck(out, 3.0, 12.8, 0);
  // Jersey barriers shape a slide lane on each approach, with a 5 m gap in the
  // middle. They are low enough to slide-jump over and high enough for cover.
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) {
      block(out, sx * 4.6, sz * 10.6, 3.2, 0.7, 0.95, 'stone');
      block(out, sx * 4.6, sz * 10.6, 3.3, 0.8, 0.12, 'trim', 0.95, { collide: false });
    }
  }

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

  // Street lamps and traffic lights at the intersection. The lamps aim into
  // the road so the crossing reads at night-lit contrast without fog.
  for (const [lx, lz, dir] of [
    [-9.6, -9.6, 1],
    [9.6, -9.6, -1],
    [-9.6, 9.6, 1],
    [9.6, 9.6, -1],
  ] as Array<[number, number, number]>) {
    lampPost(out, lx, lz, 5.4, dir * 1.3);
  }
  for (const [tx, tz] of [
    [-7.9, -7.9],
    [7.9, -7.9],
    [-7.9, 7.9],
    [7.9, 7.9],
  ] as Array<[number, number]>) {
    trafficLight(out, tx, tz, tx > 0 ? -2.4 : 2.4, 0);
  }
  // Four road lamps on the long approaches.
  for (const [lx, lz] of [
    [-10.2, 15.2],
    [10.2, -15.2],
    [-10.2, -15.2],
    [10.2, 15.2],
  ] as Array<[number, number]>) {
    lampPost(out, lx, lz, 5.0, lx > 0 ? -1.2 : 1.2);
  }
  // Map billboard on the north edge, facing the south spawn. The panel is a
  // decor sign; the frame and posts are real collision.
  billboardFrame(out, -9.0, 26.3, 9.0);

  return out;
}

/* -------------------------------------------------------------------------- */
/* DOCKS                                                                      */
/* -------------------------------------------------------------------------- */

const DOCK_HALF_X = 25;
const DOCK_HALF_Z = 20;

/** The four warehouses. The page: four buildings, each with an interior and a
 * ladder to the roof. */
export const DOCK_BUILDINGS: ReadonlyArray<readonly [number, number]> = [
  [-13.2, -9.8],
  [13.2, -9.8],
  [-13.2, 9.8],
  [13.2, 9.8],
];

/** Published barrels sit in the centre of the map. The page publishes no
 * count, radius or placement, so this layout is this repo's model. */
export const DOCK_BARRELS: ReadonlyArray<readonly [number, number]> = [
  [0, -2.2],
  [2.4, 1.2],
  [-2.4, 2.4],
  [1.0, 4.6],
  [-3.4, -1.4],
  [3.2, -3.6],
];

/** One ladder on each warehouse, from the apron to the 5.9 m roof. */
export const DOCK_LADDERS: LadderDef[] = [
  { x: -18.55, z: -9.8, baseY: 0, topY: 5.9, into: [1, 0] },
  { x: 18.55, z: -9.8, baseY: 0, topY: 5.9, into: [-1, 0] },
  { x: -13.2, z: 5.85, baseY: 0, topY: 5.9, into: [0, 1] },
  { x: 13.2, z: 5.85, baseY: 0, topY: 5.9, into: [0, 1] },
];

/** The out-of-bounds container terminal beyond the north parapet. The page
 * says entering it begins the warning; Bridge publishes the 4 s / 7 beeps. */
export const DOCK_OOB: OobZone = {
  min: [2, 20],
  max: [24, 31],
  seconds: 4,
  beeps: 7,
};

function ladderVisual(out: BoxDef[], x: number, z: number, top: number, axis: 'x' | 'z'): void {
  const off = (a: number, s: number): [number, number] =>
    axis === 'x' ? [x + a, z + s * 0.3] : [x + s * 0.3, z + a];
  for (const s of [-1, 1]) {
    const [rx, rz] = off(0.07, s);
    block(out, rx, rz, 0.08, 0.08, top, 'metal', 0, { collide: false });
  }
  for (let y = 0.3; y < top; y += 0.34) {
    const [rx, rz] = off(0.07, 0);
    if (axis === 'x') block(out, rx, rz, 0.1, 0.66, 0.06, 'trim', y, { collide: false });
    else block(out, rx, rz, 0.66, 0.1, 0.06, 'trim', y, { collide: false });
  }
}

/**
 * The quay seal with one opening: the north gap at x 7..13 leads onto the
 * published out-of-bounds container terminal. Every other edge is walled to
 * the same 9 m as the old invisible seal, and the ceiling only covers the
 * quay, so the terminal is open sky.
 */
function docksSeal(out: BoxDef[]): void {
  const h = 9;
  box(out, [0, h / 2, -DOCK_HALF_Z - 0.5], [DOCK_HALF_X * 2 + 1, h, 1], 'stone', { render: false });
  box(out, [-DOCK_HALF_X - 0.5, h / 2, 0], [1, h, DOCK_HALF_Z * 2], 'stone', { render: false });
  box(out, [DOCK_HALF_X + 0.5, h / 2, 0], [1, h, DOCK_HALF_Z * 2], 'stone', { render: false });
  // North wall split around the terminal corridor (x 7..13).
  box(out, [-9, h / 2, DOCK_HALF_Z + 0.5], [32, h, 1], 'stone', { render: false });
  box(out, [19, h / 2, DOCK_HALF_Z + 0.5], [12, h, 1], 'stone', { render: false });
  box(out, [0, h + 0.2, 0], [DOCK_HALF_X * 2 + 1, 0.4, DOCK_HALF_Z * 2 + 1], 'stone', { render: false });
}

export function docksLayout(): BoxDef[] {
  const out: BoxDef[] = [];
  docksSeal(out);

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
  // The north parapet breaks at x 7..13 for the terminal walkway; every other
  // edge stays solid. Splitting it is what makes the published terminal
  // reachable instead of a sealed decoration.
  block(out, 0, -(DOCK_HALF_Z - 0.2), DOCK_HALF_X * 2 - 0.4, 0.32, 1.0, 'metal');
  block(out, -9, DOCK_HALF_Z - 0.2, 32, 0.32, 1.0, 'metal');
  block(out, 19, DOCK_HALF_Z - 0.2, 12, 0.32, 1.0, 'metal');
  for (const s of [-1, 1]) {
    block(out, s * (DOCK_HALF_X - 0.2), 0, 0.32, DOCK_HALF_Z * 2 - 0.4, 1.0, 'metal');
  }
  // Bollards.
  for (let i = -4; i <= 4; i++) {
    for (const s of [-1, 1]) {
      block(out, i * 4.6, s * (DOCK_HALF_Z - 0.85), 0.5, 0.5, 0.55, 'arenaDark');
    }
  }

  // Four warehouses in the corners, doors facing the yard. Every one has an
  // interior and a ladder to its roof (the page's trivia).
  for (const [cx, cz] of DOCK_BUILDINGS) {
    const sx = Math.sign(cx);
    const sz = Math.sign(cz);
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
  for (const l of DOCK_LADDERS) {
    ladderVisual(out, l.x, l.z, l.topY, Math.abs(l.into[0]) > 0 ? 'x' : 'z');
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
    // Container detail: a door end, two side rails and the corner castings.
    // Purely visual, but it is the difference between a coloured box and a
    // shipping container at ten metres.
    box(out, [x + 3.13, y + 1.3, z], [0.1, 2.3, 2.4], 'trim', { collide: false });
    for (const sz of [-1, 1]) {
      box(out, [x, y + 0.28, z + sz * 1.33], [6.2, 0.09, 0.09], 'trim', { collide: false });
      box(out, [x, y + 2.22, z + sz * 1.33], [6.2, 0.09, 0.09], 'trim', { collide: false });
      box(out, [x - 2.98, y + 1.25, z + sz * 1.25], [0.14, 2.5, 0.14], 'trim', { collide: false });
    }
  }
  // Crate stairs beside each stack.
  for (const s of [-1, 1]) {
    block(out, s * 4.9, 6.8, 1.5, 1.5, 0.7, 'arenaDark');
    block(out, s * 4.9, 7.8, 1.5, 1.5, 1.35, 'arenaDark');
  }

  /* --------------------------------------------------- rooftop container run */
  // The quay's high route: a stair on the outer edge of each north warehouse
  // climbs to the roof (5.9 m), and a railed catwalk spans the central gap so
  // both roof pairs connect. It is the answer to the containers below.
  for (const sx of [-1, 1]) {
    stairsRun(out, sx * 19.3, 9.4, 1.8, 8.4, 5.9, 0, 'stone', 'pos', sx > 0 ? 'pos' : 'neg');
    // Catwalk between the north and south warehouse roofs.
    block(out, sx * 13.2, 0, 1.7, 12.0, 0.22, 'metal', 5.68);
    block(out, sx * 13.2, 0, 1.9, 12.2, 0.08, 'trim', 5.9, { collide: false });
    railing(out, sx * 12.35, -6, sx * 12.35, 6, 5.9);
    railing(out, sx * 14.05, -6, sx * 14.05, 6, 5.9);
    for (const sz of [-1, 1]) {
      block(out, sx * 13.2, sz * 4.0, 0.34, 0.34, 5.68, 'metal');
    }
    // Roof cover: a vent block and a crate on each roof, so the high ground
    // has a fight on it instead of a clean sniping line.
    for (const sz of [-1, 1]) {
      block(out, sx * 13.2 + sx * 1.9, sz * 9.8, 2.4, 1.6, 1.2, 'metal', 5.9);
      block(out, sx * 13.2 - sx * 2.2, sz * 11.6, 1.4, 1.4, 1.1, 'arenaDark', 5.9);
    }
    // Ladder rungs on the roof end (decor only).
    for (let i = 0; i < 6; i++) {
      box(out, [sx * 19.0, 0.6 + i * 0.9, 12.9], [0.7, 0.08, 0.08], 'trim', { collide: false });
    }
  }

  // Loading-dock props: a forklift and two pallet stacks, all real cover.
  block(out, -13.4, -1.6, 2.2, 1.4, 1.5, 'accent');
  block(out, -13.4, -0.7, 0.24, 0.24, 2.6, 'metal');
  block(out, -13.4, -1.6, 0.3, 0.3, 0.5, 'arenaDark', 1.5, { collide: false });
  for (const s of [-1, 1]) {
    block(out, -15.6 + s * 1.6, 2.9, 1.3, 1.2, 0.55, 'roof');
    block(out, -15.6 + s * 1.6, 2.9, 1.2, 1.1, 0.5, 'arenaDark', 0.55);
  }
  // Mooring line posts along the quay front.
  for (let i = -3; i <= 3; i++) {
    for (const s of [-1, 1]) {
      block(out, i * 6.0, s * 15.1, 0.34, 0.34, 0.72, 'arenaDark');
      box(out, [i * 6.0, 0.74, s * 15.1], [0.44, 0.06, 0.44], 'trim', { collide: false });
    }
  }
  // Dock lamps, warm pools on the working apron.
  for (const [lx, lz] of [
    [-4.0, 15.2],
    [4.0, 15.2],
    [-4.0, -15.2],
    [4.0, -15.2],
    [19.6, 2.0],
    [-19.6, -2.0],
  ] as Array<[number, number]>) {
    lampPost(out, lx, lz, 5.0, lx > 0 ? -1.2 : 1.2);
  }

  // Harbour crane: tower, boom, cable and hook. It stands in the open gap
  // between the east warehouses, so the tower never clips a roof.
  block(out, 17.5, 0, 2.4, 2.4, 1.0, 'stone');
  block(out, 17.5, 0, 1.1, 1.1, 14.0, 'metal');
  box(out, [12.1, 14.2, 0], [11.0, 0.55, 0.9], 'metal', { collide: false });
  box(out, [7.9, 14.2, 0], [1.6, 1.2, 1.8], 'arenaDark', { collide: false });
  box(out, [7.9, 9.6, 0], [0.08, 8.6, 0.08], 'metal', { collide: false });
  block(out, 7.9, 0, 0.7, 0.7, 0.7, 'metal', 5.0, { collide: false });
  // Operator cabin and warning bands on the tower.
  block(out, 17.5, 0, 2.4, 2.0, 2.0, 'arenaDark', 10.6);
  block(out, 17.5, 0, 2.5, 1.2, 0.8, 'glass', 11.1, { collide: false });
  for (const h of [3.0, 7.0, 11.0]) {
    block(out, 17.5, 0, 1.3, 1.3, 0.55, 'red', h, { collide: false });
  }
  box(out, [17.5, 14.9, 0], [0.12, 0.12, 2.6], 'pad', { collide: false, glow: 1 });

  // Spawn markings on the two apron ends.
  for (const sz of [-1, 1]) {
    box(out, [0, 0.045, sz * 13.1], [7.0, 0.03, 3.4], 'accent', { collide: false });
    box(out, [0, 0.047, sz * 13.1], [4.6, 0.02, 0.14], 'arenaDark', { collide: false });
  }
  // Freestanding dock sign at the north quay, off the spawn lane, facing the
  // south spawn so it reads as soon as the round starts.
  for (const s of [-1, 1]) {
    block(out, -8 + s * 2.7, 15.0, 0.3, 0.3, 4.4, 'metal');
  }
  block(out, -8, 15.0, 6.0, 0.26, 0.26, 'metal', 4.1, { collide: false });
  block(out, -8, 15.0, 6.0, 0.26, 0.26, 'metal', 1.9, { collide: false });

  // Explosive Barrels in the centre yard. Their collision boxes are tagged so
  // an exploded barrel can be removed from the collision world; the barrel
  // meshes themselves are built by ExplosiveBarrels so they can disappear.
  DOCK_BARRELS.forEach(([x, z], i) => {
    box(out, [x, 0.6, z], [0.9, 1.2, 0.9], 'red', { render: false, tag: `barrel:${i}` });
  });

  /* ------------------------------------------------- out-of-bounds terminal -- */
  // Connected beyond the north parapet through a 6 m gap. Entering this area
  // starts the published warning screen and the 4 s kill timer.
  box(out, [13, -0.5, 25.5], [22, 1, 11], 'stone');
  box(out, [10, -0.5, 24.5], [6, 1, 9], 'stone');
  for (const s of [-1, 1]) {
    block(out, s > 0 ? 24.5 : 1.5, 25.5, 1, 11, 1.1, 'stone');
  }
  block(out, 13, 31, 23, 1, 1.1, 'stone');
  // Terminal lane paint and a warning stripe at the entrance.
  decal(out, 13, 25.5, 18, 0.16, 'trim', 0.04);
  box(out, [10, 0.04, 20.6], [5.6, 0.03, 0.7], 'pad', { collide: false, glow: 1 });
  // Cargo container stacks (four stacks, two high) and the red crane.
  for (const [x, z, m] of [
    [5.5, 24.5, 'red'],
    [9.0, 27.4, 'accent'],
    [15.0, 24.5, 'metal'],
    [16.8, 27.4, 'red'],
  ] as Array<[number, number, MatKind]>) {
    block(out, x, z, 6.0, 2.4, 2.5, m, 0);
    block(out, x, z, 6.0, 2.4, 2.5, m, 2.5);
  }
  // Red crane: base, tower, boom, cable and hook.
  block(out, 22.0, 29.2, 2.6, 2.6, 0.9, 'stone');
  block(out, 22.0, 29.2, 1.1, 1.1, 13.5, 'red');
  box(out, [17.2, 13.8, 29.2], [9.6, 0.55, 0.8], 'red', { collide: false });
  box(out, [12.7, 13.8, 29.2], [1.2, 0.9, 1.2], 'arenaDark', { collide: false });
  box(out, [12.7, 9.6, 29.2], [0.08, 7.6, 0.08], 'metal', { collide: false });
  block(out, 12.7, 29.2, 0.6, 0.6, 0.6, 'metal', 5.4, { collide: false });

  return out;
}

/* -------------------------------------------------------------------------- */
/* BRIDGE                                                                     */
/* -------------------------------------------------------------------------- */

const BRIDGE_HALF_X = 10.5;
const BRIDGE_HALF_Z = 24;

/** Bridge's published out-of-bounds rule: the deck is playable, everything
 * outside it is the OOB area. 4 s and 7 beeps, exactly as the page states. */
export const BRIDGE_OOB: OobZone = {
  min: [-BRIDGE_HALF_X - 0.1, -BRIDGE_HALF_Z],
  max: [BRIDGE_HALF_X + 0.1, BRIDGE_HALF_Z],
  seconds: 4,
  beeps: 7,
  invert: true,
};

/** The published centre landmark: a yellow bus with "안녕하세요" on its side. */
export const BRIDGE_BUS = { x: 0, z: 0, width: 2.6, length: 8.4, height: 2.1 };

/** Each spawn sits between a pillar (east) and a roadside barrier (west). */
export const BRIDGE_SPAWN_PROPS = { pillarX: 2.6, barrierX: -2.6 };

/** The two published team sides. */
export const BRIDGE_TEXT = {
  bus: '안녕하세요',
  setting: 'SEOUL · HANGANG',
  training: 'TRAINING GROUNDS',
  allySide: 'ALLY SIDE',
  enemySide: 'ENEMY SIDE',
  guide: 'SENSEI & CO',
  barrier: 'PROPERTY OF SENSEI & CO',
  highway: 'SEOUL',
};
export const BRIDGE_SIDES = { ally: 'SENSEI & CO', enemy: 'ENEMY' };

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

  // Central gantry: two columns and a crossbeam. The published yellow bus is
  // the centre landmark, so the old toll island and booth are gone.
  for (const sx of [-1, 1]) {
    block(out, sx * 5.1, 0, 0.9, 0.9, 7.4, 'metal');
    block(out, sx * 5.1, 0, 1.8, 1.8, 0.7, 'stone');
  }
  box(out, [0, 7.6, 0], [11.4, 1.1, 1.1], 'metal');
  block(out, 0, 0, 1.8, 1.0, 0.8, 'accent', 7.1, { collide: false });
  // The bus: body, window bands, wheels, bumpers and lights. It is real cover
  // in the middle of the deck, exactly where the page puts it.
  block(out, BRIDGE_BUS.x, BRIDGE_BUS.z, BRIDGE_BUS.width, BRIDGE_BUS.length, BRIDGE_BUS.height, 'accent', 0.35);
  for (const sx of [-1, 1]) {
    block(out, sx * 1.31, 0, 0.04, 6.6, 0.72, 'glass', 1.18, { collide: false });
    for (const sz of [-1, 1]) {
      box(out, [sx * 1.28, 0.42, sz * 2.6], [0.24, 0.7, 0.7], 'arenaDark', { collide: false });
    }
    box(out, [sx * 1.3, 0.55, -4.2], [0.28, 0.22, 0.16], 'pad', { collide: false, glow: 1 });
  }
  for (const sz of [-1, 1]) {
    box(out, [0, 1.25, sz * 4.21], [2.2, 0.72, 0.04], 'glass', { collide: false });
    block(out, 0, sz * 4.3, 2.4, 0.18, 0.28, 'arenaDark', 0.35);
  }
  block(out, 0, 0, 2.3, 7.8, 0.12, 'trim', 2.45, { collide: false });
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

  /* ------------------------------------------------- maintenance walkways --- */
  // A railed walkway over each sidewalk at 2.8 m, with stairs at both ends.
  // It gives the bridge vertical play and a clean sightline over the deck
  // without closing the road.
  for (const sx of [-1, 1]) {
    block(out, sx * 8.75, 0, 1.3, 14.0, 0.18, 'metal', 2.62);
    block(out, sx * 8.75, 0, 1.5, 14.2, 0.06, 'trim', 2.8, { collide: false });
    railing(out, sx * 9.4, -7, sx * 9.4, 7, 2.8);
    railing(out, sx * 8.1, -7, sx * 8.1, 7, 2.8);
    for (const sz of [-1, 1]) {
      stairsRun(out, sx * 8.75, sz * 9.9, 1.3, 5.8, 2.8, 0, 'metal', sz > 0 ? 'neg' : 'pos', sx > 0 ? 'pos' : 'neg');
      block(out, sx * 8.75, sz * 3.4, 1.1, 1.0, 0.9, 'arenaDark', 2.8);
    }
    for (const sz of [-1, 1]) {
      block(out, sx * 8.75, sz * 6.4, 0.28, 0.28, 2.62, 'metal');
      block(out, sx * 8.75, sz * 0.0, 0.28, 0.28, 2.62, 'metal');
    }
  }

  // Traffic: a box truck and three cars on the deck. They are cover and a
  // slide-jump hop, and they sell the road far better than empty lane paint.
  truck(out, -3.0, 8.4, 0);
  car(out, 3.4, 6.2, Math.PI, 'red');
  car(out, -3.6, -6.6, 0, 'accent');
  car(out, 3.6, -9.4, 0, 'metal');
  // Concrete lane barriers on the deck, mirrored, with a clear 4 m centre.
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) {
      block(out, sx * 4.4, sz * 4.6, 2.4, 0.6, 0.85, 'stone');
      block(out, sx * 4.4, sz * 4.6, 2.5, 0.7, 0.1, 'trim', 0.85, { collide: false });
    }
  }
  // Traffic cones along the centre, small and non-blocking, outside the bus.
  for (let i = -5; i <= 5; i++) {
    if (Math.abs(i * 2.6) < 5) continue;
    box(out, [0, 0.18, i * 2.6], [0.22, 0.36, 0.22], 'accent', { collide: false });
  }
  // Portal warning lamps.
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) {
      block(out, sx * 7.2, sz * 11, 0.28, 0.28, 0.28, 'red', 8.62, { collide: false });
    }
  }
  // Land-end cover and lamps, so the spawn plate is not a bare slab.
  for (const sz of [-1, 1]) {
    for (const sx of [-1, 1]) {
      block(out, sx * 7.2, sz * 20.2, 1.6, 1.6, 1.2, 'arenaDark');
      lampPost(out, sx * 8.2, sz * 19.0, 5.0, sx > 0 ? -1.2 : 1.2);
    }
    block(out, 0, sz * 23.4, 4.2, 0.3, 0.3, 'metal', 4.2, { collide: false });
  }

  // Spawn pads on the land at both ends, each between a pillar and a roadside
  // barrier (the page's spawn description).
  for (const sz of [-1, 1]) {
    block(out, 0, sz * 21.6, 7.0, 3.2, 0.28, 'stone');
    decal(out, 0, sz * 21.6, 5.4, 0.16, 'accent', 0.34);
    decal(out, 0, sz * 21.6, 0.16, 2.4, 'accent', 0.34);
    block(out, BRIDGE_SPAWN_PROPS.pillarX, sz * 21.6, 0.9, 0.9, 2.6, 'metal');
    block(out, BRIDGE_SPAWN_PROPS.barrierX, sz * 21.6, 3.0, 0.7, 0.85, 'stone');
    // Warning stripe at the published out-of-bounds line.
    decal(out, 0, sz * 24.4, 12, 0.4, 'pad', 0.04);
    // Fence behind each side sign, so the panel reads as fence-mounted. It is
    // decor only: the seal wall is the hard boundary, and the published OOB
    // line at z ±24 must stay reachable on foot.
    for (let i = -2; i <= 2; i++) {
      block(out, i * 2.55, sz * 24.35, 0.14, 0.14, 2.5, 'metal', 0, { collide: false });
    }
    for (const y of [0.9, 1.9]) {
      block(out, 0, sz * 24.35, 10.2, 0.12, 0.12, 'metal', y, { collide: false });
    }
    if (sz < 0) {
      // The published guide sign on Sensei's side of the south land.
      for (const sx of [-1, 1]) {
        block(out, -6.6 + sx * 1.3, -20.0, 0.12, 0.12, 2.2, 'metal');
      }
    }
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
    ladders: spec.ladders,
    oob: spec.oob,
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
    tagline: 'Clean and mirrored, now twice the size. Two side galleries, a high route and a big central pavilion.',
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
    spawn: [0, 0.02, -23.4],
    spawnYaw: Math.PI,
    opponentSpawn: [0, 0.02, 23.4],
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
      [-22.6, 0, -8.0],
      [22.6, 0, 8.0],
      [-22.6, 0, 8.0],
      [22.6, 0, -8.0],
    ],
    botBounds: { min: [-CROSS_HALF + 1, 0, -CROSS_HALF + 1], max: [CROSS_HALF - 1, 9, CROSS_HALF - 1] },
    decor: (group) => {
      addDistant(group, [
        { pos: [-46, 3, -34], size: [30, 6, 18], color: 0x4f7a42 },
        { pos: [48, 2, 30], size: [26, 4, 22], color: 0x557f45 },
        { pos: [40, 8, -44], size: [18, 16, 14], color: 0x8a9099 },
        { pos: [-40, 6, 42], size: [16, 12, 16], color: 0x9c5246 },
        { pos: [44, 3, -18], size: [14, 5, 10], color: 0x6f8f5a },
      ]);
      addSign(group, 'CROSSROADS', 'DOWNTOWN · 03', -9.0, 5.45, 26.25, Math.PI, 9.0, 4.4, '#111722', '#7fd06a');
      addThemeLights(group, 0xd9e8ff, 0x596a4a, [
        [-9.6, 4.8, -9.6, 26, 0xffd9a0],
        [9.6, 4.8, 9.6, 26, 0xffd9a0],
        [-10.2, 4.4, 15.2, 20, 0xffd9a0],
        [10.2, 4.4, -15.2, 20, 0xffd9a0],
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
    ladders: DOCK_LADDERS,
    oob: DOCK_OOB,
    spawn: [0, 0.02, -17.4],
    spawnYaw: Math.PI,
    opponentSpawn: [0, 0.02, 17.4],
    opponentYaw: 0,
    botSpawns: [
      [0, 0, 9.0],
      [0, 0, -9.0],
      [-1.2, 0, 0],
      [4.6, 0, -2.0],
      [-11.6, 0, 0],
      [-2.4, 0, 3.8],
      [-4.6, 0, 9.6],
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
        // Cargo ship at anchor beyond the west parapet: hull, deck, bridge and
        // two container rows. It is the map's far landmark.
        { pos: [-42, -1.2, 6], size: [16, 4.4, 40], color: 0x6d2f2a },
        { pos: [-42, 1.4, 6], size: [15, 1.0, 38], color: 0x2c3745 },
        { pos: [-42, 3.0, -8], size: [10, 5.4, 7], color: 0xd9dee5 },
        { pos: [-42, 5.9, -8], size: [7, 1.4, 5], color: 0xeef2f6 },
        { pos: [-42.5, 3.0, 2], size: [12, 2.6, 6], color: 0x9c5246 },
        { pos: [-42.5, 3.0, 9], size: [12, 2.6, 6], color: 0x3e6a78 },
        { pos: [-42.5, 5.6, 2], size: [11, 2.2, 5], color: 0x4f7a42 },
        // Lighthouse on the far point.
        { pos: [27, 5, 26], size: [3.2, 16, 3.2], color: 0xe7ebf0 },
        { pos: [27, 13.6, 26], size: [3.6, 0.6, 3.6], color: 0x9c5246 },
        { pos: [27, 14.4, 26], size: [2.4, 1.6, 2.4], color: 0xfff2b0 },
      ]);
      addSign(group, 'DOCKS', 'BERTH 04 · NO WAKE', -8, 3.35, 14.84, Math.PI, 5.4, 2.3, '#101820', '#54c8e8');
      addThemeLights(group, 0xcfe4f7, 0x3c4a54, [
        [-4, 4.6, 15.2, 24, 0xffd39a],
        [4, 4.6, -15.2, 24, 0xffd39a],
        [19.6, 4.6, 2.0, 22, 0xffd39a],
        [-19.6, 4.6, -2.0, 22, 0xffd39a],
        [17.5, 13.0, 0, 60, 0x9fd8ff],
      ]);
    },
};

export const BRIDGE_SPEC: MapSpec = {
    id: 'bridge',
    name: 'Bridge',
    tagline: 'Mirrored road bridge over a river. Hold the centre gantry.',
    difficulty: 'Easy',
    accent: '#ff8a5c',
    layout: bridgeLayout(),
    oob: BRIDGE_OOB,
    spawn: [0, 0.3, -21.6],
    spawnYaw: Math.PI,
    opponentSpawn: [0, 0.3, 21.6],
    opponentYaw: 0,
    botSpawns: [
      [0, 0, 16.4],
      [0, 0, -16.4],
      [-6.4, 0, 8.6],
      [6.4, 0, -8.6],
      [-6.6, 0, -2.6],
      [5.6, 0, 2.2],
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
        // River traffic and a city skyline on the far banks.
        { pos: [-18, -4.2, 6], size: [8, 2.2, 18], color: 0x384452 },
        { pos: [-18, -2.6, 2], size: [6, 2.0, 5], color: 0xb9c2cc },
        { pos: [20, -4.4, -10], size: [9, 2.0, 14], color: 0x5a3a35 },
        { pos: [-44, 10, -26], size: [10, 26, 10], color: 0x54606f },
        { pos: [-48, 6, -12], size: [8, 18, 8], color: 0x495463 },
        { pos: [46, 8, 30], size: [12, 22, 12], color: 0x505b6a },
      ]);
      addSign(group, 'BRIDGE', 'RIVER CROSSING · 01', 0, 7.55, -0.62, Math.PI, 5.6, 1.6, '#121a22', '#ff8a5c');
      // The two published team sides: fence-mounted, with "Training Grounds"
      // bottom-left and the side label bottom-right.
      addSideSign(group, BRIDGE_SIDES.ally, BRIDGE_TEXT.training, BRIDGE_TEXT.allySide, 0, 1.65, -24.2, 0, 6.8, 2.3, '#1c1a0c', '#ffd23a');
      addSideSign(group, BRIDGE_SIDES.enemy, BRIDGE_TEXT.training, BRIDGE_TEXT.enemySide, 0, 1.65, 24.2, Math.PI, 6.8, 2.3, '#1c0c1c', '#c47bff');
      // The yellow centre bus carries the published Korean greeting.
      addSign(group, BRIDGE_TEXT.bus, BRIDGE_TEXT.setting, 1.34, 1.62, 0, Math.PI / 2, 3.8, 1.1, '#f2c400', '#14120a');
      addSign(group, BRIDGE_TEXT.bus, BRIDGE_TEXT.setting, -1.34, 1.62, 0, -Math.PI / 2, 3.8, 1.1, '#f2c400', '#14120a');
      // Branded roadside barriers at both spawns (panel faces the deck).
      for (const sz of [-1, 1]) {
        addSign(group, 'PROPERTY OF', 'SENSEI & CO', -2.6, 0.55, sz * 21.24, sz > 0 ? Math.PI : 0, 2.6, 0.7, '#171a12', '#ffd23a');
      }
      // The published Sensei-side guide sign and a highway sign to Seoul on each
      // portal, each facing its own spawn so the text is never mirrored.
      addSign(group, BRIDGE_TEXT.guide, 'ALLY SIDE · TRAINING GROUNDS', -6.6, 1.55, -20.0, 0, 3.0, 1.2, '#1c1a0c', '#ffd23a');
      addSign(group, BRIDGE_TEXT.highway, 'HANGANG · 2 km', 0, 6.55, -11.02, Math.PI, 4.2, 1.2, '#101820', '#e8f2ff');
      addSign(group, BRIDGE_TEXT.highway, 'HANGANG · 2 km', 0, 6.55, 11.02, 0, 4.2, 1.2, '#101820', '#e8f2ff');
      addThemeLights(group, 0xcadcf0, 0x3e4b58, [
        [-7.2, 7.4, 11, 24, 0xffb47a],
        [7.2, 7.4, -11, 24, 0xffb47a],
        [0, 6.2, 0, 22, 0xffd0a0],
        [-8.2, 4.4, 19, 20, 0xffc890],
        [8.2, 4.4, -19, 20, 0xffc890],
      ]);
    },
};

export const EXTRA_MAP_SPECS: readonly MapSpec[] = [CROSSROADS_SPEC, DOCKS_SPEC, BRIDGE_SPEC];
