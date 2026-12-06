#!/usr/bin/env node
// Dependency-free release check. The old Playwright scripts needed a browser
// download that this project does not ship; this verifies the actual static
// deployment contract instead.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { graph } from '../src/world/roads.js';
import { CAPE_ROAD } from '../src/world/capeRoad.js';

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
    if (bytes > 120_000) fail('cape traffic evidence is not well under 150 KB');
    else if (head.toString('hex') !== '89504e470d0a1a0a') fail('cape traffic evidence is not a PNG');
    else ok(file);
  } else ok(file);
}

const headland = readFileSync(join(root, 'src/world/headland.js'), 'utf8');
for (const marker of ['export function regionHeightAt', "from './capeRoad.js'", 'createHeadland']) {
  if (!headland.includes(marker)) fail(`headland.js lost ${marker}`);
  else ok(`headland.js ${marker}`);
}
if (!headland.includes('CAPE_ROAD.paths')) fail('headland.js does not consume the finalized cape paths');
else ok('headland.js uses the finalized cape paths');
const roadsSrc = readFileSync(join(root, 'src/world/roads.js'), 'utf8');
if (roadsSrc.includes('./headland.js')) fail('roads.js still imports the world builder');
else ok('roads.js independent of headland');
if (!roadsSrc.includes("from './lane.js'")) fail('roads.js does not use the shared lane factory');
else ok('roads.js shared lane factory');
if (!roadsSrc.includes("from './capeRoad.js'")) fail('roads.js does not read the cape road descriptor');
else if (!roadsSrc.includes('assembleCapeRoute')) fail('roads.js does not use the descriptor assembler');
else if (roadsSrc.includes('stationize') || roadsSrc.includes('CAPE_PATHS')) fail('roads.js still owns cape path/lane schema');
else if (!roadsSrc.includes('CAPE_WALK_LOOPS')) fail('roads.js does not consume cape walk loops');
else ok('roads.js consumes the cape descriptor only');
const capeRoadSrc = readFileSync(join(root, 'src/world/capeRoad.js'), 'utf8');
for (const marker of ['export function assembleCapeRoute', 'CAPE_ACTIVATION', 'CAPE_WALK_LOOPS', 'from \'./lane.js\'']) {
  if (!capeRoadSrc.includes(marker)) fail(`capeRoad.js lost ${marker}`);
  else ok(`capeRoad.js ${marker}`);
}
if (capeRoadSrc.includes('export const CAPE_PATHS')) fail('capeRoad.js exports two path schemas');
else ok('one finalized cape path schema');
const radarSrc = readFileSync(join(root, 'src/ui/radar.js'), 'utf8');
if (!radarSrc.includes("from '../world/capeRoad.js'")) fail('radar does not read the cape descriptor');
else if (!radarSrc.includes('CAPE_ROAD.paths')) fail('radar does not draw the finalized cape paths');
else if (radarSrc.includes('HEADLAND_ROAD')) fail('radar still carries a headland road alias');
else ok('radar draws the finalized cape descriptor');
const trafficSrc = readFileSync(join(root, 'src/entities/traffic.js'), 'utf8');
if (!trafficSrc.includes('isCapeActive')) fail('ped API does not guard cape activation');
else ok('ped API owns cape activation');
const capeRoute = graph.assertCapeRoute();
if (!capeRoute.ok) fail(`cape route is not a connected bidirectional cycle: ${JSON.stringify(capeRoute)}`);
else ok(`cape route connected/bidirectional (${capeRoute.lanes} stations, ${capeRoute.forward} up, ${capeRoute.back} down)`);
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
