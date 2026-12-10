import type { WeaponId, WeaponSlot, WeaponStats } from '../core/types';

/**
 * RIVALS weapon stats, taken from the community wiki (November 2026 sync) and
 * patch notes. Damage is per bullet; "→" falloff numbers are expressed as
 * damage/damageFar. Cooldowns are the wiki's fire cooldowns.
 */
const W = (w: WeaponStats): WeaponStats => w;

type CoreWeaponId = 'assault' | 'sniper' | 'shotgun' | 'burst' | 'handgun' | 'revolver' | 'energy' | 'fists' | 'knife' | 'grenade';

const CORE_WEAPONS: Record<CoreWeaponId, WeaponStats> = {
  assault: W({
    id: 'assault',
    name: 'Assault Rifle',
    slot: 'primary',
    keys: 0,
    tier: 'Standard',
    damage: 12,
    damageFar: 6,
    falloffStart: 14,
    falloffEnd: 42,
    pellets: 1,
    critMult: 1.25,
    fireDelay: 0.1,
    burst: 1,
    burstDelay: 0,
    magSize: 20,
    reserve: 100,
    reloadTime: 1.56,
    spread: 0.01745,
    adsSpread: 0.0032,
    adsFov: 70,
    moveMult: 0.9,
    auto: true,
    ranged: true,
    recoil: 0.62,
    recoilYaw: 0.22,
    recovery: 9.5,
    doubleJump: false,
    scoped: false,
    tracerColor: 0xffd98a,
    tracerWidth: 0.016,
    muzzleScale: 1,
    description: 'Balanced at all ranges. The workhorse of every loadout.',
  }),
  sniper: W({
    id: 'sniper',
    name: 'Sniper',
    slot: 'primary',
    keys: 75,
    tier: 'Standard',
    damage: 50,
    damageFar: 50,
    falloffStart: 400,
    falloffEnd: 400,
    pellets: 1,
    critMult: 3,
    fireDelay: 1.5,
    burst: 1,
    burstDelay: 0,
    magSize: 4,
    reserve: 12,
    reloadTime: 1.8,
    spread: 0.09,
    adsSpread: 0.0006,
    adsFov: 16,
    moveMult: 0.8,
    auto: false,
    ranged: true,
    recoil: 5.4,
    recoilYaw: 0.5,
    recovery: 5.5,
    doubleJump: false,
    scoped: true,
    tracerColor: 0xeaf4ff,
    tracerWidth: 0.032,
    muzzleScale: 1.9,
    description: 'Devastating long-range rifle. A critical hit eliminates instantly.',
  }),
  shotgun: W({
    id: 'shotgun',
    name: 'Shotgun',
    slot: 'primary',
    keys: 20,
    tier: 'Standard',
    damage: 8,
    damageFar: 4.5,
    falloffStart: 2.8,
    falloffEnd: 11.2,
    pellets: 10,
    critMult: 1.5,
    fireDelay: 0.7,
    burst: 1,
    burstDelay: 0,
    magSize: 7,
    reserve: 35,
    reloadTime: 2.6,
    spread: 0.075,
    adsSpread: 0.06,
    adsFov: 78,
    moveMult: 1,
    auto: false,
    ranged: true,
    recoil: 3.6,
    recoilYaw: 0.9,
    recovery: 6.5,
    doubleJump: false,
    scoped: false,
    tracerColor: 0xffb060,
    tracerWidth: 0.022,
    muzzleScale: 1.45,
    description: 'Ten pellets. Deadly up close, useless across the arena.',
  }),
  burst: W({
    id: 'burst',
    name: 'Burst Rifle',
    slot: 'primary',
    keys: 25,
    tier: 'Standard',
    damage: 20,
    damageFar: 10,
    falloffStart: 16.8,
    falloffEnd: 42,
    pellets: 1,
    critMult: 1.25,
    fireDelay: 0.6,
    burst: 3,
    burstDelay: 0.07,
    magSize: 12,
    reserve: 60,
    reloadTime: 1.6,
    spread: 0.006,
    adsSpread: 0.0016,
    adsFov: 66,
    moveMult: 0.9,
    auto: false,
    ranged: true,
    recoil: 1.5,
    recoilYaw: 0.4,
    recovery: 8,
    doubleJump: false,
    scoped: false,
    tracerColor: 0xffcf7a,
    tracerWidth: 0.014,
    muzzleScale: 0.95,
    description: 'Three-round bursts built for hit-and-run duels.',
  }),
  handgun: W({
    id: 'handgun',
    name: 'Handgun',
    slot: 'secondary',
    keys: 0,
    tier: 'Standard',
    damage: 12,
    damageFar: 6,
    falloffStart: 14,
    falloffEnd: 28,
    pellets: 1,
    critMult: 1.25,
    fireDelay: 0.13,
    burst: 1,
    burstDelay: 0,
    magSize: 13,
    reserve: 91,
    reloadTime: 1.06,
    spread: 0.014,
    adsSpread: 0.004,
    adsFov: 74,
    moveMult: 1,
    auto: false,
    ranged: true,
    recoil: 0.75,
    recoilYaw: 0.3,
    recovery: 10,
    doubleJump: false,
    scoped: false,
    tracerColor: 0xffd9a0,
    tracerWidth: 0.012,
    muzzleScale: 0.9,
    description: 'Free backup pistol. Fast reload, respectable chip damage.',
  }),
  revolver: W({
    id: 'revolver',
    name: 'Revolver',
    slot: 'secondary',
    keys: 25,
    tier: 'Standard',
    damage: 30,
    damageFar: 8,
    falloffStart: 21,
    falloffEnd: 42,
    pellets: 1,
    critMult: 1.33,
    fireDelay: 0.4,
    burst: 1,
    burstDelay: 0,
    magSize: 6,
    reserve: 36,
    reloadTime: 1.8,
    spread: 0.006,
    adsSpread: 0.0018,
    adsFov: 80,
    moveMult: 0.95,
    auto: false,
    ranged: true,
    recoil: 2.2,
    recoilYaw: 0.5,
    recovery: 7,
    doubleJump: false,
    scoped: false,
    tracerColor: 0xffc278,
    tracerWidth: 0.02,
    muzzleScale: 1.2,
    description: 'Six accurate, heavy-hitting shots.',
  }),
  energy: W({
    id: 'energy',
    name: 'Energy Pistols',
    slot: 'secondary',
    keys: 40,
    tier: 'Prime',
    damage: 2.1,
    damageFar: 2.1,
    falloffStart: 16,
    falloffEnd: 52,
    pellets: 1,
    critMult: 1.25,
    fireDelay: 0.03,
    burst: 1,
    burstDelay: 0,
    magSize: Infinity,
    reserve: Infinity,
    reloadTime: 0,
    spread: 0.011,
    adsSpread: 0.003,
    adsFov: 74,
    moveMult: 1,
    auto: true,
    ranged: true,
    recoil: 0.5,
    recoilYaw: 0.28,
    recovery: 10.5,
    doubleJump: false,
    scoped: false,
    tracerColor: 0x7ae6ff,
    tracerWidth: 0.015,
    muzzleScale: 1.05,
    description: 'Twin particle pistols. Fast, accurate chip damage.',
  }),
  fists: W({
    id: 'fists',
    name: 'Fists',
    slot: 'melee',
    keys: 0,
    tier: 'Standard',
    damage: 30,
    damageFar: 30,
    falloffStart: 4,
    falloffEnd: 4,
    pellets: 1,
    critMult: 1.5,
    fireDelay: 0.35,
    burst: 1,
    burstDelay: 0,
    magSize: Infinity,
    reserve: Infinity,
    reloadTime: 0,
    spread: 0,
    adsSpread: 0,
    adsFov: 100,
    moveMult: 1.05,
    auto: false,
    ranged: false,
    recoil: 0,
    recoilYaw: 0,
    recovery: 12,
    doubleJump: true,
    scoped: false,
    meleeRange: 3.2,
    description: 'Free melee with a double jump. Pure movement tech.',
  }),
  knife: W({
    id: 'knife',
    name: 'Knife',
    slot: 'melee',
    keys: 20,
    tier: 'Standard',
    damage: 40,
    damageFar: 40,
    falloffStart: 4,
    falloffEnd: 4,
    pellets: 1,
    // Backstabs are a dedicated 3.75x execute in performMelee; a frontal head
    // jab must not also one-shot.
    critMult: 1,
    fireDelay: 0.6,
    burst: 1,
    burstDelay: 0,
    magSize: Infinity,
    reserve: Infinity,
    reloadTime: 0,
    spread: 0,
    adsSpread: 0,
    adsFov: 100,
    moveMult: 1.1,
    auto: false,
    ranged: false,
    recoil: 0,
    recoilYaw: 0,
    recovery: 12,
    doubleJump: false,
    scoped: false,
    meleeRange: 3.4,
    description: 'Fastest movement bonus in the game. Backstabs hit for 150.',
  }),
  grenade: W({
    id: 'grenade',
    name: 'Grenade',
    slot: 'utility',
    keys: 0,
    tier: 'Standard',
    damage: 75,
    damageFar: 25,
    falloffStart: 1.5,
    falloffEnd: 6.2,
    pellets: 1,
    critMult: 1,
    fireDelay: 30,
    burst: 1,
    burstDelay: 0,
    // Two charges per life. They refill at the spawn; there is no reload, so
    // the grenade is never a free infinite throw.
    magSize: 2,
    reserve: 0,
    reloadTime: 2.2,
    spread: 0,
    adsSpread: 0,
    adsFov: 100,
    moveMult: 1,
    auto: false,
    ranged: false,
    recoil: 0,
    recoilYaw: 0,
    recovery: 12,
    doubleJump: false,
    scoped: false,
    description: 'Cooked throwable. Self-knockback lets you grenade-jump.',
  }),
};

