#!/usr/bin/env node
// Dependency-free release check. The old Playwright scripts needed a browser
// download that this project does not ship; this verifies the actual static
// deployment contract instead.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { graph } from '../src/world/roads.js';
import { CAPE_ROAD, CAPE_WALK_LOOPS } from '../src/world/capeRoad.js';
import { CAPE_ROAD as CAPE_CONTRACT_ROAD } from '../src/world/capeContract.js';

const root = new URL('..', import.meta.url).pathname;
const fail = (msg) => {
  console.error(`FAIL: ${msg}`);
  process.exitCode = 1;
};
const ok = (msg) => console.log(`ok  ${msg}`);

for (const file of ['index.html', 'dist/index.html', 'public/textures/sand.jpg', 'public/textures/asphalt.jpg']) {
  if (!existsSync(join(root, file))) fail(`missing ${file}`);
  else ok(file);
}

const readme = readFileSync(join(root, 'README.md'), 'utf8');
for (const file of [
  'docs/rebrand-menu.png',
  'docs/loading-screen.png',
  'docs/paradise-day.png',
  'docs/close-car.png',
  'docs/close-player.png',
  'docs/ball-action.png',
  'docs/cape-approach.png',
  'docs/halcyon-causeway.png',
  'docs/close-driver.png',
  'docs/cape-map.png',
  'docs/cape-traffic.png',
]) {
  if (!existsSync(join(root, file))) fail(`README evidence missing ${file}`);
  else if (!readme.includes(file)) fail(`README does not reference ${file}`);
  else if (statSync(join(root, file)).size < 20_000) fail(`README evidence is effectively blank ${file}`);
  else if (file === 'docs/cape-traffic.png') {
    const bytes = statSync(join(root, file)).size;
    const head = readFileSync(join(root, file)).subarray(0, 8);
    if (bytes > 150_000) fail('cape traffic evidence exceeds 150 KB');
    else if (head.toString('hex') !== '89504e470d0a1a0a') fail('cape traffic evidence is not a PNG');
    else ok(file);
  } else ok(file);
}

