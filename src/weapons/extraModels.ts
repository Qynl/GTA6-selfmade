import * as THREE from 'three';

/**
 * Viewmodels for the expanded RIVALS roster.
 *
 * These builders cannot import `viewmodels.ts` (that module imports this one),
 * so the shared primitive vocabulary arrives as a `ModelKit` at call time. Each
 * weapon is built from the same cheap cached boxes, cylinders, cones and tori
 * as the base ten, and every one has its own recognisable outline.
 */

type V3 = [number, number, number];

export interface ModelKit {
  P: Record<string, THREE.Material>;
  mk(
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    pos?: V3,
    rot?: V3,
    parent?: THREE.Object3D,
  ): THREE.Mesh;
  boxGeo(w: number, h: number, d: number): THREE.BufferGeometry;
  cylGeo(rTop: number, rBottom: number, h: number, seg?: number): THREE.BufferGeometry;
  torusGeo(r: number, tube: number, radialSeg?: number, tubularSeg?: number, arc?: number): THREE.BufferGeometry;
  coneGeo(r: number, h: number, seg?: number): THREE.BufferGeometry;
  sphereGeo(r: number, w?: number, h?: number): THREE.BufferGeometry;
  octaGeo(r: number): THREE.BufferGeometry;
  arm(parent: THREE.Object3D, side: -1 | 1, wrist: V3, angle: V3, length?: number): THREE.Group;
  makeFlash(parent: THREE.Object3D, at: THREE.Vector3, size?: number): THREE.Group;
}

export interface ExtraModel {
  group: THREE.Group;
  isMelee: boolean;
  canAds: boolean;
  sight: THREE.Vector3;
  muzzle: THREE.Vector3;
  eject: THREE.Vector3;
  mag?: { obj: THREE.Object3D; base: THREE.Vector3 };
  flash?: THREE.Group;
  punchHands?: THREE.Group[];
  pose?: { pos: THREE.Vector3; rot: THREE.Euler };
}

type Builder = (k: ModelKit) => ExtraModel;

/* -------------------------------------------------------------------------- */
/* Shared detail helpers                                                      */
/* -------------------------------------------------------------------------- */

/** A toothed top rail, the fastest way to make a block read as a real gun. */
function rail(k: ModelKit, g: THREE.Object3D, y: number, z: number, len: number, teeth: number, mat: THREE.Material): void {
  k.mk(k.boxGeo(0.048, 0.016, len), mat, [0, y, z], [0, 0, 0], g);
  for (let i = 0; i < teeth; i++) {
    const t = teeth === 1 ? 0.5 : i / (teeth - 1);
    k.mk(k.boxGeo(0.056, 0.009, 0.012), mat, [0, y + 0.011, z - len / 2 + 0.02 + t * (len - 0.04)], [0, 0, 0], g);
  }
}

/** Butt pad + comb so a stock is not a bare plank. */
function buttPad(k: ModelKit, g: THREE.Object3D, z: number, h: number, mat: THREE.Material, pad: THREE.Material): void {
  k.mk(k.boxGeo(0.062, h, 0.16), mat, [0, -0.005, z], [0.03, 0, 0], g);
  k.mk(k.boxGeo(0.066, 0.03, 0.035), pad, [0, -0.005, z + 0.1], [0, 0, 0], g);
}

/** Trigger guard loop + blade. */
function trigger(k: ModelKit, g: THREE.Object3D, z: number, y: number, mat: THREE.Material): void {
  k.mk(k.torusGeo(0.03, 0.006, 4, 10, Math.PI * 1.25), mat, [0, y, z], [0, 0, -0.25], g);
  k.mk(k.boxGeo(0.008, 0.03, 0.008), mat, [0, y + 0.005, z - 0.02], [0.3, 0, 0], g);
}

/* -------------------------------------------------------------------------- */
/* Primary                                                                    */
/* -------------------------------------------------------------------------- */

const uzi: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-uzi';
  // One stamped receiver runs from the stock hinge to the barrel nut. Large
  // volumes first; the small hardware goes on top of a solid body.
  k.mk(k.boxGeo(0.088, 0.115, 0.32), k.P.gunmetal, [0, 0.035, -0.09], [0, 0, 0], g);
  k.mk(k.boxGeo(0.092, 0.03, 0.3), k.P.gunmetalLight, [0, 0.104, -0.09], [0, 0, 0], g);
  k.mk(k.boxGeo(0.078, 0.018, 0.28), k.P.black, [0, 0.12, -0.09], [0, 0, 0], g);
  // Barrel enters the receiver by 3 cm; a nut covers the seam.
  k.mk(k.cylGeo(0.015, 0.016, 0.16, 10), k.P.steel, [0, 0.045, -0.3], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.025, 0.025, 0.035, 10), k.P.black, [0, 0.045, -0.235], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.02, 0.02, 0.03, 10), k.P.black, [0, 0.045, -0.375], [Math.PI / 2, 0, 0], g);
  // Handguard wraps the barrel instead of sitting under it.
  k.mk(k.boxGeo(0.072, 0.078, 0.13), k.P.black, [0, 0.04, -0.27], [0, 0, 0], g);
  k.mk(k.boxGeo(0.074, 0.012, 0.11), k.P.gunmetalLight, [0, 0.082, -0.27], [0, 0, 0], g);
  // Mag well and one continuous stick mag.
  const magGroup = new THREE.Group();
  magGroup.position.set(0, -0.02, -0.1);
  k.mk(k.boxGeo(0.052, 0.075, 0.08), k.P.gunmetal, [0, 0, 0], [0, 0, 0], magGroup);
  k.mk(k.boxGeo(0.044, 0.18, 0.06), k.P.gunmetal, [0, -0.1, -0.018], [-0.08, 0, 0], magGroup);
  k.mk(k.boxGeo(0.048, 0.025, 0.062), k.P.black, [0, -0.195, -0.03], [-0.08, 0, 0], magGroup);
  g.add(magGroup);
  // Wire stock starts inside the receiver and ends in a real butt plate.
  k.mk(k.boxGeo(0.082, 0.06, 0.1), k.P.gunmetal, [0, 0.03, 0.06], [0, 0, 0], g);
  for (const side of [-1, 1]) {
    k.mk(k.boxGeo(0.014, 0.014, 0.19), k.P.steel, [side * 0.033, 0.03, 0.19], [0, 0, 0], g);
  }
  k.mk(k.boxGeo(0.082, 0.06, 0.016), k.P.black, [0, 0.03, 0.285], [0, 0, 0], g);
  // Grip enters the receiver; guard hangs from the same block.
  k.mk(k.boxGeo(0.048, 0.15, 0.06), k.P.black, [0, -0.06, 0.0], [-0.24, 0, 0], g);
  trigger(k, g, -0.015, -0.03, k.P.gunmetal);
  // Sights sit on the top cover, not above it.
  k.mk(k.boxGeo(0.032, 0.02, 0.03), k.P.black, [0, 0.135, -0.06], [0, 0, 0], g);
  k.mk(k.boxGeo(0.008, 0.03, 0.008), k.P.black, [0, 0.135, -0.33], [0, 0, 0], g);
  // Ejection port and bolt handle.
  k.mk(k.boxGeo(0.012, 0.04, 0.1), k.P.black, [0.045, 0.06, -0.13], [0, 0, 0], g);
  k.mk(k.boxGeo(0.022, 0.018, 0.032), k.P.steel, [0.05, 0.085, -0.05], [0, 0, 0], g);
  k.arm(g, 1, [0.02, -0.12, 0.05], [0.55, -0.08, -0.08], 0.32);
  k.arm(g, -1, [-0.005, -0.05, -0.25], [0.78, 0.24, 0.32], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.14, -0.06),
    muzzle: new THREE.Vector3(0, 0.045, -0.39),
    eject: new THREE.Vector3(0.046, 0.06, -0.05),
    mag: { obj: magGroup, base: magGroup.position.clone() },
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.045, -0.4), 0.18),
  };
};

const energyRifle: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-energy-rifle';
  // One solid receiver from stock to barrel nut. The coil barrel enters it,
  // so the gun reads as a rifle instead of a rack of floating bars.
  k.mk(k.boxGeo(0.082, 0.115, 0.4), k.P.purpleDark, [0, 0.04, -0.12], [0, 0, 0], g);
  k.mk(k.boxGeo(0.086, 0.05, 0.34), k.P.purple, [0, 0.04, -0.14], [0, 0, 0], g);
  // Flush glow strips down both sides.
  k.mk(k.boxGeo(0.09, 0.012, 0.26), k.P.cyan, [0, 0.065, -0.16], [0, 0, 0], g);
  // Coil barrel with three rings and a muzzle bell.
  k.mk(k.cylGeo(0.02, 0.022, 0.34, 10), k.P.steel, [0, 0.045, -0.45], [Math.PI / 2, 0, 0], g);
  for (let i = 0; i < 3; i++) {
    k.mk(k.torusGeo(0.034, 0.009, 4, 12), k.P.violetGlow, [0, 0.045, -0.38 - i * 0.07], [0, 0, 0], g);
  }
  k.mk(k.cylGeo(0.03, 0.038, 0.06, 12), k.P.purple, [0, 0.045, -0.63], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.024, 0.024, 0.008, 12), k.P.cyan, [0, 0.045, -0.665], [Math.PI / 2, 0, 0], g);
  // Handguard wraps the barrel roots.
  k.mk(k.boxGeo(0.075, 0.08, 0.14), k.P.purple, [0, 0.04, -0.34], [0, 0, 0], g);
  // Energy cell enters the mag well.
  const cell = new THREE.Group();
  cell.position.set(0, -0.03, -0.1);
  k.mk(k.boxGeo(0.054, 0.07, 0.09), k.P.purpleDark, [0, 0, 0], [0, 0, 0], cell);
  k.mk(k.boxGeo(0.05, 0.1, 0.075), k.P.gunmetal, [0, -0.07, 0], [0, 0, 0], cell);
  k.mk(k.boxGeo(0.052, 0.016, 0.08), k.P.cyan, [0, -0.05, 0], [0, 0, 0], cell);
  g.add(cell);
  // Grip enters the receiver.
  k.mk(k.boxGeo(0.052, 0.15, 0.06), k.P.black, [0, -0.07, 0.02], [-0.26, 0, 0], g);
  trigger(k, g, -0.01, -0.03, k.P.gunmetal);
  // Stock starts inside the receiver and ends in a butt pad.
  k.mk(k.boxGeo(0.062, 0.1, 0.18), k.P.purple, [0, 0.035, 0.15], [0, 0, 0], g);
  k.mk(k.boxGeo(0.075, 0.12, 0.035), k.P.black, [0, 0.02, 0.25], [0.02, 0, 0], g);
  // Rail + front post on the body.
  rail(k, g, 0.108, -0.16, 0.24, 6, k.P.purpleDark);
  k.mk(k.boxGeo(0.01, 0.03, 0.01), k.P.black, [0, 0.13, -0.5], [0, 0, 0], g);
  k.arm(g, 1, [0.03, -0.12, 0.06], [0.58, -0.1, -0.08], 0.33);
  k.arm(g, -1, [-0.005, -0.02, -0.3], [0.72, 0.2, 0.33], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.135, -0.1),
    muzzle: new THREE.Vector3(0, 0.045, -0.68),
    eject: new THREE.Vector3(0.042, 0.06, -0.02),
    mag: { obj: cell, base: cell.position.clone() },
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.045, -0.69), 0.22),
  };
};

