/**
 * Ambient life: traffic and pedestrians.
 *
 * TrafficSystem drives cars kinematically along the lane graph (no player
 * physics) so the city feels alive for almost no CPU cost. Every car owns a real
 * `Vehicle` instance from the vehicle agent; when the player steals one the lead
 * calls `car.claim()` (or `traffic.claimNearest(x, z)`), which removes it from
 * traffic control and returns the live Vehicle so normal physics can take over.
 * A claimed car is never recycled or disposed by this system.
 *
 * PedSystem builds skinned, rigid-weighted humanoids (one draw call each) with
 * procedural walk/run/panic cycles, sidewalk-loop wandering, corner phone idles,
 * and a death fall. Peds expose `position`, `alive`, `health`, `flee()`,
 * `panic()` and `hit(damage, dir)` for combat and missions.
 *
 * No top-level DOM/WebGL access; everything happens in the constructors.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Vehicle } from './vehiclePhysics.js';
import { VEHICLE_SPECS } from './vehicleModels.js';
import { clamp, dampAngle, angleDelta, makeRng, moveToward, TAU } from '../core/mathx.js';
import { CITY } from '../world/roads.js';
import { CAPE_POCKET, CAPE_TRAFFIC_ANCHOR, isCapeActive } from '../world/capeRoad.js';

const CAR_COLORS = [
  0xe8e6df, 0x0f1114, 0x9aa3ad, 0x8c1f2a, 0x1d3f6e, 0x2f5c46, 0xd9c9a8,
  0x6b6f76, 0xb0b6bd, 0x3a2a24, 0x14232e, 0xc9a227,
];
const TAXI_COLOR = 0xe8b21b;
const PED_COUNT_MAX = 56;

/* ------------------------------ ped art ---------------------------------- */

const SKIN_TONES = [0xc98d6b, 0x9a6444, 0x6a4128, 0xe0b090, 0xb0764f];
const SHIRT_COLORS = [
  0xe8e3d9, 0x1b2430, 0x2f6f8f, 0xd8d0c0, 0x7a3a2e, 0x355a3a, 0xf0a02a,
  0xc94f6d, 0x5d7f66, 0x7fa6a8, 0x5a5f66, 0xefe6c8,
  // Real-world crowd tones: denim, olive, coral, mint, sand, plum, cream.
  0x3d5a80, 0x6b7a4a, 0xd97b6a, 0x8fb9a8, 0xd9c3a1, 0x6b4a63, 0xf2e8d5,
  0x28323d, 0xa8452f, 0x4a6d7c, 0xc2a878, 0x7d8a93,
];
// Beach crowd: sun-faded swimwear and towels, bright but never fluoro.
const BEACH_SHIRT_COLORS = [
  0xf2e3c8, 0xe8a87c, 0xd8e4e8, 0x2f8f86, 0xe6d06a, 0xc4553f, 0x8fb9d8,
  0xf0f0e6, 0x5f8f6a, 0xe9c5a8, 0xb5654a, 0x7ea8b8,
];
const PANTS_COLORS = [0x22262c, 0x2a3a52, 0x6b6357, 0xd8d6cf, 0x1a1a1e, 0x3c2f2a];
const SHOE_COLORS = [0x101215, 0xe8e5dc, 0x5a3a22, 0x2a2f36];
const HAIR_COLORS = [0x15100d, 0x3a2418, 0x7a5a34, 0xd8c8a8, 0x0c0c0d];

let pedMaterial = null;
let blobShadowMaterial = null;

/** Soft radial contact shadow shared by every pedestrian (one instanced draw). */
function getBlobShadowMaterial() {
  if (blobShadowMaterial) return blobShadowMaterial;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
  g.addColorStop(0, 'rgba(0,0,0,0.62)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.34)');
  g.addColorStop(0.78, 'rgba(0,0,0,0.1)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  blobShadowMaterial = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    toneMapped: false,
  });
  blobShadowMaterial.name = 'ped_blob_shadow';
  return blobShadowMaterial;
}

function getPedMaterial() {
  if (!pedMaterial) {
    pedMaterial = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.84,
      metalness: 0.02,
    });
    pedMaterial.name = 'ped_skin';
  }
  return pedMaterial;
}

/**
 * Attach rigid skin weights + a flat vertex colour to a part geometry.
 * Every part is normalised to non-indexed so mixed box/sphere parts can merge.
 */
function skinPart(source, color, boneIndex) {
  const geometry = source.index ? source.toNonIndexed() : source;
  if (geometry !== source) source.dispose();
  const count = geometry.attributes.position.count;
  const colors = new Float32Array(count * 3);
  const idx = new Uint16Array(count * 4);
  const weights = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
    idx[i * 4] = boneIndex;
    weights[i * 4] = 1;
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('skinIndex', new THREE.BufferAttribute(idx, 4));
  geometry.setAttribute('skinWeight', new THREE.BufferAttribute(weights, 4));
  return geometry;
}

function boxPart(w, h, d, x, y, z, color, boneIndex, rot) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rot) {
    g.rotateX(rot[0] || 0);
    g.rotateY(rot[1] || 0);
    g.rotateZ(rot[2] || 0);
  }
  g.translate(x, y, z);
  return skinPart(g, color, boneIndex);
}

/** Rounded limb: a capsule reads as an arm or leg instead of a box plank. */
function capsulePart(radius, length, x, y, z, color, boneIndex, scale = [1, 1, 1]) {
  const g = new THREE.CapsuleGeometry(radius, length, 3, 8);
  g.scale(scale[0], scale[1], scale[2]);
  g.translate(x, y, z);
  return skinPart(g, color, boneIndex);
}

/** Tapered torso/limb section: rounded body mass instead of a box slab. */
function taperedPart(rTop, rBot, h, x, y, z, color, boneIndex, scale = [1, 1, 1]) {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, 10, 1, false);
  g.scale(scale[0], scale[1], scale[2]);
  g.translate(x, y, z);
  return skinPart(g, color, boneIndex);
}

function spherePart(r, x, y, z, color, boneIndex, scale = [1, 1, 1]) {
  const g = new THREE.IcosahedronGeometry(r, 1);
  g.scale(scale[0], scale[1], scale[2]);
  g.translate(x, y, z);
  return skinPart(g, color, boneIndex);
}

const BONE_ORDER = ['hips', 'spine', 'head', 'armL', 'foreL', 'armR', 'foreR', 'thighL', 'shinL', 'thighR', 'shinR'];

/* ---------------------------- traffic drivers ---------------------------- */

const DRIVER_SHIRTS = [0x2a2f38, 0xd8d0c0, 0x3f5a3c, 0x7a3a2e];
const DRIVER_SKINS = [0xc98d6b, 0x9a6444, 0x6a4128, 0xe0b090];
const DRIVER_HAIR = [0x15100d, 0x2a1a12, 0x0d0b09, 0x3a2a1e];
const DRIVER_MAT = new THREE.MeshStandardMaterial({
  vertexColors: true, roughness: 0.84, metalness: 0.02,
  // A touch of interior lift so a driver in a shaded cabin still reads through glass.
  emissive: 0x2a2018, emissiveIntensity: 0.22,
});
const _driverGeo = [];
// Cab-over and coach cabins are not car cabins: their drivers sit at the front
// of a tall box, not at a fraction of the body. Explicit seats avoid putting
// the bus driver on the rear axle.
const TALL_SEAT = {
  van: { y: 1.72, z: 0.95 },
  truck: { y: 2.05, z: 2.3 },
  bus: { y: 2.18, z: 4.15 },
};