const headland = readFileSync(join(root, 'src/world/headland.js'), 'utf8');
for (const marker of ['export function regionHeightAt', "from './capeContract.js'", 'createHeadland']) {
  if (!headland.includes(marker)) fail(`headland.js lost ${marker}`);
  else ok(`headland.js ${marker}`);
}
if (!headland.includes("from './capeContract.js'")) fail('headland.js does not consume the shared cape contract');
else if (!headland.includes('CAPE_ROAD.paths')) fail('headland.js does not use the finalized cape paths');
else ok('headland.js uses the shared finalized descriptor');
const roadsSrc = readFileSync(join(root, 'src/world/roads.js'), 'utf8');
if (roadsSrc.includes('./headland.js')) fail('roads.js still imports the world builder');
else ok('roads.js independent of headland');
if (!roadsSrc.includes("from './lane.js'")) fail('roads.js does not use the shared lane factory');
else ok('roads.js shared lane factory');
if (!roadsSrc.includes("from './capeRoad.js'")) fail('roads.js does not read the cape road descriptor');
else if (!roadsSrc.includes('assembleCapeRoute')) fail('roads.js does not use the descriptor assembler');
else if (roadsSrc.includes('stationize') || roadsSrc.includes("from './capePath.js'")) fail('roads.js still owns cape path/lane schema');
else if (!roadsSrc.includes('CAPE_WALK_LOOPS')) fail('roads.js does not consume cape walk loops');
else ok('roads.js consumes the cape descriptor only');
const capeRoadSrc = readFileSync(join(root, 'src/world/capeRoad.js'), 'utf8');
for (const marker of ['export function assembleCapeRoute', 'CAPE_ACTIVATION', 'CAPE_WALK_LOOPS', 'from \'./lane.js\'']) {
  if (!capeRoadSrc.includes(marker)) fail(`capeRoad.js lost ${marker}`);
  else ok(`capeRoad.js ${marker}`);
}
if (capeRoadSrc.includes('export const CAPE_PATHS')) fail('capeRoad.js exports two path schemas');
else if (/HEAD_CTRL|catmull|limitGrade|RAW_PATH_POINTS/.test(capeRoadSrc)) fail('capeRoad.js still owns build-only path construction');
else ok('one finalized cape path schema in the runtime owner');
const capePathSrc = readFileSync(join(root, 'src/world/capePath.js'), 'utf8');
for (const marker of ['HEAD_CTRL', 'catmull', 'limitGrade', 'export const CAPE_PATHS']) {
  if (!capePathSrc.includes(marker)) fail(`capePath.js lost ${marker}`);
  else ok(`capePath.js ${marker}`);
}
if (!CAPE_ROAD?.paths || !Object.isFrozen(CAPE_ROAD)) fail('cape descriptor is not the frozen runtime object');
else if (CAPE_CONTRACT_ROAD !== CAPE_ROAD) fail('cape contract re-exports a different descriptor');
else if (graph.capeDescriptor !== CAPE_ROAD) fail('lane graph does not hold the finalized cape descriptor');
else ok('lane graph, renderer and radar share the exact finalized descriptor object');
for (const loop of CAPE_WALK_LOOPS) {
  if (![loop.x, loop.z, loop.radius].every(Number.isFinite) || loop.radius <= 0) fail(`invalid cape walk loop ${JSON.stringify(loop)}`);
}
if (!capeRoadSrc.includes('assertCapeWalkLoops')) fail('capeRoad.js lost the runtime walk contract');
else ok('cape walk loops carry a runtime walk contract');
const radarSrc = readFileSync(join(root, 'src/ui/radar.js'), 'utf8');
if (!radarSrc.includes("from '../world/capeContract.js'")) fail('radar does not read the shared cape contract');
else if (!radarSrc.includes('CAPE_ROAD.paths')) fail('radar does not draw the finalized cape paths');
else if (radarSrc.includes('HEADLAND_ROAD') || radarSrc.includes('CAPE_RADAR_PATHS')) fail('radar still carries a cape path alias');
else ok('radar draws the finalized cape descriptor');
const trafficSrc = readFileSync(join(root, 'src/entities/traffic.js'), 'utf8');
if (!trafficSrc.includes('isCapeActive')) fail('ped API does not guard cape activation');
else ok('ped API owns cape activation');
const capeRoute = graph.assertCapeRoute();
if (!capeRoute.ok) fail(`cape route is not a connected bidirectional cycle: ${JSON.stringify(capeRoute)}`);
else ok(`cape route connected/bidirectional (${capeRoute.lanes} stations, ${capeRoute.forward} up, ${capeRoute.back} down)`);
const evidence = JSON.parse(readFileSync(join(root, 'docs/cape-traffic.json'), 'utf8'));
if (!evidence.aiDirections?.includes(1) || !evidence.aiDirections?.includes(-1)) fail('cape capture does not prove both AI directions');
else if (!evidence.walk?.ok || evidence.walk.nonWalkable !== 0) fail('cape capture walk contract is not clean');
else if (!Array.isArray(evidence.walk.points) || evidence.walk.points.length !== CAPE_WALK_LOOPS.length * 4) {
  fail('cape capture does not record every walk-loop vertex');
} else if (evidence.walk.points.some((p) => p.walkable !== true || !Number.isFinite(p.ground))) {
  fail('a recorded cape walk-loop vertex is not walkable with a finite ground height');
} else if (evidence.walk.seededPedNonWalkable !== 0) {
  fail('cape capture has a non-walkable seeded pedestrian');
} else if (!Array.isArray(evidence.walk.seededPeds) || !evidence.walk.seededPeds.length) {
  fail('cape capture does not record seeded pedestrians');
} else if (evidence.walk.seededPeds.some((p) => p.walkable !== true || !Number.isFinite(p.ground) || Math.abs(p.y - p.ground) > 0.15)) {
  fail('a seeded cape pedestrian is not walkable with a ground-correct height');
} else if (!(evidence.input?.throttleDowns > 0) || evidence.drive?.orbit !== 0 || evidence.player?.inVehicle !== true) {
  fail('cape capture was not a throttle-only normal-camera drive');
} else if (!(evidence.player?.speedKph > 0)) fail('cape capture player was not moving');
else if (!evidence.image || evidence.image.bytes >= 150_000) fail('cape capture image exceeds the evidence budget');
else if (evidence.image.sha256 !== createHash('sha256').update(readFileSync(join(root, 'docs/cape-traffic.png'))).digest('hex')) {
  fail('cape evidence JSON does not match the shipped image');
} else if (!evidence.image.targetCrop || !existsSync(join(root, evidence.image.targetCrop.path))) {
  fail('cape evidence crop is missing');
} else if (statSync(join(root, evidence.image.targetCrop.path)).size !== evidence.image.targetCrop.bytes
  || createHash('sha256').update(readFileSync(join(root, evidence.image.targetCrop.path))).digest('hex') !== evidence.image.targetCrop.sha256) {
  fail('cape evidence crop does not match its recorded bytes and digest');
} else if (!evidence.behaviorSuite || evidence.behaviorSuite.capeCars !== 16 || evidence.behaviorSuite.uphillCars !== 8 || evidence.behaviorSuite.downhillCars !== 8) {
  fail('cape behavior suite does not record 16 cars split 8/8');
} else if (evidence.behaviorSuite.wheelSamples !== 64 || evidence.behaviorSuite.wheelMaxErrorMetres > 0.001 || evidence.behaviorSuite.overlaps !== 0 || evidence.behaviorSuite.stuckCars !== 0) {
  fail('cape behavior suite wheel/stuck/overlap contract failed');
} else if (evidence.behaviorSuite.turnaroundSamples !== 8 || evidence.behaviorSuite.turnaroundMaxErrorMetres > 0.001) {
  fail('cape turnaround contract failed');
} else if (evidence.behaviorSuite.carjackWheelsFlatMaxErrorMetres > 0.001 || evidence.behaviorSuite.carjackWheelsSlopeMaxErrorMetres > 0.001) {
  fail('cape carjack wheel contract failed');
} else if (evidence.behaviorSuite.onFootCollision?.penetrated !== false || evidence.behaviorSuite.vehicleCollision?.penetrated !== false) {
  fail('cape collision contract failed');
} else if ((evidence.behaviorSuite.onFootCollision?.capsuleFaceGapMetres ?? -1) < -0.001) {
  fail('cape on-foot capsule overlaps the wall face');
} else if (!evidence.behaviorSuite.onFootCollision?.capsuleSeparated
  && !evidence.behaviorSuite.onFootCollision?.capsuleTouchesFace) {
  fail('cape on-foot collision neither separates nor reports face contact');
} else if (!evidence.behaviorSuite.vehicleCollision?.separated) {
  fail('cape vehicle collision does not separate from the wall');
} else ok('cape capture carries runtime direction/walk/pedestrian/speed proof');
const mainSrc = readFileSync(join(root, 'src/main.js'), 'utf8');
if (!mainSrc.includes('-cape`')) fail('main.js lost the cape world id');
else ok('main.js cape world id');
if (mainSrc.includes('_capeSeeded')) fail('main.js reaches into the private cape ped flag');
else ok('main.js uses the ped cape-life API');
if (!mainSrc.includes('syncCapeLife()')) fail('main.js lost the argument-free cape-life call');
else ok('main.js cape-life API owns the crowd count');
if (mainSrc.includes('nearCape') || mainSrc.includes('790') || mainSrc.includes('1490')) {
  fail('main.js still owns cape activation geometry');
} else {
  ok('main.js only calls the cape-life API');
}
let planMismatch = 0;
const capePoints = Object.values(CAPE_ROAD.paths).flatMap((p) => p.points);
for (const lane of graph.capeRoute || []) {
  if (lane.turn) continue;
  // The station sits one lane half-width from the sampled centreline. Accept
  // any descriptor point within that neighbourhood whose finalized y is the
  // station's plan height; a different nearby branch must not satisfy it.
  const yMatch = capePoints.some((p) => {
    if (Math.hypot(lane.ax - p.x, lane.az - p.z) > 6) return false;
    return Math.abs(lane.planY - p.y) <= 1e-6;
  });
  if (!yMatch) planMismatch++;
}
if (planMismatch) fail(`${planMismatch} cape lanes disagree with the finalized path heights`);
else ok('lane graph + descriptor agree on finalized heights');
if (!readme.includes('Cape Halcyon')) fail('README lost the Cape Halcyon section');
else ok('README Cape Halcyon');

