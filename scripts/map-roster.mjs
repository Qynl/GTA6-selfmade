// Map roster drift check: compares shipped map data to the frozen reference
// table in src/world/map-reference.ts. Run: node scripts/map-roster.mjs
import { execFileSync } from 'node:child_process';

for (const [entry, out] of [
  ['src/world/maps.ts', '/tmp/maps.mjs'],
  ['src/world/arena.ts', '/tmp/arena.mjs'],
  ['src/world/map-reference.ts', '/tmp/mapref.mjs'],
  ['src/world/map.ts', '/tmp/mapmod.mjs'],
  ['src/world/rivals-maps-reference.ts', '/tmp/rivalsmaps.mjs'],
  ['src/world/barrels.ts', '/tmp/barrels.mjs'],
]) {
  execFileSync('npx', ['esbuild', entry, '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`], {
    stdio: 'inherit',
  });
}
const maps = await import('/tmp/maps.mjs');
const arena = await import('/tmp/arena.mjs');
const { MAP_REFERENCE } = await import('/tmp/mapref.mjs');
const mapmod = await import('/tmp/mapmod.mjs');
const { RIVALS_MAPS } = await import('/tmp/rivalsmaps.mjs');
const { BARREL_HEALTH, BARREL_DAMAGE } = await import('/tmp/barrels.mjs');
// Minimal DOM for buildRange's canvas textures: every 2d call is a no-op.
const ctxStub = new Proxy(
  {},
  {
    get: (t, k) => (k in t ? t[k] : (t[k] = () => ctxStub)),
    set: (t, k, v) => ((t[k] = v), true),
  },
);
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctxStub }) };

const dimensions = (b) => [b.max[0] - b.min[0], b.max[2] - b.min[2], b.min[1], b.max[1]];
const shipped = [];
for (const [i, m] of maps.EXTRA_MAP_SPECS.entries()) {
  const [width, depth, floor, ceiling] = dimensions(m.botBounds);
  shipped.push({
    id: m.id, name: m.name, rotation: i, width, depth, floor, ceiling,
    spawn: m.spawn, spawnYaw: m.spawnYaw,
    opponentSpawn: m.opponentSpawn, opponentYaw: m.opponentYaw,
    botSpawns: m.botSpawns, objectives: [],
  });
}
{
  const [width, depth, floor, ceiling] = dimensions(arena.ARENA_BOT_BOUNDS);
  shipped.push({
    id: 'arena', name: 'Arena', rotation: 3, width, depth, floor, ceiling,
    spawn: arena.ARENA_PLAYER_SPAWN, spawnYaw: 0,
    opponentSpawn: arena.ARENA_BOT_SPAWN, opponentYaw: Math.PI,
    botSpawns: [], objectives: [],
  });
}

{
  const range = mapmod.buildRange({ add() {} });
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const b of range.boxes) {
    for (let i = 0; i < 3; i++) {
      lo[i] = Math.min(lo[i], b.pos[i] - b.size[i] / 2);
      hi[i] = Math.max(hi[i], b.pos[i] + b.size[i] / 2);
    }
  }
  shipped.push({
    id: 'range', name: range.name, rotation: 4,
    width: hi[0] - lo[0], depth: hi[2] - lo[2], floor: lo[1], ceiling: hi[1],
    spawn: range.spawn, spawnYaw: 0,
    opponentSpawn: range.spawn, opponentYaw: 0,
    botSpawns: range.botSpawns, objectives: range.dummySpots,
  });
}

const fails = [];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
for (const m of shipped) {
  const ref = MAP_REFERENCE[m.id];
  if (!ref) { fails.push(`${m.id}: shipped map has no reference entry`); continue; }
  for (const field of Object.keys(ref)) {
    if (!same(m[field], ref[field])) {
      fails.push(`${m.id}.${field}: expected ${JSON.stringify(ref[field])} actual ${JSON.stringify(m[field])}`);
    }
  }
}
for (const id of Object.keys(MAP_REFERENCE)) {
  if (!shipped.some((m) => m.id === id)) fails.push(`${id}: reference entry has no shipped map`);
}

