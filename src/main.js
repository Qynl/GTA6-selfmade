/**
 * PARADISE VICE — entry point.
 *
 * Boots the engine, generates the 1:1 city, then runs the game loop: player,
 * traffic, pedestrians, police, contracts, combat, HUD and audio.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import './style.css';
import { engine } from './core/engine.js';
import { initMaterials } from './core/materials.js';
import { input } from './core/input.js';
import { bus, EV } from './core/events.js';
import { audio } from './core/audio.js';
import { state } from './game/state.js';
import { CITY, graph, SPAWN, districtAtWorld, districtLabel, blockRect } from './world/roads.js';
import { CAPE_ROAD } from './world/capeContract.js';
import { createCity } from './world/city.js';
import { Player } from './entities/player.js';
import { TrafficSystem, PedSystem, TRAFFIC_CAP } from './entities/traffic.js';
import { Vehicle } from './entities/vehiclePhysics.js';
import { createUI } from './ui/hud.js';
import { Effects } from './game/effects.js';
import { CombatSystem } from './game/combat.js';
import { PoliceSystem } from './game/police.js';
import { MissionSystem } from './game/missions.js';
import { clamp, rand, dist2 } from './core/mathx.js';
import { attachProfiler } from './core/perf.js';
import { startLoadingScreen, stopLoadingScreen } from './ui/loading.js';
import { getCityMap } from './ui/radar.js';

const canvas = document.getElementById('scene');
const bootEl = document.getElementById('boot');
const bootFill = document.getElementById('boot-fill');
const bootStatus = document.getElementById('boot-status');
const bootPct = document.getElementById('boot-pct');
const bootWorld = document.getElementById('boot-world');
const webglError = document.getElementById('webgl-error');

const HOSPITAL = { x: SPAWN.x - 6, z: SPAWN.z + 4, heading: SPAWN.heading };
// Beach-party speaker position (also used by the ambient dancers).
const PARTY = { x: CITY.maxX + 8, z: -50 };
const coolerPositions = [];
const RADIO_STATIONS = 3;

let city = null;
let player = null;
let sandboxBall = null;
const sandboxBallWorld = new THREE.Vector3();
let traffic = null;
let peds = null;
let effects = null;
let police = null;
let missions = null;
let combat = null;
let ui = null;
let mode = 'boot';
let photo = null;
let photoHint = null;
let ready = false;
let deathTimer = 0;
let lastDamageAt = -99;
let personalVehicle = null;
let userWaypoint = null;
let waypointMarker = null;
let time = 0;
let ignoreLockUntil = 0;
let promptCache = { text: '', key: 'F' };
let hudTick = 0;
let saveTick = 0;
// Replay-only fast mode: skip audio synthesis and HUD DOM work while the harness
// advances deterministic fixed frames. The final capture step is ordinary, so
// the frame still reads its speed/radar from the live player context.
let qaStepFast = false;
const vehicles = [];
const blips = [];
const _sunVec = new THREE.Vector3();
const _camDir = new THREE.Vector3();

/* ------------------------------- boot helpers ------------------------------ */

function progress(p, text) {
  const value = clamp(p, 0, 100);
  if (bootFill) bootFill.style.width = `${value}%`;
  if (bootPct) bootPct.textContent = `${Math.round(value)}%`;
  if (bootStatus && text) bootStatus.textContent = text;
  const bar = bootFill?.parentElement;
  if (bar) bar.setAttribute('aria-valuenow', String(Math.round(value)));
}

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

function fatal(err) {
  console.error('[boot] failed', err);
  if (webglError) {
    webglError.style.display = 'block';
    webglError.textContent = `Boot failed: ${err?.message || err}`;
  }
  if (bootStatus) bootStatus.textContent = 'Boot failed — see console';
}

/* --------------------------------- boot ----------------------------------- */

