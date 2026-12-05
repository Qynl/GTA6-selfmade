/**
 * Headless smoke test for PARADISE VICE — boots the real game in Chromium,
 * drives the menu, walks, shoots, opens overlays, steals a car and captures
 * screenshots plus every console error.
 *
 * Run: node /tmp/pw/smoke.mjs http://127.0.0.1:3000/   (playwright resolvable)
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const url = process.argv[2] || 'http://127.0.0.1:3000/';
const outDir = path.resolve('shots');
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROME_SHELL || undefined,
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--window-size=1440,900',
  ],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const logs = [];
const seen = new Set();
const log = (line) => {
  if (seen.has(line)) return;
  seen.add(line);
  logs.push(line);
};
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') log(`[${m.type()}] ${m.text()}`);
});
page.on('pageerror', (e) => log(`[pageerror] ${e.message}\n${(e.stack || '').split('\n').slice(0, 4).join('\n')}`));
page.on('requestfailed', (r) => log(`[requestfailed] ${r.url()} ${r.failure()?.errorText}`));

await page.goto(url, { waitUntil: 'load', timeout: 60000 });

const result = { logs, steps: [] };
const snap = async (name) => {
  await page.screenshot({ path: path.join(outDir, `${name}.png`) });
};
const ev = (fn, arg) => page.evaluate(fn, arg);

try {
  await page.waitForFunction(() => !!window.__MIRAGE__, null, { timeout: 90000 });
  await page.waitForFunction(() => window.__MIRAGE__.mode === "menu", null, { timeout: 120000 });
  await page.waitForTimeout(800);
  result.steps.push("booted");
  result.mode = await ev(() => window.__MIRAGE__.mode);
  result.menuOpen = await ev(() => !!document.querySelector('.mc-menu.is-open'));
  result.modeLog = await ev(() => window.__MODE_LOG);
  result.stats = await ev(() => ({
    fps: window.__MIRAGE__.engine.stats.fps,
    drawCalls: window.__MIRAGE__.engine.stats.drawCalls,
    triangles: window.__MIRAGE__.engine.stats.triangles,
    vehicles: window.__MIRAGE__.vehicles.length,
    traffic: window.__MIRAGE__.traffic.cars.length,
    peds: window.__MIRAGE__.peds.peds.length,
    colliders: window.__MIRAGE__.city.colliders.length,
    spawn: { x: window.__MIRAGE__.player.position.x, z: window.__MIRAGE__.player.position.z },
    quality: window.__MIRAGE__.engine.quality,
  }));
  await snap('01-menu');

  // Use the real menu button, like a player.
  if (result.menuOpen) {
    await page.click('[data-nav="play"]').catch(() => ev(() => window.__MIRAGE__.api.start()));
  } else {
    await ev(() => window.__MIRAGE__.api.start());
  }
  await page.waitForTimeout(2500);
  result.modeAfterStart = await ev(() => window.__MIRAGE__.mode);
  await snap('02-gameplay');

  // Downtown view for architecture / lighting inspection.
  await ev(() => {
    const M = window.__MIRAGE__;
    M.player.teleport(0, 6, Math.PI);
    M.player.camPitch = 0.05;
  });
  await page.waitForTimeout(2200);
  await snap('03-downtown');

  // Night view.
  await ev(() => window.__MIRAGE__.engine.sky.setTimeOfDay(22.4));
  await page.waitForTimeout(1800);
  await snap('04-night');
  await ev(() => window.__MIRAGE__.engine.sky.setTimeOfDay(18.7));

  // Walk + fire.
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(900);
  await page.keyboard.up('KeyW');
  await page.mouse.move(720, 450);
  await page.mouse.down();
  await page.waitForTimeout(350);
  await page.mouse.up();
  await page.waitForTimeout(400);
  result.wanted = await ev(() => window.__MIRAGE__.state.wanted);
  result.player = await ev(() => {
    const p = window.__MIRAGE__.player;
    return { x: +p.position.x.toFixed(1), z: +p.position.z.toFixed(1), speed: +p.speed.toFixed(2) };
  });
  await snap('05-fire');

  // Map.
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(1200);
  result.modeMap = await ev(() => window.__MIRAGE__.mode);
  result.mapOpen = await ev(() => !!document.querySelector('.mc-map.is-open, .mc-mapview.is-open'));
  await snap('06-map');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  result.modeAfterMap = await ev(() => window.__MIRAGE__.mode);

  // Phone.
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(1200);
  result.modePhone = await ev(() => window.__MIRAGE__.mode);
  await snap('07-phone');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);

  // Weapon wheel.
  await page.keyboard.press('KeyQ');
  await page.waitForTimeout(800);
  result.modeWheel = await ev(() => window.__MIRAGE__.mode);
  await snap('08-wheel');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  // Contract.
  result.contract = await ev(() => {
    const m = window.__MIRAGE__.missions;
    const offer = m.contracts.find((c) => c.rank <= window.__MIRAGE__.state.rank) || m.contracts[0];
    const ok = m.accept(offer.id);
    return { ok, title: offer.title, type: offer.type };
  });
  await page.waitForTimeout(1500);
  result.mission = await ev(() => {
    const a = window.__MIRAGE__.missions.active;
    return a ? { title: a.title, objective: a.objective, timer: Math.round(a.timer), wp: a.waypoint } : null;
  });
  await snap('09-mission');

  // Steal a traffic car and drive.
  result.steal = await ev(() => {
    const M = window.__MIRAGE__;
    const car = M.traffic.cars.find((c) => c.vehicle && !c.claimed);
    if (!car) return null;
    M.player.teleport(car.x + 2.0, car.z + 0.4, Math.atan2(car.x - car.x, car.z - car.z));
    return { x: car.x, z: car.z, name: car.vehicle.name };
  });
  await page.waitForTimeout(700);
  await page.keyboard.press('KeyF');
  await page.waitForTimeout(1400);
  result.inVehicle = await ev(() => !!window.__MIRAGE__.player.vehicle);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(1800);
  await page.keyboard.up('KeyW');
  result.vehicle = await ev(() => {
    const v = window.__MIRAGE__.player.vehicle;
    return v ? { name: v.name, kph: Math.round(v.getSpeedKph?.() || 0), gear: v.gear, health: v.health } : null;
  });
  await snap('10-driving');

  // Wanted level + police response.
  result.police = await ev(async () => {
    const M = window.__MIRAGE__;
    M.state.raiseWanted(4);
    M.police.spawnResponse(4);
    await new Promise((r) => setTimeout(r, 2500));
    return {
      wanted: M.state.wanted,
      cars: M.police.cars.length,
      officers: M.police.officers.length,
    };
  });
  await page.waitForTimeout(1800);
  await snap('11-police');

  // Stability soak.
  await page.waitForTimeout(6000);
  result.soak = await ev(() => ({
    fps: window.__MIRAGE__.engine.stats.fps,
    drawCalls: window.__MIRAGE__.engine.stats.drawCalls,
    triangles: window.__MIRAGE__.engine.stats.triangles,
    traffic: window.__MIRAGE__.traffic.cars.length,
    peds: window.__MIRAGE__.peds.peds.length,
    policeCars: window.__MIRAGE__.police.cars.length,
    officers: window.__MIRAGE__.police.officers.length,
    health: Math.round(window.__MIRAGE__.state.health),
    wanted: window.__MIRAGE__.state.wanted,
    mode: window.__MIRAGE__.mode,
    errors: window.__MIRAGE__._errors || 0,
  }));
  await snap('12-soak');
} catch (err) {
  result.error = String(err?.stack || err);
  await snap('99-error');
}

result.allLogs = logs;
console.log(JSON.stringify(result, null, 2));
await browser.close();
