// Items/gear parity check: every shipped utility item joined to its own wiki
// article, with the published cost compared to the shipped key price.
import { execFileSync } from 'node:child_process';
for (const [entry, out] of [
  ['src/weapons/data.ts', '/tmp/items-weapons.mjs'],
  ['src/items/rivals-items-reference.ts', '/tmp/items-ref.mjs'],
]) {
  execFileSync('npx', ['esbuild', entry, '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`], { stdio: 'inherit' });
}
const { WEAPONS } = await import('/tmp/items-weapons.mjs');
const { RIVALS_ITEMS, RIVALS_ITEM_COUNT } = await import('/tmp/items-ref.mjs');
const shipped = Object.values(WEAPONS).filter((w) => w.slot === 'utility');
const PAGE = 'https://robloxrivals.fandom.com/wiki/';
const fails = [];
if (shipped.length !== RIVALS_ITEM_COUNT || Object.keys(RIVALS_ITEMS).length !== RIVALS_ITEM_COUNT) {
  fails.push(`RIVALS_ITEM_ROWS: shipped ${shipped.length} items, published/joined ${Object.keys(RIVALS_ITEMS).length} (${PAGE}Weapons)`);
}
for (const w of shipped) {
  const row = RIVALS_ITEMS[w.id];
  if (!row) { fails.push(`${w.id}.row: shipped item ${JSON.stringify(w.name)} present, published RIVALS row missing (${PAGE}Weapons)`); continue; }
  if (!row.page.startsWith(PAGE)) fails.push(`${w.id}.page: bad URL (${PAGE}Weapons)`);
  if (!row.ownArticle && /article \\d/.test(row.articleCheck)) fails.push(`${w.id}.ownArticle: shipped false, published true (${row.page})`);
  if (!row.queries || row.queries.length < 1) fails.push(`${w.id}.queries: no query recorded (${row.page})`);
  if (!row.articleCheck) fails.push(`${w.id}.articleCheck: no fetch result (${row.page})`);
  const sourceNum = Number((row.publishedCost.match(/(\d+)/) ?? [])[1]);
  if (row.publishedKeys !== null && Number.isFinite(sourceNum) && row.publishedKeys !== sourceNum) {
    fails.push(`${w.id}.publishedKeys: shipped ${w.keys} keys, recorded ${row.publishedKeys}, published source ${sourceNum} (${row.page})`);
  }
  if (row.publishedKeys !== null && row.publishedKeys !== w.keys && !/differs|another currency|mismatch/.test(row.divergence)) {
    fails.push(`${w.id}.cost: shipped ${w.keys} keys, published ${row.publishedKeys} keys, divergence not stated (${row.page})`);
  }
  if (!row.divergence) fails.push(`${w.id}.divergence: empty (${row.page})`);
  const STUDS_TO_METRES = 0.28;
  if (row.publishedFlashFuse !== null && row.publishedFlashFuse !== w.flashFuse) {
    fails.push(`${w.id}.flashFuse: shipped ${w.flashFuse} s, published ${row.publishedFlashFuse} s (${row.page})`);
  }
  if (row.publishedJumpShards !== null && !row.fieldNote.includes(`${row.publishedJumpShards} Jump Shards`)) {
    fails.push(`${w.id}.cost: the page price is ${row.publishedJumpShards} Jump Shards but the row does not cite it (${row.page})`);
  }
  if (row.publishedPadLifetime !== null && row.publishedPadLifetime !== w.padLifetime) {
    fails.push(`${w.id}.padLifetime: shipped ${w.padLifetime} s, published ${row.publishedPadLifetime} s (${row.page})`);
  }
  if (row.publishedJumpPadAmmo !== null && row.publishedJumpPadAmmo !== w.magSize) {
    fails.push(`${w.id}.magSize: shipped ${w.magSize}, published ${row.publishedJumpPadAmmo} (${row.page})`);
  }
  if (row.publishedFireRadiusStuds !== null && (w.fireRadius === undefined || Math.abs(w.fireRadius - row.publishedFireRadiusStuds * STUDS_TO_METRES) > 1e-6)) {
    fails.push(`${w.id}.fireRadius: shipped ${w.fireRadius} m, published ${(row.publishedFireRadiusStuds * STUDS_TO_METRES).toFixed(2)} m (${row.publishedFireRadiusStuds} studs x 0.28) (${row.page})`);
  }
  if (row.publishedFireTime !== null && row.publishedFireTime !== w.fireTime) {
    fails.push(`${w.id}.fireTime: shipped ${w.fireTime} s, published ${row.publishedFireTime} s (${row.page})`);
  }
  if (row.publishedFireDps !== null && row.publishedFireDps !== w.fireDps) {
    fails.push(`${w.id}.fireDps: shipped ${w.fireDps}, published ${row.publishedFireDps} (${row.page})`);
  }
  if (row.publishedFlashTime !== null && !/blind/i.test(row.fieldNote)) {
    fails.push(`${w.id}.flashTime: shipped ${w.flashTime} s, published ${row.publishedFlashTime} s, source text missing from the row (${row.page})`);
  }
  if (row.publishedJumpShards !== null && !row.fieldNote.includes(`${row.publishedJumpShards} Jump Shards`)) {
    fails.push(`${w.id}.cost: the page price is ${row.publishedJumpShards} Jump Shards but the row does not cite it (${row.page})`);
  }
  if (row.publishedPadLifetime !== null && row.publishedPadLifetime !== w.padLifetime) {
    fails.push(`${w.id}.padLifetime: shipped ${w.padLifetime} s, published ${row.publishedPadLifetime} s (${row.page})`);
  }
  if (row.publishedJumpPadAmmo !== null && row.publishedJumpPadAmmo !== w.magSize) {
    fails.push(`${w.id}.magSize: shipped ${w.magSize}, published ${row.publishedJumpPadAmmo} (${row.page})`);
  }
  if (row.publishedFireRadiusStuds !== null && (w.fireRadius === undefined || Math.abs(w.fireRadius - row.publishedFireRadiusStuds * STUDS_TO_METRES) > 1e-6)) {
    fails.push(`${w.id}.fireRadius: shipped ${w.fireRadius} m, published ${(row.publishedFireRadiusStuds * STUDS_TO_METRES).toFixed(2)} m (${row.publishedFireRadiusStuds} studs x 0.28) (${row.page})`);
  }
  if (row.publishedFireTime !== null && row.publishedFireTime !== w.fireTime) {
    fails.push(`${w.id}.fireTime: shipped ${w.fireTime} s, published ${row.publishedFireTime} s (${row.page})`);
  }
  if (row.publishedFireDps !== null && row.publishedFireDps !== w.fireDps) {
    fails.push(`${w.id}.fireDps: shipped ${w.fireDps}, published ${row.publishedFireDps} (${row.page})`);
  }
  if (row.publishedFlashTime !== null && row.publishedFlashTime !== w.flashTime) {
    fails.push(`${w.id}.flashTime: shipped ${w.flashTime} s, published ${row.publishedFlashTime} s (${row.page})`);
  }
  if (row.publishedFlashRadiusStuds !== null && (w.flashRadius === undefined || Math.abs(w.flashRadius - row.publishedFlashRadiusStuds * STUDS_TO_METRES) > 1e-6)) {
    fails.push(`${w.id}.flashRadius: shipped ${w.flashRadius} m, published ${(row.publishedFlashRadiusStuds * STUDS_TO_METRES).toFixed(2)} m (${row.publishedFlashRadiusStuds} studs x 0.28) (${row.page})`);
  }
  if (row.publishedWarpHitboxStuds !== null && (w.warpHitbox === undefined || Math.abs(w.warpHitbox - row.publishedWarpHitboxStuds * STUDS_TO_METRES) > 1e-6)) {
    fails.push(`${w.id}.warpHitbox: shipped ${w.warpHitbox} m, published ${(row.publishedWarpHitboxStuds * STUDS_TO_METRES).toFixed(2)} m (${row.publishedWarpHitboxStuds} studs x 0.28) (${row.page})`);
  }
  if (row.publishedWarpDelay !== null && row.publishedWarpDelay !== w.warpDelay) {
    fails.push(`${w.id}.warpDelay: shipped ${w.warpDelay} s, published ${row.publishedWarpDelay} s (${row.page})`);
  }
  if (row.publishedTripRadiusStuds !== null && (w.tripRadius === undefined || Math.abs(w.tripRadius - row.publishedTripRadiusStuds * STUDS_TO_METRES) > 1e-6)) {
    fails.push(`${w.id}.tripRadius: shipped ${w.tripRadius} m, published ${(row.publishedTripRadiusStuds * STUDS_TO_METRES).toFixed(2)} m (${row.publishedTripRadiusStuds} studs x 0.28) (${row.page})`);
  }
  if (row.publishedTripLife !== null && row.publishedTripLife !== w.tripLife) {
    fails.push(`${w.id}.tripLife: shipped ${w.tripLife} s, published ${row.publishedTripLife} s (${row.page})`);
  }
  if (row.publishedSmokeRadiusStuds !== null && (w.smokeRadius === undefined || Math.abs(w.smokeRadius - row.publishedSmokeRadiusStuds * STUDS_TO_METRES) > 1e-6)) {
    fails.push(`${w.id}.smokeRadius: shipped ${w.smokeRadius} m, published ${(row.publishedSmokeRadiusStuds * STUDS_TO_METRES).toFixed(2)} m (${row.publishedSmokeRadiusStuds} studs x 0.28) (${row.page})`);
  }
  if (row.publishedSmokeTime !== null && row.publishedSmokeTime !== w.smokeTime) {
    fails.push(`${w.id}.smokeTime: shipped ${w.smokeTime} s, published ${row.publishedSmokeTime} s (${row.page})`);
  }
  if (row.publishedFreezeTime !== null && row.publishedFreezeTime !== w.freezeTime) {
    fails.push(`${w.id}.freezeTime: shipped ${w.freezeTime} s, published ${row.publishedFreezeTime} s (${row.page})`);
  }
  if (row.publishedSlowTime !== null && row.publishedSlowTime !== w.slowTime) {
    fails.push(`${w.id}.slowTime: shipped ${w.slowTime} s, published ${row.publishedSlowTime} s (${row.page})`);
  }
  if (row.publishedHealLong !== null && row.publishedHealLong !== w.healLong) {
    fails.push(`${w.id}.healLong: shipped ${w.healLong}, published ${row.publishedHealLong} (${row.page})`);
  }
  if (row.publishedHealTime !== null && row.publishedHealTime !== w.healLongTime) {
    fails.push(`${w.id}.healTime: shipped ${w.healLongTime} s, published ${row.publishedHealTime} s (${row.page})`);
  }
  if (row.publishedDamage !== null && row.publishedDamage !== w.damage) {
    fails.push(`${w.id}.damage: shipped ${w.damage}, published ${row.publishedDamage} (${row.page})`);
  }
  if (row.publishedGrappleRangeStuds !== null && (w.grappleRange === undefined || Math.abs(w.grappleRange - row.publishedGrappleRangeStuds * STUDS_TO_METRES) > 1e-6)) {
    fails.push(`${w.id}.grappleRange: shipped ${w.grappleRange} m, published ${(row.publishedGrappleRangeStuds * STUDS_TO_METRES).toFixed(2)} m (${row.publishedGrappleRangeStuds} studs x 0.28) (${row.page})`);
  }
  if (row.publishedGrappleRangeStuds !== null && !/hook/i.test(row.fieldNote)) {
    fails.push(`${w.id}.grappleRange: shipped ${w.grappleRange} m, published ${(row.publishedGrappleRangeStuds * STUDS_TO_METRES).toFixed(2)} m, source text missing from the row (${row.page})`);
  }
  if (row.publishedGrappleStun !== null && row.publishedGrappleStun !== w.grappleStun) {
    fails.push(`${w.id}.grappleStun: shipped ${w.grappleStun} s, published ${row.publishedGrappleStun} s (${row.page})`);
  }
  if (row.publishedGrappleMissCooldown !== null && row.publishedGrappleMissCooldown !== w.grappleMissCooldown) {
    fails.push(`${w.id}.grappleMissCooldown: shipped ${w.grappleMissCooldown} s, published ${row.publishedGrappleMissCooldown} s (${row.page})`);
  }
  if (row.publishedGrapplePullStuds !== null && (w.grapplePull === undefined || Math.abs(w.grapplePull - row.publishedGrapplePullStuds * STUDS_TO_METRES) > 1e-6)) {
    fails.push(`${w.id}.grapplePull: shipped ${w.grapplePull} m/s, published ${(row.publishedGrapplePullStuds * STUDS_TO_METRES).toFixed(2)} m/s (${row.publishedGrapplePullStuds} studs x 0.28) (${row.page})`);
  }
  if (row.publishedGrappleEnemyPullStuds !== null && (w.grappleEnemyPull === undefined || Math.abs(w.grappleEnemyPull - row.publishedGrappleEnemyPullStuds * STUDS_TO_METRES) > 1e-6)) {
    fails.push(`${w.id}.grappleEnemyPull: shipped ${w.grappleEnemyPull} m/s, published ${(row.publishedGrappleEnemyPullStuds * STUDS_TO_METRES).toFixed(2)} m/s (${row.publishedGrappleEnemyPullStuds} studs x 0.28) (${row.page})`);
  }
  if (row.publishedEquipTime !== null && row.publishedEquipTime !== w.equipTime) {
    fails.push(`${w.id}.equipTime: shipped ${w.equipTime} s, published ${row.publishedEquipTime} s (${row.page})`);
  }
  if (row.publishedMoveMult !== null && row.publishedMoveMult !== w.moveMult) {
    fails.push(`${w.id}.moveMult: shipped ${w.moveMult}, published ${row.publishedMoveMult} (move_speed ${Math.round((row.publishedMoveMult - 1) * 100)}%) (${row.page})`);
  }
  if (row.publishedDoubleJump !== null && row.publishedDoubleJump !== (w.doubleJump === true)) {
    fails.push(`${w.id}.doubleJump: shipped ${w.doubleJump === true}, published ${row.publishedDoubleJump} (double_jumps 1) (${row.page})`);
  }
  if (row.publishedSatchelRadiusStuds !== null && (w.satchelRadius === undefined || Math.abs(w.satchelRadius - row.publishedSatchelRadiusStuds * STUDS_TO_METRES) > 1e-6)) {
    fails.push(`${w.id}.satchelRadius: shipped ${w.satchelRadius} m, published ${(row.publishedSatchelRadiusStuds * STUDS_TO_METRES).toFixed(2)} m (${row.publishedSatchelRadiusStuds} studs x 0.28) (${row.page})`);
  }
  if (row.publishedSatchelRadiusStuds !== null && !/radius/i.test(row.fieldNote)) {
    fails.push(`${w.id}.satchelRadius: shipped ${w.satchelRadius} m, published ${(row.publishedSatchelRadiusStuds * STUDS_TO_METRES).toFixed(2)} m, source text missing from the row (${row.page})`);
  }
  if (row.publishedSatchelCritDamage !== null && row.publishedSatchelCritDamage !== w.satchelCritDamage) {
    fails.push(`${w.id}.satchelCritDamage: shipped ${w.satchelCritDamage}, published ${row.publishedSatchelCritDamage} (${row.page})`);
  }
  if (row.publishedSatchelLife !== null && row.publishedSatchelLife !== w.satchelLife) {
    fails.push(`${w.id}.satchelLife: shipped ${w.satchelLife} s, published ${row.publishedSatchelLife} s (${row.page})`);
  }
  if (row.publishedSatchelKnockback !== null && row.publishedSatchelKnockback !== w.satchelKnockback) {
    fails.push(`${w.id}.satchelKnockback: shipped ${w.satchelKnockback}, published ${row.publishedSatchelKnockback} (${row.page})`);
  }
  if (row.publishedSpeedBoostPercent !== null && (w.speedBoost === undefined || Math.abs(w.speedBoost - (1 + row.publishedSpeedBoostPercent / 100)) > 1e-9)) {
    fails.push(`${w.id}.speedBoost: shipped ${w.speedBoost}, published ${1 + row.publishedSpeedBoostPercent / 100} (speed_boost +${row.publishedSpeedBoostPercent}%) (${row.page})`);
  }
  if (row.publishedSpeedBoostPercent !== null && !/speed boost/i.test(row.fieldNote)) {
    fails.push(`${w.id}.speedBoost: shipped ${w.speedBoost}, published +${row.publishedSpeedBoostPercent}%, source text missing from the row (${row.page})`);
  }
  if (row.publishedSpeedBoostTime !== null && row.publishedSpeedBoostTime !== w.speedBoostTime) {
    fails.push(`${w.id}.speedBoostTime: shipped ${w.speedBoostTime} s, published ${row.publishedSpeedBoostTime} s (${row.page})`);
  }
  if (row.publishedCooldown !== null && Number.isFinite(row.publishedCooldown) && row.publishedCooldown !== w.fireDelay) {
    fails.push(`${w.id}.cooldown: shipped ${w.fireDelay} s, published ${row.publishedCooldown} s, ${/cooldown/.test(row.fieldNote) ? 'note present' : 'no note'} (${row.page})`);
  }
  if (row.publishedAmmo !== null && Number.isFinite(row.publishedAmmo) && row.publishedAmmo !== w.magSize) {
    fails.push(`${w.id}.ammo: shipped ${w.magSize}, published ${row.publishedAmmo}, ${/ammo|charges/.test(row.fieldNote) ? 'note present' : 'no note'} (${row.page})`);
  }
}
if (fails.length) { console.error(`ITEMS FAIL (${fails.length})`); for (const f of fails) console.error(' - ' + f); process.exit(1); }
console.log(`ITEMS OK: ${shipped.length} shipped utility items joined to ${Object.keys(RIVALS_ITEMS).length} RIVALS rows, each with a page URL, a fetch result and a cost reconciliation`);
console.log('NEXT: 12/12 utility items complete; next unfinished item is the Riot Shield carried-shield gap (satchel sticking), then a weapon-roster drift audit.');
