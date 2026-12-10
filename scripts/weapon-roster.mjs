// Weapon roster parity check. Reads the real weapon table, so it cannot drift
// from a hand-copied list. Run: node scripts/weapon-roster.mjs
import { execFileSync } from 'node:child_process';

execFileSync(
  'npx',
  ['esbuild', 'src/weapons/data.ts', '--bundle', '--format=esm', '--platform=node', '--outfile=/tmp/weapons.mjs'],
  { stdio: 'inherit' },
);
execFileSync(
  'npx',
  [
    'esbuild',
    'src/weapons/rivals-reference.ts',
    '--bundle',
    '--format=esm',
    '--platform=node',
    '--outfile=/tmp/rivals-ref.mjs',
  ],
  { stdio: 'inherit' },
);

const m = await import(`/tmp/weapons.mjs?${Date.now()}`);
const W = m.WEAPONS;
const ids = Object.keys(W);
const lists = {
  primary: m.PRIMARY_IDS,
  secondary: m.SECONDARY_IDS,
  melee: m.MELEE_IDS,
  utility: m.UTILITY_IDS,
};
// Weapons whose design has no reload (the wiki lists only one ammo pool).
const NO_RELOAD = new Set([
  'minigun',
  'flamethrower',
  'energyRifle',
  'energy',
  'distortion',
  'slingshot',
  'freezeRay',
]);

const fails = [];
const seen = new Set();
for (const id of ids) {
  const w = W[id];
  const bad = (msg) => fails.push(`${id}: ${msg}`);
  if (w.id !== id) bad(`weapon id "${w.id}" does not match its key`);
  if (!lists[w.slot]) bad(`unknown slot "${w.slot}"`);
  if (!Array.isArray(lists[w.slot]) || !lists[w.slot].includes(id)) bad(`missing from ${w.slot} list`);
  for (const slot of Object.keys(lists)) {
    if (slot !== w.slot && lists[slot].includes(id)) bad(`listed in ${slot} but slot is ${w.slot}`);
  }
  seen.add(id);
  if (!(w.damage >= 0)) bad(`damage ${w.damage}`);
  // The Freeze Ray is a ranged utility whose published damage is 0: it freezes.
  if (w.ranged && !(w.damage > 0) && !w.freeze && w.id !== 'warper') bad('ranged weapon has no damage');
  if (!(w.fireDelay > 0)) bad(`fireDelay ${w.fireDelay}`);
  if (w.ranged) {
    if (!(w.magSize > 0)) bad(`magSize ${w.magSize}`);
    if (!(w.reserve >= 0)) bad(`reserve ${w.reserve}`);
    if (w.reloadTime === 0 && w.magSize !== Infinity && !NO_RELOAD.has(id)) {
      bad('a reloadable weapon has reloadTime 0');
    }
    if (!(w.reloadTime >= 0)) bad(`reloadTime ${w.reloadTime}`);
    if (w.projectile && !(w.projectileSpeed > 0)) bad('projectile without speed');
    const flat = w.falloffStart === w.falloffEnd && w.damageFar === w.damage;
    if (!w.projectile && !flat && !(w.falloffEnd > w.falloffStart)) bad('bad falloff range');
  }
  if (w.critMult !== undefined && !(w.critMult >= 1)) bad(`critMult ${w.critMult}`);
  if (w.moveMult !== undefined && !(w.moveMult > 0)) bad(`moveMult ${w.moveMult}`);
  if (w.adsFov !== undefined && !(w.adsFov > 0)) bad(`adsFov ${w.adsFov}`);
  if (!['none', 'sights', 'scope'].includes(w.ads)) bad(`ads "${w.ads}" is not an allowed value`);
  for (const f of ['burn', 'slow', 'freeze', 'heal', 'throw']) {
    if (typeof w[f] !== 'boolean') bad(`${f} is not an explicit boolean`);
  }
}

