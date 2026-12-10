// Skin roster drift check: joins the shipped catalogue (ALL_SKINS) to the
// frozen reference by id and compares the same field set. Run: node scripts/skin-roster.mjs
import { execFileSync } from 'node:child_process';

for (const [entry, out] of [
  ['src/core/progression.ts', '/tmp/skins.mjs'],
  ['src/core/skin-reference.ts', '/tmp/skinref.mjs'],
  ['src/cosmetics/rivals-skins-reference.ts', '/tmp/rivalsskins.mjs'],
]) {
  execFileSync('npx', ['esbuild', entry, '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`], {
    stdio: 'inherit',
  });
}
const { ALL_SKINS } = await import('/tmp/skins.mjs');
const { SKIN_REFERENCE } = await import('/tmp/skinref.mjs');
const { RIVALS_SKINS, RIVALS_SKIN_TOTAL, RIVALS_SKIN_TIERS } = await import('/tmp/rivalsskins.mjs');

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

// RIVALS parity layer: one sourced row per shipped skin.
const rivalsCount = Object.keys(RIVALS_SKINS).length;
if (rivalsCount !== shipped.size) {
  fails.push(`RIVALS skin reference has ${rivalsCount} rows, expected ${shipped.size}`);
}
for (const [id, s] of shipped) {
  const row = RIVALS_SKINS[id];
  if (!row) {
    fails.push(`${id}: shipped skin has no RIVALS reference row`);
    continue;
  }
  if (row.name !== s.name) {
    fails.push(`${id}.name: shipped ${JSON.stringify(s.name)}, published ${JSON.stringify(row.name)} (${row.page})`);
  }
  if (!row.page || !row.page.startsWith('https://robloxrivals.fandom.com/wiki/')) {
    fails.push(`${id}.page: no source page URL`);
  }
  if (!row.divergence || row.divergence.length < 40 || !/no page/i.test(row.divergence)) {
    fails.push(`${id}.divergence: must state that the wiki has no page of its own for this finish`);
  }
  if (!row.unpublished || row.unpublished.length < 10) {
    fails.push(`${id}.unpublished: must name the unpublished fields`);
  }
  if (!RIVALS_SKIN_TIERS.includes(s.rarity)) {
    // A tier RIVALS does not publish: the row must say so and must not claim one.
    if (row.publishedRarity !== undefined) {
      fails.push(`${id}.publishedRarity: shipped tier ${s.rarity} is not a RIVALS tier (${row.page})`);
    }
    if (!row.divergence.includes('no ' + s.rarity + ' tier')) {
      fails.push(`${id}.divergence: must name the ${s.rarity} tier conflict (${row.page})`);
    }
  } else if (row.publishedRarity !== s.rarity) {
    fails.push(
      `${id}.rarity: shipped ${JSON.stringify(s.rarity)}, published ${JSON.stringify(row.publishedRarity)} (${row.page})`,
    );
  }
}
for (const id of Object.keys(RIVALS_SKINS)) {
  if (!shipped.has(id)) fails.push(`${id}: RIVALS row has no shipped skin`);
}
if (!RIVALS_SKIN_TOTAL || RIVALS_SKIN_TOTAL < 1) fails.push('RIVALS_SKIN_TOTAL: the published skin count is missing');

if (fails.length) {
  console.error(`SKIN ROSTER FAIL (${fails.length})`);
  for (const f of fails) console.error(' - ' + f);
  process.exit(1);
}
console.log(
  `SKIN ROSTER OK: ${shipped.size} shipped skins joined by id to SKIN_REFERENCE; ` +
    `${rivalsCount} RIVALS rows joined to the Skins index (${RIVALS_SKIN_TOTAL} published skins), with tier checks and divergences`,
);
