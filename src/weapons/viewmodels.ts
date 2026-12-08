import * as THREE from 'three';
import type { ViewmodelAPI, ViewmodelState, WeaponId } from '../core/types';
import type { SkinDef, SkinFinish } from '../core/progression';
import type { WrapDef } from '../core/armory';
import { skinProfile, type SkinProfile } from '../core/skinProfiles';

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
  gunmetal: new THREE.MeshStandardMaterial({ color: 0x2b2d33, metalness: 0.6, roughness: 0.4, flatShading: true }),
  gunmetalLight: new THREE.MeshStandardMaterial({ color: 0x43464e, metalness: 0.6, roughness: 0.45, flatShading: true }),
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
  steel: new THREE.MeshStandardMaterial({ color: 0xc9ccd2, metalness: 0.98, roughness: 0.16, flatShading: true }),
  olive: new THREE.MeshStandardMaterial({ color: 0x4c5d34, metalness: 0.32, roughness: 0.62, flatShading: true }),
  wood: new THREE.MeshStandardMaterial({ color: 0x6b4a2b, metalness: 0.15, roughness: 0.7, flatShading: true }),
  brass: new THREE.MeshStandardMaterial({ color: 0xc9a227, metalness: 0.95, roughness: 0.3, flatShading: true }),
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

