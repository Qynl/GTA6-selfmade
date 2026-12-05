/**
 * Procedural vehicle models, built entirely from primitives at 1:1 scale.
 *
 * Design notes
 * ------------
 * Each car is assembled from an extruded side profile (rounded by a bevel) plus a
 * separate greenhouse, custom glass quads, wheel-arch shadow boxes and detail
 * parts. Everything static is merged into a handful of meshes by material, and
 * all four wheels are instanced, so a high-detail car is ~11-14 draw calls and a
 * traffic car 5 (6 with a taxi sign).
 *
 * Conventions: origin at the ground contact patch, +Z forward, metres.
 *
 * Material buckets are merged per vehicle, so per-vehicle emissives (brake lights,
 * sirens) are cloned and safe to animate.
 *
 * buildVehicleMesh(type, colorHex, { lod = 'high' }) returns
 *   { group, wheels, body, headlights, taillights, brakeLights, reverseLights,
 *     sirenLights, brakeMaterial, dimensions, chassis, dispose }
 * Each wheel entry: { mesh (spins on local X), steerGroup, front, radius }.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { M, carPaint } from '../core/materials.js';

/* ------------------------------- dimensions ------------------------------- */

export const VEHICLE_SPECS = {
  sedan: {
    name: 'Vesper Sedan',
    type: 'sedan',
    length: 4.7,
    width: 1.85,
    height: 1.49,
    wheelbase: 2.8,
    track: 1.58,
    wheelRadius: 0.335,
    mass: 1490,
    topSpeed: 58, // m/s (~209 km/h)
    accel: 8.6,
    grip: 7.6,
    brake: 12.5,
    belt: 1.0,
    cabinWidth: 0.84,
    body: [
      [-2.35, 0.58], [-2.34, 0.82], [-2.24, 0.96], [-1.9, 1.0], [-0.9, 1.01],
      [0.55, 1.01], [1.55, 0.99], [2.05, 0.93], [2.31, 0.82], [2.35, 0.58],
    ],
    cabin: [[-1.68, 0.99], [-1.05, 1.46], [-0.55, 1.49], [0.32, 1.49], [1.05, 0.99]],
    palette: [0x1b2230, 0xe8e6df, 0x7d1f2a, 0x2f4f6a, 0x8b8f96, 0x0d0f12, 0x35564a],
  },
  coupe: {
    name: 'Kite GT',
    type: 'coupe',
    length: 4.55,
    width: 1.9,
    height: 1.32,
    wheelbase: 2.72,
    track: 1.62,
    wheelRadius: 0.345,
    mass: 1380,
    topSpeed: 66,
    accel: 10.4,
    grip: 8.4,
    brake: 14,
    belt: 0.93,
    cabinWidth: 0.82,
    body: [
      [-2.275, 0.56], [-2.27, 0.78], [-2.15, 0.9], [-1.6, 0.94], [-0.4, 0.96],
      [0.75, 0.94], [1.55, 0.88], [2.05, 0.78], [2.25, 0.62], [2.275, 0.56],
    ],
    cabin: [[-1.62, 0.92], [-0.95, 1.28], [-0.15, 1.31], [0.55, 1.3], [1.08, 0.92]],
    palette: [0xd8dee6, 0x11151b, 0xa8241f, 0x1e4d6b, 0xc9a227, 0x2b2f36],
  },
  super: {
    name: 'Mako RS',
    type: 'super',
    length: 4.6,
    width: 2.0,
    height: 1.16,
    wheelbase: 2.65,
    track: 1.7,
    wheelRadius: 0.36,
    mass: 1280,
    topSpeed: 79,
    accel: 14.2,
    grip: 9.8,
    brake: 17,
    belt: 0.8,
    cabinWidth: 0.8,
    body: [
      [-2.3, 0.5], [-2.28, 0.66], [-2.1, 0.78], [-1.5, 0.8], [0.3, 0.82],
      [1.3, 0.78], [1.95, 0.68], [2.25, 0.56], [2.3, 0.5],
    ],
    cabin: [[-1.5, 0.79], [-0.85, 1.1], [-0.2, 1.13], [0.45, 1.1], [0.98, 0.79]],
    palette: [0xff3b1f, 0x0a0c10, 0xe8e6df, 0x1c6b8a, 0xf0c53a],
  },
  suv: {
    name: 'Ridgeback 4x4',
    type: 'suv',
    length: 4.95,
    width: 1.97,
    height: 1.78,
    wheelbase: 2.95,
    track: 1.68,
    wheelRadius: 0.395,
    mass: 2080,
    topSpeed: 51,
    accel: 7.3,
    grip: 6.7,
    brake: 11,
    belt: 1.13,
    cabinWidth: 0.88,
    body: [
      [-2.475, 0.66], [-2.47, 0.95], [-2.3, 1.1], [-1.8, 1.13], [0.9, 1.13],
      [1.75, 1.1], [2.3, 1.02], [2.45, 0.85], [2.475, 0.66],
    ],
    cabin: [[-2.2, 1.11], [-2.05, 1.66], [-1.8, 1.72], [0.6, 1.72], [1.15, 1.11]],
    palette: [0x24303a, 0xe4e2d8, 0x3f5a3c, 0x6e2a22, 0x9199a2, 0x1a1c1f],
  },
  van: {
    name: 'Hauler 250',
    type: 'van',
    length: 5.45,
    width: 2.02,
    height: 2.2,
    wheelbase: 3.2,
    track: 1.72,
    wheelRadius: 0.375,
    mass: 2240,
    topSpeed: 46,
    accel: 5.6,
    grip: 6.1,
    brake: 10,
    belt: 0.98,
    cabinWidth: 0.9,
    body: [
      [-2.725, 0.62], [-2.72, 0.96], [-2.6, 1.0], [-0.5, 1.0], [1.5, 1.0],
      [2.2, 0.95], [2.6, 0.8], [2.725, 0.62],
    ],
    cabin: [[-2.68, 0.98], [-2.6, 2.06], [-2.2, 2.12], [0.9, 2.12], [1.75, 0.98]],
    palette: [0xe6e3d8, 0x2b3b4a, 0x8a2b25, 0x4f5c52, 0xc9a04a],
  },
  police: {
    name: 'Paradise PD Cruiser',
    type: 'police',
    length: 4.85,
    width: 1.92,
    height: 1.5,
    wheelbase: 2.88,
    track: 1.62,
    wheelRadius: 0.35,
    mass: 1660,
    topSpeed: 64,
    accel: 11.2,
    grip: 8.8,
    brake: 15,
    belt: 1.0,
    cabinWidth: 0.85,
    body: [
      [-2.425, 0.58], [-2.42, 0.84], [-2.3, 0.98], [-1.9, 1.02], [-0.8, 1.03],
      [0.65, 1.03], [1.6, 1.0], [2.14, 0.93], [2.4, 0.8], [2.425, 0.58],
    ],
    cabin: [[-1.7, 1.0], [-1.08, 1.46], [-0.5, 1.49], [0.35, 1.49], [1.12, 1.0]],
    palette: [0xeceff2],
  },
  bus: {
    name: 'Coastline Metro',
    type: 'bus',
    length: 11.4,
    width: 2.56,
    height: 3.1,
    wheelbase: 6.2,
    track: 2.04,
    wheelRadius: 0.49,
    mass: 11200,
    topSpeed: 27,
    accel: 3.6,
    grip: 5.4,
    brake: 7.5,
    belt: 1.55,
    cabinWidth: 1.12,
    body: [
      [-5.7, 0.56], [-5.7, 2.6], [-5.42, 2.86], [5.42, 2.86], [5.7, 2.6], [5.7, 0.56],
    ],
    cabin: [[-5.54, 1.6], [-5.36, 2.72], [4.9, 2.72], [5.32, 1.6]],
    palette: [0xf1efe4, 0x2a6a72, 0xd6c29a, 0x8c2b2b],
  },
  truck: {
    name: 'Harbour Box Truck',
    type: 'truck',
    length: 7.3,
    width: 2.34,
    height: 2.98,
    wheelbase: 4.15,
    track: 1.9,
    wheelRadius: 0.43,
    mass: 6800,
    topSpeed: 34,
    accel: 4.4,
    grip: 5.8,
    brake: 9,
    belt: 1.2,
    cabinWidth: 0.98,
    body: [
      [-3.65, 0.58], [-3.65, 2.56], [-3.38, 2.82], [3.38, 2.82], [3.65, 2.56], [3.65, 0.58],
    ],
    cabin: [[-0.55, 1.5], [0.1, 2.62], [3.2, 2.62], [3.44, 1.5]],
    palette: [0xe7e1d3, 0x35586a, 0x8a4a2a, 0x4b5d4c],
  },
  taxi: {
    name: 'Vesper Cab',
    type: 'taxi',
    length: 4.75,
    width: 1.88,
    height: 1.47,
    wheelbase: 2.82,
    track: 1.6,
    wheelRadius: 0.335,
    mass: 1520,
    topSpeed: 56,
    accel: 8.4,
    grip: 7.5,
    brake: 12.5,
    belt: 1.0,
    cabinWidth: 0.84,
    body: [
      [-2.375, 0.58], [-2.37, 0.82], [-2.26, 0.97], [-1.9, 1.01], [-0.85, 1.02],
      [0.6, 1.02], [1.6, 1.0], [2.1, 0.94], [2.35, 0.82], [2.375, 0.58],
    ],
    cabin: [[-1.7, 1.0], [-1.07, 1.44], [-0.5, 1.47], [0.36, 1.47], [1.1, 1.0]],
    palette: [0xf2c12e],
  },
};

