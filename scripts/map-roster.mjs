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

if (fails.length) {
  console.error(`MAP ROSTER FAIL (${fails.length})`);
  for (const f of fails) console.error(' - ' + f);
  process.exit(1);
}
console.log(
  `MAP ROSTER OK: ${shipped.length} shipped maps joined by id to MAP_REFERENCE; ` +
    `${rivalsRows} RIVALS rows joined to their own wiki pages, with source, hazards, divergences and unpublished fields`,
);
console.log('NEXT: Bridge complete; next unfinished map is Crossroads (the page\u2019s Classic: Crossroads recreation is still this repo\u2019s own layout), then the Shooting Range (ziplines and weapon-switch targets).');