/* -------------------------------------------------------------------------- */
/* Expanded RIVALS roster                                                      */
/* -------------------------------------------------------------------------- */

const rangedDefaults: Omit<WeaponStats, 'id' | 'name' | 'slot'> = {
  keys: 0,
  tier: 'Standard',
  damage: 10,
  damageFar: 4,
  falloffStart: 14,
  falloffEnd: 50,
  pellets: 1,
  critMult: 1.25,
  fireDelay: 0.12,
  burst: 1,
  burstDelay: 0,
  magSize: 20,
  reserve: 100,
  reloadTime: 1.6,
  spread: 0.02,
  adsSpread: 0.004,
  adsFov: 70,
  moveMult: 1,
  auto: false,
  ranged: true,
  recoil: 0.6,
  recoilYaw: 0.3,
  recovery: 9.5,
  doubleJump: false,
  scoped: false,
  description: '',
};

const ranged = (w: Partial<WeaponStats> & Pick<WeaponStats, 'id' | 'name' | 'slot'>): WeaponStats => ({
  ...rangedDefaults,
  ...w,
});

const melee = (w: Partial<WeaponStats> & Pick<WeaponStats, 'id' | 'name' | 'slot'>): WeaponStats => ({
  ...rangedDefaults,
  ranged: false,
  auto: false,
  magSize: Infinity,
  reserve: Infinity,
  reloadTime: 0,
  spread: 0,
  adsSpread: 0,
  adsFov: 100,
  pellets: 1,
  falloffStart: 4,
  falloffEnd: 4,
  fireDelay: 0.6,
  critMult: 1,
  recovery: 12,
  recoil: 0,
  recoilYaw: 0,
  ...w,
});

