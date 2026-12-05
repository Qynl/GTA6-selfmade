# PARADISE VICE — Build Contract

Read this before writing a single line. **PARADISE VICE is an original game.** Do not use Grand Theft Auto
names, logos, map layouts, mission text, UI artwork, radio content, or any Rockstar asset. Invent
everything. The target is the *density, feel and polish* of a modern AAA open-world crime sandbox,
not a copy of one.

## Stack & constraints (non-negotiable)

- Vite + **Three.js r170**, vanilla ES modules. No TypeScript, no frameworks, no extra npm packages.
- **Zero network assets.** No CDNs, no external fonts, no image/video/audio downloads. All textures are
  procedural (see `src/core/materials.js`), all audio is synthesized with Web Audio, all UI is DOM/CSS/SVG
  and canvas.
- All runtime paths relative. The build must work from `https://user.github.io/repo/`.
- Target 60 fps at 1080p on a mid-range laptop GPU. Merge geometry, instance repeated props, no
  per-frame allocations in hot loops, cap dynamic lights.
- Every module must be import-safe: no top-level side effects that touch `window`, WebGL, AudioContext
  or the DOM at import time. Everything is created by an explicit factory/init call.

## Who owns what

**Do not edit files outside your assignment.** The lead owns the rest and will integrate.

| Owner | Files |
|---|---|
| Buildings agent | `src/world/buildings.js`, `src/world/props.js` |
| Shader agent | `src/core/sky.js`, `src/core/postfx.js`, `src/world/water.js` |
| UI agent | `src/ui/hud.js`, `src/ui/radar.js`, `src/ui/mapview.js`, `src/ui/phone.js`, `src/ui/menus.js`, `src/ui/ui.css` |
| Audio agent | `src/core/audio.js` |
| Vehicle agent | `src/entities/vehicleModels.js`, `src/entities/vehiclePhysics.js` |
| AI agent | `src/entities/traffic.js` |
| Lead | everything else (`main.js`, engine, input, materials, roads, city, player, police, missions, combat) |

Read these before coding: `src/core/materials.js`, `src/world/roads.js`, `src/game/state.js`,
`src/core/events.js`, `src/core/mathx.js`, `src/core/engine.js`, `src/core/input.js`.

## Shared conventions

- Units: **metres**, Y up, +X east, +Z south. 1 unit = 1 m at 1:1 scale.
- Roads are 18 m wide, lanes 3.5 m, sidewalk 4.5 m, curb 0.15 m.
- Color space: the renderer outputs sRGB with ACES tone mapping. Canvas textures that are albedo need
  `THREE.SRGBColorSpace`; data maps (normal/roughness) stay `NoColorSpace`.
- Materials: use the shared library `M` from `src/core/materials.js` (`initMaterials(renderer)` is called
  once by the lead before any builder runs). Add new materials inside your own module and cache them.
- Geometry batching: builders return **world-space geometry lists**, not meshes:
  `{ geometry: THREE.BufferGeometry, materialKey: string }`. The lead merges by material key.
  Use `geometry.applyMatrix4()` for placement. Never return a `Group` for building/prop geometry.
- Events: use `bus`/`EV` from `src/core/events.js`. Never import `main.js`.
- Never `console.log` in a render loop. Warnings only for real problems.
- All user-visible copy must be original and in English.
- Guard against empty/edge inputs; a builder must never throw on an odd block (return empty arrays).

## 1. Buildings agent

```js
// src/world/buildings.js
export function buildBlockBuildings(block) -> {
  geometries: Array<{ geometry, materialKey }>,
  colliders:  Array<{ x, z, hw, hd, rot, y0, y1 }>,   // OBB footprint, metres, rot = Y radians
  lights:     Array<{ x, y, z, color, intensity, distance, kind? }>, // real point lights, max ~2/block
  signs:      Array<{ text, color, x, y, z, rotY, width, height }>,  // emissive text, merged by lead
  interiors:  Array<{ id, x, z, rot, kind }>          // enterable doorway anchors (optional, max 1/block)
}

// src/world/props.js
export function buildBlockProps(block) -> {
  geometries: Array<{ geometry, materialKey }>,
  colliders:  Array<{ x, z, hw, hd, rot, y0, y1 }>,
  lights:     Array<{ x, y, z, color, intensity, distance }>
}
```

