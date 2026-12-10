import * as THREE from 'three';
import { TUNING } from '../core/config';
import { clamp, damp } from '../core/math';
import type {
  AudioAPI,
  BotEntity,
  BotHit,
  BotManagerAPI,
  EffectsAPI,
  RemoteTargetAPI,
  SlotView,
  ViewmodelAPI,
  WeaponId,
  WeaponSlot,
  WeaponStats,
} from '../core/types';
import type { InputSnapshot } from '../core/input';
import type { Player } from '../player/player';
import type { CollisionWorld } from '../world/collision';
import { SLOT_KEYS, SLOT_ORDER, WEAPONS } from './data';
import {
  blastDamageAt,
  blastProfile,
  freezeBeamDamage,
  hitDamage,
  livePellets,
  meleeDamage,
  projectileImpactDamage,
  projectilesPerTrigger,
} from './combat';

/** A map prop that bullets can damage (Docks explosive barrels). */
export interface MapPropHit {
  dist: number;
  damage(amount: number): void;
}

export interface MapPropsAPI {
  raycast(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): MapPropHit | null;
  /** An explosion damages every prop within its radius. */
  blast(center: THREE.Vector3, radius: number, damage: number): void;
}

export interface WeaponDeps {
  camera: THREE.PerspectiveCamera;
  player: Player;
  bots: BotManagerAPI;
  effects: EffectsAPI;
  /** Only present in an online duel; absent in the training range and local duels. */
  remote?: RemoteTargetAPI;
  onRemoteHit?: (damage: number, head: boolean) => void;
  /** Resolve the equipped finish's synthesized pitch for local sound playback. */
  skinPitch?: (weapon: WeaponId) => number;
  /** Mirrors every trigger pull to the relay for the opponent's tracers. */
  onShot?: (origin: THREE.Vector3, dir: THREE.Vector3, weapon: WeaponStats) => void;
  audio: AudioAPI;
  viewmodel: ViewmodelAPI;
  world: CollisionWorld;
  scene: THREE.Scene;
  /** Active map's shootable props (only present on maps that publish them). */
  props?: MapPropsAPI;
}

export interface WeaponSnapshot {
  weapon: WeaponStats;
  ammo: number;
  reserve: number;
  reloading: boolean;
  reloadT: number;
  ads: number;
  scoped: boolean;
  spread: number;
  slots: SlotView[];
  hitmarker: number;
  hitmarkerCrit: boolean;
  shots: number;
  hits: number;
  damage: number;
  bestTTK: number;
}

interface AmmoState {
  ammo: number;
  reserve: number;
}

interface Grenade {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  pos: THREE.Vector3;
  fuse: number;
  bounces: number;
  alive: boolean;
  /** A Satchel charge that has landed and stuck to a surface. */
  stuck: boolean;
  /** The weapon that threw it, so a post-swap kill credits the grenade. */
  weapon: WeaponStats;
}

/** A Grappler hook in flight: it arrives, then pulls the wall point or enemy. */
interface GrappleHook {
  /** Elapsed time when the hook reaches its target. */
  at: number;
  point: THREE.Vector3;
  bot: BotEntity | null;
  weapon: WeaponStats;
}

/** A slow round that actually travels: arrows, bolts, paint, rockets, flares. */
interface Projectile {
  mesh: THREE.Mesh;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  weapon: WeaponStats;
  life: number;
  traveled: number;
  alive: boolean;
}

export class WeaponSystem {
  readonly loadout: Record<WeaponSlot, WeaponId>;
  private ammo = new Map<WeaponId, AmmoState>();
  private slotIndex = 0;
  private equipped: WeaponId;
  private equipT = 0;
  private cooldown = 0;
  /** Utility cooldown is separate: a 45 s horn must not lock the gun. */
  private utilityCooldown = 0;
  private readonly _propPoint = new THREE.Vector3();
  private readonly _propNormal = new THREE.Vector3();
  private reloadT = 0;
  private reloading = false;
  private adsT = 0;
  private scoped = false;
  private hitmarkerT = 0;
  private hitmarkerCrit = false;
  /** Extra cone from sustained fire; decays when you stop shooting. */
  private bloom = 0;
  private sinceShot = 99;
  /** Deterministic recoil pattern index, like the AR's ladder in Rivals. */
  private recoilShot = 0;
  private burstLeft = 0;
  private burstTimer = 0;
  private quickReturnT = 0;
  private quickReturnSlot = 0;
  private shotsFired = 0;
  private shotsHit = 0;
  private damageDealt = 0;
  private bestTTK = 0;
  private firstHitAt = new Map<number, number>();
  private elapsed = 0;
  private grenades: Grenade[] = [];
  /** Placed Jump Pads: launch zone for any player, until the page lifetime. */
  private pads: { pos: THREE.Vector3; until: number; next: number }[] = [];
  /** Grappler hooks that have not reached their target yet. */
  private grapples: GrappleHook[] = [];
  private projectiles: Projectile[] = [];
  private projectileGeo = new Map<string, THREE.BufferGeometry>();
  private projectileMats = new Map<string, THREE.MeshStandardMaterial>();
  /** Short-lived flame cones for the flamethrower stream. */
  private flames: { mesh: THREE.Mesh; vel: THREE.Vector3; life: number; max: number; grow: number }[] = [];
  private flameGeo: THREE.ConeGeometry | null = null;
  private flameMats: THREE.MeshBasicMaterial[] | null = null;
  /** Burn damage over time from the Flamethrower, keyed by bot id. */
  private burns = new Map<number, { until: number; next: number; weapon: WeaponStats }>();
  /** Warper portals: two points, the first two shots of a pair. */
  private portals: THREE.Vector3[] = [];
  /** Short-lived translucent smoke puffs from a Smoke Grenade. */
  private puffs: { mesh: THREE.Mesh; life: number; max: number; grow: number }[] = [];
  private grenadeMesh: THREE.Mesh;

  onKill: ((bot: BotEntity, head: boolean, weapon: WeaponStats) => void) | null = null;
  onDamage: ((amount: number, head: boolean) => void) | null = null;
  onShake: ((amount: number) => void) | null = null;
  onFire: (() => void) | null = null;
  onShot: ((origin: THREE.Vector3, dir: THREE.Vector3, weapon: WeaponStats) => void) | null = null;
  onGrenadeExplode: ((pos: THREE.Vector3) => void) | null = null;
  onAction: ((kind: 'melee' | 'grenade') => void) | null = null;
  /** Movement tech feedback: the slide-spin knife backstab. */
  onTech: ((kind: 'slideSpin') => void) | null = null;