function boxGeo(w: number, h: number, d: number): THREE.BufferGeometry {
  return cached(`b${w}_${h}_${d}`, () => new THREE.BoxGeometry(w, h, d));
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

function octaGeo(r: number): THREE.BufferGeometry {
  return cached(`o${r}`, () => new THREE.OctahedronGeometry(r, 0));
}

type V3 = [number, number, number];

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

/** White Roblox-style blocky forearm + hand. */
function arm(parent: THREE.Object3D, side: -1 | 1, wrist: V3, angle: V3, length = 0.34): THREE.Group {
  const g = new THREE.Group();
  g.name = 'vm-arms';
  g.position.set(wrist[0], wrist[1], wrist[2]);
  g.rotation.set(angle[0], angle[1], angle[2]);
  // forearm runs backwards (+Z), down (-Y) in arm space
  mk(boxGeo(0.082, 0.088, length), P.ceramic, [0, -0.04, length * 0.5 + 0.045], [0, 0, 0], g);
  mk(boxGeo(0.086, 0.03, 0.035), P.ceramicShade, [0, -0.005, 0.055], [0, 0, 0], g); // wrist seam
  mk(boxGeo(0.076, 0.085, 0.1), P.ceramic, [0, 0.01, -0.02], [0, 0, 0], g); // hand
  mk(boxGeo(0.03, 0.05, 0.05), P.ceramic, [side * 0.052, 0.015, -0.045], [0, 0, side * 0.3], g); // thumb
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

  // receiver
  mk(boxGeo(0.098, 0.115, 0.3), P.gold, [0, 0.02, -0.1], [0, 0, 0], group);
  mk(boxGeo(0.106, 0.045, 0.26), P.goldLight, [0, 0.085, -0.12], [0, 0, 0], group); // upper ridge
  mk(boxGeo(0.052, 0.022, 0.3), P.goldDark, [0, 0.108, -0.13], [0, 0, 0], group); // rail
  for (let i = 0; i < 5; i++) {
    mk(boxGeo(0.058, 0.012, 0.016), P.goldDark, [0, 0.122, -0.02 - i * 0.05], [0, 0, 0], group);
  }
  // rear sight
  mk(boxGeo(0.046, 0.03, 0.032), P.goldDark, [0, 0.135, -0.01], [0, 0, 0], group);
  mk(boxGeo(0.008, 0.017, 0.03), P.black, [-0.012, 0.148, -0.01], [0, 0, 0], group);
  mk(boxGeo(0.008, 0.017, 0.03), P.black, [0.012, 0.148, -0.01], [0, 0, 0], group);

  // handguard + barrel shroud
  mk(boxGeo(0.09, 0.095, 0.2), P.gold, [0, 0.035, -0.32], [0, 0, 0], group);
  mk(boxGeo(0.05, 0.06, 0.16), P.goldLight, [0, 0.075, -0.3], [0, 0, 0], group);
  for (let i = 0; i < 3; i++) {
    mk(boxGeo(0.094, 0.012, 0.018), P.goldDark, [0, 0.0, -0.27 - i * 0.045], [0, 0, 0], group);
  }
  // tapered front block
  mk(boxGeo(0.062, 0.068, 0.12), P.gold, [0, 0.045, -0.43], [0.06, 0, 0], group);
  // barrel
  mk(cylGeo(0.019, 0.021, 0.2, 12), P.goldLight, [0, 0.05, -0.54], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.03, 0.033, 0.055, 12), P.gold, [0, 0.05, -0.65], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.026, 0.026, 0.012, 12), P.black, [0, 0.05, -0.678], [Math.PI / 2, 0, 0], group);

  // octagonal front sight ring (the signature Rivals gold ring)
  const ring = mk(torusGeo(0.042, 0.011, 4, 8), P.goldLight, [0, 0.115, -0.36], [0, 0, 0], group);
  ring.rotation.z = Math.PI / 8;
  mk(boxGeo(0.008, 0.058, 0.008), P.gold, [0, 0.115, -0.36], [0, 0, 0], group);
  mk(boxGeo(0.03, 0.03, 0.02), P.goldDark, [0, 0.07, -0.36], [0, 0, 0], group);

  // magazine (curved, gold)
  const magGroup = new THREE.Group();
  magGroup.position.set(0, -0.055, -0.115);
  mk(boxGeo(0.052, 0.12, 0.085), P.gold, [0, -0.055, 0], [0, 0, 0], magGroup);
  mk(boxGeo(0.05, 0.1, 0.08), P.goldDark, [0, -0.15, 0.022], [-0.28, 0, 0], magGroup);
  mk(boxGeo(0.058, 0.02, 0.095), P.goldLight, [0, -0.2, 0.05], [-0.28, 0, 0], magGroup);
  group.add(magGroup);
  const mag: MagRef = { obj: magGroup, base: magGroup.position.clone() };

  // grip + trigger guard
  mk(boxGeo(0.05, 0.145, 0.062), P.goldDark, [0, -0.085, 0.035], [-0.3, 0, 0], group);
  mk(boxGeo(0.054, 0.025, 0.07), P.goldLight, [0, -0.155, 0.06], [-0.3, 0, 0], group);
  mk(torusGeo(0.034, 0.006, 4, 10, Math.PI * 1.25), P.gold, [0, -0.055, -0.028], [0, 0, -0.25], group);
  mk(boxGeo(0.009, 0.026, 0.009), P.gold, [0, -0.05, -0.045], [0.3, 0, 0], group);

  // stock
  mk(boxGeo(0.055, 0.105, 0.16), P.gold, [0, 0.002, 0.15], [0.04, 0, 0], group);
  mk(boxGeo(0.06, 0.035, 0.05), P.goldLight, [0, 0.06, 0.1], [0, 0, 0], group);
  mk(boxGeo(0.058, 0.09, 0.035), P.goldDark, [0, -0.01, 0.235], [0, 0, 0], group);
  mk(boxGeo(0.03, 0.03, 0.05), P.goldDark, [0, -0.03, 0.1], [0, 0, 0], group);

  // ejection port + charging handle
  mk(boxGeo(0.012, 0.04, 0.07), P.black, [0.05, 0.045, -0.06], [0, 0, 0], group);
  mk(boxGeo(0.03, 0.014, 0.024), P.goldLight, [0.055, 0.075, 0.01], [0, 0, 0], group);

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

  // receiver
  mk(boxGeo(0.085, 0.1, 0.36), P.gunmetal, [0, 0.015, -0.1], [0, 0, 0], group);
  mk(boxGeo(0.07, 0.03, 0.34), P.gunmetalLight, [0, 0.07, -0.11], [0, 0, 0], group);
  // barrel
  mk(cylGeo(0.019, 0.023, 0.46, 12), P.gunmetal, [0, 0.045, -0.5], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.03, 0.03, 0.07, 12), P.black, [0, 0.045, -0.75], [Math.PI / 2, 0, 0], group);
  for (let i = 0; i < 3; i++) {
    mk(boxGeo(0.065, 0.012, 0.018), P.gunmetalLight, [0, 0.045, -0.71 - i * 0.025], [0, 0, 0], group);
  }
  // handguard
  mk(boxGeo(0.075, 0.07, 0.26), P.gunmetalLight, [0, 0.02, -0.35], [0, 0, 0], group);
  mk(boxGeo(0.082, 0.018, 0.24), P.black, [0, -0.012, -0.35], [0, 0, 0], group);
  // folded bipod
  mk(cylGeo(0.008, 0.008, 0.22, 6), P.gunmetal, [-0.035, 0.005, -0.44], [0.5, 0, 0.25], group);
  mk(cylGeo(0.008, 0.008, 0.22, 6), P.gunmetal, [0.035, 0.005, -0.44], [0.5, 0, -0.25], group);

  // scope
  mk(boxGeo(0.036, 0.045, 0.045), P.black, [0, 0.115, -0.16], [0, 0, 0], group);
  mk(boxGeo(0.036, 0.045, 0.045), P.black, [0, 0.115, -0.29], [0, 0, 0], group);
  mk(cylGeo(0.048, 0.044, 0.24, 14), P.gunmetal, [0, 0.165, -0.22], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.056, 0.05, 0.05, 14), P.black, [0, 0.165, -0.09], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.058, 0.058, 0.02, 14), P.gunmetalLight, [0, 0.165, -0.345], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.05, 0.05, 0.006, 16), P.lens, [0, 0.165, -0.352], [Math.PI / 2, 0, 0], group);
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
  mk(boxGeo(0.048, 0.13, 0.06), P.gunmetal, [0, -0.075, 0.04], [-0.28, 0, 0], group);
  mk(torusGeo(0.032, 0.006, 4, 10, Math.PI * 1.2), P.gunmetal, [0, -0.045, -0.025], [0, 0, -0.2], group);
  mk(boxGeo(0.06, 0.12, 0.22), P.gunmetalLight, [0, 0.0, 0.2], [0.03, 0, 0], group);
  mk(boxGeo(0.062, 0.05, 0.09), P.black, [0, 0.075, 0.16], [0, 0, 0], group);
  mk(boxGeo(0.058, 0.12, 0.03), P.black, [0, -0.02, 0.315], [0, 0, 0], group);
  // sling loop
  mk(torusGeo(0.02, 0.005, 4, 8), P.gunmetal, [0, -0.06, 0.22], [0, Math.PI / 2, 0], group);

  // hands
  arm(group, 1, [0.03, -0.115, 0.07], [0.6, -0.1, -0.08], 0.33);
  arm(group, -1, [-0.005, -0.03, -0.33], [0.75, 0.2, 0.32], 0.3);

  const flash = makeFlash(group, new THREE.Vector3(0, 0.045, -0.79), 0.24);
  return {
    group,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.165, -0.09),
    muzzle: new THREE.Vector3(0, 0.045, -0.79),
    eject: new THREE.Vector3(0.058, 0.06, 0.02),
    mag,
    flash,
  };
}