`block` is:

```js
{
  i, j, district,           // district: 'beach'|'downtown'|'suburb'|'industrial'|'uptown'|'midtown'|'park'|'marina'
  rect: { x0, z0, x1, z1, cx, cz },
  rng,                      // seeded () => [0,1) with .range/.pick/.chance
  lod                       // 'near' | 'far'  (near = full detail; far = massing only, still in the same list)
}
```

Rules:
- Leave a **building setback**: the buildable area is `rect` inset by 4.5 m on every side (sidewalk),
  so buildings sit on the back of the pavement. Downtown towers may use the full inset; suburbs need lawns.
- Real proportions: floor height 3.4–4.2 m, doorway 2.1 m tall × 1.0 m wide, tower cores 30–90 m,
  hotels 4–8 floors, houses 1–2 floors, warehouses 8–14 m clear height.
- Material keys (map these to `M.*`): `'concrete'`, `'plaster'`, `'brick'`, `'stucco'`, `'metal'`,
  `'metalDark'`, `'roof'`, `'tile'`, `'wood'`, `'glass'`, `'glassDark'`, `'hedge'`, `'grass'`,
  `'neonPink'`, `'neonCyan'`, `'neonPurple'`, `'neonGold'`, `'bulb'`, `'rubber'`, `'paintWhite'`.
  Facades: `'facade:glass:0..2'`, `'facade:deco:0..2'`, `'facade:brick:0..2'`,
  `'facade:industrial:0..2'`, `'facade:apartment:0..2'`.
- **Facade UVs**: for a wall of width `w` and height `h`, UVs must be `u ∈ [0, w / FACADE_TILE[style][0]]`,
  `v ∈ [0, h / FACADE_TILE[style][1]]` (`FACADE_TILE` is exported from materials.js). This keeps window
  scale real and lets every building share one material per style.
- Do not create `THREE.Mesh` objects, lights, or textures in the builder. Return data.
- Emissive signs are separate `signs` entries with short original names (e.g. `HOTEL SOLARA`, `NEON TIDE`).
  The lead builds the material, so keep text ≤ 22 characters.
- Colliders are axis-aligned boxes unless a building is genuinely rotated (then set `rot`). `hw`/`hd` are
  half-extents. `y0=0`. Include podium/terrace steps as separate colliders. Vehicles collide with these.
- Vertex budget per block: near ≤ 9,000 triangles, far ≤ 1,200. Use boxes, extrusions and simple
  cylinders only; no subdivided surfaces.
- Style guidance by district:
  - `beach`: pastel art-deco hotels, 4–8 floors, rounded corner turrets, neon accents, awnings, roof
    signage, palm planters. Facade style `deco`.
  - `downtown`: 25–85 m glass towers, podiums, setbacks, rooftop mechanical boxes, helipads, LED bands.
  - `midtown`: 6–18 floor apartments/offices, mixed `apartment`/`brick`/`glass`.
  - `uptown`: 4–10 floor apartments, balconies, corner shops with neon signs.
  - `suburb`: 1–2 floor bungalows with pitched roofs, driveways, fences, pools, palms.
  - `industrial`: warehouses, loading docks, containers, cranes (props), chain-link fences.
  - `park`: no buildings; props agent builds palms, paths, benches, a bandshell.
  - `marina`: low chandlery buildings, dockside sheds.
