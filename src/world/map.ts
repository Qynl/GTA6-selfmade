import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { BoxDef, MatKind, MapDef } from '../core/types';
import { getTexture, makeMaterial } from '../render/textures';
import { createCloudSea, createVolumetricSky } from '../render/sky';
import { createCloudSeaVolume, createCloudVolume } from '../render/cloudVolume';
import { buildChamferShell } from './moduleKit';

/**
 * The RIVALS Arena and training range.
 *
 * Layout (metres, floor top = y 0, walled arena 26 x 38):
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

const TILE = 0.5; // metres per texture repeat — reference-scale fine grid

const materialCache = new Map<string, THREE.MeshStandardMaterial>();

/**
 * Detail textures for the open-air palette. They used to be flat colours, which
 * made Crossroads, Docks and Bridge read as grey boxes at any distance. Each
 * canvas covers a 4 m patch; box UVs are in half-metre units, so repeat 0.125
 * keeps the pattern at a human scale on every face. One 256 px canvas per
 * material, shared by every box, so the cost is a few hundred KB of VRAM.
 */
const extraTextures = new Map<MatKind, THREE.CanvasTexture>();

function extraTexture(kind: MatKind): THREE.CanvasTexture | null {
  const cached = extraTextures.get(kind);
  if (cached) return cached;
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  if (!g) return null;
  const grain = (alpha: number, light = false): void => {
    for (let i = 0; i < 900; i++) {
      const v = Math.random();
      g.fillStyle = light
        ? `rgba(255,255,255,${alpha * v})`
        : `rgba(0,0,0,${alpha * v})`;
      g.fillRect(Math.random() * S, Math.random() * S, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
  };
  switch (kind) {
    case 'grass': {
      g.fillStyle = '#6d9450';
      g.fillRect(0, 0, S, S);
      // Mown bands keep a large lawn from reading as one flat green sheet.
      for (let i = 0; i < 4; i++) {
        g.fillStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
        g.fillRect(0, i * (S / 4), S, S / 4);
      }
      for (let i = 0; i < 1400; i++) {
        const green = 60 + Math.random() * 60;
        g.strokeStyle = `rgba(${40 + green * 0.3},${green},${30 + green * 0.2},0.5)`;
        g.lineWidth = 1;
        const x = Math.random() * S;
        const y = Math.random() * S;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (Math.random() - 0.5) * 3, y - 2 - Math.random() * 4);
        g.stroke();
      }
      grain(0.06);
      break;
    }
    case 'asphalt': {
      g.fillStyle = '#41464f';
      g.fillRect(0, 0, S, S);
      grain(0.14);
      grain(0.07, true);
      // Patch seams and hairline cracks, like a worn road.
      g.strokeStyle = 'rgba(22,25,30,0.5)';
      g.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const x = Math.random() * S;
        const y = Math.random() * S;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 4; k++) g.lineTo(x + (Math.random() - 0.5) * 40, y + Math.random() * 34);
        g.stroke();
      }
      break;
    }
    case 'brick': {
      g.fillStyle = '#8e4a3f';
      g.fillRect(0, 0, S, S);
      const bh = 32;
      const bw = 64;
      for (let row = 0; row < S / bh; row++) {
        const offset = row % 2 ? bw / 2 : 0;
        for (let col = -1; col < S / bw + 1; col++) {
          const x = col * bw + offset;
          const y = row * bh;
          const shade = 0.86 + Math.random() * 0.22;
          g.fillStyle = `rgb(${Math.round(142 * shade)},${Math.round(74 * shade)},${Math.round(63 * shade)})`;
          g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
        }
      }
      g.strokeStyle = 'rgba(214,206,196,0.55)';
      g.lineWidth = 3;
      for (let row = 0; row <= S / bh; row++) {
        g.beginPath();
        g.moveTo(0, row * bh);
        g.lineTo(S, row * bh);
        g.stroke();
      }
      break;
    }
    case 'roof': {
      g.fillStyle = '#333b46';
      g.fillRect(0, 0, S, S);
      // Standing-seam ribs, plus a few darker weathering streaks.
      for (let x = 0; x < S; x += 32) {
        g.fillStyle = 'rgba(255,255,255,0.07)';
        g.fillRect(x, 0, 2, S);
        g.fillStyle = 'rgba(0,0,0,0.14)';
        g.fillRect(x + 3, 0, 2, S);
      }
      for (let i = 0; i < 12; i++) {
        g.fillStyle = `rgba(0,0,0,${0.04 + Math.random() * 0.06})`;
        g.fillRect(Math.random() * S, 0, 4 + Math.random() * 10, S);
      }
      grain(0.08);
      break;
    }
    case 'stone': {
      g.fillStyle = '#9aa1a9';
      g.fillRect(0, 0, S, S);
      grain(0.09);
      grain(0.06, true);
      // Big cast-stone joints: the quay and plaza read as built, not painted.
      g.strokeStyle = 'rgba(70,76,84,0.35)';
      g.lineWidth = 2;
      for (let i = 0; i <= 4; i++) {
        g.beginPath();
        g.moveTo(0, i * 64);
        g.lineTo(S, i * 64);
        g.stroke();
      }
      for (let row = 0; row < 4; row++) {
        const offset = row % 2 ? 64 : 0;
        for (let col = 0; col < 2; col++) {
          const x = offset + col * 128;
          g.beginPath();
          g.moveTo(x, row * 64);
          g.lineTo(x, row * 64 + 64);
          g.stroke();
        }
      }
      break;
    }
    case 'water': {
      g.fillStyle = '#2f6f96';
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 60; i++) {
        g.strokeStyle = `rgba(190,225,245,${0.05 + Math.random() * 0.12})`;
        g.lineWidth = 1 + Math.random() * 2;
        const y = Math.random() * S;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(S * 0.3, y - 4, S * 0.6, y + 5, S, y - 1);
        g.stroke();
      }
      break;
    }
    default:
      return null;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.repeat.set(0.125, 0.125);
  extraTextures.set(kind, tex);
  return tex;
}

