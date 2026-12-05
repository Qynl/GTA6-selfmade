# Paradise Vice — performance record

Measured 2026-12-05 on the cloud build machine. Read the caveat first: this host cannot prove
laptop frame rate, but it can prove the draw-call and triangle budget, and it ships the harness
that measures the rest on real hardware.

## Test scene

- Spawn on the Oceanfront boardwalk, 11:00, looking north up the coast.
- 1280 × 720 drawing buffer, pixel ratio 1.0, preset **Balanced**.
- 80 pedestrians alive, **46 traffic vehicles** alive (the full Balanced fleet) after a 45 s
  traffic simulation. The corridor spawner fills to 46 within a few seconds at 60 fps; on this
  host the simulation was stepped directly so the measurement is at full load.
- All city geometry batched, all signs in one atlas, shadows and bloom on, 1024² shadow map.

## Result (cloud host)

| Metric | Value |
|---|---|
| Draw calls (incl. shadow pass) | **274** at the full 46-car/80-ped load; **281–286** at the 21-car/80-ped spawn |
| Triangles submitted | **2.14 M** (≈1.31 M colour + 0.82 M shadow) |
| Shader programs | 60 |
| CPU time per frame, average | **7.17 ms** (measured at 68 peds) |
| CPU time p95 | 43.3 ms (includes first-frame shader compilation; see limitations) |
| Average FPS on this host | 0.3 |
| p95 frame time on this host | 4244 ms |

The reported WebGL renderer is `ANGLE (Intel, Intel(R) Graphics ... D3D11)`, a virtualised adapter
with no hardware acceleration. A 3.5-second frame is a property of that adapter, not of a laptop
GPU, so **the FPS row is not a 60 fps proof and is not used as one**. The draw calls, triangle
counts and CPU timings are real measurements of this build.

The 46-car CPU/draw measurement was taken before the light-pool contract fix was live in the
running page, so it rendered **10 point lights**. Balanced now renders **6** (verified: boot 6,
Performance 4, High 10, Ultra 12), so the GPU side of this budget is a conservative upper bound.
Draw and triangle counts are unaffected by the light count. CPU was last measured at 68
pedestrians; the 12 extra Balanced pedestrians are not included in the 7.17 ms figure.

## What was cut

| Change | Effect |
|---|---|
| City merged city-wide by material | 1049 chunk meshes → **39 draws** |
| All shop signs baked into one atlas | 168 sign draws → **1 draw** |
| Parked cars removed from the beach apron; parked cars culled past 120 m | ~12 cars / ~40 draws gone at spawn |
| Traffic LOD: body only past 38 m, wheels past 52 m, cull 118 m | fewer draws and vertices per distant car |
| Traffic-signal bulbs: sphere → octahedron (1530 instances) | **−130 k triangles** |
| Player shadow casters trimmed to parts with a meaningful radius | fewer shadow draws |
| Ocean: one shore-graded mesh, no separate far plane or ridge | **1 draw**, 23 k triangles |

The spawn frame went from roughly **620 draw calls** in the earlier build to **274** now, a
**~56 % reduction**, while the visible crowd grew from 52 to **80** pedestrians (including the
lifeguard tower, beach party and utility poles) and moving traffic was seeded and continuously
respawned in the player's corridor.

## Traffic flow verification

The user's first requirement was moving cars actually passing the player. Two bugs blocked that:

1. The kinematic vehicle update never copied the AI transform to the car mesh, so every traffic
   car was visually frozen at its spawn point while its logic drove away. `_syncMesh` now writes
   the mesh transform before the vehicle update.
2. Following was radius-based, so a car in the adjacent 3.5 m lane counted as a blocker and the
   avenue gridlocked. Following is now lane-aware (same lane, or the lane being entered), with box
   junction entry control and legitimate red-light waits excluded from the deadlock timer.

Verification: after **1200 × `traffic.update(0.05)` (60 simulated seconds)**:

