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
const { createCombatRig } = await import(`/tmp/cg-rig.mjs?${stamp}`);

const HP = TUNING.maxHealth;
const dt = TUNING.fixedStep;
const round = (n, digits = 4) => Number(n.toFixed(digits));
const finiteOrNull = (n) => (Number.isFinite(n) ? n : null);

/** Kinds that resolve damage on the trigger, and so can be timed. */
const TIMED = new Set(['hitscan', 'burn', 'projectile', 'melee', 'freeze']);

/**
 * Point-blank for the weapon: inside its falloff start, so the measured kill
 * matches the point-blank damage the reference freezes.
 */
function rigDistance(w, kind) {
  if (kind === 'melee') return 2.5;
  return Math.min(4, Math.max(1.2, w.falloffStart - 0.5));
}

function measure(id, head, distance) {
  const rig = createCombatRig(id, {
    distance,
    head,
    botY: head ? 0 : 0.6,
    hp: HP,
    playerHealth: 50,
  });
  const result = rig.fireUntilDead(20);
  return { rig, result };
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
    rigDistance: round(rigDistance(w, kind), 2),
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
    maxSingleHit: round(combat.maxSingleHit(w)),
    hitsToKillBody: finiteOrNull(combat.hitsToKill(w, HP, false)),
    hitsToKillHead: finiteOrNull(combat.hitsToKill(w, HP, true)),
    ttkBodyMs: null,
    ttkHeadMs: null,
  };

  if (TIMED.has(kind) && perHitBody > 0) {
    for (const head of [false, true]) {
      const { result } = measure(id, head, row.rigDistance);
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
    perHitBody: ${r.perHitBody}, perHitHead: ${r.perHitHead},
    perTriggerBody: ${r.perTriggerBody}, perTriggerHead: ${r.perTriggerHead},
    maxSingleHit: ${r.maxSingleHit},
    hitsToKillBody: ${r.hitsToKillBody === null ? 'null' : r.hitsToKillBody},
    hitsToKillHead: ${r.hitsToKillHead === null ? 'null' : r.hitsToKillHead},
    ttkBodyMs: ${r.ttkBodyMs === null ? 'null' : r.ttkBodyMs},
    ttkHeadMs: ${r.ttkHeadMs === null ? 'null' : r.ttkHeadMs},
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
// included. Throwables, support gear and movement gear have no trigger TTK
// (their effect depends on the fuse or the placement), so those stay null.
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
  perHitHead: number;
  perTriggerBody: number;
  perTriggerHead: number;
  maxSingleHit: number;
  hitsToKillBody: number | null;
  hitsToKillHead: number | null;
  ttkBodyMs: number | null;
  ttkHeadMs: number | null;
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
