# Gameplay Contract — combat, police, missions, effects

You own `src/game/effects.js`, `src/game/combat.js`, `src/game/police.js`, `src/game/missions.js`.
The lead wires them in `main.js` exactly as described here. Do not edit other files; if an API below
does not match the real module, adapt inside your files and note it in your report.

## Real APIs already on disk (read them)

`src/entities/player.js`
- `player.position: THREE.Vector3` (feet), `player.heading`, `player.speed`, `player.aiming`,
  `player.inVehicle`, `player.vehicle: Vehicle|null`, `player.dead`, `player.character` (rig),
  `player.enterVehicle(v)`, `player.exitVehicle(ctx)`, `player.getMuzzle(out?)`, `player.getAimRay(origin?, dir?)`,
  `player.kickRecoil(n)`, `player.addShake(n)`, `player.mesh`.

`src/world/city.js`
- `city.groundHeightAt(x,z)`, `city.isWalkable(x,z,r)`, `city.resolveCircle(x,z,r)`,
  `city.raycastColliders(ox,oy,oz,dx,dy,dz,maxDist)` → `{t,x,y,z,nx,nz}` or null,
  `city.colliders` (array of `{x,z,hw,hd,rot,y0,y1}`), `city.bounds`, `city.blockAt(x,z)`,
  `city.graph` (see roads.js: `lanes`, `nodes`, `sidewalkLoops`, `nearestRoadPoint`, `signal`),
  `city.nearestOpenPoint(x,z,r)`.

`src/entities/traffic.js`
- `PedSystem`: `peds` array, `nearest(x,z,max)`, `raycast(ox,oy,oz,dx,dy,dz,max)` →
  `{ped, t, point, headshot}` or null, `damageAt(x,y,z,radius,damage,dir)` , `alertGunshot(x,z)`.
  Each ped has `.mesh`, `.x`, `.z`, `.alive`, `.health`, `.hit(damage, dir)` (guard with optional chaining).
- `TrafficSystem`: `cars` array (`{x,z,heading,speed,vehicle,claimed}`), `nearest(x,z,max)`,
  `claimNearest(x,z,max)` → `Vehicle|null`.
- `createPedMesh(variant)` → `{group, ...}` used for mission targets.

`src/entities/vehiclePhysics.js`
- `new Vehicle({ type, x, z, heading, color, world, isPlayer, lod })`, `vehicle.mesh`,
  `vehicle.position`, `vehicle.heading`, `vehicle.speed`, `vehicle.health`, `vehicle.destroyed`,
  `vehicle.setPose(x,z,heading)`, `vehicle.update(dt)`, `vehicle.setKinematic(bool)`,
  `vehicle.applyDamage(amount)` (verify the real name; if absent use `vehicle.damage?.(amount)`),
  `vehicle.getSpeedKph()`, `vehicle.input`.
- `world` object for Vehicle: `{ colliders: city.colliders, groundHeightAt: city.groundHeightAt, bounds: city.bounds }`.

`src/game/state.js`
- `state.cash/bank/health/armor/wanted/xp/rank`, `state.weapon`, `state.weaponDef` (damage, headshot,
  rpm, mag, spread, range, auto, pellets, name), `state.ammoState`, `state.consumeAmmo()`,
  `state.reload()`, `state.equip(id)`, `state.unlockWeapon(id)`, `state.damage(n)`, `state.addCash(n)`,
  `state.addXp(n)`, `state.raiseWanted(n)`, `state.setWanted(n)`.
- `WEAPONS` is exported for stats.

`src/core/events.js`: `bus`, `EV` (TOAST, BIG_MESSAGE, SUBTITLE, HITMARKER, WANTED_CHANGE, ...).
`src/core/input.js`: `input.down(action)`, `input.justPressed(action)`; actions include
`fire, aim, reload, weapon1, weapon2, unarmed, wheel, sprint, enter, handbrake`.
`src/core/audio.js`: `audio.play(name, {position, volume, pan})`, names listed in ARCHITECTURE.md.
`src/ui/hud.js`: `createUI(api)` returns `{ notify, bigMessage, subtitle, help, hitmarker, damageFlash, toast, setMode, update }`.

## Required exports

```js
// src/game/effects.js
export class Effects {
  constructor({ scene, camera })
  update(dt)
  muzzleFlash(position, direction, color = 0xffd9a0)
  tracer(from, to, color = 0xffe1a8, life = 0.055)
  impact(point, normal, kind = 'concrete')   // sparks + dust puff, pooled
  explosion(point, scale = 1)
  smoke(position, amount = 1)
  shellCasing(position, direction)
  marker(position, { color = 0xff2e88, radius = 1.6, height = 9, label = '' }) // returns {
    //   group, setPosition(v3), setActive(bool), setColor(hex), dispose()
    // }
  clear()
}
```
All particle work must be pooled (single InstancedMesh or a fixed buffer per type). Hard cap:
500 particles, 40 tracers, 24 decals. Never allocate a new geometry per shot.