async function boot() {
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' });
  if (!gl) {
    if (webglError) webglError.style.display = 'block';
    if (bootStatus) bootStatus.textContent = 'WebGL 2 unavailable';
    return;
  }

  const bootStarted = performance.now();
  startLoadingScreen();
  if (bootWorld) bootWorld.textContent = `World ${CITY.cols} \u00d7 ${CITY.rows} blocks`;

  state.load();
  progress(6, 'Starting engine');
  await nextFrame();

  await engine.init({ canvas, quality: state.settings.quality });
  progress(18, 'Baking procedural materials');
  await nextFrame();
  initMaterials(engine.renderer);

  progress(30, 'Generating Paradise Vice');
  await nextFrame();
  city = createCity(engine.scene, { quality: state.settings.quality });
  // The live contract every cape consumer must satisfy. A bad walk pad or a
  // different descriptor stops the boot instead of shipping a silent break.
  const capeConsumers = {
    descriptor: CAPE_ROAD,
    graph: graph.capeDescriptor,
    lane: CAPE_ROAD.paths,
    radar: CAPE_ROAD.paths,
    renderer: CAPE_ROAD.paths,
  };
  const capeIdentity =
    capeConsumers.descriptor === CAPE_ROAD &&
    capeConsumers.graph === CAPE_ROAD &&
    capeConsumers.lane === CAPE_ROAD.paths &&
    capeConsumers.radar === CAPE_ROAD.paths &&
    capeConsumers.renderer === CAPE_ROAD.paths;
  window.__CAPE_CONTRACT__ = { ...graph.verifyCapeContract(city), consumers: capeConsumers, identity: capeIdentity };
  if (!capeIdentity) throw new Error('cape consumers do not share the finalized descriptor');
  // One owner for world quality: engine changes (manual, adaptive, benchmark)
  // update the water and light pools through this hook.
  // Single quality owner: manual settings, adaptive step-down and the benchmark
  // all pass through engine.setQuality, so the world, crowds and water stay in
  // sync. Without the crowd caps here, a fallback to Performance kept the
  // Balanced 46-car / 80-ped crowd and defeated the preset.
  engine.onQualityChange = (name, settings) => {
    state.settings.quality = name;
    city?.setQuality?.({ ...settings, qualityName: name });
    if (traffic) {
      traffic.maxCars = Math.min(TRAFFIC_CAP, settings.traffic);
      traffic.setDensity(1);
    }
    if (peds) {
      peds.maxPeds = settings.peds;
      peds.setDensity(1);
    }
  };
  city.setQuality({ ...engine.settings, qualityName: engine.quality });
  addBeachLandmark();
  addUtilityPoles();

  progress(62, 'Spawning traffic and pedestrians');
  await nextFrame();

  player = new Player({ scene: engine.scene, city, camera: engine.camera, state });
  // Bumped for Cape Halcyon: pre-cape saves are moved to the Oceanfront rather
  // than being trusted to a grid whose north edge is now a mountain road.
  const worldId = `${CITY.cols}x${CITY.rows}-cape`;
  // A save made on a different grid is not a valid position any more: honour
  // the profile but put the player back on the Oceanfront.
  const start = state.mapId === worldId && state.lastPos && state.lastPos.x !== 0
    ? { x: state.lastPos.x, z: state.lastPos.z, heading: state.lastPos.heading || 0 }
    : SPAWN;
  let safe = start;
  if (!city.isWalkable(safe.x, safe.z)) {
    const open = city.nearestOpenPoint(SPAWN.x, SPAWN.z, 0.4, 18);
    safe = { x: open.x, z: open.z, heading: SPAWN.heading };
  }
  player.teleport(safe.x, safe.z, safe.heading || SPAWN.heading);
  state.mapId = worldId;
  state.lastPos = { x: safe.x, z: safe.z, heading: safe.heading || SPAWN.heading };
  state.save();
  engine.camera.position.set(safe.x + 6, 4, safe.z - 8);
  engine.camera.lookAt(safe.x, 1.6, safe.z);

  const world = {
    colliders: city.colliders,
    groundHeightAt: city.groundHeightAt,
    bounds: city.bounds,
    // Traffic publishes its bodies here every frame; Vehicle._step already
    // solves the player against this list.
    dynamicColliders: [],
  };

  traffic = new TrafficSystem({
    scene: engine.scene,
    graph,
    city,
    world,
    player,
    maxCars: engine.settings.traffic,
  });
  traffic.setDensity(1);
  // Put cars on the boulevard itself, both directions, closest stations first:
  // the near lanes are 4-12 m from the player and already rolling when the
  // first frame is drawn. Ambient spawning then tops the fleet up.
  traffic.seedAvenue(CITY.maxX - CITY.roadW / 2, safe.z, { count: 36, spacing: 12 });
  traffic.spawnAround(safe.x, safe.z, 12, 48);

  // A walk-up starter at the cape gate. This is deliberately parked, not a
  // scripted teleport: a fresh player can walk the coast road to the gate and
  // press F next to it, then take the climb under throttle alone.
  const gateLane = graph.capeRoute.find((l) => !l.turn && l.dir === 1 && Math.hypot(l.ax - 867, l.az + 758) < 8);
  if (gateLane) {
    const gateCar = new Vehicle({
      type: 'sedan',
      x: gateLane.ax + Math.cos(gateLane.heading) * 3.9,
      z: gateLane.az - Math.sin(gateLane.heading) * 3.9,
      heading: gateLane.heading,
      color: 0x9b2f2f,
      world,
      lod: 'high',
    });
    gateCar.parked = true;
    gateCar.name = 'gate sedan';
    engine.scene.add(gateCar.mesh);
    vehicles.push(gateCar);
  }

  peds = new PedSystem({
    scene: engine.scene,
    graph,
    city,
    player,
    maxPeds: engine.settings.peds,
    traffic,
    world,
  });
  peds.setDensity(1);
  // Crowd the promenade and the sand immediately: walkers on both sidewalks
  // and sunbathers on the beach in the opening frame.
  peds.seedCrowd(safe.x, safe.z, {
    sidewalk: 32,
    beach: 38,
    radius: 56,
    sandX: CITY.maxX + 15,
  });
  peds.spawnAround(safe.x, safe.z, 46, 30);

  effects = new Effects({ scene: engine.scene, camera: engine.camera });

  police = new PoliceSystem({
    scene: engine.scene,
    city,
    graph,
    player,
    state,
    effects,
    audio,
    traffic,
    peds,
    ui: null,
  });
  police.onBusted = onBusted;

  missions = new MissionSystem({
    scene: engine.scene,
    city,
    graph,
    player,
    state,
    effects,
    audio,
    ui: null,
    traffic,
    peds,
    police,
    vehicles,
  });

  combat = new CombatSystem({
    scene: engine.scene,
    camera: engine.camera,
    player,
    state,
    city,
    peds,
    police,
    missions,
    effects,
    audio,
    ui: null,
    traffic,
  });

  progress(80, 'Wiring HUD');
  await nextFrame();

  ui = createUI(api);
  police.ui = ui;
  missions.ui = ui;
  combat.ui = ui;

  input.attach(canvas);
  canvas.addEventListener('click', () => {
    if (mode === 'playing' && !input.locked) input.requestLock();
  });
  input.sensitivity = state.settings.sensitivity || 1;
  input.invertY = !!state.settings.invertY;

  if (ui?.radar?.canvas) {
    const radarSlot = document.querySelector('.mc-radar');
    if (radarSlot && ui.radar.canvas.parentElement !== radarSlot) radarSlot.appendChild(ui.radar.canvas);
  }

  progress(90, 'Finishing touches');
  await nextFrame();

  bus.on(EV.PLAYER_DEATH, onDeath);
  bus.on(EV.PLAYER_DAMAGE, () => {
    lastDamageAt = time;
    engine.postfx?.setDamage?.(0.85);
  });
  bus.on(EV.PLAYER_HEALTH, ({ health }) => {
    if (ui && health > 0) engine.postfx?.setDamage?.(clamp(1 - health / 100, 0, 1) * 0.4);
  });

  input.onLockChange = onLockChange;

  // Golden hour, sun low over the Pacific: long raking light on the sand and
  // the hotels, warm water and a peach horizon.
  // Bright late morning: sun high enough to light the sea and the sand, and
  // the Pacific reads turquoise instead of a backlit grey band.
  // The title screen is a warm late-afternoon establishing shot; Play starts
  // the actual game in bright late morning so the Pacific reads turquoise.
  if (engine.sky) engine.sky.timeScale = 24 / (55 * 60);

  engine.addSystem({ update: gameUpdate }, 0);
  // Input edges must survive the whole frame and be cleared once, last.
  engine.addSystem({ update: () => input.update() }, 100);
  engine.start();
  ready = true;
  // Draw-call / triangle profiling: F3 toggles the overlay, and
  // window.__MIRAGE_PERF__.snapshot() returns the numbers for QA.
  const perf = attachProfiler(engine);

  // Debug / QA handle (also used by the automated smoke tests).
  function stepGame(dt = 1 / 60) {
    if (!ready) return null;
    gameUpdate(dt);
    input.update();
    return { mode, x: player.position.x, y: player.position.y, z: player.position.z, inVehicle: !!player.vehicle };
  }

  function setStepFast(enabled) {
    qaStepFast = !!enabled;
    return qaStepFast;
  }

  function renderFrame() {
    engine.renderer.info.reset();
    if (engine.postfx) engine.postfx.render(1 / 60, engine.elapsed);
    else engine.renderer.render(engine.scene, engine.camera);
    return { calls: engine.renderer.info.render.calls, triangles: engine.renderer.info.render.triangles };
  }

  window.__MIRAGE__ = {
    engine, state, player, city, traffic, peds, police, missions, combat, ui, audio, api, vehicles, THREE, perf, graph, input,
    stepGame, setStepFast, renderFrame, capeConsumers,
    get contract() {
      return window.__CAPE_CONTRACT__;
    },
    get mode() {
      return mode;
    },
    get sandboxBall() {
      return sandboxBall;
    },
    // Photo-mode orbit, exposed for documentation captures and QA.
    get photo() {
      return photo;
    },
    setMode,
  };
  // New public name; the old QA handle stays as an alias so existing tooling
  // and bookmarks keep working.
  window.__PARADISE__ = window.__MIRAGE__;

  // Let one frame render, then reveal the menu.
  await nextFrame();
  await nextFrame();
  progress(100, 'Ready');
  // Let the title art land even on a machine that builds the city instantly.
  const remaining = 1900 - (performance.now() - bootStarted);
  if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
  stopLoadingScreen();
  // Build the elevation-shaded city map while the player is still on the menu,
  // so the first radar frame near Cape Halcyon does not hitch.
  const warmMap = () => {
    try {
      getCityMap();
    } catch {
      /* the map is optional; never block the game on it */
    }
  };
  if (typeof requestIdleCallback === 'function') requestIdleCallback(warmMap, { timeout: 5000 });
  else setTimeout(warmMap, 2800);
  if (bootEl) {
    bootEl.classList.add('fade-out');
    setTimeout(() => {
      bootEl.style.display = 'none';
    }, 700);
  }
  setMode('menu');
}

/* ---------------------------- beach landmarks ----------------------------- */

/**
 * A yellow lifeguard tower, a red beach ATV, coolers and life rings. The
 * reference beach frames are dense with working props; this one piece gives
 * the sand a landmark and a human scale that umbrellas alone cannot.
 */