const minigun: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-minigun';
  k.mk(k.boxGeo(0.16, 0.17, 0.26), k.P.gunmetal, [0, 0.03, -0.04], [0, 0, 0], g);
  k.mk(k.boxGeo(0.17, 0.04, 0.22), k.P.gunmetalLight, [0, 0.115, -0.05], [0, 0, 0], g);
  // Six-barrel cluster on a real bearing housing. The old hub sat 10 cm in
  // front of the receiver with nothing joining it, so the barrels floated.
  k.mk(k.boxGeo(0.145, 0.15, 0.14), k.P.gunmetal, [0, 0.045, -0.19], [0, 0, 0], g);
  for (const side of [-1, 1]) {
    k.mk(k.boxGeo(0.012, 0.1, 0.12), k.P.gunmetalLight, [side * 0.077, 0.045, -0.19], [0, 0, 0], g);
  }
  const hub = new THREE.Group();
  hub.position.set(0, 0.045, -0.26);
  k.mk(k.cylGeo(0.075, 0.075, 0.05, 12), k.P.black, [0, 0, 0], [Math.PI / 2, 0, 0], hub);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    k.mk(k.cylGeo(0.016, 0.016, 0.42, 8), k.P.steel, [Math.cos(a) * 0.042, Math.sin(a) * 0.042, -0.23], [Math.PI / 2, 0, 0], hub);
  }
  k.mk(k.cylGeo(0.078, 0.078, 0.04, 12), k.P.gunmetalLight, [0, 0, -0.33], [Math.PI / 2, 0, 0], hub);
  k.mk(k.torusGeo(0.062, 0.01, 4, 14), k.P.brass, [0, 0, -0.34], [0, 0, 0], hub);
  k.mk(k.cylGeo(0.074, 0.074, 0.03, 12), k.P.gunmetalLight, [0, 0, -0.44], [Math.PI / 2, 0, 0], hub);
  // Barrel clamp and motor housing: the spinning cluster needs something to
  // spin inside, and the old hub ended in open air.
  k.mk(k.cylGeo(0.056, 0.056, 0.03, 12), k.P.gunmetalLight, [0, 0, -0.2], [Math.PI / 2, 0, 0], hub);
  k.mk(k.cylGeo(0.06, 0.06, 0.015, 12), k.P.black, [0, 0, -0.2], [Math.PI / 2, 0, 0], hub);
  g.add(hub);
  k.mk(k.boxGeo(0.1, 0.09, 0.1), k.P.black, [0, 0.045, -0.2], [0, 0, 0], g);
  k.mk(k.cylGeo(0.012, 0.012, 0.04, 8), k.P.brass, [0.06, 0.085, -0.22], [0, 0, Math.PI / 2], g);
  for (let i = 0; i < 5; i++) k.mk(k.boxGeo(0.012, 0.01, 0.02), k.P.brass, [0.19, 0.02 - i * 0.004, 0.08 + i * 0.012], [0.3, 0, 0], g);
  // ammo box + feed chute
  k.mk(k.boxGeo(0.1, 0.13, 0.14), k.P.olive, [0.12, -0.02, 0.02], [0, 0, 0], g);
  k.mk(k.boxGeo(0.1, 0.03, 0.145), k.P.black, [0.12, 0.05, 0.02], [0, 0, 0], g);
  k.mk(k.boxGeo(0.04, 0.03, 0.1), k.P.brass, [0.09, 0.04, -0.06], [0.2, 0.3, 0], g);
  // Rounds visible in the feed chute, so the box is not a green cube.
  for (let i = 0; i < 7; i++) {
    k.mk(k.cylGeo(0.011, 0.011, 0.04, 6), k.P.brass, [0.105 - i * 0.02, 0.015, 0.03 + i * 0.014], [0, 0, Math.PI / 2], g);
  }
  // top strap joins the receiver to the spinning hub
  k.mk(k.boxGeo(0.07, 0.025, 0.14), k.P.gunmetalLight, [0, 0.107, -0.22], [0, 0, 0], g);
  // front barrel clamp keeps the six barrels as one bundle
  k.mk(k.cylGeo(0.07, 0.07, 0.03, 12), k.P.gunmetalLight, [0, 0.045, -0.5], [Math.PI / 2, 0, 0], g);
  // carry handle + rear grips
  k.mk(k.boxGeo(0.04, 0.03, 0.18), k.P.black, [0, 0.15, 0.02], [0, 0, 0], g);
  k.mk(k.boxGeo(0.02, 0.04, 0.02), k.P.black, [0, 0.13, -0.06], [0, 0, 0], g);
  k.mk(k.boxGeo(0.02, 0.04, 0.02), k.P.black, [0, 0.13, 0.1], [0, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.12, 0.055), k.P.black, [0, -0.07, 0.08], [-0.25, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.12, 0.055), k.P.black, [-0.07, -0.08, -0.02], [-0.25, 0.2, 0], g);
  // Front blade sight on the barrel clamp, so the minigun has an aim point.
  // It sits on the barrels instead of hovering 1.5 cm above them.
  k.mk(k.boxGeo(0.012, 0.03, 0.02), k.P.black, [0, 0.092, -0.55], [0, 0, 0], g);
  k.mk(k.boxGeo(0.055, 0.012, 0.03), k.P.gunmetalLight, [0, 0.082, -0.55], [0, 0, 0], g);
  k.arm(g, 1, [0.03, -0.12, 0.11], [0.6, -0.1, -0.08], 0.33);
  k.arm(g, -1, [-0.07, -0.13, 0.0], [0.7, 0.3, 0.3], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.15, 0.04),
    muzzle: new THREE.Vector3(0, 0.045, -0.72),
    eject: new THREE.Vector3(0.12, -0.02, 0.05),
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.045, -0.72), 0.3),
  };
};

const flamethrower: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-flamethrower';
  k.mk(k.boxGeo(0.09, 0.11, 0.28), k.P.gunmetal, [0, 0.04, -0.05], [0, 0, 0], g);
  k.mk(k.boxGeo(0.096, 0.03, 0.24), k.P.red, [0, 0.1, -0.07], [0, 0, 0], g);
  // twin fuel tanks behind the receiver
  k.mk(k.cylGeo(0.058, 0.058, 0.28, 12), k.P.olive, [0.075, -0.025, 0.2], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.058, 0.058, 0.28, 12), k.P.olive, [-0.075, -0.025, 0.2], [Math.PI / 2, 0, 0], g);
  // Hazard bands on both tanks, so the fuel load reads from the side.
  for (const side of [-1, 1]) for (let i = 0; i < 2; i++) k.mk(k.torusGeo(0.059, 0.009, 4, 12), k.P.red, [side * 0.075, -0.025, 0.13 + i * 0.12], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.058, 0.058, 0.03, 12), k.P.gunmetal, [0.06, -0.02, 0.34], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.058, 0.058, 0.03, 12), k.P.gunmetal, [-0.06, -0.02, 0.34], [Math.PI / 2, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.03, 0.16), k.P.red, [0, 0.14, 0.16], [0.2, 0, 0], g);
  // nozzle with pilot light
  k.mk(k.cylGeo(0.022, 0.026, 0.22, 10), k.P.gunmetal, [0, 0.04, -0.28], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.045, 0.03, 0.07, 10), k.P.brass, [0, 0.04, -0.4], [Math.PI / 2, 0, 0], g);
  // Fuel hose from the tanks to the nozzle, a pressure gauge and a wire guard
  // over the pilot light.
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    k.mk(k.cylGeo(0.012, 0.012, 0.1, 8), k.P.black, [0.16 - t * 0.14, -0.015 + t * 0.055, 0.2 - t * 0.4], [0.4 + t * 0.6, 0, 0.5 - t * 0.5], g);
  }
  k.mk(k.cylGeo(0.02, 0.022, 0.02, 10), k.P.brass, [-0.03, 0.075, 0.0], [0.2, 0, 0], g);
  k.mk(k.cylGeo(0.012, 0.012, 0.006, 10), k.P.ceramic, [-0.03, 0.075, -0.012], [Math.PI / 2, 0, 0], g);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    k.mk(k.cylGeo(0.003, 0.003, 0.1, 5), k.P.steel, [Math.cos(a) * 0.045, 0.04 + Math.sin(a) * 0.045, -0.47], [0, 0, 0], g);
  }
  k.mk(k.cylGeo(0.05, 0.05, 0.014, 10), k.P.black, [0, 0.04, -0.44], [Math.PI / 2, 0, 0], g);
  // Pilot-light ring: the flame weapon needs a visible ignition point.
  k.mk(k.torusGeo(0.055, 0.007, 4, 12), k.P.cyan, [0, 0.04, -0.45], [0, 0, 0], g);
  k.mk(k.cylGeo(0.012, 0.012, 0.03, 8), k.P.cyan, [0.03, 0.075, -0.43], [0, 0, 0], g);
  k.mk(k.coneGeo(0.04, 0.09, 10), k.P.gunmetal, [0, 0.04, -0.47], [Math.PI / 2, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.13, 0.06), k.P.black, [0, -0.06, 0.02], [-0.26, 0, 0], g);
  trigger(k, g, -0.02, -0.035, k.P.gunmetal);
  k.arm(g, 1, [0.02, -0.11, 0.04], [0.58, -0.1, -0.08], 0.32);
  k.arm(g, -1, [-0.005, -0.02, -0.18], [0.72, 0.22, 0.32], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.13, -0.05),
    muzzle: new THREE.Vector3(0, 0.04, -0.52),
    eject: new THREE.Vector3(0, 0, 0),
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.04, -0.53), 0.34),
  };
};

const bow: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-bow';
  // Riser: a laminated wood/gunmetal body with a real grip.
  k.mk(k.boxGeo(0.055, 0.18, 0.07), k.P.wood, [0, 0.03, -0.06], [0, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.05, 0.05), k.P.gunmetal, [0, 0.03, -0.1], [0, 0, 0], g);
  k.mk(k.boxGeo(0.038, 0.13, 0.045), k.P.black, [0, 0.03, -0.02], [0, 0, 0], g);
  for (let i = 0; i < 3; i++) k.mk(k.boxGeo(0.06, 0.008, 0.048), k.P.ceramicShade, [0, -0.02 + i * 0.05, -0.06], [0, 0, 0], g);
  // Limbs: thick laminate with a contrasting back and a cam at each tip. The
  // old limbs were pencil-thin and the string floated 30 cm behind them.
  for (const s of [1, -1]) {
    k.mk(k.boxGeo(0.03, 0.22, 0.05), k.P.wood, [0, 0.03 + s * 0.13, -0.04], [-s * 0.22, 0, 0], g);
    k.mk(k.boxGeo(0.024, 0.2, 0.042), k.P.gunmetal, [0, 0.03 + s * 0.31, 0.0], [-s * 0.36, 0, 0], g);
    k.mk(k.boxGeo(0.032, 0.14, 0.014), k.P.ceramicShade, [0, 0.03 + s * 0.33, 0.025], [-s * 0.36, 0, 0], g);
    k.mk(k.cylGeo(0.03, 0.03, 0.034, 8), k.P.brass, [0, 0.03 + s * 0.42, 0.05], [0, 0, Math.PI / 2], g);
    k.mk(k.coneGeo(0.018, 0.07, 4), k.P.steel, [0, 0.03 + s * 0.43, 0.04], [s * 0.5, 0, 0], g);
  }
  // Sight window with three range pins, and a stabiliser bar with its weight.
  // Sight ring grows out of the riser, and the stabiliser gets a bracket, so
  // neither part floats above the bow.
  k.mk(k.boxGeo(0.02, 0.045, 0.03), k.P.gunmetal, [0, 0.1, -0.055], [0, 0, 0], g);
  k.mk(k.torusGeo(0.036, 0.006, 4, 12), k.P.gunmetalLight, [0, 0.128, -0.07], [0, 0, 0], g);
  for (let i = 0; i < 3; i++) {
    k.mk(k.boxGeo(0.005, 0.005, 0.03), k.P.cyan, [0, 0.105 + i * 0.02, -0.075 - i * 0.002], [0, 0, 0], g);
  }
  k.mk(k.boxGeo(0.03, 0.06, 0.05), k.P.gunmetal, [0, 0.075, -0.09], [0.35, 0, 0], g);
  // Riser plate ties the sight, rest and stabiliser into the riser.
  k.mk(k.boxGeo(0.055, 0.1, 0.03), k.P.gunmetal, [0, 0.075, -0.07], [0, 0, 0], g);
  k.mk(k.cylGeo(0.014, 0.014, 0.22, 8), k.P.gunmetal, [0, 0.1, -0.2], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.03, 0.03, 0.04, 10), k.P.black, [0, 0.11, -0.32], [Math.PI / 2, 0, 0], g);
  k.mk(k.torusGeo(0.02, 0.005, 4, 10), k.P.brass, [0, 0.11, -0.29], [0, 0, 0], g);
  // Arrow rest and cable guard, so the arrow sits on something.
  k.mk(k.boxGeo(0.012, 0.045, 0.03), k.P.gunmetal, [0.035, 0.06, -0.04], [0, 0, 0.2], g);
  k.mk(k.cylGeo(0.006, 0.006, 0.14, 6), k.P.gunmetalLight, [-0.04, 0.07, 0.02], [0.5, 0, 0], g);
  // String: tip to tip on the limb plane, so it visibly connects both cams.
  k.mk(k.boxGeo(0.005, 0.84, 0.005), k.P.ceramicShade, [0, 0.03, 0.055], [0, 0, 0], g);
  for (const s of [-1, 1]) k.mk(k.boxGeo(0.014, 0.03, 0.014), k.P.black, [0, 0.03 + s * 0.24, 0.055], [0, 0, 0], g);
  // nocked arrow along the rail
  k.mk(k.cylGeo(0.005, 0.005, 0.5, 6), k.P.steel, [0, 0.03, -0.22], [Math.PI / 2, 0, 0], g);
  k.mk(k.coneGeo(0.014, 0.06, 4), k.P.cyan, [0, 0.03, -0.5], [Math.PI / 2, 0, 0], g);
  k.mk(k.boxGeo(0.03, 0.005, 0.06), k.P.red, [0, 0.03, 0.02], [0, 0, 0], g);
  k.arm(g, 1, [0.0, -0.06, 0.02], [0.5, -0.05, -0.05], 0.33);
  k.arm(g, -1, [-0.03, -0.1, -0.04], [0.7, 0.45, 0.3], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.05, -0.16),
    muzzle: new THREE.Vector3(0, 0.03, -0.53),
    eject: new THREE.Vector3(0, 0, 0),
  };
};

