/**
 * Hawaiian coastline.
 *
 * The old beach was a flat plane at y=0.04 with a flat ocean behind it, which is
 * why the shore read as cardboard. This module builds the real thing:
 *
 *  - a surveyed beach profile: promenade shelf, dune ridge, concave sand slope
 *    down to the waterline and a shallow shelf running out under the sea
 *  - a wet-sand band that follows the slope, with a low sheen
 *  - one shader-driven surf sheet whose foam fronts actually run up the sand
 *    and retreat, plus a whitewater breaker line offshore
 *  - beach dressing: lava rock, dune grass, driftwood, towels, umbrellas,
 *    loungers, surfboards, a volleyball net and lifeguard towers
 *  - coconut palms leaning out over the sand
 *  - a hazy volcanic horizon and two islets so the sea has a skyline
 *
 * Everything is merged or instanced: the whole coast is ~21 draw calls.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CITY, SPAWN } from './roads.js';
import { makeRng } from '../core/mathx.js';
import { M } from '../core/materials.js';

const TAU = Math.PI * 2;
const X0 = CITY.maxX; // edge of the city grid / promenade
const SHORE = CITY.beachX; // waterline
const SHELF = SHORE + 46; // submerged shelf edge
const Z0 = CITY.minZ - 90;
const Z1 = CITY.maxZ + 90;
const BEACH_W = CITY.beachWidth;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/* ------------------------------ beach profile ----------------------------- */

/**
 * Height of the sand at a world x. Flat promenade shelf for the first 7.6 m,
 * a dune ridge, then a concave 1:16 slope into the surf and a shallow shelf.
 */
function beachY(x) {
  const s = x - X0;
  if (s <= 7.6) return 0.13;
  if (x <= SHORE) {
    const dune = 0.13 + 0.62 * smoothstep(7.6, 15, s);
    const t = clamp01((s - 15) / (BEACH_W - 15));
    return 0.02 + (dune - 0.02) * Math.pow(1 - t, 1.6);
  }
  const d = x - SHORE;
  return 0.02 - Math.min(2.9, d * 0.07 + d * d * 0.0009);
}

/* -------------------------------- geometry -------------------------------- */

/** Public beach profile height (metres) for any x at the coast. */
export const beachHeightAt = (x) => beachY(x);

const owned = [];
function own(geometry) {
  owned.push(geometry);
  return geometry;
}

function nonIndexed(g) {
  if (!g.index) return g;
  const out = g.toNonIndexed();
  g.dispose();
  return out;
}

function mergeParts(parts) {
  const flat = parts.map(nonIndexed);
  const merged = mergeGeometries(flat, false);
  for (const p of flat) p.dispose();
  return merged;
}

function box(w, h, d, x, y, z, rotY = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rotY) g.rotateY(rotY);
  g.translate(x, y, z);
  return g;
}

function cyl(rt, rb, h, seg, x, y, z) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg);
  g.translate(x, y + h / 2, z);
  return g;
}