/** Throwables and support gear are charge-based; no reload, no reserve. */
const utility = (w: Partial<WeaponStats> & Pick<WeaponStats, 'id' | 'name' | 'slot'>): WeaponStats => ({
  ...rangedDefaults,
  ranged: false,
  auto: false,
  magSize: 2,
  reserve: 0,
  reloadTime: 0,
  spread: 0,
  adsSpread: 0,
  adsFov: 100,
  fireDelay: 0.9,
  critMult: 1,
  moveMult: 1,
  recoil: 0,
  recovery: 12,
  ...w,
});

export const WEAPONS: Record<WeaponId, WeaponStats> = {
  ...CORE_WEAPONS,

  /* ---- primaries ------------------------------------------------------- */
  uzi: ranged({
    id: 'uzi', name: 'Uzi', slot: 'secondary', keys: 20, tier: 'Standard',
    damage: 8, damageFar: 2, falloffStart: 14, falloffEnd: 28,
    critMult: 1.25, fireDelay: 0.07, auto: true,
    magSize: 27, reserve: 108, reloadTime: 1.5,
    spread: 0.032, adsSpread: 0.006, adsFov: 72, moveMult: 0.98,
    recoil: 0.34, recoilYaw: 0.3, recovery: 11,
    tracerColor: 0xffd27a, tracerWidth: 0.011, muzzleScale: 0.8,
    description: 'Stubby SMG. It empties the mag before the duel upgrades.',
  }),
  energyRifle: ranged({
    id: 'energyRifle', name: 'Energy Rifle', slot: 'primary', keys: 55, tier: 'Prime',
    damage: 20, damageFar: 20, falloffStart: 18, falloffEnd: 54,
    critMult: 3, fireDelay: 0.3, auto: true,
    magSize: Infinity, reserve: Infinity, reloadTime: 0,
    spread: 0.012, adsSpread: 0.003, adsFov: 66, moveMult: 0.9,
    recoil: 0.5, recoilYaw: 0.22, recovery: 10,
    tracerColor: 0x8fe8ff, tracerWidth: 0.021, muzzleScale: 1.1,
    description: 'Coil-driven rifle with a flat, learnable recoil ladder.',
  }),
  minigun: ranged({
    id: 'minigun', name: 'Minigun', slot: 'primary', keys: 90, tier: 'Prime',
    damage: 8, damageFar: 5, falloffStart: 14, falloffEnd: 42,
    critMult: 1.25, fireDelay: 0.05, auto: true,
    magSize: 300, reserve: 0, reloadTime: 0,
    spread: 0.05, adsSpread: 0.02, adsFov: 74, moveMult: 0.68,
    recoil: 0.26, recoilYaw: 0.4, recovery: 8,
    tracerColor: 0xffd166, tracerWidth: 0.02, muzzleScale: 1.25,
    description: 'Three spinning barrels. Slow feet, endless pressure.',
  }),
  flamethrower: ranged({
    id: 'flamethrower', name: 'Flamethrower', slot: 'primary', keys: 70, tier: 'Prime',
    damage: 16, damageFar: 8, falloffStart: 3, falloffEnd: 10,
    critMult: 1, fireDelay: 0.09, auto: true, pellets: 3,
    magSize: 100, reserve: Infinity, reloadTime: 0,
    spread: 0.13, adsSpread: 0.1, adsFov: 88, moveMult: 0.94,
    recoil: 0.08, recoilYaw: 0.2, recovery: 12,
    tracerColor: 0xff8a3c, tracerWidth: 0.07, muzzleScale: 1.3,
    description: 'Short-range fire cone. Nothing survives the corner.',
  }),
  bow: ranged({
    id: 'bow', name: 'Bow', slot: 'primary', keys: 35, tier: 'Standard',
    damage: 60, damageFar: 45, falloffStart: 30, falloffEnd: 70,
    critMult: 2, fireDelay: 1.05,
    magSize: 1, reserve: 12, reloadTime: 0.9,
    spread: 0.01, adsSpread: 0.001, adsFov: 60, moveMult: 1,
    doubleJump: true, recoil: 1.4, recovery: 8,
    projectile: 'arrow', projectileSpeed: 58, tracerColor: 0xb6ff9a, tracerWidth: 0.018,
    description: 'Silent and lethal. Carries a double jump, so take high ground.',
  }),
  paintball: ranged({
    id: 'paintball', name: 'Paintball Gun', slot: 'primary', keys: 30, tier: 'Prime',
    damage: 22, damageFar: 22, falloffStart: 8, falloffEnd: 26,
    critMult: 1, fireDelay: 0.15, auto: true, pellets: 1,
    magSize: 16, reserve: 48, reloadTime: 2.4,
    spread: 0.05, adsSpread: 0.016, adsFov: 80, moveMult: 1,
    recoil: 0.18, recoilYaw: 0.35, recovery: 11,
    projectile: 'ball', projectileSpeed: 42, projectileGravity: 12,
    tracerColor: 0xff7ab6, tracerWidth: 0.016, muzzleScale: 0.9,
    description: 'A storm of low-damage paint. Great for tagging, bad for duels.',
  }),
  crossbow: ranged({
    id: 'crossbow', name: 'Crossbow', slot: 'primary', keys: 35, tier: 'Standard',
    damage: 37.5, damageFar: 37.5, falloffStart: 28, falloffEnd: 60,
    critMult: 2, fireDelay: 1,
    magSize: 1, reserve: 20, reloadTime: 1.15,
    spread: 0.008, adsSpread: 0.0008, adsFov: 46, moveMult: 0.95,
    recoil: 1.2, recovery: 8,
    projectile: 'bolt', projectileSpeed: 82, tracerColor: 0xd8b4ff, tracerWidth: 0.018,
    description: 'One bolt, one line. Punishes anyone standing still.',
  }),

  /* ---- secondaries ----------------------------------------------------- */
  exogun: ranged({
    id: 'exogun', name: 'Exogun', slot: 'secondary', keys: 50, tier: 'Prime',
    damage: 10, damageFar: 2, falloffStart: 16.8, falloffEnd: 78.4,
    critMult: 2, fireDelay: 0.28,
    magSize: 6, reserve: 28, reloadTime: 0.65,
    spread: 0.008, adsSpread: 0.002, adsFov: 66, moveMult: 0.94,
    recoil: 1.1, recovery: 8.5,
    tracerColor: 0x9be0ff, tracerWidth: 0.024, muzzleScale: 1.2,
    description: 'Heavy plasma sidearm. Two clean shots close most duels.',
  }),
  freezeRay: ranged({
    id: 'freezeRay', name: 'Freeze Ray', slot: 'utility', keys: 45, tier: 'Standard',
    damage: 0, damageFar: 0, falloffStart: 12, falloffEnd: 40,
    critMult: 1.2, fireDelay: 0.5, auto: true,
    magSize: 1, reserve: 0, reloadTime: 0,
    spread: 0.02, adsSpread: 0.005, adsFov: 74, moveMult: 1,
    recoil: 0.2, recovery: 11.5,
    tracerColor: 0xa8e8ff, tracerWidth: 0.014, muzzleScale: 0.9,
    description: 'A stream of cold chips. Best when the target is already hurt.',
  }),
  flareGun: ranged({
    id: 'flareGun', name: 'Flare Gun', slot: 'secondary', keys: 30, tier: 'Standard',
    // The wiki does not publish Flare Gun damage; older tables list 45, and
    // the 1/2 ammo pool only makes sense if three flares can kill.
    damage: 45, damageFar: 45, falloffStart: 12, falloffEnd: 34,
    critMult: 1, fireDelay: 0.25,
    magSize: 1, reserve: 2, reloadTime: 0.77,
    spread: 0.03, adsSpread: 0.01, adsFov: 76, moveMult: 1,
    recoil: 1.6, recovery: 8,
    projectile: 'flare', projectileSpeed: 38, projectileGravity: 12,
    tracerColor: 0xff7a3c, tracerWidth: 0.05, muzzleScale: 1.15,
    description: 'Lob a burning flare. It hurts on impact and marks the lane.',
  }),
  distortion: ranged({
    id: 'distortion', name: 'Distortion', slot: 'primary', keys: 45, tier: 'Contraband',
    damage: 7, damageFar: 7, falloffStart: 14, falloffEnd: 44,
    critMult: 1, fireDelay: 0.4, pellets: 5,
    magSize: 45, reserve: 0, reloadTime: 0,
    spread: 0.01, adsSpread: 0.002, adsFov: 68, moveMult: 0.98,
    recoil: 0.7, recovery: 9.5,
    tracerColor: 0xc79bff, tracerWidth: 0.018, muzzleScale: 1.05,
    description: 'Reality-warping bursts that skip across the Arena floor.',
  }),

  /* ---- melee ----------------------------------------------------------- */
  katana: melee({
    id: 'katana', name: 'Katana', slot: 'melee', keys: 60, tier: 'Standard',
    damage: 45, fireDelay: 0.7, moveMult: 1.12, meleeRange: 3.6, doubleJump: true,
    description: 'Fast curved cuts and a double jump. The movement pick.',
  }),
  battleAxe: melee({
    id: 'battleAxe', name: 'Battle Axe', slot: 'melee', keys: 60, tier: 'Standard',
    damage: 55, fireDelay: 0.7, moveMult: 1.02, meleeRange: 3.4, critMult: 1.4,
    description: 'A slow overhead that deletes half a health bar.',
  }),
  chainsaw: melee({
    id: 'chainsaw', name: 'Chainsaw', slot: 'melee', keys: 75, tier: 'Standard',
    damage: 60, fireDelay: 0.6, moveMult: 1.06, meleeRange: 3.1, auto: true,
    description: 'Hold the trigger and walk into them.',
  }),
  spear: melee({
    id: 'spear', name: 'Spear', slot: 'melee', keys: 45, tier: 'Prime',
    damage: 15, fireDelay: 0.5, moveMult: 1.06, meleeRange: 4.7,
    description: 'Longest reach in the melee pool. Punishes from outside their swing.',
  }),
  scythe: melee({
    id: 'scythe', name: 'Scythe', slot: 'melee', keys: 55, tier: 'Standard',
    damage: 35, fireDelay: 0.7, moveMult: 1.03, meleeRange: 4.1, critMult: 1.3,
    airDash: true,
    description: 'A wide reaping arc and the only weapon that dashes upward in the air. Jump again to take the high ground.',
  }),

  /* ---- utility --------------------------------------------------------- */
  flashbang: utility({
    id: 'flashbang', name: 'Flashbang', slot: 'utility', keys: 15, tier: 'Standard',
    damage: 0, damageFar: 0, fireDelay: 0.5, magSize: 2,
    description: 'Blinding pop. No damage, but the shake and the white-out win duels.',
  }),
  molotov: utility({
    id: 'molotov', name: 'Molotov', slot: 'utility', keys: 25, tier: 'Standard',
    damage: 45, damageFar: 15, falloffStart: 1.5, falloffEnd: 5,
    fireDelay: 30, magSize: 2,
    description: 'Fire in a bottle. The flame covers the lane after the throw.',
  }),
  smoke: utility({
    id: 'smoke', name: 'Smoke Grenade', slot: 'utility', keys: 10, tier: 'Standard',
    damage: 0, damageFar: 0, fireDelay: 0.5, magSize: 3,
    description: 'A thick cloud that cuts every sightline through the lane.',
  }),
  medkit: utility({
    id: 'medkit', name: 'Medkit', slot: 'utility', keys: 300, tier: 'Prime',
    damage: 0, damageFar: 0, fireDelay: 90, magSize: 1,
    description: 'Instant 25 health, then 70 over 5.25 s. One per life.',
  }),
  jumpPad: utility({
    id: 'jumpPad', name: 'Jump Pad', slot: 'utility', keys: 30, tier: 'Standard',
    damage: 0, damageFar: 0, fireDelay: 0.5, magSize: 3,
    description: 'Deployable launch that throws you toward the high ground.',
  }),

  /* ---- second roster batch --------------------------------------------- */
  slingshot: ranged({
    id: 'slingshot', name: 'Slingshot', slot: 'secondary', keys: 40, tier: 'Prime',
    damage: 8, damageFar: 8, falloffStart: 16, falloffEnd: 40,
    critMult: 1.5, fireDelay: 0.1,
    magSize: 99, reserve: 0, reloadTime: 0,
    spread: 0.016, adsSpread: 0.004, adsFov: 72, moveMult: 1.02,
    doubleJump: true, recoil: 0.9, recovery: 9,
    projectile: 'ball', projectileSpeed: 46, projectileGravity: 14,
    tracerColor: 0xffe08a, tracerWidth: 0.014, muzzleScale: 0.9,
    description: 'A pocket launcher with a double jump. The cheap high ground.',
  }),
  wildcat: ranged({
    id: 'wildcat', name: 'Wildcat', slot: 'primary', keys: 35, tier: 'Standard',
    damage: 9, damageFar: 6, falloffStart: 11.2, falloffEnd: 22.4,
    critMult: 1.33, fireDelay: 0.06, auto: true,
    magSize: 30, reserve: 120, reloadTime: 0.78,
    spread: 0.028, adsSpread: 0.006, adsFov: 72, moveMult: 1.02,
    recoil: 0.32, recoilYaw: 0.34, recovery: 11,
    tracerColor: 0xffc86a, tracerWidth: 0.012, muzzleScale: 0.85,
    description: 'Feral little SMG. It trades damage for feet that never stop.',
  }),
  rpg: ranged({
    id: 'rpg', name: 'RPG', slot: 'primary', keys: 95, tier: 'Standard',
    damage: 100, damageFar: 50, falloffStart: 30, falloffEnd: 80,
    critMult: 1.2, fireDelay: 0.25,
    magSize: 1, reserve: 17, reloadTime: 1.04,
    spread: 0.02, adsSpread: 0.004, adsFov: 62, moveMult: 0.86,
    recoil: 5.8, recovery: 6,
    projectile: 'rocket', projectileSpeed: 30, tracerColor: 0xffa24a, tracerWidth: 0.05, muzzleScale: 2.2,
    description: 'One heavy launcher, four shots, no argument. Reload behind a wall.',
  }),
  shorty: ranged({
    id: 'shorty', name: 'Shorty', slot: 'secondary', keys: 20, tier: 'Standard',
    damage: 7.5, damageFar: 4.5, falloffStart: 2.8, falloffEnd: 5.6, pellets: 10,
    critMult: 1.5, fireDelay: 0.12,
    magSize: 2, reserve: 18, reloadTime: 1.7,
    spread: 0.11, adsSpread: 0.09, adsFov: 80, moveMult: 1.02,
    recoil: 3.2, recovery: 8,
    tracerColor: 0xffb060, tracerWidth: 0.02, muzzleScale: 1.3,
    description: 'Two shells of pure panic. Step in, pull twice, step out.',
  }),
  permafrost: ranged({
    id: 'permafrost', name: 'Permafrost', slot: 'primary', keys: 50, tier: 'Contraband',
    damage: 14, damageFar: 7, falloffStart: 11.2, falloffEnd: 22.4,
    critMult: 1.25, fireDelay: 0.15, auto: true,
    magSize: 24, reserve: 72, reloadTime: 1.9,
    spread: 0.022, adsSpread: 0.006, adsFov: 74, moveMult: 0.98,
    recoil: 0.18, recovery: 11.5,
    tracerColor: 0xbfeaff, tracerWidth: 0.014, muzzleScale: 0.9,
    description: 'A long stream of frost rounds. Fast, flat and cold-blooded.',
  }),
  daggers: ranged({
    id: 'daggers', name: 'Daggers', slot: 'secondary', keys: 30, tier: 'Standard',
    damage: 20, damageFar: 20, falloffStart: 20, falloffEnd: 40, critMult: 2,
    fireDelay: 0.6, magSize: 2, reserve: 60, reloadTime: 0.15,
    spread: 0.012, adsSpread: 0.004, adsFov: 74, moveMult: 1.05, doubleJump: true,
    recoil: 0.4, recovery: 10,
    projectile: 'bolt', projectileSpeed: 55, tracerColor: 0xcfe6ff, tracerWidth: 0.016,
    description: 'Thrown twin daggers. Three per hand, fast to re-arm.',
  }),
  maul: melee({
    id: 'maul', name: 'Maul', slot: 'melee', keys: 80, tier: 'Prime',
    damage: 75, fireDelay: 1, moveMult: 1, meleeRange: 3.2, critMult: 1.5,
    description: 'A sledge with a spike. Two hits, or one to the head.',
  }),
  gunblade: ranged({
    id: 'gunblade', name: 'Gunblade', slot: 'primary', keys: 65, tier: 'Standard',
    damage: 45, damageFar: 45, falloffStart: 8, falloffEnd: 22, critMult: 1.22,
    fireDelay: 0.75, magSize: 12, reserve: 36, reloadTime: 1.5,
    spread: 0.02, adsSpread: 0.004, adsFov: 70, moveMult: 1.04,
    recoil: 0.9, recovery: 9, meleeRange: 4,
    tracerColor: 0xffd28a, tracerWidth: 0.018,
    description: 'Gunblade. Fires a heavy slug; quick melee cuts with the blade.',
  }),
  trowel: melee({
    id: 'trowel', name: 'Trowel', slot: 'melee', keys: 0, tier: 'Prime',
    damage: 50, fireDelay: 0.6, moveMult: 1.12, meleeRange: 2.6,
    description: 'A builder\'s trowel. Small, fast, and rude about it.',
  }),
  grappler: utility({
    id: 'grappler', name: 'Grappler', slot: 'utility', keys: 575, tier: 'Contraband',
    damage: 0, damageFar: 0, fireDelay: 8, magSize: 2, moveMult: 0.9, doubleJump: true,
    grappleRange: 28, grappleSpeed: 35.84, grapplePull: 28, grappleEnemyPull: 28,
    grappleStun: 0.8, grappleMissCooldown: 1, equipTime: 0.5,
    description: 'A hook that yanks you toward your aim. Cross the gap for free.',
  }),
  warper: utility({
    id: 'warper', name: 'Warper', slot: 'secondary', keys: 50, tier: 'Contraband',
    damage: 0, damageFar: 0, fireDelay: 0.25, magSize: Infinity, ranged: true, reserve: Infinity, reloadTime: 0,
    description: 'A short blink in the direction you look. Dodge the angle, take the space.',
  }),
  warpstone: utility({
    id: 'warpstone', name: 'Warpstone', slot: 'utility', keys: 400, tier: 'Prime',
    damage: 0, damageFar: 0, fireDelay: 30, magSize: 1,
    description: 'Throw the stone, then follow it. One teleport per life.',
  }),
  satchel: utility({
    id: 'satchel', name: 'Satchel', slot: 'utility', keys: 35, tier: 'Standard',
    damage: 25, damageFar: 20, falloffStart: 2, falloffEnd: 5.4,
    fireDelay: 0.5, magSize: 3, equipTime: 0,
    satchelRadius: 3.36, satchelCritDamage: 50, satchelLife: 90, satchelKnockback: 1.5,
    description: 'Sticks explosive charges to walls. Detonate them when it hurts.',
  }),
  tripmine: utility({
    id: 'tripmine', name: 'Subspace Tripmine', slot: 'utility', keys: 250, tier: 'Prime',
    damage: 150, damageFar: 20, falloffStart: 2, falloffEnd: 4.6,
    fireDelay: 0.5, magSize: 2,
    description: 'Sticks a mine to the floor. It fires the moment someone walks in.',
  }),
  riotShield: melee({
    id: 'riotShield', name: 'Riot Shield', slot: 'melee', keys: 35, tier: 'Standard',
    damage: 25, fireDelay: 0.7, moveMult: 0.92, meleeRange: 3, critMult: 1.2,
    description: 'A slab of a shield. Bash with it and hold the line.',
  }),
  warHorn: utility({
    id: 'warHorn', name: 'War Horn', slot: 'utility', keys: 30, tier: 'Standard',
    damage: 0, damageFar: 0, fireDelay: 45, magSize: 1,
    description: 'A rallying blast: 20 health and a full top-up for both guns.',
  }),
  spray: ranged({
    id: 'spray', name: 'Spray', slot: 'secondary', keys: 5, tier: 'Standard',
    damage: 8, damageFar: 2, falloffStart: 14, falloffEnd: 28,
    critMult: 1.25, fireDelay: 0.5, auto: true, pellets: 1,
    magSize: 30, reserve: 90, reloadTime: 1.3,
    spread: 0.06, adsSpread: 0.02, adsFov: 80, moveMult: 1,
    recoil: 0.15, recoilYaw: 0.3, recovery: 11,
    tracerColor: 0xff5c7a, tracerWidth: 0.012, muzzleScale: 0.8,
    description: 'Automatic paint spray. Short range, fast and cheap.',
  }),
  grenadeLauncher: ranged({
    id: 'grenadeLauncher', name: 'Grenade Launcher', slot: 'primary', keys: 70, tier: 'Prime',
    damage: 45, damageFar: 45, falloffStart: 10, falloffEnd: 40, critMult: 2,
    fireDelay: 0.6, magSize: 6, reserve: 24, reloadTime: 2.5,
    spread: 0.02, adsSpread: 0.006, adsFov: 66, moveMult: 0.9,
    recoil: 2.4, recovery: 7,
    projectile: 'rocket', projectileSpeed: 34, projectileGravity: 14,
    tracerColor: 0xffb020, tracerWidth: 0.04, muzzleScale: 1.5,
    description: 'Lobs a heavy round over cover. Six in the drum, long reload.',
  }),
};

