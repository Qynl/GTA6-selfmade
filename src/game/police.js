/**
 * Police response.
 *
 * Wanted stars map to a live response: cruisers that pursue and PIT, foot
 * officers who shoot from cover, an evade window based on line of sight, and an
 * arrest state at low heat. Every unit is recycled; nothing is leaked.
 */
import * as THREE from 'three';
import { Vehicle } from '../entities/vehiclePhysics.js';
import { createPedMesh } from '../entities/traffic.js';
import { clamp, angleDelta, rand, damp, moveToward } from '../core/mathx.js';
import { bus, EV } from '../core/events.js';

const _v = new THREE.Vector3();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();

function officerModel(seed) {
  const built = createPedMesh(seed);
  const group = built.group || built.mesh || built;
  const bones = built.byName || built.bones || null;
  return { group, bones, built };
}

export class PoliceSystem {
  constructor({ scene, city, graph, player, state, effects, audio, traffic, peds, ui }) {
    this.scene = scene;
    this.city = city;
    this.graph = graph;
    this.player = player;
    this.state = state;
    this.effects = effects;
    this.audio = audio;
    this.traffic = traffic;
    this.peds = peds;
    this.ui = ui;
    this.world = {
      colliders: city.colliders,
      groundHeightAt: city.groundHeightAt,
      bounds: city.bounds,
    };

    this.cars = []; // Vehicle instances (so the player can steal one)
    this.carState = new Map(); // Vehicle -> { stuck, ping, spawnedAt }
    this.officers = [];
    this.time = 0;
    this.response = 0;
    this.lastSeen = 0;
    this.evadeTimer = 0;
    this.bustedTimer = 0;
    this.onBusted = null;
    this._sirenTimer = 0;
    this._spawnTimer = 0;
    this._seed = 1;
    this._tmp = new THREE.Vector3();
  }

  get inPursuit() {
    return this.state.wanted > 0 && (this.cars.length > 0 || this.officers.length > 0);
  }

  get evading() {
    return this.evadeTimer > 0.5;
  }

  /* -------------------------------- spawning ------------------------------- */

  _spawnCar() {
    const p = this.player.position;
    const pose = this.graph.spawnLane(p.x, p.z, 65, 165);
    if (!pose) return null;
    const v = new Vehicle({
      type: 'police',
      x: pose.x,
      z: pose.z,
      heading: pose.heading,
      color: 0xf2f4f7,
      world: this.world,
      isPlayer: false,
      lod: 'high',
    });
    v.sirenOn = true;
    v.mesh.traverse((o) => {
      if (o.isMesh) o.castShadow = true;
    });
    this.scene.add(v.mesh);
    this.cars.push(v);
    this.carState.set(v, { stuck: 0, ping: rand(0, 2), spawnedAt: this.time });
    return v;
  }

  _spawnOfficer(px, pz, minD = 16, maxD = 44) {
    const spot = this.graph.spawnSidewalk(px, pz, minD, maxD) || { x: px + rand(-20, 20), z: pz + rand(-20, 20) };
    const open = this.city.nearestOpenPoint(spot.x, spot.z, 0.5, 12);
    const model = officerModel(this._seed++);
    model.group.position.set(open.x, this.city.groundHeightAt(open.x, open.z), open.z);
    model.group.rotation.y = Math.atan2(px - open.x, pz - open.z);
    model.group.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.scene.add(model.group);
    const officer = {
      mesh: model.group,
      bones: model.bones,
      position: model.group.position,
      health: 120,
      alive: true,
      heading: model.group.rotation.y,
      cooldown: rand(0.4, 1.4),
      phase: rand(0, 6),
      strafe: rand(0, 1) > 0.5 ? 1 : -1,
      arrested: false,
    };
    this.officers.push(officer);
    return officer;
  }

  spawnResponse(stars = this.state.wanted) {
    if (!stars) return;
    const wantedCars = stars <= 1 ? 1 : stars <= 2 ? 2 : stars === 3 ? 3 : stars === 4 ? 4 : 6;
    const wantedOfficers = stars >= 3 ? Math.min(8, (stars - 2) * 2) : 0;
    let guard = 0;
    while (this.cars.length < wantedCars && guard++ < 8) {
      const car = this._spawnCar();
      if (!car) break;
    }
    guard = 0;
    while (this.officers.length < wantedOfficers && guard++ < 10) {
      this._spawnOfficer(this.player.position.x, this.player.position.z, 18, 55);
    }
    this.response = stars;
  }

