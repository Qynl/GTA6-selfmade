// Map roster drift check: compares shipped map data to the frozen reference
// table in src/world/map-reference.ts. Run: node scripts/map-roster.mjs
import { execFileSync } from 'node:child_process';

for (const [entry, out] of [
  ['src/world/maps.ts', '/tmp/maps.mjs'],
  ['src/world/arena.ts', '/tmp/arena.mjs'],
  ['src/world/bigArena.ts', '/tmp/bigarena.mjs'],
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
const bigArena = await import('/tmp/bigarena.mjs');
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
let rangeBuilt;
let bigArenaBuilt;
let builtDuelMaps = [];
{
  // Use the real duel-map wrapper: this catches a spawn, yaw or bot list that
  // the builder returns but buildDuelMaps never wires into a session.
  const [width, depth, floor, ceiling] = dimensions(arena.ARENA_BOT_BOUNDS);
  builtDuelMaps = maps.buildDuelMaps({ add() {} });
  arenaBuilt = builtDuelMaps.find((m) => m.id === 'arena');
  rangeBuilt = builtDuelMaps.find((m) => m.id === 'range');
  bigArenaBuilt = builtDuelMaps.find((m) => m.id === 'bigArena');
  if (!rangeBuilt) {
    console.error('MAP ROSTER FAIL (1)\n - range: buildDuelMaps did not return Range');
    process.exit(1);
  }
  if (!bigArenaBuilt) {
    console.error('MAP ROSTER FAIL (1)\n - big-arena: buildDuelMaps did not return Big Arena');
    process.exit(1);
  }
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

const fails = [];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
for (const m of shipped) {
  const ref = MAP_REFERENCE[m.id];
  if (!ref) { fails.push(`${m.id}: shipped map has no reference entry`); continue; }
  for (const field of Object.keys(ref)) {
    if (!same(m[field], ref[field])) {
      fails.push(`${m.id}.${field}: shipped ${JSON.stringify(m[field])}, frozen repo reference ${JSON.stringify(ref[field])}`);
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
const near = (a, b, tol = 1e-6) => Math.abs(a - b) < tol;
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

/* -------------------------------------------------------------------------- */
/* SHOOTING RANGE                                                             */
/* -------------------------------------------------------------------------- */

const rangeRow = RIVALS_MAPS.range;
const rangeArea = mapmod.RANGE_AREAS;
const rangeTraining = mapmod.buildRange({ add() {} });
if (!rangeBuilt) {
  fails.push('range: buildDuelMaps did not return the Range duel map');
} else {
  if (rangeRow.creator !== '@Nosniy') {
    fails.push(`range.creator: shipped ${JSON.stringify(rangeRow.creator)}, published @Nosniy (${rangeRow.page})`);
  }
  if (rangeRow.difficulty !== 'Easy') {
    fails.push(`range.difficulty: shipped ${JSON.stringify(rangeRow.difficulty)}, published Easy (${rangeRow.page})`);
  }
  for (const mode of ['5v5', '1v1v1', '2v2v2', '3v3v3', 'GG', 'TDM', 'FFA']) {
    if (!rangeRow.gamemodes?.includes(mode)) {
      fails.push(`range.gamemodes: shipped ${JSON.stringify(rangeRow.gamemodes)}, published ${mode} (${rangeRow.page})`);
    }
  }
  if (!rangeRow.publishedRewards?.includes('1,000')) {
    fails.push(`range.rewards: shipped ${JSON.stringify(rangeRow.publishedRewards)}, published 10/40/100/300/600/1,000 (${rangeRow.page})`);
  }
  for (const tier of ['10 rounds: 1 Key', '40: Charm Capsule', '100: Wrap Box', '300: Finisher Pack', '600: 4 Keys', '1,000: Diorama Shooting Range Charm']) {
    if (!rangeRow.publishedRewards?.includes(tier)) {
      fails.push(`range.rewards: shipped ${JSON.stringify(rangeRow.publishedRewards)}, published tier missing ${JSON.stringify(tier)} (${rangeRow.page})`);
    }
  }
  for (const note of ['only map accessible in the Lobby and in a match', 'targets or trash bins used to switch weapons are not visible in Duels']) {
    if (!rangeRow.publishedNotes?.includes(note)) {
      fails.push(`range.notes: shipped ${JSON.stringify(rangeRow.publishedNotes)}, published note missing ${JSON.stringify(note)} (${rangeRow.page})`);
    }
  }
  for (const area of ['similar to Arena', 'more complicated than Big Arena']) {
    if (!rangeRow.publishedAreas?.includes(area)) {
      fails.push(`range.areas: shipped ${JSON.stringify(rangeRow.publishedAreas)}, published phrase missing ${JSON.stringify(area)} (${rangeRow.page})`);
    }
  }
  if (!rangeRow.hazards?.includes('black ropes')) {
    fails.push(`range.hazards: shipped ${JSON.stringify(rangeRow.hazards)}, published black ropes/electrical wires (${rangeRow.page})`);
  }
  if (!rangeRow.publishedAreas?.includes('no top-down')) {
    fails.push(`range.publishedAreas: shipped ${JSON.stringify(rangeRow.publishedAreas)}, published page has only a side view and icon, no top-down`);
  }
  if (!rangeRow.publishedUpdateNumbers || rangeRow.publishedUpdateNumbers.length !== 0) {
    fails.push(`range.updates.numbers: shipped ${JSON.stringify(rangeRow.publishedUpdateNumbers)}, published page has no Update section or Range update number`);
  }
  if (/Update \d/.test(rangeRow.publishedUpdates ?? '')) {
    fails.push(`range.updates: shipped ${JSON.stringify(rangeRow.publishedUpdates)}, published page has no Update section`);
  }

  if (rangeArea.floor.width !== 66 || rangeArea.floor.depth !== 66) {
    fails.push(`range.floor: shipped ${rangeArea.floor.width} x ${rangeArea.floor.depth} m, published page gives no dimensions; expected the 66 x 66 m repo model`);
  }
  if (rangeArea.wall.height !== 1.2) {
    fails.push(`range.wall: shipped ${rangeArea.wall.height} m, published page gives no wall height; expected the 1.2 m repo model`);
  }
  if (!sameVec(rangeBuilt.spawn, [rangeArea.spawns.player.x, rangeArea.spawns.player.y, rangeArea.spawns.player.z])) {
    fails.push(`range.spawn: shipped ${JSON.stringify(rangeBuilt.spawn)}, published page gives no spawn coordinate; expected RANGE_AREAS model ${JSON.stringify([rangeArea.spawns.player.x, rangeArea.spawns.player.y, rangeArea.spawns.player.z])}`);
  }
  if (!sameVec(rangeBuilt.opponentSpawn, [rangeArea.spawns.opponent.x, rangeArea.spawns.opponent.y, rangeArea.spawns.opponent.z])) {
    fails.push(`range.opponentSpawn: shipped ${JSON.stringify(rangeBuilt.opponentSpawn)}, published page gives no spawn coordinate; expected RANGE_AREAS model ${JSON.stringify([rangeArea.spawns.opponent.x, rangeArea.spawns.opponent.y, rangeArea.spawns.opponent.z])}`);
  }
  if (!near(rangeBuilt.spawnYaw, rangeArea.spawns.player.yaw) || !near(rangeBuilt.opponentYaw, rangeArea.spawns.opponent.yaw)) {
    fails.push(`range.spawnYaw: shipped ${rangeBuilt.spawnYaw}/${rangeBuilt.opponentYaw}, published page gives no facing; expected RANGE_AREAS model ${rangeArea.spawns.player.yaw}/${rangeArea.spawns.opponent.yaw}`);
  }
  if (rangeArea.spawns.player.z >= 0 || rangeArea.spawns.opponent.z <= 0) {
    fails.push(`range.spawnSides: shipped player z=${rangeArea.spawns.player.z}, opponent z=${rangeArea.spawns.opponent.z}; expected the two published team ends at negative/positive z`);
  }
  if (rangeBuilt.spawn[2] >= 0 || rangeBuilt.opponentSpawn[2] <= 0) {
    fails.push(`range.duelSpawnSides: shipped player z=${rangeBuilt.spawn[2]}, opponent z=${rangeBuilt.opponentSpawn[2]}; expected negative/positive z`);
  }
  if (!sameNested(rangeBuilt.map.botSpawns, rangeArea.botSpawns)) {
    fails.push(`range.botSpawns: shipped ${JSON.stringify(rangeBuilt.map.botSpawns)}, expected RANGE_AREAS model ${JSON.stringify(rangeArea.botSpawns)}`);
  }
  if (rangeBuilt.layout.length !== mapmod.rangeLayout(false).length) {
    fails.push(`range.layout: shipped ${rangeBuilt.layout.length} layout entries, expected ${mapmod.rangeLayout(false).length} from RANGE_AREAS`);
  }

  const rangeFloor = rangeTraining.group.getObjectByName('Range Floor');
  if (!rangeFloor) {
    fails.push('range.floorMesh: shipped no visible Range Floor mesh, but the published Range shows a white grid floor');
  } else if (!rangeFloor.material?.map) {
    fails.push('range.floorTexture: shipped a visible Range Floor with no grid texture map, but the published Range floor is white grid tiles');
  }
  const rangeDuelFloor = rangeBuilt.map.group.getObjectByName('Range Floor');
  if (!rangeDuelFloor) {
    fails.push('range.duelFloorMesh: shipped no visible Range Floor mesh in the duel map');
  } else if (!rangeDuelFloor.material?.map) {
    fails.push('range.duelFloorTexture: shipped a visible Range Floor in the duel map with no grid texture map');
  }

  const rangeWalls = rangeBuilt.map.boxes.filter((b) => b.tag?.startsWith('range:shell:') && b.tag.endsWith('Wall'));
  if (rangeWalls.length !== 4) {
    fails.push(`range.wallEnvelope: shipped ${rangeWalls.length} wall boxes, expected 4`);
  }
  for (const [tag, w, d] of [['northWall', 67.2, 0.6], ['southWall', 67.2, 0.6], ['westWall', 0.6, 66], ['eastWall', 0.6, 66]]) {
    const wall = rangeWalls.find((b) => b.tag === `range:shell:${tag}`);
    if (!wall || !near(wall.size[0], w) || !near(wall.size[2], d) || !near(wall.size[1], 1.2)) {
      fails.push(`range.${tag}: shipped ${wall ? `${wall.size[0]} x ${wall.size[1]} x ${wall.size[2]}` : 'none'}, expected ${w} x 1.2 x ${d}`);
    }
  }

  const rangeExpectedPieces = {
    centralTower: 4, cornerTowerNW: 1, cornerTowerNE: 1, cornerTowerSW: 1, cornerTowerSE: 1,
    archN: 3, archS: 3, archE: 3, archW: 3,
    platformN: 3, platformS: 3, platformE: 3, platformW: 3,
    bridgeN: 1, bridgeS: 1, bridgeE: 1, bridgeW: 1,
    crateNE: 1, crateNW: 1, crateSE: 1, crateSW: 1, crateE: 1, crateW: 1, crateE2: 1, crateW2: 1,
    lWallNW: 2, lWallSE: 2, barNW: 1, barSE: 1, wedgeNE: 1, wedgeSW: 1,
  };
  const rangeExpectedCount = Object.values(rangeExpectedPieces).reduce((a, b) => a + b, 0);
  if (rangeArea.cover.length !== rangeExpectedCount) {
    fails.push(`range.cover: shipped ${rangeArea.cover.length} cover boxes, published side view shows ${rangeExpectedCount} model boxes; expected ${rangeExpectedCount}`);
  }
  for (const [landmark, count] of Object.entries(rangeExpectedPieces)) {
    const actual = rangeArea.cover.filter((c) => c.landmark === landmark).length;
    if (actual !== count) fails.push(`range.${landmark}: shipped ${actual} pieces, published side view model shows ${count}`);
  }
  const rangePieceAt = (landmark, part) => rangeArea.cover.find((c) => c.landmark === landmark && c.part === part);
  const rangeBoxAt = (landmark, part) => rangeBuilt.map.boxes.find((b) => b.tag === `range:${landmark}:${part}`);
  for (const piece of rangeArea.cover) {
    const pure = rangeBuilt.layout.find((b) => b.tag === `range:${piece.landmark}:${piece.part}`);
    const built = rangeBoxAt(piece.landmark, piece.part);
    for (const [where, box] of [['layout', pure], ['map', built]]) {
      if (!box) { fails.push(`range.${piece.landmark}.${piece.part}: no ${where} collider`); continue; }
      if (!sameVec(box.pos, piece.pos) || !sameVec(box.size, piece.size)) {
        fails.push(`range.${piece.landmark}.${piece.part}: ${where} at ${JSON.stringify(box.pos)} size ${JSON.stringify(box.size)}, expected ${JSON.stringify(piece.pos)} size ${JSON.stringify(piece.size)}`);
      }
      if (!sameVec(box.rot ?? [0, 0, 0], piece.rot ?? [0, 0, 0])) {
        fails.push(`range.${piece.landmark}.${piece.part}: ${where} rotation ${JSON.stringify(box.rot)}, expected ${JSON.stringify(piece.rot)} (published angled cover)`);
      }
    }
  }

  const rangeSolids = rangeBuilt.map.boxes.filter((b) => b.collide !== false && b.size[1] > 0.15);
  const rangeBlocked = (x, z, radius = 0.42, yMax = 1.8) =>
    rangeSolids.some((b) => {
      if (b.pos[1] - b.size[1] / 2 >= yMax || b.pos[1] + b.size[1] / 2 <= 0.1) return false;
      const rot = b.rot?.[1] ?? 0;
      const dx = x - b.pos[0];
      const dz = z - b.pos[2];
      const c = Math.cos(rot);
      const s = Math.sin(rot);
      const lx = dx * c - dz * s;
      const lz = dx * s + dz * c;
      return Math.abs(lx) < b.size[0] / 2 + radius && Math.abs(lz) < b.size[2] / 2 + radius;
    });
  if (rangeBlocked(0, -28, 0.55)) fails.push('range.playerSpawn: a collider blocks the open player spawn at 0,-28');
  if (rangeBlocked(0, 28, 0.55)) fails.push('range.opponentSpawn: a collider blocks the open opponent spawn at 0,28');
  if (rangeBlocked(0, -20, 0.55)) fails.push('range.mainRoute: a collider blocks the main circulation route at 0,-20');
  if (!rangeBlocked(0, 0, 0.55, 2.4)) fails.push('range.centralTower: the central tower is missing or not solid');
  if (!rangeBlocked(-12, -8, 0.55, 1.8)) fails.push('range.barNW: the rotated bar is missing or not solid');
  if (!rangeBlocked(12, 8, 0.55, 1.8)) fails.push('range.barSE: the rotated bar is missing or not solid');
  if (!rangeBlocked(12, -8, 0.55, 1.8)) fails.push('range.wedgeNE: the rotated wedge is missing or not solid');
  if (!rangeBlocked(-12, 8, 0.55, 1.8)) fails.push('range.wedgeSW: the rotated wedge is missing or not solid');

  const rangeWires = rangeTraining.group.children.filter((o) => o.name === 'Range Wire').length;
  if (rangeWires !== rangeArea.wires.length) {
    fails.push(`range.wires: shipped ${rangeWires} black wires, published side view shows ${rangeArea.wires.length}; expected ${rangeArea.wires.length}`);
  }
  const rangeDuelWires = rangeBuilt.map.group.children.filter((o) => o.name === 'Range Wire').length;
  if (rangeDuelWires !== rangeArea.wires.length) {
    fails.push(`range.duelWires: shipped ${rangeDuelWires} black wires in the duel map, expected ${rangeArea.wires.length}`);
  }
  if (rangeTraining.dummySpots.length !== rangeArea.targets.length) {
    fails.push(`range.targets: shipped ${rangeTraining.dummySpots.length} training targets, published side view shows ${rangeArea.targets.length}; expected ${rangeArea.targets.length}`);
  }
  const rangeDuelTargets = rangeBuilt.map.boxes.filter((b) => b.tag?.startsWith('range:target')).length;
  if (rangeDuelTargets !== 0) {
    fails.push(`range.duelTargets: shipped ${rangeDuelTargets} targets in the duel map, but the page says targets/trash bins are not visible in Duels`);
  }
  const rangeSpawnPads = rangeBuilt.map.boxes.filter((b) => b.tag?.startsWith('range:spawn:'));
  if (rangeSpawnPads.length !== 2) {
    fails.push(`range.spawnProps: shipped ${rangeSpawnPads.length} spawn pads, expected 2`);
  }
  for (const pad of rangeSpawnPads) {
    if (!sameVec(pad.size, rangeArea.spawnPad.size)) {
      fails.push(`range.spawnProp.size: shipped ${JSON.stringify(pad.size)}, expected RANGE_AREAS model ${JSON.stringify(rangeArea.spawnPad.size)}`);
    }
  }
  const rangeBackstop = rangeTraining.boxes.find((b) => b.tag === 'range:target:backstop');
  if (!rangeBackstop || !sameVec(rangeBackstop.pos, rangeArea.backstop.pos) || !sameVec(rangeBackstop.size, rangeArea.backstop.size)) {
    fails.push(`range.backstop: shipped ${rangeBackstop ? JSON.stringify([rangeBackstop.pos, rangeBackstop.size]) : 'none'}, expected RANGE_AREAS model ${JSON.stringify([rangeArea.backstop.pos, rangeArea.backstop.size])}`);
  }
  for (const [i, target] of rangeArea.targets.entries()) {
    const face = rangeTraining.boxes.find((b) => b.tag === `range:target:${i}`);
    const pad = rangeTraining.boxes.find((b) => b.tag === `range:targetPad:${i}`);
    if (!face || !sameVec(face.size, rangeArea.targetFace.size)) {
      fails.push(`range.targetFace${i}: shipped ${face ? JSON.stringify(face.size) : 'none'}, expected RANGE_AREAS model ${JSON.stringify(rangeArea.targetFace.size)}`);
    }
    if (!pad || !sameVec(pad.size, rangeArea.targetPad.size)) {
      fails.push(`range.targetPad${i}: shipped ${pad ? JSON.stringify(pad.size) : 'none'}, expected RANGE_AREAS model ${JSON.stringify(rangeArea.targetPad.size)}`);
    }
  }

  const rpm = rangeRow.rangeModelProportions;
  const rm = rangeRow.rangeMeasured;
  if (!rm) {
    fails.push('range.measured: no raw pixel readings from the published side image');
  } else {
    if (rm.image !== 'evidence/range-side.webp' || rm.imageSize[0] !== 1000 || rm.imageSize[1] !== 519) {
      fails.push(`range.measured.image: shipped ${JSON.stringify([rm.image, rm.imageSize])}, expected the 1000 x 519 published side image`);
    }
    if (rm.floorVisibleSpanPx !== 820 || rm.floorSpanTolerancePx !== 20) {
      fails.push(`range.measured.floorSpan: shipped ${rm.floorVisibleSpanPx} px +/- ${rm.floorSpanTolerancePx}, measured 820 px +/- 20 on the cropped visible front edge`);
    }
    const measuredFraction = (px) => px / rm.floorVisibleSpanPx;
    const measuredTol = rm.pixelTolerancePx / rm.floorVisibleSpanPx;
    const checkMeasured = (label, built, measuredPx, namedDeviation = false) => {
      const measured = measuredFraction(measuredPx);
      if (!namedDeviation && !near(built, measured, measuredTol + 0.002)) {
        fails.push(`range.measured.${label}: built ${built}, measured ${measured} from ${measuredPx} px / ${rm.floorVisibleSpanPx} px (+/- ${rm.pixelTolerancePx} px)`);
      }
    };
    checkMeasured('centralTowerWidth', rpm?.centralTowerWidth ?? 0, rm.centralTowerWidthPx);
    const measuredCentralHeight = measuredFraction(rm.centralTowerHeightPx);
    if (!near(rpm?.centralTowerHeight ?? 0, measuredCentralHeight, measuredTol + 0.002) && !rangeRow.rangeMeasurementNotes?.includes('capped at 19.8')) {
      fails.push(`range.measured.centralTowerHeight: built ${rpm?.centralTowerHeight}, measured ${measuredCentralHeight} from ${rm.centralTowerHeightPx} px / ${rm.floorVisibleSpanPx} px (+/- ${rm.pixelTolerancePx} px), and no named ceiling deviation`);
    }
    checkMeasured('cornerTowerWidth', rpm?.cornerTowerWidth ?? 0, rm.cornerTowerWidthPx);
    checkMeasured('cornerTowerHeight', rpm?.cornerTowerHeight ?? 0, rm.cornerTowerHeightPx);
    checkMeasured('platformLevel', rpm?.platformLevel ?? 0, rm.platformLevelPx);
    checkMeasured('bridgeLevel', rpm?.bridgeLevel ?? 0, rm.bridgeLevelPx);
    if (!near(rpm?.barRotation ?? 0, rm.barAngleRad, rm.barAngleToleranceRad)) {
      fails.push(`range.measured.barRotation: built ${rpm?.barRotation}, measured ${rm.barAngleRad} rad from the foreground bar edge (+/- ${rm.barAngleToleranceRad})`);
    }
    if (!rangeRow.rangeMeasurementNotes?.includes('capped at 19.8')) {
      fails.push(`range.measured.centralHeight: shipped ${JSON.stringify(rangeRow.rangeMeasurementNotes)}, expected the named 22.5 m -> 19.8 m ceiling deviation`);
    }
  }
  if (!rangeRow.rangeModelBasis?.includes('measured pixels') || !rangeRow.rangeModelBasis?.includes('visible 820 px floor span')) {
    fails.push(`range.modelBasis: shipped ${JSON.stringify(rangeRow.rangeModelBasis)}, expected the measured-pixel basis with the visible 820 px floor span`);
  }
  if (!rpm) {
    fails.push('range.modelProportions: no chosen side-view fractions in the row');
  } else {
    const fw = rangeArea.floor.width;
    const checkRangeProp = (label, value, expected) => {
      if (!near(value, expected)) fails.push(`range.model.${label}: shipped ${value}, model from published side view is ${expected}`);
    };
    const central = rangePieceAt('centralTower', 'body');
    const corner = rangePieceAt('cornerTowerNW', 'body');
    const platform = rangePieceAt('platformN', 'deck');
    const bridge = rangePieceAt('bridgeN', 'deck');
    const archLintel = rangePieceAt('archN', 'lintel');
    const archPillar = rangePieceAt('archN', 'westPillar');
    const bar = rangePieceAt('barNW', 'bar');
    const wedge = rangePieceAt('wedgeNE', 'wedge');
    checkRangeProp('floorAspect', fw / rangeArea.floor.depth, rpm.floorAspect);
    if (central) {
      checkRangeProp('centralTowerWidth', central.size[0] / fw, rpm.centralTowerWidth);
      checkRangeProp('centralTowerHeight', central.size[1] / fw, rpm.centralTowerHeight);
    }
    if (corner) {
      checkRangeProp('cornerTowerWidth', corner.size[0] / fw, rpm.cornerTowerWidth);
      checkRangeProp('cornerTowerHeight', corner.size[1] / fw, rpm.cornerTowerHeight);
    }
    if (platform) checkRangeProp('platformLevel', platform.pos[1] / fw, rpm.platformLevel);
    if (bridge) checkRangeProp('bridgeLevel', bridge.pos[1] / fw, rpm.bridgeLevel);
    if (archLintel) checkRangeProp('archWidth', archLintel.size[0] / fw, rpm.archWidth);
    if (archPillar) checkRangeProp('archHeight', archPillar.size[1] / fw, rpm.archHeight);
    if (bar) {
      checkRangeProp('barLength', bar.size[0] / fw, rpm.barLength);
      checkRangeProp('barRotation', bar.rot?.[1] ?? 0, rpm.barRotation);
    }
    if (wedge) {
      checkRangeProp('wedgeLength', wedge.size[0] / fw, rpm.wedgeLength);
      checkRangeProp('wedgeRotation', wedge.rot?.[1] ?? 0, rpm.wedgeRotation);
    }
    for (const [tag, label, expected] of [
      ['barNW', 'barRotation', rpm.barRotation],
      ['barSE', 'barRotation', rpm.barRotation + Math.PI],
      ['wedgeNE', 'wedgeRotation', rpm.wedgeRotation],
      ['wedgeSW', 'wedgeRotation', rpm.wedgeRotation + Math.PI],
    ]) {
      const piece = rangePieceAt(tag, tag.startsWith('bar') ? 'bar' : 'wedge');
      if (!piece) {
        fails.push(`range.model.${tag}: missing from built Range`);
      } else if (!near(piece.rot?.[1] ?? 0, expected, 1e-6)) {
        fails.push(`range.model.${tag}.${label}: shipped ${piece.rot?.[1] ?? 0}, expected RANGE_AREAS model ${expected}`);
      }
    }
    checkRangeProp('wallHeight', rangeArea.wall.height / fw, rpm.wallHeight);
    checkRangeProp('spawnOffset', Math.abs(rangeArea.spawns.player.z) / fw, rpm.spawnOffset);
    checkRangeProp('wireCount', rangeWires, rpm.wireCount);
  }
}

// Big Arena: one constants module, one builder, one frozen row. Every cover
// piece, shell, spawn, rotation and measured fraction is checked against the
// owning record; deleting or renaming a constant fails here.
const bigArenaRow = RIVALS_MAPS[bigArenaBuilt.id];
  if (bigArenaBuilt.id !== 'bigArena') {
    fails.push(`big-arena.id: shipped ${JSON.stringify(bigArenaBuilt.id)}, expected the Big Arena map id bigArena`);
  }
if (!bigArenaRow) {
  fails.push('big-arena: no RIVALS reference row');
} else {
  if (bigArenaRow.name !== bigArenaBuilt.name) {
    fails.push(`big-arena.name: shipped ${JSON.stringify(bigArenaBuilt.name)}, published ${JSON.stringify(bigArenaRow.name)} (${bigArenaRow.page})`);
  }
  if (bigArenaRow.creator !== '@Nosniy') {
    fails.push(`big-arena.creator: shipped ${JSON.stringify(bigArenaRow.creator)}, published @Nosniy (${bigArenaRow.publishedListPage})`);
  }
  if (bigArenaRow.difficulty !== 'Easy' || bigArenaBuilt.difficulty !== 'Easy') {
    fails.push(`big-arena.difficulty: shipped ${bigArenaBuilt.difficulty}, published ${bigArenaRow.difficulty} (${bigArenaRow.publishedListPage})`);
  }
  for (const mode of ['3v3', '4v4', '5v5', '1v1v1', '2v2v2', 'Ranked 3v3', 'Gun Game', 'Team Deathmatch', 'Free For All', 'Any special gamemode']) {
    if (!bigArenaRow.gamemodes?.includes(mode)) {
      fails.push(`big-arena.gamemodes: shipped ${JSON.stringify(bigArenaRow.gamemodes)}, published includes ${mode} (${bigArenaRow.publishedListPage})`);
    }
  }
  if (!bigArenaRow.publishedListPage?.startsWith('https://robloxrivals.fandom.com/wiki/Maps')) {
    fails.push(`big-arena.listPage: shipped ${JSON.stringify(bigArenaRow.publishedListPage)}, expected the wiki Maps list source`);
  }
  if (!bigArenaRow.publishedAreas?.includes('two-door central gate') || !bigArenaRow.publishedAreas?.includes('ramps')) {
    fails.push(`big-arena.areas: shipped ${JSON.stringify(bigArenaRow.publishedAreas)}, must name the two-door gate and the published ramps (${bigArenaRow.page})`);
  }
  if (!bigArenaRow.divergence?.includes('72 x 84 m') || !bigArenaRow.divergence?.includes('model')) {
    fails.push(`big-arena.divergence: shipped ${JSON.stringify(bigArenaRow.divergence)}, must name the 72 x 84 m model and its measured basis`);
  }
  if (!bigArenaRow.unpublished?.includes('top-down') || !bigArenaRow.unpublished?.includes('spawn coordinates')) {
    fails.push(`big-arena.unpublished: shipped ${JSON.stringify(bigArenaRow.unpublished)}, must name the missing top-down and spawn coordinates`);
  }

  const bm = bigArenaRow.bigArenaMeasured;
  if (!bm) {
    fails.push('big-arena.measured: no raw pixel readings from the published front view');
  } else {
    if (bm.image !== 'evidence/big-arena-page.webp' || bm.imageSize[0] !== 625 || bm.imageSize[1] !== 387) {
      fails.push(`big-arena.measured.image: shipped ${JSON.stringify([bm.image, bm.imageSize])}, expected the 625 x 387 published front view`);
    }
    if (bm.visibleArenaWidthPx !== 590 || bm.widthTolerancePx !== 15 || bm.pixelTolerancePx !== 8) {
      fails.push(`big-arena.measured.width: shipped ${bm.visibleArenaWidthPx} px +/- ${bm.widthTolerancePx}, expected 590 px +/- 15 with +/-8 px structure tolerance`);
    }
    const measuredFraction = (px) => px / bm.visibleArenaWidthPx;
    const measuredTol = bm.pixelTolerancePx / bm.visibleArenaWidthPx;
    const checkBigMeasured = (label, built, measuredPx) => {
      const measured = measuredFraction(measuredPx);
      if (!near(built, measured, measuredTol + 0.002)) {
        fails.push(`big-arena.measured.${label}: built ${built}, measured ${measured} from ${measuredPx} px / ${bm.visibleArenaWidthPx} px (+/- ${bm.pixelTolerancePx} px)`);
      }
    };
    const bp = bigArenaRow.bigArenaModelProportions;
    checkBigMeasured('centralGateWidth', bp?.centralGateWidth ?? 0, bm.centralGateWidthPx);
    checkBigMeasured('sideBlockWidth', bp?.sideBlockWidth ?? 0, bm.sideBlockWidthPx);
    checkBigMeasured('frontWallWidth', bp?.frontWallWidth ?? 0, bm.frontWallWidthPx);
    checkBigMeasured('backBlockWidth', bp?.backBlockWidth ?? 0, bm.backBlockWidthPx);
    checkBigMeasured('centralGateHeight', bp?.centralGateHeight ?? 0, bm.centralGateHeightPx);
    if (!bigArenaRow.bigArenaModelBasis?.includes('measured pixels') || !bigArenaRow.bigArenaModelBasis?.includes('590 px visible arena width')) {
      fails.push(`big-arena.modelBasis: shipped ${JSON.stringify(bigArenaRow.bigArenaModelBasis)}, expected the measured-pixel basis with the 590 px visible width`);
    }
  }

  const bigArea = bigArena.BIGARENA_AREAS;
  const bigLayout = bigArena.bigArenaLayout();
  const bigPieces = bigArenaBuilt.layout;
  const bigPieceAt = (landmark, part) => bigPieces.find((b) => b.tag === `big-arena:${landmark}:${part}`);
  if (!sameNested(bigArenaBuilt.layout, bigLayout)) {
    fails.push('big-arena.layout: buildDuelMaps layout diverged from bigArenaLayout(), so the scene is not consuming the constants module');
  }
  if (!sameVec(bigArenaBuilt.spawn, [bigArea.spawns.player.x, bigArea.spawns.player.y, bigArea.spawns.player.z])) {
    fails.push(`big-arena.spawn: shipped ${JSON.stringify(bigArenaBuilt.spawn)}, expected BIGARENA_AREAS model ${JSON.stringify([bigArea.spawns.player.x, bigArea.spawns.player.y, bigArea.spawns.player.z])}`);
  }
  if (!sameVec(bigArenaBuilt.opponentSpawn, [bigArea.spawns.opponent.x, bigArea.spawns.opponent.y, bigArea.spawns.opponent.z])) {
    fails.push(`big-arena.opponentSpawn: shipped ${JSON.stringify(bigArenaBuilt.opponentSpawn)}, expected BIGARENA_AREAS model ${JSON.stringify([bigArea.spawns.opponent.x, bigArea.spawns.opponent.y, bigArea.spawns.opponent.z])}`);
  }
  if (bigArenaBuilt.spawn[2] >= 0 || bigArenaBuilt.opponentSpawn[2] <= 0) {
    fails.push(`big-arena.spawnSides: shipped ${bigArenaBuilt.spawn[2]}/${bigArenaBuilt.opponentSpawn[2]}, expected negative/positive z team ends`);
  }
  for (const def of bigArea.cover) {
    const built = bigPieceAt(def.landmark, def.part);
    if (!built) {
      fails.push(`big-arena.cover.${def.landmark}.${def.part}: missing from buildDuelMaps`);
      continue;
    }
    if (!sameVec(built.pos, def.pos) || !sameVec(built.size, def.size)) {
      fails.push(`big-arena.cover.${def.landmark}.${def.part}: shipped ${JSON.stringify([built.pos, built.size])}, expected BIGARENA_AREAS ${JSON.stringify([def.pos, def.size])}`);
    }
    if (!sameNested(built.rot ?? null, def.rot ?? null)) {
      fails.push(`big-arena.cover.${def.landmark}.${def.part}.rotation: shipped ${JSON.stringify(built.rot ?? null)}, expected BIGARENA_AREAS ${JSON.stringify(def.rot ?? null)}`);
    }
  }
  for (const tag of ['big-arena:shell:floor', 'big-arena:shell:northWall', 'big-arena:shell:southWall', 'big-arena:shell:westWall', 'big-arena:shell:eastWall']) {
    if (!bigPieces.some((b) => b.tag === tag)) fails.push(`big-arena.shell: missing ${tag}`);
  }
  if (!bigArenaBuilt.map.group.getObjectByName('Big Arena Floor')) {
    fails.push('big-arena.floorMesh: no visible Big Arena Floor mesh in the built map');
  }
  const bpr = bigArenaRow.bigArenaModelProportions;
  const fw = bigArea.floor.width;
  const bigPiece = (landmark, part) => bigPieceAt(landmark, part);
  const checkProp = (label, value, expected) => {
    if (!near(value, expected)) fails.push(`big-arena.model.${label}: shipped ${value}, expected BIGARENA_AREAS model ${expected}`);
  };
  // One source of truth: the guard derives the expected pieces from the
  // owning constants record. A geometry change lands in BIGARENA_AREAS.cover
  // only; the builder loop and this missing-piece check both follow it.
  const expectedBigParts = bigArea.cover.map((def) => `${def.landmark}.${def.part}`);
  const missingTags = expectedBigParts.filter(
    (part) => !bigPieces.some((b) => b.tag === `big-arena:${part.replace('.', ':')}`),
  );
  if (missingTags.length) {
    fails.push(`big-arena.cover.missing: ${missingTags.join(', ')} missing from the built layout`);
  }
  if (expectedBigParts.length !== 25) {
    fails.push(`big-arena.cover.count: shipped ${expectedBigParts.length} pieces, expected 25 from the published front-view model`);
  }
  const gate = bigPiece('centralGate', 'cap');
  const sideW = bigPiece('sideBlockW', 'body');
  const sideE = bigPiece('sideBlockE', 'body');
  const front = bigPiece('frontWall', 'body');
  const backW = bigPiece('backBlockW', 'body');
  const backE = bigPiece('backBlockE', 'body');
  const barNE = bigPiece('barNE', 'bar');
  const barSW = bigPiece('barSW', 'bar');
  if (!gate || !sideW || !sideE || !front || !backW || !backE || !barNE || !barSW) {
    const missing = bigArea.cover
      .filter((def) => !bigPieceAt(def.landmark, def.part))
      .map((def) => `${def.landmark}.${def.part}`);
    fails.push(`big-arena.model.missing: ${missing.join(', ') || 'a measured or rotated piece'} is missing from the built layout`);
  } else {
    checkProp('floorAspect', fw / bigArea.floor.depth, bpr?.floorAspect ?? 0);
    checkProp('centralGateWidth', gate.size[0] / fw, bpr?.centralGateWidth ?? 0);
    checkProp('sideBlockWidth', sideW.size[0] / fw, bpr?.sideBlockWidth ?? 0);
    checkProp('frontWallWidth', front.size[0] / fw, bpr?.frontWallWidth ?? 0);
    checkProp('backBlockWidth', backW.size[0] / fw, bpr?.backBlockWidth ?? 0);
    checkProp('centralGateHeight', (gate.pos[1] + gate.size[1] / 2) / fw, bpr?.centralGateHeight ?? 0);
    checkProp('wallHeight', bigArea.wall.height / fw, bpr?.wallHeight ?? 0);
    checkProp('spawnOffset', Math.abs(bigArea.spawns.opponent.z) / fw, bpr?.spawnOffset ?? 0);
    checkProp('platformLevel', bigPiece('sideBlockW', 'deck').pos[1] / fw, bpr?.platformLevel ?? 0);
    checkProp('barLength', barNE.size[0] / fw, bpr?.barLength ?? 0);
    checkProp('barRotation', barNE.rot?.[1] ?? 0, bpr?.barRotation ?? 0);
    if (!near(barSW.rot?.[1] ?? 0, (bpr?.barRotation ?? 0) + Math.PI)) {
      fails.push(`big-arena.model.barSW.rotation: shipped ${barSW.rot?.[1]}, expected ${(bpr?.barRotation ?? 0) + Math.PI} for the mirrored bar`);
    }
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
console.log('NEXT: Next published map is Big Backrooms (not shipped, not started).');