const crossbow: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-crossbow';
  k.mk(k.boxGeo(0.072, 0.095, 0.44), k.P.wood, [0, 0.03, -0.09], [0, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.025, 0.46), k.P.gunmetal, [0, 0.08, -0.1], [0, 0, 0], g);
  // Nose block joins the stock to the limb roots.
  k.mk(k.boxGeo(0.075, 0.06, 0.06), k.P.gunmetal, [0, 0.045, -0.25], [0, 0, 0], g);
  // limbs across the front
  for (const s of [1, -1]) {
    // Laminated limbs read as a bow, not two rods: thick at the root, tapered
    // at the tip, with a cream facing so they stand out against the stock.
    k.mk(k.boxGeo(0.28, 0.05, 0.05), k.P.wood, [s * 0.16, 0.06, -0.26], [0, s * 0.3, 0], g);
    k.mk(k.boxGeo(0.24, 0.02, 0.052), k.P.ceramicShade, [s * 0.17, 0.085, -0.27], [0, s * 0.3, 0], g);
    k.mk(k.coneGeo(0.02, 0.08, 4), k.P.steel, [s * 0.29, 0.06, -0.21], [0, 0, s * 1.4], g);
  }
  // String spans the two limb tips (across X). The old string ran fore-aft and
  // touched nothing, which read as a loose rod beside the crossbow.
  k.mk(k.boxGeo(0.52, 0.006, 0.006), k.P.ceramicShade, [0, 0.06, -0.255], [0, 0, 0], g);
  k.mk(k.cylGeo(0.01, 0.01, 0.36, 6), k.P.steel, [0, 0.075, -0.2], [Math.PI / 2, 0, 0], g);
  k.mk(k.coneGeo(0.018, 0.07, 4), k.P.steel, [0, 0.075, -0.4], [Math.PI / 2, 0, 0], g);
  // scope on two mounts that reach the rail
  for (const z of [0.01, -0.1]) {
    k.mk(k.boxGeo(0.04, 0.045, 0.02), k.P.gunmetal, [0, 0.098, z], [0, 0, 0], g);
  }
  k.mk(k.cylGeo(0.028, 0.03, 0.16, 10), k.P.black, [0, 0.125, -0.05], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.034, 0.034, 0.02, 10), k.P.brass, [0, 0.125, -0.13], [Math.PI / 2, 0, 0], g);
  // Foot stirrup at the nose.
  k.mk(k.torusGeo(0.055, 0.008, 4, 12), k.P.gunmetal, [0, 0.01, -0.29], [0, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.11, 0.06), k.P.black, [0, -0.06, 0.04], [-0.25, 0, 0], g);
  buttPad(k, g, 0.15, 0.09, k.P.wood, k.P.black);
  k.arm(g, 1, [0.02, -0.11, 0.06], [0.58, -0.1, -0.08], 0.32);
  k.arm(g, -1, [-0.01, -0.03, -0.2], [0.7, 0.2, 0.3], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.13, -0.05),
    muzzle: new THREE.Vector3(0, 0.075, -0.43),
    eject: new THREE.Vector3(0, 0, 0),
  };
};

const paintball: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-paintball';
  k.mk(k.boxGeo(0.072, 0.085, 0.26), k.P.ceramic, [0, 0.035, -0.06], [0, 0, 0], g);
  k.mk(k.boxGeo(0.078, 0.025, 0.24), k.P.red, [0, 0.088, -0.07], [0, 0, 0], g);
  // Hopper neck enters both the hopper and the receiver; the old neck floated
  // 1.5 cm above the body and the hopper looked balanced on air.
  k.mk(k.sphereGeo(0.048, 10, 8), k.P.glass, [0, 0.14, -0.05], [0, 0, 0], g);
  k.mk(k.cylGeo(0.03, 0.034, 0.07, 10), k.P.gunmetal, [0, 0.085, -0.05], [0, 0, 0], g);
  // barrel enters the receiver by 4 cm and runs long enough to read as a marker
  k.mk(k.cylGeo(0.017, 0.018, 0.4, 10), k.P.gunmetalLight, [0, 0.045, -0.33], [Math.PI / 2, 0, 0], g);
  k.mk(k.torusGeo(0.024, 0.006, 4, 10), k.P.red, [0, 0.045, -0.42], [0, 0, 0], g);
  for (let i = 0; i < 4; i++) k.mk(k.torusGeo(0.019, 0.004, 4, 10), k.P.black, [0, 0.045, -0.22 - i * 0.05], [0, 0, 0], g);
  // air tank at the rear, seated into the receiver, with a regulator and gauge
  k.mk(k.cylGeo(0.045, 0.045, 0.24, 12), k.P.steel, [0, -0.03, 0.16], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.048, 0.048, 0.03, 12), k.P.black, [0, -0.03, 0.28], [Math.PI / 2, 0, 0], g);
  k.mk(k.boxGeo(0.062, 0.06, 0.07), k.P.gunmetal, [0, -0.015, 0.04], [0, 0, 0], g);
  k.mk(k.cylGeo(0.02, 0.022, 0.05, 8), k.P.gunmetal, [0, -0.085, 0.1], [0, 0, 0], g);
  k.mk(k.cylGeo(0.018, 0.018, 0.008, 10), k.P.ceramic, [0.02, -0.085, 0.1], [0, 0, Math.PI / 2], g);
  k.mk(k.boxGeo(0.05, 0.07, 0.05), k.P.black, [0, -0.08, 0.02], [0.1, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.12, 0.055), k.P.black, [0, -0.06, 0.03], [-0.26, 0, 0], g);
  k.arm(g, 1, [0.02, -0.115, 0.05], [0.58, -0.1, -0.08], 0.32);
  k.arm(g, -1, [-0.005, -0.02, -0.16], [0.72, 0.22, 0.32], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.12, -0.05),
    muzzle: new THREE.Vector3(0, 0.045, -0.54),
    eject: new THREE.Vector3(0, 0, 0),
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.045, -0.55), 0.16),
  };
};

/* -------------------------------------------------------------------------- */
/* Secondary                                                                  */
/* -------------------------------------------------------------------------- */

const exogun: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-exogun';
  k.mk(k.boxGeo(0.075, 0.11, 0.24), k.P.gunmetal, [0, 0.05, -0.05], [0, 0, 0], g);
  k.mk(k.boxGeo(0.082, 0.035, 0.2), k.P.purple, [0, 0.115, -0.06], [0, 0, 0], g);
  k.mk(k.boxGeo(0.084, 0.02, 0.06), k.P.cyan, [0, 0.135, -0.1], [0, 0, 0], g);
  // heavy muzzle block and vents, joined to the frame by a lower rail
  k.mk(k.boxGeo(0.07, 0.09, 0.1), k.P.gunmetalLight, [0, 0.055, -0.2], [0, 0, 0], g);
  k.mk(k.boxGeo(0.034, 0.022, 0.17), k.P.black, [0, 0.006, -0.13], [0, 0, 0], g);
  k.mk(k.boxGeo(0.026, 0.05, 0.04), k.P.gunmetal, [0, 0.02, -0.23], [0, 0, 0], g);
  for (let i = 0; i < 3; i++) k.mk(k.boxGeo(0.074, 0.012, 0.014), k.P.black, [0, 0.04, -0.17 - i * 0.025], [0, 0, 0], g);
  k.mk(k.cylGeo(0.03, 0.034, 0.05, 10), k.P.black, [0, 0.055, -0.26], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.024, 0.024, 0.012, 10), k.P.cyan, [0, 0.055, -0.285], [Math.PI / 2, 0, 0], g);
  // side capacitor
  k.mk(k.cylGeo(0.026, 0.026, 0.09, 10), k.P.purpleDark, [0.055, 0.05, -0.02], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.028, 0.028, 0.02, 10), k.P.cyan, [0.055, 0.05, 0.03], [Math.PI / 2, 0, 0], g);
  const magGroup = new THREE.Group();
  magGroup.position.set(0, -0.01, -0.05);
  k.mk(k.boxGeo(0.045, 0.11, 0.07), k.P.gunmetal, [0, -0.055, 0], [-0.1, 0, 0], magGroup);
  k.mk(k.boxGeo(0.05, 0.02, 0.075), k.P.cyan, [0, -0.11, -0.005], [-0.1, 0, 0], magGroup);
  g.add(magGroup);
  k.mk(k.boxGeo(0.052, 0.14, 0.062), k.P.gunmetal, [0, -0.06, 0.045], [-0.24, 0, 0], g);
  trigger(k, g, -0.005, -0.02, k.P.gunmetal);
  k.arm(g, 1, [0.02, -0.11, 0.06], [0.55, -0.08, -0.08], 0.32);
  k.arm(g, -1, [-0.01, -0.13, 0.01], [0.7, 0.35, 0.35], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.14, -0.03),
    muzzle: new THREE.Vector3(0, 0.055, -0.3),
    eject: new THREE.Vector3(0.05, 0.08, -0.02),
    mag: { obj: magGroup, base: magGroup.position.clone() },
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.055, -0.31), 0.22),
  };
};

const freezeRay: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-freeze-ray';
  k.mk(k.boxGeo(0.05, 0.07, 0.22), k.P.ceramic, [0, 0.05, -0.06], [0, 0, 0], g);
  k.mk(k.boxGeo(0.054, 0.024, 0.2), k.P.cyan, [0, 0.09, -0.07], [0, 0, 0], g);
  // coil barrel
  k.mk(k.cylGeo(0.026, 0.03, 0.18, 10), k.P.gunmetal, [0, 0.055, -0.24], [Math.PI / 2, 0, 0], g);
  for (let i = 0; i < 3; i++) k.mk(k.torusGeo(0.033, 0.006, 4, 10), k.P.cyan, [0, 0.055, -0.18 - i * 0.05], [0, 0, 0], g);
  k.mk(k.cylGeo(0.032, 0.032, 0.02, 10), k.P.glass, [0, 0.055, -0.33], [Math.PI / 2, 0, 0], g);
  // coolant tank under the barrel
  k.mk(k.cylGeo(0.024, 0.024, 0.14, 10), k.P.glass, [0, 0.005, -0.2], [Math.PI / 2, 0, 0], g);
  // Side flask and an icicle nozzle: the freeze ray needs a visible coolant
  // supply, not a white box with three rings on it.
  k.mk(k.cylGeo(0.042, 0.042, 0.18, 12), k.P.glass, [-0.062, 0.02, -0.13], [Math.PI / 2, 0, 0], g);
  k.mk(k.torusGeo(0.043, 0.007, 4, 12), k.P.ceramicShade, [-0.062, 0.02, -0.13], [Math.PI / 2, 0, 0], g);
  k.mk(k.coneGeo(0.04, 0.1, 8), k.P.glass, [0, 0.055, -0.37], [Math.PI / 2, 0, 0], g);
  // grip + cell
  k.mk(k.boxGeo(0.042, 0.13, 0.058), k.P.gunmetal, [0, -0.055, 0.04], [-0.22, 0, 0], g);
  k.mk(k.boxGeo(0.03, 0.05, 0.045), k.P.cyan, [0, -0.045, 0.075], [-0.22, 0, 0], g);
  k.mk(k.boxGeo(0.008, 0.014, 0.008), k.P.black, [0, 0.106, -0.16], [0, 0, 0], g);
  trigger(k, g, -0.01, -0.02, k.P.gunmetal);
  k.arm(g, 1, [0.02, -0.11, 0.06], [0.55, -0.08, -0.08], 0.32);
  k.arm(g, -1, [-0.01, -0.12, 0.02], [0.7, 0.35, 0.35], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.11, -0.02),
    muzzle: new THREE.Vector3(0, 0.055, -0.43),
    eject: new THREE.Vector3(0, 0, 0),
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.055, -0.44), 0.2),
  };
};