// RIVALS parity layer: one row per shipped map, from that map's own page.
const rivalsRows = Object.keys(RIVALS_MAPS).length;
if (rivalsRows !== shipped.length) {
  fails.push(`RIVALS map reference has ${rivalsRows} rows, expected ${shipped.length}`);
}
for (const m of shipped) {
  const row = RIVALS_MAPS[m.id];
  if (!row) {
    fails.push(`${m.id}: shipped map has no RIVALS reference row`);
    continue;
  }
  if (row.name !== m.name) {
    fails.push(`${m.id}.name: shipped "${m.name}", published "${row.name}" (${row.page})`);
  }
  if (!row.page || !row.page.startsWith('https://robloxrivals.fandom.com/wiki/')) {
    fails.push(`${m.id}.page: no source page URL`);
  }
  if (!row.divergence || row.divergence.length < 20) {
    fails.push(`${m.id}.divergence: the row must state the difference and its reason`);
  }
  if (!row.unpublished || row.unpublished.length < 10) {
    fails.push(`${m.id}.unpublished: the row must name the fields the wiki does not publish`);
  }
  // The published layout claim must agree with the shipped spawn points.
  const actualOpposite =
    m.spawn[0] === m.opponentSpawn[0] &&
    Math.abs(m.spawn[2] + m.opponentSpawn[2]) < 1e-6 &&
    m.spawn[2] !== 0;
  if (row.spawnsOpposite !== actualOpposite) {
    fails.push(
      `${m.id}.spawnsOpposite: shipped ${actualOpposite}, published ${row.spawnsOpposite} (${row.page})`,
    );
  }
}
for (const id of Object.keys(RIVALS_MAPS)) {
  if (!shipped.some((m) => m.id === id)) fails.push(`${id}: RIVALS row has no shipped map`);
}

// Docks: the published numbers must equal the shipped map facts.
const dockRow = RIVALS_MAPS.docks;
const dockBuildings = maps.DOCK_BUILDINGS.length;
const dockBarrels = maps.DOCK_BARRELS.length;
const dockLadders = maps.DOCK_LADDERS.length;
const dockOob = maps.DOCK_OOB;
if (dockRow.publishedBuildings !== undefined && dockRow.publishedBuildings !== dockBuildings) {
  fails.push(`docks.buildings: shipped ${dockBuildings}, published ${dockRow.publishedBuildings} (${dockRow.page})`);
}
if (dockRow.publishedBarrels !== undefined && dockRow.publishedBarrels !== (dockBarrels > 0)) {
  fails.push(`docks.barrels: shipped ${dockBarrels > 0}, published ${dockRow.publishedBarrels} (${dockRow.page})`);
}
if (dockRow.publishedBarrelHealth !== undefined && dockRow.publishedBarrelHealth !== BARREL_HEALTH) {
  fails.push(`docks.barrelHealth: shipped ${BARREL_HEALTH}, published ${dockRow.publishedBarrelHealth} (${dockRow.page})`);
}
if (dockRow.publishedBarrelDamage !== undefined && dockRow.publishedBarrelDamage !== BARREL_DAMAGE) {
  fails.push(`docks.barrelDamage: shipped ${BARREL_DAMAGE}, published ${dockRow.publishedBarrelDamage} (${dockRow.page})`);
}
if (dockRow.publishedLadders !== undefined && dockRow.publishedLadders !== (dockLadders === dockBuildings)) {
  fails.push(`docks.ladders: shipped ${dockLadders === dockBuildings}, published ${dockRow.publishedLadders} (one per building) (${dockRow.page})`);
}
if (dockRow.publishedOobSeconds !== undefined && dockRow.publishedOobSeconds !== dockOob.seconds) {
  fails.push(`docks.oobSeconds: shipped ${dockOob.seconds} s, published ${dockRow.publishedOobSeconds} s (${dockRow.page})`);
}
if (dockRow.publishedOobBeeps !== undefined && dockRow.publishedOobBeeps !== dockOob.beeps) {
  fails.push(`docks.oobBeeps: shipped ${dockOob.beeps}, published ${dockRow.publishedOobBeeps} (${dockRow.page})`);
}
if (dockRow.publishedTerminal !== undefined && dockRow.publishedTerminal !== !!dockOob) {
  fails.push(`docks.terminal: shipped ${!!dockOob}, published ${dockRow.publishedTerminal} (${dockRow.page})`);
}

