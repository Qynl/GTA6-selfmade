import * as THREE from 'three';
import type { BotEntity, BotHit, BotManagerAPI } from '../core/types';

/**
 * Bots & duelling AI for the RIVALS training range.
 *
 * Everything is procedural three.js geometry: blocky Roblox-style avatars with
 * a painted face texture, a held rifle, walking/jump/slide/death animation and
 * a light-weight combat brain that actually aims (cone error + capsule test),
 * uses line-of-sight so it cannot shoot through walls, and reacts with human
 * delays.  Head and body are tested separately so headshots/backstabs work.
 */

const BODY_BOTTOM = 0.3;
const BODY_TOP = 1.4;
const HEAD_Y = 1.57;
const HEAD_RADIUS = 0.21;
const BOT_HEIGHT = 1.74;
const BOT_RADIUS = 0.34;
const BOT_GRAVITY = 26.5;
const DEATH_TIME = 1.1;
const RESPAWN_MIN = 2.5;
const RESPAWN_MAX = 4.0;

const BOT_NAMES = ['Slidez', 'BhopGod', 'NadeJump', 'FistsOnly', 'WallGlide', 'QuickScope', 'CrouchSpam'];

/**
 * One skill profile per difficulty step. Reaction is a human window, turn is
 * the maximum aim speed (rad/s), aim is the readable error cone, and the burst
 * numbers control how long a bot holds the trigger. Higher tiers also dodge
 * and close distance harder, so the four settings feel clearly different.
 */
interface DiffProfile {
  react: number;
  turn: number;
  aim: number;
  burstMin: number;
  burstMax: number;
  burstGap: number;
  fireGapMin: number;
  fireGapMax: number;
  speed: number;
  jumpMin: number;
  jumpMax: number;
  lead: number;
  dmg: number;
  melee: number;
}

const DIFFS: DiffProfile[] = [
  { react: 0.62, turn: 3.2, aim: 0.075, burstMin: 1, burstMax: 2, burstGap: 0.16, fireGapMin: 1.35, fireGapMax: 1.9, speed: 3.3, jumpMin: 3.2, jumpMax: 5.5, lead: 0.12, dmg: 6.4, melee: 22 },
  { react: 0.46, turn: 4.8, aim: 0.052, burstMin: 2, burstMax: 3, burstGap: 0.14, fireGapMin: 1.0, fireGapMax: 1.45, speed: 3.9, jumpMin: 2.6, jumpMax: 4.6, lead: 0.09, dmg: 7.6, melee: 26 },
  { react: 0.32, turn: 6.6, aim: 0.035, burstMin: 3, burstMax: 4, burstGap: 0.125, fireGapMin: 0.78, fireGapMax: 1.1, speed: 4.5, jumpMin: 2.1, jumpMax: 3.8, lead: 0.055, dmg: 8.8, melee: 30 },
  { react: 0.2, turn: 8.8, aim: 0.023, burstMin: 3, burstMax: 5, burstGap: 0.11, fireGapMin: 0.58, fireGapMax: 0.85, speed: 5.1, jumpMin: 1.7, jumpMax: 3.1, lead: 0.03, dmg: 9.6, melee: 34 },
];

/** Shortest signed angle from a to b, in radians. */
function wrapAngle(a: number): number {
  let x = a;
  while (x > Math.PI) x -= Math.PI * 2;
  while (x < -Math.PI) x += Math.PI * 2;
  return x;
}

interface Scheme {
  torso: number;
  limb: number;
  leg: number;
  head: number;
  accent: number;
  eye: number;
}

const SCHEMES: Scheme[] = [
  { torso: 0xf0f1f4, limb: 0xf0f1f4, leg: 0x2a2e39, head: 0xf4f5f8, accent: 0xffc83d, eye: 0x181b22 },
  { torso: 0x2a1b46, limb: 0x1b1229, leg: 0x120d1c, head: 0x6b3ad6, accent: 0x9b5cff, eye: 0xf4ecff },
  { torso: 0x241014, limb: 0x1a0b0e, leg: 0x110709, head: 0xc02b2b, accent: 0xff4545, eye: 0xffeaea },
  { torso: 0x0f2a2c, limb: 0x0c2022, leg: 0x081617, head: 0x1fbac4, accent: 0x66f0f5, eye: 0x062022 },
];