- Props agent: street furniture that is *inside blocks* (palms, hedges, fences, benches, planters, AC
  units, dumpsters, parking meters, bollards, pool water, patio umbrellas, containers, crates).
  Street lights, traffic lights, road markings and beach boardwalks are the lead's job — do not add them.
- Use `uvScale`/`boxUV` from materials.js where tiling matters; never ship geometry without UVs.

## 2. Shader agent

```js
// src/core/sky.js
export function createSky(scene, renderer, { quality }) -> {
  update(dt, camera, elapsed),      // drive sun/moon, fog, scene.environment
  setQuality(settings),             // engine QUALITY preset object
  setTimeOfDay(hours),              // 0..24, instant
  getTimeOfDay(),                   // hours
  timeScale,                        // mutable: in-game hours per real second
  sunLight,                         // THREE.DirectionalLight (shadow caster)
  nightFactor,                      // 0 day .. 1 night, refreshed every update
  rain,                             // 0..1 mutable wetness/rain amount
  envMap,                           // PMREM texture or null
  dispose()
}

// src/core/postfx.js
export function createPostFX(renderer, scene, camera, { quality, bloom }) -> {
  composer,                        // THREE.EffectComposer
  render(dt, elapsed),
  setSize(w, h),
  setQuality(settings),
  setWetness(v),                   // 0..1
  setDamage(v),                    // 0..1 red edge pulse
  setSpeed(v),                     // 0..1 speed blur/CA amount
  setNight(v)
}

// src/world/water.js
export function createWater({ size, segments, sunDir }) -> {
  mesh,                            // add to scene yourself in main? No: createWater returns mesh, lead adds it
  update(dt, camera, { sunDir, sunColor, night }),
  setQuality(settings),
  dispose()
}
```

Requirements:
- Sky: custom shader dome (atmospheric gradient, sun disc + glow, night sky with stars, moon), fog color
  matched to the horizon, `scene.environment` from a small PMREM of the sky refreshed only when the
  time-of-day changes by >0.25 h or every ~8 s, sun/moon directional light with a shadow camera that
  follows the player (the lead calls `sky.sunLight.target.position.copy(playerPos)`; keep the shadow
  camera ~70–120 m around the target), hemisphere/ambient fill, night factor.
- Time of day: start at 17.6 (golden hour). A full day is ~24 real minutes by default (`timeScale`).
- Post FX chain: RenderPass → UnrealBloomPass (tuned, no full-screen white blowout) → one custom
  ShaderPass that does tone shaping, subtle chromatic aberration, vignette, film grain, and damage/speed
  uniforms. Optional FXAA/SMAA. No SSAO and no SSR (too slow for the target).
- Water: large plane east of the city, animated normal waves (2 scrolling noise octaves in the shader),
  fresnel, sun specular, depth-ish color gradient, foam near shore using distance. Vertex ripple ok.
  Must not use textures from disk.
- Keep shaders GLSL3-compatible via Three's ShaderMaterial; no `#include` of non-existent chunks.
- All uniforms must be updated; no NaNs when `night` is 0.
- Budget: post FX ≤ 3 passes at high, ≤ 2 at low; bloom disabled at low.
- Expose anything the lead needs; never import `engine.js` (circular import).

## 3. UI agent

```js
// src/ui/hud.js
export function createUI(api) -> {
  update(dt, ctx),        // ctx documented below; called every frame
  setMode(mode),          // 'loading'|'menu'|'playing'|'paused'|'map'|'phone'|'wheel'|'dead'|'complete'
  radar,                  // sub-object from radar.js with update(ctx)
  notify({title, text, icon, tone}),
  bigMessage({title, subtitle, tone, duration}),
  subtitle(text, duration),
  help(text|null),
  hitmarker(kind),        // 'hit' | 'kill' | 'head'
  damageFlash(amount),
  toast(text)
  destroy()
}
```

`ctx` (built by the lead every frame, all fields guaranteed):

