import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { BoxDef, MatKind, MapDef } from '../core/types';
import { makeMaterial } from '../render/textures';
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

  /* --------------------------------------------------------------- signage -- */
  // Painted labels. The range names itself from the spawn and calls out the
  // movement lanes, so a first session knows where to practise.
  wallText(group, 'RIVALS RANGE', 'WARM UP · SLIDE · BOUNCE', 0, 6.4, -HALF + 0.04, 0, 12, 3.2);
  wallText(group, 'SLIDE LANE', 'HOLD CROUCH TO SLIDE', -HALF + 0.04, 4.4, 0, Math.PI / 2, 8.0, 2.6);
  wallText(group, 'RAMP RUN', 'CHAIN THE JUMPS', HALF - 0.04, 4.4, 0, -Math.PI / 2, 7.0, 2.4);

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
  // Launch chevrons down the lane: a clear "run this way, then slide" read.
  for (let i = -4; i <= 4; i++) {
    for (const s of [-1, 1]) {
      addBox(ctx, {
        pos: [-21 + s * 0.55, 0.05, i * 3.4],
        size: [1.35, 0.02, 0.16],
        mat: 'pad',
        collide: false,
        rot: [0, s * 0.55, 0],
      });
    }
  }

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
    wallText(group, `0${i + 1}`, '', x, 4.6, HALF - 0.04, Math.PI, 1.5, 1.1, '#121821', i === 4 ? '#ff5a5f' : '#ffc531');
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