export const SLOT_ORDER: WeaponSlot[] = ['primary', 'secondary', 'melee', 'utility'];

export const SLOT_KEYS = ['1', '2', '3', '4'];

export const PRIMARY_IDS: WeaponId[] = [
  'assault', 'burst', 'sniper', 'shotgun', 'energyRifle', 'minigun', 'flamethrower', 'bow', 'crossbow', 'paintball',
  'wildcat', 'rpg', 'distortion', 'permafrost', 'gunblade', 'grenadeLauncher',
];
export const SECONDARY_IDS: WeaponId[] = [
  'handgun', 'revolver', 'energy', 'exogun', 'flareGun', 'shorty', 'uzi', 'slingshot', 'spray', 'daggers', 'warper',
];
export const MELEE_IDS: WeaponId[] = [
  'fists', 'knife', 'katana', 'battleAxe', 'chainsaw', 'spear', 'scythe', 'maul', 'trowel', 'riotShield',
];
export const UTILITY_IDS: WeaponId[] = [
  'grenade', 'flashbang', 'molotov', 'smoke', 'medkit', 'jumpPad', 'freezeRay',
  'grappler', 'warpstone', 'satchel', 'tripmine', 'warHorn',
];

export const WEAPON_IDS = Object.keys(WEAPONS) as WeaponId[];

