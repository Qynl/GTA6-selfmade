#!/usr/bin/env node
// Dependency-free release check. The old Playwright scripts needed a browser
// download that this project does not ship; this verifies the actual static
// deployment contract instead.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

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
  else ok(file);
}

const headland = readFileSync(join(root, 'src/world/headland.js'), 'utf8');
for (const marker of ['export function regionHeightAt', 'const ROAD_SURFACE', 'createHeadland']) {
  if (!headland.includes(marker)) fail(`headland.js lost ${marker}`);
  else ok(`headland.js ${marker}`);
}
const mainSrc = readFileSync(join(root, 'src/main.js'), 'utf8');
if (!mainSrc.includes('-cape`')) fail('main.js lost the cape world id');
else ok('main.js cape world id');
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
