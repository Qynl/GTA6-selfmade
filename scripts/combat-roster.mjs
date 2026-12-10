// Combat check: joins the shipped weapon table and the real damage module to
// the frozen reference in src/weapons/combat-reference.ts, then drives the real
// WeaponSystem through src/weapons/combat-rig.ts and asserts what the code
// actually does: one-trigger damage, headshots, falloff, fire rate, reload,
// walls, the relay cap and time-to-kill.
// Run: node scripts/combat-roster.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const bundle = (entry, out) =>
  execFileSync(
    'npx',
    ['esbuild', entry, '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`],
    { stdio: 'inherit' },
  );
for (const [entry, out] of [
  ['src/core/config.ts', '/tmp/cr-tune.mjs'],
  ['src/weapons/data.ts', '/tmp/cr-data.mjs'],
  ['src/weapons/combat.ts', '/tmp/cr-combat.mjs'],
  ['src/weapons/combat-rig.ts', '/tmp/cr-rig.mjs'],
  ['src/weapons/combat-reference.ts', '/tmp/cr-ref.mjs'],
]) {
  bundle(entry, out);
}

const stamp = Date.now();
const { TUNING } = await import(`/tmp/cr-tune.mjs?v=${stamp}`);
const { WEAPONS } = await import(`/tmp/cr-data.mjs?v=${stamp}`);
const combat = await import(`/tmp/cr-combat.mjs?v=${stamp}`);
const {
  createCombatRig,
  measureKill,
  measureThrowHit,
  measureThrowKill,
  rigDistanceFor,
  throwAndDetonate,
} = await import(`/tmp/cr-rig.mjs?v=${stamp}`);
const { COMBAT_REFERENCE, COMBAT_CAP } = await import(`/tmp/cr-ref.mjs?v=${stamp}`);

const dt = TUNING.fixedStep;
const HP = TUNING.maxHealth;
const fails = [];
const passes = [];
const bad = (name, detail) => fails.push(`${name}: ${detail}`);
const ok = (name, detail) => passes.push(`${name} (${detail})`);
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const r4 = (n) => Number(n.toFixed(4));
const timed = new Set(['hitscan', 'burn', 'projectile', 'melee', 'freeze']);
const ids = Object.keys(WEAPONS);

/* -------------------------------------------------------------------------- */
/* 1. Coverage and the frozen data join                                       */
/* -------------------------------------------------------------------------- */

if (ids.length !== 49) bad('roster size', `${ids.length} weapons, expected 49`);
for (const id of ids) {
  const w = WEAPONS[id];
  const ref = COMBAT_REFERENCE[id];
  if (!ref) {
    bad(id, 'shipped weapon has no combat reference');
    continue;
  }
  const headless = combat.combatKind(w) === 'throwable';
  const expected = {
    name: w.name,
    slot: w.slot,
    kind: combat.combatKind(w),
    rigDistance: Number(rigDistanceFor(id).toFixed(2)),
    damage: w.damage,
    damageFar: w.damageFar,
    falloffStart: w.falloffStart,
    falloffEnd: w.falloffEnd,
    critMult: w.critMult,
    fireDelay: w.fireDelay,
    reloadTime: w.reloadTime,
    magSize: Number.isFinite(w.magSize) ? w.magSize : null,
    pellets: w.pellets,
    livePellets: combat.livePellets(w),
    projectiles: combat.projectilesPerTrigger(w),
    perHitBody: r4(combat.perHitDamage(w, false)),
    perHitHead: headless ? null : r4(combat.perHitDamage(w, true)),
    perTriggerBody: r4(combat.perTriggerDamage(w, false)),
    perTriggerHead: headless ? null : r4(combat.perTriggerDamage(w, true)),
    maxSingleHit: r4(combat.maxSingleHit(w)),
    unclampedMaxSingleHit: r4(combat.unclampedSingleHit(w)),
    hitsToKillBody: Number.isFinite(combat.hitsToKill(w, HP, false))
      ? combat.hitsToKill(w, HP, false)
      : null,
    hitsToKillHead: headless
      ? null
      : Number.isFinite(combat.hitsToKill(w, HP, true))
        ? combat.hitsToKill(w, HP, true)
        : null,
  };
  for (const [field, want] of Object.entries(expected)) {
    const got = ref[field];
    if (JSON.stringify(got) !== JSON.stringify(want)) {
      bad(`${id}.${field}`, `expected ${JSON.stringify(want)} actual ${JSON.stringify(got)}`);
    }
  }
}
for (const id of Object.keys(COMBAT_REFERENCE)) {
  if (!(id in WEAPONS)) bad(id, 'reference entry has no shipped weapon');
}
ok('reference join', `${ids.length} weapons joined by id`);

/* -------------------------------------------------------------------------- */
/* 2. The relay damage cap                                                    */
/* -------------------------------------------------------------------------- */

const serverSrc = readFileSync('server/index.mjs', 'utf8');
const capMatch = serverSrc.match(/const MAX_DAMAGE = (\d+);/);
if (!capMatch) {
  bad('relay cap', 'MAX_DAMAGE not found in server/index.mjs');
} else {
  const relayCap = Number(capMatch[1]);
  if (relayCap !== COMBAT_CAP) bad('relay cap', `reference ${COMBAT_CAP} != server ${relayCap}`);
  if (combat.MAX_HIT_DAMAGE !== COMBAT_CAP) {
    bad('combat cap', `module ${combat.MAX_HIT_DAMAGE} != reference ${COMBAT_CAP}`);
  }
}
for (const [id, ref] of Object.entries(COMBAT_REFERENCE)) {
  if (ref.unclampedMaxSingleHit > COMBAT_CAP) {
    bad(
      `${id}.unclampedMaxSingleHit`,
      `${ref.unclampedMaxSingleHit} exceeds the relay cap ${COMBAT_CAP}`,
    );
  }
}
ok('damage cap', `every unclamped single hit is at or below ${COMBAT_CAP}`);

/* -------------------------------------------------------------------------- */
/* 3. Every weapon through the real trigger path                              */
/* -------------------------------------------------------------------------- */

for (const [id, ref] of Object.entries(COMBAT_REFERENCE)) {
  if (ref.kind === 'throwable' && ref.perTriggerBody > 0) {
    // Throw the real item, detonate it over the target, and compare the
    // damage the blast applied to the frozen measured value.
    const dealt = measureThrowHit(id);
    const curve = measureThrowHit(id, 1);
    if (dealt === null || curve === null) {
      bad(`${id}: blast damage`, 'the throw spent no charge or the detonation dealt no damage');
    } else if (!near(dealt, ref.blastHit, 1e-3)) {
      bad(`${id}: blast damage`, `real code dealt ${dealt}, reference ${ref.blastHit}`);
    } else if (!near(curve, ref.blastHit1m, 1e-3)) {
      bad(`${id}: blast at 1 m`, `real code dealt ${curve}, reference ${ref.blastHit1m}`);
    } else if (dealt > ref.perTriggerBody || dealt < ref.perTriggerBody * 0.99) {
      bad(`${id}: blast vs model`, `${dealt} is outside the ${ref.perTriggerBody} core value`);
    } else if (!(curve < dealt)) {
      bad(`${id}: blast curve`, `the 1 m hit ${curve} is not below the chest hit ${dealt}`);
    } else {
      ok(`${id}: blast`, `${dealt} at the chest, ${curve} at 1 m`);
    }
    continue;
  }

  if (id === 'warper') continue; // the portal test below proves it

  if (!timed.has(ref.kind) || ref.perTriggerBody <= 0) {
    // Support, movement gear and throwables: the real use path must spend a
    // charge or change the player, not dry-fire into nothing.
    const rig = createCombatRig(id, { hp: 5000, playerHealth: 40, distance: 2 });
    const before = rig.system.snapshot().ammo;
    rig.step(dt);
    const after = rig.system.snapshot().ammo;
    const spent = Number.isFinite(before) && after < before;
    const healed = rig.player.health > 40;
    const pushed = Math.hypot(rig.player.vel.x, rig.player.vel.y, rig.player.vel.z) > 0.1;
    if (!spent && !healed && !pushed) bad(`${id}: trigger`, 'the real use path did nothing');
    else ok(`${id}: trigger`, `${ref.kind}, ${spent ? 'charge spent' : healed ? 'healed' : 'moved'}`);
    continue;
  }

  for (const head of [false, true]) {
    const w = WEAPONS[id];
    const rig = createCombatRig(id, {
      distance: ref.rigDistance,
      head,
      botY: head ? 0 : 0.6,
      hp: 5000,
      playerHealth: 50,
    });
    rig.step(dt);
    const settle = ref.kind === 'projectile' ? 0.6 : w.burst > 1 ? w.burst * w.burstDelay + 0.03 : 0.03;
    for (let i = 0; i < Math.ceil(settle / dt); i++) {
      rig.step(dt, { fire: false, firePressed: false });
    }
    const dealt = 5000 - rig.bot.hp;
    const want = head ? ref.perTriggerHead : ref.perTriggerBody;
    if (!near(dealt, want, 1e-6)) {
      bad(`${id}: ${head ? 'head' : 'body'} damage`, `real code dealt ${r4(dealt)}, reference ${want}`);
    }
  }
  ok(`${id}: one trigger`, `body ${ref.perTriggerBody}, head ${ref.perTriggerHead}`);
}

/* -------------------------------------------------------------------------- */
/* 4. Falloff at range                                                        */
/* -------------------------------------------------------------------------- */

for (const [id, ref] of Object.entries(COMBAT_REFERENCE)) {
  if (ref.kind !== 'hitscan' || ref.falloffEnd >= 400 || ref.falloffEnd <= ref.falloffStart) continue;
  const w = WEAPONS[id];
  const rig = createCombatRig(id, { distance: ref.falloffEnd + 2, hp: 5000 });
  rig.step(dt);
  const settle = w.burst > 1 ? w.burst * w.burstDelay + 0.03 : 0.03;
  for (let i = 0; i < Math.ceil(settle / dt); i++) rig.step(dt, { fire: false, firePressed: false });
  const dealt = 5000 - rig.bot.hp;
  const want = w.damageFar * ref.livePellets * (w.burst > 1 ? w.burst : 1);
  if (!near(dealt, want, 1e-6)) {
    bad(`${id}: falloff`, `at ${ref.falloffEnd + 2} m dealt ${r4(dealt)}, expected ${r4(want)}`);
  } else {
    ok(`${id}: falloff`, `${r4(dealt)} at ${ref.falloffEnd + 2} m`);
  }
}

/* -------------------------------------------------------------------------- */
/* 5. Fire-rate gating and reload                                             */
/* -------------------------------------------------------------------------- */

for (const [id, seconds] of [
  ['assault', 1],
  ['sniper', 2],
  ['minigun', 1],
]) {
  const w = WEAPONS[id];
  const rig = createCombatRig(id, { hp: 100000, distance: 4 });
  const start = rig.system.snapshot().ammo;
  rig.fireFor(seconds);
  const used = start - rig.system.snapshot().ammo;
  // The gate runs on fixed steps, so a short fireDelay rounds up to whole
  // frames. The count must match that, not an unquantised seconds/fireDelay.
  const framesPerShot = Math.max(1, Math.ceil(w.fireDelay / dt - 1e-9));
  const steps = Math.round(seconds / dt);
  const expected = Math.floor((steps - 1) / framesPerShot) + 1;
  if (used !== expected) {
    bad(`${id}: fire rate`, `${used} triggers in ${seconds} s, expected ${expected}`);
  } else {
    ok(`${id}: fire rate`, `${used} triggers in ${seconds} s`);
  }
}

{
  const w = WEAPONS.assault;
  const rig = createCombatRig('assault', { hp: 100000, distance: 4 });
  while (rig.system.snapshot().ammo > 0) rig.step(dt);
  for (let i = 0; i < 60 && !rig.system.snapshot().reloading; i++) rig.step(dt);
  const during = rig.system.snapshot();
  if (during.ammo !== 0 || !during.reloading) bad('reload: start', `ammo ${during.ammo}, reloading ${during.reloading}`);
  const hpBefore = rig.bot.hp;
  const idle = { fire: false, firePressed: false };
  for (let i = 0; i < Math.round((w.reloadTime * 0.5) / dt); i++) rig.step(dt, idle);
  const mid = rig.system.snapshot();
  if (!mid.reloading || mid.ammo !== 0) bad('reload: blocking', `ammo ${mid.ammo}, reloading ${mid.reloading}`);
  if (rig.bot.hp !== hpBefore) bad('reload: shooting', `${r4(hpBefore - rig.bot.hp)} damage while reloading`);
  for (let i = 0; i < Math.round((w.reloadTime * 0.55) / dt); i++) rig.step(dt, idle);
  const done = rig.system.snapshot();
  if (done.reloading || done.ammo !== w.magSize) bad('reload: restore', `ammo ${done.ammo}, reloading ${done.reloading}`);
  if (done.reserve !== w.reserve - w.magSize) bad('reload: reserve', `reserve ${done.reserve}`);
  const hpAfter = rig.bot.hp;
  rig.step(dt);
  if (!(rig.bot.hp < hpAfter)) bad('reload: fire after reload', 'the next trigger did no damage');
  if (!fails.some((f) => f.startsWith('reload:'))) ok('reload', `blocked for ${w.reloadTime} s, then ${w.magSize} rounds`);
}

/* -------------------------------------------------------------------------- */
/* 6. No shot, bolt or swing through a wall (rockets splash by design)        */
/* -------------------------------------------------------------------------- */

for (const [id, ref] of Object.entries(COMBAT_REFERENCE)) {
  if (!timed.has(ref.kind) || ref.perTriggerBody <= 0) continue;
  if (WEAPONS[id].projectile === 'rocket') continue;
  const wallAt = 1;
  const behind = createCombatRig(id, {
    distance: Math.max(ref.rigDistance, 2),
    head: false,
    botY: 0.6,
    hp: 5000,
    wallAt,
  });
  behind.fireFor(1.2);
  if (behind.bot.hp !== 5000) {
    bad(`${id}: wall`, `${r4(5000 - behind.bot.hp)} damage through a wall at ${wallAt} m`);
  } else {
    ok(`${id}: wall`, `blocked at ${wallAt} m`);
  }
}

// The Warper must behave as a secondary gun that places linked portals.
{
  const rig = createCombatRig('warper', { distance: 6, hp: 5000, playerHealth: 50 });
  rig.step(dt);
  const first = rig.portalCount();
  for (let i = 0; i < 40; i++) rig.step(dt, { fire: false, firePressed: false });
  rig.step(dt, { fire: true, firePressed: true });
  const second = rig.portalCount();
  rig.setPortals([[0, 0, -2], [3, 0, 0]]);
  rig.placePlayer(0, 0.02, -2);
  rig.step(dt, { fire: false, firePressed: false });
  const off = Math.hypot(rig.player.pos.x - 3, rig.player.pos.z);
  if (first !== 1) bad('warper: first portal', `count ${first}`);
  else if (second !== 2) bad('warper: second portal', `count ${second}`);
  else if (off > 0.4) bad('warper: teleport', `landed ${r4(off)} m from the far portal`);
  else ok('warper: portals', 'two shots place two portals; stepping into one warps to the other');
}

// The Warpstone must actually move the player, not just spend its charge.
{
  const rig = createCombatRig('warpstone', { distance: 4, hp: 5000, playerHealth: 50 });
  const start = rig.player.pos.clone();
  const placed = throwAndDetonate(rig, 2.5, 0.2, -3.5);
  for (let i = 0; i < 4; i++) rig.step(dt, { fire: false, firePressed: false });
  const moved = rig.player.pos.distanceTo(start);
  const offStone = Math.hypot(rig.player.pos.x - 2.5, rig.player.pos.z + 3.5);
  if (!placed) bad('warpstone: teleport', 'the stone never reached the rig');
  else if (moved < 2) bad('warpstone: teleport', `the player moved only ${r4(moved)} m`);
  else if (offStone > 0.6) bad('warpstone: teleport', `the player landed ${r4(offStone)} m from the stone`);
  else ok('warpstone: teleport', `moved ${r4(moved)} m onto the stone`);
}

/* -------------------------------------------------------------------------- */
/* 7. Time-to-kill measured from the real firing code                         */
/* -------------------------------------------------------------------------- */

for (const [id, ref] of Object.entries(COMBAT_REFERENCE)) {
  if (ref.kind === 'throwable' && ref.perTriggerBody > 0) {
    const result = measureThrowKill(id);
    const got = result.killedAt === null ? null : Number((result.killedAt * 1000).toFixed(3));
    if (got !== ref.ttkBodyMs) bad(`${id}: body TTK`, `${got} ms, reference ${ref.ttkBodyMs} ms`);
    // The molotov's burn ticks add hits its impact model does not describe.
    // A charge count below the model's hit count spends every charge and still
    // cannot kill (the Satchel: 3 x 25 damage against 100 health).
    if (id !== 'molotov') {
      if (result.killedAt === null) {
        if (result.hits !== WEAPONS[id].magSize || !(ref.hitsToKillBody > result.hits)) {
          bad(
            `${id}: body hits to kill`,
            `real detonation ${result.hits}/${WEAPONS[id].magSize} charges, model ${ref.hitsToKillBody}`,
          );
        }
      } else if (result.hits !== ref.hitsToKillBody) {
        bad(`${id}: body hits to kill`, `real detonation ${result.hits}, model ${ref.hitsToKillBody}`);
      }
    }
    ok(`${id}: TTK`, `${ref.ttkBodyMs} ms, ${ref.hitsToKillBody} hits`);
    continue;
  }
  if (!timed.has(ref.kind) || ref.perHitBody <= 0) continue;
  for (const head of [false, true]) {
    const result = measureKill(id, head);
    const got = result.killedAt === null ? null : Number((result.killedAt * 1000).toFixed(3));
    const want = head ? ref.ttkHeadMs : ref.ttkBodyMs;
    if (got !== want) {
      bad(`${id}: ${head ? 'head' : 'body'} TTK`, `${got} ms, reference ${want} ms`);
    }
    const model = head ? ref.hitsToKillHead : ref.hitsToKillBody;
    if (ref.kind !== 'burn' && result.hits !== model) {
      bad(`${id}: ${head ? 'head' : 'body'} hits to kill`, `real code ${result.hits}, model ${model}`);
    }
  }
  ok(`${id}: TTK`, `body ${ref.ttkBodyMs} ms, head ${ref.ttkHeadMs} ms`);
}

/* 7b. Satchel critical charge: the surface-bound blast is measured too.      */
{
  const ref = COMBAT_REFERENCE.satchel;
  const hit = measureThrowHit('satchel', 0, true);
  const kill = measureThrowKill('satchel', HP, true);
  const ms = kill.killedAt === null ? null : Number((kill.killedAt * 1000).toFixed(3));
  if (hit === null || typeof ref.blastHitStuck !== 'number' || !near(hit, ref.blastHitStuck, 1e-3)) {
    bad('satchel: stuck blast', `real code dealt ${hit}, reference ${ref.blastHitStuck}`);
  } else if (!(hit > (ref.blastHit ?? 0))) {
    bad('satchel: stuck blast', `stuck ${hit} is not above the airborne ${ref.blastHit}`);
  } else if (kill.hits !== ref.stuckHitsToKill) {
    bad('satchel: stuck hits to kill', `real detonation ${kill.hits}, model ${ref.stuckHitsToKill}`);
  } else if (ms !== ref.ttkStuckMs) {
    bad('satchel: stuck TTK', `${ms} ms, reference ${ref.ttkStuckMs} ms`);
  } else {
    ok('satchel: stuck crit', `${hit} at the chest, ${kill.hits} hits, ${ms} ms`);
  }
}

/* -------------------------------------------------------------------------- */
/* 8. No silent gaps: every damaging weapon has a measured TTK, and every    */
/*    empty row says why.                                                    */
/* -------------------------------------------------------------------------- */

for (const [id, ref] of Object.entries(COMBAT_REFERENCE)) {
  const note = ref.ttkNote || '';
  const damaging = ref.perTriggerBody > 0 && (timed.has(ref.kind) || ref.kind === 'throwable');
  if (note.length < 8) {
    bad(`${id}: ttk note`, 'no reason recorded for the TTK row');
  } else if (ref.ttkBodyMs === null) {
    if (!/no damage|no kill|cannot kill/i.test(note)) {
      bad(`${id}: ttk note`, `an empty TTK row must say why: "${note}"`);
    }
  } else if (ref.kind === 'throwable') {
    if (!/armed at the target/i.test(note)) {
      bad(`${id}: ttk note`, 'a throwable row must state the placement basis');
    }
    if (ref.ttkHeadMs !== null) bad(`${id}: head TTK`, 'a blast has no head row');
  } else if (!/first trigger/i.test(note)) {
    bad(`${id}: ttk note`, 'a measured trigger row must say how it was measured');
  }
  if (damaging && ref.ttkBodyMs === null) {
    // A throwable whose full charge count cannot kill has no TTK to measure.
    const ammoLimited =
      ref.kind === 'throwable' && ref.hitsToKillBody > (WEAPONS[id]?.magSize ?? Infinity);
    if (!ammoLimited) bad(`${id}: TTK`, 'a damaging weapon has no measured TTK');
  }
  if (!damaging && ref.ttkBodyMs !== null) {
    bad(`${id}: TTK`, 'a TTK is frozen for a weapon with no damaging trigger');
  }
  if (ref.kind === 'throwable' && ref.perTriggerBody > 0) {
    if (typeof ref.blastHit !== 'number') {
      bad(`${id}: blast hit`, 'a damaging throwable has no measured single hit');
    }
    if (typeof ref.blastHit1m !== 'number') {
      bad(`${id}: blast curve`, 'a damaging throwable has no measured 1 m hit');
    }
  } else if (ref.blastHit !== null || ref.blastHit1m !== null) {
    bad(`${id}: blast hit`, 'a detonation hit is frozen for a non-throwable');
  }
  if (ref.kind === 'throwable' && ref.perHitHead !== null) {
    bad(`${id}: head fields`, 'a blast claims a head path');
  }
}
ok('TTK coverage', 'every damaging weapon is measured; every empty row names its reason');

/* -------------------------------------------------------------------------- */

if (fails.length) {
  console.error(`COMBAT FAIL (${fails.length})`);
  for (const f of fails) console.error(' - ' + f);
  process.exit(1);
}
console.log(
  `COMBAT OK: ${ids.length} weapons, ${Object.keys(COMBAT_REFERENCE).length} frozen rows, ` +
    `${passes.length} checks passed against the real firing code ` +
    `(cap ${COMBAT_CAP}, standard health ${HP}, ${Object.values(COMBAT_REFERENCE).filter((r) => r.ttkBodyMs !== null).length} measured TTK rows)`,
);
