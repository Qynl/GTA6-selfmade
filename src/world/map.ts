import * as THREE from 'three';
import type { BoxDef, MatKind, MapDef } from '../core/types';
import { getTexture, makeMaterial, skyMaterial } from '../render/textures';

/**
 * The RIVALS training range.
 *
 * Layout (metres, floor top = y 0, walled arena 64 x 64):
 *  - south spawn apron, central raised platform with ramps on both sides
 *  - east lane: three ascending ramp jumps up to a 7.2 m catwalk
 *  - west lane: long low slide corridor, plus a ramp up to a 3.4 m perch
 *  - south wall: 5-bay shooting range at 8 / 16 / 26 / 36 / 46 m
 *  - crates, pillars, L-walls and a window wall for slide-jump cover play
 *
 * `boxes` is the single source of truth for collision: every entry with
 * collide !== false becomes an OBB in the game's collision world, so the
 * rendered mesh and the collider are always identical.
 */

const TILE = 1.6; // metres per texture repeat

const materialCache = new Map<string, THREE.MeshStandardMaterial>();

function materialFor(kind: MatKind): THREE.MeshStandardMaterial {
  const hit = materialCache.get(kind);
  if (hit) return hit;
  const mat = makeMaterial(kind);
  materialCache.set(kind, mat);
  return mat;
}

/** Stretch BoxGeometry UVs so the tiling texture keeps a world-space scale. */
function scaleUVs(geo: THREE.BoxGeometry, size: [number, number, number]): void {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const pairs: Array<[number, number]> = [
    [size[2], size[1]], // +x
    [size[2], size[1]], // -x
    [size[0], size[2]], // +y
    [size[0], size[2]], // -y
    [size[0], size[1]], // +z
    [size[0], size[1]], // -z
  ];
  let i = 0;
  for (const [u, v] of pairs) {
    for (let k = 0; k < 4; k++) {
      uv.setXY(i, uv.getX(i) * (u / TILE), uv.getY(i) * (v / TILE));
      i++;
    }
  }
  uv.needsUpdate = true;
}

interface BuildCtx {
  group: THREE.Group;
  boxes: BoxDef[];
  dummySpots: [number, number, number][];
  botSpawns: [number, number, number][];
}

function addBox(ctx: BuildCtx, def: BoxDef): BoxDef {
  ctx.boxes.push(def);
  if (def.render === false) return def;
  const geo = new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]);
  scaleUVs(geo, def.size);
  const mesh = new THREE.Mesh(geo, materialFor(def.mat ?? 'tile'));
  mesh.position.set(def.pos[0], def.pos[1], def.pos[2]);
  if (def.rot) mesh.rotation.set(def.rot[0], def.rot[1], def.rot[2]);
  mesh.castShadow = def.collide !== false;
  mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  ctx.group.add(mesh);
  return def;
}

function newContext(group: THREE.Group): BuildCtx {
  const ctx: BuildCtx = { group, boxes: [], dummySpots: [], botSpawns: [] };
  return ctx;
}

/** Flat-topped block. `y` is the TOP surface. */
function slab(
  ctx: BuildCtx,
  x: number,
  z: number,
  w: number,
  d: number,
  y: number,
  thickness: number,
  mat: MatKind = 'tile',
): BoxDef {
  return addBox(ctx, {
    pos: [x, y - thickness / 2, z],
    size: [w, thickness, d],
    mat,
  });
}

/**
 * Ramp along an axis. (x,z) is the footprint centre, `run` the horizontal
 * length, `rise` the height gained and `y0` the height at the LOW end.
 *
 * riseToward selects the high end: 'neg' = -z / -x, 'pos' = +z / +x.
 * A +angle tilt about X raises the -z end; a -angle tilt about Z raises the
 * -x end. Centre y is always y0 + rise/2, so the low edge sits at
 * y0 + (thickness/2)cos(angle) — a sub-step lip that the controller walks over.
 */
