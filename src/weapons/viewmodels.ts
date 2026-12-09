import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { ViewmodelAPI, ViewmodelState, WeaponId } from '../core/types';
import type { SkinDef, SkinFinish, SkinPalette } from '../core/progression';
import type { WrapDef } from '../core/armory';
import { skinProfile, skinSignature, weaponFamilyOf, type SkinProfile, type SkinSignature } from '../core/skinProfiles';
import { EXTRA_BUILDERS, type ModelKit } from './extraModels';

/* ========================================================================== */
/* Materials                                                                  */
/* ========================================================================== */

const P = {
  gold: new THREE.MeshStandardMaterial({
    color: 0xd9a72e,
    metalness: 0.52,
    roughness: 0.3,
    emissive: 0x1b1204,
    emissiveIntensity: 1,
    flatShading: true,
  }),
  goldLight: new THREE.MeshStandardMaterial({
    color: 0xf3ca62,
    metalness: 0.5,
    roughness: 0.22,
    emissive: 0x221704,
    emissiveIntensity: 1,
    flatShading: true,
  }),
  goldDark: new THREE.MeshStandardMaterial({
    color: 0x9c7018,
    metalness: 0.58,
    roughness: 0.4,
    emissive: 0x120c02,
    emissiveIntensity: 1,
    flatShading: true,
  }),
  // Keep some diffuse in the dark hardware. Fully metallic parts turn black
  // in the game scene, which has no environment map (the locker does).
  gunmetal: new THREE.MeshStandardMaterial({ color: 0x33363d, metalness: 0.4, roughness: 0.46, flatShading: true }),
  gunmetalLight: new THREE.MeshStandardMaterial({ color: 0x4b4f58, metalness: 0.4, roughness: 0.48, flatShading: true }),
  ceramic: new THREE.MeshStandardMaterial({ color: 0xf2f0ea, metalness: 0.05, roughness: 0.58, flatShading: true }),
  ceramicShade: new THREE.MeshStandardMaterial({ color: 0xd6d3ca, metalness: 0.05, roughness: 0.66, flatShading: true }),
  black: new THREE.MeshStandardMaterial({ color: 0x0e0f12, metalness: 0.6, roughness: 0.62, flatShading: true }),
  purple: new THREE.MeshStandardMaterial({ color: 0x6d28d9, metalness: 0.42, roughness: 0.34, flatShading: true }),
  purpleDark: new THREE.MeshStandardMaterial({ color: 0x35106e, metalness: 0.5, roughness: 0.5, flatShading: true }),
  violetGlow: new THREE.MeshStandardMaterial({
    color: 0x8b5cf6,
    emissive: 0x5b21b6,
    emissiveIntensity: 1.35,
    metalness: 0.25,
    roughness: 0.2,
    flatShading: true,
  }),
  // Less metallic than the hardware on purpose: the arena has no environment
  // map, so a 0.5-metal blade renders almost black in first person.
  steel: new THREE.MeshStandardMaterial({ color: 0xd9dee7, metalness: 0.25, roughness: 0.34, emissive: 0x3a424e, emissiveIntensity: 0.55, flatShading: true }),
  // The arms are the player, not the gun. They must not take the weapon's
  // factory colours (a black katana used to give the player black sleeves).
  arm: new THREE.MeshStandardMaterial({ color: 0xe9e6de, metalness: 0.04, roughness: 0.58 }),
  armShade: new THREE.MeshStandardMaterial({ color: 0xc8c4ba, metalness: 0.04, roughness: 0.68 }),
  // Tactical gloves: dark leather over a padded back. Kept out of every skin
  // palette loop on purpose, so the hands read as the operator, not the gun.
  glove: new THREE.MeshStandardMaterial({ color: 0x23262c, metalness: 0.08, roughness: 0.78 }),
  gloveShade: new THREE.MeshStandardMaterial({ color: 0x121418, metalness: 0.08, roughness: 0.86 }),
  glovePlate: new THREE.MeshStandardMaterial({ color: 0x3b3f47, metalness: 0.35, roughness: 0.44 }),
  olive: new THREE.MeshStandardMaterial({ color: 0x4c5d34, metalness: 0.32, roughness: 0.62, flatShading: true }),
  wood: new THREE.MeshStandardMaterial({ color: 0x6b4a2b, metalness: 0.15, roughness: 0.7, flatShading: true }),
  brass: new THREE.MeshStandardMaterial({ color: 0xd4ad33, metalness: 0.6, roughness: 0.32, emissive: 0x231703, emissiveIntensity: 0.35, flatShading: true }),
  cyan: new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x0e7490,
    emissiveIntensity: 1.1,
    metalness: 0.4,
    roughness: 0.3,
    flatShading: true,
  }),
  red: new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0x881337,
    emissiveIntensity: 1.2,
    metalness: 0.4,
    roughness: 0.35,
    flatShading: true,
  }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x9ad8ff,
    emissive: 0x2f6f9e,
    emissiveIntensity: 1.6,
    metalness: 0.2,
    roughness: 0.08,
    transparent: true,
    opacity: 0.85,
  }),
  lens: new THREE.MeshBasicMaterial({ color: 0xa8e4ff }),
} as const;

/* -------------------------------------------------------------------------- */
/* Studio reflections                                                         */
/* -------------------------------------------------------------------------- */

/**
 * A tiny six-face studio cube map. The arena has no environment map, so every
 * metal part used to read as flat grey. These faces give the receiver, rails
 * and blades a moving highlight as the gun sways, without a PMREM pass or a
 * second renderer (this module loads before the game renderer exists).
 */
function makeStudioEnv(): THREE.CubeTexture {
  const size = 64;
  const make = (draw: (g: CanvasRenderingContext2D) => void): HTMLCanvasElement => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    if (g) draw(g);
    return c;
  };
  const gradient = (g: CanvasRenderingContext2D, top: string, bottom: string): void => {
    const lin = g.createLinearGradient(0, 0, 0, size);
    lin.addColorStop(0, top);
    lin.addColorStop(1, bottom);
    g.fillStyle = lin;
    g.fillRect(0, 0, size, size);
  };
  const bar = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  const px = make((g) => {
    gradient(g, '#5b6676', '#171b21');
    bar(g, 10, 14, 16, 34, 'rgba(255,236,205,0.85)');
  });
  const nx = make((g) => {
    gradient(g, '#3d4859', '#12161c');
    bar(g, 34, 20, 14, 26, 'rgba(150,200,255,0.7)');
  });
  const py = make((g) => {
    gradient(g, '#cfd6df', '#697382');
    bar(g, 6, 24, 52, 8, 'rgba(255,255,255,0.9)');
  });
  const ny = make((g) => {
    gradient(g, '#2a2f37', '#0b0d11');
  });
  const pz = make((g) => {
    gradient(g, '#48505e', '#141920');
    bar(g, 18, 8, 8, 48, 'rgba(255,232,198,0.6)');
    bar(g, 40, 12, 6, 40, 'rgba(160,205,255,0.5)');
  });
  const nz = make((g) => {
    gradient(g, '#343b46', '#101318');
    bar(g, 24, 10, 16, 44, 'rgba(190,215,255,0.45)');
  });
  const tex = new THREE.CubeTexture([px, nx, py, ny, pz, nz]);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.CubeReflectionMapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Fine brushed-metal grain. It multiplies the roughness of the hardware, so a
 * rail catches a broken highlight instead of one flat band. A skin's finish
 * map replaces `map`, never this, so the grain stays under every finish.
 */
function makeBrushTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  if (g) {
    g.fillStyle = '#d8d8d8';
    g.fillRect(0, 0, size, size);
    for (let i = 0; i < 700; i++) {
      const y = Math.random() * size;
      const x = Math.random() * size;
      const w = 6 + Math.random() * 42;
      const v = 150 + Math.floor(Math.random() * 90);
      g.strokeStyle = `rgba(${v},${v},${v},${0.18 + Math.random() * 0.22})`;
      g.lineWidth = Math.random() < 0.75 ? 1 : 2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + w, y + (Math.random() - 0.5) * 0.8);
      g.stroke();
    }
    // A few deeper scratches so the grain is not a uniform blur.
    for (let i = 0; i < 18; i++) {
      g.strokeStyle = 'rgba(70,70,70,0.35)';
      g.lineWidth = 1;
      g.beginPath();
      const y = Math.random() * size;
      g.moveTo(Math.random() * size, y);
      g.lineTo(Math.random() * size, y + (Math.random() - 0.5) * 3);
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  return tex;
}

const BRUSH = makeBrushTexture();

const STUDIO_ENV = makeStudioEnv();

// Smooth shading plus a real reflection pass is the difference between the
// chunky flat-colour look and machined hardware. The geometry below is
// chamfered, so bevel edges still catch a crisp highlight.
for (const material of Object.values(P)) {
  if (material instanceof THREE.MeshStandardMaterial) {
    material.flatShading = false;
    material.envMap = STUDIO_ENV;
    material.envMapIntensity = 0.8;
    if (material.metalness > 0.3) material.roughness = Math.max(0.14, material.roughness - 0.1);
    // Polymer and fabric stay matte; metal and lacquer get the grain.
    if (material.metalness >= 0.3) material.roughnessMap = BRUSH;
    material.needsUpdate = true;
  }
}

/* ========================================================================== */
/* Factory finishes                                                           */
/* ========================================================================== */

/**
 * Every gun keeps a factory colour scheme when the Standard Issue skin is on.
 * Before this table the standard skin pushed the same white-and-gold palette
 * into all 49 models, so a sniper, an SMG and a shotgun read as the same white
 * rifle at a glance. Skins still override these colours completely.
 */
const FACTORY_EMISSIVE = new Map<THREE.MeshStandardMaterial, { color: number; intensity: number }>();
for (const material of [P.ceramic, P.ceramicShade, P.gunmetal, P.gunmetalLight, P.black, P.steel, P.wood, P.brass, P.olive, P.purple, P.purpleDark]) {
  FACTORY_EMISSIVE.set(material, { color: material.emissive.getHex(), intensity: material.emissiveIntensity });
}

const FACTORY: Record<WeaponId, SkinPalette> = {
  assault: { gold: 0xd9a72e, goldLight: 0xf3ca62, goldDark: 0x9c7018, ceramic: 0xf2f0ea, ceramicShade: 0xd6d3ca, metal: 0x2b2d33, glow: 0x8b5cf6 },
  burst: { gold: 0x1f6f8f, goldLight: 0x5fd7ff, goldDark: 0x0f3b4d, ceramic: 0xdce9f5, ceramicShade: 0x9fb6c8, metal: 0x222a33, glow: 0x22d3ee },
  sniper: { gold: 0x6b7a44, goldLight: 0xc8d98a, goldDark: 0x3a4626, ceramic: 0x5a6840, ceramicShade: 0x3a4626, metal: 0x333d32, glow: 0xb6ff5e },
  shotgun: { gold: 0x8a3a12, goldLight: 0xffa04a, goldDark: 0x42190a, ceramic: 0xc2410f, ceramicShade: 0x7a2708, metal: 0x2a2420, glow: 0xff7a1a },
  shorty: { gold: 0x5a3a1c, goldLight: 0xd8a85a, goldDark: 0x2e1c0c, ceramic: 0x3a2a1c, ceramicShade: 0x24180f, metal: 0x2a2420, glow: 0xffa03a },
  handgun: { gold: 0x8a1d22, goldLight: 0xe8eef6, goldDark: 0x3a0b0e, ceramic: 0xbfc7d1, ceramicShade: 0x7e8792, metal: 0x1b1e24, glow: 0xff4d4d },
  revolver: { gold: 0x8a5a22, goldLight: 0xe0b25a, goldDark: 0x4a2e10, ceramic: 0x4a3524, ceramicShade: 0x2b1d13, metal: 0x3a332a, glow: 0xffb347 },
  uzi: { gold: 0x8f1d24, goldLight: 0xff5a5f, goldDark: 0x4a0d11, ceramic: 0x24262b, ceramicShade: 0x151619, metal: 0x1a1b1f, glow: 0xff3b3b },
  wildcat: { gold: 0x8f1d24, goldLight: 0xff6a5f, goldDark: 0x45090d, ceramic: 0x1e2024, ceramicShade: 0x101114, metal: 0x18191d, glow: 0xff3b3b },
  energy: { gold: 0x6d28d9, goldLight: 0xb98cff, goldDark: 0x35106e, ceramic: 0x2a1650, ceramicShade: 0x170b2e, metal: 0x241343, glow: 0x22d3ee },
  energyRifle: { gold: 0x6d28d9, goldLight: 0xb98cff, goldDark: 0x35106e, ceramic: 0x2a1650, ceramicShade: 0x170b2e, metal: 0x241343, glow: 0x22d3ee },
  exogun: { gold: 0x5b21b6, goldLight: 0xa78bfa, goldDark: 0x2a1650, ceramic: 0x2a1650, ceramicShade: 0x170b2e, metal: 0x241343, glow: 0x67e8f9 },
  distortion: { gold: 0x6d28d9, goldLight: 0xc4b5fd, goldDark: 0x2a1650, ceramic: 0x35106e, ceramicShade: 0x1d0a3a, metal: 0x241343, glow: 0xa855f7 },
  freezeRay: { gold: 0x2a6f8f, goldLight: 0xbdf0ff, goldDark: 0x163a4a, ceramic: 0xdff4ff, ceramicShade: 0x9cc8e0, metal: 0x25333a, glow: 0x7df9ff },
  permafrost: { gold: 0x1d5f7a, goldLight: 0x9fe8ff, goldDark: 0x0d3242, ceramic: 0xe6f7ff, ceramicShade: 0xa7cfe4, metal: 0x23343d, glow: 0x8ef0ff },
  flareGun: { gold: 0x8a5a22, goldLight: 0xffd27a, goldDark: 0x3a2208, ceramic: 0xa32a1e, ceramicShade: 0x5e150e, metal: 0x2b2320, glow: 0xff5a1f },
  minigun: { gold: 0x6b5a2a, goldLight: 0xd4ad33, goldDark: 0x3a2f12, ceramic: 0x4c5d34, ceramicShade: 0x2f3a20, metal: 0x34382b, glow: 0xffb020 },
  flamethrower: { gold: 0x4c5d34, goldLight: 0xe0a33a, goldDark: 0x2a3518, ceramic: 0x7a1f1f, ceramicShade: 0x451010, metal: 0x2b2320, glow: 0xff6a00 },
  bow: { gold: 0x8a6a3a, goldLight: 0xd8b878, goldDark: 0x4a3018, ceramic: 0x6b4a2b, ceramicShade: 0x3e2a18, metal: 0x3a2f22, glow: 0x22d3ee },
  crossbow: { gold: 0x6b4a2b, goldLight: 0xc9a06a, goldDark: 0x3a2614, ceramic: 0x4a3320, ceramicShade: 0x2a1d12, metal: 0x33291f, glow: 0xffb347 },
  paintball: { gold: 0xc81e2e, goldLight: 0x4aa3ff, goldDark: 0x6a0d16, ceramic: 0xe8eef6, ceramicShade: 0xa9b4c4, metal: 0x2a2e35, glow: 0xff3b5c },
  rpg: { gold: 0x4c5d34, goldLight: 0x8a9a5a, goldDark: 0x2a3518, ceramic: 0x3a4528, ceramicShade: 0x232a18, metal: 0x33382a, glow: 0xff3b1f },
  grenadeLauncher: { gold: 0x5a5a2a, goldLight: 0xb0a050, goldDark: 0x2f2f14, ceramic: 0x4c5d34, ceramicShade: 0x2f3a20, metal: 0x33382a, glow: 0xffb020 },
  katana: { gold: 0x9c7018, goldLight: 0xe8eef6, goldDark: 0x4a2e10, ceramic: 0x1a1b1f, ceramicShade: 0x101114, metal: 0x2a2d33, glow: 0xd9a72e },
  knife: { gold: 0x6a6f78, goldLight: 0xe8eef6, goldDark: 0x33363d, ceramic: 0x1a1b1f, ceramicShade: 0x101114, metal: 0x2a2d33, glow: 0xcfe6ff },
  daggers: { gold: 0x6a6f78, goldLight: 0xe8eef6, goldDark: 0x33363d, ceramic: 0x1a1b1f, ceramicShade: 0x101114, metal: 0x2a2d33, glow: 0xcfe6ff },
  gunblade: { gold: 0x9c7018, goldLight: 0xe8eef6, goldDark: 0x4a2e10, ceramic: 0x1a1b1f, ceramicShade: 0x101114, metal: 0x2a2d33, glow: 0xffb347 },
  battleAxe: { gold: 0x6b4a2b, goldLight: 0xe8eef6, goldDark: 0x3a2614, ceramic: 0x4c5d34, ceramicShade: 0x2f3a20, metal: 0x33362d, glow: 0xd9a72e },
  chainsaw: { gold: 0x8f1d24, goldLight: 0xff8a5f, goldDark: 0x45090d, ceramic: 0x7a1f1f, ceramicShade: 0x451010, metal: 0x2a2d33, glow: 0xff6a00 },
  spear: { gold: 0x6b4a2b, goldLight: 0xe8eef6, goldDark: 0x3a2614, ceramic: 0x4a3320, ceramicShade: 0x2a1d12, metal: 0x33291f, glow: 0xcfe6ff },
  scythe: { gold: 0x6b4a2b, goldLight: 0xe8eef6, goldDark: 0x3a2614, ceramic: 0x4a3320, ceramicShade: 0x2a1d12, metal: 0x33291f, glow: 0xb6ff5e },
  maul: { gold: 0x5a4a2a, goldLight: 0xe8eef6, goldDark: 0x2e2412, ceramic: 0x4a3320, ceramicShade: 0x2a1d12, metal: 0x33362d, glow: 0xffb347 },
  trowel: { gold: 0x6b4a2b, goldLight: 0xe8eef6, goldDark: 0x3a2614, ceramic: 0x4a3320, ceramicShade: 0x2a1d12, metal: 0x33291f, glow: 0xcfe6ff },
  fists: { gold: 0x6d28d9, goldLight: 0xb98cff, goldDark: 0x35106e, ceramic: 0xf2f0ea, ceramicShade: 0xd6d3ca, metal: 0x2b2d33, glow: 0x8b5cf6 },
  grenade: { gold: 0x6b5a2a, goldLight: 0xc9a227, goldDark: 0x3a2f12, ceramic: 0x4c5d34, ceramicShade: 0x2f3a20, metal: 0x33382a, glow: 0xffb020 },
  flashbang: { gold: 0x8a1d22, goldLight: 0xe8eef6, goldDark: 0x3a0b0e, ceramic: 0xdfe6f0, ceramicShade: 0xa9b4c4, metal: 0x2a2e35, glow: 0xff4d4d },
  molotov: { gold: 0x8a3a12, goldLight: 0xffd27a, goldDark: 0x42190a, ceramic: 0x9ad8ff, ceramicShade: 0x5a9ac0, metal: 0x2a2e35, glow: 0xff5a1f },
  smoke: { gold: 0x4c5d34, goldLight: 0x9aa86a, goldDark: 0x2a3518, ceramic: 0x4c5d34, ceramicShade: 0x2f3a20, metal: 0x33382a, glow: 0xa3e635 },
  medkit: { gold: 0x8a1d22, goldLight: 0xe8eef6, goldDark: 0x3a0b0e, ceramic: 0xdfe6f0, ceramicShade: 0xa9b4c4, metal: 0x2a2e35, glow: 0xff4d4d },
  jumpPad: { gold: 0x1f6f8f, goldLight: 0x67e8f9, goldDark: 0x0f3b4d, ceramic: 0x2a2e35, ceramicShade: 0x1a1d22, metal: 0x222a33, glow: 0x22d3ee },
  slingshot: { gold: 0x8f1d24, goldLight: 0xff6a5f, goldDark: 0x4a0d11, ceramic: 0x6b4a2b, ceramicShade: 0x3e2a18, metal: 0x3a2f22, glow: 0xff3b3b },
  satchel: { gold: 0x6b5a2a, goldLight: 0xc9a227, goldDark: 0x3a2f12, ceramic: 0x4c5d34, ceramicShade: 0x2f3a20, metal: 0x33382a, glow: 0xffb020 },
  tripmine: { gold: 0x6d28d9, goldLight: 0xc4b5fd, goldDark: 0x35106e, ceramic: 0x2a1650, ceramicShade: 0x170b2e, metal: 0x241343, glow: 0x22d3ee },
  riotShield: { gold: 0x1f6f8f, goldLight: 0x9fe8ff, goldDark: 0x0f3b4d, ceramic: 0xdfe6f0, ceramicShade: 0xa9b4c4, metal: 0x2a2e35, glow: 0x67e8f9 },
  warHorn: { gold: 0x8a5a22, goldLight: 0xffd27a, goldDark: 0x4a2e10, ceramic: 0x6b4a2b, ceramicShade: 0x3e2a18, metal: 0x3a332a, glow: 0xffb347 },
  spray: { gold: 0xc81e2e, goldLight: 0x4aa3ff, goldDark: 0x6a0d16, ceramic: 0xe8eef6, ceramicShade: 0xa9b4c4, metal: 0x2a2e35, glow: 0xff3b5c },
  grappler: { gold: 0x2a6f8f, goldLight: 0x9fe8ff, goldDark: 0x163a4a, ceramic: 0x2a2e35, ceramicShade: 0x1a1d22, metal: 0x222a33, glow: 0x67e8f9 },
  warper: { gold: 0x6d28d9, goldLight: 0xc4b5fd, goldDark: 0x35106e, ceramic: 0x2a1650, ceramicShade: 0x170b2e, metal: 0x241343, glow: 0x22d3ee },
  warpstone: { gold: 0x6d28d9, goldLight: 0xc4b5fd, goldDark: 0x35106e, ceramic: 0x2a1650, ceramicShade: 0x170b2e, metal: 0x241343, glow: 0x22d3ee },
};

function factoryPalette(id: WeaponId): SkinPalette {
  return FACTORY[id];
}

/** Per-weapon muzzle flash tint, so an energy rifle does not flash like a shotgun. */
const FLASH: Partial<Record<WeaponId, number>> = {
  energy: 0x8b5cf6,
  energyRifle: 0x8b5cf6,
  distortion: 0xb06aff,
  exogun: 0x67e8f9,
  freezeRay: 0x9fe8ff,
  permafrost: 0x9fe8ff,
  flamethrower: 0xff7a1a,
  flareGun: 0xff4d1f,
  shotgun: 0xffc46b,
  shorty: 0xffc46b,
  sniper: 0xbfe8ff,
  handgun: 0xffd0a0,
  revolver: 0xffc46b,
  uzi: 0xffb060,
  wildcat: 0xffb060,
  burst: 0x8ef0ff,
  minigun: 0xffc46b,
  slingshot: 0xffb060,
  paintball: 0xff6aa0,
  rpg: 0xff8a3a,
  grenadeLauncher: 0xffb020,
};

function flashHex(id: WeaponId): number {
  return FLASH[id] ?? 0xffd98a;
}

function blendHex(a: number, b: number, t: number): number {
  const ca = new THREE.Color(a);
  ca.lerp(new THREE.Color(b), t);
  return ca.getHex();
}

/* ========================================================================== */
/* Geometry helpers                                                           */
/* ========================================================================== */

const geoCache = new Map<string, THREE.BufferGeometry>();

function cached(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = geoCache.get(key);
  if (!g) {
    g = make();
    geoCache.set(key, g);
  }
  return g;
}

/**
 * Every block part is a chamfered box now. A plain BoxGeometry has one normal
 * per face, so all details read as flat cardboard; the rounded edge catches the
 * fill light and the studio reflection instead, which is what makes the
 * receiver look machined. The radius is 6 mm on a real gun, scaled down for the
 * small hardware so a 12 mm pin keeps its shape.
 */
function boxGeo(w: number, h: number, d: number): THREE.BufferGeometry {
  return cached(`rb${w}_${h}_${d}`, () => {
    const r = Math.min(0.0055, w * 0.22, h * 0.22, d * 0.22);
    return new RoundedBoxGeometry(w, h, d, 2, r);
  });
}

function cylGeo(rTop: number, rBottom: number, h: number, seg = 12): THREE.BufferGeometry {
  return cached(`c${rTop}_${rBottom}_${h}_${seg}`, () => new THREE.CylinderGeometry(rTop, rBottom, h, seg));
}

