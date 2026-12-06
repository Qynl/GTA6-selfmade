/**
 * City assembler.
 *
 * Turns the procedural block generators into a streamed, batched, collidable
 * open world at 1:1 scale:
 *  - one merged mesh per material per 2x2-block chunk, hidden by distance
 *  - asphalt, lane paint, crosswalks, curbs and raised sidewalks
 *  - Oceanfront beach, boardwalk, palms, umbrellas, seawall and ocean
 *  - instanced street lights and traffic signals with a pooled dynamic light rig
 *  - a collider spatial hash used by the player, vehicles, bullets and cameras
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { M } from '../core/materials.js';
import { CITY, graph, blockRect, districtAt, roadX, roadZ } from './roads.js';
import { makeRng, clamp } from '../core/mathx.js';
import { buildBlockBuildings } from './buildings.js';
import { buildBlockProps } from './props.js';
import { createWater } from './water.js';
import { createCoast, beachHeightAt } from './coast.js';
import { REGION, createHeadland, regionHeightAt } from './headland.js';
import { createLandmarks } from './landmarks.js';

const CHUNK = 2; // blocks per chunk edge
const SHELF_PAD = 46;
// Must match QUALITY[*].lights in core/engine.js. Resolving this here keeps the
// city self-contained while still honouring the preset's light budget.
const LIGHT_BUDGET = { low: 4, medium: 6, high: 10, ultra: 12 };

/* ------------------------------ small helpers ----------------------------- */

function normalizeGeometry(geometry) {
  let g = geometry;
  if (g.index) {
    g = g.toNonIndexed();
    geometry.dispose();
  }
  for (const name of Object.keys(g.attributes)) {
    if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
  }
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) {
    const count = g.attributes.position.count;
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
  }
  g.morphAttributes = {};
  return g;
}

const matCache = new Map();
function materialFor(key) {
  if (matCache.has(key)) return matCache.get(key);
  let m = M.default;
  if (key && key.startsWith('facade:')) {
    const [, style, variant] = key.split(':');
    m = M.facades?.[style]?.[Number(variant) % 3]?.material || M.default;
  } else if (key && M[key]) {
    m = M[key];
  }
  matCache.set(key, m);
  return m;
}

/**
 * Bake every city sign into one texture atlas and one mesh.
 *
 * Previously each unique sign text was its own canvas texture and its own
 * draw (168 in the spawn view). The atlas keeps the painted-sign look while
 * costing exactly one draw for the whole city.
 */
function buildSignAtlas(root, plates) {
  if (!plates.length || typeof document === 'undefined') return null;
  const unique = new Map();
  for (const p of plates) {
    const key = `${p.text}|${p.color}`;
    let entry = unique.get(key);
    if (!entry) {
      entry = { text: p.text, color: p.color, plates: [] };
      unique.set(key, entry);
    }
    entry.plates.push(p);
  }
  const entries = [...unique.values()];
  const COLS = 8;
  const CELL_W = 512;
  const CELL_H = 128;
  const rows = Math.ceil(entries.length / COLS);
  const canvas = document.createElement('canvas');
  canvas.width = COLS * CELL_W;
  canvas.height = Math.max(1, rows) * CELL_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  entries.forEach((entry, index) => {
    const cx = (index % COLS) * CELL_W;
    const cy = Math.floor(index / COLS) * CELL_H;
    let size = 64;
    ctx.font = `bold ${size}px Arial Black, Arial, sans-serif`;
    while (size > 26 && ctx.measureText(entry.text).width > CELL_W - 54) {
      size -= 4;
      ctx.font = `bold ${size}px Arial Black, Arial, sans-serif`;
    }
    ctx.save();
    ctx.translate(cx, cy);
    ctx.shadowColor = entry.color;
    ctx.shadowBlur = 14;
    ctx.fillStyle = entry.color;
    ctx.fillText(entry.text, CELL_W / 2, CELL_H / 2 + 3);
    // Warm core, like a lit resort sign instead of clipped neon tubing.
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff4e2';
    ctx.globalAlpha = 0.34;
    ctx.fillText(entry.text, CELL_W / 2, CELL_H / 2 + 3);
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;

  const material = new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: 0xffffff,
    emissiveIntensity: 1.05,
    transparent: true,
    depthWrite: false,
    roughness: 0.55,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  material.name = 'city_sign_atlas';

  const geoms = [];
  for (const [key, entry] of unique) {
    const index = entries.indexOf(entry);
    const col = index % COLS;
    const row = Math.floor(index / COLS);
    const v0 = 1 - (row + 1) / rows;
    const vSpan = 1 / rows;
    for (const p of entry.plates) {
      const g = new THREE.PlaneGeometry(p.width, p.height);
      const m = new THREE.Matrix4();
      m.makeRotationY(p.rotY || 0);
      m.setPosition(p.x, p.y, p.z);
      g.applyMatrix4(m);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, (col + uv.getX(i)) / COLS, v0 + uv.getY(i) * vSpan);
      }
      geoms.push(normalizeGeometry(g));
    }
  }
  const merged = mergeGeometries(geoms, false);
  geoms.forEach((g) => g.dispose());
  if (!merged) {
    material.dispose();
    tex.dispose();
    return null;
  }
  const mesh = new THREE.Mesh(merged, material);
  mesh.name = 'CitySigns';
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.renderOrder = 1;
  root.add(mesh);
  return mesh;
}

function quad(w, d, x, y, z, rotY = 0) {
  const g = new THREE.PlaneGeometry(w, d);
  g.rotateX(-Math.PI / 2);
  if (rotY) g.rotateY(rotY);
  g.translate(x, y, z);
  return g;
}

class ColliderGrid {
  constructor(colliders, cell = 32) {
    this.cell = cell;
    this.map = new Map();
    colliders.forEach((c, index) => {
      c._i = index;
      const r = Math.max(c.hw, c.hd) + 1;
      const x0 = Math.floor((c.x - r) / cell);
      const x1 = Math.floor((c.x + r) / cell);
      const z0 = Math.floor((c.z - r) / cell);
      const z1 = Math.floor((c.z + r) / cell);
      for (let gx = x0; gx <= x1; gx++) {
        for (let gz = z0; gz <= z1; gz++) {
          const k = gx * 73856093 ^ gz * 19349663;
          let list = this.map.get(k);
          if (!list) {
            list = [];
            this.map.set(k, list);
          }
          list.push(c);
        }
      }
    });
    this.colliders = colliders;
    this._seen = new Set();
  }

  add(c) {
    const index = this.colliders.length;
    c._i = index;
    this.colliders.push(c);
    const r = Math.max(c.hw, c.hd) + 1;
    const x0 = Math.floor((c.x - r) / this.cell);
    const x1 = Math.floor((c.x + r) / this.cell);
    const z0 = Math.floor((c.z - r) / this.cell);
    const z1 = Math.floor((c.z + r) / this.cell);
    for (let gx = x0; gx <= x1; gx++) {
      for (let gz = z0; gz <= z1; gz++) {
        const k = gx * 73856093 ^ gz * 19349663;
        let list = this.map.get(k);
        if (!list) {
          list = [];
          this.map.set(k, list);
        }
        list.push(c);
      }
    }
    return c;
  }