function materialFor(kind: MatKind): THREE.MeshStandardMaterial {
  const hit = materialCache.get(kind);
  if (hit) return hit;
  let mat: THREE.MeshStandardMaterial;
  // The extra maps share the tiling detail textures above. Keeping one
  // material per kind means three more maps cost almost nothing at draw time.
  const detail = extraTexture(kind);
  switch (kind) {
    case 'grass':
      mat = new THREE.MeshStandardMaterial({ map: detail, color: 0xffffff, roughness: 1, metalness: 0 });
      break;
    case 'asphalt':
      mat = new THREE.MeshStandardMaterial({ map: detail, color: 0xffffff, roughness: 0.94, metalness: 0.01 });
      break;
    case 'brick':
      mat = new THREE.MeshStandardMaterial({ map: detail, color: 0xffffff, roughness: 0.92, metalness: 0 });
      break;
    case 'roof':
      mat = new THREE.MeshStandardMaterial({ map: detail, color: 0xffffff, roughness: 0.84, metalness: 0.08 });
      break;
    case 'water':
      mat = new THREE.MeshStandardMaterial({
        map: detail,
        color: 0xffffff,
        roughness: 0.16,
        metalness: 0.34,
        transparent: true,
        opacity: 0.88,
      });
      break;
    case 'sand':
      mat = new THREE.MeshStandardMaterial({ color: 0xd8c49a, roughness: 1, metalness: 0 });
      break;
    case 'stone':
      mat = new THREE.MeshStandardMaterial({ map: detail, color: 0xffffff, roughness: 0.88, metalness: 0.02 });
      break;
    default:
      mat = makeMaterial(kind, kind === 'arena' || kind === 'arenaDark' ? { roughness: 0.7, metalness: 0.02 } : undefined);
  }
  materialCache.set(kind, mat);
  return mat;
}

const bevelMaterialCache = new Map<string, THREE.MeshLambertMaterial>();
let moduleStarMap: THREE.CanvasTexture | null = null;