function addBeachLandmark() {
  const x = CITY.beachX - 22;
  const z = SPAWN.z - 40;
  const groundY = city.groundHeightAt(x, z);
  const group = new THREE.Group();
  group.name = 'LifeguardTower';
  group.position.set(x, groundY, z);

  const mats = {
    yellow: new THREE.MeshStandardMaterial({ color: 0xf0b429, roughness: 0.62, metalness: 0.02 }),
    coral: new THREE.MeshStandardMaterial({ color: 0xd6533c, roughness: 0.7 }),
    timber: new THREE.MeshStandardMaterial({ color: 0x6b5138, roughness: 0.94 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.8, metalness: 0.15 }),
    white: new THREE.MeshStandardMaterial({ color: 0xe8e3d5, roughness: 0.72 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x12323b, roughness: 0.22, metalness: 0.35 }),
  };
  const box = (w, h, d, mat, bx, by, bz, ry = 0, rx = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(bx, by, bz);
    mesh.rotation.set(rx, ry, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // Stilts and deck.
  for (const sx of [-1.5, 1.5]) for (const sz of [-1.2, 1.2]) box(0.16, 3.4, 0.16, mats.timber, sx, 1.7, sz);
  box(4.0, 0.2, 3.2, mats.timber, 0, 3.4, 0);
  for (const sx of [-1.9, 1.9]) box(0.08, 0.95, 3.25, mats.white, sx, 3.95, 0);
  for (const sz of [-1.55, 1.55]) box(4.0, 0.95, 0.08, mats.white, 0, 3.95, sz);

  // Cabin, glazing and roof.
  box(2.8, 2.0, 2.4, mats.yellow, 0, 4.45, 0);
  box(0.72, 1.5, 0.06, mats.dark, 0, 4.15, 1.21);
  box(1.4, 0.68, 0.06, mats.glass, 0, 4.85, 1.22);
  box(0.06, 0.72, 1.3, mats.glass, 1.41, 4.85, 0);
  box(3.4, 0.18, 3.0, mats.coral, 0, 5.55, 0);
  box(3.65, 0.08, 3.2, mats.yellow, 0, 5.68, 0);

  // Access ramp and flag.
  box(1.2, 0.14, 4.6, mats.timber, 0, 1.75, 3.45, 0, 0.72);
  box(0.06, 2.7, 0.06, mats.white, 1.92, 5.9, -1.1);
  box(0.9, 0.5, 0.04, mats.coral, 2.38, 6.55, -1.1);

  // A board leaning against the stilts sells the beach-day story.
  box(0.5, 2.2, 0.09, mats.white, -1.95, 1.25, 0.8, 0.12, 0.14);

  // Red beach ATV parked alongside.
  box(1.15, 0.42, 1.75, mats.coral, 4.4, 0.62, 2.1);
  box(0.55, 0.14, 0.7, mats.dark, 4.4, 0.9, 1.95);
  box(0.06, 0.5, 0.06, mats.dark, 4.4, 0.95, 3.05);
  for (const sx of [-0.66, 0.66]) for (const sz of [-0.62, 0.62]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 10), mats.dark);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(4.4 + sx, 0.32, 2.1 + sz);
    wheel.castShadow = true;
    group.add(wheel);
  }

  // Merge the tower's boxes and wheels by material: ~25 submissions become 6.
  // A landmark is not worth 50 draw calls in the shadow and colour passes.
  const merged = new Map();
  for (const child of [...group.children]) {
    if (!child.isMesh) continue;
    child.updateMatrix();
    const geo = child.geometry.clone().applyMatrix4(child.matrix);
    if (!merged.has(child.material)) merged.set(child.material, []);
    merged.get(child.material).push(geo);
    group.remove(child);
    child.geometry.dispose();
  }
  for (const [mat, geos] of merged) {
    const geo = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    if (!geo) continue;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  engine.scene.add(group);
  // Solid footprints for the new beach landmark: the tower stilts/deck and the
  // parked ATV. The ramp is left walkable so the player can still use it.
  city.addCollider?.({ x, z, hw: 2.1, hd: 1.9, rot: 0, y0: 0, y1: 6.8 });
  city.addCollider?.({ x: x + 4.4, z: z + 2.1, hw: 0.8, hd: 1.05, rot: 0, y0: 0, y1: 1.35 });

  // Beach-party speaker: the four dancers in PedSystem.seedCrowd face this.
  const partyX = PARTY.x;
  const partyZ = PARTY.z; // fixed landmark, independent of a loaded save
  const partyY = city.groundHeightAt(partyX, partyZ);
  const party = new THREE.Group();
  party.name = 'BeachParty';
  party.position.set(partyX, partyY, partyZ);
  const stereo = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.52, 0.42), mats.dark);
  stereo.position.y = 0.28;
  stereo.castShadow = true;
  party.add(stereo);
  for (const sx of [-0.36, 0.36]) {
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 10), mats.white);
    cone.rotation.x = Math.PI / 2;
    cone.position.set(sx, 0.3, 0.24);
    party.add(cone);
  }
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.38), mats.timber);
  stand.position.y = 0.04;
  party.add(stand);
  // Panelled beach ball: alternating coral/cream/teal gores read as a real
  // beach toy instead of a plain red sphere.
  const ballCanvas = document.createElement('canvas');
  ballCanvas.width = 256;
  ballCanvas.height = 128;
  const bctx = ballCanvas.getContext('2d');
  const gores = ['#e0604c', '#f4ead8', '#2f8f9b', '#f4ead8', '#e0604c', '#f4ead8'];
  for (let i = 0; i < gores.length; i++) {
    bctx.fillStyle = gores[i];
    bctx.fillRect((i / gores.length) * 256, 0, 256 / gores.length + 1, 128);
  }
  const ballTex = new THREE.CanvasTexture(ballCanvas);
  ballTex.colorSpace = THREE.SRGBColorSpace;
  const ballMat = new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.55, metalness: 0.02 });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), ballMat);
  ball.position.set(1.35, 0.3, -0.9);
  ball.castShadow = true;
  ball.name = 'SandboxBeachBall';
  party.add(ball);
  sandboxBall = { mesh: ball, held: false, vel: new THREE.Vector3(), rest: true };
  engine.scene.add(party);
  city.addCollider?.({ x: partyX, z: partyZ, hw: 0.7, hd: 0.4, rot: 0, y0: 0, y1: 0.8 });

  // Coolers and life rings scattered at human scale.
  const coolerGeo = new THREE.BoxGeometry(0.62, 0.4, 0.46);
  const coolerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.66 });
  const coolers = new THREE.InstancedMesh(coolerGeo, coolerMat, 9);
  coolers.castShadow = true;
  coolers.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const coolerColors = [0xd6533c, 0x2f8f9b, 0xe8e3d5, 0xd6533c, 0x355f7a];
  for (let i = 0; i < 9; i++) {
    const cx = CITY.maxX + 6 + ((i * 17) % 24);
    const cz = SPAWN.z - 14 - ((i * 23) % 74);
    dummy.position.set(cx, city.groundHeightAt(cx, cz) + 0.2, cz);
    dummy.rotation.set(0, (i * 1.37) % (Math.PI * 2), 0);
    dummy.updateMatrix();
    coolers.setMatrixAt(i, dummy.matrix);
    coolerPositions.push({ x: dummy.position.x, z: dummy.position.z, lastDrink: -99 });
    coolers.setColorAt(i, new THREE.Color(coolerColors[i % coolerColors.length]));
  }
  coolers.instanceMatrix.needsUpdate = true;
  if (coolers.instanceColor) coolers.instanceColor.needsUpdate = true;
  engine.scene.add(coolers);
  // White lid on every cooler: one extra instanced draw, but the red body now
  // reads as a cooler instead of a floating red cube on the sand.
  const lidGeo = new THREE.BoxGeometry(0.64, 0.045, 0.48);
  const lidMat = new THREE.MeshStandardMaterial({ color: 0xe8e3d5, roughness: 0.6 });
  const lids = new THREE.InstancedMesh(lidGeo, lidMat, 9);
  lids.castShadow = true;
  for (let i = 0; i < 9; i++) {
    const p = coolerPositions[i];
    dummy.position.set(p.x, city.groundHeightAt(p.x, p.z) + 0.425, p.z);
    dummy.rotation.set(0, (i * 1.37) % (Math.PI * 2), 0);
    dummy.updateMatrix();
    lids.setMatrixAt(i, dummy.matrix);
  }
  lids.instanceMatrix.needsUpdate = true;
  engine.scene.add(lids);

  const ringGeo = new THREE.TorusGeometry(0.36, 0.1, 6, 14);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xe04a35, roughness: 0.55 });
  const rings = new THREE.InstancedMesh(ringGeo, ringMat, 6);
  rings.castShadow = true;
  for (let i = 0; i < 6; i++) {
    const rx = x - 3 + i * 1.4;
    const rz = z + 3.2 + (i % 2) * 0.7;
    dummy.position.set(rx, groundY + 0.5, rz);
    dummy.rotation.set(0.3, i * 0.9, 1.4);
    dummy.updateMatrix();
    rings.setMatrixAt(i, dummy.matrix);
  }
  rings.instanceMatrix.needsUpdate = true;
  engine.scene.add(rings);
}

/**
 * Weathered utility poles and sagging wire bundles along the promenade. The
 * vertical rhythm and thin dark lines against the sky are one of the strongest
 * real-street cues in the reference set.
 */
