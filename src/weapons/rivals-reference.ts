// RIVALS weapon values read from the community wiki's WEAPON METRICS boxes on
// 2026-12-10 (robloxrivals.fandom.com), one page per weapon. There is no
// official Nosniy stat sheet, so this file records what the community wiki
// states and nothing more: a missing field means the wiki did not publish it,
// not that the value is correct. Damage is per bullet or pellet; crit is the
// absolute headshot damage the wiki publishes; falloffStuds is the published
// damage-dropoff range in RIVALS studs.
//
// DISTANCE: RIVALS publishes ranges in studs and this game uses metres. The one
// conversion factor is STUDS_TO_METRES = 0.28, applied everywhere. The weapon
// guard compares the shipped metre range with studs * STUDS_TO_METRES.
//
// This is external evidence, unlike combat-reference.ts, which freezes this
// repo's shipped model. The two must not be confused.
import type { WeaponId, WeaponSlot } from '../core/types';

export type RivalsTier = 'Standard' | 'Prime' | 'Contraband';

/** RIVALS publishes distances in studs; this game works in metres. */
export const STUDS_TO_METRES = 0.28;

export interface RivalsWeapon {
  name: string;
  slot: WeaponSlot;
  tier: RivalsTier;
  damage?: number;
  damageFar?: number;
  /** Absolute headshot damage from the wiki, not a multiplier. */
  crit?: number;
  fireDelay?: number;
  magSize?: number;
  reloadTime?: number;
  pellets?: number;
  /** Published dropoff range in studs: [start, end]. */
  falloffStuds?: [number, number];
  /** Published ability numbers and whether this repo models them. */
  abilities?: string;
  /** The weapon page this row was read from. */
  source: string;
  /** Conflicts or coverage notes. */
  note?: string;
}

const WIKI = 'https://robloxrivals.fandom.com/wiki/';
const w = (page: string): string => WIKI + page;

export const RIVALS_WEAPON_SOURCES = {
  index: w('Weapons'),
  note: 'Community wiki, read 2026-12-10. No official stat sheet exists.',
};