  constructor(private deps: WeaponDeps, loadout: Record<WeaponSlot, WeaponId>) {
    this.loadout = { ...loadout };
    this.slotIndex = 0;
    this.equipped = this.loadout[SLOT_ORDER[0]];
    for (const slot of SLOT_ORDER) {
      const id = this.loadout[slot];
      const w = WEAPONS[id];
      this.ammo.set(id, { ammo: w.magSize, reserve: w.reserve });
    }
    // Grenade projectile mesh.
    const geo = new THREE.IcosahedronGeometry(0.09, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x39402c,
      roughness: 0.55,
      metalness: 0.3,
      emissive: 0x141a10,
    });
    this.grenadeMesh = new THREE.Mesh(geo, mat);
    this.grenadeMesh.castShadow = false;
    this.grenadeMesh.visible = false;
    deps.scene.add(this.grenadeMesh);
    deps.viewmodel.setWeapon(this.equipped);
  }

  get weapon(): WeaponStats {
    return WEAPONS[this.equipped];
  }

  get isAiming(): boolean {
    return this.adsT > 0.35 && this.weapon.ranged;
  }

  get scopeActive(): boolean {
    return this.scoped;
  }

  /** 0..1 ADS blend for FOV + sensitivity. */
  get adsAmount(): number {
    return this.adsT;
  }

  get currentSpread(): number {
    const w = this.weapon;
    if (!w.ranged) return 0;
    const base = w.spread + (w.adsSpread - w.spread) * this.adsT;
    // Hip-fire while moving (and especially while airborne) is punished, which
    // is what makes stopping to shoot and ADS-ing mid-range worthwhile.
    const p = this.deps.player;
    const movement = p.sliding
      ? 0.012
      : !p.onGround
        ? 0.021
        : clamp(p.speed / TUNING.sprintSpeed, 0, 1) * 0.0085;
    return base + this.bloom + movement * (1 - this.adsT * 0.65);
  }

  /** Point hitscan and grenade collision at the map the player is on. */
  setWorld(world: CollisionWorld): void {
    this.deps.world = world;
  }

  snapshot(): WeaponSnapshot {
    const w = this.weapon;
    const state = this.ammo.get(w.id)!;
    const slots: SlotView[] = SLOT_ORDER.map((slot, i) => {
      const slotWeapon = WEAPONS[this.loadout[slot]];
      const s = this.ammo.get(slotWeapon.id)!;
      const ammoText = !Number.isFinite(slotWeapon.magSize)
        ? '∞'
        : `${s.ammo}`;
      return {
        weapon: slotWeapon,
        key: SLOT_KEYS[i],
        ammoText,
        active: slot === w.slot && this.quickReturnT <= 0,
      };
    });
    return {
      weapon: w,
      ammo: state.ammo,
      reserve: state.reserve,
      reloading: this.reloading,
      reloadT: this.reloading ? 1 - this.reloadT / Math.max(0.001, w.reloadTime) : 0,
      ads: this.adsT,
      scoped: this.scoped,
      spread: this.currentSpread,
      slots,
      hitmarker: this.hitmarkerT,
      hitmarkerCrit: this.hitmarkerCrit,
      shots: this.shotsFired,
      hits: this.shotsHit,
      damage: this.damageDealt,
      bestTTK: this.bestTTK,
    };
  }

  resetStats(): void {
    this.shotsFired = 0;
    this.shotsHit = 0;
    this.damageDealt = 0;
    this.bestTTK = 0;
    this.firstHitAt.clear();
  }

  refillAll(): void {
    for (const slot of SLOT_ORDER) {
      const id = this.loadout[slot];
      const w = WEAPONS[id];
      this.ammo.set(id, { ammo: w.magSize, reserve: w.reserve });
    }
    this.reloading = false;
    this.reloadT = 0;
  }

  setLoadout(slot: WeaponSlot, id: WeaponId): void {
    // Re-picking the weapon you already hold must not refill its magazine; that
    // turned the pause menu into a free reload in the middle of a round.
    this.loadout[slot] = id;
    const w = WEAPONS[id];
    // Swap-back must not refill: only the first time a weapon is ever seen in
    // this life gets a full stash. respawnReset() and the War Horn refill.
    if (!this.ammo.has(id)) this.ammo.set(id, { ammo: w.magSize, reserve: w.reserve });
    this.quickReturnT = 0;
    this.slotIndex = SLOT_ORDER.indexOf(slot);
    this.equipped = id;
    this.equipT = 0;
    this.reloading = false;
    this.adsT = 0;
    this.scoped = false;
    this.burstLeft = 0;
    this.deps.viewmodel.setWeapon(id);
    this.deps.viewmodel.setScope(false);
  }

  switchTo(index: number): boolean {
    index = clamp(index, 0, SLOT_ORDER.length - 1);
    if (index === this.slotIndex && this.quickReturnT <= 0) return false;
    this.quickReturnT = 0;
    this.slotIndex = index;
    this.equip(WEAPONS[this.loadout[SLOT_ORDER[index]]]);
    return true;
  }

  private equip(w: WeaponStats): void {
    this.reloading = false;
    this.reloadT = 0;
    this.burstLeft = 0;
    this.burstTimer = 0;
    this.cooldown = Math.max(this.cooldown, 0.02);
    if (w.id !== this.equipped) {
      this.equipped = w.id;
      // Melee is intentionally snappy so quick-melee combos still work.
      // Heavier guns (lower moveMult) take longer to raise.
      this.equipT = w.equipTime ?? (w.slot === 'melee' ? 0.22 : 0.46 + (1 - w.moveMult) * 0.9);
      this.adsT = 0;
      this.scoped = false;
      this.deps.viewmodel.setWeapon(w.id);
      this.deps.viewmodel.setScope(false);
      this.deps.audio.equip(w.id, this.deps.skinPitch?.(w.id));
      // Swapping onto fists/bow mid-air re-arms the double jump (see Player).
      if (w.doubleJump) this.deps.player.allowSwapJump();
      if (w.airDash) this.deps.player.armAirDash();
    }
    this.slotIndex = SLOT_ORDER.indexOf(w.slot);
  }

  quickMelee(): void {
    // The Gunblade is a primary, but its whole point is the slash: allow the
    // quick-melee key to swing the held gunblade instead of the melee slot.
    const held = this.weapon;
    const meleeId = held.id === 'gunblade' ? held.id : this.loadout.melee;
    const melee = WEAPONS[meleeId];
    if (this.quickReturnT <= 0) this.quickReturnSlot = this.slotIndex;
    this.quickReturnT = Math.max(0.62, melee.fireDelay);
    this.equipped = meleeId;
    this.slotIndex = SLOT_ORDER.indexOf('melee');
    this.adsT = 0;
    this.reloading = false;
    this.burstLeft = 0;
    this.deps.viewmodel.setWeapon(meleeId);
    this.deps.viewmodel.melee();
    this.deps.audio.equip(meleeId, this.deps.skinPitch?.(meleeId));
    this.deps.audio.meleeSwing(this.deps.skinPitch?.(meleeId));
    if (melee.doubleJump) this.deps.player.allowSwapJump();
    this.performMelee(melee);
  }

  quickUtility(): void {
    const utilId = this.loadout.utility;
    const util = WEAPONS[utilId];
    // The quick-use key must respect the charge count too: it used to be a
    // second, free path around the finite-utility fix.
    const healOnly = utilId === 'medkit';
    if (this.getAmmo(utilId).ammo <= 0 || (healOnly && this.deps.player.health >= TUNING.maxHealth)) {
      this.deps.audio.dryFire();
      return;
    }
    if (this.quickReturnT <= 0) this.quickReturnSlot = this.slotIndex;
    // The quick-use return is an animation window, not the item cooldown.
    // Using the 45 s horn (or the 90 s medkit) cooldown here left the player
    // holding the utility and unable to shoot for the rest of the round.
    this.quickReturnT = 0.8;
    this.equipped = utilId;
    this.slotIndex = SLOT_ORDER.indexOf('utility');
    this.adsT = 0;
    this.reloading = false;
    this.burstLeft = 0;
    this.deps.viewmodel.setWeapon(utilId);
    this.deps.audio.equip(utilId, this.deps.skinPitch?.(utilId));
    this.useUtility(util);
  }

  /**
   * Spend one utility charge and run that item's effect. Shared by the normal
   * fire path and the G quick-use key so both behave the same way.
   * Returns false when the item cannot be used (empty, full health).
   */
  private useUtility(w: WeaponStats): boolean {
    const charge = this.getAmmo(w.id);
    if (charge.ammo <= 0 || this.utilityCooldown > 0) {
      this.deps.audio.dryFire();
      this.utilityCooldown = Math.max(this.utilityCooldown, 0.35);
      return false;
    }
    if (w.id === 'grappler') {
      // The Grappler fires a real hook. It travels at the page's hook speed,
      // then yanks the player to the wall or drags a hooked enemy in.
      const player = this.deps.player;
      const eye = player.eye(_v1);
      const dir = player.aimDirection(_v2);
      const range = w.grappleRange ?? 28;
      const wall = this.deps.world.raycast(eye, dir, range);
      const botHit = this.deps.bots.raycast(eye, dir, wall ? wall.dist : range);
      if (!wall && !botHit) {
        // The page gives a miss its own short cooldown. A miss spends no charge.
        this.utilityCooldown = w.grappleMissCooldown ?? 1;
        this.deps.audio.dryFire();
        return false;
      }
      const point = (botHit ? botHit.point : wall!.point).clone();
      const flight = point.distanceTo(eye) / Math.max(1, w.grappleSpeed ?? 35.84);
      this.grapples.push({ at: this.elapsed + flight, point, bot: botHit ? botHit.bot : null, weapon: w });
      this.deps.effects.tracer(eye, point, 0x67e8f9, 0.035);
      charge.ammo -= 1;
      this.utilityCooldown = w.fireDelay;
      this.deps.audio.jump();
      this.onAction?.('grenade');
      return true;
    }
    if (w.id === 'jumpPad' || w.id === 'warper') {
      // Movement gear: an instant shove toward wherever you aim. The jump pad
      // goes up, the warper is a short flat blink.
      const dir = this.deps.player.aimDirection(_v2);
      const forward = w.id === 'jumpPad' ? 6.4 : 8.0;
      const up = w.id === 'jumpPad' ? 13.2 : 4.2;
      if (w.id === 'jumpPad') {
        this.pads.push({
          pos: this.deps.player.pos.clone(),
          until: this.elapsed + (w.padLifetime ?? 90),
          next: this.elapsed + 0.8,
        });
      }
      this.deps.player.addImpulse(_v3.set(dir.x * forward, up, dir.z * forward));
      charge.ammo -= 1;
      this.utilityCooldown = w.fireDelay;
      this.deps.audio.jump();
      this.onAction?.('grenade');
      return true;
    }
    if (w.speedBoost) {
      // War Horn: the page's global run buff. The sim has no teammates, so the
      // player's whole team is the local player; enemies are never boosted.
      this.deps.player.applySpeedBoost(w.speedBoostTime ?? 6, w.speedBoost ?? 1.25);
      charge.ammo -= 1;
      this.utilityCooldown = w.fireDelay;
      this.deps.audio.reloadDone(w.id);
      this.onAction?.('grenade');
      return true;
    }
    if (w.heal) {
      // Support gear is used in place instead of thrown. The medkit heals.
      const before = this.deps.player.health;
      const amount = w.healAmount ?? 0;
      this.deps.player.heal(amount);
      if (w.healLong && w.healLongTime) {
        this.healPool += w.healLong;
        this.healPoolRate = w.healLong / w.healLongTime;
      }
      if (this.deps.player.health > before) {
        charge.ammo -= 1;
        this.utilityCooldown = w.fireDelay;
        this.deps.audio.reloadDone(w.id);
        this.onAction?.('grenade');
        return true;
      }
      this.deps.audio.dryFire();
      this.utilityCooldown = 0.4;
      return false;
    }
    if (w.freeze) {
      // RIVALS Freeze Ray is utility gear, not a bullet gun: one cold beam that
      // hits the first target in the aim line and chills it for heavy damage.
      const player = this.deps.player;
      const eye = player.eye(_v1);
      const dir = player.aimDirection(_v2);
      const wall = this.deps.world.raycast(eye, dir, 34);
      const maxDist = wall ? wall.dist : 34;
      const botHit = this.deps.bots.raycast(eye, dir, maxDist);
      const remoteHit = this.deps.remote?.raycast(eye, dir, maxDist) ?? null;
      const end = _v3.copy(eye).addScaledVector(dir, botHit ? botHit.dist : remoteHit ? remoteHit.dist : maxDist);
      this.deps.effects.tracer(eye, end, w.tracerColor ?? 0x7df9ff, 0.055);
      this.deps.effects.tracer(eye, end, 0xffffff, 0.014);
      const dmg = freezeBeamDamage(w);
      if (botHit) {
        const killed = this.deps.bots.damage(botHit.bot, dmg, false);
        if (w.slow) {
          const dur = w.freeze ? (w.freezeTime ?? 4) : (w.slowTime ?? 2);
          this.deps.bots.applySlow(botHit.bot, dur, w.slowFactor ?? 0.45);
        }
        this.damageDealt += dmg;
        this.deps.effects.damageNumber(botHit.point, Math.round(dmg), false);
        this.hitmarkerT = 0.22;
        this.hitmarkerCrit = false;
        this.deps.audio.hitmarker(false);
        this.onDamage?.(Math.round(dmg), false);
        if (killed) {
          this.deps.effects.killBurst(botHit.point);
          this.onKill?.(botHit.bot, false, w);
        }
      } else if (remoteHit) {
        this.deps.effects.damageNumber(remoteHit.point, Math.round(dmg), false);
        this.onDamage?.(Math.round(dmg), false);
        this.deps.onRemoteHit?.(dmg, false);
      }
      charge.ammo -= 1;
      // One cold beam per trigger pull, not a 12-per-second hose.
      this.cooldown = Math.max(0.4, w.fireDelay);
      this.deps.audio.shot(w.id, this.deps.skinPitch?.(w.id));
      this.onAction?.('grenade');
      return true;
    }
    if (!w.throw) {
      this.deps.audio.dryFire();
      return false;
    }
    this.deps.viewmodel.throwGrenade();
    this.throwGrenade(w);
    return true;
  }

  update(dt: number, input: InputSnapshot, mouseAdsScale = 1): void {
    void mouseAdsScale;
    this.elapsed += dt;
    this.equipT = Math.max(0, this.equipT - dt);
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.utilityCooldown = Math.max(0, this.utilityCooldown - dt);
    this.hitmarkerT = Math.max(0, this.hitmarkerT - dt);
    this.sinceShot += dt;
    // Bloom recovers quickly (Rivals rewards tapping and bursting).
    this.bloom = damp(this.bloom, 0, 9, dt);
    if (this.bloom < 0.0002) this.bloom = 0;
    if (this.sinceShot > 0.32) this.recoilShot = 0;

    // Quick melee / quick utility (F / G): a temporary weapon switch with an
    // automatic return, available even while the gun is on cooldown.
    if (input.quickMeleePressed && this.quickReturnT <= 0) this.quickMelee();
    if (input.quickUtilityPressed && this.quickReturnT <= 0) this.quickUtility();

    if (this.quickReturnT > 0) {
      this.quickReturnT -= dt;
      if (this.quickReturnT <= 0) {
        this.quickReturnT = 0;
        const w = WEAPONS[this.loadout[SLOT_ORDER[this.quickReturnSlot]]];
        this.equipped = w.id;
        this.slotIndex = this.quickReturnSlot;
        this.deps.viewmodel.setWeapon(w.id);
      }
    }

    // --- weapon switching -------------------------------------------------
    if (input.slotPressed !== null) this.switchTo(input.slotPressed);
    if (input.wheel !== 0) {
      const next = (this.slotIndex + (input.wheel > 0 ? 1 : -1) + SLOT_ORDER.length) % SLOT_ORDER.length;
      this.switchTo(next);
    }

    const w = this.weapon;

    // --- ADS --------------------------------------------------------------
    // ADS comes from the weapon data: none/sights/scope.
    const wantAds = input.aim && w.ranged && (w.ads ?? 'sights') !== 'none' && this.equipT <= 0 && !this.reloading;
    // Scoped rifles snap in faster so quick-scopes stay viable; releasing is
    // equally crisp so the movement tech comes back immediately.
    const adsSpeed = wantAds ? (w.scoped ? 14 : 11.5) : w.scoped ? 11 : 8.5;
    this.adsT = damp(this.adsT, wantAds ? 1 : 0, adsSpeed, dt);
    if (this.adsT < 0.002) this.adsT = 0;
    const wasScoped = this.scoped;
    this.scoped = w.scoped && this.adsT > 0.82;
    if (this.scoped !== wasScoped) {
      this.deps.viewmodel.setScope(this.scoped);
      this.deps.viewmodel.update(dt, this.viewstate());
      this.deps.audio.scope(this.scoped);
    }

    // --- reloading --------------------------------------------------------
    if (this.reloading) {
      this.reloadT -= dt;
      if (this.reloadT <= 0) this.finishReload(w);
    } else if (input.reloadPressed && w.slot !== 'utility') {
      this.startReload(w);
    }

    // --- firing -----------------------------------------------------------
    if (this.quickReturnT <= 0 && this.equipT <= 0) {
      if (w.slot === 'utility') {
        // Satchel ability: the right mouse button fires every placed charge.
        // The page names a manual detonation but no key, so this repo maps it
        // to the unused utility aim input.
        if (w.id === 'satchel' && input.aim && this.detonateSatchels()) {
          this.utilityCooldown = Math.max(this.utilityCooldown, 0.2);
        }
        // Utility weapons carry a finite count (grenades, flashbangs ...).
        // Without this check the throw was free forever.
        if (input.firePressed && this.utilityCooldown <= 0) this.useUtility(w);
      } else if (w.ranged) {
        const canSemi = input.firePressed;
        const canAuto = w.auto && input.fire;
        if (this.burstLeft > 0) {
          this.burstTimer -= dt;
          if (this.burstTimer <= 0) {
            // The follow-up rounds of a burst consume ammo too. Without this
            // guard an empty magazine kept firing the rest of the burst.
            if (this.reloading || this.getAmmo(w.id).ammo <= 0) {
              this.burstLeft = 0;
              this.startReload(w);
            } else {
              this.burstLeft--;
              this.burstTimer = w.burstDelay;
              // A follow-up round must not re-arm the burst: the last round set
              // burstLeft to 0, and fireHitscan would start a new burst from
              // it, turning a three-round burst into a held-trigger stream.
              this.fireHitscan(w, input, true);
            }
          }
        } else if ((canSemi || canAuto) && this.cooldown <= 0) {
          if (this.reloading) {
            /* ignore */
          } else if (this.getAmmo(w.id).ammo <= 0) {
            this.deps.audio.dryFire();
            this.startReload(w);
            this.cooldown = 0.25;
          } else if (w.id === 'warper') {
            this.firePortal(w);
          } else {
            this.fireHitscan(w, input);
          }
        }
      } else {
        // Melee / knife. Chainsaw-class weapons swing while held.
        if ((input.firePressed || (w.auto && input.fire)) && this.cooldown <= 0) {
          this.deps.viewmodel.melee();
          this.deps.audio.meleeSwing(this.deps.skinPitch?.(w.id));
          this.performMelee(w);
        }
      }
    }

    // --- grenades, travelling rounds and flames ---------------------------
    this.updateGrenades(dt);
    this.updateProjectiles(dt);
    this.updateFlames(dt);
    this.updateBurns();
    this.updateHealPool(dt);
    this.checkPortals();
    this.updatePuffs(dt);
    this.updatePads();
    this.updateGrapples();

    // --- viewmodel --------------------------------------------------------
    this.deps.viewmodel.update(dt, this.viewstate());
  }

  private viewstate() {
    const p = this.deps.player;
    return {
      speed: p.speed,
      grounded: p.onGround,
      sliding: p.sliding,
      ads: this.adsT,
      sprint: p.sprinting && p.speed > (TUNING.sprintSpeed * 0.6) ? 1 : 0,
      reload: this.reloading ? 1 - this.reloadT / Math.max(0.001, this.weapon.reloadTime) : 0,
      reloading: this.reloading,
      time: this.elapsed,
      vy: p.vel.y,
    };
  }

  private getAmmo(id: WeaponId): AmmoState {
    let a = this.ammo.get(id);
    if (!a) {
      const w = WEAPONS[id];
      a = { ammo: w.magSize, reserve: w.reserve };
      this.ammo.set(id, a);
    }
    return a;
  }

  private startReload(w: WeaponStats): void {
    if (!w.ranged || this.reloading || this.equipT > 0) return;
    const a = this.getAmmo(w.id);
    if (a.ammo >= w.magSize || a.reserve <= 0) return;
    this.reloading = true;
    this.reloadT = w.reloadTime;
    this.adsT = Math.min(this.adsT, 0.2);
    this.scoped = false;
    this.deps.viewmodel.setScope(false);
    this.deps.audio.reload(w.id, this.deps.skinPitch?.(w.id));
  }

  private finishReload(w: WeaponStats): void {
    const a = this.getAmmo(w.id);
    const need = w.magSize - a.ammo;
    const take = Math.min(need, a.reserve);
    a.ammo += take;
    a.reserve -= take;
    this.reloading = false;
    this.reloadT = 0;
    this.deps.audio.reloadDone(w.id, this.deps.skinPitch?.(w.id));
  }

  /** Warper: each trigger places a portal where you aim; two portals link. */
  private firePortal(w: WeaponStats): void {
    const eye = this.deps.player.eye(_v1);
    const dir = this.deps.player.aimDirection(_v2);
    const wall = this.deps.world.raycast(eye, dir, 30);
    const dist = wall ? Math.max(0.6, wall.dist - 0.25) : 20;
    const point = new THREE.Vector3(eye.x + dir.x * dist, eye.y + dir.y * dist, eye.z + dir.z * dist);
    if (this.portals.length >= 2) this.portals.length = 0;
    this.portals.push(point);
    this.cooldown = w.fireDelay;
    this.deps.audio.equip(w.id, this.deps.skinPitch?.(w.id));
    this.onAction?.('grenade');
  }

  /** Step through a portal and come out of the other one. */
  private checkPortals(): void {
    if (this.portals.length < 2) return;
    const p = this.deps.player.pos;
    for (let i = 0; i < 2; i++) {
      const a = this.portals[i];
      if (Math.hypot(p.x - a.x, p.z - a.z) > 0.9) continue;
      if (Math.abs(p.y + 0.9 - a.y) > 1.7) continue;
      const b = this.portals[1 - i];
      this.deps.player.place(_v3.set(b.x, Math.max(0.1, b.y + 0.1), b.z));
      this.deps.player.vel.set(0, 0, 0);
      this.portals.length = 0;
      this.deps.audio.jump();
      return;
    }
  }

  private fireHitscan(w: WeaponStats, _input: InputSnapshot, fromBurst = false): void {
    const state = this.getAmmo(w.id);
    state.ammo = Math.max(0, state.ammo - 1);
    this.cooldown = w.fireDelay;
    if (!fromBurst && w.burst > 1 && this.burstLeft === 0 && state.ammo > 0) {
      this.burstLeft = w.burst - 1;
      this.burstTimer = w.burstDelay;
    }
    // Recoil strength drives the viewmodel kick, so a sniper punches and an
    // SMG barely moves. Every gun used to kick with the same force.
    this.deps.viewmodel.fire(0.5 + Math.min(0.95, Math.max(0, w.recoil) * 0.13));
    this.deps.audio.shot(w.id, this.deps.skinPitch?.(w.id));

    const player = this.deps.player;
    const eye = player.eye(_v1);
    const baseDir = player.aimDirection(_v2);
    const spread = this.currentSpread;
    this.onShot?.(eye, baseDir, w);

    // Muzzle position for tracers.
    const muzzle = this.deps.viewmodel.muzzle(_v3);
    // A scripted fixed-dt run can fire before the viewmodel has ever been
    // posed. In that case the muzzle sits far from the camera and a travelling
    // round spawns in the wrong place, so fall back to the eye line.
    const muzzleOff = muzzle.distanceToSquared(eye);
    const fellBack = muzzleOff < 0.04 || muzzleOff > 4;
    if (fellBack) muzzle.copy(eye);

    // The flamethrower sprays a real cone of fire on every trigger tick. It
    // lands on the aim line instead of a random spread ray, so the short
    // stream always connects with a target right in front of the nozzle.
    if (w.burn) {
      // Resolve the hit before the flame visual: spawnFlame reuses the shared
      // scratch vectors, which was corrupting the aim line.
      const wall = this.deps.world.raycast(eye, baseDir, 220);
      const botHit = this.deps.bots.raycast(eye, baseDir, 220);
      const remoteHit = this.deps.remote?.raycast(eye, baseDir, 220) ?? null;
      const reach = wall ? wall.dist : 220;
      if (botHit && botHit.dist < reach) {
        const dmg = hitDamage(w, botHit.dist, false);
        this.shotsHit += 1;
        this.damageDealt += dmg;
        this.deps.effects.blood(botHit.point, baseDir);
        this.deps.effects.damageNumber(botHit.point, Math.round(dmg), false);
        this.deps.bots.damage(botHit.bot, dmg, false);
        this.applyBurn(botHit.bot, w);
        this.onDamage?.(Math.round(dmg), false);
      } else if (remoteHit && remoteHit.dist < reach) {
        const dmg = hitDamage(w, remoteHit.dist, false);
        this.deps.effects.damageNumber(remoteHit.point, Math.round(dmg), false);
        this.onDamage?.(Math.round(dmg), false);
        this.deps.onRemoteHit?.(dmg, false);
      }
      this.spawnFlame(muzzle, baseDir);
      this.shotsFired += 1;
      this.finishShot(w, baseDir, muzzle);
      return;
    }

    // Slow weapons launch a real round that travels, drops and can be dodged.
    if (w.projectile) {
      this.launchProjectile(w, muzzle, baseDir, spread);
      this.shotsFired += 1;
      this.finishShot(w, baseDir, muzzle);
      return;
    }

    const pellets = livePellets(w);
    // Accuracy is per projectile, so a 10-pellet shotgun blast that lands
    // three pellets reads 30%, not 300%.
    this.shotsFired += pellets;
    let anyHit = false;
    let anyCrit = false;
    let killedAny = false;
    let remoteDamage = 0;
    let remoteHead = false;
    this._propPoint.set(0, 0, 0);
    this._propNormal.set(0, 0, 0);

    for (let i = 0; i < pellets; i++) {
      const dir = _v4.copy(baseDir);
      if (spread > 0) {
        const r = spread * Math.sqrt(Math.random());
        const theta = Math.random() * Math.PI * 2;
        // Build an orthonormal basis around the aim direction.
        const up = Math.abs(dir.y) > 0.95 ? _v5.set(0, 0, 1) : _v5.set(0, 1, 0);
        const right = _v6.crossVectors(dir, up).normalize();
        const trueUp = _v7.crossVectors(right, dir).normalize();
        dir
          .addScaledVector(right, Math.cos(theta) * r)
          .addScaledVector(trueUp, Math.sin(theta) * r)
          .normalize();
      }

      const botHit = this.deps.bots.raycast(eye, dir, 220);
      const remoteHit = this.deps.remote?.raycast(eye, dir, 220) ?? null;
      const worldHit = this.deps.world.raycast(eye, dir, 220);
      let endDist = 160;
      if (worldHit) endDist = worldHit.dist;
      // Map props (Docks barrels) stop the round and take weapon damage.
      // The page: 50 damage explodes a barrel. This runs before the satchel so
      // whichever prop is nearest wins.
      const sat = this.satchelRay(eye, dir, endDist);
      const prop = this.deps.props?.raycast(eye, dir, endDist) ?? null;
      if (prop && prop.dist <= endDist + 0.05) {
        endDist = prop.dist;
        anyHit = true;
        this.deps.effects.impact(
          this._propPoint.copy(eye).addScaledVector(dir, prop.dist),
          this._propNormal.copy(dir).negate(),
          'metal',
        );
        prop.damage(Math.max(1, hitDamage(w, prop.dist, false)));
      } else if (sat) {
        endDist = sat.pos.distanceTo(eye);
        this.detonateSatchels(sat);
        this.hitmarkerT = 0.18;
        this.hitmarkerCrit = false;
      } else if (remoteHit && remoteHit.dist <= endDist && (!botHit || remoteHit.dist < botHit.dist)) {
        endDist = remoteHit.dist;
        anyHit = true;
        anyCrit = anyCrit || remoteHit.head;
        remoteHead = remoteHead || remoteHit.head;
        const dmg = hitDamage(w, remoteHit.dist, remoteHit.head);
        this.shotsHit += 1;
        this.damageDealt += dmg;
        remoteDamage += dmg;
        this.deps.effects.blood(remoteHit.point, dir);
        this.deps.effects.damageNumber(remoteHit.point, Math.round(dmg), remoteHit.head);
        this.onDamage?.(Math.round(dmg), remoteHit.head);
      } else if (botHit && botHit.dist <= endDist) {
        endDist = botHit.dist;
        anyHit = true;
        anyCrit = anyCrit || botHit.head;
        const dmg = hitDamage(w, botHit.dist, botHit.head);
        this.shotsHit += 1;
        this.damageDealt += dmg;
        this.deps.effects.blood(botHit.point, dir);
        this.deps.effects.damageNumber(botHit.point, Math.round(dmg), botHit.head);
        const killed = this.deps.bots.damage(botHit.bot, dmg, botHit.head);
        this.onDamage?.(Math.round(dmg), botHit.head);
        const first = this.firstHitAt.get(botHit.bot.id);
        // A fresh engagement after a lull starts a new TTK window; otherwise a
        // bot poked 15 s ago would report a 16 s kill.
        if (first === undefined || this.elapsed - first > 4) this.firstHitAt.set(botHit.bot.id, this.elapsed);
        if (killed) {
          killedAny = true;
          const started = this.firstHitAt.get(botHit.bot.id);
          if (started !== undefined) {
            const ttk = this.elapsed - started;
            if (ttk > 0.02 && ttk < 3.5 && (this.bestTTK === 0 || ttk < this.bestTTK)) this.bestTTK = ttk;
          }
          this.firstHitAt.delete(botHit.bot.id);
          this.deps.effects.killBurst(botHit.point);
          this.onKill?.(botHit.bot, botHit.head, w);
        }
      } else if (worldHit) {
        this.deps.effects.impact(worldHit.point, worldHit.normal, 'world');
      }

      // Energy weapons draw a hot beam: a wide glow with a white core. Solid
      // rounds keep their own slimmer tracer.
      if (BEAM_WEAPONS.has(w.id)) {
        this.deps.effects.tracer(muzzle, _v8.copy(eye).addScaledVector(dir, endDist), w.tracerColor ?? 0x7ae6ff, 0.06);
        this.deps.effects.tracer(muzzle, _v8.copy(eye).addScaledVector(dir, endDist), 0xffffff, 0.014);
      } else {
        this.deps.effects.tracer(
          muzzle,
          _v8.copy(eye).addScaledVector(dir, endDist),
          w.tracerColor ?? 0xfff1b8,
          w.tracerWidth ?? 0.016,
        );
      }
    }

    if (remoteDamage > 0) {
      // One aggregate hit per trigger pull; the relay applies it once so a
      // shotgun blast cannot be counted ten separate times.
      this.deps.onRemoteHit?.(remoteDamage, remoteHead);
    }

    if (anyHit) {
      this.hitmarkerT = 0.2;
      this.hitmarkerCrit = anyCrit;
      this.deps.audio.hitmarker(anyCrit);
      if (killedAny) {
        this.hitmarkerT = 0.34;
        this.deps.audio.hitmarkerKill();
      }
    }
    this.finishShot(w, baseDir, muzzle);
  }

  /**
   * Shared shot tail: bloom, per-weapon recoil ladder, shake and muzzle flash.
   * Hitscan and travelling rounds both go through here, so the feel of a gun
   * lives in one place while its projectile behaviour lives in another.
   */
  private finishShot(w: WeaponStats, dir: THREE.Vector3, muzzle: THREE.Vector3): void {
    const bloomCfg = BLOOM[w.id] ?? (w.auto && w.ranged ? ([0.0026, 0.016] as const) : undefined);
    if (bloomCfg) this.bloom = Math.min(bloomCfg[1], this.bloom + bloomCfg[0]);
    this.sinceShot = 0;

    // Recoil + feedback. The horizontal term follows a fixed ladder per family,
    // so an SMG sways, a rifle climbs and a sniper punches once.
    const adsFactor = 1 - this.adsT * 0.5;
    const pattern = recoilPattern(w);
    const idx = this.recoilShot % pattern.length;
    this.recoilShot++;
    const vert = w.recoil * pattern[idx].v * (w.id === 'shotgun' ? 0.7 : 1) * adsFactor;
    const horiz = w.recoilYaw * pattern[idx].h * adsFactor;
    this.deps.player.addRecoil(vert, horiz);
    this.onShake?.(w.recoil * 0.04 * adsFactor);
    this.deps.effects.muzzleFlash(muzzle, dir, (w.pellets > 1 ? 1.25 : 1) * (w.muzzleScale ?? 1));
    this.onFire?.();
  }

  /* ------------------------------------------------------------------ */
  /* Travelling rounds                                                   */
  /* ------------------------------------------------------------------ */

  private launchProjectile(
    w: WeaponStats,
    muzzle: THREE.Vector3,
    baseDir: THREE.Vector3,
    spread: number,
  ): void {
    const kind = w.projectile!;
    const speed = w.projectileSpeed ?? 50;
    const count = projectilesPerTrigger(w);
    for (let i = 0; i < count; i++) {
      const dir = _v4.copy(baseDir);
      if (spread > 0) {
        const r = spread * Math.sqrt(Math.random());
        const theta = Math.random() * Math.PI * 2;
        const up = Math.abs(dir.y) > 0.95 ? _v5.set(0, 0, 1) : _v5.set(0, 1, 0);
        const right = _v6.crossVectors(dir, up).normalize();
        const trueUp = _v7.crossVectors(right, dir).normalize();
        dir
          .addScaledVector(right, Math.cos(theta) * r)
          .addScaledVector(trueUp, Math.sin(theta) * r)
          .normalize();
      }
      const mesh = new THREE.Mesh(this.projectileGeometry(kind), this.projectileMaterial(kind, w));
      mesh.position.copy(muzzle);
      mesh.frustumCulled = false;
      mesh.quaternion.setFromUnitVectors(FWD, dir);
      this.deps.scene.add(mesh);
      this.projectiles.push({
        mesh,
        pos: muzzle.clone(),
        vel: dir.clone().multiplyScalar(speed),
        weapon: w,
        life: 3,
        traveled: 0,
        alive: true,
      });
    }
  }

  private projectileGeometry(kind: NonNullable<WeaponStats['projectile']>): THREE.BufferGeometry {
    const cached = this.projectileGeo.get(kind);
    if (cached) return cached;
    let geo: THREE.BufferGeometry;
    switch (kind) {
      case 'arrow':
        geo = new THREE.CylinderGeometry(0.011, 0.011, 0.62, 5);
        break;
      case 'bolt':
        geo = new THREE.CylinderGeometry(0.013, 0.013, 0.5, 5);
        break;
      case 'rocket':
        geo = new THREE.CylinderGeometry(0.07, 0.09, 0.52, 8);
        break;
      case 'ball':
        geo = new THREE.SphereGeometry(0.085, 8, 6);
        break;
      case 'flare':
        geo = new THREE.SphereGeometry(0.08, 6, 5);
        break;
      default:
        geo = new THREE.SphereGeometry(0.06, 6, 5);
    }
    // Point the long axis down +Z so one quaternion aims every round forward.
    if (kind === 'arrow' || kind === 'bolt' || kind === 'rocket') geo.rotateX(Math.PI / 2);
    this.projectileGeo.set(kind, geo);
    return geo;
  }

  private projectileMaterial(
    kind: NonNullable<WeaponStats['projectile']>,
    w: WeaponStats,
  ): THREE.MeshStandardMaterial {
    const cached = this.projectileMats.get(w.id);
    if (cached) return cached;
    const color = w.tracerColor ?? 0xfff1b8;
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: kind === 'rocket' || kind === 'flare' ? 1.7 : 0.8,
      roughness: 0.4,
      metalness: 0.2,
    });
    this.projectileMats.set(w.id, mat);
    return mat;
  }

  private updateProjectiles(dt: number): void {
    if (this.projectiles.length === 0) return;
    for (const p of this.projectiles) {
      if (!p.alive) continue;
      p.life -= dt;
      if (p.life <= 0) {
        this.killProjectile(p);
        continue;
      }
      const gravity = p.weapon.projectileGravity ?? 0;
      if (gravity) p.vel.y -= gravity * dt;
      const stepLen = p.vel.length() * dt;
      if (stepLen < 1e-5) continue;
      const dir = _v1.copy(p.vel).normalize();
      const worldHit = this.deps.world.raycast(p.pos, dir, stepLen + 0.05);
      const maxDist = worldHit ? Math.min(worldHit.dist, stepLen + 0.05) : stepLen + 0.05;
      const botHit = this.deps.bots.raycast(p.pos, dir, maxDist);
      const remoteHit = this.deps.remote?.raycast(p.pos, dir, maxDist) ?? null;
      const prop = this.deps.props?.raycast(p.pos, dir, stepLen + 0.05) ?? null;
      const hitProp = prop && (!worldHit || prop.dist <= worldHit.dist + 0.05);

      // A travelling round that reaches a barrel damages it; a rocket detonates
      // there, and the blast then deals the barrel its published damage.
      if (hitProp && prop) {
        const point = _v4.copy(p.pos).addScaledVector(dir, prop.dist);
        if (p.weapon.projectile === 'rocket') {
          this.explodeProjectile(p, point);
        } else {
          prop.damage(Math.max(1, projectileImpactDamage(p.weapon, p.traveled + prop.dist, false)));
          this.deps.effects.impact(point, _v5.copy(dir).negate(), 'metal');
        }
        this.killProjectile(p);
        continue;
      }

      const hitBot =
        botHit && (!remoteHit || botHit.dist <= remoteHit.dist) && (!worldHit || botHit.dist <= worldHit.dist);
      const hitRemote =
        !hitBot && remoteHit && (!worldHit || remoteHit.dist <= worldHit.dist);

      // A rocket is a blast: the impact point detonates instead of dealing a
      // direct bullet hit, so the splash is the damage.
      if (p.weapon.projectile === 'rocket') {
        if (hitBot && botHit) {
          this.explodeProjectile(p, botHit.point);
          this.killProjectile(p);
          continue;
        }
        if (hitRemote && remoteHit) {
          this.explodeProjectile(p, remoteHit.point);
          this.killProjectile(p);
          continue;
        }
        if (worldHit) {
          this.explodeProjectile(p, worldHit.point);
          this.killProjectile(p);
          continue;
        }
      } else if (hitBot && botHit) {
        this.projectileHitBot(p, botHit);
        this.killProjectile(p);
        continue;
      } else if (hitRemote && remoteHit) {
        this.projectileHitRemote(p, remoteHit.point, remoteHit.head);
        this.killProjectile(p);
        continue;
      } else if (worldHit) {
        this.deps.effects.impact(worldHit.point, worldHit.normal, 'world');
        this.killProjectile(p);
        continue;
      }

      p.traveled += stepLen;
      p.pos.addScaledVector(dir, stepLen);
      p.mesh.position.copy(p.pos);
      p.mesh.quaternion.setFromUnitVectors(FWD, dir);
    }
    this.projectiles = this.projectiles.filter((p) => p.alive);
  }

  private killProjectile(p: Projectile): void {
    p.alive = false;
    this.deps.scene.remove(p.mesh);
  }

  private projectileHitBot(p: Projectile, hit: BotHit): void {
    const dist = p.traveled + hit.dist;
    const dmg = projectileImpactDamage(p.weapon, dist, hit.head);
    this.shotsHit += 1;
    this.damageDealt += dmg;
    const dir = _v2.copy(p.vel).normalize();
    this.deps.effects.blood(hit.point, dir);
    this.deps.effects.damageNumber(hit.point, Math.round(dmg), hit.head);
    this.hitmarkerT = hit.head ? 0.26 : 0.2;
    this.hitmarkerCrit = hit.head;
    this.deps.audio.hitmarker(hit.head);
    this.onDamage?.(Math.round(dmg), hit.head);
    const first = this.firstHitAt.get(hit.bot.id);
    if (first === undefined || this.elapsed - first > 4) this.firstHitAt.set(hit.bot.id, this.elapsed);
    const killed = this.deps.bots.damage(hit.bot, dmg, hit.head);
    if (killed) {
      const started = this.firstHitAt.get(hit.bot.id);
      if (started !== undefined) {
        const ttk = this.elapsed - started;
        if (ttk > 0.02 && ttk < 3.5 && (this.bestTTK === 0 || ttk < this.bestTTK)) this.bestTTK = ttk;
      }
      this.firstHitAt.delete(hit.bot.id);
      this.deps.effects.killBurst(hit.point);
      this.deps.audio.hitmarkerKill();
      this.onKill?.(hit.bot, hit.head, p.weapon);
    }
  }

  private projectileHitRemote(p: Projectile, point: THREE.Vector3, head: boolean): void {
    const dist = p.traveled + (this.deps.remote ? this.deps.remote.position.distanceTo(point) : 0);
    const dmg = projectileImpactDamage(p.weapon, dist, head);
    this.shotsHit += 1;
    this.damageDealt += dmg;
    this.deps.effects.blood(point, _v2.copy(p.vel).normalize());
    this.deps.effects.damageNumber(point, Math.round(dmg), head);
    this.hitmarkerT = 0.2;
    this.hitmarkerCrit = head;
    this.deps.audio.hitmarker(head);
    this.onDamage?.(Math.round(dmg), head);
    this.deps.onRemoteHit?.(dmg, head);
  }

  /** Rocket blast: direct hit, splash around it, and self-knockback for jumps. */
  private explodeProjectile(p: Projectile, pos: THREE.Vector3): void {
    const blast = blastProfile(p.weapon);
    const radius = blast.radius;
    this.deps.effects.explosion(pos, radius);
    this.deps.audio.explosion();
    this.onShake?.(0.9);
    const center = pos.clone();
    // An external blast inside a charge's radius triggers it (page ability).
    this.triggerSatchels(center, radius);
    this.deps.props?.blast(center, radius, blast.maxDamage);
    for (const bot of this.deps.bots.bots) {
      if (!bot.alive) continue;
      const to = _v1.set(bot.pos.x, bot.pos.y + 1.0, bot.pos.z).sub(center);
      const d = to.length();
      if (d > radius) continue;
      const dmg = blastDamageAt(blast, d);
      const killed = this.deps.bots.damage(bot, dmg, false);
      this.damageDealt += dmg;
      this.deps.effects.damageNumber(_v2.set(bot.pos.x, bot.pos.y + 1.3, bot.pos.z), Math.round(dmg), false);
      this.onDamage?.(Math.round(dmg), false);
      if (killed) this.onKill?.(bot, false, p.weapon);
    }
    const remoteDmg = this.deps.remote?.explode(center, radius, blast.maxDamage) ?? 0;
    if (remoteDmg > 0) {
      this.onDamage?.(Math.round(remoteDmg), false);
      this.deps.onRemoteHit?.(remoteDmg, false);
    }
    const player = this.deps.player;
    const toPlayer = _v1.set(player.pos.x, player.pos.y + 0.9, player.pos.z).sub(center);
    const d = toPlayer.length();
    if (d < radius * 1.15) {
      const falloff = 1 - clamp(d / (radius * 1.15), 0, 1);
      toPlayer.y = 0;
      if (toPlayer.lengthSq() > 0.0001) toPlayer.normalize();
      player.addImpulse(_v3.set(toPlayer.x * 9 * falloff, 16 * falloff, toPlayer.z * 9 * falloff));
      this.onShake?.(0.6 * falloff);
    }
  }

  private performMelee(w: WeaponStats): void {
    this.cooldown = w.fireDelay;
    this.onAction?.('melee');
    const player = this.deps.player;
    const eye = player.eye(_v1);
    const dir = player.aimDirection(_v2);
    // RIVALS tech: attacking with the knife out of a slide spins you into a
    // backstab. It reaches all around you, ignores facing, and lands the full
    // 3.75x execute — the movement read the player asked for.
    const slideSpin = w.id === 'knife' && player.sliding;
    const range = ((w.meleeRange ?? TUNING.meleeRange) + 0.4) * (slideSpin ? 1.3 : 1);

    // Pick the closest bot inside a forgiving cone.
    let best: BotEntity | null = null;
    let bestDist = Infinity;
    let bestHead = false;
    for (const bot of this.deps.bots.bots) {
      if (!bot.alive) continue;
      const toBody = _v3.set(bot.pos.x, bot.pos.y + 1.0, bot.pos.z).sub(eye);
      const dist = toBody.length();
      if (dist > range + bot.radius) continue;
      const toDir = toBody.clone().normalize();
      const dot = toDir.dot(dir);
      if (dot < 0.55 && !slideSpin) continue;
      // The blade never reaches through a wall, spin or not.
      const wall = this.deps.world.raycast(eye, toDir, Math.max(0.1, dist - bot.radius - 0.05));
      if (wall) continue;
      if (dist < bestDist) {
        bestDist = dist;
        best = bot;
        bestHead = dot > 0.92 && Math.abs(toBody.y) > 0.45;
      }
    }

    // The online opponent uses the same forgiving melee cone as a bot.
    let remoteBest = false;
    let remoteHead = false;
    const remote = this.deps.remote;
    if (!best && remote?.alive) {
      const toBody = _v3
        .set(remote.position.x, remote.position.y + 1.0, remote.position.z)
        .sub(eye);
      const dist = toBody.length();
      const toDir = toBody.clone().normalize();
      const dot = toDir.dot(dir);
      if (dist <= range + 0.5 && (slideSpin || dot >= 0.55)) {
        const wall = this.deps.world.raycast(eye, toDir, Math.max(0.1, dist - 0.45));
        if (!wall) {
          remoteBest = true;
          remoteHead = dot > 0.92 && Math.abs(toBody.y) > 0.45;
        }
      }
    }

    if (remoteBest && remote) {
      let backstab = slideSpin;
      if (w.id === 'knife' && !slideSpin) {
        const fwdX = Math.sin(remote.faceYaw);
        const fwdZ = Math.cos(remote.faceYaw);
        const toPlayerX = this.deps.player.pos.x - remote.position.x;
        const toPlayerZ = this.deps.player.pos.z - remote.position.z;
        const len = Math.hypot(toPlayerX, toPlayerZ) || 1;
        backstab = (fwdX * toPlayerX + fwdZ * toPlayerZ) / len < -0.35;
      }
      const headCrit = remoteHead && w.id !== 'knife';
      const crit = backstab || headCrit;
      const dmg = meleeDamage(w, headCrit, backstab);
      const hitPoint = _v3.set(
        remote.position.x,
        remote.position.y + (remoteHead ? 1.55 : 1.0),
        remote.position.z,
      );
      this.damageDealt += dmg;
      this.deps.effects.blood(hitPoint, dir);
      this.deps.effects.damageNumber(hitPoint, Math.round(dmg), crit);
      this.hitmarkerT = 0.22;
      this.hitmarkerCrit = crit;
      this.deps.audio.meleeHit(crit, this.deps.skinPitch?.(w.id));
      this.onDamage?.(Math.round(dmg), crit);
      this.deps.onRemoteHit?.(dmg, crit);
      if (slideSpin) this.onTech?.('slideSpin');
      return;
    }

    if (!best) {
      return;
    }

    // Knife backstab: hitting a bot that is facing away is a 150-damage
    // execution, matching the advertised melee tech.
    let backstab = slideSpin;
    if (w.id === 'knife' && !slideSpin) {
      const fwdX = Math.sin(best.faceYaw);
      const fwdZ = Math.cos(best.faceYaw);
      const toPlayerX = this.deps.player.pos.x - best.pos.x;
      const toPlayerZ = this.deps.player.pos.z - best.pos.z;
      const len = Math.hypot(toPlayerX, toPlayerZ) || 1;
      backstab = (fwdX * toPlayerX + fwdZ * toPlayerZ) / len < -0.35;
    }
    // The knife only reaches 150 from behind: its generic chest "head" hit is
    // not a multiplier, otherwise a frontal jab would one-shot.
    const headCrit = bestHead && w.id !== 'knife';
    const crit = backstab || headCrit;
    const dmg = meleeDamage(w, headCrit, backstab);
    this.damageDealt += dmg;
    const hitPoint = _v3.set(best.pos.x, best.pos.y + (bestHead ? 1.55 : 1.0), best.pos.z);
    this.deps.effects.blood(hitPoint, dir);
    this.deps.effects.damageNumber(hitPoint, Math.round(dmg), crit);
    const killed = this.deps.bots.damage(best, dmg, crit);
    this.hitmarkerT = 0.22;
    this.hitmarkerCrit = crit;
    this.deps.audio.meleeHit(crit, this.deps.skinPitch?.(w.id));
    this.onDamage?.(Math.round(dmg), crit);
    if (slideSpin) this.onTech?.('slideSpin');
    if (killed) {
      this.deps.effects.killBurst(hitPoint);
      this.deps.audio.hitmarkerKill();
      this.onKill?.(best, bestHead, w);
    }
  }

  private throwGrenade(w: WeaponStats): void {
    const player = this.deps.player;
    const eye = player.eye(_v1);
    const dir = player.aimDirection(_v2);
    const owner = this.grenadeMesh;
    const mesh = owner.clone();
    mesh.visible = true;
    if (w.id === 'warpstone' && w.warpHitbox) mesh.scale.multiplyScalar(1 + w.warpHitbox * 4);
    (mesh.material as THREE.Material) = (owner.material as THREE.Material).clone();
    this.deps.scene.add(mesh);

    const spawn = _v3.copy(eye).addScaledVector(dir, 0.42);
    mesh.position.copy(spawn);
    const vel = dir.clone().multiplyScalar(TUNING.grenadeThrowSpeed);
    vel.y += 2.4;
    vel.addScaledVector(player.vel, 0.45);

    // Each throwable has its own fuse: satchels are short, the launcher lobs a
    // slow round, and the subspace mine waits until someone walks into it.
    const fuse =
      w.id === 'satchel' ? (w.satchelLife ?? 90) : w.id === 'tripmine' ? (w.tripLife ?? 60) : w.id === 'flashbang' ? (w.flashFuse ?? 1.5) : w.id === 'warpstone' ? (w.warpDelay ?? 30) : w.id === 'grenadeLauncher' ? 2.2 : TUNING.grenadeFuse;
    this.grenades.push({
      mesh,
      vel,
      pos: spawn.clone(),
      fuse,
      bounces: 0,
      alive: true,
      stuck: false,
      weapon: w,
    });
    this.deps.audio.meleeSwing(this.deps.skinPitch?.(w.id));
    this.onAction?.('grenade');
    this.onFire?.();
    this.utilityCooldown = Math.max(this.utilityCooldown, w.fireDelay);
    // Charges are spent here and refilled by respawnReset(). No reload: a
    // thrown utility refills at the spawn, exactly like RIVALS.
    const charge = this.getAmmo(w.id);
    charge.ammo = Math.max(0, charge.ammo - 1);
  }

  private updateGrenades(dt: number): void {
    for (const g of this.grenades) {
      if (!g.alive) continue;
      g.fuse -= dt;
      const steps = 2;
      for (let s = 0; s < steps; s++) {
        const h = dt / steps;
        g.vel.y -= TUNING.gravity * 0.85 * h;
        const move = _v1.copy(g.vel).multiplyScalar(h);
        const len = move.length();
        if (len > 0.0001) {
          const dir = _v2.copy(move).normalize();
          const hit = this.deps.world.raycast(g.pos, dir, len + 0.1);
          if (hit) {
            // Satchels stick to any solid surface and stop there. A stuck
            // charge is the critical one; an airborne charge is not.
            if (g.weapon.id === 'satchel' && !g.stuck) {
              g.stuck = true;
              g.pos.copy(hit.point).addScaledVector(hit.normal, 0.05);
              g.vel.set(0, 0, 0);
              g.mesh.position.copy(g.pos);
              this.deps.audio.grenadeBounce(this.deps.skinPitch?.(g.weapon.id));
              this.deps.effects.impact(hit.point, hit.normal, 'metal');
              break;
            }
            g.pos.copy(hit.point).addScaledVector(hit.normal, 0.06);
            const vn = g.vel.dot(hit.normal);
            g.vel.addScaledVector(hit.normal, -1.35 * vn).multiplyScalar(0.62);
            if (Math.abs(vn) > 1.4) {
              this.deps.audio.grenadeBounce(this.deps.skinPitch?.(g.weapon.id));
              this.deps.effects.impact(hit.point, hit.normal, 'metal');
            }
            g.bounces++;
          } else {
            g.pos.add(move);
          }
        }
      }
      g.mesh.position.copy(g.pos);
      g.mesh.rotation.x += dt * 7;
      g.mesh.rotation.z += dt * 5;
      // The subspace mine fires on proximity, not only on its long timer.
      if (g.weapon.id === 'tripmine') {
        for (const bot of this.deps.bots.bots) {
          if (!bot.alive) continue;
          if (bot.pos.distanceToSquared(g.pos) < 2.6 * 2.6) {
            g.fuse = 0;
            break;
          }
        }
        // Online opponents are not in the bot list; trip on them too.
        const remote = this.deps.remote?.position;
        if (remote && g.fuse > 0 && remote.distanceToSquared(g.pos) < 2.6 * 2.6) g.fuse = 0;
      }
      if (g.fuse <= 0) {
        if (g.weapon.id === 'satchel') {
          // A lifetime end is a normal detonation, so it chains neighbours too.
          this.detonateSatchels(g);
        } else {
          this.detonate(g);
          g.alive = false;
          this.deps.scene.remove(g.mesh);
          (g.mesh.material as THREE.Material).dispose();
        }
      }
    }
    this.grenades = this.grenades.filter((g) => g.alive);
  }

  /** Resolve Grappler hooks that have reached their target. */
  private updateGrapples(): void {
    if (this.grapples.length === 0) return;
    const due = this.grapples.filter((g) => this.elapsed >= g.at);
    this.grapples = this.grapples.filter((g) => this.elapsed < g.at);
    for (const hook of due) {
      const w = hook.weapon;
      if (hook.bot) {
        if (!hook.bot.alive) continue;
        // Drag the enemy to the player at the page's enemy pull speed, then
        // hold it for the page's stun. The pull stops short of the player.
        this.deps.bots.applyPull(hook.bot, this.deps.player.pos, w.grappleEnemyPull ?? 28, 1.4);
        this.deps.bots.applyStun(hook.bot, w.grappleStun ?? 0.8, this.deps.player.pos);
        continue;
      }
      // A rope pull is forced movement, owned by the player: it runs at the
      // page's 28 m/s and is not capped or bled off by normal movement.
      this.deps.player.beginGrapplePull(hook.point, w.grapplePull ?? 28);
      this.deps.audio.jump();
      this.onAction?.('grenade');
    }
  }

  /** Placed Jump Pads launch anyone who steps on them for their lifetime. */
  private updatePads(): void {
    if (this.pads.length === 0) return;
    for (const pad of this.pads) {
      if (this.elapsed >= pad.until) continue;
      if (this.elapsed < pad.next) continue;
      const p = this.deps.player.pos;
      const dx = p.x - pad.pos.x;
      const dz = p.z - pad.pos.z;
      if (dx * dx + dz * dz > 1.1 * 1.1) continue;
      this.deps.player.addImpulse(_v3.set(0, 13.2, 0));
      this.deps.audio.jump();
      pad.next = this.elapsed + 0.6;
      this.onAction?.('grenade');
    }
    this.pads = this.pads.filter((p) => this.elapsed < p.until);
  }

  /** Nearest live Satchel on a bullet ray, so a shot can trigger it. */
  private satchelRay(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): Grenade | null {
    let best: Grenade | null = null;
    let bestT = maxDist;
    for (const g of this.grenades) {
      if (!g.alive || g.weapon.id !== 'satchel') continue;
      const ox = g.pos.x - origin.x;
      const oy = g.pos.y - origin.y;
      const oz = g.pos.z - origin.z;
      const t = ox * dir.x + oy * dir.y + oz * dir.z;
      if (t < 0 || t > bestT) continue;
      const perp = ox * ox + oy * oy + oz * oz - t * t;
      // A charge is small; 0.18 m gives the mesh a fair hitbox (repo tuning).
      if (perp > 0.18 * 0.18) continue;
      best = g;
      bestT = t;
    }
    return best;
  }

  /** Any external blast inside a charge's radius triggers that charge. */
  private triggerSatchels(center: THREE.Vector3, radius: number): void {
    const hit = this.grenades.filter(
      (g) => g.alive && g.weapon.id === 'satchel' && g.pos.distanceTo(center) <= radius,
    );
    for (const g of hit) this.detonateSatchels(g);
  }

  /**
   * Satchel ability: blow up one seeded charge (shooting it) or every live
   * charge (manual detonation). Blasts inside the radius chain to neighbours.
   */
  private detonateSatchels(seed?: Grenade): boolean {
    const seeds = seed
      ? [seed]
      : this.grenades.filter((g) => g.alive && g.weapon.id === 'satchel');
    if (seeds.length === 0) return false;
    const queue = seeds.slice();
    const done = new Set<Grenade>();
    while (queue.length) {
      const g = queue.shift()!;
      if (!g.alive || done.has(g)) continue;
      done.add(g);
      g.alive = false;
      this.detonate(g);
      this.deps.scene.remove(g.mesh);
      (g.mesh.material as THREE.Material).dispose();
      const chain = g.weapon.satchelRadius ?? 3.36;
      for (const other of this.grenades) {
        if (other.alive && other.weapon.id === 'satchel' && other.pos.distanceTo(g.pos) <= chain) {
          queue.push(other);
        }
      }
    }
    this.grenades = this.grenades.filter((g) => g.alive);
    return true;
  }

  private detonate(g: Grenade): void {
    const pos = g.pos;
    // Each throwable has its own effect: a flashbang blinds and shakes with no
    // damage, a molotov burns a smaller patch, a grenade is the heavy default.
    const flash = g.weapon.id === 'flashbang';
    const smoke = g.weapon.id === 'smoke';
    const warp = g.weapon.id === 'warpstone';
    // One blast owner for thrown gear and rocket warheads (combat.ts). A
    // surface-bound satchel is the critical charge.
    const blast = blastProfile(g.weapon, g.stuck);
    const radius = blast.radius;
    const maxDamage = blast.maxDamage;
    // A smoke canister pops and a warpstone chimes; neither detonates.
    if (smoke) this.deps.audio.grenadeBounce(0.7);
    else if (warp) this.deps.audio.grenadeBounce(1.2);
    else this.deps.audio.explosion(this.deps.skinPitch?.(g.weapon.id));
    this.onShake?.(flash ? 1.5 : smoke ? 0.12 : 0.9);
    this.onGrenadeExplode?.(pos.clone());
    if (g.weapon.id === 'molotov') {
      // Fire patch: every bot in the page's fire radius catches the burn, and
      // the burn ticks the page's damage per second for the fire lifetime.
      const fireRadius = g.weapon.fireRadius ?? 4.48;
      for (const bot of this.deps.bots.bots) {
        if (!bot.alive) continue;
        if (bot.pos.distanceTo(pos) <= fireRadius) this.applyBurn(bot, g.weapon);
      }
    }
    if (flash) {
      // A white flash plus the shake is the flashbang's whole job. It must not
      // play a fireball explosion. Affected bots are blinded for the published
      // duration, which the repo models as a hard slow.
      this.deps.effects.muzzleFlash(pos, _v1.set(0, 1, 0), 4.5);
      const blindFor = g.weapon.flashTime ?? 3;
      const blindRadius = g.weapon.flashRadius ?? 6;
      for (const bot of this.deps.bots.bots) {
        if (!bot.alive) continue;
        if (bot.pos.distanceTo(pos) <= blindRadius) this.deps.bots.applySlow(bot, blindFor, 0.2);
      }
      return;
    }
    if (smoke) {
      // A real expanding cloud that fades; smoke never damages or shoves.
      this.spawnSmoke(pos, g.weapon.smokeTime ?? 4.2, g.weapon.smokeRadius ?? 4);
      return;
    }
    if (warp) {
      // Warpstone: no blast, just a fold in space that puts you on the stone.
      this.deps.effects.muzzleFlash(pos, _v1.set(0, 1, 0), 3.2);
      this.deps.player.place(_v1.set(pos.x, pos.y + 1.2, pos.z));
      this.onShake?.(0.35);
      return;
    }
    this.deps.effects.explosion(pos, radius);
    // An explosion also detonates barrels inside its radius (barrel page).
    this.deps.props?.blast(pos, radius, maxDamage);

    for (const bot of this.deps.bots.bots) {
      if (!bot.alive) continue;
      const to = _v1.set(bot.pos.x, bot.pos.y + 1.0, bot.pos.z).sub(pos);
      const dist = to.length();
      if (dist > radius) continue;
      const dmg = blastDamageAt(blast, dist);
      const killed = this.deps.bots.damage(bot, dmg, g.stuck);
      this.damageDealt += dmg;
      this.deps.effects.damageNumber(_v2.set(bot.pos.x, bot.pos.y + 1.3, bot.pos.z), Math.round(dmg), g.stuck);
      this.onDamage?.(Math.round(dmg), g.stuck);
      if (killed) this.onKill?.(bot, false, g.weapon);
    }

    const remoteDmg = this.deps.remote?.explode(pos, radius, maxDamage) ?? 0;
    if (remoteDmg > 0 && this.deps.remote) {
      this.deps.effects.damageNumber(
        _v2.set(this.deps.remote.position.x, this.deps.remote.position.y + 1.3, this.deps.remote.position.z),
        Math.round(remoteDmg),
        false,
      );
      this.onDamage?.(Math.round(remoteDmg), false);
      this.deps.onRemoteHit?.(remoteDmg, false);
    }

    // Self-knockback only (Rivals: your own explosives deal no self-damage).
    const player = this.deps.player;
    const toPlayer = _v1.set(player.pos.x, player.pos.y + 0.9, player.pos.z).sub(pos);
    const dist = toPlayer.length();
    if (dist < radius * 1.15) {
      const falloff = 1 - clamp(dist / (radius * 1.15), 0, 1);
      toPlayer.y = 0;
      if (toPlayer.lengthSq() > 0.0001) toPlayer.normalize();
      // Rocket/grenade jumping is a core Rivals movement tech: strong vertical
      // launch on top of the horizontal shove, and no self-damage. Update 10
      // raised the satchel's knockback to 150% of its old shove.
      const shove = g.weapon.id === 'satchel' ? (g.weapon.satchelKnockback ?? 1.5) : 1;
      player.addImpulse(
        _v3.set(toPlayer.x * 8 * falloff * shove, 15.5 * falloff * shove, toPlayer.z * 8 * falloff * shove),
      );
      this.onShake?.(0.6 * falloff);
    }
  }

  /** Burn: flamethrower 6 dps for 2 s; a molotov uses its published fire values. */
  private applyBurn(bot: BotEntity, w: WeaponStats): void {
    const life = w.fireTime ?? 2;
    const tick = w.fireTick ?? 0.5;
    const existing = this.burns.get(bot.id);
    if (existing) {
      existing.until = this.elapsed + life;
      existing.weapon = w;
      return;
    }
    this.burns.set(bot.id, { until: this.elapsed + life, next: this.elapsed + tick, weapon: w });
  }

  /** Medkit long heal: 70 health over 5.25 s, applied in real time. */
  private healPool = 0;
  private healPoolRate = 0;
  private updateHealPool(dt: number): void {
    if (this.healPool <= 0) return;
    const step = Math.min(this.healPool, this.healPoolRate * dt);
    this.healPool -= step;
    this.deps.player.heal(step);
  }

  private updateBurns(): void {
    if (this.burns.size === 0) return;
    for (const [id, b] of this.burns) {
      const bot = this.deps.bots.bots.find((x) => x.id === id);
      if (!bot || !bot.alive || this.elapsed >= b.until) {
        this.burns.delete(id);
        continue;
      }
      if (this.elapsed < b.next) continue;
      const tick = b.weapon.fireTick ?? 0.5;
      b.next += tick;
      const dmg = (b.weapon.fireDps ?? 6) * tick;
      const killed = this.deps.bots.damage(bot, dmg, false);
      this.damageDealt += dmg;
      this.deps.effects.damageNumber(_v2.set(bot.pos.x, bot.pos.y + 1.4, bot.pos.z), dmg, false);
      this.onDamage?.(dmg, false);
      if (killed) {
        this.deps.effects.killBurst(_v2);
        this.onKill?.(bot, false, b.weapon);
        this.burns.delete(id);
      }
    }
  }

  /** A cone of fire that travels, expands and fades. */
  private spawnFlame(from: THREE.Vector3, dir: THREE.Vector3): void {
    if (!this.flameGeo) {
      const geo = new THREE.ConeGeometry(0.13, 0.55, 7, 1, true);
      geo.translate(0, 0.22, 0);
      this.flameGeo = geo;
    }
    const p = this.deps.player;
    for (let i = 0; i < 2; i++) {
      const spread = 0.09;
      const d = _v1.copy(dir);
      d.x += (Math.random() - 0.5) * spread;
      d.y += (Math.random() - 0.5) * spread;
      d.z += (Math.random() - 0.5) * spread;
      d.normalize();
      if (!this.flameMats) {
        this.flameMats = [0xff6a1a, 0xffc247].map(
          (color) =>
            new THREE.MeshBasicMaterial({
              color,
              transparent: true,
              opacity: 0.55,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              side: THREE.DoubleSide,
            }),
        );
      }
      const mesh = new THREE.Mesh(this.flameGeo, this.flameMats[i]);
      mesh.position.copy(from);
      mesh.quaternion.setFromUnitVectors(UP, d);
      mesh.scale.setScalar(0.7);
      this.deps.scene.add(mesh);
      this.flames.push({
        mesh,
        vel: d.clone().multiplyScalar(9 + Math.random() * 3).addScaledVector(p.vel, 0.35),
        life: 0.26 + Math.random() * 0.1,
        max: 0.34,
        grow: 1.6 + Math.random() * 0.6,
      });
    }
  }

  private updateFlames(dt: number): void {
    if (this.flames.length === 0) return;
    for (const f of this.flames) {
      f.life -= dt;
      const t = 1 - Math.max(0, f.life) / f.max;
      f.mesh.position.addScaledVector(f.vel, dt);
      f.mesh.scale.setScalar(0.7 + t * f.grow);
      f.vel.y += 2.2 * dt;
    }
    this.flames = this.flames.filter((f) => {
      if (f.life > 0) return true;
      this.deps.scene.remove(f.mesh);
      return false;
    });
  }

  /** Expanding, fading smoke cloud built from a few translucent shells. */
  private spawnSmoke(pos: THREE.Vector3, lifeSeconds: number, radius: number): void {
    for (let i = 0; i < 5; i++) {
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1, 1),
        new THREE.MeshBasicMaterial({ color: 0xb9c2cc, transparent: true, opacity: 0.5, depthWrite: false }),
      );
      const a = (i / 5) * Math.PI * 2;
      mesh.position.set(pos.x + Math.cos(a) * 0.5, pos.y + 0.45 + (i % 2) * 0.45, pos.z + Math.sin(a) * 0.5);
      mesh.scale.setScalar(0.4);
      this.deps.scene.add(mesh);
      this.puffs.push({ mesh, life: lifeSeconds, max: lifeSeconds, grow: radius * 0.55 + i * 0.12 });
    }
  }

  private updatePuffs(dt: number): void {
    if (this.puffs.length === 0) return;
    for (const p of this.puffs) {
      p.life -= dt;
      const t = 1 - Math.max(0, p.life) / p.max;
      p.mesh.scale.setScalar(0.4 + t * p.grow * 2.2);
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - t);
    }
    this.puffs = this.puffs.filter((p) => {
      if (p.life > 0) return true;
      this.deps.scene.remove(p.mesh);
      p.mesh.geometry.dispose();
      (p.mesh.material as THREE.Material).dispose();
      return false;
    });
  }

  private clearPuffs(): void {
    for (const p of this.puffs) {
      this.deps.scene.remove(p.mesh);
      p.mesh.geometry.dispose();
      (p.mesh.material as THREE.Material).dispose();
    }
    this.puffs.length = 0;
  }

  /** Called on respawn. */
  respawnReset(): void {
    this.clearPuffs();
    this.refillAll();
    this.reloading = false;
    this.adsT = 0;
    this.scoped = false;
    this.deps.viewmodel.setScope(false);
    this.equipped = WEAPONS[this.loadout[SLOT_ORDER[0]]].id;
    this.slotIndex = 0;
    this.quickReturnT = 0;
    this.deps.viewmodel.setWeapon(this.equipped);
    for (const g of this.grenades) {
      this.deps.scene.remove(g.mesh);
      (g.mesh.material as THREE.Material).dispose();
    }
    this.grenades.length = 0;
    for (const p of this.projectiles) this.killProjectile(p);
    this.projectiles.length = 0;
    for (const f of this.flames) this.deps.scene.remove(f.mesh);
    this.flames.length = 0;
    this.burns.clear();
  }

  dispose(): void {
    this.respawnReset();
    this.deps.scene.remove(this.grenadeMesh);
    this.grenadeMesh.geometry.dispose();
    (this.grenadeMesh.material as THREE.Material).dispose();
  }
}