function torusGeo(r: number, tube: number, radialSeg = 4, tubularSeg = 8, arc = Math.PI * 2): THREE.BufferGeometry {
  return cached(`t${r}_${tube}_${radialSeg}_${tubularSeg}_${arc.toFixed(3)}`, () =>
    new THREE.TorusGeometry(r, tube, radialSeg, tubularSeg, arc),
  );
}

function coneGeo(r: number, h: number, seg = 4): THREE.BufferGeometry {
  return cached(`k${r}_${h}_${seg}`, () => new THREE.ConeGeometry(r, h, seg));
}

function sphereGeo(r: number, w = 10, h = 8): THREE.BufferGeometry {
  return cached(`s${r}_${w}_${h}`, () => new THREE.SphereGeometry(r, w, h));
}

function icoGeo(r: number): THREE.BufferGeometry {
  return cached(`i${r}`, () => new THREE.IcosahedronGeometry(r, 0));
}

function octaGeo(r: number): THREE.BufferGeometry {
  return cached(`o${r}`, () => new THREE.OctahedronGeometry(r, 0));
}

type V3 = [number, number, number];

/**
 * Cached rounded box. The gun bodies are the largest surfaces on screen, so a
 * softened edge on those volumes does more for the 'real gun' read than any
 * number of thin add-on planks. Radius stays small so rails and panels still
 * sit flush.
 */
const RB_CACHE = new Map<string, THREE.BufferGeometry>();
function rbGeo(w: number, h: number, d: number, radius = 0.014): THREE.BufferGeometry {
  const key = `${w}|${h}|${d}|${radius}`;
  const cached = RB_CACHE.get(key);
  if (cached) return cached;
  const geo = new RoundedBoxGeometry(w, h, d, 2, Math.min(radius, w / 2.2, h / 2.2, d / 2.2));
  RB_CACHE.set(key, geo);
  return geo;
}

function mk(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos: V3 = [0, 0, 0],
  rot: V3 = [0, 0, 0],
  parent?: THREE.Object3D,
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  m.frustumCulled = false;
  m.castShadow = false;
  m.receiveShadow = false;
  m.matrixAutoUpdate = true;
  if (parent) parent.add(m);
  return m;
}

/**
 * Sleeve, cuff and a gloved hand with curled fingers. The old arm was three
 * white boxes, so every close-up shot showed a mitten. The fingers are posed
 * to wrap a grip, and the dark leather separates the hand from the weapon at
 * any skin colour.
 */
function arm(parent: THREE.Object3D, side: -1 | 1, wrist: V3, angle: V3, length = 0.34): THREE.Group {
  const g = new THREE.Group();
  g.name = 'vm-arms';
  g.position.set(wrist[0], wrist[1], wrist[2]);
  g.rotation.set(angle[0], angle[1], angle[2]);
  // Forearm runs backwards (+Z), down (-Y) in arm space. Two segments with a
  // sewn seam and a rolled cuff keep it from reading as one long tube.
  mk(boxGeo(0.083, 0.09, length * 0.55), P.arm, [0, -0.04, length * 0.34 + 0.1], [0, 0, 0], g);
  mk(boxGeo(0.086, 0.082, length * 0.5), P.arm, [0, -0.032, length * 0.78 + 0.08], [0.02, 0, 0], g);
  mk(boxGeo(0.088, 0.014, 0.028), P.armShade, [0, 0.008, length * 0.2 + 0.075], [0, 0, 0], g);
  mk(boxGeo(0.092, 0.032, 0.05), P.gloveShade, [0, -0.008, 0.052], [0, 0, 0], g); // cuff
  mk(boxGeo(0.094, 0.012, 0.014), P.glovePlate, [0, 0.012, 0.04], [0, 0, 0], g); // cuff strap

  // Palm and padded back of the hand.
  mk(boxGeo(0.078, 0.078, 0.105), P.glove, [0, 0.004, -0.012], [0, 0, 0], g);
  mk(boxGeo(0.07, 0.016, 0.086), P.gloveShade, [0, 0.046, -0.006], [0.04, 0, 0], g);
  mk(boxGeo(0.062, 0.012, 0.03), P.glovePlate, [0, 0.052, -0.03], [0.05, 0, 0], g);
  // Heel of the palm and the wrist bone pads.
  mk(boxGeo(0.05, 0.024, 0.045), P.gloveShade, [0, -0.04, 0.028], [0, 0, 0], g);

  // Four fingers, each two padded segments curling down over a grip.
  for (let i = 0; i < 4; i++) {
    const x = -0.028 + i * 0.0185;
    const tip = i === 0 ? 0.94 : i === 3 ? 0.8 : 0.88;
    mk(boxGeo(0.016, 0.022, 0.052), P.glove, [x, 0.002, -0.072], [0.22, 0, 0], g);
    mk(boxGeo(0.015, 0.02, 0.04), P.gloveShade, [x, -0.032, -0.088], [tip, 0, 0], g);
    mk(boxGeo(0.014, 0.018, 0.026), P.glove, [x, -0.052, -0.1], [tip + 0.28, 0, 0], g);
  }
  // Thumb lays across the top of the grip.
  mk(boxGeo(0.022, 0.022, 0.05), P.glove, [side * 0.044, 0.006, -0.05], [0.15, side * 0.42, side * 0.3], g);
  mk(boxGeo(0.019, 0.019, 0.034), P.gloveShade, [side * 0.058, -0.016, -0.078], [0.5, side * 0.38, side * 0.3], g);

  parent.add(g);
  return g;
}

/** Magazine placeholder that the reload animation can slide out. */
interface MagRef {
  obj: THREE.Object3D;
  base: THREE.Vector3;
}

interface WeaponModel {
  group: THREE.Group;
  /** Skin-only geometry. Rebuilt whenever a different finish is equipped. */
  cosmetic?: THREE.Group;
  isMelee: boolean;
  canAds: boolean;
  sight: THREE.Vector3;
  /** Unscaled sight, so a per-skin silhouette morph can be reset cleanly. */
  baseSight?: THREE.Vector3;
  /** Base meshes hidden behind a skin's own stock, restored for Standard. */
  hiddenBase?: THREE.Object3D[];
  muzzle: THREE.Vector3;
  eject: THREE.Vector3;
  mag?: MagRef;
  flash?: THREE.Group;
  punchHands?: THREE.Group[];
  pose?: { pos: THREE.Vector3; rot: THREE.Euler };
}

/* ========================================================================== */
/* Muzzle flash                                                               */
/* ========================================================================== */

function makeFlashTexture(): THREE.CanvasTexture {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, 'rgba(255,235,170,0.98)');
  g.addColorStop(0.5, 'rgba(255,170,60,0.55)');
  g.addColorStop(1, 'rgba(255,120,20,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  // 4-point star spikes
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(255,240,190,0.9)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.lineWidth = i % 2 === 0 ? 3 : 1.5;
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    ctx.moveTo(size / 2 - Math.cos(a) * size * 0.48, size / 2 - Math.sin(a) * size * 0.48);
    ctx.lineTo(size / 2 + Math.cos(a) * size * 0.48, size / 2 + Math.sin(a) * size * 0.48);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let flashTex: THREE.CanvasTexture | null = null;
const flashMat = new THREE.MeshBasicMaterial({
  color: 0xffd98a,
  transparent: true,
  opacity: 0.95,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  depthTest: false,
  side: THREE.DoubleSide,
  toneMapped: false,
});
const flashPlane = new THREE.PlaneGeometry(1, 1);

function makeFlash(parent: THREE.Object3D, at: THREE.Vector3, size = 0.2): THREE.Group {
  if (!flashTex) flashTex = makeFlashTexture();
  flashMat.map = flashTex;
  flashMat.needsUpdate = true;
  const g = new THREE.Group();
  g.position.copy(at);
  for (let i = 0; i < 2; i++) {
    const p = mk(flashPlane, flashMat, [0, 0, 0], [0, 0, (i * Math.PI) / 2]);
    p.scale.setScalar(size);
    p.renderOrder = 999;
    p.frustumCulled = false;
    g.add(p);
  }
  g.visible = false;
  g.renderOrder = 999;
  parent.add(g);
  return g;
}

/* ========================================================================== */
/* Weapons                                                                    */
/* ========================================================================== */

function buildAssault(): WeaponModel {
  const group = new THREE.Group();
  group.name = 'vm-assault';

  // receiver: dark gunmetal body, ceramic upper, gold hardware. A single gold
  // block read as a toy; the two-tone receiver reads as a rifle at a glance.
  mk(boxGeo(0.098, 0.115, 0.3), P.gunmetal, [0, 0.02, -0.1], [0, 0, 0], group);
  mk(boxGeo(0.106, 0.045, 0.26), P.ceramic, [0, 0.085, -0.12], [0, 0, 0], group); // upper ridge
  mk(boxGeo(0.052, 0.022, 0.3), P.black, [0, 0.108, -0.13], [0, 0, 0], group); // rail
  for (let i = 0; i < 5; i++) {
    mk(boxGeo(0.058, 0.012, 0.016), P.gunmetalLight, [0, 0.122, -0.02 - i * 0.05], [0, 0, 0], group);
  }
  // rear sight
  mk(boxGeo(0.046, 0.03, 0.032), P.gunmetal, [0, 0.135, -0.01], [0, 0, 0], group);
  mk(boxGeo(0.008, 0.017, 0.03), P.black, [-0.012, 0.148, -0.01], [0, 0, 0], group);
  mk(boxGeo(0.008, 0.017, 0.03), P.black, [0.012, 0.148, -0.01], [0, 0, 0], group);

  // Handguard and receiver share one colour and overlap, so the rifle reads
  // as a single body instead of a white block bolted to a dark block.
  mk(boxGeo(0.094, 0.1, 0.24), P.gunmetal, [0, 0.03, -0.3], [0, 0, 0], group);
  mk(boxGeo(0.09, 0.085, 0.12), P.gunmetal, [0, 0.025, -0.24], [0, 0, 0], group);
  mk(boxGeo(0.05, 0.055, 0.14), P.gunmetalLight, [0, 0.08, -0.3], [0, 0, 0], group);
  // Slim ceramic side panel keeps the factory two-tone without splitting the
  // silhouette into light and dark halves.
  for (const side of [-1, 1]) {
    mk(boxGeo(0.012, 0.05, 0.17), P.ceramic, [side * 0.049, 0.02, -0.3], [0, 0, 0], group);
  }
  for (let i = 0; i < 3; i++) {
    mk(boxGeo(0.094, 0.012, 0.018), P.black, [0, 0.0, -0.27 - i * 0.045], [0, 0, 0], group);
  }
  // tapered front block
  mk(boxGeo(0.062, 0.068, 0.12), P.gunmetal, [0, 0.045, -0.43], [0.06, 0, 0], group);
  // barrel
  mk(cylGeo(0.019, 0.021, 0.2, 12), P.steel, [0, 0.05, -0.54], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.03, 0.033, 0.055, 12), P.gunmetalLight, [0, 0.05, -0.65], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.026, 0.026, 0.012, 12), P.black, [0, 0.05, -0.678], [Math.PI / 2, 0, 0], group);

  // octagonal front sight ring (the signature Rivals gold ring)
  const ring = mk(torusGeo(0.042, 0.011, 4, 8), P.goldLight, [0, 0.115, -0.36], [0, 0, 0], group);
  ring.rotation.z = Math.PI / 8;
  mk(boxGeo(0.008, 0.058, 0.008), P.gold, [0, 0.115, -0.36], [0, 0, 0], group);
  mk(boxGeo(0.03, 0.03, 0.02), P.goldDark, [0, 0.07, -0.36], [0, 0, 0], group);

  // magazine (curved, gunmetal with a gold base plate)
  const magGroup = new THREE.Group();
  magGroup.position.set(0, -0.055, -0.115);
  mk(boxGeo(0.052, 0.12, 0.085), P.gunmetal, [0, -0.055, 0], [0, 0, 0], magGroup);
  mk(boxGeo(0.05, 0.1, 0.08), P.gunmetalLight, [0, -0.15, 0.022], [-0.28, 0, 0], magGroup);
  mk(boxGeo(0.058, 0.02, 0.095), P.gold, [0, -0.2, 0.05], [-0.28, 0, 0], magGroup);
  group.add(magGroup);
  const mag: MagRef = { obj: magGroup, base: magGroup.position.clone() };

  // grip + trigger guard
  mk(boxGeo(0.05, 0.145, 0.062), P.black, [0, -0.085, 0.035], [-0.3, 0, 0], group);
  mk(boxGeo(0.054, 0.025, 0.07), P.gunmetalLight, [0, -0.155, 0.06], [-0.3, 0, 0], group);
  mk(torusGeo(0.034, 0.006, 4, 10, Math.PI * 1.25), P.gold, [0, -0.055, -0.028], [0, 0, -0.25], group);
  mk(boxGeo(0.009, 0.026, 0.009), P.gold, [0, -0.05, -0.045], [0.3, 0, 0], group);

  // Stock: buffer tube into an open skeleton frame (top tube + lower strut)
  // with a cheek riser and a butt plate. A solid slab read as a plank.
  mk(cylGeo(0.032, 0.034, 0.15, 10), P.gunmetal, [0, 0.03, 0.09], [Math.PI / 2, 0, 0], group);
  mk(boxGeo(0.05, 0.022, 0.16), P.gunmetal, [0, 0.055, 0.15], [0.02, 0, 0], group);
  mk(boxGeo(0.03, 0.03, 0.14), P.gunmetal, [0, -0.035, 0.16], [0.42, 0, 0], group);
  mk(boxGeo(0.06, 0.035, 0.05), P.ceramicShade, [0, 0.075, 0.1], [0, 0, 0], group);
  mk(boxGeo(0.058, 0.1, 0.035), P.gunmetalLight, [0, 0.0, 0.235], [0, 0, 0], group);
  mk(boxGeo(0.062, 0.1, 0.018), P.black, [0, 0.0, 0.259], [0.02, 0, 0], group); // butt pad

  // ejection port + charging handle
  mk(boxGeo(0.012, 0.04, 0.07), P.black, [0.05, 0.045, -0.06], [0, 0, 0], group);
  mk(boxGeo(0.03, 0.014, 0.024), P.goldLight, [0.055, 0.075, 0.01], [0, 0, 0], group);

  // Detail pass: the receiver reads as machined metal instead of a plain box.
  mk(boxGeo(0.099, 0.018, 0.11), P.gunmetalLight, [0, 0.058, 0.02], [0, 0, 0], group); // dust cover
  for (let i = 0; i < 2; i++) {
    mk(cylGeo(0.006, 0.006, 0.01, 6), P.black, [0.052, 0.03 - i * 0.035, -0.01], [0, 0, Math.PI / 2], group);
  }
  mk(boxGeo(0.104, 0.028, 0.05), P.gold, [0, -0.048, -0.12], [0, 0, 0], group); // magwell flare
  mk(cylGeo(0.026, 0.026, 0.028, 8), P.gunmetalLight, [0, 0.05, -0.44], [Math.PI / 2, 0, 0], group); // gas block
  for (let i = 0; i < 2; i++) mk(boxGeo(0.072, 0.009, 0.014), P.black, [0, 0.05, -0.62 - i * 0.019], [0, 0, 0], group);
  // Butt pad bolted flat to the rear of the stock, and a comb that rests on
  // the stock. Both sat in empty space before: the pad 11 cm low, the comb
  // 3 cm high, which is the detached cube seen in the locker.
  mk(boxGeo(0.058, 0.02, 0.075), P.ceramicShade, [0, 0.052, 0.17], [0, 0, 0], group); // cheek rest
  mk(torusGeo(0.012, 0.004, 4, 8), P.black, [0, -0.055, 0.19], [0, Math.PI / 2, 0], group); // sling loop

  // hands
  arm(group, 1, [0.035, -0.125, 0.06], [0.55, -0.12, -0.08], 0.33);
  arm(group, -1, [-0.005, -0.02, -0.31], [0.72, 0.22, 0.35], 0.3);

  const flash = makeFlash(group, new THREE.Vector3(0, 0.05, -0.69), 0.22);

  return {
    group,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.138, -0.06),
    muzzle: new THREE.Vector3(0, 0.05, -0.69),
    eject: new THREE.Vector3(0.055, 0.05, -0.05),
    mag,
    flash,
  };
}

function buildSniper(): WeaponModel {
  const group = new THREE.Group();
  group.name = 'vm-sniper';

  // receiver: one rounded mass, with a bridge that grows into the handguard
  mk(rbGeo(0.085, 0.1, 0.36, 0.018), P.gunmetal, [0, 0.015, -0.1], [0, 0, 0], group);
  mk(rbGeo(0.07, 0.03, 0.34, 0.01), P.gunmetalLight, [0, 0.07, -0.11], [0, 0, 0], group);
  mk(rbGeo(0.082, 0.092, 0.13, 0.02), P.gunmetal, [0, 0.02, -0.27], [0, 0, 0], group);
  // barrel
  mk(cylGeo(0.019, 0.023, 0.46, 12), P.gunmetal, [0, 0.045, -0.5], [Math.PI / 2, 0, 0], group);
  // Tank-brake: a squared block with three side ports, not a plain cap.
  mk(boxGeo(0.07, 0.075, 0.12), P.black, [0, 0.045, -0.76], [0, 0, 0], group);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      mk(boxGeo(0.008, 0.026, 0.022), P.gunmetalLight, [side * 0.036, 0.045, -0.72 - i * 0.028], [0, 0, 0], group);
    }
  }
  mk(boxGeo(0.082, 0.026, 0.03), P.gunmetalLight, [0, 0.045, -0.72], [0, 0, 0], group);
  // handguard: rounded, overlapping both the receiver bridge and the barrel
  mk(rbGeo(0.078, 0.075, 0.28, 0.022), P.gunmetalLight, [0, 0.025, -0.36], [0, 0, 0], group);
  mk(rbGeo(0.082, 0.018, 0.24, 0.008), P.black, [0, -0.012, -0.36], [0, 0, 0], group);
  // folded bipod
  mk(cylGeo(0.008, 0.008, 0.22, 6), P.gunmetal, [-0.035, 0.005, -0.44], [0.5, 0, 0.25], group);
  mk(cylGeo(0.008, 0.008, 0.22, 6), P.gunmetal, [0.035, 0.005, -0.44], [0.5, 0, -0.25], group);

  // scope
  mk(boxGeo(0.036, 0.045, 0.045), P.black, [0, 0.115, -0.16], [0, 0, 0], group);
  mk(boxGeo(0.036, 0.045, 0.045), P.black, [0, 0.115, -0.29], [0, 0, 0], group);
  mk(cylGeo(0.052, 0.048, 0.26, 14), P.gunmetal, [0, 0.165, -0.22], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.06, 0.054, 0.05, 14), P.black, [0, 0.165, -0.08], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.062, 0.062, 0.02, 14), P.gunmetalLight, [0, 0.165, -0.355], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.058, 0.058, 0.006, 16), P.lens, [0, 0.165, -0.36], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.03, 0.03, 0.026, 10), P.gunmetalLight, [0, 0.212, -0.22], [0, 0, 0], group);
  mk(cylGeo(0.03, 0.03, 0.026, 10), P.gunmetalLight, [0, 0.118, -0.22], [0, 0, 0], group);
  // throw lever
  mk(boxGeo(0.02, 0.012, 0.05), P.black, [0.058, 0.19, -0.2], [0, 0, 0.3], group);

  // bolt + handle
  mk(cylGeo(0.012, 0.012, 0.09, 8), P.steel, [0.06, 0.045, 0.04], [0, 0, Math.PI / 2], group);
  mk(sphereGeo(0.018, 8, 6), P.black, [0.105, 0.045, 0.04], [0, 0, 0], group);

  // magazine
  const magGroup = new THREE.Group();
  magGroup.position.set(0, -0.05, -0.12);
  mk(boxGeo(0.055, 0.09, 0.09), P.gunmetal, [0, -0.03, 0], [0, 0, 0], magGroup);
  mk(boxGeo(0.058, 0.02, 0.095), P.black, [0, -0.085, 0], [0, 0, 0], magGroup);
  group.add(magGroup);
  const mag: MagRef = { obj: magGroup, base: magGroup.position.clone() };

  // grip + stock
  mk(rbGeo(0.05, 0.145, 0.065, 0.016), P.gunmetal, [0, -0.075, 0.045], [-0.28, 0, 0], group);
  mk(torusGeo(0.032, 0.006, 4, 10, Math.PI * 1.2), P.gunmetal, [0, -0.045, -0.025], [0, 0, -0.2], group);
  // wrist block + stock overlap the receiver (the old stock began 1 cm behind it)
  mk(boxGeo(0.052, 0.085, 0.09), P.gunmetal, [0, 0.0, 0.085], [0, 0, 0], group);
  mk(rbGeo(0.06, 0.12, 0.24, 0.02), P.gunmetalLight, [0, 0.0, 0.175], [0.03, 0, 0], group);
  mk(rbGeo(0.062, 0.05, 0.09, 0.012), P.black, [0, 0.072, 0.15], [0, 0, 0], group);
  mk(boxGeo(0.058, 0.12, 0.03), P.black, [0, -0.02, 0.3], [0, 0, 0], group);
  // sling loop
  mk(torusGeo(0.02, 0.005, 4, 8), P.gunmetal, [0, -0.06, 0.22], [0, Math.PI / 2, 0], group);

  // Detail pass: scope rings, cheek riser, butt pad and a magwell shoulder.
  // Scope mounts run from the receiver rail up to the tube. They used to be
  // 5 cm blocks floating at scope height with nothing under them.
  for (const z of [-0.29, -0.15]) {
    mk(boxGeo(0.044, 0.12, 0.024), P.gunmetalLight, [0, 0.115, z], [0, 0, 0], group);
    mk(boxGeo(0.05, 0.022, 0.03), P.black, [0, 0.06, z], [0, 0, 0], group);
  }
  mk(boxGeo(0.06, 0.068, 0.075), P.black, [0, 0.088, 0.2], [0, 0, 0], group);
  mk(boxGeo(0.07, 0.13, 0.026), P.black, [0, -0.02, 0.315], [0, 0, 0], group);
  mk(boxGeo(0.062, 0.026, 0.05), P.gunmetalLight, [0, -0.055, -0.12], [0, 0, 0], group);
  mk(boxGeo(0.072, 0.014, 0.24), P.black, [0, 0.093, -0.11], [0, 0, 0], group);

  // hands
  arm(group, 1, [0.03, -0.115, 0.07], [0.6, -0.1, -0.08], 0.33);
  arm(group, -1, [-0.005, -0.03, -0.33], [0.75, 0.2, 0.32], 0.3);

  const flash = makeFlash(group, new THREE.Vector3(0, 0.045, -0.83), 0.26);
  return {
    group,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.165, -0.09),
    muzzle: new THREE.Vector3(0, 0.045, -0.83),
    eject: new THREE.Vector3(0.058, 0.06, 0.02),
    mag,
    flash,
  };
}