```js
{
  player: { x, z, heading, speed, onFoot, vehicle: null|{ name, speedKph, gear, rpm, health, type } },
  camera: { heading, fov },
  wanted: 0..5,
  money: { cash, bank },
  rank: { level, xp, xpCurrent, xpNeeded },
  vitals: { health, maxHealth, armor, maxArmor },
  weapon: { name, mag, reserve, icon },
  mission: null | { title, objective, timer, distance, status },
  waypoint: null | { x, z },
  blips: [{ x, z, kind: 'mission'|'police'|'vehicle'|'player'|'waypoint'|'shop', label? }],
  clock: { hours, minutes },         // in-game time
  district: 'Oceanfront',
  notifications: [],
  stats: { fps, drawCalls },
  station: { name, track },
  prompt: null | { key, text },
}
```

`api` (implemented by the lead — call, never assume extra methods):

```js
{
  start(), resume(), pause(), openMap(v), openPhone(v), openWheel(v), respawn(),
  setWaypoint(x, z), clearWaypoint(), acceptMission(id), abandonMission(),
  setRadioStation(i), nextStation(), setSetting(key, value), resetSave(), respawnAtHospital(),
  buy(itemId), closeOverlay()
}
```

Requirements:
- Look: modern AAA game HUD, not a web dashboard. Bottom-left circular radar (~168 px) with rotating
  map, north tick, blips, health/armor arcs beneath; top-right money + rank; top-centre wanted stars;
  bottom-centre mission objective and subtitles; weapon widget bottom-right with a clean line-art icon;
  contextual prompt centre-bottom. Thin type, letterspaced caps, glass panels, subtle neon accents
  (pink `#ff2e88`, cyan `#40e2ff`). Use CSS custom properties from `src/style.css`.
- Radar: render a **cached 1024² canvas of the whole city once** (roads as bright lines, blocks dark,
  beach sand, ocean deep blue, park green), then each frame draw a rotated/translated crop. Draw a
  view cone, blips clamped to the rim, and a smooth heading. North-up when on foot, rotate-with-camera
  when driving (like the genre standard), toggled by `state.settings`.
- Full map: pan/zoom with drag + wheel, district labels, blips, click to set a waypoint, ESC to close.
  Must run smoothly at 60 fps; cache the static map, only redraw blips/waypoint.
- Phone: an in-world smartphone UI with tabs (CONTRACTS / MAP / RADIO / CONTACTS / SETTINGS), readable
  at 900 px height, original copy. Contracts list is filled from `api.getContracts?.()` if present,
  otherwise from `ctx.contracts`.
- Weapon wheel: radial 3-slot selection, mouse-angle driven; clicking or releasing chooses. Call
  `api.selectWeapon(id)` if present.
- Menus: main menu over the live rendered city (the canvas keeps rendering behind), original logotype
  "PARADISE VICE" in the same display styling as the boot screen, with PLAY / CONTINUE / SETTINGS /
  CONTROLS / CREDITS. Pause menu with resume, map, settings, quit to menu. Settings: quality, FOV,
  sensitivity, volumes, camera shake, subtitles, show FPS — wired through `api.setSetting`.
- All overlays must handle `Escape` and clicking outside to close, and must never trap the player's
  pointer lock (call `api.closeOverlay()`).
- Mobile/touch: the game is desktop-first; show a clear "desktop + keyboard/mouse recommended" note on
  touch devices, but keep the HUD readable.
- Performance: never rebuild large DOM trees per frame. Update text only when values change. Cache
  canvas gradients. No CSS filters over the full screen that force expensive compositing every frame.
- Accessibility: honor `prefers-reduced-motion` for non-essential animation, keep HUD contrast high,
  never rely on color alone for the wanted level.
- Import `../style.css`? No — it's already loaded by main.js. Create `src/ui/ui.css` and import it from
  `hud.js` with `import './ui.css'` (Vite handles CSS imports).

## 4. Audio agent

