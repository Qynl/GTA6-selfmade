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
let arenaBuilt;
let builtDuelMaps = [];
{
  // Use the real duel-map wrapper: this catches a spawn, yaw or bot list that
  // the builder returns but buildDuelMaps never wires into a session.
  const [width, depth, floor, ceiling] = dimensions(arena.ARENA_BOT_BOUNDS);
  builtDuelMaps = maps.buildDuelMaps({ add() {} });
  arenaBuilt = builtDuelMaps.find((m) => m.id === 'arena');
  if (!arenaBuilt) {
    console.error('MAP ROSTER FAIL (1)\n - arena: buildDuelMaps did not return Arena');
    process.exit(1);
  }
  shipped.push({
    id: 'arena', name: 'Arena', rotation: 3, width, depth, floor, ceiling,
    spawn: arenaBuilt.spawn,
    spawnYaw: arenaBuilt.spawnYaw,
    opponentSpawn: arenaBuilt.opponentSpawn,
    opponentYaw: arenaBuilt.opponentYaw,
    botSpawns: arenaBuilt.map.botSpawns, objectives: [],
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
      fails.push(`${m.id}.${field}: shipped ${JSON.stringify(m[field])}, published reference ${JSON.stringify(ref[field])}`);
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

// Arena: the published clean white grid box, its 13 cover masses and its two
// open team-side spawns must be wired from ARENA_AREAS through the real duel
// wrapper and into the frozen reference. A moved or deleted piece fails here.
const arenaRow = RIVALS_MAPS.arena;
const arenaArea = arena.ARENA_AREAS;
const arenaBoxes = arenaBuilt.layout;
const arenaTag = (landmark, part) => `arena:${landmark}:${part}`;
const arenaPieceAt = (landmark, part) => arenaBoxes.find((b) => b.tag === arenaTag(landmark, part));
const near = (a, b) => Math.abs(a - b) < 1e-6;
const sameVec = (a, b) => a.length === b.length && a.every((v, i) => near(v, b[i]));
const sameNested = (a, b) => JSON.stringify(a) === JSON.stringify(b);

if (arenaRow.difficulty !== 'Easy' || arenaBuilt.difficulty !== 'Easy') {
  fails.push(`arena.difficulty: shipped ${arenaBuilt.difficulty}, published ${arenaRow.difficulty} (${arenaRow.page})`);
}
if (arenaRow.creator !== '@Nosniy') {
  fails.push(`arena.creator: shipped ${JSON.stringify(arenaRow.creator)}, published @Nosniy (${arenaRow.page})`);
}
for (const mode of ['Beginner 2v2', '1v1', '2v2', 'Ranked 1v1', 'Ranked 2v2']) {
  if (!arenaRow.gamemodes?.includes(mode)) {
    fails.push(`arena.gamemodes: shipped ${JSON.stringify(arenaRow.gamemodes)}, published includes ${mode} (${arenaRow.page})`);
  }
}
for (const reward of ['10 rounds: 1 Key', '40: Charm Capsule', '100: Wrap Box', '300: Finisher Pack', '600: 4 Keys', '1,000: Diorama Arena Charm for all weapons']) {
  if (!arenaRow.publishedRewards?.includes(reward)) {
    fails.push(`arena.rewards: shipped ${JSON.stringify(arenaRow.publishedRewards)}, published ${reward} (${arenaRow.page})`);
  }
}
if (!arenaRow.publishedAreas?.includes('central square tower') || !arenaRow.publishedAreas?.includes('angled blocks')) {
  fails.push(`arena.areas: shipped ${JSON.stringify(arenaRow.publishedAreas)}, published grid design with angled blocks and a central cover structure (${arenaRow.page})`);
}
if (arenaRow.publishedAreas?.includes('side galleries') || arenaRow.publishedAreas?.includes('raised end pad')) {
  fails.push(`arena.areas: shipped the old side-gallery/raised-pad claim, but the published page shows none (${arenaRow.page})`);
}
const publishedArenaUpdates = [1, 5, 6, 8, 11, 16, 17, 19, 24];
if (!sameNested(arenaRow.publishedUpdateNumbers, publishedArenaUpdates)) {
  fails.push(`arena.updates.numbers: shipped ${JSON.stringify(arenaRow.publishedUpdateNumbers)}, published Arena-affecting set is ${JSON.stringify(publishedArenaUpdates)} (${arenaRow.page})`);
}
for (const number of publishedArenaUpdates) {
  const update = `Update ${number}`;
  if (!arenaRow.publishedUpdates?.includes(update)) {
    fails.push(`arena.updates: shipped ${JSON.stringify(arenaRow.publishedUpdates)}, missing ${update} (${arenaRow.page})`);
  }
}
if (!arenaRow.publishedUpdates?.includes('outer walls')) {
  fails.push(`arena.updates.outerWalls: shipped ${JSON.stringify(arenaRow.publishedUpdates)}, missing the Update 24 outer-wall bug (${arenaRow.page})`);
}
if (!arenaRow.publishedUpdates?.includes('Halloween') || !arenaRow.publishedUpdates?.includes('Festive')) {
  fails.push(`arena.updates.recolours: shipped ${JSON.stringify(arenaRow.publishedUpdates)}, must record the Halloween and Festive recolours (${arenaRow.page})`);
}
if (!arenaRow.publishedVariant?.includes('Big Arena')) {
  fails.push(`arena.variant: shipped ${JSON.stringify(arenaRow.publishedVariant)}, expected the published Big Arena variant (${arenaRow.page})`);
}
if (arenaRow.publishedVariantShipped !== false) {
  fails.push(`arena.variantShipped: shipped ${arenaRow.publishedVariantShipped}, expected false because Big Arena is not built (${arenaRow.page})`);
}
if (builtDuelMaps.some((m) => m.id === 'big-arena')) {
  fails.push('arena.variantShipped: Big Arena is present in buildDuelMaps, but the row says it is unshipped');
}
if (!arenaRow.unpublished?.includes('objective') || !arenaRow.unpublished?.includes('Big Arena')) {
  fails.push(`arena.unpublished: shipped ${JSON.stringify(arenaRow.unpublished)}, must name the missing objective and Big Arena (${arenaRow.page})`);
}

// The real wrapper must carry the same spawns, bounds and bot list as the
// owning record, and the reference table must equal that real wrapper.
if (!sameVec(arenaBuilt.spawn, [arenaArea.spawns.player.x, arenaArea.spawns.player.y, arenaArea.spawns.player.z])) {
  fails.push(`arena.spawn: shipped ${JSON.stringify(arenaBuilt.spawn)}, published page gives no spawn coordinate; expected ARENA_AREAS model ${JSON.stringify([arenaArea.spawns.player.x, arenaArea.spawns.player.y, arenaArea.spawns.player.z])}`);
}
if (!sameVec(arenaBuilt.opponentSpawn, [arenaArea.spawns.opponent.x, arenaArea.spawns.opponent.y, arenaArea.spawns.opponent.z])) {
  fails.push(`arena.opponentSpawn: shipped ${JSON.stringify(arenaBuilt.opponentSpawn)}, expected ARENA_AREAS ${JSON.stringify([arenaArea.spawns.opponent.x, arenaArea.spawns.opponent.y, arenaArea.spawns.opponent.z])}`);
}
if (!near(arenaBuilt.spawnYaw, arenaArea.spawns.player.yaw) || !near(arenaBuilt.opponentYaw, arenaArea.spawns.opponent.yaw)) {
  fails.push(`arena.spawnYaw: shipped ${arenaBuilt.spawnYaw}/${arenaBuilt.opponentYaw}, published page gives no facing; expected ARENA_AREAS model ${arenaArea.spawns.player.yaw}/${arenaArea.spawns.opponent.yaw}`);
}
if (!sameVec(arenaBuilt.map.spawn, arenaBuilt.spawn)) {
  fails.push(`arena.mapSpawn: shipped ${JSON.stringify(arenaBuilt.map.spawn)}, expected ${JSON.stringify(arenaBuilt.spawn)}`);
}
if (!sameNested(arenaBuilt.map.botSpawns, arenaArea.botSpawns)) {
  fails.push(`arena.botSpawns: shipped ${JSON.stringify(arenaBuilt.map.botSpawns)}, expected ARENA_AREAS ${JSON.stringify(arenaArea.botSpawns)}`);
}
if (arenaBuilt.map.botSpawns.length !== 14) {
  fails.push(`arena.botSpawns.count: shipped ${arenaBuilt.map.botSpawns.length}, expected 14 open lanes`);
}
if (arenaBuilt.map.oob !== undefined || arenaBuilt.map.dummySpots.length > 0) {
  fails.push(`arena.hazard: shipped ${arenaBuilt.map.oob ? 'an out-of-bounds zone' : ''}${arenaBuilt.map.dummySpots.length ? ' objective spots' : ''}, but the Arena page publishes no hazard or objective`);
}
if (arenaBuilt.botBounds.max[1] !== 11 || arenaBuilt.botBounds.min[1] !== 0) {
  fails.push(`arena.boundsY: shipped ${arenaBuilt.botBounds.min[1]}..${arenaBuilt.botBounds.max[1]}, expected 0..11`);
}
if (!sameVec(arenaBuilt.botBounds.min, arena.ARENA_BOT_BOUNDS.min) || !sameVec(arenaBuilt.botBounds.max, arena.ARENA_BOT_BOUNDS.max)) {
  fails.push(`arena.botBounds: shipped ${JSON.stringify(arenaBuilt.botBounds)}, expected ARENA_BOT_BOUNDS ${JSON.stringify(arena.ARENA_BOT_BOUNDS)}`);
}
if (arenaArea.floor.width !== 34 || arenaArea.floor.depth !== 46) {
  fails.push(`arena.floor: shipped ${arenaArea.floor.width} x ${arenaArea.floor.depth} m, published page gives no dimensions; expected the 34 x 46 m model in the row`);
}
const floorBox = arenaBuilt.map.boxes.find((b) => b.tag === 'arena:shell:floor');
if (!floorBox || floorBox.size[0] !== 34 || floorBox.size[2] !== 46) {
  fails.push(`arena.floorCollider: shipped ${floorBox ? `${floorBox.size[0]} x ${floorBox.size[2]}` : 'none'}, expected a 34 x 46 m floor`);
}
for (const [tag, w, d] of [['northWall', 35.4, 0.7], ['southWall', 35.4, 0.7], ['westWall', 0.7, 46], ['eastWall', 0.7, 46]]) {
  const wall = arenaBuilt.map.boxes.find((b) => b.tag === `arena:shell:${tag}`);
  if (!wall || !near(wall.size[0], w) || !near(wall.size[2], d) || !near(wall.size[1], 6)) {
    fails.push(`arena.${tag}: shipped ${wall ? `${wall.size[0]} x ${wall.size[1]} x ${wall.size[2]}` : 'none'}, expected ${w} x 6 x ${d}`);
  }
}
const roofSeal = arenaBuilt.map.boxes.find((b) => b.tag === 'arena:seal:roof');
if (!roofSeal || roofSeal.pos[1] !== 12.1 || roofSeal.render !== false) {
  fails.push('arena.openSky: shipped no invisible ceiling at 12.1 m, expected an open-sky wall box');
}
const refArena = MAP_REFERENCE.arena;
if (refArena.spawnYaw !== arenaBuilt.spawnYaw || refArena.opponentYaw !== arenaBuilt.opponentYaw) {
  fails.push(`arena.referenceYaw: frozen ${refArena.spawnYaw}/${refArena.opponentYaw}, actual ${arenaBuilt.spawnYaw}/${arenaBuilt.opponentYaw}`);
}
if (!sameNested(refArena.botSpawns, arenaBuilt.map.botSpawns)) {
  fails.push(`arena.referenceBotSpawns: frozen ${JSON.stringify(refArena.botSpawns)}, actual ${JSON.stringify(arenaBuilt.map.botSpawns)}`);
}

// Every cover piece in the owning record must exist in both the pure layout and
// the real map boxes, with the recorded position, size and facing.
const expectedPieces = {
  centreTower: 7, northBlock: 1, southBlock: 1, westBlock: 1, eastBlock: 1,
  northWestL: 2, southEastL: 2, northEastGate: 3, southWestGate: 3,
  northWestBar: 1, southEastBar: 1, northEastWedge: 1, southWestWedge: 1,
};
if (arenaArea.cover.length !== 25) {
  fails.push(`arena.cover: shipped ${arenaArea.cover.length} cover boxes, published top-down shows 13 masses (25 boxes); expected 25`);
}
for (const [landmark, count] of Object.entries(expectedPieces)) {
  const actual = arenaArea.cover.filter((c) => c.landmark === landmark).length;
  if (actual !== count) fails.push(`arena.${landmark}: shipped ${actual} pieces, published top-down shows ${count}`);
}
const sole = (landmark, part) => arenaPieceAt(landmark, part);
const shape = (landmark, part, w, d) => {
  const b = sole(landmark, part);
  if (!b || !near(b.size[0], w) || !near(b.size[2], d)) {
    fails.push(`arena.${landmark}.${part}: shipped ${b ? `${b.size[0]} x ${b.size[2]}` : 'none'} m, published top-down proportion is ${w} x ${d} m at this floor scale`);
  }
};
const pm = arenaRow.modelProportions;
if (!pm) {
  fails.push('arena.modelProportions: no measured top-down proportions in the row');
}
const fw = arenaArea.floor.width;
const fd = arenaArea.floor.depth;
const shapeModel = (landmark, part, wf, df) => {
  if (!pm) return;
  shape(landmark, part, wf(pm) * fw, df(pm) * fd);
};
shapeModel('centreTower', 'roof', (p) => p.towerWidth, (p) => p.towerDepth);
shapeModel('northBlock', 'block', (p) => p.endWidth, (p) => p.endDepth);
shapeModel('southBlock', 'block', (p) => p.endWidth, (p) => p.endDepth);
shapeModel('westBlock', 'block', (p) => p.sideWidth, (p) => p.sideDepth);
shapeModel('eastBlock', 'block', (p) => p.sideWidth, (p) => p.sideDepth);
shapeModel('northEastGate', 'lintel', (p) => p.gateWidth, () => 1.2 / fd);
shapeModel('southWestGate', 'lintel', (p) => p.gateWidth, () => 1.2 / fd);
shapeModel('northWestBar', 'bar', (p) => p.barLength, () => 0.9 / fd);
shapeModel('southEastBar', 'bar', (p) => p.barLength, () => 0.9 / fd);
shapeModel('northEastWedge', 'wedge', (p) => p.wedgeLength, () => 1.8 / fd);
shapeModel('southWestWedge', 'wedge', (p) => p.wedgeLength, () => 1.8 / fd);

// The row records the measured top-down fractions. The built pieces must
// reproduce them, so editing a model fraction moves the geometry or fails.
if (pm) {
  const checkProp = (label, get, expected) => {
    const value = get();
    if (value === null) {
      fails.push(`arena.model.${label}: missing cover piece; cannot match the published top-down proportion`);
    } else if (!near(value, expected)) {
      fails.push(`arena.model.${label}: shipped ${value}, model from published top-down is ${expected}`);
    }
  };
  const measure = (landmark, part, pick) => () => {
    const b = sole(landmark, part);
    return b ? pick(b) : null;
  };
  checkProp('floorAspect', () => fw / fd, pm.floorAspect);
  checkProp('endWidth', measure('northBlock', 'block', (b) => b.size[0] / fw), pm.endWidth);
  checkProp('endDepth', measure('northBlock', 'block', (b) => b.size[2] / fd), pm.endDepth);
  checkProp('sideWidth', measure('westBlock', 'block', (b) => b.size[0] / fw), pm.sideWidth);
  checkProp('sideDepth', measure('westBlock', 'block', (b) => b.size[2] / fd), pm.sideDepth);
  checkProp('towerWidth', measure('centreTower', 'roof', (b) => b.size[0] / fw), pm.towerWidth);
  checkProp('towerDepth', measure('centreTower', 'roof', (b) => b.size[2] / fd), pm.towerDepth);
  checkProp('gateWidth', measure('northEastGate', 'lintel', (b) => b.size[0] / fw), pm.gateWidth);
  checkProp('lWidth', measure('northWestL', 'base', (base) => {
    const wing = sole('northWestL', 'wing');
    if (!wing) return null;
    return (base.pos[0] + base.size[0] / 2 - (wing.pos[0] - wing.size[0] / 2)) / fw;
  }), pm.lWidth);
  checkProp('barLength', measure('northWestBar', 'bar', (b) => b.size[0] / fw), pm.barLength);
  checkProp('barRotation', measure('northWestBar', 'bar', (b) => b.rot[1]), pm.barRotation);
  checkProp('wedgeLength', measure('northEastWedge', 'wedge', (b) => b.size[0] / fw), pm.wedgeLength);
  checkProp('wedgeRotation', measure('northEastWedge', 'wedge', (b) => b.rot[1]), pm.wedgeRotation);
}
const floorMesh = arenaBuilt.map.group.getObjectByName('Arena Floor');
if (!floorMesh) {
  fails.push('arena.floorMesh: shipped no visible Arena Floor mesh, but the published Arena shows a white grid floor; only the invisible collider exists');
} else {
  const material = floorMesh.material;
  if (!material || !material.map) {
    fails.push('arena.floorTexture: shipped a visible Arena Floor with no grid texture map, but the published Arena floor is white grid tiles');
  }
}
for (const piece of arenaArea.cover) {
  const pure = arenaPieceAt(piece.landmark, piece.part);
  const built = arenaBuilt.map.boxes.find((b) => b.tag === arenaTag(piece.landmark, piece.part));
  for (const [where, box] of [['layout', pure], ['map', built]]) {
    if (!box) { fails.push(`arena.${piece.landmark}.${piece.part}: no ${where} collider`); continue; }
    if (!sameVec(box.pos, piece.pos) || !sameVec(box.size, piece.size)) {
      fails.push(`arena.${piece.landmark}.${piece.part}: ${where} at ${JSON.stringify(box.pos)} size ${JSON.stringify(box.size)}, expected ${JSON.stringify(piece.pos)} size ${JSON.stringify(piece.size)}`);
    }
    if (!sameVec(box.rot ?? [0, 0, 0], piece.rot ?? [0, 0, 0])) {
      fails.push(`arena.${piece.landmark}.${piece.part}: ${where} rotation ${JSON.stringify(box.rot)}, expected ${JSON.stringify(piece.rot)} (published angled cover)`);
    }
  }
  if (piece.mat !== 'arena') fails.push(`arena.${piece.landmark}.${piece.part}: material ${piece.mat}, published map is plain white`);
  if (piece.rot && (Math.abs(piece.rot[0]) > 1e-9 || Math.abs(piece.rot[2]) > 1e-9)) {
    fails.push(`arena.${piece.landmark}.${piece.part}: tilt ${JSON.stringify(piece.rot)}, published Arena has no ramp`);
  }
}
// No visible roof and no coloured pad/trim material in the cover path.
if (arenaBuilt.map.boxes.some((b) => b.render !== false && b.pos[1] - b.size[1] / 2 > 6)) {
  fails.push('arena.coverRoof: shipped a rendered mass above the 6 m wall, but the published Arena is open to the sky');
}
if (arenaBuilt.layout.some((b) => b.tag?.startsWith('arena:') && b.mat !== 'arena' && b.tag !== 'arena:shell:base')) {
  fails.push('arena.palette: a cover box is not plain white (arena material), published map is white');
}

// Spawns and the central tunnel must be walkable, not merely stored.
const arenaSolids = arenaBuilt.map.boxes.filter((b) => b.collide !== false && b.size[1] > 0.15);
const blocked = (x, z, radius = 0.42, yMax = 1.8) =>
  arenaSolids.some((b) => {
    if (b.pos[1] - b.size[1] / 2 >= yMax || b.pos[1] + b.size[1] / 2 <= 0.1) return false;
    const rot = b.rot?.[1] ?? 0;
    const dx = x - b.pos[0];
    const dz = z - b.pos[2];
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    // Inverse Y rotation: test in the box's own frame so the angled bars and
    // wedges cannot hide a blocked lane behind their axis-aligned footprint.
    const lx = dx * c - dz * s;
    const lz = dx * s + dz * c;
    return Math.abs(lx) < b.size[0] / 2 + radius && Math.abs(lz) < b.size[2] / 2 + radius;
  });
for (const [side, spawn] of [['player', arenaArea.spawns.player], ['opponent', arenaArea.spawns.opponent]]) {
  if (blocked(spawn.x, spawn.z, 0.55)) {
    fails.push(`arena.${side}Spawn: a collider blocks the published open team side at ${spawn.x},${spawn.z}`);
  }
  if (side === 'player' && spawn.z >= 0) fails.push('arena.playerSpawnSide: player is not on the south team side');
  if (side === 'opponent' && spawn.z <= 0) fails.push('arena.opponentSpawnSide: opponent is not on the north team side');
}
if (!near(Math.abs(arenaArea.spawns.player.yaw - arenaArea.spawns.opponent.yaw), Math.PI)) {
  fails.push(`arena.spawnFacing: shipped ${arenaArea.spawns.player.yaw}/${arenaArea.spawns.opponent.yaw}, expected opposite faces`);
}
for (const [index, [x, , z]] of arenaArea.botSpawns.entries()) {
  if (blocked(x, z, 0.5)) fails.push(`arena.botSpawn${index}: a collider blocks the open bot lane at ${x},${z}`);
}
if (blocked(0, 0, 0.55, 2.4)) {
  fails.push('arena.centreInterior: the central tower interior is blocked; the published tower is hollow behind its one door');
}
if (blocked(0, 3.5, 0.55, 2.4)) {
  fails.push('arena.centreDoor: the south-facing tower doorway is blocked; the published side view shows one open door');
}
if (!blocked(0, -3.5, 0.55, 2.4)) {
  fails.push('arena.centreNorthFace: the tower north face is open; the published tower has one south-facing doorway and a solid north wall');
}
// The published low end cover must not hide the central tower from the real
// spawn eye line: a tall wall directly ahead would erase the defining landmark.
for (const [side, z] of [['player', arenaArea.spawns.player.z], ['opponent', arenaArea.spawns.opponent.z]]) {
  const endBlock = arenaArea.cover.find((c) => c.landmark === (z < 0 ? 'northBlock' : 'southBlock'));
  if (!endBlock || (endBlock.size[1] > 1.5)) {
    fails.push(`arena.${side}Sightline: end cover ${endBlock ? endBlock.size[1] : 'missing'} m tall hides the central tower from the published open spawn side`);
  }
}
for (const [name, x, z, r] of [['southLane', 0, -18, 0.5], ['northLane', 0, 18, 0.5], ['eastLane', 15, 0, 0.5], ['westLane', -15, 0, 0.5], ['northEastGate', 10.6, -13, 0.5], ['southWestGate', -10.6, 13, 0.5]]) {
  if (blocked(x, z, r)) fails.push(`arena.${name}: a collider blocks the open published ring at ${x},${z}`);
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
console.log('NEXT: Arena complete; next unfinished map is the Shooting Range (ziplines and weapon-switch targets).');