/** A quiet 1 m star joint, not the floor paver's large X. */
function getModuleStarMap(): THREE.CanvasTexture {
  if (moduleStarMap) return moduleStarMap;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f7f9fc';
  ctx.fillRect(0, 0, 128, 128);
  // Quiet 1 m joint, continuous across adjacent modules.
  ctx.strokeStyle = 'rgba(92,102,121,0.42)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0.5, 0.5, 127, 127);
  ctx.strokeStyle = 'rgba(82,91,109,0.62)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(58, 64);
  ctx.lineTo(70, 64);
  ctx.moveTo(64, 58);
  ctx.lineTo(64, 70);
  ctx.stroke();
  ctx.fillStyle = 'rgba(66,75,94,1)';
  ctx.fillRect(63, 63, 2, 2);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  moduleStarMap = tex;
  return tex;
}

function bevelMaterialFor(kind: MatKind): THREE.MeshLambertMaterial {
  const hit = bevelMaterialCache.get(kind);
  if (hit) return hit;
  const mat = new THREE.MeshLambertMaterial({ color: 0xf3f6fb, vertexColors: true });
  // RIVALS walls are smooth cast white volumes with a small, quiet star
  // rhythm. Do not reuse the floor paver's large X on vertical faces.
  mat.map = getModuleStarMap();
  if (kind !== 'arena') mat.color.setHex(0xe8edf6);
  mat.needsUpdate = true;
  bevelMaterialCache.set(kind, mat);
  return mat;
}


let aoTexture: THREE.CanvasTexture | null = null;
function getAOTexture(): THREE.CanvasTexture {
  if (aoTexture) return aoTexture;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
  g.addColorStop(0, 'rgba(28,40,62,0.62)');
  g.addColorStop(0.58, 'rgba(38,52,76,0.34)');
  g.addColorStop(1, 'rgba(46,60,84,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  aoTexture = tex;
  return tex;
}

/** One soft contact blob per grounded construction box. */
function addContactAO(ctx: BuildCtx, def: BoxDef): void {
  if (def.render === false) return;
  const bottom = def.pos[1] - def.size[1] / 2;
  if (bottom < -0.05 || bottom > 0.32) return;
  if (def.size[1] < 0.12 || def.size[1] > 5.2) return;
  const w = def.size[0] + 1.3;
  const d = def.size[2] + 1.3;
  if (w * d > 120) return;
  const g = new THREE.PlaneGeometry(w, d);
  g.rotateX(-Math.PI / 2);
  if (def.rot) g.rotateY(def.rot[1]);
  g.translate(def.pos[0], 0.049, def.pos[2]);
  (ctx.ao ??= []).push(g);
}

/** A real modular face: surface-only 1 m chamfered panels over a dark core. */
function addModularBox(ctx: BuildCtx, def: BoxDef): void {
  const [sx, sy, sz] = def.size;
  // One low-poly shell per construction box. Only exposed panels are emitted;
  // the old kit filled the interior with rounded cubes.
  const modules = buildChamferShell(sx, sy, sz, 0.002, 0.004, def.pos[1] - sy / 2);
  // The dark core is visible only through the hairline reveals; it keeps the
  // inside of a hollow wall from showing sky and gives the seam its depth.
  const coreGeo = new THREE.BoxGeometry(
    Math.max(0.01, sx - 0.012),
    Math.max(0.01, sy - 0.012),
    Math.max(0.01, sz - 0.012),
  );
  const batch = (ctx.bevelBatch ??= {
    modules: new Map<MatKind, THREE.BufferGeometry[]>(),
    cores: [] as THREE.BufferGeometry[],
  });
  const qi = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(def.rot?.[0] ?? 0, def.rot?.[1] ?? 0, def.rot?.[2] ?? 0),
  );
  const mat4 = new THREE.Matrix4().compose(
    new THREE.Vector3(def.pos[0], def.pos[1], def.pos[2]),
    qi,
    new THREE.Vector3(1, 1, 1),
  );
  // Modules and cores are accumulated in world space and merged once per
  // material at the end of the map build.
  modules.applyMatrix4(mat4);
  coreGeo.applyMatrix4(mat4);
  const list = batch.modules.get(def.mat ?? 'tile') ?? [];
  list.push(modules);
  batch.modules.set(def.mat ?? 'tile', list);
  batch.cores.push(coreGeo);
}

