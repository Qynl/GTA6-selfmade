import type * as THREE from 'three';
import type { KeyBinds } from './binds';

/* ------------------------------------------------------------------------- */
/* Weapons                                                                    */
/* ------------------------------------------------------------------------- */

export type WeaponId =
  // Primaries
  | 'assault'
  | 'sniper'
  | 'shotgun'
  | 'burst'
  | 'uzi'
  | 'energyRifle'
  | 'minigun'
  | 'flamethrower'
  | 'bow'
  | 'crossbow'
  | 'paintball'
  | 'slingshot'
  | 'wildcat'
  | 'rpg'
  // Secondaries
  | 'handgun'
  | 'revolver'
  | 'energy'
  | 'exogun'
  | 'freezeRay'
  | 'flareGun'
  | 'distortion'
  | 'shorty'
  | 'permafrost'
  // Melee
  | 'fists'
  | 'knife'
  | 'katana'
  | 'battleAxe'
  | 'chainsaw'
  | 'spear'
  | 'scythe'
  | 'daggers'
  | 'maul'
  | 'gunblade'
  | 'trowel'
  // Utility
  | 'grenade'
  | 'flashbang'
  | 'molotov'
  | 'smoke'
  | 'medkit'
  | 'jumpPad'
  | 'grappler'
  | 'warper'
  | 'warpstone'
  | 'satchel'
  | 'tripmine'
  | 'riotShield'
  | 'warHorn'
  | 'spray'
  | 'grenadeLauncher';

export type WeaponSlot = 'primary' | 'secondary' | 'melee' | 'utility';

export interface WeaponStats {
  id: WeaponId;
  name: string;
  slot: WeaponSlot;
  /** ADS descriptor, filled for every weapon by normalizeWeaponData(). */
  ads?: 'none' | 'sights' | 'scope';
  /** Explicit behaviour flags, filled for every weapon by normalizeWeaponData(). */
  burn?: boolean;
  slow?: boolean;
  freeze?: boolean;
  heal?: boolean;
  throw?: boolean;
  /** Slow applied by freeze/slow gear, read by gameplay. */
  slowTime?: number;
  /** Freeze duration applied by freeze gear (Freeze Ray). */
  freezeTime?: number;
  /** Smoke cloud radius in metres (converted from the page's studs). */
  smokeRadius?: number;
  /** Smoke cloud lifetime in seconds. */
  smokeTime?: number;
  /** Subspace Tripmine blast radius in metres and armed lifetime in seconds. */
  tripRadius?: number;
  tripLife?: number;
  /** Warpstone fold delay in seconds and stone hitbox in metres (from studs). */
  warpDelay?: number;
  warpHitbox?: number;
  /** Flashbang blind duration in seconds and effect radius in metres. */
  flashTime?: number;
  flashRadius?: number;
  /** Flashbang detonation delay in seconds (page update list). */
  flashFuse?: number;
  /** Molotov burn: radius in metres, fire lifetime, damage per second and tick. */
  fireRadius?: number;
  fireTime?: number;
  fireDps?: number;
  fireTick?: number;
  /** Jump Pad lifetime in seconds (page infobox). */
  padLifetime?: number;
  /** Grappler hook range in metres (page hook_range in studs, x0.28). */
  grappleRange?: number;
  /** Grappler hook travel speed in metres/second (page hook_speed, x0.28). */
  grappleSpeed?: number;
  /** Grappler wall pull speed in metres/second (page pull_speed, x0.28). */
  grapplePull?: number;
  /** Grappler enemy pull speed in metres/second (page enemy_pull_speed, x0.28). */
  grappleEnemyPull?: number;
  /** Grappler stun applied to a hooked enemy, in seconds. */
  grappleStun?: number;
  /** Grappler cooldown after a hook that hits nothing, in seconds. */
  grappleMissCooldown?: number;
  /** Per-weapon equip time in seconds; absent uses the move-speed formula. */
  equipTime?: number;
  /** Satchel blast radius in metres (page explosion_radius 12 studs, x0.28). */
  satchelRadius?: number;
  /** Satchel critical damage when the charge is stuck to a surface. */
  satchelCritDamage?: number;
  /** Satchel charge lifetime in seconds (page 1 minute 30 seconds). */
  satchelLife?: number;
  /** Satchel knockback multiplier (Update 10: 150%). */
  satchelKnockback?: number;
  slowFactor?: number;
  /** Health restored per heal use. */
  healAmount?: number;
  /** Long heal applied over time (Medkit). */
  healLong?: number;
  healLongTime?: number;
  /** War Horn: movement multiplier granted on use (page +25% = 1.25). */
  speedBoost?: number;
  /** War Horn: seconds the speed boost lasts (page 6.00 s). */
  speedBoostTime?: number;
  keys: number;
  tier: 'Standard' | 'Prime' | 'Contraband';
  /** Close-range per-bullet (or per-pellet) body damage. */
  damage: number;
  /** Far-range body damage after falloff. */
  damageFar: number;
  falloffStart: number;
  falloffEnd: number;
  pellets: number;
  /** Headshot multiplier. Rivals uses x1.25 for the AR, x3 for the sniper. */
  critMult: number;
  /** Seconds between shots. */
  fireDelay: number;
  burst: number;
  burstDelay: number;
  magSize: number;
  reserve: number;
  reloadTime: number;
  /** Radians of hip-fire cone. */
  spread: number;
  adsSpread: number;
  /** Vertical FOV while aiming, degrees. */
  adsFov: number;
  /** Movement multiplier while equipped (1 = normal). */
  moveMult: number;
  auto: boolean;
  ranged: boolean;
  /** Vertical camera kick, degrees. */
  recoil: number;
  recoilYaw: number;
  /** Degrees/second the view returns to centre. */
  recovery: number;
  /** Fists / Bow grant a double jump in Rivals. */
  doubleJump: boolean;
  /** Sniper-style scope overlay. */
  scoped: boolean;
  meleeRange?: number;
  /** Slow round that travels through the world instead of a hitscan ray. */
  projectile?: 'arrow' | 'bolt' | 'ball' | 'rocket' | 'flare';
  /** Projectile launch speed, metres/second. */
  projectileSpeed?: number;
  /** Downward acceleration on the projectile, m/s². 0 keeps it flat. */
  projectileGravity?: number;
  /** Tracer tint and width, so each weapon reads at a glance. */
  tracerColor?: number;
  tracerWidth?: number;
  /** Muzzle-flash size multiplier. */
  muzzleScale?: number;
  /** Scythe-style upward dash while airborne (one per airtime). */
  airDash?: boolean;
  description: string;
}