function buildShotgun(): WeaponModel {
  const group = new THREE.Group();
  group.name = 'vm-shotgun';

  mk(boxGeo(0.095, 0.105, 0.28), P.gunmetal, [0, 0.01, -0.06], [0, 0, 0], group);
  mk(boxGeo(0.1, 0.03, 0.24), P.ceramic, [0, 0.075, -0.08], [0, 0, 0], group);
  // barrel + tube
  mk(cylGeo(0.028, 0.03, 0.5, 12), P.gunmetal, [0, 0.045, -0.38], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.032, 0.032, 0.035, 12), P.black, [0, 0.045, -0.625], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.021, 0.021, 0.42, 10), P.gunmetalLight, [0, -0.005, -0.36], [Math.PI / 2, 0, 0], group);
  mk(cylGeo(0.024, 0.024, 0.03, 10), P.black, [0, -0.005, -0.575], [Math.PI / 2, 0, 0], group);
  // pump
  mk(boxGeo(0.085, 0.075, 0.16), P.black, [0, 0.0, -0.33], [0, 0, 0], group);
  for (let i = 0; i < 4; i++) {
    mk(boxGeo(0.088, 0.008, 0.016), P.gunmetalLight, [0, 0.0, -0.27 - i * 0.04], [0, 0, 0], group);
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
  mk(boxGeo(0.05, 0.14, 0.065), P.wood, [0, -0.075, 0.06], [-0.3, 0, 0], group);
  mk(torusGeo(0.032, 0.007, 4, 10, Math.PI * 1.2), P.gunmetal, [0, -0.04, -0.015], [0, 0, -0.2], group);
  mk(boxGeo(0.07, 0.11, 0.24), P.wood, [0, -0.01, 0.22], [0.08, 0, 0], group);
  mk(boxGeo(0.072, 0.04, 0.14), P.gunmetalLight, [0, 0.04, 0.24], [0.08, 0, 0], group);
  mk(boxGeo(0.074, 0.13, 0.035), P.black, [0, -0.035, 0.35], [0, 0, 0], group);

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
  mk(boxGeo(0.055, 0.1, 0.18), P.ceramic, [0, 0.0, 0.17], [0.03, 0, 0], group);
  mk(boxGeo(0.058, 0.035, 0.05), P.cyan, [0, 0.055, 0.13], [0, 0, 0], group);
  mk(boxGeo(0.056, 0.11, 0.03), P.gunmetal, [0, -0.01, 0.26], [0, 0, 0], group);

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

  mk(boxGeo(0.042, 0.058, 0.2), P.ceramic, [0, 0.05, -0.07], [0, 0, 0], group);
  mk(boxGeo(0.044, 0.024, 0.19), P.gunmetal, [0, 0.086, -0.075], [0, 0, 0], group);
  mk(boxGeo(0.036, 0.03, 0.17), P.gunmetalLight, [0, 0.033, -0.075], [0, 0, 0], group);
  mk(cylGeo(0.011, 0.011, 0.03, 8), P.steel, [0, 0.05, -0.175], [Math.PI / 2, 0, 0], group);
  // sights
  mk(boxGeo(0.008, 0.012, 0.008), P.black, [0, 0.102, -0.155], [0, 0, 0], group);
  mk(boxGeo(0.03, 0.012, 0.01), P.black, [0, 0.102, 0.02], [0, 0, 0], group);
  // slide serrations
  for (let i = 0; i < 4; i++) {
    mk(boxGeo(0.045, 0.03, 0.006), P.gunmetalLight, [0, 0.062, 0.01 + i * 0.012], [0, 0, 0], group);
  }
  // grip
  mk(boxGeo(0.04, 0.135, 0.062), P.gunmetal, [0, -0.055, 0.035], [-0.22, 0, 0], group);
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
  const mag: MagRef = { obj: magGroup, base: magGroup.position.clone() };

  arm(group, 1, [0.02, -0.11, 0.055], [0.55, -0.08, -0.08], 0.32);
  arm(group, -1, [-0.01, -0.12, 0.02], [0.7, 0.35, 0.35], 0.3);

  const flash = makeFlash(group, new THREE.Vector3(0, 0.05, -0.19), 0.16);
  return {
    group,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.105, 0.0),
    muzzle: new THREE.Vector3(0, 0.05, -0.19),
    eject: new THREE.Vector3(0.03, 0.07, -0.02),
    mag,
    flash,
  };
}