/* -------------------------------------------------------------------------- */
/* RIVALS reference join: every value the wiki states must match the table.   */
/* -------------------------------------------------------------------------- */

const { RIVALS_WEAPONS, STUDS_TO_METRES } = await import('/tmp/rivals-ref.mjs');
let compared = 0;
let unpublished = 0;
// Every weapon must have one row, and every melee row must carry its ability
// numbers or the stated divergence: nothing may be silently missing.
const referenceRows = Object.keys(RIVALS_WEAPONS).length;
if (referenceRows !== ids.length) {
  fails.push(`RIVALS reference has ${referenceRows} rows, expected ${ids.length}: every weapon needs one`);
}
for (const id of ids) {
  if (!(id in RIVALS_WEAPONS)) fails.push(`weapon ${id} has no RIVALS reference row`);
}
for (const [id, row] of Object.entries(RIVALS_WEAPONS)) {
  if (row.slot === 'melee' && (!row.abilities || row.abilities.length < 20)) {
    fails.push(`${id}: a melee row must record its published ability numbers or their divergence`);
  }
}
for (const [id, row] of Object.entries(RIVALS_WEAPONS)) {
  const w = W[id];
  if (!w) {
    fails.push(`RIVALS reference names ${id}, which is not shipped`);
    continue;
  }
  if (row.name !== w.name) fails.push(`${id}.name: shipped "${w.name}", RIVALS "${row.name}"`);
  else compared++;
  for (const field of ['slot', 'tier', 'damage', 'damageFar', 'fireDelay', 'magSize', 'reloadTime', 'pellets']) {
    if (row[field] === undefined) {
      unpublished++;
      continue;
    }
    const got = w[field];
    if (got !== row[field]) {
      fails.push(`${id}.${field}: shipped ${got}, RIVALS ${row[field]} (${row.source})`);
    } else {
      compared++;
    }
  }
  if (row.falloffStuds) {
    const [studsStart, studsEnd] = row.falloffStuds;
    const wantStart = Number((studsStart * STUDS_TO_METRES).toFixed(2));
    const wantEnd = Number((studsEnd * STUDS_TO_METRES).toFixed(2));
    if (w.falloffStart !== wantStart) {
      fails.push(`${id}.falloffStart: shipped ${w.falloffStart} m, RIVALS ${studsStart} studs = ${wantStart} m`);
    } else compared++;
    if (w.falloffEnd !== wantEnd) {
      fails.push(`${id}.falloffEnd: shipped ${w.falloffEnd} m, RIVALS ${studsEnd} studs = ${wantEnd} m`);
    } else compared++;
  }
  if (row.crit !== undefined) {
    const got = w.damage * w.critMult;
    // The wiki rounds crit damage, so allow 2% on the derived product.
    if (Math.abs(got - row.crit) / row.crit > 0.02) {
      fails.push(`${id}.crit: shipped ${got}, RIVALS ${row.crit} (${row.source})`);
    } else {
      compared++;
    }
  }
}
for (const slot of Object.keys(lists)) {
  for (const id of lists[slot]) {
    if (!seen.has(id)) fails.push(`list ${slot} names unknown weapon "${id}"`);
    else if (W[id].slot !== slot) fails.push(`list ${slot} disagrees with "${id}" slot ${W[id].slot}`);
  }
}
if (ids.length !== 49) fails.push(`roster size ${ids.length}, expected 49`);

if (fails.length) {
  console.error(`WEAPON ROSTER FAIL (${fails.length})`);
  for (const f of fails) console.error(' - ' + f);
  process.exit(1);
}
console.log(
  `WEAPON ROSTER OK: ${ids.length} weapons, all slots and stats valid; ` +
    `${compared} values joined to the sourced RIVALS reference ` +
    `(${Object.keys(RIVALS_WEAPONS).length} weapons, ${unpublished} fields the wiki does not publish)`,
);