```js
// src/core/audio.js
export const audio = {
  init(),                       // create AudioContext + buses; safe if called twice
  resume(), suspend(),
  update(dt, ctx),              // ctx: { inVehicle, speed, rpm, gear, throttle, surface, position, cameraPos, wanted, night, paused }
  play(name, opts),             // one-shot SFX by name (see list)
  loop(name, on, opts),         // toggle a named loop
  engine(on, type),             // enable/disable the vehicle engine synth
  siren(on, proximity01),
  setListener(camera),          // positional audio for the chase camera
  setVolumes({ master, sfx, music }),
  setRadio(on),
  nextStation(),
  setStation(i),
  stationName(),
  trackName(),
  uiClick(), uiHover(), uiBack(),
  dispose()
}
```

Required SFX names (all synthesized, no samples): `gunshot_pistol`, `gunshot_smg`, `gunshot_shotgun`,
`reload`, `dryfire`, `hit_flesh`, `hit_metal`, `hit_glass`, `footstep_concrete`, `footstep_sand`,
`footstep_grass`, `jump`, `land`, `car_door_open`, `car_door_close`, `engine_start`, `engine_stop`,
`horn`, `tire_screech`, `crash_light`, `crash_heavy`, `siren_wail`, `police_radio`, `cash`, `xp`,
`mission_pass`, `mission_fail`, `phone_ring`, `phone_answer`, `ui_click`, `ui_back`, `ui_hover`,
`whoosh`, `thunder`, `rain_loop`, `city_ambience`, `ocean_ambience`, `pickup`, `wanted_up`.

- Vehicle engine: layered oscillators + noise through a lowpass, RPM-driven; gear-change dip; load-based
  timbre; different character per vehicle type (sedan/sports/super/suv/police).
- Sirens: two-tone European/American-style wail with doppler-ish panning by proximity.
- Radio: 3 original synthesized stations (synthwave, lo-fi, dark wave) each with 2 procedurally
  sequenced tracks: chord progression, bass, arp, pad, drums via Web Audio scheduling. Must sound
  musical, not random bleeps; use a scheduler with a lookahead so timing does not drift.
- City ambience bed: distant traffic + wind + faint crowd, quiet under everything.
- Master chain: compressor/limiter, duck music under SFX slightly, fade in/out on mode changes.
- Never create more than ~40 simultaneous voices; pool and disconnect nodes.
- No autoplay: `init()` must be called from the first user gesture (the lead does this).

## 5. Vehicle agent

```js
// src/entities/vehicleModels.js
export const VEHICLE_SPECS = {
  sedan:  { name, length, width, height, wheelbase, track, wheelRadius, mass, topSpeed, accel, grip, color },
  coupe, super, suv, van, police, taxi, bike?  // bike optional
};
export function buildVehicleMesh(type, colorHex) -> {
  group,                 // THREE.Group, origin at ground contact, +Z forward
  wheels: [{ mesh, front, radius }],   // 4 (or 2) wheel meshes, steerable front
  body,                  // mesh for damage flash
  headlights, taillights, brakeLights, sirenLights,
  dimensions: { length, width, height, wheelbase, track },
  dispose()
}
```

```js
// src/entities/vehiclePhysics.js
export class Vehicle {
  constructor({ type, x, z, heading, color, world, isPlayer })
  // world: { colliders: Array<{x,z,hw,hd,rot,y0,y1}>, groundHeightAt(x,z), bounds }
  mesh                    // THREE.Group
  position                // THREE.Vector3
  heading, speed          // m/s (signed)
  velocity                // THREE.Vector3 (world)
  health, maxHealth, destroyed
  input                   // { throttle -1..1, brake 0..1, steer -1..1, handbrake bool }
  update(dt)
  setPose(x, z, heading)
  applyDamage(amount) -> { destroyed, impact }
  getSpeedKph()
  dispose()
}
```