function tinted(geo, hex) {
  const c = new THREE.Color(hex);
  const n = geo.attributes.position.count;
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

/** Head, shoulders and arms of a seated driver, in one vertex-coloured mesh. */
function buildDriverGeometry(variant) {
  if (_driverGeo[variant]) return _driverGeo[variant];
  const skin = DRIVER_SKINS[variant % DRIVER_SKINS.length];
  const shirt = DRIVER_SHIRTS[variant % DRIVER_SHIRTS.length];
  const hair = DRIVER_HAIR[variant % DRIVER_HAIR.length];
  const parts = [];
  const add = (g, hex) => parts.push(tinted(g, hex));

  const torso = new THREE.CylinderGeometry(0.13, 0.17, 0.32, 10, 1);
  torso.translate(0, -0.2, 0);
  add(torso, shirt);
  const shoulders = new THREE.SphereGeometry(0.155, 10, 7);
  shoulders.scale(1.15, 0.55, 0.8);
  shoulders.translate(0, -0.06, 0);
  add(shoulders, shirt);
  const neck = new THREE.CylinderGeometry(0.042, 0.05, 0.09, 8);
  neck.translate(0, -0.02, 0);
  add(neck, skin);
  const head = new THREE.SphereGeometry(0.09, 12, 10);
  head.scale(0.92, 1.05, 0.95);
  add(head, skin);
  // Hair covers the crown and the back, leaving the face open. The old full
  // cap wrapped over the eyes, so every driver close-up read as a featureless
  // ball even at two metres.
  const cap = new THREE.SphereGeometry(0.094, 14, 8, Math.PI * 0.72, Math.PI * 1.56, 0, Math.PI * 0.52);
  cap.translate(0, 0.008, -0.004);
  add(cap, hair);
  const eyeGeo = new THREE.SphereGeometry(0.0105, 6, 5);
  for (const sx of [-1, 1]) {
    const eye = eyeGeo.clone();
    eye.translate(sx * 0.030, 0.016, 0.080);
    add(eye, 0x17110e);
  }
  const nose = new THREE.ConeGeometry(0.011, 0.028, 5);
  nose.rotateX(Math.PI / 2);
  nose.translate(0, -0.012, 0.089);
  add(nose, skin);
  const mouth = new THREE.BoxGeometry(0.028, 0.006, 0.008);
  mouth.translate(0, -0.043, 0.078);
  add(mouth, 0x5c2e28);
  for (const sx of [-1, 1]) {
    const arm = new THREE.CapsuleGeometry(0.042, 0.24, 3, 8);
    arm.rotateX(1.0);
    arm.translate(sx * 0.16, -0.16, 0.12);
    add(arm, shirt);
  }

  const merged = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  merged.computeBoundingSphere();
  _driverGeo[variant] = merged;
  return merged;
}

/** Hard ceiling for the detailed traffic fleet. Owned here, used by main. */
export const TRAFFIC_CAP = 24;

/**
 * Build a 1.74 m humanoid as a single SkinnedMesh with rigid per-part weights
 * and baked vertex colours. One draw call, animatable bones, no external rigs.
 */
export function createPedMesh(variant = Math.floor(Math.random() * 100000), opts = {}) {
  const rng = makeRng(0x9e3779b1 ^ (variant * 2654435761));
  const pick = (arr) => arr[Math.floor(rng() * arr.length) % arr.length];
  const skin = new THREE.Color(pick(SKIN_TONES));
  const shirt = new THREE.Color(pick(opts.beach ? BEACH_SHIRT_COLORS : SHIRT_COLORS));
  const pants = new THREE.Color(pick(PANTS_COLORS));
  const shoes = new THREE.Color(pick(SHOE_COLORS));
  const hair = new THREE.Color(pick(HAIR_COLORS));

  // Deterministic archetypes: the crowd needs more than one body. Female
  // silhouettes get narrower shoulders, a defined waist and wider hips;
  // stocky male builds get a heavier chest and belly. Bone rest positions move
  // with the silhouette so the rig still rotates around the right joints.
  const female = rng() < 0.46;
  const stocky = !female && rng() < 0.22;
  const shoulderR = female ? 0.178 : stocky ? 0.218 : 0.208;
  const waistR = female ? 0.14 : stocky ? 0.18 : 0.166;
  const hipR = female ? 0.172 : 0.155;
  const armX = female ? 0.19 : 0.215;
  const thighX = female ? 0.096 : 0.107;

  const bones = [];
  const byName = {};
  const addBone = (name, parent, x, y, z) => {
    const b = new THREE.Bone();
    b.name = name;
    b.position.set(x, y, z);
    if (parent) parent.add(b);
    bones.push(b);
    byName[name] = b;
    return b;
  };
  const hips = addBone('hips', null, 0, 0.92, 0);
  const spine = addBone('spine', hips, 0, 0.14, 0);
  const head = addBone('head', spine, 0, 0.36, 0);
  const armL = addBone('armL', spine, -armX, 0.3, 0);
  const foreL = addBone('foreL', armL, 0, -0.29, 0);
  const armR = addBone('armR', spine, armX, 0.3, 0);
  const foreR = addBone('foreR', armR, 0, -0.29, 0);
  const thighL = addBone('thighL', hips, -thighX, -0.03, 0);
  const shinL = addBone('shinL', thighL, 0, -0.42, 0);
  const thighR = addBone('thighR', hips, thighX, -0.03, 0);
  const shinR = addBone('shinR', thighR, 0, -0.42, 0);
  const index = (name) => BONE_ORDER.indexOf(name);
  if (bones.length !== BONE_ORDER.length) console.warn('[peds] bone count mismatch');

  const parts = [];
  const shirtDark = shirt.clone().multiplyScalar(0.78);
  const pantsDark = pants.clone().multiplyScalar(0.72);
  const skinDark = skin.clone().multiplyScalar(0.76);
  // pelvis / waist / chest: tapered sections with a real shoulder-to-waist
  // line. Stocky and female builds move the radii, not the rig contract.
  parts.push(taperedPart(hipR, hipR * 0.9, 0.2, 0, 0.98, 0, pants, index('hips'), [1.0, 1, 0.8]));
  parts.push(taperedPart(waistR * 1.08, waistR, 0.26, 0, 1.2, 0, shirt, index('spine'), [1.0, 1, 0.73]));
  parts.push(taperedPart(shoulderR, waistR * 1.14, 0.28, 0, 1.42, 0, shirt, index('spine'), [1.0, 1, 0.7]));
  // The upper-arm capsules already meet the shoulder; extra shoulder spheres
  // read as two balls stuck to the chest at close range.
  // No extra chest/belly spheres: at 2 m they punched through the shirt as
  // conspicuous balls. The tapered torso and hip/waist radii carry the build.
  // collar: neckline band plus two angled flaps; belt sits on the hips
  parts.push(boxPart(0.195, 0.052, 0.17, 0, 1.492, 0, shirt, index('spine')));
  parts.push(boxPart(0.085, 0.052, 0.022, -0.048, 1.492, 0.1, shirtDark, index('spine'), [0, 0, 0.44]));
  parts.push(boxPart(0.085, 0.052, 0.022, 0.048, 1.492, 0.1, shirtDark, index('spine'), [0, 0, -0.44]));
  parts.push(boxPart(female ? 0.335 : 0.315, 0.045, 0.215, 0, 1.075, 0, new THREE.Color(0x22252a), index('hips')));
  // button placket and pockets on some city shirts
  if (rng() < 0.55) {
    parts.push(boxPart(0.026, 0.255, 0.012, 0, 1.31, 0.148, shirtDark, index('spine')));
    for (let i = 0; i < 3; i++) {
      parts.push(boxPart(0.012, 0.012, 0.008, 0, 1.22 + i * 0.09, 0.155, new THREE.Color(0x2a241e), index('spine')));
    }
  }
  if (rng() < 0.3) parts.push(boxPart(0.062, 0.055, 0.009, 0.105, 1.35, 0.145, shirtDark, index('spine')));
  // neck + skull: a jaw, cheekbones, brow, nose and ears stop the head reading
  // as a sphere with a cap. All boxes/icosahedra, so the triangle cost is tiny.
  parts.push(taperedPart(0.052, 0.06, 0.1, 0, 1.535, 0, skin, index('head')));
  parts.push(spherePart(0.112, 0, 1.635, 0, skin, index('head'), [0.9, 1.05, 0.95]));
  parts.push(spherePart(0.104, 0, 1.574, 0.014, skin, index('head'), [0.84, 0.68, 0.92])); // jaw
  parts.push(spherePart(0.032, 0, 1.548, 0.073, skin, index('head'), [0.95, 0.82, 0.72])); // chin
  parts.push(spherePart(0.034, -0.06, 1.617, 0.085, skin, index('head'), [1, 0.72, 0.6]));
  parts.push(spherePart(0.034, 0.06, 1.617, 0.085, skin, index('head'), [1, 0.72, 0.6]));
  parts.push(spherePart(0.028, -0.102, 1.638, -0.002, skin, index('head'), [0.45, 1, 0.8])); // ears
  parts.push(spherePart(0.028, 0.102, 1.638, -0.002, skin, index('head'), [0.45, 1, 0.8]));
  parts.push(boxPart(0.138, 0.022, 0.032, 0, 1.678, 0.092, skin, index('head'), [-0.12, 0, 0])); // brow ridge
  parts.push(boxPart(0.038, 0.008, 0.007, -0.038, 1.67, 0.104, hair, index('head')));
  parts.push(boxPart(0.038, 0.008, 0.007, 0.038, 1.67, 0.104, hair, index('head')));
  // eye sockets: sclera, iris, pupil; sunglasses cover them on some variants
  parts.push(boxPart(0.033, 0.016, 0.008, -0.038, 1.655, 0.1, new THREE.Color(0xe8e0d4), index('head')));
  parts.push(boxPart(0.033, 0.016, 0.008, 0.038, 1.655, 0.1, new THREE.Color(0xe8e0d4), index('head')));
  parts.push(boxPart(0.013, 0.013, 0.007, -0.038, 1.655, 0.106, new THREE.Color(0x171310), index('head')));
  parts.push(boxPart(0.013, 0.013, 0.007, 0.038, 1.655, 0.106, new THREE.Color(0x171310), index('head')));
  // nose bridge, tip and nostrils
  parts.push(boxPart(0.034, 0.062, 0.05, 0, 1.632, 0.112, skin, index('head'), [0.08, 0, 0]));
  parts.push(spherePart(0.019, 0, 1.607, 0.133, skin, index('head'), [1, 0.9, 0.9]));
  parts.push(spherePart(0.007, -0.013, 1.603, 0.128, skinDark, index('head')));
  parts.push(spherePart(0.007, 0.013, 1.603, 0.128, skinDark, index('head')));
  const lip = skin.clone().lerp(new THREE.Color(0x8c3f43), 0.5);
  parts.push(boxPart(0.056, 0.009, 0.012, 0, 1.586, 0.106, lip, index('head')));
  parts.push(boxPart(0.05, 0.011, 0.013, 0, 1.576, 0.105, lip, index('head')));
  if (!female && rng() < 0.2) {
    // cropped beard / moustache, baked into the same mesh
    parts.push(boxPart(0.12, 0.022, 0.035, 0, 1.552, 0.09, hair, index('head')));
    parts.push(boxPart(0.052, 0.012, 0.012, 0, 1.598, 0.108, hair, index('head')));
  }
  if (rng() < 0.26) {
    parts.push(boxPart(0.17, 0.038, 0.02, 0, 1.665, 0.106, new THREE.Color(0x0b0d10), index('head')));
    parts.push(boxPart(0.02, 0.02, 0.09, -0.086, 1.665, 0.062, new THREE.Color(0x0b0d10), index('head')));
    parts.push(boxPart(0.02, 0.02, 0.09, 0.086, 1.665, 0.062, new THREE.Color(0x0b0d10), index('head')));
  }

  // Hair and headwear silhouettes. Hats win over hair; long/bun/wavy add mass
  // behind the skull so the crowd is not a row of identical caps.
  const hairStyle = Math.floor(rng() * 6);
  const style = female && hairStyle < 2 ? 3 : hairStyle;
  const headwear = rng();
  // Hair sits high and back so it never becomes a helmet over the eyes.
  const hairCap = () => parts.push(spherePart(0.116, 0, 1.685, -0.025, hair, index('head'), [1.0, style === 0 ? 0.58 : 0.64, 0.98]));
  if (headwear < 0.2) {
    const capColor = new THREE.Color(pick([0x1b2430, 0xf2ead8, 0xd45a44, 0x2f6f6a]));
    hairCap();
    // Domed baseball cap instead of a flat black mortarboard.
    parts.push(spherePart(0.118, 0, 1.712, 0, capColor, index('head'), [1.0, 0.6, 1.0]));
    parts.push(boxPart(0.215, 0.014, 0.12, 0, 1.704, 0.13, capColor, index('head'), [-0.06, 0, 0]));
    parts.push(spherePart(0.014, 0, 1.752, 0, capColor, index('head')));
  } else if (headwear < 0.31) {
    const capColor = new THREE.Color(pick([0xe8dcc0, 0x2b3a44, 0xd8b45a, 0x7d3b32]));
    hairCap();
    parts.push(taperedPart(0.1, 0.135, 0.1, 0, 1.715, 0, capColor, index('head')));
    parts.push(taperedPart(0.146, 0.146, 0.016, 0, 1.672, 0, capColor, index('head')));
  } else if (headwear < 0.39) {
    const straw = new THREE.Color(0xe4c98f);
    hairCap();
    parts.push(taperedPart(0.172, 0.172, 0.014, 0, 1.684, 0, straw, index('head')));
    parts.push(taperedPart(0.108, 0.12, 0.09, 0, 1.724, 0, straw, index('head')));
    parts.push(taperedPart(0.118, 0.118, 0.02, 0, 1.692, 0, shirtDark, index('head')));
  } else if (style !== 5) {
    hairCap();
    if (style === 1) {
      parts.push(boxPart(0.018, 0.052, 0.03, -0.098, 1.63, 0.018, hair, index('head')));
      parts.push(boxPart(0.018, 0.052, 0.03, 0.098, 1.63, 0.018, hair, index('head')));
    } else if (style === 2) {
      parts.push(spherePart(0.056, 0, 1.715, -0.115, hair, index('head'), [1, 0.9, 0.9]));
    } else if (style === 3) {
      parts.push(boxPart(0.19, 0.25, 0.065, 0, 1.565, -0.105, hair, index('head')));
      parts.push(boxPart(0.045, 0.21, 0.055, -0.1, 1.605, -0.02, hair, index('head')));
      parts.push(boxPart(0.045, 0.21, 0.055, 0.1, 1.605, -0.02, hair, index('head')));
    } else if (style === 4) {
      parts.push(spherePart(0.062, -0.09, 1.64, -0.055, hair, index('head'), [0.8, 1.15, 0.7]));
      parts.push(spherePart(0.062, 0.09, 1.64, -0.055, hair, index('head'), [0.8, 1.15, 0.7]));
      parts.push(spherePart(0.068, 0, 1.62, -0.105, hair, index('head'), [1.0, 0.95, 0.7]));
    }
  }
  // arms: tapered capsules with a sleeve hem, a real palm/thumb and an
  // occasional watch. Hands are the second thing the eye checks after faces.
  for (const side of [-1, 1]) {
    const armName = side < 0 ? 'armL' : 'armR';
    const foreName = side < 0 ? 'foreL' : 'foreR';
    const ax = side * armX;
    parts.push(capsulePart(0.048, 0.224, ax, 1.24, 0, shirt, index(armName)));
    parts.push(taperedPart(0.052, 0.05, 0.032, ax, 1.035, 0, shirtDark, index(armName)));
    parts.push(capsulePart(0.04, 0.22, ax, 0.91, 0, skin, index(foreName)));
    parts.push(spherePart(0.05, ax, 0.773, 0.008, skin, index(foreName), [0.72, 1.05, 0.58]));
    parts.push(boxPart(0.045, 0.042, 0.028, ax, 0.734, 0.014, skin, index(foreName)));
    parts.push(boxPart(0.018, 0.045, 0.024, ax - side * 0.028, 0.775, 0.02, skin, index(foreName), [0, 0, side * 0.5]));
    if (rng() < 0.16) {
      parts.push(boxPart(0.055, 0.018, 0.045, ax, 0.81, 0.005, new THREE.Color(0x25282c), index(foreName)));
      parts.push(spherePart(0.014, ax, 0.812, 0.03, new THREE.Color(0xd8c27a), index(foreName)));
    }
  }
  // legs. Beach crowd gets shorts, bare shins and flip-flops; the city keeps
  // long trousers, cuffs and shoes with a real sole.
  const beach = !!opts.beach;
  const trunks = new THREE.Color(pick(BEACH_SHIRT_COLORS));
  const dress = beach && female && rng() < 0.4;
  // Seat/crotch fill: the pelvis used to end in a hard box with two leg pipes
  // hanging below it. This closes the gap in front and three-quarter views.
  const seatColor = beach ? (dress ? skin : trunks) : pants;
  parts.push(taperedPart(0.145, 0.13, 0.15, 0, 0.9, 0, seatColor, index('hips'), [1.0, 1, 0.82]));
  for (const side of [-1, 1]) {
    const thighName = side < 0 ? 'thighL' : 'thighR';
    const shinName = side < 0 ? 'shinL' : 'shinR';
    const tx = side * thighX;
    const upper = beach && !dress ? trunks : beach ? skin : pants;
    const lower = beach ? skin : pants;
    parts.push(spherePart(0.071, tx, 0.85, 0.005, upper, index(thighName), [1.0, 0.88, 0.95]));
    parts.push(capsulePart(0.069, 0.322, tx, 0.66, 0, upper, index(thighName)));
    parts.push(spherePart(0.054, tx, 0.455, 0.005, lower, index(shinName), [1.0, 1.0, 0.95]));
    parts.push(capsulePart(0.058, 0.34, tx, 0.235, 0, lower, index(shinName)));
    // Ankle bridge: without it the foot can read as a detached shoe when the
    // shin is occluded by the other leg.
    parts.push(spherePart(0.052, tx, 0.095, 0.02, lower, index(shinName)));
    if (beach && !dress) {
      parts.push(taperedPart(0.074, 0.072, 0.028, tx, 0.455, 0, trunks, index(thighName)));
    } else if (!beach) {
      parts.push(taperedPart(0.062, 0.06, 0.03, tx, 0.11, 0, pantsDark, index(shinName)));
    }
    if (beach) {
      parts.push(boxPart(0.105, 0.075, 0.24, tx, 0.045, 0.055, skin, index(shinName)));
      if (rng() < 0.72) {
        const sole = new THREE.Color(pick([0x2b2f36, 0x8ac4c9, 0xe8e2d3, 0xd45a44]));
        parts.push(boxPart(0.115, 0.014, 0.26, tx, 0.008, 0.06, sole, index(shinName)));
      }
    } else {
      parts.push(boxPart(0.108, 0.075, 0.25, tx, 0.045, 0.055, shoes, index(shinName)));
      parts.push(boxPart(0.102, 0.045, 0.09, tx, 0.025, 0.185, shoes, index(shinName)));
      parts.push(boxPart(0.114, 0.024, 0.265, tx, 0.012, 0.06, new THREE.Color(0xd8d2c4), index(shinName)));
    }
  }
  if (beach && !dress) parts.push(boxPart(0.325, 0.14, 0.225, 0, 0.99, 0, trunks, index('hips')));
  if (dress) {
    // Simple sundress: skirt weighted to the hips, hem clear of the knees.
    parts.push(taperedPart(0.172, 0.235, 0.36, 0, 0.86, 0, shirt, index('hips'), [1, 1, 0.86]));
    parts.push(taperedPart(0.176, 0.173, 0.032, 0, 1.05, 0, shirtDark, index('hips'), [1, 1, 0.84]));
  }
  // occasional chest stripe / resort print
  if (rng() < 0.22) {
    const accent = new THREE.Color(pick(SHIRT_COLORS));
    parts.push(boxPart(female ? 0.255 : 0.33, 0.045, 0.014, 0, 1.28, 0.15, accent, index('spine')));
  }
  // Surfers carry a board under one arm: baked into the skinned mesh, so the
  // whole look still costs a single draw call.
  if (opts.surfer) {
    const board = new THREE.Color(rng() < 0.5 ? 0xf2e8d6 : 0xe8d9b8);
    const stripe = new THREE.Color(rng() < 0.5 ? 0xd9715a : 0x2f8f86);
    parts.push(boxPart(0.075, 0.5, 1.9, 0.34, 1.05, 0.1, board, index('spine')));
    parts.push(boxPart(0.08, 0.07, 1.9, 0.34, 1.05, 0.1, stripe, index('spine')));
    parts.push(boxPart(0.04, 0.16, 0.22, 0.34, 0.95, -0.78, new THREE.Color(0xc9b896), index('spine')));
  }
  if (opts.jog) {
    parts.push(boxPart(0.235, 0.05, 0.2, 0, 1.735, 0.03, new THREE.Color(0x1b2430), index('head')));
  }

  // bag / jacket variation
  if (!opts.jog && rng() < 0.24) {
    parts.push(boxPart(0.26, 0.3, 0.09, 0, 1.24, -0.17, new THREE.Color(0x1a1d22), index('spine')));
  }
  if (rng() < 0.36) {
    // Open overshirt: two thin front panels, not slabs hanging off the ribs.
    const coat = new THREE.Color(rng() < 0.5 ? 0x2a2f38 : 0xd9cdb6);
    parts.push(boxPart(0.105, 0.42, 0.03, -0.115, 1.27, 0.152, coat, index('spine'), [0, 0, 0.02]));
    parts.push(boxPart(0.105, 0.42, 0.03, 0.115, 1.27, 0.152, coat, index('spine'), [0, 0, -0.02]));
    parts.push(boxPart(0.07, 0.05, 0.02, -0.095, 1.46, 0.135, coat, index('spine'), [0, 0, 0.5]));
    parts.push(boxPart(0.07, 0.05, 0.02, 0.095, 1.46, 0.135, coat, index('spine'), [0, 0, -0.5]));
  }

  const geo = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  geo.computeBoundingSphere();
  geo.computeBoundingBox();

  const mesh = new THREE.SkinnedMesh(geo, getPedMaterial());
  mesh.name = 'ped';
  // People must sit in the same light as the street. Blob-only shadows made
  // the crowd look pasted onto the sand at golden hour.
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.add(hips);
  mesh.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  mesh.bind(skeleton);
  mesh.frustumCulled = true;

  mesh.userData.bones = byName;
  mesh.userData.boneList = bones;
  // Small height variation makes a crowd read as people, not clones.
  const heightScale = (female ? 0.93 : 0.95) + rng() * (female ? 0.1 : 0.12);
  mesh.scale.setScalar(heightScale);
  mesh.userData.height = 1.74 * heightScale;
  mesh.userData.variant = variant;
  // A neutral idle pose, so the bind pose is never visible.
  byName.foreL.rotation.x = -0.28;
  byName.foreR.rotation.x = -0.28;
  byName.armL.rotation.z = 0.07;
  byName.armR.rotation.z = -0.07;
  return mesh;
}

/* --------------------------- animation helper ---------------------------- */

function animatePed(ped, time) {
  const b = ped.bones;
  if (!b) return;
  if (ped.state === 'dead') {
    b.thighL.rotation.x = -0.35;
    b.thighR.rotation.x = 0.3;
    b.shinL.rotation.x = 0.5;
    b.shinR.rotation.x = 0.2;
    b.armL.rotation.x = -0.4;
    b.armR.rotation.x = 0.5;
    b.armL.rotation.z = 0.5;
    b.armR.rotation.z = -0.35;
    b.spine.rotation.x = 0.05;
    return;
  }
  if (ped.sit) {
    // Seated on the sand: knee up, shin down, hands resting on the knees.
    b.thighL.rotation.x = -1.42;
    b.thighR.rotation.x = -1.3;
    b.shinL.rotation.x = 1.34;
    b.shinR.rotation.x = 1.22;
    b.spine.rotation.x = -0.04;
    b.spine.rotation.y = Math.sin(time * 0.55 + ped.bobPhase) * 0.045;
    b.head.rotation.y = Math.sin(time * 0.31 + ped.phase) * 0.12;
    b.armL.rotation.x = -0.34;
    b.armR.rotation.x = -0.26;
    b.armL.rotation.z = 0.18;
    b.armR.rotation.z = -0.22;
    b.foreL.rotation.x = -0.52;
    b.foreR.rotation.x = -0.42;
    b.hips.rotation.y = 0;
    b.spine.rotation.z = 0;
    b.hips.position.y = 0.92;
    return;
  }

  // Clear pose leftovers before re-posing: dancing used to leave the hips
  // permanently twisted after the music stopped.
  b.hips.rotation.y = 0;
  b.spine.rotation.z = 0;
  b.head.rotation.x = 0.012;
  b.head.rotation.y = 0;

  const moving = ped.speed > 0.15;
  const intensity = clamp(ped.speed / 1.4, 0, 2.4);
  const running = ped.state === 'flee' || ped.jog;
  const swing = (running ? 0.92 : 0.58) * Math.min(1.35, intensity);
  const s = Math.sin(ped.phase);
  const c = Math.cos(ped.phase);

  if (moving) {
    b.thighL.rotation.x = s * swing;
    b.thighR.rotation.x = -s * swing;
    b.shinL.rotation.x = Math.max(0, -Math.sin(ped.phase + 0.8)) * swing * 1.5;
    b.shinR.rotation.x = Math.max(0, Math.sin(ped.phase + 0.8)) * swing * 1.5;
    b.armL.rotation.x = -s * swing * 0.8;
    b.armR.rotation.x = s * swing * 0.8;
    b.foreL.rotation.x = -0.34 - Math.max(0, -s) * 0.5;
    b.foreR.rotation.x = -0.34 - Math.max(0, s) * 0.5;
    b.hips.rotation.y = s * 0.06;
    b.hips.position.y = 0.92 - Math.abs(c) * 0.018 * Math.min(1.6, intensity);
  } else {
    const breathe = Math.sin(time * 1.7 + ped.bobPhase) * 0.012;
    b.thighL.rotation.x = 0;
    b.thighR.rotation.x = 0;
    b.shinL.rotation.x = 0.02;
    b.shinR.rotation.x = 0.02;
    b.armL.rotation.x = breathe;
    b.armR.rotation.x = -breathe;
    b.foreL.rotation.x = -0.34;
    b.foreR.rotation.x = -0.34;
    b.armL.rotation.z = 0.1;
    b.armR.rotation.z = -0.1;
    b.head.rotation.x = 0.015 + Math.sin(time * 0.9 + ped.phase) * 0.01;
    b.hips.position.y = 0.92 + breathe * 0.4;
  }

  b.spine.rotation.x = running ? 0.14 : 0.02 + Math.sin(time * 1.3 + ped.bobPhase) * 0.006;
  b.spine.rotation.y = moving ? s * 0.05 : 0;

  if (running) {
    // Arms drive opposite the legs, elbows locked near 90 degrees — the old
    // pose held both arms straight forward like a zombie.
    b.armL.rotation.x = -0.9 - s * 0.62;
    b.armR.rotation.x = -0.9 + s * 0.62;
    b.armL.rotation.z = 0.32;
    b.armR.rotation.z = -0.32;
    b.foreL.rotation.x = -1.28;
    b.foreR.rotation.x = -1.28;
  } else {
    b.armL.rotation.z = 0.07;
    b.armR.rotation.z = -0.07;
  }

  if (ped.phoneT > 0) {
    b.armR.rotation.x = -1.12;
    b.armR.rotation.z = -0.38;
    b.foreR.rotation.x = -1.75;
  }

  if (ped.filmT > 0) {
    // Phone up, framing the action: the universal GTA bystander pose.
    b.armR.rotation.x = -1.52;
    b.armR.rotation.z = -0.12;
    b.foreR.rotation.x = -1.18;
    b.armL.rotation.x = -0.34;
    b.armL.rotation.z = 0.22;
    b.head.rotation.x = 0.04;
  }

  if (ped.talk && !moving) {
    // Loose conversation gestures; enough motion to read as talking.
    const g = Math.sin(time * 1.15 + ped.phase);
    b.armL.rotation.x = -0.34 + g * 0.16;
    b.armL.rotation.z = 0.28;
    b.foreL.rotation.x = -0.9 + g * 0.2;
    b.head.rotation.y = Math.sin(time * 0.7 + ped.bobPhase) * 0.18;
  }

  if (ped.dance && !moving) {
    // Beach-party loop: hips, shoulders and hands all moving on the same beat.
    const d = Math.sin(time * 4.2 + ped.phase);
    const d2 = Math.sin(time * 2.1 + ped.bobPhase);
    b.hips.rotation.y = d * 0.28;
    b.spine.rotation.z = -d * 0.12;
    b.armL.rotation.x = -1.22 + d * 0.42;
    b.armR.rotation.x = -1.22 - d * 0.42;
    b.armL.rotation.z = 0.58;
    b.armR.rotation.z = -0.58;
    b.foreL.rotation.x = -0.58;
    b.foreR.rotation.x = -0.58;
    b.head.rotation.y = d2 * 0.2;
  }

  if (ped.lookYaw !== 0) {
    b.head.rotation.y = clamp(ped.lookYaw, -0.9, 0.9);
    b.head.rotation.x = ped.lookPitch;
  } else {
    b.head.rotation.y *= 0.9;
    b.head.rotation.x *= 0.9;
  }
}

/* ------------------------------- traffic --------------------------------- */

export class TrafficSystem {
  constructor({ scene, graph, city, world, player, maxCars = TRAFFIC_CAP }) {
    this.scene = scene || null;
    this.graph = graph;
    this.city = city || null;
    this.world =
      world ||
      (city && {
        colliders: city.colliders || [],
        groundHeightAt: city.groundHeightAt ? (x, z) => city.groundHeightAt(x, z) : () => 0,
        bounds: city.bounds || null,
      }) || { colliders: [], groundHeightAt: () => 0, bounds: null };
    this.player = player || null;
    this.maxCars = Math.min(TRAFFIC_CAP, Math.max(4, maxCars | 0));
    this.density = 1;
    this.cars = [];
    this.time = Math.random() * 20;
    this.enabled = true;
    this._spawnTimer = 0;
    this._nextId = 1;
    this._warned = false;
    this._capeTrafficSeeded = false;
    this._capeTrafficSeedInfo = null;
    this._capeMixTimer = 0;
    this._tmp = { x: 0, z: 0 };
    this._laneCache = null;
    // Reused every frame; Vehicle physics reads the published slice.
    this._dynamicColliderPool = [];
    this._types = [
      { type: 'sedan', weight: 0.33 },
      { type: 'coupe', weight: 0.19 },
      { type: 'suv', weight: 0.17 },
      { type: 'van', weight: 0.09 },
      { type: 'taxi', weight: 0.07 },
      { type: 'super', weight: 0.05 },
      { type: 'truck', weight: 0.06 },
      { type: 'bus', weight: 0.04 },
    ];
  }

  /* ----------------------------- public API ----------------------------- */

  get targetCount() {
    return Math.round(this.maxCars * clamp(this.density, 0, 2));
  }

  setDensity(n) {
    this.density = clamp(Number(n) || 0, 0, 2);
    if (this.cars.length > this.targetCount) {
      this._laneCache = null;
    }
    const overflow = this.cars.length - this.targetCount;
    if (overflow > 0) {
      for (let i = this.cars.length - 1; i >= 0 && this.cars.length > this.targetCount; i--) {
        this._disposeCar(this.cars[i]);
      }
    }
  }

  /** Spawn up to `count` cars in a ring around a point, ignoring the camera. */
  spawnAround(x, z, count = 8, minDist = 45) {
    let made = 0;
    for (let i = 0; i < count; i++) {
      if (this.cars.length >= this.maxCars) break;
      const car = this._spawnCar(x, z, minDist, 260, true);
      if (car) made++;
    }
    return made;
  }

  /**
   * Fill the street around a point with cars that are actually in shot.
   *
   * Unlike spawnAround() this is allowed (and expected) to place vehicles
   * close to the camera: it stations them along the lanes that pass the point,
   * alternating direction and spacing them roughly `gap` metres apart. Used
   * once at spawn so the opening frame is inhabited, then normal ambient
   * spawning keeps density up.
   */
  seedStreet(centerX, centerZ, { count = 10, radius = 110, gap = 17, lanes = 6 } = {}) {
    if (!this.graph || !this.graph.lanes) return 0;
    const wanted = Math.max(0, count | 0);
    if (!wanted) return 0;

    const near = [];
    for (const lane of this.graph.lanes) {
      if (!lane || lane.length < 24) continue;
      const dx = lane.bx - lane.ax;
      const dz = lane.bz - lane.az;
      const len2 = dx * dx + dz * dz;
      if (!len2) continue;
      const t = clamp(((centerX - lane.ax) * dx + (centerZ - lane.az) * dz) / len2, 0, 1);
      const px = lane.ax + dx * t;
      const pz = lane.az + dz * t;
      const d = Math.hypot(px - centerX, pz - centerZ);
      if (d <= radius) near.push({ lane, t, d });
    }
    if (!near.length) return 0;
    near.sort((a, b) => a.d - b.d);
    const chosen = near.slice(0, Math.max(1, lanes | 0));

    let made = 0;
    let slot = 0;
    while (made < wanted && slot < wanted * 10) {
      const s = slot++;
      const entry = chosen[s % chosen.length];
      const lane = entry.lane;
      const stepT = Math.max(0.004, gap / lane.length);
      const ring = Math.floor(s / chosen.length);
      const dir = ring % 2 === 0 ? 1 : -1;
      const offset = (Math.floor(ring / 2) + 1) * stepT;
      let t = entry.t + offset * dir;
      if (t <= 0.04 || t >= 0.96) t = entry.t - offset * dir;
      if (t <= 0.04 || t >= 0.96) continue;

      const x = lane.ax + (lane.bx - lane.ax) * t;
      const z = lane.az + (lane.bz - lane.az) * t;
      const d = Math.hypot(x - centerX, z - centerZ);
      if (d < 9 || d > radius * 0.9) continue;
      if (!this._spotFree(x, z, 6.4)) continue;

      const type = this._pickType();
      const color = type === 'taxi' ? TAXI_COLOR : CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)];
      // A third of the near cars start rolling, the rest pull away from the kerb.
      const factor = ring % 3 === 0 ? 0.55 : 0.18;
      if (this._makeCar(lane, t, x, z, lane.heading, type, color, factor)) made++;
    }
    return made;
  }

  /**
   * Fill the boulevard immediately beside the player with moving traffic.
   *
   * `seedStreet` samples the nearest lanes, which can leave the two lanes the
   * player is facing empty. This method targets the avenue's own lanes, puts
   * most of the cars ahead where they are in shot, and starts them rolling at
   * near the speed limit so the first frames show motion, not a parking lot.
   */
  seedAvenue(centerX, centerZ, { count = 26, spacing = 22, ahead = 150, behind = 18 } = {}) {
    if (!this.graph || !this.graph.lanes) return 0;
    const lanes = this.graph.lanes.filter(
      (lane) => lane && lane.axis === 'z' && lane.length > 40 && Math.abs(lane.ax - centerX) < 10,
    );
    if (!lanes.length) return 0;
    lanes.sort((a, b) => a.ax - b.ax);
    const perLane = Math.max(1, Math.round(count / lanes.length));
    // Closest stations first: the two lanes beside the player must be the ones
    // that get cars when the fleet budget runs out.
    const offsets = [];
    for (let k = 0; k < perLane; k++) {
      const d = 5 + k * spacing;
      if (d <= ahead) offsets.push(-d);
    }
    offsets.push(behind, behind + spacing);
    offsets.sort((a, b) => Math.abs(a) - Math.abs(b));
    let made = 0;
    // Round-robin the lanes so both directions are always represented.
    for (const offset of offsets) {
      for (const lane of lanes) {
        if (this.cars.length >= this.maxCars) return made;
        const z = centerZ + offset;
        const lo = Math.min(lane.az, lane.bz) + 6;
        const hi = Math.max(lane.az, lane.bz) - 6;
        if (z < lo || z > hi) continue;
        const t = (z - lane.az) / (lane.bz - lane.az);
        if (!(t > 0.06 && t < 0.94)) continue;
        // Parallel lanes are only 3.5 m apart, so spacing is checked per lane.
        if (this.cars.some((o) => o.laneId === lane.id && Math.abs(o.t - t) < (spacing * 0.72) / lane.length)) {
          continue;
        }
        const type = this._pickType();
        const color = type === 'taxi'
          ? TAXI_COLOR
          : CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)];
        const speedFactor = 0.78 + Math.random() * 0.16;
        if (this._makeCar(lane, t, lane.ax, z, lane.heading, type, color, speedFactor)) made++;
      }
    }
    return made;
  }

  /** QA: how many traffic cars are within `radius` of a point. */
  countNear(x, z, radius = 45) {
    const r2 = radius * radius;
    let n = 0;
    for (const car of this.cars) {
      if (!car || car.claimed) continue;
      if ((car.x - x) ** 2 + (car.z - z) ** 2 <= r2) n++;
    }
    return n;
  }

  /** Lanes whose centre line passes near a point, nearest first (cached). */
  _nearbyLanes(x, z, radius = 170) {
    const cache = this._laneCache;
    if (cache && this.time - cache.t < 4 && Math.hypot(cache.x - x, cache.z - z) < 40) {
      return cache.list;
    }
    const list = [];
    for (const lane of this.graph.lanes) {
      // The cape's 7.5 m stations are deliberately short to follow the
      // switchbacks; the city threshold would hide the whole climb from the
      // spawner.
      if (!lane || (lane.length < 20 && !lane.cape) || lane.turn) continue;
      const dx = lane.bx - lane.ax;
      const dz = lane.bz - lane.az;
      const len2 = dx * dx + dz * dz;
      if (!len2) continue;
      const t = clamp(((x - lane.ax) * dx + (z - lane.az) * dz) / len2, 0, 1);
      const px = lane.ax + dx * t;
      const pz = lane.az + dz * t;
      const d = Math.hypot(px - x, pz - z);
      if (d <= radius) list.push({ lane, t, d });
    }
    list.sort((a, b) => a.d - b.d);
    this._laneCache = { x, z, t: this.time, list };
    return list;
  }

  /**
   * Prefer a station on a lane in the player's corridor, at a legal spawn
   * distance along that lane, rather than a random point in the whole city.
   */
  _sampleLaneStation(x, z, minDist, maxDist) {
    const cache = this._laneCache;
    const near = cache && Math.hypot(cache.x - x, cache.z - z) <= 120 ? cache.list : null;
    if (near && near.length && Math.random() > 0.28) {
      const span = Math.min(near.length, 22);
      const entry = near[Math.floor(Math.random() * span)];
      const lane = entry.lane;
      const span2 = Math.max(1, Math.min(maxDist, 150) - minDist);
      const offset = minDist + Math.random() * span2;
      const dir = Math.random() < 0.5 ? -1 : 1;
      const t = entry.t + dir * (offset / lane.length);
      return { lane, t: clamp(t, 0.06, 0.94) };
    }
    return { lane: this.graph.randomLane(), t: 0.12 + Math.random() * 0.7 };
  }

  /** One-frame point query used by missions / police: nearest traffic car. */
  nearest(x, z, maxDist = 30) {
    let best = null;
    let bestD = maxDist * maxDist;
    for (const car of this.cars) {
      const dx = car.x - x;
      const dz = car.z - z;
      const d = dx * dx + dz * dz;
      if (d < bestD) {
        bestD = d;
        best = car;
      }
    }
    return best;
  }

  /**
   * Take the nearest car out of traffic and hand over its live Vehicle.
   * The returned car keeps its speed/heading so a moving-steal feels continuous.
   */
  claimNearest(x, z, maxDist = 6) {
    const car = this.nearest(x, z, maxDist);
    if (!car) return null;
    return this.claimCar(car);
  }

  claimCar(car) {
    if (!car || car.claimed) return null;
    car.claimed = true;
    const i = this.cars.indexOf(car);
    if (i >= 0) this.cars.splice(i, 1);
    const v = car.vehicle;
    if (v) {
      // The player takes the seat: the placeholder driver leaves with the
      // original owner instead of sitting through the carjack.
      if (v.driverMesh) v.driverMesh.visible = false;
      v.trafficControlled = false;
      // Hand over motion without resetting it: a moving steal must carry
      // momentum into player physics instead of stopping dead.
      if (typeof v.setKinematic === 'function') v.setKinematic(false);
      v.kinematic = false;
      if (v.position) v.position.set(car.x, car.y, car.z);
      v.heading = car.heading;
      v.speed = car.speed;
      if (v.velocity) {
        v.velocity.set(Math.sin(car.heading) * car.speed, 0, Math.cos(car.heading) * car.speed);
      }
      if (typeof v.syncMesh === 'function') v.syncMesh();
      if (v.mesh) {
        v.mesh.visible = true;
        v.mesh.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
      }
    }
    return v;
  }

  /** Nearest claimable vehicle to a position, for the enter-car prompt. */
  nearestVehicle(x, z, maxDist = 8) {
    const car = this.nearest(x, z, maxDist);
    return car ? { car, vehicle: car.vehicle, distance: Math.hypot(car.x - x, car.z - z) } : null;
  }

  clear() {
    for (let i = this.cars.length - 1; i >= 0; i--) this._disposeCar(this.cars[i]);
    this.cars.length = 0;
  }

  /* ------------------------------- update ------------------------------- */


  /**
   * Give the cape climb its own ambient convoy once the player actually reaches
   * the road. The convoy is ordinary traffic created by the traffic system
   * while the player is still climbing; it is not a capture-time insertion.
   * Two cars uphill and two downhill are enough to prove movement in both
   * directions without spending the whole Balanced traffic budget on a remote
   * mountain road.
   */
  /**
   * Keep the live switchback frame populated in both directions. This is the
   * normal traffic system filling a gap on the road ahead; it never runs from
   * the capture harness and it only selects cape lanes the player is
   * approaching. Without it a full city budget can leave the climb with
   * downhill cars in frame and the uphill convoy already past the bend.
   */
  _ensureCapeTrafficMix(step) {
    this._capeMixTimer -= step;
    if (this._capeMixTimer > 0) return;
    this._capeMixTimer = 0.75;
    const pos = this._playerPos();
    if (!pos || !isCapeActive(pos.x, pos.z)) return;
    const route = (this.graph?.capeRoute || []).filter((lane) => lane && !lane.turn && lane.length > 0);
    if (!route.length) return;
    const p = this.player;
    const heading = p?.vehicle?.heading ?? p?.heading ?? this._viewHeading() ?? 0;
    const fx = Math.sin(heading);
    const fz = Math.cos(heading);
    const laneById = this.graph?.lanes || {};
    const aimed = (car) => {
      const dx = car.x - pos.x;
      const dz = car.z - pos.z;
      const distance = Math.hypot(dx, dz);
      return distance > 12 && distance < 55 && dx * fx + dz * fz > 6;
    };
    for (const dir of [1, -1]) {
      const present = this.cars.some((car) => {
        if (!car || car.claimed) return false;
        const lane = laneById[car.laneId];
        return lane?.dir === dir && aimed(car);
      });
      if (present) continue;
      const candidates = route
        .filter((lane) => lane.dir === dir)
        .map((lane) => {
          const x = (lane.ax + lane.bx) * 0.5;
          const z = (lane.az + lane.bz) * 0.5;
          const dx = x - pos.x;
          const dz = z - pos.z;
          return { lane, distance: Math.hypot(dx, dz), ahead: dx * fx + dz * fz };
        })
        .filter((c) => c.distance > 16 && c.distance < 48 && c.ahead > 8)
        .sort((a, b) => a.distance - b.distance);
      for (const candidate of candidates) {
        const lane = candidate.lane;
        const t = 0.62;
        const x = lane.ax + (lane.bx - lane.ax) * t;
        const z = lane.az + (lane.bz - lane.az) * t;
        if (!this._spotFree(x, z, 5.5)) continue;
        if (this.cars.length >= this.maxCars) {
          let far = -1;
          let farD = -1;
          for (let i = 0; i < this.cars.length; i++) {
            const car = this.cars[i];
            if (!car || car.claimed) continue;
            const d = (car.x - pos.x) ** 2 + (car.z - pos.z) ** 2;
            if (d > farD) { far = i; farD = d; }
          }
          if (far < 0) continue;
          this._disposeCar(this.cars[far]);
        }
        const car = this._makeCar(lane, t, x, z, lane.heading, this._pickType(), CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)], 0.7);
        if (car) {
          car.ambientOrigin = 'cape-flow';
          car.spawnedAt = this.time;
        }
        break;
      }
    }
  }

  syncCapeTraffic() {
    const pos = this._playerPos();
    if (!pos || !isCapeActive(pos.x, pos.z)) {
      this._capeTrafficSeeded = false;
      this._capeTrafficSeedInfo = null;
      return 0;
    }
    if (this._capeTrafficSeeded) return 0;
    const route = (this.graph?.capeRoute || []).filter((lane) => lane && !lane.turn && lane.length > 0);
    if (!route.length) return 0;
    const heading = this._viewHeading() ?? 0;
    const forward = { x: Math.sin(heading), z: Math.cos(heading) };
    const candidates = route.map((lane) => {
      const mx = (lane.ax + lane.bx) * 0.5;
      const mz = (lane.az + lane.bz) * 0.5;
      return {
        lane,
        x: mx,
        z: mz,
        d: Math.hypot(mx - pos.x, mz - pos.z),
        ahead: (mx - pos.x) * forward.x + (mz - pos.z) * forward.z,
      };
    }).filter((c) => c.d > 18 && c.d < 135 && c.ahead > 0);
    if (!candidates.length) return 0;

    const need = 6;
    while (this.cars.length + need > this.maxCars && this.cars.length) {
      let far = -1;
      let farD = -1;
      for (let i = 0; i < this.cars.length; i++) {
        const car = this.cars[i];
        if (!car || car.claimed) continue;
        const d = (car.x - pos.x) ** 2 + (car.z - pos.z) ** 2;
        if (d > farD) { far = i; farD = d; }
      }
      if (far < 0) break;
      this._disposeCar(this.cars[far]);
    }

    const chosen = [];
    for (const dir of [1, -1]) {
      const pool = candidates.filter((c) => c.lane.dir === dir);
      // Uphill traffic should be close enough to see immediately. Downhill
      // traffic must be seeded ahead of the camera rather than at the nearest
      // midpoint: the nearest downhill station at the switchback is often
      // behind the player and never enters the frame. Aim the downhill wave
      // at a point about 55 m ahead.
      if (dir === 1) pool.sort((a, b) => a.d - b.d);
      else {
        // Downhill cars must be ahead of the later open-switchback camera. The
        // climb doubles back, so sorting by the activation heading alone put
        // them behind the player by the time the frame was reached. Keep the
        // downhill wave on the open bend and choose the easternmost stations:
        // they have the most time before the camera passes them.
        const anchored = pool.filter((c) => Math.abs(c.z - CAPE_TRAFFIC_ANCHOR.z) < 38);
        if (anchored.length) {
          anchored.sort((a, b) => b.x - a.x);
          pool.splice(0, pool.length, ...anchored);
        } else {
          pool.sort((a, b) => b.x - a.x);
        }
      }
      for (const c of pool) {
        if (chosen.filter((o) => o.lane.dir === dir).length >= 3) break;
        if (chosen.some((o) => o.lane.id === c.lane.id || Math.hypot(o.x - c.x, o.z - c.z) < 7)) continue;
        chosen.push(c);
      }
    }
    let made = 0;
    let madeUp = 0;
    let madeDown = 0;
    for (const c of chosen) {
      if (this.cars.length >= this.maxCars) break;
      const type = this._pickType();
      const color = type === 'taxi' ? TAXI_COLOR : CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)];
      const lane = c.lane;
      const t = 0.35 + Math.random() * 0.3;
      const x = lane.ax + (lane.bx - lane.ax) * t;
      const z = lane.az + (lane.bz - lane.az) * t;
      if (!this._spotFree(x, z, 5.5)) continue;
      if (this._makeCar(lane, t, x, z, lane.heading, type, color, 0.62)) {
        made++;
        if (lane.dir === 1) madeUp++;
        else madeDown++;
        const spawned = this.cars[this.cars.length - 1];
        if (spawned) {
          spawned.ambientOrigin = 'cape-convoy';
          spawned.spawnedAt = this.time;
        }
      }
    }
    this._capeTrafficSeeded = made > 0;
    this._capeTrafficSeedInfo = { made, madeUp, madeDown, at: this.time, requested: chosen.length };
    return made;
  }

  update(dt) {
    if (!this.enabled || !this.graph) return;
    const step = clamp(dt, 0, 0.05);
    if (step <= 0) return;
    this.time += step;
    this._ensureCapeTrafficMix(step);

    const target = this.targetCount;
    this._spawnTimer -= step;
    if (this._spawnTimer <= 0) {
      this._spawnTimer = 0.22;
      if (this.cars.length < target) {
        const p = this._playerPos();
        // Keep the street the player is actually on populated. Spawning only
        // 85-240 m away empties the near lanes as soon as the seeded cars drive
        // off; this corridor spawner fills the next few blocks continuously, so
        // there is always traffic passing within a few metres.
        if (!this._spawnCorridor(p.x, p.z, 42, 165)) this._spawnCar(p.x, p.z, 70, 240, false);
      }
    }

    const px = this._playerPos().x;
    const pz = this._playerPos().z;

    for (let i = this.cars.length - 1; i >= 0; i--) {
      const car = this.cars[i];
      if (!car || car.claimed) {
        this.cars.splice(i, 1);
        continue;
      }
      try {
        this._drive(car, step);
      } catch (err) {
        if (!this._warned) {
          this._warned = true;
          console.warn('[traffic] car update failed, recycling', err);
        }
        this._disposeCar(car);
        continue;
      }
      const dx = car.x - px;
      const dz = car.z - pz;
      const d2 = dx * dx + dz * dz;
      // Distance culling: fifty cars at five draws each is the single biggest
      // draw-call cost in the frame. Beyond 145 m a car is a few pixels behind
      // haze and buildings, so its meshes are skipped entirely; past 70 m the
      // trim, glass and lamp meshes go too, leaving body and wheels.
      if (car.mesh) {
        car.mesh.visible = d2 < 118 * 118;
        if (!car.smallParts) {
          car.smallParts = [];
          car.mesh.traverse((o) => {
            if (o.isMesh && /light|detail/i.test(o.name)) car.smallParts.push(o);
          });
        }
        if (!car.wheelsMesh) {
          car.wheelsMesh = car.mesh.getObjectByName ? car.mesh.getObjectByName('wheels') : null;
        }
        const showDetail = d2 < 38 * 38;
        for (const o of car.smallParts) o.visible = showDetail;
        // Wheels are a second instanced draw per car; they vanish into the
        // road surface long before the car itself does.
        if (car.wheelsMesh) car.wheelsMesh.visible = d2 < 52 * 52;
      }
      // Never delete a car the player is deliberately blocking, and never pop
      // one out in front of the camera; distant deadlocks get recycled.
      const blockingPlayer = car.stuckReason === 'player' && d2 < 40 * 40;
      if (d2 > 250 * 250 || (car.stuck > 24 && d2 > 90 * 90) || (car.stuck > 50 && !blockingPlayer)) {
        this._disposeCar(car);
      }
    }
    this._updateDynamicColliders();
  }

  /**
   * Publish the traffic fleet to the shared vehicle world. Player physics
   * already solves against world.dynamicColliders, so a car on the cape is a
   * real collider with the same radius as a city cab, not a ghost that a
   * player can drive through on the climb.
   */
  _updateDynamicColliders() {
    const dyn = this.world?.dynamicColliders;
    if (!dyn) return;
    const pool = this._dynamicColliderPool;
    let n = 0;
    for (const car of this.cars) {
      if (!car || car.claimed) continue;
      const c = pool[n] || (pool[n] = { x: 0, z: 0, r: 1.2, vehicle: null });
      c.x = car.x;
      c.z = car.z;
      c.r = 1.2;
      c.vehicle = car.vehicle;
      dyn[n] = c;
      n++;
    }
    dyn.length = n;
    for (let i = n; i < pool.length; i++) pool[i].vehicle = null;
  }

  /* ------------------------------ internals ----------------------------- */

  _playerPos() {
    const p = this.player;
    if (!p) return this._tmp;
    if (p.position && typeof p.position.x === 'number') return p.position;
    if (p.mesh && p.mesh.position) return p.mesh.position;
    if (typeof p.x === 'number') return p;
    return this._tmp;
  }

  _viewHeading() {
    const p = this.player;
    if (!p) return null;
    if (p.camera && typeof p.camera.heading === 'number') return p.camera.heading;
    if (typeof p.heading === 'number') return p.heading;
    if (p.position && typeof p.rotationY === 'number') return p.rotationY;
    return null;
  }

  _pickType() {
    let r = Math.random();
    for (const t of this._types) {
      r -= t.weight;
      if (r <= 0) return t.type;
    }
    return 'sedan';
  }

  _spotFree(x, z, radius = 6) {
    const r2 = radius * radius;
    for (const other of this.cars) {
      if (other.claimed) continue;
      if ((other.x - x) ** 2 + (other.z - z) ** 2 < r2) return false;
    }
    return true;
  }

  /**
   * Build one traffic car on a lane station. Shared by random spawning and by
   * seedStreet() so both paths create identical, claimable vehicles.
   */
  _makeCar(lane, t, x, z, heading, type, color, speedFactor = 0.6) {
    if (!lane || this.cars.length >= this.maxCars) return null;
    let vehicle = null;
    try {
      vehicle = new Vehicle({
        type,
        x,
        z,
        heading,
        color,
        world: this.world,
        isPlayer: false,
        // Every car the player sees now uses the detailed body: interior,
        // chrome, high wheels and transparent glass. Fewer cars, same rough
        // draw budget as the old 43-car low-LOD stream.
        lod: 'high',
      });
    } catch (err) {
      if (!this._warned) {
        this._warned = true;
        console.warn('[traffic] Vehicle construction failed', err);
      }
      return null;
    }
    if (!vehicle || !vehicle.mesh) {
      try {
        vehicle?.dispose?.();
      } catch {
        /* ignore */
      }
      return null;
    }
    if (!vehicle.mesh.parent && this.scene) this.scene.add(vehicle.mesh);
    vehicle.mesh.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = false;
        o.receiveShadow = false;
      }
    });
    // A visible driver in the left seat. Without one the detailed cabin shows
    // empty leather through the glass and every car looks remote-controlled.
    // Seat height and station come from the same spec the cabin was built
    // from; a single bbox fraction put tall-vehicle drivers at headliner height.
    const spec = VEHICLE_SPECS[type] || VEHICLE_SPECS.sedan;
    const bodyTop = Math.max(...spec.body.map((p) => p[1]));
    const roofY = Math.max(...spec.cabin.map((p) => p[1]));
    const seatY = Math.min(bodyTop + 0.06, roofY - 0.28);
    const tall = TALL_SEAT[type];
    const headY = tall ? tall.y : Math.min(seatY + 0.32, roofY - 0.14);
    const seatZ = tall ? tall.z : spec.cabin[0][0] + 1.45;
    const driver = new THREE.Mesh(buildDriverGeometry(this._nextId % 4).clone(), DRIVER_MAT);
    driver.name = 'TrafficDriver';
    driver.position.set(-spec.width * 0.19, headY, seatZ);
    driver.castShadow = false;
    driver.receiveShadow = false;
    vehicle.mesh.add(driver);
    vehicle.driverMesh = driver;

    vehicle.trafficControlled = true;
    vehicle.kinematic = true;
    if (typeof vehicle.setKinematic === 'function') vehicle.setKinematic(true);

    const car = {
      id: this._nextId++,
      vehicle,
      mesh: vehicle.mesh,
      type,
      color,
      laneId: lane.id,
      t,
      ambientOrigin: 'ambient',
      spawnedAt: this.time,
      x,
      z,
      y: this.world?.groundHeightAt ? this.world.groundHeightAt(x, z) : 0,
      heading,
      speed: Math.max(0, lane.speedLimit * speedFactor),
      desired: lane.speedLimit,
      pace: 0.86 + Math.random() * 0.22,
      claimed: false,
      stuck: 0,
      claimedAt: 0,
      indicator: Math.random() < 0.5 ? 1 : -1,
    };
    car.claim = () => this.claimCar(car);
    this._syncMesh(car);
    this.cars.push(car);
    return car;
  }

  /**
   * Spawn on a lane in the player's corridor, at a useful distance.
   * Short 76 m lane segments make the old min/max station sampler reject most
   * attempts, which is why ambient traffic used to crawl out at a handful of
   * cars. This picks a real lane point and filters by radius instead.
   */
  _spawnCorridor(aroundX, aroundZ, minDist = 42, maxDist = 165) {
    if (!this.graph || this.cars.length >= this.maxCars) return null;
    const near = this._nearbyLanes(aroundX, aroundZ, 200);
    if (!near.length) return null;
    const view = this._viewHeading();
    const pool = near.slice(0, Math.min(36, near.length));
    for (let attempt = 0; attempt < 42; attempt++) {
      const entry = pool[Math.floor(Math.random() * pool.length)];
      const lane = entry.lane;
      if (!lane || lane.turn || (lane.length < 30 && !lane.cape)) continue;
      const t = 0.12 + Math.random() * 0.76;
      const x = lane.ax + (lane.bx - lane.ax) * t;
      const z = lane.az + (lane.bz - lane.az) * t;
      const d = Math.hypot(x - aroundX, z - aroundZ);
      if (d < minDist || d > maxDist) continue;
      // Never pop into view right in front of the camera; behind/side spawns at
      // 42 m are invisible because the city blocks them for a moment.
      if (view !== null && d < 95) {
        const rel = Math.atan2(x - aroundX, z - aroundZ);
        if (Math.abs(angleDelta(view, rel)) < 0.75) continue;
      }
      let blocked = false;
      for (const other of this.cars) {
        if (other.laneId === lane.id && Math.abs(other.t - t) < 0.1) {
          blocked = true;
          break;
        }
        if ((other.x - x) ** 2 + (other.z - z) ** 2 < 8 * 8) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      if (this.cars.reduce((n, c) => n + (c.laneId === lane.id ? 1 : 0), 0) >= 3) continue;
      const type = this._pickType();
      const color = type === 'taxi'
        ? TAXI_COLOR
        : CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)];
      return this._makeCar(lane, t, x, z, lane.heading, type, color, 0.82 + Math.random() * 0.14);
    }
    return null;
  }

  _spawnCar(aroundX, aroundZ, minDist = 80, maxDist = 240, ignoreCone = false) {
    if (!this.graph || this.cars.length >= this.maxCars) return null;
    const view = ignoreCone ? null : this._viewHeading();
    if (!ignoreCone) this._nearbyLanes(aroundX, aroundZ, 190);
    let chosen = null;
    for (let attempt = 0; attempt < 26; attempt++) {
      const station = this._sampleLaneStation(aroundX, aroundZ, minDist, maxDist);
      const lane = station.lane;
      if (!lane || lane.turn || (lane.length < 20 && !lane.cape)) continue;
      const t = station.t;
      const x = lane.ax + (lane.bx - lane.ax) * t;
      const z = lane.az + (lane.bz - lane.az) * t;
      const d = Math.hypot(x - aroundX, z - aroundZ);
      if (d < minDist || d > maxDist) continue;
      if (view !== null) {
        const toX = x - aroundX;
        const toZ = z - aroundZ;
        const rel = Math.atan2(toX, toZ);
        if (Math.abs(angleDelta(view, rel)) < 0.95 && d < 160) continue;
      }
      let blocked = false;
      for (const other of this.cars) {
        if (other.laneId === lane.id && Math.abs(other.t - t) < 0.12) {
          blocked = true;
          break;
        }
        if ((other.x - x) ** 2 + (other.z - z) ** 2 < 12 * 12) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      chosen = { lane, t, x, z };
      break;
    }
    if (!chosen) return null;

    const type = this._pickType();
    const color = type === 'taxi' ? TAXI_COLOR : CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)];
    return this._makeCar(chosen.lane, chosen.t, chosen.x, chosen.z, chosen.lane.heading, type, color, 0.6);
  }

  _disposeCar(car) {
    if (!car) return;
    const i = this.cars.indexOf(car);
    if (i >= 0) this.cars.splice(i, 1);
    if (car.claimed) return;
    const mesh = car.vehicle && car.vehicle.mesh;
    if (mesh) {
      mesh.parent?.remove(mesh);
      try {
        car.vehicle.dispose?.();
      } catch {
        /* ignore */
      }
    }
  }

  _syncMesh(car, dt = 0) {
    const v = car.vehicle;
    if (!v || !v.mesh) return;
    if (v.position) v.position.set(car.x, car.y, car.z);
    v.heading = car.heading;
    v.speed = car.speed;
    v.speedKph = Math.abs(car.speed) * 3.6;
    // The AI owns the transform, so write it to the mesh *before* the vehicle
    // update. The kinematic branch only derives wheel spin from mesh movement;
    // it never copies position itself. Omitting this left every traffic car
    // visually parked at its spawn point while its logic drove away.
    v.mesh.position.set(car.x, car.y, car.z);
    v.mesh.rotation.y = car.heading;
    // Traffic is kinematic, so its update returns before the player vehicle's
    // slope visual would run. Align the body here, or every car climbs with
    // flat suspension and its uphill wheels hang in the air.
    if (typeof v.alignToGround === 'function') v.alignToGround(dt || 1 / 60);
    if (dt > 0 && v.kinematic && typeof v.update === 'function') v.update(dt);
  }

  _drive(car, dt) {
    const lane = this.graph.lanes[car.laneId];
    if (!lane || lane.length < 1) {
      this._disposeCar(car);
      return;
    }

    // Advance along the lane; at the intersection, hand over to the successor.
    // The car's world position is authoritative, so switching lanes never
    // teleports it: the next steering target simply moves to the new lane.
    car.t += (car.speed * dt) / lane.length;
    if (car.t >= 1) {
      const nextId = lane.next && lane.next.length ? lane.next[0] : null;
      const next = nextId != null ? this.graph.lanes[nextId] : null;
      if (next && next.length > 2) {
        car.laneId = next.id;
        car.t = 0.02;
        car.laneChangedAt = this.time;
        car.speed *= 0.94;
      } else {
        car.t = 0;
      }
    }
    car.t = clamp(car.t, 0, 1);

    const l = this.graph.lanes[car.laneId] || lane;
    const ax = l.ax;
    const az = l.az;
    const bx = l.bx;
    const bz = l.bz;
    const lookahead = clamp(5 + car.speed * 0.55, 5, 18) / l.length;
    const lookT = clamp(car.t + lookahead, 0, 1);
    const tx = ax + (bx - ax) * lookT;
    const tz = az + (bz - az) * lookT;

    // ----- speed targets -----
    let target = l.speedLimit * car.pace;
    car.stuckReason = null;

    // red lights
    const remaining = (1 - car.t) * l.length;
    const nextId = l.next && l.next.length ? l.next[0] : null;
    const nextLane = nextId != null ? this.graph.lanes[nextId] : null;
    if (remaining < 26 && remaining > 4 && l.toNode != null && this.graph.signal) {
      const sig = this.graph.signal(l.toNode, l.axis, this.time);
      if (sig !== 'green') {
        const stop = Math.max(0, remaining - 5);
        target = Math.min(target, stop * (sig === 'amber' ? 0.8 : 0.55));
        if (remaining < 7) target = 0;
        car.stuckReason = 'signal';
      }
    }

    // Do not enter a box junction unless the far lane has room. Without this a
    // green light can empty a queue straight into a stopped cross-street and
    // lock the whole grid.
    if (nextLane && remaining < 24 && remaining > 3) {
      let blocked = false;
      for (const other of this.cars) {
        if (other === car || other.claimed || other.laneId !== nextId) continue;
        const fromStart = other.t * nextLane.length;
        if (fromStart < 13 && other.speed < 4.5) {
          blocked = true;
          break;
        }
      }
      if (blocked) {
        target = Math.min(target, Math.max(0, (remaining - 6) * 0.6));
        if (remaining < 9) target = 0;
        car.stuckReason = 'box';
      }
    }

    // Car following is lane-aware. The old radius test treated a car in the
    // next lane over as a blocker because lanes are only 3.5 m apart, which is
    // how twenty cars ended up frozen beside the player. A car only blocks us
    // if it is in our lane, or in the lane we are about to enter.
    const fwdX = Math.sin(car.heading);
    const fwdZ = Math.cos(car.heading);
    let gapAhead = Infinity;
    let hardGap = Infinity;
    const enteringNext = !!nextLane && remaining < 20;
    for (const other of this.cars) {
      if (other === car || other.claimed) continue;
      const sameLane = other.laneId === l.id;
      const inNext = enteringNext && other.laneId === nextId;
      if (!sameLane && !inNext) continue;
      const dx = other.x - car.x;
      const dz = other.z - car.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > 34 * 34) continue;
      const ahead = dx * fwdX + dz * fwdZ;
      if (ahead <= 0 || ahead > 32) continue;
      const lateral = Math.abs(dx * fwdZ - dz * fwdX);
      if (lateral > (sameLane ? 2.4 : 3.1)) continue;
      gapAhead = Math.min(gapAhead, ahead);
      if (sameLane && ahead > -0.6) hardGap = Math.min(hardGap, Math.sqrt(d2));
    }
    if (gapAhead < 32) {
      const speedCap = Math.max(0, (gapAhead - 7.2) * 0.75);
      target = Math.min(target, speedCap);
      car.stuckReason = car.stuckReason || 'traffic';
    }
    // A soft cap still lets a car nose into the car ahead when the lane bends
    // or hands over at a switchback. Below one car length, stop completely.
    if (hardGap < 5.5) {
      target = 0;
      car.stuckReason = 'traffic';
    }

    // brake for the player, on foot or in a vehicle
    const p = this._playerPos();
    const dxp = p.x - car.x;
    const dzp = p.z - car.z;
    const d2p = dxp * dxp + dzp * dzp;
    if (d2p < 20 * 20) {
      const aheadP = dxp * fwdX + dzp * fwdZ;
      const lateralP = Math.abs(dxp * fwdZ - dzp * fwdX);
      if (aheadP > 0 && aheadP < 20 && lateralP < 4.2) {
        const cap = Math.max(0, (aheadP - 5.5) * 0.7);
        target = Math.min(target, cap);
        if (aheadP < 7) target = 0;
        car.stuckReason = 'player';
      }
    }

    // Waiting at a red light is legitimate and must never count as a deadlock.
    // For traffic/box queues the timer only recycles cars far from the player,
    // so a busy avenue never visibly empties itself.
    if (car.speed < 0.35 && target < 0.35 && car.stuckReason !== 'signal') car.stuck += dt;
    else car.stuck = Math.max(0, car.stuck - dt * 2);

    const accel = target > car.speed ? 5.2 : 11.5;
    car.speed = moveToward(car.speed, target, accel * dt);
    if (car.speed < 0) car.speed = 0;

    // ----- steering -----
    const desiredHeading = Math.atan2(tx - car.x, tz - car.z);
    const rate = car.speed > 7 ? 2.1 : 4.0;
    car.heading = dampAngle(car.heading, desiredHeading, rate, dt);

    car.x += Math.sin(car.heading) * car.speed * dt;
    car.z += Math.cos(car.heading) * car.speed * dt;

    // keep on the asphalt: a gentle pull to the lane centre, never a teleport
    if (this.graph.isRoad && !this.graph.isRoad(car.x, car.z)) {
      const cx = ax + (bx - ax) * car.t;
      const cz = az + (bz - az) * car.t;
      const k = Math.min(1, dt * 4);
      car.x += (cx - car.x) * k;
      car.z += (cz - car.z) * k;
    }

    car.y = this.world.groundHeightAt ? this.world.groundHeightAt(car.x, car.z) : 0;
    this._syncMesh(car, dt);
  }
}