```js
// src/game/combat.js
export class CombatSystem {
  constructor({ scene, camera, player, state, city, peds, police, effects, audio, ui })
  update(dt)            // reads input, runs fire/reload/weapon switching, drives aim reticle state
  reload()
  selectWeapon(id)
  get aiming()          // bool
  get spread()          // current cone in radians (HUD optional)
  dispose()
}
```
- Hitscan from the camera ray (`player.getAimRay`) with spread cone; max range from weapon. Order:
  peds → police officers → vehicles → static colliders. Headshot detection through the ped raycast.
- Recoil: camera kick via `player.kickRecoil`, spread grow + recover, muzzle flash + tracer from
  `player.getMuzzle()`. Auto vs semi-auto by `weaponDef.auto`; rpm-based cadence.
- Damage: pedestrians `peds.damageAt(...)`; officers `police.raycast` + `police.damageOfficer`;
  vehicles `applyDamage`; static impacts `effects.impact`.
- Gunfire raises heat: `state.raiseWanted(1)` only if witnessed? Keep simple: firing in public adds
  heat every ~8 rounds, and calls `peds.alertGunshot(x,z)`.
- Melee when unarmed (short range, 12 dmg, swing cooldown).
- Empty mag: dryfire + auto reload.

```js
// src/game/police.js
export class PoliceSystem {
  constructor({ scene, city, graph, player, state, effects, audio, traffic, peds, ui })
  update(dt)
  clear()
  spawnResponse(stars)          // idempotent; tops up the current response
  raycast(ox,oy,oz,dx,dy,dz,maxDist)  // → { officer, point, headshot, t } | null
  damageOfficer(officer, amount, dir)
  get officers()                // foot officers with { position, mesh, alive, health }
  get cars()                    // Vehicle instances owned by the police
  get inPursuit()
  get evading()
}
```
- Wanted 1: one cruiser. 2: two cruisers. 3: three + foot units. 4: four + roadblocks. 5: six +
  aggressive PIT. Officers shoot from cover at 3+ stars, arrest at 1–2 stars when the player is on foot
  and stationary within 2.5 m for 1.5 s (emit `EV.PLAYER_DEATH`-independent arrest handle; call
  `state.setWanted(0)`, `ui.bigMessage` "BUSTED", respawn through the lead's `onBusted` callback if set,
  otherwise teleport the player to a hospital spawn passed in `player.respawnPoint`).
- Evade: if no officer has line of sight for 12 s and the player is > 90 m away, wanted drops by 1
  every 6 s until clear. Show subtle status via `ui.notify`.
- Officers/cars despawn beyond 260 m when not visible; never spawn on screen.
- Cruiser AI: kinematic pursuit using Vehicle physics but with a steering controller toward a point
  ahead of the player; ram at close range, brake to avoid buildings. Cars must not drive through walls
  (`city.raycastColliders` for avoidance probes).

```js
// src/game/missions.js
export class MissionSystem {
  constructor({ scene, city, graph, player, state, effects, audio, ui, traffic, peds, police, combat, vehicles })
  update(dt)
  get active()          // null | { id, title, objective, timer, status, waypoint:{x,z}, distance }
  get contracts()       // array of offers for the phone
  get waypoint()        // {x,z}|null (delivery / objective marker)
  accept(id)
  abandon()
  dispose()
}
```
Three mission types, all robust and completable:
1. **Hot Property** (`steal`): a marked car is parked at a location; steal it and deliver to a garage
   marker within the timer. Failure if the car is destroyed or the timer ends.
2. **Clean Sweep** (`eliminate`): 3–5 armed hostiles at a location. Eliminate all, then leave the area.
   Hostiles use `createPedMesh`, chase and shoot the player with a simple LOS check, and can be killed by
   the player's combat hitscan (expose them through `mission.hostiles` and let the lead's combat call
   `missions.damageHostile(hostile, dmg)`; also export `raycastHostiles`).
   Simpler: register hostiles with `police`/`combat` via `missions.raycast(origin, dir, max)` and expose
   `missions.hostiles`; the lead will wire combat to try missions first if you export that.
3. **Night Run** (`race`): 5 checkpoint rings across the city in a provided car (or the player's current
   car); reach them in order before the timer. The car is spawned at the start.
Contracts: 4–6 offers, original names/copy, district-aware, payouts $2,500–$18,000, XP 250–1,600,
rank gates, 30 s cooldown after completion via `state.stats`. Persist completed count in
`state.stats.missionsDone`.
- Markers: `effects.marker(position, {...})`, plus a HUD waypoint (the lead reads `missions.waypoint`).
- On success: payout + XP + `ui.bigMessage({title:'CONTRACT COMPLETE', ...})`, `audio.play('mission_pass')`.
- On failure/timeout/death: `ui.bigMessage`, `audio.play('mission_fail')`, cleanup, cooldown.
- Never leave orphan meshes/vehicles after completion or abandon.

## Style rules
Original names and copy only. No GTA references. Metric units. All optional calls guarded. No dynamic
imports. `npm run build` must parse your files.