/** A horizontal ribbon following the beach profile, for wet sand / surf. */
/** A horizontal ribbon following the beach profile, for wet sand / surf. */
function ribbonGeometry(x0, x1, cols, zStep, lift, heightFn = null) {
  const xs = [];
  for (let i = 0; i <= cols; i++) xs.push(x0 + ((x1 - x0) * i) / cols);
  const rows = Math.max(8, Math.round((Z1 - Z0) / zStep));
  const pos = [];
  const uv = [];
  const idx = [];
  for (let j = 0; j <= rows; j++) {
    const z = Z0 + ((Z1 - Z0) * j) / rows;
    for (let i = 0; i <= cols; i++) {
      const x = xs[i];
      pos.push(x, heightFn ? heightFn(x) : beachY(x) + lift, z);
      uv.push((x - X0) / 110, z / 110);
    }
  }
  const stride = cols + 1;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * stride + i;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Surf sheets must ride above the sea surface, not the submerged sand. */
function surfY(x) {
  return Math.max(beachY(x) + 0.06, 0.085);
}

/* --------------------------------- shaders -------------------------------- */

const NOISE_GLSL = /* glsl */ `
  float chash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  float cnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(chash(i), chash(i + vec2(1.0, 0.0)), u.x),
               mix(chash(i + vec2(0.0, 1.0)), chash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
`;

const SURF_VERT = /* glsl */ `
  varying vec3 vW;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vW = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SURF_FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uShore;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec3 vW;
  ${NOISE_GLSL}
  void main() {
    float s = vW.x - uShore;              // metres seaward (+) / inland (-)
    float foam = 0.0;
    // Three wave fronts per cycle, each running up the sand then retreating.
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float travel = fract(uTime * 0.115 + fi * 0.3333);
      float front = mix(2.2, -7.8, travel);
      float d = s - front;
      float band = smoothstep(1.15, 0.02, abs(d + 0.35));
      // faint trailing wash behind each front
      band += smoothstep(1.9, 0.0, abs(d + 1.6)) * 0.22;
      // fade as the sheet runs out of water
      band *= smoothstep(1.0, 0.15, travel);
      foam = max(foam, band);
    }
    float n = cnoise(vec2(vW.z * 0.62, uTime * 0.22)) * 0.62
            + cnoise(vec2(vW.z * 0.21, uTime * 0.09 + s * 0.4)) * 0.38;
    float edge = smoothstep(3.0, 2.2, s) * smoothstep(-14.0, -12.4, s);
    // A permanent glassy sheen where the sand is still wet.
    float sheen = smoothstep(-1.0, 0.4, s) * smoothstep(2.2, 1.2, s) * 0.18;
    // Break the whitewater up so it reads as churn, not a painted stripe.
    float breakup = smoothstep(0.2, 0.74, n + foam * 0.28);
    float a = (foam * breakup * 0.78 * uOpacity + sheen * 1.35) * edge;
    // A turquoise wash on the sand side sells the shallow reef water.
    float washTint = smoothstep(2.0, -6.0, s) * 0.3;
    vec3 col = mix(uColor, vec3(0.36, 0.74, 0.71), washTint);
    gl_FragColor = vec4(col, clamp(a, 0.0, 0.96));
  }
`;

const REEF_FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uShore;
  varying vec3 vW;
  ${NOISE_GLSL}
  void main() {
    float s = vW.x - uShore;
    float n = cnoise(vec2(vW.z * 0.09, s * 0.13 + uTime * 0.05));
    float inner = smoothstep(2.0, 13.0, s);
    float a = smoothstep(64.0, 8.0, s) * 0.26 * inner * (0.75 + n * 0.35);
    vec3 near = vec3(0.34, 0.76, 0.72);
    vec3 far = vec3(0.06, 0.38, 0.46);
    vec3 col = mix(near, far, smoothstep(8.0, 60.0, s));
    gl_FragColor = vec4(col, a);
  }
`;

const BREAKER_FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uShore;
  uniform vec3 uColor;
  varying vec3 vW;
  ${NOISE_GLSL}
  void main() {
    float s = vW.x - uShore;
    // Whitewater rows rolling shoreward across the reef.
    float travel = fract(s * 0.021 - uTime * 0.075);
    float crest = smoothstep(0.3, 0.9, travel) * smoothstep(1.0, 0.8, travel);
    float n = cnoise(vec2(vW.z * 0.35 + uTime * 0.16, s * 0.09)) * 0.65 + 0.45;
    float chop = cnoise(vec2(vW.z * 1.1, s * 0.5 + uTime * 0.5)) * 0.4 + 0.7;
    float a = crest * n * chop * 0.82;
    a *= smoothstep(48.0, 32.0, s) * smoothstep(6.0, 13.0, s);
    gl_FragColor = vec4(uColor, clamp(a, 0.0, 1.0));
  }
`;

/* ------------------------------- materials -------------------------------- */

function lavaMaterial() {
  return new THREE.MeshStandardMaterial({
    color: 0x2b2724,
    roughness: 0.94,
    metalness: 0.03,
    flatShading: true,
  });
}

function foliageMaterial(color = 0x5a7a3a) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.88,
    metalness: 0,
    side: THREE.DoubleSide,
    // Thin backlit blades went almost black and read as beach litter; a little
    // self-fill keeps the tufts green from every sun angle.
    emissive: new THREE.Color(0x1b2610),
    emissiveIntensity: 0.28,
  });
}

function canvasMaterial(color = 0xffffff) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.82,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
}