function buildShotgun(): WeaponModel {
  const group = new THREE.Group();
  group.name = 'vm-shotgun';

  mk(rbGeo(0.095, 0.105, 0.3, 0.02), P.gunmetal, [0, 0.01, -0.065], [0, 0, 0], group);
  mk(rbGeo(0.1, 0.03, 0.26, 0.012), P.ceramic, [0, 0.075, -0.08], [0, 0, 0], group);
  mk(rbGeo(0.09, 0.095, 0.1, 0.02), P.gunmetal, [0, 0.01, -0.19], [0, 0, 0], group);
  // barrel + tube
  mk(cylGeo(0.028, 0.03, 0.5, 12), P.gunmetal, [0, 0.045, -0.38], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.032, 0.032, 0.035, 12), P.black, [0, 0.045, -0.625], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.021, 0.021, 0.42, 10), P.gunmetalLight, [0, -0.005, -0.36], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.024, 0.024, 0.03, 10), P.black, [0, -0.005, -0.575], [Math.PI / 2, 0, 0], group);
  // pump: wraps the barrel and the tube so it cannot read as a loose block
  mk(rbGeo(0.092, 0.1, 0.17, 0.026), P.black, [0, 0.012, -0.33], [0, 0, 0], group);
  for (let i = 0; i < 4; i++) {
    mk(boxGeo(0.094, 0.01, 0.016), P.gunmetalLight, [0, 0.014, -0.27 - i * 0.04], [0, 0, 0], group);
  }
  // bead sight
  mk(sphereGeo(0.009, 6, 5), P.brass, [0, 0.075, -0.6], [0, 0, 0], group);
  // side shell holder
  for (let i = 0; i < 3; i++) {
    mk(cylGeo(0.015, 0.015, 0.055, 8), P.brass, [0.055, 0.0, -0.1 - i * 0.06], [Math.PI / 2, 0, 0], group);
    mk(cylGeo(0.016, 0.016, 0.01, 8), P.red, [0.055, 0.0, -0.074 - i * 0.06], [Math.PI / 2, 0, 0], group);
  }
  // loading gate
  const magGroup = new THREE.Group();
  magGroup.position.set(0, -0.045, -0.08);
  mk(boxGeo(0.05, 0.02, 0.08), P.steel, [0, 0, 0], [0, 0, 0], magGroup);
  group.add(magGroup);

  // grip + stock
  mk(rbGeo(0.052, 0.15, 0.07, 0.018), P.wood, [0, -0.075, 0.06], [-0.3, 0, 0], group);
  mk(torusGeo(0.032, 0.007, 4, 10, Math.PI * 1.2), P.gunmetal, [0, -0.04, -0.015], [0, 0, -0.2], group);
  // wrist block joins the receiver to the stock with no daylight between them
  mk(rbGeo(0.066, 0.095, 0.11, 0.02), P.wood, [0, -0.012, 0.1], [0.04, 0, 0], group);
  mk(rbGeo(0.07, 0.11, 0.24, 0.022), P.wood, [0, -0.01, 0.185], [0.08, 0, 0], group);
  mk(rbGeo(0.072, 0.04, 0.18, 0.012), P.gunmetalLight, [0, 0.04, 0.2], [0.08, 0, 0], group);
  mk(boxGeo(0.074, 0.13, 0.035), P.black, [0, -0.035, 0.315], [0, 0, 0], group);

  // Detail pass: vented rib, heat-shield band and a real trigger guard.
  mk(boxGeo(0.016, 0.012, 0.4), P.gunmetalLight, [0, 0.068, -0.3], [0, 0, 0], group);
  for (let i = 0; i < 5; i++) mk(boxGeo(0.02, 0.014, 0.012), P.black, [0, 0.062, -0.4 + i * 0.05], [0, 0, 0], group);
  mk(cylGeo(0.033, 0.033, 0.02, 12), P.gunmetalLight, [0, 0.045, -0.16], [Math.PI / 2, 0, 0], group);
  mk(torusGeo(0.03, 0.006, 4, 10, Math.PI * 1.2), P.gunmetal, [0, -0.045, 0.01], [0, 0, -0.2], group);
  mk(boxGeo(0.05, 0.035, 0.03), P.steel, [0, -0.02, 0.02], [0, 0, 0], group);

  arm(group, 1, [0.035, -0.12, 0.08], [0.6, -0.1, -0.08], 0.32);
  arm(group, -1, [-0.01, -0.025, -0.34], [0.7, 0.2, 0.3], 0.3);

  const flash = makeFlash(group, new THREE.Vector3(0, 0.045, -0.65), 0.3);
  return {
    group,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.083, -0.1),
    muzzle: new THREE.Vector3(0, 0.045, -0.65),
    eject: new THREE.Vector3(0.06, 0.03, -0.02),
    flash,
  };
}

function buildBurst(): WeaponModel {
  const group = new THREE.Group();
  group.name = 'vm-burst';

  mk(boxGeo(0.092, 0.12, 0.32), P.ceramic, [0, 0.02, -0.08], [0, 0, 0], group);
  mk(boxGeo(0.098, 0.035, 0.26), P.cyan, [0, 0.075, -0.1], [0, 0, 0], group);
  // carry handle
  mk(boxGeo(0.05, 0.035, 0.16), P.gunmetal, [0, 0.12, -0.06], [0, 0, 0], group);
  mk(boxGeo(0.018, 0.045, 0.02), P.gunmetal, [0, 0.1, 0.01], [0, 0, 0], group);
  mk(boxGeo(0.018, 0.045, 0.02), P.gunmetal, [0, 0.1, -0.13], [0, 0, 0], group);
  // barrel + shroud
  mk(boxGeo(0.07, 0.08, 0.18), P.gunmetal, [0, 0.03, -0.3], [0, 0, 0], group);
  mk(cylGeo(0.017, 0.019, 0.2, 10), P.gunmetalLight, [0, 0.04, -0.48], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.028, 0.03, 0.05, 10), P.cyan, [0, 0.04, -0.575], [Math.PI / 2, 0, 0], group);
  for (let i = 0; i < 3; i++) {
    mk(boxGeo(0.074, 0.014, 0.016), P.black, [0, 0.055, -0.26 - i * 0.035], [0, 0, 0], group);
  }
  // sight
  mk(boxGeo(0.03, 0.045, 0.03), P.gunmetal, [0, 0.105, -0.22], [0, 0, 0], group);
  mk(boxGeo(0.006, 0.02, 0.006), P.red, [0, 0.125, -0.22], [0, 0, 0], group);

  // magazine (boxy, angled)
  const magGroup = new THREE.Group();
  magGroup.position.set(0, -0.05, -0.105);
  mk(boxGeo(0.058, 0.15, 0.08), P.gunmetal, [0, -0.06, 0], [0, 0, 0], magGroup);
  mk(boxGeo(0.06, 0.025, 0.085), P.cyan, [0, -0.14, 0], [0, 0, 0], magGroup);
  group.add(magGroup);
  const mag: MagRef = { obj: magGroup, base: magGroup.position.clone() };

  // grip + stock
  mk(boxGeo(0.05, 0.135, 0.062), P.gunmetal, [0, -0.08, 0.05], [-0.3, 0, 0], group);
  mk(torusGeo(0.032, 0.006, 4, 10, Math.PI * 1.2), P.gunmetal, [0, -0.045, -0.02], [0, 0, -0.2], group);
  mk(boxGeo(0.055, 0.1, 0.2), P.ceramic, [0, 0.0, 0.15], [0.03, 0, 0], group);
  mk(boxGeo(0.058, 0.035, 0.05), P.cyan, [0, 0.055, 0.11], [0, 0, 0], group);
  mk(boxGeo(0.056, 0.11, 0.03), P.gunmetal, [0, -0.01, 0.25], [0, 0, 0], group);

  // Detail pass: magwell shoulder, side vents, charging handle and butt pad.
  mk(boxGeo(0.098, 0.026, 0.048), P.ceramicShade, [0, -0.048, -0.1], [0, 0, 0], group);
  for (let i = 0; i < 3; i++) {
    mk(boxGeo(0.006, 0.018, 0.026), P.black, [0.047, 0.02, -0.12 - i * 0.032], [0, 0, 0], group);
    mk(boxGeo(0.006, 0.018, 0.026), P.black, [-0.047, 0.02, -0.12 - i * 0.032], [0, 0, 0], group);
  }
  mk(boxGeo(0.03, 0.012, 0.026), P.gunmetalLight, [0.056, 0.055, 0.02], [0, 0, 0], group);
  mk(boxGeo(0.06, 0.115, 0.026), P.black, [0, -0.01, 0.275], [0, 0, 0], group);

  arm(group, 1, [0.035, -0.125, 0.07], [0.6, -0.1, -0.08], 0.33);
  arm(group, -1, [-0.005, -0.02, -0.3], [0.75, 0.2, 0.33], 0.3);

  const flash = makeFlash(group, new THREE.Vector3(0, 0.04, -0.605), 0.22);
  return {
    group,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.135, -0.2),
    muzzle: new THREE.Vector3(0, 0.04, -0.605),
    eject: new THREE.Vector3(0.055, 0.055, 0.0),
    mag,
    flash,
  };
}

function buildHandgun(): WeaponModel {
  const group = new THREE.Group();
  group.name = 'vm-handgun';

  mk(rbGeo(0.042, 0.058, 0.2, 0.012), P.ceramic, [0, 0.05, -0.07], [0, 0, 0], group);
  mk(rbGeo(0.044, 0.024, 0.19, 0.008), P.gunmetal, [0, 0.086, -0.075], [0, 0, 0], group);
  // One frame rail runs from the trigger guard to the compensator so the
  // slide, grip and muzzle are joined underneath.
  mk(rbGeo(0.04, 0.05, 0.19, 0.012), P.gunmetal, [0, 0.012, -0.085], [0, 0, 0], group);
  mk(rbGeo(0.036, 0.03, 0.17, 0.008), P.gunmetalLight, [0, 0.033, -0.075], [0, 0, 0], group);
  mk(cylGeo(0.011, 0.011, 0.03, 8), P.steel, [0, 0.05, -0.175], [Math.PI / 2, 0, 0], group);
  // sights
  mk(boxGeo(0.008, 0.012, 0.008), P.black, [0, 0.102, -0.155], [0, 0, 0], group);
  mk(boxGeo(0.03, 0.012, 0.01), P.black, [0, 0.102, 0.02], [0, 0, 0], group);
  // slide serrations
  for (let i = 0; i < 4; i++) {
    mk(boxGeo(0.045, 0.03, 0.006), P.gunmetalLight, [0, 0.062, 0.01 + i * 0.012], [0, 0, 0], group);
  }
  // grip
  mk(rbGeo(0.042, 0.14, 0.066, 0.014), P.gunmetal, [0, -0.055, 0.035], [-0.22, 0, 0], group);
  for (let i = 0; i < 4; i++) {
    mk(boxGeo(0.042, 0.008, 0.05), P.black, [0, -0.03 - i * 0.025, 0.042], [-0.22, 0, 0], group);
  }
  mk(boxGeo(0.044, 0.016, 0.07), P.cyan, [0, -0.115, 0.055], [-0.22, 0, 0], group);
  mk(torusGeo(0.026, 0.006, 4, 10, Math.PI * 1.2), P.gunmetal, [0, -0.01, -0.02], [0, 0, -0.2], group);
  // magazine base
  const magGroup = new THREE.Group();
  magGroup.position.set(0, -0.12, 0.05);
  mk(boxGeo(0.038, 0.02, 0.055), P.gunmetalLight, [0, 0, 0], [0, 0, 0], magGroup);
  group.add(magGroup);
  // Detail pass: magwell flare, front serrations and the ejector.
  mk(boxGeo(0.046, 0.014, 0.03), P.gunmetalLight, [0, -0.085, 0.045], [-0.22, 0, 0], group);
  for (let i = 0; i < 4; i++) mk(boxGeo(0.045, 0.022, 0.005), P.gunmetalLight, [0, 0.062, -0.15 + i * 0.01], [0, 0, 0], group);
  mk(boxGeo(0.012, 0.012, 0.03), P.steel, [0.024, 0.075, -0.02], [0, 0, 0], group);
  // Compensator + ported barrel: the handgun reads as a custom race pistol.
  mk(rbGeo(0.052, 0.05, 0.08, 0.01), P.gunmetal, [0, 0.05, -0.212], [0, 0, 0], group);
  for (let i = 0; i < 3; i++) mk(boxGeo(0.032, 0.008, 0.014), P.red, [0, 0.077, -0.2 - i * 0.02], [0, 0, 0], group);
  mk(boxGeo(0.045, 0.014, 0.04), P.gunmetalLight, [0, 0.045, -0.215], [0, 0, 0], group);
  // Red-dot mount and lens.
  mk(boxGeo(0.03, 0.016, 0.05), P.black, [0, 0.092, -0.03], [0, 0, 0], group);
  mk(boxGeo(0.024, 0.02, 0.012), P.glass, [0, 0.105, -0.05], [0, 0, 0], group);
  mk(boxGeo(0.03, 0.008, 0.02), P.gunmetal, [0, 0.092, -0.01], [0, 0, 0], group);
  const mag: MagRef = { obj: magGroup, base: magGroup.position.clone() };

  arm(group, 1, [0.02, -0.11, 0.055], [0.55, -0.08, -0.08], 0.32);
  arm(group, -1, [-0.01, -0.12, 0.02], [0.7, 0.35, 0.35], 0.3);

  const flash = makeFlash(group, new THREE.Vector3(0, 0.05, -0.255), 0.17);
  return {
    group,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.105, -0.05),
    muzzle: new THREE.Vector3(0, 0.05, -0.255),
    eject: new THREE.Vector3(0.03, 0.07, -0.02),
    mag,
    flash,
  };
}

function buildRevolver(): WeaponModel {
  const group = new THREE.Group();
  group.name = 'vm-revolver';

  mk(rbGeo(0.042, 0.072, 0.16, 0.012), P.gunmetal, [0, 0.04, -0.02], [0, 0, 0], group);
  // top strap over the cylinder: frame and barrel become one piece
  mk(rbGeo(0.044, 0.03, 0.17, 0.01), P.gunmetal, [0, 0.095, 0.005], [0, 0, 0], group);
  // barrel
  mk(rbGeo(0.038, 0.048, 0.2, 0.01), P.steel, [0, 0.055, -0.2], [0, 0, 0], group);
  mk(boxGeo(0.024, 0.02, 0.19), P.gunmetalLight, [0, 0.03, -0.2], [0, 0, 0], group);
  mk(cylGeo(0.012, 0.012, 0.015, 8), P.black, [0, 0.065, -0.305], [Math.PI / 2, 0, 0], group);
  mk(boxGeo(0.01, 0.02, 0.012), P.goldLight, [0, 0.086, -0.295], [0, 0, 0], group);
  // cylinder
  // Bright drum, dark flutes and a brass axis pin: a revolver has to show its
  // cylinder from the side, and the old one was the same grey as the frame.
  mk(cylGeo(0.06, 0.06, 0.13, 6), P.steel, [0, 0.035, 0.015], [Math.PI / 2, 0, 0], group);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    mk(boxGeo(0.012, 0.014, 0.11), P.black, [Math.cos(a) * 0.05, 0.035 + Math.sin(a) * 0.05, 0.015], [0, 0, a], group);
  }
  mk(cylGeo(0.012, 0.012, 0.16, 8), P.brass, [0, 0.035, 0.015], [Math.PI / 2, 0, 0], group);
  // Underlug: the one shape every revolver needs and this one was missing.
  mk(boxGeo(0.032, 0.032, 0.18), P.gunmetal, [0, 0.024, -0.2], [0, 0, 0], group);
  // hammer
  mk(boxGeo(0.022, 0.04, 0.03), P.gunmetal, [0, 0.085, 0.1], [-0.5, 0, 0], group);
  // grip
  mk(rbGeo(0.044, 0.145, 0.068, 0.016), P.wood, [0, -0.055, 0.085], [-0.32, 0, 0], group);
  mk(boxGeo(0.046, 0.02, 0.07), P.brass, [0, -0.12, 0.105], [-0.32, 0, 0], group);
  mk(torusGeo(0.026, 0.006, 4, 10, Math.PI * 1.15), P.gunmetal, [0, -0.01, 0.005], [0, 0, -0.2], group);
  // trigger
  mk(boxGeo(0.008, 0.03, 0.008), P.steel, [0, -0.005, 0.01], [0.25, 0, 0], group);
  // Detail pass: cylinder flutes, hammer spur, ejector rod and a grip screw.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.52;
    mk(boxGeo(0.012, 0.006, 0.07), P.black, [Math.cos(a) * 0.04, 0.035 + Math.sin(a) * 0.04, 0.02], [0, 0, a], group);
  }
  mk(boxGeo(0.02, 0.018, 0.03), P.steel, [0, 0.105, 0.115], [-0.3, 0, 0], group);
  mk(cylGeo(0.008, 0.008, 0.13, 6), P.steel, [0, 0.058, -0.19], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.008, 0.008, 0.012, 6), P.brass, [0.024, -0.06, 0.1], [0, 0, Math.PI / 2], group);

  arm(group, 1, [0.02, -0.115, 0.095], [0.55, -0.08, -0.08], 0.33);
  arm(group, -1, [-0.015, -0.13, 0.06], [0.72, 0.35, 0.35], 0.3);

  const flash = makeFlash(group, new THREE.Vector3(0, 0.065, -0.31), 0.18);
  return {
    group,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.088, -0.28),
    muzzle: new THREE.Vector3(0, 0.065, -0.31),
    eject: new THREE.Vector3(0.03, 0.07, 0.02),
    flash,
  };
}

function buildGauntlet(): { group: THREE.Group; claws: THREE.Mesh[] } {
  const g = new THREE.Group();
  // white sleeve/forearm from the bottom
  mk(boxGeo(0.13, 0.15, 0.36), P.arm, [0, -0.02, 0.2], [0.06, 0, 0], g);
  mk(boxGeo(0.135, 0.035, 0.05), P.armShade, [0, 0.02, 0.02], [0.06, 0, 0], g);

  // gauntlet
  mk(rbGeo(0.155, 0.17, 0.17, 0.022), P.purple, [0, 0.03, -0.06], [-0.15, 0, 0], g);
  mk(boxGeo(0.16, 0.045, 0.15), P.purpleDark, [0, -0.04, -0.07], [-0.15, 0, 0], g);
  // webbing straps
  mk(boxGeo(0.17, 0.03, 0.02), P.black, [0, 0.09, -0.1], [-0.15, 0, 0], g);
  mk(boxGeo(0.17, 0.03, 0.02), P.black, [0, 0.09, -0.02], [-0.15, 0, 0], g);
  mk(boxGeo(0.17, 0.03, 0.02), P.black, [0, 0.09, 0.06], [-0.15, 0, 0], g);
  // gem
  const gem = mk(octaGeo(0.035), P.violetGlow, [0, 0.055, -0.145], [0.2, 0, 0], g);
  gem.scale.set(1, 1.25, 0.55);
  // knuckle plate
  mk(boxGeo(0.15, 0.06, 0.05), P.purpleDark, [0, 0.055, -0.16], [-0.15, 0, 0], g);
  // claws
  const claws: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const c = mk(coneGeo(0.018, 0.19, 4), P.black, [-0.05 + i * 0.05, 0.13, -0.18], [-0.45, 0, 0], g);
    c.scale.set(1, 1, 0.55);
    claws.push(c);
    mk(boxGeo(0.018, 0.03, 0.03), P.purpleDark, [-0.05 + i * 0.05, 0.075, -0.18], [0, 0, 0], g);
  }
  // side spikes
  mk(coneGeo(0.014, 0.09, 4), P.black, [0.085, 0.09, -0.06], [0, 0, -0.5], g);
  mk(coneGeo(0.014, 0.09, 4), P.black, [-0.085, 0.09, -0.06], [0, 0, 0.5], g);
  return { group: g, claws };
}

function buildFists(): WeaponModel {
  const group = new THREE.Group();
  group.name = 'vm-fists';

  const left = buildGauntlet();
  left.group.position.set(-0.19, -0.055, -0.02);
  left.group.rotation.set(0.05, 0.34, 0.08);
  group.add(left.group);

  const right = buildGauntlet();
  right.group.position.set(0.19, -0.055, -0.02);
  right.group.rotation.set(0.05, -0.34, -0.08);
  group.add(right.group);

  return {
    group,
    isMelee: true,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0, 0, -0.3),
    eject: new THREE.Vector3(0, 0, 0),
    punchHands: [left.group, right.group],
    pose: { pos: new THREE.Vector3(0, -0.03, -0.4), rot: new THREE.Euler(0, 0, 0, 'YXZ') },
  };
}

function buildKnife(): WeaponModel {
  const group = new THREE.Group();
  group.name = 'vm-knife';

  // right hand / grip
  mk(rbGeo(0.04, 0.052, 0.14, 0.012), P.black, [0, 0, 0], [0, 0, 0], group);
  // bolster joins the handle, guard and blade root
  mk(rbGeo(0.052, 0.056, 0.05, 0.01), P.gunmetalLight, [0, 0, -0.08], [0, 0, 0], group);
  // guard
  mk(rbGeo(0.11, 0.018, 0.026, 0.008), P.steel, [0, 0, -0.09], [0, 0, 0], group);
  // Blade: a real flat-ground blade with a spine. The old 8 mm sheet almost
  // vanished edge-on in first person.
  mk(rbGeo(0.042, 0.026, 0.28, 0.007), P.steel, [0, 0.004, -0.23], [0, 0, 0], group);
  mk(rbGeo(0.046, 0.012, 0.2, 0.005), P.ceramicShade, [0, 0.019, -0.2], [0, 0, 0], group);
  mk(boxGeo(0.008, 0.006, 0.24), P.ceramic, [0.017, 0.004, -0.22], [0, 0, 0], group);
  mk(coneGeo(0.022, 0.09, 4), P.steel, [0, 0.004, -0.4], [Math.PI / 2, 0, 0], group);
  // serrations
  for (let i = 0; i < 5; i++) {
    mk(boxGeo(0.006, 0.012, 0.012), P.gunmetal, [-0.014, 0.012, -0.12 - i * 0.03], [0, 0, 0], group);
  }
  // pommel
  mk(boxGeo(0.042, 0.045, 0.03), P.gunmetal, [0, 0, 0.075], [0, 0, 0], group);

  arm(group, 1, [0.0, -0.075, 0.05], [0.5, -0.05, -0.05], 0.33);
  // free hand
  arm(group, -1, [-0.11, -0.12, -0.08], [0.7, 0.35, 0.4], 0.3);

  return {
    group,
    isMelee: true,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0, 0.004, -0.4),
    eject: new THREE.Vector3(0, 0, 0),
    pose: { pos: new THREE.Vector3(0.13, -0.22, -0.42), rot: new THREE.Euler(0.1, 0.16, 0.02, 'YXZ') },
  };
}

function buildGrenade(): WeaponModel {
  const group = new THREE.Group();
  group.name = 'vm-grenade';

  // right hand holding a grenade
  const nade = new THREE.Group();
  nade.position.set(0, 0.115, -0.02);
  mk(sphereGeo(0.062, 12, 10), P.olive, [0, 0, 0], [0, 0, 0], nade);
  // bands
  mk(cylGeo(0.064, 0.064, 0.016, 12), P.gunmetal, [0, 0.022, 0], [0, 0, 0], nade);
  mk(cylGeo(0.064, 0.064, 0.016, 12), P.gunmetal, [0, -0.022, 0], [0, 0, 0], nade);
  // neck joins the body to the fuse cap, then the cap and lever
  mk(cylGeo(0.03, 0.038, 0.03, 12), P.gunmetalLight, [0, 0.055, 0], [0, 0, 0], nade);
  mk(cylGeo(0.03, 0.034, 0.03, 10), P.gunmetalLight, [0, 0.075, 0], [0, 0, 0], nade);
  mk(boxGeo(0.018, 0.005, 0.09), P.steel, [0.02, 0.075, -0.03], [0.1, 0, 0], nade);
  mk(torusGeo(0.022, 0.004, 4, 10), P.brass, [0.035, 0.08, 0.005], [Math.PI / 2, 0, 0], nade);
  // grip texture
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    mk(boxGeo(0.012, 0.05, 0.012), P.gunmetal, [Math.cos(a) * 0.058, 0, Math.sin(a) * 0.058], [0, 0, 0], nade);
  }
  group.add(nade);

  arm(group, 1, [0.0, -0.02, 0.02], [0.35, -0.05, -0.05], 0.34);
  arm(group, -1, [-0.13, -0.1, -0.02], [0.6, 0.4, 0.45], 0.3);

  return {
    group,
    isMelee: false,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0, 0.115, -0.04),
    eject: new THREE.Vector3(0, 0, 0),
    pose: { pos: new THREE.Vector3(0.16, -0.24, -0.42), rot: new THREE.Euler(0.02, 0.2, 0.02, 'YXZ') },
  };
}