function ramp(
  ctx: BuildCtx,
  axis: 'x' | 'z',
  x: number,
  z: number,
  width: number,
  run: number,
  rise: number,
  y0 = 0,
  thickness = 0.4,
  mat: MatKind = 'tile',
  riseToward: 'neg' | 'pos' = 'neg',
): BoxDef {
  const angle = Math.atan2(rise, run);
  const length = Math.hypot(run, rise);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  // Put the TOP surface exactly on the ideal slope (through y0 at the low edge)
  // by offsetting the slab centre along the slope normal. Without this the
  // slab's thickness leaves a ~0.2 m lip that blocks the controller.
  if (axis === 'z') {
    const sign = riseToward === 'neg' ? 1 : -1;
    const cy = y0 + rise / 2 - (thickness / 2) * cos;
    const cz = z - sign * (thickness / 2) * sin;
    return addBox(ctx, {
      pos: [x, cy, cz],
      size: [width, thickness, length],
      rot: [riseToward === 'neg' ? angle : -angle, 0, 0],
      mat,
    });
  }
  const sign = riseToward === 'neg' ? 1 : -1;
  const cy = y0 + rise / 2 - (thickness / 2) * cos;
  const cx = x - sign * (thickness / 2) * sin;
  return addBox(ctx, {
    pos: [cx, cy, z],
    size: [length, thickness, width],
    rot: [0, 0, riseToward === 'neg' ? -angle : angle],
    mat,
  });
}

/**
 * A solid triangular ramp: a real wedge mesh with an exact-slope collision
 * slab. Arena's silhouettes are made of these chunky angled blocks, not thin
 * floating ramp plates.
 */
function wedge(
  ctx: BuildCtx,
  x: number,
  z: number,
  width: number,
  run: number,
  rise: number,
  y0 = 0,
  mat: MatKind = 'arena',
  riseToward: 'neg' | 'pos' = 'neg',
): BoxDef {
  const angle = Math.atan2(rise, run);
  const length = Math.hypot(run, rise);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const colliderThickness = 0.38;
  const sign = riseToward === 'neg' ? 1 : -1;
  const cy = y0 + rise / 2 - (colliderThickness / 2) * cos;
  const cz = z - sign * (colliderThickness / 2) * sin;
  addBox(ctx, {
    pos: [x, cy, cz],
    size: [width, colliderThickness, length],
    rot: [riseToward === 'neg' ? angle : -angle, 0, 0],
    mat,
    render: false,
  });

  const lowZ = riseToward === 'neg' ? run / 2 : -run / 2;
  const highZ = -lowZ;
  const hw = width / 2;
  const p: number[] = [];
  const uv: number[] = [];
  const tri = (
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    cx: number, cyy: number, czz: number,
  ) => {
    p.push(ax, ay, az, bx, by, bz, cx, cyy, czz);
    uv.push(ax / TILE, az / TILE, bx / TILE, bz / TILE, cx / TILE, czz / TILE);
  };

  // Sloped top (two triangles, split the long way for clean UVs).
  tri(-hw, rise, highZ, -hw, 0, lowZ, hw, 0, lowZ);
  tri(-hw, rise, highZ, hw, 0, lowZ, hw, rise, highZ);
  // Vertical high back.
  tri(-hw, 0, highZ, -hw, rise, highZ, hw, rise, highZ);
  tri(-hw, 0, highZ, hw, rise, highZ, hw, 0, highZ);
  // Triangular sides.
  tri(-hw, 0, lowZ, -hw, rise, highZ, -hw, 0, highZ);
  tri(hw, 0, lowZ, hw, 0, highZ, hw, rise, highZ);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, materialFor(mat));
  mesh.position.set(x, y0, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  ctx.group.add(mesh);
  return ctx.boxes[ctx.boxes.length - 1];
}

/* -------------------------------------------------------------------------- */
/* Environment                                                                */
/* -------------------------------------------------------------------------- */