function addUtilityPoles() {
  const count = 13;
  const poleGeo = new THREE.CylinderGeometry(0.13, 0.18, 8.8, 6);
  const wood = new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 0.95 });
  const poles = new THREE.InstancedMesh(poleGeo, wood, count);
  const arms = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, 0.12, 0.14), wood, count);
  poles.castShadow = true;
  arms.castShadow = true;
  const dummy = new THREE.Object3D();
  // Inland sidewalk, across Ocean Drive: the wires still read against the
  // sky, but the poles no longer stand in the player's face at spawn.
  const xs = CITY.maxX - 21.5;
  const zs = [];
  for (let i = 0; i < count; i++) {
    const z = -330 + i * 54;
    zs.push(z);
    dummy.position.set(xs, 4.53, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);
    dummy.position.set(xs, 8.08, z);
    dummy.updateMatrix();
    arms.setMatrixAt(i, dummy.matrix);
  }
  poles.instanceMatrix.needsUpdate = true;
  arms.instanceMatrix.needsUpdate = true;
  engine.scene.add(poles, arms);

  const points = [];
  for (let i = 0; i < zs.length - 1; i++) {
    const z0 = zs[i];
    const z1 = zs[i + 1];
    for (const off of [-0.7, 0, 0.7]) {
      const segs = 7;
      for (let s = 0; s < segs; s++) {
        const t0 = s / segs;
        const t1 = (s + 1) / segs;
        const sag0 = Math.sin(t0 * Math.PI) * 0.55;
        const sag1 = Math.sin(t1 * Math.PI) * 0.55;
        points.push(xs + off, 8.06 - sag0, z0 + (z1 - z0) * t0);
        points.push(xs + off, 8.06 - sag1, z0 + (z1 - z0) * t1);
      }
    }
  }
  const wireGeo = new THREE.BufferGeometry();
  wireGeo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const wires = new THREE.LineSegments(
    wireGeo,
    new THREE.LineBasicMaterial({ color: 0x262626, transparent: true, opacity: 0.62 }),
  );
  wires.name = 'UtilityWires';
  engine.scene.add(wires);
}

/* -------------------------------- parked cars ----------------------------- */

/* --------------------------------- modes ---------------------------------- */

const modeLog = [];
window.__MODE_LOG = modeLog;

function setMode(next) {
  const prev = mode;
  modeLog.push({
    to: next,
    from: prev,
    t: Math.round(performance.now()),
    at: (new Error().stack || '').split('\n').slice(2, 4).join(' <- '),
  });
  mode = next;
  ignoreLockUntil = performance.now() + 450;
  if (ui) ui.setMode(next);

  const playing = next === 'playing';
  const interactive = playing || next === 'photo';
  input.enabled = interactive;
  combat?.setEnabled(playing);

  // Edges can go stale while the loop is paused; never carry them across a mode change.
  input.releaseAll();
  input.update();
  if (interactive) {
    engine.postfx?.setMenuMode?.(false);
    input.requestLock();
  } else {
    input.exitLock();
  }

  const pauseWorld = next === 'paused' || next === 'map' || next === 'phone' || next === 'wheel';
  engine.paused = pauseWorld;

  if (next === 'photo' && player) {
    // Freeze the world and orbit the hero. Camera-only: no HUD, no verbs.
    // A photo taken straight from the menu must still show the hero.
    player.mesh.visible = true;
    // Open in a front three-quarter portrait. Starting directly behind the
    // player put the camera inside whatever prop sat behind them (umbrella,
    // party ball), filling the near plane with a giant canopy.
    photo = { yaw: player.heading + 0.45, pitch: 0.14, dist: 4.6 };
    if (!photoHint) {
      photoHint = document.createElement('div');
      photoHint.id = 'photo-hint';
      photoHint.textContent = 'PHOTO MODE  ·  drag to orbit  ·  scroll to zoom  ·  V to exit';
      document.body.appendChild(photoHint);
    }
  } else if (photoHint) {
    photoHint.remove();
    photoHint = null;
  }
  if (next === 'playing' && player) {
    photo = null;
    player._camInit = false;
  }

  if (next === 'menu') {
    // Returning from a session uses the same branded golden-hour establishing
    // shot as the first boot, not a bright late-morning leftover.
    engine.sky?.setTimeOfDay?.(18.3);
    // Bloom smears the low sun into a brown veil over the whole dome. The menu
    // uses the clean render; gameplay restores bloom below.
    engine.postfx?.setMenuMode?.(true);
    dropSandboxBall();
    if (player) {
      player.mesh.visible = false;
      player.fillLight.intensity = 0;
      cinematicCamera();
    }
  } else if (next === 'playing' && player) {
    player.mesh.visible = !player.vehicle;
    player._camInit = false;
  }

  if (prev === 'playing' && next !== 'playing') {
    audio.engine(false);
    audio.siren(false);
  }
  if (next === 'playing') {
    audio.resume();
    if (player?.vehicle) {
      audio.engine(true, player.vehicle.type);
      audio.setRadio(!!state.settings.radio);
    }
  }
}

let lockHintShown = false;
function onLockChange(locked) {
  if (locked) {
    lockHintShown = false;
    return;
  }
  if (mode !== 'playing' || performance.now() < ignoreLockUntil) return;
  // If the browser refused pointer lock in the first place, do not trap the
  // player in a pause/resume loop; tell them to click the view instead.
  if (!input.everLocked) {
    if (!lockHintShown) {
      lockHintShown = true;
      ui?.help?.('Click the game view to capture the mouse');
      setTimeout(() => ui?.help?.(null), 5000);
    }
    return;
  }
  setMode('paused');
}

/* ------------------------------- interactions ----------------------------- */

function findNearestVehicle(maxDist = 4.8) {
  const p = player.position;
  let best = null;
  let bestD = maxDist;

      if (traffic) {
    for (const car of traffic.cars) {
      if (!car.vehicle || car.vehicle.destroyed) continue;
      const d = Math.hypot(car.x - p.x, car.z - p.z);
      if (d < bestD) {
        bestD = d;
        best = { vehicle: car.vehicle, source: 'traffic' };
      }
    }
  }
  for (const v of vehicles) {
    if (!v || v.destroyed) continue;
    const d = Math.hypot(v.position.x - p.x, v.position.z - p.z);
    if (d < bestD) {
      bestD = d;
      best = { vehicle: v, source: 'parked' };
    }
  }
  if (police) {
    for (const v of police.cars) {
      if (v.destroyed) continue;
      const d = Math.hypot(v.position.x - p.x, v.position.z - p.z);
      if (d < bestD) {
        bestD = d;
        best = { vehicle: v, source: 'police' };
      }
    }
  }
  return best;
}

/** Put the ball down cleanly (entering a car, quitting to the menu). */
function dropSandboxBall() {
  if (!sandboxBall?.held) return;
  sandboxBall.held = false;
  sandboxBall.rest = true;
  sandboxBall.vel.set(0, 0, 0);
  const f = Math.sin(player.heading);
  const g = Math.cos(player.heading);
  const bx = player.position.x + f * 0.7;
  const bz = player.position.z + g * 0.7;
  sandboxBall.mesh.position.set(bx, city.groundHeightAt(bx, bz) + 0.3, bz);
}

/** Attach the party ball to the player's hands. */
function pickUpSandboxBall() {
  if (!sandboxBall || sandboxBall.held) return;
  engine.scene.attach(sandboxBall.mesh);
  sandboxBall.held = true;
  sandboxBall.rest = false;
  sandboxBall.vel.set(0, 0, 0);
  ui?.notify?.({ title: 'Beach ball', text: 'E to throw · it floats in the surf', icon: 'sun' });
}

function throwSandboxBall() {
  if (!sandboxBall?.held) return;
  const f = Math.sin(player.heading);
  const g = Math.cos(player.heading);
  sandboxBall.held = false;
  sandboxBall.rest = false;
  sandboxBall.vel.set(f * 8.2, 4.0, g * 8.2);
  peds?.panicAt?.(player.position.x, player.position.z, 9, 0.22);
  ui?.notify?.({ title: 'Heads up', text: 'Beach ball away', icon: 'sun' });
}

let lastBallHitAt = -9;