function buildEnergy(): WeaponModel {
  const group = new THREE.Group();
  group.name = 'vm-energy';

  const pistol = (side: 1 | -1): void => {
    const g = new THREE.Group();
    g.position.x = side * 0.075;
    g.scale.setScalar(0.76);
    g.rotation.z = -side * 0.05;
    // Purple slide with a glowing energy rail on top.
    mk(rbGeo(0.05, 0.062, 0.24, 0.012), P.purple, [0, 0.055, -0.06], [0, 0, 0], g);
    mk(rbGeo(0.052, 0.018, 0.225, 0.008), P.violetGlow, [0, 0.092, -0.06], [0, 0, 0], g);
    mk(boxGeo(0.03, 0.03, 0.05), P.purpleDark, [0, 0.032, -0.19], [0, 0, 0], g);
    mk(cylGeo(0.014, 0.012, 0.035, 8), P.cyan, [0, 0.06, -0.205], [Math.PI / 2, 0, 0], g);
    // Glowing side rails + rear charge plate make the silhouette read as a
    // pistol from the player's over-the-top view.
    mk(boxGeo(0.006, 0.02, 0.2), P.cyan, [side * 0.027, 0.062, -0.06], [0, 0, 0], g);
    mk(boxGeo(0.007, 0.004, 0.16), P.cyan, [side * 0.016, 0.103, -0.08], [0, 0, 0], g);
    mk(boxGeo(0.012, 0.02, 0.05), P.purpleDark, [0, 0.115, 0.0], [0, 0, 0], g);
    mk(boxGeo(0.045, 0.05, 0.014), P.purpleDark, [0, 0.052, 0.052], [0, 0, 0], g);
    mk(boxGeo(0.022, 0.012, 0.006), P.cyan, [0, 0.062, 0.06], [0, 0, 0], g);
    mk(torusGeo(0.018, 0.004, 4, 8, Math.PI * 1.2), P.violetGlow, [0, 0.06, -0.195], [Math.PI / 2, 0, 0], g);
    // Grip with an exposed cyan cell.
    mk(rbGeo(0.046, 0.145, 0.066, 0.014), P.purpleDark, [0, -0.06, 0.04], [-0.22, 0, 0], g);
    mk(boxGeo(0.03, 0.055, 0.05), P.cyan, [0, -0.045, 0.075], [-0.22, 0, 0], g);
    // Sights.
    mk(boxGeo(0.008, 0.014, 0.008), P.cyan, [0, 0.112, -0.145], [0, 0, 0], g);
    mk(boxGeo(0.03, 0.012, 0.01), P.black, [0, 0.105, 0.03], [0, 0, 0], g);
    arm(g, side, [side * 0.02, -0.11, 0.06], [0.55, -side * 0.08, -side * 0.08], 0.32);
    group.add(g);
  };
  pistol(1);
  pistol(-1);

  const flash = makeFlash(group, new THREE.Vector3(0.085, 0.06, -0.225), 0.15);
  return {
    group,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.108, 0.0),
    muzzle: new THREE.Vector3(0.085, 0.06, -0.225),
    eject: new THREE.Vector3(0.085, 0.07, -0.02),
    flash,
    pose: {
      pos: new THREE.Vector3(0.205, -0.29, -0.45),
      rot: new THREE.Euler(0.06, 0.17, -0.02, 'YXZ'),
    },
  };
}

/* -------------------------------------------------------------------------- */
/* Per-skin geometry                                                          */
/* -------------------------------------------------------------------------- */

interface SkinAnchors {
  top: V3;
  front: V3;
  rear: V3;
  side: V3;
  body: V3;
}

function clearCosmetic(group: THREE.Group | undefined): void {
  if (!group) return;
  for (const child of [...group.children]) group.remove(child);
}

function accentMaterial(profile: SkinProfile): THREE.Material {
  return [P.goldLight, P.steel, P.brass, P.cyan][profile.accent % 4];
}

function darkMaterial(profile: SkinProfile): THREE.Material {
  return [P.gunmetal, P.purpleDark, P.black][profile.accent % 3];
}

function addSerialDetails(
  cosmetic: THREE.Group,
  profile: SkinProfile,
  base: [number, number, number],
  scale = 1,
): void {
  const trim = accentMaterial(profile);
  const count = 2 + (profile.seed % 3);
  for (let i = 0; i < count; i++) {
    const spread = ((profile.seed >>> (i * 5 + 3)) % 7) / 7 - 0.5;
    const depth = ((profile.seed >>> (i * 3 + 9)) % 5) / 5;
    const width = (0.007 + ((profile.seed >>> (i * 6 + 1)) % 3) * 0.003) * scale;
    mk(
      boxGeo(width, 0.009 * scale, 0.022 * scale),
      trim,
      [base[0] + spread * 0.06 * scale, base[1] + 0.035 * scale, base[2] + (0.04 - depth * 0.11) * scale],
      [0, 0, spread * 0.2],
      cosmetic,
    );
  }
}

function addSkinFrame(cosmetic: THREE.Group, profile: SkinProfile, a: SkinAnchors): void {
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  if (profile.frame === 'heavy') {
    mk(boxGeo(0.035, 0.07, 0.2), trim, [a.body[0] - 0.065, a.body[1] - 0.01, a.body[2] - 0.02], [0, 0, 0.04], cosmetic);
    mk(boxGeo(0.035, 0.07, 0.2), trim, [a.body[0] + 0.065, a.body[1] - 0.01, a.body[2] - 0.02], [0, 0, -0.04], cosmetic);
  } else if (profile.frame === 'split') {
    mk(boxGeo(0.018, 0.06, 0.08), trim, [a.body[0] - 0.065, a.body[1] + 0.015, a.body[2] - 0.04], [0, 0, 0.1], cosmetic);
    mk(boxGeo(0.018, 0.06, 0.08), dark, [a.body[0] + 0.065, a.body[1] + 0.015, a.body[2] - 0.04], [0, 0, -0.1], cosmetic);
  } else if (profile.frame === 'angular') {
    mk(coneGeo(0.055, 0.1, 4), trim, [a.body[0], a.body[1] + 0.02, a.body[2] - 0.03], [Math.PI / 2, 0, 0], cosmetic).scale.set(1, 1, 0.45);
  } else if (profile.frame === 'skeletal') {
    for (let i = -1; i <= 1; i++) mk(boxGeo(0.012, 0.012, 0.23), trim, [a.body[0] + i * 0.045, a.body[1] + 0.055, a.body[2] - 0.02], [0, 0, 0], cosmetic);
  } else if (profile.frame === 'compact') {
    mk(boxGeo(0.04, 0.055, 0.08), dark, [a.body[0] - 0.06, a.body[1], a.body[2] - 0.02], [0, 0, 0.08], cosmetic);
  } else if (profile.frame === 'long') {
    mk(boxGeo(0.028, 0.022, 0.12), trim, [a.body[0], a.body[1] + 0.07, a.body[2] - 0.05], [0, 0, 0], cosmetic);
  } else if (profile.frame === 'bullpup') {
    mk(boxGeo(0.055, 0.07, 0.14), dark, [0, a.body[1] - 0.01, a.body[2] + 0.12], [0, 0, 0], cosmetic);
  }
}

function addSkinTop(cosmetic: THREE.Group, profile: SkinProfile, a: SkinAnchors): void {
  if (profile.top === 'none') return;
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  const [x, y, z] = a.top;
  switch (profile.top) {
    case 'scope':
      mk(cylGeo(0.026, 0.03, 0.14, 8), dark, [x, y + 0.02, z], [Math.PI / 2, 0, 0], cosmetic);
      mk(cylGeo(0.035, 0.032, 0.025, 8), trim, [x, y + 0.02, z - 0.09], [Math.PI / 2, 0, 0], cosmetic);
      mk(cylGeo(0.018, 0.018, 0.006, 8), P.lens, [x, y + 0.02, z - 0.105], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.012, 0.018, 0.035), dark, [x - 0.025, y + 0.01, z], [0, 0, 0], cosmetic);
      mk(boxGeo(0.012, 0.018, 0.035), dark, [x + 0.025, y + 0.01, z], [0, 0, 0], cosmetic);
      break;
    case 'holo':
      mk(boxGeo(0.055, 0.02, 0.075), dark, [x, y + 0.012, z], [0, 0, 0], cosmetic);
      mk(boxGeo(0.04, 0.025, 0.008), P.glass, [x, y + 0.033, z - 0.02], [0, 0, 0], cosmetic);
      mk(boxGeo(0.046, 0.006, 0.015), trim, [x, y + 0.02, z + 0.035], [0, 0, 0], cosmetic);
      break;
    case 'carry':
      mk(boxGeo(0.06, 0.014, 0.2), dark, [x, y + 0.005, z], [0, 0, 0], cosmetic);
      mk(boxGeo(0.016, 0.035, 0.022), trim, [x, y - 0.015, z - 0.075], [0, 0, 0], cosmetic);
      mk(boxGeo(0.016, 0.035, 0.022), trim, [x, y - 0.015, z + 0.075], [0, 0, 0], cosmetic);
      break;
    case 'orb':
      mk(sphereGeo(0.032, 8, 6), P.cyan, [x, y + 0.02, z], [0, 0, 0], cosmetic);
      mk(torusGeo(0.042, 0.006, 4, 10), trim, [x, y + 0.02, z], [0, 0, 0], cosmetic);
      mk(boxGeo(0.012, 0.03, 0.012), dark, [x, y - 0.01, z], [0, 0, 0], cosmetic);
      break;
    case 'launcher':
      mk(cylGeo(0.025, 0.025, 0.13, 8), dark, [x, y - 0.09, z - 0.03], [Math.PI / 2, 0, 0], cosmetic);
      mk(cylGeo(0.031, 0.031, 0.025, 8), trim, [x, y - 0.09, z - 0.1], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.02, 0.025, 0.045), trim, [x, y - 0.065, z + 0.01], [0, 0, 0], cosmetic);
      break;
    default:
      mk(boxGeo(0.04, 0.012, 0.06), dark, [x, y, z], [0, 0, 0], cosmetic);
      for (let i = -1; i <= 1; i++) mk(boxGeo(0.008, 0.028, 0.008), trim, [x + i * 0.022, y + 0.015, z - 0.01], [0, 0, 0], cosmetic);
  }
}

function addSkinFront(cosmetic: THREE.Group, profile: SkinProfile, a: SkinAnchors): void {
  if (profile.front === 'none') return;
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  const [x, y, z] = a.front;
  switch (profile.front) {
    case 'suppressor':
      mk(cylGeo(0.032, 0.036, 0.2, 10), dark, [x, y, z - 0.04], [Math.PI / 2, 0, 0], cosmetic);
      for (let i = 0; i < 3; i++) mk(torusGeo(0.036, 0.005, 4, 8), trim, [x, y, z - 0.08 - i * 0.045], [Math.PI / 2, 0, 0], cosmetic);
      break;
    case 'brake':
      mk(boxGeo(0.07, 0.07, 0.07), trim, [x, y, z - 0.02], [0, 0, 0], cosmetic);
      for (let i = 0; i < 3; i++) mk(boxGeo(0.076, 0.012, 0.012), P.black, [x, y, z - 0.028 - i * 0.018], [0, 0, 0], cosmetic);
      break;
    case 'prongs':
      mk(cylGeo(0.035, 0.042, 0.06, 6), dark, [x, y, z - 0.02], [Math.PI / 2, 0, 0], cosmetic);
      for (let i = -1; i <= 1; i++) mk(coneGeo(0.012, 0.1, 4), trim, [x + i * 0.022, y, z - 0.09], [Math.PI / 2, 0, 0], cosmetic);
      break;
    case 'spike':
      mk(coneGeo(0.044, 0.15, 4), trim, [x, y, z - 0.07], [Math.PI / 2, 0, 0], cosmetic);
      mk(cylGeo(0.03, 0.04, 0.045, 6), dark, [x, y, z - 0.01], [Math.PI / 2, 0, 0], cosmetic);
      break;
    case 'coil':
      mk(cylGeo(0.04, 0.04, 0.09, 10), dark, [x, y, z - 0.02], [Math.PI / 2, 0, 0], cosmetic);
      for (let i = 0; i < 3; i++) mk(torusGeo(0.044, 0.009, 4, 10), P.cyan, [x, y, z - 0.04 - i * 0.025], [Math.PI / 2, 0, 0], cosmetic);
      break;
    case 'blade':
      mk(boxGeo(0.012, 0.075, 0.17), trim, [x - 0.04, y + 0.015, z - 0.04], [0.15, 0, 0], cosmetic);
      mk(coneGeo(0.02, 0.1, 3), P.steel, [x - 0.045, y + 0.02, z - 0.16], [Math.PI / 2, 0, 0], cosmetic);
      break;
  }
}

function addSkinStock(cosmetic: THREE.Group, profile: SkinProfile, a: SkinAnchors): void {
  if (profile.stock === 'none') return;
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  const [x, y, z] = a.rear;
  switch (profile.stock) {
    case 'solid':
      mk(boxGeo(0.06, 0.075, 0.14), trim, [x, y, z + 0.04], [0.02, 0, 0], cosmetic);
      mk(boxGeo(0.066, 0.025, 0.045), dark, [x, y - 0.04, z + 0.1], [0, 0, 0], cosmetic);
      break;
    case 'skeletal':
      for (let i = -1; i <= 1; i += 2) mk(boxGeo(0.012, 0.012, 0.17), trim, [x + i * 0.026, y + 0.015, z + 0.05], [0.08, 0, 0], cosmetic);
      mk(boxGeo(0.06, 0.065, 0.022), dark, [x, y, z + 0.14], [0.08, 0, 0], cosmetic);
      break;
    case 'folded':
      mk(boxGeo(0.045, 0.055, 0.11), dark, [x + 0.025, y + 0.02, z + 0.03], [0.15, 0.28, 0], cosmetic);
      mk(torusGeo(0.022, 0.006, 4, 8), trim, [x + 0.005, y, z], [0, Math.PI / 2, 0], cosmetic);
      break;
    case 'twin':
      for (let i = -1; i <= 1; i += 2) mk(boxGeo(0.014, 0.014, 0.18), trim, [x + i * 0.03, y + 0.005, z + 0.06], [0, 0, 0], cosmetic);
      mk(boxGeo(0.05, 0.07, 0.035), dark, [x, y, z + 0.14], [0, 0, 0], cosmetic);
      break;
    case 'fin':
      mk(coneGeo(0.05, 0.16, 3), trim, [x, y + 0.02, z + 0.09], [Math.PI / 2, 0, 0], cosmetic).scale.set(0.5, 1, 1);
      break;
    case 'ring':
      mk(torusGeo(0.042, 0.008, 4, 12), trim, [x, y + 0.01, z + 0.07], [0, Math.PI / 2, 0], cosmetic);
      mk(boxGeo(0.012, 0.05, 0.1), dark, [x, y, z + 0.04], [0, 0, 0], cosmetic);
      break;
  }
}

function addSkinSide(cosmetic: THREE.Group, profile: SkinProfile, a: SkinAnchors): void {
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  const [x, y, z] = a.side;
  switch (profile.side) {
    case 'canister':
      mk(cylGeo(0.026, 0.026, 0.11, 8), P.cyan, [x, y - 0.03, z], [0, 0, Math.PI / 2], cosmetic);
      mk(cylGeo(0.03, 0.03, 0.018, 8), trim, [x + 0.045, y - 0.03, z], [0, 0, Math.PI / 2], cosmetic);
      mk(boxGeo(0.03, 0.02, 0.025), dark, [x - 0.04, y - 0.03, z], [0, 0, 0], cosmetic);
      break;
    case 'rail':
      mk(boxGeo(0.018, 0.012, 0.15), dark, [x, y - 0.02, z], [0, 0, 0], cosmetic);
      for (let i = 0; i < profile.detailCount - 2; i++) mk(boxGeo(0.02, 0.012, 0.012), trim, [x, y - 0.02, z - 0.05 + i * 0.025], [0, 0, 0], cosmetic);
      break;
    case 'fins':
      for (let i = 0; i < profile.detailCount - 2; i++) mk(coneGeo(0.018, 0.07, 3), trim, [x + 0.02, y - 0.015, z - 0.05 + i * 0.035], [0, 0, -0.45], cosmetic);
      break;
    case 'chain':
      for (let i = 0; i < 3; i++) mk(torusGeo(0.018, 0.005, 4, 8), trim, [x + 0.01, y - 0.035, z - 0.03 + i * 0.03], [0, Math.PI / 2, 0], cosmetic);
      break;
    case 'orb':
      mk(sphereGeo(0.027, 8, 6), P.cyan, [x + 0.015, y - 0.025, z], [0, 0, 0], cosmetic);
      mk(torusGeo(0.038, 0.006, 4, 8), trim, [x + 0.015, y - 0.025, z], [0, Math.PI / 2, 0], cosmetic);
      break;
    case 'spikes':
      for (let i = 0; i < profile.detailCount - 2; i++) mk(coneGeo(0.016, 0.06, 4), trim, [x + 0.025, y - 0.02, z - 0.05 + i * 0.04], [0, 0, -0.9], cosmetic);
      break;
    case 'mag':
      mk(boxGeo(0.038, 0.11, 0.07), trim, [x + 0.02, y - 0.09, z + 0.02], [-0.18, 0, 0], cosmetic);
      mk(boxGeo(0.042, 0.02, 0.076), dark, [x + 0.02, y - 0.15, z + 0.03], [-0.18, 0, 0], cosmetic);
      break;
  }
}

function addSkinCharm(cosmetic: THREE.Group, profile: SkinProfile, a: SkinAnchors): void {
  if (profile.charm === 'none') return;
  const trim = accentMaterial(profile);
  const [x, y, z] = a.side;
  const px = x + 0.008;
  const py = y - 0.082;
  const pz = z - 0.01;
  // Mount plate sits on the receiver surface, so the chain always has a real
  // attachment point instead of hanging in the air under the gun.
  mk(boxGeo(0.016, 0.02, 0.02), darkMaterial(profile), [x + 0.003, y - 0.004, pz], [0, 0, 0], cosmetic);
  mk(boxGeo(0.005, 0.07, 0.005), trim, [px, py + 0.038, pz], [0, 0, 0], cosmetic);
  switch (profile.charm) {
    case 'diamond':
      mk(octaGeo(0.018), trim, [px, py, pz], [0, 0, 0], cosmetic);
      break;
    case 'ring':
      mk(torusGeo(0.017, 0.004, 4, 8), trim, [px, py, pz], [0, Math.PI / 2, 0], cosmetic);
      break;
    case 'bolt':
      mk(coneGeo(0.012, 0.04, 3), trim, [px, py - 0.01, pz], [0, 0, 0.25], cosmetic);
      break;
    case 'drop':
      mk(sphereGeo(0.015, 6, 5), P.cyan, [px, py, pz], [0, 0, 0], cosmetic).scale.set(0.8, 1.4, 0.8);
      break;
  }
}

function addSkinChassis(
  cosmetic: THREE.Group,
  profile: SkinProfile,
  a: SkinAnchors,
  weapon: WeaponId,
  sig: SkinSignature,
): void {
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  const scale =
    weapon === 'handgun' || weapon === 'revolver' ? 0.55 : weapon === 'energy' ? 0.82 : 1;
  const jitter = 1 + (profile.lengthJitter - 1) * 0.8;
  const [x, y, z] = a.body;
  // The signature dimensions now drive the shell: two finishes that roll a
  // different receiver length or barrel radius get visibly different bodies.
  const width = (0.094 + sig.bodyH * 0.026) * scale;
  const height = (0.076 + sig.bodyH * 0.058) * scale;
  // The anchor is the middle of the receiver, so a longer shell grows forward
  // and still overlaps the base. It can never start behind the grip and float.
  const length = (0.2 + sig.bodyLen * 0.12) * scale * jitter;
  const side = width * 0.43;
  const frontZ = z - length * 0.16;

  if (profile.frame === 'heavy') {
    for (const dir of [-1, 1]) {
      mk(boxGeo(0.026 * scale, height, length), trim, [x + dir * side, y + 0.018, frontZ], [0, 0, dir * 0.06], cosmetic);
      mk(boxGeo(0.018 * scale, 0.022, length * 0.8), dark, [x + dir * (side + 0.02 * scale), y + height * 0.55, frontZ], [0, 0, 0], cosmetic);
    }
    mk(boxGeo(width * 0.84, 0.026, length * 0.9), dark, [x, y + height * 0.85, frontZ], [0, 0, 0], cosmetic);
  } else if (profile.frame === 'long') {
    mk(boxGeo(width * 0.9, 0.018, length), dark, [x, y + height * 0.85, frontZ], [0, 0, 0], cosmetic);
    mk(boxGeo(width * 0.8, 0.016, length * 0.76), trim, [x, y + height * 1.02, frontZ - 0.01], [0, 0, 0], cosmetic);
    for (const dir of [-1, 1]) mk(boxGeo(0.012, 0.05, length * 0.7), trim, [x + dir * side, y + 0.015, frontZ], [0, 0, 0], cosmetic);
  } else if (profile.frame === 'compact') {
    for (const dir of [-1, 1]) {
      mk(boxGeo(0.034 * scale, height * 1.15, length * 0.72), dark, [x + dir * side, y + 0.015, frontZ], [0, 0, dir * 0.2], cosmetic);
      mk(boxGeo(0.012, 0.012, length * 0.8), trim, [x + dir * side, y + height * 0.55, frontZ], [0, 0, 0], cosmetic);
    }
  } else if (profile.frame === 'split') {
    for (const dir of [-1, 1]) mk(boxGeo(0.016, height * 0.8, length), trim, [x + dir * side, y + 0.02, frontZ], [0, 0, 0], cosmetic);
    mk(boxGeo(width * 0.12, 0.018, length * 0.65), P.cyan, [x, y + height * 0.55, frontZ], [0, 0, 0], cosmetic);
  } else if (profile.frame === 'angular') {
    mk(coneGeo(0.06 * scale, 0.2 * scale, 4), trim, [x, y + 0.04, frontZ], [Math.PI / 2, 0, Math.PI / 4], cosmetic).scale.set(1.1, 1, 0.75);
    mk(boxGeo(width * 0.8, 0.02, length * 0.7), dark, [x, y + height * 0.8, frontZ + 0.03], [0.08, 0, 0], cosmetic);
  } else if (profile.frame === 'skeletal') {
    for (const dir of [-1, 1]) {
      mk(boxGeo(0.012, 0.012, length * 0.9), trim, [x + dir * side, y + 0.015, frontZ], [0, 0, 0], cosmetic);
      mk(boxGeo(0.012, 0.012, length * 0.9), trim, [x + dir * side, y + height * 0.65, frontZ], [0, 0, 0], cosmetic);
    }
    for (let i = 0; i < 3; i++) mk(boxGeo(width * 0.55, 0.009, 0.012), trim, [x, y + 0.008 + i * 0.028, frontZ - length * 0.25 + i * 0.07], [0, 0, 0], cosmetic);
  } else if (profile.frame === 'bullpup') {
    mk(boxGeo(width * 1.08, height * 1.12, 0.11 * scale), dark, [x, y + 0.02, z + 0.15 * scale], [0, 0, 0], cosmetic);
    mk(boxGeo(width * 0.7, 0.014, 0.1 * scale), trim, [x, y + height * 0.72, z + 0.15 * scale], [0, 0, 0], cosmetic);
  } else {
    // Standard-profile finishes get a strap and notched receiver ears, so even
    // this frame is structurally different from the bare base weapon.
    mk(boxGeo(width * 0.94, 0.016, length * 0.6), trim, [x, y + height * 0.7, frontZ], [0, 0, 0], cosmetic);
    for (const dir of [-1, 1]) mk(boxGeo(0.012, 0.04, 0.06), dark, [x + dir * side, y + 0.03, frontZ - length * 0.2], [0, 0, 0], cosmetic);
  }
  for (let i = 0; i < profile.detailCount - 2; i++) {
    mk(boxGeo(0.009, 0.009, 0.026), trim, [x - width * 0.3 + i * 0.018, y + height * 0.72, frontZ + length * 0.22], [0, 0, 0], cosmetic);
  }
  // A lit signature line along both flanks. It follows the finish's accent and
  // gives every skin a deliberate, readable edge instead of a flat side plate.
  for (const dir of [-1, 1]) {
    mk(boxGeo(0.006, 0.012, length * 0.66), P.cyan, [x + dir * (side + 0.006), y + height * 0.18, frontZ + length * 0.06], [0, 0, 0], cosmetic);
    mk(boxGeo(0.008, 0.008, 0.02), trim, [x + dir * (side + 0.007), y + height * 0.18, frontZ + length * 0.36], [0, 0, 0], cosmetic);
  }
}

/* ========================================================================== */
/* Signature model                                                            */
/* ========================================================================== */

/**
 * The finish's own weapon body. The base viewmodel is only a proportions rig;
 * this is the part that makes a Drum Gun a drum-fed tommy gun, a Hyper Sniper
 * a white angular rail, a Pixel Sniper a stack of voxels, and a Cactus Shotgun
 * an armoured succulent. Everything is built from the shared primitives and
 * palette materials, so `setSkin`, `setWrap` and the showcase clone path keep
 * working unchanged.
 */
