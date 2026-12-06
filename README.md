# PARADISE VICE

**An original open-world tropical crime sandbox running in the browser.**

Drive the Oceanfront strip under a tropical late-afternoon sun, swim out past the shore break, dive under a swell,
carjack a car mid-drive, take a contract from your phone, outrun a five-star police response. The city, people,
vehicles and radio are generated at runtime from two bundled photographic ground maps and procedural geometry.
Four original illustrated poster panels carry the loading screen, bundled locally like the rest of the game.
There is no server, no account and no runtime network request.

![Paradise Vice at golden hour](docs/rebrand-menu.png)

![Paradise Vice loading screen](docs/loading-screen.png)

> Paradise Vice is an independent original work. It is not affiliated with, endorsed by, or derived from
> Grand Theft Auto, Rockstar Games or any existing game, city or brand. All names, brands, characters,
> map layouts and music are invented for this project.

---

## Play

**Requirements:** a desktop browser with WebGL 2 and hardware acceleration (Chrome, Edge, Firefox,
Safari 17+). Keyboard and mouse.

```bash
npm ci
npm run dev
```

Open <http://localhost:3000>, click **Play**, and allow pointer lock.

### Controls

| Input | Action |
|---|---|
| `W A S D` | Move / drive |
| `Shift` | Sprint |
| `Space` | Jump / handbrake / dive while swimming |
| `C` | Crouch |
| `F` | Enter / exit vehicle, or carjack a moving car |
| `Mouse` | Look / steer camera |
| `LMB` | Fire |
| `RMB` | Aim |
| `R` | Reload |
| `1` / `2` / `3` | Pistol / SMG-shotgun / unarmed |
| `Q` | Weapon wheel |
| `P` | Phone (contracts, map, radio, settings) |
| `M` | City map — click to set a waypoint |
| `Esc` | Pause |
| `N` | Next radio station |
| `B` | Look back |
| `H` | Horn |
| `E` | Context action — pick up / throw the beach ball, grab a cold drink, sit, dance, stand |
| `V` | Photo mode — drag to orbit, scroll to zoom, V to exit |

Your cash, rank, weapons and position are saved automatically in `localStorage`.

---

## What's in the box

- **A real 1:1 city** — 17 × 20 blocks (2.7 km² of streets and coastline), 3.5 m lanes, 18 m roads,
  4.5 m sidewalks, 0.15 m curbs, art-deco oceanfront, 82 m glass towers, suburbs, docks, marina and a
  6 km ocean. Districts scale with the grid instead of stretching a fixed six-block template.
- **A second landmass you can walk and drive onto** — Cape Halcyon rises to 72 m north of the city,
  with a grade-limited coastal road climbing through cut terraces to villas, a lookout and a
  lighthouse. A causeway bridge crosses to Isla Verano, a 32 m island with its own beach and hill road.
  Rendering, player grounding, vehicle pitch/roll, pedestrian placement, police/contracts, radar and
  save respawn all read the same analytic height field. The climb is in the same lane graph as the
  city: every city and cape station is built by the shared `lane.js` factory. The build-only planner
  in `capePath.js` owns the raw control points, Catmull sampling and grade limiting; `capeRoad.js`
  is the runtime descriptor and small assembler; `capeContract.js` exports the one finalized paths
  object consumed by the lane graph, renderer and radar; `capeTerrain.js` owns the height field.
  `graph.verifyCapeContract(city)` runs during boot and refuses to start if the descriptor identity
  or any walk-pad corner is wrong, and the static release check validates the recorded runtime
  direction, walk and seeded-pedestrian evidence. 356 short cape stations follow the coast-road
  centreline both ways, cars keep right-hand offsets and sample the road surface for height, and a
  slow turnaround closes the loop at each dead end. The lookout, shoulder and villa pads have their
  own walk loops; the tiny pocket at (756, −988) is deliberate open-switchback cape content, not a
  capture-only exception. Eight residents seed on the first approach, ambient walkers join them,
  and the crowd refills when the player returns after the 175 m pedestrian cull. A held-throttle
  lane assist gives the player a drivable, friction-braked climb without a scripted car or camera;
  steering remains available at any time. The 17 × 20 grid is untouched; pre-cape saves respawn on
  the Oceanfront instead of a now-invalid north-grid point.
- **An illustrated loading screen** — four original generated poster panels in a slow crossfade, with a real
  progress readout, rotating tips and an original wordmark. The art ships in `public/loading/`.
- **A coastline you can enter** — surveyed beach profile, layered turquoise-to-navy water with shoaling
  swell and moving surf, wet sand, lava rock, dune grass, palms, a pier with a turning Ferris wheel,
  boats, gulls and a hazy volcanic horizon. Wade in, swim with a breath meter, dive under the surface,
  and climb back onto the sand; drive a car into the surf and it stalls.
- **Ground materials from photographs** — a bundled coral-sand albedo (ripples, shell fragments) and
  sun-bleached asphalt (aggregate, patches, cracks) sit over procedural normal and roughness maps.
  Every other material is generated in code. Both maps fail back to the procedural albedo if missing.
- **Cinematic lighting** — atmospheric sky with sun, moon, stars and clouds; player-following shadows;
  image-based reflections; bloom; ACES grading; grain, vignette and damage effects; streetlight pools.
- **Seven vehicle archetypes** with a weighty arcade-sim model: torque curve, six-speed auto, drift,
  weight transfer, curb bumps and swept collision damage. Traffic now uses the detailed body — wheel
  arch lips, real tyre profiles, chrome rims, mirrors, door seams, transparent glass and a visible cabin.