Physics requirements:
- Raycast-style 4-wheel suspension is overkill; use a readable arcade-sim hybrid that feels weighty:
  longitudinal engine force with a torque curve, 6-speed automatic gearbox with shift hysteresis,
  rolling + aero drag, brake force, speed-sensitive steering (max ~34° at low speed → ~7° at 200 km/h),
  lateral grip with slip-angle-ish clamp, handbrake reducing rear grip for drifts, weight transfer for
  body roll/pitch visuals, suspension bob.
- Never tunnel through buildings: resolve OBB collisions each step by closest-point push-out, reflect
  velocity along the normal with restitution ~0.15 and apply damage proportional to impact speed.
- Ground is flat at y=0 with 0.15 m curbs; sample `world.groundHeightAt(x,z)` for sidewalks so cars ride
  up curbs with a small bump. Do not fall through the world; clamp inside bounds.
- Wheels must spin by distance/radius, front wheels steer visually, brake lights and reverse lights work.
- Everything frame-rate independent, integrated with a fixed timestep accumulator (max 4 substeps).
- Polish: exhaust backfire on downshift for sports cars, engine RPM output for audio, body damage
  (darkened/scratch tint) and smoke when health < 35 %.
- No per-frame `new` in `update()` if avoidable (reuse vectors).

## 6. AI agent

```js
// src/entities/traffic.js
export class TrafficSystem {
  constructor({ scene, graph, city, world, player, maxCars = 48 })
  update(dt)                    // drive, recycle, collisions with player
  setDensity(n)
  spawnAround(x, z, count)
  cars                          // array of { vehicle, lane, ... }
  clear()
}
export class PedSystem {
  constructor({ scene, graph, city, player, maxPeds = 56 })
  update(dt)
  setDensity(n)
  spawnAround(x, z, count)
  peds
  clear()
  // Peds expose { mesh, position, alive, health, flee(), panic(), hit(damage, dir) }
}
```

Requirements:
- Traffic: cars follow lane centre lines through the graph with simple car-following (IDM-lite), obey
  red lights when approaching an intersection (`graph.signal(nodeId,'x'|'z',time)`), brake for the
  player and for stopped cars, never spawn on screen, recycle beyond ~260 m, and never drive through
  buildings. Cars use `Vehicle` from the vehicle agent in kinematic mode: build the mesh, place it on the
  lane and drive by steering toward the next waypoint (do **not** call full player physics). Expose
  `vehicles` so the player can steal one (`car.vehicle` is a real `Vehicle` instance with physics enabled
  when stolen — coordinate through `car.claim()` semantics you document).
- Peds: low-poly but well-proportioned humanoid (built from primitives, same construction as the player
  so they read as the same art style), walk sidewalk loops, pause at corners, occasional idle phone
  behavior, flee from gunshots/explosions/vehicles (sprint away, arms up), ragdoll-ish fall on death
  (rotate + sink, fade out, respawn elsewhere). Density by district (busy beach/downtown, quiet suburbs).
- Do not spawn inside buildings: use `graph.sidewalkLoops` and `city.isWalkable(x,z)` (lead provides).
- Budget: ≤ 48 cars, ≤ 56 peds, no shadow casting for peds/cars beyond 45 m, reuse shared geometries and
  materials, instance nothing manually per frame except matrices.
- Police cars are NOT part of this system; the lead's police module spawns them.
- Guard the whole update: if `vehicle` or `lane` is missing, recover gracefully.
- Export a small `createPedMesh(variant)` helper too; the lead reuses it for mission targets.

## Definition of done

- `npm run build` succeeds (the lead runs it; you can run it too).
- No imports of non-existent modules, no `fetch`, no hard-coded absolute paths, no CDN URLs.
- Your modules can be imported without errors in Node (no top-level DOM access).
- Public exports match this contract exactly. If you must deviate, document it at the top of the file.
- Report at most 150 words: what you built, exported API, deviations, known gaps. No essays.
