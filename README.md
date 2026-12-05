# PARADISE VICE

**An original open-world tropical crime sandbox that runs at 1:1 real-world scale in your browser.**

Drive the Oceanfront strip under a tropical late-morning sun, swim out past the shore break, dive under a swell,
carjack a car mid-drive, take a contract from your phone, outrun a five-star police response. Every building,
texture, sound and radio track is generated at runtime — no downloads, no server, no paid APIs.

![Paradise Vice at golden hour](docs/rebrand-menu.png)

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
| `E` | Context action — sit on the sand, dance at the beach party, stand up |
| `V` | Camera (reserved) |

Your cash, rank, weapons and position are saved automatically in `localStorage`.

---

## What's in the box

- **A real 1:1 city** — 14 × 16 blocks, 3.5 m lanes, 18 m roads, 4.5 m sidewalks, 0.15 m curbs,
  art-deco oceanfront, 82 m glass towers, suburbs, docks, marina and a 6 km ocean.
- **A real coastline you can enter** — surveyed beach profile (dune ridge, concave sand slope,
  submerged shelf), layered turquoise-to-navy water with shoaling swell and moving surf, wet sand,
  lava rock, dune grass, beach club props, coconut palms with proper crowns, a pier with a turning
  Ferris wheel, boats, gulls, a blimp and a hazy volcanic horizon. Wade in, swim out with a breath
  meter, dive under the surface, and climb back onto the sand; drive a car into the surf and it stalls.
- **Procedural PBR** — asphalt with aggregate and cracks, pavers, stucco, brick, brushed metal, sand,
  facade sheets with emissive windows, metal-flake car paint, painted signage and a few warm neon accents.
  No image files.
- **Cinematic lighting** — atmospheric sky with sun, moon, stars and clouds; player-following shadows;
  image-based reflections; bloom; ACES grading; grain, vignette and damage effects; streetlight pools
  and sun-bleached storefronts.
- **Seven vehicles** with a weighty arcade-sim model: torque curve, six-speed auto, drift, weight
  transfer, curb bumps and swept collision damage.
- **Living streets** — lane-following traffic that obeys lights and can be carjacked while it is
  still moving: the driver bails and runs, bystanders pull out phones to film, and the wanted system
  reacts. Pedestrians wander, idle, sit, talk in groups and dance at a beach party; the police force
  escalates from one cruiser to a five-star pursuit with foot officers, evasive search and arrests.
- **Contracts** — Hot Property, Clean Sweep and Night Run, with rank gates, cooldowns, cash and XP.
- **A full interface** — rotating radar, wanted stars, vitals, economy, weapon wheel, phone, pan-and-zoom
  map, settings, pause and a main menu over the live city.
- **All-synthesized audio** — engines, sirens, weapons, footsteps, city and ocean beds, plus three
  original radio stations sequenced in real time.

---

## Build & deploy to GitHub Pages

```bash
npm run build     # outputs dist/
npm run preview   # verify the production bundle locally
```

1. Push this repository to GitHub.
2. Go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, which installs, builds and publishes
   `dist/` to Pages.

The Vite config uses `base: './'`, so all asset URLs are relative and the game works from any
sub-path (`https://<user>.github.io/<repo>/`) without CORS problems. There are no runtime network
requests at all.

---

## Performance

The graphics settings (in the pause menu or phone) offer **Performance / Balanced / High / Ultra**:

| Preset | Pixel ratio | Shadows | Bloom | Point lights | Traffic | Pedestrians | View distance |
|---|---|---|---|---|---|---|---|
| Performance | 1.0 | off | off | 4 | 24 | 26 | 420 m |
| Balanced | 1.0 | 1024 | on | 6 | 46 | 80 | 680 m |
| High | 1.25 | 2048 | on | 10 | 60 | 96 | 900 m |
| Ultra | 1.5 | 4096 | on | 12 | 68 | 116 | 1300 m |

If sustained frame rate drops below 34 fps the engine steps the preset down automatically. On integrated
graphics, start at Balanced.

Traffic is seeded on the avenue beside the player at load and then continuously respawned in the
player's corridor, so traffic is always present near the spawn instead of a lane that empties out;
some cars are legitimately queued at red lights. Distant traffic only draws its body past 38 m, wheels past 52 m, and is culled at 118 m.
Pedestrians cull at 95 m.

The static city is merged into one mesh per material (39 draws instead of 1049), every shop sign is
baked into a single atlas (1 draw instead of 168), and parked cars are culled past 120 m. At the
Oceanfront spawn the measured frame is **274 draw calls / 2.14 M triangles at Balanced, including the
shadow pass**, at the full **46-car / 80-pedestrian** fleet, down from ~620 draw calls before batching —
a **~56 % cut** while the crowd grew from 52 to 80. The colour pass alone is ~1.31 M triangles. After 60 simulated seconds
the avenue still has 46 cars, 33 of 46 moved more than a metre in a sampled second, and every
stopped car was waiting at a red light with no deadlock time; car meshes track their logic
positions exactly. Balanced now also rebuilds its 6-point-light pool (4/10/12 for the other
presets) instead of silently keeping 10.

Press **F3** in game for the live overlay, open `?bench` for a 240-frame benchmark, or call
`window.__PARADISE_PERF__.benchmark({ frames: 600, quality: 'medium' })` from the console
(`__MIRAGE_PERF__` remains as a tooling alias). The report
includes p95/p99 frame time, 1 % low FPS, CPU time, draw calls and triangles. The visual research pass —
twenty official GTA VI stills gathered as reference only, and what was and was not borrowed — is
recorded in [ART_DIRECTION.md](ART_DIRECTION.md). See [PERF.md](PERF.md) for the measured budget,
the 60 fps reasoning and the exact laptop check. The cloud build host has a
virtual adapter with no GPU acceleration, so its FPS is not a real-GPU result; draw calls, triangle
counts and CPU time are.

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
tools/                   headless smoke test + QA helpers
MASTER_PLAN.md           the full design and architecture document
ARCHITECTURE.md          module contracts used while building
```

---

## Verification

```bash
npm run build
# optional headless smoke test (needs Playwright + Chromium on the host)
node tools/smoke.mjs http://127.0.0.1:3000/
```

The smoke test boots the real game in Chromium, clicks through the menu, walks, fires, opens the map,
phone and weapon wheel, accepts a contract, steals and drives a car, spawns a police response and soaks
the simulation while collecting console errors. Screenshots land in `shots/`.

---

## Credits

Design, engineering, procedural art and synthesized audio produced for this project. Built with
[Three.js](https://threejs.org/) and [Vite](https://vitejs.dev/). No third-party assets.

© 2026 Paradise Vice. An original work.