const flareGun: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-flare-gun';
  k.mk(k.boxGeo(0.05, 0.08, 0.16), k.P.gunmetal, [0, 0.045, -0.02], [0, 0, 0], g);
  // fat break-action barrel
  k.mk(k.cylGeo(0.032, 0.036, 0.24, 12), k.P.red, [0, 0.06, -0.2], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.045, 0.038, 0.05, 12), k.P.brass, [0, 0.06, -0.32], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.038, 0.038, 0.012, 12), k.P.black, [0, 0.06, -0.345], [Math.PI / 2, 0, 0], g);
  k.mk(k.boxGeo(0.02, 0.03, 0.03), k.P.gunmetalLight, [0, 0.09, -0.06], [0, 0, 0], g);
  // hinge + top lever
  k.mk(k.cylGeo(0.02, 0.02, 0.05, 8), k.P.steel, [0, 0.005, -0.1], [0, 0, Math.PI / 2], g);
  k.mk(k.boxGeo(0.02, 0.014, 0.05), k.P.steel, [0.03, 0.085, -0.03], [0, 0.2, 0], g);
  // wooden grip
  k.mk(k.boxGeo(0.045, 0.13, 0.06), k.P.wood, [0, -0.055, 0.04], [-0.26, 0, 0], g);
  k.mk(k.boxGeo(0.048, 0.02, 0.065), k.P.brass, [0, -0.11, 0.06], [-0.26, 0, 0], g);
  // Underlug joins the barrel to the receiver.
  k.mk(k.boxGeo(0.03, 0.022, 0.16), k.P.gunmetalLight, [0, 0.028, -0.14], [0, 0, 0], g);
  trigger(k, g, -0.01, -0.02, k.P.steel);
  k.arm(g, 1, [0.02, -0.11, 0.06], [0.55, -0.08, -0.08], 0.32);
  k.arm(g, -1, [-0.01, -0.13, 0.0], [0.7, 0.35, 0.35], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.1, -0.06),
    muzzle: new THREE.Vector3(0, 0.06, -0.35),
    eject: new THREE.Vector3(0, 0.05, -0.03),
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.06, -0.36), 0.24),
  };
};

const distortion: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-distortion';
  k.mk(k.boxGeo(0.08, 0.1, 0.26), k.P.purpleDark, [0, 0.03, -0.02], [0, 0, 0], g);
  k.mk(k.coneGeo(0.07, 0.18, 4), k.P.purple, [0, 0.03, -0.2], [Math.PI / 2, 0, Math.PI / 4], g);
  k.mk(k.boxGeo(0.058, 0.02, 0.2), k.P.cyan, [0, 0.075, -0.03], [0, 0, 0], g);
  k.mk(k.boxGeo(0.012, 0.05, 0.16), k.P.violetGlow, [0.04, 0.03, -0.05], [0, 0, 0], g);
  k.mk(k.cylGeo(0.016, 0.018, 0.14, 8), k.P.steel, [0, 0.03, -0.32], [Math.PI / 2, 0, 0], g);
  // bullpup magazine behind the grip
  const magGroup = new THREE.Group();
  magGroup.position.set(0, -0.01, 0.1);
  k.mk(k.boxGeo(0.042, 0.12, 0.06), k.P.purpleDark, [0, -0.05, 0], [0.08, 0, 0], magGroup);
  k.mk(k.boxGeo(0.046, 0.02, 0.065), k.P.cyan, [0, -0.11, 0.005], [0.08, 0, 0], magGroup);
  g.add(magGroup);
  k.mk(k.boxGeo(0.05, 0.12, 0.058), k.P.purpleDark, [0, -0.06, -0.02], [-0.24, 0, 0], g);
  trigger(k, g, -0.055, -0.02, k.P.purple);
  k.mk(k.boxGeo(0.055, 0.09, 0.12), k.P.purple, [0, 0.0, 0.12], [0.03, 0, 0], g);
  buttPad(k, g, 0.17, 0.09, k.P.purple, k.P.black);
  k.arm(g, 1, [0.02, -0.11, 0.01], [0.55, -0.08, -0.08], 0.32);
  k.arm(g, -1, [-0.01, -0.11, -0.13], [0.7, 0.3, 0.3], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.105, -0.06),
    muzzle: new THREE.Vector3(0, 0.03, -0.4),
    eject: new THREE.Vector3(0.04, 0.06, 0.02),
    mag: { obj: magGroup, base: magGroup.position.clone() },
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.03, -0.41), 0.2),
  };
};

/* -------------------------------------------------------------------------- */
/* Melee                                                                      */
/* -------------------------------------------------------------------------- */

const MELEE_POSE = { pos: new THREE.Vector3(0.12, -0.23, -0.46), rot: new THREE.Euler(0.1, 0.17, 0.03, 'YXZ') };

const katana: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-katana';
  // wrapped grip
  k.mk(k.boxGeo(0.036, 0.048, 0.2), k.P.black, [0, 0, 0.02], [0, 0, 0], g);
  for (let i = 0; i < 5; i++) {
    k.mk(k.boxGeo(0.042, 0.01, 0.014), k.P.ceramicShade, [0, 0.026, 0.09 - i * 0.04], [0, 0, 0], g);
  }
  k.mk(k.boxGeo(0.044, 0.046, 0.03), k.P.brass, [0, 0, 0.125], [0, 0, 0], g);
  // round tsuba
  k.mk(k.torusGeo(0.065, 0.009, 4, 14), k.P.goldDark, [0, 0.002, -0.09], [0, 0, 0], g);
  k.mk(k.cylGeo(0.03, 0.03, 0.012, 10), k.P.brass, [0, 0.002, -0.09], [Math.PI / 2, 0, 0], g);
  // One continuous curved blade: three long overlapping sections with a
  // single unbroken edge strip. Six short segments read as a stack of plates.
  k.mk(k.boxGeo(0.042, 0.068, 0.42), k.P.steel, [0.0, 0.008, -0.29], [0, 0.03, 0], g);
  k.mk(k.boxGeo(0.04, 0.064, 0.3), k.P.steel, [0.014, 0.012, -0.63], [0, 0.1, 0], g);
  k.mk(k.boxGeo(0.036, 0.052, 0.2), k.P.steel, [0.038, 0.016, -0.86], [0, 0.19, 0], g);
  k.mk(k.boxGeo(0.018, 0.01, 0.86), k.P.ceramic, [-0.016, 0.044, -0.5], [0, 0.07, 0], g);
  k.mk(k.coneGeo(0.022, 0.1, 3), k.P.steel, [0.056, 0.02, -0.98], [Math.PI / 2, 0, 0.5], g);
  k.arm(g, 1, [0, -0.075, 0.03], [0.5, -0.05, -0.05], 0.33);
  k.arm(g, -1, [-0.12, -0.12, -0.08], [0.7, 0.35, 0.4], 0.3);
  return {
    group: g,
    isMelee: true,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0.06, 0.02, -1.02),
    eject: new THREE.Vector3(0, 0, 0),
    pose: MELEE_POSE,
  };
};

const battleAxe: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-battle-axe';
  k.mk(k.cylGeo(0.018, 0.02, 0.78, 8), k.P.wood, [0, 0, -0.2], [Math.PI / 2, 0, 0], g);
  for (let i = 0; i < 4; i++) k.mk(k.torusGeo(0.024, 0.005, 4, 8), k.P.gunmetal, [0, 0, 0.06 - i * 0.06], [Math.PI / 2, 0, 0], g);
  k.mk(k.boxGeo(0.03, 0.03, 0.2), k.P.black, [0, 0, 0.06], [0, 0, 0], g);
  // head: broad blade + back spike + top spike
  k.mk(k.boxGeo(0.2, 0.19, 0.06), k.P.steel, [0.105, 0.005, -0.57], [0, 0, 0.12], g);
  k.mk(k.coneGeo(0.1, 0.14, 3), k.P.steel, [0.23, 0.02, -0.57], [0, 0, -1.57], g);
  k.mk(k.boxGeo(0.05, 0.09, 0.05), k.P.gunmetal, [-0.04, 0, -0.57], [0, 0, 0], g);
  k.mk(k.coneGeo(0.03, 0.14, 4), k.P.brass, [-0.09, 0, -0.57], [0, 0, 1.57], g);
  k.mk(k.coneGeo(0.024, 0.11, 4), k.P.brass, [0, 0.1, -0.57], [0, 0, 0], g);
  k.mk(k.boxGeo(0.06, 0.06, 0.07), k.P.goldDark, [0.0, 0.0, -0.53], [0, 0, 0], g);
  k.arm(g, 1, [0, -0.08, 0.06], [0.5, -0.05, -0.05], 0.33);
  k.arm(g, -1, [-0.1, -0.1, -0.12], [0.7, 0.35, 0.4], 0.3);
  return {
    group: g,
    isMelee: true,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0.1, 0, -0.62),
    eject: new THREE.Vector3(0, 0, 0),
    pose: { pos: new THREE.Vector3(0.14, -0.26, -0.48), rot: new THREE.Euler(0.12, 0.2, 0.06, 'YXZ') },
  };
};

const chainsaw: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-chainsaw';
  k.mk(k.boxGeo(0.11, 0.16, 0.24), k.P.red, [0, 0.02, 0.02], [0, 0, 0], g);
  k.mk(k.boxGeo(0.115, 0.04, 0.2), k.P.black, [0, 0.1, 0.02], [0, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.06, 0.1), k.P.gunmetal, [0.08, 0.0, -0.03], [0, 0, 0], g);
  // cutter bar + teeth
  k.mk(k.boxGeo(0.03, 0.1, 0.46), k.P.gunmetalLight, [0, 0.0, -0.34], [0, 0, 0], g);
  for (let i = 0; i < 9; i++) {
    const z = -0.14 - i * 0.048;
    k.mk(k.boxGeo(0.036, 0.018, 0.022), k.P.steel, [0, 0.056, z], [0, 0, 0.4], g);
    k.mk(k.boxGeo(0.036, 0.018, 0.022), k.P.steel, [0, -0.056, z], [0, 0, -0.4], g);
  }
  k.mk(k.coneGeo(0.02, 0.08, 3), k.P.steel, [0, 0, -0.58], [Math.PI / 2, 0, 0], g);
  // handle loop
  k.mk(k.torusGeo(0.06, 0.012, 4, 10, Math.PI), k.P.black, [0, 0.12, 0.09], [0, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.06, 0.08), k.P.black, [0, -0.04, 0.14], [0, 0, 0], g);
  k.mk(k.boxGeo(0.06, 0.03, 0.06), k.P.black, [0, -0.1, 0.05], [0, 0, 0], g);
  k.arm(g, 1, [0, -0.11, 0.1], [0.55, -0.06, -0.06], 0.33);
  k.arm(g, -1, [-0.09, -0.1, 0.02], [0.7, 0.3, 0.4], 0.3);
  return {
    group: g,
    isMelee: true,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0, 0, -0.58),
    eject: new THREE.Vector3(0, 0, 0),
    pose: { pos: new THREE.Vector3(0.15, -0.25, -0.46), rot: new THREE.Euler(0.09, 0.18, 0.02, 'YXZ') },
  };
};