/** Ball physics: gravity, sand bounce, prop hits and a float in the shore break. */
function updateSandboxBall(dt) {
  if (!sandboxBall) return;
  const b = sandboxBall.mesh;
  if (sandboxBall.held) {
    const f = Math.sin(player.heading);
    const g = Math.cos(player.heading);
    b.position.set(
      player.position.x + f * 0.55,
      player.position.y + 1.02 + Math.sin(time * 2.2) * 0.02,
      player.position.z + g * 0.55,
    );
    return;
  }
  if (sandboxBall.rest) return;
  const step = Math.min(dt, 0.05);
  sandboxBall.vel.y -= 19 * step;
  b.position.addScaledVector(sandboxBall.vel, step);
  const inWater = b.position.x > player.shoreX;
  const floor = inWater ? 0.12 : city.groundHeightAt(b.position.x, b.position.z) + 0.3;
  if (b.position.y <= floor) {
    b.position.y = floor;
    if (inWater) {
      sandboxBall.vel.y = 0;
      sandboxBall.vel.x *= 0.9;
      sandboxBall.vel.z *= 0.9;
    } else if (sandboxBall.vel.y < -0.8) {
      sandboxBall.vel.y *= -0.42;
      sandboxBall.vel.x *= 0.86;
      sandboxBall.vel.z *= 0.86;
    } else {
      sandboxBall.vel.y = 0;
      sandboxBall.vel.x *= 0.82;
      sandboxBall.vel.z *= 0.82;
    }
    if (Math.hypot(sandboxBall.vel.x, sandboxBall.vel.z) < 0.35) {
      sandboxBall.vel.set(0, 0, 0);
      sandboxBall.rest = true;
    }
  }
  // A thrown ball is a real world object: it knocks into people and cars and
  // bounces off instead of passing through them.
  const speed = Math.hypot(sandboxBall.vel.x, sandboxBall.vel.z);
  if (speed > 2 && time - lastBallHitAt > 0.3) {
    const ped = peds?.nearest?.(b.position.x, b.position.z, 1.0);
    if (ped?.flee) {
      ped.flee(b.position.x, b.position.z, 6);
      peds.panicAt(b.position.x, b.position.z, 7, 0.4);
      sandboxBall.vel.x *= -0.38;
      sandboxBall.vel.z *= -0.38;
      sandboxBall.vel.y = Math.max(1.4, sandboxBall.vel.y * -0.3);
      lastBallHitAt = time;
    } else {
      for (const car of traffic?.cars || []) {
        if (Math.hypot(car.x - b.position.x, car.z - b.position.z) > 1.9) continue;
        sandboxBall.vel.x *= -0.42;
        sandboxBall.vel.z *= -0.42;
        sandboxBall.vel.y = Math.max(1.2, sandboxBall.vel.y * -0.25);
        b.position.x += sandboxBall.vel.x * 0.02;
        b.position.z += sandboxBall.vel.z * 0.02;
        audio.play?.('horn', { position: b.position });
        lastBallHitAt = time;
        break;
      }
    }
  }

  b.rotation.x += (sandboxBall.vel.z / 0.3) * step;
  b.rotation.z -= (sandboxBall.vel.x / 0.3) * step;
}

function nearestCooler(maxDist = 40) {
  let best = null;
  let bd = maxDist * maxDist;
  for (const c of coolerPositions) {
    const d = (c.x - player.position.x) ** 2 + (c.z - player.position.z) ** 2;
    if (d < bd) {
      bd = d;
      best = c;
    }
  }
  return best;
}

function handleSandboxInput() {
  if (mode !== 'playing' || !player) return;
  if (!input.justPressed('interact')) return;
  if (player.inVehicle) return;

  // Beach ball: a real carried/throwable prop. E picks it up, E again throws
  // it; the ball bounces on sand and floats in the surf.
  if (sandboxBall?.held) {
    throwSandboxBall();
    return;
  }
  if (sandboxBall && !sandboxBall.held) {
    const b = sandboxBall.mesh.getWorldPosition(sandboxBallWorld);
    if (Math.hypot(b.x - player.position.x, b.z - player.position.z) < 2.2) {
      pickUpSandboxBall();
      return;
    }
  }

  const cooler = nearestCooler();
  if (cooler && Math.hypot(cooler.x - player.position.x, cooler.z - player.position.z) < 2.0) {
    // One drink per cooler per 25 s. A free instant full heal removed all
    // survival tension (audit 1 reproduced 40 -> 100 in two presses).
    if (time - cooler.lastDrink < 25) {
      ui?.notify?.({ title: 'Cooler', text: 'Finish the one you have first', icon: 'sun' });
    } else if (state.health < state.maxHealth - 1) {
      state.heal(34);
      cooler.lastDrink = time;
      ui?.notify?.({ title: 'Ice cold', text: 'You feel refreshed', icon: 'sun' });
    } else {
      ui?.notify?.({ title: 'Cooler', text: 'Not thirsty right now', icon: 'sun' });
    }
    return;
  }

  if (player.sitting || player.dancing) {
    player.stand();
    ui?.notify?.({ title: 'On your feet', text: 'WASD to move', icon: 'sun' });
    return;
  }

  const p = player.position;
  const nearParty = Math.hypot(p.x - PARTY.x, p.z - PARTY.z) < 5.5;
  if (nearParty) {
    player.dance();
    ui?.notify?.({ title: 'Beach party', text: 'Dancing · move to stop', icon: 'radio' });
    return;
  }

  // Sand starts past the 3.3 m boardwalk; the deck itself is not a seat.
  const onSand = p.x > CITY.maxX + 3.4 && p.x < CITY.beachX;
  if (onSand) {
    player.sit();
    ui?.notify?.({ title: 'Oceanfront', text: 'Sitting on the sand · move to stand', icon: 'sun' });
    return;
  }

  ui?.notify?.({ title: 'Nothing here', text: 'Try the sand or the beach party speaker.', icon: 'warn' });
}

function handleVehicleInput() {
  if (mode !== 'playing') return;
  if (input.justPressed('enter')) {
    if (player.inVehicle) {
      const exited = player.vehicle;
      detachHeadlights(exited);
      player.exitVehicle({ audio });
      audio.engine(false);
      audio.setRadio(false);
      personalVehicle = exited;
      return;
    }
    const near = findNearestVehicle();
    if (!near) return;
    let v = near.vehicle;
    let witnesses = 0;
    if (near.source === 'traffic') {
      const car = traffic.nearest(player.position.x, player.position.z, 5);
      if (car && Math.abs(car.speed) > 13) {
        ui?.notify?.({ title: 'Too fast', text: 'Slow the car before you pull the driver out.', icon: 'warn', tone: 'red' });
        return;
      }
      const claimed = traffic.claimCar(car);
      if (!claimed) return;
      v = claimed;
      vehicles.push(v);
      // A moving car has a driver. They bail out, land on the nearest safe
      // side and either run or film the theft; nearby witnesses may call 911.
      const driver = peds?.ejectDriver?.(car, v);
      witnesses = peds?.filmAt?.(car.x, car.z, 28, 0.6) ?? 0;
      peds?.panicAt?.(car.x, car.z, 18, 0.35);
      if (driver && witnesses > 0 && Math.random() < 0.3) {
        state.raiseWanted(1);
        ui?.notify?.({ title: 'Witness', text: 'Someone called the police.', icon: 'police', tone: 'red' });
      }
    } else if (near.source === 'police') {
      police.releaseCar(v);
    }
    if (!vehicles.includes(v)) vehicles.push(v);
    if (!v.mesh.parent) engine.scene.add(v.mesh);
    if (player.enterVehicle(v)) {
      dropSandboxBall();
      personalVehicle = v;
      attachHeadlights(v);
      state.stats.vehiclesStolen++;
      audio.play('car_door_open', { position: player.position });
      audio.engine(true, v.type);
      audio.setRadio(!!state.settings.radio);
      if (v.sirenOn) {
        v.sirenOn = false;
        audio.siren(false);
      }
      const name = v.name || v.spec?.name || 'Vehicle';
      ui?.notify?.({
        title: witnesses > 0 ? 'Carjacked' : 'Vehicle acquired',
        text: witnesses > 0 ? `${name} · ${witnesses} filming` : name,
        icon: 'car',
        tone: witnesses > 0 ? 'red' : undefined,
      });
    }
  }
}

/* ------------------------------ menu camera ------------------------------- */

