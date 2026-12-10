// RIVALS weapon values read from the community wiki's WEAPON METRICS boxes on
// 2026-12-10 (robloxrivals.fandom.com). There is no official Nosniy stat
// sheet, so this file records what the community wiki states and nothing more:
// a missing field means the wiki did not publish it, not that the value is
// correct. Damage is per bullet or pellet; crit is the absolute headshot
// damage the wiki publishes. Ranges (studs) and movement values are a separate
// pass, and the utility slot is not covered here yet.
//
// This is external evidence, unlike combat-reference.ts, which freezes this
// repo's shipped model. The two must not be confused.
import type { WeaponId, WeaponSlot } from '../core/types';

export type RivalsTier = 'Standard' | 'Prime' | 'Contraband';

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
  /** The weapon page this row was read from. */
  source: string;
}

const WIKI = 'https://robloxrivals.fandom.com/wiki/';
const w = (page: string): string => WIKI + page;

export const RIVALS_WEAPON_SOURCES = {
  index: w('Weapons'),
  note: 'Community wiki, read 2026-12-10. No official stat sheet exists.',
};

export const RIVALS_WEAPONS: Partial<Record<WeaponId, RivalsWeapon>> = {
  assault: { name: 'Assault Rifle', slot: 'primary', tier: 'Standard', damage: 12, damageFar: 6, crit: 15, fireDelay: 0.1, magSize: 20, reloadTime: 1.56, pellets: 1, source: w('Assault_Rifle') },
  sniper: { name: 'Sniper', slot: 'primary', tier: 'Standard', damage: 50, crit: 150, fireDelay: 1.5, magSize: 4, reloadTime: 1.8, pellets: 1, source: w('Sniper') },
  shotgun: { name: 'Shotgun', slot: 'primary', tier: 'Standard', damage: 8, damageFar: 4.5, crit: 12, fireDelay: 0.7, magSize: 7, pellets: 10, source: w('Shotgun') },
  burst: { name: 'Burst Rifle', slot: 'primary', tier: 'Standard', damage: 20, damageFar: 10, crit: 25, fireDelay: 0.6, magSize: 12, reloadTime: 1.6, pellets: 1, source: w('Burst_Rifle') },
  energyRifle: { name: 'Energy Rifle', slot: 'primary', tier: 'Prime', damage: 20, crit: 60, fireDelay: 0.3, magSize: Infinity, reloadTime: 0, pellets: 1, source: w('Energy_Rifle') },
  minigun: { name: 'Minigun', slot: 'primary', tier: 'Prime', damage: 8, damageFar: 5, crit: 10, fireDelay: 0.05, magSize: 300, reloadTime: 0, pellets: 1, source: w('Minigun') },
  flamethrower: { name: 'Flamethrower', slot: 'primary', tier: 'Prime', magSize: 100, reloadTime: 0, source: w('Flamethrower') },
  paintball: { name: 'Paintball Gun', slot: 'primary', tier: 'Prime', damage: 22, crit: 22, fireDelay: 0.15, magSize: 16, reloadTime: 2.4, pellets: 1, source: w('Paintball_Gun') },
  crossbow: { name: 'Crossbow', slot: 'primary', tier: 'Standard', damage: 37.5, crit: 75, fireDelay: 1, magSize: 1, reloadTime: 1.15, pellets: 1, source: w('Crossbow') },
  exogun: { name: 'Exogun', slot: 'secondary', tier: 'Prime', damage: 10, damageFar: 2, crit: 20, fireDelay: 0.28, magSize: 6, reloadTime: 0.65, pellets: 1, source: w('Exogun') },
  distortion: { name: 'Distortion', slot: 'primary', tier: 'Contraband', damage: 7, crit: 7, fireDelay: 0.4, magSize: 45, reloadTime: 0, pellets: 5, source: w('Distortion') },
  wildcat: { name: 'Wildcat', slot: 'primary', tier: 'Standard', damage: 9, damageFar: 6, crit: 12, fireDelay: 0.06, magSize: 30, reloadTime: 0.78, pellets: 1, source: w('Wildcat') },
  rpg: { name: 'RPG', slot: 'primary', tier: 'Standard', damage: 100, damageFar: 50, fireDelay: 0.25, magSize: 1, reloadTime: 1.04, pellets: 1, source: w('RPG') },
  permafrost: { name: 'Permafrost', slot: 'primary', tier: 'Contraband', damage: 14, damageFar: 7, crit: 17.5, fireDelay: 0.15, magSize: 24, reloadTime: 1.9, pellets: 1, source: w('Permafrost') },
  gunblade: { name: 'Gunblade', slot: 'primary', tier: 'Standard', damage: 45, crit: 55, fireDelay: 0.75, magSize: 12, pellets: 1, source: w('Gunblade') },
  grenadeLauncher: { name: 'Grenade Launcher', slot: 'primary', tier: 'Prime', damage: 45, crit: 90, fireDelay: 0.6, magSize: 6, reloadTime: 2.5, pellets: 1, source: w('Grenade_Launcher') },
  handgun: { name: 'Handgun', slot: 'secondary', tier: 'Standard', damage: 12, damageFar: 6, crit: 15, fireDelay: 0.13, magSize: 13, reloadTime: 1.06, pellets: 1, source: w('Handgun') },
  revolver: { name: 'Revolver', slot: 'secondary', tier: 'Standard', damage: 30, damageFar: 8, crit: 40, fireDelay: 0.4, magSize: 6, reloadTime: 1.8, pellets: 1, source: w('Revolver') },
  energy: { name: 'Energy Pistols', slot: 'secondary', tier: 'Prime', damage: 2.1, damageFar: 2.1, crit: 2.625, fireDelay: 0.03, magSize: Infinity, reloadTime: 0, pellets: 1, source: w('Energy_Pistols') },
  uzi: { name: 'Uzi', slot: 'secondary', tier: 'Standard', damage: 8, damageFar: 2, crit: 10, fireDelay: 0.07, magSize: 27, reloadTime: 1.5, pellets: 1, source: w('Uzi') },
  shorty: { name: 'Shorty', slot: 'secondary', tier: 'Standard', damage: 7.5, damageFar: 4.5, crit: 11.2, fireDelay: 0.12, magSize: 2, reloadTime: 1.7, pellets: 10, source: w('Shorty') },
  spray: { name: 'Spray', slot: 'secondary', tier: 'Standard', damage: 8, crit: 10, fireDelay: 0.5, magSize: 30, reloadTime: 1.3, pellets: 1, source: w('Spray') },
  slingshot: { name: 'Slingshot', slot: 'secondary', tier: 'Prime', damage: 8, crit: 12, fireDelay: 0.1, magSize: 99, reloadTime: 0, pellets: 1, source: w('Slingshot') },
  daggers: { name: 'Daggers', slot: 'secondary', tier: 'Standard', damage: 20, crit: 40, fireDelay: 0.6, magSize: 2, reloadTime: 0.15, pellets: 1, source: w('Daggers') },
  flareGun: { name: 'Flare Gun', slot: 'secondary', tier: 'Standard', fireDelay: 0.25, magSize: 1, reloadTime: 0.77, pellets: 1, source: w('Flare_Gun') },
  trowel: { name: 'Trowel', slot: 'melee', tier: 'Prime', damage: 50, fireDelay: 0.6, source: w('Trowel') },
  katana: { name: 'Katana', slot: 'melee', tier: 'Standard', source: w('Katana') },
  battleAxe: { name: 'Battle Axe', slot: 'melee', tier: 'Standard', source: w('Battle_Axe') },
  chainsaw: { name: 'Chainsaw', slot: 'melee', tier: 'Standard', source: w('Chainsaw') },
  scythe: { name: 'Scythe', slot: 'melee', tier: 'Standard', source: w('Scythe') },
  maul: { name: 'Maul', slot: 'melee', tier: 'Prime', source: w('Maul') },
  spear: { name: 'Spear', slot: 'melee', tier: 'Prime', source: w('Spear') },
};