const spear: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-spear';
  k.mk(k.cylGeo(0.018, 0.02, 1.0, 8), k.P.wood, [0, 0, -0.2], [Math.PI / 2, 0, 0], g);
  for (let i = 0; i < 4; i++) k.mk(k.torusGeo(0.02, 0.004, 4, 8), k.P.gunmetal, [0, 0, 0.16 - i * 0.07], [Math.PI / 2, 0, 0], g);
  k.mk(k.boxGeo(0.03, 0.03, 0.16), k.P.black, [0, 0, 0.1], [0, 0, 0], g);
  k.mk(k.cylGeo(0.026, 0.02, 0.05, 6), k.P.brass, [0, 0, -0.69], [Math.PI / 2, 0, 0], g);
  k.mk(k.coneGeo(0.06, 0.28, 4), k.P.steel, [0, 0, -0.85], [Math.PI / 2, 0, 0], g);
  k.mk(k.boxGeo(0.016, 0.09, 0.12), k.P.steel, [0, 0, -0.75], [0, 0, 0], g);
  for (const side of [-1, 1]) k.mk(k.coneGeo(0.026, 0.16, 4), k.P.steel, [side * 0.05, 0, -0.77], [0, 0, side * 0.75], g);
  k.arm(g, 1, [0, -0.08, 0.12], [0.5, -0.05, -0.05], 0.33);
  k.arm(g, -1, [-0.09, -0.1, -0.06], [0.7, 0.35, 0.4], 0.3);
  return {
    group: g,
    isMelee: true,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0, 0, -0.93),
    eject: new THREE.Vector3(0, 0, 0),
    pose: { pos: new THREE.Vector3(0.13, -0.22, -0.5), rot: new THREE.Euler(0.1, 0.16, 0.02, 'YXZ') },
  };
};

const scythe: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-scythe';
  k.mk(k.cylGeo(0.016, 0.018, 0.9, 8), k.P.wood, [0, -0.04, -0.18], [Math.PI / 2, 0, 0], g);
  for (let i = 0; i < 3; i++) k.mk(k.torusGeo(0.022, 0.005, 4, 8), k.P.gunmetal, [0, -0.04, 0.14 - i * 0.08], [Math.PI / 2, 0, 0], g);
  k.mk(k.boxGeo(0.03, 0.03, 0.2), k.P.black, [0, -0.04, 0.12], [0, 0, 0], g);
  // Snath head, neck and a real crescent blade. The old blade segments began
  // 26 cm above the shaft with nothing in between; this is one connected piece
  // from the shaft collar to the tip.
  k.mk(k.boxGeo(0.05, 0.09, 0.12), k.P.gunmetal, [0, -0.01, -0.63], [0.5, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.1, 0.08), k.P.gunmetal, [0.02, 0.045, -0.65], [0.2, 0, -0.55], g);
  k.mk(k.boxGeo(0.05, 0.08, 0.07), k.P.gunmetalLight, [0.035, 0.1, -0.66], [0, 0, -0.9], g);
  // Crescent: overlapping plates sweep from the neck up and out.
  const blade: Array<[number, number, number]> = [
    [0.055, 0.125, -0.665],
    [0.105, 0.155, -0.675],
    [0.16, 0.18, -0.68],
    [0.215, 0.195, -0.68],
    [0.27, 0.2, -0.67],
    [0.325, 0.195, -0.66],
  ];
  for (let i = 0; i < blade.length; i++) {
    const [bx, by, bz] = blade[i];
    const a = 0.12 + i * 0.29;
    k.mk(k.boxGeo(0.18 - i * 0.01, 0.1 - i * 0.007, 0.026), k.P.steel, [bx, by, bz], [0, 0, a], g);
    k.mk(k.boxGeo(0.15, 0.018, 0.03), k.P.ceramicShade, [bx + 0.008, by - 0.038, bz], [0, 0, a], g);
    k.mk(k.coneGeo(0.012, 0.05, 3), k.P.steel, [bx + 0.05, by - 0.05, bz], [0, 0, a - 1.2], g);
  }
  k.mk(k.coneGeo(0.022, 0.14, 3), k.P.steel, [0.41, 0.19, -0.64], [0, 0, -1.55], g);
  k.mk(k.boxGeo(0.14, 0.014, 0.03), k.P.brass, [0.3, 0.2, -0.66], [0, 0, 0.2], g);
  k.arm(g, 1, [0, -0.11, 0.1], [0.5, -0.05, -0.05], 0.33);
  k.arm(g, -1, [-0.1, -0.12, -0.04], [0.7, 0.35, 0.4], 0.3);
  return {
    group: g,
    isMelee: true,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0.2, 0.3, -0.7),
    eject: new THREE.Vector3(0, 0, 0),
    pose: { pos: new THREE.Vector3(0.15, -0.24, -0.52), rot: new THREE.Euler(0.12, 0.2, 0.06, 'YXZ') },
  };
};

/* -------------------------------------------------------------------------- */
/* Utility                                                                    */
/* -------------------------------------------------------------------------- */

const UTIL_POSE = { pos: new THREE.Vector3(0.16, -0.24, -0.42), rot: new THREE.Euler(0.02, 0.2, 0.02, 'YXZ') };

const heldUtil = (k: ModelKit, name: string, build: (nade: THREE.Group) => void): ExtraModel => {
  const g = new THREE.Group();
  g.name = name;
  const nade = new THREE.Group();
  nade.position.set(0, 0.115, -0.02);
  build(nade);
  g.add(nade);
  k.arm(g, 1, [0.0, -0.02, 0.02], [0.35, -0.05, -0.05], 0.34);
  k.arm(g, -1, [-0.13, -0.1, -0.02], [0.6, 0.4, 0.45], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0, 0.115, -0.04),
    eject: new THREE.Vector3(0, 0, 0),
    pose: UTIL_POSE,
  };
};

const flashbang: Builder = (k) =>
  heldUtil(k, 'vm-flashbang', (g) => {
    k.mk(k.cylGeo(0.045, 0.045, 0.13, 10), k.P.ceramicShade, [0, 0, 0], [0, 0, 0], g);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      k.mk(k.boxGeo(0.014, 0.06, 0.014), k.P.black, [Math.cos(a) * 0.042, 0, Math.sin(a) * 0.042], [0, 0, 0], g);
    }
    k.mk(k.cylGeo(0.03, 0.034, 0.03, 10), k.P.gunmetal, [0, 0.075, 0], [0, 0, 0], g);
    k.mk(k.boxGeo(0.016, 0.006, 0.08), k.P.steel, [0.02, 0.085, -0.02], [0.1, 0, 0], g);
    k.mk(k.torusGeo(0.02, 0.004, 4, 10), k.P.brass, [0.035, 0.09, 0.01], [Math.PI / 2, 0, 0], g);
    k.mk(k.cylGeo(0.046, 0.046, 0.014, 10), k.P.red, [0, 0.05, 0], [0, 0, 0], g);
  });

const molotov: Builder = (k) =>
  heldUtil(k, 'vm-molotov', (g) => {
    k.mk(k.cylGeo(0.045, 0.05, 0.16, 10), k.P.glass, [0, 0.02, 0], [0, 0, 0], g);
    k.mk(k.cylGeo(0.02, 0.038, 0.07, 10), k.P.glass, [0, 0.13, 0], [0, 0, 0], g);
    k.mk(k.cylGeo(0.022, 0.022, 0.02, 10), k.P.gunmetal, [0, 0.17, 0], [0, 0, 0], g);
    k.mk(k.boxGeo(0.03, 0.15, 0.03), k.P.red, [0.01, 0.17, -0.02], [0, 0, 0.4], g);
    k.mk(k.boxGeo(0.01, 0.06, 0.01), k.P.red, [0.04, 0.19, -0.05], [0.3, 0, 0.6], g);
    k.mk(k.cylGeo(0.052, 0.052, 0.02, 10), k.P.brass, [0, 0.09, 0], [0, 0, 0], g);
  });

const smoke: Builder = (k) =>
  heldUtil(k, 'vm-smoke', (g) => {
    k.mk(k.cylGeo(0.042, 0.045, 0.15, 10), k.P.olive, [0, 0, 0], [0, 0, 0], g);
    k.mk(k.cylGeo(0.046, 0.046, 0.02, 10), k.P.gunmetal, [0, 0.06, 0], [0, 0, 0], g);
    k.mk(k.cylGeo(0.046, 0.046, 0.02, 10), k.P.gunmetal, [0, -0.06, 0], [0, 0, 0], g);
    k.mk(k.cylGeo(0.024, 0.03, 0.03, 8), k.P.black, [0, 0.085, 0], [0, 0, 0], g);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      k.mk(k.boxGeo(0.012, 0.012, 0.012), k.P.black, [Math.cos(a) * 0.04, 0.085, Math.sin(a) * 0.04], [0, 0, 0], g);
    }
    k.mk(k.boxGeo(0.05, 0.006, 0.01), k.P.ceramicShade, [0, 0.02, -0.043], [0, 0, 0], g);
  });

const medkit: Builder = (k) =>
  heldUtil(k, 'vm-medkit', (g) => {
    k.mk(k.boxGeo(0.13, 0.11, 0.07), k.P.ceramic, [0, 0, 0], [0, 0, 0], g);
    k.mk(k.boxGeo(0.132, 0.02, 0.072), k.P.red, [0, 0.02, 0], [0, 0, 0], g);
    k.mk(k.boxGeo(0.07, 0.02, 0.006), k.P.red, [0, 0.0, -0.038], [0, 0, 0], g);
    k.mk(k.boxGeo(0.02, 0.07, 0.006), k.P.red, [0, 0.0, -0.038], [0, 0, 0], g);
    k.mk(k.torusGeo(0.03, 0.008, 4, 10, Math.PI), k.P.gunmetal, [0, 0.06, 0], [0, 0, 0], g);
    k.mk(k.boxGeo(0.03, 0.012, 0.01), k.P.steel, [0, 0.055, -0.036], [0, 0, 0], g);
  });

const jumpPad: Builder = (k) =>
  heldUtil(k, 'vm-jump-pad', (g) => {
    k.mk(k.cylGeo(0.11, 0.11, 0.05, 12), k.P.gunmetal, [0, 0, 0], [0, 0, 0], g);
    k.mk(k.torusGeo(0.105, 0.012, 4, 14), k.P.cyan, [0, 0.026, 0], [Math.PI / 2, 0, 0], g);
    for (let i = 0; i < 3; i++) {
      const z = -0.05 + i * 0.05;
      k.mk(k.boxGeo(0.02, 0.02, 0.07), k.P.cyan, [-0.035, 0.03, z], [0, 0.5, 0], g);
      k.mk(k.boxGeo(0.02, 0.02, 0.07), k.P.cyan, [0.035, 0.03, z], [0, -0.5, 0], g);
    }
    k.mk(k.cylGeo(0.05, 0.06, 0.04, 10), k.P.black, [0, -0.04, 0], [0, 0, 0], g);
  });

/* -------------------------------------------------------------------------- */
/* Second roster batch                                                         */
/* -------------------------------------------------------------------------- */

const shorty: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-shorty';
  // A sawn-off is short and dense. The barrel block enters the receiver by
  // 3 cm, the receiver becomes the stock in one continuous line, and the
  // forend wraps both barrels, so no part can read as a loose plank.
  k.mk(k.boxGeo(0.09, 0.072, 0.24), k.P.gunmetal, [0, 0.05, -0.22], [0, 0, 0], g);
  k.mk(k.boxGeo(0.074, 0.052, 0.24), k.P.steel, [0, 0.055, -0.23], [0, 0, 0], g);
  for (const side of [-1, 1]) {
    k.mk(k.cylGeo(0.019, 0.019, 0.02, 10), k.P.black, [side * 0.022, 0.055, -0.335], [Math.PI / 2, 0, 0], g);
    k.mk(k.torusGeo(0.023, 0.004, 4, 10), k.P.brass, [side * 0.022, 0.055, -0.33], [Math.PI / 2, 0, 0], g);
  }
  // Forend wraps barrel and receiver: no gap between hand and gun.
  k.mk(k.boxGeo(0.102, 0.082, 0.15), k.P.wood, [0, 0.028, -0.18], [0, 0, 0], g);
  k.mk(k.boxGeo(0.104, 0.012, 0.13), k.P.olive, [0, 0.072, -0.18], [0, 0, 0], g);
  // Breech, receiver and stock share one continuous top line.
  k.mk(k.boxGeo(0.094, 0.1, 0.22), k.P.gunmetal, [0, 0.035, -0.02], [0, 0, 0], g);
  k.mk(k.boxGeo(0.082, 0.078, 0.2), k.P.wood, [0, 0.026, 0.12], [0.02, 0, 0], g);
  k.mk(k.boxGeo(0.084, 0.105, 0.03), k.P.black, [0, 0.02, 0.215], [0.02, 0, 0], g);
  // Grip enters the receiver; its guard hangs off the same block.
  k.mk(k.boxGeo(0.054, 0.125, 0.065), k.P.wood, [0, -0.055, 0.03], [-0.24, 0, 0], g);
  k.mk(k.boxGeo(0.052, 0.03, 0.05), k.P.black, [0, -0.118, 0.005], [0, 0, 0], g);
  trigger(k, g, -0.01, -0.03, k.P.brass);
  // Rib and bead sit on the barrel block, not above it.
  k.mk(k.boxGeo(0.016, 0.008, 0.22), k.P.black, [0, 0.09, -0.2], [0, 0, 0], g);
  k.mk(k.sphereGeo(0.009, 6, 5), k.P.brass, [0, 0.098, -0.29], [0, 0, 0], g);
  k.arm(g, 1, [0.01, -0.1, 0.04], [0.55, -0.08, -0.08], 0.32);
  k.arm(g, -1, [-0.005, -0.01, -0.16], [0.72, 0.24, 0.32], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.096, -0.05),
    muzzle: new THREE.Vector3(0, 0.055, -0.35),
    eject: new THREE.Vector3(0.05, 0.06, 0.02),
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.055, -0.36), 0.24),
  };
};