/* ------------------------------------------------------------------------- */
/* World                                                                      */
/* ------------------------------------------------------------------------- */

export type MatKind =
  | 'tile'
  | 'tileDark'
  | 'trim'
  | 'metal'
  | 'glass'
  | 'gold'
  | 'accent'
  | 'pad'
  | 'red'
  | 'blue'
  | 'arena'
  | 'arenaDark'
  // Extra-map palette: solid, cheap materials that read at a distance.
  | 'grass'
  | 'asphalt'
  | 'brick'
  | 'roof'
  | 'water'
  | 'sand'
  | 'stone';

export interface BoxDef {
  /** Centre of the box in metres. */
  pos: [number, number, number];
  /** Full size (x, y, z) in metres. */
  size: [number, number, number];
  /** Euler rotation in radians (x, y, z). Use x tilt for ramps. */
  rot?: [number, number, number];
  mat?: MatKind;
  /** Defaults to true. Collision-only boxes can set false. */
  collide?: boolean;
  /** Defaults to true. Collision-only boxes can set false. */
  render?: boolean;
  /** Optional emissive strength for glowing pads. */
  glow?: number;
  /** World metres per texture repeat. Defaults to the map's base tile. */
  uv?: number;
  /** Build the rendered face from beveled ~1 m modules (Arena). */
  bevel?: boolean;
  /** Stable id for a map-owned prop (used to rebuild collision when it is destroyed). */
  tag?: string;
}

/** A climbable ladder route on a map (Docks: every building has one). */
export interface LadderDef {
  x: number;
  z: number;
  baseY: number;
  /** Top of the climb, at the roof surface. */
  topY: number;
  /** Direction from the ladder into the roof, so the player steps onto it. */
  into: [number, number];
}

/** Published out-of-bounds area: warning, then death if the player stays. */
export interface OobZone {
  min: [number, number];
  max: [number, number];
  seconds: number;
  beeps: number;
  /** When true the rectangle is the playable area, so OUTSIDE it is OOB. */
  invert?: boolean;
}

