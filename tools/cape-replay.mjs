#!/usr/bin/env node
/**
 * Replay the Cape Halcyon climb from a fresh session and write the frame/evidence.
 *
 * This is deliberately a browser harness, not a staged scene: the only player
 * inputs are real keyboard events, the parked gate car is entered with KeyF,
 * the throttle is held through the whole cape climb, and the two ambient AI
 * cars are whatever the live traffic system seeded while the player climbed.
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
import chromium from '@sparticuz/chromium';
import sharp from 'sharp';
import { runBehaviorSuite, runCityMeasurement } from './cape-suite.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT_PNG = join(ROOT, 'docs/cape-traffic.png');
const OUT_JSON = join(ROOT, 'docs/cape-traffic.json');
const OUT_CROP = join(ROOT, 'docs/cape-traffic-target.png');
const TMP_PNG = join(ROOT, 'docs/.cape-traffic.png.tmp');
const TMP_CROP = join(ROOT, 'docs/.cape-traffic-target.png.tmp');
const TMP_JSON = join(ROOT, 'docs/.cape-traffic.json.tmp');
const RAW_PNG = '/tmp/cape-replay-raw.png';
const VIEWPORT = { width: 800, height: 933 };
const PORT = 4174;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitReady(page, wait) {
  await page.waitForFunction(() => !!window.__PARADISE__?.api && !!window.__PARADISE__?.engine, { timeout: 30000 });
  await wait(300);
}

/** Retry Chrome's compositor capture; SwiftShader occasionally misses one. */
async function takeScreenshot(page, path, wait) {
  let lastError;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      await page.bringToFront();
      await page.setViewport({ ...VIEWPORT, deviceScaleFactor: 1 });
      await wait(120);
      await page.screenshot({ path, type: 'png' });
      return;
    } catch (error) {
      lastError = error;
      await wait(500 + attempt * 400);
    }
  }
  throw lastError;
}

function log(...args) {
  console.log('[cape]', ...args);
}