// Bridge: the published out-of-bounds rule and centre landmarks must match.
const bridgeRow = RIVALS_MAPS.bridge;
const bridgeOob = maps.BRIDGE_OOB;
const bridgeShip = shipped.find((m) => m.id === 'bridge');
if (bridgeRow.publishedOobSeconds !== undefined && bridgeRow.publishedOobSeconds !== bridgeOob.seconds) {
  fails.push(`bridge.oobSeconds: shipped ${bridgeOob.seconds} s, published ${bridgeRow.publishedOobSeconds} s (${bridgeRow.page})`);
}
if (bridgeRow.publishedOobBeeps !== undefined && bridgeRow.publishedOobBeeps !== bridgeOob.beeps) {
  fails.push(`bridge.oobBeeps: shipped ${bridgeOob.beeps}, published ${bridgeRow.publishedOobBeeps} (${bridgeRow.page})`);
}
const bridgeBoxes = maps.bridgeLayout();
const busBox = bridgeBoxes.find(
  (b) =>
    b.pos[0] === maps.BRIDGE_BUS.x &&
    b.pos[2] === maps.BRIDGE_BUS.z &&
    Math.abs(b.size[0] - maps.BRIDGE_BUS.width) < 1e-6 &&
    Math.abs(b.size[2] - maps.BRIDGE_BUS.length) < 1e-6,
);
const busInLayout = !!busBox;
if (bridgeRow.publishedBus !== undefined && bridgeRow.publishedBus !== busInLayout) {
  fails.push(`bridge.bus: shipped ${busInLayout} (centre box ${maps.BRIDGE_BUS.width} x ${maps.BRIDGE_BUS.length}), published ${bridgeRow.publishedBus} (${bridgeRow.page})`);
}
if (busBox && busBox.mat !== 'accent') {
  fails.push(`bridge.busColour: shipped ${busBox.mat}, published yellow (accent) (${bridgeRow.page})`);
}
if (maps.BRIDGE_SPEC.oob !== maps.BRIDGE_OOB) {
  fails.push(`bridge.oobWired: shipped ${!!maps.BRIDGE_SPEC.oob}, expected BRIDGE_OOB (${bridgeRow.page})`);
}
if (maps.BRIDGE_OOB.invert !== true) {
  fails.push(`bridge.oobInvert: shipped ${maps.BRIDGE_OOB.invert}, expected the playable deck as the safe area (${bridgeRow.page})`);
}
for (const [name, x] of [['pillar', maps.BRIDGE_SPAWN_PROPS.pillarX], ['barrier', maps.BRIDGE_SPAWN_PROPS.barrierX]]) {
  for (const z of [-21.6, 21.6]) {
    const prop = bridgeBoxes.find(
      (b) => b.pos[0] === x && b.pos[2] === z && b.collide !== false && b.size[1] > 0.5,
    );
    if (!prop) fails.push(`bridge.spawnProp: shipped no ${name} collider at ${x},${z} (${bridgeRow.page})`);
  }
}
if (bridgeRow.publishedBusText !== undefined && bridgeRow.publishedBusText !== maps.BRIDGE_TEXT.bus) {
  fails.push(`bridge.busText: shipped ${maps.BRIDGE_TEXT.bus}, published ${bridgeRow.publishedBusText} (${bridgeRow.page})`);
}
const sidesShipped =
  !!bridgeRow.publishedSides &&
  bridgeRow.publishedSides.includes(maps.BRIDGE_SIDES.ally) &&
  bridgeRow.publishedSides.includes(maps.BRIDGE_SIDES.enemy) &&
  bridgeRow.publishedSides.includes(maps.BRIDGE_TEXT.training);
if (bridgeRow.publishedSides !== undefined && !sidesShipped) {
  fails.push(`bridge.sides: shipped ${JSON.stringify(maps.BRIDGE_SIDES)}, published ${bridgeRow.publishedSides} (${bridgeRow.page})`);
}
const spawnBetween =
  !!bridgeShip &&
  bridgeShip.spawn[0] > maps.BRIDGE_SPAWN_PROPS.barrierX &&
  bridgeShip.spawn[0] < maps.BRIDGE_SPAWN_PROPS.pillarX;
if (bridgeRow.publishedSpawnBetween !== undefined && bridgeRow.publishedSpawnBetween !== spawnBetween) {
  fails.push(`bridge.spawnBetween: shipped ${spawnBetween}, published ${bridgeRow.publishedSpawnBetween} (pillar x ${maps.BRIDGE_SPAWN_PROPS.pillarX}, barrier x ${maps.BRIDGE_SPAWN_PROPS.barrierX}) (${bridgeRow.page})`);
}