/** Merge the accumulated modular geometry. Called once after an Arena build. */
export function flushBevelBatches(ctx: BuildCtx): void {
  const batch = ctx.bevelBatch;
  if (!batch) return;
  for (const [kind, geos] of batch.modules) {
    const merged = mergeGeometries(geos, false);
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, bevelMaterialFor(kind));
    ctx.group.add(mesh);
    for (const g of geos) g.dispose();
  }
  if (batch.cores.length) {
    const merged = mergeGeometries(batch.cores, false);
    if (merged) {
      const core = new THREE.Mesh(merged, materialFor('arenaDark'));
      ctx.group.add(core);
    }
    for (const g of batch.cores) g.dispose();
  }
  if (ctx.ao?.length) {
    const merged = mergeGeometries(ctx.ao, false);
    if (merged) {
      const ao = new THREE.Mesh(
        merged,
        new THREE.MeshBasicMaterial({
          map: getAOTexture(),
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
        }),
      );
      ao.name = 'Arena Contact AO';
      ao.renderOrder = 1;
      ctx.group.add(ao);
    }
    for (const g of ctx.ao) g.dispose();
    ctx.ao = undefined;
  }
  ctx.bevelBatch = undefined;
}

/** Stretch BoxGeometry UVs so the tiling texture keeps a world-space scale. */
function scaleUVs(geo: THREE.BoxGeometry, size: [number, number, number], tile = TILE): void {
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
      uv.setXY(i, uv.getX(i) * (u / tile), uv.getY(i) * (v / tile));
      i++;
    }
  }
  uv.needsUpdate = true;
}

interface BevelBatch {
  modules: Map<MatKind, THREE.BufferGeometry[]>;
  cores: THREE.BufferGeometry[];
}

export interface BuildCtx {
  group: THREE.Group;
  boxes: BoxDef[];
  dummySpots: [number, number, number][];
  botSpawns: [number, number, number][];
  bevelBatch?: BevelBatch;
  ao?: THREE.BufferGeometry[];
}

export function addBox(ctx: BuildCtx, def: BoxDef): BoxDef {
  ctx.boxes.push(def);
  if (def.render === false) return def;
  addContactAO(ctx, def);
  if (def.bevel) {
    addModularBox(ctx, def);
    return def;
  }
  const geo = new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]);
  scaleUVs(geo, def.size, def.uv);
  const mesh = new THREE.Mesh(geo, materialFor(def.mat ?? 'tile'));
  mesh.position.set(def.pos[0], def.pos[1], def.pos[2]);
  if (def.rot) mesh.rotation.set(def.rot[0], def.rot[1], def.rot[2]);
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  ctx.group.add(mesh);
  return def;
}

export function newContext(group: THREE.Group): BuildCtx {
  const ctx: BuildCtx = { group, boxes: [], dummySpots: [], botSpawns: [] };
  return ctx;
}

/** Flat-topped block. `y` is the TOP surface. */
export function slab(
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
export function ramp(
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

/* -------------------------------------------------------------------------- */
/* Environment                                                                */
/* -------------------------------------------------------------------------- */

function buildSky(scene: THREE.Scene, renderer: THREE.WebGLRenderer): void {
  const sunDirection = new THREE.Vector3(46, 42, -30).normalize();
  // The baked sky sphere is turned 4.71 rad; the sea light and scene sun use
  // the same yaw so every shadow and highlight comes from one sun.
  const seaSun = sunDirection.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), 4.71);
  scene.add(createVolumetricSky(renderer, sunDirection));
  scene.add(createCloudSea(renderer, seaSun));
  scene.add(createCloudVolume());
  scene.add(createCloudSeaVolume());
}

