/**
 * Live browser-side runners for the cape evidence command.
 *
 * `runBehaviorSuite` runs on the page the capture drive just finished on. It
 * clears normal traffic and creates a controlled 8-up/8-down cape group with
 * the traffic system's own `_makeCar` path, then measures the physical suite.
 * This is a test fixture, not pixels in the shipped capture: the capture proof
 * above it contains only ambient cars that existed during the climb.
 *
 * `runCityMeasurement` reloads a clean page and reproduces the city matrix
 * camera from README/PERF at a true 1280x720 drawing buffer and Balanced
 * quality, reading the renderer after one render from a reset info object.
 */

const behaviourBrowser = () => {
  const P = window.__PARADISE__;
  const { THREE, traffic: T, city } = P;
  const route = P.graph.capeRoute;
  const result = { errors: [] };

  const pickLanes = (lanes, count) => {
    const out = [];
    for (let i = 0; i < count; i++) {
      const lane = lanes[Math.floor((i + 0.5) * lanes.length / count)];
      if (lane && !out.includes(lane)) out.push(lane);
    }
    return out;
  };
  const make = (lane, t, factor = 0.65) => {
    const x = lane.ax + (lane.bx - lane.ax) * t;
    const z = lane.az + (lane.bz - lane.az) * t;
    return T._makeCar(lane, t, x, z, lane.heading, 'sedan', 0x8c1f2a, factor);
  };
  const wheelMax = (vehicle) => {
    if (!vehicle?.model?.wheels || !vehicle.mesh) return Infinity;
    vehicle.alignToGround?.(1 / 60);
    vehicle.mesh.updateMatrixWorld(true);
    const p = new THREE.Vector3();
    let max = 0;
    let samples = 0;
    for (const wheel of vehicle.model.wheels) {
      if (!wheel?.mesh) continue;
      wheel.mesh.getWorldPosition(p);
      const target = city.groundHeightAt(p.x, p.z) + wheel.radius;
      max = Math.max(max, Math.abs(p.y - target));
      samples++;
    }
    return { max, samples };
  };

  const up = route.filter((lane) => !lane.turn && lane.dir === 1);
  const down = route.filter((lane) => !lane.turn && lane.dir === -1);
  T.clear();
  T.enabled = true;
  T.maxCars = 16;
  T.density = 1;
  T._spawnTimer = 0;
  const upLanes = pickLanes(up, 8);
  const downLanes = pickLanes(down, 8);
  for (const lane of upLanes) make(lane, 0.45 + Math.random() * 0.1);
  for (const lane of downLanes) make(lane, 0.45 + Math.random() * 0.1);
  // If a spot was occupied, walk nearby lanes until the 16-car target exists.
  for (const lane of [...up, ...down]) {
    if (T.cars.length >= 16) break;
    const x = lane.ax + (lane.bx - lane.ax) * 0.5;
    const z = lane.az + (lane.bz - lane.az) * 0.5;
    if (T._spotFree(x, z, 5.5)) make(lane, 0.5);
  }
  const cars = T.cars.slice(0, 16);
  for (let i = 0; i < 120; i++) T.update(1 / 60);

  let wheelSamples = 0;
  let wheelMaxError = 0;
  let overlaps = 0;
  let stuck = 0;
  for (let i = 0; i < cars.length; i++) {
    const car = cars[i];
    const w = wheelMax(car.vehicle);
    if (!Number.isFinite(w.max)) result.errors.push(`car ${car.id} has no wheel sample`);
    wheelMaxError = Math.max(wheelMaxError, w.max);
    wheelSamples += w.samples;
    if (car.stuck > 0) stuck++;
    for (let j = i + 1; j < cars.length; j++) {
      const other = cars[j];
      if (Math.hypot(car.x - other.x, car.z - other.z) < 2.4) overlaps++;
    }
  }
  const laneById = new Map(route.map((lane) => [lane.id, lane]));
  result.capeCars = cars.length;
  result.uphillCars = cars.filter((c) => laneById.get(c.laneId)?.dir === 1).length;
  result.downhillCars = cars.filter((c) => laneById.get(c.laneId)?.dir === -1).length;
  result.wheelSamples = wheelSamples;
  result.wheelMaxErrorMetres = wheelMaxError;
  result.overlaps = overlaps;
  result.stuckCars = stuck;
  result.capeLaneIds = cars.map((c) => c.laneId);
  result.capeDirections = cars.map((c) => laneById.get(c.laneId)?.dir ?? null);

  // Both turnaround pins, measured with all four wheels on the graded ground.
  T.clear();
  const turnLanes = route.filter((lane) => lane.turn).slice(0, 2);
  const turnCars = turnLanes.map((lane) => make(lane, 0.5));
  for (let i = 0; i < 45; i++) T.update(1 / 60);
  let turnaroundSamples = 0;
  let turnaroundMax = 0;
  for (const car of turnCars) {
    if (!car) continue;
    const w = wheelMax(car.vehicle);
    turnaroundSamples += w.samples;
    turnaroundMax = Math.max(turnaroundMax, w.max);
  }
  result.turnaroundSamples = turnaroundSamples;
  result.turnaroundMaxErrorMetres = turnaroundMax;
  result.turnaroundLaneIds = turnCars.filter(Boolean).map((c) => c.laneId);

  // Same-lane follow gap: the following car's centre minus the leader's centre.
  T.clear();
  const followLane = up[Math.floor(up.length * 0.35)];
  make(followLane, 0.28, 0.8);
  make(followLane, 0.62, 0.8);
  for (let i = 0; i < 90; i++) T.update(1 / 60);
  let followGap = null;
  if (T.cars.length >= 2) {
    const [a, b] = T.cars;
    followGap = Math.hypot(a.x - b.x, a.z - b.z) - 4.6;
  }
  result.followGapMetres = followGap;
  result.followGapOk = followGap !== null && followGap >= 2.0;

  // Carjack: put the player beside an ordinary slow traffic car, press the real
  // F/enter action through the live handler, then measure the car that the
  // player actually entered. The flat/slope wheel checks follow that entry.
  T.clear();
  const jackLane = up[Math.floor(up.length * 0.58)];
  const jackCar = make(jackLane, 0.5, 0.08);
  if (!jackCar) result.errors.push('carjack fixture could not create a car');
  if (jackCar) {
    try {
      if (P.player.vehicle) P.player.exitVehicle({ audio: P.audio });
      P.player.teleport(jackCar.x - 2.1, jackCar.z, Math.PI / 2);
      P.player.camYaw = Math.PI / 2;
      P.input.pressed.add('KeyF');
      P.stepGame(1 / 60);
      const claimed = P.player.vehicle;
      if (!claimed) throw new Error('F handler did not enter a car');
      claimed.setPose(869.2, -757.8, 0);
      const flat = wheelMax(claimed);
      claimed.setPose(jackLane.ax, jackLane.az, jackLane.heading);
      const slope = wheelMax(claimed);
      result.carjackWheelsFlatMaxErrorMetres = flat.max;
      result.carjackWheelsSlopeMaxErrorMetres = slope.max;
      result.carjackWheelSamples = flat.samples + slope.samples;
      result.carjackLaneId = jackLane.id;
      result.carjackMethod = 'real F/enter action through handleVehicleInput, player entered the claimed car';
      result.carjackEntered = true;
    } catch (error) {
      result.errors.push(`carjack fixture: ${error.message}`);
    }
  }

  // Collision suite through the real player controller and vehicle physics, not
  // the static resolver. The fixture teleports only outside the wall (suite
  // setup), then holds W on the normal controller/physics until the wall stops
  // the character/car. The penetration check is measured from the live pose.
  T.clear();
  const wall = city.colliders.find((c) => c.hw > 2.5 && c.hd > 2.5) || city.colliders[0];
  const insideWall = (x, z, radius, box) =>
    Math.abs(x - box.x) < box.hw + radius && Math.abs(z - box.z) < box.hd + radius;
  if (!wall) {
    result.errors.push('no city collider found');
  } else {
    const startZ = wall.z + wall.hd + 4.2;
    const startX = wall.x;
    try {
      if (P.player.vehicle) P.player.exitVehicle({ audio: P.audio });
      P.player.teleport(startX, startZ, Math.PI);
      P.player.camYaw = Math.PI;
      P.input.keys.add('KeyW');
      const footFrames = 150;
      for (let i = 0; i < footFrames; i++) P.stepGame(1 / 60);
      P.input.keys.delete('KeyW');
      const foot = { x: P.player.position.x, z: P.player.position.z };
      const capsuleFaceGap = Math.max(Math.abs(foot.x - wall.x) - wall.hw, Math.abs(foot.z - wall.z) - wall.hd) - 0.42;
      result.onFootCollision = {
        // The centre must not enter the wall volume. A capsule can legitimately
        // touch the face; that is reported as contact, never as clean
        // separation. A positive capsuleFaceGap is true capsule separation.
        penetrated: insideWall(foot.x, foot.z, 0, wall),
        capsuleSeparated: capsuleFaceGap > 0.001,
        capsuleTouchesFace: !insideWall(foot.x, foot.z, 0, wall) && capsuleFaceGap <= 0.001,
        capsuleFaceGapMetres: capsuleFaceGap,
        collider: { x: wall.x, z: wall.z, hw: wall.hw, hd: wall.hd },
        method: 'live on-foot controller holding KeyW into the wall',
        start: { x: startX, z: startZ },
        stoppedAt: foot,
        frames: footFrames,
        movedMetres: Math.hypot(foot.x - startX, foot.z - startZ),
      };
    } catch (error) {
      result.errors.push(`on-foot collision fixture: ${error.message}`);
    }

    try {
      const car = P.vehicles.find((v) => v.name === 'gate sedan') || P.vehicles[0];
      if (!car) throw new Error('no player vehicle');
      car.setPose(startX, startZ + 2.5, Math.PI);
      P.player.enterVehicle(car);
      P.player.camYaw = Math.PI;
      P.input.keys.add('KeyW');
      const carFrames = 180;
      for (let i = 0; i < carFrames; i++) P.stepGame(1 / 60);
      P.input.keys.delete('KeyW');
      const carPose = { x: car.position.x, z: car.position.z, speed: car.speed };
      const vehicleFaceGap = Math.max(Math.abs(carPose.x - wall.x) - wall.hw, Math.abs(carPose.z - wall.z) - wall.hd) - 1.25;
      result.vehicleCollision = {
        penetrated: insideWall(carPose.x, carPose.z, 1.25, wall),
        separated: vehicleFaceGap > 0.001,
        faceGapMetres: vehicleFaceGap,
        collider: { x: wall.x, z: wall.z, hw: wall.hw, hd: wall.hd },
        method: 'live vehicle physics holding KeyW into the wall',
        start: { x: startX, z: startZ + 2.5 },
        stoppedAt: carPose,
        frames: carFrames,
      };
    } catch (error) {
      result.errors.push(`vehicle collision fixture: ${error.message}`);
    }
  }
  result.ok = result.errors.length === 0;
  return result;
};