  query(x, z, radius, out = []) {
    out.length = 0;
    const r = radius;
    const x0 = Math.floor((x - r) / this.cell);
    const x1 = Math.floor((x + r) / this.cell);
    const z0 = Math.floor((z - r) / this.cell);
    const z1 = Math.floor((z + r) / this.cell);
    this._seen.clear();
    for (let gx = x0; gx <= x1; gx++) {
      for (let gz = z0; gz <= z1; gz++) {
        const k = gx * 73856093 ^ gz * 19349663;
        const list = this.map.get(k);
        if (!list) continue;
        for (const c of list) {
          if (this._seen.has(c._i)) continue;
          this._seen.add(c._i);
          out.push(c);
        }
      }
    }
    return out;
  }
}

/** Push a circle out of an oriented box footprint. Returns true on contact. */
function pushOutOfBox(x, z, r, c, out) {
  const rot = c.rot || 0;
  const cos = Math.cos(-rot);
  const sin = Math.sin(-rot);
  const dx = x - c.x;
  const dz = z - c.z;
  const lx = dx * cos - dz * sin;
  const lz = dx * sin + dz * cos;
  const cx = clamp(lx, -c.hw, c.hw);
  const cz = clamp(lz, -c.hd, c.hd);
  let ox = lx - cx;
  let oz = lz - cz;
  let d = Math.hypot(ox, oz);
  if (d >= r) return false;
  if (d < 1e-5) {
    // Centre is inside the box: push out through the nearest face.
    const px = c.hw - Math.abs(lx);
    const pz = c.hd - Math.abs(lz);
    if (px < pz) {
      ox = Math.sign(lx) || 1;
      oz = 0;
      d = 0;
      const shift = (c.hw - Math.abs(lx) + r) * Math.sign(lx || 1);
      out.x += shift;
      out.z += 0;
      return true;
    }
    oz = Math.sign(lz) || 1;
    ox = 0;
    const shift = (c.hd - Math.abs(lz) + r) * Math.sign(lz || 1);
    out.z += shift;
    return true;
  }
  const push = (r - d) / d;
  const wx = (ox * cos + oz * sin) * push;
  const wz = (-ox * sin + oz * cos) * push;
  out.x += wx;
  out.z += wz;
  return true;
}

/* --------------------------------- the city ------------------------------- */