function buildLights(scene: THREE.Scene): void {
  // Cool sky bounce in the shadows, bright warm sun on the tops. Lower ambient
  // than before gives the tall centre a readable shadow side against the white
  // sunlit planes without turning the map grey.
  const hemi = new THREE.HemisphereLight(0xe3eeff, 0xefebf4, 0.96);
  hemi.position.set(0, 40, 0);
  scene.add(hemi);
  // A small white ambient lift keeps shaded white concrete from turning navy
  // in the ground-level views, matching the reference's high-key exposure.
  scene.add(new THREE.AmbientLight(0xffffff, 0.16));

  // Sun from the top-right of the overview framing. The reference's block
  // shadows fall down-left, and the white tops stay warm against cool sky fill.
  const sun = new THREE.DirectionalLight(0xfff8f0, 2.45);
  sun.position.set(30, 42, 46);
  sun.target.position.set(0, 0, 0);
  sun.castShadow = false;
  scene.add(sun);
  scene.add(sun.target);

  const fill = new THREE.DirectionalLight(0xdfeaff, 0.2);
  fill.position.set(-34, 22, 30);
  scene.add(fill);

  // Broad sky bounce on the near/exterior faces. Without it the side of the
  // floating box facing away from the sun reads grey, while every wall in the
  // reference stays a bright white-blue.
  const skyFill = new THREE.DirectionalLight(0xf8fbff, 0.16);
  skyFill.position.set(18, 20, 60);
  scene.add(skyFill);

  // No fog. The arena and sky are close enough that fog only bleached the
  // reference's saturated blue background into white haze.
  scene.fog = null;
}

/** Shared sky and lighting. Built once for every map group. */
export function buildEnvironment(scene: THREE.Scene, renderer: THREE.WebGLRenderer): void {
  buildLights(scene);
  buildSky(scene, renderer);
}

/**
 * Painted wall text for the range. One canvas per label, flat-lit so it reads
 * from the spawn without a light rig of its own.
 */
function wallText(
  group: THREE.Group,
  text: string,
  sub: string,
  x: number,
  y: number,
  z: number,
  rotY: number,
  w: number,
  h: number,
  bg = '#121821',
  fg = '#ffc531',
): void {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return;
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = fg;
  g.lineWidth = 8;
  g.strokeRect(12, 12, 488, 232);
  g.fillStyle = fg;
  g.font = 'bold 66px "Trebuchet MS", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 256, 112);
  if (sub) {
    g.globalAlpha = 0.7;
    g.font = 'bold 30px "Trebuchet MS", Arial, sans-serif';
    g.fillText(sub, 256, 182);
    g.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: false }),
  );
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  group.add(mesh);
}

/* -------------------------------------------------------------------------- */
/* Arena                                                                      */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/* SHOOTING RANGE                                                             */
/* -------------------------------------------------------------------------- */

export interface RangePiece {
  landmark: string;
  part: string;
  pos: [number, number, number];
  size: [number, number, number];
  rot?: [number, number, number];
}

const rangePiece = (
  landmark: string,
  part: string,
  pos: [number, number, number],
  size: [number, number, number],
  rot?: [number, number, number],
): RangePiece => ({ landmark, part, pos, size, rot });

/**
 * The published Shooting Range is a white, multi-level arena: tall square
 * towers, open arches, raised platforms and bridges, black overhead wires,
 * and a lobby practice line of targets. The page publishes only a side view
 * and an icon, no top-down and no dimensions. The numbers below are this
 * repo's model derived from pixel readings in the published side view; the
 * floor is cropped, so the visible 820 px span is a lower bound, not a
 * published floor width. See evidence/range-measurements.txt.
 */
