import * as THREE from 'three';
import { TUNING } from '../core/config';
import type { InputSnapshot } from '../core/input';
import type {
  AudioAPI,
  BotEntity,
  BotHit,
  BotManagerAPI,
  BoxDef,
  EffectsAPI,
  ViewmodelAPI,
  WeaponId,
} from '../core/types';
import { Player } from '../player/player';
import { CollisionWorld } from '../world/collision';
import { combatKind } from './combat';
import { WEAPONS } from './data';
import { WeaponSystem } from './system';

/**
 * A headless firing range: the real WeaponSystem, the real Player and a real
 * CollisionWorld, with a fixed target at a set distance.
 *
 * The generator and the combat check share this rig, so a frozen time-to-kill
 * is measured from the real firing code and never re-derived. The target stub
 * always reports a hit at the rig distance, which removes spread randomness
 * from the measurement and leaves damage, cadence, reload and walls as the
 * things under test.
 */

export interface RigOptions {
  /** Target distance in metres. */
  distance?: number;
  /** Report every hit as a head hit. */
  head?: boolean;
  /** Target health. */
  hp?: number;
  /** Target feet height; 0.6 keeps melee swings off the head. */
  botY?: number;
  /** Put a wall this many metres ahead of the player. */
  wallAt?: number;
  /** Starting player health, for the heal items. */
  playerHealth?: number;
}

export interface RigBot {
  id: number;
  alive: boolean;
  hp: number;
  /** Damaging hits the target accepted. */
  hits: number;
  radius: number;
  pos: THREE.Vector3;
  faceYaw: number;
}

export interface CombatRig {
  id: WeaponId;
  system: WeaponSystem;
  player: Player;
  bot: RigBot;
  world: CollisionWorld;
  distance: number;
  startAmmo: number;
  /** Seconds simulated since the rig was built. */
  readonly time: number;
  step(dt: number, extra?: Partial<InputSnapshot>): void;
  fireFor(seconds: number): void;
  fireUntilDead(maxSeconds: number): { hits: number; killedAt: number | null };
  /**
   * Put the newest live thrown item at a controlled point and arm it, so the
   * real detonation code resolves a blast at a known distance. Returns false
   * when nothing is in the air.
   */
  detonateAt(x: number, y: number, z: number, fuse?: number, stuck?: boolean): boolean;
  portalCount(): number;
  setPortals(points: Array<[number, number, number]>): void;
  placePlayer(x: number, y: number, z: number): void;
}

interface RigGrenadeInternal {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  fuse: number;
  alive: boolean;
  stuck?: boolean;
}

const neutral = (): InputSnapshot => ({
  forward: 0,
  right: 0,
  jump: false,
  jumpPressed: false,
  crouch: false,
  crouchPressed: false,
  sprint: false,
  fire: false,
  firePressed: false,
  fireReleased: false,
  aim: false,
  reloadPressed: false,
  quickMeleePressed: false,
  quickUtilityPressed: false,
  slotPressed: null,
  wheel: 0,
  mouseDX: 0,
  mouseDY: 0,
  interactPressed: false,
  emotePressed: false,
  clipPressed: false,
});

const silent = new Proxy({}, { get: () => () => {} }) as unknown as AudioAPI;

/** Point-blank range for the weapon: inside its falloff start. */
export function rigDistanceFor(w: WeaponId): number {
  const weapon = WEAPONS[w];
  const kind = combatKind(weapon);
  if (kind === 'melee') return 2.5;
  if (kind === 'throwable') return 4;
  return Math.min(4, Math.max(1.2, weapon.falloffStart - 0.5));
}

/**
 * Pull the trigger once and, if that spent a charge, put the new thrown item at
 * the point and arm it. Returns false when the trigger was on cooldown.
 */
export function throwAndDetonate(
  rig: CombatRig,
  x: number,
  y: number,
  z: number,
  fuse = 0,
  stuck = false,
): boolean {
  const before = rig.system.snapshot().ammo;
  rig.step(TUNING.fixedStep);
  if (!(rig.system.snapshot().ammo < before)) return false;
  return rig.detonateAt(x, y, z, fuse, stuck);
}

/**
 * The damage one controlled detonation applies, read from the target's health.
 * This is a measured number, not the damage model's core value. The offset
 * moves the blast sideways from the chest, so the distance curve is measured
 * too, not only the point-blank core.
 */
export function measureThrowHit(id: WeaponId, offset = 0, stuck = false): number | null {
  const rig = createCombatRig(id, { distance: rigDistanceFor(id), hp: 5000, playerHealth: 50 });
  const point = [rig.bot.pos.x - offset, rig.bot.pos.y + 1.0, rig.bot.pos.z];
  if (!throwAndDetonate(rig, point[0], point[1], point[2], 0, stuck)) return null;
  for (let i = 0; i < 4; i++) rig.step(TUNING.fixedStep, { fire: false, firePressed: false });
  const dealt = 5000 - rig.bot.hp;
  return dealt > 0 ? Number(dealt.toFixed(4)) : null;
}

/**
 * Time a thrown item's real detonation to a kill. The stone is placed at the
 * target's chest so the blast distance, not the throw arc, decides the number.
 */
export function measureThrowKill(
  id: WeaponId,
  hp: number = TUNING.maxHealth,
  stuck = false,
): { hits: number; killedAt: number | null } {
  const rig = createCombatRig(id, { distance: rigDistanceFor(id), hp, playerHealth: 50 });
  while (rig.bot.alive && rig.time < 200) {
    throwAndDetonate(rig, rig.bot.pos.x, rig.bot.pos.y + 1.0, rig.bot.pos.z, 0, stuck);
  }
  return { hits: rig.bot.hits, killedAt: rig.bot.alive ? null : rig.time };
}

