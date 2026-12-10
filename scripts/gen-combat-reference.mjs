// Generates src/weapons/combat-reference.ts from the shipped weapon table and
// the real firing code. Damage fields come from combat.ts (the same module the
// game calls); time-to-kill is measured by firing the real WeaponSystem through
// src/weapons/combat-rig.ts. Builds in memory and writes only after every
// weapon resolves.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const bundle = (entry, out) =>
  execFileSync(
    'npx',
    ['esbuild', entry, '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`],
    { stdio: 'inherit' },
  );
for (const [entry, out] of [
  ['src/core/config.ts', '/tmp/cg-tune.mjs'],
  ['src/weapons/data.ts', '/tmp/cg-data.mjs'],
  ['src/weapons/combat.ts', '/tmp/cg-combat.mjs'],
  ['src/weapons/combat-rig.ts', '/tmp/cg-rig.mjs'],
]) {
  bundle(entry, out);
}

const stamp = Date.now();
const { TUNING } = await import(`/tmp/cg-tune.mjs?${stamp}`);
const { WEAPONS } = await import(`/tmp/cg-data.mjs?${stamp}`);
const combat = await import(`/tmp/cg-combat.mjs?${stamp}`);
const { measureKill, measureThrowHit, measureThrowKill, rigDistanceFor } = await import(
  `/tmp/cg-rig.mjs?${stamp}`
);

const HP = TUNING.maxHealth;
const dt = TUNING.fixedStep;
const round = (n, digits = 4) => Number(n.toFixed(digits));
const finiteOrNull = (n) => (Number.isFinite(n) ? n : null);

/** Kinds that resolve damage on the trigger, and so can be timed. */
const TIMED = new Set(['hitscan', 'burn', 'projectile', 'melee', 'freeze']);

/** Why a row has no trigger TTK: every empty row must say so. */
function reasonFor(w, kind) {
  if (w.speedBoost) return 'no damage to time: it grants a speed boost to the player';
  if (w.heal) {
    return w.id === 'warHorn'
      ? 'no damage to time: it grants a speed boost to the player'
      : 'no damage to time: it only heals the player';
  }
  if (w.id === 'flashbang') return 'no damage to time: the flash and shake have no health effect';
  if (w.id === 'freezeRay') return 'no damage to time: one charge that freezes, no hit'
  if (w.id === 'warper') return 'no damage to time: it places two linked portals';
  if (w.id === 'smoke') return 'no damage to time: the cloud only blocks sight';
  if (w.id === 'warpstone') return 'no damage to time: it teleports the thrower onto the stone';
  if (kind === 'gear') return 'no damage to time: movement only';
  return 'no damaging trigger to time';
}

const rows = {};
const missing = [];
for (const [id, w] of Object.entries(WEAPONS)) {
  const kind = combat.combatKind(w);
  const perHitBody = combat.perHitDamage(w, false);
  const perHitHead = combat.perHitDamage(w, true);
  const row = {
    id,
    name: w.name,
    slot: w.slot,
    kind,
    rigDistance: round(rigDistanceFor(id), 2),
    damage: w.damage,
    damageFar: w.damageFar,
    falloffStart: w.falloffStart,
    falloffEnd: w.falloffEnd,
    critMult: w.critMult,
    fireDelay: w.fireDelay,
    reloadTime: w.reloadTime,
    magSize: finiteOrNull(w.magSize),
    pellets: w.pellets,
    livePellets: combat.livePellets(w),
    projectiles: combat.projectilesPerTrigger(w),
    perHitBody: round(perHitBody),
    perHitHead: round(perHitHead),
    perTriggerBody: round(combat.perTriggerDamage(w, false)),
    perTriggerHead: round(combat.perTriggerDamage(w, true)),
    blastHit: null,
    blastHit1m: null,
    maxSingleHit: round(combat.maxSingleHit(w)),
    unclampedMaxSingleHit: round(combat.unclampedSingleHit(w)),
    hitsToKillBody: finiteOrNull(combat.hitsToKill(w, HP, false)),
    hitsToKillHead: finiteOrNull(combat.hitsToKill(w, HP, true)),
    ttkBodyMs: null,
    ttkHeadMs: null,
    ttkNote: '',
  };

  // A blast has no head path, so no throwable claims a head kill field.
  if (kind === 'throwable') {
    row.perHitHead = null;
    row.perTriggerHead = null;
    row.hitsToKillHead = null;
  }

  if (kind === 'throwable' && perHitBody > 0) {
    // The stone is placed over the target, so the real detonation decides the
    // number instead of the throw arc or the fuse timer.
    const result = measureThrowKill(id);
    const hit = measureThrowHit(id);
    const curve = measureThrowHit(id, 1);
    const model = combat.hitsToKill(w, HP, false);
    if (hit === null || curve === null) {
      missing.push(`${id}: the controlled detonation dealt no damage`);
    } else {
      row.blastHit = round(hit, 4);
      row.blastHit1m = round(curve, 4);
      if (!(curve < hit)) missing.push(`${id}: the blast did not fall off by 1 m`);
    }
    if (result.killedAt === null) {
      missing.push(`${id}: the real detonation did not kill the target`);
    } else if (id !== 'molotov' && result.hits !== model) {
      // A molotov adds burn ticks to the blast hits; the page publishes burn
      // dps, not an impact-hit count, so only its time-to-kill is recorded.
      missing.push(`${id}: the real detonation landed ${result.hits} hits, the damage model expects ${model}`);
    } else {
      row.ttkBodyMs = round(result.killedAt * 1000, 3);
      row.ttkHeadMs = null;
      row.ttkNote =
        'armed at the target by the rig, so the fuse is excluded; no head row because a blast has no crit';
    }
  } else if (TIMED.has(kind) && perHitBody > 0 && w.damage > 0) {
    for (const head of [false, true]) {
      const result = measureKill(id, head);
      const model = combat.hitsToKill(w, HP, head);
      if (result.killedAt === null) {
        missing.push(`${id} (${head ? 'head' : 'body'}): target did not die`);
        continue;
      }
      // The flamethrower also ticks burn damage, so its kill can land on a
      // different hit count than the direct-hit model. Its TTK is still
      // measured; every other weapon must match the model exactly.
      if (kind !== 'burn' && result.hits !== model) {
        missing.push(
          `${id} (${head ? 'head' : 'body'}): real code landed ${result.hits} hits, ` +
            `the damage model expects ${model}`,
        );
        continue;
      }
      row[head ? 'ttkHeadMs' : 'ttkBodyMs'] = round(result.killedAt * 1000, 3);
    }
    row.ttkNote = 'measured from the first trigger to the killing hit';
  } else {
    row.ttkNote = reasonFor(w, kind);
  }

  rows[id] = row;
}

if (missing.length) {
  console.error(`combat reference generation failed (${missing.length})`);
  for (const m of missing) console.error(' - ' + m);
  process.exit(1);
}
if (!Object.keys(rows).length) {
  console.error('combat reference generation failed: WEAPONS is empty');
  process.exit(1);
}

const body = Object.values(rows)
  .map(
    (r) => `  ${JSON.stringify(r.id)}: {
    id: ${JSON.stringify(r.id)}, name: ${JSON.stringify(r.name)}, slot: ${JSON.stringify(r.slot)},
    kind: ${JSON.stringify(r.kind)}, rigDistance: ${r.rigDistance},
    damage: ${r.damage}, damageFar: ${r.damageFar},
    falloffStart: ${r.falloffStart}, falloffEnd: ${r.falloffEnd}, critMult: ${r.critMult},
    fireDelay: ${r.fireDelay}, reloadTime: ${r.reloadTime},
    magSize: ${r.magSize === null ? 'null' : r.magSize}, pellets: ${r.pellets},
    livePellets: ${r.livePellets}, projectiles: ${r.projectiles},
    perHitBody: ${r.perHitBody}, perHitHead: ${r.perHitHead === null ? 'null' : r.perHitHead},
    perTriggerBody: ${r.perTriggerBody}, perTriggerHead: ${r.perTriggerHead === null ? 'null' : r.perTriggerHead},
    blastHit: ${r.blastHit === null ? 'null' : r.blastHit},
    blastHit1m: ${r.blastHit1m === null ? 'null' : r.blastHit1m},
    maxSingleHit: ${r.maxSingleHit}, unclampedMaxSingleHit: ${r.unclampedMaxSingleHit},
    hitsToKillBody: ${r.hitsToKillBody === null ? 'null' : r.hitsToKillBody},
    hitsToKillHead: ${r.hitsToKillHead === null ? 'null' : r.hitsToKillHead},
    ttkBodyMs: ${r.ttkBodyMs === null ? 'null' : r.ttkBodyMs},
    ttkHeadMs: ${r.ttkHeadMs === null ? 'null' : r.ttkHeadMs},
    ttkNote: ${JSON.stringify(r.ttkNote)},
  },`,
  )
  .join('\n');

const out = `// Generated by scripts/gen-combat-reference.mjs from the shipped weapon table
// (src/weapons/data.ts) and the real firing code (src/weapons/system.ts through
// src/weapons/combat-rig.ts). No RIVALS combat source exists in this repo.
//
// Proven from shipped code: the damage numbers, headshot multipliers, falloff
// range and floor, fire interval, reload time, magazine and pellet counts, the
// hit and trigger damage those produce, the single-hit ceiling, and the
// time-to-kill measured by firing the real WeaponSystem at a target inside the
// weapon's falloff start (2.5 m for melee); rigDistance records that range. A
// hit is one bullet, pellet, bolt or swing; TTK runs from
// the first trigger to the killing hit, with reloads and burst spacing
// included. The four damaging throwables are measured by throwing the real
// item and detonating it over the target, so the blast code decides the
// number; blastHit is the damage that detonation actually applied at the
// chest, read from the target's health, and blastHit1m is the same blast 1 m
// to the side, so the distance curve is frozen too. A blast has no head path,
// so the throwable head fields are null. Support gear, movement gear, the
// flashbang, the smoke and the Warpstone have no damage, so their TTK is null
// and ttkNote says why.
//
// Unverifiable without a RIVALS source: whether these numbers match RIVALS.
// The weapon table itself is the wiki-synced data in data.ts.
export const COMBAT_CAP = ${combat.MAX_HIT_DAMAGE};
export interface CombatReferenceEntry {
  id: string;
  name: string;
  slot: string;
  kind: string;
  rigDistance: number;
  damage: number;
  damageFar: number;
  falloffStart: number;
  falloffEnd: number;
  critMult: number;
  fireDelay: number;
  reloadTime: number;
  magSize: number | null;
  pellets: number;
  livePellets: number;
  projectiles: number;
  perHitBody: number;
  /** Null for throwables: a blast has no head path. */
  perHitHead: number | null;
  perTriggerBody: number;
  perTriggerHead: number | null;
  /** Single-hit damage the real controlled detonation applied; null for non-throwables. */
  blastHit: number | null;
  /** The same blast 1 m from the chest, freezing the distance curve. */
  blastHit1m: number | null;
  maxSingleHit: number;
  unclampedMaxSingleHit: number;
  hitsToKillBody: number | null;
  hitsToKillHead: number | null;
  ttkBodyMs: number | null;
  ttkHeadMs: number | null;
  /** Why the row has no TTK, or how the TTK was measured. Never empty. */
  ttkNote: string;
}
export const COMBAT_REFERENCE: Record<string, CombatReferenceEntry> = {
${body}
};
`;
writeFileSync('src/weapons/combat-reference.ts', out);
const timed = Object.values(rows).filter((r) => r.ttkBodyMs !== null).length;
console.log(
  `wrote ${Object.keys(rows).length} weapons (${timed} with a measured trigger TTK, ` +
    `${Object.keys(rows).length - timed} fuse/placement dependent)`,
);