export const RANGE_AREAS = {
  floor: { width: 66, depth: 66 },
  wall: { height: 1.2, thickness: 0.6, ceiling: 20 },
  bounds: { min: [-33, 0, -33], max: [33, 20, 33] },
  spawns: {
    player: { x: 0, y: 0.02, z: -28, yaw: Math.PI },
    opponent: { x: 0, y: 0.02, z: 28, yaw: 0 },
  },
  spawnPad: { size: [6, 0.06, 6] as [number, number, number] },
  targetFace: { size: [2.2, 1, 2.2] as [number, number, number] },
  targetPad: { size: [3, 0.08, 3] as [number, number, number] },
  backstop: {
    pos: [22.5, 2.6, 30.5] as [number, number, number],
    size: [1, 5.2, 6] as [number, number, number],
  },
  cover: [
    /* Central tower: measured 70 x 280 px on an 820 px visible floor span;
       its 22.5 m measured height is capped at 19.8 m for the 20 m ceiling. */
    rangePiece('centralTower', 'body', [0, 9.9, 0], [5.6341463415, 19.8, 5.6341463415]),
    rangePiece('centralTower', 'southJambWest', [-1.7, 2, 3.3], [1.2, 4, 1]),
    rangePiece('centralTower', 'southJambEast', [1.7, 2, 3.3], [1.2, 4, 1]),
    rangePiece('centralTower', 'southLintel', [0, 4.5, 3.3], [4.2, 1, 1]),

    /* Four corner towers: measured 55 x 165 px, i.e. 4.42 x 13.27 m. */
    rangePiece('cornerTowerNW', 'body', [-22, 6.6402439024, -22], [4.4268292683, 13.2804878049, 4.4268292683]),
    rangePiece('cornerTowerNE', 'body', [22, 6.6402439024, -22], [4.4268292683, 13.2804878049, 4.4268292683]),
    rangePiece('cornerTowerSW', 'body', [-22, 6.6402439024, 22], [4.4268292683, 13.2804878049, 4.4268292683]),
    rangePiece('cornerTowerSE', 'body', [22, 6.6402439024, 22], [4.4268292683, 13.2804878049, 4.4268292683]),

    /* Four open arches around the centre. */
    rangePiece('archN', 'westPillar', [-3.6, 2.5, -11], [1.2, 5, 1.2]),
    rangePiece('archN', 'eastPillar', [3.6, 2.5, -11], [1.2, 5, 1.2]),
    rangePiece('archN', 'lintel', [0, 5.5, -11], [8.4, 1, 1.2]),
    rangePiece('archS', 'westPillar', [-3.6, 2.5, 11], [1.2, 5, 1.2]),
    rangePiece('archS', 'eastPillar', [3.6, 2.5, 11], [1.2, 5, 1.2]),
    rangePiece('archS', 'lintel', [0, 5.5, 11], [8.4, 1, 1.2]),
    rangePiece('archE', 'northPillar', [11, 2.5, -3.6], [1.2, 5, 1.2]),
    rangePiece('archE', 'southPillar', [11, 2.5, 3.6], [1.2, 5, 1.2]),
    rangePiece('archE', 'lintel', [11, 5.5, 0], [1.2, 1, 8.4]),
    rangePiece('archW', 'northPillar', [-11, 2.5, -3.6], [1.2, 5, 1.2]),
    rangePiece('archW', 'southPillar', [-11, 2.5, 3.6], [1.2, 5, 1.2]),
    rangePiece('archW', 'lintel', [-11, 5.5, 0], [1.2, 1, 8.4]),

    /* Four raised platforms: measured 60 px above the floor, 4.82 m. */
    rangePiece('platformN', 'deck', [0, 4.8292682927, -18], [10, 0.6, 10]),
    rangePiece('platformN', 'supportA', [-4, 2.4146341463, -22], [1, 4.8292682927, 1]),
    rangePiece('platformN', 'supportB', [4, 2.4146341463, -14], [1, 4.8292682927, 1]),
    rangePiece('platformS', 'deck', [0, 4.8292682927, 18], [10, 0.6, 10]),
    rangePiece('platformS', 'supportA', [-4, 2.4146341463, 14], [1, 4.8292682927, 1]),
    rangePiece('platformS', 'supportB', [4, 2.4146341463, 22], [1, 4.8292682927, 1]),
    rangePiece('platformE', 'deck', [18, 4.8292682927, 0], [10, 0.6, 10]),
    rangePiece('platformE', 'supportA', [14, 2.4146341463, -4], [1, 4.8292682927, 1]),
    rangePiece('platformE', 'supportB', [22, 2.4146341463, 4], [1, 4.8292682927, 1]),
    rangePiece('platformW', 'deck', [-18, 4.8292682927, 0], [10, 0.6, 10]),
    rangePiece('platformW', 'supportA', [-22, 2.4146341463, -4], [1, 4.8292682927, 1]),
    rangePiece('platformW', 'supportB', [-14, 2.4146341463, 4], [1, 4.8292682927, 1]),

    /* Four bridges: measured 85 px above the floor, 6.84 m. */
    rangePiece('bridgeN', 'deck', [0, 6.8414634146, -9], [4, 0.6, 10]),
    rangePiece('bridgeS', 'deck', [0, 6.8414634146, 9], [4, 0.6, 10]),
    rangePiece('bridgeE', 'deck', [9, 6.8414634146, 0], [10, 0.6, 4]),
    rangePiece('bridgeW', 'deck', [-9, 6.8414634146, 0], [10, 0.6, 4]),

    /* Ground crates. */
    rangePiece('crateNE', 'body', [8, 1, 16], [2, 2, 2]),
    rangePiece('crateNW', 'body', [-8, 1, 16], [2, 2, 2]),
    rangePiece('crateSE', 'body', [8, 1, -16], [2, 2, 2]),
    rangePiece('crateSW', 'body', [-8, 1, -16], [2, 2, 2]),
    rangePiece('crateE', 'body', [16, 1, 8], [2, 2, 2]),
    rangePiece('crateW', 'body', [-16, 1, 8], [2, 2, 2]),
    rangePiece('crateE2', 'body', [16, 1, -8], [2, 2, 2]),
    rangePiece('crateW2', 'body', [-16, 1, -8], [2, 2, 2]),

    /* Two L walls. */
    rangePiece('lWallNW', 'long', [-24, 1.6, 16], [6, 3.2, 0.8]),
    rangePiece('lWallNW', 'short', [-26.6, 1.6, 13.6], [0.8, 3.2, 5.6]),
    rangePiece('lWallSE', 'long', [24, 1.6, -16], [6, 3.2, 0.8]),
    rangePiece('lWallSE', 'short', [26.6, 1.6, -13.6], [0.8, 3.2, 5.6]),

    /* Two rotated bars and two rotated wedges. */
    rangePiece('barNW', 'bar', [-12, 0.7, -8], [8, 1.4, 0.8], [0, -0.32, 0]),
    rangePiece('barSE', 'bar', [12, 0.7, 8], [8, 1.4, 0.8], [0, -0.32 + Math.PI, 0]),
    rangePiece('wedgeNE', 'wedge', [12, 1, -8], [6, 2, 1.6], [0, -0.6, 0]),
    rangePiece('wedgeSW', 'wedge', [-12, 1, 8], [6, 2, 1.6], [0, -0.6 + Math.PI, 0]),
  ] as RangePiece[],
  targets: [
    [-20, 1, 30.5],
    [-12, 1, 30.5],
    [-2, 1, 30.5],
    [8, 1, 30.5],
    [18, 1, 30.5],
  ] as [number, number, number][],
  wires: [
    [[0, 18, 0], [-22, 13, -22]],
    [[0, 18, 0], [22, 13, -22]],
    [[0, 18, 0], [-22, 13, 22]],
    [[0, 18, 0], [22, 13, 22]],
    [[-22, 13, -22], [22, 13, -22]],
    [[22, 13, -22], [22, 13, 22]],
    [[22, 13, 22], [-22, 13, 22]],
    [[-22, 13, 22], [-22, 13, -22]],
  ] as Array<[[number, number, number], [number, number, number]]>,
  botSpawns: [
    [0, 0, -24],
    [0, 0, 24],
    [-12, 0, -20],
    [12, 0, -20],
    [-12, 0, 20],
    [12, 0, 20],
    [-24, 0, 0],
    [24, 0, 0],
    [-18, 0, -12],
    [18, 0, 12],
    [-18, 0, 12],
    [18, 0, -12],
    [0, 0, -12],
    [0, 0, 12],
  ] as [number, number, number][],
};

