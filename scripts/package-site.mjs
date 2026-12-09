/**
 * Package the GitHub Pages artifact.
 *
 * `vite build` writes RIVALS to `dist/`. The public site is QYNL Games: a hub
 * at `/`, RIVALS one level down at `/rivals/`, and the prebuilt Paradise Vice
 * at `/paradise-vice/`. Moving the Vite output under `rivals/` keeps every
 * `base: './'` asset URL intact.
 */
import { cp, mkdir, readdir, rename, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('..', import.meta.url));
const dist = join(project, 'dist');
const game = join(dist, 'rivals');
const hub = join(project, 'site');

try {
  await stat(join(dist, 'index.html'));
} catch {
  throw new Error('dist/index.html is missing — run `vite build` before packaging the site.');
}

await rm(game, { recursive: true, force: true });
await mkdir(game, { recursive: true });

for (const entry of await readdir(dist)) {
  if (entry === 'rivals') continue;
  await rename(join(dist, entry), join(game, entry));
}

for (const entry of await readdir(hub)) {
  await cp(join(hub, entry), join(dist, entry), { recursive: true });
}

console.log('[site] packaged dist/ (QYNL Games launcher) + dist/rivals/ (game)');
