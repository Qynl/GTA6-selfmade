# PARADISE VICE — Master Plan

**An original, 1:1-scale, open-world neon crime sandbox that runs entirely in a browser.**

> **Scope note.** This project is *not* a copy of Grand Theft Auto VI, GTA Online, or any Rockstar
> product, and it does not reproduce their map, characters, brands, mission text, music, UI artwork or
> assets. Those are protected works. Paradise Vice is an independent game built to the same *technical and
> experiential bar*: a dense, 1:1 real-world city; next-gen lighting and atmospherics; weighty driving;
> living traffic and crowds; police escalation; contracts; and a premium HUD — all generated
> procedurally and shipped as static files.

---

## 1. Product definition

| | |
|---|---|
| **Title** | Paradise Vice |
| **Genre** | Third-person open-world action / driving sandbox |
| **Platform** | Desktop web (WebGL 2). Chrome, Edge, Firefox, Safari 17+. |
| **Delivery** | 100% client-side static site (Vite build), deployable to GitHub Pages |
| **Session** | Drop-in free roam + repeatable contracts with persistent cash, rank and garage |
| **Scale** | 1 world unit = 1 metre. 14 × 16 city blocks, ~1.4 km × 1.2 km of street grid, plus beach and ocean |
| **Target** | 60 fps at 1080p on a mid-range discrete GPU; 30–60 fps on integrated graphics via quality presets |

### Design pillars
1. **Believable place.** Real dimensions, real lane widths, real curb heights, real door heights, real
   vehicle footprints. The city should feel inhabitable before it feels fun.
2. **Weight and consequence.** Cars have mass, police escalate, bullets hurt, contracts pay.
3. **Neon-noir identity.** A hot-pink/teal coastal dusk, wet asphalt, art-deco hotels, glass towers,
   palm silhouettes, synthwave radio. Distinct from any existing franchise.
4. **Zero-friction delivery.** No server, no accounts, no downloads, no CORS. Open the URL and play.

---

## 2. Technical architecture

```
index.html                  boot shell, inline critical CSS, start overlay
src/main.js                 orchestrator: boot, mode machine, game loop, API for UI
src/core/
  engine.js                 renderer, camera, quality presets, frame loop, adaptive quality
  materials.js              procedural PBR library: albedo / normal / roughness / facades / neon
  postfx.js                 render → bloom → grade (ACES, CA, grain, vignette, speed, damage) → FXAA
  sky.js                    atmospheric dome, sun/moon, stars, clouds, fog, PMREM IBL, time of day
  input.js                  keyboard/mouse, pointer lock, semantic actions, per-frame edge clearing
  audio.js                  Web Audio engine: engine synth, guns, sirens, ambience, 3-station radio
  events.js / mathx.js      event bus, deterministic RNG, value noise, easing
src/world/
  roads.js                  1:1 road graph, districts, lanes, sidewalk loops, traffic signals
  city.js                   batching, chunk streaming, asphalt, road paint, retail, furniture, ocean
  buildings.js              archetype generators (deco hotels, towers, suburbs, docks, marina)
  props.js                  palms, benches, planters, pools, containers, park furniture
  water.js                  ocean shader (swells, fresnel, sun glints, shore foam, rain)
src/entities/
  player.js                 procedural humanoid rig, walk/run/aim/jump cycles, TPS controller & camera
  vehicleModels.js          7 vehicle types from extruded profiles, real dimensions, lights, plates
  vehiclePhysics.js         torque curve, 6-speed auto, grip/drift, weight transfer, OBB collisions
  traffic.js                lane-following traffic, traffic lights, stealing, pedestrian crowds & panic
src/game/
  state.js                  economy, rank, health/armor, weapons, wanted, settings, localStorage save
  combat.js                 camera-ray hitscan, spread/recoil, tracers, hit routing, melee
  police.js                 star-based response, cruisers, foot officers, arrest, evade, PIT
  missions.js               contracts: Hot Property, Clean Sweep, Night Run; payouts, cooldowns
  effects.js                pooled sparks/dust/tracers, muzzle flashes, explosions, markers
src/ui/
  hud.js                    HUD controller, notifications, subtitles, weapon wheel
  radar.js                  cached city map + rotating minimap + blips
  mapview.js                full map: pan/zoom, waypoints, districts, legend
  phone.js                  in-world phone: contracts, map, radio, settings
  menus.js                  main menu, pause, settings, controls, credits
  ui.css                    HUD/overlay design system
```

### Runtime loop
`engine.tick()` → ordered systems: input read → player/vehicle simulation → combat → police →
contracts → traffic → pedestrians → effects → world streaming/lighting → HUD snapshot → audio →
input edge clear → sky/post-process → render.

### Key contracts
- **Metres everywhere.** Camera near 0.15 m, far 3.2 km. Player capsule 0.36 m radius, 1.78 m tall.
- **Batched world.** Each 2×2-block chunk merges by material, so the entire city renders in a few
  hundred draw calls. Chunks toggle by distance (420 m low → 1.3 km ultra).