/* --------------------------------- helpers -------------------------------- */

function normalizeGeometry(geo) {
  let g = geo;
  if (g.index) g = g.toNonIndexed();
  for (const name of Object.keys(g.attributes)) {
    if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
  }
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) {
    const count = g.attributes.position.count;
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
  }
  return g;
}

function push(bucket, geo, matrix) {
  if (!geo) return;
  if (matrix) geo.applyMatrix4(matrix);
  bucket.push(normalizeGeometry(geo));
}

function box(w, h, d, x = 0, y = 0, z = 0) {
  return new THREE.BoxGeometry(w, h, d).translate(x, y, z);
}

function cylinder(rt, rb, h, seg, x, y, z, axis = 'x') {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, false);
  if (axis === 'x') g.rotateZ(Math.PI / 2);
  else if (axis === 'z') g.rotateX(Math.PI / 2);
  return g.translate(x, y, z);
}

/** Extrude a side profile (x = length, y = height) across `width`.
 *  Passing arches cuts real wheel openings into the lower edge, so tyres sit in
 *  the body instead of showing under a closed slab. */
function extrudeProfile(points, width, bevel = 0.055, arches = null, holes = null) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1]);
  if (holes && holes.length) {
    for (const pts of holes) {
      const hole = new THREE.Path();
      hole.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) hole.lineTo(pts[i][0], pts[i][1]);
      hole.closePath();
      shape.holes.push(hole);
    }
  }
  if (arches && arches.length) {
    const bottomY = points[points.length - 1][1];
    let curZ = points[points.length - 1][0];
    const ordered = [...arches].sort((a, b) => b.z - a.z);
    for (const a of ordered) {
      const dy = Math.max(0, bottomY - a.axleY);
      const dz = Math.sqrt(Math.max(0.0001, a.r * a.r - dy * dy));
      const startZ = a.z + dz;
      if (startZ < curZ) shape.lineTo(startZ, bottomY);
      const ang = Math.atan2(dy, dz);
      shape.absarc(a.z, a.axleY, a.r, ang, Math.PI - ang, false);
      curZ = a.z - dz;
    }
    shape.lineTo(points[0][0], bottomY);
  }
  shape.closePath();
  const depth = Math.max(0.05, width - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 2,
    steps: 1,
  });
  geo.translate(0, 0, -depth / 2);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth01 = (v) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};

/** Narrow the nose/tail in plan view and crown the hood/roof so the slab sides
 *  stop reading as a single extruded rectangle. */