export function createCity(scene, { quality = 'high' } = {}) {
  const root = new THREE.Group();
  root.name = 'City';
  scene.add(root);

  const colliders = [];
  const chunks = [];
  const signs = [];
  const lightAnchors = [];
  const interiors = [];
  const blockMeta = new Map();
  const worldMaterials = {};
  let shaftMatRef = null;

  const bounds = {
    minX: CITY.minX - 60,
    maxX: CITY.beachX + 4,
    minZ: CITY.minZ - 60,
    maxZ: CITY.maxZ + 60,
  };

  /* -------------------------------- terrain ------------------------------- */

  const ground = new THREE.Group();
  ground.name = 'Ground';
  root.add(ground);

  // Outskirts (under everything, hides the void beyond the grid). It must
  // stop at the beach: a full 4200 m plane used to sit 0.1 m above the ocean
  // and hide the entire sea, leaving only a thin strip at the horizon.
  {
    const size = 4200;
    const eastEdge = CITY.maxX + 10;
    const g = new THREE.PlaneGeometry(size, size, 1, 1);
    g.rotateX(-Math.PI / 2);
    g.translate(eastEdge - size / 2, -0.08, 0);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (size / 72), uv.getY(i) * (size / 72));
    const mesh = new THREE.Mesh(g, M.grass);
    mesh.receiveShadow = true;
    ground.add(mesh);
  }

  // Asphalt: one plane, real-world tiled.
  {
    const w = CITY.width + 40;
    const d = CITY.depth + 40;
    const g = new THREE.PlaneGeometry(w, d, 1, 1);
    g.rotateX(-Math.PI / 2);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / 192), uv.getY(i) * (d / 192));
    const mesh = new THREE.Mesh(g, M.asphalt);
    mesh.receiveShadow = true;
    mesh.name = 'Asphalt';
    ground.add(mesh);
  }

  // Raised block platforms: sidewalk in the urban districts, lawn in suburbs.
  const platformGeoms = [];
  const curbGeoms = [];
  const lawnGeoms = [];
  for (let j = 0; j < CITY.rows; j++) {
    for (let i = 0; i < CITY.cols; i++) {
      const r = blockRect(i, j);
      const district = districtAt(i, j);
      const w = r.x1 - r.x0;
      const d = r.z1 - r.z0;
      if (district === 'suburb' || district === 'park') {
        // sidewalk ring + grass interior
        const sw = CITY.sidewalkW;
        const plat = new THREE.BoxGeometry(w, CITY.curbH, d);
        plat.translate(r.cx, CITY.curbH / 2, r.cz);
        platformGeoms.push(plat);
        const lawn = new THREE.PlaneGeometry(w - sw * 2, d - sw * 2);
        lawn.rotateX(-Math.PI / 2);
        lawn.translate(r.cx, CITY.curbH + 0.012, r.cz);
        lawnGeoms.push(lawn);
      } else {
        const plat = new THREE.BoxGeometry(w, CITY.curbH, d);
        plat.translate(r.cx, CITY.curbH / 2, r.cz);
        platformGeoms.push(plat);
      }
      // curb lip around the block
      const t = 0.35;
      curbGeoms.push(
        quad(w + t, t, r.cx, CITY.curbH + 0.005, r.z0 + t / 2),
        quad(w + t, t, r.cx, CITY.curbH + 0.005, r.z1 - t / 2),
        quad(t, d, r.x0 + t / 2, CITY.curbH + 0.005, r.cz),
        quad(t, d, r.x1 - t / 2, CITY.curbH + 0.005, r.cz),
      );
      blockMeta.set(`${i},${j}`, { i, j, district, rect: r });
    }
  }

  const platform = new THREE.Mesh(
    mergeGeometries(platformGeoms.map(normalizeGeometry), false),
    M.sidewalk,
  );
  platform.receiveShadow = true;
  platform.name = 'SidewalkPlatform';
  ground.add(platform);
  platformGeoms.forEach((g) => g.dispose());

  const lawns = new THREE.Mesh(mergeGeometries(lawnGeoms.map(normalizeGeometry), false), M.grass);
  lawns.receiveShadow = true;
  ground.add(lawns);
  lawnGeoms.forEach((g) => g.dispose());

  const curb = new THREE.Mesh(mergeGeometries(curbGeoms.map(normalizeGeometry), false), M.curb);
  curb.receiveShadow = true;
  ground.add(curb);
  curbGeoms.forEach((g) => g.dispose());

  /* ------------------------------ road paint ------------------------------ */

  const paintWhite = [];
  const paintYellow = [];
  const dashLen = 3;
  const dashGap = 6;
  const paintY = 0.018;
  const halfRoad = CITY.roadW / 2;

  const nearIntersection = (v, axis) => {
    const lines = axis === 'x' ? CITY.cols + 1 : CITY.rows + 1;
    for (let k = 0; k < lines; k++) {
      const p = axis === 'x' ? roadX(k) : roadZ(k);
      if (Math.abs(v - p) < halfRoad + 1.5) return true;
    }
    return false;
  };

  // East-west roads (run along X at each Z road line).
  for (let j = 0; j <= CITY.rows; j++) {
    const z = roadZ(j);
    const x0 = CITY.minX + CITY.roadW / 2;
    const x1 = CITY.maxX - CITY.roadW / 2;
    for (let x = x0; x < x1 - dashLen; x += dashLen + dashGap) {
      if (nearIntersection(x, 'x') || nearIntersection(x + dashLen, 'x')) continue;
      paintWhite.push(quad(dashLen, 0.14, x + dashLen / 2, paintY, z - 4.5));
      paintWhite.push(quad(dashLen, 0.14, x + dashLen / 2, paintY, z + 4.5));
    }
    // double yellow centre line
    for (let x = x0; x < x1; ) {
      const seg = 8;
      if (!nearIntersection(x, 'x') && !nearIntersection(x + seg, 'x')) {
        paintYellow.push(quad(seg, 0.11, x + seg / 2, paintY, z - 0.16));
        paintYellow.push(quad(seg, 0.11, x + seg / 2, paintY, z + 0.16));
      }
      x += seg;
    }
  }

  // North-south roads (run along Z at each X road line).
  for (let i = 0; i <= CITY.cols; i++) {
    const x = roadX(i);
    const z0 = CITY.minZ + CITY.roadW / 2;
    const z1 = CITY.maxZ - CITY.roadW / 2;
    for (let z = z0; z < z1 - dashLen; z += dashLen + dashGap) {
      if (nearIntersection(z, 'z') || nearIntersection(z + dashLen, 'z')) continue;
      paintWhite.push(quad(0.14, dashLen, x - 4.5, paintY, z + dashLen / 2));
      paintWhite.push(quad(0.14, dashLen, x + 4.5, paintY, z + dashLen / 2));
    }
    for (let z = z0; z < z1; ) {
      const seg = 8;
      if (!nearIntersection(z, 'z') && !nearIntersection(z + seg, 'z')) {
        paintYellow.push(quad(0.11, seg, x - 0.16, paintY, z + seg / 2));
        paintYellow.push(quad(0.11, seg, x + 0.16, paintY, z + seg / 2));
      }
      z += seg;
    }
  }

  // Crosswalks and stop lines around every intersection.
  for (let j = 0; j <= CITY.rows; j++) {
    for (let i = 0; i <= CITY.cols; i++) {
      const cx = roadX(i);
      const cz = roadZ(j);
      const stripeW = 0.45;
      const stripeGap = 0.42;
      const span = CITY.roadW - 1.6;
      const count = Math.floor(span / (stripeW + stripeGap));
      const start = -span / 2 + stripeW / 2;
      for (let s = 0; s < count; s++) {
        const off = start + s * (stripeW + stripeGap);
        // north and south approaches
        paintWhite.push(quad(stripeW, 2.6, cx + off, paintY, cz - halfRoad - 1.9));
        paintWhite.push(quad(stripeW, 2.6, cx + off, paintY, cz + halfRoad + 1.9));
        // east and west approaches
        paintWhite.push(quad(2.6, stripeW, cx - halfRoad - 1.9, paintY, cz + off));
        paintWhite.push(quad(2.6, stripeW, cx + halfRoad + 1.9, paintY, cz + off));
      }
      paintWhite.push(quad(span, 0.3, cx, paintY, cz - halfRoad - 3.4));
      paintWhite.push(quad(span, 0.3, cx, paintY, cz + halfRoad + 3.4));
      paintWhite.push(quad(0.3, span, cx - halfRoad - 3.4, paintY, cz));
      paintWhite.push(quad(0.3, span, cx + halfRoad + 3.4, paintY, cz));
    }
  }

  const whiteMesh = new THREE.Mesh(
    mergeGeometries(paintWhite.map(normalizeGeometry), false),
    M.paintWhite,
  );
  whiteMesh.receiveShadow = true;
  whiteMesh.name = 'RoadPaintWhite';
  root.add(whiteMesh);
  paintWhite.forEach((g) => g.dispose());

  const yellowMesh = new THREE.Mesh(
    mergeGeometries(paintYellow.map(normalizeGeometry), false),
    M.paintYellow,
  );
  yellowMesh.receiveShadow = true;
  root.add(yellowMesh);
  paintYellow.forEach((g) => g.dispose());

  /* -------------------------------- blocks -------------------------------- */

  const chunkW = CHUNK * CITY.pitchX;
  const chunkD = CHUNK * CITY.pitchZ;
  // One geometry list per material for the entire city. Buildings and street
  // props are static, so merging across chunk borders costs a little vertex
  // work but collapses more than a thousand per-chunk meshes into ~40 draws.
  const cityBatches = new Map();
  const signPlates = [];

  for (let cz = 0; cz < CITY.rows; cz += CHUNK) {
    for (let cx = 0; cx < CITY.cols; cx += CHUNK) {
      const nearGeoms = [];
      const farGeoms = [];
      const chunkColliders = [];
      const chunkLights = [];
      const bi0 = cx;
      const bj0 = cz;
      const bi1 = Math.min(CITY.cols - 1, cx + CHUNK - 1);
      const bj1 = Math.min(CITY.rows - 1, cz + CHUNK - 1);
      for (let j = bj0; j <= bj1; j++) {
        for (let i = bi0; i <= bi1; i++) {
          const rect = blockRect(i, j);
          const district = districtAt(i, j);
          const rng = makeRng(CITY.seed + i * 7919 + j * 104729);
          const block = { i, j, district, rect, rng, lod: 'near' };
          let b;
          let p;
          try {
            b = buildBlockBuildings({ ...block, rng: makeRng(CITY.seed + i * 7919 + j * 104729) });
          } catch (err) {
            console.error('[city] buildings failed', i, j, err);
            b = { geometries: [], colliders: [], lights: [], signs: [], interiors: [] };
          }
          try {
            p = buildBlockProps({ ...block, rng: makeRng(CITY.seed + i * 31 + j * 977 + 5) });
          } catch (err) {
            console.error('[city] props failed', i, j, err);
            p = { geometries: [], colliders: [], lights: [] };
          }
          for (const g of b.geometries || []) nearGeoms.push(g);
          for (const g of p.geometries || []) nearGeoms.push(g);
          if (b.colliders) chunkColliders.push(...b.colliders);
          if (p.colliders) chunkColliders.push(...p.colliders);
          if (b.lights) chunkLights.push(...b.lights);
          if (p.lights) chunkLights.push(...p.lights);
          if (b.signs) signs.push(...b.signs);
          if (b.interiors) interiors.push(...b.interiors);
          if (b.farGeometries) farGeoms.push(...b.farGeometries);
        }
      }

      for (const entry of nearGeoms) {
        if (!entry || !entry.geometry) continue;
        let list = cityBatches.get(entry.materialKey);
        if (!list) {
          list = [];
          cityBatches.set(entry.materialKey, list);
        }
        list.push(entry.geometry);
      }
      colliders.push(...chunkColliders);
      lightAnchors.push(...chunkLights);
    }
  }

  // All static building/prop geometry, one mesh per material for the whole
  // city. 801k triangles arrive in ~40 draws instead of 1,000+, and the
  // shadow pass benefits from the same collapse. Frustum culling of a mesh
  // that surrounds the camera would never reject it, so nothing is lost.
  const batchRoot = new THREE.Group();
  batchRoot.name = 'CityBatches';
  root.add(batchRoot);
  for (const [key, list] of cityBatches) {
    const normalized = list.map(normalizeGeometry);
    const merged = mergeGeometries(normalized, false);
    normalized.forEach((g) => g.dispose());
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, materialFor(key));
    mesh.castShadow = !key.startsWith('facade:') || key.startsWith('facade:deco') || key.startsWith('facade:brick') || key.startsWith('facade:apartment');
    mesh.receiveShadow = true;
    mesh.name = `Batch:${key}`;
    batchRoot.add(mesh);
  }
  cityBatches.clear();
  chunks.push({
    group: batchRoot,
    center: new THREE.Vector3(0, 0, 0),
    radius: Math.max(CITY.width, CITY.depth),
    near: true,
  });

  // Building signs join the retail plates so every sign in the city can share
  // one texture atlas and one draw.
  for (const s of signs) {
    if (!s || !s.text) continue;
    signPlates.push({
      text: s.text,
      color: s.color || '#ffe4b0',
      x: s.x,
      y: s.y,
      z: s.z,
      rotY: s.rotY || 0,
      width: s.width || 8,
      height: s.height || 1.6,
    });
  }

  /* ------------------------------ street lights --------------------------- */

  const lightPositions = [];
  for (let j = 0; j <= CITY.rows; j++) {
    for (let x = CITY.minX + 14; x < CITY.maxX - 10; x += 34) {
      if (nearIntersection(x, 'x')) continue;
      const side = Math.round(x / 34) % 2 === 0 ? 1 : -1;
      lightPositions.push({ x, z: roadZ(j) + side * (halfRoad - 0.9), rot: side > 0 ? -Math.PI / 2 : Math.PI / 2 });
    }
  }
  for (let i = 0; i <= CITY.cols; i++) {
    for (let z = CITY.minZ + 26; z < CITY.maxZ - 10; z += 34) {
      if (nearIntersection(z, 'z')) continue;
      const side = Math.round(z / 34) % 2 === 0 ? 1 : -1;
      lightPositions.push({ x: roadX(i) + side * (halfRoad - 0.9), z, rot: side > 0 ? Math.PI : 0 });
    }
  }

  {
    const poleGeo = new THREE.CylinderGeometry(0.09, 0.13, 7.4, 6);
    poleGeo.translate(0, 3.7, 0);
    const armGeo = new THREE.BoxGeometry(0.08, 0.08, 1.5);
    armGeo.translate(0, 7.3, -0.7);
    const headGeo = new THREE.BoxGeometry(0.34, 0.16, 0.62);
    headGeo.translate(0, 7.22, -1.4);
    const pole = new THREE.InstancedMesh(
      mergeGeometries([poleGeo, armGeo], false),
      M.metalDark,
      lightPositions.length,
    );
    const head = new THREE.InstancedMesh(headGeo, M.bulb, lightPositions.length);
    const dummy = new THREE.Object3D();
    lightPositions.forEach((p, idx) => {
      dummy.position.set(p.x, 0.02, p.z);
      dummy.rotation.set(0, p.rot, 0);
      dummy.updateMatrix();
      pole.setMatrixAt(idx, dummy.matrix);
      head.setMatrixAt(idx, dummy.matrix);
    });
    pole.castShadow = false;
    pole.receiveShadow = false;
    pole.instanceMatrix.needsUpdate = true;
    head.instanceMatrix.needsUpdate = true;
    pole.name = 'StreetLights';
    head.name = 'StreetLampHeads';
    root.add(pole, head);

    // Cheap volumetric shafts: one additive cone per lamp, a single draw call.
    // They fade in with the lamp factor and sell the humid night air.
    const shaftGeo = new THREE.ConeGeometry(2.9, 7.2, 8, 1, true);
    shaftGeo.translate(0, 3.6, 0);
    const shaftMat = new THREE.MeshBasicMaterial({
      color: 0xffb877,
      transparent: true,
      opacity: 0.045,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    shaftMatRef = shaftMat;
    const shafts = new THREE.InstancedMesh(shaftGeo, shaftMat, lightPositions.length);
    lightPositions.forEach((p, idx) => {
      dummy.position.set(p.x, 0.02, p.z);
      dummy.rotation.set(0, p.rot, 0);
      dummy.updateMatrix();
      shafts.setMatrixAt(idx, dummy.matrix);
    });
    shafts.instanceMatrix.needsUpdate = true;
    // Fill-rate heavy; draw a representative subset on lower presets.
    shafts.count = quality === 'low' ? 110 : quality === 'medium' ? 380 : lightPositions.length;
    shafts.frustumCulled = false;
    shafts.name = 'LightShafts';
    root.add(shafts);
    // Street lamps feed the pooled dynamic light rig (cheap, nearest-N).
    lightPositions.forEach((p, idx) => {
      if (idx % 2) return;
      lightAnchors.push({
        x: p.x,
        y: 6.9,
        z: p.z,
        color: 0xffd7a0,
        intensity: 170,
        distance: 30,
        kind: 'street',
      });
    });

    // Fake light pools on the asphalt: one instanced additive disc per lamp.
    const poolCanvas = document.createElement('canvas');
    poolCanvas.width = poolCanvas.height = 128;
    const pctx = poolCanvas.getContext('2d');
    const grad = pctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,236,200,0.85)');
    grad.addColorStop(0.35, 'rgba(255,214,160,0.34)');
    grad.addColorStop(1, 'rgba(255,196,140,0)');
    pctx.fillStyle = grad;
    pctx.fillRect(0, 0, 128, 128);
    const poolTex = new THREE.CanvasTexture(poolCanvas);
    poolTex.colorSpace = THREE.SRGBColorSpace;
    const poolMat = new THREE.MeshBasicMaterial({
      map: poolTex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const poolGeo = new THREE.PlaneGeometry(1, 1);
    poolGeo.rotateX(-Math.PI / 2);
    const pools = new THREE.InstancedMesh(poolGeo, poolMat, lightPositions.length);
    const poolDummy = new THREE.Object3D();
    lightPositions.forEach((p, idx) => {
      poolDummy.position.set(p.x, 0.035, p.z);
      poolDummy.rotation.set(0, 0, 0);
      poolDummy.scale.set(22, 1, 22);
      poolDummy.updateMatrix();
      pools.setMatrixAt(idx, poolDummy.matrix);
    });
    pools.instanceMatrix.needsUpdate = true;
    pools.frustumCulled = false;
    pools.name = 'StreetLightPools';
    root.add(pools);
    worldMaterials.poolMat = poolMat;
    worldMaterials.pools = pools;
  }

  /* ----------------------------- street retail ---------------------------- */

  // Ground-floor shopfronts, awnings, neon trim and signs. This is the layer
  // that makes the streets feel inhabited instead of like empty massing.
  const shopUnits = [];
  const SIGN_NAMES = [
    ['SOLARA', '#ff2e88'],
    ['NEON TIDE', '#40e2ff'],
    ['PALM & CO', '#ffcf5c'],
    ['LATE HOURS', '#ff6a3d'],
    ['PARADISE', '#8a5cff'],
    ['SALT', '#40ffc8'],
    ['VELVET', '#ff2e88'],
    ['ARCADE', '#ff8a2a'],
    ['TIKI', '#ffd166'],
    ['NOIR', '#b06bff'],
    ['CAFE 88', '#ffe1a8'],
    ['STUDIO', '#5ce1ff'],
  ];
  const RETAIL_DISTRICTS = new Set(['beach', 'downtown', 'midtown', 'uptown', 'marina']);
  const retailRng = makeRng(CITY.seed + 4242);

  for (let j = 0; j < CITY.rows; j++) {
    for (let i = 0; i < CITY.cols; i++) {
      const district = districtAt(i, j);
      if (!RETAIL_DISTRICTS.has(district)) continue;
      const r = blockRect(i, j);
      const inset = 4.55;
      const sides = [
        { rot: 0, nx: 0, nz: 1, fixed: r.z1 - inset, along: r.x0, len: r.x1 - r.x0, axis: 'x' },
        { rot: Math.PI, nx: 0, nz: -1, fixed: r.z0 + inset, along: r.x0, len: r.x1 - r.x0, axis: 'x' },
        { rot: Math.PI / 2, nx: 1, nz: 0, fixed: r.x1 - inset, along: r.z0, len: r.z1 - r.z0, axis: 'z' },
        { rot: -Math.PI / 2, nx: -1, nz: 0, fixed: r.x0 + inset, along: r.z0, len: r.z1 - r.z0, axis: 'z' },
      ];
      for (const side of sides) {
        const usable = side.len - 12;
        const count = Math.max(1, Math.floor(usable / 10));
        for (let k = 0; k < count; k++) {
          if (retailRng.chance(0.16)) continue;
          const t = (k + 0.5) / count;
          const along = side.along + 6 + t * usable;
          const x = side.axis === 'x' ? along : side.fixed;
          const z = side.axis === 'x' ? side.fixed : along;
          shopUnits.push({
            x, z,
            rot: side.rot,
            nx: side.nx,
            nz: side.nz,
            lit: retailRng.chance(0.74),
            warm: retailRng.chance(0.84),
            width: retailRng.range(3.4, 5.8),
            awning: retailRng.pick([0x8a1f2c, 0x1d5a63, 0xd8c8a8, 0x2a3a4d, 0xb04a6a, 0x1a1d22]),
            neon: retailRng.chance(0.34)
              ? retailRng.pick([0xff2e88, 0x40e2ff, 0xffcf5c, 0x8a5cff, 0xff6a3d])
              : null,
          });
          if (retailRng.chance(0.1)) {
            const [text, color] = SIGN_NAMES[Math.floor(retailRng() * SIGN_NAMES.length)];
            signPlates.push({
              text,
              color,
              width: 6.2,
              height: 1.25,
              x: x + side.nx * 0.08,
              y: 4.75,
              z: z + side.nz * 0.08,
              rotY: side.rot,
            });
          }
        }
      }
    }
  }

  if (shopUnits.length) {
    const unitGeo = new THREE.BoxGeometry(1, 1, 1);
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0a1218,
      roughness: 0.12,
      metalness: 0.55,
      envMapIntensity: 1.25,
    });
    const litMat = new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.3 });
    const awningMat = new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0.05 });
    const neonMat = new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.5 });
    worldMaterials.litMat = litMat;
    worldMaterials.neonMat = neonMat;

    const glass = new THREE.InstancedMesh(unitGeo, glassMat, shopUnits.length);
    const lit = new THREE.InstancedMesh(unitGeo, litMat, shopUnits.length);
    const awnings = new THREE.InstancedMesh(unitGeo, awningMat, shopUnits.length);
    const neon = new THREE.InstancedMesh(unitGeo, neonMat, shopUnits.length);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    let litCount = 0;
    let awningCount = 0;
    let neonCount = 0;

    let unitIndex = 0;
    for (const u of shopUnits) {
      dummy.position.set(u.x + u.nx * 0.18, 1.45, u.z + u.nz * 0.18);
      dummy.rotation.set(0, u.rot, 0);
      dummy.scale.set(u.width, 2.5, 0.16);
      dummy.updateMatrix();
      glass.setMatrixAt(unitIndex++, dummy.matrix);

      if (u.lit) {
        dummy.position.set(u.x + u.nx * 0.26, 1.55, u.z + u.nz * 0.26);
        dummy.scale.set(u.width * 0.88, 1.9, 0.04);
        dummy.updateMatrix();
        lit.setMatrixAt(litCount, dummy.matrix);
        const power = retailRng.range(0.42, 0.92);
        if (u.warm) col.setRGB(2.1, 1.35, 0.72).multiplyScalar(power);
        else col.setRGB(0.85, 1.25, 1.65).multiplyScalar(power);
        lit.setColorAt(litCount, col);
        litCount++;
      }

      // awning
      dummy.position.set(u.x + u.nx * 0.7, 3.05, u.z + u.nz * 0.7);
      dummy.rotation.set(0, u.rot, 0);
      dummy.scale.set(u.width + 0.5, 0.14, 1.35);
      dummy.updateMatrix();
      awnings.setMatrixAt(awningCount, dummy.matrix);
      awnings.setColorAt(awningCount, col.setHex(u.awning));
      awningCount++;

      if (u.neon) {
        dummy.position.set(u.x + u.nx * 0.18, 3.45, u.z + u.nz * 0.18);
        dummy.rotation.set(0, u.rot, 0);
        dummy.scale.set(u.width * 0.9, 0.1, 0.06);
        dummy.updateMatrix();
        neon.setMatrixAt(neonCount, dummy.matrix);
        // Signage, not glowing tubing: keep shop trim within display range.
        neon.setColorAt(neonCount, col.setHex(u.neon).multiplyScalar(1.15));
        neonCount++;
      }
    }
    glass.count = shopUnits.length;
    lit.count = litCount;
    awnings.count = awningCount;
    neon.count = neonCount;
    for (const m of [glass, lit, awnings, neon]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.castShadow = false;
      m.receiveShadow = false;
      m.frustumCulled = false;
      root.add(m);
    }
    glass.name = 'ShopGlass';
    lit.name = 'ShopLight';
    awnings.name = 'Awnings';
    neon.name = 'ShopNeon';
  }

  buildSignAtlas(root, signPlates);

  /* ---------------------------- street furniture --------------------------- */

  // Meters, bins, benches, hydrants and signposts. Four instanced draws give
  // every kerb a human-scale rhythm instead of a bare grey ribbon.
  {
    const items = [];
    const furnitureRng = makeRng(CITY.seed + 881);
    const URBAN = new Set(['beach', 'downtown', 'midtown', 'uptown', 'marina']);
    for (let j = 0; j < CITY.rows; j++) {
      for (let i = 0; i < CITY.cols; i++) {
        if (!URBAN.has(districtAt(i, j))) continue;
        const r = blockRect(i, j);
        const inset = 0.85;
        const sides = [
          { rot: 0, nx: 0, nz: 1, fixed: r.z1 - inset, along: r.x0 + 8, len: r.x1 - r.x0 - 16, axis: 'x' },
          { rot: Math.PI, nx: 0, nz: -1, fixed: r.z0 + inset, along: r.x0 + 8, len: r.x1 - r.x0 - 16, axis: 'x' },
          { rot: Math.PI / 2, nx: 1, nz: 0, fixed: r.x1 - inset, along: r.z0 + 8, len: r.z1 - r.z0 - 16, axis: 'z' },
          { rot: -Math.PI / 2, nx: -1, nz: 0, fixed: r.x0 + inset, along: r.z0 + 8, len: r.z1 - r.z0 - 16, axis: 'z' },
        ];
        for (const side of sides) {
          if (side.len < 6) continue;
          const steps = Math.floor(side.len / 11);
          for (let k = 0; k < steps; k++) {
            const t = (k + 0.5) / steps;
            const along = side.along + t * side.len;
            const x = side.axis === 'x' ? along : side.fixed;
            const z = side.axis === 'x' ? side.fixed : along;
            const roll = furnitureRng();
            let kind = 'meter';
            if (roll > 0.86) kind = 'bin';
            else if (roll > 0.74) kind = 'sign';
            else if (roll > 0.58) kind = 'bench';
            else if (roll > 0.5) kind = 'hydrant';
            items.push({ x, z, rot: side.rot, kind });
          }
        }
      }
    }

    const byKind = { meter: [], bin: [], bench: [], hydrant: [], sign: [] };
    for (const it of items) byKind[it.kind]?.push(it);

    const buildInstanced = (list, geometry, material, name) => {
      if (!list.length) return null;
      const mesh = new THREE.InstancedMesh(geometry, material, list.length);
      const dummy = new THREE.Object3D();
      list.forEach((it, idx) => {
        dummy.position.set(it.x, groundHeightAt(it.x, it.z), it.z);
        dummy.rotation.set(0, it.rot, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      // 4,500 instanced props in the shadow pass is not worth the cost at street level.
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      mesh.name = name;
      root.add(mesh);
      return mesh;
    };

    const meterPole = new THREE.CylinderGeometry(0.028, 0.032, 0.95, 5);
    meterPole.translate(0, 0.48, 0);
    const meterHead = new THREE.BoxGeometry(0.14, 0.2, 0.1);
    meterHead.translate(0, 1.03, 0);
    buildInstanced(
      byKind.meter,
      mergeGeometries([meterPole, meterHead], false),
      M.metalDark,
      'ParkingMeters',
    );

    const binBody = new THREE.CylinderGeometry(0.27, 0.23, 0.92, 8);
    binBody.translate(0, 0.46, 0);
    const binLid = new THREE.CylinderGeometry(0.29, 0.29, 0.06, 8);
    binLid.translate(0, 0.95, 0);
    buildInstanced(
      byKind.bin,
      mergeGeometries([binBody, binLid], false),
      new THREE.MeshStandardMaterial({ color: 0x27313a, roughness: 0.8, metalness: 0.25 }),
      'TrashBins',
    );

    const benchSeat = new THREE.BoxGeometry(1.9, 0.09, 0.46);
    benchSeat.translate(0, 0.44, 0);
    const benchBack = new THREE.BoxGeometry(1.9, 0.42, 0.07);
    benchBack.translate(0, 0.68, -0.2);
    const benchLeg = new THREE.BoxGeometry(0.07, 0.44, 0.4);
    const benchLeg2 = benchLeg.clone();
    benchLeg.translate(-0.8, 0.22, 0);
    benchLeg2.translate(0.8, 0.22, 0);
    buildInstanced(
      byKind.bench,
      mergeGeometries([benchSeat, benchBack, benchLeg, benchLeg2], false),
      M.wood,
      'Benches',
    );

    const hydrantBody = new THREE.CylinderGeometry(0.11, 0.14, 0.55, 8);
    hydrantBody.translate(0, 0.28, 0);
    const hydrantCap = new THREE.SphereGeometry(0.115, 8, 6);
    hydrantCap.translate(0, 0.58, 0);
    const hydrantArm = new THREE.CylinderGeometry(0.05, 0.05, 0.34, 6);
    hydrantArm.rotateZ(Math.PI / 2);
    hydrantArm.translate(0, 0.4, 0);
    buildInstanced(
      byKind.hydrant,
      mergeGeometries([hydrantBody, hydrantCap, hydrantArm], false),
      new THREE.MeshStandardMaterial({ color: 0xc22a2a, roughness: 0.55, metalness: 0.2 }),
      'Hydrants',
    );

    const signPole = new THREE.CylinderGeometry(0.025, 0.025, 2.5, 5);
    signPole.translate(0, 1.25, 0);
    const signPlate = new THREE.BoxGeometry(0.42, 0.62, 0.03);
    signPlate.translate(0, 2.3, 0.02);
    buildInstanced(
      byKind.sign,
      mergeGeometries([signPole, signPlate], false),
      M.metalDark,
      'Signposts',
    );
  }

  /* ----------------------------- traffic signals -------------------------- */

  const signalNodes = [];
  {
    const poleGeo = new THREE.CylinderGeometry(0.07, 0.1, 3.6, 6);
    poleGeo.translate(0, 1.8, 0);
    const housingGeo = new THREE.BoxGeometry(0.28, 0.8, 0.24);
    housingGeo.translate(0, 3.9, 0);
    const poleMesh = new THREE.InstancedMesh(
      mergeGeometries([poleGeo, housingGeo], false),
      M.metalDark,
      (CITY.cols + 1) * (CITY.rows + 1) * 2,
    );
    // A glowing traffic bulb is a dot at any distance; an octahedron saves
    // ~130k triangles across 1530 instances with no visible difference.
    const bulbGeo = new THREE.OctahedronGeometry(0.085, 0);
    const bulbMat = new THREE.MeshBasicMaterial({ toneMapped: false });
    const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, (CITY.cols + 1) * (CITY.rows + 1) * 2 * 3);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let pIndex = 0;
    let bIndex = 0;
    for (let j = 0; j <= CITY.rows; j++) {
      for (let i = 0; i <= CITY.cols; i++) {
        const cx = roadX(i);
        const cz = roadZ(j);
        const nodeId = graph.nodeId(i, j);
        for (const side of [0, 1]) {
          const x = cx + (side === 0 ? -halfRoad - 0.6 : halfRoad + 0.6);
          const z = cz + (side === 0 ? halfRoad + 0.6 : -halfRoad - 0.6);
          const rot = side === 0 ? Math.PI / 2 : -Math.PI / 2;
          dummy.position.set(x, 0, z);
          dummy.rotation.set(0, rot, 0);
          dummy.updateMatrix();
          poleMesh.setMatrixAt(pIndex++, dummy.matrix);
          for (let k = 0; k < 3; k++) {
            dummy.position.set(x, 4.16 - k * 0.24, z);
            dummy.rotation.set(0, 0, 0);
            dummy.updateMatrix();
            bulbs.setMatrixAt(bIndex, dummy.matrix);
            bulbs.setColorAt(bIndex, color.setRGB(0.15, 0.02, 0.02));
            bIndex++;
          }
          signalNodes.push({ nodeId, axis: side === 0 ? 'x' : 'z', bulbStart: bIndex - 3 });
        }
      }
    }
    poleMesh.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
    poleMesh.castShadow = false;
    poleMesh.name = 'TrafficSignals';
    bulbs.name = 'TrafficSignalBulbs';
    root.add(poleMesh, bulbs);
    signalNodes.bulbs = bulbs;
  }

  /* --------------------------------- coast --------------------------------- */

  // Real coastline instead of a flat plane: sloped beach profile, surf that
  // runs up the sand, beach dressing, leaning palms and the volcanic horizon.
  // Coast furniture is built before the collider grid exists; queue its
  // footprints and flush them once the grid is initialised.
  const pendingCoastColliders = [];
  const coast = createCoast({
    materials: M,
    quality,
    addCollider: (c) => pendingCoastColliders.push(c),
  });
  root.add(coast.group);

  // Resort landmarks on the horizon: pier, ferris wheel, boats, gulls, blimp.
  const landmarks = createLandmarks({ materials: M, quality });
  root.add(landmarks.group);

  /* --------------------------------- ocean -------------------------------- */

  const water = createWater({ size: 6200, segments: quality === 'low' ? 42 : 96, shoreX: CITY.beachX });
  // Just below the beach sand but above the distant ground plane, so the ocean
  // reads to the horizon instead of being hidden under the outskirts.
  // The ocean geometry is already built in world space starting at the
  // shoreline; moving it offshore again left a 3 km hole and only the reef
  // ribbon visible, which is exactly what read as a "flat pale band".
  water.mesh.position.set(0, -0.22, 0);
  water.mesh.name = 'Ocean';
  root.add(water.mesh);
  water.mesh.material.uniforms.uShoreX.value = CITY.beachX;

  /* -------------------------------- lights -------------------------------- */

  const lightPool = [];
  const lightRig = new THREE.Group();
  lightRig.name = 'DynamicLights';
  root.add(lightRig);

  function buildLightPool(count) {
    while (lightPool.length > count) {
      const l = lightPool.pop();
      lightRig.remove(l);
      l.dispose();
    }
    while (lightPool.length < count) {
      const l = new THREE.PointLight(0xffd7a0, 0, 30, 2);
      l.castShadow = false;
      lightRig.add(l);
      lightPool.push(l);
    }
  }
  buildLightPool(LIGHT_BUDGET[quality] ?? 10);

  /* ------------------------------ collision -------------------------------- */

  const colliderGrid = new ColliderGrid(colliders);
  const queryBuf = [];
  // Landmarks added after the city is assembled (lifeguard tower, beach ATV,
  // party speaker) can register their footprint without rebuilding the grid.
  function addCollider(c) {
    return colliderGrid.add(c);
  }
  for (const c of pendingCoastColliders) addCollider(c);
  pendingCoastColliders.length = 0;

  // The second landmass: a real headland, a graded coast road, a causeway and
  // an island. Everything reads the shared height field below.
  const headland = createHeadland({ parent: root, addCollider });
  bounds.minZ = REGION.minZ - 30;
  bounds.maxX = REGION.maxX + 30;

  function resolveCircle(x, z, radius) {
    const out = { x, z, hit: false, normalX: 0, normalZ: 0 };
    const near = colliderGrid.query(x, z, radius + 4, queryBuf);
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      for (const c of near) {
        if (c.y1 !== undefined && c.y1 < 0.35) continue;
        const bx = out.x;
        const bz = out.z;
        if (pushOutOfBox(out.x, out.z, radius, c, out)) {
          out.hit = true;
          out.normalX = out.x - bx;
          out.normalZ = out.z - bz;
          moved = true;
        }
      }
      if (!moved) break;
    }
    const len = Math.hypot(out.normalX, out.normalZ) || 1;
    out.normalX /= len;
    out.normalZ /= len;
    return out;
  }

  function collidesAt(x, z, radius = 0.4, y0 = null, y1 = null) {
    const near = colliderGrid.query(x, z, radius + 2, queryBuf);
    for (const c of near) {
      // Optional height band keeps photo orbits out of props they are above.
      if (y0 !== null && y1 !== null) {
        const top = c.y1 ?? 3.4;
        const base = c.y0 ?? 0;
        if (y1 < base - 0.2 || y0 > top + 0.25) continue;
      }
      const cos = Math.cos(-(c.rot || 0));
      const sin = Math.sin(-(c.rot || 0));
      const dx = x - c.x;
      const dz = z - c.z;
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      const qx = Math.max(-c.hw, Math.min(c.hw, lx));
      const qz = Math.max(-c.hd, Math.min(c.hd, lz));
      if (Math.hypot(lx - qx, lz - qz) < radius) return true;
    }
    return false;
  }

  /** Ray vs all collider footprints (buildings are vertical prisms). */
  function raycastColliders(ox, oy, oz, dx, dy, dz, maxDist = 200) {
    let bestT = maxDist;
    let best = null;
    const steps = 26;
    const step = maxDist / steps;
    for (let s = 0; s <= steps; s++) {
      const t = s * step;
      const px = ox + dx * t;
      const pz = oz + dz * t;
      const py = oy + dy * t;
      if (py < 0 && dy < 0) break;
      const near = colliderGrid.query(px, pz, 3, queryBuf);
      for (const c of near) {
        if (py < (c.y0 || 0) || py > (c.y1 || 30)) continue;
        const cos = Math.cos(-(c.rot || 0));
        const sin = Math.sin(-(c.rot || 0));
        const lx = (px - c.x) * cos - (pz - c.z) * sin;
        const lz = (px - c.x) * sin + (pz - c.z) * cos;
        if (Math.abs(lx) <= c.hw && Math.abs(lz) <= c.hd) {
          if (t < bestT) {
            bestT = t;
            best = {
              t,
              x: px,
              y: py,
              z: pz,
              nx: Math.abs(lx) > Math.abs(lz) ? Math.sign(lx) : 0,
              nz: Math.abs(lx) > Math.abs(lz) ? 0 : Math.sign(lz),
              collider: c,
            };
          }
          break;
        }
      }
      if (best) break;
    }
    return best;
  }

  /* ------------------------------- queries -------------------------------- */

  function blockAt(x, z) {
    const i = Math.floor((x - CITY.minX) / CITY.pitchX);
    const j = Math.floor((z - CITY.minZ) / CITY.pitchZ);
    return blockMeta.get(`${i},${j}`) || null;
  }

  function groundHeightAt(x, z) {
    // Cape Halcyon, the causeway and Isla Verano own their own elevation.
    const elevated = regionHeightAt(x, z);
    if (elevated !== null) return elevated;
    // The beach is a real slope now; everything on foot must follow it.
    if (x >= CITY.maxX) return beachHeightAt(x);
    if (z < CITY.minZ || z > CITY.maxZ || x < CITY.minX) return 0.05;
    const i = Math.floor((x - CITY.minX) / CITY.pitchX);
    const j = Math.floor((z - CITY.minZ) / CITY.pitchZ);
    const lx = x - (CITY.minX + i * CITY.pitchX);
    const lz = z - (CITY.minZ + j * CITY.pitchZ);
    if (lx > halfRoad && lz > halfRoad && lx < CITY.pitchX - halfRoad && lz < CITY.pitchZ - halfRoad) {
      const meta = blockMeta.get(`${i},${j}`);
      if (meta && (meta.district === 'park' || meta.district === 'suburb')) return 0.05;
      return CITY.curbH;
    }
    return 0;
  }

  function isWalkable(x, z, radius = 0.35) {
    if (x < bounds.minX || x > bounds.maxX || z < bounds.minZ || z > bounds.maxZ) return false;
    return !collidesAt(x, z, radius);
  }

  function nearestOpenPoint(x, z, radius = 1.2, maxR = 30) {
    if (isWalkable(x, z, radius)) return { x, z };
    for (let r = 1; r < maxR; r += 1) {
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        const px = x + Math.cos(ang) * r;
        const pz = z + Math.sin(ang) * r;
        if (isWalkable(px, pz, radius)) return { x: px, z: pz };
      }
    }
    return { x, z };
  }

  /* ------------------------------- runtime -------------------------------- */

  const world = {
    root,
    colliders,
    bounds,
    headland,
    chunks,
    blockMeta,
    lightAnchors,
    lightPool,
    interiors,
    water,
    coast,
    landmarks,
    signs,
    groundHeightAt,
    isWalkable,
    resolveCircle,
    collidesAt,
    raycastColliders,
    addCollider,
    blockAt,
    nearestOpenPoint,
    graph,
    update(dt, elapsed, { camera, sky, playerPos, quality: q = quality } = {}) {
      // chunk visibility
      // Streamed-city radius: the fog closes in around 500 m, so drawing
      // past 700 m was pure vertex cost with nothing to show for it.
      const lod = q === 'low' ? 380 : q === 'medium' ? 520 : q === 'ultra' ? 1000 : 700;
      const px = playerPos?.x ?? camera?.position.x ?? 0;
      const pz = playerPos?.z ?? camera?.position.z ?? 0;
      for (const c of chunks) {
        const d = Math.hypot(c.center.x - px, c.center.z - pz);
        c.group.visible = d < lod + c.radius;
      }

      // Cape detail LOD: the headland terrain, its climbing roads and the
      // causeway stay visible from the city, but villas, palms, terrace walls
      // and surf are sub-pixel past ~650 m. Hiding them at distance keeps the
      // new landmass inside the old draw budget without a visible pop through
      // the fog.
      if (headland?.group) {
        const nearCape = Math.min(
          Math.hypot(px - headland.center.x, pz - headland.center.z),
          Math.hypot(px - headland.island.x, pz - headland.island.z),
        );
        const detailRange = q === 'low' ? 420 : q === 'medium' ? 650 : q === 'ultra' ? 1100 : 850;
        const showDetail = nearCape < detailRange;
        if (headland._showDetail !== showDetail) {
          headland._showDetail = showDetail;
          for (const o of headland.group.children) {
            if (o.userData.capeDetail) o.visible = showDetail;
          }
        }
      }

      // Night response for the street lighting and asphalt sheen.
      const night = sky?.nightFactor ?? 0;
      if (worldMaterials.poolMat) worldMaterials.poolMat.opacity = 0.02 + night * 0.5;
      if (worldMaterials.litMat) worldMaterials.litMat.opacity = 0.22 + night * 0.78;
      if (worldMaterials.neonMat) worldMaterials.neonMat.opacity = 0.3 + night * 0.7;
      if (worldMaterials.pools) worldMaterials.pools.visible = night > 0.08;
      if (M.asphalt) {
        M.asphalt.roughness = 0.94 - night * 0.34;
        M.asphalt.metalness = 0.04 + night * 0.22;
        M.asphalt.envMapIntensity = 0.18 + night * 0.85;
      }

      // dynamic lights: nearest anchors, refreshed a few times a second
      world._lightTimer = (world._lightTimer || 0) + dt;
      if (world._lightTimer > 0.22) {
        world._lightTimer = 0;
        const lamp = sky?.lampFactor ?? 0;
        if (shaftMatRef) shaftMatRef.opacity = 0.012 + lamp * 0.055;
        const enable = lamp > 0.04;
        const sorted = [];
        for (const a of lightAnchors) {
          const d = (a.x - px) ** 2 + (a.z - pz) ** 2;
          if (d < 78 * 78) sorted.push({ a, d });
        }
        sorted.sort((m, n) => m.d - n.d);
        for (let i = 0; i < lightPool.length; i++) {
          const l = lightPool[i];
          const entry = enable ? sorted[i] : null;
          if (!entry) {
            l.intensity = 0;
            continue;
          }
          const a = entry.a;
          const base = a.kind === 'street' ? a.intensity ?? 170 : Math.max(48, (a.intensity ?? 18) * 3.4);
          l.position.set(a.x, a.y ?? 4, a.z);
          l.color.setHex(a.color ?? 0xffd7a0);
          l.distance = a.distance ?? 28;
          l.intensity = base * Math.min(1, 1.25 - entry.d / 6084) * (0.55 + lamp * 0.85);
        }
      }

      // traffic light bulbs
      world._signalTimer = (world._signalTimer || 0) + dt;
      if (world._signalTimer > 0.12 && signalNodes.bulbs) {
        world._signalTimer = 0;
        const bulbs = signalNodes.bulbs;
        const t = elapsed;
        const r = new THREE.Color(0.32, 0.02, 0.02);
        const a = new THREE.Color(0.35, 0.2, 0.01);
        const g = new THREE.Color(0.05, 0.5, 0.16);
        for (const s of signalNodes) {
          const phase = graph.signal(s.nodeId, s.axis, t);
          const start = s.bulbStart;
          bulbs.setColorAt(start, phase === 'red' ? r : r.clone().multiplyScalar(0.12));
          bulbs.setColorAt(start + 1, phase === 'amber' ? a : a.clone().multiplyScalar(0.12));
          bulbs.setColorAt(start + 2, phase === 'green' ? g : g.clone().multiplyScalar(0.12));
        }
        if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
      }

      // surf + coast animation
      coast.update(elapsed);
      landmarks.update(elapsed);

      // ocean
      water.update(dt, camera, {
        sunDir: sky?.sunDir,
        sunColor: sky?.sunColor,
        horizon: sky?.horizonColor,
        zenith: sky?.zenithColor,
        night: sky?.nightFactor ?? 0,
        rain: sky?.rain ?? 0,
      });
    },
    setQuality(settings) {
      // Accept a preset name or a settings object (the engine passes the name,
      // the object carries the light count). Resolving both in one place stops
      // the pool silently falling back to 10 at every preset.
      let name = quality;
      let lights = LIGHT_BUDGET[name] ?? 10;
      if (typeof settings === 'string') {
        name = settings;
        lights = LIGHT_BUDGET[name] ?? 10;
      } else if (settings && typeof settings === 'object') {
        name = settings.qualityName || (settings.shadowSize >= 4096 ? 'ultra' : settings.shadowSize >= 2048 ? 'high' : 'medium');
        lights = settings.lights ?? LIGHT_BUDGET[name] ?? 10;
      }
      buildLightPool(lights);
      water.setQuality(name);
    },
    dispose() {
      root.traverse((o) => {
        if (o.isMesh) {
          o.geometry?.dispose?.();
        }
      });
      water.dispose();
      coast.dispose();
      landmarks.dispose();
      scene.remove(root);
    },
  };

  world._lightTimer = 0;
  world._signalTimer = 0;

  return world;
}

function uvScalePlane(geometry, sx, sy) {
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy);
  return geometry;
}