export interface MapDef {
  name: string;
  spawn: [number, number, number];
  boxes: BoxDef[];
  dummySpots: [number, number, number][];
  botSpawns: [number, number, number][];
  /** Every rendered piece belongs to this group so a map can be swapped in place. */
  group: THREE.Group;
  /** Roof ladders, when the map publishes them (Docks). */
  ladders?: LadderDef[];
  /** Out-of-bounds area with its warning timer (Docks terminal, Bridge). */
  oob?: OobZone;
}

/* ------------------------------------------------------------------------- */
/* Effects                                                                    */
/* ------------------------------------------------------------------------- */

export interface EffectsAPI {
  tracer(from: THREE.Vector3, to: THREE.Vector3, color?: number, width?: number): void;
  impact(point: THREE.Vector3, normal: THREE.Vector3, kind: 'world' | 'flesh' | 'metal' | 'glass'): void;
  blood(point: THREE.Vector3, dir: THREE.Vector3): void;
  setBloodEnabled(on: boolean): void;
  setNumbersEnabled(on: boolean): void;
  explosion(point: THREE.Vector3, radius: number): void;
  muzzleFlash(pos: THREE.Vector3, dir: THREE.Vector3, scale: number): void;
  damageNumber(point: THREE.Vector3, amount: number, crit: boolean): void;
  killBurst(point: THREE.Vector3): void;
  update(dt: number, camera: THREE.Camera): void;
  dispose(): void;
}

/* ------------------------------------------------------------------------- */
/* Audio                                                                      */
/* ------------------------------------------------------------------------- */

export interface AudioAPI {
  unlock(): void;
  setMasterVolume(v: number): void;
  setSfxVolume(v: number): void;
  setMusicVolume(v: number): void;
  shot(id: WeaponId, pitch?: number): void;
  dryFire(): void;
  reload(id: WeaponId, pitch?: number): void;
  reloadDone(id: WeaponId, pitch?: number): void;
  equip(id: WeaponId, pitch?: number): void;
  hitmarker(crit: boolean): void;
  hitmarkerKill(): void;
  footstep(speed: number): void;
  jump(): void;
  doubleJump(): void;
  land(impact: number): void;
  slide(): void;
  whizz(): void;
  explosion(pitch?: number): void;
  meleeSwing(pitch?: number): void;
  meleeHit(crit: boolean, pitch?: number): void;
  scope(on: boolean): void;
  grenadeBounce(pitch?: number): void;
  uiClick(): void;
  uiHover(): void;
  countdownTick(): void;
  damageTaken(): void;
  /** Out-of-bounds warning beep (7 across the 4 s terminal timer). */
  oobBeep(): void;
  respawn(): void;
  ambient(on: boolean): void;
}

/* ------------------------------------------------------------------------- */
/* Viewmodel                                                                  */
/* ------------------------------------------------------------------------- */

export interface ViewmodelState {
  /** Horizontal speed, used for bob amplitude. */
  speed: number;
  grounded: boolean;
  sliding: boolean;
  /** 0..1 aim-down-sights blend. */
  ads: number;
  /** 0..1 sprint blend for the lowered/canted pose. */
  sprint: number;
  /** 0..1 reload progress. */
  reload: number;
  reloading: boolean;
  /** seconds since spawn, for idle sway. */
  time: number;
  /** Vertical velocity, for jump/fall sway. */
  vy: number;
}

export interface ViewmodelAPI {
  /** Root group. The game attaches this to the camera. */
  group: THREE.Group;
  setWeapon(id: WeaponId): void;
  fire(strength?: number): void;
  melee(): void;
  throwGrenade(): void;
  update(dt: number, s: ViewmodelState): void;
  /** Muzzle position in world space. */
  muzzle(out: THREE.Vector3): THREE.Vector3;
  /** Ejected shell / smoke origin, for effects. */
  ejection(out: THREE.Vector3): THREE.Vector3;
  /** Sniper scope lens opacity target etc. */
  setScope(on: boolean): void;
  /** 0 disables idle breathing/sway on the viewmodel. */
  setSwayScale(scale: number): void;
  /** Apply the equipped cosmetic skin's palette and finish to the viewmodel. */
  setSkin(skin: import('./progression').SkinDef): void;
  /** Apply a universal wrap over the current skin (or the stock finish). */
  setWrap(wrap: import('./armory').WrapDef | undefined): void;
}

/* ------------------------------------------------------------------------- */
/* Bots / targets                                                             */
/* ------------------------------------------------------------------------- */

export interface BotHit {
  bot: BotEntity;
  point: THREE.Vector3;
  normal: THREE.Vector3;
  dist: number;
  head: boolean;
}

