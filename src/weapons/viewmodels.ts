import * as THREE from 'three';
import type { ViewmodelAPI, ViewmodelState, WeaponId } from '../core/types';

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

function buildWeapon(id: WeaponId): WeaponModel {
  switch (id) {
    case 'assault':
      return buildAssault();
    case 'sniper':
      return buildSniper();
    case 'shotgun':
      return buildShotgun();
    case 'burst':
      return buildBurst();
    case 'handgun':
      return buildHandgun();
    case 'revolver':
      return buildRevolver();
    case 'energy':
      return buildEnergy();
    case 'fists':
      return buildFists();
    case 'knife':
      return buildKnife();
    case 'grenade':
      return buildGrenade();
  }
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
  const getModel = (id: WeaponId): WeaponModel => {
    let m = models.get(id);
    if (!m) {
      m = buildWeapon(id);
      m.group.visible = false;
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
    rZv += 0.85 * s;
    rPv += 1.7 * s;
    rRv += (Math.random() * 2 - 1) * 2.6 * s;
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
      swingT = Math.max(0, swingT - dt / 0.3);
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
  };
}

/** Debug helper: build a fresh model for inspection. */
export function pickWeaponModel(id: WeaponId): THREE.Group {
  return buildWeapon(id).group;
}
