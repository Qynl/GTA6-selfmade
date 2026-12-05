/**
 * Integration diagnostics: boots the real game in headless Chromium, reports
 * console errors, then inspects the player rig, lighting and city state.
 *
 * Run: node tools/diag.mjs [url]
 */
import { chromium } from 'playwright';
import fs from 'node:fs';

const url = process.argv[2] || 'http://127.0.0.1:3000/';
const browser = await chromium.launch({
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

const errors = [];
const logs = [];
page.on('console', (m) => {
  const t = m.text();
  logs.push(`[${m.type()}] ${t}`);
  if (m.type() === 'error') errors.push(t);
});
page.on('pageerror', (e) => errors.push(`PAGEERROR ${e.message}\n${e.stack || ''}`));
page.on('requestfailed', (r) => errors.push(`REQFAIL ${r.url()} ${r.failure()?.errorText}`));

await page.addInitScript(() => {
  try {
    localStorage.setItem(
      'paradise-vice-save-v1',
      JSON.stringify({
        cash: 2400,
        bank: 18500,
        xp: 0,
        settings: { quality: 'low', showFps: true },
        tutorialSeen: true,
      }),
    );
  } catch {}
});

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => !!window.__MIRAGE__, { timeout: 180000 });
await page.waitForTimeout(2500);

const boot = await page.evaluate(() => {
  const m = window.__MIRAGE__;
  const T = m.THREE;
  const p = m.player;
  const box = new T.Box3().setFromObject(p.mesh);
  const size = box.getSize(new T.Vector3());
  const center = box.getCenter(new T.Vector3());
  const world = new T.Vector3();
  p.character.arms.right.hand.getWorldPosition(world);
  const meshes = [];
  p.mesh.traverse((o) => {
    if (o.isMesh) meshes.push({ name: o.name, visible: o.visible, mat: o.material?.name || o.material?.type });
  });
  return {
    mode: window.__MIRAGE__.mode,
    player: {
      pos: p.position.toArray().map((v) => +v.toFixed(2)),
      heading: +p.heading.toFixed(2),
      meshVisible: p.mesh.visible,
      rigVisible: p.character.rig.visible,
      bboxMin: box.min.toArray().map((v) => +v.toFixed(2)),
      bboxMax: box.max.toArray().map((v) => +v.toFixed(2)),
      size: size.toArray().map((v) => +v.toFixed(2)),
      center: center.toArray().map((v) => +v.toFixed(2)),
      handWorld: world.toArray().map((v) => +v.toFixed(2)),
      meshCount: meshes.length,
      firstMeshes: meshes.slice(0, 6),
      camPos: m.engine.camera.position.toArray().map((v) => +v.toFixed(2)),
      camFov: m.engine.camera.fov,
    },
    sky: {
      hours: m.engine.sky?.getTimeOfDay?.(),
      night: m.engine.sky?.nightFactor,
      dir: m.engine.sky?.sunDir?.toArray?.(),
      sunIntensity: m.engine.sky?.sunLight?.intensity,
    },
    city: {
      chunks: m.city.chunks.length,
      visibleChunks: m.city.chunks.filter((c) => c.group.visible).length,
      colliders: m.city.colliders.length,
      lights: m.city.lightPool.filter((l) => l.intensity > 0).length,
      groundY: m.city.groundHeightAt(p.position.x, p.position.z),
      lightPool: m.city.lightPool.slice(0, 4).map((l) => ({ i: +l.intensity.toFixed(1), y: l.position.y })),
    },
    traffic: { cars: m.traffic.cars.length },
    peds: { peds: m.peds.peds.length },
    stats: m.engine.stats,
    quality: m.engine.quality,
    drawCalls: m.engine.renderer.info.render.calls,
    triangles: m.engine.renderer.info.render.triangles,
  };
});

await page.evaluate(() => window.__MIRAGE__.api.start());
await page.waitForTimeout(2500);
await page.screenshot({ path: 'docs/diag-play.png' });

const afterStart = await page.evaluate(() => {
  const m = window.__MIRAGE__;
  const p = m.player;
  const T = m.THREE;
  const box = new T.Box3().setFromObject(p.mesh);
  return {
    mode: m.mode || window.__MIRAGE__.mode,
    visible: p.mesh.visible,
    pos: p.position.toArray().map((v) => +v.toFixed(2)),
    cam: m.engine.camera.position.toArray().map((v) => +v.toFixed(2)),
    camDist: +m.engine.camera.position.distanceTo(p.position).toFixed(2),
    box: box.getSize(new T.Vector3()).toArray().map((v) => +v.toFixed(2)),
    fps: m.engine.stats.fps,
    calls: m.engine.renderer.info.render.calls,
    tris: m.engine.renderer.info.render.triangles,
    health: m.state.health,
  };
});

// walk forward for two seconds
await page.keyboard.down('KeyW');
await page.waitForTimeout(2000);
await page.keyboard.up('KeyW');
await page.waitForTimeout(500);
await page.screenshot({ path: 'docs/diag-walk.png' });

const afterWalk = await page.evaluate(() => {
  const m = window.__MIRAGE__;
  return {
    pos: m.player.position.toArray().map((v) => +v.toFixed(2)),
    speed: +m.player.speed.toFixed(2),
    fps: m.engine.stats.fps,
    ground: +m.player.position.y.toFixed(2),
    cam: m.engine.camera.position.toArray().map((v) => +v.toFixed(2)),
  };
});

fs.writeFileSync(
  'docs/diag.json',
  JSON.stringify({ boot, afterStart, afterWalk, errors, logs: logs.slice(-40) }, null, 2),
);
console.log(JSON.stringify({ boot, afterStart, afterWalk, errorCount: errors.length, errors: errors.slice(0, 12), logs: logs.slice(-15) }, null, 2));
await browser.close();