function addSignatureGun(
  cosmetic: THREE.Group,
  sig: SkinSignature,
  profile: SkinProfile,
  weapon: WeaponId,
  a: SkinAnchors,
): void {
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  const [bx, by, bz] = a.body;
  const [fx, fy, fz] = a.front;
  const [rx, ry, rz] = a.rear;
  const [tx, ty, tz] = a.top;

  switch (sig.archetype) {
    /* ------------------------------------------------------------- AK / wood */
    case 'ak':
      mk(boxGeo(0.072, 0.088, 0.17), P.wood, [rx, ry + 0.005, rz + 0.055], [0.03, 0, 0], cosmetic);
      mk(boxGeo(0.05, 0.02, 0.13), P.wood, [rx, ry + 0.052, rz + 0.04], [0.06, 0, 0], cosmetic);
      mk(boxGeo(0.085, 0.078, 0.17), P.wood, [fx * 0.4, fy + 0.005, fz + 0.11], [0, 0, 0], cosmetic);
      mk(boxGeo(0.088, 0.014, 0.15), P.goldDark, [0, fy + 0.046, fz + 0.11], [0, 0, 0], cosmetic);
      mk(cylGeo(0.014, 0.014, 0.2, 8), P.goldDark, [0, fy + 0.062, fz + 0.14], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.052, 0.075, 0.05), P.gold, [bx, by - 0.07, bz + 0.015], [0.3, 0, 0], cosmetic);
      mk(boxGeo(0.046, 0.075, 0.045), P.goldDark, [bx, by - 0.145, bz + 0.055], [0.46, 0, 0], cosmetic);
      mk(boxGeo(0.03, 0.022, 0.05), P.black, [tx, ty - 0.01, tz + 0.13], [0, 0, 0], cosmetic);
      break;

    /* ------------------------------------------------------------ drum + wood */
    case 'drum':
      mk(boxGeo(0.075, 0.09, 0.18), P.wood, [rx, ry + 0.004, rz + 0.05], [0.02, 0, 0], cosmetic);
      mk(boxGeo(0.082, 0.075, 0.2), P.wood, [0, fy + 0.002, fz + 0.12], [0, 0, 0], cosmetic);
      mk(boxGeo(0.03, 0.03, 0.16), P.goldLight, [0, fy + 0.05, fz + 0.12], [0, 0, 0], cosmetic);
      mk(cylGeo(0.1, 0.1, 0.05, 16), P.gold, [bx, by - 0.115, bz + 0.03], [0, 0, Math.PI / 2], cosmetic);
      mk(cylGeo(0.055, 0.055, 0.056, 14), P.goldDark, [bx, by - 0.115, bz + 0.03], [0, 0, Math.PI / 2], cosmetic);
      mk(cylGeo(0.02, 0.02, 0.062, 10), P.goldLight, [bx, by - 0.115, bz + 0.03], [0, 0, Math.PI / 2], cosmetic);
      mk(boxGeo(0.05, 0.09, 0.045), P.gold, [bx, by - 0.045, bz + 0.02], [0.16, 0, 0], cosmetic);
      mk(cylGeo(0.018, 0.022, 0.12, 8), P.wood, [0, fy - 0.02, fz + 0.03], [0.12, 0, 0], cosmetic);
      break;

    /* --------------------------------------------------------------- bullpup */
    case 'bullpup':
      mk(boxGeo(0.095, 0.115, 0.24), dark, [0, by + 0.005, bz + 0.16], [0, 0, 0], cosmetic);
      mk(boxGeo(0.1, 0.028, 0.2), trim, [0, by + 0.062, bz + 0.15], [0, 0, 0], cosmetic);
      mk(boxGeo(0.06, 0.05, 0.09), P.black, [0, by + 0.105, bz + 0.1], [0, 0, 0], cosmetic);
      mk(boxGeo(0.05, 0.03, 0.09), P.glass, [0, by + 0.136, bz + 0.1], [0, 0, 0], cosmetic);
      mk(boxGeo(0.048, 0.09, 0.055), P.gold, [0, by - 0.09, bz + 0.18], [0.14, 0, 0], cosmetic);
      for (const s of [-1, 1]) {
        mk(boxGeo(0.022, 0.055, 0.16), trim, [s * 0.07, by - 0.005, bz - 0.02], [0, 0, s * 0.06], cosmetic);
      }
      mk(cylGeo(0.03, 0.034, 0.07, 10), P.goldLight, [0, fy + 0.02, fz - 0.01], [Math.PI / 2, 0, 0], cosmetic);
      break;

    /* ----------------------------------------------------------------- hyper */
    case 'hyper':
      for (const s of [-1, 1]) {
        const plate = mk(coneGeo(0.055, 0.42, 4), trim, [s * 0.075, by + 0.01, bz - 0.06], [Math.PI / 2, 0, Math.PI / 4], cosmetic);
        plate.scale.set(0.55, 1, 0.32);
        mk(boxGeo(0.008, 0.012, 0.3), P.cyan, [s * 0.088, by - 0.04, bz - 0.03], [0, 0, 0], cosmetic);
      }
      mk(boxGeo(0.11, 0.02, 0.16), P.ceramic, [0, by + 0.075, bz - 0.02], [0, 0, 0], cosmetic);
      mk(cylGeo(0.036, 0.04, 0.11, 10), P.cyan, [0, fy + 0.02, fz - 0.03], [Math.PI / 2, 0, 0], cosmetic);
      mk(torusGeo(0.045, 0.008, 4, 12), P.ceramicShade, [0, fy + 0.02, fz - 0.09], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.07, 0.055, 0.06), dark, [0, by - 0.085, bz + 0.01], [0.2, 0, 0], cosmetic);
      break;

    /* ----------------------------------------------------------------- pixel */
    case 'pixel': {
      for (let i = 0; i < 7; i++) {
        const w = 0.05 + ((profile.seed >>> (i * 3)) % 4) * 0.012;
        const h = 0.035 + ((profile.seed >>> (i * 2 + 1)) % 3) * 0.014;
        mk(
          boxGeo(w, h, 0.055),
          i % 2 ? P.goldLight : P.gold,
          [((i % 2) - 0.5) * 0.02, by + 0.055 - (i % 3) * 0.028, bz + 0.14 - i * 0.05],
          [0, 0, 0],
          cosmetic,
        );
      }
      mk(boxGeo(0.075, 0.06, 0.075), P.goldDark, [0, by - 0.075, bz + 0.02], [0.12, 0, 0], cosmetic);
      mk(boxGeo(0.06, 0.058, 0.09), P.black, [0, ty + 0.02, tz + 0.03], [0, 0, 0], cosmetic);
      mk(boxGeo(0.042, 0.04, 0.008), P.lens, [0, ty + 0.02, tz - 0.02], [0, 0, 0], cosmetic);
      mk(cylGeo(0.04, 0.04, 0.07, 8), P.gold, [0, fy + 0.02, fz - 0.02], [Math.PI / 2, 0, 0], cosmetic);
      break;
    }

    /* ---------------------------------------------------------------- cosmic */
    case 'cosmic':
      mk(torusGeo(0.12, 0.009, 4, 18), P.cyan, [0, by + 0.01, bz + 0.01], [0, 0, 0], cosmetic);
      mk(torusGeo(0.095, 0.007, 4, 16), trim, [0, by + 0.01, bz + 0.01], [Math.PI / 2, 0, 0.3], cosmetic);
      mk(torusGeo(0.15, 0.005, 4, 20), P.violetGlow, [0, by + 0.01, bz + 0.01], [0.5, 0, 0], cosmetic);
      mk(sphereGeo(0.085, 10, 8), dark, [0, by + 0.02, bz + 0.02], [0, 0, 0], cosmetic);
      mk(sphereGeo(0.05, 12, 10), P.violetGlow, [0, by + 0.02, bz - 0.06], [0, 0, 0], cosmetic);
      mk(cylGeo(0.014, 0.018, 0.36, 8), P.steel, [0, fy + 0.03, fz + 0.04], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.05, 0.09, 0.06), dark, [0, by - 0.1, bz + 0.05], [0.24, 0, 0], cosmetic);
      break;

    /* --------------------------------------------------------------- balloon */
    case 'balloon': {
      const colors: THREE.Material[] = [P.goldLight, P.cyan, P.red, P.gold, P.ceramic];
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const dist = 0.07 + (i % 3) * 0.028;
        mk(
          sphereGeo(0.042 + (i % 3) * 0.01, 10, 8),
          colors[i % colors.length],
          [fx + Math.cos(ang) * dist, fy + 0.06 + Math.sin(ang) * dist * 0.7, fz - 0.06 - (i % 2) * 0.05],
          [0, 0, 0],
          cosmetic,
        );
        mk(boxGeo(0.004, 0.004, 0.1), P.ceramicShade, [fx * 0.5, fy + 0.01, fz + 0.02], [0, Math.cos(ang) * 0.3, 0], cosmetic);
      }
      mk(boxGeo(0.07, 0.07, 0.11), trim, [0, by + 0.01, bz + 0.04], [0, 0, 0], cosmetic);
      break;
    }

    /* ---------------------------------------------------------------- cactus */
    case 'cactus':
      for (const s of [-1, 1]) {
        mk(boxGeo(0.02, 0.1, 0.24), P.olive, [s * 0.072, by + 0.01, bz - 0.03], [0, 0, s * 0.05], cosmetic);
        for (let i = 0; i < 4; i++) {
          mk(coneGeo(0.012, 0.055, 4), P.ceramic, [s * 0.085, by + 0.045, bz + 0.06 - i * 0.055], [0, 0, s * -1.1], cosmetic);
        }
      }
      for (let i = 0; i < 5; i++) {
        mk(coneGeo(0.014, 0.065, 4), P.ceramic, [0, ty + 0.02, tz + 0.1 - i * 0.055], [-0.25, 0, 0], cosmetic);
      }
      mk(cylGeo(0.035, 0.04, 0.09, 8), P.olive, [0, fy + 0.015, fz - 0.01], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.055, 0.075, 0.06), P.olive, [0, by - 0.085, bz + 0.03], [0.18, 0, 0], cosmetic);
      break;

    /* ---------------------------------------------------------------- camera */
    case 'camera':
      mk(boxGeo(0.11, 0.11, 0.14), P.gunmetal, [0, by + 0.01, bz + 0.02], [0, 0, 0], cosmetic);
      mk(cylGeo(0.058, 0.064, 0.14, 14), P.black, [0, by + 0.015, fz + 0.06], [Math.PI / 2, 0, 0], cosmetic);
      mk(cylGeo(0.05, 0.05, 0.016, 14), P.lens, [0, by + 0.015, fz - 0.012], [Math.PI / 2, 0, 0], cosmetic);
      mk(cylGeo(0.066, 0.066, 0.02, 14), P.steel, [0, by + 0.015, fz + 0.0], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.075, 0.045, 0.05), P.ceramic, [0, by + 0.09, bz + 0.02], [0, 0, 0], cosmetic);
      mk(boxGeo(0.05, 0.03, 0.012), P.lens, [0, by + 0.09, bz - 0.01], [0, 0, 0], cosmetic);
      mk(boxGeo(0.03, 0.03, 0.12), P.ceramicShade, [0.07, by - 0.02, bz + 0.04], [0, 0, 0], cosmetic);
      break;

    /* ------------------------------------------------------------------ tech */
    case 'tech':
      mk(boxGeo(0.09, 0.075, 0.2), dark, [0, by + 0.03, bz + 0.0], [0, 0, 0], cosmetic);
      mk(boxGeo(0.07, 0.055, 0.008), P.cyan, [0, by + 0.04, bz - 0.085], [0, 0, 0], cosmetic);
      for (let i = 0; i < 3; i++) {
        mk(cylGeo(0.006, 0.006, 0.2, 6), P.cyan, [0.06, by - 0.02 + i * 0.016, bz + 0.03], [Math.PI / 2, 0, 0], cosmetic);
      }
      mk(boxGeo(0.02, 0.02, 0.02), P.goldLight, [-0.05, by + 0.11, bz + 0.06], [0, 0, 0], cosmetic);
      mk(boxGeo(0.05, 0.02, 0.12), P.goldDark, [0, fy + 0.055, fz + 0.1], [0, 0, 0], cosmetic);
      mk(boxGeo(0.06, 0.09, 0.055), P.black, [0, by - 0.085, bz + 0.02], [0.22, 0, 0], cosmetic);
      break;

    /* ------------------------------------------------------------------ aqua */
    case 'aqua':
      mk(sphereGeo(0.07, 12, 10), P.glass, [0, by + 0.08, bz + 0.03], [0, 0, 0], cosmetic);
      mk(sphereGeo(0.045, 10, 8), P.cyan, [0.06, by + 0.02, bz - 0.02], [0, 0, 0], cosmetic);
      mk(sphereGeo(0.032, 8, 6), P.cyan, [-0.06, by + 0.05, bz + 0.06], [0, 0, 0], cosmetic);
      mk(boxGeo(0.075, 0.06, 0.14), P.glass, [0, by - 0.02, bz + 0.02], [0, 0, 0], cosmetic);
      mk(cylGeo(0.045, 0.05, 0.08, 10), P.cyan, [0, fy + 0.02, fz + 0.0], [Math.PI / 2, 0, 0], cosmetic);
      break;

    /* ----------------------------------------------------------------- money */
    case 'money':
      mk(boxGeo(0.055, 0.13, 0.075), P.olive, [bx - 0.05, by - 0.05, bz + 0.03], [0, 0, 0.12], cosmetic);
      mk(boxGeo(0.055, 0.13, 0.075), P.olive, [bx, by - 0.07, bz + 0.04], [0, 0, -0.06], cosmetic);
      mk(boxGeo(0.055, 0.13, 0.075), P.olive, [bx + 0.05, by - 0.05, bz + 0.03], [0, 0, -0.14], cosmetic);
      mk(boxGeo(0.058, 0.018, 0.08), P.goldLight, [bx, by - 0.01, bz + 0.04], [0, 0, 0], cosmetic);
      mk(boxGeo(0.09, 0.03, 0.1), P.gold, [0, ty + 0.01, tz + 0.02], [0, 0, 0], cosmetic);
      mk(cylGeo(0.04, 0.045, 0.08, 10), P.gold, [0, fy + 0.02, fz + 0.0], [Math.PI / 2, 0, 0], cosmetic);
      break;

    /* ----------------------------------------------------------------- candy */
    case 'candy': {
      const colors: THREE.Material[] = [P.ceramic, P.cyan, P.goldLight, P.red];
      for (let i = 0; i < 5; i++) {
        mk(sphereGeo(0.035 + (i % 2) * 0.012, 9, 7), colors[i % colors.length], [-0.04 + i * 0.02, by + 0.085, bz + 0.1 - i * 0.045], [0, 0, 0], cosmetic);
      }
      mk(boxGeo(0.08, 0.08, 0.15), P.ceramic, [0, by + 0.01, bz + 0.02], [0, 0, 0], cosmetic);
      mk(cylGeo(0.042, 0.05, 0.08, 10), P.goldLight, [0, fy + 0.02, fz - 0.01], [Math.PI / 2, 0, 0], cosmetic);
      break;
    }

    /* ----------------------------------------------------------------- flame */
    case 'flame':
      for (let i = 0; i < 5; i++) {
        mk(coneGeo(0.02, 0.09, 4), P.cyan, [-0.04 + (i % 3) * 0.04, ty + 0.03, tz + 0.08 - i * 0.05], [-0.3, 0, 0], cosmetic);
      }
      mk(boxGeo(0.07, 0.04, 0.16), P.black, [0, by - 0.06, bz - 0.05], [0, 0, 0], cosmetic);
      mk(cylGeo(0.05, 0.055, 0.1, 10), P.cyan, [0, fy + 0.02, fz + 0.0], [Math.PI / 2, 0, 0], cosmetic);
      break;

    default:
      // Any remaining finish still gets a heavier, re-proportioned shell so it
      // never shows the bare standard receiver.
      mk(boxGeo(0.1, sig.bodyH > 0.5 ? 0.12 : 0.09, 0.2 + sig.bodyLen * 0.12), dark, [0, by + 0.01, bz + 0.02], [0, 0, 0], cosmetic);
      mk(boxGeo(0.012, 0.02, 0.16), trim, [0.052, by + 0.04, bz + 0.0], [0, 0, 0], cosmetic);
      mk(boxGeo(0.012, 0.02, 0.16), trim, [-0.052, by + 0.04, bz + 0.0], [0, 0, 0], cosmetic);
      break;
  }
  void weapon;
}

function addSignatureMelee(cosmetic: THREE.Group, sig: SkinSignature, profile: SkinProfile): void {
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  switch (sig.archetype) {
    case 'saber':
      mk(boxGeo(0.018, 0.05, 0.1), P.gold, [0, 0.005, 0.06], [0, 0, 0], cosmetic);
      mk(torusGeo(0.045, 0.008, 4, 12), P.goldLight, [0, 0.01, -0.02], [0, 0, 0], cosmetic);
      mk(boxGeo(0.022, 0.012, 0.42), P.cyan, [0, 0.02, -0.24], [0, 0, 0], cosmetic);
      mk(boxGeo(0.012, 0.004, 0.4), P.ceramic, [0, 0.028, -0.24], [0, 0, 0], cosmetic);
      mk(coneGeo(0.012, 0.06, 4), P.cyan, [0, 0.02, -0.47], [Math.PI / 2, 0, 0], cosmetic);
      break;
    case 'katana':
      // Grip and wrap rings run along the blade axis (Z), matching the base
      // katana. They were built across X, so the finish read as a crossbar.
      mk(cylGeo(0.03, 0.032, 0.16, 8), dark, [0, 0.0, 0.05], [Math.PI / 2, 0, 0], cosmetic);
      for (let i = 0; i < 4; i++) mk(torusGeo(0.032, 0.005, 4, 10), trim, [0, 0.0, -0.01 + i * 0.032], [0, 0, 0], cosmetic);
      mk(torusGeo(0.05, 0.009, 4, 14), P.gold, [0, 0.0, -0.06], [0, 0, 0], cosmetic);
      mk(boxGeo(0.012, 0.03, 0.34), P.steel, [0, 0.02, -0.24], [0, 0, 0], cosmetic);
      mk(boxGeo(0.006, 0.012, 0.32), trim, [0.008, 0.03, -0.24], [0, 0, 0], cosmetic);
      break;
    case 'balisong':
      mk(boxGeo(0.03, 0.026, 0.2), dark, [-0.022, 0.0, 0.06], [0, 0, 0], cosmetic);
      mk(boxGeo(0.03, 0.026, 0.2), trim, [0.022, 0.0, 0.06], [0, 0, 0], cosmetic);
      mk(cylinderZX(0.012, 0.05), P.goldLight, [0, 0.0, -0.05], [0, 0, 0], cosmetic);
      mk(boxGeo(0.014, 0.02, 0.26), P.steel, [0, 0.02, -0.2], [0, 0, 0], cosmetic);
      break;
    case 'karambit':
      mk(torusGeo(0.05, 0.01, 4, 14), trim, [0, 0.0, 0.12], [0, Math.PI / 2, 0], cosmetic);
      mk(boxGeo(0.028, 0.035, 0.12), dark, [0, 0.0, 0.02], [0, 0, 0], cosmetic);
      mk(coneGeo(0.03, 0.2, 4), P.steel, [0.02, 0.02, -0.16], [Math.PI / 2, 0, 0.5], cosmetic);
      mk(coneGeo(0.016, 0.14, 4), trim, [0.05, 0.04, -0.28], [Math.PI / 2, 0, 1.1], cosmetic);
      break;
    case 'chancla':
      mk(boxGeo(0.16, 0.03, 0.4), P.wood, [0, 0.0, -0.08], [0, 0, 0], cosmetic);
      mk(boxGeo(0.15, 0.012, 0.38), dark, [0, 0.02, -0.08], [0, 0, 0], cosmetic);
      mk(boxGeo(0.02, 0.02, 0.14), trim, [0, 0.03, -0.02], [0, 0.5, 0], cosmetic);
      mk(boxGeo(0.02, 0.02, 0.14), trim, [0, 0.03, -0.02], [0, -0.5, 0], cosmetic);
      break;
    case 'axe':
      mk(cylGeo(0.02, 0.022, 0.46, 8), P.wood, [0, 0.0, -0.02], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.03, 0.12, 0.14), P.steel, [0, 0.07, -0.2], [0, 0, 0], cosmetic);
      mk(boxGeo(0.014, 0.06, 0.16), trim, [0, 0.07, -0.2], [0, 0, 0], cosmetic);
      mk(boxGeo(0.05, 0.035, 0.05), dark, [0, 0.02, -0.2], [0, 0, 0], cosmetic);
      break;
    case 'scythe':
      mk(cylGeo(0.018, 0.02, 0.6, 8), P.wood, [0, -0.01, 0.02], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.05, 0.06, 0.06), dark, [0, 0.02, -0.28], [0, 0, 0], cosmetic);
      mk(coneGeo(0.04, 0.24, 3), P.steel, [0.06, 0.05, -0.36], [Math.PI / 2, 0, 1.2], cosmetic);
      mk(boxGeo(0.012, 0.02, 0.2), trim, [0.07, 0.06, -0.35], [0, 0, 0], cosmetic);
      break;
    case 'spear':
      mk(cylGeo(0.016, 0.018, 0.66, 8), P.wood, [0, 0.0, 0.03], [Math.PI / 2, 0, 0], cosmetic);
      mk(coneGeo(0.035, 0.18, 4), P.steel, [0, 0.0, -0.36], [Math.PI / 2, 0, 0], cosmetic);
      mk(torusGeo(0.03, 0.006, 4, 10), trim, [0, 0.0, -0.27], [0, Math.PI / 2, 0], cosmetic);
      break;
    case 'saw':
      mk(boxGeo(0.07, 0.11, 0.14), trim, [0, 0.0, 0.04], [0, 0, 0], cosmetic);
      mk(cylGeo(0.03, 0.03, 0.06, 8), dark, [0.04, 0.02, 0.06], [0, 0, Math.PI / 2], cosmetic);
      mk(boxGeo(0.03, 0.16, 0.36), P.steel, [0, 0.02, -0.22], [0, 0, 0], cosmetic);
      for (let i = 0; i < 8; i++) {
        mk(coneGeo(0.014, 0.045, 3), P.ceramic, [0, 0.11, -0.06 - i * 0.045], [0, 0, 0], cosmetic);
      }
      mk(boxGeo(0.02, 0.012, 0.3), trim, [0.02, 0.062, -0.22], [0, 0, 0], cosmetic);
      break;
    case 'hammer':
      mk(cylGeo(0.022, 0.024, 0.36, 8), P.wood, [0, -0.02, -0.02], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.14, 0.14, 0.16), P.steel, [0, 0.06, -0.2], [0, 0, 0], cosmetic);
      mk(boxGeo(0.15, 0.03, 0.17), trim, [0, 0.06, -0.2], [0, 0, 0], cosmetic);
      mk(boxGeo(0.05, 0.05, 0.05), dark, [0, 0.02, -0.2], [0, 0, 0], cosmetic);
      break;
    case 'shovel':
      // Shaft along Z so the D-grip and blade sit on the same axis as the base
      // trowel. The old shaft crossed the gun sideways and the grip cap floated.
      mk(cylGeo(0.018, 0.02, 0.34, 8), P.wood, [0, 0.03, 0.06], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.1, 0.02, 0.05), dark, [0, 0.03, 0.225], [0, 0, 0], cosmetic);
      mk(boxGeo(0.12, 0.02, 0.2), P.steel, [0, 0.02, -0.18], [0, 0, 0], cosmetic);
      mk(coneGeo(0.08, 0.14, 4), P.steel, [0, 0.02, -0.32], [Math.PI / 2, 0, Math.PI / 4], cosmetic).scale.set(1, 1, 0.4);
      mk(boxGeo(0.1, 0.008, 0.18), trim, [0, 0.03, -0.18], [0, 0, 0], cosmetic);
      mk(boxGeo(0.05, 0.03, 0.06), dark, [0, 0.02, 0.2], [0, 0, 0], cosmetic);
      break;
    case 'cleaver':
    default:
      mk(boxGeo(0.12, 0.035, 0.28), P.steel, [0, 0.015, -0.14], [0, 0, 0], cosmetic);
      mk(boxGeo(0.13, 0.01, 0.24), trim, [0, 0.004, -0.14], [0, 0, 0], cosmetic);
      mk(cylGeo(0.028, 0.028, 0.12, 8), dark, [-0.05, 0.0, 0.08], [0, 0, Math.PI / 2], cosmetic);
      break;
  }
}