- **Living streets** — lane-following traffic that obeys lights and can be carjacked while moving: the
  driver bails and runs, bystanders film, and the wanted system reacts. Pedestrians wander, idle, sit,
  talk and dance at the beach party; police escalate from one cruiser to a five-star pursuit.
- **Contracts** — Hot Property, Clean Sweep and Night Run, with rank gates, cooldowns, cash and XP.
- **A physical beach** — a beach ball you can carry and throw (gravity, sand bounce, surf float, hits
  peds and cars), a cooler that pours one cold drink per 25 seconds, and props with real colliders.
- **Photo mode** — freeze the world, orbit and zoom around the player, hide the HUD and compose a shot.
- **A full interface** — rotating radar, wanted stars, vitals, economy, weapon wheel, phone, pan-and-zoom
  map, settings, pause and a main menu over the live city.
- **All-synthesized audio** — engines, sirens, weapons, footsteps, city and ocean beds, plus three
  original radio stations sequenced in real time.

---

## A look at the current build

| | |
|---|---|
| ![Boardwalk and beach](docs/paradise-day.png) | ![Sunlit sedans on Ocean Drive](docs/close-car.png) |
| ![Player portrait](docs/close-player.png) | ![Beach party on the sand](docs/ball-action.png) |

| | |
|---|---|
| ![The coastal road climbing Cape Halcyon](docs/cape-approach.png) | ![The causeway to Isla Verano under a cloud deck](docs/halcyon-causeway.png) |
| ![A seated traffic driver through the car glass](docs/close-driver.png) | ![Cape Halcyon, the causeway and Isla Verano labelled on the elevation map](docs/cape-map.png) |
| ![Live in-vehicle Cape Halcyon frame: pedestrians, moving traffic, speed HUD, radar and cloud deck](docs/cape-traffic.png) | |

---

## Build & deploy to GitHub Pages

```bash
npm ci               # once, on a clean checkout
npm run build        # outputs dist/
npm run preview      # verify the production bundle locally
npm run cape:replay  # build + replay the cape drive + validate docs/cape-traffic.*
```

1. Push this repository to GitHub.
2. Go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, which installs, builds and publishes
   `dist/` to Pages.

The Vite config uses `base: './'`, so all asset URLs are relative and the game works from any
sub-path (`https://<user>.github.io/<repo>/`) without CORS problems. There are no runtime network
requests.

---

## Performance

The graphics settings (pause menu or phone) offer **Performance / Balanced / High / Ultra**:

| Preset | Pixel ratio | Shadows | Bloom | Point lights | Detailed traffic | Pedestrians | View distance |
|---|---|---|---|---|---|---|---|
| Performance | 1.0 | off | off | 4 | 10 | 26 | 420 m |
| Balanced | 1.0 | 1536 | on | 6 | 16 | 80 | 680 m |
| High | 1.25 | 2048 | on | 10 | 20 | 96 | 900 m |
| Ultra | 1.5 | 4096 | on | 12 | 24 | 116 | 1300 m |

Traffic is capped at 24 detailed cars. At Balanced the measured full frame at the Oceanfront spawn,
looking south along the coast, is **286 draw calls / 3.784 M triangles at 1280 × 720** with 16 cars,
80 pedestrians and near-only pedestrian shadow casters, including the shadow pass. These are the
only city performance rows this build reproduces with the fixed camera below; older scene
comparisons are not mixed into the headline. Cape villas, palms and terrace detail cull beyond 650 m at Balanced;
the terrain, climbing roads, causeway and live traffic stay visible. The cloud host has a virtual
adapter with no GPU, so its FPS is not a real-GPU result; draw calls, triangle counts and CPU time
are. See [PERF.md](PERF.md) for the caveat and exact camera recipe. `npm run cape:replay` builds first, then starts a
fresh browser context, uses only real keyboard events to walk to the parked gate sedan and hold
throttle up the cape, writes `docs/cape-traffic.png` and its live JSON proof, then reruns the
16-car wheel/turnaround/follow-gap/carjack/collision suite, the descriptor/walk assertions and the
1280 × 720 Balanced city measurement from that same build, and finishes with `npm run check`.

Pedestrians cull at 95 m. The static city is merged into one mesh per material (39 draws instead of
1049), every shop sign is baked into a single atlas (1 draw instead of 168), and parked cars are
culled past 120 m.

Press **F3** in game for the live overlay, open `?bench` for a 240-frame benchmark, or call
`window.__PARADISE_PERF__.benchmark({ frames: 600, quality: 'medium' })` from the console
(`__MIRAGE_PERF__` remains as a tooling alias).

---

## Project layout

```
index.html               boot shell
src/main.js              game orchestration and mode machine
src/core/                engine, materials, post FX, sky, input, audio, events, math
src/world/               road graph, city assembly, buildings, props, ocean
src/entities/            player rig/controller, vehicles, traffic and pedestrians
src/game/                state, combat, police, contracts, effects
src/ui/                  HUD, radar, map, phone, menus, styles
tools/static-check.mjs   dependency-free release check
MASTER_PLAN.md           the full design and architecture document
ARCHITECTURE.md          module contracts used while building
```

---

## Verification

```bash
npm run build
npm run check
```

`npm run check` validates the built shell, relative asset URLs, both ground maps, the four loading
panels, the evidence images and the presence of the photo-mode, beach-ball, drop and cooler code
paths without downloading a browser. There is no
checked-in headless browser harness; the earlier Playwright scripts were removed because Playwright
is not a project dependency. On a real GPU, check the live **F3** overlay and `?bench` for frame time.

---

## Credits

Design, engineering, procedural art, bundled ground photography and synthesized audio produced for
this project. Built with [Three.js](https://threejs.org/) and [Vite](https://vitejs.dev/).
No third-party game assets.

© 2026 Paradise Vice. An original work.