function buildRevolver(): WeaponModel {
  const group = new THREE.Group();
  group.name = 'vm-revolver';

  mk(boxGeo(0.045, 0.07, 0.16), P.gunmetal, [0, 0.04, -0.02], [0, 0, 0], group);
  // barrel
  mk(boxGeo(0.038, 0.045, 0.2), P.steel, [0, 0.055, -0.2], [0, 0, 0], group);
  mk(boxGeo(0.024, 0.02, 0.19), P.gunmetalLight, [0, 0.03, -0.2], [0, 0, 0], group);
  mk(cylGeo(0.012, 0.012, 0.015, 8), P.black, [0, 0.065, -0.305], [Math.PI / 2, 0, 0], group);
  mk(boxGeo(0.01, 0.02, 0.012), P.goldLight, [0, 0.086, -0.295], [0, 0, 0], group);
  // cylinder
  mk(cylGeo(0.045, 0.045, 0.095, 6), P.gunmetalLight, [0, 0.035, 0.015], [Math.PI / 2, 0, 0], group);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    mk(cylGeo(0.008, 0.008, 0.012, 6), P.black, [Math.cos(a) * 0.032, 0.035 + Math.sin(a) * 0.032, 0.058], [Math.PI / 2, 0, 0], group);
  }
  // hammer
  mk(boxGeo(0.022, 0.04, 0.03), P.gunmetal, [0, 0.085, 0.1], [-0.5, 0, 0], group);
  // grip
  mk(boxGeo(0.042, 0.14, 0.065), P.wood, [0, -0.055, 0.085], [-0.32, 0, 0], group);
  mk(boxGeo(0.046, 0.02, 0.07), P.brass, [0, -0.12, 0.105], [-0.32, 0, 0], group);
  mk(torusGeo(0.026, 0.006, 4, 10, Math.PI * 1.15), P.gunmetal, [0, -0.01, 0.005], [0, 0, -0.2], group);
  // trigger
  mk(boxGeo(0.008, 0.03, 0.008), P.steel, [0, -0.005, 0.01], [0.25, 0, 0], group);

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
  mk(boxGeo(0.13, 0.15, 0.36), P.ceramic, [0, -0.02, 0.2], [0.06, 0, 0], g);
  mk(boxGeo(0.135, 0.035, 0.05), P.ceramicShade, [0, 0.02, 0.02], [0.06, 0, 0], g);

  // gauntlet
  mk(boxGeo(0.155, 0.17, 0.17), P.purple, [0, 0.03, -0.06], [-0.15, 0, 0], g);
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
  mk(boxGeo(0.038, 0.05, 0.14), P.black, [0, 0, 0], [0, 0, 0], group);
  mk(boxGeo(0.045, 0.055, 0.02), P.gunmetalLight, [0, 0, -0.07], [0, 0, 0], group);
  // guard
  mk(boxGeo(0.11, 0.016, 0.022), P.steel, [0, 0, -0.085], [0, 0, 0], group);
  // blade
  mk(boxGeo(0.028, 0.008, 0.26), P.steel, [0, 0.004, -0.22], [0, 0, 0], group);
  mk(boxGeo(0.03, 0.02, 0.2), P.ceramicShade, [0, 0.012, -0.2], [0, 0, 0], group);
  mk(coneGeo(0.014, 0.08, 4), P.steel, [0, 0.004, -0.38], [Math.PI / 2, 0, 0], group);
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
  // top cap + lever
  mk(cylGeo(0.03, 0.034, 0.03, 10), P.gunmetalLight, [0, 0.065, 0], [0, 0, 0], nade);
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
    mk(boxGeo(0.05, 0.062, 0.24), P.purple, [0, 0.055, -0.06], [0, 0, 0], g);
    mk(boxGeo(0.052, 0.018, 0.225), P.violetGlow, [0, 0.092, -0.06], [0, 0, 0], g);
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
    mk(boxGeo(0.045, 0.14, 0.062), P.purpleDark, [0, -0.06, 0.04], [-0.22, 0, 0], g);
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