// Crossroads: the published side-view landmarks must stay wired into the spec,
// layout, props and decor, not merely described in the row.
const crossRow = RIVALS_MAPS.crossroads;
const crossSpec = maps.CROSSROADS_SPEC;
const crossBoxes = crossSpec.layout;
const area = maps.CROSSROADS_AREAS;
if (crossSpec.difficulty !== 'Medium' || crossRow.difficulty !== 'Medium') {
  fails.push(`crossroads.difficulty: shipped ${crossSpec.difficulty}, published ${crossRow.difficulty} (${crossRow.page})`);
}
if (crossSpec.oob) fails.push(`crossroads.oob: shipped an OOB zone, published none (${crossRow.page})`);
if (crossRow.creator !== '@ShadowTrojan') {
  fails.push(`crossroads.creator: shipped ${JSON.stringify(crossRow.creator)}, published @ShadowTrojan (${crossRow.page})`);
}
for (const mode of ['1v1', '1v1v1', '2v2v2', 'Ranked 2v2']) {
  if (!crossRow.gamemodes?.includes(mode)) {
    fails.push(`crossroads.gamemodes: shipped ${JSON.stringify(crossRow.gamemodes)}, published includes ${mode} (${crossRow.page})`);
  }
}
if (!crossRow.classicSource?.includes('Classic: Crossroads')) {
  fails.push(`crossroads.source: shipped ${JSON.stringify(crossRow.classicSource)}, published Classic: Crossroads (${crossRow.page})`);
}
for (const place of ['RIVALS sign', 'hidden cow', 'blue-and-white tower', 'gray dark-roofed', 'yellow vehicle', 'green hills']) {
  if (!crossRow.publishedAreas?.includes(place)) {
    fails.push(`crossroads.areas: shipped ${JSON.stringify(crossRow.publishedAreas)}, published side view shows ${place} (${crossRow.page})`);
  }
}
for (const stale of ['hospital', 'green ramp', 'beacon']) {
  if (crossRow.publishedAreas?.includes(stale)) {
    fails.push(`crossroads.areas: shipped the early ${stale} claim, but the page says the current areas were modified (${crossRow.page})`);
  }
}
if (!crossRow.publishedRewards?.includes('for all weapons')) {
  fails.push(`crossroads.rewards: shipped ${JSON.stringify(crossRow.publishedRewards)}, published "Diorama Crossroads Charm for all weapons" (${crossRow.page})`);
}
if (!crossRow.publishedNotes?.includes('high-mobility')) {
  fails.push(`crossroads.notes: shipped ${JSON.stringify(crossRow.publishedNotes)}, published high-mobility note (${crossRow.page})`);
}
if (crossRow.publishedHiddenCow !== true) fails.push(`crossroads.cow: shipped ${crossRow.publishedHiddenCow}, published hidden cow (${crossRow.page})`);
if (crossRow.publishedJumpShard !== true) fails.push(`crossroads.shard: shipped ${crossRow.publishedJumpShard}, published jump shard (Maps page)`);
if (!crossRow.unpublished?.includes('objective')) {
  fails.push(`crossroads.unpublished: shipped ${JSON.stringify(crossRow.unpublished)}, must state that the page publishes no objective/capture/round rules (${crossRow.page})`);
}
const crossAt = (x, z, w, d, mat) =>
  crossBoxes.some((b) => Math.abs(b.pos[0] - x) < 1e-6 && Math.abs(b.pos[2] - z) < 1e-6 && Math.abs(b.size[0] - w) < 1e-6 && Math.abs(b.size[2] - d) < 1e-6 && (!mat || b.mat === mat));