export interface BotEntity {
  id: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  hp: number;
  maxHp: number;
  alive: boolean;
  name: string;
  /** Approximate capsule half height (centre of body). */
  bodyCenterY: number;
  headY: number;
  radius: number;
  height: number;
  hitFlash: number;
  moving: boolean;
  /** Set while a death animation plays. */
  deadT: number;
  aggro: boolean;
  /** World yaw the body is facing, for backstabs. */
  faceYaw: number;
}

export interface RemoteHit {
  dist: number;
  point: THREE.Vector3;
  head: boolean;
}

/** A live network opponent exposed to the weapon system for local hit rays. */
export interface RemoteTargetAPI {
  position: THREE.Vector3;
  faceYaw: number;
  alive: boolean;
  raycast(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): RemoteHit | null;
  explode(center: THREE.Vector3, radius: number, maxDamage: number): number;
}

export interface BotManagerAPI {
  bots: BotEntity[];
  update(dt: number, playerPos: THREE.Vector3, playerAlive: boolean, targetHeight?: number): void;
  raycast(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): BotHit | null;
  /** Returns true when the hit killed the bot. */
  damage(bot: BotEntity, amount: number, head: boolean): boolean;
  /** Freeze Ray chill: slow the bot's movement for a short time. */
  applySlow(bot: BotEntity, seconds: number, factor: number): void;
  /** Grappler yank: drag a hooked bot toward a point at a fixed speed. */
  applyPull(bot: BotEntity, from: THREE.Vector3, speed: number, stopDist?: number): void;
  /** Grappler stun: hold the bot, stop its combat, turn it to face the hooker. */
  applyStun(bot: BotEntity, seconds: number, from: THREE.Vector3): void;
  reset(): void;
  setEnabled(on: boolean): void;
  setDifficulty(level: number): void;
  /** Called when a bot shoots; damage already applied by callback. */
  onPlayerHit: ((damage: number, from: THREE.Vector3) => void) | null;
  onBotShot: ((from: THREE.Vector3, to: THREE.Vector3) => void) | null;
  onBotKilled: ((bot: BotEntity, head: boolean) => void) | null;
  /** World collision lookup so bots stand on the arena. */
  setGroundSampler(fn: (x: number, z: number, fromY: number) => number | null): void;
  setWorldRaycast(fn: (origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number) => number | null): void;
}

/* ------------------------------------------------------------------------- */
/* HUD                                                                        */
/* ------------------------------------------------------------------------- */

export interface SlotView {
  weapon: WeaponStats;
  /** Key hint, e.g. "1". */
  key: string;
  ammoText: string;
  active: boolean;
}

export interface HudState {
  health: number;
  maxHealth: number;
  weapon: WeaponStats;
  ammo: number;
  reserve: number;
  reloading: boolean;
  reloadT: number;
  slots: SlotView[];
  elims: number;
  masteryTarget: number;
  playtime: number;
  playtimeTarget: number;
  rank: string;
  xpMult: number;
  fps: number;
  ping: number;
  region: string;
  eliminationsSession: number;
  streak: number;
  scoped: boolean;
  spread: number;
  hitmarker: number;
  hitmarkerCrit: boolean;
  killToast: string | null;
  damageNumbersEnabled: boolean;
  accuracy: number;
  dps: number;
  bestTTK: number;
  /** Seconds of match / session. */
  sessionTime: number;
  showFps: boolean;
}

/* ------------------------------------------------------------------------- */
/* Settings                                                                   */
/* ------------------------------------------------------------------------- */

export interface GameSettings {
  sensitivity: number;
  fov: number;
  adsSensitivity: number;
  invertY: boolean;
  showFps: boolean;
  cameraShake: boolean;
  viewmodelSway: boolean;
  crosshairColor: string;
  crosshairGap: number;
  crosshairThickness: number;
  crosshairDot: boolean;
  crosshairOutline: boolean;
  dynamicCrosshair: boolean;
  autoSprint: boolean;
  easySlide: boolean;
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  showDamageNumbers: boolean;
  damageFlash: boolean;
  showBlood: boolean;
  botsEnabled: boolean;
  botCount: number;
  botDifficulty: number;
  loadout: {
    primary: WeaponId;
    secondary: WeaponId;
    melee: WeaponId;
    utility: WeaponId;
  };
  quality: 'low' | 'medium' | 'high';
  showScoreboardHints: boolean;
  /** Player-chosen key for each action. */
  keybinds: KeyBinds;
}
