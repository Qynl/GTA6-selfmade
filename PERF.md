# Paradise Vice — performance record

Measured 2026-12-06 on the cloud build host. **This host has no hardware GPU**, so it cannot prove
laptop frame rate. Draw calls, triangle counts and CPU timings are real; FPS is not.

## Current test scene

- Oceanfront spawn / beach, 18:00 late afternoon, looking along the coast.
- 17 × 20 block grid (2.7 km²) with proportional districts, plus Cape Halcyon (72 m) and Isla Verano
  beyond the north shore; the same analytic height field drives render, grounding, traffic and radar.
- 1280 × 720 drawing buffer, pixel ratio 1.0, preset **Balanced**.
- 80 pedestrians, **16 detailed traffic cars** (the Balanced density after the detailed-fleet cap).
- AI traffic follows the cape coast road through 356 short lane stations in both directions; cars
  are spawned and culled by the shared 250 m distance policy, not a cape-only system.
- Camera rig stays fixed for the city pair: player at the Oceanfront spawn (879.4, -190, heading
  0.12, looking south along the coast), camera 6 m behind (north) and 4 m above, looking 14 m ahead,
  FOV 62; 16 cars use the normal avenue seed, 80 pedestrians are seeded around the spawn; counts are
  read after `city.update()` applies the same culling and one `composer.render()` from a reset
  `renderer.info`.
- Only the city matrix below is quoted from this build. Earlier cape and pre-refactor scenes used a
  different population/culling state and are not presented as comparable numbers here.
- Visible seated drivers in every traffic car; real pedestrian shadows only within 34 m, blob
  shadows beyond that, so the shadow pass scales with the near crowd.
- Shadows 1536, bloom on, 6 point lights, full-resolution AO, FXAA.
- Ground: bundled 1024² sand and asphalt albedo over procedural normal/roughness maps.
- Cape detail LOD: villas, palms, shrubs, boulders, terrace/cut walls and island surf hide past 650 m
  at Balanced; terrain, the climbing roads and the causeway remain.

## Current result

| Metric | Value |
|---|---|
| Draw calls (incl. shadow pass) | **368**, measured with the full Balanced crowd |
| Triangles submitted | **3.769 M**, measured with the full Balanced crowd |
| Matched 16 cars / 32 peds | **320 draws / 3.578 M triangles** |
| Shader programs | ~97 after the vehicle/material pass |
| Traffic | 16 cars, high-LOD bodies |
| Pedestrians | 80 |
| Real-GPU FPS | **not measured** |

The reported WebGL renderer on the build host is a virtualised adapter (`ANGLE`, software
rasterisation). A frame can take seconds there; that is a property of the host, not a laptop GPU.
Do not treat any FPS number from this machine as a 60 fps proof.

## Reproduction

These are the only performance rows quoted for this build. The fixed camera above, 16 cars, the
specified pedestrian count and one reset `renderer.info` frame reproduce them. Exact car and
pedestrian placement can move the count by a few draws; no older build's numbers are mixed into
this table because its scene and culling state differed.

## Why the budget moved

The old build streamed 46 low-detail cars at ~5 draws each. The current build streams 16
high-detail cars at ~12–17 draws each — similar total draw cost, but every car the player can walk
up to now has wheel arches, real tyres, chrome rims, mirrors, door seams, a cabin and transparent
glass. Traffic is capped at **24** globally; the Balanced setting seeds 16.

The two photographic ground maps add ~16 MB of VRAM with mips and three texture samples each on the
sand/asphalt materials. They do not add draw calls.

## Presets

| Preset | Pixel ratio | Shadows | Bloom | Point lights | Traffic | Peds | View |
|---|---|---|---|---|---|---|---|
| Performance | 1.0 | off | off | 4 | 10 | 26 | 420 m |
| Balanced | 1.0 | 1536 | on | 6 | 16 | 80 | 680 m |
| High | 1.25 | 2048 | on | 10 | 20 | 96 | 900 m |
| Ultra | 1.5 | 4096 | on | 12 | 24 | 116 | 1300 m |

The engine steps down a preset if sustained frame rate falls below 34 fps.

## What is batched / culled

- Static city merged to one mesh per material: 39 draws instead of 1049.
- Shop signs baked into one atlas: 1 draw instead of 168.
- Parked cars culled past 120 m; pedestrian cull 95 m; vehicle detail cull 118 m.
- Cape villas, vegetation and terrace walls cull past 650 m at Balanced; the terrain, road ribbons,
  bridge and island silhouette stay.
- One InstancedMesh per car for all four wheels; one shared low-wheel material; high rims shared.

## Verification

```bash
npm run build
npm run check
```

`npm run check` is dependency-free and validates the built shell, relative asset URLs, the two ground
maps and the sandbox code paths. For frame time, use **F3** or `?bench` on a machine with a real GPU.

The earlier 46-car / 274-draw / 2.14 M-triangle numbers in this file described the pre-detailed-fleet
build and have been removed rather than left as a stale claim.