function addSignatureGrenade(cosmetic: THREE.Group, sig: SkinSignature, profile: SkinProfile): void {
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  const y = 0.115;
  switch (sig.archetype) {
    case 'bulb':
      mk(sphereGeo(0.085, 12, 10), P.glass, [0, y, -0.02], [0, 0, 0], cosmetic);
      mk(sphereGeo(0.04, 8, 6), P.cyan, [0, y, -0.02], [0, 0, 0], cosmetic);
      mk(cylGeo(0.05, 0.05, 0.06, 10), P.gunmetal, [0, y + 0.1, -0.02], [0, 0, 0], cosmetic);
      for (let i = 0; i < 3; i++) mk(torusGeo(0.052, 0.005, 4, 10), trim, [0, y + 0.085 + i * 0.02, -0.02], [0, 0, 0], cosmetic);
      mk(boxGeo(0.02, 0.05, 0.02), P.steel, [0.03, y + 0.15, -0.02], [0, 0, 0], cosmetic);
      break;
    case 'disco':
      mk(icoGeo(0.1), P.steel, [0, y, -0.02], [0, 0, 0], cosmetic);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        mk(boxGeo(0.03, 0.03, 0.008), P.lens, [Math.cos(ang) * 0.085, y + Math.sin(ang) * 0.085, -0.02], [0, 0, ang], cosmetic);
      }
      mk(cylGeo(0.02, 0.02, 0.03, 8), dark, [0, y + 0.11, -0.02], [0, 0, 0], cosmetic);
      break;
    case 'whoopee':
      mk(sphereGeo(0.09, 12, 8), trim, [0, y - 0.02, -0.02], [0, 0, 0], cosmetic).scale.set(1.15, 0.72, 1.05);
      mk(cylGeo(0.018, 0.018, 0.12, 8), dark, [0.1, y - 0.01, -0.02], [0, 0, Math.PI / 2], cosmetic);
      mk(torusGeo(0.026, 0.006, 4, 10), P.gunmetal, [0.16, y - 0.01, -0.02], [0, Math.PI / 2, 0], cosmetic);
      break;
    case 'dynamite':
      for (let i = -1; i <= 1; i++) {
        mk(cylGeo(0.028, 0.028, 0.2, 8), P.red, [i * 0.045, y, -0.02], [0, 0, 0], cosmetic);
        mk(boxGeo(0.06, 0.016, 0.02), P.ceramic, [i * 0.045, y + 0.03, -0.02], [0, 0, 0], cosmetic);
      }
      mk(boxGeo(0.012, 0.012, 0.06), P.wood, [0, y + 0.13, -0.02], [0.4, 0, 0], cosmetic);
      mk(sphereGeo(0.014, 6, 5), P.cyan, [0, y + 0.17, -0.04], [0, 0, 0], cosmetic);
      break;
    case 'bag':
      mk(sphereGeo(0.1, 10, 8), P.olive, [0, y - 0.01, -0.02], [0, 0, 0], cosmetic).scale.set(1, 1.1, 0.9);
      mk(cylGeo(0.03, 0.035, 0.05, 8), P.olive, [0, y + 0.1, -0.02], [0, 0, 0], cosmetic);
      mk(boxGeo(0.004, 0.09, 0.004), trim, [0.05, y + 0.03, -0.02], [0, 0, 0], cosmetic);
      mk(cylGeo(0.03, 0.03, 0.008, 10), P.goldLight, [0.08, y - 0.02, -0.02], [Math.PI / 2, 0, 0], cosmetic);
      mk(cylGeo(0.03, 0.03, 0.008, 10), P.gold, [0.1, y - 0.07, 0.0], [Math.PI / 2, 0.3, 0], cosmetic);
      break;
    case 'camera':
      mk(boxGeo(0.13, 0.09, 0.1), P.gunmetal, [0, y, -0.02], [0, 0, 0], cosmetic);
      mk(cylGeo(0.05, 0.055, 0.08, 12), P.black, [0, y, -0.11], [Math.PI / 2, 0, 0], cosmetic);
      mk(cylGeo(0.042, 0.042, 0.012, 12), P.lens, [0, y, -0.155], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.04, 0.03, 0.02), P.ceramic, [0.04, y + 0.07, -0.02], [0, 0, 0], cosmetic);
      break;
    case 'balloon': {
      const colors: THREE.Material[] = [P.cyan, P.goldLight, P.red];
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2;
        mk(sphereGeo(0.045, 8, 6), colors[i % colors.length], [Math.cos(ang) * 0.07, y + 0.03 + Math.sin(ang) * 0.05, -0.02], [0, 0, 0], cosmetic);
      }
      mk(sphereGeo(0.035, 8, 6), P.cyan, [0, y + 0.13, -0.02], [0, 0, 0], cosmetic);
      break;
    }
    case 'cosmic':
      mk(sphereGeo(0.075, 12, 10), P.violetGlow, [0, y, -0.02], [0, 0, 0], cosmetic);
      mk(torusGeo(0.1, 0.008, 4, 16), P.cyan, [0, y, -0.02], [0, 0, 0], cosmetic);
      mk(torusGeo(0.11, 0.006, 4, 16), trim, [0, y, -0.02], [Math.PI / 2, 0, 0.4], cosmetic);
      break;
    case 'tube':
      mk(cylGeo(0.05, 0.055, 0.34, 10), P.gunmetal, [0, y - 0.03, -0.05], [Math.PI / 2, 0, 0], cosmetic);
      mk(cylGeo(0.062, 0.058, 0.06, 10), trim, [0, y - 0.03, -0.24], [Math.PI / 2, 0, 0], cosmetic);
      mk(coneGeo(0.045, 0.1, 6), P.red, [0, y - 0.03, -0.32], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.03, 0.09, 0.06), dark, [0, y - 0.1, 0.01], [0.2, 0, 0], cosmetic);
      mk(boxGeo(0.02, 0.02, 0.1), trim, [0, y + 0.05, -0.02], [0, 0, 0], cosmetic);
      break;
    case 'pad':
      mk(cylGeo(0.13, 0.13, 0.03, 14), trim, [0, y - 0.06, -0.02], [0, 0, 0], cosmetic);
      mk(cylGeo(0.11, 0.11, 0.05, 14), P.cyan, [0, y - 0.02, -0.02], [0, 0, 0], cosmetic);
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2;
        mk(cylGeo(0.008, 0.008, 0.2, 6), P.steel, [Math.cos(ang) * 0.09, y + 0.03, -0.02 + Math.sin(ang) * 0.09], [0, 0, 0], cosmetic);
      }
      mk(torusGeo(0.1, 0.008, 4, 14), P.goldLight, [0, y + 0.06, -0.02], [0, 0, 0], cosmetic);
      break;
    case 'crate':
      mk(boxGeo(0.2, 0.2, 0.14), P.wood, [0, y, -0.02], [0, 0, 0], cosmetic);
      mk(boxGeo(0.21, 0.02, 0.15), trim, [0, y + 0.08, -0.02], [0, 0, 0], cosmetic);
      mk(boxGeo(0.21, 0.02, 0.15), trim, [0, y - 0.08, -0.02], [0, 0, 0], cosmetic);
      mk(boxGeo(0.02, 0.21, 0.15), trim, [0, y, -0.02], [0, 0, 0], cosmetic);
      mk(cylGeo(0.03, 0.03, 0.02, 8), P.goldLight, [0, y, -0.1], [Math.PI / 2, 0, 0], cosmetic);
      break;
    case 'horn':
      mk(coneGeo(0.11, 0.24, 10), trim, [0, y, -0.1], [Math.PI / 2, 0, 0], cosmetic);
      mk(cylGeo(0.026, 0.026, 0.1, 8), dark, [0, y, 0.06], [Math.PI / 2, 0, 0], cosmetic);
      mk(torusGeo(0.05, 0.008, 4, 12), P.goldLight, [0, y, -0.22], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.05, 0.05, 0.06), P.ceramic, [0, y, 0.12], [0, 0, 0], cosmetic);
      break;
    case 'bottle':
      mk(cylGeo(0.07, 0.075, 0.18, 10), P.glass, [0, y - 0.02, -0.02], [0, 0, 0], cosmetic);
      mk(cylGeo(0.03, 0.032, 0.09, 8), P.glass, [0, y + 0.1, -0.02], [0, 0, 0], cosmetic);
      mk(cylGeo(0.036, 0.036, 0.03, 8), trim, [0, y + 0.15, -0.02], [0, 0, 0], cosmetic);
      mk(boxGeo(0.012, 0.09, 0.012), P.wood, [0, y + 0.21, -0.02], [0.3, 0, 0], cosmetic);
      mk(sphereGeo(0.018, 6, 5), P.cyan, [0, y + 0.26, -0.04], [0, 0, 0], cosmetic);
      break;
    case 'trap':
      mk(cylGeo(0.1, 0.105, 0.035, 12), P.gunmetal, [0, y - 0.05, -0.02], [0, 0, 0], cosmetic);
      mk(sphereGeo(0.055, 10, 8), trim, [0, y + 0.03, -0.02], [0, 0, 0], cosmetic);
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2;
        mk(coneGeo(0.012, 0.07, 4), P.cyan, [Math.cos(ang) * 0.07, y + 0.03 + Math.sin(ang) * 0.07, -0.02], [0, 0, ang], cosmetic);
      }
      break;
    default:
      mk(cylGeo(0.07, 0.075, 0.12, 12), trim, [0, y, -0.02], [0, 0, 0], cosmetic);
      mk(torusGeo(0.076, 0.007, 4, 12), dark, [0, y + 0.02, -0.02], [Math.PI / 2, 0, 0], cosmetic);
      mk(boxGeo(0.02, 0.05, 0.02), P.steel, [0, y + 0.1, -0.02], [0, 0, 0], cosmetic);
      break;
  }
}

function addSignatureFist(cosmetic: THREE.Group, sig: SkinSignature, profile: SkinProfile, side: -1 | 1): void {
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  switch (sig.archetype) {
    case 'boxing':
      mk(sphereGeo(0.105, 10, 8), trim, [0, 0.06, -0.12], [0, 0, 0], cosmetic).scale.set(1, 0.92, 1.05);
      mk(boxGeo(0.185, 0.15, 0.19), P.goldLight, [0, 0.045, -0.1], [0, 0, 0], cosmetic);
      mk(boxGeo(0.16, 0.05, 0.16), dark, [0, -0.02, -0.02], [0, 0, 0], cosmetic);
      mk(boxGeo(0.02, 0.1, 0.02), P.ceramic, [0, 0.05, -0.21], [0, 0, 0], cosmetic);
      break;
    case 'brass':
      mk(boxGeo(0.16, 0.04, 0.05), P.brass, [0, 0.08, -0.19], [0, 0, 0], cosmetic);
      for (let i = 0; i < 4; i++) {
        mk(torusGeo(0.022, 0.006, 4, 8), P.goldLight, [-0.05 + i * 0.035, 0.08, -0.2], [0, Math.PI / 2, 0], cosmetic);
      }
      mk(boxGeo(0.05, 0.05, 0.06), P.brass, [side * 0.07, 0.03, -0.14], [0, 0, 0], cosmetic);
      break;
    case 'wraps':
    default:
      for (let i = 0; i < 4; i++) {
        mk(torusGeo(0.055, 0.012, 4, 12), i % 2 ? trim : dark, [0, 0.02 + i * 0.03, -0.1], [0, 0, Math.PI / 2], cosmetic);
      }
      mk(boxGeo(0.04, 0.04, 0.04), P.cyan, [0, 0.16, -0.12], [0, 0, 0], cosmetic);
      break;
  }
}

/** A short Z-axis cylinder (used for pivots). */
function cylinderZX(r: number, len: number): THREE.BufferGeometry {
  return cached(`zx${r}_${len}`, () => {
    const g = new THREE.CylinderGeometry(r, r, len, 8);
    g.rotateX(Math.PI / 2);
    return g;
  });
}

/**
 * Anchors measured from the real model instead of a hand-typed table.
 *
 * The table drifted every time a builder changed, which put skin parts a few
 * centimetres off the gun: front hardware floated past the muzzle and stocks
 * started behind the butt. Reading the actual bounds after the base build
 * makes every finish attach to the object it belongs to.
 */
function anchorsFor(model: WeaponModel): SkinAnchors {
  const box = new THREE.Box3();
  let body = new THREE.Box3();
  let bestVolume = -1;
  model.group.updateMatrixWorld(true);
  // The live viewmodel is parented to the scaled, posed rig, so world bounds
  // are not the model's local bounds. Convert every mesh box back into the
  // model's own space before measuring, or the skin parts land metres away.
  const toLocal = new THREE.Matrix4().copy(model.group.matrixWorld).invert();
  model.group.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    let p: THREE.Object3D | null = mesh;
    while (p) {
      if (p.name === 'vm-arms' || p.visible === false) return;
      p = p.parent;
    }
    const b = new THREE.Box3().setFromObject(mesh).applyMatrix4(toLocal);
    box.union(b);
    const size = b.getSize(new THREE.Vector3());
    const volume = size.x * size.y * size.z;
    if (volume > bestVolume) {
      bestVolume = volume;
      body = b;
    }
  });
  if (box.isEmpty()) {
    return { top: [0, 0.15, 0], front: [0, 0.05, -0.4], rear: [0, 0, 0.2], side: [0.05, 0.02, -0.05], body: [0, 0.02, -0.05] };
  }
  const center = body.getCenter(new THREE.Vector3());
  const topY = Math.max(body.max.y + 0.008, model.sight.y);
  return {
    top: [center.x, topY, model.sight.z],
    front: [model.muzzle.x, model.muzzle.y, model.muzzle.z],
    rear: [center.x, center.y, box.max.z - 0.004],
    side: [body.max.x - 0.004, center.y - 0.008, center.z],
    body: [center.x, center.y, center.z],
  };
}

function decorateGun(cosmetic: THREE.Group, profile: SkinProfile, weapon: WeaponId, sig: SkinSignature, anchors: SkinAnchors): void {
  const a = anchors;
  void weapon;
  void sig;
  // A finish now paints the real weapon and bolts on hardware that belongs on
  // a gun. Older finishes rebuilt a second receiver, chassis, stock and frame
  // over the base model, which hid the gun under a pile of overlapping boxes.
  // Only fitted accessories remain: sight, muzzle device, side detail, charm.
  addSkinTop(cosmetic, profile, a);
  addSkinFront(cosmetic, profile, a);
  addSkinSide(cosmetic, profile, a);
  addSkinCharm(cosmetic, profile, a);
  addSerialDetails(cosmetic, profile, [a.body[0], a.body[1], a.body[2] + 0.02]);
}

/**
 * Archery skins get limbs-and-grip hardware. A receiver, stock and magazine on
 * a bow was the clearest case of the backpack-of-rifle-parts look.
 */
function decorateBow(cosmetic: THREE.Group, profile: SkinProfile): void {
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  // Grip wrap sits on the model origin, which every bow builder uses as its grip.
  mk(cylGeo(0.03, 0.032, 0.17, 8), dark, [0, 0, 0], [Math.PI / 2, 0, 0], cosmetic);
  mk(cylGeo(0.033, 0.033, 0.02, 8), trim, [0, 0, 0.05], [Math.PI / 2, 0, 0], cosmetic);
  mk(cylGeo(0.033, 0.033, 0.02, 8), trim, [0, 0, -0.05], [Math.PI / 2, 0, 0], cosmetic);
  // Arrow rest and sight window.
  mk(boxGeo(0.022, 0.02, 0.05), trim, [0.035, 0.02, -0.02], [0, 0, 0], cosmetic);
  if (profile.top !== 'none') mk(boxGeo(0.028, 0.03, 0.06), trim, [0, 0.055, 0.02], [0, 0, 0], cosmetic);
  // Wrist strap under the grip.
  if (profile.stock !== 'none') mk(boxGeo(0.026, 0.05, 0.03), dark, [0, -0.07, 0.03], [0, 0, 0], cosmetic);
}

function decorateKnife(cosmetic: THREE.Group, profile: SkinProfile, sig: SkinSignature): void {
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  void sig;
  switch (profile.edge) {
    case 'serrated':
      for (let i = 0; i < 6; i++) mk(coneGeo(0.012, 0.045, 3), trim, [0.015, 0.022, -0.12 - i * 0.035], [0, 0, -0.3], cosmetic);
      break;
    case 'energy':
      mk(boxGeo(0.008, 0.025, 0.22), P.cyan, [0.02, 0.025, -0.21], [0, 0, 0], cosmetic);
      mk(coneGeo(0.018, 0.08, 3), P.cyan, [0.0, 0.015, -0.39], [Math.PI / 2, 0, 0], cosmetic);
      break;
    case 'hook':
      mk(coneGeo(0.025, 0.12, 3), trim, [0.015, 0.03, -0.36], [Math.PI / 2, 0, 0.45], cosmetic);
      break;
    case 'cleaver':
      mk(boxGeo(0.055, 0.018, 0.2), dark, [0.02, 0.02, -0.24], [0, 0, 0], cosmetic);
      mk(boxGeo(0.008, 0.04, 0.19), trim, [0.045, 0.03, -0.24], [0, 0, 0], cosmetic);
      break;
    case 'twin':
      mk(boxGeo(0.014, 0.01, 0.23), trim, [-0.035, 0.02, -0.2], [0, 0.18, 0], cosmetic);
      break;
    default:
      mk(boxGeo(0.006, 0.018, 0.2), trim, [0.02, 0.026, -0.21], [0, 0, 0], cosmetic);
  }
  if (profile.stock === 'ring') {
    mk(torusGeo(0.05, 0.008, 4, 12), trim, [0, 0.0, -0.085], [0, Math.PI / 2, 0], cosmetic);
  } else if (profile.stock === 'skeletal') {
    for (let i = -1; i <= 1; i += 2) mk(boxGeo(0.012, 0.07, 0.015), dark, [i * 0.03, 0.04, -0.085], [0, 0, i * 0.25], cosmetic);
  } else if (profile.stock === 'folded') {
    mk(coneGeo(0.014, 0.08, 3), trim, [0.055, 0.01, -0.07], [0, 0, -0.7], cosmetic);
  }
  if (profile.charm !== 'none') {
    mk(octaGeo(0.016), P.cyan, [-0.035, -0.08, 0.07], [0, 0, 0], cosmetic);
    mk(boxGeo(0.004, 0.06, 0.004), trim, [-0.035, -0.04, 0.07], [0, 0, 0], cosmetic);
  }
  for (let i = 0; i < profile.detailCount - 2; i++) mk(boxGeo(0.006, 0.012, 0.04), trim, [0, 0.02, 0.02 + i * 0.012], [0, 0, 0], cosmetic);
  addSerialDetails(cosmetic, profile, [0.015, 0.01, -0.02], 0.75);
}

function decorateFistHand(hand: THREE.Group, profile: SkinProfile, sig: SkinSignature, side: -1 | 1): void {
  let cosmetic = hand.children.find((child) => child.name === 'skin-cosmetic') as THREE.Group | undefined;
  if (!cosmetic) {
    cosmetic = new THREE.Group();
    cosmetic.name = 'skin-cosmetic';
    hand.add(cosmetic);
  }
  clearCosmetic(cosmetic);
  cosmetic.scale.setScalar(1 + (profile.lengthJitter - 1) * 0.5);
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  addSignatureFist(cosmetic, sig, profile, side);
  mk(boxGeo(0.15, 0.045, 0.045), trim, [0, 0.055, -0.17], [-0.15, 0, 0], cosmetic);
  for (let i = 0; i < profile.detailCount - 2; i++) {
    mk(coneGeo(0.016, 0.08, 4), trim, [-0.05 + i * 0.045, 0.13, -0.18], [-0.45, 0, 0], cosmetic);
  }
  mk(torusGeo(0.066, 0.008, 4, 12), dark, [0, 0.04, 0.08], [Math.PI / 2, 0, 0], cosmetic);
  if (profile.side === 'fins' || profile.side === 'spikes') {
    for (let i = 0; i < 3; i++) mk(coneGeo(0.013, 0.07, 3), trim, [side * 0.085, 0.09, -0.02 + i * 0.04], [0, 0, side * 0.8], cosmetic);
  } else if (profile.side === 'orb') {
    mk(sphereGeo(0.025, 8, 6), P.cyan, [side * 0.09, 0.08, -0.04], [0, 0, 0], cosmetic);
  } else if (profile.side === 'canister') {
    mk(cylGeo(0.018, 0.018, 0.07, 8), P.cyan, [side * 0.09, 0.06, 0.01], [0, 0, Math.PI / 2], cosmetic);
  }
  if (profile.charm !== 'none') mk(octaGeo(0.016), P.cyan, [0, -0.04, -0.02], [0, 0, 0], cosmetic);
  addSerialDetails(cosmetic, profile, [0, 0.08, -0.17], 0.75);
}

function decorateGrenade(cosmetic: THREE.Group, profile: SkinProfile, sig: SkinSignature): void {
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  const x = 0;
  const y = 0.115;
  const z = -0.02;
  void sig;
  switch (profile.shell) {
    case 'canister':
      mk(cylGeo(0.058, 0.062, 0.1, 10), trim, [x, y, z], [0, 0, 0], cosmetic);
      mk(torusGeo(0.063, 0.006, 4, 10), dark, [x, y + 0.03, z], [Math.PI / 2, 0, 0], cosmetic);
      mk(torusGeo(0.063, 0.006, 4, 10), dark, [x, y - 0.03, z], [Math.PI / 2, 0, 0], cosmetic);
      break;
    case 'orb':
      mk(torusGeo(0.075, 0.01, 4, 12), P.cyan, [x, y, z], [0, Math.PI / 2, 0], cosmetic);
      mk(torusGeo(0.075, 0.01, 4, 12), trim, [x, y, z], [Math.PI / 2, 0, 0], cosmetic);
      break;
    case 'disc':
      mk(cylGeo(0.085, 0.085, 0.025, 12), trim, [x, y - 0.015, z], [0, 0, 0], cosmetic);
      mk(cylGeo(0.06, 0.06, 0.035, 12), dark, [x, y + 0.02, z], [0, 0, 0], cosmetic);
      break;
    case 'cluster':
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        mk(sphereGeo(0.027, 6, 5), trim, [x + Math.cos(a) * 0.065, y + Math.sin(a) * 0.035, z + Math.sin(a) * 0.04], [0, 0, 0], cosmetic);
      }
      break;
    default:
      for (let i = 0; i < profile.detailCount - 2; i++) {
        const a = (i / (profile.detailCount - 2)) * Math.PI * 2;
        mk(boxGeo(0.014, 0.045, 0.018), trim, [x + Math.cos(a) * 0.062, y + Math.sin(a) * 0.03, z + Math.sin(a) * 0.05], [0, 0, 0], cosmetic);
      }
  }
  for (let i = 0; i < profile.detailCount - 2; i++) {
    const a = (i / 3) * Math.PI * 2;
    mk(coneGeo(0.012, 0.06, 4), trim, [x + Math.cos(a) * 0.075, y - 0.01, z + Math.sin(a) * 0.075], [Math.PI / 2, 0, a], cosmetic);
  }
  if (profile.charm !== 'none') mk(octaGeo(0.02), P.cyan, [x, y + 0.1, z], [0, 0, 0], cosmetic);
  addSerialDetails(cosmetic, profile, [x, y - 0.02, z], 0.9);
}

/**
 * Per-skin proportions. The base receiver stays, but a long skin is visibly
 * longer and a heavy skin is taller, so two finishes do not share one outline.
 * Arms counter-scale so the hands keep their size.
 */
function applySilhouette(model: WeaponModel, profile: SkinProfile | null): void {
  const sz = profile ? 0.9 + (profile.lengthJitter - 0.9) * 1.2 : 1;
  const sy = profile ? 0.9 + profile.accent * 0.05 : 1;
  model.group.scale.set(1, sy, sz);
  for (const child of model.group.children) {
    if (child.name === 'vm-arms') child.scale.set(1, 1 / sy, 1 / sz);
  }
  model.group.updateMatrixWorld(true);
  if (model.baseSight) {
    model.sight.set(model.baseSight.x, model.baseSight.y * sy, model.baseSight.z * sz);
  }
}