const slingshot: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-slingshot';
  // Y frame with a wrist brace and a drawn band.
  k.mk(k.cylGeo(0.019, 0.023, 0.2, 8), k.P.wood, [0, -0.06, 0], [0, 0, 0], g);
  k.mk(k.boxGeo(0.055, 0.03, 0.05), k.P.black, [0, -0.17, 0.01], [0, 0, 0], g);
  for (const side of [-1, 1]) {
    k.mk(k.boxGeo(0.024, 0.2, 0.026), k.P.wood, [side * 0.045, 0.09, 0], [0, 0, side * 0.34], g);
    k.mk(k.torusGeo(0.016, 0.005, 4, 8), k.P.brass, [side * 0.078, 0.165, 0], [Math.PI / 2, 0, 0], g);
  }
    // Rubber bands drawn back to a leather pouch. A slingshot holds a pouch, not
  // a steel rod; the old build had a floating cylinder where the band goes.
  for (const side of [-1, 1]) {
    k.mk(k.boxGeo(0.014, 0.012, 0.17), k.P.red, [side * 0.042, 0.145, 0.03], [0.32, side * 0.42, 0], g);
    k.mk(k.boxGeo(0.012, 0.01, 0.05), k.P.red, [side * 0.062, 0.172, 0.0], [0.1, side * 0.9, 0], g);
  }
  k.mk(k.boxGeo(0.052, 0.045, 0.022), k.P.gloveShade, [0, 0.1, 0.065], [0.12, 0, 0], g);
  k.mk(k.boxGeo(0.056, 0.006, 0.026), k.P.brass, [0, 0.12, 0.065], [0.12, 0, 0], g);
  k.mk(k.sphereGeo(0.017, 8, 6), k.P.steel, [0, 0.108, 0.045], [0, 0, 0], g);
  k.mk(k.boxGeo(0.04, 0.02, 0.05), k.P.gunmetal, [0, 0.04, 0.03], [0, 0, 0], g);
  k.arm(g, 1, [0, -0.1, 0.02], [0.52, -0.06, -0.05], 0.32);
  k.arm(g, -1, [-0.05, -0.02, 0.02], [0.66, 0.26, 0.36], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.13, -0.02),
    muzzle: new THREE.Vector3(0, 0.13, -0.04),
    eject: new THREE.Vector3(0, 0, 0),
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.13, -0.05), 0.12),
  };
};

const wildcat: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-wildcat';
  // One receiver from the stock hinge to the barrel nut, with the red side
  // plates flush to the body instead of thin fins.
  k.mk(k.boxGeo(0.078, 0.1, 0.3), k.P.ceramicShade, [0, 0.035, -0.07], [0, 0, 0], g);
  k.mk(k.boxGeo(0.082, 0.03, 0.28), k.P.black, [0, 0.098, -0.07], [0, 0, 0], g);
  k.mk(k.boxGeo(0.086, 0.05, 0.2), k.P.red, [0, 0.04, -0.08], [0, 0, 0], g);
  // Barrel enters the receiver and a nut covers the joint.
  k.mk(k.cylGeo(0.014, 0.015, 0.17, 10), k.P.steel, [0, 0.045, -0.29], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.024, 0.024, 0.035, 10), k.P.black, [0, 0.045, -0.215], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.021, 0.021, 0.035, 10), k.P.black, [0, 0.045, -0.365], [Math.PI / 2, 0, 0], g);
  // Handguard wraps the barrel.
  k.mk(k.boxGeo(0.07, 0.075, 0.12), k.P.black, [0, 0.04, -0.25], [0, 0, 0], g);
  // Mag well + mag.
  const mag = new THREE.Group();
  mag.position.set(0, -0.03, -0.07);
  k.mk(k.boxGeo(0.05, 0.07, 0.075), k.P.gunmetal, [0, 0, 0], [0, 0, 0], mag);
  k.mk(k.boxGeo(0.042, 0.14, 0.058), k.P.gunmetal, [0, -0.085, -0.005], [0.06, 0, 0], mag);
  k.mk(k.boxGeo(0.045, 0.022, 0.06), k.P.black, [0, -0.15, -0.012], [0.2, 0, 0], mag);
  g.add(mag);
  // Grip enters the body.
  k.mk(k.boxGeo(0.05, 0.12, 0.055), k.P.black, [0, -0.06, 0.035], [-0.26, 0, 0], g);
  // Folding stock starts inside the receiver.
  k.mk(k.boxGeo(0.06, 0.07, 0.09), k.P.gunmetal, [0, 0.03, 0.03], [0, 0, 0], g);
  for (const side of [-1, 1]) k.mk(k.boxGeo(0.015, 0.015, 0.19), k.P.steel, [side * 0.029, 0.03, 0.15], [0, 0, 0], g);
  k.mk(k.boxGeo(0.072, 0.055, 0.016), k.P.steel, [0, 0.03, 0.255], [0, 0, 0], g);
  trigger(k, g, -0.012, -0.045, k.P.gunmetal);
  rail(k, g, 0.11, -0.08, 0.14, 4, k.P.gunmetal);
  k.mk(k.boxGeo(0.008, 0.028, 0.008), k.P.black, [0, 0.127, -0.3], [0, 0, 0], g);
  k.arm(g, 1, [0.015, -0.11, 0.05], [0.55, -0.08, -0.08], 0.32);
  k.arm(g, -1, [-0.005, -0.02, -0.19], [0.72, 0.24, 0.32], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.125, -0.08),
    muzzle: new THREE.Vector3(0, 0.045, -0.39),
    eject: new THREE.Vector3(0.044, 0.06, -0.05),
    mag: { obj: mag, base: mag.position.clone() },
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.045, -0.4), 0.18),
  };
};

const rpg: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-rpg';
  // A launcher is a fat tube with hardware clamped on it, not a thin pipe.
  const R = 0.068;
  k.mk(k.cylGeo(R, R, 0.8, 14), k.P.olive, [0, 0.06, -0.1], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(R + 0.004, R + 0.004, 0.035, 14), k.P.gunmetal, [0, 0.06, -0.36], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(R + 0.006, R + 0.006, 0.04, 14), k.P.gunmetal, [0, 0.06, 0.2], [Math.PI / 2, 0, 0], g);
  // Heat-shield cage on top of the middle of the tube.
  for (let i = 0; i < 4; i++) {
    k.mk(k.boxGeo(0.018, 0.014, 0.13), k.P.gunmetalLight, [0, 0.132, -0.24 + i * 0.1], [0, 0, 0], g);
    k.mk(k.boxGeo(0.018, 0.014, 0.02), k.P.black, [0, 0.14, -0.24 + i * 0.1], [0, 0, 0], g);
  }
  // Venturi exhaust: a flared bell with a dark throat.
  k.mk(k.coneGeo(R + 0.026, 0.16, 14), k.P.gunmetal, [0, 0.06, 0.36], [-Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(R - 0.012, R - 0.012, 0.06, 12), k.P.black, [0, 0.06, 0.3], [Math.PI / 2, 0, 0], g);
  k.mk(k.torusGeo(R + 0.02, 0.008, 4, 16), k.P.brass, [0, 0.06, 0.29], [0, 0, 0], g);
  // Loaded rocket: steel body, red warhead, four stabiliser fins.
  k.mk(k.cylGeo(R - 0.02, R - 0.02, 0.1, 10), k.P.steel, [0, 0.06, -0.5], [Math.PI / 2, 0, 0], g);
  k.mk(k.coneGeo(0.058, 0.2, 10), k.P.red, [0, 0.06, -0.65], [-Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.02, 0.026, 0.03, 10), k.P.brass, [0, 0.06, -0.75], [Math.PI / 2, 0, 0], g);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    k.mk(k.boxGeo(0.008, 0.05, 0.09), k.P.red, [Math.cos(a) * 0.045, 0.06 + Math.sin(a) * 0.045, -0.54], [0, 0, a], g);
  }
  // Trigger group, pistol grip, front grip and the shoulder rest.
  k.mk(k.boxGeo(0.058, 0.07, 0.11), k.P.black, [0, 0.008, 0.02], [0, 0, 0], g);
  k.mk(k.boxGeo(0.048, 0.115, 0.058), k.P.black, [0, -0.055, 0.055], [-0.24, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.09, 0.05), k.P.black, [0, -0.045, -0.2], [-0.16, 0, 0], g);
  trigger(k, g, -0.005, 0.005, k.P.gunmetal);
  k.mk(k.boxGeo(0.045, 0.06, 0.14), k.P.gunmetal, [0, 0.0, 0.33], [0, 0, 0], g);
  k.mk(k.boxGeo(0.1, 0.13, 0.03), k.P.gunmetal, [0, -0.01, 0.42], [0.06, 0, 0], g);
  k.mk(k.boxGeo(0.11, 0.04, 0.04), k.P.black, [0, 0.06, 0.43], [0, 0, 0], g);
  // Optic on a short rail: a tube sight, not a floating lens disc.
  rail(k, g, 0.134, -0.06, 0.22, 6, k.P.gunmetal);
  k.mk(k.cylGeo(0.032, 0.034, 0.12, 12), k.P.black, [0, 0.185, -0.08], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.036, 0.036, 0.018, 12), k.P.gunmetalLight, [0, 0.185, -0.14], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.026, 0.026, 0.006, 12), k.P.lens, [0, 0.185, -0.151], [Math.PI / 2, 0, 0], g);
  for (const z of [-0.03, -0.13]) k.mk(k.boxGeo(0.05, 0.03, 0.018), k.P.gunmetalLight, [0, 0.165, z], [0, 0, 0], g);
  // Sling loop under the tube.
  k.mk(k.torusGeo(0.018, 0.005, 4, 10), k.P.steel, [0, -0.015, -0.14], [0, Math.PI / 2, 0], g);
  k.arm(g, 1, [0.0, -0.11, 0.1], [0.55, -0.08, -0.08], 0.34);
  k.arm(g, -1, [-0.01, -0.1, -0.24], [0.7, 0.26, 0.32], 0.32);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.185, -0.06),
    muzzle: new THREE.Vector3(0, 0.06, -0.77),
    eject: new THREE.Vector3(0.07, 0.1, 0.2),
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.06, -0.78), 0.34),
  };
};