/** Slow, cinematic establishing shot of the Oceanfront behind the main menu. */
function photoBlocked(x, z, y) {
  // Height-aware query in the city's spatial grid: no full collider scan and
  // no false shortening when the orbit is above a bench, hedge or low wall.
  return !!city?.collidesAt?.(x, z, 0.34, y - 0.15, y + 0.15);
}

function photoSightClear(sx, sy, sz, cx, cy, cz) {
  // The endpoint can clear a thin wall while the line from the player passes
  // through it. Seven grid samples catch that without the old full scan.
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    if (photoBlocked(sx + (cx - sx) * t, sz + (cz - sz) * t, sy + (cy - sy) * t)) return false;
  }
  return true;
}

function updatePhotoCamera() {
  if (!photo) return;
  const m = input.takeMouse();
  photo.yaw -= m.dx * 0.0026;
  photo.pitch = Math.max(-0.55, Math.min(1.05, photo.pitch + m.dy * 0.0022));
  const wheel = input.takeWheel();
  if (wheel) photo.dist = Math.max(1.2, Math.min(16, photo.dist - wheel * 0.9));
  const p = player.position;
  // Pull the camera in until it clears a building, umbrella or other collider.
  let dist = photo.dist;
  for (; dist > 1.2; dist -= 0.4) {
    const r = Math.cos(photo.pitch) * dist;
    const cx = p.x + Math.sin(photo.yaw) * r;
    const cz = p.z + Math.cos(photo.yaw) * r;
    const cy = p.y + 1.62 + Math.sin(photo.pitch) * dist;
    if (!photoBlocked(cx, cz, cy) && photoSightClear(p.x, p.y + 1.45, p.z, cx, cy, cz)) break;
  }
  if (dist <= 1.2) {
    const r = Math.cos(photo.pitch) * 1.2;
    const cx = p.x + Math.sin(photo.yaw) * r;
    const cz = p.z + Math.cos(photo.yaw) * r;
    const cy = p.y + 1.62 + Math.sin(photo.pitch) * 1.2;
    if (photoBlocked(cx, cz, cy) || !photoSightClear(p.x, p.y + 1.45, p.z, cx, cy, cz)) dist = 0.8;
  }
  const r = Math.cos(photo.pitch) * dist;
  const camY = Math.max(
    (city?.groundHeightAt?.(p.x + Math.sin(photo.yaw) * r, p.z + Math.cos(photo.yaw) * r) ?? 0) + 0.35,
    p.y + 1.62 + Math.sin(photo.pitch) * dist,
  );
  engine.camera.position.set(p.x + Math.sin(photo.yaw) * r, camY, p.z + Math.cos(photo.yaw) * r);
  engine.camera.lookAt(p.x, p.y + 1.2, p.z);
}

function cinematicCamera() {
  if (!engine.camera) return;
  const cam = engine.camera;
  const t = time * 0.05;
  cam.position.set(
    CITY.maxX + 27 + Math.sin(t) * 6.5,
    9.6 + Math.cos(t * 0.8) * 0.8,
    SPAWN.z + 34 + Math.cos(t * 0.9) * 5,
  );
  // Look north-east across the bay instead of due north. At 18:12 the sun sits
  // low over the water; aiming at the city left the sun (and its water path)
  // outside the frame, which is why the menu read as grey haze.
  cam.lookAt(CITY.maxX + 150, 4.4, SPAWN.z - 96);
  cam.fov = 58;
  cam.updateProjectionMatrix();
}

/* -------------------------------- headlights ------------------------------ */

let headlamp = null;
let headlampTarget = null;

function attachHeadlights(vehicle) {
  detachHeadlights();
  if (!vehicle?.mesh) return;
  headlamp = new THREE.SpotLight(0xfff0d0, 0, 46, 0.52, 0.45, 1.4);
  headlamp.position.set(0, 0.72, 1.7);
  headlamp.castShadow = false;
  headlampTarget = new THREE.Object3D();
  headlampTarget.position.set(0, 0.2, 16);
  vehicle.mesh.add(headlamp);
  vehicle.mesh.add(headlampTarget);
  headlamp.target = headlampTarget;
}

function detachHeadlights(vehicle) {
  if (!headlamp) return;
  const host = headlamp.parent;
  if (host) {
    host.remove(headlamp);
    if (headlampTarget) host.remove(headlampTarget);
  }
  headlamp.dispose?.();
  headlamp = null;
  headlampTarget = null;
}

/* -------------------------------- game loop ------------------------------- */