const SKIN_ANCHORS: Record<WeaponId, SkinAnchors> = {
  assault: { top: [0, 0.15, -0.16], front: [0, 0.05, -0.57], rear: [0, 0.01, 0.23], side: [0.068, 0.03, -0.13], body: [0, 0.02, -0.1] },
  sniper: { top: [0, 0.215, -0.2], front: [0, 0.045, -0.59], rear: [0, 0.02, 0.29], side: [0.064, 0.02, -0.14], body: [0, 0.02, -0.1] },
  shotgun: { top: [0, 0.1, -0.11], front: [0, 0.045, -0.53], rear: [0, 0.0, 0.32], side: [0.07, 0.0, -0.1], body: [0, 0.01, -0.07] },
  burst: { top: [0, 0.145, -0.08], front: [0, 0.04, -0.5], rear: [0, 0.0, 0.25], side: [0.064, 0.02, -0.1], body: [0, 0.02, -0.08] },
  handgun: { top: [0, 0.105, -0.01], front: [0, 0.05, -0.18], rear: [0, 0.05, 0.07], side: [0.048, 0.04, -0.03], body: [0, 0.05, -0.07] },
  revolver: { top: [0, 0.095, -0.03], front: [0, 0.065, -0.29], rear: [0, 0.07, 0.11], side: [0.048, 0.04, 0.02], body: [0, 0.04, -0.02] },
  energy: { top: [0.075, 0.11, -0.07], front: [0.075, 0.06, -0.215], rear: [0.075, 0.05, 0.06], side: [0.128, 0.06, -0.05], body: [0.075, 0.05, -0.06] },
  fists: { top: [0, 0.12, -0.06], front: [0, 0.06, -0.17], rear: [0, 0.05, 0.14], side: [0.09, 0.06, -0.06], body: [0, 0.04, -0.06] },
  knife: { top: [0, 0.04, -0.15], front: [0, 0.01, -0.31], rear: [0, 0.0, 0.08], side: [0.035, 0.0, -0.12], body: [0, 0.0, -0.12] },
  grenade: { top: [0, 0.15, -0.02], front: [0, 0.06, 0.04], rear: [0, 0.1, 0.04], side: [0.07, 0.11, -0.02], body: [0, 0.11, -0.02] },
};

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
  const px = x + 0.01;
  const py = y - 0.09;
  const pz = z - 0.01;
  mk(boxGeo(0.005, 0.055, 0.005), trim, [px, py + 0.03, pz], [0, 0, 0], cosmetic);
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
): void {
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  const scale =
    weapon === 'handgun' || weapon === 'revolver' ? 0.55 : weapon === 'energy' ? 0.82 : 1;
  const jitter = 1 + (profile.lengthJitter - 1) * 0.8;
  const [x, y, z] = a.body;
  const width = 0.1 * scale;
  const height = (profile.frame === 'heavy' ? 0.115 : profile.frame === 'compact' ? 0.075 : 0.09) * scale;
  const length = (profile.frame === 'long' ? 0.28 : profile.frame === 'compact' ? 0.17 : 0.235) * scale * jitter;
  const side = width * 0.43;
  const frontZ = z - length * 0.18;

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
}

