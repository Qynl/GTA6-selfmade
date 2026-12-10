// Movement check: joins the shipped movement model to the frozen reference in
// src/player/movement-reference.ts, then runs the real Player class against a
// flat floor and a step so the numbers are proven in a simulation, not just
// copied. Run: node scripts/movement-roster.mjs
import { execFileSync } from 'node:child_process';
import * as THREE from 'three';

const bundle = (entry, out) =>
  execFileSync(
    'npx',
    ['esbuild', entry, '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`],
    { stdio: 'inherit' },
  );
for (const [entry, out] of [
  ['src/core/config.ts', '/tmp/mv-tune.mjs'],
  ['src/world/collision.ts', '/tmp/mv-collision.mjs'],
  ['src/player/player.ts', '/tmp/mv-player.mjs'],
  ['src/weapons/data.ts', '/tmp/mv-weapons.mjs'],
  ['src/player/movement-reference.ts', '/tmp/mv-ref.mjs'],
  ['src/player/rivals-movement-reference.ts', '/tmp/mv-rivals.mjs'],
]) {
  bundle(entry, out);
}

const stamp = Date.now();
const { TUNING } = await import(`/tmp/mv-tune.mjs?v=${stamp}`);
const { CollisionWorld } = await import(`/tmp/mv-collision.mjs?v=${stamp}`);
const { Player } = await import(`/tmp/mv-player.mjs?v=${stamp}`);
const { WEAPONS } = await import(`/tmp/mv-weapons.mjs?v=${stamp}`);
const { MOVEMENT_TUNING_REFERENCE, MOVEMENT_WEAPON_REFERENCE, MOVEMENT_DERIVED_REFERENCE } =
  await import(`/tmp/mv-ref.mjs?v=${stamp}`);
const { RIVALS_MOVEMENT, RIVALS_MOVEMENT_COUNT, RIVALS_MOVEMENT_PAGE, RIVALS_MOVEMENT_DISCOVERY, RIVALS_MOVEMENT_ARTICLES } =
  await import(`/tmp/mv-rivals.mjs?v=${stamp}`);

const fails = [];
const passes = [];
const bad = (name, detail) => fails.push(`${name}: ${detail}`);
const ok = (name, detail) => passes.push(`${name} (${detail})`);
const near = (a, b, tol) => Math.abs(a - b) <= tol;

/* -------------------------------------------------------------------------- */
/* 1. The frozen tuning snapshot                                              */
/* -------------------------------------------------------------------------- */

for (const [key, want] of Object.entries(MOVEMENT_TUNING_REFERENCE)) {
  if (!(key in TUNING)) {
    bad(`TUNING.${key}`, 'key is gone');
  } else if (!near(TUNING[key], want, 1e-9)) {
    bad(`TUNING.${key}`, `expected ${want} actual ${TUNING[key]}`);
  }
}
ok('tuning snapshot', `${Object.keys(MOVEMENT_TUNING_REFERENCE).length} values match`);

/* -------------------------------------------------------------------------- */
/* 2. Per-weapon move profiles                                                */
/* -------------------------------------------------------------------------- */

const shippedMods = Object.fromEntries(
  Object.entries(WEAPONS).map(([id, w]) => [
    id,
    { moveMult: w.moveMult, doubleJump: w.doubleJump === true, airDash: w.airDash === true },
  ]),
);
for (const [id, m] of Object.entries(shippedMods)) {
  const ref = MOVEMENT_WEAPON_REFERENCE[id];
  if (!ref) {
    bad(id, 'shipped weapon has no movement reference');
    continue;
  }
  for (const field of ['moveMult', 'doubleJump', 'airDash']) {
    if (JSON.stringify(m[field]) !== JSON.stringify(ref[field])) {
      bad(`${id}.${field}`, `expected ${JSON.stringify(ref[field])} actual ${JSON.stringify(m[field])}`);
    }
  }
}
for (const id of Object.keys(MOVEMENT_WEAPON_REFERENCE)) {
  if (!(id in shippedMods)) bad(id, 'reference entry has no shipped weapon');
}
ok('weapon move profiles', `${Object.keys(shippedMods).length} weapons joined by id`);

/* -------------------------------------------------------------------------- */
/* 3. Derived movement numbers                                                */
/* -------------------------------------------------------------------------- */

const r6 = (n) => Number(n.toFixed(6));
const slideBurst = (T) => Math.min(T.slideSpeed, T.moveSpeedCap);
const derive = (T) => ({
  runTerminal: r6(Math.min(T.sprintSpeed, T.groundAccel / T.groundFriction)),
  crouchSpeed: r6(T.walkSpeed),
  jumpRiseTime: r6(T.jumpVelocity / T.gravity),
  jumpAirTime: r6((2 * T.jumpVelocity) / T.gravity),
  jumpApex: r6((T.jumpVelocity * T.jumpVelocity) / (2 * T.gravity)),
  slideBurst: r6(slideBurst(T)),
  slideDrainPerSecond: r6((slideBurst(T) - T.sprintSpeed) / T.slideDuration),
  slideTravel: r6(((slideBurst(T) + T.sprintSpeed) / 2) * T.slideDuration),
  slideJumpSpeed: r6(Math.min(T.slideJumpCap, T.moveSpeedCap)),
  capHeadroom: r6(T.moveSpeedCap - slideBurst(T)),
  doubleJumpRise: r6((T.doubleJumpMaxRise * T.doubleJumpMaxRise) / (2 * T.gravity)),
  airDashRise: r6((T.airDashVelocity * T.airDashVelocity) / (2 * T.gravity)),
  jumpThenDashRise: r6(
    (T.jumpVelocity * T.jumpVelocity) / (2 * T.gravity) +
      (T.airDashVelocity * T.airDashVelocity) / (2 * T.gravity),
  ),
});
const live = derive(TUNING);
for (const [key, want] of Object.entries(MOVEMENT_DERIVED_REFERENCE)) {
  if (!(key in live)) {
    bad(`derived.${key}`, 'no formula for this reference key');
  } else if (!near(live[key], want, 1e-9)) {
    bad(`derived.${key}`, `expected ${want} actual ${live[key]}`);
  }
}
ok('derived numbers', `${Object.keys(MOVEMENT_DERIVED_REFERENCE).length} values recomputed`);

/* -------------------------------------------------------------------------- */
/* 3b. RIVALS parity layer: one sourced row per shipped movement entry.       */
/* -------------------------------------------------------------------------- */
const rivalsMovementRows = Object.entries(RIVALS_MOVEMENT);
if (rivalsMovementRows.length !== RIVALS_MOVEMENT_COUNT || rivalsMovementRows.length !== 13) {
  bad(
    'RIVALS_MOVEMENT_ROWS',
    `shipped ${RIVALS_MOVEMENT_COUNT} entries, published/joined ${rivalsMovementRows.length} (${RIVALS_MOVEMENT_PAGE})`,
  );
}
const SHIPPED_MOVEMENT_ENTRIES = [
  'sprint', 'walk', 'crouch', 'jump', 'doubleJump', 'slide', 'slideJump',
  'airDash', 'bhop', 'coyoteTime', 'jumpBuffer', 'jumpCut', 'airControl',
];
for (const id of SHIPPED_MOVEMENT_ENTRIES) {
  if (!RIVALS_MOVEMENT[id]) {
    bad(`${id}.row`, `shipped movement entry present, published RIVALS row missing (${RIVALS_MOVEMENT_PAGE})`);
  }
}
for (const [id, row] of rivalsMovementRows) {
  if (row.id !== id) bad(`${id}.id`, `row id is ${row.id}`);
  if (row.name.length < 2) bad(`${id}.name`, 'missing name');
  if (!row.page.startsWith('https://robloxrivals.fandom.com/wiki/')) {
    bad(`${id}.page`, `missing source URL (${RIVALS_MOVEMENT_PAGE})`);
  }
  if (!row.articleCheck || (row.articleCheck.match(/no article \(missing\)/g) ?? []).length < 1) {
    bad(`${id}.articleCheck`, `no per-entry fetch evidence (${row.page})`);
  } else if (row.ownArticle !== /article \d/.test(row.articleCheck)) {
    bad(
      `${id}.ownArticle`,
      `shipped ${row.ownArticle}, published ${/article \d/.test(row.articleCheck)} (${row.page})`,
    );
  }
  if (!(row.tuningKey in TUNING)) {
    bad(`${id}.tuningKey`, `${row.tuningKey} is not a shipped tuning value (${row.page})`);
  } else if (!near(TUNING[row.tuningKey], row.shippedValue, 1e-9)) {
    bad(
      `${id}.shippedValue`,
      `shipped ${row.shippedValue}, published/recorded ${TUNING[row.tuningKey]} (${row.page})`,
    );
  }
  if (!row.divergence || row.divergence.length < 30) bad(`${id}.divergence`, `empty (${row.page})`);
  if (!row.unpublished) bad(`${id}.unpublished`, `empty (${row.page})`);
}
const discoveryRows = Object.entries(RIVALS_MOVEMENT_DISCOVERY);
if (discoveryRows.length !== RIVALS_MOVEMENT_COUNT) {
  bad(
    'RIVALS_MOVEMENT_DISCOVERY',
    `shipped ${RIVALS_MOVEMENT_COUNT} entries, published/joined ${discoveryRows.length} (${RIVALS_TECHS_PAGE})`,
  );
}
for (const [id, d] of discoveryRows) {
  if (!d.queries || d.queries.length < 1) bad(`${id}.queries`, `no discovery query recorded (${RIVALS_TECHS_PAGE})`);
  if (!d.candidates || d.candidates.length < 1) bad(`${id}.candidates`, `no candidate read recorded (${RIVALS_TECHS_PAGE})`);
  for (const c of d.candidates ?? []) {
    if (!c.url.startsWith('https://robloxrivals.fandom.com/wiki/')) {
      bad(`${id}.candidate`, `bad URL for ${c.title} (${RIVALS_TECHS_PAGE})`);
    }
    if (!c.result) bad(`${id}.candidate`, `no fetch result for ${c.title} (${c.url})`);
  }
  if (d.articleUrl && !d.candidates.some((c) => c.url === d.articleUrl)) {
    bad(`${id}.articleUrl`, `cited article was not one of the read candidates (${d.articleUrl})`);
  }
  if (!d.publishedValues) bad(`${id}.publishedValues`, `must state what the pages publish (${RIVALS_MOVEMENT_PAGE})`);
}
const citedArticles = new Set(discoveryRows.map(([, d]) => d.articleUrl).filter(Boolean));
if (citedArticles.size !== RIVALS_MOVEMENT_ARTICLES) {
  bad(
    'RIVALS_MOVEMENT_ARTICLES',
    `shipped ${RIVALS_MOVEMENT_ARTICLES} cited articles, published/joined ${citedArticles.size} (${RIVALS_TECHS_PAGE})`,
  );
}
ok('RIVALS movement rows', `${rivalsMovementRows.length} entries with per-entry fetch evidence, ${discoveryRows.length} discovery rows, ${citedArticles.size} cited article`);

/* -------------------------------------------------------------------------- */
/* 4. Model invariants                                                        */
/* -------------------------------------------------------------------------- */

const invariant = (name, cond, detail) => (cond ? ok(name, detail) : bad(name, detail));
invariant('walk is slower than run', TUNING.walkSpeed < TUNING.sprintSpeed,
  `${TUNING.walkSpeed} < ${TUNING.sprintSpeed} m/s`);
invariant('a slide can start from a run', TUNING.slideMinEntry < TUNING.slideSpeed,
  `entry ${TUNING.slideMinEntry} < burst ${TUNING.slideSpeed} m/s`);
invariant('the slide burst respects the cap', TUNING.slideSpeed <= TUNING.moveSpeedCap,
  `${TUNING.slideSpeed} <= ${TUNING.moveSpeedCap} m/s`);
invariant('the slide jump respects the cap', TUNING.slideJumpCap <= TUNING.moveSpeedCap,
  `${TUNING.slideJumpCap} <= ${TUNING.moveSpeedCap} m/s`);
invariant('crouch and slide capsules fit under a stand',
  TUNING.crouchHeight < TUNING.standHeight && TUNING.slideHeight < TUNING.standHeight,
  `${TUNING.crouchHeight}/${TUNING.slideHeight} < ${TUNING.standHeight} m`);
invariant('the eye drops when crouched',
  TUNING.eyeCrouch < TUNING.eyeStand && TUNING.eyeSlide < TUNING.eyeStand,
  `${TUNING.eyeCrouch}/${TUNING.eyeSlide} < ${TUNING.eyeStand} m`);
invariant('a step clears a kerb', TUNING.stepHeight > 0.2, `${TUNING.stepHeight} m`);
invariant('every weapon has a positive move multiplier',
  Object.values(WEAPONS).every((w) => w.moveMult > 0), 'all > 0');

/* -------------------------------------------------------------------------- */
/* 5. The real Player class on a floor and a step                             */
/* -------------------------------------------------------------------------- */

const dt = TUNING.fixedStep;
const floor = (extra = []) => new CollisionWorld([{ pos: [0, -1, 0], size: [400, 2, 400] }, ...extra]);
const spawn = () => new THREE.Vector3(0, 0.002, 0);
const baseInput = (o = {}) => ({
  forward: 0, right: 0, jump: false, jumpPressed: false,
  crouch: false, crouchPressed: false, sprint: false,
  fire: false, firePressed: false, fireReleased: false, aim: false,
  reloadPressed: false, quickMeleePressed: false, quickUtilityPressed: false,
  slotPressed: null, wheel: 0, mouseDX: 0, mouseDY: 0,
  interactPressed: false, emotePressed: false, clipPressed: false,
  ...o,
});
const mods = (o = {}) => ({
  moveMult: 1, doubleJump: false, airDash: false, autoSprint: true, easySlide: true, ...o,
});
const run = (p, frames, input, m, onFrame) => {
  for (let i = 0; i < frames; i++) {
    p.update(dt, typeof input === 'function' ? input(i) : input, m);
    if (onFrame) onFrame(i);
  }
};

// 5a. Run speed settles on the shipped equilibrium.
{
  const p = new Player(floor(), spawn());
  run(p, 400, baseInput({ forward: 1 }), mods());
  invariant('run speed settles', near(p.speed, live.runTerminal, 0.02),
    `speed ${p.speed.toFixed(3)} vs model ${live.runTerminal} m/s`);
  invariant('run stays on the floor', p.onGround, `onGround ${p.onGround}`);
}

// 5b. Crouch walk is the slower target and never the run speed.
{
  const p = new Player(floor(), spawn());
  run(p, 400, baseInput({ forward: 1, crouch: true }), mods());
  invariant('crouch walk speed', near(p.speed, TUNING.walkSpeed, 0.02),
    `speed ${p.speed.toFixed(3)} vs walkSpeed ${TUNING.walkSpeed} m/s`);
  invariant('crouch walk is slower than a run', p.speed < live.runTerminal,
    `${p.speed.toFixed(3)} < ${live.runTerminal} m/s`);
}

// 5c. Slide: fixed burst, fixed duration, linear drain, capped.
{
  const p = new Player(floor(), spawn());
  run(p, 260, baseInput({ forward: 1 }), mods());
  const z0 = p.pos.z;
  p.update(dt, baseInput({ forward: 1, crouch: true, crouchPressed: true }), mods());
  const burst = p.speed;
  const started = p.sliding;
  let peak = burst;
  let frames = 0;
  while (p.sliding && frames < 200) {
    p.update(dt, baseInput({ forward: 1, crouch: true }), mods());
    peak = Math.max(peak, p.speed);
    frames++;
  }
  const travel = Math.abs(p.pos.z - z0);
  invariant('slide starts at the fixed burst', started && near(burst, live.slideBurst, 0.1),
    `burst ${burst.toFixed(3)} vs model ${live.slideBurst} m/s`);
  invariant('slide ends after its duration', !p.sliding && near(frames * dt, TUNING.slideDuration, 0.02),
    `${(frames * dt).toFixed(3)} s vs ${TUNING.slideDuration} s`);
  invariant('slide never passes the cap', peak <= TUNING.moveSpeedCap + 1e-6,
    `peak ${peak.toFixed(3)} <= ${TUNING.moveSpeedCap} m/s`);
  invariant('slide travel matches the model', near(travel, live.slideTravel, 0.3),
    `${travel.toFixed(2)} m vs model ${live.slideTravel} m`);
}

// 5d. Slide jump: one clean exit that keeps capped momentum.
{
  const p = new Player(floor(), spawn());
  run(p, 260, baseInput({ forward: 1 }), mods());
  p.update(dt, baseInput({ forward: 1, crouch: true, crouchPressed: true }), mods());
  const wasSliding = p.sliding;
  p.update(dt, baseInput({ forward: 1, jump: true, jumpPressed: true }), mods());
  invariant('slide jump leaves the slide', wasSliding && !p.sliding, `sliding ${p.sliding}`);
  invariant('slide jump keeps the capped momentum',
    near(p.speed, live.slideJumpSpeed, 0.02) && p.speed <= TUNING.moveSpeedCap + 1e-6,
    `speed ${p.speed.toFixed(3)} vs model ${live.slideJumpSpeed} m/s`);
  invariant('slide jump sets the jump rise', p.vel.y > TUNING.jumpVelocity - 0.5,
    `vy ${p.vel.y.toFixed(2)} m/s`);
}

// 5e. Chained hop + slide abuse can never pass the cap, and does reach it.
{
  const p = new Player(floor(), spawn());
  let peak = 0;
  for (let i = 0; i < 1500; i++) {
    p.update(
      dt,
      baseInput({
        forward: 1,
        jump: true,
        jumpPressed: true,
        crouch: i % 3 !== 0,
        crouchPressed: i % 40 === 0,
      }),
      mods(),
    );
    peak = Math.max(peak, p.speed);
  }
  invariant('chained tech stays under the cap', peak <= TUNING.moveSpeedCap + 1e-6,
    `peak ${peak.toFixed(3)} <= ${TUNING.moveSpeedCap} m/s`);
  invariant('chained tech actually reaches the slide speed', peak > live.slideBurst - 0.5,
    `peak ${peak.toFixed(3)} m/s`);
}

// 5f. Freeze chill scales the run target, then expires.
{
  const p = new Player(floor(), spawn());
  p.applySlow(0.8, 0.45);
  run(p, 90, baseInput({ forward: 1 }), mods());
  invariant('chill scales the run speed', near(p.speed, TUNING.sprintSpeed * 0.45, 0.06),
    `speed ${p.speed.toFixed(3)} vs ${(TUNING.sprintSpeed * 0.45).toFixed(3)} m/s`);
  run(p, 300, baseInput({ forward: 1 }), mods());
  invariant('chill expires back to a normal run', near(p.speed, live.runTerminal, 0.02),
    `speed ${p.speed.toFixed(3)} vs model ${live.runTerminal} m/s`);
}

// 5g. Double jump is a weapon grant, single-use, and capped.
{
  const jumpThenWait = (m) => {
    const p = new Player(floor(), spawn());
    run(p, 60, baseInput({ forward: 1 }), m);
    p.update(dt, baseInput({ forward: 1, jump: true, jumpPressed: true }), m);
    run(p, 60, baseInput({ forward: 1, jump: true }), m);
    const before = p.vel.y;
    p.update(dt, baseInput({ forward: 1, jump: true, jumpPressed: true }), m);
    return { p, before, after: p.vel.y };
  };
  const plain = jumpThenWait(mods({ doubleJump: false }));
  invariant('no double jump without the grant', plain.after < plain.before,
    `vy ${plain.before.toFixed(2)} -> ${plain.after.toFixed(2)} m/s`);

  const granted = jumpThenWait(mods({ doubleJump: true }));
  invariant('double jump re-lifts the fall',
    granted.after > 0.8 * TUNING.doubleJumpVelocity && granted.after <= TUNING.doubleJumpMaxRise,
    `vy ${granted.after.toFixed(2)} m/s, cap ${TUNING.doubleJumpMaxRise} m/s`);

  const before3 = granted.p.vel.y;
  granted.p.update(dt, baseInput({ forward: 1, jump: true, jumpPressed: true }), mods({ doubleJump: true }));
  invariant('double jump is used once per airtime', granted.p.vel.y < before3,
    `vy ${before3.toFixed(2)} -> ${granted.p.vel.y.toFixed(2)} m/s`);
}

// 5h. Scythe air dash: one upward burst plus a forward shove, used once.
{
  const m = mods({ airDash: true });
  const p = new Player(floor(), spawn());
  run(p, 5, baseInput(), m);
  p.update(dt, baseInput({ jump: true, jumpPressed: true }), m);
  run(p, 55, baseInput({ jump: true }), m);
  const landed = p.onGround;
  p.update(dt, baseInput({ jump: true, jumpPressed: true }), m);
  const dashed = p.vel.y;
  const shove = Math.hypot(p.vel.x, p.vel.z);
  invariant('air dash fires in the air', !landed, `airborne ${!landed}`);
  invariant('air dash sets the upward burst', dashed > TUNING.airDashVelocity - 0.6,
    `vy ${dashed.toFixed(2)} vs ${TUNING.airDashVelocity} m/s`);
  invariant('air dash adds the forward shove', shove > TUNING.airDashForward * 0.9,
    `horizontal ${shove.toFixed(2)} m/s`);

  const before = p.vel.y;
  p.update(dt, baseInput({ jump: true, jumpPressed: true }), m);
  invariant('air dash is used once per airtime', p.vel.y < before,
    `vy ${before.toFixed(2)} -> ${p.vel.y.toFixed(2)} m/s`);
}

// 5i. Step-up honours TUNING.stepHeight across a height matrix, never embeds
// the capsule on any frame, and a wall above the budget still blocks.
const kerb = (h, depth = 12) =>
  floor([{ pos: [0, h / 2, -2 - depth / 2], size: [8, h, depth] }]);
for (const h of [0.1, 0.2, 0.3, 0.36, 0.4, 0.42]) {
  const world = kerb(h);
  const p = new Player(world, spawn());
  let embedded = 0;
  run(p, 90, baseInput({ forward: 1 }), mods(), () => {
    if (world.overlaps(p.pos, p.capsuleHeight, TUNING.playerRadius)) embedded++;
  });
  invariant(`step-up climbs a ${h} m kerb`, near(p.pos.y, h, 0.03) && p.pos.z < -2.6,
    `y ${p.pos.y.toFixed(3)} z ${p.pos.z.toFixed(2)}`);
  invariant(`no embedding on a ${h} m kerb`, embedded === 0, `${embedded} frames embedded`);
}
for (const h of [0.5, 0.6]) {
  const world = kerb(h);
  const p = new Player(world, spawn());
  run(p, 90, baseInput({ forward: 1 }), mods());
  invariant(`a ${h} m wall is above the step budget`, p.pos.y < 0.05 && p.pos.z > -1.9,
    `y ${p.pos.y.toFixed(3)} z ${p.pos.z.toFixed(2)}`);
}
{
  // A 0.12 m deep curb must be stepped over, not used as a wedge.
  const world = kerb(0.3, 0.12);
  const p = new Player(world, spawn());
  let embedded = 0;
  let firstBad = '';
  run(p, 90, baseInput({ forward: 1 }), mods(), (frame) => {
    if (world.overlaps(p.pos, p.capsuleHeight, TUNING.playerRadius)) {
      embedded++;
      if (!firstBad) firstBad = `first at frame ${frame}: y ${p.pos.y.toFixed(3)} z ${p.pos.z.toFixed(3)}`;
    }
  });
  invariant('a shallow kerb does not trap the run', p.pos.z < -2.5 && p.pos.y < 0.05,
    `y ${p.pos.y.toFixed(3)} z ${p.pos.z.toFixed(2)}`);
  invariant('no embedding on a shallow kerb', embedded === 0, `${embedded} frames embedded, ${firstBad}`);
}
{
  const p = new Player(floor([{ pos: [0, 1.2, -8], size: [8, 2.4, 12] }]), spawn());
  run(p, 90, baseInput({ forward: 1 }), mods());
  invariant('a tall wall still blocks', p.pos.z > -1.8 && p.pos.y < 0.1,
    `y ${p.pos.y.toFixed(3)} z ${p.pos.z.toFixed(2)}`);
}

// 5j. Sprint switch and direction scaling.
{
  const p = new Player(floor(), spawn());
  run(p, 400, baseInput({ forward: 1 }), mods({ autoSprint: false }));
  invariant('auto sprint off walks', near(p.speed, TUNING.walkSpeed, 0.02),
    `speed ${p.speed.toFixed(3)} vs walkSpeed ${TUNING.walkSpeed} m/s`);

  const q = new Player(floor(), spawn());
  run(q, 400, baseInput({ forward: 1, sprint: true }), mods({ autoSprint: false }));
  invariant('shift restores the run', near(q.speed, live.runTerminal, 0.02),
    `speed ${q.speed.toFixed(3)} vs model ${live.runTerminal} m/s`);

  const b = new Player(floor(), spawn());
  run(b, 400, baseInput({ forward: -1 }), mods());
  invariant('backing up is slower',
    near(b.speed, TUNING.sprintSpeed * TUNING.backwardSpeedScale, 0.02),
    `speed ${b.speed.toFixed(3)} vs ${(TUNING.sprintSpeed * TUNING.backwardSpeedScale).toFixed(3)} m/s`);

  const s = new Player(floor(), spawn());
  run(s, 400, baseInput({ right: 1 }), mods());
  invariant('strafing is slower',
    near(s.speed, TUNING.sprintSpeed * TUNING.strafeSpeedScale, 0.02),
    `speed ${s.speed.toFixed(3)} vs ${(TUNING.sprintSpeed * TUNING.strafeSpeedScale).toFixed(3)} m/s`);
}

// 5k. Coyote time: a jump just after leaving a ledge fires, a late one does not.
const ledgeWorld = () => new CollisionWorld([{ pos: [0, -1, 10], size: [400, 2, 20] }]);
const ledgeJump = (waitFrames) => {
  const p = new Player(ledgeWorld(), new THREE.Vector3(0, 0.002, 16));
  let left = -1;
  for (let i = 0; i < 600 && left < 0; i++) {
    p.update(dt, baseInput({ forward: 1 }), mods());
    if (!p.onGround) left = i;
  }
  for (let i = 0; i < waitFrames; i++) p.update(dt, baseInput({ forward: 1 }), mods());
  const before = p.vel.y;
  p.update(dt, baseInput({ forward: 1, jump: true, jumpPressed: true }), mods());
  return { before, after: p.vel.y };
};
{
  const early = ledgeJump(1);
  invariant('coyote jump fires just off a ledge', early.after > 5,
    `vy ${early.after.toFixed(2)} m/s`);
  const late = ledgeJump(30);
  invariant('the coyote window expires', late.after < late.before,
    `vy ${late.before.toFixed(2)} -> ${late.after.toFixed(2)} m/s`);
}

// 5l. Jump height matches the derived apex.
{
  const p = new Player(floor(), spawn());
  run(p, 20, baseInput(), mods());
  const y0 = p.pos.y;
  let peak = y0;
  p.update(dt, baseInput({ jump: true, jumpPressed: true }), mods());
  for (let i = 0; i < 200 && !p.onGround; i++) {
    p.update(dt, baseInput({ jump: true }), mods());
    peak = Math.max(peak, p.pos.y);
  }
  invariant('jump apex matches the model', near(peak - y0, live.jumpApex, 0.06),
    `${(peak - y0).toFixed(3)} m vs ${live.jumpApex} m`);
}

/* -------------------------------------------------------------------------- */

if (fails.length) {
  console.error(`MOVEMENT FAIL (${fails.length})`);
  for (const f of fails) console.error(' - ' + f);
  process.exit(1);
}
console.log(
  `MOVEMENT OK: ${Object.keys(MOVEMENT_TUNING_REFERENCE).length} tuning values, ` +
    `${Object.keys(shippedMods).length} weapon move profiles and ` +
    `${Object.keys(MOVEMENT_DERIVED_REFERENCE).length} derived values joined to the frozen reference; ` +
    `${passes.length} simulated or invariant checks passed ` +
    `(run ${live.runTerminal.toFixed(3)} m/s, slide ${live.slideBurst} m/s for ${TUNING.slideDuration} s, ` +
    `apex ${live.jumpApex.toFixed(2)} m, slide-jump ${live.slideJumpSpeed} m/s, cap ${TUNING.moveSpeedCap} m/s)`,
);