function buildSky(scene: THREE.Scene): void {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 20), skyMaterial());
  sky.frustumCulled = false;
  scene.add(sky);

  const cloudTex = getTexture('cloud');
  const cloudMat = new THREE.MeshBasicMaterial({
    map: cloudTex,
    transparent: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    opacity: 0.96,
  });

  // Towering cumulus walls, like the screenshots' clouds.
  const clouds: Array<[number, number, number, number, number]> = [
    [-150, 92, 210, 320, 170],
    [190, 78, 160, 280, 150],
    [240, 110, -120, 300, 160],
    [-200, 84, -170, 260, 140],
    [10, 150, 330, 420, 200],
    [-90, 130, -330, 300, 160],
    [330, 125, 40, 240, 130],
    [-330, 118, 40, 250, 140],
  ];
  for (const [x, y, z, w, h] of clouds) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cloudMat);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, y * 0.18, 0);
    mesh.renderOrder = -1;
    scene.add(mesh);
  }

  // Higher, fainter layer for parallax depth.
  const highMat = cloudMat.clone();
  highMat.opacity = 0.5;
  for (let i = 0; i < 5; i++) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(220, 110), highMat);
    const a = (i / 5) * Math.PI * 2 + 0.6;
    mesh.position.set(Math.cos(a) * 380, 200 + i * 12, Math.sin(a) * 380);
    mesh.lookAt(0, 60, 0);
    mesh.renderOrder = -2;
    scene.add(mesh);
  }

  // Closer cumulus banks visible above Arena's open roof. They give the duel
  // map the floating-above-the-clouds staging of the reference without a
  // skybox image.
  const nearClouds: Array<[number, number, number, number, number]> = [
    [-58, 26, -42, 68, 42],
    [62, 31, 38, 74, 48],
    [18, 21, 92, 62, 36],
    [-24, 19, -94, 70, 42],
    [94, 24, -4, 78, 46],
  ];
  for (const [x, y, z, w, h] of nearClouds) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cloudMat);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 14, 0);
    mesh.renderOrder = -1;
    scene.add(mesh);
  }

  // Low banks just beneath the edge of the box give the floating Arena a cloud
  // shelf from the exterior flythrough rather than leaving it in empty blue.
  const shelfClouds: Array<[number, number, number, number, number]> = [
    [62, -3, 44, 90, 42],
    [-62, -4, 32, 86, 40],
    [8, -5, -66, 100, 44],
    [24, -2, 72, 82, 36],
  ];
  for (const [x, y, z, w, h] of shelfClouds) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cloudMat);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 2, 0);
    mesh.renderOrder = -1;
    scene.add(mesh);
  }

  // A soft cloud sea far below the floating Arenas. From the intro camera and
  // through the open roof it reads as an endless deck of clouds, like RIVALS'
  // Arena side-view reference, without adding any moving geometry.
  const seaMat = new THREE.MeshBasicMaterial({
    map: cloudTex,
    transparent: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    opacity: 0.42,
  });
  const seaSpots: Array<[number, number, number, number]> = [
    [0, -18, -70, 180],
    [-85, -22, -20, 150],
    [90, -20, 0, 170],
    [0, -26, 70, 210],
    [-40, -16, 60, 130],
    [55, -15, -65, 140],
  ];
  for (const [x, y, z, size] of seaSpots) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 0.7), seaMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.renderOrder = -3;
    scene.add(mesh);
  }
}

function buildLights(scene: THREE.Scene): void {
  const hemi = new THREE.HemisphereLight(0xbfe0ff, 0xe8e8ee, 1.05);
  hemi.position.set(0, 40, 0);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff2dd, 2.0);
  sun.position.set(38, 62, 26);
  sun.target.position.set(0, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 180;
  sun.shadow.camera.left = -48;
  sun.shadow.camera.right = 48;
  sun.shadow.camera.top = 48;
  sun.shadow.camera.bottom = -48;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 2.2;
  scene.add(sun);
  scene.add(sun.target);

  const fill = new THREE.DirectionalLight(0xd9ecff, 0.55);
  fill.position.set(-30, 24, -34);
  scene.add(fill);

  scene.fog = new THREE.Fog(0xd7ecfa, 160, 620);
}

/** Shared sky and lighting. Built once for every map group. */
export function buildEnvironment(scene: THREE.Scene): void {
  buildLights(scene);
  buildSky(scene);
}

/* -------------------------------------------------------------------------- */
/* Arena                                                                      */
/* -------------------------------------------------------------------------- */