const permafrost: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-permafrost';
  k.mk(k.boxGeo(0.075, 0.085, 0.3), k.P.ceramic, [0, 0.04, -0.08], [0, 0, 0], g);
  k.mk(k.boxGeo(0.062, 0.035, 0.24), k.P.cyan, [0, 0.09, -0.1], [0, 0, 0], g);
  k.mk(k.cylGeo(0.033, 0.033, 0.34, 10), k.P.gunmetalLight, [0, 0.085, -0.14], [Math.PI / 2, 0, 0], g);
  for (let i = 0; i < 4; i++) {
    k.mk(k.torusGeo(0.036, 0.005, 4, 10), k.P.cyan, [0, 0.085, -0.03 - i * 0.07], [Math.PI / 2, 0, 0], g);
  }
  // Exposed cooling fins and a shard-shaped cell, so the Permafrost is an ice
  // weapon in silhouette and not just a white SMG.
  for (let i = 0; i < 4; i++) k.mk(k.boxGeo(0.095, 0.008, 0.032), k.P.ceramicShade, [0, 0.088, -0.06 - i * 0.06], [0, 0, 0], g);
  k.mk(k.octaGeo(0.065), k.P.glass, [0, -0.045, -0.12], [0.3, 0.5, 0], g);
  k.mk(k.cylGeo(0.05, 0.04, 0.06, 10), k.P.steel, [0, 0.06, -0.33], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.042, 0.042, 0.012, 10), k.P.lens, [0, 0.06, -0.36], [Math.PI / 2, 0, 0], g);
  // Coolant cell under the barrel.
  const mag = new THREE.Group();
  mag.position.set(0, -0.02, -0.12);
  k.mk(k.cylGeo(0.036, 0.036, 0.16, 10), k.P.ceramicShade, [0, -0.03, 0], [Math.PI / 2, 0, 0], mag);
  k.mk(k.boxGeo(0.045, 0.018, 0.1), k.P.cyan, [0, -0.05, 0], [0, 0, 0], mag);
  g.add(mag);
  k.mk(k.boxGeo(0.055, 0.1, 0.055), k.P.black, [0, -0.06, 0.03], [-0.24, 0, 0], g);
  buttPad(k, g, 0.14, 0.08, k.P.ceramicShade, k.P.black);
  k.arm(g, 1, [0.01, -0.11, 0.05], [0.55, -0.08, -0.08], 0.32);
  k.arm(g, -1, [-0.005, -0.03, -0.25], [0.72, 0.24, 0.32], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.12, -0.06),
    muzzle: new THREE.Vector3(0, 0.06, -0.4),
    eject: new THREE.Vector3(0.05, 0.05, -0.02),
    mag: { obj: mag, base: mag.position.clone() },
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.06, -0.41), 0.16),
  };
};

const MELEE_POSE_SMALL = { pos: new THREE.Vector3(0.13, -0.24, -0.44), rot: new THREE.Euler(0.1, 0.19, 0.04, 'YXZ') };

const daggers: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-daggers';
  for (const side of [-1, 1]) {
    const x = side * 0.055;
    k.mk(k.boxGeo(0.024, 0.028, 0.14), k.P.black, [x, -0.02, 0.02], [0.08, side * 0.08, 0], g);
    k.mk(k.boxGeo(0.03, 0.012, 0.03), k.P.brass, [x, 0.0, -0.06], [0, 0, 0], g);
    // Two needle blades, splayed so the pair reads at a glance.
    for (let i = 0; i < 3; i++) {
      k.mk(k.boxGeo(0.038, 0.05 - i * 0.007, 0.14), k.P.steel, [x + side * i * 0.008, 0.012, -0.14 - i * 0.1], [0, side * 0.05, 0], g);
    }
    k.mk(k.coneGeo(0.023, 0.09, 3), k.P.steel, [x + side * 0.016, 0.012, -0.46], [Math.PI / 2, 0, 0], g);
  }
  k.arm(g, 1, [0.02, -0.08, 0.03], [0.5, -0.05, -0.05], 0.32);
  k.arm(g, -1, [-0.1, -0.12, -0.05], [0.7, 0.35, 0.4], 0.3);
  return {
    group: g,
    isMelee: true,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0.03, 0.012, -0.46),
    eject: new THREE.Vector3(0, 0, 0),
    pose: MELEE_POSE_SMALL,
  };
};

const maul: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-maul';
  k.mk(k.cylGeo(0.028, 0.03, 0.88, 8), k.P.wood, [0, 0, -0.15], [Math.PI / 2, 0, 0], g);
  for (let i = 0; i < 3; i++) k.mk(k.torusGeo(0.026, 0.006, 4, 8), k.P.gunmetal, [0, 0, 0.08 - i * 0.07], [Math.PI / 2, 0, 0], g);
  k.mk(k.boxGeo(0.032, 0.032, 0.2), k.P.black, [0, 0, 0.12], [0, 0, 0], g);
  // Sledge head with a square face and a rear spike.
  k.mk(k.boxGeo(0.2, 0.18, 0.19), k.P.gunmetal, [0, 0.0, -0.62], [0, 0, 0], g);
  k.mk(k.boxGeo(0.21, 0.035, 0.2), k.P.steel, [0, 0.075, -0.62], [0, 0, 0], g);
  k.mk(k.boxGeo(0.21, 0.035, 0.2), k.P.steel, [0, -0.075, -0.62], [0, 0, 0], g);
  k.mk(k.coneGeo(0.06, 0.18, 4), k.P.steel, [0.0, 0.0, -0.78], [Math.PI / 2, 0, 0], g);
  k.mk(k.coneGeo(0.06, 0.16, 4), k.P.brass, [0.0, 0.0, -0.46], [-Math.PI / 2, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.05, 0.08), k.P.goldDark, [0, 0.0, -0.52], [0, 0, 0], g);
  k.arm(g, 1, [0, -0.08, 0.06], [0.5, -0.05, -0.05], 0.33);
  k.arm(g, -1, [-0.1, -0.1, -0.14], [0.7, 0.35, 0.4], 0.3);
  return {
    group: g,
    isMelee: true,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0, 0, -0.78),
    eject: new THREE.Vector3(0, 0, 0),
    pose: { pos: new THREE.Vector3(0.15, -0.26, -0.48), rot: new THREE.Euler(0.12, 0.2, 0.05, 'YXZ') },
  };
};

const gunblade: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-gunblade';
  k.mk(k.boxGeo(0.036, 0.05, 0.18), k.P.black, [0, 0, 0.06], [0, 0, 0], g);
  for (let i = 0; i < 4; i++) k.mk(k.boxGeo(0.04, 0.008, 0.014), k.P.ceramicShade, [0, 0.028, 0.12 - i * 0.04], [0, 0, 0], g);
  // Revolver cylinder set into the guard.
  k.mk(k.cylGeo(0.04, 0.04, 0.07, 10), k.P.gunmetalLight, [0, 0.005, -0.06], [0, 0, Math.PI / 2], g);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    k.mk(k.cylGeo(0.008, 0.008, 0.075, 6), k.P.black, [Math.sin(a) * 0.026, 0.005 + Math.cos(a) * 0.026, -0.06], [0, 0, Math.PI / 2], g);
  }
  k.mk(k.boxGeo(0.03, 0.02, 0.1), k.P.gunmetal, [0, 0.048, -0.02], [0, 0, 0], g);
  k.mk(k.cylGeo(0.012, 0.014, 0.22, 8), k.P.steel, [0, 0.05, -0.15], [Math.PI / 2, 0, 0], g);
  k.mk(k.boxGeo(0.07, 0.012, 0.06), k.P.brass, [0, 0.0, -0.11], [0, 0, 0], g);
  // Crossguard: separates the gun frame from the blade.
  k.mk(k.boxGeo(0.13, 0.022, 0.04), k.P.gunmetal, [0, 0.0, -0.145], [0, 0, 0], g);
  // Long single-edged blade.
  k.mk(k.boxGeo(0.04, 0.075, 0.52), k.P.steel, [0.004, 0.0, -0.38], [0, 0.03, 0], g);
  k.mk(k.boxGeo(0.038, 0.062, 0.22), k.P.steel, [0.012, 0.0, -0.72], [0, 0.07, 0], g);
  k.mk(k.boxGeo(0.016, 0.013, 0.68), k.P.ceramicShade, [0.016, 0.032, -0.46], [0, 0.04, 0], g);
  k.mk(k.coneGeo(0.02, 0.09, 3), k.P.steel, [0.02, 0.0, -0.86], [Math.PI / 2, 0, 0.3], g);
  k.arm(g, 1, [0, -0.08, 0.06], [0.5, -0.05, -0.05], 0.33);
  k.arm(g, -1, [-0.1, -0.11, -0.1], [0.7, 0.35, 0.4], 0.3);
  return {
    group: g,
    isMelee: true,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0.02, 0, -0.9),
    eject: new THREE.Vector3(0.04, 0.03, 0.02),
    pose: MELEE_POSE,
  };
};

const trowel: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-trowel';
  k.mk(k.cylGeo(0.018, 0.02, 0.16, 8), k.P.wood, [0, 0, 0.1], [Math.PI / 2, 0, 0], g);
  k.mk(k.torusGeo(0.026, 0.006, 4, 8), k.P.steel, [0, 0, -0.01], [0, 0, 0], g);
  // Angled diamond blade.
  k.mk(k.boxGeo(0.15, 0.026, 0.2), k.P.steel, [0, 0.02, -0.14], [0, 0, 0], g);
  k.mk(k.coneGeo(0.075, 0.22, 3), k.P.steel, [0, 0.02, -0.32], [Math.PI / 2, 0, 0], g);
  k.mk(k.boxGeo(0.012, 0.03, 0.09), k.P.gunmetal, [0, 0.04, -0.1], [0, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.012, 0.04), k.P.black, [0, -0.02, 0.16], [0, 0, 0], g);
  k.arm(g, 1, [0, -0.08, 0.06], [0.52, -0.05, -0.05], 0.32);
  k.arm(g, -1, [-0.1, -0.12, -0.02], [0.7, 0.35, 0.4], 0.3);
  return {
    group: g,
    isMelee: true,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0, 0.02, -0.38),
    eject: new THREE.Vector3(0, 0, 0),
    pose: MELEE_POSE_SMALL,
  };
};

const satchel: Builder = (k) =>
  heldUtil(k, 'vm-satchel', (g) => {
    k.mk(k.boxGeo(0.15, 0.13, 0.07), k.P.olive, [0, -0.01, 0], [0, 0, 0], g);
    k.mk(k.boxGeo(0.155, 0.06, 0.075), k.P.olive, [0, 0.06, 0], [0.04, 0, 0], g);
    k.mk(k.boxGeo(0.16, 0.02, 0.08), k.P.black, [0, 0.03, 0], [0, 0, 0], g);
    for (const side of [-1, 1]) k.mk(k.boxGeo(0.02, 0.09, 0.078), k.P.brass, [side * 0.05, -0.01, 0], [0, 0, 0], g);
    k.mk(k.boxGeo(0.06, 0.04, 0.02), k.P.gunmetal, [0, 0.05, -0.045], [0, 0, 0], g);
    k.mk(k.cylGeo(0.02, 0.02, 0.02, 8), k.P.red, [0.03, 0.05, -0.045], [Math.PI / 2, 0, 0], g);
    k.mk(k.boxGeo(0.008, 0.008, 0.06), k.P.red, [-0.02, 0.06, -0.02], [0.4, 0, 0.2], g);
    k.mk(k.boxGeo(0.04, 0.012, 0.02), k.P.ceramicShade, [0.02, 0.045, -0.048], [0, 0, 0], g);
  });

const tripmine: Builder = (k) =>
  heldUtil(k, 'vm-tripmine', (g) => {
    k.mk(k.cylGeo(0.072, 0.072, 0.026, 12), k.P.gunmetal, [0, 0, 0], [0, 0, 0], g);
    k.mk(k.cylGeo(0.05, 0.05, 0.014, 12), k.P.purpleDark, [0, 0.02, 0], [0, 0, 0], g);
    k.mk(k.cylGeo(0.022, 0.022, 0.012, 10), k.P.violetGlow, [0, 0.03, 0], [0, 0, 0], g);
    // Three splayed legs and three proximity prongs.
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.3;
      k.mk(k.boxGeo(0.012, 0.07, 0.012), k.P.steel, [Math.cos(a) * 0.06, -0.03, Math.sin(a) * 0.06], [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5], g);
      k.mk(k.cylGeo(0.006, 0.006, 0.05, 6), k.P.cyan, [Math.cos(a) * 0.055, 0.05, Math.sin(a) * 0.055], [0, 0, 0], g);
    }
    k.mk(k.torusGeo(0.06, 0.005, 4, 14), k.P.violetGlow, [0, 0.005, 0], [Math.PI / 2, 0, 0], g);
  });