function sculptBody(geo, width, length, topY) {
  const p = geo.attributes.position;
  const halfW = width / 2;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const end = smooth01((Math.abs(z) / (length / 2) - 0.55) / 0.45);
    const px = x * (1 - end * 0.05);
    const crown = y > topY - 0.09 ? (1 - Math.min(1, Math.abs(px) / halfW) ** 2) * 0.022 : 0;
    p.setXYZ(i, px, y + crown, z);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** Vertical colour gradient for glass: nearly black at the roof, a blue-green
 *  reflection near the beltline. */
function paintYGradient(geo, bottomHex, topHex) {
  const pos = geo.attributes.position;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const lo = new THREE.Color(bottomHex);
  const hi = new THREE.Color(topHex);
  const c = new THREE.Color();
  const arr = new Float32Array(pos.count * 3);
  const span = Math.max(0.05, maxY - minY);
  for (let i = 0; i < pos.count; i++) {
    c.copy(lo).lerp(hi, clamp01((pos.getY(i) - minY) / span));
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}

function paintVertexColor(geo, hex) {
  const c = new THREE.Color(hex);
  const n = geo.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}

/* --------------------------------- text ---------------------------------- */

const textCache = new Map();

function textTexture(text, { bg = '#0c1018', fg = '#eef8ff', w = 256, h = 128, font = 'bold 56px Arial, sans-serif' } = {}) {
  const key = `${text}|${bg}|${fg}|${w}x${h}`;
  if (textCache.has(key)) return textCache.get(key);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = fg;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = String(text).split('\n');
  const lh = lines.length > 1 ? h * 0.42 : h;
  lines.forEach((line, i) => {
    const y = lines.length > 1 ? h * 0.5 + (i - (lines.length - 1) / 2) * lh : h / 2 + 2;
    ctx.fillText(line, w / 2, y);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  textCache.set(key, tex);
  return tex;
}

const plateCache = new Map();
function plateMaterial(seed = 0) {
  const idx = Math.abs(seed) % 8;
  if (plateCache.has(idx)) return plateCache.get(idx);
  const digits = `${100 + ((idx * 137) % 899)}`;
  const tex = textTexture(`PARADISE\n${digits}`, {
    bg: '#e9e7de',
    fg: '#16202a',
    w: 256,
    h: 128,
    font: 'bold 46px Arial, sans-serif',
  });
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65, metalness: 0.05 });
  plateCache.set(idx, mat);
  return mat;
}

/* --------------------------------- wheels -------------------------------- */

/**
 * Shared material for the low-LOD trim/glass shell. One material for the whole
 * traffic fleet keeps shader programs down; the look comes from vertex colours
 * baked per part (dark glass, chrome trim, plastic bumpers).
 */
let detailMaterial = null;
function getDetailMaterial() {
  if (!detailMaterial) {
    detailMaterial = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.24,
      metalness: 0.55,
      envMapIntensity: 1.55,
    });
    detailMaterial.name = 'vehicle_detail_shared';
  }
  return detailMaterial;
}

let rimMaterial = null;
function getRimMaterial() {
  if (!rimMaterial) {
    rimMaterial = new THREE.MeshStandardMaterial({
      color: 0xc6ced6,
      metalness: 0.65,
      roughness: 0.32,
      envMapIntensity: 1.15,
    });
    rimMaterial.name = 'vehicle_rim_shared';
  }
  return rimMaterial;
}

let lowWheelMaterial = null;
function getLowWheelMaterial() {
  if (!lowWheelMaterial) {
    lowWheelMaterial = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.52,
      metalness: 0.3,
    });
    lowWheelMaterial.name = 'vehicle_wheel_shared';
  }
  return lowWheelMaterial;
}

const WHEEL_TMP = new THREE.Matrix4();

/** Build the tyre + rim geometry once; instancing reuses it for all four wheels. */
function makeWheelGeometries(radius, width, high) {
  // Lathe a real tyre cross-section: bead seat, sidewall bulge, flat tread and
  // rounded shoulders. A plain cylinder reads as a plastic roller up close.
  const halfW = width / 2;
  const profile = [
    new THREE.Vector2(radius * 0.64, -halfW),
    new THREE.Vector2(radius * 0.82, -halfW * 0.94),
    new THREE.Vector2(radius * 0.95, -halfW * 0.66),
    new THREE.Vector2(radius * 0.995, -halfW * 0.3),
    new THREE.Vector2(radius * 0.995, halfW * 0.3),
    new THREE.Vector2(radius * 0.95, halfW * 0.66),
    new THREE.Vector2(radius * 0.82, halfW * 0.94),
    new THREE.Vector2(radius * 0.64, halfW),
  ];
  const tireGeo = normalizeGeometry(
    new THREE.LatheGeometry(profile, high ? 24 : 16).rotateZ(Math.PI / 2),
  );
  const rimGeo = normalizeGeometry(
    new THREE.CylinderGeometry(radius * 0.64, radius * 0.64, width * 1.02, high ? 18 : 8, 1, high).rotateZ(
      Math.PI / 2,
    ),
  );

  if (high) {
    const rimParts = [rimGeo];
    // Chrome rim lip: without it the five spokes read as a flat flower from
    // the side. The barrel is thin, the lip catches a highlight.
    const lip = new THREE.TorusGeometry(radius * 0.61, radius * 0.035, 5, 18);
    lip.rotateY(Math.PI / 2);
    rimParts.push(normalizeGeometry(lip));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spoke = new THREE.BoxGeometry(width * 0.48, radius * 0.93, 0.045);
      spoke.rotateX(a);
      rimParts.push(normalizeGeometry(spoke));
    }
    const hub = new THREE.CylinderGeometry(radius * 0.2, radius * 0.22, width * 0.86, 8);
    hub.rotateZ(Math.PI / 2);
    rimParts.push(normalizeGeometry(hub));

    const mergedRim = mergeGeometries(rimParts, false);
    for (const g of rimParts) g.dispose();
    return { tireGeo, rimGeo: mergedRim, lowGeo: null };
  }

  const tireC = paintVertexColor(tireGeo, 0x0d0f11);
  const rimC = paintVertexColor(rimGeo, 0xb9c2cc);
  const parts = [tireC, rimC];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const spoke = new THREE.BoxGeometry(width * 0.7, radius * 0.9, 0.05);
    spoke.rotateX(a);
    parts.push(paintVertexColor(normalizeGeometry(spoke), 0xd2d9df));
  }
  const lowGeo = mergeGeometries(parts, false);
  for (const g of parts) g.dispose();
  return { tireGeo: null, rimGeo: null, lowGeo };
}

/** Pull the four instance matrices from the wheel proxies the physics drives. */
function syncWheels(wheels, instanced) {
  for (let m = 0; m < instanced.length; m++) {
    const inst = instanced[m];
    if (!inst) continue;
    for (let i = 0; i < wheels.length; i++) {
      const w = wheels[i];
      w.steerGroup.updateMatrix();
      w.mesh.updateMatrix();
      WHEEL_TMP.multiplyMatrices(w.steerGroup.matrix, w.mesh.matrix);
      inst.setMatrixAt(i, WHEEL_TMP);
    }
    inst.instanceMatrix.needsUpdate = true;
  }
}