export function buildRange(scene: THREE.Scene): MapDef {
  const group = new THREE.Group();
  group.name = 'Shooting Range';
  scene.add(group);
  const ctx = newContext(group);

  /* ------------------------------------------------------------------ shell */
  const HALF = 32;
  const WALL_H = 11;
  slab(ctx, 0, 0, 64, 64, 0, 1);
  addBox(ctx, { pos: [0, WALL_H / 2, -HALF - 0.5], size: [66, WALL_H, 1], mat: 'tile' });
  addBox(ctx, { pos: [0, WALL_H / 2, HALF + 0.5], size: [66, WALL_H, 1], mat: 'tile' });
  addBox(ctx, { pos: [-HALF - 0.5, WALL_H / 2, 0], size: [1, WALL_H, 66], mat: 'tile' });
  addBox(ctx, { pos: [HALF + 0.5, WALL_H / 2, 0], size: [1, WALL_H, 66], mat: 'tile' });
  // Trim bands at eye height for scale.
  for (const [px, py, pz, sx, sy, sz] of [
    [0, 4.2, -HALF + 0.02, 64, 0.18, 0.06],
    [0, 4.2, HALF - 0.02, 64, 0.18, 0.06],
    [-HALF + 0.02, 4.2, 0, 0.06, 0.18, 64],
    [HALF - 0.02, 4.2, 0, 0.06, 0.18, 64],
  ] as Array<[number, number, number, number, number, number]>) {
    addBox(ctx, { pos: [px, py, pz], size: [sx, sy, sz], mat: 'trim', collide: false });
  }

  /* -------------------------------------------------------- central platform */
  slab(ctx, 0, 0, 12, 12, 2, 0.9, 'tile');
  addBox(ctx, { pos: [0, 0.55, 0], size: [10, 1.1, 10], mat: 'tileDark' });
  ramp(ctx, 'z', 0, 9.7, 6.4, 7, 2, 0, 0.4, 'tile', 'neg');
  ramp(ctx, 'z', 0, -9.7, 6.4, 7, 2, 0, 0.4, 'tile', 'pos');
  addBox(ctx, { pos: [0, 2.03, 5.9], size: [11.4, 0.06, 0.16], mat: 'accent', collide: false });
  addBox(ctx, { pos: [0, 2.03, -5.9], size: [11.4, 0.06, 0.16], mat: 'accent', collide: false });
  // Cover on top.
  addBox(ctx, { pos: [-3.4, 2.75, 0], size: [1.6, 1.5, 4.2], mat: 'tileDark' });
  addBox(ctx, { pos: [3.4, 2.6, 1.2], size: [1.6, 1.2, 2.4], mat: 'tileDark' });
  addBox(ctx, { pos: [0, 2.55, -3.6], size: [4.2, 1.1, 1.4], mat: 'tileDark' });

  /* ---------------------------------------------------- east ramp-jump lane */
  // Ascends toward -z at x = 23; three ramps, landings, then a catwalk.
  ramp(ctx, 'z', 23, 11.2, 7, 6.4, 2.4, 0, 0.4);
  // Landings are solid masses down to the floor, not floating plates.
  slab(ctx, 23, 7.4, 7, 2.4, 2.4, 2.4);
  ramp(ctx, 'z', 23, 3.8, 7, 6.4, 2.4, 2.4, 0.4);
  slab(ctx, 23, 0.0, 7, 2.2, 4.8, 4.8);
  ramp(ctx, 'z', 23, -3.9, 7, 6.4, 2.4, 4.8, 0.4);
  slab(ctx, 23, -7.5, 7, 2.4, 7.2, 7.2);
  slab(ctx, 23, -15, 6, 13, 7.2, 0.5, 'tileDark');
  addBox(ctx, { pos: [19.9, 7.75, -15], size: [0.3, 1.1, 13], mat: 'trim' });
  addBox(ctx, { pos: [26.1, 7.75, -15], size: [0.3, 1.1, 13], mat: 'trim' });
  // Two supports under the cantilevered catwalk.
  addBox(ctx, { pos: [20.3, 3.6, -20], size: [0.4, 7.2, 0.4], mat: 'trim' });
  addBox(ctx, { pos: [25.7, 3.6, -20], size: [0.4, 7.2, 0.4], mat: 'trim' });
  // Landing pad under the catwalk.
  addBox(ctx, { pos: [23, 0.06, -15], size: [6, 0.12, 10], mat: 'pad', collide: false });

  /* ------------------------------------------------------------- slide lane */
  addBox(ctx, { pos: [-24.5, 0.6, 0], size: [0.6, 1.2, 26], mat: 'tileDark' });
  addBox(ctx, { pos: [-17.5, 0.6, 0], size: [0.6, 1.2, 26], mat: 'tileDark' });
  // Lane markers (decor only).
  for (let i = -3; i <= 3; i++) {
    addBox(ctx, {
      pos: [-21, 0.03, i * 3.4],
      size: [5.6, 0.04, 0.16],
      mat: i === 0 ? 'accent' : 'trim',
      collide: false,
    });
  }
  addBox(ctx, { pos: [-21, 0.03, 0], size: [0.12, 0.04, 24], mat: 'accent', collide: false });

  /* ------------------------------------------------------- perch + high ramp */
  slab(ctx, -27, 16, 6, 6, 3.4, 0.5, 'tileDark');
  ramp(ctx, 'x', -23.8, 16, 5.6, 5, 3.4, 0, 0.4, 'tile', 'neg');
  addBox(ctx, { pos: [-27, 3.72, 13.15], size: [6, 0.66, 0.3], mat: 'trim' });

  /* ------------------------------------------------------------------ cover */
  const crates: Array<[number, number, number, number, MatKind]> = [
    [-8, 13, 2, 2, 'tileDark'],
    [-6.2, 10.6, 1.6, 1.3, 'tileDark'],
    [8, 14, 2.4, 2.4, 'tileDark'],
    [10.6, 15.4, 1.4, 1.0, 'tileDark'],
    [-12, -13, 2, 2, 'tileDark'],
    [-9.6, -15, 1.8, 3.2, 'tileDark'],
    [12, -14, 2.2, 1.6, 'tileDark'],
    [6, -16, 1.2, 4.2, 'trim'],
    [-15, 4, 1.2, 5, 'trim'],
    [15, 5, 1.2, 5, 'trim'],
    [16, -2, 2.6, 1.2, 'tileDark'],
    [-4, 18, 3.4, 0.9, 'tileDark'],
    [4, 20, 1.4, 2.2, 'tileDark'],
  ];
  for (const [x, z, size, h, mat] of crates) {
    addBox(ctx, { pos: [x, h / 2, z], size: [size, h, size], mat });
  }

  // L-shaped wall that rewards slide-peeking.
  addBox(ctx, { pos: [-13, 1.6, 16], size: [6, 3.2, 0.8], mat: 'tile' });
  addBox(ctx, { pos: [-15.6, 1.6, 13.6], size: [0.8, 3.2, 5.6], mat: 'tile' });
  // Tall cover wall with a window slit (three boxes).
  addBox(ctx, { pos: [13, 1.4, 8], size: [0.9, 2.8, 8], mat: 'tileDark' });
  addBox(ctx, { pos: [13, 4.4, 8], size: [0.9, 1.2, 8], mat: 'tileDark' });
  addBox(ctx, { pos: [13, 3.1, 8.9], size: [0.9, 1.4, 2.2], mat: 'tileDark' });
  addBox(ctx, { pos: [13, 3.1, 7.1], size: [0.9, 1.4, 2.2], mat: 'tileDark' });

  /* ---------------------------------------------------------- shooting range */
  // Firing line by the south-west corner, bays down the south wall.
  addBox(ctx, { pos: [-28, 0.04, 28.5], size: [4, 0.08, 4], mat: 'pad', collide: false });
  addBox(ctx, { pos: [-25.6, 1.0, 28.5], size: [0.2, 2.0, 0.2], mat: 'accent', collide: false });
  for (const [lx, lz, sx, sz] of [
    [-2, 27.2, 52, 0.12],
    [-2, 29.8, 52, 0.12],
  ]) {
    addBox(ctx, { pos: [lx, 0.03, lz], size: [sx, 0.06, sz], mat: 'trim', collide: false });
  }
  const bayX = [-20, -12, -2, 8, 18];
  for (let i = 0; i < bayX.length; i++) {
    const x = bayX[i];
    addBox(ctx, { pos: [x, 0.5, 28.5], size: [2.2, 1.0, 2.2], mat: i === 4 ? 'tileDark' : 'tile' });
    addBox(ctx, { pos: [x, 0.04, 28.5], size: [3.0, 0.08, 3.0], mat: 'pad', collide: false });
    addBox(ctx, {
      pos: [x, 1.0, 27.3],
      size: [0.5, 0.5, 0.08],
      mat: i === 4 ? 'red' : 'accent',
      collide: false,
    });
    ctx.dummySpots.push([x, 1.0, 28.5]);
  }
  // Backstop behind the last bay.
  addBox(ctx, { pos: [22.5, 2.6, 28.5], size: [1, 5.2, 6], mat: 'tileDark' });

  /* ------------------------------------------------------------------ spawn */
  // Plain tile under the spawn (the reference has no giant yellow plate) with
  // a thin accent square marking the pad edge.
  for (const [px, pz, sx, sz] of [
    [0, 18.1, 8, 0.1],
    [0, 25.9, 8, 0.1],
    [-4, 22, 0.1, 7.8],
    [4, 22, 0.1, 7.8],
  ] as Array<[number, number, number, number]>) {
    addBox(ctx, { pos: [px, 0.035, pz], size: [sx, 0.07, sz], mat: 'accent', collide: false });
  }
  addBox(ctx, { pos: [0, 0.5, 26.6], size: [10, 1, 0.6], mat: 'tileDark' });
  addBox(ctx, { pos: [0, 0.03, 25], size: [9, 0.06, 0.12], mat: 'accent', collide: false });
  for (const [x, z] of [
    [-30.5, -30.5],
    [30.5, -30.5],
    [-30.5, 30.5],
    [30.5, 30.5],
  ]) {
    addBox(ctx, { pos: [x, 0.06, z], size: [1.4, 0.12, 1.4], mat: 'red', collide: false });
  }

  /* ------------------------------------------------------------------- bots */
  // Open lanes only: a bot spawned inside the ramp or a crate can neither see
  // nor path out cleanly.
  ctx.botSpawns.push(
    [10, 0, 20],
    [-10, 0, 20],
    [18, 0, 4],
    [-20, 0, 4],
    [8, 0, -18],
    [-8, 0, -18],
  );

  return {
    name: 'Shooting Range',
    spawn: [0, 0, 22],
    boxes: ctx.boxes,
    dummySpots: ctx.dummySpots,
    botSpawns: ctx.botSpawns,
    group,
  };
}