export const RIVALS_WEAPONS: Partial<Record<WeaponId, RivalsWeapon>> = {
  assault: { name: 'Assault Rifle', slot: 'primary', tier: 'Standard', damage: 12, damageFar: 6, crit: 15, fireDelay: 0.1, magSize: 20, reloadTime: 1.56, pellets: 1, falloffStuds: [50, 150], source: w('Assault_Rifle') },
  sniper: { name: 'Sniper', slot: 'primary', tier: 'Standard', damage: 50, crit: 150, fireDelay: 1.5, magSize: 4, reloadTime: 1.8, pellets: 1, source: w('Sniper') },
  shotgun: { name: 'Shotgun', slot: 'primary', tier: 'Standard', damage: 8, damageFar: 4.5, crit: 12, fireDelay: 0.7, magSize: 7, pellets: 10, falloffStuds: [10, 40], source: w('Shotgun'), note: 'Wiki lists a segmented reload with no time.' },
  burst: { name: 'Burst Rifle', slot: 'primary', tier: 'Standard', damage: 20, damageFar: 10, crit: 25, fireDelay: 0.6, magSize: 12, reloadTime: 1.6, pellets: 1, falloffStuds: [60, 150], source: w('Burst_Rifle'), note: 'Update 25 cut the end range from 200 to 150 studs.' },
  energyRifle: { name: 'Energy Rifle', slot: 'primary', tier: 'Prime', damage: 20, crit: 60, fireDelay: 0.3, magSize: Infinity, reloadTime: 0, pellets: 1, source: w('Energy_Rifle') },
  minigun: { name: 'Minigun', slot: 'primary', tier: 'Prime', damage: 8, damageFar: 5, crit: 10, fireDelay: 0.05, magSize: 300, reloadTime: 0, pellets: 1, falloffStuds: [50, 150], source: w('Minigun') },
  flamethrower: { name: 'Flamethrower', slot: 'primary', tier: 'Prime', magSize: 100, reloadTime: 0, source: w('Flamethrower'), note: 'Wiki lists 85 DPS and 25 afterburn, no per-hit damage or cooldown.' },
  paintball: { name: 'Paintball Gun', slot: 'primary', tier: 'Prime', damage: 22, crit: 22, fireDelay: 0.15, magSize: 16, reloadTime: 2.4, pellets: 1, source: w('Paintball_Gun') },
  bow: { name: 'Bow', slot: 'primary', tier: 'Standard', damage: 60, crit: 120, magSize: 1, pellets: 1, source: w('Bow'), note: 'Wiki lists 30 uncharged and 60 at full charge; the shipped bow models the full-charge draw only. The 0.25 s arrow cooldown and 0.19 s reload are replaced by the 1.05 s draw.' },
  crossbow: { name: 'Crossbow', slot: 'primary', tier: 'Standard', damage: 37.5, crit: 75, fireDelay: 1, magSize: 1, reloadTime: 1.15, pellets: 1, source: w('Crossbow') },
  exogun: { name: 'Exogun', slot: 'secondary', tier: 'Prime', damage: 10, damageFar: 2, crit: 20, fireDelay: 0.28, magSize: 6, reloadTime: 0.65, pellets: 1, falloffStuds: [60, 280], source: w('Exogun') },
  distortion: { name: 'Distortion', slot: 'primary', tier: 'Contraband', damage: 7, crit: 7, fireDelay: 0.4, magSize: 45, reloadTime: 0, pellets: 5, source: w('Distortion') },
  wildcat: { name: 'Wildcat', slot: 'primary', tier: 'Standard', damage: 9, damageFar: 6, crit: 12, fireDelay: 0.06, magSize: 30, reloadTime: 0.78, pellets: 1, falloffStuds: [40, 80], source: w('Wildcat') },
  rpg: { name: 'RPG', slot: 'primary', tier: 'Standard', damage: 100, damageFar: 50, fireDelay: 0.25, magSize: 1, reloadTime: 1.04, pellets: 1, source: w('RPG'), note: 'Wiki gives 50 splash and 100 direct damage.' },
  permafrost: { name: 'Permafrost', slot: 'primary', tier: 'Contraband', damage: 14, damageFar: 7, crit: 17.5, fireDelay: 0.15, magSize: 24, reloadTime: 1.9, pellets: 1, falloffStuds: [40, 80], source: w('Permafrost') },
  gunblade: { name: 'Gunblade', slot: 'primary', tier: 'Standard', damage: 45, crit: 55, fireDelay: 0.75, magSize: 12, pellets: 1, source: w('Gunblade'), note: 'Wiki lists 45 gun and 35 blade damage; this repo models the gun.' },
  grenadeLauncher: { name: 'Grenade Launcher', slot: 'primary', tier: 'Prime', damage: 45, crit: 90, fireDelay: 0.6, magSize: 6, reloadTime: 2.5, pellets: 1, source: w('Grenade_Launcher') },
  handgun: { name: 'Handgun', slot: 'secondary', tier: 'Standard', damage: 12, damageFar: 6, crit: 15, fireDelay: 0.13, magSize: 13, reloadTime: 1.06, pellets: 1, falloffStuds: [50, 100], source: w('Handgun') },
  revolver: { name: 'Revolver', slot: 'secondary', tier: 'Standard', damage: 30, damageFar: 8, crit: 40, fireDelay: 0.4, magSize: 6, reloadTime: 1.8, pellets: 1, falloffStuds: [75, 150], source: w('Revolver') },
  energy: { name: 'Energy Pistols', slot: 'secondary', tier: 'Prime', damage: 2.1, damageFar: 2.1, crit: 2.625, fireDelay: 0.03, magSize: Infinity, reloadTime: 0, pellets: 1, source: w('Energy_Pistols') },
  uzi: { name: 'Uzi', slot: 'secondary', tier: 'Standard', damage: 8, damageFar: 2, crit: 10, fireDelay: 0.07, magSize: 27, reloadTime: 1.5, pellets: 1, falloffStuds: [50, 100], source: w('Uzi') },
  shorty: { name: 'Shorty', slot: 'secondary', tier: 'Standard', damage: 7.5, damageFar: 4.5, crit: 11.2, fireDelay: 0.12, magSize: 2, reloadTime: 1.7, pellets: 10, falloffStuds: [10, 20], source: w('Shorty') },
  spray: { name: 'Spray', slot: 'secondary', tier: 'Standard', damage: 8, crit: 10, fireDelay: 0.5, magSize: 30, reloadTime: 1.3, pellets: 1, falloffStuds: [50, 100], source: w('Spray') },
  slingshot: { name: 'Slingshot', slot: 'secondary', tier: 'Prime', damage: 8, crit: 12, fireDelay: 0.1, magSize: 99, reloadTime: 0, pellets: 1, source: w('Slingshot') },
  daggers: { name: 'Daggers', slot: 'secondary', tier: 'Standard', damage: 20, crit: 40, fireDelay: 0.6, magSize: 2, reloadTime: 0.15, pellets: 1, source: w('Daggers') },
  flareGun: { name: 'Flare Gun', slot: 'secondary', tier: 'Standard', fireDelay: 0.25, magSize: 1, reloadTime: 0.77, source: w('Flare_Gun'), note: 'Wiki does not publish damage; the older 45 is used so three rounds can kill.' },
  warper: { name: 'Warper', slot: 'secondary', tier: 'Contraband', fireDelay: 0.25, magSize: Infinity, reloadTime: 0, source: w('Warper'), note: 'No damage; two linked portals.' },
  fists: { name: 'Fists', slot: 'melee', tier: 'Standard', damage: 30, fireDelay: 0.35, source: w('Fists'), abilities: 'reach 6, +5% move speed, 1 double jump; only damage and cooldown are modelled here' },
  knife: { name: 'Knife', slot: 'melee', tier: 'Standard', damage: 40, fireDelay: 0.6, source: w('Knife'), abilities: 'heavy 150 at reach 7 with a 1.25 s cooldown and an instant backstab; this repo models the 40/0.6 swing plus a backstab multiplier', note: 'The page says a non-backstab heavy hit deals 40.' },
  katana: { name: 'Katana', slot: 'melee', tier: 'Standard', damage: 45, fireDelay: 0.7, source: w('Katana'), abilities: 'deflect 4 s cooldown and 1 s duration; not modelled here' },
  scythe: { name: 'Scythe', slot: 'melee', tier: 'Standard', damage: 35, fireDelay: 0.7, source: w('Scythe'), abilities: 'dash 4 s cooldown; not modelled here' },
  battleAxe: { name: 'Battle Axe', slot: 'melee', tier: 'Standard', damage: 55, fireDelay: 0.7, source: w('Battle_Axe'), abilities: 'spin 30 damage at radius 10 with a 4 s cooldown; not modelled here' },
  chainsaw: { name: 'Chainsaw', slot: 'melee', tier: 'Standard', damage: 60, fireDelay: 0.6, source: w('Chainsaw'), abilities: 'ability +85% speed and 180 dps with 150 ammo; not modelled here' },
  spear: { name: 'Spear', slot: 'melee', tier: 'Prime', damage: 15, fireDelay: 0.5, source: w('Spear'), abilities: 'throw 30, crit throw 60, 1 s throw cooldown, knockback 80, reach 18, 3-charge burst; not modelled here' },
  maul: { name: 'Maul', slot: 'melee', tier: 'Prime', damage: 75, fireDelay: 1, source: w('Maul'), abilities: 'slam 50 at radius 24, 6 s cooldown, 8-stud minimum altitude, knockback 64; not modelled here. Reach 8 studs (2.24 m) from Update 22, not the infobox 6: the shipped swing is 3.4 m', note: 'Infobox reach 6 conflicts with the page history: Update 22 raised it to 8.' },
  trowel: { name: 'Trowel', slot: 'melee', tier: 'Prime', damage: 50, fireDelay: 0.6, source: w('Trowel'), abilities: 'build cooldown 4 s, 25 bricks, 30 s brick lifetime, build reach 50; not modelled here' },
  riotShield: { name: 'Riot Shield', slot: 'melee', tier: 'Standard', damage: 25, fireDelay: 0.7, source: w('Riot_Shield'), abilities: 'max health 500 and knockback 64; not modelled here' },
  grenade: { name: 'Grenade', slot: 'utility', tier: 'Standard', fireDelay: 30, source: w('Grenade'), note: 'Published explosion 75 at radius 16 studs; this repo keeps its blast model.' },
  molotov: { name: 'Molotov', slot: 'utility', tier: 'Standard', fireDelay: 30, source: w('Molotov'), note: 'Published 25 DPS and 10 splash; this repo keeps its fire model.' },
  satchel: { name: 'Satchel', slot: 'utility', tier: 'Standard', fireDelay: 0.5, magSize: 3, source: w('Satchel'), note: 'Published explosion 25; three charges cannot kill, so this repo keeps its blast model.' },
  tripmine: { name: 'Subspace Tripmine', slot: 'utility', tier: 'Prime', fireDelay: 0.5, magSize: 2, source: w('Subspace_Tripmine'), note: 'Published explosion 150 at radius 12 studs; this repo keeps its blast model.' },
  flashbang: { name: 'Flashbang', slot: 'utility', tier: 'Standard', fireDelay: 0.5, magSize: 2, source: w('Flashbang') },
  smoke: { name: 'Smoke Grenade', slot: 'utility', tier: 'Standard', source: w('Smoke_Grenade'), note: 'Box publishes only a 24-stud smoke radius.' },
  medkit: { name: 'Medkit', slot: 'utility', tier: 'Prime', fireDelay: 90, source: w('Medkit') },
  jumpPad: { name: 'Jump Pad', slot: 'utility', tier: 'Standard', fireDelay: 0.5, magSize: 3, source: w('Jump_Pad') },
  grappler: { name: 'Grappler', slot: 'utility', tier: 'Contraband', fireDelay: 8, source: w('Grappler') },
  warpstone: { name: 'Warpstone', slot: 'utility', tier: 'Prime', fireDelay: 30, source: w('Warpstone') },
  freezeRay: { name: 'Freeze Ray', slot: 'utility', tier: 'Standard', damage: 0, magSize: 1, source: w('Freeze_Ray'), note: 'One charge, no damage, a freeze instead. Wiki box says 3 s freeze, history says 4 s.' },
  warHorn: { name: 'War Horn', slot: 'utility', tier: 'Standard', fireDelay: 45, source: w('War_Horn') },
};