const stepBoxes = crossBoxes.filter((b) => Math.abs(b.pos[0] - area.steps.x) < 1e-6 && b.mat === 'tile' && b.size[2] < 1.0);
if (stepBoxes.length < 8) {
  fails.push(`crossroads.steps: shipped ${stepBoxes.length} white steps, published side view shows a stepped platform (${crossRow.page})`);
}
if (!crossAt(area.steps.x, area.steps.platformZ, area.steps.platformW, area.steps.platformD, 'trim')) {
  fails.push('crossroads.stepsPlatform: shipped no white platform above the steps (side view)');
}
const signPosts = crossBoxes.filter((b) => b.mat === 'trim' && Math.abs(b.pos[2] - area.sign.z) < 1e-6 && b.size[1] > 5);
if (signPosts.length < 2) {
  fails.push(`crossroads.signPosts: shipped ${signPosts.length} sign supports, expected two below the RIVALS board (side view)`);
}
if (!crossAt(area.cow.x, area.cow.z, 5.2, 4.4, 'tile')) {
  fails.push('crossroads.cowTile: shipped no white-tiled cow floor (gallery image)');
}
if (!crossAt(area.cow.x + 2.9, area.cow.z, 0.4, 4.4, 'grass')) {
  fails.push('crossroads.cowWall: shipped no green wall beside the cow (gallery image)');
}
if (!crossAt(area.cow.x - 0.4, area.cow.z, 6.4, 5.2, 'trim')) {
  fails.push('crossroads.cowCeiling: shipped no white ceiling over the cow corner (gallery image)');
}
const blueBands = crossBoxes.filter((b) => b.pos[0] === area.tower.x && b.pos[2] === area.tower.z && b.mat === 'blue' && Math.abs(b.size[0] - area.tower.w) < 1e-6);
if (blueBands.length < 3) {
  fails.push(`crossroads.tower: shipped ${blueBands.length} blue bands, published side view shows a blue-and-white tower (${crossRow.page})`);
}
if (!crossBoxes.some((b) => b.pos[0] === area.tower.x && b.pos[2] === area.tower.z && b.mat === 'trim' && b.pos[1] > 8)) {
  fails.push('crossroads.towerCap: shipped no white cap above the tower (side view)');
}
if (!crossAt(area.hall.x, area.hall.z, area.hall.w, area.hall.d, 'stone')) {
  fails.push(`crossroads.hall: shipped no ${area.hall.w} x ${area.hall.d} gray hall (side view)`);
}
if (!crossBoxes.some((b) => b.pos[0] === area.hall.x && b.pos[2] === area.hall.z && b.mat === 'roof' && b.pos[1] > 4)) {
  fails.push('crossroads.hallRoof: shipped no dark roof on the gray hall (side view)');
}
const drumPanels = crossBoxes.filter((b) => b.mat === 'trim' && b.rot && Math.abs(Math.hypot(b.pos[0] - area.drum.x, b.pos[2] - area.drum.z) - area.drum.r) < 0.5);
if (drumPanels.length < 6) {
  fails.push(`crossroads.drum: shipped ${drumPanels.length} white drum panels, published side view shows a white drum building (${crossRow.page})`);
}
if (!crossBoxes.some((b) => b.pos[0] === area.vehicle.x && b.pos[2] === area.vehicle.z && b.mat === 'accent' && b.size[2] > 3.5)) {
  fails.push(`crossroads.vehicle: shipped no yellow vehicle at ${area.vehicle.x},${area.vehicle.z} (side view)`);
}
const redParts = crossBoxes.filter((b) => b.pos[0] > area.arch.x - 3 && b.pos[0] < area.arch.x + 3 && b.pos[2] > area.arch.z - 1 && b.pos[2] < area.arch.z + 5 && b.mat === 'red');
if (redParts.length < 3) {
  fails.push(`crossroads.arch: shipped ${redParts.length} red arch parts, published side view shows a red arch/slide (${crossRow.page})`);
}
for (const [hx, hz] of area.hills) {
  if (!crossBoxes.some((b) => b.mat === 'grass' && b.pos[0] === hx && b.pos[2] === hz && b.size[1] > 0.5)) {
    fails.push(`crossroads.hill: shipped no terraced green hill at ${hx},${hz} (side view)`);
  }
}
if (!crossBoxes.some((b) => b.mat === 'pad' && b.pos[0] === area.shard.x && b.pos[2] === area.shard.z)) {
  fails.push(`crossroads.shard: shipped no Jump Shard pad at ${area.shard.x},${area.shard.z} (Maps page)`);
}
for (const s of [-1, 1]) {
  if (!crossAt(0, s * 23.4, 7.0, 2.2, 'stone')) {
    fails.push(`crossroads.spawnPlate: shipped no spawn plate at z ${s * 23.4}`);
  }
}
// Entrance lanes and the spawn-to-centre road must stay walkable.
const crossBlocked = (x, z, half) =>
  crossBoxes.some(
    (b) =>
      b.collide !== false &&
      b.size[1] > 0.42 &&
      b.pos[1] - b.size[1] / 2 < 1.6 &&
      b.pos[1] + b.size[1] / 2 > 0.15 &&
      Math.abs(b.pos[0] - x) < b.size[0] / 2 + half &&
      Math.abs(b.pos[2] - z) < b.size[2] / 2 + half,
  );