  clear() {
    for (const v of this.cars) {
      v.mesh.parent?.remove(v.mesh);
      v.dispose?.();
    }
    this.cars.length = 0;
    this.carState.clear();
    for (const o of this.officers) {
      o.mesh.parent?.remove(o.mesh);
    }
    this.officers.length = 0;
    this.response = 0;
    this.evadeTimer = 0;
    this.bustedTimer = 0;
  }

  /** Give up a cruiser so the player can drive it. */
  releaseCar(vehicle) {
    const i = this.cars.indexOf(vehicle);
    if (i >= 0) this.cars.splice(i, 1);
    this.carState.delete(vehicle);
    vehicle.sirenOn = false;
    return i >= 0;
  }

  /* -------------------------------- raycast -------------------------------- */

  raycast(ox, oy, oz, dx, dy, dz, maxDist = 120) {
    let best = null;
    const len = Math.hypot(dx, dy, dz) || 1;
    const nx = dx / len;
    const ny = dy / len;
    const nz = dz / len;
    for (const o of this.officers) {
      if (!o.alive) continue;
      const cx = o.position.x - ox;
      const cy = o.position.y + 1.05 - oy;
      const cz = o.position.z - oz;
      const t = cx * nx + cy * ny + cz * nz;
      if (t < 0.5 || t > maxDist) continue;
      const px = cx - nx * t;
      const py = cy - ny * t;
      const pz = cz - nz * t;
      if (px * px + py * py + pz * pz > 0.5 * 0.5) continue;
      if (best && t >= best.t) continue;
      best = {
        officer: o,
        t,
        headshot: oy + ny * t > o.position.y + 1.45,
        point: new THREE.Vector3(ox + nx * t, oy + ny * t, oz + nz * t),
        normal: new THREE.Vector3(-nx, 0.1, -nz).normalize(),
      };
    }
    return best;
  }

  damageOfficer(officer, amount, dir) {
    if (!officer || !officer.alive) return;
    officer.health -= amount;
    officer.hitFlash = 0.2;
    if (dir) {
      officer.mesh.position.x += (dir.x || 0) * 0.05;
      officer.mesh.position.z += (dir.z || 0) * 0.05;
    }
    if (officer.health <= 0) {
      officer.alive = false;
      officer.death = 0;
      this.state.stats.kills++;
      this.state.addXp(22);
      this.state.raiseWanted(1);
    }
  }

  /* --------------------------------- update -------------------------------- */

  update(dt) {
    this.time += dt;
    const state = this.state;
    const p = this.player;

    if (!state.wanted) {
      if (this.response) {
        this.evadeTimer += dt;
        if (this.evadeTimer > 3.5) {
          this.clear();
          this.ui?.notify?.({ title: 'Heat cleared', text: 'The city has moved on.', icon: 'badge' });
        }
      }
      this._updateOfficerAnimationOnly(dt);
      return;
    }

    this.evadeTimer = 0;
    if (this.response < state.wanted) this.spawnResponse(state.wanted);
    if (this.response > state.wanted) {
      // De-escalate by removing the newest units.
      while (this.cars.length > Math.min(6, state.wanted)) {
        const v = this.cars.pop();
        this.carState.delete(v);
        v.mesh.parent?.remove(v.mesh);
        v.dispose?.();
      }
      while (this.officers.length > (state.wanted >= 3 ? Math.min(8, (state.wanted - 2) * 2) : 0)) {
        const o = this.officers.pop();
        o.mesh.parent?.remove(o.mesh);
      }
      this.response = state.wanted;
    }

    let seen = false;
    const px = p.position.x;
    const pz = p.position.z;

    /* ------------------------------- cruisers ------------------------------ */
    for (let i = this.cars.length - 1; i >= 0; i--) {
      const v = this.cars[i];
      const meta = this.carState.get(v) || { stuck: 0, ping: rand(0, 2), spawnedAt: this.time };
      this.carState.set(v, meta);
      const dx = px - v.position.x;
      const dz = pz - v.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 320 && !this._canSee(v.position.x, v.position.z)) {
        v.mesh.parent?.remove(v.mesh);
        v.dispose?.();
        this.cars.splice(i, 1);
        this.carState.delete(v);
        continue;
      }

      const los = dist < 90 && this._canSee(v.position.x, v.position.z);
      if (los) seen = true;

      // Predictive aim point ahead of the player.
      const tx = px + (p.velocity.x || 0) * 0.55;
      const tz = pz + (p.velocity.z || 0) * 0.55;
      let want = Math.atan2(tx - v.position.x, tz - v.position.z);
      const diff = angleDelta(v.heading, want);

      // Building probe: steer away from a wall directly ahead.
      const probe = Math.min(14, 6 + Math.abs(v.speed) * 0.5);
      const hit = this.city.raycastColliders(
        v.position.x,
        v.position.y + 0.7,
        v.position.z,
        Math.sin(v.heading),
        0,
        Math.cos(v.heading),
        probe,
      );
      let avoid = 0;
      if (hit && hit.t < probe) {
        avoid = (hit.nx || 0) > 0 ? 1 : -1;
        if (Math.abs(diff) > 0.5) avoid = Math.sign(diff);
      }

      const steer = clamp(diff * 1.7 + avoid * 0.9, -1, 1);
      v.input.steer = damp(v.input.steer || 0, steer, 7, dt);
      const tooClose = dist < 7 && p.inVehicle;
      v.input.throttle = tooClose ? 0.55 : dist > 18 ? 1 : 0.5;
      v.input.brake = !p.inVehicle && dist < 10 ? 0.85 : 0;
      v.input.handbrake = tooClose && state.wanted >= 4;
      v.update(dt);

      if (Math.abs(v.speed) < 0.6 && dist > 14) meta.stuck += dt;
      else meta.stuck = Math.max(0, meta.stuck - dt * 0.6);
      if (meta.stuck > 2.4) {
        v.input.throttle = -1;
        v.input.steer = -steer;
        if (meta.stuck > 3.6) meta.stuck = 0;
      }

      // Arrive and deploy officers.
      if (dist < 12 && !p.inVehicle && this.officers.length < 8 && Math.random() < dt * 0.55) {
        this._spawnOfficer(px, pz, 5, 14);
      }

      // Siren audio follows the closest cruiser.
      if (dist < 110) {
        this._sirenTimer -= dt;
        if (this._sirenTimer <= 0) {
          this._sirenTimer = 0.35;
          const pan = clamp((v.position.x - px) / 40, -1, 1);
          this.audio?.siren?.(true, clamp(1 - dist / 110, 0.05, 1), pan);
        }
      }
    }