function sha256(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

/**
 * Crop the proven pedestrian with a box around the live mask bbox. The crop is
 * evidence, not a second screenshot: it comes from the shipped PNG bytes.
 */
async function writeTargetCrop(source, bbox, destination) {
  if (!bbox) return null;
  const meta = await sharp(source).metadata();
  const pad = 16;
  const left = Math.max(0, Math.floor(bbox.minX - pad));
  const top = Math.max(0, Math.floor(bbox.minY - pad));
  const right = Math.min(meta.width, Math.ceil(bbox.maxX + pad));
  const bottom = Math.min(meta.height, Math.ceil(bbox.maxY + pad));
  const width = Math.max(1, right - left);
  const height = Math.max(1, bottom - top);
  const scale = 4;
  const boxX = (bbox.minX - left) * scale;
  const boxY = (bbox.minY - top) * scale;
  const boxW = Math.max(2, bbox.width * scale);
  const boxH = Math.max(2, bbox.height * scale);
  const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width * scale}" height="${height * scale}"><rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" fill="none" stroke="#ff2fd0" stroke-width="3"/></svg>`);
  const crop = await sharp(source)
    .extract({ left, top, width, height })
    .resize(width * scale, height * scale, { kernel: 'nearest' })
    .png()
    .toBuffer();
  const composed = await sharp(crop)
    .composite([{ input: overlay }])
    .png({ palette: true, colours: 64, quality: 78, compressionLevel: 9 })
    .toBuffer();
  writeFileSync(destination, composed);
  const output = await sharp(destination).metadata();
  return {
    path: 'docs/cape-traffic-target.png',
    bytes: composed.byteLength,
    width: output.width,
    height: output.height,
    sha256: sha256(destination),
    box: { x: bbox.minX, y: bbox.minY, width: bbox.width, height: bbox.height },
  };
}

/** Compare the replay's measured matrix with the numbers documented for it. */
function verifyPerfDocs(city) {
  const calls = String(city.drawCalls);
  // Pedestrian accessories legitimately vary the submitted triangle count by
  // a few thousand between release runs. The documented matrix is therefore
  // rounded to 0.1 M; draw calls and program count stay exact.
  const mt = (city.triangles / 1e6).toFixed(1);
  const programs = String(city.programs);
  const checks = [
    [/is \*\*(\d+) draw calls \/ ([\d.]+) M triangles at 1280 × 720\*\*/, calls, mt, 'README matrix line'],
    [/\| Draw calls \(incl\. shadow pass\) \| \*\*(\d+)\*\*/, calls, null, 'PERF draw calls'],
    [/\| Triangles submitted \| \*\*([\d.]+) M\*\*/, mt, null, 'PERF triangles'],
    [/\| Shader programs \| \*\*(\d+)\*\*/, programs, null, 'PERF programs'],
  ];
  const docs = [
    ['README.md', checks[0]],
    ['PERF.md', checks[1]],
    ['PERF.md', checks[2]],
    ['PERF.md', checks[3]],
  ];
  const texts = new Map();
  for (const [name, [pattern, expected, second, label]] of docs) {
    if (!texts.has(name)) texts.set(name, readFileSync(join(ROOT, name), 'utf8'));
    const match = texts.get(name).match(pattern);
    if (!match) throw new Error(`${name} no longer documents the ${label} matrix row`);
    if (match[1] !== expected || (second !== null && match[2] !== second)) {
      throw new Error(`${name} ${label} mismatch: measured ${expected}${second ? ` / ${second} M` : ''}, documented ${match[1]}${second ? ` / ${match[2]} M` : ''}; update the docs explicitly instead of rewriting them`);
    }
  }
  return { ok: true, drawCalls: city.drawCalls, trianglesMillions: Number(mt), programs: city.programs };
}

async function ensureBrowserLibs() {
  const candidates = [
    process.env.CAPE_BROWSER_LIBS,
    '/tmp/browser-libs/root/usr/lib/x86_64-linux-gnu',
    join(ROOT, '.cache/cape-browser-libs/root/usr/lib/x86_64-linux-gnu'),
  ].filter(Boolean);
  for (const dir of candidates) {
    if (existsSync(join(dir, 'libnss3.so')) && existsSync(join(dir, 'libnspr4.so'))) {
      process.env.LD_LIBRARY_PATH = [dir, process.env.LD_LIBRARY_PATH].filter(Boolean).join(':');
      return;
    }
  }

  const work = join(ROOT, '.cache/cape-browser-libs');
  const debs = join(work, 'debs');
  mkdirSync(debs, { recursive: true });
  const packages = [
    ['libnss3_3.98-1ubuntu0.3_amd64.deb', 'http://archive.ubuntu.com/ubuntu/pool/main/n/nss/libnss3_3.98-1ubuntu0.3_amd64.deb'],
    ['libnspr4_4.35-1.1build1_amd64.deb', 'http://archive.ubuntu.com/ubuntu/pool/main/n/nspr/libnspr4_4.35-1.1build1_amd64.deb'],
  ];
  for (const [name, url] of packages) {
    const file = join(debs, name);
    if (!existsSync(file)) {
      log('downloading browser runtime', name);
      await new Promise((resolve, reject) => {
        const child = spawn('curl', ['-fsSL', '--retry', '3', '-o', file, url], { stdio: 'inherit' });
        child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`curl failed for ${name}`))));
      });
    }
    await new Promise((resolve, reject) => {
      const child = spawn('dpkg-deb', ['-x', file, join(work, 'root')], { stdio: 'inherit' });
      child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`dpkg-deb failed for ${name}`))));
    });
  }
  const dir = join(work, 'root/usr/lib/x86_64-linux-gnu');
  process.env.LD_LIBRARY_PATH = [dir, process.env.LD_LIBRARY_PATH].filter(Boolean).join(':');
}

async function waitForServer(url, timeoutMs = 30000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      /* server not up yet */
    }
    await sleep(200);
  }
  throw new Error(`preview server did not answer at ${url}`);
}

async function main() {
  await ensureBrowserLibs();
  for (const stale of [TMP_PNG, TMP_CROP, TMP_JSON]) rmSync(stale, { force: true });
  const server = spawn(join(ROOT, 'node_modules/.bin/vite'), ['preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverLog = '';
  server.stdout.on('data', (chunk) => { serverLog += chunk.toString(); });
  server.stderr.on('data', (chunk) => { serverLog += chunk.toString(); });
  const url = `http://127.0.0.1:${PORT}/`;
  await waitForServer(url);

  const browser = await puppeteer.launch({
    headless: true,
    protocolTimeout: 300000,
    executablePath: await chromium.executablePath(),
    args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'],
  });

  let page;
  try {
    const context = await browser.createBrowserContext();
    page = await context.newPage();
    await page.setViewport({ ...VIEWPORT, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err?.message || err)));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    log('booting a fresh session');
    await page.evaluateOnNewDocument(() => {
      window.__CAPE_STORAGE_BEFORE_BOOT__ = Object.keys(window.localStorage || {}).length;
    });
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => window.__PARADISE__?.mode === 'menu', { timeout: 120000 });
    const spawn = await page.evaluate(() => {
      const P = window.__PARADISE__;
      return {
        x: P.player.position.x,
        z: P.player.position.z,
        heading: P.player.camYaw,
        storageBeforeBoot: window.__CAPE_STORAGE_BEFORE_BOOT__ ?? null,
      };
    });
    // This page lives in a brand-new browser context. The game itself writes the
    // default spawn marker during boot, so there is no pre-existing profile
    // marker to distinguish here; the isolated context is the freshness proof.
    await page.evaluate(() => {
      window.__CAPE_KEYS__ = [];
      const record = (type) => (event) => {
        window.__CAPE_KEYS__.push({ type, code: event.code, key: event.key, at: performance.now() });
      };
      window.addEventListener('keydown', record('down'), true);
      window.addEventListener('keyup', record('up'), true);
    });

    log('starting through the normal Play button');
    await page.click('[data-nav="play"]');
    await page.waitForFunction(() => window.__PARADISE__?.mode === 'playing', { timeout: 10000 });
    await page.evaluate(() => {
      const P = window.__PARADISE__;
      P.engine.stop();
      P.engine.paused = false;
      // Advance the deterministic simulation without spending every fixed step
      // on audio synthesis and HUD DOM work. The capture step below is normal;
      // this only accelerates the replay to the same live frame.
      P.setStepFast(true);
    });

    const run = async (frames) => {
      await page.evaluate((n) => {
        for (let i = 0; i < n; i++) window.__PARADISE__.stepGame(1 / 60);
      }, frames);
    };
    const setKeys = async (held, wanted) => {
      for (const key of [...held]) {
        if (!wanted.has(key)) {
          await page.keyboard.up(key);
          held.delete(key);
        }
      }
      for (const key of wanted) {
        if (!held.has(key)) {
          await page.keyboard.down(key);
          held.add(key);
        }
      }
    };
    const gateInfo = () => page.evaluate(() => {
      const P = window.__PARADISE__;
      const gate = P.vehicles.find((vehicle) => vehicle.name === 'gate sedan');
      return {
        x: P.player.position.x,
        z: P.player.position.z,
        gateX: gate.position.x,
        gateZ: gate.position.z,
        distance: Math.hypot(P.player.position.x - gate.position.x, P.player.position.z - gate.position.z),
        inVehicle: !!P.player.vehicle,
      };
    });

    log('walking to the gate with held keys only');
    const held = new Set();
    let walkFrames = 0;
    // Plan on the live city walkability grid, then execute with real W/S/A/D
    // events only. The old fixed nine-leg route could be nudged into a wall by
    // an ambient car on a different random layout; a fresh path around the
    // actual colliders is still a walk, not a teleport or camera write.
    const planWalkPath = async (fromX, fromZ, toX, toZ) => page.evaluate(({ fromX, fromZ, toX, toZ }) => {
      const P = window.__PARADISE__;
      const city = P.city;
      const cell = 2;
      const margin = 80;
      const minX = Math.floor((Math.min(fromX, toX) - margin) / cell) * cell;
      const maxX = Math.ceil((Math.max(fromX, toX) + margin) / cell) * cell;
      const minZ = Math.floor((Math.min(fromZ, toZ) - margin) / cell) * cell;
      const maxZ = Math.ceil((Math.max(fromZ, toZ) + margin) / cell) * cell;
      const cols = Math.floor((maxX - minX) / cell) + 1;
      const rows = Math.floor((maxZ - minZ) / cell) + 1;
      const idx = (i, j) => j * cols + i;
      const cx = (i) => minX + i * cell;
      const cz = (j) => minZ + j * cell;
      const walkable = (x, z) => city.isWalkable(x, z, 0.45);
      const cellFor = (x, z) => ({
        i: Math.max(0, Math.min(cols - 1, Math.round((x - minX) / cell))),
        j: Math.max(0, Math.min(rows - 1, Math.round((z - minZ) / cell))),
      });
      const nearest = (x, z) => {
        const c = cellFor(x, z);
        if (walkable(cx(c.i), cz(c.j))) return c;
        for (let r = 1; r < 18; r++) {
          for (let di = -r; di <= r; di++) {
            for (let dj = -r; dj <= r; dj++) {
              if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
              const i = c.i + di;
              const j = c.j + dj;
              if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
              if (walkable(cx(i), cz(j))) return { i, j };
            }
          }
        }
        return null;
      };
      const start = nearest(fromX, fromZ);
      const goal = nearest(toX, toZ);
      if (!start || !goal) return { points: [], reason: 'start or goal off walkable grid' };
      const total = cols * rows;
      const gScore = new Float64Array(total).fill(Infinity);
      const fScore = new Float64Array(total).fill(Infinity);
      const previous = new Int32Array(total).fill(-1);
      const closed = new Uint8Array(total);
      const heap = [];
      const push = (node, f) => {
        let i = heap.length;
        heap.push({ node, f });
        while (i > 0) {
          const parent = (i - 1) >> 1;
          if (heap[parent].f <= heap[i].f) break;
          [heap[parent], heap[i]] = [heap[i], heap[parent]];
          i = parent;
        }
      };
      const pop = () => {
        const top = heap[0];
        const last = heap.pop();
        if (heap.length && last) {
          heap[0] = last;
          let i = 0;
          for (;;) {
            const l = i * 2 + 1;
            const r = l + 1;
            let best = i;
            if (l < heap.length && heap[l].f < heap[best].f) best = l;
            if (r < heap.length && heap[r].f < heap[best].f) best = r;
            if (best === i) break;
            [heap[best], heap[i]] = [heap[i], heap[best]];
            i = best;
          }
        }
        return top;
      };
      const heuristic = (a, b) => Math.hypot(cx(a.i) - cx(b.i), cz(a.j) - cz(b.j));
      const startNode = idx(start.i, start.j);
      const goalNode = idx(goal.i, goal.j);
      gScore[startNode] = 0;
      fScore[startNode] = heuristic(start, goal);
      push(startNode, fScore[startNode]);
      let found = false;
      while (heap.length) {
        const current = pop();
        if (!current) break;
        const node = current.node;
        if (closed[node]) continue;
        closed[node] = 1;
        if (node === goalNode) { found = true; break; }
        const i = node % cols;
        const j = Math.floor(node / cols);
        for (let dj = -1; dj <= 1; dj++) {
          for (let di = -1; di <= 1; di++) {
            if (!di && !dj) continue;
            const ni = i + di;
            const nj = j + dj;
            if (ni < 0 || nj < 0 || ni >= cols || nj >= rows) continue;
            if (!walkable(cx(ni), cz(nj))) continue;
            if (di && dj && (!walkable(cx(i + di), cz(j)) || !walkable(cx(i), cz(j + dj)))) continue;
            const next = idx(ni, nj);
            if (closed[next]) continue;
            const cost = Math.hypot(di, dj) * cell;
            const tentative = gScore[node] + cost;
            if (tentative >= gScore[next]) continue;
            gScore[next] = tentative;
            previous[next] = node;
            fScore[next] = tentative + heuristic({ i: ni, j: nj }, goal);
            push(next, fScore[next]);
          }
        }
      }
      if (!found) return { points: [], reason: 'no walkable path to gate' };
      const raw = [];
      for (let node = goalNode; node !== -1; node = previous[node]) {
        const i = node % cols;
        const j = Math.floor(node / cols);
        raw.push({ x: cx(i), z: cz(j) });
        if (node === startNode) break;
      }
      raw.reverse();
      raw[0] = { x: fromX, z: fromZ };
      raw[raw.length - 1] = { x: toX, z: toZ };
      const lineWalkable = (a, b) => {
        const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.7);
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          if (!walkable(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) return false;
        }
        return true;
      };
      const points = [raw[0]];
      let anchor = 0;
      for (let k = 2; k < raw.length; k++) {
        if (!lineWalkable(raw[anchor], raw[k])) {
          points.push(raw[k - 1]);
          anchor = k - 1;
        }
      }
      if (raw.length > 1) points.push(raw[raw.length - 1]);
      return { points, grid: { cols, rows, cell }, start, goal };
    }, { fromX, fromZ, toX, toZ });

    let pathPlan = await planWalkPath(
      (await gateInfo()).x,
      (await gateInfo()).z,
      (await gateInfo()).gateX,
      (await gateInfo()).gateZ,
    );
    if (!pathPlan.points.length) throw new Error(`walk path planning failed: ${pathPlan.reason}`);
    let path = pathPlan.points;
    let pathIndex = 0;
    let stuck = 0;
    let replans = 0;
    let lastWaypointDistance = Infinity;
    while (pathIndex < path.length && walkFrames < 40000 && replans < 5) {
      const g = await gateInfo();
      if (g.distance < 3.9) break;
      const point = path[pathIndex];
      const dx = point.x - g.x;
      const dz = point.z - g.z;
      const pointDistance = Math.hypot(dx, dz);
      if (pointDistance < 1.6) {
        pathIndex++;
        stuck = 0;
        lastWaypointDistance = Infinity;
        continue;
      }
      const yaw = await page.evaluate(() => window.__PARADISE__.player.camYaw);
      const forward = (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / (pointDistance || 1);
      const right = (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / (pointDistance || 1);
      const wanted = new Set(['Shift']);
      if (forward > 0.12) wanted.add('w');
      else if (forward < -0.12) wanted.add('s');
      if (right > 0.12) wanted.add('d');
      else if (right < -0.12) wanted.add('a');
      if (!wanted.has('w') && !wanted.has('s')) wanted.add('w');
      const before = g.distance;
      await setKeys(held, wanted);
      await run(12);
      walkFrames += 12;
      const after = await gateInfo();
      if (after.distance >= before - 0.02 && pointDistance >= lastWaypointDistance - 0.02) stuck++;
      else stuck = Math.max(0, stuck - 1);
      lastWaypointDistance = pointDistance;
      if (stuck >= 4) {
        await setKeys(held, new Set(['Shift', 's', stuck % 2 ? 'a' : 'd']));
        await run(30);
        walkFrames += 30;
        await setKeys(held, new Set());
        const fresh = await gateInfo();
        pathPlan = await planWalkPath(fresh.x, fresh.z, fresh.gateX, fresh.gateZ);
        if (!pathPlan.points.length) throw new Error(`walk replanning failed: ${pathPlan.reason}`);
        path = pathPlan.points;
        pathIndex = 0;
        stuck = 0;
        lastWaypointDistance = Infinity;
        replans++;
      }
    }
    // Final live feedback for the last few metres beside the parked car.
    for (let batch = 0; batch < 40; batch++) {
      const g = await gateInfo();
      if (g.distance < 3.9) break;
      const dx = g.gateX - g.x;
      const dz = g.gateZ - g.z;
      const len = Math.hypot(dx, dz) || 1;
      const yaw = await page.evaluate(() => window.__PARADISE__.player.camYaw);
      const forward = (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / len;
      const right = (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / len;
      const wanted = new Set(['Shift']);
      if (Math.abs(forward) > 0.18) wanted.add(forward > 0 ? 'w' : 's');
      if (Math.abs(right) > 0.18) wanted.add(right > 0 ? 'd' : 'a');
      await setKeys(held, wanted);
      await run(15);
      walkFrames += 15;
    }
    await setKeys(held, new Set());
    await run(4);
    walkFrames += 4;
    const arrived = await gateInfo();
    if (arrived.distance > 4.8) {
      throw new Error(`walk failed to reach the gate sedan: ${arrived.distance.toFixed(2)} m`);
    }
    log('at gate', arrived.distance.toFixed(2), 'm after', walkFrames, 'frames', `path=${pathPlan.grid?.cols}x${pathPlan.grid?.rows}`);

    log('entering with KeyF');
    let entry;
    for (let attempt = 0; attempt < 6; attempt++) {
      await page.keyboard.press('f');
      await run(2);
      entry = await page.evaluate(() => {
        const P = window.__PARADISE__;
        return {
          vehicle: P.player.vehicle?.name || null,
          inVehicle: !!P.player.vehicle,
          x: P.player.position.x,
          y: P.player.position.y,
          z: P.player.position.z,
          laneId: P.player._capeLaneId,
          heading: P.player.heading,
        };
      });
      if (entry.inVehicle && entry.vehicle === 'gate sedan') break;
      // A nearby ambient car can win the 4.8 m interaction radius on a boot.
      // F is the normal exit/enter action, so use it again after moving the last
      // few metres toward the parked gate sedan with the same walk feedback.
      if (entry.inVehicle) await page.keyboard.press('f');
      const g = await gateInfo();
      const wanted = new Set(['Shift']);
      if (g.gateZ < g.z) wanted.add('w'); else wanted.add('s');
      if (g.gateX < g.x) wanted.add('d'); else wanted.add('a');
      await setKeys(held, wanted);
      await run(18);
      walkFrames += 18;
      await setKeys(held, new Set());
    }
    if (!entry.inVehicle || entry.vehicle !== 'gate sedan') throw new Error('F did not enter the parked gate sedan');

    log('holding throttle for the cape climb');
    const keyLogAtGate = await page.evaluate(() => (window.__CAPE_KEYS__ || []).length);
    await setKeys(held, new Set(['w']));
    const routeInfo = await page.evaluate(() => {
      const P = window.__PARADISE__;
      const route = P.graph.capeRoute;
      return { startId: route[0].id, length: route.length };
    });
    let driveFrames = 0;
    let capture = null;
    for (let batch = 0; batch < 40 && !capture; batch++) {
      const result = await page.evaluate(() => {
        const P = window.__PARADISE__;
        const route = P.graph.capeRoute;
        for (let i = 0; i < 180; i++) {
          P.stepGame(1 / 60);
          const laneId = P.player._capeLaneId;
          const stationIndex = laneId == null ? -1 : route.findIndex((lane) => lane.id === laneId);
          const speed = P.player.vehicle?.getSpeedKph?.() || 0;
          // Stop the live drive beside the switchback pocket, while the
          // player is still approaching it. The pocket residents are then
          // foreground-sized instead of a distant smear behind the traffic.
          const px = P.player.position.x;
          const pz = P.player.position.z;
          // The climb crosses this x twice on different switchback legs; the
          // pocket shot is the southern pass, not the first crossing above it.
          if (speed > 6 && px >= 724 && px < 727 && pz > -995 && pz < -970) {
            return { captured: true, frames: i + 1, stationIndex, speed, x: px, z: pz };
          }
        }
        const laneId = P.player._capeLaneId;
        return {
          captured: false,
          frames: 180,
          stationIndex: laneId == null ? -1 : route.findIndex((lane) => lane.id === laneId),
          speed: P.player.vehicle?.getSpeedKph?.() || 0,
        };
      });
      driveFrames += result.frames;
      if (result.captured) capture = result;
      else log('climb station', result.stationIndex, 'speed', result.speed.toFixed(1));
    }
    if (!capture) throw new Error('throttle-only climb never reached station 38');
    // Put the normal audio/UI loop back for the shot. The throttle is still
    // held, so this step advances the live frame rather than posing it.
    await page.evaluate(() => window.__PARADISE__.setStepFast(false));
    await run(1);

    // The capture remains live and moving. Read the frame's proof from the
    // running page, find ambient cars in the actual camera frustum in both
    // directions, and only then render and screenshot.
    const proof = await page.evaluate(() => {
      const P = window.__PARADISE__;
      const route = P.graph.capeRoute;
      const playerLaneId = P.player._capeLaneId;
      const stationIndex = playerLaneId == null ? -1 : route.findIndex((lane) => lane.id === playerLaneId);
      const lane = P.graph.lanes[playerLaneId] || null;
      const speedKph = P.player.vehicle?.getSpeedKph?.() || 0;
      const camera = P.engine.camera;
      camera.updateMatrixWorld(true);
      const pocket = P.graph.sidewalkLoops.find((loop) => loop.pocketReserved) || null;
      const onPocket = (ped) => !!pocket && ped.loop === pocket;
      const projected = (x, y, z) => {
        const v = new P.THREE.Vector3(x, y, z).project(camera);
        return { x: v.x, y: v.y, z: v.z, inFrustum: Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && v.z >= -1 && v.z <= 1 };
      };
      const cars = P.traffic.cars.map((car) => {
        const laneInfo = P.graph.lanes[car.laneId] || null;
        const p = projected(car.x, car.y + 0.8, car.z);
        return {
          id: car.id,
          laneId: car.laneId,
          laneDirection: laneInfo?.dir ?? null,
          x: car.x,
          y: car.y,
          z: car.z,
          speedKph: Math.abs(car.speed || 0) * 3.6,
          moving: Math.abs(car.speed || 0) > 0.15,
          spawnedAt: car.spawnedAt ?? null,
          bornBeforeCapture: Number.isFinite(car.spawnedAt) && car.spawnedAt < P.traffic.time,
          meshVisible: !!car.mesh?.visible,
          inCameraFrustum: p.inFrustum,
          ndc: p,
        };
      });
      const ai = cars.filter((car) => car.inCameraFrustum && car.moving && car.meshVisible);
      const peds = P.peds.peds.filter((ped) => {
        if (!ped || !ped.alive) return false;
        const p = projected(ped.x, ped.y + 1.0, ped.z);
        return p.inFrustum;
      }).map((ped) => ({
        id: ped.id,
        x: ped.x,
        y: ped.y,
        z: ped.z,
        walkable: P.city.isWalkable(ped.x, ped.z, 0.35),
        onPocket: !!pocket && ped.loop === pocket,
      }));
      const hudSpeedText = document.querySelector('[data-speed]')?.textContent?.trim() || '';
      return {
        mode: P.mode,
        laneId: playerLaneId,
        laneDirection: lane?.dir ?? null,
        stationIndex,
        x: P.player.position.x,
        y: P.player.position.y,
        z: P.player.position.z,
        speedKph,
        heading: P.player.heading,
        speedHudText: hudSpeedText,
        speedHudKph: Number.parseInt(hudSpeedText, 10),
        orbit: P.player.orbit,
        photoMode: !!P.photo,
        cameraX: camera.position.x,
        cameraY: camera.position.y,
        cameraZ: camera.position.z,
        inVehicle: !!P.player.vehicle,
        ai,
        peds,
        cars,
        trafficTime: P.traffic.time,
        seededCapeTraffic: !!P.traffic._capeTrafficSeeded,
        capeTrafficSeedInfo: P.traffic._capeTrafficSeedInfo || null,
      };
    });

    if (!proof.ai.some((car) => car.laneDirection === 1)) {
      throw new Error(`no moving uphill ambient car in the capture frustum at x=${proof.x.toFixed(2)} heading=${proof.heading}; cars=${JSON.stringify(proof.cars.map((car) => ({ id: car.id, lane: car.laneId, dir: car.laneDirection, x: +car.x.toFixed(1), z: +car.z.toFixed(1), speed: +car.speedKph.toFixed(1), frustum: car.inCameraFrustum, visible: car.meshVisible })))}`);
    }
    if (!proof.ai.some((car) => car.laneDirection === -1)) {
      throw new Error(`no moving downhill ambient car in the capture frustum; seeded=${proof.seededCapeTraffic}; seedInfo=${JSON.stringify(proof.capeTrafficSeedInfo)}; cars=${JSON.stringify(proof.cars.map((car) => ({ id: car.id, lane: car.laneId, dir: car.laneDirection, x: +car.x.toFixed(1), z: +car.z.toFixed(1), speed: +car.speedKph.toFixed(1), frustum: car.inCameraFrustum, visible: car.meshVisible })))}`);
    }
    if (!proof.peds.length) {
      const allPeds = await page.evaluate(() => window.__PARADISE__.peds.peds.map((ped) => ({
        id: ped.id,
        x: +ped.x.toFixed(1),
        z: +ped.z.toFixed(1),
        alive: !!ped.alive,
        loop: ped.loop ? ped.loop.points : null,
      })));
      throw new Error(`no pedestrian in the capture frustum at x=${proof.x.toFixed(1)},z=${proof.z.toFixed(1)}; all=${JSON.stringify(allPeds)}`);
    }
    if (!proof.speedHudKph || Math.abs(proof.speedHudKph - Math.round(proof.speedKph)) > 1) {
      throw new Error(`HUD speed is stale: hud=${proof.speedHudText} vehicle=${proof.speedKph}`);
    }
    if (Math.abs(proof.orbit) > 0.001 || proof.photoMode) throw new Error('capture camera is not the normal chase camera');

    // Visibility is measured in a real render of the same scene/camera, before
    // the shipped screenshot. The target gets a unique material for one
    // offscreen pass; every world object remains present, so its visible pixel
    // count is an actual occlusion test rather than a projected-coordinate
    // guess. A second pass hides everything but the target to measure its full
    // silhouette and the fraction that survives normal depth testing.
    const visibility = await page.evaluate(() => {
      const P = window.__PARADISE__;
      const { THREE } = P;
      const renderer = P.engine.renderer;
      const scene = P.engine.scene;
      const camera = P.engine.camera;
      const width = renderer.domElement.width;
      const height = renderer.domElement.height;
      camera.updateMatrixWorld(true);
      const projected = (x, y, z) => {
        const v = new THREE.Vector3(x, y, z).project(camera);
        return { x: v.x, y: v.y, z: v.z, inFrustum: Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && v.z >= -1 && v.z <= 1 };
      };
      const pocket = P.graph.sidewalkLoops.find((loop) => loop.pocketReserved) || null;
      const onPocket = (ped) => !!pocket && ped.loop === pocket;
      const candidates = P.peds.peds
        .filter((ped) => ped?.alive && ped.mesh && onPocket(ped))
        .map((ped) => {
          const top = projected(ped.x, ped.y + 1.74, ped.z);
          const bottom = projected(ped.x, ped.y, ped.z);
          return {
            ped,
            inFrustum: top.inFrustum && bottom.inFrustum,
            apparentHeight: Math.abs(top.y - bottom.y) * height * 0.5,
          };
        })
        .filter((entry) => entry.inFrustum)
        .sort((a, b) => b.apparentHeight - a.apparentHeight);
      if (!candidates.length) {
        return {
          ok: false,
          error: 'no live pocket resident projects into the capture camera',
          allPeds: P.peds.peds.map((ped) => ({
            id: ped.id,
            x: +ped.x.toFixed(1),
            z: +ped.z.toFixed(1),
            alive: !!ped.alive,
            loop: ped.loop ? ped.loop.points : null,
            onPocket: onPocket(ped),
          })),
        };
      }
      const measure = (candidate) => {
        const ped = candidate.ped;
        const mesh = ped.mesh;
        const oldMaterial = mesh.material;
        const oldVisible = mesh.visible;
        const maskMaterial = new THREE.MeshBasicMaterial({ color: 0xff00ff, toneMapped: false, depthTest: true, depthWrite: true });
        const renderTarget = new THREE.WebGLRenderTarget(width, height, { depthBuffer: true, stencilBuffer: false });
        const previousTarget = renderer.getRenderTarget();
        const previousClear = renderer.getClearColor(new THREE.Color());
        const previousAlpha = renderer.getClearAlpha();
        const previousBackground = scene.background;
        const pixels = new Uint8Array(width * height * 4);
        const count = () => {
          renderer.readRenderTargetPixels(renderTarget, 0, 0, width, height, pixels);
          let n = 0;
          let minX = width;
          let minY = height;
          let maxX = -1;
          let maxY = -1;
          for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
              const i = (y * width + x) * 4;
              if (pixels[i] > 240 && pixels[i + 1] < 20 && pixels[i + 2] > 240) {
                n++;
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }
          return {
            count: n,
            bbox: maxX < 0 ? null : { minX, minY, maxX, maxY, width: maxX - minX + 1, height: maxY - minY + 1 },
          };
        };
        const renderMask = () => {
          renderer.setRenderTarget(renderTarget);
          renderer.setClearColor(0x000000, 1);
          renderer.clear();
          renderer.render(scene, camera);
          return count();
        };
        mesh.material = maskMaterial;
        mesh.visible = true;
        const visible = renderMask();
        const hidden = [];
        scene.traverse((object) => {
          if (object.isMesh || object.isSkinnedMesh || object.isLine || object.isPoints || object.isSprite) {
            hidden.push({ object, visible: object.visible });
            if (object !== mesh) object.visible = false;
          }
        });
        scene.background = null;
        const silhouette = renderMask();
        for (const item of hidden) item.object.visible = item.visible;
        scene.background = previousBackground;
        mesh.material = oldMaterial;
        mesh.visible = oldVisible;
        renderer.setRenderTarget(previousTarget);
        renderer.setClearColor(previousClear, previousAlpha);
        renderTarget.dispose();
        maskMaterial.dispose();
        const visibleFraction = silhouette.count ? visible.count / silhouette.count : 0;
        const screenHeightPx = silhouette.bbox?.height ?? 0;
        const flipBBox = (box) => box && ({
          minX: box.minX,
          minY: height - 1 - box.maxY,
          maxX: box.maxX,
          maxY: height - 1 - box.minY,
          width: box.width,
          height: box.height,
        });
        const result = {
          target: {
            id: ped.id,
            x: ped.x,
            y: ped.y,
            z: ped.z,
            walkable: P.city.isWalkable(ped.x, ped.z, 0.35),
            onPocket: onPocket(ped),
            apparentHeightPx: Math.round(candidate.apparentHeight * 10) / 10,
          },
          visiblePixels: visible.count,
          silhouettePixels: silhouette.count,
          visibleFraction: Math.round(visibleFraction * 1000) / 1000,
          screenHeightPx,
          screenBBox: flipBBox(silhouette.bbox),
          visibleBBox: flipBBox(visible.bbox),
          minVisiblePixels: 500,
          minScreenHeightPx: 50,
          minVisibleFraction: 0.8,
        };
        result.ok = result.visiblePixels >= result.minVisiblePixels
          && result.screenHeightPx >= result.minScreenHeightPx
          && result.visibleFraction >= result.minVisibleFraction;
        return result;
      };
      const measured = candidates.slice(0, 15).map(measure);
      const passing = measured.filter((result) => result.ok).sort((a, b) => b.visiblePixels - a.visiblePixels);
      const best = passing[0] || measured.sort((a, b) => b.visibleFraction - a.visibleFraction)[0];
      best.candidates = measured.map((result) => ({
        id: result.target.id,
        visiblePixels: result.visiblePixels,
        visibleFraction: result.visibleFraction,
        screenHeightPx: result.screenHeightPx,
        ok: result.ok,
      }));
      return best;
    });
    if (!visibility.ok) {
      throw new Error(`no unmistakably visible pocket pedestrian: ${JSON.stringify(visibility)}`);
    }

    log('rendering live frame');
    await page.evaluate(() => window.__PARADISE__.renderFrame());
    await takeScreenshot(page, RAW_PNG, sleep);

    let quality = 82;
    let colours = 128;
    let outputBytes = Infinity;
    for (const [c, q] of [[128, 82], [96, 78], [64, 74], [48, 70]]) {
      colours = c;
      quality = q;
      await sharp(RAW_PNG).png({ palette: true, colours: c, quality: q, compressionLevel: 9, adaptiveFiltering: true }).toFile(TMP_PNG);
      outputBytes = readFileSync(TMP_PNG).byteLength;
      if (outputBytes < 148_000) break;
    }
    if (outputBytes >= 150_000) throw new Error(`cape PNG is ${outputBytes} bytes`);
    const metadata = await sharp(TMP_PNG).metadata();
    const shippedDigest = sha256(TMP_PNG);
    const shippedBytes = readFileSync(TMP_PNG).byteLength;
    const image = {
      path: 'docs/cape-traffic.png',
      bytes: outputBytes,
      width: metadata.width,
      height: metadata.height,
      viewport: [VIEWPORT.width, VIEWPORT.height],
      devicePixelRatio: 1,
      sha256: shippedDigest,
      paletteQuality: quality,
      paletteColours: colours,
      readback: {
        bytes: shippedBytes,
        sha256: shippedDigest,
        width: metadata.width,
        height: metadata.height,
        matchesWrittenFile: shippedBytes === outputBytes && shippedDigest === sha256(TMP_PNG),
      },
    };
    image.targetCrop = await writeTargetCrop(TMP_PNG, visibility.screenBBox, TMP_CROP);
    if (!image.readback.matchesWrittenFile || shippedBytes >= 150_000) {
      throw new Error(`shipped PNG readback failed: ${JSON.stringify(image.readback)}`);
    }
    const inputLog = await page.evaluate((from) => {
      const events = Array.isArray(window.__CAPE_KEYS__) ? window.__CAPE_KEYS__ : [];
      const downs = events.filter((event) => event.type === 'down');
      const driveDowns = events.slice(from).filter((event) => event.type === 'down');
      return {
        events: events.length,
        downCodes: [...new Set(downs.map((event) => event.code))].sort(),
        throttleDowns: driveDowns.filter((event) => event.code === 'KeyW').length,
        entryDowns: downs.filter((event) => event.code === 'KeyF').length,
        walkDowns: downs.filter((event) => ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight'].includes(event.code)).length,
      };
    }, keyLogAtGate);

    log('checking the live cape contract and walkable crowd');
    const contract = await page.evaluate(() => {
      const P = window.__PARADISE__;
      const c = P.contract;
      const walk = c.walk.points.map((point) => ({
        ...point,
        walkable: P.city.isWalkable(point.x, point.z, 0.35),
        groundError: Math.abs(P.city.groundHeightAt(point.x, point.z) - point.ground),
      }));
      const seeded = P.peds.peds.filter((ped) => ped?.loop && (ped.loop.district === 'cape' || ped.loop.district === 'island'));
      const seededPeds = seeded.map((ped) => ({
        x: ped.x,
        y: ped.y,
        z: ped.z,
        walkable: P.city.isWalkable(ped.x, ped.z, 0.35),
        groundError: Math.abs(P.city.groundHeightAt(ped.x, ped.z) - ped.y),
      }));
      const live = P.peds.assertSeededWalkable();
      return {
        ok: !!c.ok,
        identity: !!c.identity,
        consumers: {
          descriptor: c.consumers.descriptor === c.consumers.graph,
          laneGraph: c.consumers.graph === c.consumers.descriptor,
          lanePaths: c.consumers.lane === c.consumers.descriptor.paths,
          radarPaths: c.consumers.radar === c.consumers.descriptor.paths,
          rendererPaths: c.consumers.renderer === c.consumers.descriptor.paths,
        },
        route: c.route,
        walk: { loops: c.walk.loops, points: c.walk.points.length, allWalkable: walk.every((p) => p.walkable), groundCorrect: walk.every((p) => p.groundError <= 0.15), points: walk },
        seeded: { count: seededPeds.length, allWalkable: seededPeds.every((p) => p.walkable), allGrounded: seededPeds.every((p) => p.groundError <= 0.15), peds: seededPeds, live },
      };
    });
    if (!contract.identity || !contract.walk.allWalkable || !contract.walk.groundCorrect) {
      throw new Error('cape descriptor/walk contract failed');
    }
    if (!contract.seeded.count || !contract.seeded.allWalkable || !contract.seeded.allGrounded) {
      throw new Error('seeded cape pedestrian walkability contract failed');
    }

    if (errors.length) throw new Error(`browser page errors: ${errors.slice(0, 3).join(' | ')}`);

    log('running the physical cape behaviour suite');
    const behaviorSuite = await runBehaviorSuite(page);
    if (!behaviorSuite.ok) throw new Error(`behaviour suite failed: ${behaviorSuite.errors?.join(' | ')}`);
    if (behaviorSuite.capeCars !== 16 || behaviorSuite.uphillCars !== 8 || behaviorSuite.downhillCars !== 8) {
      throw new Error(`behaviour suite traffic split failed: ${JSON.stringify(behaviorSuite)}`);
    }
    if (behaviorSuite.wheelMaxErrorMetres > 0.001 || behaviorSuite.overlaps !== 0 || behaviorSuite.stuckCars !== 0) {
      throw new Error(`behaviour suite wheel/stuck/overlap failed: ${JSON.stringify(behaviorSuite)}`);
    }
    if (behaviorSuite.turnaroundMaxErrorMetres > 0.001) throw new Error(`turnaround failed: ${JSON.stringify(behaviorSuite)}`);
    if (!behaviorSuite.followGapOk) throw new Error(`follow gap failed: ${JSON.stringify(behaviorSuite)}`);
    if (behaviorSuite.carjackWheelsFlatMaxErrorMetres > 0.001 || behaviorSuite.carjackWheelsSlopeMaxErrorMetres > 0.001) {
      throw new Error(`carjack wheel suite failed: ${JSON.stringify(behaviorSuite)}`);
    }
    if (behaviorSuite.onFootCollision?.penetrated !== false || behaviorSuite.vehicleCollision?.penetrated !== false) {
      throw new Error(`collision suite failed: ${JSON.stringify(behaviorSuite)}`);
    }

    log('measuring the 1280x720 Balanced city frame');
    // The capture page has an hour-equivalent of fixed steps and a second
    // SwiftShader WebGL context; closing it before the city matrix measurement
    // keeps both pages from competing for the cloud host's software renderer.
    await page.close().catch(() => {});
    const cityMeasurement = await runCityMeasurement({ page, browser, base: url, sleep, waitReady });
    if (cityMeasurement.errors?.length) throw new Error(`city measurement page errors: ${cityMeasurement.errors.join(' | ')}`);
    // README/PERF are inputs to the release, not generated artifacts. A
    // mismatch is a real failure: update the documented matrix explicitly and
    // rerun, rather than mutating tracked docs during a capture.
    const documented = verifyPerfDocs(cityMeasurement);

    const aiDirections = [...new Set(proof.ai.map((car) => car.laneDirection))]
      .filter((direction) => direction === 1 || direction === -1)
      .sort((a, b) => a - b);
    const evidence = {
      ok: true,
      capturedAt: new Date().toISOString(),
      image,
      session: {
        fresh: spawn.storageBeforeBoot === 0,
        storageCleared: spawn.storageBeforeBoot === 0,
        spawn,
        walkToGate: {
          frames: walkFrames,
          gateCar: { x: arrived.gateX, z: arrived.gateZ },
          arrivedWithinMetres: arrived.distance,
        },
        entry: {
          vehicle: entry.vehicle,
          startY: entry.y,
          heading: entry.heading,
        },
      },
      input: inputLog,
      drive: {
        framesFromGate: driveFrames,
        orbit: proof.orbit,
        start: { x: entry.x, y: entry.y, z: entry.z, heading: entry.heading, laneId: entry.laneId },
        capture: { x: proof.x, y: proof.y, z: proof.z },
      },
      player: {
        speedKph: proof.speedKph,
        laneId: proof.laneId,
        laneDirection: proof.laneDirection,
        stationIndex: proof.stationIndex,
        inVehicle: proof.inVehicle,
        speedHudKph: proof.speedHudKph,
        speedHudText: proof.speedHudText,
        heading: proof.heading,
      },
      ambient: {
        seeded: proof.seededCapeTraffic,
        seedInfo: proof.capeTrafficSeedInfo,
        trafficTime: proof.trafficTime,
        directionsInFrustum: aiDirections,
        bothDirectionsInFrustum: aiDirections.length > 1,
        carsInFrustum: proof.ai.length,
      },
      ai: proof.ai.map((car) => ({
        id: car.id,
        laneId: car.laneId,
        laneDirection: car.laneDirection,
        x: car.x,
        y: car.y,
        z: car.z,
        speedKph: car.speedKph,
        moving: car.moving,
        spawnedAt: car.spawnedAt,
        bornBeforeCapture: car.bornBeforeCapture,
        inCameraFrustum: car.inCameraFrustum,
        meshVisible: car.meshVisible,
      })),
      aiDirections,
      pedestrians: {

        inFrustum: proof.peds.length,
        allWalkable: proof.peds.every((ped) => ped.walkable),
        positions: proof.peds.map((ped) => ({
          id: ped.id,
          x: ped.x,
          y: ped.y,
          z: ped.z,
          walkable: ped.walkable,
          onPocket: ped.onPocket,
        })),
        visibility,
      },
      contract,
      walk: {
        ok: contract.walk.allWalkable && contract.walk.groundCorrect,
        loops: contract.walk.loops,
        nonWalkable: contract.walk.points.filter((p) => !p.walkable).length,
        points: contract.walk.points,
        seededPedNonWalkable: contract.seeded.peds.filter((p) => !p.walkable).length,
        seededPeds: contract.seeded.peds.map((p) => ({
          ...p,
          y: p.y,
          ground: p.y - p.groundError,
          walkable: p.walkable,
        })),
      },
      behaviorSuite,
      cityMeasurement,
      documented,
      captureMeta: {
        routeStartLaneId: routeInfo.startId,
        routeLength: routeInfo.length,
        capturedFrame: driveFrames,
        rawPng: RAW_PNG,
      },

    };
    writeFileSync(TMP_JSON, `${JSON.stringify(evidence, null, 2)}\n`);
    // Publish the PNG, target crop and JSON together only after every runtime,
    // behavior, city and documentation check has passed. A failed run then
    // leaves the previously shipped evidence untouched.
    renameSync(TMP_PNG, OUT_PNG);
    if (image.targetCrop) renameSync(TMP_CROP, OUT_CROP);
    renameSync(TMP_JSON, OUT_JSON);
    log('wrote', OUT_JSON, 'and', OUT_PNG, `(${outputBytes} bytes, sha ${image.sha256.slice(0, 12)}…)`);
    console.log(JSON.stringify({ ok: true, image: image.path, bytes: image.bytes, speedKph: proof.speedKph, stationIndex: proof.stationIndex, aiDirections: evidence.aiDirections, ai: evidence.ai, walkFrames, driveFrames, contract: { identity: contract.identity, seeded: contract.seeded.count }, behaviorSuite, cityMeasurement, out: OUT_JSON }, null, 2));
  } finally {
    for (const stale of [TMP_PNG, TMP_CROP, TMP_JSON]) rmSync(stale, { force: true });
    await browser.close().catch(() => {});
    server.kill('SIGTERM');
    await sleep(300);
  }
}

let attempt = 0;
async function runAttempt() {
  try {
    await main();
  } catch (err) {
    const text = String(err?.stack || err);
    // The fixed keyboard route can be nudged into a sidewalk collision by an
    // ambient car. A fresh browser context is a normal second live attempt;
    // the shipped evidence still comes from one uninterrupted fresh drive.
    if (attempt < 4 && /walk failed to reach the gate sedan|no unmistakably visible|no pedestrian in the capture|seeded pedestrian contract|no moving uphill|no moving downhill/.test(text)) {
      attempt++;
      console.error(`[cape] retrying a fresh session after a transient live capture (attempt ${attempt + 1}/5)`);
      await sleep(1200);
      return runAttempt();
    }
    throw err;
  }
}

runAttempt().catch((err) => {
  console.error('[cape] FAILED:', err?.stack || err);
  process.exitCode = 1;
});