- **Instanced repetition.** ~1,500 streetlights, ~1,500 signal bulbs, ~2,500 shopfront panels, ~4,500
  kerbside props and all particles are instanced; four draws for retail, five for furniture.
- **Pooled dynamic lights.** Only the 6–18 nearest point lights are enabled at once; the rest of the
  city is carried by emissive materials, bloom and baked light pools.
- **No per-frame allocation** in the hot path: combat uses module-scope vectors; AI reuses state.
- **Quality presets** scale pixel ratio, shadows, bloom, traffic/ped density, chunk distance and lights.
  Adaptive quality steps down once if sustained FPS < 34.

---

## 3. World design

### 3.1 Scale references
| Element | Dimension |
|---|---|
| Travel lane | 3.5 m |
| Roadway | 18 m (2 lanes each way + kerb buffer) |
| Sidewalk | 4.5 m (0.15 m curb) |
| City block | 84 m × 58 m |
| Grid pitch | 102 m × 76 m |
| Floor height | 3.3–4.2 m |
| Doorway | 2.1 m × 1.0 m |
| Sedan | 4.70 × 1.85 × 1.45 m |
| Supercar | 4.60 × 2.00 × 1.16 m |

### 3.2 Districts
- **Oceanfront** — art-deco hotels, neon roof signs, awnings, promenade, palms, beach, lifeguard huts,
  umbrellas, seawall and a 6 km ocean plane.
- **Downtown** — 32–82 m glass towers, podiums, setbacks, rooftop mechanical, LED crowns, helipads.
- **Paradise Center / Northshore** — 4–18 floor apartments, corner shops, balconies, water tanks.
- **Palmetto Heights** — bungalows, lawns, driveways, fences, pools, quiet palms.
- **Docks** — warehouses, loading docks, containers, cranes, chain-link.
- **Marina & Botanic Park** — chandlery sheds, docks, bandstand, fountain, lawns.

### 3.3 Content density per block
- 1–4 buildings, 4.5 m setback, 6–90 m tall, facade sheets tiled to real floor heights.
- Ground-floor retail: shop glazing, awnings, neon trim and signs.
- Kerbside furniture: meters, bins, benches, hydrants, signposts.
- Street furniture per road: lights, signals, lane paint, crosswalks, stop lines.
- Palms, planters, hedges, AC units, dumpsters, patio sets, containers, crates.

### 3.4 Road network
A directed lane graph (two lanes per direction, right-hand traffic) with weighted turn choices at every
intersection. Lane speed limits ~40–48 km/h. Traffic lights cycle on a 26 s phase with amber and
all-red. Sidewalk loops give pedestrians a perimeter to wander; crosswalks are painted at every
approach.

---

## 4. Graphics pipeline

1. **Sky** — custom dome shader: altitude gradient, sun disc + Mie-like halo, moon, twinkling star
   layers, two-octave wind-driven clouds, horizon haze, neon light pollution at night.
2. **Lighting** — directional sun/moon with a 190 m shadow camera that follows the player; hemisphere and
   ambient fill; PMREM environment baked from the sky every ~7.5 s for PBR reflections; pooled point
   lights for street lamps and neon.
3. **Materials** — every texture generated at boot: asphalt aggregate + cracks, pavers with joints,
   stucco, brick courses, brushed metal, sand ripples, roof seams, tiles, grass, plus five facade
   families with matching emissive window maps and tinted night response. Car paint is physical
   clearcoat; chrome, glass and rubber use tuned metalness/roughness.
4. **Post** — HDR render → UnrealBloom → ACES tone shaping, teal/orange split tone, chromatic aberration,
   radial speed smear, vignette, film grain, damage pulse → FXAA (ultra). Exposure lifts slightly at
   night.
5. **Effects** — pooled sparks, dust, tracers, muzzle light, explosions, tyre smoke; additive mission
   markers and streetlight light pools.
6. **Water** — analytic multi-swell normals, fresnel, sun glints, shore foam, rain roughening, distance
   haze.

---

## 5. Vehicles and handling

Seven original vehicles (sedan, coupe, supercar, SUV, van, police cruiser, taxi) built from extruded
profiles with separate greenhouses, wheels, lights, plates and trim.

Handling model: torque curve, six-speed automatic with hysteresis and shift dip, aero + rolling drag,
speed-sensitive steering lock (34° → 7°), lateral grip with slip build-up, handbrake that breaks rear
grip and kicks the tail, weight transfer for roll/pitch, suspension bob, curb bump sampling, swept OBB
collision with a spatial hash, restitution and impact damage, smoke below 35 % health, rear-wheel
visual spin, steering wheels, brake/reverse lamps, engine RPM/gear outputs for audio.

---

## 6. Gameplay systems