function isInside(child: THREE.Object3D, parent: THREE.Object3D): boolean {
  let node: THREE.Object3D | null = child;
  while (node) {
    if (node === parent) return true;
    node = node.parent;
  }
  return false;
}

/**
 * The base stock is the largest shared shape on every gun. A skin brings its
 * own stock, so hide the base one and let the skin's silhouette read cleanly.
 * Grip, magazine, trigger, receiver and barrel stay as the proportions rig.
 */
function hideBaseBody(model: WeaponModel, id: WeaponId): void {
  for (const mesh of model.hiddenBase ?? []) mesh.visible = true;
  model.hiddenBase = [];
  // The base weapon now stays whole under every finish. Hiding the stock and
  // rebuilding it inside the cosmetic group was what split a skinned gun into
  // disconnected pieces in the locker and in first person.
  void id;
}

/**
 * Drop any finish decoration that does not touch the weapon. The old themed
 * finishes bolted balloons, cacti and camera bodies around the gun; from the
 * first-person angle those read as debris. Hardware that sits on the gun (top
 * sights, muzzle devices, rails, charms) survives the bounds test.
 */
function pruneLooseCosmetics(model: WeaponModel): void {
  const cosmetic = model.cosmetic;
  if (!cosmetic) return;
  const arms: THREE.Object3D[] = [];
  model.group.traverse((child) => {
    if (child.name === 'vm-arms') arms.push(child);
  });
  model.group.updateMatrixWorld(true);
  const body = new THREE.Box3();
  let bodyMeshes = 0;
  model.group.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible) return;
    if (isInside(mesh, cosmetic) || arms.some((arm) => isInside(mesh, arm))) return;
    body.expandByObject(mesh);
    bodyMeshes += 1;
  });
  if (bodyMeshes < 3 || body.isEmpty()) return;
  const size = body.getSize(new THREE.Vector3());
  const marginX = Math.max(0.06, size.x * 0.5);
  const marginY = Math.max(0.055, size.y * 0.5);
  const marginFront = Math.max(0.12, size.z * 0.2);
  const marginBack = Math.max(0.08, size.z * 0.1);
  for (const child of [...cosmetic.children]) {
    const box = new THREE.Box3().setFromObject(child);
    if (box.isEmpty()) continue;
    const c = box.getCenter(new THREE.Vector3());
    if (
      c.x < body.min.x - marginX || c.x > body.max.x + marginX ||
      c.y < body.min.y - marginY || c.y > body.max.y + marginY ||
      c.z < body.min.z - marginFront || c.z > body.max.z + marginBack
    ) {
      child.removeFromParent();
    }
  }
}

// Kept for the themed finish catalogue, but no longer stamped over the gun by
// default: a finish paints the real model instead of building a second one.
void addSignatureGun;
void addSignatureMelee;
void addSignatureGrenade;
void addSkinChassis;
void addSkinFrame;
void addSkinStock;

function decorateModel(model: WeaponModel, id: WeaponId, skin: SkinDef): void {
  const profile = skinProfile(skin, id);
  if (skin.id === 'standard') {
    applySilhouette(model, null);
    for (const mesh of model.hiddenBase ?? []) mesh.visible = true;
    model.hiddenBase = [];
    clearCosmetic(model.cosmetic);
    for (const hand of model.punchHands ?? []) {
      clearCosmetic(hand.children.find((child) => child.name === 'skin-cosmetic') as THREE.Group | undefined);
    }
    return;
  }
  if (!model.cosmetic) return;
  applySilhouette(model, profile);
  hideBaseBody(model, id);
  const sig = skinSignature(skin, id);
  const jitter = 1 + (profile.lengthJitter - 1) * 0.6;
  model.cosmetic.scale.set(jitter, 1 + (profile.lengthJitter - 1) * 0.3, jitter);
  // Remember the hip scale: ADS may slim a heavy body without touching the
  // silhouette the player sees while the gun is lowered.
  model.cosmetic.userData.baseScale = model.cosmetic.scale.clone();
  if (id === 'fists' && model.punchHands) {
    clearCosmetic(model.cosmetic);
    decorateFistHand(model.punchHands[0], profile, sig, -1);
    decorateFistHand(model.punchHands[1], profile, sig, 1);
    return;
  }
  if (!model.cosmetic) return;
  // Finishes are paint, not bolt-on props. The old per-skin frames, sights,
  // muzzle devices, charms and shells were separate boxes laid over the gun;
  // from the first-person angle they read as coloured planks stuck to it. The
  // skin palette and finish map below still repaint the whole weapon, so every
  // finish keeps its identity without adding a single loose part.
  clearCosmetic(model.cosmetic);
}

/* -------------------------------------------------------------------------- */
/* Expanded roster models                                                     */
/* -------------------------------------------------------------------------- */

/**
 * The roster builders live in `extraModels.ts` so this file stays focused on
 * the ten originals. They receive the shared primitive vocabulary (materials,
 * cached geometry, arms and muzzle flashes) that this module owns.
 */
const MODEL_KIT: ModelKit = {
  P: P as unknown as Record<string, THREE.Material>,
  mk,
  boxGeo,
  cylGeo,
  torusGeo,
  coneGeo,
  sphereGeo,
  octaGeo,
  arm,
  makeFlash,
};

function buildWeapon(id: WeaponId): WeaponModel {
  const extra = EXTRA_BUILDERS[id];
  if (extra) {
    const kit: ModelKit = {
      P: P as unknown as ModelKit['P'],
      mk,
      boxGeo,
      cylGeo,
      torusGeo,
      coneGeo,
      sphereGeo,
      octaGeo,
      arm,
      makeFlash,
    };
    const model = extra(kit) as unknown as WeaponModel;
    model.baseSight = model.sight.clone();
    const cosmetic = new THREE.Group();
    cosmetic.name = 'skin-cosmetic';
    model.group.add(cosmetic);
    model.cosmetic = cosmetic;
    return model;
  }
  let model: WeaponModel;
  switch (id) {
    case 'assault':
      model = buildAssault();
      break;
    case 'sniper':
      model = buildSniper();
      break;
    case 'shotgun':
      model = buildShotgun();
      break;
    case 'burst':
      model = buildBurst();
      break;
    case 'handgun':
      model = buildHandgun();
      break;
    case 'revolver':
      model = buildRevolver();
      break;
    case 'energy':
      model = buildEnergy();
      break;
    case 'fists':
      model = buildFists();
      break;
    case 'knife':
      model = buildKnife();
      break;
    case 'grenade':
      model = buildGrenade();
      break;
    default:
      // Every expanded-roster id returns through EXTRA_BUILDERS above; this
      // default keeps the switch exhaustive for the compiler and is a safe
      // fallback if an id ever ships without a builder.
      model = buildAssault();
      break;
  }
  model.baseSight = model.sight.clone();
  const cosmetic = new THREE.Group();
  cosmetic.name = 'skin-cosmetic';
  model.group.add(cosmetic);
  model.cosmetic = cosmetic;
  return model;
}

/* ========================================================================== */
/* Viewmodel                                                                  */
/* ========================================================================== */

const BASE_POS = new THREE.Vector3(0.315, -0.27, -0.52);
const BASE_ROT = new THREE.Euler(0.02, 0.145, -0.03, 'YXZ');
const ADS_Z = -0.4;
/** Rivals viewmodels are large, but the stock must not fill the lens. */
const VM_SCALE = 1.14;
const SPRINT_POS = new THREE.Vector3(0.05, -0.055, 0.035);
const SPRINT_ROT = new THREE.Euler(-0.14, 0.2, -0.28, 'YXZ');

/* ========================================================================== */
/* Skin finish textures                                                       */
/* ========================================================================== */

/**
 * The finish pattern is generated once per finish kind by the live viewmodel,
 * then reused by the armory showcase. Without this bridge the locker preview
 * showed flat paint while the in-match gun showed the pattern.
 */
// Weak keys: the showcase disposes its cloned maps, and a strong Map kept
// every one of them alive for the rest of the session.
const emissiveTextures = new WeakMap<THREE.Texture, THREE.CanvasTexture>();

/** Glow strength per motif: dense hexes stay subtle, neon and stars pop. */
const FINISH_GLOW: Record<SkinFinish, number> = {
  none: 0.18, hex: 0.18, chevron: 0.18, circuit: 0.18, digital: 0.18, stripes: 0.16, camo: 0.14,
  bubbles: 0.18, frost: 0.14, gold: 0.22, neon: 0.26, marble: 0.18, stars: 0.26,
  cosmic: 0.26, ember: 0.24, flames: 0.24, arcade: 0.2,
};

export function finishGlow(kind: SkinFinish): number {
  return FINISH_GLOW[kind] ?? 0.2;
}

