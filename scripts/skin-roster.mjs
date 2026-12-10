// Skin roster drift check: joins the shipped catalogue (ALL_SKINS) to the
// frozen reference by id and compares the same field set. Run: node scripts/skin-roster.mjs
import { execFileSync } from 'node:child_process';

for (const [entry, out] of [
  ['src/core/progression.ts', '/tmp/skins.mjs'],
  ['src/core/skin-reference.ts', '/tmp/skinref.mjs'],
]) {
  execFileSync('npx', ['esbuild', entry, '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`], {
    stdio: 'inherit',
  });
}
const { ALL_SKINS } = await import('/tmp/skins.mjs');
const { SKIN_REFERENCE } = await import('/tmp/skinref.mjs');

const fields = [
  'id', 'name', 'weapon', 'collection', 'rarity', 'price',
  'currency', 'passOnly', 'tagline', 'gradient', 'palette',
];
const shipped = new Map(
  ALL_SKINS.map((s) => [
    s.id,
    {
      id: s.id, name: s.name, weapon: s.weapon ?? '', collection: s.collection,
      rarity: s.rarity, price: s.price, currency: s.currency,
      passOnly: Boolean(s.passOnly), tagline: s.tagline,
      gradient: s.gradient, palette: s.palette,
    },
  ]),
);

const fails = [];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
for (const [id, s] of shipped) {
  const ref = SKIN_REFERENCE[id];
  if (!ref) { fails.push(`${id}: shipped skin has no reference entry`); continue; }
  for (const field of fields) {
    if (!same(s[field], ref[field])) {
      fails.push(`${id}.${field}: expected ${JSON.stringify(ref[field])} actual ${JSON.stringify(s[field])}`);
    }
  }
}
for (const id of Object.keys(SKIN_REFERENCE)) {
  if (!shipped.has(id)) fails.push(`${id}: reference entry has no shipped skin`);
}

if (fails.length) {
  console.error(`SKIN ROSTER FAIL (${fails.length})`);
  for (const f of fails) console.error(' - ' + f);
  process.exit(1);
}
console.log(
  `SKIN ROSTER OK: ${shipped.size} shipped skins joined by id to SKIN_REFERENCE; compared ${fields.join(', ')}`,
);