    /* ------------------------------- officers ------------------------------ */
    for (let i = this.officers.length - 1; i >= 0; i--) {
      const o = this.officers[i];
      const dx = px - o.position.x;
      const dz = pz - o.position.z;
      const dist = Math.hypot(dx, dz);

      if (!o.alive) {
        o.death = (o.death || 0) + dt;
        const fall = Math.min(1, o.death * 2.6);
        o.mesh.rotation.z = fall * 1.45;
        o.mesh.position.y = this.city.groundHeightAt(o.position.x, o.position.z) - fall * 0.15;
        if (o.death > 7) {
          o.mesh.parent?.remove(o.mesh);
          this.officers.splice(i, 1);
        }
        continue;
      }

      if (dist > 160 && !this._canSee(o.position.x, o.position.z)) {
        o.mesh.parent?.remove(o.mesh);
        this.officers.splice(i, 1);
        continue;
      }

      const los = this._hasLineOfSight(o.position.x, o.position.y + 1.55, o.position.z, px, p.position.y + 1.2, pz, dist);
      if (los && dist < 80) seen = true;

      o.heading = Math.atan2(dx, dz);
      o.mesh.rotation.y = o.heading;

      // Move to a shooting distance, then hold and strafe.
      if (dist > 11 || !los) {
        const step = 3.2 * dt;
        const nx = o.position.x + (dx / (dist || 1)) * step;
        const nz = o.position.z + (dz / (dist || 1)) * step;
        const resolved = this.city.resolveCircle(nx, nz, 0.4);
        o.position.x = resolved.x;
        o.position.z = resolved.z;
        o.position.y = damp(o.position.y, this.city.groundHeightAt(o.position.x, o.position.z), 12, dt);
        o.phase += dt * 9;
        this._animateOfficer(o, true);
      } else {
        o.phase += dt * 1.6;
        const side = Math.sin(this.time * 1.2 + i) > 0 ? 1 : -1;
        const step = 1.1 * dt * side * o.strafe;
        const nx = o.position.x + Math.cos(o.heading) * step;
        const nz = o.position.z - Math.sin(o.heading) * step;
        if (this.city.isWalkable(nx, nz, 0.4)) {
          o.position.x = nx;
          o.position.z = nz;
        }
        this._animateOfficer(o, false);
      }

      // Shooting.
      o.cooldown -= dt;
      if (los && dist < 38 && o.cooldown <= 0 && !p.dead) {
        o.cooldown = rand(0.9, 1.7) - Math.min(0.35, state.wanted * 0.07);
        const muzzle = _a.set(o.position.x, o.position.y + 1.45, o.position.z);
        const chest = _b.set(px, p.position.y + 1.15, pz);
        this.effects?.muzzleFlash(muzzle, _v.copy(chest).sub(muzzle).normalize(), 0xffd9a0);
        this.effects?.tracer(muzzle, chest, 0xffe1a8, 0.05);
        this.audio?.play('gunshot_pistol', { position: muzzle, volume: 0.55 });
        const accuracy = 0.42 + Math.min(0.4, state.wanted * 0.08);
        if (Math.random() < accuracy && !p.inVehicle) {
          state.damage(rand(4.5, 9));
          this.effects?.impact(chest, { x: 0, y: 0.2, z: 0 }, 'flesh');
        }
      }

      // Arrest at low heat when the player is calm and on foot.
      const calm = !p.inVehicle && p.speed < 1.4;
      if (calm && state.wanted <= 3 && dist < 2.8) {
        this.bustedTimer += dt;
        if (this.bustedTimer > 1.4) {
          this.bustedTimer = 0;
          this._bust();
        }
      }
    }
    if (!this.officers.some((o) => o.alive && Math.hypot(o.position.x - px, o.position.z - pz) < 2.8)) {
      this.bustedTimer = Math.max(0, this.bustedTimer - dt * 2);
    }

