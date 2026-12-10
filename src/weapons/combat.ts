import type { WeaponStats } from '../core/types';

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
  if (w.projectile === 'rocket') return rocketBlastDamage(w);
  if (w.freeze) return freezeBeamDamage(w);
  if (w.slot === 'melee') return meleeDamage(w, head, false);
  if (w.heal || w.throw || !w.ranged) return 0;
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
  if (w.heal || w.throw) return Math.min(MAX_HIT_DAMAGE, Math.max(0, w.damage));
  if (w.freeze) return freezeBeamDamage(w);
  if (w.slot === 'melee') return meleeDamage(w, true, w.id === 'knife');
  if (!w.ranged) return 0;
  return perHitDamage(w, true);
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