for (const [name, x, z, half] of [
  ['stepsFront', -14, 9.0, 1.2],
  ['cowCorner', -9.6, 9.0, 0.6],
  ['hallDoor', 13, 8.2, 1.0],
  ['drumDoor', -12, -1.0, 0.8],
  ['southRoad', 0, -20, 2.0],
  ['northApproach', 7, 6, 1.2],
]) {
  if (crossBlocked(x, z, half)) {
    fails.push(`crossroads.${name}: shipped a collider in the walkable lane at ${x},${z} (side view layout)`);
  }
}
const decorNames = [];
const signFaces = [];
const cowGroups = [];
const decorGroup = {
  add: (o) => {
    if (!o?.name) return;
    decorNames.push(o.name);
    if (o.name === 'sign-RIVALS') signFaces.push({ z: o.position.z, rot: o.rotation.y });
    if (o.name === 'crossroads-cow') cowGroups.push(o);
  },
};
crossSpec.decor(decorGroup);
if (decorNames.filter((n) => n === 'sign-RIVALS').length !== 2) {
  fails.push(`crossroads.decor.sign: shipped ${decorNames.filter((n) => n === 'sign-RIVALS').length} RIVALS faces, expected a two-sided board (side view)`);
}
const southFace = signFaces.some((f) => Math.abs(f.z - (area.sign.z - 0.2)) < 1e-6 && Math.abs(f.rot - Math.PI) < 0.01);
const northFace = signFaces.some((f) => Math.abs(f.z - (area.sign.z + 0.2)) < 1e-6 && Math.abs(f.rot) < 0.01);
if (!southFace || !northFace) {
  fails.push(`crossroads.decor.signFaces: shipped south ${southFace}, north ${northFace}; expected faces outside the posts at z ${(area.sign.z - 0.2).toFixed(2)} and ${(area.sign.z + 0.2).toFixed(2)} (side view)`);
}
const cowAt = cowGroups[0]?.position;
if (!cowAt || Math.abs(cowAt.x - area.cow.x) > 1e-6 || Math.abs(cowAt.z - area.cow.z) > 1e-6) {
  fails.push(`crossroads.decor.cowPos: shipped ${cowAt ? `${cowAt.x},${cowAt.z}` : 'no cow'}, expected ${area.cow.x},${area.cow.z} (gallery image)`);
}
if (decorNames.filter((n) => n === 'sign-CROSSROADS').length !== 2) {
  fails.push('crossroads.decor.signs: shipped must face both spawns, expected two CROSSROADS signs');
}

// Bridge's three previously unviewed signs are two-sided boards, so the text
// is never mirrored from the spawn or from the playable deck.
const bridgeDecorNames = [];
maps.BRIDGE_SPEC.decor({ add: (o) => { if (o?.name) bridgeDecorNames.push(o.name); } });
// 2 guide faces + the one fence-mounted ally side sign.
for (const [label, count] of [['sign-PROPERTY OF', 4], ['sign-SENSEI & CO', 3], ['sign-SEOUL', 4]]) {
  const actual = bridgeDecorNames.filter((n) => n === label).length;
  if (actual !== count) {
    fails.push(`bridge.decorFaces: shipped ${actual} ${label} faces, expected ${count} for a two-sided board (${bridgeRow.page})`);
  }
}

if (fails.length) {
  console.error(`MAP ROSTER FAIL (${fails.length})`);
  for (const f of fails) console.error(' - ' + f);
  process.exit(1);
}
console.log(
  `MAP ROSTER OK: ${shipped.length} shipped maps joined by id to MAP_REFERENCE; ` +
    `${rivalsRows} RIVALS rows joined to their own wiki pages, with source, hazards, divergences and unpublished fields`,
);
console.log('NEXT: Crossroads complete; next unfinished map is Arena (its row still lacks the page\u2019s creator, gamemodes and named layout facts), then the Shooting Range (ziplines and weapon-switch targets).');