    /* --------------------------------- evade -------------------------------- */
    if (seen) this.lastSeen = this.time;
    const unseenFor = this.time - this.lastSeen;
    if (!seen && unseenFor > 9) {
      this.evadeTimer += dt;
      if (this.evadeTimer > 1 && Math.round(this.evadeTimer) === 1) {
        this.ui?.notify?.({ title: 'Lose the heat', text: 'Break line of sight and stay gone.', icon: 'eye' });
      }
      if (this.evadeTimer > 5.5) {
        this.evadeTimer = 0;
        this.lastSeen = this.time - 6;
        const next = state.wanted - 1;
        state.setWanted(next);
        if (next === 0) {
          this.clear();
          this.ui?.notify?.({ title: 'Heat cleared', text: 'You lost them.', icon: 'badge' });
        } else {
          this.ui?.notify?.({ title: 'Heat dropping', text: `${next} star${next === 1 ? '' : 's'} remaining.`, icon: 'eye' });
        }
      }
    } else {
      this.evadeTimer = Math.max(0, this.evadeTimer - dt);
    }
  }

  _animateOfficer(o, walking) {
    const b = o.bones;
    if (!b) return;
    const swing = Math.sin(o.phase);
    const thighL = b.thighL || b.legL;
    const thighR = b.thighR || b.legR;
    const shinL = b.shinL;
    const shinR = b.shinR;
    const armL = b.armL;
    const armR = b.armR;
    if (walking) {
      if (thighL) thighL.rotation.x = swing * 0.6;
      if (thighR) thighR.rotation.x = -swing * 0.6;
      if (shinL) shinL.rotation.x = Math.max(0, -swing) * 0.7;
      if (shinR) shinR.rotation.x = Math.max(0, swing) * 0.7;
    } else {
      if (thighL) thighL.rotation.x = 0;
      if (thighR) thighR.rotation.x = 0;
    }
    if (armR) {
      armR.rotation.x = -1.35;
      armR.rotation.z = -0.1;
    }
    if (armL) {
      armL.rotation.x = -1.2;
      armL.rotation.z = 0.28;
    }
  }

  _updateOfficerAnimationOnly(dt) {
    for (const o of this.officers) {
      if (!o.alive) continue;
      o.phase += dt * 2;
      this._animateOfficer(o, false);
    }
  }

  _canSee(x, z) {
    const p = this.player.position;
    const d = Math.hypot(x - p.x, z - p.z);
    if (d > 140) return false;
    return this._hasLineOfSight(x, 1.6, z, p.x, p.y + 1.4, p.z, d);
  }

  _hasLineOfSight(ax, ay, az, bx, by, bz, dist) {
    if (dist < 1) return true;
    const hit = this.city.raycastColliders(ax, ay, az, (bx - ax) / dist, (by - ay) / dist, (bz - az) / dist, dist - 0.4);
    return !hit;
  }

  _bust() {
    const state = this.state;
    state.setWanted(0);
    const fine = Math.min(5000, Math.floor(state.cash * 0.25));
    if (fine > 0) state.addCash(-fine);
    state.stats.arrests++;
    this.ui?.bigMessage?.({
      title: 'BUSTED',
      subtitle: fine > 0 ? `Release fine $${fine.toLocaleString('en-US')}` : 'Released with a warning',
      tone: 'bad',
      duration: 3200,
    });
    this.audio?.play('police_radio');
    this.clear();
    this.onBusted?.({ fine });
  }

  dispose() {
    this.clear();
  }
}
