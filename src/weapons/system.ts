import * as THREE from 'three';
import { TUNING } from '../core/config';
import { clamp, damp } from '../core/math';
import type {
  AudioAPI,
  BotEntity,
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
import { SLOT_KEYS, SLOT_ORDER, WEAPONS, damageAtRange } from './data';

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
  /** The weapon that threw it, so a post-swap kill credits the grenade. */
  weapon: WeaponStats;
}

export class WeaponSystem {
  readonly loadout: Record<WeaponSlot, WeaponId>;
  private ammo = new Map<WeaponId, AmmoState>();
  private slotIndex = 0;
  private equipped: WeaponId;
  private equipT = 0;
  private cooldown = 0;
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
  private grenadeMesh: THREE.Mesh;

  onKill: ((bot: BotEntity, head: boolean, weapon: WeaponStats) => void) | null = null;
  onDamage: ((amount: number, head: boolean) => void) | null = null;
  onShake: ((amount: number) => void) | null = null;
  onFire: (() => void) | null = null;
  onShot: ((origin: THREE.Vector3, dir: THREE.Vector3, weapon: WeaponStats) => void) | null = null;
  onGrenadeExplode: ((pos: THREE.Vector3) => void) | null = null;
  onAction: ((kind: 'melee' | 'grenade') => void) | null = null;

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
    this.loadout[slot] = id;
    const w = WEAPONS[id];
    this.ammo.set(id, { ammo: w.magSize, reserve: w.reserve });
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
      // Rivals lists a 0.65 s equip cooldown on the AR; melee is intentionally
      // snappy so quick-melee combos still work.
      this.equipT = w.slot === 'melee' ? 0.22 : 0.65;
      this.adsT = 0;
      this.scoped = false;
      this.deps.viewmodel.setWeapon(w.id);
      this.deps.viewmodel.setScope(false);
      this.deps.audio.equip(w.id, this.deps.skinPitch?.(w.id));
      // Swapping onto fists/bow mid-air re-arms the double jump (see Player).
      if (w.doubleJump) this.deps.player.allowSwapJump();
    }
    this.slotIndex = SLOT_ORDER.indexOf(w.slot);
  }

  quickMelee(): void {
    const meleeId = this.loadout.melee;
    const melee = WEAPONS[meleeId];
    if (this.quickReturnT <= 0) this.quickReturnSlot = this.slotIndex;
    this.quickReturnT = 0.62;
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
    if (this.quickReturnT <= 0) this.quickReturnSlot = this.slotIndex;
    this.quickReturnT = 0.8;
    this.equipped = utilId;
    this.slotIndex = SLOT_ORDER.indexOf('utility');
    this.adsT = 0;
    this.reloading = false;
    this.burstLeft = 0;
    this.deps.viewmodel.setWeapon(utilId);
    this.deps.viewmodel.throwGrenade();
    this.deps.audio.equip(utilId, this.deps.skinPitch?.(utilId));
    this.throwGrenade(util);
  }

  update(dt: number, input: InputSnapshot, mouseAdsScale = 1): void {
    void mouseAdsScale;
    this.elapsed += dt;
    this.equipT = Math.max(0, this.equipT - dt);
    this.cooldown = Math.max(0, this.cooldown - dt);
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
    const wantAds = input.aim && w.ranged && this.equipT <= 0 && !this.reloading;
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
    } else if (input.reloadPressed) {
      this.startReload(w);
    }

    // --- firing -----------------------------------------------------------
    if (this.quickReturnT <= 0 && this.equipT <= 0) {
      if (w.slot === 'utility') {
        if (input.firePressed) {
          this.deps.viewmodel.throwGrenade();
          this.throwGrenade(w);
        }
      } else if (w.ranged) {
        const canSemi = input.firePressed;
        const canAuto = w.auto && input.fire;
        if (this.burstLeft > 0) {
          this.burstTimer -= dt;
          if (this.burstTimer <= 0) {
            this.burstLeft--;
            this.burstTimer = w.burstDelay;
            this.fireHitscan(w, input);
          }
        } else if ((canSemi || canAuto) && this.cooldown <= 0) {
          if (this.reloading) {
            /* ignore */
          } else if (this.getAmmo(w.id).ammo <= 0) {
            this.deps.audio.dryFire();
            this.startReload(w);
            this.cooldown = 0.25;
          } else {
            this.fireHitscan(w, input);
          }
        }
      } else {
        // Melee / knife.
        if (input.firePressed && this.cooldown <= 0) {
          this.deps.viewmodel.melee();
          this.deps.audio.meleeSwing(this.deps.skinPitch?.(w.id));
          this.performMelee(w);
        }
      }
    }

    // --- grenades ---------------------------------------------------------
    this.updateGrenades(dt);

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

  private fireHitscan(w: WeaponStats, _input: InputSnapshot): void {
    const state = this.getAmmo(w.id);
    state.ammo = Math.max(0, state.ammo - 1);
    this.cooldown = w.fireDelay;
    if (w.burst > 1 && this.burstLeft === 0) {
      this.burstLeft = w.burst - 1;
      this.burstTimer = w.burstDelay;
    }
    this.deps.viewmodel.fire(1);
    this.deps.audio.shot(w.id, this.deps.skinPitch?.(w.id));

    const player = this.deps.player;
    const eye = player.eye(_v1);
    const baseDir = player.aimDirection(_v2);
    const spread = this.currentSpread;
    this.onShot?.(eye, baseDir, w);

    // Muzzle position for tracers.
    const muzzle = this.deps.viewmodel.muzzle(_v3);
    const fellBack = muzzle.distanceToSquared(eye) < 0.04;
    if (fellBack) muzzle.copy(eye);

    const pellets = w.id === 'shotgun' ? w.pellets : 1;
    // Accuracy is per projectile, so a 10-pellet shotgun blast that lands
    // three pellets reads 30%, not 300%.
    this.shotsFired += pellets;
    let anyHit = false;
    let anyCrit = false;
    let killedAny = false;
    let remoteDamage = 0;
    let remoteHead = false;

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
      if (remoteHit && remoteHit.dist <= endDist && (!botHit || remoteHit.dist < botHit.dist)) {
        endDist = remoteHit.dist;
        anyHit = true;
        anyCrit = anyCrit || remoteHit.head;
        remoteHead = remoteHead || remoteHit.head;
        const base = damageAtRange(w, remoteHit.dist);
        const dmg = Math.max(1, base * (remoteHit.head ? w.critMult : 1));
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
        const base = damageAtRange(w, botHit.dist);
        const dmg = Math.max(1, base * (botHit.head ? w.critMult : 1));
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

      this.deps.effects.tracer(muzzle, _v8.copy(eye).addScaledVector(dir, endDist), 0xfff1b8, 0.016);
    }

    // Bloom grows with sustained fire and is capped per weapon.
    const bloomCfg = BLOOM[w.id];
    if (bloomCfg) this.bloom = Math.min(bloomCfg[1], this.bloom + bloomCfg[0]);
    this.sinceShot = 0;

    // Recoil + feedback. The horizontal term follows a fixed ladder, so the
    // spray pattern is learnable instead of random.
    const adsFactor = 1 - this.adsT * 0.5;
    const idx = this.recoilShot % RECOIL_PATTERN.length;
    this.recoilShot++;
    const vert = w.recoil * RECOIL_PATTERN[idx].v * (w.id === 'shotgun' ? 0.7 : 1) * adsFactor;
    const horiz = w.recoilYaw * RECOIL_PATTERN[idx].h * adsFactor;
    player.addRecoil(vert, horiz);
    this.onShake?.(w.recoil * 0.04 * adsFactor);
    this.deps.effects.muzzleFlash(muzzle, baseDir, w.pellets > 1 ? 1.5 : 1);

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
    this.onFire?.();
  }

  private performMelee(w: WeaponStats): void {
    this.cooldown = w.fireDelay;
    this.onAction?.('melee');
    const player = this.deps.player;
    const eye = player.eye(_v1);
    const dir = player.aimDirection(_v2);
    const range = (w.meleeRange ?? TUNING.meleeRange) + 0.4;

    // Pick the closest bot inside a forgiving cone.
    let best: BotEntity | null = null;
    let bestDist = Infinity;
    let bestHead = false;
    for (const bot of this.deps.bots.bots) {
      if (!bot.alive) continue;
      const toBody = _v3.set(bot.pos.x, bot.pos.y + 1.0, bot.pos.z).sub(eye);
      const dist = toBody.length();
      if (dist > range + bot.radius) continue;
      const dot = toBody.clone().normalize().dot(dir);
      if (dot < 0.55) continue;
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
      if (dist <= range + 0.5) {
        const dot = toBody.clone().normalize().dot(dir);
        if (dot >= 0.55) {
          remoteBest = true;
          remoteHead = dot > 0.92 && Math.abs(toBody.y) > 0.45;
        }
      }
    }

    if (remoteBest && remote) {
      let backstab = false;
      if (w.id === 'knife') {
        const fwdX = Math.sin(remote.faceYaw);
        const fwdZ = Math.cos(remote.faceYaw);
        const toPlayerX = this.deps.player.pos.x - remote.position.x;
        const toPlayerZ = this.deps.player.pos.z - remote.position.z;
        const len = Math.hypot(toPlayerX, toPlayerZ) || 1;
        backstab = (fwdX * toPlayerX + fwdZ * toPlayerZ) / len < -0.35;
      }
      const headCrit = remoteHead && w.id !== 'knife';
      const crit = backstab || headCrit;
      const dmg = w.damage * (backstab ? 3.75 : headCrit ? w.critMult : 1);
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
      return;
    }

    if (!best) {
      return;
    }

    // Knife backstab: hitting a bot that is facing away is a 150-damage
    // execution, matching the advertised melee tech.
    let backstab = false;
    if (w.id === 'knife') {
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
    const base = w.damage;
    const dmg = base * (backstab ? 3.75 : headCrit ? w.critMult : 1);
    this.damageDealt += dmg;
    const hitPoint = _v3.set(best.pos.x, best.pos.y + (bestHead ? 1.55 : 1.0), best.pos.z);
    this.deps.effects.blood(hitPoint, dir);
    this.deps.effects.damageNumber(hitPoint, Math.round(dmg), crit);
    const killed = this.deps.bots.damage(best, dmg, crit);
    this.hitmarkerT = 0.22;
    this.hitmarkerCrit = crit;
    this.deps.audio.meleeHit(crit, this.deps.skinPitch?.(w.id));
    this.onDamage?.(Math.round(dmg), crit);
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
    (mesh.material as THREE.Material) = (owner.material as THREE.Material).clone();
    this.deps.scene.add(mesh);

    const spawn = _v3.copy(eye).addScaledVector(dir, 0.42);
    mesh.position.copy(spawn);
    const vel = dir.clone().multiplyScalar(TUNING.grenadeThrowSpeed);
    vel.y += 2.4;
    vel.addScaledVector(player.vel, 0.45);

    this.grenades.push({
      mesh,
      vel,
      pos: spawn.clone(),
      fuse: TUNING.grenadeFuse,
      bounces: 0,
      alive: true,
      weapon: w,
    });
    this.deps.audio.meleeSwing(this.deps.skinPitch?.(w.id));
    this.onAction?.('grenade');
    this.onFire?.();
    this.cooldown = Math.max(this.cooldown, 0.6);
    this.getAmmo(w.id).ammo = Math.max(0, this.getAmmo(w.id).ammo - 1);
    if (this.getAmmo(w.id).ammo <= 0) this.startReload(w);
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
      if (g.fuse <= 0) {
        this.detonate(g);
        g.alive = false;
        this.deps.scene.remove(g.mesh);
        (g.mesh.material as THREE.Material).dispose();
      }
    }
    this.grenades = this.grenades.filter((g) => g.alive);
  }

  private detonate(g: Grenade): void {
    const pos = g.pos;
    const radius = TUNING.grenadeRadius;
    this.deps.effects.explosion(pos, radius);
    this.deps.audio.explosion(this.deps.skinPitch?.(g.weapon.id));
    this.onShake?.(0.9);
    this.onGrenadeExplode?.(pos.clone());

    for (const bot of this.deps.bots.bots) {
      if (!bot.alive) continue;
      const to = _v1.set(bot.pos.x, bot.pos.y + 1.0, bot.pos.z).sub(pos);
      const dist = to.length();
      if (dist > radius) continue;
      const falloff = 1 - clamp(dist / radius, 0, 1);
      const dmg = TUNING.grenadeDamage * (0.35 + 0.65 * falloff);
      const killed = this.deps.bots.damage(bot, dmg, false);
      this.damageDealt += dmg;
      this.deps.effects.damageNumber(_v2.set(bot.pos.x, bot.pos.y + 1.3, bot.pos.z), Math.round(dmg), false);
      this.onDamage?.(Math.round(dmg), false);
      if (killed) this.onKill?.(bot, false, g.weapon);
    }

    const remoteDmg = this.deps.remote?.explode(pos, radius, TUNING.grenadeDamage) ?? 0;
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
      // launch on top of the horizontal shove, and no self-damage.
      player.addImpulse(
        _v3.set(toPlayer.x * 8 * falloff, 15.5 * falloff, toPlayer.z * 8 * falloff),
      );
      this.onShake?.(0.6 * falloff);
    }
  }

  /** Called on respawn. */
  respawnReset(): void {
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
  }

  dispose(): void {
    this.respawnReset();
    this.deps.scene.remove(this.grenadeMesh);
    this.grenadeMesh.geometry.dispose();
    (this.grenadeMesh.material as THREE.Material).dispose();
  }
}

/** Per-shot spread growth, `[per shot, cap]` in radians. */
const BLOOM: Partial<Record<WeaponId, [number, number]>> = {
  assault: [0.0026, 0.0155],
  burst: [0.0032, 0.017],
  handgun: [0.0038, 0.019],
  energy: [0.0022, 0.015],
  revolver: [0.008, 0.02],
  sniper: [0.02, 0.02],
  shotgun: [0, 0],
};

/** Learnable spray ladder: mostly vertical, with the AR's side-to-side sway. */
const RECOIL_PATTERN = [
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

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _v5 = new THREE.Vector3();
const _v6 = new THREE.Vector3();
const _v7 = new THREE.Vector3();
const _v8 = new THREE.Vector3();