/* ------------------------------------------------------------------------- */
/* Geometry helpers                                                           */
/* ------------------------------------------------------------------------- */

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) draw(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;

function makeFaceTexture(scheme: Scheme): THREE.CanvasTexture {
  return canvasTexture(128, (g) => {
    g.fillStyle = hex(scheme.head);
    g.fillRect(0, 0, 128, 128);
    const shade = g.createLinearGradient(0, 0, 0, 128);
    shade.addColorStop(0, 'rgba(255,255,255,0.22)');
    shade.addColorStop(0.65, 'rgba(255,255,255,0)');
    shade.addColorStop(1, 'rgba(0,0,0,0.16)');
    g.fillStyle = shade;
    g.fillRect(0, 0, 128, 128);

    // Eyes
    g.fillStyle = hex(scheme.eye);
    roundRect(g, 27, 45, 23, 27, 9);
    g.fill();
    roundRect(g, 78, 45, 23, 27, 9);
    g.fill();
    // Eye glints
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.fillRect(33, 51, 6, 6);
    g.fillRect(84, 51, 6, 6);

    // Mouth
    g.strokeStyle = hex(scheme.eye);
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(64, 88, 17, 0.18 * Math.PI, 0.82 * Math.PI);
    g.stroke();

    // Accent brow stripe (Rivals-ish visor detail)
    g.fillStyle = hex(scheme.accent);
    g.globalAlpha = 0.9;
    g.fillRect(0, 18, 128, 9);
    g.globalAlpha = 1;
  });
}

function makeNameTexture(name: string, accent: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const g = c.getContext('2d');
  if (g) {
    g.clearRect(0, 0, 256, 64);
    g.font = 'bold 38px "Trebuchet MS", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 9;
    g.strokeStyle = 'rgba(6,9,14,0.92)';
    g.strokeText(name, 128, 26);
    g.fillStyle = '#ffffff';
    g.fillText(name, 128, 26);
    g.fillStyle = hex(accent);
    roundRect(g, 128 - 42, 49, 84, 6, 3);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = false;
  m.receiveShadow = true;
  return m;
}

/* ------------------------------------------------------------------------- */
/* Ray helpers                                                                */
/* ------------------------------------------------------------------------- */

function raySphere(
  ox: number, oy: number, oz: number,
  dx: number, dy: number, dz: number,
  cx: number, cy: number, cz: number,
  radius: number,
): number {
  const px = ox - cx;
  const py = oy - cy;
  const pz = oz - cz;
  const b = px * dx + py * dy + pz * dz;
  const c = px * px + py * py + pz * pz - radius * radius;
  const disc = b * b - c;
  if (disc < 0) return -1;
  const sq = Math.sqrt(disc);
  const t0 = -b - sq;
  if (t0 >= 0) return t0;
  const t1 = -b + sq;
  return t1 >= 0 ? t1 : -1;
}

/**
 * Ray vs a vertical capsule (finite cylinder + spherical caps).
 * `topCap` is disabled for the body so the shoulders do not swallow headshots.
 */
function rayCapsule(
  ox: number, oy: number, oz: number,
  dx: number, dy: number, dz: number,
  cx: number, cz: number,
  y0: number, y1: number,
  radius: number,
  topCap = true,
): number {
  let best = Infinity;
  const a = dx * dx + dz * dz;
  if (a > 1e-8) {
    const px = ox - cx;
    const pz = oz - cz;
    const b = px * dx + pz * dz;
    const c = px * px + pz * pz - radius * radius;
    const disc = b * b - a * c;
    if (disc >= 0) {
      const sq = Math.sqrt(disc);
      const t0 = (-b - sq) / a;
      if (t0 >= 0) {
        const y = oy + dy * t0;
        if (y >= y0 && y <= y1) best = Math.min(best, t0);
      }
      const t1 = (-b + sq) / a;
      if (t1 >= 0) {
        const y = oy + dy * t1;
        if (y >= y0 && y <= y1) best = Math.min(best, t1);
      }
    }
  }
  const cap0 = raySphere(ox, oy, oz, dx, dy, dz, cx, y0, cz, radius);
  if (cap0 >= 0) best = Math.min(best, cap0);
  if (topCap) {
    const cap1 = raySphere(ox, oy, oz, dx, dy, dz, cx, y1, cz, radius);
    if (cap1 >= 0) best = Math.min(best, cap1);
  }
  return best === Infinity ? -1 : best;
}

/* ------------------------------------------------------------------------- */
/* Units                                                                      */
/* ------------------------------------------------------------------------- */

type BotState = 'roam' | 'engage' | 'flank' | 'meleeRush' | 'retreat' | 'dead';

interface Unit {
  e: BotEntity;
  group: THREE.Group;
  bodyRoot: THREE.Group;
  torso: THREE.Mesh;
  headGroup: THREE.Group;
  head: THREE.Mesh;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  muzzle: THREE.Mesh;
  mats: THREE.MeshStandardMaterial[];
  nameSprite: THREE.Sprite;
  nameMat: THREE.SpriteMaterial;
  scheme: Scheme;

  state: BotState;
  spawn: THREE.Vector3;
  waypoint: THREE.Vector3;
  waypointTimer: number;
  hasTarget: boolean;
  reactT: number;
  fireT: number;
  burstT: number;
  burstLeft: number;
  strafeDir: number;
  strafeT: number;
  jumpT: number;
  dashT: number;
  dashCd: number;
  dashDir: THREE.Vector3;
  vy: number;
  grounded: boolean;
  canSee: boolean;
  seenAgo: number;
  hurtT: number;
  /** Freeze Ray chill time left, in seconds. */
  slowT?: number;
  slowFactor?: number;
  /** Grappler drag anchor, speed, stop distance and time left. */
  pullFrom: THREE.Vector3;
  pullSpeed: number;
  pullStop: number;
  pullT: number;
  /** Grappler stun time left. No combat while this is above zero. */
  stunT: number;
  respawnT: number;
  phase: number;
  squash: number;
  muzzleT: number;
  faceYaw: number;
  aimPitch: number;
  stuckT: number;
  retreatT: number;
  spawnDrop: boolean;
  avoidT: number;
  avoidX: number;
  avoidZ: number;
  /** Smoothed aim angles; the body turns at a limited rate toward these. */
  aimYaw: number;
  /** 0..1 how settled the current aim is; shrinks the error cone. */
  aimSettle: number;
  distToPlayer: number;
  /** Last position the bot could actually see the player at. */
  lastSeen: THREE.Vector3;
  /** Spot the player cannot see, used when the bot breaks contact. */
  coverPos: THREE.Vector3;
  meleeT: number;
  meleeCd: number;
}

/* ------------------------------------------------------------------------- */
/* Manager                                                                    */
/* ------------------------------------------------------------------------- */

export interface BotOptions {
  count?: number;
  difficulty?: number;
}

export class BotManager implements BotManagerAPI {
  public bots: BotEntity[] = [];
  public onPlayerHit: ((damage: number, from: THREE.Vector3) => void) | null = null;
  public onBotShot: ((from: THREE.Vector3, to: THREE.Vector3) => void) | null = null;
  public onBotKilled: ((bot: BotEntity, head: boolean) => void) | null = null;

  private scene: THREE.Scene;
  private units: Unit[] = [];
  private byId = new Map<number, Unit>();
  private spawns: THREE.Vector3[] = [];
  private enabled = true;
  private nameplatesHidden = false;
  private difficulty = 1;
  private count: number;

  private ground: (x: number, z: number, fromY: number) => number | null = () => 0;
  private worldRay: (origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number) => number | null = () =>
    null;

  // arena bounds derived from spawn points
  private boundsMin = new THREE.Vector3(-24, -1, -24);
  private boundsMax = new THREE.Vector3(24, 12, 24);

  private lastPlayerPos = new THREE.Vector3();
  /** Smoothed player velocity, used for lead and aim error. */
  private playerVel = new THREE.Vector3();

  // scratch vectors (no per-frame allocation)
  private _v1 = new THREE.Vector3();
  private _v2 = new THREE.Vector3();
  private _v3 = new THREE.Vector3();
  private _v4 = new THREE.Vector3();
  private _aim = new THREE.Vector3();
  private _dir = new THREE.Vector3();
  private _t1 = new THREE.Vector3();
  private _t2 = new THREE.Vector3();
  private _up = new THREE.Vector3(0, 1, 0);
  private _v5 = new THREE.Vector3();
  private _v6 = new THREE.Vector3();
  private _v7 = new THREE.Vector3();
  private _cand = new THREE.Vector3();
  private _from = new THREE.Vector3();

  constructor(scene: THREE.Scene, spawns: [number, number, number][], opts: BotOptions = {}) {
    this.scene = scene;
    this.difficulty = THREE.MathUtils.clamp(opts.difficulty ?? 1, 0, 3);
    this.count = THREE.MathUtils.clamp(opts.count ?? Math.min(Math.max(spawns.length, 2), 4), 0, 6);

    for (const s of spawns) this.spawns.push(new THREE.Vector3(s[0], s[1], s[2]));
    if (this.spawns.length === 0) {
      for (let i = 0; i < 4; i++) this.spawns.push(new THREE.Vector3(Math.cos(i * 1.7) * 12, 0, Math.sin(i * 1.7) * 12));
    }

    // Arena bounds: spawn points +/- a generous margin.
    const min = new THREE.Vector3(Infinity, Infinity, Infinity);
    const max = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
    for (const s of this.spawns) {
      min.min(s);
      max.max(s);
    }
    this.boundsMin.set(min.x - 10, -1, min.z - 10);
    this.boundsMax.set(max.x + 10, 14, max.z + 10);

    for (let i = 0; i < this.count; i++) this.createUnit(i);

    if (this.units.length > 0) {
      // spread the initial spawns so nobody stacks
      for (let i = 0; i < this.units.length; i++) {
        const spawn = this.spawns[i % this.spawns.length];
        this.placeAtSpawn(this.units[i], spawn, false);
      }
    }
  }

  /* ------------------------------- build -------------------------------- */

  private createUnit(index: number): void {
    const scheme = SCHEMES[index % SCHEMES.length];
    const faceTex = makeFaceTexture(scheme);
    const group = new THREE.Group();
    group.name = `bot-${index}`;
    const bodyRoot = new THREE.Group();
    group.add(bodyRoot);

    const mats: THREE.MeshStandardMaterial[] = [];
    const mk = (color: number, rough = 0.55, metal = 0.05): THREE.MeshStandardMaterial => {
      const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
      mats.push(m);
      return m;
    };

    const torsoMat = mk(scheme.torso, 0.62);
    const limbMat = mk(scheme.limb, 0.66);
    const legMat = mk(scheme.leg, 0.7);
    const headMat = mk(scheme.head, 0.6);
    const accentMat = mk(scheme.accent, 0.35, 0.45);

    // Torso with a chest accent stripe
    const torso = box(0.56, 0.68, 0.32, torsoMat);
    torso.position.y = 1.06; // legs end at 0.72, torso 0.72..1.40
    bodyRoot.add(torso);
    const stripe = box(0.5, 0.07, 0.34, accentMat);
    stripe.position.set(0, 1.2, 0.01);
    torso.add(stripe);
    const belt = box(0.58, 0.07, 0.34, accentMat);
    belt.position.set(0, 0.75, 0);
    torso.parent?.add(belt);

    // Head group pivots at the neck so it can look at the player
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.4, 0);
    bodyRoot.add(headGroup);

    const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.58 });
    mats.push(faceMat);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), [
      headMat, headMat, headMat, headMat, faceMat, headMat,
    ]);
    head.position.y = 0.17;
    head.castShadow = false;
    head.receiveShadow = true;
    headGroup.add(head);

    // Simple cap / hair block for silhouette variety
    const capMat = accentMat;
    const cap = box(0.36, 0.07, 0.36, capMat);
    cap.position.y = 0.325;
    headGroup.add(cap);

    // Arms (pivot at shoulder)
    const makeArm = (side: number): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.38, 1.36, 0);
      const upper = box(0.2, 0.56, 0.2, limbMat);
      upper.position.y = -0.28;
      pivot.add(upper);
      const hand = box(0.22, 0.16, 0.22, accentMat);
      hand.position.y = -0.64;
      pivot.add(hand);
      bodyRoot.add(pivot);
      return pivot;
    };
    const armR = makeArm(1);
    const armL = makeArm(-1);

    // Legs (pivot at hip)
    const makeLeg = (side: number): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.15, 0.72, 0);
      const thigh = box(0.22, 0.72, 0.24, legMat);
      thigh.position.y = -0.36;
      pivot.add(thigh);
      const shoe = box(0.24, 0.12, 0.32, accentMat);
      shoe.position.set(0, -0.7, 0.04);
      pivot.add(shoe);
      bodyRoot.add(pivot);
      return pivot;
    };
    const legR = makeLeg(1);
    const legL = makeLeg(-1);

    // Rifle in the right hand
    const rifleMat = new THREE.MeshStandardMaterial({ color: 0x23262e, roughness: 0.45, metalness: 0.55 });
    const rifle = new THREE.Group();
    const receiver = box(0.08, 0.11, 0.5, rifleMat);
    receiver.position.z = -0.18;
    const barrel = box(0.045, 0.045, 0.42, rifleMat);
    barrel.position.z = -0.55;
    const stock = box(0.07, 0.1, 0.22, rifleMat);
    stock.position.z = 0.14;
    const grip = box(0.06, 0.16, 0.08, rifleMat);
    grip.position.set(0, -0.11, 0.02);
    const mag = box(0.06, 0.2, 0.12, rifleMat);
    mag.position.set(0, -0.14, -0.16);
    const sight = box(0.035, 0.05, 0.16, accentMat);
    sight.position.set(0, 0.075, -0.2);
    rifle.add(receiver, barrel, stock, grip, mag, sight);
    rifle.position.set(0, -0.5, -0.06);
    rifle.rotation.x = -0.05;
    armR.add(rifle);

    const muzzleMat = new THREE.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: 0 });
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), muzzleMat);
    muzzle.position.set(0, 0, -0.78);
    rifle.add(muzzle);

    // Nametag
    const nameMat = new THREE.SpriteMaterial({
      map: makeNameTexture(BOT_NAMES[index % BOT_NAMES.length], scheme.accent),
      transparent: true,
      depthWrite: false,
    });
    const nameSprite = new THREE.Sprite(nameMat);
    nameSprite.scale.set(1.95, 0.49, 1);
    nameSprite.position.set(0, 2.16, 0);
    group.add(nameSprite);

    this.scene.add(group);

    const e: BotEntity = {
      id: index + 1,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      hp: 100,
      maxHp: 100,
      alive: true,
      name: BOT_NAMES[index % BOT_NAMES.length],
      bodyCenterY: 0.84,
      headY: HEAD_Y,
      radius: BOT_RADIUS,
      height: BOT_HEIGHT,
      hitFlash: 0,
      moving: false,
      deadT: 0,
      aggro: false,
      faceYaw: 0,
    };

    const unit: Unit = {
      e,
      group,
      bodyRoot,
      torso,
      headGroup,
      head,
      armL,
      armR,
      legL,
      legR,
      muzzle,
      mats,
      nameSprite,
      nameMat,
      scheme,
      state: 'roam',
      spawn: this.spawns[index % this.spawns.length].clone(),
      waypoint: new THREE.Vector3(),
      waypointTimer: 0,
      hasTarget: false,
      reactT: 0,
      fireT: 0.6 + Math.random() * 0.8,
      burstT: 0,
      burstLeft: 0,
      strafeDir: Math.random() < 0.5 ? -1 : 1,
      strafeT: 1 + Math.random(),
      jumpT: 1.5 + Math.random() * 2.5,
      dashT: 0,
      dashCd: 2.5 + Math.random() * 3,
      dashDir: new THREE.Vector3(),
      vy: 0,
      grounded: true,
      canSee: false,
      seenAgo: 99,
      hurtT: 0,
      pullFrom: new THREE.Vector3(),
      pullSpeed: 0,
      pullStop: 1.4,
      pullT: 0,
      stunT: 0,
      respawnT: 0,
      phase: Math.random() * Math.PI * 2,
      squash: 0,
      muzzleT: 0,
      faceYaw: 0,
      aimPitch: 0,
      stuckT: 0,
      retreatT: 0,
      spawnDrop: false,
      avoidT: 0,
      avoidX: 0,
      avoidZ: 0,
      aimYaw: 0,
      aimSettle: 0,
      distToPlayer: 99,
      lastSeen: new THREE.Vector3(),
      coverPos: new THREE.Vector3(),
      meleeT: 0,
      meleeCd: 0,
    };

    this.units.push(unit);
    this.bots.push(e);
    this.byId.set(e.id, unit);
    this.pickWaypoint(unit);
  }

  /* ------------------------------ spawning ------------------------------ */

  private placeAtSpawn(unit: Unit, spawn: THREE.Vector3, drop: boolean): void {
    const floor = this.ground(spawn.x, spawn.z, spawn.y + 6) ?? spawn.y;
    unit.e.pos.set(spawn.x, drop ? floor + 2.6 : floor, spawn.z);
    unit.e.vel.set(0, 0, 0);
    unit.e.hp = unit.e.maxHp;
    unit.e.alive = true;
    unit.e.deadT = 0;
    unit.e.hitFlash = 0;
    unit.e.aggro = false;
    // A respawn must not inherit a chill or a drag from the life before it.
    unit.slowT = 0;
    unit.slowFactor = 1;
    unit.pullT = 0;
    unit.stunT = 0;
    unit.group.visible = this.enabled;
    unit.faceYaw = spawn.x > 0 ? -Math.PI / 2 : Math.PI / 2;
    unit.e.faceYaw = unit.faceYaw;
    unit.group.rotation.set(0, unit.faceYaw, 0);
    unit.group.scale.set(1, 1, 1);
    unit.bodyRoot.position.set(0, 0, 0);
    unit.bodyRoot.rotation.set(0, 0, 0);
    unit.bodyRoot.scale.set(1, 1, 1);
    unit.vy = 0;
    unit.grounded = !drop;
    unit.spawnDrop = drop;
    unit.state = 'roam';
    unit.fireT = 0.5 + Math.random() * 0.7;
    unit.reactT = 0;
    unit.burstLeft = 0;
    unit.dashT = 0;
    unit.hurtT = 0;
    unit.retreatT = 0;
    unit.avoidT = 0;
    unit.avoidX = 0;
    unit.avoidZ = 0;
    unit.seenAgo = 99;
    unit.hasTarget = false;
    unit.squash = 0;
    unit.nameSprite.visible = !this.nameplatesHidden;
    unit.aimYaw = unit.faceYaw;
    unit.aimPitch = 0;
    unit.aimSettle = 0;
    unit.distToPlayer = 99;
    unit.lastSeen.set(unit.e.pos.x, unit.e.pos.y + 1.1, unit.e.pos.z);
    unit.coverPos.copy(unit.e.pos);
    unit.meleeT = 0;
    unit.meleeCd = 1;
    unit.stuckT = 0;
    for (const m of unit.mats) {
      m.opacity = 1;
      m.transparent = false;
      m.emissive.setHex(0xffffff);
      m.emissiveIntensity = 0;
    }
    unit.nameMat.opacity = 1;
    (unit.muzzle.material as THREE.MeshBasicMaterial).opacity = 0;
    this.pickWaypoint(unit);
  }

  private respawn(unit: Unit, playerPos: THREE.Vector3 | null): void {
    // Pick the spawn point furthest from the player so respawns aren't cheap.
    let best = this.spawns[0];
    let bestD = -1;
    for (const s of this.spawns) {
      const d = playerPos ? s.distanceToSquared(playerPos) : Math.random();
      if (d > bestD) {
        bestD = d;
        best = s;
      }
    }
    const jitter = 1.2;
    const spawn = this._v1
      .copy(best)
      .add(this._v2.set((Math.random() - 0.5) * jitter, 0, (Math.random() - 0.5) * jitter));
    this.placeAtSpawn(unit, spawn, true);
  }

  private pickWaypoint(unit: Unit): void {
    const player = this.lastPlayerPos;
    const hasPlayer = player.lengthSq() > 0.01;
    for (let attempt = 0; attempt < 8; attempt++) {
      // Out of sight, bots hunt: most waypoints land 5-12 m from the player so
      // a duel finds you instead of the bots wandering the far corners.
      const hunting = hasPlayer && (attempt < 2 || Math.random() < 0.6);
      let x: number;
      let z: number;
      if (hunting) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 5 + Math.random() * 7;
        x = THREE.MathUtils.clamp(player.x + Math.cos(ang) * dist, this.boundsMin.x, this.boundsMax.x);
        z = THREE.MathUtils.clamp(player.z + Math.sin(ang) * dist, this.boundsMin.z, this.boundsMax.z);
      } else {
        x = THREE.MathUtils.lerp(this.boundsMin.x, this.boundsMax.x, Math.random());
        z = THREE.MathUtils.lerp(this.boundsMin.z, this.boundsMax.z, Math.random());
      }
      const floor = this.ground(x, z, this.boundsMax.y);
      if (floor === null) continue;
      unit.waypoint.set(x, floor, z);
      unit.waypointTimer = 3 + Math.random() * 2.5;
      unit.avoidT = 0;
      return;
    }
    unit.waypoint.set(unit.e.pos.x, unit.e.pos.y, unit.e.pos.z);
    unit.waypointTimer = 2;
    unit.avoidT = 0;
  }

  /**
   * Flank route: swing wide around the last seen position instead of walking
   * straight at it, so a bot that lost the player reappears from the side.
   */
  private pickFlankPoint(u: Unit): void {
    const target = u.seenAgo < 6 ? u.lastSeen : this.lastPlayerPos;
    const dx = target.x - u.e.pos.x;
    const dz = target.z - u.e.pos.z;
    const d = Math.max(0.001, Math.hypot(dx, dz));
    const side = Math.random() < 0.5 ? -1 : 1;
    const angle = Math.atan2(dz, dx) + side * (0.7 + Math.random() * 0.6);
    const radius = Math.min(18, Math.max(5, d * 0.7));
    const x = THREE.MathUtils.clamp(
      u.e.pos.x + Math.cos(angle) * radius,
      this.boundsMin.x,
      this.boundsMax.x,
    );
    const z = THREE.MathUtils.clamp(
      u.e.pos.z + Math.sin(angle) * radius,
      this.boundsMin.z,
      this.boundsMax.z,
    );
    const floor = this.ground(x, z, this.boundsMax.y) ?? u.e.pos.y;
    u.waypoint.set(x, floor, z);
    u.waypointTimer = 1.6 + Math.random() * 1.4;
  }

  /* ------------------------------- public ------------------------------- */

  setEnabled(on: boolean): void {
    this.enabled = on;
    for (const u of this.units) {
      u.group.visible = on && (u.e.alive || u.e.deadT < DEATH_TIME);
      if (on && !u.e.alive && u.e.deadT > DEATH_TIME + u.respawnT) this.respawn(u, null);
    }
  }

  /** Hide floating name tags during intro flythroughs and kill cams. */
  setNameplatesVisible(on: boolean): void {
    this.nameplatesHidden = !on;
    for (const u of this.units) u.nameSprite.visible = on;
  }

  /** Grow or shrink the duel roster live (settings → Bot count). */
  setCount(limit: number): void {
    const target = THREE.MathUtils.clamp(Math.round(limit), 0, 6);
    if (target === this.count) return;
    while (this.units.length > target) {
      const u = this.units.pop();
      if (!u) break;
      this.scene.remove(u.group);
      this.byId.delete(u.e.id);
      const i = this.bots.indexOf(u.e);
      if (i >= 0) this.bots.splice(i, 1);
      for (const m of u.mats) m.dispose();
      u.nameMat.map?.dispose();
      u.nameMat.dispose();
    }
    while (this.units.length < target) {
      const index = this.units.length;
      this.createUnit(index);
      const u = this.units[this.units.length - 1];
      this.placeAtSpawn(u, this.spawns[index % this.spawns.length], true);
    }
    this.count = target;
  }

  setDifficulty(level: number): void {
    this.difficulty = THREE.MathUtils.clamp(level, 0, 3);
  }

  setGroundSampler(fn: (x: number, z: number, fromY: number) => number | null): void {
    this.ground = fn;
  }

  setWorldRaycast(fn: (origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number) => number | null): void {
    this.worldRay = fn;
  }

  reset(): void {
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      this.placeAtSpawn(u, this.spawns[i % this.spawns.length], false);
    }
  }

  /**
   * Swap the spawn set when the session changes map. The manager is created
   * with the range spawns, so an Arena session must replace them or a dead
   * bot would respawn outside the Arena on the old range floor.
   */
  setSpawns(
    spawns: [number, number, number][],
    bounds?: { min: [number, number, number]; max: [number, number, number] },
  ): void {
    this.spawns = spawns.map((s) => new THREE.Vector3(s[0], s[1], s[2]));
    if (this.spawns.length === 0) {
      this.spawns.push(new THREE.Vector3(0, 0, 0));
    }
    if (bounds) {
      this.boundsMin.set(bounds.min[0], bounds.min[1], bounds.min[2]);
      this.boundsMax.set(bounds.max[0], bounds.max[1], bounds.max[2]);
    } else {
      const min = new THREE.Vector3(Infinity, Infinity, Infinity);
      const max = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
      for (const s of this.spawns) {
        min.min(s);
        max.max(s);
      }
      this.boundsMin.set(min.x - 10, -1, min.z - 10);
      this.boundsMax.set(max.x + 10, 14, max.z + 10);
    }
    for (let i = 0; i < this.units.length; i++) {
      this.units[i].spawn.copy(this.spawns[i % this.spawns.length]);
    }
  }

  /** Place a specific bot for a duel round and make it hunt immediately. */
  placeBot(index: number, pos: THREE.Vector3, yaw = 0): void {
    const u = this.units[index];
    if (!u) return;
    this.placeAtSpawn(u, pos, false);
    u.faceYaw = yaw;
    u.e.faceYaw = yaw;
    u.group.rotation.y = yaw;
    u.state = 'engage';
    u.hasTarget = true;
    u.seenAgo = 0;
    u.e.aggro = true;
  }

  /* ------------------------------- raycast ------------------------------ */

  raycast(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): BotHit | null {
    let best: BotHit | null = null;
    const d = this._dir.copy(dir).normalize();
    const ox = origin.x, oy = origin.y, oz = origin.z;
    const dx = d.x, dy = d.y, dz = d.z;

    for (const u of this.units) {
      if (!u.e.alive) continue;
      const p = u.e.pos;
      const bodyT = rayCapsule(
        ox, oy, oz, dx, dy, dz,
        p.x, p.z,
        p.y + BODY_BOTTOM, p.y + BODY_TOP,
        BOT_RADIUS,
        false,
      );
      const headT = raySphere(
        ox, oy, oz, dx, dy, dz,
        p.x, p.y + HEAD_Y, p.z,
        HEAD_RADIUS,
      );

      let t = -1;
      let head = false;
      if (headT >= 0 && (bodyT < 0 || headT <= bodyT + 0.01)) {
        t = headT;
        head = true;
      } else if (bodyT >= 0) {
        t = bodyT;
        head = false;
      }
      if (t < 0 || t > maxDist) continue;

      if (!best || t < best.dist) {
        const point = new THREE.Vector3(ox + dx * t, oy + dy * t, oz + dz * t);
        // approximate normal from the capsule axis
        const normal = new THREE.Vector3(point.x - p.x, head ? point.y - (p.y + HEAD_Y) : 0, point.z - p.z);
        if (normal.lengthSq() < 1e-6) normal.set(-dx, -dy, -dz);
        normal.normalize();
        best = { bot: u.e, point, normal, dist: t, head };
      }
    }
    return best;
  }

  /** Freeze Ray: chill the bot so it moves slower for a short time. */
  applySlow(bot: BotEntity, seconds: number, factor: number): void {
    const u = this.byId.get(bot.id);
    if (!u || !u.e.alive) return;
    u.slowT = Math.max(u.slowT ?? 0, seconds);
    u.slowFactor = factor;
  }

  /** Grappler: drag a hooked bot toward an anchor at a fixed speed. */
  applyPull(bot: BotEntity, from: THREE.Vector3, speed: number, stopDist = 1.4): void {
    const u = this.byId.get(bot.id);
    if (!u || !u.e.alive) return;
    u.pullFrom.copy(from);
    u.pullSpeed = Math.max(1, speed);
    u.pullStop = Math.max(0.5, stopDist);
    const d = Math.hypot(from.x - u.e.pos.x, from.z - u.e.pos.z);
    // Enough time to cover the gap, plus a short tail so a moving target lands.
    u.pullT = d / u.pullSpeed + 0.5;
  }

  /** Grappler: hold a hooked bot, stop its combat and turn it to face you. */
  applyStun(bot: BotEntity, seconds: number, from: THREE.Vector3): void {
    const u = this.byId.get(bot.id);
    if (!u || !u.e.alive) return;
    u.stunT = Math.max(u.stunT, seconds);
    u.slowT = Math.max(u.slowT ?? 0, seconds);
    u.slowFactor = 0;
    u.faceYaw = Math.atan2(from.x - u.e.pos.x, from.z - u.e.pos.z);
    u.e.faceYaw = u.faceYaw;
    u.group.rotation.y = u.faceYaw;
  }

  /** Move the hooked bot toward the anchor after its own movement step. */
  private updatePull(u: Unit, dt: number): void {
    if (u.pullT <= 0) return;
    u.pullT = Math.max(0, u.pullT - dt);
    const e = u.e;
    const dx = u.pullFrom.x - e.pos.x;
    const dz = u.pullFrom.z - e.pos.z;
    const d = Math.hypot(dx, dz);
    if (d <= u.pullStop) {
      u.pullT = 0;
      return;
    }
    const step = Math.min(d - u.pullStop, u.pullSpeed * dt);
    // Never drag a bot through a wall: stop at the first blocker on the path.
    if (this.worldRay) {
      const blocked = this.worldRay(
        this._v1.set(e.pos.x, e.pos.y + 0.6, e.pos.z),
        this._v2.set(dx / d, 0, dz / d),
        step + 0.25,
      );
      if (blocked !== null && blocked < step + 0.25) {
        u.pullT = 0;
        return;
      }
    }
    e.pos.x += (dx / d) * step;
    e.pos.z += (dz / d) * step;
    u.group.position.copy(e.pos);
  }

  damage(bot: BotEntity, amount: number, head: boolean): boolean {
    const u = this.byId.get(bot.id);
    if (!u || !u.e.alive) return false;
    if (amount <= 0) return false;

    u.e.hp -= amount;
    u.e.hitFlash = 1;
    u.hurtT = 0.35;
    u.squash = Math.min(1, u.squash + 0.5);

    // Flinch: reverse the strafe and, at higher skill, hop out of the line.
    u.strafeDir *= -1;
    u.strafeT = 0.7 + Math.random() * 0.6;
    if (u.grounded && Math.random() < 0.22 + this.difficulty * 0.12) {
      u.jumpT = Math.min(u.jumpT, 0.12);
    }

    // Being shot makes a bot turn and fight (unless it is already retreating).
    u.e.aggro = true;
    if (u.state === 'roam') {
      u.state = 'engage';
      u.reactT = 0.12;
    }

    if (u.e.hp <= 0) {
      u.e.hp = 0;
      u.e.alive = false;
      u.e.deadT = 0;
      u.state = 'dead';
      u.respawnT = RESPAWN_MIN + Math.random() * (RESPAWN_MAX - RESPAWN_MIN);
      u.nameSprite.visible = false;
      u.e.vel.set(0, 0, 0);
      this.onBotKilled?.(u.e, head);
      return true;
    }
    return false;
  }

  /* -------------------------------- update ------------------------------ */

  update(
    dt: number,
    playerPos: THREE.Vector3,
    playerAlive: boolean,
    targetHeight = 1.15,
  ): void {
    if (!this.enabled) return;
    const step = Math.min(dt, 0.05);
    // Estimate the player's velocity so bots can lead a strafe and widen their
    // error against a fast target instead of tracking like a turret.
    if (this.lastPlayerPos.lengthSq() > 0.01 && step > 0.0001) {
      const instX = (playerPos.x - this.lastPlayerPos.x) / step;
      const instY = (playerPos.y - this.lastPlayerPos.y) / step;
      const instZ = (playerPos.z - this.lastPlayerPos.z) / step;
      const k = Math.min(1, step * 18);
      this.playerVel.x += (instX - this.playerVel.x) * k;
      this.playerVel.y += (instY - this.playerVel.y) * k;
      this.playerVel.z += (instZ - this.playerVel.z) * k;
      if (this.playerVel.lengthSq() > 196) this.playerVel.setLength(14);
    } else {
      this.playerVel.set(0, 0, 0);
    }
    this.lastPlayerPos.copy(playerPos);

    for (const u of this.units) {
      const e = u.e;

      // timers
      if (u.hurtT > 0) u.hurtT = Math.max(0, u.hurtT - step);
      if (u.stunT > 0) u.stunT = Math.max(0, u.stunT - step);
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - step * 6);
      if (u.muzzleT > 0) {
        u.muzzleT -= step;
        (u.muzzle.material as THREE.MeshBasicMaterial).opacity = u.muzzleT > 0 ? 0.95 : 0;
      }
      if (u.squash > 0) u.squash = Math.max(0, u.squash - step * 3.2);

      // flash materials
      const flash = e.hitFlash;
      for (const m of u.mats) {
        m.emissiveIntensity = flash * 0.9;
        if (flash > 0.02) m.emissive.setHex(0xff5a4a);
        else m.emissive.setHex(0xffffff);
      }

      if (!e.alive) {
        this.updateDeath(u, step);
        continue;
      }

      // A stunned bot holds position and fires nothing; the grapple drag still
      // moves it. Update 25: the hooked player faces the hooker at once.
      if (u.stunT <= 0) {
        this.updateCombat(u, step, playerPos, playerAlive, targetHeight);
        this.updateAim(u, step, playerPos, targetHeight);
      }
      this.updateMovement(u, step, playerPos);
      this.updatePull(u, step);
      this.updateAnimation(u, step, playerPos);
    }
  }

  private updateDeath(u: Unit, dt: number): void {
    const e = u.e;
    e.deadT += dt;
    const t = Math.min(1, e.deadT / DEATH_TIME);

    // Ragdoll-ish topple: rotate about the local z axis and sink a touch.
    const fall = easeOutCubic(Math.min(1, e.deadT / 0.45));
    u.bodyRoot.rotation.z = fall * (u.e.id % 2 === 0 ? 1.45 : -1.45);
    u.bodyRoot.rotation.x = fall * 0.25;
    u.bodyRoot.position.y = -fall * 0.15 + Math.sin(e.deadT * 18) * 0.01 * (1 - t);
    u.bodyRoot.scale.y = 1 - fall * 0.04;

    const fadeStart = 0.6;
    if (e.deadT > fadeStart) {
      const a = Math.max(0, 1 - (e.deadT - fadeStart) / (DEATH_TIME - fadeStart));
      for (const m of u.mats) {
        m.transparent = true;
        m.opacity = a;
      }
    }

    if (e.deadT > DEATH_TIME + u.respawnT) {
      // Fade is complete: keep invisible until the next respawn.
      u.group.visible = false;
      this.respawn(u, this.lastPlayerPos);
    }
  }

  private updateCombat(
    u: Unit,
    dt: number,
    playerPos: THREE.Vector3,
    playerAlive: boolean,
    targetHeight: number,
  ): void {
    const e = u.e;
    const diff = DIFFS[this.difficulty];

    // Line of sight every frame: only one cheap ray per bot and it means a bot
    // can never keep shooting through a wall that moved between them.
    u.canSee = playerAlive && this.hasLineOfSight(u, playerPos, targetHeight);
    if (u.canSee) {
      u.seenAgo = 0;
      u.lastSeen.set(playerPos.x, playerPos.y + targetHeight, playerPos.z);
    } else {
      u.seenAgo += dt;
    }

    const dx = playerPos.x - e.pos.x;
    const dz = playerPos.z - e.pos.z;
    const dist = Math.hypot(dx, dz);
    u.distToPlayer = dist;

    // Acquire / lose the target with a human reaction window. The hasTarget
    // latch is what keeps the reaction delay from re-arming every frame.
    if (u.canSee && !u.hasTarget) {
      u.hasTarget = true;
      u.reactT = diff.react * (0.82 + Math.random() * 0.46);
      u.aimSettle = 0;
    } else if (!u.canSee && u.seenAgo > 1.05) {
      u.hasTarget = false;
    }
    if (u.reactT > 0) u.reactT = Math.max(0, u.reactT - dt);
    if (u.canSee) u.aimSettle = Math.min(1, u.aimSettle + dt * (1.1 + this.difficulty * 0.7));

    // State machine: engage, flank a lost target, break for cover at low HP,
    // or rush the last few metres for a melee hit.
    if (u.state !== 'dead') {
      if (u.retreatT > 0) {
        u.retreatT -= dt;
        if (u.retreatT <= 0) u.state = u.canSee ? 'engage' : 'flank';
      } else if (e.hp < 42 && u.hurtT > 0 && dist < 36) {
        u.state = 'retreat';
        u.retreatT = 1.5 + Math.random() * 0.8;
        u.reactT = Math.max(u.reactT, 0.18);
        this.findCover(u, playerPos);
      } else if (playerAlive && u.canSee && dist < 44) {
        u.state = dist < 3.4 && this.difficulty >= 1 ? 'meleeRush' : 'engage';
        e.aggro = true;
      } else if (u.seenAgo < 3.4) {
        if (u.state !== 'flank') {
          u.state = 'flank';
          u.waypointTimer = 0;
        }
      } else if (u.state === 'engage' || u.state === 'meleeRush' || u.state === 'flank') {
        u.state = 'roam';
        e.aggro = false;
        this.pickWaypoint(u);
      }
    }

    if (u.state === 'meleeRush' && dist < 3.2) this.tryMelee(u, dist, playerPos);
    this.tryShoot(u, dt, playerPos, targetHeight, dist);
  }

  /** Smoothly track the target with a turn-rate limit, so fast strafes live. */
  private updateAim(u: Unit, dt: number, playerPos: THREE.Vector3, targetHeight: number): void {
    if (!u.hasTarget || u.state === 'dead') return;
    const diff = DIFFS[this.difficulty];
    // High skill leads a strafe well; low skill over-leads and trails a moving
    // target, which is exactly what makes movement the strongest defence.
    const lead = diff.lead;
    const px = playerPos.x + this.playerVel.x * lead;
    const pz = playerPos.z + this.playerVel.z * lead;
    const py = playerPos.y + targetHeight + this.playerVel.y * lead * 0.5;
    // Aim from the actual rifle muzzle: the gun sits well below the eye, and
    // aiming from eye height made every shot pass under the target's chest.
    const from = u.muzzle.getWorldPosition(this._v5);
    const dx = px - from.x;
    const dz = pz - from.z;
    const horiz = Math.hypot(dx, dz);
    const wantYaw = Math.atan2(dx, dz);
    const wantPitch = Math.atan2(py - from.y, Math.max(0.001, horiz));
    const turn = diff.turn * (u.aimSettle > 0.15 ? 1 : 0.62);
    const stepYaw = turn * dt;
    u.aimYaw = wrapAngle(
      u.aimYaw + THREE.MathUtils.clamp(wrapAngle(wantYaw - u.aimYaw), -stepYaw, stepYaw),
    );
    const stepPitch = turn * 0.7 * dt;
    u.aimPitch += THREE.MathUtils.clamp(wantPitch - u.aimPitch, -stepPitch, stepPitch);
    u.aimPitch = THREE.MathUtils.clamp(u.aimPitch, -1.1, 1.1);
  }

  /** Fire discipline: short taps at range, longer bursts up close. */
  private tryShoot(
    u: Unit,
    dt: number,
    playerPos: THREE.Vector3,
    targetHeight: number,
    dist: number,
  ): void {
    const diff = DIFFS[this.difficulty];
    if (u.burstLeft > 0) {
      u.burstT -= dt;
      if (u.burstT <= 0) {
        if (!u.canSee || u.state === 'retreat' || u.state === 'flank') {
          u.burstLeft = 0; // target broke line of sight: stop the burst
          return;
        }
        u.burstLeft -= 1;
        u.burstT = diff.burstGap * (0.9 + Math.random() * 0.25);
        this.botShoot(u, playerPos, targetHeight);
      }
      return;
    }

    u.fireT = Math.max(0, u.fireT - dt);
    if (u.fireT > 0 || u.reactT > 0) return;
    if (!u.canSee || !u.hasTarget) return;
    if (u.state === 'retreat' || u.state === 'flank') return;
    if (dist > 36) return;

    // Do not pull the trigger while the aim is still swinging past the target.
    const toYaw = Math.atan2(playerPos.x - u.e.pos.x, playerPos.z - u.e.pos.z);
    if (Math.abs(wrapAngle(toYaw - u.aimYaw)) > 0.55) return;

    u.fireT = THREE.MathUtils.lerp(diff.fireGapMin, diff.fireGapMax, Math.random());
    const close = THREE.MathUtils.clamp(1 - dist / 34, 0, 1);
    const shots = Math.max(
      1,
      Math.round(THREE.MathUtils.lerp(diff.burstMin, diff.burstMax, close) + (Math.random() - 0.5)),
    );
    u.burstLeft = shots - 1;
    u.burstT = diff.burstGap;
    this.botShoot(u, playerPos, targetHeight);
  }

  /** Break contact: pick a spot the player cannot see from where they stand. */
  private findCover(u: Unit, playerPos: THREE.Vector3): void {
    const e = u.e;
    const from = this._from.set(playerPos.x, playerPos.y + 1.35, playerPos.z);
    const away = Math.atan2(e.pos.z - playerPos.z, e.pos.x - playerPos.x);
    let bestScore = -Infinity;
    u.coverPos.set(e.pos.x, e.pos.y, e.pos.z);
    for (let i = 0; i < 14; i++) {
      const a = away + (i / 13 - 0.5) * 2.6;
      for (const radius of [3.2, 5.2, 7.4]) {
        const x = e.pos.x + Math.cos(a) * radius;
        const z = e.pos.z + Math.sin(a) * radius;
        if (
          x < this.boundsMin.x ||
          x > this.boundsMax.x ||
          z < this.boundsMin.z ||
          z > this.boundsMax.z
        ) {
          continue;
        }
        const floor = this.ground(x, z, e.pos.y + 2.2);
        if (floor === null || Math.abs(floor - e.pos.y) > 1.5) continue;
        const cand = this._cand.set(x, floor + 1.1, z);
        const to = this._v5.copy(cand).sub(from);
        const d = to.length();
        if (d < 3.5) continue;
        to.divideScalar(d);
        const wall = this.worldRay(from, to, d - 0.25);
        if (wall === null || wall >= d - 0.35) continue;
        const score = 12 - Math.abs(radius - 5) * 1.6 + Math.random() * 1.6;
        if (score > bestScore) {
          bestScore = score;
          u.coverPos.set(x, floor, z);
        }
      }
    }
  }

  /** Close-range bash: a flanking bot that reaches you should hurt. */
  private tryMelee(u: Unit, dist: number, playerPos: THREE.Vector3): void {
    if (u.meleeCd > 0 || dist > 3.0) return;
    const e = u.e;
    const toYaw = Math.atan2(playerPos.x - e.pos.x, playerPos.z - e.pos.z);
    if (Math.abs(wrapAngle(toYaw - u.aimYaw)) > 0.8) return;
    const from = this._v6.set(e.pos.x, e.pos.y + 1.3, e.pos.z);
    const to = this._v7.set(playerPos.x, playerPos.y + 1.05, playerPos.z).sub(from);
    const d = Math.max(0.001, to.length());
    to.divideScalar(d);
    const wall = this.worldRay(from, to, d);
    if (wall !== null && wall < d - 0.4) return;
    u.meleeCd = 1.4 + Math.random() * 0.7;
    u.meleeT = 0.3;
    this.onPlayerHit?.(DIFFS[this.difficulty].melee, from.clone());
    u.squash = Math.min(1, u.squash + 0.3);
  }

  private hasLineOfSight(u: Unit, playerPos: THREE.Vector3, targetHeight: number): boolean {
    const from = this._v1.set(u.e.pos.x, u.e.pos.y + 1.52, u.e.pos.z);
    const to = this._v2.set(playerPos.x, playerPos.y + targetHeight, playerPos.z);
    const dir = this._v3.copy(to).sub(from);
    const dist = dir.length();
    if (dist < 0.001) return true;
    dir.divideScalar(dist);
    const hit = this.worldRay(from, dir, dist);
    return hit === null || hit >= dist - 0.35;
  }

  private botShoot(u: Unit, playerPos: THREE.Vector3, targetHeight: number): void {
    const diff = DIFFS[this.difficulty];

    const from = this._v1.set(0, 0, 0);
    u.muzzle.getWorldPosition(from);
    const target = this._v2.set(playerPos.x, playerPos.y + targetHeight, playerPos.z);

    // Readable aim error: worse against a fast target, and it tightens the
    // longer the bot has held this angle. The aim ray itself uses the tracked
    // angles, so a bot that is still swinging genuinely shoots wide.
    const err =
      diff.aim *
      (0.8 + Math.random() * 0.55) *
      (1 + Math.min(1.1, this.playerVel.length() / 8)) *
      (1.15 - u.aimSettle * 0.25);

    const dir = this._v3
      .set(
        Math.sin(u.aimYaw) * Math.cos(u.aimPitch),
        Math.sin(u.aimPitch),
        Math.cos(u.aimYaw) * Math.cos(u.aimPitch),
      )
      .normalize();
    const up = Math.abs(dir.y) > 0.95 ? this._t1.set(1, 0, 0) : this._t1.copy(this._up).cross(dir).normalize();
    const right = this._t2.copy(dir).cross(up).normalize();
    const g1 = (Math.random() + Math.random() - 1) * 0.9;
    const g2 = (Math.random() + Math.random() - 1) * 0.9;
    dir.addScaledVector(right, g1 * err).addScaledVector(up, g2 * err).normalize();

    // Clip against the world. A muzzle that is already inside geometry must
    // not flash or fire a tracer through the wall.
    const maxDist = 70;
    const wall = this.worldRay(from, dir, maxDist);
    if (wall !== null && wall < 0.35) return;
    const end = this._aim.copy(from).addScaledVector(dir, wall ?? maxDist);
    let hitPlayer = false;

    // Distance from the player's chest to the shot ray (closest approach).
    const toChest = this._v4.copy(target).sub(from);
    const along = toChest.dot(dir);
    if (along > 0) {
      const perp = toChest.addScaledVector(dir, -along).length();
      const reach = 0.4;
      if (perp < reach && along < maxDist && (wall === null || along < wall)) {
        hitPlayer = true;
      }
    }

    if (hitPlayer) {
      const shotDist = from.distanceTo(target);
      const falloff = 1 - THREE.MathUtils.clamp((shotDist - 16) / 32, 0, 0.5);
      const dmg = (diff.dmg + Math.random() * 1.4) * falloff;
      this.onPlayerHit?.(dmg, from.clone());
    }

    // Tracer for the lead to render.
    this.onBotShot?.(from.clone(), end.clone());

    // Muzzle flash + kick
    u.muzzleT = 0.06;
    (u.muzzle.material as THREE.MeshBasicMaterial).opacity = 0.95;
    u.squash = Math.min(1, u.squash + 0.18);
  }

  private updateMovement(u: Unit, dt: number, playerPos: THREE.Vector3): void {
    const e = u.e;
    const diff = DIFFS[this.difficulty];
    const dxp = playerPos.x - e.pos.x;
    const dzp = playerPos.z - e.pos.z;
    const distToPlayer = Math.max(0.001, Math.hypot(dxp, dzp));
    const nx = dxp / distToPlayer;
    const nz = dzp / distToPlayer;

    let wishX = 0;
    let wishZ = 0;
    let speed = diff.speed;

    u.waypointTimer -= dt;
    u.strafeT -= dt;
    u.jumpT -= dt;
    u.dashCd -= dt;
    u.meleeCd = Math.max(0, u.meleeCd - dt);
    u.meleeT = Math.max(0, u.meleeT - dt);
    if (u.dashT > 0) u.dashT -= dt;

    if (u.state === 'retreat') {
      // Run to the cover spot, then hold still behind it. Standing still is
      // the point: the player has to push the angle to finish the kill.
      const cx = u.coverPos.x - e.pos.x;
      const cz = u.coverPos.z - e.pos.z;
      const cd = Math.hypot(cx, cz);
      if (cd > 0.8) {
        wishX = cx / cd;
        wishZ = cz / cd;
        speed = diff.speed * 1.25;
      } else {
        speed = 0;
      }
    } else if (u.state === 'meleeRush') {
      wishX = nx;
      wishZ = nz;
      speed = distToPlayer > 4.6 ? diff.speed * 1.45 : diff.speed * 1.3;
    } else if (u.state === 'flank') {
      if (u.waypointTimer <= 0) this.pickFlankPoint(u);
      const wx = u.waypoint.x - e.pos.x;
      const wz = u.waypoint.z - e.pos.z;
      const wd = Math.hypot(wx, wz);
      if (wd < 1.1) this.pickFlankPoint(u);
      if (wd > 0.001) {
        wishX = wx / wd;
        wishZ = wz / wd;
      }
      speed = diff.speed * 1.12;
    } else if (u.state === 'engage') {
      // Duel range with a slow bias toward the target, so the fight moves
      // instead of settling into a static standoff.
      if (u.strafeT <= 0) {
        u.strafeDir = Math.random() < 0.5 ? -1 : 1;
        u.strafeT = 0.9 + Math.random() * 1.2;
      }
      if (distToPlayer < 5) {
        wishX = -nx;
        wishZ = -nz;
        speed = diff.speed * 1.1;
      } else if (distToPlayer > 18) {
        wishX = nx;
        wishZ = nz;
      } else {
        const bias = distToPlayer > 13 ? 0.35 : -0.12;
        wishX = -nz * u.strafeDir + nx * bias;
        wishZ = nx * u.strafeDir + nz * bias;
      }

      // Lateral slide-dash and the odd jump. Higher difficulty dodges more
      // often without making the recticle impossible to follow.
      if (u.dashCd <= 0 && u.grounded && Math.random() < dt * (0.55 + this.difficulty * 0.25)) {
        u.dashCd = 2.6 + Math.random() * 2.4;
        u.dashT = 0.32;
        u.strafeDir = Math.random() < 0.5 ? -1 : 1;
        u.dashDir.set(-nz * u.strafeDir, 0, nx * u.strafeDir).normalize();
        u.squash = Math.min(1, u.squash + 0.45);
      }
      if (u.jumpT <= 0 && u.grounded) {
        u.jumpT = THREE.MathUtils.lerp(diff.jumpMin, diff.jumpMax, Math.random());
        u.vy = 6.8;
        e.vel.y = u.vy;
        u.grounded = false;
      }
      if (u.dashT > 0) {
        wishX = u.dashDir.x;
        wishZ = u.dashDir.z;
        speed = Math.max(speed, 9.4);
      }
    } else {
      // Roam toward a waypoint (which hunts the player's last known area).
      const wx = u.waypoint.x - e.pos.x;
      const wz = u.waypoint.z - e.pos.z;
      const wd = Math.hypot(wx, wz);
      if (wd < 0.9 || u.waypointTimer <= 0) this.pickWaypoint(u);
      if (wd > 0.001) {
        wishX = wx / wd;
        wishZ = wz / wd;
      }
      speed *= 0.8;
    }

    // Separation: never stand inside a teammate.
    for (const other of this.units) {
      if (other === u || !other.e.alive) continue;
      const ox = e.pos.x - other.e.pos.x;
      const oz = e.pos.z - other.e.pos.z;
      const od = Math.hypot(ox, oz);
      if (od > 0.001 && od < 1.9) {
        const push = (1.9 - od) / 1.9;
        wishX += (ox / od) * push * 1.6;
        wishZ += (oz / od) * push * 1.6;
      }
    }

    // Stay inside the arena bounds.
    if (e.pos.x < this.boundsMin.x) wishX += 0.9;
    if (e.pos.x > this.boundsMax.x) wishX -= 0.9;
    if (e.pos.z < this.boundsMin.z) wishZ += 0.9;
    if (e.pos.z > this.boundsMax.z) wishZ -= 0.9;

    const wl = Math.hypot(wishX, wishZ);
    if (wl > 0.001) {
      wishX /= wl;
      wishZ /= wl;
    }

    // Wall avoidance: probe ahead before committing. Once a side is chosen,
    // keep committing to it briefly instead of re-picking every frame and
    // jittering left/right at a corner pocket.
    if (wl > 0.001) {
      const probeFrom = this._v1.set(e.pos.x, e.pos.y + 1.05, e.pos.z);
      const probeDir = this._v2.set(wishX, 0, wishZ);
      const wall = this.worldRay(probeFrom, probeDir, 1.15);
      if (wall !== null && wall < 0.9) {
        const leftX = -wishZ;
        const leftZ = wishX;
        probeDir.set(leftX, 0, leftZ);
        const wallL = this.worldRay(probeFrom, probeDir, 1.2);
        probeDir.set(-leftX, 0, -leftZ);
        const wallR = this.worldRay(probeFrom, probeDir, 1.2);
        const leftClear = wallL === null || wallL > 1.05;
        const rightClear = wallR === null || wallR > 1.05;
        if (!leftClear && !rightClear) u.avoidT = 0;

        if (u.avoidT > 0 && (leftClear || rightClear)) {
          const storedX = u.avoidX;
          const storedZ = u.avoidZ;
          probeDir.set(storedX, 0, storedZ);
          const storedWall = this.worldRay(probeFrom, probeDir, 1.2);
          if (storedWall === null || storedWall > 0.65) {
            wishX = storedX;
            wishZ = storedZ;
          } else {
            u.avoidT = 0;
          }
        }

        if (u.avoidT <= 0) {
          if (leftClear && rightClear) {
            // Choose the side that makes progress toward the goal; ties fall
            // to the bot's persistent strafe side.
            const goalX =
              (u.state === 'engage' || u.state === 'meleeRush' ? playerPos.x : u.waypoint.x) - e.pos.x;
            const goalZ =
              (u.state === 'engage' || u.state === 'meleeRush' ? playerPos.z : u.waypoint.z) - e.pos.z;
            const leftScore = leftX * goalX + leftZ * goalZ;
            const rightScore = -leftX * goalX - leftZ * goalZ;
            const left = leftScore > rightScore || (leftScore === rightScore && u.strafeDir > 0);
            wishX = left ? leftX : -leftX;
            wishZ = left ? leftZ : -leftZ;
          } else if (leftClear) {
            wishX = leftX;
            wishZ = leftZ;
          } else if (rightClear) {
            wishX = -leftX;
            wishZ = -leftZ;
          } else {
            wishX = 0;
            wishZ = 0;
            if (u.grounded) {
              u.vy = 6.9;
              u.grounded = false;
            }
          }
          if (wishX !== 0 || wishZ !== 0) {
            u.avoidX = wishX;
            u.avoidZ = wishZ;
            u.avoidT = 0.75;
          }
        }
      } else if (u.avoidT > 0) {
        u.avoidT = Math.max(0, u.avoidT - dt);
      }
    } else if (u.avoidT > 0) {
      u.avoidT = Math.max(0, u.avoidT - dt);
    }

    // Freeze Ray chill: slow every movement state, including a rush.
    if ((u.slowT ?? 0) > 0) {
      u.slowT = Math.max(0, (u.slowT ?? 0) - dt);
      speed *= u.slowFactor ?? 0.5;
    }

    // Horizontal velocity smoothing (snappy, no ice skating).
    const targetVX = wishX * speed;
    const targetVZ = wishZ * speed;
    const accel = u.state === 'roam' ? 10 : 16;
    e.vel.x = THREE.MathUtils.damp(e.vel.x, targetVX, accel, dt);
    e.vel.z = THREE.MathUtils.damp(e.vel.z, targetVZ, accel, dt);

    const prevX = e.pos.x;
    const prevZ = e.pos.z;

    // Move with a floor probe; block high steps, allow small stairs.
    const stepX = e.pos.x + e.vel.x * dt;
    const stepZ = e.pos.z + e.vel.z * dt;
    const floorAhead = this.ground(stepX, stepZ, e.pos.y + 0.62);
    if (floorAhead === null) {
      e.vel.x *= 0.2;
      e.vel.z *= 0.2;
    } else if (floorAhead <= e.pos.y + 0.62) {
      e.pos.x = stepX;
      e.pos.z = stepZ;
    } else {
      // step too tall: jump if it is climbable, else stop and re-plan
      if (u.grounded && floorAhead <= e.pos.y + 1.6) {
        u.vy = 7.4;
        u.grounded = false;
      }
      e.vel.x *= 0.1;
      e.vel.z *= 0.1;
      u.stuckT += dt;
    }

    // Stuck detection: if the bot wants to move but keeps getting blocked,
    // sidestep and hop out of the wedge instead of grinding the same corner.
    const wanted = Math.hypot(e.vel.x, e.vel.z) * dt;
    const moved = Math.hypot(e.pos.x - prevX, e.pos.z - prevZ);
    if (wanted > 0.004 && moved < wanted * 0.3) {
      u.stuckT += dt;
    } else {
      u.stuckT = Math.max(0, u.stuckT - dt * 2.5);
    }
    if (u.stuckT > 0.4) {
      u.stuckT = 0;
      u.strafeDir *= -1;
      u.avoidX = -nz * u.strafeDir;
      u.avoidZ = nx * u.strafeDir;
      u.avoidT = 0.5;
      if (u.grounded) {
        u.vy = 7.0;
        e.vel.y = u.vy;
        u.grounded = false;
      }
      if (Math.random() < 0.35) this.pickWaypoint(u);
    }

    // Vertical motion. The spawn-drop is one gravity integration, not two.
    const floorHere = this.ground(e.pos.x, e.pos.z, e.pos.y + 0.35) ?? e.pos.y;
    if (u.spawnDrop) {
      u.vy -= BOT_GRAVITY * dt;
      e.pos.y += u.vy * dt;
      if (e.pos.y <= floorHere) {
        e.pos.y = floorHere;
        u.vy = 0;
        u.spawnDrop = false;
        u.grounded = true;
        u.squash = 1;
      }
    } else if (u.grounded) {
      if (e.pos.y > floorHere + 0.12) {
        u.grounded = false; // walked off a ledge
      } else {
        e.pos.y = floorHere;
        u.vy = 0;
      }
    } else {
      u.vy -= BOT_GRAVITY * dt;
      e.pos.y += u.vy * dt;
      if (e.pos.y <= floorHere) {
        e.pos.y = floorHere;
        if (u.vy < -7) u.squash = 1;
        u.vy = 0;
        u.grounded = true;
      }
    }
    e.vel.y = u.vy;

    // Keep derived hitbox values in sync.
    e.headY = e.pos.y + HEAD_Y;
    e.bodyCenterY = e.pos.y + (BODY_BOTTOM + BODY_TOP) * 0.5;
    e.moving = Math.hypot(e.vel.x, e.vel.z) > 0.35;

    u.group.position.copy(e.pos);

    // Face the aim while fighting; face the escape route while retreating, so
    // the player gets a real window for a backstab.
    let faceX = e.vel.x;
    let faceZ = e.vel.z;
    if (u.hasTarget && u.state !== 'retreat' && u.state !== 'roam') {
      faceX = Math.sin(u.aimYaw);
      faceZ = Math.cos(u.aimYaw);
    }
    if (Math.hypot(faceX, faceZ) > 0.05) {
      const targetYaw = Math.atan2(faceX, faceZ);
      let delta = targetYaw - u.faceYaw;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      u.faceYaw += delta * Math.min(1, dt * 12);
      u.e.faceYaw = u.faceYaw;
      u.group.rotation.y = u.faceYaw;
    }
  }

  private updateAnimation(u: Unit, dt: number, playerPos: THREE.Vector3): void {
    const e = u.e;
    const speed = Math.hypot(e.vel.x, e.vel.z);
    const run = THREE.MathUtils.clamp(speed / 5.2, 0, 1);
    u.phase += dt * (4.2 + speed * 1.35);

    const swing = Math.sin(u.phase) * run * 0.95;
    const engaged =
      u.state === 'engage' ||
      u.state === 'retreat' ||
      u.state === 'flank' ||
      u.state === 'meleeRush';

    // Arms: aim forward when fighting, swing when running.
    if (engaged) {
      u.armR.rotation.x = THREE.MathUtils.lerp(u.armR.rotation.x, -1.32 - u.aimPitch * 0.6, Math.min(1, dt * 12));
      u.armL.rotation.x = THREE.MathUtils.lerp(u.armL.rotation.x, -1.22 - u.aimPitch * 0.6, Math.min(1, dt * 12));
      u.armR.rotation.z = THREE.MathUtils.lerp(u.armR.rotation.z, -0.08, Math.min(1, dt * 10));
      u.armL.rotation.z = THREE.MathUtils.lerp(u.armL.rotation.z, 0.2, Math.min(1, dt * 10));
    } else {
      u.armR.rotation.x = swing;
      u.armL.rotation.x = -swing;
      u.armR.rotation.z = THREE.MathUtils.lerp(u.armR.rotation.z, -0.06, Math.min(1, dt * 8));
      u.armL.rotation.z = THREE.MathUtils.lerp(u.armL.rotation.z, 0.06, Math.min(1, dt * 8));
    }

    // Melee bash swing: the right arm drops the aim pose for a wide hook.
    if (u.meleeT > 0) {
      const p = 1 - u.meleeT / 0.3;
      const hook = Math.sin(p * Math.PI);
      u.armR.rotation.x = -1.2 - hook * 1.4;
      u.armR.rotation.z = -0.1 - hook * 0.5;
    }

    u.legR.rotation.x = -swing * (engaged ? 0.55 : 1);
    u.legL.rotation.x = swing * (engaged ? 0.55 : 1);

    // Head tracking while fighting (looks alive).
    if (engaged) {
      const toPlayer = this._v1.copy(playerPos).sub(e.pos);
      const yawTo = Math.atan2(toPlayer.x, toPlayer.z) - u.faceYaw;
      let y = yawTo;
      while (y > Math.PI) y -= Math.PI * 2;
      while (y < -Math.PI) y += Math.PI * 2;
      u.headGroup.rotation.y = THREE.MathUtils.damp(u.headGroup.rotation.y, THREE.MathUtils.clamp(y, -0.7, 0.7), 10, dt);
    } else {
      u.headGroup.rotation.y = THREE.MathUtils.damp(u.headGroup.rotation.y, Math.sin(u.phase * 0.23) * 0.25, 4, dt);
    }

    // Idle breathing + running bob + landing squash.
    const breathe = 1 + Math.sin(u.phase * 0.5) * 0.012 * (1 - run);
    const squash = 1 - u.squash * 0.16;
    u.bodyRoot.scale.set(1 + u.squash * 0.08, breathe * squash, 1 + u.squash * 0.08);
    u.bodyRoot.position.y = Math.abs(Math.sin(u.phase)) * 0.035 * run;

    // Lean into the slide-dash / sprint.
    const lean = u.dashT > 0 ? -0.32 : run * -0.06;
    u.bodyRoot.rotation.x = THREE.MathUtils.damp(u.bodyRoot.rotation.x, lean, 10, dt);

    // Nametag always upright and above the head.
    u.nameSprite.position.y = 2.16;
  }
}

function easeOutCubic(t: number): number {
  const p = 1 - t;
  return 1 - p * p * p;
}

export function createBots(
  scene: THREE.Scene,
  spawns: [number, number, number][],
  opts?: BotOptions,
): BotManager {
  return new BotManager(scene, spawns, opts);
}

export default BotManager;