| Check | Result |
|---|---|
| Live fleet | **46 cars** (Balanced target) |
| Cars within 70 m of spawn | **9–17** across samples, depending on the signal phase (10 at 11–67 m in the screenshot state) |
| Motion in a sampled simulated second | **33 of 46** cars moved >1 m; **6 of 9** near cars moved |
| Stopped cars | **all** had `stuck: 0` and `reason: "signal"` — red-light queues that recover |
| Mesh vs logic position error | **0.00 m** |
| Lane occupancy | max 5 per 76 m segment (queue at a light), was 9 in one segment |
| Quality fallback | `engine.setQuality('low')` yields 24 cars / 26 peds / 4 point lights / water 0.65; manual settings, adaptive step-down and the benchmark all use the same hook. Verified medium: 46 / 80 / 6 / 0.95. |

The screenshot `docs/traffic-moving-60s.png` is one phase of that state: a taxi 11 m from the
player, a sedan behind it, and further traffic up the avenue, all meshes at their live positions.
Cars do stop at red lights; across the 60 s run the near count and stopped count vary with the
signal, but every stopped car recovered and none accumulated deadlock time.

## Why this is a 60 fps budget on a mid-range laptop

- 274 draws is well inside the 1–2 k draw calls a desktop GL driver handles comfortably.
- 2.14 M triangles per frame (including a 1024² depth-only shadow pass) is a normal load for
  integrated graphics at 720p–1080p; the colour pass is only ~1.31 M.
- Balanced renders at pixel ratio 1.0, so a 1080p screen shades 2.07 M pixels, not 3–4 M.
- No post-process raytracing, no SSAO, no MSAA, one 1024 shadow map, and **six real point lights**
  at Balanced (4 at Performance, 10 at High, 12 at Ultra). The pool is rebuilt from the preset on
  every quality change, including the adaptive step-down and the benchmark.
- CPU work (simulation + scene traversal + draw submission) averages 7.17 ms at the 46-car /
  68-pedestrian load on a virtual core. A modern laptop core is faster; the 16.7 ms frame budget
  leaves room for the GPU submission. The 80-pedestrian build was not CPU-remeasured here.

That is a budget argument, not a measurement. The only honest proof is a run on the target
laptop. The final spawn screenshot (`docs/rebrand-spawn6.png`) measures 281–286 draws / 2.14 M tris with
21 cars and 80 pedestrians, including the shadow pass; the full 46-car/80-pedestrian test measured
274 draws from the same spawn.

## Verify it on your laptop

1. Serve the game (`npm ci && npm run dev`) or the GitHub Pages build.
2. Open `http://localhost:3000/?bench` — after ~2 s it runs a 240-frame benchmark and stores the
   report in `window.__MIRAGE_BENCH__`, printing it to the console.
3. Or press **F3** for the live overlay, or run in the console:

   ```js
   await __MIRAGE_PERF__.benchmark({ frames: 600, quality: 'medium' })
   ```

4. Read `p95FrameMs` and `onePercentLowFps`. Balanced holds 60 fps when **p95 ≤ 16.7 ms** and the
   1 % low stays above ~55. `avgDrawCalls` should be around 270–280 at the Oceanfront spawn.
5. If it does not: switch to **Performance** in Settings (pixel ratio 1.0, shadows and bloom off,
   26 pedestrians), close other GPU tabs, and confirm hardware acceleration is enabled. The engine
   also steps down automatically when sustained FPS falls below 34.

Please send back the benchmark object (or a screenshot of the F3 overlay); it is the measurement
this host cannot produce.

## Limitations

- The cloud VM exposes a virtual Intel adapter; there is no physical GPU, no `/dev/dri`, and no
  local browser. Real-GPU frame times are not available here.
- The CPU p95 includes one-off shader compilation during the early frames. The average is the
  meaningful steady-state number; a longer warm-up reduces the tail.
- The earlier `useProgram: program not valid` console flood was the broken water shader; after the
  duplicate GLSL declaration was fixed, a clean reload, quality switches, a 60 s traffic simulation
  and a car claim produced an empty console. It is not expected on a hardware run.
- The cloud host caps simulation `dt` at 50 ms, so at 0.3 fps the world advances slowly. Traffic,
  pedestrian and weather counts in a screenshot are lower than they will be at 60 fps.
- Audio was not auditioned here (no output device).
- The `?bench` run itself takes ~4 s on a laptop and pauses auto-quality while measuring.