/* ----------------------------- pedestrians ------------------------------- */

const PED_LOOP_BY_DISTRICT = {
  beach: 1.0,
  downtown: 1.0,
  midtown: 0.85,
  uptown: 0.7,
  park: 0.55,
  marina: 0.45,
  suburb: 0.4,
  industrial: 0.22,
  // The cape and island are destinations, not through-routes: fewer walkers
  // than the beach, but enough to make the new land feel inhabited.
  cape: 1.0,
  island: 0.9,
};

export class PedSystem {
  constructor({ scene, graph, city, player, maxPeds = PED_COUNT_MAX, traffic = null, world = null }) {
    this.scene = scene || null;
    this.graph = graph;
    this.city = city || null;
    this.world = world;
    this.player = player || null;
    this._beachLoops = (graph?.sidewalkLoops || []).filter((l) => l.district === 'beach');
    this.maxPeds = Math.max(4, maxPeds | 0);
    this.density = 1;
    this.peds = [];
    this.traffic = traffic;
    this.time = 0;
    this._spawnTimer = 0;
    this._nextId = 1;
    this._warned = false;
    this._tmp = { x: 0, z: 0 };
    this._loopCache = null;
    this._shadow = null;
    this._shadowDummy = new THREE.Object3D();
    this._capeSeeded = false;
    // Mark the tiny switchback pocket once. Generic ambient spawning must not
    // turn it into a pile; the cape seed owns exactly one resident there.
    this._pocketLoop = (graph?.sidewalkLoops || []).find((loop) =>
      loop.points?.some((point) => Math.hypot(point.x - CAPE_POCKET.x, point.z - CAPE_POCKET.z) < 4),
    ) || null;
    if (this._pocketLoop) this._pocketLoop.pocketReserved = true;
  }