/** Per-shot spread growth, `[per shot, cap]` in radians. */
/** Weapons that draw a beam instead of a bullet tracer. */
const BEAM_WEAPONS = new Set<WeaponId>([
  'energy',
  'energyRifle',
  'exogun',
  'freezeRay',
  'permafrost',
  'distortion',
]);

const UP = new THREE.Vector3(0, 1, 0);

const BLOOM: Partial<Record<WeaponId, [number, number]>> = {
  assault: [0.0026, 0.0155],
  burst: [0.0032, 0.017],
  handgun: [0.0038, 0.019],
  energy: [0.0022, 0.015],
  revolver: [0.008, 0.02],
  sniper: [0.02, 0.02],
  shotgun: [0, 0],
};

interface RecoilStep {
  v: number;
  h: number;
}

/** Rifle ladder: a steady climb with the AR's side-to-side sway. */
const RIFLE_PATTERN: RecoilStep[] = [
  { v: 1, h: 0 },
  { v: 1.02, h: 0.55 },
  { v: 1.05, h: -0.35 },
  { v: 1.08, h: 0.8 },
  { v: 1.1, h: -0.65 },
  { v: 1.12, h: 0.35 },
  { v: 1.15, h: -0.9 },
  { v: 1.18, h: 0.5 },
  { v: 1.2, h: -0.25 },
  { v: 1.22, h: 0.7 },
];