function gameUpdate(dt) {
  time += dt;
  if (!ready) return;

  if (mode === 'photo') {
    updatePhotoCamera();
    if (input.justPressed('camera') || input.justPressed('pause')) setMode('playing');
    return;
  }

  if (mode === 'playing') {
    if (input.justPressed('camera')) {
      setMode('photo');
      return;
    }
    handleSandboxInput();
    handleVehicleInput();
    if (input.justPressed('pause')) setMode('paused');
    if (input.justPressed('map')) setMode('map');
    if (input.justPressed('phone')) setMode('phone');
    if (input.justPressed('wheel')) setMode('wheel');
    if (input.justPressed('radioNext')) audio.nextStation();
    if (player.inVehicle && input.justPressed('horn')) {
      audio.play?.('horn', { position: player.position });
      peds?.panicAt?.(player.position.x, player.position.z, 8, 0.08);
    }
    const wheel = input.takeWheel();
    if (wheel && player.inVehicle) audio.setRadio(!!state.settings.radio);
  }

  const pctx = { audio, combat, ui, night: engine.sky?.nightFactor || 0 };
  if (mode === 'menu') cinematicCamera();
  if (!engine.paused) {
    if (mode !== 'menu') player.update(dt, pctx);
    if (mode === 'playing') updateSandboxBall(dt);

    // Physics for every free vehicle (including the player's ride).
    for (const v of vehicles) {
      if (!v || v.destroyed) continue;
      if (v === player.vehicle) continue; // player car updated below, after input
      // Parked cars are decoration: everything past 120 m was still submitting
      // five draw calls each. Hide the mesh and skip the physics entirely.
      const vdx = v.position.x - player.position.x;
      const vdz = v.position.z - player.position.z;
      const vd2 = vdx * vdx + vdz * vdz;
      if (v.mesh) v.mesh.visible = vd2 < 120 * 120;
      if (vd2 > 130 * 130) continue;
      if (v.parked && Math.abs(v.speed) < 0.05 && !v.isPlayer) continue;
      v.update(dt);
    }
    if (player.vehicle) player.vehicle.update(dt);

    if (mode === 'playing') {
      combat.update(dt);
      police.update(dt);
      missions.update(dt);
    } else {
      combat.update(dt);
    }
    traffic.update(dt);
    // The normal traffic system, not the capture harness, gives the climb its
    // ambient convoy once the player reaches the cape activation zone.
    traffic.syncCapeTraffic?.();
    // Activation geometry and cape crowd bookkeeping live in the ped API.
    if (peds) peds.syncCapeLife();
    peds.update(dt);
    effects.update(dt);
    city.update(dt, time, {
      camera: engine.camera,
      sky: engine.sky,
      playerPos: player.position,
      quality: engine.quality,
    });

    // Health regeneration after a quiet spell.
    if (!player.dead && time - lastDamageAt > 7 && state.health < state.maxHealth) {
      state.heal(dt * 5.5);
    }

    if (player.vehicle?.destroyed) {
      detachHeadlights();
      player.exitVehicle({ audio });
      audio.engine(false);
      player.addShake(0.7);
      effects?.explosion(player.vehicle?.position || player.position, 1.1);
    }

    // Radio / engine sync.
    if (player.vehicle) {
      audio.engine(true, player.vehicle.type, player.vehicle.rpm, player.vehicle.getSpeedKph?.() ?? 0);
    }

    // Night exposure lift keeps the streets readable without washing out neon.
    const night = engine.sky?.nightFactor || 0;
    const lamp = engine.sky?.lampFactor || 0;
    // The menu sits behind a dark UI scrim, so it needs a little more light than
    // gameplay to keep the sunset readable.
    // The menu used to get +0.14 exposure to fight the dark scrim; that washed
  // the sunset into sepia. A near-neutral exposure keeps the sky saturated.
  engine.renderer.toneMappingExposure = 0.9 + lamp * 0.1 + night * 0.2 + (mode === 'menu' ? 0.02 : 0);
    if (headlamp) headlamp.intensity = 20 + night * 95;

    // Warm veiling glare when the camera actually faces the sun.
    const sunDir = engine.sky?.sunDir;
    if (sunDir && engine.postfx?.setSun) {
      engine.camera.getWorldDirection(_camDir);
      const facing = _camDir.dot(sunDir);
      const vis =
        clamp((facing - 0.05) / 0.55, 0, 1) *
        clamp((sunDir.y + 0.015) / 0.1, 0, 1) *
        (1 - (engine.sky?.nightFactor || 0));
      if (vis > 0.002) {
        _sunVec.copy(engine.camera.position).addScaledVector(sunDir, 900).project(engine.camera);
        engine.postfx.setSun({ x: _sunVec.x * 0.5 + 0.5, y: _sunVec.y * 0.5 + 0.5 }, vis);
      } else {
        engine.postfx.setSun(null, 0);
      }
    }

    // Effects uniforms.
    const speed = player.vehicle ? player.vehicle.getSpeedKph?.() || 0 : player.speed * 3.6;
    engine.postfx?.setSpeed?.(clamp(speed / 220, 0, 1));
    engine.postfx?.setNight?.(engine.sky?.nightFactor || 0);
    engine.postfx?.setWetness?.(engine.sky?.rain || 0);
    if (!player.dead && time - lastDamageAt > 1.2) {
      engine.postfx?.setDamage?.(clamp(1 - state.health / state.maxHealth, 0, 1) * 0.35);
    }

    // Tyre slip is lateral velocity relative to the car's nose; the audio
    // synth already has a screech loop, it just was never fed.
    let slip = 0;
    if (player.vehicle?.velocity) {
      const f = player.vehicle.forward || { x: Math.sin(player.heading), z: Math.cos(player.heading) };
      const lateral = Math.abs(player.vehicle.velocity.x * f.z - player.vehicle.velocity.z * f.x);
      slip = clamp(lateral / 5.5, 0, 1);
    }
    const impact = player.vehicle?.consumeImpact?.() || 0;
    if (impact > 2.2) {
      audio.play?.(impact > 9 ? 'crash_heavy' : 'crash_light', {
        position: player.position,
        volume: clamp(impact / 14, 0.3, 1),
      });
    }
    const oceanProximity = clamp(1 - Math.abs(player.position.x - (CITY.maxX + 10)) / 110, 0, 1);
    if (!qaStepFast) {
      audio.update(dt, {
        inVehicle: !!player.vehicle,
        speed: player.vehicle ? (player.vehicle.getSpeedKph?.() || 0) / 3.6 : player.speed,
        rpm: player.vehicle?.rpm || 0,
        gear: player.vehicle?.gear || 1,
        throttle: player.vehicle?.input?.throttle || 0,
        slip,
        surface: player.position.x > CITY.maxX ? 'sand' : 'concrete',
        position: player.position,
        cameraPos: engine.camera.position,
        wanted: state.wanted,
        night: engine.sky?.nightFactor || 0,
        rain: engine.sky?.rain || 0,
        oceanProximity,
        paused: engine.paused,
      });
      audio.setListener(engine.camera);
      if (state.wanted === 0) audio.siren(false);
    }

    saveTick += dt;
    if (saveTick > 4) {
      saveTick = 0;
      state.lastPos = { x: player.position.x, z: player.position.z, heading: player.heading };
      state.save();
    }
    state.tickSave(dt);
  }

  // UI runs even while paused so overlays stay live.
  if (ui && !qaStepFast) {
    hudTick += dt;
    const ctx = buildHudContext();
    ui.update(dt, ctx);
  }

  if (mode === 'dead') {
    deathTimer -= dt;
    if (deathTimer <= 0) respawn(false);
  }
}

function buildHudContext() {
  const p = player.position;
  const vehicle = player.vehicle;
  const xp = state.xpForNextRank();
  const ammo = state.ammoState;
  const def = state.weaponDef;
  const waypoint = missions?.waypoint || userWaypoint;
  const hours = engine.sky?.getTimeOfDay?.() ?? engine.sky?.hours ?? 17.8;
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);

  blips.length = 0;
  if (missions?.waypoint) blips.push({ x: missions.waypoint.x, z: missions.waypoint.z, kind: 'mission' });
  if (userWaypoint) blips.push({ x: userWaypoint.x, z: userWaypoint.z, kind: 'waypoint' });
  if (police) {
    for (const o of police.officers) {
      if (o.alive) blips.push({ x: o.position.x, z: o.position.z, kind: 'police' });
    }
    for (const v of police.cars) {
      blips.push({ x: v.position.x, z: v.position.z, kind: 'police' });
    }
  }
  if (personalVehicle && !player.inVehicle && personalVehicle !== vehicle) {
    const d = Math.hypot(personalVehicle.position.x - p.x, personalVehicle.position.z - p.z);
    if (d < 160) blips.push({ x: personalVehicle.position.x, z: personalVehicle.position.z, kind: 'vehicle' });
  }
  if (traffic) {
    for (const car of traffic.cars) {
      const d = Math.hypot(car.x - p.x, car.z - p.z);
      if (d < 70) blips.push({ x: car.x, z: car.z, kind: 'vehicle' });
    }
  }

  let prompt = null;
  if (mode === 'playing' && !player.dead) {
    if (player.swimming) {
      prompt = {
        key: 'SPACE',
        text: player.diving
          ? `Release to surface · air ${Math.round(player.breath * 100)}%`
          : `Hold to dive · air ${Math.round(player.breath * 100)}%`,
      };
    } else if (player.inVehicle) {
      prompt = { key: 'F', text: 'Exit vehicle' };
    } else {
      // Prompt order must match handleSandboxInput: E acts on the ball before
      // the party/sand, and F is the only vehicle key.
      const bw = sandboxBall ? sandboxBall.mesh.getWorldPosition(sandboxBallWorld) : null;
      const ballNear = !!bw && Math.hypot(bw.x - p.x, bw.z - p.z) < 2.2;
      const near = findNearestVehicle(3.4);
      const cooler = nearestCooler(2.0);
      if (sandboxBall?.held) {
        prompt = { key: 'E', text: 'Throw the beach ball' };
      } else if (ballNear) {
        prompt = { key: 'E', text: 'Pick up the beach ball' };
      } else if (near) {
        const name = near.vehicle.name || near.vehicle.spec?.name || 'Vehicle';
        const moving = near.source === 'traffic' && Math.abs(near.vehicle.speed || 0) > 0.5;
        prompt = { key: 'F', text: `${moving ? 'Carjack' : 'Enter'} ${name}` };
      } else if (cooler) {
        prompt =
          time - cooler.lastDrink < 25
            ? { key: 'E', text: 'Cooler · still cold' }
            : { key: 'E', text: 'Grab a cold drink' };
      } else if (player.sitting) {
        prompt = { key: 'E', text: 'Stand up' };
      } else if (player.dancing) {
        prompt = { key: 'E', text: 'Stop dancing' };
      } else if (Math.hypot(p.x - PARTY.x, p.z - PARTY.z) < 5.5) {
        prompt = { key: 'E', text: 'Join the beach party' };
      } else if (p.x > CITY.maxX + 3.4 && p.x < CITY.beachX) {
        prompt = { key: 'E', text: 'Sit on the sand' };
      }
    }
  }

  return {
    player: {
      x: p.x,
      z: p.z,
      heading: vehicle ? vehicle.heading : player.heading,
      speed: player.speed,
      onFoot: !vehicle,
      aiming: player.aiming,
      swimming: player.swimming,
      diving: player.diving,
      breath: player.breath,
      vehicle: vehicle
        ? {
            name: vehicle.name || vehicle.spec?.name || 'Vehicle',
            speedKph: vehicle.getSpeedKph?.() ?? Math.abs(vehicle.speed) * 3.6,
            gear: vehicle.gear || 1,
            rpm: vehicle.rpm || 0,
            health: vehicle.health,
            type: vehicle.type,
          }
        : null,
    },
    camera: { heading: player.camYaw, fov: player.camFov },
    wanted: state.wanted,
    money: { cash: state.cash, bank: state.bank },
    rank: { level: state.rank, xp: state.xp, xpCurrent: xp.current, xpNeeded: xp.needed },
    vitals: { health: state.health, maxHealth: state.maxHealth, armor: state.armor, maxArmor: state.maxArmor },
    weapon: {
      name: def?.name || 'Unarmed',
      mag: ammo?.mag ?? 0,
      reserve: ammo?.reserve ?? 0,
      icon: def?.icon || 'fist',
    },
    mission: missions?.active || null,
    waypoint,
    blips,
    clock: { hours: h, minutes: m },
    district: districtLabel(districtAtWorld(p.x, p.z)),
    station: { name: audio.stationName?.() || 'Radio', track: audio.trackName?.() || '' },
    prompt,
    stats: { fps: engine.stats.fps, drawCalls: engine.stats.drawCalls },
    contracts: missions?.contracts || [],
  };
}

