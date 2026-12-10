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
  if (combatKind(weapon) === 'melee') return 2.5;
  return Math.min(4, Math.max(1.2, weapon.falloffStart - 0.5));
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
  };

  return rig;
}