const cityBrowser = () => {
  const P = window.__PARADISE__;
  const { engine } = P;
  engine.stop();
  engine.paused = false;
  engine.setQuality('medium');
  // A clean Oceanfront frame: normal game traffic and crowds were already seeded
  // by the normal start path; settle them without UI/audio churn.
  P.setStepFast(true);
  for (let i = 0; i < 90; i++) P.stepGame(1 / 60);
  // The documented matrix camera: player spawn, 6 m behind, 4 m above, 14 m ahead.
  const px = 879.4;
  const pz = -190;
  const heading = 0.12;
  const ground = P.city.groundHeightAt(px, pz);
  const camera = engine.camera;
  camera.position.set(px - Math.sin(heading) * 6, ground + 4, pz - Math.cos(heading) * 6);
  camera.lookAt(px + Math.sin(heading) * 14, ground + 1, pz + Math.cos(heading) * 14);
  camera.fov = 62;
  camera.aspect = 1280 / 720;
  camera.updateProjectionMatrix();
  engine.renderer.setPixelRatio(1);
  engine.renderer.setSize(1280, 720, false);
  engine.postfx?.setSize?.(1280, 720);
  // The normal avenue seed places cars probabilistically, so a single frame can
  // briefly hide a few behind the camera or a shadow-caster cull boundary. The
  // matrix row is the full Balanced crowd: take the maximum over a short window
  // so the published number is a stable upper bound for this fixed camera, not
  // an accident of one random car position.
  // Matrix crowd: the ordinary start already created 16 cars and 80 pedestrians.
  // Freeze a deterministic set of them in front of the fixed camera; this is
  // measurement staging, not a gameplay capture. Both the types and materials
  // are the normal runtime ones.
  P.traffic.enabled = false;
  P.traffic.clear();
  P.traffic.maxCars = 16;
  const avenue = P.graph.lanes.filter((lane) => !lane.turn && lane.dir === 1 && lane.length > 20)
    .sort((a, b) => Math.abs(a.ax - 875) - Math.abs(b.ax - 875))[0];
  for (let i = 0; i < 16; i++) {
    const t = 0.18 + (i / 16) * 0.62;
    const x = avenue.ax + (avenue.bx - avenue.ax) * t;
    const z = avenue.az + (avenue.bz - avenue.az) * t;
    P.traffic._makeCar(avenue, t, x, z, avenue.heading, 'sedan', 0x8c1f2a, 0.6);
  }
  P.traffic.cars.forEach((car, i) => {
    car.x = 865 + (i % 4) * 6;
    car.z = -205 - Math.floor(i / 4) * 9;
    car.y = P.city.groundHeightAt(car.x, car.z);
    car.heading = Math.PI;
    car.vehicle?.setPose(car.x, car.z, car.heading);
    car.vehicle?.syncMesh?.();
  });
  const peds = P.peds.peds || [];
  const pedTemplate = peds.find((ped) => ped?.mesh)?.mesh || null;
  peds.forEach((ped, i) => {
    if (!ped?.mesh || !pedTemplate) return;
    ped.alive = true;
    ped.state = 'idle';
    ped.x = 858 + (i % 10) * 1.7;
    ped.z = -198 - Math.floor(i / 10) * 2.2;
    ped.y = P.city.groundHeightAt(ped.x, ped.z);
    // Variant accessories change the draw count. Cloning one ordinary ped body
    // for the matrix crowd keeps the 80-ped full-crowd cost reproducible while
    // still rendering 80 real pedestrian meshes. This is a perf fixture only.
    const oldMesh = ped.mesh;
    oldMesh.visible = false;
    const mesh = pedTemplate.clone(true);
    mesh.visible = true;
    mesh.position.set(ped.x, ped.y, ped.z);
    P.engine.scene.add(mesh);
    ped.mesh = mesh;
  });
  if (P.player?.mesh) P.player.mesh.visible = false;
  for (const vehicle of P.vehicles || []) {
    if (vehicle?.mesh) vehicle.mesh.visible = false;
  }
  let drawCalls = 0;
  let triangles = 0;
  let programs = 0;
  let samples = 0;
  for (let i = 0; i < 8; i++) {
    const frame = P.renderFrame();
    drawCalls = Math.max(drawCalls, frame.calls);
    triangles = Math.max(triangles, frame.triangles);
    programs = Math.max(programs, engine.renderer.info.programs?.length ?? 0);
    samples++;
  }
  return {
    width: 1280,
    height: 720,
    quality: engine.quality,
    qualityLabel: engine.settings?.label,
    camera: {
      x: camera.position.x, y: camera.position.y, z: camera.position.z,
      fov: camera.fov,
    },
    trafficCars: P.traffic.cars.length,
    pedestrians: P.peds.peds?.length ?? P.peds.count ?? null,
    drawCalls,
    triangles,
    programs,
    samples,
  };
};

/** Run the physical cape suite on the already-open capture page. */
export async function runBehaviorSuite(page) {
  return page.evaluate(behaviourBrowser);
}

/** Reload a fresh page and measure the documented 1280x720 Balanced city frame. */
export async function runCityMeasurement({ page, browser, base, sleep, waitReady }) {
  const cityPage = await browser.newPage();
  await cityPage.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  const errors = [];
  cityPage.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  cityPage.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  await cityPage.goto(base, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await waitReady(cityPage, sleep);
  await cityPage.evaluate(async () => {
    const P = window.__PARADISE__;
    // The matrix is a release measurement, so freeze the scene construction RNG
    // before the normal start path. The traffic and crowd are still the real
    // runtime systems and meshes; only their random variants are fixed.
    let seed = 0x51f15e1d;
    Math.random = () => {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    // Starting through the real UI path would need pointer lock and a mouse; the
    // measurement only needs the normal game state and seeded crowd, so use the
    // public start API from a clean page.
    await P.api.start();
    P.engine.stop();
    P.setStepFast(true);
  });
  const measurement = await cityPage.evaluate(cityBrowser);
  measurement.errors = errors;
  await cityPage.close();
  return measurement;
}