  /** One instanced draw for every pedestrian's contact shadow. */
  _ensurePedShadows() {
    if (this._shadow || !this.scene) return;
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.InstancedMesh(geo, getBlobShadowMaterial(), 240);
    mesh.name = 'PedShadows';
    mesh.frustumCulled = false;
    mesh.renderOrder = 2;
    mesh.count = 0;
    this.scene.add(mesh);
    this._shadow = mesh;
  }

  _updatePedShadows(p) {
    this._ensurePedShadows();
    const mesh = this._shadow;
    if (!mesh) return;
    const d = this._shadowDummy;
    let n = 0;
    for (const ped of this.peds) {
      if (!ped || !ped.mesh) continue;
      const dx = ped.x - p.x;
      const dz = ped.z - p.z;
      if (dx * dx + dz * dz > 95 * 95) continue;
      if (n >= mesh.instanceMatrix.count) break;
      const s = ped.sit ? 0.95 : 0.82;
      d.position.set(ped.x, ped.y + 0.035, ped.z);
      d.rotation.set(0, ped.heading, 0);
      d.scale.set(s, 1, s);
      d.updateMatrix();
      mesh.setMatrixAt(n++, d.matrix);
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  }

  get targetCount() {
    return Math.round(this.maxPeds * clamp(this.density, 0, 2));
  }

  setTraffic(traffic) {
    this.traffic = traffic || null;
  }

  setDensity(n) {
    this.density = clamp(Number(n) || 0, 0, 2);
    while (this.peds.length > this.targetCount) {
      const ped = this.peds[this.peds.length - 1];
      this._disposePed(ped);
    }
  }

  /**
   * Give the cape a resident crowd when the player reaches it. The normal
   * ambient spawner is centred on the player and capped for the city; by the
   * time a player climbs the headland it can be full of Oceanfront walkers.
   * The ped system owns both the count and the one-shot refill, so callers
   * only report that the cape is active; they never inspect ped bookkeeping.
   */
  syncCapeLife() {
    // Activation geometry belongs beside the cape descriptor, not in main.js.
    // In a car the player's transform stays at the door; the chassis is what
    // actually crosses the cape activation gate, so seed around that instead.
    const pos = this.player?.vehicle?.position || this.player?.position;
    if (!pos || !isCapeActive(pos.x, pos.z)) return 0;
    let capeCrowd = 0;
    for (const ped of this.peds) {
      if (ped.alive && ped.loop && (ped.loop.district === 'cape' || ped.loop.district === 'island')) capeCrowd++;
    }
    if (capeCrowd === 0) this._capeSeeded = false;
    if (this._capeSeeded) {
      // Recheck the live crowd every frame. A resident that drifts into a
      // villa collider must fail the cape contract instead of silently
      // surviving on a non-walkable shoulder.
      this.assertSeededWalkable();
      return 0;
    }
    const made = this.seedCape();
    if (made) this.assertSeededWalkable();
    return made;
  }

  /** Runtime proof for seeded residents: walkable and standing on their ground. */
  assertSeededWalkable() {
    const capePeds = this.peds.filter((p) => p.alive && (p.loop?.district === 'cape' || p.loop?.district === 'island'));
    const bad = capePeds.filter((p) => {
      if (!this.city?.isWalkable || !this.city?.groundHeightAt) return true;
      if (!this.city.isWalkable(p.x, p.z, 0.35)) return true;
      return Math.abs(p.y - this.city.groundHeightAt(p.x, p.z)) > 0.15;
    });
    const result = { ok: bad.length === 0, count: capePeds.length, nonWalkable: bad.length };
    if (typeof window !== 'undefined' && window.__CAPE_CONTRACT__) {
      window.__CAPE_CONTRACT__.seededWalk = result;
    }
    if (!result.ok) throw new Error(`cape seeded pedestrian contract failed (${bad.length}/${capePeds.length})`);
    return result;
  }

  seedCape() {
    if (this._capeSeeded) return 0;
    const loops = (this.graph?.sidewalkLoops || []).filter(
      (l) => l && (l.district === 'cape' || l.district === 'island') && l.points?.length >= 4,
    );
    if (!loops.length) return 0;
    this._capeSeeded = true;
    // Only use pads within 220 m of the player: the ped system disposes of
    // anyone beyond 175 m, so seeding the far island from the lookout would
    // create and immediately delete them.
    const focus = this.player?.vehicle?.position || this.player?.position;
    const px = focus?.x ?? 790;
    const pz = focus?.z ?? -1085;
    const nearest = (l) => Math.min(...l.points.map((p) => Math.hypot(p.x - px, p.z - pz)));
    loops.sort((a, b) => nearest(a) - nearest(b));
    const local = loops.filter((l) => nearest(l) < 220);
    const pocket = this._pocketLoop;
    // Keep the tiny switchback pocket legible. The general cape seeding covers
    // the long lookout pads; the pocket gets one resident rather than a pile of
    // overlapping walkers at the same four corners.
    const pool = (local.length ? local : loops).filter((l) => l !== pocket);
    let made = 0;
    for (let i = 0; i < 8 && pool.length; i++) {
      const loop = pool[i % pool.length];
      const pts = loop.points;
      const edge = i % 4;
      const a = pts[edge];
      const b = pts[(edge + 1) % 4];
      const t = 0.18 + ((i * 0.23) % 0.64);
      const x = a.x + (b.x - a.x) * t;
      const z = a.z + (b.z - a.z) * t;
      // Never seed a resident on a non-walkable shoulder. The release check
      // also records every seeded ped's city.isWalkable result; this guard keeps
      // the runtime honest if a future pad edit moves a loop off the terrain.
      if (this.city?.isWalkable && !this.city.isWalkable(x, z, 0.35)) continue;
      const jog = i === 6;
      const mesh = createPedMesh(this._nextId * 7919 + Math.floor(Math.random() * 1000), { jog });
      if (this.scene) this.scene.add(mesh);
      this._registerPed(mesh, {
        x,
        z,
        heading: Math.atan2(b.x - a.x, b.z - a.z),
        loop,
        seg: edge,
        dir: i % 3 === 0 ? -1 : 1,
        state: 'walk',
        targetSpeed: jog ? 2.8 : 0.75 + Math.random() * 0.4,
        runSpeed: jog ? 2.8 : null,
        jog,
        side: (Math.random() - 0.5) * 1.6,
      });
      made++;
    }
    // The open-switchback pocket is deliberate cape content, and it is the one
    // pad that remains in front of a normal chase camera as the player passes
    // the shot. Keep one resident there so the pocket reads as a person, not a
    // pile of overlapping walkers.
    if (pocket?.points?.length >= 4) {
      const a = pocket.points[0];
      const b = pocket.points[3];
      const x = a.x + (b.x - a.x) * 0.5;
      const z = a.z + (b.z - a.z) * 0.35;
      if (!this.city?.isWalkable || this.city.isWalkable(x, z, 0.35)) {
        // Variant 5 wears a coral shirt, which stays legible against the
        // shaded cliff face while the one pocket resident stands on the shoulder.
        const mesh = createPedMesh(5, { jog: false });
        if (this.scene) this.scene.add(mesh);
        this._registerPed(mesh, {
          x,
          z,
          heading: Math.PI / 2,
          loop: pocket,
          seg: 0,
          dir: 1,
          state: 'idle',
          targetSpeed: 0.55,
          side: 0,
        });
        made++;
      }
    }
    return made;
  }

  spawnAround(x, z, count = 10, minDist = 22) {
    let made = 0;
    for (let i = 0; i < count; i++) {
      if (this.peds.length >= this.maxPeds) break;
      if (this._spawnPed(x, z, minDist, 150, true)) made++;
    }
    return made;
  }

  /**
   * Populate the exact area the player is looking at: sidewalk walkers on the
   * nearest loops plus a beach crowd on the sand. Deterministic placement, no
   * city-wide sampling, so the opening shot is never empty.
   */
  seedCrowd(centerX, centerZ, { sidewalk = 10, beach = 8, radius = 55, sandX = null } = {}) {
    if (!this.graph) return 0;
    let made = 0;
    const nearby = this._rankedLoops(centerX, centerZ, radius + 70);
    const pool = nearby.slice(0, 3).map((e) => e.loop);
    // Reserve part of the sidewalk budget for standing conversation clusters:
    // GTA crowds read as groups of 2-4 people, not a stream of solo walkers.
    const talkBudget = Math.min(9, Math.max(0, sidewalk | 0));
    const wantWalk = Math.max(0, (sidewalk | 0) - talkBudget);

    for (let i = 0; i < wantWalk && pool.length; i++) {
      const jog = i % 6 === 1;
      const loop = pool[i % pool.length];
      let placed = null;
      for (let attempt = 0; attempt < 8; attempt++) {
        const edge = (i * 3 + attempt + Math.floor(i / pool.length)) % 4;
        const dir = (i + attempt) % 2 === 0 ? 1 : -1;
        const t = 0.12 + ((i * 0.37 + attempt * 0.29) % 0.72);
        const pts = loop.points;
        const a = pts[dir > 0 ? edge : (edge + 1) % 4];
        const b = pts[dir > 0 ? (edge + 1) % 4 : edge];
        const x = a.x + (b.x - a.x) * t;
        const z = a.z + (b.z - a.z) * t;
        const d = Math.hypot(x - centerX, z - centerZ);
        if (d < 5 || d > Math.min(radius, 42)) continue;
        let crowded = false;
        for (const other of this.peds) {
          if ((other.x - x) ** 2 + (other.z - z) ** 2 < 1.8 * 1.8) {
            crowded = true;
            break;
          }
        }
        if (crowded) continue;
        placed = { x, z, edge, dir, heading: Math.atan2(b.x - a.x, b.z - a.z) };
        break;
      }
      if (!placed) continue;
      if (this.peds.length >= this.maxPeds) break;
      const mesh = createPedMesh(this._nextId * 7919 + Math.floor(Math.random() * 1000), { jog });
      if (this.scene) this.scene.add(mesh);
      this._registerPed(mesh, {
        x: placed.x,
        z: placed.z,
        heading: placed.heading,
        loop,
        seg: placed.edge,
        dir: placed.dir,
        state: 'walk',
        targetSpeed: jog ? 3.0 : 0.9 + Math.random() * 0.5,
        runSpeed: jog ? 3.0 : null,
        jog,
        side: (Math.random() - 0.5) * 2.2,
      });
      made++;
    }

    // Standing conversation clusters on the boardwalk. Three people face a
    // shared point, shift weight and gesture; at gameplay distance this reads
    // as a real social group instead of three mannequins sharing a spawn.
    const talkGroups = Math.floor(talkBudget / 3);
    for (let g = 0; g < talkGroups; g++) {
      const cx = CITY.maxX + 8.5 + (g % 2) * 1.4;
      const cz = centerZ - 26 + g * 26;
      for (let k = 0; k < 3; k++) {
        if (this.peds.length >= this.maxPeds) break;
        const a = (k / 3) * TAU + g * 0.7;
        const x = cx + Math.cos(a) * 1.15;
        const z = cz + Math.sin(a) * 1.15;
        const mesh = createPedMesh(this._nextId * 7919 + Math.floor(Math.random() * 1000));
        if (this.scene) this.scene.add(mesh);
        this._registerPed(mesh, {
          x,
          z,
          heading: Math.atan2(cx - x, cz - z),
          loop: null,
          state: 'idle',
          targetSpeed: 0,
          talk: true,
        });
        made++;
      }
    }

    // Surfers and joggers walking the sand: a beach needs people in motion,
    // not only towels. They use a private dune loop so they never wander into
    // the surf or the promenade crowd.
    // A wide trapezoiod, not a 7 m corridor: walkers cross the beach in depth
    // and along it, so they never line up at one distance from the water.
    const sandLoop = {
      district: 'beach',
      points: [
        { x: CITY.beachX - 25, z: centerZ - 44 },
        { x: CITY.beachX - 5, z: centerZ - 36 },
        { x: CITY.beachX - 5, z: centerZ + 42 },
        { x: CITY.beachX - 25, z: centerZ + 44 },
      ],
    };
    const walkers = Math.min(8, Math.max(0, Math.floor(beach * 0.34)));
    for (let i = 0; i < walkers; i++) {
      if (this.peds.length >= this.maxPeds) break;
      const edge = i % 4;
      const a = sandLoop.points[edge];
      const b = sandLoop.points[(edge + 1) % 4];
      const t = 0.15 + ((i * 0.29) % 0.7);
      const x = a.x + (b.x - a.x) * t;
      const z = a.z + (b.z - a.z) * t;
      const surfer = i % 2 === 0;
      const run = i % 3 === 0;
      const mesh = createPedMesh(this._nextId * 7919 + Math.floor(Math.random() * 1000), {
        beach: !surfer,
        surfer,
        jog: run,
      });
      if (this.scene) this.scene.add(mesh);
      this._registerPed(mesh, {
        x,
        z,
        heading: Math.atan2(b.x - a.x, b.z - a.z),
        loop: sandLoop,
        seg: edge,
        dir: i % 2 === 0 ? 1 : -1,
        state: 'walk',
        targetSpeed: run ? 2.7 : 1.15,
        runSpeed: run ? 2.7 : null,
        jog: run,
        beach: true,
        surfer,
        side: ((i % 3) - 1) * 1.4,
      });
      made++;
    }

    // A small beach party around a speaker on the sand: four people dancing,
    // visible from the spawn and a strong contrast with the sunbathers.
    if ((beach | 0) > 0) {
      // A fixed beach landmark: the speaker in addBeachLandmark uses the same
      // world position, so a save made elsewhere cannot split the dancers from it.
      const partyX = CITY.maxX + 8;
      const partyZ = -50;
      for (let i = 0; i < 6; i++) {
        if (this.peds.length >= this.maxPeds) break;
        const a = (i / 6) * TAU;
        const x = partyX + Math.cos(a) * 1.2;
        const z = partyZ + Math.sin(a) * 1.2;
        const mesh = createPedMesh(this._nextId * 7919 + Math.floor(Math.random() * 1000), { beach: true });
        if (this.scene) this.scene.add(mesh);
        this._registerPed(mesh, {
          x,
          z,
          heading: Math.atan2(partyX - x, partyZ - z),
          loop: null,
          state: 'idle',
          targetSpeed: 0,
          beach: true,
          dance: true,
        });
        made++;
      }
    }

    // Beach crowd: small groups facing the water, a third of them sitting on
    // the sand. They idle in place (loop === null) and still react to gunfire.
    const groups = Math.ceil(Math.max(0, (beach | 0) - 6) / 3);
    for (let g = 0; g < groups; g++) {
      if (this.peds.length >= this.maxPeds) break;
      // Spread groups from the boardwalk to the wet sand instead of lining
      // everyone up at the water like an audience.
      const baseX = CITY.maxX + 10 + ((g * 5.7) % 20);
      const baseZ = centerZ - 40 + ((g * 11.3) % 80);
      for (let k = 0; k < 3; k++) {
        if (this.peds.length >= this.maxPeds) break;
        const x = clamp(baseX + (k === 0 ? 0 : k === 1 ? 1.6 : -1.1), CITY.maxX + 3, CITY.beachX - 4);
        const z = baseZ + (k === 0 ? -0.9 : k === 1 ? 0.9 : 1.7);
        // Most beach groups are lying on towels; a standing row of clones is
        // the fastest way to make a crowd look fake.
        const sit = (g + k) % 3 !== 1;
        const mesh = createPedMesh(this._nextId * 7919 + Math.floor(Math.random() * 1000), { beach: true });
        if (this.scene) this.scene.add(mesh);
        this._registerPed(mesh, {
          x,
          z,
          // Mostly face the sea, but with enough turn and offset that the beach
          // never reads as a row of mannequins looking at the water.
          heading: Math.PI / 2 + (k === 0 ? 0.22 : -0.18) + (((g * 7 + k * 5) % 9) - 4) * 0.14,
          loop: null,
          state: 'idle',
          targetSpeed: 0,
          beach: true,
          sit,
        });
        made++;
      }
    }
    return made;
  }

  /** QA: how many live pedestrians are within `radius` of a point. */
  countNear(x, z, radius = 45) {
    const r2 = radius * radius;
    let n = 0;
    for (const ped of this.peds) {
      if (!ped.alive) continue;
      if ((ped.x - x) ** 2 + (ped.z - z) ** 2 <= r2) n++;
    }
    return n;
  }

  clear() {
    for (let i = this.peds.length - 1; i >= 0; i--) this._disposePed(this.peds[i]);
    this.peds.length = 0;
  }

  nearest(x, z, maxDist = 40) {
    let best = null;
    let bestD = maxDist * maxDist;
    for (const ped of this.peds) {
      if (!ped.alive) continue;
      const dx = ped.x - x;
      const dz = ped.z - z;
      const d = dx * dx + dz * dz;
      if (d < bestD) {
        bestD = d;
        best = ped;
      }
    }
    return best;
  }

  /** Fast capsule-ish hitscan against pedestrians. */
  raycast(ox, oy, oz, dx, dy, dz, maxDist = 60) {
    let best = null;
    let bestT = maxDist;
    const len = Math.hypot(dx, dy, dz) || 1;
    const nx = dx / len;
    const ny = dy / len;
    const nz = dz / len;
    for (const ped of this.peds) {
      if (!ped.alive) continue;
      const cx = ped.x - ox;
      const cy = ped.y + 0.95 - oy;
      const cz = ped.z - oz;
      const t = cx * nx + cy * ny + cz * nz;
      if (t < 0.5 || t > bestT) continue;
      const px = cx - nx * t;
      const py = cy - ny * t;
      const pz = cz - nz * t;
      if (px * px + py * py + pz * pz > 0.32 * 0.32) continue;
      bestT = t;
      best = {
        ped,
        distance: t,
        headshot: oy + ny * t > ped.y + 1.45,
        point: { x: ox + nx * t, y: oy + ny * t, z: oz + nz * t },
      };
    }
    return best;
  }

  /** Area damage, used by explosions and drive-bys. */
  damageAt(x, z, radius, damage, dir = null, ignorePed = null) {
    let hits = 0;
    for (const ped of this.peds) {
      if (!ped.alive || ped === ignorePed) continue;
      const dx = ped.x - x;
      const dz = ped.z - z;
      const d = Math.hypot(dx, dz);
      if (d > radius) continue;
      const falloff = 1 - d / radius;
      const push = dir || { x: dx / (d || 1), z: dz / (d || 1) };
      this._hitPed(ped, damage * (0.45 + falloff * 0.55), push);
      hits++;
    }
    return hits;
  }

  alertGunshot(x, z, radius = 45) {
    let n = 0;
    for (const ped of this.peds) {
      if (!ped.alive) continue;
      const d = Math.hypot(ped.x - x, ped.z - z);
      if (d > radius) continue;
      // A third of the crowd films instead of running; the rest scatter.
      if (Math.random() < 0.34) this._filmPed(ped, x, z);
      else ped.flee(x, z, 5 + Math.random() * 4);
      n++;
    }
    return n;
  }

  /** Public: bystanders stop and film a carjack, arrest or crash. */
  filmAt(x, z, radius = 30, chance = 0.55) {
    let n = 0;
    for (const ped of this.peds) {
      if (!ped.alive || ped.state === 'flee' || ped.state === 'dead' || ped.filmT > 0) continue;
      if ((ped.x - x) ** 2 + (ped.z - z) ** 2 > radius * radius) continue;
      if (Math.random() > chance) continue;
      this._filmPed(ped, x, z);
      n++;
    }
    return n;
  }

  /** Public: a short panic wave around an incident. */
  panicAt(x, z, radius = 25, chance = 0.6) {
    let n = 0;
    for (const ped of this.peds) {
      if (!ped.alive || ped.state === 'dead' || ped.state === 'flee' || ped.filmT > 0) continue;
      if ((ped.x - x) ** 2 + (ped.z - z) ** 2 > radius * radius) continue;
      if (Math.random() > chance) continue;
      ped.flee(x, z, 4 + Math.random() * 3);
      n++;
    }
    return n;
  }

  /** The driver bails out when the player takes a moving car. */
  ejectDriver(car, vehicle = null) {
    if (!car) return null;
    const side = car.heading + Math.PI / 2;
    let x = car.x + Math.sin(side) * 2.1;
    let z = car.z + Math.cos(side) * 2.1;
    if (!this._walkable(x, z)) {
      x = car.x - Math.sin(side) * 2.1;
      z = car.z - Math.cos(side) * 2.1;
    }
    // The caller owns the witness reaction: it gets the real count and can
    // decide whether the police are called. Duplicating it here made filmAt
    // skip the first batch of filmers and undercount the wanted roll.
    return this.spawnFleeing(x, z, car.heading + Math.PI, car.x, car.z);
  }

  /** Spawn one panicked pedestrian even when the crowd budget is full. */
  spawnFleeing(x, z, heading = 0, threatX = x - 5, threatZ = z) {
    if (this.peds.length >= this.maxPeds) {
      // Always make room: a carjacking must never silently lose its driver
      // just because the player is deep inside the seeded crowd.
      let far = null;
      let farD = -1;
      for (const p of this.peds) {
        if (!p.alive || p.state === 'dead') continue;
        const d = (p.x - x) ** 2 + (p.z - z) ** 2;
        if (d > farD) {
          farD = d;
          far = p;
        }
      }
      if (far) this._disposePed(far);
    }
    const mesh = createPedMesh(this._nextId * 7919 + Math.floor(Math.random() * 1000));
    if (this.scene) this.scene.add(mesh);
    const ped = this._registerPed(mesh, {
      x,
      z,
      heading,
      loop: null,
      state: 'flee',
      targetSpeed: 5.2,
      beach: x > CITY.maxX + 2,
    });
    ped.threatX = threatX;
    ped.threatZ = threatZ;
    ped.panicT = 7 + Math.random() * 3;
    ped.speed = 3.2;
    return ped;
  }

  _filmPed(ped, x, z) {
    ped.filmT = 4 + Math.random() * 4;
    ped.filmX = x;
    ped.filmZ = z;
    ped.speed = 0;
    ped.state = 'idle';
    ped.loop = null;
    // The phone pose is the strongest read: stop dancing or talking over it.
    ped.dance = false;
    ped.talk = false;
    if (!ped.anchor) ped.anchor = { x: ped.x, z: ped.z };
  }

  alertExplosion(x, z, radius = 80) {
    for (const ped of this.peds) {
      if (!ped.alive) continue;
      const d = Math.hypot(ped.x - x, ped.z - z);
      if (d > radius) continue;
      ped.flee(x, z, 7 + Math.random() * 4);
    }
  }

  alertVehicle(x, z, radius = 3.5) {
    for (const ped of this.peds) {
      if (!ped.alive || ped.state === 'flee') continue;
      if ((ped.x - x) ** 2 + (ped.z - z) ** 2 < radius * radius) ped.flee(x, z, 3);
    }
  }

  update(dt) {
    if (!this.graph) return;
    const step = clamp(dt, 0, 0.05);
    if (step <= 0) return;
    this.time += step;
    const p = this._playerPos();
    const view = this._viewHeading();

    this._spawnTimer -= step;
    if (this._spawnTimer <= 0) {
      this._spawnTimer = 0.42;
      if (this.peds.length < this.targetCount) {
        this._spawnPed(p.x, p.z, 28, 130, false);
      }
    }

    for (let i = this.peds.length - 1; i >= 0; i--) {
      const ped = this.peds[i];
      if (!ped) continue;
      try {
        this._updatePed(ped, step, p, view);
      } catch (err) {
        if (!this._warned) {
          this._warned = true;
          console.warn('[peds] ped update failed, respawning', err);
        }
        this._respawnPed(ped, p.x, p.z);
        continue;
      }
      const dx = ped.x - p.x;
      const dz = ped.z - p.z;
      const d2 = dx * dx + dz * dz;
      // A pedestrian is a single skinned draw: hide the crowd past 95 m, where
      // the haze and the street already swallow the silhouette.
      if (ped.mesh) ped.mesh.visible = d2 < 95 * 95;
      if (d2 > 175 * 175) this._disposePed(ped);
    }

    this._checkCarHits();
    this._updatePedShadows(p);
  }

  /* ------------------------------ internals ----------------------------- */

  _playerPos() {
    const p = this.player;
    if (!p) return this._tmp;
    if (p.position && typeof p.position.x === 'number') return p.position;
    if (p.mesh && p.mesh.position) return p.mesh.position;
    if (typeof p.x === 'number') return p;
    return this._tmp;
  }

  _viewHeading() {
    const p = this.player;
    if (!p) return null;
    if (p.camera && typeof p.camera.heading === 'number') return p.camera.heading;
    if (typeof p.heading === 'number') return p.heading;
    return null;
  }

  /** Sidewalk loops whose nearest edge passes close to a point, nearest first. */
  _rankedLoops(x, z, radius = 150) {
    const out = [];
    for (const loop of this.graph.sidewalkLoops || []) {
      if (!loop || !loop.points || loop.points.length < 4) continue;
      let best = Infinity;
      for (let i = 0; i < loop.points.length; i++) {
        const a = loop.points[i];
        const b = loop.points[(i + 1) % loop.points.length];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const len2 = dx * dx + dz * dz || 1;
        const t = clamp(((x - a.x) * dx + (z - a.z) * dz) / len2, 0, 1);
        const d = Math.hypot(a.x + dx * t - x, a.z + dz * t - z);
        if (d < best) best = d;
      }
      if (best <= radius) out.push({ loop, d: best });
    }
    out.sort((a, b) => a.d - b.d);
    return out;
  }

  /** Ambient walkers should stay in the player's district, not the whole map. */
  _pedLoopPool(x, z) {
    const cache = this._loopCache;
    if (cache && this.time - cache.t < 6 && Math.hypot(cache.x - x, cache.z - z) < 45) {
      return cache.pool;
    }
    const ranked = this._rankedLoops(x, z, 210).slice(0, 12);
    const rankedPool = ranked.map((e) => e.loop).filter((loop) => !loop.pocketReserved);
    const fallbackPool = (this.graph.sidewalkLoops || []).filter((loop) => !loop.pocketReserved);
    const pool = rankedPool.length ? rankedPool : fallbackPool;
    this._loopCache = { x, z, t: this.time, pool };
    return pool;
  }

  /** Build the ped record + interaction helpers in one place. */
  _registerPed(mesh, pose = {}) {
    const {
      x = 0,
      z = 0,
      y = null,
      heading = 0,
      loop = null,
      seg = 0,
      dir = 1,
      state = 'walk',
      targetSpeed = 1,
      beach = false,
      sit = false,
      side = 0,
      phoneT = 0,
      jog = false,
      runSpeed = null,
      talk = false,
      dance = false,
    } = pose;
    const ped = {
      id: this._nextId++,
      mesh,
      bones: mesh.userData.bones || null,
      loop,
      seg,
      dir,
      x,
      z,
      y: y == null ? this._ground(x, z) : y,
      heading,
      speed: 0,
      targetSpeed,
      phase: Math.random() * TAU,
      bobPhase: Math.random() * TAU,
      state,
      timer: 0,
      panicT: 0,
      phoneT,
      side,
      health: 100,
      alive: true,
      deadT: 0,
      lookYaw: 0,
      lookPitch: 0,
      threatX: 0,
      threatZ: 0,
      variant: Math.floor(Math.random() * 1000),
      radius: 0.32,
      claimable: false,
      jog,
      runSpeed,
      beach,
      sit,
      filmT: 0,
      filmX: 0,
      filmZ: 0,
      talk,
      dance,
      anchor: state === 'idle' ? { x, z } : null,
    };
    ped.position = mesh.position;
    ped.mesh.position.set(ped.x, ped.y - (sit ? 0.34 : 0), ped.z);
    ped.mesh.rotation.y = ped.heading;
    ped.flee = (fx, fz, seconds = 6) => this._fleePed(ped, fx, fz, seconds);
    ped.panic = () => {
      const pp = this._playerPos();
      this._fleePed(ped, pp.x, pp.z, 7);
    };
    ped.hit = (damage, dirVec) => this._hitPed(ped, damage, dirVec);
    ped.kill = () => this._hitPed(ped, 9999, null);
    this.peds.push(ped);
    return ped;
  }

  _spawnPed(aroundX, aroundZ, minDist, maxDist, ignoreCone) {
    if (!this.graph.sidewalkLoops || !this.graph.sidewalkLoops.length) return null;
    if (this.peds.length >= this.maxPeds) return null;
    const view = ignoreCone ? null : this._viewHeading();
    let loop = null;
    let spawnX = 0;
    let spawnZ = 0;
    for (let attempt = 0; attempt < 30; attempt++) {
      const nearBeach = Math.abs(aroundX - (CITY.maxX + 5)) < 50;
      // Near the Oceanfront, half the crowd is drawn from beach loops so the
      // promenade around the player is populated, not just the whole city.
      const beachPool = nearBeach && Math.random() < 0.5 && this._beachLoops.length ? this._beachLoops : null;
      const pool = beachPool || this._pedLoopPool(aroundX, aroundZ);
      const l = pool[Math.floor(Math.random() * pool.length)];
      if (!l || !l.points || l.points.length < 4) continue;
      const weight = PED_LOOP_BY_DISTRICT[l.district] ?? 0.6;
      if (Math.random() > weight) continue;
      // Spawn anywhere along a sidewalk edge, not only at its four corners:
      // corners-only made long promenades and avenues feel abandoned.
      const pts = l.points;
      const segIdx = Math.floor(Math.random() * pts.length);
      const segA = pts[segIdx];
      const segB = pts[(segIdx + 1) % pts.length];
      const t = Math.random();
      const x = segA.x + (segB.x - segA.x) * t + (Math.random() - 0.5) * 1.2;
      const z = segA.z + (segB.z - segA.z) * t + (Math.random() - 0.5) * 1.2;
      const d = Math.hypot(x - aroundX, z - aroundZ);
      if (d < minDist || d > maxDist) continue;
      if (view !== null) {
        const rel = Math.atan2(x - aroundX, z - aroundZ);
        if (Math.abs(angleDelta(view, rel)) < 0.8 && d < 90) continue;
      }
      let blocked = false;
      for (const other of this.peds) {
        if ((other.x - x) ** 2 + (other.z - z) ** 2 < 2.2 * 2.2) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      loop = l;
      spawnX = x;
      spawnZ = z;
      break;
    }
    if (!loop) return null;

    const mesh = createPedMesh(this._nextId * 7919 + Math.floor(Math.random() * 1000));
    if (this.scene) this.scene.add(mesh);
    const seg = Math.floor(Math.random() * 4);
    const dir = Math.random() < 0.5 ? 1 : -1;
    return this._registerPed(mesh, {
      x: spawnX,
      z: spawnZ,
      heading: Math.random() * TAU,
      loop,
      seg,
      dir,
      state: 'walk',
      targetSpeed: 0.9 + Math.random() * 0.5,
      side: (Math.random() - 0.5) * 2.4,
    });
  }

  _disposePed(ped) {
    const i = this.peds.indexOf(ped);
    if (i >= 0) this.peds.splice(i, 1);
    if (ped.mesh) {
      ped.mesh.parent?.remove(ped.mesh);
      const geo = ped.mesh.geometry;
      if (geo) geo.dispose();
    }
  }

  _respawnPed(ped, px, pz) {
    const spawn = this._spawnPed(px, pz, 26, 150, true);
    if (spawn) {
      // Take the fresh spawn's mesh, drop the old one, and keep the old slot so
      // callers holding a ped reference (missions, combat) stay valid.
      const i = this.peds.indexOf(spawn);
      if (i >= 0) this.peds.splice(i, 1);
      const oldMesh = ped.mesh;
      const newMesh = spawn.mesh;
      ped.loop = spawn.loop;
      ped.seg = spawn.seg;
      ped.dir = spawn.dir;
      ped.x = spawn.x;
      ped.z = spawn.z;
      ped.y = spawn.y;
      ped.heading = spawn.heading;
      ped.health = 100;
      ped.alive = true;
      ped.state = spawn.state || 'walk';
      ped.beach = !!spawn.beach;
      ped.sit = !!spawn.sit;
      ped.anchor = ped.state === 'idle' ? { x: spawn.x, z: spawn.z } : null;
      ped.speed = 0;
      ped.deadT = 0;
      ped.fallDir = 1;
      ped.timer = 0;
      ped.panicT = 0;
      ped.phoneT = 0;
      ped.lookYaw = 0;
      ped.lookPitch = 0;
      ped.mesh = newMesh;
      ped.bones = newMesh.userData.bones || null;
      ped.position = newMesh.position;
      newMesh.position.set(ped.x, ped.y, ped.z);
      newMesh.rotation.set(0, ped.heading, 0);
      if (this.scene && !newMesh.parent) this.scene.add(newMesh);
      if (oldMesh) {
        oldMesh.parent?.remove(oldMesh);
        oldMesh.geometry?.dispose();
      }
      return;
    }
    ped.health = 100;
    ped.alive = true;
    ped.state = ped.loop ? 'walk' : 'idle';
    ped.deadT = 0;
    ped.mesh.rotation.set(0, ped.heading, 0);
    ped.mesh.position.y = ped.y;
  }

  _ground(x, z) {
    if (this.city && typeof this.city.groundHeightAt === 'function') {
      const y = this.city.groundHeightAt(x, z);
      return Number.isFinite(y) ? y : 0.15;
    }
    if (this.world && typeof this.world.groundHeightAt === 'function') {
      const y = this.world.groundHeightAt(x, z);
      return Number.isFinite(y) ? y : 0.15;
    }
    return 0.15;
  }

  _walkable(x, z) {
    if (this.city && typeof this.city.isWalkable === 'function') {
      try {
        return this.city.isWalkable(x, z);
      } catch {
        return true;
      }
    }
    return true;
  }

  _fleePed(ped, fx, fz, seconds = 6) {
    if (!ped.alive) return;
    const dx = ped.x - fx;
    const dz = ped.z - fz;
    const d = Math.hypot(dx, dz) || 1;
    ped.state = 'flee';
    ped.sit = false;
    ped.filmT = 0;
    ped.dance = false;
    ped.talk = false;
    ped.threatX = fx;
    ped.threatZ = fz;
    ped.panicT = Math.max(ped.panicT, seconds);
    ped.phoneT = 0;
    ped.heading = Math.atan2(dx / d, dz / d);
    ped.speed = Math.max(ped.speed, 2.4);
  }

  _hitPed(ped, damage, dir) {
    if (!ped.alive) return;
    ped.health -= Math.max(0, damage);
    if (ped.health <= 0) {
      ped.alive = false;
      ped.state = 'dead';
      ped.deadT = 0;
      ped.speed = 0;
      ped.phoneT = 0;
      ped.fallDir = dir && (dir.x || dir.z) ? Math.sign(dir.x || dir.z) || 1 : 1;
      ped.mesh.rotation.set(0, ped.heading, 0);
      if (dir) {
        ped.mesh.rotation.x = 0.1;
      }
      return;
    }
    ped.state = 'flee';
    ped.panicT = Math.max(ped.panicT, 6);
    ped.phoneT = 0;
    ped.filmT = 0;
    ped.dance = false;
    ped.talk = false;
    const pp = this._playerPos();
    this._fleePed(ped, dir ? ped.x - (dir.x || 0) : pp.x, dir ? ped.z - (dir.z || 0) : pp.z, 7);
    // small flinch shove
    ped.x += (dir?.x || 0) * 0.18;
    ped.z += (dir?.z || 0) * 0.18;
  }

  _checkCarHits() {
    const traffic = this.traffic;
    if (!traffic || !traffic.cars || !traffic.cars.length) return;
    const pp = this._playerPos();
    for (const ped of this.peds) {
      if (!ped.alive) continue;
      const dpx = ped.x - pp.x;
      const dpz = ped.z - pp.z;
      if (dpx * dpx + dpz * dpz > 55 * 55) continue;
      for (const car of traffic.cars) {
        if (!car || car.claimed) continue;
        const dx = car.x - ped.x;
        const dz = car.z - ped.z;
        if (dx * dx + dz * dz > 2.4 * 2.4) continue;
        // A pedestrian on the shoulder is not in the lane. Only people who
        // actually stepped onto asphalt can be struck by passing traffic.
        if (this.graph.isRoad && !this.graph.isRoad(ped.x, ped.z)) continue;
        if (Math.abs(car.speed) < 5) continue;
        this._hitPed(ped, Math.min(160, Math.abs(car.speed) * 12), {
          x: Math.sin(car.heading),
          z: Math.cos(car.heading),
        });
        break;
      }
    }

    // A player on foot gets a real bump from a moving car, not just the
    // traffic AI's braking cone. The vehicle case is handled by the shared
    // dynamic collider list; this delegates the pedestrian response to the
    // player, which owns its position and health.
    const player = this.player;
    if (player && !player.inVehicle && !player.dead && player.position) {
      for (const car of traffic.cars) {
        if (!car || car.claimed || Math.abs(car.speed) < 3) continue;
        if (player.applyTrafficHit?.(car)) break;
      }
    }
  }

  _updatePed(ped, dt, playerPos, view) {
    // Near pedestrians ground themselves with a real directional shadow; far
    // ones keep the cheap blob so the shadow pass does not pay for the crowd.
    if (ped.mesh && playerPos) {
      const near = (ped.x - playerPos.x) ** 2 + (ped.z - playerPos.z) ** 2 < 34 * 34;
      if (ped.mesh.castShadow !== near) ped.mesh.castShadow = near;
    }
    if (ped.state === 'dead') {
      ped.deadT += dt;
      const t = Math.min(1, ped.deadT / 0.55);
      const fall = (ped.fallDir || 1) * (Math.PI / 2) * (t * t * (3 - 2 * t));
      ped.mesh.rotation.z = fall;
      if (ped.deadT > 2.2) ped.mesh.position.y = ped.y - Math.min(0.35, (ped.deadT - 2.2) * 0.22);
      if (ped.deadT > 6) this._disposePed(ped);
      return;
    }

    if (ped.panicT > 0) {
      ped.panicT -= dt;
      if (ped.panicT <= 0) {
        ped.state = ped.loop ? 'walk' : 'idle';
        ped.anchor = ped.loop ? null : { x: ped.x, z: ped.z };
        ped.speed = Math.min(ped.speed, 1.4);
        // snap to the nearest corner of the current loop
        if (ped.loop && ped.loop.points) {
          let best = 0;
          let bestD = Infinity;
          for (let i = 0; i < 4; i++) {
            const p = ped.loop.points[i];
            const d = (p.x - ped.x) ** 2 + (p.z - ped.z) ** 2;
            if (d < bestD) {
              bestD = d;
              best = i;
            }
          }
          ped.seg = best;
        }
      }
    }

    if (ped.phoneT > 0) ped.phoneT = Math.max(0, ped.phoneT - dt);

    if (ped.filmT > 0) {
      ped.filmT = Math.max(0, ped.filmT - dt);
      ped.speed = moveToward(ped.speed, 0, 6 * dt);
      const fx = ped.filmX - ped.x;
      const fz = ped.filmZ - ped.z;
      if (fx * fx + fz * fz > 0.04) ped.heading = dampAngle(ped.heading, Math.atan2(fx, fz), 5, dt);
      ped.y = this._ground(ped.x, ped.z);
      ped.mesh.position.set(ped.x, ped.y - (ped.sit ? 0.34 : 0), ped.z);
      ped.mesh.rotation.y = ped.heading;
      animatePed(ped, this.time);
      return;
    }

    // head look at the player when close and calm
    const dxp = playerPos.x - ped.x;
    const dzp = playerPos.z - ped.z;
    const distP = Math.hypot(dxp, dzp);
    if (ped.state !== 'flee' && distP < 9 && view !== null) {
      const toPlayer = Math.atan2(dxp, dzp);
      ped.lookYaw = clamp(angleDelta(ped.heading, toPlayer), -0.9, 0.9);
      ped.lookPitch = distP < 3 ? -0.12 : 0;
    } else {
      ped.lookYaw *= 0.92;
      ped.lookPitch *= 0.92;
    }

    if (ped.state === 'flee') {
      // run away from the threat, steering around obstacles
      let awayX = ped.x - ped.threatX;
      let awayZ = ped.z - ped.threatZ;
      const len = Math.hypot(awayX, awayZ) || 1;
      awayX /= len;
      awayZ /= len;
      const desired = Math.atan2(awayX, awayZ);
      ped.heading = dampAngle(ped.heading, desired, 3.2, dt);
      ped.targetSpeed = 4.7 + (ped.id % 7) * 0.08;
      ped.speed = moveToward(ped.speed, ped.targetSpeed, 7 * dt);
      let nx = ped.x + Math.sin(ped.heading) * ped.speed * dt;
      let nz = ped.z + Math.cos(ped.heading) * ped.speed * dt;
      if (!ped.beach && !this._walkable(nx, nz)) {
        // slide along the obstruction
        ped.heading += Math.PI * 0.42 * (ped.id % 2 ? 1 : -1);
        nx = ped.x + Math.sin(ped.heading) * ped.speed * dt;
        nz = ped.z + Math.cos(ped.heading) * ped.speed * dt;
      }
      ped.x = clamp(nx, this._boundMinX(), this._boundMaxX());
      ped.z = clamp(nz, this._boundMinZ(), this._boundMaxZ());
      ped.phase += ped.speed * dt * 2.8;
    } else if (ped.state === 'idle' || !ped.loop?.points) {
      // Beach life / standing around: no path, so hold a spot, shift weight and
      // glance about. Never dispose: loop-less peds are legitimate now.
      ped.speed = moveToward(ped.speed, 0, 6 * dt);
      if (!ped.anchor) ped.anchor = { x: ped.x, z: ped.z };
      ped.timer -= dt;
      if (ped.timer <= 0) {
        ped.timer = 2.2 + Math.random() * 5.5;
        if (ped.state !== 'dead') {
          ped.lookYaw = (Math.random() - 0.5) * 1.15;
          ped.lookPitch = (Math.random() - 0.5) * 0.14;
          if (Math.random() < 0.22) ped.phoneT = 1.4 + Math.random() * 2;
        }
      }
      // Slow sway + a tiny shuffle so a group never looks frozen.
      ped.heading += Math.sin(this.time * 0.33 + ped.bobPhase) * 0.05 * dt;
      ped.x = ped.anchor.x + Math.sin(this.time * 0.47 + ped.phase) * 0.13;
      ped.z = ped.anchor.z + Math.cos(this.time * 0.41 + ped.bobPhase) * 0.13;
      if (ped.beach) ped.x = clamp(ped.x, CITY.maxX + 2, CITY.beachX - 2);
      ped.phase += dt * (ped.sit ? 0.2 : 0.6);
    } else {
      // walk the sidewalk loop
      const points = ped.loop?.points;
      if (!points || points.length < 4) {
        this._disposePed(ped);
        return;
      }
      ped.timer = Math.max(0, ped.timer - dt);

      if (ped.timer > 0) {
        // enjoy the view / check the phone
        ped.speed = moveToward(ped.speed, 0, 7 * dt);
        if (ped.timer < 0.35) ped.speed = moveToward(ped.speed, ped.targetSpeed, 3 * dt);
      } else {
        const a = points[ped.seg];
        const b = points[(ped.seg + ped.dir + 4) % 4];
        const ex = b.x - a.x;
        const ez = b.z - a.z;
        const elen = Math.hypot(ex, ez) || 1;
        const tx = b.x + (-ez / elen) * ped.side;
        const tz = b.z + (ex / elen) * ped.side;
        const dx = tx - ped.x;
        const dz = tz - ped.z;
        const d = Math.hypot(dx, dz);
        if (d < 1.0) {
          ped.seg = (ped.seg + ped.dir + 4) % 4;
          ped.speed = 0;
          ped.timer = Math.random() < 0.28 ? 1.2 + Math.random() * 2.6 : 0;
          if (ped.timer > 1 && Math.random() < 0.45) ped.phoneT = 1.6 + Math.random() * 2.4;
        } else {
          const desired = Math.atan2(dx, dz);
          ped.heading = dampAngle(ped.heading, desired, 4.6, dt);
          ped.targetSpeed = ped.runSpeed || 1.05 + (ped.id % 9) * 0.055;
          ped.speed = moveToward(ped.speed, ped.targetSpeed, 3.0 * dt);
          ped.phase += ped.speed * dt * 3.1;
          if (distP < 1.25) {
            const side = Math.sign(angleDelta(ped.heading, Math.atan2(dxp, dzp))) || 1;
            ped.x -= (dzp / (distP || 1)) * side * 0.7 * dt;
            ped.z += (dxp / (distP || 1)) * side * 0.7 * dt;
          }
          ped.x += Math.sin(ped.heading) * ped.speed * dt;
          ped.z += Math.cos(ped.heading) * ped.speed * dt;
        }
      }
    }

    ped.y = this._ground(ped.x, ped.z);
    ped.mesh.position.x = ped.x;
    ped.mesh.position.z = ped.z;
    ped.mesh.position.y = ped.y - (ped.sit ? 0.34 : 0);
    ped.mesh.rotation.y = ped.heading;
    animatePed(ped, this.time);
  }

  _boundMinX() {
    if (this.city?.bounds) return this.city.bounds.minX + 2;
    return CITY.minX + 2;
  }
  _boundMaxX() {
    if (this.city?.bounds) return this.city.bounds.maxX - 2;
    return CITY.maxX - 2;
  }
  _boundMinZ() {
    if (this.city?.bounds) return this.city.bounds.minZ + 2;
    return CITY.minZ + 2;
  }
  _boundMaxZ() {
    if (this.city?.bounds) return this.city.bounds.maxZ - 2;
    return CITY.maxZ - 2;
  }
}
