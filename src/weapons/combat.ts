import { TUNING } from '../core/config';
import type { WeaponId, WeaponStats } from '../core/types';

/**
 * One owner for the combat damage maths.
 *
 * The firing code, the projectile code, the reference generator and the combat
 * check all call these functions, so a damage rule cannot drift between them.
 * TTK is not derived here: the check measures it from the real WeaponSystem.
 */

/**
 * The relay clamps one reported hit to MAX_DAMAGE (server/index.mjs). The
 * client clamps to the same number so a local duel and an online duel show the
 * same damage. Every weapon's single hit sits at or below this.
 */
export const MAX_HIT_DAMAGE = 150;

/** Knife backstab execute, applied by performMelee(). */
export const BACKSTAB_MULT = 3.75;

/** Rockets do not use their table damage: the blast has its own value. */
export const ROCKET_BLAST_DAMAGE = 95;

/** The blast damage a rocket warhead deals at its core. */
export function rocketBlastDamage(w: WeaponStats): number {
  return Math.min(MAX_HIT_DAMAGE, w.id === 'grenadeLauncher' ? w.damage : ROCKET_BLAST_DAMAGE);
}

export interface BlastProfile {
  radius: number;
  maxDamage: number;
  /** A rocket keeps full damage inside 1.5 m; thrown blasts always fall off. */
  core: boolean;
}

/** One owner for every explosion: thrown gear and rocket warheads. */
export function blastProfile(w: WeaponStats, stuck = false): BlastProfile {
  if (w.projectile === 'rocket') {
    return { radius: 5.6, maxDamage: rocketBlastDamage(w), core: true };
  }
  // A surface-bound satchel is a critical charge (page critical_damage 50);
  // one still in the air deals the airborne explosion damage (25).
  if (w.id === 'satchel') {
    return {
      radius: w.satchelRadius ?? 3.36,
      maxDamage: stuck ? (w.satchelCritDamage ?? 50) : w.damage,
      core: false,
    };
  }
  if (w.id === 'flashbang') return { radius: 3.2, maxDamage: 0, core: false };
  if (w.id === 'smoke') return { radius: w.smokeRadius ?? 4, maxDamage: 0, core: false };
  if (w.id === 'tripmine') return { radius: w.tripRadius ?? TUNING.grenadeRadius, maxDamage: w.damage, core: false };
  if (w.id === 'warpstone') return { radius: TUNING.grenadeRadius, maxDamage: 0, core: false };
  if (w.id === 'molotov') return { radius: w.fireRadius ?? 4.48, maxDamage: 62, core: false }; // 62 is repo tuning: the page gives burn dps, not one impact hit
  return { radius: TUNING.grenadeRadius, maxDamage: TUNING.grenadeDamage, core: false };
}

/** Damage of one explosion at a distance from its centre. */
export function blastDamageAt(blast: BlastProfile, dist: number): number {
  if (dist > blast.radius || blast.maxDamage <= 0) return 0;
  if (blast.core && dist <= 1.5) return blast.maxDamage;
  const falloff = 1 - Math.max(0, dist) / blast.radius;
  return blast.maxDamage * (0.35 + 0.65 * falloff);
}

/** Damage after distance falloff, mirroring the wiki's "12 → 3" notation. */
export function damageAtRange(w: WeaponStats, dist: number): number {
  if (dist <= w.falloffStart) return w.damage;
  if (dist >= w.falloffEnd) return w.damageFar;
  const t = (dist - w.falloffStart) / (w.falloffEnd - w.falloffStart);
  return w.damage + (w.damageFar - w.damage) * t;
}

/** Bullets (or pellets) a hitscan trigger actually fires. */
export function livePellets(w: WeaponStats): number {
  if (w.projectile || w.burn || !w.ranged) return 1;
  return w.pellets > 1 ? w.pellets : 1;
}

/** Travelling rounds launched by one trigger, capped by the launch code. */
export function projectilesPerTrigger(w: WeaponStats): number {
  if (!w.projectile) return 1;
  return w.pellets > 1 ? Math.min(4, w.pellets) : 1;
}