/** Painted fabric: canvas-drawn stripes tinted by the instanced colour. */
function patternedMaterial(draw, { repeat = [1, 1], roughness = 0.9 } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  draw(ctx, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  owned.push(tex, mat);
  return mat;
}

/** Soft footprints scattered across the dry sand: scale cues for the whole beach. */
function buildFootprints(rng) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(58,44,32,0.62)';
  ctx.save();
  ctx.translate(64, 74);
  ctx.beginPath();
  ctx.ellipse(0, 6, 20, 32, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -26, 17, 14, 0, 0, TAU);
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(-14 + i * 7, 45 + (i === 0 || i === 4 ? 3 : 0), 4.2, 5.2, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    color: 0x6b543e,
  });
  owned.push(tex, mat);
  const geo = own(new THREE.PlaneGeometry(0.34, 0.7));
  geo.rotateX(-Math.PI / 2);
  const count = 240;
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.name = 'BeachFootprints';
  mesh.renderOrder = 1;
  const d = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const x = X0 + 8.5 + rng.range(0, 30);
    const z = SPAWN.z + rng.range(-105, 95);
    d.position.set(x, beachY(x) + 0.024, z);
    d.rotation.set(0, rng.range(0, TAU), 0);
    d.scale.setScalar(rng.range(0.82, 1.18));
    d.updateMatrix();
    mesh.setMatrixAt(i, d.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

/* --------------------------------- pieces --------------------------------- */

function buildTerrain(materials) {
  const cols = 72;
  const rows = 340;
  const pos = [];
  const uv = [];
  const col = [];
  const dry = new THREE.Color(0xe0cba4);
  const dune = new THREE.Color(0xc4b08b);
  const wet = new THREE.Color(0xa48c6a);
  const tmp = new THREE.Color();
  for (let j = 0; j <= rows; j++) {
    const z = Z0 + ((Z1 - Z0) * j) / rows;
    for (let i = 0; i <= cols; i++) {
      // Denser sampling near the waterline where the profile bends.
      const t = i / cols;
      const eased = Math.pow(t, 0.82);
      const x = X0 + (SHELF - X0) * eased;
      pos.push(x, beachY(x), z);
      uv.push((x - X0) / 72, z / 72);
      const s = x - X0;
      const grain =
        0.9 +
        0.08 * Math.sin(z * 0.37 + s * 0.21) +
        0.05 * Math.sin(z * 1.7 - s * 0.6) +
        0.03 * Math.sin(z * 4.1 + s * 1.3);
      tmp.copy(dry);
      tmp.lerp(dune, smoothstep(6, 20, s) * 0.5);
      tmp.lerp(wet, smoothstep(SHORE - 18, SHORE + 1, x) * 0.66);
      tmp.multiplyScalar(grain);
      col.push(tmp.r, tmp.g, tmp.b);
    }
  }
  const stride = cols + 1;
  const idx = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * stride + i;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const geo = own(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  let mat;
  if (materials?.sand) {
    mat = materials.sand.clone();
    mat.vertexColors = true;
    mat.color = new THREE.Color(0xffffff);
    mat.roughness = 0.97;
    mat.metalness = 0.0;
    mat.name = 'BeachSandToned';
    owned.push(mat);
  } else {
    mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'BeachSand';
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

function buildWetSand(materials, rng) {
  const geo = own(ribbonGeometry(SHORE - 12.5, SHORE + 2.6, 12, 5, 0.016));
  // Wobble the wet edge so it is not a razor-straight band.
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    if (x < SHORE - 10) {
      p.setX(i, x + Math.sin(z * 0.09) * 0.8 + Math.sin(z * 0.31) * 0.3);
    }
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  const mat = materials?.sand
    ? materials.sand.clone()
    : new THREE.MeshStandardMaterial({ color: 0x8d765a, roughness: 0.35 });
  mat.color = new THREE.Color(0x8d765a);
  mat.roughness = 0.32;
  mat.metalness = 0.09;
  mat.name = 'WetSand';
  owned.push(mat);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'WetSand';
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}


/** A translucent turquoise band over the reef so the shallows read tropical. */
function buildShallows() {
  const geo = own(ribbonGeometry(SHORE + 3.5, SHORE + 64, 14, 8, 0, () => 0.06));
  const uniforms = {
    uTime: { value: 0 },
    uShore: { value: SHORE },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: SURF_VERT,
    fragmentShader: REEF_FRAG,
    transparent: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  owned.push(mat);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'ReefWater';
  mesh.renderOrder = 1;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

function buildSurf() {
  const geo = own(ribbonGeometry(SHORE - 15.5, SHORE + 5.5, 18, 4, 0, surfY));
  const uniforms = {
    uTime: { value: 0 },
    uShore: { value: SHORE },
    uOpacity: { value: 0.95 },
    uColor: { value: new THREE.Color(0xf2fbfa) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: SURF_VERT,
    fragmentShader: SURF_FRAG,
    transparent: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  owned.push(mat);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'SurfWash';
  mesh.renderOrder = 2;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

function buildBreakers() {
  const geo = own(ribbonGeometry(SHORE + 16, SHORE + 78, 9, 6, 0, () => 0.12));
  const uniforms = {
    uTime: { value: 0 },
    uShore: { value: SHORE },
    uColor: { value: new THREE.Color(0xe8f8f7) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: SURF_VERT,
    fragmentShader: BREAKER_FRAG,
    transparent: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  owned.push(mat);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Breakers';
  mesh.renderOrder = 3;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

function buildRocks(rng) {
  const base = new THREE.IcosahedronGeometry(1, 1).toNonIndexed();
  const p = base.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const k = 1 + Math.sin(x * 5.1 + z * 3.3) * 0.11 + Math.sin(y * 7.7) * 0.08;
    p.setXYZ(i, x * k * 1.15, y * k * 0.62, z * k);
  }
  base.computeVertexNormals();
  owned.push(base);

  const count = 54;
  const mat = lavaMaterial();
  owned.push(mat);
  const mesh = new THREE.InstancedMesh(base, mat, count);
  mesh.name = 'LavaRocks';
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const cluster = i % 6;
    let z = Z0 + 70 + ((i * 131.7) % (Z1 - Z0 - 140));
    // Never drop a boulder in the player's opening corridor.
    if (Math.abs(z - SPAWN.z) < 30) z += 62;
    const shoreBias = cluster < 3 ? rng.range(-3, 6) : rng.range(8, 15);
    const nearSpawn = Math.abs(z - SPAWN.z) < 45;
    dummy.position.set(SHORE + shoreBias, beachY(SHORE + shoreBias) + 0.15, z);
    dummy.rotation.set(rng.range(-0.3, 0.3), rng.range(0, TAU), rng.range(-0.3, 0.3));
    const s = nearSpawn ? rng.range(0.3, 0.75) : rng.range(0.35, 1.4);
    dummy.scale.set(s * rng.range(0.8, 1.4), s * rng.range(0.5, 0.95), s * rng.range(0.8, 1.3));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

function tuftGeometry() {
  const parts = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + i * 0.7;
    const len = 0.4 + (i % 3) * 0.18;
    const g = new THREE.BufferGeometry();
    const w = 0.055;
    const bend = 0.22 + (i % 2) * 0.12;
    g.setAttribute('position', new THREE.Float32BufferAttribute([
      -w, 0, 0,
      w, 0, 0,
      Math.cos(a) * bend, len, Math.sin(a) * bend,
    ], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
    g.computeVertexNormals();
    g.rotateY(a);
    parts.push(g);
  }
  return mergeParts(parts);
}

function buildGrass(rng) {
  const geo = own(tuftGeometry());
  const count = 320;
  const mat = foliageMaterial(0x7f8f52);
  owned.push(mat);
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.name = 'DuneGrass';
  mesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const s = rng.range(8.5, 18.5);
    const z = Z0 + 30 + ((i * 47.3) % (Z1 - Z0 - 60));
    dummy.position.set(X0 + s + rng.range(-0.6, 0.6), beachY(X0 + s), z + rng.range(-1.2, 1.2));
    dummy.rotation.set(0, rng.range(0, TAU), 0);
    const sc = rng.range(0.7, 1.35);
    dummy.scale.set(sc, sc * rng.range(0.8, 1.3), sc);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

function buildDriftwood(materials, rng) {
  const parts = [];
  for (let i = 0; i < 11; i++) {
    let z = Z0 + 120 + ((i * 211.3) % (Z1 - Z0 - 260));
    if (Math.abs(z - SPAWN.z) < 28) z += 64;
    const x = SHORE - rng.range(1, 5);
    const y = beachY(x) + 0.1;
    const len = rng.range(1.2, 2.6);
    const g = new THREE.CylinderGeometry(rng.range(0.07, 0.12), rng.range(0.09, 0.15), len, 6);
    g.rotateZ(Math.PI / 2);
    g.rotateY(rng.range(-0.9, 0.9));
    g.scale(1, 1, rng.range(0.65, 0.85));
    g.translate(x, y, z);
    parts.push(g);
    if (i % 3 === 0) {
      const b = new THREE.CylinderGeometry(0.05, 0.07, len * 0.32, 5);
      b.rotateZ(Math.PI / 2.6);
      b.translate(x + 0.2, y + 0.07, z + 0.3);
      parts.push(b);
    }
  }
  const geo = own(mergeParts(parts));
  const mesh = new THREE.Mesh(geo, materials?.wood || M.wood);
  mesh.name = 'Driftwood';
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

const TOWEL_COLORS = [0xd9c6a0, 0xc47b6b, 0x6f8f86, 0xd9a441, 0x8a6d9c, 0xf0e6d6, 0x4f7a8c];

function buildTowels(rng) {
  const geo = own(new THREE.PlaneGeometry(1.75, 0.95));
  geo.rotateX(-Math.PI / 2);
  const mat = patternedMaterial(
    (ctx, s) => {
      ctx.fillStyle = '#f4eddc';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (let i = 0; i < 5; i++) ctx.fillRect(0, 12 + i * 24, s, 6);
      ctx.fillStyle = 'rgba(30,30,30,0.22)';
      ctx.fillRect(0, 0, s, 7);
      ctx.fillRect(0, s - 7, s, 7);
    },
    { roughness: 0.96 },
  );
  const count = 40;
  const near = 10;
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.name = 'BeachTowels';
  mesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    let x;
    let z;
    if (i < near) {
      // Sunbathers in the opening shot, spread in depth and along the beach.
      x = X0 + 15.5 + rng.range(0, 14);
      z = SPAWN.z - 62 + i * 9.0 + rng.range(-2.5, 2.5);
    } else {
      x = X0 + rng.range(16, 29);
      z = Z0 + 60 + ((i * 97.4) % (Z1 - Z0 - 120));
    }
    dummy.position.set(x, beachY(x) + 0.035, z);
    dummy.rotation.set(rng.range(-0.04, 0.04), rng.range(0, TAU), rng.range(-0.04, 0.04));
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    color.setHex(TOWEL_COLORS[i % TOWEL_COLORS.length]);
    mesh.setColorAt(i, color);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}

function umbrellaGeometry() {
  const parts = [
    cyl(0.045, 0.055, 2.35, 6, 0, 0, 0),
    new THREE.ConeGeometry(1.55, 0.52, 8, 1, true).translate(0, 2.3, 0),
    new THREE.CylinderGeometry(0.03, 0.03, 0.18, 5).translate(0, 2.6, 0),
  ];
  return mergeParts(parts);
}

function buildUmbrellas(rng) {
  const geo = own(umbrellaGeometry());
  const mat = patternedMaterial(
    (ctx, s) => {
      ctx.fillStyle = '#f7f2e5';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      for (let i = 0; i < 8; i += 2) ctx.fillRect((i * s) / 8, 0, s / 8, s);
    },
    { repeat: [1, 1], roughness: 0.88 },
  );
  const count = 28;
  const near = 8;
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.name = 'BeachUmbrellas';
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    let x;
    let z;
    if (i < near) {
      // A real umbrella cluster in the opening frame, spread from the
      // boardwalk to the wet sand instead of one straight row.
      x = X0 + 9.5 + (i % 4) * 4.1 + rng.range(-1.0, 1.0);
      z = SPAWN.z - 4 - i * 9.5 + rng.range(-2.5, 2.5);
    } else {
      x = X0 + rng.range(17, 28);
      z = Z0 + 90 + ((i * 143.9) % (Z1 - Z0 - 180));
    }
    dummy.position.set(x, beachY(x), z);
    dummy.rotation.set(rng.range(-0.06, 0.06), rng.range(0, TAU), rng.range(-0.06, 0.06));
    dummy.scale.setScalar(rng.range(0.85, 1.15));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    color.setHex(TOWEL_COLORS[(i + 2) % TOWEL_COLORS.length]);
    mesh.setColorAt(i, color);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}

function buildLoungers(rng) {
  const back = new THREE.BoxGeometry(0.68, 0.08, 0.7);
  back.rotateX(-0.9);
  back.translate(0, 0.62, -0.62);
  const parts = [
    box(0.68, 0.09, 1.8, 0, 0.42, 0),
    back,
    box(0.06, 0.4, 1.65, -0.27, 0.2, 0),
    box(0.06, 0.4, 1.65, 0.27, 0.2, 0),
  ];
  const geo = own(mergeParts(parts));
  geo.computeBoundingSphere();
  const mat = canvasMaterial(0xf2ecdd);
  mat.roughness = 0.6;
  owned.push(mat);
  const count = 20;
  const near = 6;
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.name = 'BeachLoungers';
  mesh.castShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    let x;
    let z;
    if (i < near) {
      x = X0 + 12 + (i % 3) * 4.4 + rng.range(-0.8, 0.8);
      z = SPAWN.z - 7 - i * 8.5 + rng.range(-2, 2);
    } else {
      x = X0 + rng.range(18, 27);
      z = Z0 + 140 + ((i * 173.1) % (Z1 - Z0 - 280));
    }
    dummy.position.set(x, beachY(x), z);
    dummy.rotation.set(0, rng.range(0, TAU), 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

function buildSurfboards(rng) {
  const board = new THREE.CapsuleGeometry(0.27, 1.25, 2, 10);
  board.scale(1, 1, 0.16);
  board.translate(0, 0.95, 0);
  const fin = box(0.02, 0.22, 0.2, 0, 0.28, 0.03);
  const geo = own(mergeParts([board, fin]));
  const mat = canvasMaterial(0xffffff);
  mat.roughness = 0.35;
  owned.push(mat);
  const colors = [0xe8e1cf, 0x5f8f9c, 0xc96f52, 0xe6c15a, 0x8a9a6a, 0xd8d2c6];
  const count = 12;
  const near = 2;
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.name = 'Surfboards';
  mesh.castShadow = true;
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    let x;
    let z;
    if (i < near) {
      x = SHORE - 4 - i * 1.6;
      z = SPAWN.z - 8 + i * 13;
    } else {
      x = X0 + rng.range(14, 24);
      z = Z0 + 200 + ((i * 231.7) % (Z1 - Z0 - 400));
    }
    // Boards lie flat on the sand. Upright boards with no rack read as
    // levitating red/blue capsules in photo mode.
    dummy.position.set(x, beachY(x) + 0.07, z);
    dummy.rotation.set(Math.PI / 2, rng.range(0, TAU), rng.range(-0.06, 0.06));
    dummy.scale.setScalar(rng.range(0.9, 1.1));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    color.setHex(colors[i % colors.length]);
    mesh.setColorAt(i, color);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}

/**
 * Boardwalk dressing: benches, bins, outdoor showers and warning flags. The
 * promenade was a bare plank runway; these give the eye human-scale landmarks
 * every few metres without adding draw calls (one instanced mesh each).
 */
function buildFurniture(materials, rng, addCollider) {
  const group = new THREE.Group();
  group.name = 'BeachFurniture';

  const benchParts = [];
  for (let i = 0; i < 3; i++) benchParts.push(box(1.8, 0.05, 0.16, 0, 0.45, -0.18 + i * 0.18));
  for (let i = 0; i < 2; i++) benchParts.push(box(1.8, 0.14, 0.055, 0, 0.68 + i * 0.2, -0.3));
  for (const sx of [-0.72, 0.72]) {
    benchParts.push(box(0.08, 0.44, 0.5, sx, 0.22, 0));
    benchParts.push(box(0.07, 0.55, 0.07, sx, 0.62, -0.3));
  }
  const benchGeo = own(mergeParts(benchParts));
  const benches = new THREE.InstancedMesh(benchGeo, materials?.wood || M.wood, 14);
  benches.name = 'BoardwalkBenches';
  benches.castShadow = true;
  benches.receiveShadow = true;

  const binParts = [
    cyl(0.29, 0.26, 0.78, 10, 0, 0, 0),
    new THREE.CylinderGeometry(0.32, 0.3, 0.06, 10).translate(0, 0.81, 0),
  ];
  const binGeo = own(mergeParts(binParts));
  const binMat = new THREE.MeshStandardMaterial({ color: 0x24503e, roughness: 0.82, metalness: 0.15 });
  owned.push(binMat);
  const bins = new THREE.InstancedMesh(binGeo, binMat, 10);
  bins.name = 'BoardwalkBins';
  bins.castShadow = true;

  const showerParts = [
    box(0.08, 2.25, 0.08, 0, 1.12, 0),
    box(0.55, 0.07, 0.07, 0.26, 2.24, 0),
    box(0.1, 0.06, 0.1, 0.52, 2.17, 0),
    box(0.66, 0.1, 0.66, 0, 0.05, 0),
  ];
  const showerGeo = own(mergeParts(showerParts));
  const showerMat = new THREE.MeshStandardMaterial({ color: 0x9aa3a6, roughness: 0.45, metalness: 0.7 });
  owned.push(showerMat);
  const showers = new THREE.InstancedMesh(showerGeo, showerMat, 5);
  showers.name = 'BeachShowers';
  showers.castShadow = true;

  const poleGeo = own(new THREE.CylinderGeometry(0.035, 0.045, 2.7, 6).translate(0, 1.35, 0));
  const flagGeo = own(new THREE.BufferGeometry());
  flagGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 2.62, 0, 0.75, 2.42, 0, 0, 2.2, 0], 3));
  flagGeo.computeVertexNormals();
  const flagMat = new THREE.MeshStandardMaterial({ color: 0xd8462f, roughness: 0.85, side: THREE.DoubleSide });
  owned.push(flagMat);
  const flags = new THREE.InstancedMesh(flagGeo, flagMat, 8);
  flags.name = 'BeachFlags';
  const poles = new THREE.InstancedMesh(poleGeo, materials?.wood || M.wood, 8);
  poles.name = 'BeachFlagPoles';
  poles.castShadow = true;

  const d = new THREE.Object3D();
  const tone = new THREE.Color();
  for (let i = 0; i < 14; i++) {
    const z = SPAWN.z - 170 + i * 26 + rng.range(-2, 2);
    d.position.set(X0 + 3.65, beachY(X0 + 3.65), z);
    d.rotation.set(0, -Math.PI / 2 + rng.range(-0.06, 0.06), 0);
    d.scale.setScalar(1);
    d.updateMatrix();
    benches.setMatrixAt(i, d.matrix);
    addCollider?.({ x: d.position.x, z: d.position.z, hw: 0.9, hd: 0.32, rot: d.rotation.y, y0: 0, y1: 0.95 });
    if (benches.setColorAt) {
      tone.setHSL(0.075, 0.16, rng.range(0.42, 0.6));
      benches.setColorAt(i, tone);
    }
  }
  for (let i = 0; i < 10; i++) {
    const z = SPAWN.z - 150 + i * 34 + rng.range(-3, 3);
    d.position.set(X0 + 3.75, beachY(X0 + 3.75), z);
    d.rotation.set(0, rng.range(0, TAU), 0);
    d.scale.setScalar(1);
    d.updateMatrix();
    bins.setMatrixAt(i, d.matrix);
    addCollider?.({ x: d.position.x, z: d.position.z, hw: 0.3, hd: 0.3, rot: 0, y0: 0, y1: 0.85 });
  }
  for (let i = 0; i < 5; i++) {
    const z = SPAWN.z - 120 + i * 62;
    d.position.set(X0 + 6.4, beachY(X0 + 6.4), z);
    d.rotation.set(0, Math.PI / 2, 0);
    d.scale.setScalar(1);
    d.updateMatrix();
    showers.setMatrixAt(i, d.matrix);
    addCollider?.({ x: d.position.x, z: d.position.z, hw: 0.34, hd: 0.34, rot: 0, y0: 0, y1: 2.35 });
  }
  for (let i = 0; i < 8; i++) {
    const z = SPAWN.z - 165 + i * 44;
    const x = X0 + 25 + (i % 2) * 2.2;
    d.position.set(x, beachY(x), z);
    d.rotation.set(0, rng.range(0, TAU), 0);
    d.scale.setScalar(rng.range(0.9, 1.1));
    d.updateMatrix();
    flags.setMatrixAt(i, d.matrix);
    poles.setMatrixAt(i, d.matrix);
  }
  benches.instanceMatrix.needsUpdate = true;
  if (benches.instanceColor) benches.instanceColor.needsUpdate = true;
  bins.instanceMatrix.needsUpdate = true;
  showers.instanceMatrix.needsUpdate = true;
  flags.instanceMatrix.needsUpdate = true;
  poles.instanceMatrix.needsUpdate = true;
  group.add(benches, bins, showers, flags, poles);
  return group;
}

function buildVolleyball(z) {
  const parts = [];
  const netW = 7.6;
  for (const side of [-1, 1]) {
    parts.push(cyl(0.055, 0.07, 2.5, 6, 0, 0, side * netW * 0.5));
  }
  for (let i = 0; i <= 12; i++) {
    parts.push(box(0.025, 0.025, netW, 0, 1.65 + i * 0.075, 0));
  }
  for (let i = 0; i <= 10; i++) {
    parts.push(box(0.02, 0.95, 0.02, 0, 1.65, -netW / 2 + (netW * i) / 10));
  }
  const geo = own(mergeParts(parts));
  const mat = canvasMaterial(0xf4f0e6);
  mat.transparent = true;
  mat.opacity = 0.9;
  owned.push(mat);
  const mesh = new THREE.Mesh(geo, mat);
  const x = X0 + 21;
  mesh.position.set(x, beachY(x), z);
  mesh.name = 'VolleyballNet';
  mesh.castShadow = true;
  return mesh;
}

function towerGeometry() {
  const parts = [];
  for (const sx of [-1.25, 1.25]) {
    for (const sz of [-1.25, 1.25]) parts.push(box(0.14, 2.3, 0.14, sx, 1.15, sz));
  }
  parts.push(box(3.1, 0.16, 3.1, 0, 2.3, 0));
  parts.push(box(2.5, 1.75, 2.5, 0, 3.25, 0));
  const roof = new THREE.ConeGeometry(2.25, 0.95, 4);
  roof.rotateY(Math.PI / 4);
  roof.translate(0, 4.6, 0);
  parts.push(roof);
  for (const sz of [-1.55, 1.55]) parts.push(box(3.0, 0.09, 0.09, 0, 2.95, sz));
  const ramp = box(1.0, 0.1, 3.4, 1.55, 1.15, 0);
  ramp.rotateZ(0);
  parts.push(ramp);
  return mergeParts(parts);
}

function buildTowers(rng) {
  const geo = own(towerGeometry());
  const mat = canvasMaterial(0xe4ddc9);
  mat.roughness = 0.7;
  owned.push(mat);
  const count = 5;
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.name = 'LifeguardTowers';
  mesh.castShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const x = X0 + 24;
    // One tower stands watch over the spawn beach; the rest march down the coast.
    const z = i === 0 ? SPAWN.z - 34 : CITY.minZ + 200 + i * 260 + rng.range(-14, 14);
    dummy.position.set(x, beachY(x), z);
    dummy.rotation.set(0, rng.range(-0.2, 0.2), 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

function buildCurb(materials) {
  // A continuous timber promenade at the sand's edge, with visible plank
  // seams. The old 220 detached "curb" blocks read as giant planks at spawn.
  const group = new THREE.Group();
  group.name = 'Boardwalk';
  // Shared procedural plank material (grain, knots, per-plank tone) instead of
  // one flat yellow slab. Fall back to a plain material only if materials did
  // not initialise.
  const timber = materials?.boardwalk || new THREE.MeshStandardMaterial({
    color: 0xa3855e,
    roughness: 0.86,
    metalness: 0.01,
  });
  if (!materials?.boardwalk) owned.push(timber);
  const dark = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.98 });
  owned.push(dark);
  const len = Z1 - Z0;
  const zc = (Z0 + Z1) / 2;

  // Sub-deck: seen only through the plank gaps, so the walk reads as built
  // timber instead of one extruded slab.
  const deck = new THREE.Mesh(own(new THREE.BoxGeometry(2.92, 0.15, len)), dark);
  deck.position.set(X0 + 1.65, 0.15, zc);
  deck.receiveShadow = true;

  // Real planks: 640 instances in one draw. Per-plank tone, tiny yaw and a
  // little length variation kill the repeating-texture look entirely.
  const pitch = 0.51;
  const plankCount = Math.floor(len / pitch);
  const plankGeo = own(new THREE.BoxGeometry(2.84, 0.045, 0.475));
  const planks = new THREE.InstancedMesh(plankGeo, timber, plankCount);
  planks.name = 'BoardwalkPlanks';
  planks.receiveShadow = true;
  planks.castShadow = false;
  const dummy = new THREE.Object3D();
  const tone = new THREE.Color();
  const rng = makeRng(7331);
  for (let i = 0; i < plankCount; i++) {
    dummy.position.set(X0 + 1.65, 0.245, Z0 + i * pitch + pitch * 0.5);
    dummy.rotation.set(0, rng.range(-0.006, 0.006), 0);
    dummy.scale.set(1, 1, rng.range(0.94, 1.02));
    dummy.updateMatrix();
    planks.setMatrixAt(i, dummy.matrix);
    if (planks.setColorAt) {
      tone.setHSL(0.075, 0.16, rng.range(0.5, 0.66));
      planks.setColorAt(i, tone);
    }
  }
  planks.instanceMatrix.needsUpdate = true;
  if (planks.instanceColor) planks.instanceColor.needsUpdate = true;

  const edge = new THREE.Mesh(own(new THREE.BoxGeometry(0.22, 0.32, len)), timber);
  edge.position.set(X0 + 3.16, 0.15, zc);
  edge.castShadow = true;
  edge.receiveShadow = true;
  group.add(deck, planks, edge);
  return group;
}

const TRUNK_H = 7.4;
const TRUNK_BEND = 0.55;

function palmTrunkGeometry() {
  const segs = 16;
  const radial = 8;
  const pos = [];
  const uv = [];
  const idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = TRUNK_H * t;
    const cx = TRUNK_BEND * t * t;
    const ring = i % 3 === 0 ? 1.06 : 1;
    const r = (0.29 - 0.11 * t) * ring;
    for (let a = 0; a <= radial; a++) {
      const ang = (a / radial) * TAU;
      pos.push(cx + Math.cos(ang) * r, y, Math.sin(ang) * r);
      uv.push(a / radial, t * 5);
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let a = 0; a < radial; a++) {
      const p0 = i * (radial + 1) + a;
      const p1 = p0 + radial + 1;
      idx.push(p0, p1, p0 + 1, p0 + 1, p1, p1 + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** One broad, folded, drooping coconut-palm frond. */
function frondBlade(len, width, droop, lift, yaw, cx, cy) {
  const segs = 8;
  const pos = [];
  const idx = [];
  const cs = Math.cos(yaw);
  const sn = Math.sin(yaw);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const r = len * t;
    const y = cy + lift * Math.sin(t * Math.PI * 0.55) - droop * t * t;
    const half = (width * 0.5) * Math.pow(1 - t, 0.5) * (0.3 + 0.7 * Math.min(1, t * 6));
    const px = cx + cs * r;
    const pz = sn * r;
    const ox = -sn * half;
    const oz = cs * half;
    pos.push(px + ox, y, pz + oz, px, y + 0.07, pz, px - ox, y, pz - oz);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 3;
    idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((segs + 1) * 3 * 2), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function palmCrownGeometry(dark) {
  const rng = makeRng(dark ? 8801 : 5521);
  const parts = [];
  const count = dark ? 11 : 15;
  for (let i = 0; i < count; i++) {
    const yaw = (i / count) * TAU + (dark ? 0.32 : 0) + rng.range(-0.12, 0.12);
    const len = dark ? rng.range(2.9, 4.0) : rng.range(3.8, 5.2);
    const width = dark ? rng.range(0.78, 1.05) : rng.range(1.05, 1.4);
    const droop = dark ? rng.range(0.85, 1.35) : rng.range(0.55, 1.15);
    const lift = dark ? -0.12 : rng.range(0.2, 0.55);
    parts.push(frondBlade(len, width, droop, lift, yaw, TRUNK_BEND, TRUNK_H));
  }
  return mergeParts(parts);
}

function palmNutsGeometry() {
  const parts = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    const g = new THREE.IcosahedronGeometry(0.13, 1);
    g.translate(TRUNK_BEND + Math.cos(a) * 0.22, TRUNK_H - 0.16 - (i % 2) * 0.12, Math.sin(a) * 0.22);
    parts.push(g);
  }
  return mergeParts(parts);
}

function buildPalms(rng) {
  const count = 20;
  const trunks = new THREE.InstancedMesh(own(palmTrunkGeometry()), M.wood, count);
  const crowns = new THREE.InstancedMesh(own(palmCrownGeometry(false)), M.frond, count);
  const dark = new THREE.InstancedMesh(own(palmCrownGeometry(true)), M.frondDark, count);
  const nuts = new THREE.InstancedMesh(own(palmNutsGeometry()), M.wood, count);
  trunks.name = 'BeachPalmsTrunks';
  crowns.name = 'BeachPalmsCrowns';
  dark.name = 'BeachPalmsCrownsDark';
  nuts.name = 'Coconuts';
  for (const m of [trunks, crowns, dark, nuts]) {
    m.castShadow = true;
    m.receiveShadow = true;
  }
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    // Two palms frame the spawn, the rest line the beach.
    const s = i < 2 ? 17.5 + i * 2.2 : 16 + rng.range(0, 6);
    const x = X0 + s;
    let z;
    if (i === 0) z = SPAWN.z + 21;
    else if (i === 1) z = SPAWN.z - 30;
    else z = Z0 + 70 + ((i * 101.7) % (Z1 - Z0 - 140));
    dummy.position.set(x, beachY(x), z);
    const tilt = i < 2 ? 0.12 : rng.range(0.02, 0.1);
    dummy.rotation.set(rng.range(-0.03, 0.03), rng.range(0, TAU), tilt);
    dummy.scale.setScalar(i < 2 ? 1.12 : rng.range(0.9, 1.16));
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    crowns.setMatrixAt(i, dummy.matrix);
    dark.setMatrixAt(i, dummy.matrix);
    nuts.setMatrixAt(i, dummy.matrix);
  }
  for (const m of [trunks, crowns, dark, nuts]) m.instanceMatrix.needsUpdate = true;
  return [trunks, crowns, dark, nuts];
}

/* -------------------------------- horizon --------------------------------- */

function ridgeGeometry({ x, segs, zMin, zMax, heightAt, base, top }) {
  const pos = [];
  const col = [];
  const idx = [];
  const cBase = new THREE.Color(base);
  const cTop = new THREE.Color(top);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const z = zMin + (zMax - zMin) * t;
    const h = heightAt(z, t);
    pos.push(x, -4, z);
    pos.push(x, h, z);
    col.push(cBase.r, cBase.g, cBase.b);
    col.push(cTop.r, cTop.g, cTop.b);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function buildHorizon() {
  const group = new THREE.Group();
  group.name = 'HorizonIslands';
  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    fog: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  owned.push(mat);

  // Two low, hazy islets instead of a mountain wall across the whole horizon:
  // the Pacific has to read as an open, endless surface with a swell running
  // through it, not as a backdrop board.
  const south = ridgeGeometry({
    x: SHORE + 2600,
    segs: 120,
    zMin: 300,
    zMax: 2100,
    base: 0xc2d0d6,
    top: 0x9bb0b8,
    heightAt: (z, t) => {
      const d = z - 1080;
      const bump = Math.exp(-(d * d) / (2 * 280 * 280));
      return Math.max(0, 34 + bump * 74 + Math.sin(z * 0.0075) * 8) * smoothstep(0, 0.22, t) * smoothstep(1, 0.8, t);
    },
  });
  owned.push(south);

  const north = ridgeGeometry({
    x: SHORE + 2350,
    segs: 90,
    zMin: -2400,
    zMax: -1400,
    base: 0xc7d4d9,
    top: 0xa2b6bd,
    heightAt: (z, t) => {
      const d = z + 1900;
      const bump = Math.exp(-(d * d) / (2 * 240 * 240));
      return Math.max(0, 22 + bump * 50) * smoothstep(0, 0.24, t) * smoothstep(1, 0.78, t);
    },
  });
  owned.push(north);

  const southMesh = new THREE.Mesh(south, mat);
  southMesh.name = 'IsletSouth';
  const northMesh = new THREE.Mesh(north, mat);
  northMesh.name = 'IsletNorth';
  for (const m of [southMesh, northMesh]) {
    m.frustumCulled = false;
    group.add(m);
  }
  return group;
}

/* -------------------------------- assembly -------------------------------- */

export function createCoast({ materials, quality = 'high', seed = 991, addCollider = null } = {}) {
  const rng = makeRng(seed);
  const group = new THREE.Group();
  group.name = 'Oceanfront';

  group.add(buildTerrain(materials));
  group.add(buildWetSand(materials, rng));
  const surf = buildSurf();
  const breakers = buildBreakers();
  const reef = buildShallows();
  group.add(reef.mesh, surf.mesh, breakers.mesh);

  group.add(buildRocks(rng));
  group.add(buildFootprints(rng));
  group.add(buildFurniture(materials, rng, addCollider));
  group.add(buildGrass(rng));
  group.add(buildDriftwood(materials, rng));
  group.add(buildTowels(rng));
  group.add(buildUmbrellas(rng));
  group.add(buildLoungers(rng));
  group.add(buildSurfboards(rng));
  group.add(buildVolleyball(CITY.minZ + 552));
  group.add(buildTowers(rng));
  group.add(buildCurb(materials));
  for (const p of buildPalms(rng)) group.add(p);

  group.add(buildHorizon());

  const update = (time = 0) => {
    surf.uniforms.uTime.value = time;
    breakers.uniforms.uTime.value = time;
    reef.uniforms.uTime.value = time;
  };
  update(0);

  const dispose = () => {
    for (const g of owned) g.dispose?.();
    owned.length = 0;
  };

  return { group, update, dispose };
}