function decorateGun(cosmetic: THREE.Group, profile: SkinProfile, weapon: WeaponId): void {
  const a = SKIN_ANCHORS[weapon];
  addSkinChassis(cosmetic, profile, a, weapon);
  addSkinFrame(cosmetic, profile, a);
  addSkinTop(cosmetic, profile, a);
  addSkinFront(cosmetic, profile, a);
  addSkinStock(cosmetic, profile, a);
  addSkinSide(cosmetic, profile, a);
  addSkinCharm(cosmetic, profile, a);
  addSerialDetails(cosmetic, profile, [a.body[0], a.body[1], a.body[2] + 0.02]);
}

function decorateKnife(cosmetic: THREE.Group, profile: SkinProfile): void {
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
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

function decorateFistHand(hand: THREE.Group, profile: SkinProfile, side: -1 | 1): void {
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

function decorateGrenade(cosmetic: THREE.Group, profile: SkinProfile): void {
  const trim = accentMaterial(profile);
  const dark = darkMaterial(profile);
  const x = 0;
  const y = 0.115;
  const z = -0.02;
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

function decorateModel(model: WeaponModel, id: WeaponId, skin: SkinDef): void {
  if (skin.id === 'standard') {
    clearCosmetic(model.cosmetic);
    for (const hand of model.punchHands ?? []) {
      clearCosmetic(hand.children.find((child) => child.name === 'skin-cosmetic') as THREE.Group | undefined);
    }
    return;
  }
  if (!model.cosmetic) return;
  const profile = skinProfile(skin, id);
  const jitter = 1 + (profile.lengthJitter - 1) * 0.6;
  model.cosmetic.scale.set(jitter, 1 + (profile.lengthJitter - 1) * 0.3, jitter);
  if (id === 'fists' && model.punchHands) {
    clearCosmetic(model.cosmetic);
    decorateFistHand(model.punchHands[0], profile, -1);
    decorateFistHand(model.punchHands[1], profile, 1);
    return;
  }
  if (!model.cosmetic) return;
  clearCosmetic(model.cosmetic);
  if (id === 'knife') decorateKnife(model.cosmetic, profile);
  else if (id === 'grenade') decorateGrenade(model.cosmetic, profile);
  else decorateGun(model.cosmetic, profile, id);
}

function buildWeapon(id: WeaponId): WeaponModel {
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
  }
  const cosmetic = new THREE.Group();
  cosmetic.name = 'skin-cosmetic';
  model.group.add(cosmetic);
  model.cosmetic = cosmetic;
  return model;
}

/* ========================================================================== */
/* Viewmodel                                                                  */
/* ========================================================================== */

const BASE_POS = new THREE.Vector3(0.335, -0.275, -0.47);
const BASE_ROT = new THREE.Euler(0.02, 0.155, -0.03, 'YXZ');
const ADS_Z = -0.4;
/** Rivals viewmodels are huge and close to the lens. */
const VM_SCALE = 1.2;
const SPRINT_POS = new THREE.Vector3(0.05, -0.055, 0.035);
const SPRINT_ROT = new THREE.Euler(-0.14, 0.2, -0.28, 'YXZ');

export function createViewmodel(): ViewmodelAPI {
  const group = new THREE.Group();
  group.name = 'viewmodel';
  group.userData.viewmodel = true;

  // A tight fill light that only reaches the viewmodel; the arena is far away.
  const fill = new THREE.PointLight(0xfff2dd, 1.35, 2.4, 2);
  fill.position.set(-0.55, 0.62, 0.55);
  group.add(fill);
  const rim = new THREE.PointLight(0x9fd4ff, 0.7, 1.9, 2);
  rim.position.set(0.7, 0.35, 0.2);
  group.add(rim);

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
    sightOffset.applyEuler(baseRot);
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
    rZv += 0.85 * s * skinMotion;
    rPv += 1.7 * s * skinMotion;
    rRv += (Math.random() * 2 - 1) * 2.6 * s * skinMotion;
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
    const reloadDip = s.reloading ? Math.sin(Math.min(1, rp * 1.12) * Math.PI) : 0;
    const reloadRoll = s.reloading ? Math.sin(rp * Math.PI * 2) * 0.5 : 0;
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
    flashMat.color.setHex(skin.palette.glow);
    for (const [id, model] of models) decorateModel(model, id, skin);
    const palette = skin.palette;
    P.gold.color.setHex(palette.gold);
    P.goldLight.color.setHex(palette.goldLight);
    P.goldDark.color.setHex(palette.goldDark);
    P.ceramic.color.setHex(palette.ceramic);
    P.ceramicShade.color.setHex(palette.ceramicShade);
    P.steel.color.setHex(palette.metal);
    for (const glowMat of [P.violetGlow, P.cyan, P.red] as const) {
      glowMat.color.setHex(palette.glow);
      glowMat.emissive.setHex(palette.glow);
    }
    // The receiver and hardware are part of the skin too: leaving them stock
    // black made every finish read as a stripe of colour on the same gun. The
    // stock skin keeps its original dark combat hardware for contrast.
    const shade = new THREE.Color(palette.ceramicShade);
    const black = new THREE.Color(0x05060a);
    if (skin.id === 'standard') {
      P.black.color.setHex(0x0e0f12);
      P.gunmetal.color.setHex(0x2b2d33);
      P.gunmetalLight.color.setHex(0x43464e);
      P.purple.color.setHex(0x6d28d9);
      P.purpleDark.color.setHex(0x35106e);
      P.olive.color.setHex(0x4c5d34);
      P.wood.color.setHex(0x6b4a2b);
      P.brass.color.setHex(0xc9a227);
      P.glass.color.setHex(0x9ad8ff);
    } else {
      P.black.color.copy(shade).lerp(black, 0.62);
      P.gunmetal.color.copy(shade);
      P.gunmetalLight.color.copy(shade).lerp(new THREE.Color(0xffffff), 0.14);
      P.purple.color.setHex(palette.glow);
      P.purpleDark.color.setHex(palette.goldDark);
      P.olive.color.copy(shade).lerp(black, 0.28);
      P.wood.color.setHex(palette.goldDark);
      P.brass.color.setHex(palette.goldLight);
      P.glass.color.setHex(palette.glow);
    }
    P.lens.color.setHex(palette.glow);
    applyFinish(finishKind(skin));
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
    applyFinish(wrap.pattern);
  }

  type FinishKind = SkinFinish;

  function finishKind(skin: SkinDef): FinishKind {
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
        return 'none';
    }
  }

  const finishTextures = new Map<FinishKind, THREE.CanvasTexture>();

  function finishTexture(kind: FinishKind): THREE.CanvasTexture | null {
    if (kind === 'none') return null;
    const cached = finishTextures.get(kind);
    if (cached) return cached;

    const size = 96;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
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
        ctx.arc(size / 2, size / 2, 10 + i * 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2.5, 1.6);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    finishTextures.set(kind, texture);
    return texture;
  }

  function applyFinish(kind: FinishKind): void {
    const map = finishTexture(kind);
    for (const material of [P.ceramic, P.ceramicShade, P.gunmetal, P.gunmetalLight, P.black]) {
      if (material.map === map) continue;
      material.map = map;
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

  const painted = !!wrap || skin.id !== 'standard';
  if (!painted) {
    return { group: model.group, dispose: () => {} };
  }

  const palette = skin.palette;
  const body = wrap ? wrap.body : palette.ceramic;
  const accent = wrap ? wrap.accent : palette.ceramicShade;
  const gold = wrap ? wrap.accent : palette.gold;
  const goldLight = wrap ? wrap.glow : palette.goldLight;
  const goldDark = wrap ? wrap.body : palette.goldDark;
  const metal = wrap ? wrap.accent : palette.metal;
  const glow = wrap ? wrap.glow : palette.glow;
  const shade = new THREE.Color(accent);
  const dark = new THREE.Color(0x05060a);
  const bodyMaterials: THREE.Material[] = [P.ceramic, P.ceramicShade, P.gunmetal, P.gunmetalLight, P.black];
  const glowMaterials: THREE.Material[] = [P.violetGlow, P.cyan, P.red];
  const clones = new Map<THREE.Material, THREE.Material>();
  const owned: THREE.Material[] = [];

  const cloneMaterial = (material: THREE.Material): THREE.Material => {
    const cached = clones.get(material);
    if (cached) return cached;
    const next = material.clone() as THREE.MeshStandardMaterial;
    if (next.color) {
      if (material === P.ceramic || material === P.gunmetal) next.color.setHex(body);
      else if (material === P.ceramicShade || material === P.gunmetalLight) next.color.setHex(accent);
      else if (material === P.gold) next.color.setHex(gold);
      else if (material === P.goldLight) next.color.setHex(goldLight);
      else if (material === P.goldDark) next.color.setHex(goldDark);
      else if (material === P.steel) next.color.setHex(metal);
      else if (material === P.black) next.color.copy(shade).lerp(dark, 0.55);
      else if (material === P.purple) next.color.setHex(glow);
      else if (material === P.purpleDark) next.color.setHex(goldDark);
      else if (material === P.olive) next.color.copy(shade).lerp(dark, 0.28);
      else if (material === P.wood) next.color.setHex(goldDark);
      else if (material === P.brass) next.color.setHex(goldLight);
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
    return next;
  };

  model.group.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map(cloneMaterial)
      : cloneMaterial(mesh.material);
  });

  return {
    group: model.group,
    dispose: () => {
      for (const material of owned) material.dispose();
    },
  };
}