/** One bullet, pellet, bolt or blade: the smallest damaging hit. */
export function hitDamage(w: WeaponStats, dist: number, head: boolean): number {
  const raw = damageAtRange(w, dist) * (head ? w.critMult : 1);
  return Math.min(MAX_HIT_DAMAGE, Math.max(1, raw));
}

/** One melee swing. A backstab beats a head hit. */
export function meleeDamage(w: WeaponStats, head: boolean, backstab: boolean): number {
  const raw = w.damage * (backstab ? BACKSTAB_MULT : head ? w.critMult : 1);
  return Math.min(MAX_HIT_DAMAGE, Math.max(0, raw));
}

/** The freeze ray is utility gear: one cold beam per trigger, x4 damage. */
export function freezeBeamDamage(w: WeaponStats): number {
  return Math.min(MAX_HIT_DAMAGE, Math.max(0, w.damage * 4));
}

/** Damage of one projectile or rocket impact (the real hit path). */
export function projectileImpactDamage(w: WeaponStats, dist: number, head: boolean): number {
  if (w.projectile === 'rocket') return rocketBlastDamage(w);
  return hitDamage(w, dist, head);
}

/** A single damaging hit, at point blank, for TTK and cap checks. */
export function perHitDamage(w: WeaponStats, head: boolean): number {
  // A weapon with no damage (the Warper, the Freeze Ray) has no hit to count.
  if (!(w.damage > 0)) return 0;
  if (w.projectile === 'rocket') return rocketBlastDamage(w);
  if (w.freeze) return freezeBeamDamage(w);
  if (w.slot === 'melee') return meleeDamage(w, head, false);
  if (w.throw) return blastProfile(w).maxDamage;
  if (w.heal || !w.ranged) return 0;
  return hitDamage(w, 0, head);
}

/** Total damage one trigger pull lands, at point blank. */
export function perTriggerDamage(w: WeaponStats, head: boolean): number {
  if (w.projectile) return perHitDamage(w, head) * projectilesPerTrigger(w);
  if (w.slot === 'melee' || w.heal || w.throw || !w.ranged) return perHitDamage(w, head);
  // A burst pulls the trigger once and fires `burst` volleys of pellets.
  return perHitDamage(w, head) * livePellets(w) * Math.max(1, w.burst);
}

/** The highest legitimate single hit this weapon can land. */
export function maxSingleHit(w: WeaponStats): number {
  if (w.heal) return 0;
  if (w.throw) return blastProfile(w).maxDamage;
  if (w.freeze) return freezeBeamDamage(w);
  if (w.slot === 'melee') return meleeDamage(w, true, w.id === 'knife');
  if (!w.ranged) return 0;
  return perHitDamage(w, true);
}

/**
 * The same ceiling before the clamp. The cap check reads this, so a weapon that
 * steps over MAX_HIT_DAMAGE is caught instead of being hidden by the clamp.
 */
export function unclampedSingleHit(w: WeaponStats): number {
  if (w.heal) return 0;
  if (w.throw) return blastProfile(w).maxDamage;
  if (w.freeze) return w.damage * 4;
  if (w.slot === 'melee') return w.damage * (w.id === 'knife' ? BACKSTAB_MULT : w.critMult);
  if (!w.ranged) return 0;
  if (w.projectile === 'rocket') return blastProfile(w).maxDamage;
  return damageAtRange(w, 0) * w.critMult;
}

/** Damaging hits needed to take `hp` health. Infinity when the weapon cannot. */
export function hitsToKill(w: WeaponStats, hp: number, head: boolean): number {
  const perHit = perHitDamage(w, head);
  if (!(perHit > 0)) return Infinity;
  return Math.ceil(hp / perHit);
}

export type CombatKind =
  | 'hitscan'
  | 'burn'
  | 'projectile'
  | 'melee'
  | 'freeze'
  | 'throwable'
  | 'support'
  | 'gear';

/** How a trigger pull resolves, so the data, the game and the check agree. */
export function combatKind(w: WeaponStats): CombatKind {
  if (w.heal) return 'support';
  if (w.throw) return 'throwable';
  if (w.freeze) return 'freeze';
  if (w.slot === 'melee') return 'melee';
  if (w.burn) return 'burn';
  if (w.projectile) return 'projectile';
  if (w.ranged) return 'hitscan';
  return 'gear';
}