/* -------------------------------------------------------------------------- */
/* Duel Arena                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * A compact, mirrored, grid-white Arena built for the duel modes.
 *
 * Layout follows the published, publicly documented shape of RIVALS' Arena:
 * a long open-top box floating above cloud, identical corner spawns looking
 * across the diagonal, a low chamfered cover at each corner, a ramp and two
 * stepping platforms on the right leading to the high centre, a hollowed-out
 * wall on the left, and layered cover walls in between. All meshes, textures
 * and proportions here are original work based on that layout.
 */
export function buildArena(scene: THREE.Scene): MapDef {
  const group = new THREE.Group();
  group.name = 'Arena';
  scene.add(group);
  const ctx = newContext(group);

  const HALF_X = 13;
  const HALF_Z = 19;
  const WALL_H = 7.5;

  /* ------------------------------------------------------------- floating box */
  slab(ctx, 0, 0, HALF_X * 2, HALF_Z * 2, 0, 1, 'arena');
  addBox(ctx, { pos: [0, WALL_H / 2, -HALF_Z - 0.4], size: [HALF_X * 2 + 1.6, WALL_H, 0.8], mat: 'arena' });
  addBox(ctx, { pos: [0, WALL_H / 2, HALF_Z + 0.4], size: [HALF_X * 2 + 1.6, WALL_H, 0.8], mat: 'arena' });
  addBox(ctx, { pos: [-HALF_X - 0.4, WALL_H / 2, 0], size: [0.8, WALL_H, HALF_Z * 2], mat: 'arena' });
  addBox(ctx, { pos: [HALF_X + 0.4, WALL_H / 2, 0], size: [0.8, WALL_H, HALF_Z * 2], mat: 'arena' });

  // Subtle darker base seam so the white walls meet the white floor without
  // dissolving into one another.
  for (const [px, pz, sx, sz] of [
    [0, -HALF_Z + 0.02, HALF_X * 2, 0.08],
    [0, HALF_Z - 0.02, HALF_X * 2, 0.08],
    [-HALF_X + 0.02, 0, 0.08, HALF_Z * 2],
    [HALF_X - 0.02, 0, 0.08, HALF_Z * 2],
  ] as Array<[number, number, number, number]>) {
    addBox(ctx, { pos: [px, 0.055, pz], size: [sx, 0.11, sz], mat: 'arenaDark', collide: false });
  }

  /* ------------------------------------------------------------ spawn covers */
  // The reference Arena spawns in the two opposite corners and looks across
  // the diagonal, with a chamfered cover close to the corner rather than a
  // solid wall across the whole lane. Each spawn gets a low corner marking,
  // a diagonal cover block, and stepped corner pieces for silhouette.
  for (const side of [1, -1]) {
    const sx = -10.4 * side;
    const sz = 16.2 * side;
    addBox(ctx, { pos: [sx, 0.012, sz], size: [3.6, 0.024, 2.6], mat: 'arenaDark', collide: false });
    addBox(ctx, { pos: [sx, 0.07, sz - 1.35 * side], size: [3.6, 0.14, 0.1], mat: 'arenaDark', collide: false });
    addBox(ctx, { pos: [sx + 1.7 * side, 0.07, sz], size: [0.1, 0.14, 2.6], mat: 'arenaDark', collide: false });

    // Keep the corner cover low so the diagonal sightline into the arena is
    // open. The reference spawn is a corner read, not a wall in the face.
    addBox(ctx, {
      pos: [-6.1 * side, 0.5, 11.8 * side],
      size: [3.0, 1.0, 0.6],
      rot: [0, Math.PI / 4, 0],
      mat: 'arena',
    });
    // Low stepped corner pieces give the spawn a distinctive silhouette without
    // putting a pillar on the diagonal sightline.
    addBox(ctx, { pos: [-12.1 * side, 0.22, 14.8 * side], size: [1.4, 0.44, 1.2], mat: 'arena' });
    addBox(ctx, { pos: [-12.0 * side, 0.55, 15.8 * side], size: [1.2, 1.1, 1.2], mat: 'arena' });
  }

  /* -------------------------------------------------------------- ramp route */
  // Right of south spawn (and left of north spawn): a broad solid ramp, a
  // landing, and two stepping platforms that lead to the high centre.
  wedge(ctx, 8.4, 7.8, 4.6, 9.0, 2.6, 0, 'arena', 'neg');
  slab(ctx, 8.4, 1.6, 4.6, 3.6, 2.6, 0.6, 'arena');
  addBox(ctx, { pos: [8.4, 1.25, 1.6], size: [3.8, 2.5, 3.2], mat: 'arena' });
  slab(ctx, 5.0, 0.2, 3.3, 3.3, 3.0, 0.45, 'arena');
  addBox(ctx, { pos: [5.0, 1.4, -0.35], size: [2.7, 2.8, 2.7], mat: 'arena' });
  // Short sloped connectors make the landing and the centre walkable without
  // requiring a jump at either 0.4 m ledge.
  ramp(ctx, 'x', 7.45, 1.6, 2.6, 1.6, 0.4, 2.6, 0.24, 'arena', 'neg');
  ramp(ctx, 'x', 4.4, 1.6, 2.6, 1.6, 0.4, 3.0, 0.24, 'arena', 'neg');

  wedge(ctx, -8.4, -7.8, 4.6, 9.0, 2.6, 0, 'arena', 'pos');
  slab(ctx, -8.4, -1.6, 4.6, 3.6, 2.6, 0.6, 'arena');
  addBox(ctx, { pos: [-8.4, 1.25, -1.6], size: [3.8, 2.5, 3.2], mat: 'arena' });
  slab(ctx, -5.0, -0.2, 3.3, 3.3, 3.0, 0.45, 'arena');
  addBox(ctx, { pos: [-5.0, 1.4, 0.35], size: [2.7, 2.8, 2.7], mat: 'arena' });
  ramp(ctx, 'x', -7.45, -1.6, 2.6, 1.6, 0.4, 2.6, 0.24, 'arena', 'pos');
  ramp(ctx, 'x', -4.4, -1.6, 2.6, 1.6, 0.4, 3.0, 0.24, 'arena', 'pos');

  /* ------------------------------------------------------------- hollow walls */
  // A wall with a real see-through window, left of each spawn. The window
  // faces down the long axis so it is readable from the diagonal spawn line,
  // and frames the raised centre through the opening.
  for (const side of [1, -1]) {
    const x = -7.8 * side;
    const z = 8.6 * side;
    addBox(ctx, { pos: [x, 0.6, z], size: [3.2, 1.2, 0.8], mat: 'arena' });
    addBox(ctx, { pos: [x, 3.6, z], size: [3.2, 1.2, 0.8], mat: 'arena' });
    addBox(ctx, { pos: [x - 2.0, 2.1, z], size: [2.0, 4.2, 0.8], mat: 'arena' });
    addBox(ctx, { pos: [x + 2.0, 2.1, z], size: [2.0, 4.2, 0.8], mat: 'arena' });
    addBox(ctx, { pos: [x, 0.08, z], size: [7.4, 0.16, 1.0], mat: 'arenaDark', collide: false });
  }

  /* ------------------------------------------------------------------ centre */
  // Stepped plinth under the high platform, then the platform itself.
  addBox(ctx, { pos: [0, 0.55, 0], size: [4.6, 1.1, 4.6], mat: 'arena' });
  addBox(ctx, { pos: [0, 1.45, 0], size: [3.4, 1.8, 3.4], mat: 'arena' });
  slab(ctx, 0, 0, 7.2, 7.2, 3.4, 0.7, 'arena');
  // Chunky low cover on the high ground, mirrored around the centre.
  addBox(ctx, { pos: [-1.7, 4.2, 0.2], size: [3.0, 1.6, 0.65], mat: 'arena' });
  addBox(ctx, { pos: [1.7, 4.2, -0.2], size: [3.0, 1.6, 0.65], mat: 'arena' });
  addBox(ctx, { pos: [0.2, 4.1, 1.8], size: [0.65, 1.4, 2.8], mat: 'arena' });
  addBox(ctx, { pos: [-0.2, 4.1, -1.8], size: [0.65, 1.4, 2.8], mat: 'arena' });

  /* ------------------------------------------------------------------ cover */
  // Mirrored mid-map walls: one long low wall and one L-corner per side.
  for (const side of [1, -1]) {
    addBox(ctx, { pos: [-3.2 * side, 1.35, 5.7 * side], size: [5.2, 2.7, 0.65], mat: 'arena' });
    addBox(ctx, { pos: [4.6 * side, 1.0, 6.8 * side], size: [3.4, 2.0, 0.65], mat: 'arena' });
    addBox(ctx, { pos: [6.0 * side, 1.0, 4.9 * side], size: [0.65, 2.0, 3.2], mat: 'arena' });
    addBox(ctx, { pos: [-6.4 * side, 0.8, -5.2 * side], size: [2.8, 1.6, 2.2], mat: 'arena' });
    addBox(ctx, { pos: [11.1 * side, 0.7, 9.5 * side], size: [1.8, 1.4, 2.0], mat: 'arena' });
  }

  // Two short centre-lane blocks leave a diagonal peek lane through the map.
  for (const side of [1, -1]) {
    addBox(ctx, { pos: [2.6 * side, 0.75, -2.5 * side], size: [2.2, 1.5, 2.2], mat: 'arena' });
    addBox(ctx, { pos: [-3.8 * side, 0.55, 1.3 * side], size: [1.4, 1.1, 1.4], mat: 'arena' });
  }

  /* ------------------------------------------------------------ floor markings */
  // Thin seam square around the centre reads as a purposeful duel stage.
  for (const [px, pz, sx, sz] of [
    [0, -4.4, 9.2, 0.1],
    [0, 4.4, 9.2, 0.1],
    [-4.6, 0, 0.1, 8.8],
    [4.6, 0, 0.1, 8.8],
  ] as Array<[number, number, number, number]>) {
    addBox(ctx, { pos: [px, 0.018, pz], size: [sx, 0.036, sz], mat: 'arenaDark', collide: false });
  }
  addBox(ctx, { pos: [0, 0.018, 0], size: [3.0, 0.036, 3.0], mat: 'arenaDark', collide: false });

  // Two valid respawn corners; the manager picks the one furthest from the
  // player. The normal duel still explicitly places the one bot at the north
  // east corner.
  ctx.botSpawns.push([10.4, 0, -16.2], [-10.4, 0, 16.2]);

  return {
    name: 'Arena',
    spawn: [-10.4, 0, 16.2],
    boxes: ctx.boxes,
    dummySpots: ctx.dummySpots,
    botSpawns: ctx.botSpawns,
    group,
  };
}