export function ammoText(w: WeaponStats, ammo: number, reserve: number): string {
  if (!Number.isFinite(w.magSize)) return '∞';
  if (!Number.isFinite(reserve)) return `${ammo}`;
  return `${ammo}`;
}

export function slotFor(id: WeaponId): WeaponSlot {
  return WEAPONS[id].slot;
}

/** Explicit ADS and behaviour data for every weapon. Gameplay reads these. */
const THROWERS: WeaponId[] = ['grenade', 'flashbang', 'molotov', 'smoke', 'satchel', 'tripmine', 'warpstone'];
for (const w of Object.values(WEAPONS)) {
  w.ads ??= w.slot === 'utility' || w.slot === 'melee' ? 'none' : w.scoped ? 'scope' : 'sights';
  w.burn ??= false;
  w.slow ??= false;
  w.freeze ??= false;
  w.heal ??= false;
  w.throw ??= false;
}
WEAPONS.flamethrower.burn = true;
WEAPONS.freezeRay.freeze = true;
WEAPONS.freezeRay.ads = 'none';
WEAPONS.freezeRay.slow = true;
WEAPONS.medkit.heal = true;
for (const id of THROWERS) WEAPONS[id].throw = true;
WEAPONS.freezeRay.slowTime = 2.5;
WEAPONS.freezeRay.freezeTime = 4;
WEAPONS.freezeRay.slowFactor = 0.5;
WEAPONS.smoke.smokeRadius = 6.72;
WEAPONS.smoke.smokeTime = 15;
WEAPONS.tripmine.tripRadius = 3.36;
WEAPONS.tripmine.tripLife = 60;
WEAPONS.warpstone.warpDelay = 30;
WEAPONS.warpstone.warpHitbox = 0.07;
WEAPONS.flashbang.flashTime = 3;
WEAPONS.flashbang.flashRadius = 6;
WEAPONS.flashbang.flashFuse = 1.5;
WEAPONS.molotov.fireRadius = 4.48;
WEAPONS.molotov.fireTime = 7;
WEAPONS.molotov.fireDps = 25;
WEAPONS.molotov.fireTick = 0.5;
WEAPONS.jumpPad.padLifetime = 90;
WEAPONS.freezeRay.slowFactor = 0.45;
WEAPONS.medkit.healAmount = 25;
WEAPONS.medkit.healLong = 70;
WEAPONS.medkit.healLongTime = 5.25;
WEAPONS.warHorn.healAmount = 20;
WEAPONS.warHorn.refillGunsOnUse = true;
WEAPONS.warHorn.heal = true;