/**
 * The full Range collision and render layout. The training map includes the
 * lobby target line; the duel map hides it, as the page says targets and
 * trash bins are not visible in Duels.
 */
export function rangeLayout(includeTargets = true): BoxDef[] {
  const out: BoxDef[] = [];
  const push = (
    pos: [number, number, number],
    size: [number, number, number],
    opts: Partial<BoxDef> = {},
  ): void => {
    out.push({ pos, size, mat: 'arena', bevel: false, ...opts });
  };

  const half = RANGE_AREAS.floor.width / 2;
  const depthHalf = RANGE_AREAS.floor.depth / 2;
  const wallH = RANGE_AREAS.wall.height;
  const wallT = RANGE_AREAS.wall.thickness;

  push([0, -0.5, 0], [half * 2, 1, depthHalf * 2], { render: false, tag: 'range:shell:floor' });
  push([0, -0.25, 0], [half * 2 + 0.8, 0.5, depthHalf * 2 + 0.8], { tag: 'range:shell:base' });

  const spanX = half * 2 + wallT * 2;
  push([0, wallH / 2, -depthHalf - wallT / 2], [spanX, wallH, wallT], { tag: 'range:shell:northWall' });
  push([0, wallH / 2, depthHalf + wallT / 2], [spanX, wallH, wallT], { tag: 'range:shell:southWall' });
  push([-half - wallT / 2, wallH / 2, 0], [wallT, wallH, depthHalf * 2], { tag: 'range:shell:westWall' });
  push([half + wallT / 2, wallH / 2, 0], [wallT, wallH, depthHalf * 2], { tag: 'range:shell:eastWall' });

  for (const piece of RANGE_AREAS.cover) {
    push(piece.pos, piece.size, {
      tag: `range:${piece.landmark}:${piece.part}`,
      rot: piece.rot,
    });
  }

  for (const [i, spawn] of [RANGE_AREAS.spawns.player, RANGE_AREAS.spawns.opponent].entries()) {
    push([spawn.x, 0.03, spawn.z], RANGE_AREAS.spawnPad.size, {
      collide: false,
      tag: `range:spawn:${i === 0 ? 'player' : 'opponent'}`,
    });
  }

  if (includeTargets) {
    for (const [i, [x, y, z]] of RANGE_AREAS.targets.entries()) {
      push([x, y - 0.5, z], RANGE_AREAS.targetFace.size, { collide: false, tag: `range:target:${i}` });
      push([x, 0.04, z], RANGE_AREAS.targetPad.size, { collide: false, tag: `range:targetPad:${i}` });
    }
    push(RANGE_AREAS.backstop.pos, RANGE_AREAS.backstop.size, { tag: 'range:target:backstop' });
  }

  return out;
}