if (existsSync(join(root, 'dist/assets'))) {
  const assets = readdirSync(join(root, 'dist/assets'));
  if (!assets.some((f) => f.endsWith('.js'))) fail('dist/assets has no JS bundle');
  else ok('dist JS bundle');
} else {
  fail('missing dist/assets (run npm run build)');
}

const html = existsSync(join(root, 'dist/index.html')) ? readFileSync(join(root, 'dist/index.html'), 'utf8') : '';
if (/src=["']https?:\/\//i.test(html)) fail('dist/index.html loads an absolute remote script');
else ok('relative asset URLs');

const main = readFileSync(join(root, 'src/main.js'), 'utf8');
for (const marker of ['updatePhotoCamera', 'updateSandboxBall', 'dropSandboxBall', 'nearestCooler']) {
  if (!main.includes(marker)) fail(`main.js lost ${marker}`);
  else ok(`main.js ${marker}`);
}

const textures = readdirSync(join(root, 'public/textures'));
if (textures.length !== 2) fail(`expected sand+asphalt maps, found ${textures.join(', ')}`);
else ok('ground maps only');

const loading = existsSync(join(root, 'public/loading')) ? readdirSync(join(root, 'public/loading')) : [];
const panels = loading.filter((f) => f.endsWith('.jpg'));
if (panels.length < 4) fail(`expected 4 loading panels, found ${panels.length}`);
else ok('loading panels');
if (!existsSync(join(root, 'dist/loading/panel-boulevard.jpg'))) fail('loading art missing from dist');
else ok('loading art in dist');

if (!process.exitCode) console.log('\nStatic release check passed.');