function hashSkinId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Invert the paint map into a glow mask: dark seams become lit seams. */
function emissiveFrom(map: THREE.Texture): THREE.CanvasTexture | null {
  const cached = emissiveTextures.get(map);
  if (cached) return cached;
  const source = map.image as HTMLCanvasElement | undefined;
  if (!source || !source.width) return null;
  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.filter = 'invert(1) contrast(1.55) brightness(1.08)';
  ctx.drawImage(source, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  emissiveTextures.set(map, texture);
  return texture;
}

/** The armory calls this to put the same finish on its studio model. */
const finishTextures = new Map<string, THREE.CanvasTexture>();

function finishTexture(kind: SkinFinish, skinId = ''): THREE.CanvasTexture | null {
  if (kind === 'none') return null;
  const seed = hashSkinId(skinId || kind);
  const cacheKey = `${kind}:${skinId || kind}`;
  const cached = finishTextures.get(cacheKey);
  if (cached) return cached;

  // Draw in a 96-unit design space, rasterise at 160 px. The extra pixels
  // keep the seams crisp on a gun that fills half the screen.
  const size = 160;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(size / 96, size / 96);
  // Per-skin density: the same motif is drawn at a different scale for each
  // skin, so two skins never share an identical pattern grid.
  ctx.scale(0.88 + (seed % 5) * 0.05, 0.9 + (seed % 7) * 0.04);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 96, 96);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.lineWidth = 1.2;

  if (kind === 'hex') {
    for (let i = -size; i < size * 2; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i, size);
      ctx.lineTo(i + size, 0);
      ctx.stroke();
    }
  } else if (kind === 'chevron') {
    for (let y = -8; y < size + 16; y += 18) {
      ctx.beginPath();
      for (let x = 0; x <= size; x += 12) {
        const yy = y + ((x / 12) % 2 === 0 ? 0 : 9);
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  } else if (kind === 'frost') {
    for (let y = 4; y < size; y += 12) {
      for (let x = 4; x < size; x += 14) {
        const offset = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
        if (Math.abs(offset) < 0.35) ctx.fillRect(x, y, 1.5, 1.5);
      }
    }
  } else if (kind === 'ember') {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      let x = 8 + i * 19;
      ctx.moveTo(x, 0);
      for (let y = 12; y <= size; y += 14) {
        x += Math.sin(i * 4.7 + y * 0.4) * 7;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (kind === 'stars') {
    for (let y = 6; y < size; y += 19) {
      for (let x = 7; x < size; x += 17) {
        const offset = (Math.sin(x * 3.1 + y * 7.7) * 43758.5453) % 1;
        if (Math.abs(offset) < 0.5) {
          ctx.fillRect(x, y, 1.5, 1.5);
          ctx.fillRect(x - 2, y + 0.5, 5, 0.7);
        }
      }
    }
  } else if (kind === 'circuit') {
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 9; i++) {
      const y = 6 + i * 11;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(28, y);
      ctx.lineTo(38, y + 8);
      ctx.lineTo(70, y + 8);
      ctx.lineTo(80, y - 4);
      ctx.lineTo(size, y - 4);
      ctx.stroke();
      ctx.fillRect(28, y - 2, 4, 4);
      ctx.fillRect(70, y + 6, 4, 4);
    }
  } else if (kind === 'camo') {
    for (let i = 0; i < 18; i++) {
      const x = (i * 37) % size;
      const y = (i * 53) % size;
      ctx.beginPath();
      ctx.ellipse(x, y, 9 + (i % 4) * 3, 5 + (i % 3) * 2, i * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'flames') {
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      let x = i * 15;
      ctx.moveTo(x, size);
      for (let y = size; y > 0; y -= 8) {
        x += Math.sin(i * 3.7 + y * 0.3) * 6;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (kind === 'stripes') {
    ctx.lineWidth = 5;
    for (let i = -size; i < size * 2; i += 18) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
  } else if (kind === 'digital') {
    for (let y = 0; y < size; y += 8) {
      for (let x = 0; x < size; x += 8) {
        if ((x * 7 + y * 13) % 29 < 9) ctx.fillRect(x, y, 6, 6);
      }
    }
  } else if (kind === 'bubbles') {
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 28; i++) {
      const x = (i * 41) % size;
      const y = (i * 61) % size;
      ctx.beginPath();
      ctx.arc(x, y, 3 + (i % 5) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (kind === 'arcade') {
    for (let y = 8; y < size; y += 14) {
      for (let x = 8; x < size; x += 14) {
        ctx.fillRect(x, y, 3, 3);
        ctx.fillRect(x + 5, y + 6, 2, 2);
      }
    }
  } else if (kind === 'gold') {
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      for (let x = 0; x <= size; x += 4) {
        const y = 9 + i * 13 + Math.sin(x * 0.19 + i * 1.4) * 4;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (kind === 'neon') {
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 14 + i * 23);
      ctx.lineTo(size, 14 + i * 23);
      ctx.stroke();
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 17 + i * 23);
      ctx.lineTo(size, 17 + i * 23);
      ctx.stroke();
    }
  } else if (kind === 'marble') {
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      for (let y = 0; y <= size; y += 4) {
        const x = (i * 10 + Math.sin(y * 0.12 + i) * 10 + y * 0.3) % size;
        if (y === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (kind === 'cosmic') {
    for (let i = 0; i < 40; i++) {
      const x = (i * 47) % size;
      const y = (i * 71) % size;
      ctx.fillRect(x, y, 1.5, 1.5);
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
              ctx.arc(48, 48, 10 + i * 10, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Signature scratches: a unique layer seeded by the skin id. Even two
  // skins with the same motif now have different line work.
  const rng = seededRandom(seed);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 9; i++) {
    const x = rng() * 96;
    const y = rng() * 96;
    const len = 5 + rng() * 16;
    const angle = rng() * Math.PI;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  // Fine grain over the pattern: painted metal, not a flat vector fill.
  for (let i = 0; i < 900; i++) {
    const gx = (i * 37.7) % 96;
    const gy = (i * 61.3) % 96;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(gx, gy, 0.7, 0.7);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.5, 1.6);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  finishTextures.set(cacheKey, texture);
  // Small LRU: the locker and the match only need the current few skins.
  if (finishTextures.size > 24) {
    const oldest = finishTextures.keys().next().value;
    if (oldest) {
      finishTextures.get(oldest)?.dispose();
      finishTextures.delete(oldest);
    }
  }
  return texture;
}


export function skinFinishTexture(kind: SkinFinish, skinId = ''): THREE.CanvasTexture | null {
  return finishTexture(kind, skinId);
}

function finishKindOf(skin: SkinDef): SkinFinish {
  if (skin.finish) return skin.finish;
  switch (skin.collection) {
    case 'Cloudbreak':
      return 'hex';
    case 'Redline':
      return 'chevron';
    case 'Northwind':
      return 'frost';
    case 'Forgeline':
      return 'ember';
    case 'Nightfall':
      return 'stars';
    default:
      // Operator skins have no explicit finish. Give each one a motif from its
      // own id instead of leaving it flat.
      if (skin.id === 'standard') return 'none';
      return (['hex', 'chevron', 'frost', 'ember', 'stars', 'circuit', 'camo', 'flames', 'stripes', 'digital', 'bubbles', 'arcade', 'gold', 'neon', 'marble', 'cosmic'] as SkinFinish[])[
        hashSkinId(skin.id) % 16
      ];
  }
}

export /**
 * ADS-only body trims. The hip silhouette is never touched: the scale is
 * applied with the ADS blend and returns to the stored hip scale at ads 0.
 *
 * A 163-render sight audit found the heavy blockers were weapon finishes on
 * compact guns, where a rifle-scale finish body sits almost on the lens. Only
 * the measured heavy finishes get their own entry below. A universal finish
 * uses the compact-body entry for the weapon it is mounted on.
 */
const ADS_BODY_SLIM: Record<string, { x: number; y: number }> = {
  ak47: { x: 0.55, y: 0.78 },
  glorious_revolver: { x: 0.6, y: 0.72 },
  peppergun: { x: 0.6, y: 0.72 },
  sheriff: { x: 0.6, y: 0.72 },
  deserteagle: { x: 0.6, y: 0.72 },
  obsidian: { x: 0.6, y: 0.72 },
  glorious_shorty: { x: 0.6, y: 0.72 },
  balloonshorty: { x: 0.6, y: 0.72 },
  harp: { x: 0.6, y: 0.72 },
  stick: { x: 0.6, y: 0.72 },
  goalpost: { x: 0.6, y: 0.72 },
  glorious_slingshot: { x: 0.6, y: 0.72 },
};

/**
 * Compact weapons put any universal finish body against the lens. The handgun
 * is absent on purpose: its universal finishes measured clear at full ADS.
 * Uzi and Wildcat are compact SMGs, not rifle-family, so they are listed here
 * explicitly rather than via weaponFamilyOf.
 */
const COMPACT_UNIVERSAL_TRIM: Partial<Record<WeaponId, { x: number; y: number }>> = {
  revolver: { x: 0.6, y: 0.72 },
  shorty: { x: 0.6, y: 0.72 },
  exogun: { x: 0.6, y: 0.72 },
  freezeRay: { x: 0.6, y: 0.72 },
  flareGun: { x: 0.6, y: 0.72 },
  distortion: { x: 0.6, y: 0.72 },
  permafrost: { x: 0.6, y: 0.72 },
  energy: { x: 0.68, y: 0.8 },
  slingshot: { x: 0.6, y: 0.72 },
  uzi: { x: 0.6, y: 0.72 },
  wildcat: { x: 0.6, y: 0.72 },
};

export function createViewmodel(): ViewmodelAPI {
  const group = new THREE.Group();
  group.name = 'viewmodel';
  group.userData.viewmodel = true;

  // Three tight lights that only reach the viewmodel; the arena is far away.
  // Warm key from the upper left, cool rim from the right and a soft bounce
  // from below so no face of the receiver goes pure black.
  const fill = new THREE.PointLight(0xfff2dd, 1.5, 2.6, 2);
  fill.position.set(-0.55, 0.62, 0.55);
  group.add(fill);
  const rim = new THREE.PointLight(0x9fd4ff, 0.85, 2.1, 2);
  rim.position.set(0.7, 0.35, 0.2);
  group.add(rim);
  const key = new THREE.PointLight(0xffffff, 0.6, 2.0, 2);
  key.position.set(0.15, 0.85, 0.35);
  group.add(key);
  const bounce = new THREE.PointLight(0x8fa6c4, 0.3, 1.6, 2);
  bounce.position.set(-0.2, -0.55, 0.15);
  group.add(bounce);

  const rig = new THREE.Group();
  rig.scale.setScalar(VM_SCALE);
  group.add(rig);

  const models = new Map<WeaponId, WeaponModel>();
  let currentSkin: SkinDef | null = null;
  const getModel = (id: WeaponId): WeaponModel => {
    let m = models.get(id);
    if (!m) {
      m = buildWeapon(id);
      m.group.visible = false;
      if (currentSkin) decorateModel(m, id, currentSkin);
      models.set(id, m);
    }
    return m;
  };

  let currentId: WeaponId = 'assault';
  let current = getModel('assault');
  rig.add(current.group);
  current.group.visible = true;

  const basePos = current.pose ? current.pose.pos.clone() : BASE_POS.clone();
  const baseRot = current.pose ? current.pose.rot.clone() : BASE_ROT.clone();

  // Scratch objects (no per-frame allocation).
  const tmpV = new THREE.Vector3();
  const tmpE = new THREE.Euler();
  const adsPos = new THREE.Vector3();
  const sightOffset = new THREE.Vector3();

  let time = 0;
  let bobPhase = 0;
  let equipT = 0;
  let swingT = 0;
  let throwT = 0;
  let swingSide = 0;
  let flashT = 0;
  let scoped = false;
  let adsZ = ADS_Z;
  let skinMotion = 1;
  let skinTwist = 0;
  let skinSeed = 0;
  let skinEquipT = 0;
  let skinMeleeSpeed = 1;
  let skinTilt = 0;

  // recoil springs
  let swayScale = 1;
  let rZ = 0;
  let rZv = 0;
  let rP = 0;
  let rPv = 0;
  let rR = 0;
  let rRv = 0;

  function recomputeAds(): void {
    sightOffset.copy(current.sight).multiplyScalar(VM_SCALE);
    adsPos.set(-sightOffset.x, -sightOffset.y, adsZ);
  }

  function setWeapon(id: WeaponId): void {
    if (id === currentId) return;
    const next = getModel(id);
    if (current.flash) current.flash.visible = false;
    rig.remove(current.group);
    current.group.visible = false;
    current = next;
    rig.add(current.group);
    current.group.visible = true;
    scoped = false;
    currentId = id;
    basePos.copy(current.pose ? current.pose.pos : BASE_POS);
    baseRot.copy(current.pose ? current.pose.rot : BASE_ROT);
    adsZ = ADS_Z;
    recomputeAds();
    equipT = 1;
    rZ = rZv = rP = rPv = rR = rRv = 0;
    flashT = 0;
    if (current.flash) current.flash.visible = false;
  }

  function fire(strength = 1): void {
    const s = Math.max(0.25, strength);
    // Each weapon class kicks in its own direction. A sniper punches the rig
    // back and up, an SMG rattles, and a shotgun adds a short pump cycle on
    // top of the recoil spring.
    const heavy = currentId === 'sniper' || currentId === 'rpg' || currentId === 'shotgun' || currentId === 'revolver' || currentId === 'maul' || currentId === 'battleAxe';
    const light = currentId === 'uzi' || currentId === 'wildcat' || currentId === 'minigun' || currentId === 'paintball' || currentId === 'handgun' || currentId === 'daggers';
    const punch = heavy ? 1.35 : light ? 0.72 : 1;
    rZv += 0.85 * s * punch * skinMotion;
    rPv += 1.7 * s * (heavy ? 1.5 : light ? 0.8 : 1) * skinMotion;
    rRv += (Math.random() * 2 - 1) * (light ? 3.1 : 2.6) * s * skinMotion;
    if (currentId === 'shotgun' || currentId === 'shorty') rZv += 0.5 * s * skinMotion;
    flashT = 0.05;
    if (current.flash) {
      current.flash.visible = true;
      current.flash.rotation.z = Math.random() * Math.PI;
      const sc = 0.75 + Math.random() * 0.55;
      current.flash.scale.setScalar(sc * s);
    }
  }

  function melee(): void {
    swingT = 1;
    swingSide = 1 - swingSide;
  }

  function throwGrenade(): void {
    throwT = 1;
  }

  function setScope(on: boolean): void {
    scoped = on;
    current.group.visible = !on;
  }

  function setSwayScale(scale: number): void {
    swayScale = scale;
  }

  function update(dt: number, s: ViewmodelState): void {
    time += dt;
    // Slow glow pulse on the finish seams. Only skins with a pattern have an
    // emissive map, so the factory finish stays matte.
    if (currentSkin && currentSkin.id !== 'standard') {
      const pulse = 0.9 + Math.sin(time * 2.1) * 0.25;
      for (const material of [P.ceramic, P.ceramicShade, P.gunmetal, P.gunmetalLight, P.black, P.steel, P.wood, P.brass, P.olive, P.purple, P.purpleDark]) {
        if (material.emissiveMap) material.emissiveIntensity = (material.userData.glowBase ?? 0.2) * pulse;
      }
    }
    const isMelee = current.isMelee;
    const ads: number = current.canAds ? s.ads : 0;
    const sprintRaw: number = isMelee ? s.sprint * 0.55 : s.sprint;
    // Sprint cant fades out as the player aims so the sights stay aligned.
    const sprint = sprintRaw * (1 - ads);

    // ---- bob -------------------------------------------------------------
    const speed = Math.abs(s.speed);
    const moveAmt = Math.min(speed / 8.35, 1.35);
    const bobRate = 5.2 + Math.min(speed, 15) * 0.92;
    if (s.grounded && speed > 0.4) bobPhase += dt * bobRate;
    const bobScale = (s.grounded ? 1 : 0.22) * moveAmt * (1 - ads * 0.86) * (s.sliding ? 0.55 : 1);
    const bobX = Math.sin(bobPhase) * 0.0125 * bobScale;
    const bobY = Math.sin(bobPhase * 2) * 0.0075 * bobScale - Math.abs(Math.sin(bobPhase)) * 0.004 * bobScale;

    // ---- idle breathing / sway ------------------------------------------
    const idle = (1 - ads * 0.7) * swayScale;
    const breatheX = Math.sin(time * 1.15) * 0.0028 * idle;
    const breatheY = Math.sin(time * 1.6) * 0.0032 * idle;
    const breatheRoll = Math.sin(time * 0.85) * 0.006 * idle;

    // ---- pose targets ----------------------------------------------------
    tmpV.copy(basePos).lerp(adsPos, ads);
    tmpE.copy(baseRot);
    if (ads > 0.001) {
      // Aiming levels the gun. The hip pose is yawed ~8 degrees, so translating
      // the sight to the camera was not enough: the barrel and front sight still
      // pointed left of the crosshair. Fade the cant out with the ADS blend.
      const level = 1 - ads;
      tmpE.x *= level;
      tmpE.y *= level;
      tmpE.z *= level;
    }

    // sprint cant
    tmpV.x += SPRINT_POS.x * sprint;
    tmpV.y += SPRINT_POS.y * sprint;
    tmpV.z += SPRINT_POS.z * sprint;

    // jump / fall lag
    const vy = Math.max(-14, Math.min(14, s.vy));
    const airOff = -vy * 0.0038;
    tmpV.y += Math.max(-0.055, Math.min(0.055, airOff));

    // slide pose
    if (s.sliding) {
      tmpV.y -= 0.028;
      tmpV.z += 0.012;
    }

    // ---- reload ----------------------------------------------------------
    const rp = s.reloading ? Math.max(0, Math.min(1, s.reload)) : 0;
    const heavyReload = currentId === 'shotgun' || currentId === 'sniper' || currentId === 'rpg' || currentId === 'revolver' || currentId === 'maul' || currentId === 'battleAxe';
    const fastReload = currentId === 'uzi' || currentId === 'wildcat' || currentId === 'handgun' || currentId === 'knife' || currentId === 'daggers' || currentId === 'trowel';
    const reloadScale = heavyReload ? 1.3 : fastReload ? 0.72 : 1;
    const reloadDip = s.reloading ? Math.sin(Math.min(1, rp * 1.12) * Math.PI) * reloadScale : 0;
    const reloadRoll = s.reloading ? Math.sin(rp * Math.PI * 2) * 0.5 * reloadScale : 0;
    tmpV.y -= reloadDip * 0.075;
    tmpV.z += reloadDip * 0.02;
    if (current.mag) {
      const magT = Math.max(0, Math.min(1, (rp - 0.22) / 0.42));
      const drop = Math.sin(magT * Math.PI);
      current.mag.obj.position.y = current.mag.base.y - drop * 0.14;
      current.mag.obj.position.z = current.mag.base.z + drop * 0.02;
      current.mag.obj.rotation.z = drop * 0.25;
    } else if (rp === 0) {
      // nothing
    }

    // ---- equip raise -----------------------------------------------------
    if (equipT > 0) {
      equipT = Math.max(0, equipT - dt / 0.22);
      const e = equipT * equipT;
      tmpV.y -= e * 0.17;
      tmpV.z += e * 0.03;
    }

    // ---- melee swing -----------------------------------------------------
    let punchL = 0;
    let punchR = 0;
    if (swingT > 0) {
      swingT = Math.max(0, swingT - dt / (0.3 / skinMeleeSpeed));
      const p = 1 - swingT;
      const curve = Math.sin(p * Math.PI) ** 0.7;
      if (current.punchHands) {
        if (swingSide === 0) punchR = curve;
        else punchL = curve;
      }
      if (!isMelee) {
        tmpV.z -= curve * 0.05;
        tmpE.x -= curve * 0.06;
      }
    }
    if (current.punchHands) {
      const hands = current.punchHands;
      // hands[0] = left, hands[1] = right
      hands[0].position.z = -0.02 - punchL * 0.24;
      hands[0].position.x = -0.19 + punchL * 0.05;
      hands[0].rotation.x = 0.05 + punchL * 0.55;
      hands[1].position.z = -0.02 - punchR * 0.24;
      hands[1].position.x = 0.19 - punchR * 0.05;
      hands[1].rotation.x = 0.05 + punchR * 0.55;
    }

    // ---- grenade throw ---------------------------------------------------
    if (throwT > 0) {
      throwT = Math.max(0, throwT - dt / 0.36);
      const p = 1 - throwT;
      const curve = Math.sin(p * Math.PI);
      tmpV.z -= curve * 0.16;
      tmpV.y += curve * 0.06;
      tmpE.x -= curve * 0.5;
    }

    // ---- recoil springs --------------------------------------------------
    const k = 210;
    const c = 24;
    rZv += (-k * rZ - c * rZv) * dt;
    rZ += rZv * dt;
    rPv += (-k * rP - c * rPv) * dt;
    rP += rPv * dt;
    rRv += (-k * 0.75 * rR - c * 0.9 * rRv) * dt;
    rR += rRv * dt;
    rZ = Math.max(-0.02, Math.min(0.16, rZ));
    rP = Math.max(-0.06, Math.min(0.42, rP));
    rR = Math.max(-0.09, Math.min(0.09, rR));

    // ---- compose ---------------------------------------------------------
    rig.position.set(tmpV.x + bobX + breatheX, tmpV.y + bobY + breatheY, tmpV.z + rZ);
    // targets are relative additions
    const tgtX = tmpE.x + rP;
    const tgtY = tmpE.y + breatheRoll * 0.5;
    const tgtZ = tmpE.z + breatheRoll + rR + reloadRoll * 0.35 + SPRINT_ROT.z * sprint;
    rig.rotation.set(tgtX, tgtY, tgtZ, 'YXZ');

    // sprint pitch/yaw (compose via euler copy)
    if (sprint > 0.001) {
      rig.rotation.x += SPRINT_ROT.x * sprint;
      rig.rotation.y += SPRINT_ROT.y * sprint;
    }

    // reload rotation
    if (s.reloading) {
      rig.rotation.x += Math.sin(rp * Math.PI) * 0.22;
      rig.rotation.z += Math.sin(rp * Math.PI * 2) * 0.12;
    }

    // ---- flash -----------------------------------------------------------
    if (flashT > 0) {
      flashT -= dt;
      if (current.flash) {
        const pulse = 0.8 + Math.random() * 0.5;
        current.flash.scale.setScalar(pulse);
        if (flashT <= 0) current.flash.visible = false;
      }
    }

    // ---- melee claw glow -------------------------------------------------
    if (current.punchHands) {
      const glow = Math.max(punchL, punchR);
      P.violetGlow.emissiveIntensity = 1.35 + glow * 2.6;
    }

    // ---- skin identity ---------------------------------------------------
    // The skin's accent breathes, and a short asymmetric flourish sells the
    // equip. These are driven by the skin profile, not a shared constant.
    const pulse = 0.92 + Math.sin(time * 1.9 + skinSeed) * 0.14;
    P.cyan.emissiveIntensity = 1.1 * pulse;
    if (skinEquipT > 0) {
      skinEquipT = Math.max(0, skinEquipT - dt / 0.42);
      const wave = Math.sin((1 - skinEquipT) * Math.PI);
      rig.rotation.z += wave * skinEquipT * skinTwist;
      rig.rotation.y += wave * skinEquipT * 0.035;
    }
    if (current.cosmetic && current.cosmetic.children.length > 0) {
      const baseScale = current.cosmetic.userData.baseScale as THREE.Vector3 | undefined;
      const universal = currentSkin ? !currentSkin.weapon : false;
      const slim = currentSkin
        ? ADS_BODY_SLIM[currentSkin.id] ?? (universal ? COMPACT_UNIVERSAL_TRIM[currentId] : undefined)
        : undefined;
      if (baseScale) {
        const tx = slim ? 1 - (1 - slim.x) * ads : 1;
        const ty = slim ? 1 - (1 - slim.y) * ads : 1;
        current.cosmetic.scale.set(baseScale.x * tx, baseScale.y * ty, baseScale.z);
      }
      current.cosmetic.rotation.x = skinTilt * 1.4;
      current.cosmetic.rotation.y = skinTilt * 2.2;
      current.cosmetic.rotation.z = skinTilt + Math.sin(time * 0.7 + skinSeed) * 0.002;
    }
  }

  function muzzle(out: THREE.Vector3): THREE.Vector3 {
    out.copy(current.muzzle);
    current.group.localToWorld(out);
    return out;
  }

  function ejection(out: THREE.Vector3): THREE.Vector3 {
    out.copy(current.eject);
    current.group.localToWorld(out);
    return out;
  }

  /**
   * Apply a cosmetic skin to the shared viewmodel materials: palette first,
   * then a procedural finish map so finishes read as more than flat recolours.
   * The whole loadout (gunmetal accents, lacquer, gloves) moves together.
   */
  function setSkin(skin: SkinDef): void {
    const profile = skinProfile(skin, currentId);
    const neutral = skin.id === 'standard';
    const previousId = currentSkin?.id;
    currentSkin = skin;
    skinMotion = neutral ? 1 : profile.motion === 'heavy' ? 1.28 : profile.motion === 'light' ? 0.86 : 1;
    skinTwist = neutral ? 0 : profile.tilt * 18;
    skinSeed = neutral ? 0 : profile.seed % 100;
    skinEquipT = neutral ? 0 : previousId && previousId !== skin.id ? 1 : 0;
    skinMeleeSpeed = neutral ? 1 : profile.edge === 'cleaver' ? 0.78 : profile.edge === 'twin' ? 1.22 : profile.edge === 'energy' ? 1.1 : 1;
    skinTilt = neutral ? 0 : profile.tilt;
    // Standard Issue means "factory finish" now: each weapon keeps its own
    // colours instead of all 49 sharing the same white-and-gold palette.
    const palette = neutral ? factoryPalette(currentId) : skin.palette;
    flashMat.color.setHex(neutral ? flashHex(currentId) : skin.palette.glow);
    for (const [id, model] of models) decorateModel(model, id, skin);
    P.gold.color.setHex(palette.gold);
    P.goldLight.color.setHex(palette.goldLight);
    P.goldDark.color.setHex(palette.goldDark);
    P.ceramic.color.setHex(palette.ceramic);
    P.ceramicShade.color.setHex(palette.ceramicShade);
    P.steel.color.setHex(palette.goldLight);
    for (const glowMat of [P.violetGlow, P.cyan, P.red] as const) {
      glowMat.color.setHex(palette.glow);
      glowMat.emissive.setHex(palette.glow);
    }
    // The receiver and hardware are part of the skin too: leaving them stock
    // black made every finish read as a stripe of colour on the same gun. The
    // stock skin keeps its original dark combat hardware for contrast.
    const shade = new THREE.Color(palette.ceramicShade);
    const black = new THREE.Color(0x05060a);
    if (neutral) {
      P.black.color.setHex(0x0e0f12);
      P.gunmetal.color.setHex(palette.metal);
      P.gunmetalLight.color.setHex(blendHex(palette.metal, 0xffffff, 0.2));
      P.purple.color.setHex(0x6d28d9);
      P.purpleDark.color.setHex(0x35106e);
      P.olive.color.setHex(0x4c5d34);
      P.wood.color.setHex(0x6b4a2b);
      P.brass.color.setHex(0xc9a227);
      P.glass.color.setHex(palette.glow);
    } else {
      // The receiver takes the finish's MAIN colour, the dark palette tones
      // stay on the panels and hardware, and the trims glow. Mapping every
      // surface to the darkest palette tone made 208 finishes read as one
      // black rifle with a coloured stripe.
      // One coherent two-tone: the skin's body colour on the large volumes, a
      // dark blend on hardware, and the accent only on trim. Painting every
      // part a different bright tone is what made skinned guns read as a pile
      // of separate blocks.
      const body = new THREE.Color(palette.ceramic);
      // Two clean tones, like a real painted gun: the skin colour on the large
      // body panels and a much darker blend on the frame and hardware. Before,
      // the frame carried the same bright colour as the panels, so every part
      // read as a separate coloured plank.
      P.black.color.setHex(0x0b0c10);
      P.gunmetal.color.copy(body).lerp(black, 0.5);
      P.gunmetalLight.color.copy(body).lerp(new THREE.Color(0xffffff), 0.16);
      P.purple.color.copy(body).lerp(black, 0.38);
      P.purpleDark.color.copy(body).lerp(black, 0.62);
      P.olive.color.copy(body).lerp(black, 0.52);
      P.wood.color.copy(body).lerp(black, 0.28);
      P.brass.color.copy(body).lerp(new THREE.Color(palette.goldLight), 0.55);
      P.glass.color.setHex(palette.glow);
      P.gold.color.setHex(palette.gold);
      P.goldLight.color.setHex(palette.goldLight);
      P.goldDark.color.setHex(palette.goldDark);
    }
    P.lens.color.setHex(palette.glow);
    applyFinish(finishKind(skin), palette.glow, skin.id);
    // The silhouette morph moves the sight. Refresh the ADS target here too,
    // so a finish changed while a gun is in hand still aims through its sight.
    recomputeAds();
  }

  /** Universal wrap: repaint the body/hardware and lay its pattern over the skin. */
  function setWrap(wrap: WrapDef | undefined): void {
    if (!wrap) return;
    P.ceramic.color.setHex(wrap.body);
    P.ceramicShade.color.setHex(wrap.accent);
    P.gunmetal.color.setHex(wrap.body);
    P.gunmetalLight.color.setHex(wrap.accent);
    P.gold.color.setHex(wrap.accent);
    P.goldLight.color.setHex(wrap.glow);
    P.goldDark.color.setHex(wrap.body);
    P.steel.color.setHex(wrap.accent);
    P.black.color.setHex(wrap.accent).lerp(new THREE.Color(0x05060a), 0.55);
    P.brass.color.setHex(wrap.glow);
    P.lens.color.setHex(wrap.glow);
    for (const glowMat of [P.violetGlow, P.cyan, P.red] as const) {
      glowMat.color.setHex(wrap.glow);
      glowMat.emissive.setHex(wrap.glow);
    }
    applyFinish(wrap.pattern, wrap.glow, wrap.id);
  }

  type FinishKind = SkinFinish;

  function finishKind(skin: SkinDef): FinishKind {
    return finishKindOf(skin);
  }

  function applyFinish(kind: FinishKind, glow: number, skinId = ''): void {
    const map = finishTexture(kind, skinId);
    const seed = hashSkinId(skinId || kind);
    const emissive = map ? emissiveFrom(map) : null;
    const base = finishGlow(kind);
    if (map) {
      // Per-skin offset and angle: two skins with the same motif no longer
      // show the pattern in exactly the same place.
      map.offset.set((seed % 5) * 0.05, (seed % 7) * 0.04);
      // One motif per part face, not three: a 2.5x repeat turned every box
      // into its own striped plank.
      map.repeat.set(0.95 + (seed % 3) * 0.12, 0.85 + (seed % 4) * 0.1);
      map.rotation = (seed % 7) * 0.03;
      map.center.set(0.5, 0.5);
    }
    if (emissive && map) {
      emissive.offset.copy(map.offset);
      emissive.repeat.copy(map.repeat);
      emissive.rotation = map.rotation;
      emissive.center.copy(map.center);
    }
    // Paint the body panels only. The frame, hardware and trim stay clean, so
    // the finish reads as paint on a gun, not as stripes on every block.
    for (const material of [P.ceramic, P.ceramicShade]) {
      material.map = map;
      material.emissiveMap = emissive;
      if (emissive) {
        material.emissive.setHex(glow);
        material.emissiveIntensity = base;
        material.userData.glowBase = base;
      } else {
        // Restore the factory emissive: steel and brass are slightly lit even
        // without a skin, and clearing them made the standard gun flatter.
        const original = FACTORY_EMISSIVE.get(material);
        material.emissive.setHex(original?.color ?? 0x000000);
        material.emissiveIntensity = original?.intensity ?? 0;
        delete material.userData.glowBase;
      }
      material.needsUpdate = true;
    }
    // Hardware and frame keep the factory finish and must not keep a map from
    // the previous skin.
    for (const material of [P.black, P.steel, P.brass, P.gunmetal, P.gunmetalLight, P.wood, P.olive, P.purple, P.purpleDark]) {
      material.map = null;
      material.emissiveMap = null;
      const original = FACTORY_EMISSIVE.get(material);
      material.emissive.setHex(original?.color ?? 0x000000);
      material.emissiveIntensity = original?.intensity ?? 0;
      delete material.userData.glowBase;
      material.needsUpdate = true;
    }
  }

  recomputeAds();

  return {
    group,
    setWeapon,
    fire,
    melee,
    throwGrenade,
    update,
    muzzle,
    ejection,
    setScope,
    setSwayScale,
    setSkin,
    setWrap,
  };
}

/** Debug helper: build a fresh model for inspection. */
export function pickWeaponModel(id: WeaponId): THREE.Group {
  return buildWeapon(id).group;
}

/* ========================================================================== */
/* Armory showcase                                                            */
/* ========================================================================== */

export interface ShowcaseModel {
  group: THREE.Group;
  dispose(): void;
}

/**
 * Build an armless weapon model for the locker/wrap stage. Unlike the
 * viewmodel, every material is cloned so previewing a finish can never leak
 * into a live match. Wrap colours take priority over the base skin colours.
 */
export function createShowcaseModel(id: WeaponId, skin: SkinDef, wrap?: WrapDef): ShowcaseModel {
  const model = buildWeapon(id);
  model.group.visible = true;
  if (skin.id !== 'standard') decorateModel(model, id, skin);

  const arms: THREE.Object3D[] = [];
  model.group.traverse((child) => {
    if (child.name === 'vm-arms') arms.push(child);
  });
  for (const armGroup of arms) armGroup.removeFromParent();

  // A wrap overrides the factory finish, even when the skin is Standard.
  const standard = skin.id === 'standard' && !wrap;
  const palette = standard ? factoryPalette(id) : skin.palette;
  // Same mapping as the in-hand viewmodel: main colour on the receiver, dark
  // palette on the panels, glow on the trim. A wrap keeps its two-tone paint.
  const body = wrap ? wrap.body : palette.gold;
  const accent = wrap ? wrap.accent : palette.ceramic;
  const gold = wrap ? wrap.accent : palette.glow;
  const goldLight = wrap ? wrap.glow : palette.goldLight;
  const goldDark = wrap ? wrap.body : palette.goldDark;
  const metal = wrap ? wrap.accent : palette.metal;
  const glow = wrap ? wrap.glow : palette.glow;
  const shade = new THREE.Color(accent);
  const dark = new THREE.Color(0x05060a);
  const bodyMaterials: THREE.Material[] = [P.ceramic, P.ceramicShade, P.gunmetal, P.gunmetalLight, P.black, P.steel, P.wood, P.brass, P.olive, P.purple, P.purpleDark];
  const glowMaterials: THREE.Material[] = [P.violetGlow, P.cyan, P.red];
  const clones = new Map<THREE.Material, THREE.Material>();
  const owned: THREE.Material[] = [];
  const bodyClones: THREE.MeshStandardMaterial[] = [];
  const ownedTextures: THREE.Texture[] = [];

  const cloneMaterial = (material: THREE.Material): THREE.Material => {
    const cached = clones.get(material);
    if (cached) return cached;
    const next = material.clone() as THREE.MeshStandardMaterial;
    if (next.color) {
      if (standard) {
        // Match the in-hand standard mapping exactly, or the locker preview
        // would show a different rifle than the one in the match.
        if (material === P.gunmetal) next.color.setHex(palette.metal);
        else if (material === P.gunmetalLight) next.color.setHex(blendHex(palette.metal, 0xffffff, 0.2));
        else if (material === P.ceramic) next.color.setHex(palette.ceramic);
        else if (material === P.ceramicShade) next.color.setHex(palette.ceramicShade);
        else if (material === P.gold) next.color.setHex(palette.gold);
        else if (material === P.goldLight) next.color.setHex(palette.goldLight);
        else if (material === P.goldDark) next.color.setHex(palette.goldDark);
        else if (material === P.steel) next.color.setHex(palette.goldLight);
        else if (material === P.black) next.color.setHex(0x0e0f12);
        else if (material === P.purple) next.color.setHex(0x6d28d9);
        else if (material === P.purpleDark) next.color.setHex(0x35106e);
        else if (material === P.olive) next.color.setHex(0x4c5d34);
        else if (material === P.wood) next.color.setHex(0x6b4a2b);
        else if (material === P.brass) next.color.setHex(0xc9a227);
        else if (material === P.glass || material === P.lens) next.color.setHex(palette.glow);
        else if (glowMaterials.includes(material)) next.color.setHex(palette.glow);
      }
      // Same coherent two-tone mapping as the in-hand viewmodel: body colour
      // on the panels, dark blends on the frame, accent only on trim.
      else if (material === P.gunmetal) next.color.setHex(body).lerp(dark, 0.5);
      else if (material === P.gunmetalLight) next.color.setHex(body).lerp(new THREE.Color(0xffffff), 0.16);
      else if (material === P.ceramic) next.color.setHex(wrap ? wrap.accent : palette.ceramic);
      else if (material === P.ceramicShade) next.color.setHex(wrap ? wrap.body : palette.ceramicShade);
      else if (material === P.gold) next.color.setHex(gold);
      else if (material === P.goldLight) next.color.setHex(goldLight);
      else if (material === P.goldDark) next.color.setHex(goldDark);
      else if (material === P.steel) next.color.setHex(wrap ? wrap.accent : palette.goldLight);
      else if (material === P.black) next.color.setHex(wrap ? wrap.accent : 0x0b0c10).lerp(dark, 0.6);
      else if (material === P.purple) next.color.setHex(body).lerp(dark, 0.38);
      else if (material === P.purpleDark) next.color.setHex(body).lerp(dark, 0.62);
      else if (material === P.olive) next.color.setHex(body).lerp(dark, 0.52);
      else if (material === P.wood) next.color.setHex(body).lerp(dark, 0.28);
      else if (material === P.brass) next.color.setHex(body).lerp(new THREE.Color(palette.goldLight), 0.55);
      else if (material === P.glass || material === P.lens) next.color.setHex(glow);
      else if (glowMaterials.includes(material)) next.color.setHex(glow);
    }
    if (next.emissive && glowMaterials.includes(material)) {
      next.emissive.setHex(glow);
      next.emissiveIntensity = 1.4;
    }
    if (bodyMaterials.includes(material) && next.map) {
      next.map = null;
      next.needsUpdate = true;
    }
    clones.set(material, next);
    owned.push(next);
    if (bodyMaterials.includes(material)) bodyClones.push(next);
    return next;
  };

  model.group.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map(cloneMaterial)
      : cloneMaterial(mesh.material);
  });

  // Put the finish pattern and its glow mask on the studio model. This is the
  // difference between a flat recolour and a skin that reads like the real one.
  const finish = wrap ? wrap.pattern : finishKindOf(skin);
  const seed = hashSkinId(skin.id);
  const baseMap = finish !== 'none' ? skinFinishTexture(finish, skin.id) : null;
  if (baseMap) {
          const map = baseMap.clone();
      map.needsUpdate = true;
      map.repeat.set(0.95 + (seed % 3) * 0.12, 0.85 + (seed % 4) * 0.1);
    map.offset.set((seed % 5) * 0.09, (seed % 7) * 0.06);
    map.rotation = (seed % 9) * 0.045;
    map.center.set(0.5, 0.5);
    const emissive = emissiveFrom(map);
    const base = finishGlow(finish);
    for (const material of bodyClones) {
      material.map = map;
      material.emissiveMap = emissive;
      material.emissive.setHex(glow);
      material.emissiveIntensity = base;
      material.userData.glowBase = base;
      material.needsUpdate = true;
    }
    ownedTextures.push(map);
    if (emissive) ownedTextures.push(emissive);
  }

  return {
    group: model.group,
    dispose: () => {
      for (const material of owned) material.dispose();
      for (const texture of ownedTextures) texture.dispose();
    },
  };
}