/**
 * One InstancedMesh holds all four wheels (low LOD) or the tyres plus a second
 * for the chrome rims (high LOD). The wheel proxies keep the exact public shape
 * `{ mesh, steerGroup, front, radius }` that vehiclePhysics rotates and steers, so
 * spin and steering are preserved with a quarter of the draw calls.
 */
function buildWheels(group, spec, high, ownedGeometries) {
  const radius = spec.wheelRadius;
  const width =
    spec.type === 'bus' ? 0.3 : spec.type === 'truck' ? 0.28 : spec.type === 'super' ? 0.27 : spec.type === 'suv' ? 0.255 : spec.type === 'van' ? 0.26 : 0.245;
  const geoms = makeWheelGeometries(radius, width, high);
  const wheelZs = [spec.wheelbase / 2, -spec.wheelbase / 2];
  const trackHalf = spec.track / 2 + (spec.type === 'bus' ? 0.02 : 0.045);
  const wheelXs = [trackHalf, -trackHalf];

  const wheels = [];
  for (const z of wheelZs) {
    for (const x of wheelXs) {
      const steer = new THREE.Object3D();
      steer.name = 'wheel_steer';
      steer.position.set(x, radius, z);
      const spin = new THREE.Object3D();
      spin.name = 'wheel_spin';
      steer.add(spin);
      group.add(steer);
      wheels.push({ mesh: spin, steerGroup: steer, front: z > 0, radius });
    }
  }

  const entries = high
    ? [
        [geoms.tireGeo, M.rubber || new THREE.MeshStandardMaterial({ color: 0x111316, roughness: 0.95 }), 'wheels_tire'],
        [geoms.rimGeo, getRimMaterial(), 'wheels_rim'],
      ]
    : [[geoms.lowGeo, getLowWheelMaterial(), 'wheels']];


  const instanced = [];
  for (const [geo, material, name] of entries) {
    if (!geo) continue;
    const inst = new THREE.InstancedMesh(geo, material, 4);
    inst.name = name;
    inst.castShadow = high;
    inst.receiveShadow = false;
    inst.frustumCulled = false;
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    inst.onBeforeRender = () => syncWheels(wheels, instanced);
    group.add(inst);
    instanced.push(inst);
    ownedGeometries.push(geo);
  }
  syncWheels(wheels, instanced);
  return wheels;
}

/* ------------------------------ main builder ------------------------------ */