/** One measured kill from the real firing code, shared by both scripts. */
export function measureKill(
  id: WeaponId,
  head: boolean,
  hp: number = TUNING.maxHealth,
): { hits: number; killedAt: number | null } {
  const rig = createCombatRig(id, {
    distance: rigDistanceFor(id),
    head,
    botY: head ? 0 : 0.6,
    hp,
    playerHealth: 50,
  });
  return rig.fireUntilDead(20);
}

export function createCombatRig(id: WeaponId, opts: RigOptions = {}): CombatRig {
  const w = WEAPONS[id];
  const distance = opts.distance ?? 4;
  const boxes: BoxDef[] = [{ pos: [0, -1, 0], size: [400, 2, 400] }];
  if (opts.wallAt && opts.wallAt > 0) {
    boxes.push({ pos: [0, 1.5, -opts.wallAt], size: [8, 3, 0.4] });
  }
  const world = new CollisionWorld(boxes);
  const player = new Player(world, new THREE.Vector3(0, 0.002, 0));
  player.yaw = 0;
  player.health = opts.playerHealth ?? TUNING.maxHealth;

  const bot: RigBot = {
    id: 1,
    alive: true,
    hp: opts.hp ?? TUNING.maxHealth,
    hits: 0,
    radius: 0.4,
    pos: new THREE.Vector3(0, opts.botY ?? 0, -distance),
    faceYaw: 0,
  };

  const bots = {
    bots: [bot as unknown as BotEntity],
    enabled: true,
    raycast(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): BotHit | null {
      if (!bot.alive) return null;
      // A hitscan ray leaves the eye and lands on the target; a travelling
      // round only connects once it reaches the target.
      const near = Math.hypot(origin.x - bot.pos.x, origin.z - bot.pos.z);
      const dist = near < 1.2 ? near : distance;
      if (dist > maxDist) return null;
      return {
        bot: bot as unknown as BotEntity,
        dist,
        point: new THREE.Vector3(
          origin.x + dir.x * dist,
          origin.y + dir.y * dist,
          origin.z + dir.z * dist,
        ),
        normal: new THREE.Vector3(-dir.x, -dir.y, -dir.z),
        head: !!opts.head,
      };
    },
    damage(_target: BotEntity, amount: number): boolean {
      if (!bot.alive) return false;
      bot.hits += 1;
      bot.hp = Math.max(0, bot.hp - amount);
      if (bot.hp <= 0) {
        bot.alive = false;
        return true;
      }
      return false;
    },
    applySlow(): void {},
  };

  const viewmodel = {
    setWeapon(): void {},
    setScope(): void {},
    update(): void {},
    fire(): void {},
    melee(): void {},
    throwGrenade(): void {},
    muzzle(out: THREE.Vector3): THREE.Vector3 {
      return out.set(0, 1.4, -0.4);
    },
  } as unknown as ViewmodelAPI;

  const system = new WeaponSystem(
    {
      camera: new THREE.PerspectiveCamera(),
      player,
      bots: bots as unknown as BotManagerAPI,
      effects: silent as unknown as EffectsAPI,
      audio: silent,
      viewmodel,
      world,
      scene: new THREE.Scene(),
    },
    { primary: id, secondary: 'handgun', melee: 'fists', utility: 'grenade' },
  );

  let time = 0;
  const dt = TUNING.fixedStep;

  const rig: CombatRig = {
    id,
    system,
    player,
    bot,
    world,
    distance,
    startAmmo: w.magSize,
    get time() {
      return time;
    },
    step(delta: number, extra: Partial<InputSnapshot> = {}): void {
      // Seeded spread: a travelling round's random cone must not change the
      // measured flight time from one run to the next.
      const original = Math.random;
      let seed = 1;
      Math.random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      try {
        system.update(delta, { ...neutral(), fire: true, firePressed: true, ...extra });
      } finally {
        Math.random = original;
      }
      time += delta;
    },
    fireFor(seconds: number): void {
      const frames = Math.max(1, Math.round(seconds / dt));
      for (let i = 0; i < frames; i++) rig.step(dt);
    },
    fireUntilDead(maxSeconds: number): { hits: number; killedAt: number | null } {
      const start = time;
      while (bot.alive && time - start < maxSeconds) rig.step(dt);
      return { hits: bot.hits, killedAt: bot.alive ? null : time - start };
    },
    detonateAt(x: number, y: number, z: number, fuse = 0, stuck = false): boolean {
      const internals = system as unknown as { grenades?: RigGrenadeInternal[] };
      if (!Array.isArray(internals.grenades)) {
        throw new Error('rig: the WeaponSystem grenade list moved or changed shape');
      }
      const live = internals.grenades.filter((g) => g.alive);
      const g = live[live.length - 1];
      if (!g) return false;
      g.pos.set(x, y, z);
      g.vel.set(0, 0, 0);
      g.fuse = fuse;
      g.stuck = stuck;
      return true;
    },
    portalCount(): number {
      const internals = system as unknown as { portals?: THREE.Vector3[] };
      if (!Array.isArray(internals.portals)) throw new Error('rig: the portal list moved');
      return internals.portals.length;
    },
    setPortals(points: Array<[number, number, number]>): void {
      const internals = system as unknown as { portals?: THREE.Vector3[] };
      if (!Array.isArray(internals.portals)) throw new Error('rig: the portal list moved');
      internals.portals.length = 0;
      for (const [x, y, z] of points) internals.portals.push(new THREE.Vector3(x, y, z));
    },
    placePlayer(x: number, y: number, z: number): void {
      player.place(new THREE.Vector3(x, y, z));
    },
  };

  return rig;
}