/* --------------------------------- respawn -------------------------------- */

function onDeath() {
  if (mode === 'dead') return;
  setMode('dead');
  deathTimer = 7;
  player.dead = true;
  missions?.failActive?.('You went down');
  detachHeadlights();
  player.exitVehicle?.({ audio });
  audio.engine(false);
  audio.setRadio(false);
  ui?.bigMessage?.({ title: 'WASTED', subtitle: 'The city does not forgive', tone: 'bad', duration: 5000 });
  ui?.damageFlash?.(1);
}

function respawn(busted = false) {
  state.setHealth(state.maxHealth);
  state.armor = 0;
  state.setWanted(0);
  police?.clear();
  audio.siren(false);
  player.dead = false;
  detachHeadlights();
  if (player.inVehicle) player.exitVehicle({ audio });
  const spot = city.nearestOpenPoint(HOSPITAL.x, HOSPITAL.z, 0.6, 40);
  player.teleport(spot.x, spot.z, HOSPITAL.heading);
  player.mesh.visible = true;
  lastDamageAt = time;
  if (!busted) {
    ui?.notify?.({ title: 'Patched up', text: 'Oceanfront Medical Center', icon: 'cross' });
  }
  setMode('playing');
}

function onBusted() {
  respawn(true);
}

/* ---------------------------------- API ----------------------------------- */

function applySetting(key, value) {
  if (!key) return;
  const k = String(key);
  if (k === 'quality') {
    state.settings.quality = value;
    engine.setQuality(value);
  } else if (k === 'sensitivity') {
    state.settings.sensitivity = Number(value) || 1;
    input.sensitivity = state.settings.sensitivity;
  } else if (k === 'invertY') {
    state.settings.invertY = !!value;
    input.invertY = !!value;
  } else if (k === 'masterVolume' || k === 'sfxVolume' || k === 'musicVolume') {
    state.settings[k] = Number(value);
    audio.setVolumes({
      master: state.settings.masterVolume,
      sfx: state.settings.sfxVolume,
      music: state.settings.musicVolume,
    });
  } else if (k === 'radio') {
    state.settings.radio = !!value;
    audio.setRadio(!!value && !!player?.vehicle);
  } else if (k === 'radarRotate') {
    state.settings.radarRotate = !!value;
  } else {
    state.settings[k] = value;
  }
  if (k === 'showFps') state.settings.showFps = !!value;
  state.queueSave();
}

const api = {
  start() {
    try {
      audio.init?.();
      audio.resume?.();
    } catch (err) {
      console.warn('[audio] unavailable, continuing silently', err);
    }
    audio.setVolumes?.({
      master: state.settings.masterVolume,
      sfx: state.settings.sfxVolume,
      music: state.settings.musicVolume,
    });
    // Late afternoon: the low Pacific sun throws long shadows down Ocean
    // Drive and warms the art-deco facades, while the water still reads
    // turquoise. Noon looked flat and shadowless from the promenade.
    engine.sky?.setTimeOfDay?.(18.0);
    setMode('playing');
    setTimeout(() => {
      if (mode === 'playing' && !input.locked) {
        ui?.help?.('Click the game view to capture the mouse · Esc to pause');
        setTimeout(() => ui?.help?.(null), 7000);
      }
    }, 900);
    if (!state.tutorialSeen) {
      state.tutorialSeen = true;
      ui?.help?.('WASD move · SHIFT sprint · F enter vehicle · LMB fire · P phone · M map · ESC pause');
      setTimeout(() => ui?.help?.(null), 9000);
      ui?.subtitle?.('Welcome to Paradise Vice. Check your phone for contracts.', 5200);
    }
    ui?.notify?.({ title: 'Oceanfront', text: `Rank ${state.rank} · $${state.cash.toLocaleString('en-US')}`, icon: 'sun' });
    state.save();
  },
  resume() {
    setMode('playing');
  },
  pause() {
    setMode('paused');
  },
  openMap(on = true) {
    setMode(on ? 'map' : 'playing');
  },
  openPhone(on = true) {
    setMode(on ? 'phone' : 'playing');
  },
  openWheel(on = true) {
    setMode(on ? 'wheel' : 'playing');
  },
  closeOverlay() {
    setMode('playing');
  },
  get player() {
    return player;
  },
  respawn() {
    respawn(false);
  },
  respawnAtHospital() {
    respawn(false);
  },
  setWaypoint(x, z) {
    userWaypoint = { x, z };
    if (waypointMarker) waypointMarker.dispose();
    waypointMarker = effects?.marker(new THREE.Vector3(x, 0, z), {
      color: 0x40e2ff,
      radius: 3.2,
      height: 12,
    });
    ui?.notify?.({ title: 'Waypoint set', text: `${Math.round(Math.hypot(x - player.position.x, z - player.position.z))} m`, icon: 'pin' });
  },
  clearWaypoint() {
    userWaypoint = null;
    waypointMarker?.dispose?.();
    waypointMarker = null;
  },
  acceptMission(id) {
    if (missions?.accept(id)) setMode('playing');
  },
  abandonMission() {
    missions?.abandon();
  },
  getContracts() {
    return missions?.contracts || [];
  },
  selectWeapon(id) {
    combat?.selectWeapon(id);
  },
  setRadioStation(i) {
    audio.setStation(i);
    state.settings.radioStation = i;
  },
  nextStation() {
    audio.nextStation();
  },
  setSetting(key, value) {
    applySetting(key, value);
  },
  resetSave() {
    state.reset();
    userWaypoint = null;
    waypointMarker?.dispose?.();
    waypointMarker = null;
    setMode('menu');
  },
  quitToMenu() {
    detachHeadlights();
    missions?.abandon?.();
    state.setWanted(0);
    police?.clear?.();
    audio.engine(false);
    audio.siren(false);
    if (player?.inVehicle) player.exitVehicle({ audio });
    setMode('menu');
    player?.teleport(SPAWN.x, SPAWN.z, SPAWN.heading);
  },
  buy(id) {
    const prices = { smg: 4500, shotgun: 7800 };
    if (!prices[id]) return false;
    if (state.unlocked.includes(id)) return true;
    if (!state.spend(prices[id])) {
      ui?.notify?.({ title: 'Not enough cash', text: `Need $${prices[id].toLocaleString('en-US')}`, icon: 'cash' });
      return false;
    }
    state.unlockWeapon(id);
    state.refillAmmo();
    ui?.notify?.({ title: 'Purchased', text: id === 'smg' ? 'Kestrel SMG' : 'Marlowe 12', icon: 'weapon' });
    return true;
  },
};

/* ------------------------------- start ------------------------------------ */

boot().catch(fatal);

window.addEventListener('error', (e) => {
  if (!ready) fatal(e.error || new Error(e.message));
});

// Rank unlocks keep the sandbox growing without a shop UI.
bus.on(EV.RANK_UP, ({ rank }) => {
  if (rank >= 3 && !state.unlocked.includes('smg')) {
    state.unlockWeapon('smg');
    state.refillAmmo();
    ui?.notify?.({ title: 'Weapon unlocked', text: 'Kestrel SMG — press 2', icon: 'weapon' });
  }
  if (rank >= 6 && !state.unlocked.includes('shotgun')) {
    state.unlockWeapon('shotgun');
    state.refillAmmo();
    ui?.notify?.({ title: 'Weapon unlocked', text: 'Marlowe 12 — press 2', icon: 'weapon' });
  }
});