const riotShield: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-riot-shield';
  k.mk(k.boxGeo(0.32, 0.4, 0.035), k.P.ceramic, [0, 0.02, -0.18], [0.06, 0, 0], g);
  k.mk(k.boxGeo(0.34, 0.04, 0.045), k.P.gunmetal, [0, 0.2, -0.18], [0.06, 0, 0], g);
  k.mk(k.boxGeo(0.34, 0.04, 0.045), k.P.gunmetal, [0, -0.16, -0.18], [0.06, 0, 0], g);
  k.mk(k.boxGeo(0.16, 0.1, 0.02), k.P.glass, [0, 0.08, -0.2], [0.06, 0, 0], g);
  k.mk(k.boxGeo(0.02, 0.4, 0.045), k.P.cyan, [0, 0.02, -0.18], [0.06, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.14, 0.05), k.P.black, [0, -0.04, -0.06], [0, 0, 0], g);
  // Bracket from the panel to the grip, so the shield is held, not levitated.
  k.mk(k.boxGeo(0.07, 0.07, 0.14), k.P.gunmetal, [0, 0.0, -0.125], [0, 0, 0], g);
  for (const side of [-1, 1]) k.mk(k.boxGeo(0.012, 0.09, 0.02), k.P.steel, [side * 0.055, 0.02, -0.11], [0, 0, 0], g);
  k.mk(k.torusGeo(0.04, 0.01, 4, 10), k.P.steel, [0, 0.02, -0.08], [0, Math.PI / 2, 0], g);
  k.arm(g, 1, [0, -0.04, 0.02], [0.45, -0.05, -0.05], 0.34);
  k.arm(g, -1, [-0.03, -0.1, -0.04], [0.6, 0.35, 0.4], 0.32);
  return {
    group: g,
    isMelee: false,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0, 0, 0),
    eject: new THREE.Vector3(0, 0, 0),
    pose: { pos: new THREE.Vector3(0.18, -0.3, -0.5), rot: new THREE.Euler(0.02, 0.1, 0.02, 'YXZ') },
  };
};

const warHorn: Builder = (k) =>
  heldUtil(k, 'vm-war-horn', (g) => {
    // Curved horn built from shrinking, twisted cylinder segments.
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const r = 0.055 - t * 0.032;
      k.mk(
        k.cylGeo(r + 0.004, r, 0.075, 8),
        i % 2 === 0 ? k.P.brass : k.P.goldDark,
        [Math.sin(t * 1.2) * 0.06, -0.02 + t * 0.1, -0.01 - t * 0.06],
        [0.5 + t * 0.55, 0, t * 0.7],
        g,
      );
    }
    k.mk(k.coneGeo(0.066, 0.1, 8), k.P.goldLight, [0.062, 0.1, -0.075], [0.9, 0, 0.75], g);
    k.mk(k.cylGeo(0.016, 0.016, 0.04, 8), k.P.black, [-0.01, -0.06, 0.03], [0.4, 0, 0], g);
    k.mk(k.torusGeo(0.03, 0.006, 4, 10), k.P.gunmetal, [0.0, 0.0, 0.0], [Math.PI / 2, 0, 0], g);
    k.mk(k.boxGeo(0.02, 0.1, 0.02), k.P.olive, [0.02, -0.1, 0.02], [0.1, 0, 0.2], g);
  });

const spray: Builder = (k) =>
  heldUtil(k, 'vm-spray', (g) => {
    k.mk(k.cylGeo(0.042, 0.042, 0.16, 12), k.P.ceramic, [0, 0, 0], [0, 0, 0], g);
    k.mk(k.cylGeo(0.043, 0.043, 0.03, 12), k.P.red, [0, 0.03, 0], [0, 0, 0], g);
    k.mk(k.cylGeo(0.043, 0.043, 0.02, 12), k.P.cyan, [0, -0.03, 0], [0, 0, 0], g);
    k.mk(k.cylGeo(0.03, 0.034, 0.03, 10), k.P.gunmetal, [0, 0.09, 0], [0, 0, 0], g);
    k.mk(k.boxGeo(0.026, 0.02, 0.05), k.P.black, [0.01, 0.105, -0.02], [0, 0, 0], g);
    k.mk(k.cylGeo(0.008, 0.008, 0.026, 6), k.P.brass, [0.03, 0.105, -0.04], [0, 0, Math.PI / 2], g);
    k.mk(k.boxGeo(0.06, 0.006, 0.01), k.P.black, [0, 0.0, -0.043], [0, 0, 0], g);
    k.mk(k.boxGeo(0.06, 0.006, 0.01), k.P.black, [0, -0.06, -0.043], [0, 0, 0], g);
  });

const grenadeLauncher: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-grenade-launcher';
  k.mk(k.boxGeo(0.1, 0.11, 0.22), k.P.olive, [0, 0.03, -0.02], [0, 0, 0], g);
  k.mk(k.cylGeo(0.05, 0.055, 0.24, 12), k.P.gunmetal, [0, 0.055, -0.25], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.062, 0.062, 0.04, 12), k.P.black, [0, 0.055, -0.37], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.034, 0.034, 0.012, 12), k.P.lens, [0, 0.055, -0.39], [Math.PI / 2, 0, 0], g);
  // Side-loading drum.
  k.mk(k.cylGeo(0.07, 0.07, 0.06, 14), k.P.gunmetalLight, [0, -0.01, -0.08], [0, 0, Math.PI / 2], g);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    k.mk(k.cylGeo(0.014, 0.014, 0.065, 8), k.P.black, [0.0, -0.01 + Math.cos(a) * 0.04, -0.08 + Math.sin(a) * 0.04], [0, 0, Math.PI / 2], g);
  }
  k.mk(k.boxGeo(0.06, 0.1, 0.06), k.P.black, [0, -0.06, 0.04], [-0.24, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.09, 0.16), k.P.olive, [0, 0.0, 0.15], [0.05, 0, 0], g);
  rail(k, g, 0.1, -0.06, 0.12, 4, k.P.gunmetal);
  k.arm(g, 1, [0.01, -0.12, 0.05], [0.55, -0.08, -0.08], 0.32);
  k.arm(g, -1, [-0.005, -0.02, -0.2], [0.72, 0.24, 0.32], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.115, -0.07),
    muzzle: new THREE.Vector3(0, 0.055, -0.4),
    eject: new THREE.Vector3(0.07, 0.02, -0.02),
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.055, -0.41), 0.26),
  };
};

const grappler: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-grappler';
  k.mk(k.boxGeo(0.08, 0.09, 0.24), k.P.gunmetal, [0, 0.03, -0.04], [0, 0, 0], g);
  k.mk(k.boxGeo(0.06, 0.03, 0.2), k.P.cyan, [0, 0.08, -0.05], [0, 0, 0], g);
  // Cable spool on the left side.
  k.mk(k.cylGeo(0.055, 0.055, 0.05, 12), k.P.steel, [-0.06, 0.05, -0.03], [0, 0, Math.PI / 2], g);
  for (let i = 0; i < 3; i++) k.mk(k.torusGeo(0.045, 0.008, 4, 12), k.P.black, [-0.085 + i * 0.02, 0.05, -0.03], [0, Math.PI / 2, 0], g);
  k.mk(k.cylGeo(0.018, 0.02, 0.2, 8), k.P.gunmetalLight, [0, 0.04, -0.23], [Math.PI / 2, 0, 0], g);
  // Hook head: three prongs around a heavy tip, on a collar joined to the barrel.
  k.mk(k.cylGeo(0.03, 0.026, 0.05, 8), k.P.brass, [0, 0.04, -0.32], [Math.PI / 2, 0, 0], g);
  k.mk(k.cylGeo(0.034, 0.034, 0.02, 10), k.P.gunmetal, [0, 0.04, -0.345], [Math.PI / 2, 0, 0], g);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    k.mk(k.coneGeo(0.014, 0.09, 3), k.P.steel, [Math.cos(a) * 0.03, 0.04 + Math.sin(a) * 0.03, -0.35], [Math.PI / 2 + Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5], g);
  }
  k.mk(k.boxGeo(0.05, 0.1, 0.05), k.P.black, [0, -0.06, 0.04], [-0.24, 0, 0], g);
  k.mk(k.boxGeo(0.05, 0.06, 0.14), k.P.gunmetal, [0, 0.0, 0.14], [0, 0, 0], g);
  trigger(k, g, -0.012, -0.045, k.P.brass);
  k.arm(g, 1, [0.01, -0.11, 0.05], [0.55, -0.08, -0.08], 0.32);
  k.arm(g, -1, [-0.04, 0.04, -0.02], [0.7, 0.26, 0.32], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: true,
    sight: new THREE.Vector3(0, 0.105, -0.04),
    muzzle: new THREE.Vector3(0, 0.04, -0.4),
    eject: new THREE.Vector3(0.05, 0.06, 0.0),
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.04, -0.4), 0.14),
  };
};

const warper: Builder = (k) => {
  const g = new THREE.Group();
  g.name = 'vm-warper';
  k.mk(k.boxGeo(0.09, 0.1, 0.15), k.P.purpleDark, [0, 0.02, -0.04], [0, 0, 0], g);
  k.mk(k.boxGeo(0.07, 0.03, 0.1), k.P.cyan, [0, 0.075, -0.04], [0, 0, 0], g);
  // Floating rift cage around a glowing core.
  k.mk(k.sphereGeo(0.045, 8, 6), k.P.violetGlow, [0, 0.04, -0.16], [0, 0, 0], g);
  k.mk(k.torusGeo(0.07, 0.008, 4, 14), k.P.cyan, [0, 0.04, -0.16], [0.4, 0.2, 0], g);
  k.mk(k.torusGeo(0.07, 0.008, 4, 14), k.P.purple, [0, 0.04, -0.16], [1.2, -0.5, 0.4], g);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    k.mk(k.boxGeo(0.01, 0.01, 0.09), k.P.purple, [Math.cos(a) * 0.05, 0.04 + Math.sin(a) * 0.05, -0.18], [0, 0, a], g);
  }
  k.mk(k.boxGeo(0.05, 0.1, 0.05), k.P.black, [0, -0.06, 0.02], [-0.24, 0, 0], g);
  k.mk(k.cylGeo(0.022, 0.026, 0.1, 8), k.P.gunmetal, [0, 0.04, -0.1], [Math.PI / 2, 0, 0], g);
  k.mk(k.torusGeo(0.03, 0.006, 4, 10), k.P.cyan, [0, 0.04, -0.14], [0, 0, 0], g);
  k.arm(g, 1, [0.01, -0.11, 0.04], [0.55, -0.08, -0.08], 0.32);
  k.arm(g, -1, [-0.03, -0.08, -0.01], [0.7, 0.26, 0.32], 0.3);
  return {
    group: g,
    isMelee: false,
    canAds: false,
    sight: new THREE.Vector3(0, 0, 0),
    muzzle: new THREE.Vector3(0, 0.04, -0.22),
    eject: new THREE.Vector3(0, 0, 0),
    flash: k.makeFlash(g, new THREE.Vector3(0, 0.04, -0.22), 0.18),
  };
};

const warpstone: Builder = (k) =>
  heldUtil(k, 'vm-warpstone', (g) => {
    k.mk(k.octaGeo(0.06), k.P.purple, [0, 0.0, 0], [0.2, 0.4, 0], g);
    k.mk(k.octaGeo(0.03), k.P.violetGlow, [0, 0.0, 0], [0.6, 0.2, 0.3], g);
    k.mk(k.torusGeo(0.07, 0.006, 4, 14), k.P.cyan, [0, 0.0, 0], [1.2, 0.4, 0], g);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      k.mk(k.octaGeo(0.016), k.P.violetGlow, [Math.cos(a) * 0.09, 0.02 + i * 0.02, Math.sin(a) * 0.09], [a, a * 2, 0], g);
    }
    k.mk(k.cylGeo(0.04, 0.045, 0.04, 10), k.P.ceramic, [0, -0.06, 0], [0, 0, 0], g);
  });

export const EXTRA_BUILDERS: Record<string, Builder> = {
  uzi,
  energyRifle,
  minigun,
  flamethrower,
  bow,
  crossbow,
  paintball,
  exogun,
  freezeRay,
  flareGun,
  distortion,
  katana,
  battleAxe,
  chainsaw,
  spear,
  scythe,
  flashbang,
  molotov,
  smoke,
  medkit,
  jumpPad,
  shorty,
  slingshot,
  wildcat,
  rpg,
  permafrost,
  daggers,
  maul,
  gunblade,
  trowel,
  satchel,
  tripmine,
  riotShield,
  warHorn,
  spray,
  grenadeLauncher,
  grappler,
  warper,
  warpstone,
};
