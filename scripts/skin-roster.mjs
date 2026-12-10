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
const { RIVALS_SKINS, RIVALS_SKIN_TOTAL, RIVALS_SKIN_TABLE_ROWS, RIVALS_ARTICLE_COUNT, RIVALS_SKIN_TIERS } = await import('/tmp/rivalsskins.mjs');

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
  if (!ref) { fails.push(`${id}.row: shipped skin ${JSON.stringify(s.name)} present, published RIVALS row missing (https://robloxrivals.fandom.com/wiki/Skins)`); continue; }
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
  fails.push(
    `RIVALS_SKIN_ROWS: shipped ${shipped.size} skins, published/joined ${rivalsCount} (https://robloxrivals.fandom.com/wiki/Skins)`,
  );
}
for (const [id, s] of shipped) {
  const row = RIVALS_SKINS[id];
  if (!row) {
    fails.push(
      `${id}.row: shipped skin ${JSON.stringify(s.name)} present, published RIVALS row missing (https://robloxrivals.fandom.com/wiki/Skins)`,
    );
    continue;
  }
  if (row.name !== s.name) {
    fails.push(`${id}.name: shipped ${JSON.stringify(s.name)}, published ${JSON.stringify(row.name)} (${row.page})`);
  }
  if (!row.page || !row.page.startsWith('https://robloxrivals.fandom.com/wiki/')) {
    fails.push(`${id}.page: no source page URL`);
  }
  if (!row.divergence || row.divergence.length < 40 || !/no individual article/i.test(row.divergence)) {
    fails.push(`${id}.divergence: must carry the per-skin article evidence (${row.page})`);
  }
  if (!row.articleCheck || (row.articleCheck.match(/no article \(missing\)/g) ?? []).length < 2) {
    fails.push(`${id}.articleCheck: stored per-skin fetch evidence is incomplete (${row.page})`);
  } else if (row.ownPage !== /article \d/.test(row.articleCheck)) {
    fails.push(
      `${id}.ownPage: shipped ${row.ownPage}, published ${/article \d/.test(row.articleCheck)} (${row.page})`,
    );
  }
  if (!row.unpublished || row.unpublished.length < 10) {
    fails.push(`${id}.unpublished: must name the unpublished fields`);
  }
  if (row.listed) {
    for (const f of ['publishedTier', 'publishedWeapon', 'publishedObtainment']) {
      if (!row[f]) fails.push(`${id}.${f}: the published entry is incomplete (${row.page})`);
    }
    if (!RIVALS_SKIN_TIERS.includes(row.publishedTier)) {
      fails.push(`${id}.publishedTier: ${JSON.stringify(row.publishedTier)} is not a tier the page publishes`);
    }
    if (['Common', 'Rare', 'Legendary'].includes(row.publishedTier) && row.publishedTier !== s.rarity) {
      fails.push(
        `${id}.rarity: shipped ${JSON.stringify(s.rarity)}, published ${JSON.stringify(row.publishedTier)} (${row.page})`,
      );
    } else if (row.publishedTier !== s.rarity && !row.divergence.includes(row.publishedTier)) {
      fails.push(`${id}.divergence: must name the published tier ${row.publishedTier} (${row.page})`);
    }
  } else {
    if (!/absent/.test(row.divergence)) {
      fails.push(`${id}.divergence: an unlisted finish must state that the published list omits it (${row.page})`);
    }
  }
}
for (const id of Object.keys(RIVALS_SKINS)) {
  if (!shipped.has(id)) fails.push(`${id}: RIVALS row has no shipped skin`);
}
if (!RIVALS_SKIN_TOTAL || RIVALS_SKIN_TOTAL < 1) fails.push('RIVALS_SKIN_TOTAL: the published skin count is missing');
if (!RIVALS_SKIN_TABLE_ROWS || RIVALS_SKIN_TABLE_ROWS !== 475) {
  fails.push(`RIVALS_SKIN_TABLE_ROWS: expected the 475 listed rows, got ${RIVALS_SKIN_TABLE_ROWS}`);
}
if (!RIVALS_ARTICLE_COUNT || RIVALS_ARTICLE_COUNT < 200) {
  fails.push(`RIVALS_ARTICLE_COUNT: expected the full article list, got ${RIVALS_ARTICLE_COUNT}`);
}

if (fails.length) {
  console.error(`SKIN ROSTER FAIL (${fails.length})`);
  for (const f of fails) console.error(' - ' + f);
  process.exit(1);
}
console.log(
  `SKIN ROSTER OK: ${shipped.size} shipped skins joined by id to SKIN_REFERENCE; ` +
    `${rivalsCount} RIVALS rows (${Object.values(RIVALS_SKINS).filter((r) => r.listed).length} matching a published skin, ` +
    `${Object.values(RIVALS_SKINS).filter((r) => !r.listed).length} original) checked against ${RIVALS_ARTICLE_COUNT} article titles; ` +
    `page states ${RIVALS_SKIN_TOTAL} skins but its tables list ${RIVALS_SKIN_TABLE_ROWS}`,
);