export function buildVehicleMesh(type, colorHex, { lod = 'high' } = {}) {
  const spec = VEHICLE_SPECS[type] || VEHICLE_SPECS.sedan;
  const high = lod !== 'low';
  const L = spec.length;
  const W = spec.width;
  const H = spec.height;
  const belt = spec.belt;
  const color = colorHex ?? spec.palette[0];
  const group = new THREE.Group();
  const chassis = new THREE.Group();
  group.add(chassis);

  const buckets = {
    paint: [],
    glass: [],
    trim: [],
    chrome: [],
    dark: [],
    lightWhite: [],
    lightRed: [],
    lightAmber: [],
    sirenRed: [],
    sirenBlue: [],
  };
  const ownedMaterials = [];
  const ownedGeometries = [];

  /* body shell */
  const bodyTop = Math.max(...spec.body.map((p) => p[1]));
  const axleY = spec.wheelRadius;
  const archR = spec.wheelRadius + 0.03;
  const bodyGeo = sculptBody(
    extrudeProfile(spec.body, W, high ? 0.075 : 0.045, [
      { z: spec.wheelbase / 2, axleY, r: archR },
      { z: -spec.wheelbase / 2, axleY, r: archR },
    ]),
    W,
    L,
    bodyTop,
  );
  push(buckets.paint, bodyGeo);
  // The extrusion cap lands on ±width/2; side details sit just proud of it.
  const bodyX = W / 2 + 0.002;

  /* lower body: rocker + aprons, leaving the wheel arches open */
  const wb = spec.wheelbase;
  const R = spec.wheelRadius;
  const archFront = wb / 2 + R - 0.06;
  const archRear = -(wb / 2 + R - 0.06);
  const lowerH = 0.34;
  const lowerY = 0.25 + lowerH / 2;
  push(buckets.dark, box(W * 0.8, lowerH, wb - R * 2, 0, lowerY, 0)); // rocker
  push(buckets.paint, box(W * 0.9, 0.3, L / 2 - archFront, 0, 0.46, (L / 2 + archFront) / 2)); // front apron
  push(buckets.paint, box(W * 0.9, 0.3, -L / 2 - archRear, 0, 0.46, (-L / 2 + archRear) / 2)); // rear apron
  // Dark wheel-well liner plus a painted arch lip that stands proud of the
  // body. The lip is what makes the wheel read as sitting *in* the car.
  for (const z of [wb / 2, -wb / 2]) {
    for (const sx of [1, -1]) {
      // A dark liner set inboard of the tyre, visible through the cut arch.
      push(buckets.dark, box(0.02, R * 2.0, R * 2.0, sx * (bodyX - 0.3), R, z));
      push(buckets.dark, box(0.02, R * 0.3, R * 1.9, sx * (bodyX - 0.3), R * 1.94, z));
      // The painted lip is what makes a wheel read as sitting inside the body.
      // It is one small torus merged into the paint bucket, so low LOD gets it too.
      const lip = new THREE.TorusGeometry(archR + 0.004, 0.028, 5, high ? 18 : 10, Math.PI);
      lip.rotateY(Math.PI / 2);
      lip.translate(sx * (W / 2 + 0.003), R, z);
      push(buckets.paint, lip);
    }
  }

  /* bumpers, intakes, grille */
  push(buckets.paint, box(W, 0.28, 0.3, 0, 0.44, L / 2 - 0.12));
  push(buckets.paint, box(W, 0.28, 0.28, 0, 0.44, -L / 2 + 0.12));
  push(buckets.dark, box(W * 0.94, 0.12, 0.34, 0, 0.3, L / 2 - 0.1));
  push(buckets.dark, box(W * 0.94, 0.12, 0.32, 0, 0.3, -L / 2 + 0.1));
  push(buckets.dark, box(W * 0.44, 0.18, 0.08, 0, H * 0.46, L / 2 - 0.01));
  if (high) {
    push(buckets.chrome, box(W * 0.44, 0.022, 0.09, 0, H * 0.46, L / 2 - 0.02));
    push(buckets.chrome, box(0.024, 0.17, 0.09, 0, H * 0.46, L / 2 - 0.02));
  } else {
    push(buckets.dark, box(W * 0.42, 0.02, 0.085, 0, H * 0.46, L / 2 - 0.02));
  }

  /* greenhouse: thin side frames + roof, with real window openings */
  const cabinBaseY = Math.min(...spec.cabin.map((p) => p[1]));
  const cabinTopY = Math.max(...spec.cabin.map((p) => p[1]));
  const cw = (W * spec.cabinWidth) / 2;
  const p0 = spec.cabin[0];
  const p1 = spec.cabin[1];
  // Bus/truck cabins are authored as 4-point profiles; cars have 5 points.
  const fourPoint = spec.cabin.length < 5;
  const p2 = fourPoint ? spec.cabin[2] : spec.cabin[3];
  const p3 = fourPoint ? spec.cabin[3] : spec.cabin[4];
  const roofY = Math.max(p1[1], p2[1]);

  /* glass */
  const glassMat = M.carGlass
    ? M.carGlass.clone()
    : new THREE.MeshPhysicalMaterial({ color: 0x0a1218, transparent: true, opacity: 0.6, roughness: 0.05, metalness: 0.4 });
  glassMat.side = THREE.DoubleSide;
  glassMat.transparent = true;
  ownedMaterials.push(glassMat);

  const wind = {
    dx: p3[0] - p2[0],
    dy: p3[1] - p2[1],
  };
  const wsLen = Math.hypot(wind.dx, wind.dy);
  const wsAngle = -Math.atan2(wind.dx, Math.abs(wind.dy));
  push(
    buckets.glass,
    new THREE.BoxGeometry(cw * 1.68, wsLen * 0.96, 0.03).rotateX(wsAngle).translate(0, (p2[1] + p3[1]) / 2, (p2[0] + p3[0]) / 2),
  );
  const rear = { dx: p1[0] - p0[0], dy: p1[1] - p0[1] };
  const rwLen = Math.hypot(rear.dx, rear.dy);
  const rwAngle = Math.atan2(rear.dx, Math.abs(rear.dy));
  push(
    buckets.glass,
    new THREE.BoxGeometry(cw * 1.66, rwLen * 0.94, 0.03).rotateX(rwAngle).translate(0, (p0[1] + p1[1]) / 2, (p0[0] + p1[0]) / 2),
  );

  const beltY = belt + 0.055;
  const topY = roofY - 0.075;
  const midZ = (p1[0] + p2[0]) / 2;
  const sideX = cw + 0.004;
  // Keep window openings inside the frame even on tall bus/truck cabins.
  const windowBaseY = Math.max(beltY, Math.min(p0[1], p3[1]) + 0.05);
  const sideWindows = [];
  if (type === 'coupe' || type === 'super') {
    sideWindows.push([
      [p0[0] + 0.16, windowBaseY],
      [p1[0] + 0.02, topY],
      [p2[0] - 0.04, topY],
      [p3[0] - 0.16, windowBaseY],
    ]);
  } else if (type === 'van' || type === 'truck') {
    sideWindows.push([
      [p2[0] + 0.1, windowBaseY],
      [p2[0] + 0.06, topY],
      [p3[0] - 0.18, topY],
      [p3[0] - 0.16, windowBaseY],
    ]);
  } else if (type === 'bus') {
    // Six bays with real pillars instead of one black slab side.
    const n = 6;
    const z0 = p0[0] + 0.22;
    const z1 = p3[0] - 0.12;
    for (let i = 0; i < n; i++) {
      const za = z0 + ((z1 - z0) * i) / n + 0.09;
      const zb = z0 + ((z1 - z0) * (i + 1)) / n - 0.09;
      sideWindows.push([
        [za, windowBaseY],
        [za + 0.02, topY],
        [zb - 0.02, topY],
        [zb, windowBaseY],
      ]);
    }
  } else {
    sideWindows.push([
      [p0[0] + 0.16, windowBaseY],
      [p1[0] + 0.05, topY],
      [midZ - 0.06, topY],
      [midZ - 0.06, windowBaseY],
    ]);
    sideWindows.push([
      [midZ + 0.05, windowBaseY],
      [midZ + 0.05, topY],
      [p2[0] - 0.06, topY],
      [p3[0] - 0.16, windowBaseY],
    ]);
  }
  // Build the greenhouse as two thin frames with the side windows cut out, a
  // roof panel, and glass. That lets the seats/dash show through instead of
  // painting windows onto a solid block.
  for (const sign of [1, -1]) {
    const frame = extrudeProfile(spec.cabin, 0.05, 0.008, null, sideWindows);
    const fp = frame.attributes.position;
    const span = Math.max(0.05, cabinTopY - cabinBaseY);
    for (let i = 0; i < fp.count; i++) {
      const t = clamp01((fp.getY(i) - cabinBaseY) / span);
      fp.setX(i, sign * cw * (1 - 0.13 * t) + fp.getX(i));
    }
    fp.needsUpdate = true;
    frame.computeVertexNormals();
    push(buckets.paint, frame);
  }
  // Dark B-pillar: breaks the long glass band and makes the four-door read.
  if (type === 'sedan' || type === 'suv' || type === 'taxi') {
    for (const sign of [1, -1]) {
      push(buckets.dark, box(0.018, Math.max(0.08, topY - windowBaseY), 0.065, sign * (sideX + 0.003), (topY + windowBaseY) / 2, midZ));
    }
  }
  const roofW = 2 * (cw * 0.87 + 0.025);
  push(
    buckets.paint,
    box(roofW, 0.062, Math.max(0.1, p2[0] - p1[0]), 0, roofY - 0.018, (p1[0] + p2[0]) / 2),
  );

  for (const pts of sideWindows) {
    // Match the greenhouse tumblehome so the glass sits inside the pillars.
    for (const sign of [1, -1]) {
      const g = new THREE.BufferGeometry();
      const pos = [];
      for (const [z, y] of pts) {
        const t = clamp01((y - cabinBaseY) / Math.max(0.05, cabinTopY - cabinBaseY));
        pos.push(sign * sideX * (1 - 0.13 * t), y, z);
      }
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(sign > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
      g.computeVertexNormals();
      push(buckets.glass, g);
    }
    // chrome window surround
    if (high) {
      const bz0 = pts[0][0];
      const bz1 = pts[3][0];
      push(buckets.chrome, box(0.018, 0.018, Math.abs(bz1 - bz0), sideX + 0.005, windowBaseY - 0.012, (bz0 + bz1) / 2));
    }
  }


  // Glass gets a vertical tint gradient (near-black at the roof, blue-green at
  // the beltline) instead of one flat transparent colour.
  for (const g of buckets.glass) paintYGradient(g, 0x9dbcc2, 0x273d43);
  glassMat.vertexColors = true;
  glassMat.color.setHex(0xffffff);
  glassMat.opacity = Math.min(glassMat.opacity ?? 0.5, 0.4);
  // Low LOD has no seats, so give the glass a dark cabin mass to read against
  // instead of a pure black hole.
  if (!high && type !== 'bus' && type !== 'truck' && type !== 'van') {
    push(
      buckets.dark,
      box(cw * 1.72, 0.3, Math.abs(p2[0] - p1[0]) * 0.82, 0, (beltY + roofY) / 2, midZ),
    );
  }

  /* roof + trim */
  if (high) {
    push(buckets.paint, box(cw * 1.5, 0.03, Math.abs(p2[0] - p1[0]) * 0.55, 0, roofY + 0.015, (p1[0] + p2[0]) / 2));
    push(buckets.dark, box(0.06, 0.04, 0.2, 0, roofY + 0.04, (p1[0] + p2[0]) / 2 - 0.1)); // shark fin
  }

  /* cabin interior: seats, dash, wheel and mirror read through the glass */
  if (high && type !== 'van' && type !== 'truck' && type !== 'bus') {
    const cabRear = p0[0] + 0.24;
    const dashZ = p3[0] - 0.24;
    const seatY = Math.min(bodyTop + 0.06, roofY - 0.28);
    const backH = Math.max(0.14, Math.min(0.3, roofY - 0.06 - seatY));
    const dashY = Math.max(bodyTop + 0.02, Math.min(1.04, p3[1] + 0.2));
    for (const sz of [cabRear + 0.5, cabRear + 1.45]) {
      for (const sx of [-0.28, 0.28]) {
        push(buckets.trim, box(0.36, 0.12, 0.44, sx, seatY, sz));
        push(buckets.trim, box(0.36, backH, 0.11, sx, seatY + backH / 2, sz - 0.22));
        push(buckets.trim, box(0.2, 0.04, 0.1, sx, seatY + backH + 0.015, sz - 0.22));
        push(buckets.trim, box(0.3, 0.05, 0.05, sx, seatY + 0.06, sz + 0.22));
      }
    }
    // dashboard + centre console
    push(buckets.trim, box(cw * 1.55, 0.14, 0.28, 0, dashY, dashZ));
    push(buckets.trim, box(0.2, 0.16, 0.66, 0, dashY - 0.06, cabRear + 1.3));
    push(buckets.trim, box(cw * 1.8, 0.02, Math.max(0.2, p2[0] - p1[0]), 0, roofY - 0.06, (p1[0] + p2[0]) / 2));
    // steering wheel, slightly tilted like a real column
    const steerY = Math.min(1.12, roofY - 0.24);
    const wheelGeo = new THREE.TorusGeometry(0.14, 0.018, 6, 16).rotateX(-0.35).translate(-0.28, steerY, cabRear + 1.86);
    push(buckets.dark, wheelGeo);
    push(buckets.dark, box(0.03, 0.03, 0.18, -0.28, steerY - 0.04, cabRear + 1.96));
    // rear-view mirror
    push(buckets.dark, box(0.2, 0.05, 0.035, 0, roofY - 0.2, p2[0] + 0.03));
  }

  /* static brake discs + calipers behind the spokes */
  if (high && type !== 'bus' && type !== 'truck') {
    for (const z of [wb / 2, -wb / 2]) {
      for (const sx of [1, -1]) {
        push(
          buckets.dark,
          cylinder(R * 0.55, R * 0.55, 0.026, 12, sx * (spec.track / 2 - 0.02), R, z, 'x'),
        );
        push(
          buckets.dark,
          box(0.035, R * 0.24, R * 0.16, sx * (spec.track / 2 + 0.01), R * 0.72, z),
        );
      }
    }
  }

  /* lights */
  const headMat = (M.headlight ? M.headlight.clone() : new THREE.MeshStandardMaterial({ color: 0x101318, emissive: 0xfff2d8, emissiveIntensity: 2 })).clone();
  const tailMat = (M.taillight ? M.taillight.clone() : new THREE.MeshStandardMaterial({ color: 0x180303, emissive: 0xff1c12, emissiveIntensity: 1.6 })).clone();
  const brakeMat = tailMat.clone();
  brakeMat.emissiveIntensity = 1.1;
  brakeMat.color = new THREE.Color(0x1a0303);
  const revMat = new THREE.MeshStandardMaterial({ color: 0x111417, emissive: 0xfff6e6, emissiveIntensity: 0.05 });
  ownedMaterials.push(headMat, tailMat, brakeMat, revMat);

  const lightY = type === 'van' || type === 'suv' ? 0.92 : type === 'super' ? 0.62 : 0.76;
  for (const x of [-W * 0.31, W * 0.31]) {
    push(buckets.lightWhite, box(W * 0.2, 0.085, 0.05, x, lightY, L / 2 - 0.015));
  }
  push(buckets.lightWhite, box(W * 0.7, 0.025, 0.045, 0, lightY - 0.075, L / 2 - 0.015)); // DRL
  for (const x of [-W * 0.31, W * 0.31]) {
    push(buckets.lightRed, box(W * 0.2, 0.1, 0.05, x, lightY + 0.02, -L / 2 + 0.015));
  }
  push(buckets.lightRed, box(W * 0.66, 0.035, 0.05, 0, lightY + 0.02, -L / 2 + 0.015));
  if (high) {
    // wipers parked at the base of the windshield
    if (type !== 'bus' && type !== 'truck') {
      push(buckets.dark, new THREE.BoxGeometry(0.44, 0.012, 0.022).rotateY(0.16).translate(-0.18, p3[1] + 0.02, p3[0] + 0.03));
      push(buckets.dark, new THREE.BoxGeometry(0.38, 0.012, 0.022).rotateY(0.1).translate(0.24, p3[1] + 0.02, p3[0] + 0.03));
    }
    push(buckets.lightAmber, box(0.2, 0.05, 0.04, -W / 2 + 0.08, lightY, L / 2 - 0.02));
    push(buckets.lightAmber, box(0.2, 0.05, 0.04, W / 2 - 0.08, lightY, L / 2 - 0.02));
    // chrome bezels make the rear lamps read as units, not painted stripes
    push(buckets.chrome, box(W * 0.66, 0.012, 0.02, 0, lightY + 0.085, -L / 2 + 0.03));
    push(buckets.chrome, box(W * 0.66, 0.012, 0.02, 0, lightY - 0.045, -L / 2 + 0.03));
  }

  /* details: merged into existing buckets, so low LOD pays no extra draws */
  {
    for (const sx of [-1, 1]) {
      const x = sx * bodyX;
      // door shut lines, following the body surface. Four-door cars get the
      // extra front/rear cuts and handles; coupes keep the two-door read.
      push(buckets.dark, box(0.012, 0.44, 0.014, x, 0.72, 0.62));
      push(buckets.dark, box(0.012, 0.44, 0.014, x, 0.72, -0.55));
      push(buckets.chrome, box(0.02, 0.045, 0.16, x + sx * 0.012, 0.9, 0.42));
      push(buckets.chrome, box(0.02, 0.045, 0.16, x + sx * 0.012, 0.9, -0.75));
      if (type === 'sedan' || type === 'suv' || type === 'taxi') {
        push(buckets.dark, box(0.012, 0.44, 0.014, x, 0.72, 1.18));
        push(buckets.dark, box(0.012, 0.44, 0.014, x, 0.72, -1.18));
        push(buckets.chrome, box(0.02, 0.045, 0.16, x + sx * 0.012, 0.9, 1.0));
        push(buckets.chrome, box(0.02, 0.045, 0.16, x + sx * 0.012, 0.9, -1.02));
      }
      // mirror: painted shell, dark glass face, chrome arm
      push(buckets.paint, box(0.14, 0.09, 0.18, x + sx * 0.1, beltY + 0.14, p3[0] + 0.02));
      push(buckets.dark, box(0.01, 0.07, 0.14, x + sx * 0.165, beltY + 0.14, p3[0] + 0.02));
      push(buckets.chrome, box(0.08, 0.022, 0.03, x + sx * 0.06, beltY + 0.1, p3[0] + 0.02));
      // side crease + sill trim
      push(buckets.chrome, box(0.012, 0.018, L * 0.46, x, 0.86, -0.05));
      push(buckets.chrome, box(0.014, 0.03, wb - R * 1.6, x, 0.34, 0));
      // fuel cap
      if (type !== 'van' && type !== 'bus' && type !== 'truck') {
        push(buckets.chrome, cylinder(0.07, 0.07, 0.016, 10, sx * (bodyX + 0.004), 0.82, -1.15, 'x'));
      }
    }
    // bumper seams
    push(buckets.dark, box(W * 0.98, 0.012, 0.02, 0, 0.58, L / 2 - 0.03));
    push(buckets.dark, box(W * 0.98, 0.012, 0.02, 0, 0.58, -L / 2 + 0.03));
    // exhaust
    const exY = 0.33;
    push(buckets.chrome, cylinder(0.045, 0.045, 0.16, 8, W * 0.26, exY, -L / 2 + 0.02, 'z'));
    if (type === 'super' || type === 'coupe') {
      push(buckets.chrome, cylinder(0.042, 0.042, 0.16, 8, -W * 0.26, exY, -L / 2 + 0.02, 'z'));
    }
    // spoiler
    if (type === 'super' || type === 'coupe') {
      push(buckets.paint, box(W * 0.72, 0.035, 0.22, 0, H - 0.03, -L / 2 + 0.32));
      push(buckets.paint, box(0.04, 0.12, 0.06, -W * 0.28, H - 0.09, -L / 2 + 0.34));
      push(buckets.paint, box(0.04, 0.12, 0.06, W * 0.28, H - 0.09, -L / 2 + 0.34));
    }
    if (type === 'suv') {
      for (const x of [-cw * 0.72, cw * 0.72]) {
        push(buckets.dark, box(0.05, 0.05, Math.abs(p2[0] - p1[0]) * 0.8, x, roofY + 0.055, (p1[0] + p2[0]) / 2));
      }
    }
  }

  /* licence plate */
  const plateZ = -L / 2 + 0.005;
  const plate = box(0.42, 0.13, 0.015, 0, type === 'van' ? 0.55 : 0.52, plateZ);
  if (high) {
    push(buckets.dark, box(0.46, 0.16, 0.01, 0, type === 'van' ? 0.55 : 0.52, plateZ + 0.002));
  }
  let plateMesh = null;
  if (high) {
    plateMesh = new THREE.Mesh(normalizeGeometry(plate), plateMaterial(type.length + Math.round(W * 10)));
    chassis.add(plateMesh);
  }

  /* police / taxi livery */
  if (type === 'police') {
    const decalTex = textTexture('PARADISE PD', { bg: '#0b0f18', fg: '#eaf4ff', w: 512, h: 128, font: 'bold 72px Arial, sans-serif' });
    const decalMat = new THREE.MeshStandardMaterial({ map: decalTex, roughness: 0.6, metalness: 0.05 });
    ownedMaterials.push(decalMat);
    if (high) {
      // Both door decals merge into a single draw call.
      const decalGeos = [];
      for (const sx of [-1, 1]) {
        const g = new THREE.PlaneGeometry(1.9, 0.42);
        g.rotateY(sx * Math.PI * 0.5);
        g.translate(sx * (W / 2 + 0.006), 0.78, 0.05);
        decalGeos.push(normalizeGeometry(g));
      }
      chassis.add(new THREE.Mesh(mergeGeometries(decalGeos, false), decalMat));
      for (const g of decalGeos) g.dispose();
    }
    push(buckets.dark, box(W * 0.86, 0.02, 0.34, 0, roofY + 0.03, (p1[0] + p2[0]) / 2));
    const red = (M.sirenRed ? M.sirenRed.clone() : new THREE.MeshStandardMaterial({ color: 0x120202, emissive: 0xff1030 })).clone();
    const blue = (M.sirenBlue ? M.sirenBlue.clone() : new THREE.MeshStandardMaterial({ color: 0x020612, emissive: 0x2478ff })).clone();
    red.emissiveIntensity = 1.2;
    blue.emissiveIntensity = 1.2;
    ownedMaterials.push(red, blue);
    push(buckets.sirenRed, box(W * 0.34, 0.11, 0.24, -W * 0.2, roofY + 0.11, (p1[0] + p2[0]) / 2));
    push(buckets.sirenBlue, box(W * 0.34, 0.11, 0.24, W * 0.2, roofY + 0.11, (p1[0] + p2[0]) / 2));
    buckets._sirenRed = red;
    buckets._sirenBlue = blue;
  }

  if (type === 'taxi') {
    const signTex = textTexture('TAXI', { bg: '#f7d774', fg: '#1a1206', w: 256, h: 96, font: 'bold 64px Arial, sans-serif' });
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: 0xffd782,
      emissiveIntensity: 1.1,
      roughness: 0.5,
    });
    ownedMaterials.push(signMat);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.2, 0.24), signMat);
    sign.position.set(0, roofY + 0.12, 0.1);
    chassis.add(sign);
  }

  /* low LOD: bake all static trim, glass and chrome into one vertex-coloured mesh */
  let detailMesh = null;
  if (!high) {
    const detailColors = { glass: 0x0b1218, trim: 0x14171b, chrome: 0xb9c2cc, dark: 0x1a1e23 };
    const parts = [];
    for (const key of Object.keys(detailColors)) {
      for (const g of buckets[key]) parts.push(paintVertexColor(g, detailColors[key]));
      buckets[key].length = 0;
    }
    buckets.lightWhite.push(...buckets.lightAmber);
    buckets.lightAmber.length = 0;
    if (parts.length) {
      const merged = mergeGeometries(parts, false);
      for (const g of parts) g.dispose();
      if (merged) {
        ownedGeometries.push(merged);
        detailMesh = new THREE.Mesh(merged, getDetailMaterial());
        detailMesh.name = 'vehicle_detail';
        detailMesh.castShadow = false;
        chassis.add(detailMesh);
      }
    }
  } else {
    // Amber indicators share the headlight material on high LOD too.
    buckets.lightWhite.push(...buckets.lightAmber);
    buckets.lightAmber.length = 0;
  }

  /* merge buckets into meshes */
  const baseMats = {
    paint: null,
    glass: glassMat,
    trim: M.carTrim || new THREE.MeshStandardMaterial({ color: 0x14171b, roughness: 0.5 }),
    chrome: M.chrome || new THREE.MeshStandardMaterial({ color: 0xd8e0e8, metalness: 1, roughness: 0.1 }),
    dark: M.plastic || new THREE.MeshStandardMaterial({ color: 0x1a1e23, roughness: 0.6 }),
    lightWhite: headMat,
    lightRed: brakeMat,
    lightAmber: new THREE.MeshStandardMaterial({ color: 0x2a1602, emissive: 0xffb238, emissiveIntensity: 1.2 }),
    sirenRed: buckets._sirenRed,
    sirenBlue: buckets._sirenBlue,
  };

  const paint = (carPaint(color) || new THREE.MeshPhysicalMaterial({ color })).clone();
  paint.envMapIntensity = 1.35;
  ownedMaterials.push(paint);
  baseMats.paint = paint;

  const meshes = {};
  for (const [key, list] of Object.entries(buckets)) {
    if (key.startsWith('_') || !list.length) continue;
    const merged = mergeGeometries(list, false);
    for (const g of list) g.dispose();
    if (!merged) continue;
    ownedGeometries.push(merged);
    const mat = baseMats[key];
    if (!mat) continue;
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = high;
    mesh.receiveShadow = false;
    mesh.name = `vehicle_${key}`;
    chassis.add(mesh);
    meshes[key] = mesh;
  }

  /* separate tail and brake lamps so both can glow */
  let brakeMesh = null;
  if (meshes.lightRed) {
    if (high) {
      meshes.lightRed.material = tailMat;
      const brakeGeo = new THREE.BoxGeometry(W * 0.62, 0.045, 0.045).translate(0, lightY + 0.02, -L / 2 + 0.006);
      ownedGeometries.push(brakeGeo);
      brakeMesh = new THREE.Mesh(normalizeGeometry(brakeGeo), brakeMat);
      chassis.add(brakeMesh);
    } else {
      // Traffic LOD: one lamp mesh, driven straight by the brake material.
      meshes.lightRed.material = brakeMat;
      brakeMesh = meshes.lightRed;
    }
  }
  let reverseMesh = null;
  if (high) {
    const reverseGeo = new THREE.BoxGeometry(0.16, 0.05, 0.04).translate(-W * 0.2, 0.6, -L / 2 + 0.002);
    reverseMesh = new THREE.Mesh(normalizeGeometry(reverseGeo), revMat);
    chassis.add(reverseMesh);
  }

  /* wheels: four instances in one (low LOD) or two (high LOD) draw calls */
  const wheels = buildWheels(group, spec, high, ownedGeometries);

  const body = meshes.paint || null;
  const dimensions = {
    length: L,
    width: W,
    height: H,
    wheelbase: wb,
    track: spec.track,
    wheelRadius: R,
  };

  const dispose = () => {
    for (const g of ownedGeometries) g.dispose();
    for (const m of ownedMaterials) m.dispose();
    group.traverse((o) => {
      if (o.isMesh) {
        o.geometry?.dispose?.();
        // materials in ownedMaterials are handled above; shared ones are not disposed
      }
    });
    group.removeFromParent();
  };

  return {
    group,
    chassis,
    wheels,
    body,
    headlights: meshes.lightWhite ? [meshes.lightWhite] : [],
    taillights: meshes.lightRed ? [meshes.lightRed] : [],
    brakeLights: brakeMesh ? [brakeMesh] : [],
    brakeMaterial: brakeMat,
    reverseLights: reverseMesh ? [reverseMesh] : [],
    reverseMaterial: revMat,
    sirenLights: [meshes.sirenRed, meshes.sirenBlue].filter(Boolean),
    materials: { paint, headMat, tailMat, brakeMat, revMat, glassMat },
    dimensions,
    spec,
    dispose,
  };
}

/** Simple flat-shadow blob used under traffic cars that do not cast shadows. */
export function buildShadowBlob(width, length) {
  const geo = new THREE.PlaneGeometry(width * 1.05, length * 1.02);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.02;
  mesh.renderOrder = 2;
  return mesh;
}