/** SMG: fast side-to-side chatter, less climb than a rifle. */
const SMG_PATTERN: RecoilStep[] = [
  { v: 1, h: 0 },
  { v: 1.06, h: 0.9 },
  { v: 1.1, h: -0.8 },
  { v: 1.14, h: 1.1 },
  { v: 1.18, h: -1.1 },
  { v: 1.22, h: 0.7 },
  { v: 1.26, h: -0.6 },
  { v: 1.3, h: 0.9 },
];

/** Burst: three tight rounds, almost straight up. */
const BURST_PATTERN: RecoilStep[] = [
  { v: 1, h: 0 },
  { v: 1.06, h: 0.3 },
  { v: 1.12, h: -0.3 },
];

/** Minigun: a wide, low, rattling hose of fire. */
const MINIGUN_PATTERN: RecoilStep[] = [
  { v: 1, h: 0.35 },
  { v: 1.04, h: -0.4 },
  { v: 1.08, h: 0.5 },
  { v: 1.12, h: -0.5 },
];

/** Single-shot weapons: one clean punch. */
const SINGLE_PATTERN: RecoilStep[] = [{ v: 1, h: 0 }];

/** Every family kicks in its own shape instead of sharing one ladder. */
function recoilPattern(w: WeaponStats): RecoilStep[] {
  switch (w.id) {
    case 'uzi':
    case 'wildcat':
      return SMG_PATTERN;
    case 'minigun':
      return MINIGUN_PATTERN;
    case 'burst':
    case 'distortion':
      return BURST_PATTERN;
    case 'assault':
    case 'energyRifle':
    case 'permafrost':
      return RIFLE_PATTERN;
    case 'shotgun':
    case 'sniper':
    case 'revolver':
    case 'handgun':
    case 'bow':
    case 'crossbow':
    case 'rpg':
    case 'slingshot':
    case 'paintball':
    case 'flamethrower':
    case 'energy':
    case 'exogun':
    case 'freezeRay':
    case 'flareGun':
    case 'shorty':
      return SINGLE_PATTERN;
    default:
      return w.auto ? RIFLE_PATTERN : SINGLE_PATTERN;
  }
}

const FWD = new THREE.Vector3(0, 0, 1);

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _v5 = new THREE.Vector3();
const _v6 = new THREE.Vector3();
const _v7 = new THREE.Vector3();
const _v8 = new THREE.Vector3();