/** White grid floor for both the training map and the duel Range. */
export function addRangeFloor(group: THREE.Group): void {
  const texture = getTexture('arena').clone();
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(RANGE_AREAS.floor.width / 1.8, RANGE_AREAS.floor.depth / 1.8);
  texture.needsUpdate = true;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(RANGE_AREAS.floor.width, RANGE_AREAS.floor.depth),
    new THREE.MeshLambertMaterial({ map: texture, color: 0xffffff }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.021;
  floor.name = 'Range Floor';
  group.add(floor);
}

/** The published black overhead wires. Visual only; no damage is published. */
export function addRangeWires(group: THREE.Group): void {
  const material = new THREE.LineBasicMaterial({ color: 0x111111 });
  for (const [a, b] of RANGE_AREAS.wires) {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(...a),
      new THREE.Vector3(...b),
    ]);
    const line = new THREE.Line(geometry, material);
    line.name = 'Range Wire';
    group.add(line);
  }
}

/** Duel decor: the same floor and wires, with no lobby targets. */
export function rangeDuelDecor(group: THREE.Group): void {
  addRangeFloor(group);
  addRangeWires(group);
}

export function buildRange(scene: THREE.Scene): MapDef {
  const group = new THREE.Group();
  group.name = 'Shooting Range';
  scene.add(group);
  const ctx = newContext(group);

  for (const def of rangeLayout(true)) addBox(ctx, def);
  addRangeFloor(group);
  addRangeWires(group);

  return {
    name: 'Shooting Range',
    spawn: [RANGE_AREAS.spawns.player.x, RANGE_AREAS.spawns.player.y, RANGE_AREAS.spawns.player.z],
    boxes: ctx.boxes,
    dummySpots: RANGE_AREAS.targets.map(([x, y, z]) => [x, y, z] as [number, number, number]),
    botSpawns: RANGE_AREAS.botSpawns.map(([x, y, z]) => [x, y, z] as [number, number, number]),
    group,
  };
}
