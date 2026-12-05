#!/usr/bin/env node
// Dependency-free release check. The old Playwright scripts needed a browser
// download that this project does not ship; this verifies the actual static
// deployment contract instead.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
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

if (!process.exitCode) console.log('\nStatic release check passed.');