- **On foot** — walk/jog/sprint/crouch, jump, camera-relative movement, aiming stance, weapon recoil,
  vehicle entry/exit with door-side validation, curb steps, wall sliding.
- **Traffic** — IDM-lite car following, red-light obedience, braking for the player, off-screen spawning,
  recycling, kinematic cruising that can be hijacked into full physics at any moment.
- **Pedestrians** — sidewalk wandering, corner pauses, phone idles, head tracking, panic on gunfire,
  car-strike reactions, death fall and respawn.
- **Combat** — camera-ray hitscan with a real spread cone, pellet shotguns, headshots, RPM cadence,
  recoil, reload, dry fire, melee, hitmarkers, tracers, impacts, shell casings, public gunfire heat.
- **Police** — wanted stars drive cruiser count, foot officers at 3+, aggressive PIT at 5, line-of-sight
  evade window, de-escalation, arrest at low heat, fines and hospital respawn.
- **Contracts** — Hot Property (steal + deliver), Clean Sweep (clear armed hostiles + leave),
  Night Run (five checkpoints against the clock). Rank gates, cooldowns, cash + XP, HUD waypoints.
- **Economy / progression** — cash, bank, XP, 20 ranks, weapon unlocks at rank 3 and 6, persistent save
  in `localStorage`, statistics.
- **HUD** — rotating radar cached from the road graph, wanted stars, vitals, cash/bank, rank/XP, weapon
  and ammo, mission banner with timer and distance, contextual prompts, radio caption, speedometer and
  gear, hitmarkers, damage vignette, subtitles, toasts.
- **Phone / map / wheel / menus** — contracts board, pan-and-zoom city map with waypoints, radio station
  picker, settings, main menu, pause, controls, credits.

---

## 7. Audio

All synthesized with Web Audio; no samples.
- Layered engine synth per vehicle class, RPM and load driven, gear dips, backfire.
- Two-tone siren with proximity and stereo pan.
- Punchy per-weapon gunshots, impacts, footsteps by surface, reload/dry-fire, UI clicks.
- City ambience bed, ocean, rain and thunder.
- Three original radio stations (synthwave / lo-fi / dark wave), two sequenced tracks each, with a
  look-ahead scheduler, chord progressions, bass, arpeggios, pads and drums.
- Compressor/limiter master chain, ducking, separate master/SFX/music buses, 40-voice cap.

---

## 8. Performance budget

| Item | Budget |
|---|---|
| Visible triangles | ≤ 1.2 M at high (city is ~1.05 M total) |
| Draw calls | ~400–900 depending on view |
| Shadow casters | only within 190 m of the player |
| Dynamic point lights | 6 / 10 / 14 / 18 by preset |
| Traffic / pedestrians | 26/24 → 76/84 by preset |
| Textures | all generated at boot; ~30 MB GPU |
| Memory | ~250–400 MB JS heap incl. merged geometry |

Optimisations: chunked material batching, instancing, texture sharing, pooled lights/particles,
distance gating, adaptive quality, no shadow casting on facade-only batches, bloom disabled on low.

---

## 9. Build & deployment

```bash
npm ci
npm run dev      # http://localhost:3000
npm run build    # static bundle in dist/
npm run preview  # serve dist/
```

GitHub Pages:
1. Push the repository to GitHub.
2. **Settings → Pages → Source: GitHub Actions**.
3. The included workflow (`.github/workflows/deploy.yml`) builds and publishes on every push to `main`.
4. `vite.config.js` uses `base: './'`, so the game works at `https://user.github.io/<repo>/` with no
   path rewrites.

No environment variables, no backend, no storage service, no paid API.

---

## 10. Verification plan

- `npm run build` must pass.
- Headless Chromium smoke test (`tools/smoke.mjs`): boot, menu → play, walk, shoot, map, phone, wheel,
  contract acceptance, vehicle theft and driving, police response, 10 s stability soak, console must be
  error-free.
- Deterministic geometry/NAN checks for the city generator.
- Manual visual pass on menu, HUD, map, phone, dusk, night and driving.
- Audits: three independent review passes (spec, correctness, quality) with fixes between them.

**Known limitations:** browser security prevents pointer lock in some embedded previews; software
WebGL (SwiftShader) cannot be used to judge frame rate; the world is a stylised original city rather
than a photogrammetric replica; interiors are limited to street-level retail; no multiplayer backend.

---

## 11. Roadmap after v1

1. Enterable interiors (hotel lobby, garage, club) with door transitions.
2. Heists: multi-stage contracts with stealth, alarms and getaway routing.
3. Vehicle customisation and a garage UI; property ownership.
4. Weather front system with puddles, spray and aquaplaning.
5. Bikes, boats and a helicopter with a simple flight model.
6. Replay/photo mode, cinematic camera, shareable screenshots.
7. Optional peer-to-peer co-op via WebRTC (still serverless), or a user-supplied relay.
8. Accessibility: remapping, colour-blind palettes, reduced motion, subtitles for radio.
