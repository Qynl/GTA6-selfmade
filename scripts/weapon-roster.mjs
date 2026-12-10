// Weapon roster parity check. Reads the real weapon table, so it cannot drift
// from a hand-copied list. Run: node scripts/weapon-roster.mjs
import { execFileSync } from 'node:child_process';

execFileSync(
  'npx',
  ['esbuild', 'src/weapons/data.ts', '--bundle', '--format=esm', '--platform=node', '--outfile=/tmp/weapons.mjs'],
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
const expected = {
  grenadeLauncher: { damage: 88, slot: 'primary' },
  flamethrower: { damage: 16, slot: 'primary' },
  gunblade: { damage: 40, slot: 'primary' },
  riotShield: { damage: 40, slot: 'melee' },
  freezeRay: { damage: 7, slot: 'utility' },
};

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
  if (w.ranged && !(w.damage > 0)) bad('ranged weapon has no damage');
  if (!(w.fireDelay > 0)) bad(`fireDelay ${w.fireDelay}`);
  if (w.ranged) {
    if (!(w.magSize > 0)) bad(`magSize ${w.magSize}`);
    if (!(w.reserve >= 0)) bad(`reserve ${w.reserve}`);
    if (!(w.reloadTime > 0)) bad(`reloadTime ${w.reloadTime}`);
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
  const e = expected[id];
  if (e) {
    if (w.damage !== e.damage) bad(`damage ${w.damage} != RIVALS ${e.damage}`);
    if (w.slot !== e.slot) bad(`slot ${w.slot} != RIVALS ${e.slot}`);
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
    `${Object.keys(expected).length} sampled RIVALS damage/slot values match (wiki values, not full parity)`,
);
