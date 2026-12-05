/**
 * Contracts: the GTA-Online-style activity loop.
 *
 * Three original mission types run on the live world:
 *  - Hot Property: steal a marked car and deliver it to a garage.
 *  - Clean Sweep: clear armed hostiles out of a location, then leave.
 *  - Night Run: hit five checkpoints in a provided car before the clock.
 *
 * Contracts are offers on the in-game phone, pay cash + XP, gate on rank and
 * cool down after completion. All spawned objects are cleaned up on end.
 */
import * as THREE from 'three';
import { Vehicle } from '../entities/vehiclePhysics.js';
import { createPedMesh } from '../entities/traffic.js';
import { clamp, rand, randInt, distSq2, damp, angleDelta } from '../core/mathx.js';
import { CITY, districtAt, districtLabel, blockRect } from '../world/roads.js';
import { EV, bus } from '../core/events.js';

const _v = new THREE.Vector3();
const _muzzle = new THREE.Vector3();
const _target = new THREE.Vector3();

const OFFER_POOL = [
  {
    type: 'steal',
    title: 'Hot Property',
    blurb: 'A collector wants a specific car moved tonight. No questions, no scratches.',
    payouts: [4200, 7600, 11800],
  },
  {
    type: 'steal',
    title: 'Midnight Valet',
    blurb: 'The owner left the keys in. Bring it to the drop before the sun comes up.',
    payouts: [3600, 6800, 10400],
  },
  {
    type: 'eliminate',
    title: 'Clean Sweep',
    blurb: 'A crew is squatting on a corner that is not theirs. Persuade them to leave.',
    payouts: [5200, 9400, 15200],
  },
  {
    type: 'eliminate',
    title: 'Loose Ends',
    blurb: 'Three people know too much. Make sure the paperwork stays clean.',
    payouts: [6400, 11200, 17600],
  },
  {
    type: 'race',
    title: 'Night Run',
    blurb: 'Five checkpoints, one car, no second chances. The strip is watching.',
    payouts: [5000, 8800, 14500],
  },
  {
    type: 'race',
    title: 'Redline',
    blurb: 'A wager between friends. Hit every gate before the timer dies.',
    payouts: [4400, 8200, 13200],
  },
];

export class MissionSystem {
  constructor({ scene, city, graph, player, state, effects, audio, ui, traffic, peds, police, vehicles }) {
    this.scene = scene;
    this.city = city;
    this.graph = graph;
    this.player = player;
    this.state = state;
    this.effects = effects;
    this.audio = audio;
    this.ui = ui;
    this.traffic = traffic;
    this.peds = peds;
    this.police = police;
    this.vehicles = vehicles || [];
    this.world = {
      colliders: city.colliders,
      groundHeightAt: city.groundHeightAt,
      bounds: city.bounds,
    };

    this.current = null;
    this.hostiles = [];
    this.time = 0;
    this.contractSeq = 0;
    this.contracts = this._makeOffers();
    this._lastHudSig = '';
    this._markers = [];
  }

  /* -------------------------------- offers -------------------------------- */

  _makeOffers() {
    const offers = [];
    for (let i = 0; i < OFFER_POOL.length; i++) {
      const tpl = OFFER_POOL[i];
      const districtRoll = Math.floor(Math.random() * 8);
      const districts = ['beach', 'downtown', 'midtown', 'uptown', 'industrial', 'marina', 'beach', 'midtown'];
      const district = districts[districtRoll];
      const rank = i < 2 ? 1 : i < 4 ? 3 : 5;
      const tier = rank <= 1 ? 0 : rank <= 4 ? 1 : 2;
      const payout = tpl.payouts[tier] + randInt(0, 8) * 100;
      const loc = this._pickLocation(district);
      offers.push({
        id: `c${++this.contractSeq}`,
        type: tpl.type,
        title: tpl.title,
        blurb: tpl.blurb,
        district,
        districtName: districtLabel(district),
        x: loc.x,
        z: loc.z,
        payout,
        xp: Math.round(payout * 0.22),
        rank,
        duration: tpl.type === 'race' ? 165 : tpl.type === 'steal' ? 190 : 210,
        available: true,
        cooldownUntil: 0,
        completed: false,
      });
    }
    return offers;
  }

  _pickLocation(district) {
    const candidates = [];
    for (let j = 0; j < CITY.rows; j++) {
      for (let i = 0; i < CITY.cols; i++) {
        if (districtAt(i, j) === district) candidates.push(blockRect(i, j));
      }
    }
    const rect = candidates.length
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : blockRect(Math.floor(CITY.cols / 2), Math.floor(CITY.rows / 2));
    const lane = this.graph.nearestLane(rect.cx, rect.cz);
    if (lane) return { x: lane.x, z: lane.z };
    return { x: rect.cx, z: rect.cz };
  }

  /* -------------------------------- accessors ------------------------------ */

  get active() {
    if (!this.current) return null;
    const c = this.current;
    const wp = this.waypoint;
    const distance = wp
      ? Math.hypot(wp.x - this.player.position.x, wp.z - this.player.position.z)
      : null;
    return {
      id: c.contract.id,
      title: c.contract.title,
      objective: c.objective,
      timer: Math.max(0, c.timer),
      distance,
      status: c.phase,
      waypoint: wp,
    };
  }

  get waypoint() {
    const c = this.current;
    if (!c) return null;
    if (c.phase === 'steal_car') return c.carMarker ? c.carMarker.group.position : null;
    if (c.phase === 'deliver') return c.dropMarker ? c.dropMarker.group.position : null;
    if (c.phase === 'eliminate') return c.areaMarker ? c.areaMarker.group.position : null;
    if (c.phase === 'leave') return null;
    if (c.phase === 'race') {
      const cp = c.checkpoints[c.checkpoint];
      return cp ? cp.position : null;
    }
    return null;
  }

  /* --------------------------------- accept -------------------------------- */

  accept(id) {
    if (this.current) {
      this.ui?.notify?.({ title: 'Contract active', text: 'Finish or abandon the current job first.', icon: 'phone' });
      return false;
    }
    const contract = this.contracts.find((c) => c.id === id);
    if (!contract || !contract.available) {
      this.ui?.notify?.({ title: 'Unavailable', text: 'That contract is on cooldown.', icon: 'phone' });
      return false;
    }
    if (this.state.rank < contract.rank) {
      this.ui?.notify?.({
        title: 'Rank locked',
        text: `Requires rank ${contract.rank}. You are rank ${this.state.rank}.`,
        icon: 'lock',
      });
      return false;
    }

    this.current = {
      contract,
      type: contract.type,
      phase: '',
      objective: '',
      timer: contract.duration,
      car: null,
      carMarker: null,
      dropMarker: null,
      areaMarker: null,
      checkpoints: [],
      checkpoint: 0,
      hostilesLeft: 0,
      startedAt: this.time,
    };

    if (contract.type === 'steal') this._startSteal();
    else if (contract.type === 'eliminate') this._startEliminate();
    else this._startRace();

    this.state.save?.();
    this.audio?.play('phone_answer', { volume: 0.8 });
    this.ui?.bigMessage?.({
      title: contract.title,
      subtitle: contract.blurb,
      tone: 'mission',
      duration: 3800,
    });
    bus.emit(EV.MISSION_START, { id: contract.id, title: contract.title, type: contract.type });
    return true;
  }

  /* ------------------------------- steal setup ----------------------------- */

  _startSteal() {
    const c = this.current;
    const pose = this.graph.spawnLane(c.contract.x, c.contract.z, 0, 55);
    const spawn = pose || { x: c.contract.x, z: c.contract.z, heading: 0 };
    const types = ['coupe', 'super', 'sedan'];
    const car = new Vehicle({
      type: types[randInt(0, types.length - 1)],
      x: spawn.x,
      z: spawn.z,
      heading: spawn.heading,
      color: [0xc9a227, 0x8a1f2c, 0x1d3a5f, 0xd8dee6][randInt(0, 3)],
      world: this.world,
      isPlayer: false,
      lod: 'high',
    });
    this.scene.add(car.mesh);
    this.vehicles.push(car);
    c.car = car;
    c.phase = 'steal_car';
    c.objective = 'Steal the marked car';
    c.carMarker = this.effects.marker(new THREE.Vector3(car.position.x, 0, car.position.z), {
      color: 0xffcf5c,
      radius: 6,
      height: 10,
    });

    // Drop-off: a garage lane somewhere else in the city.
    const dropPose = this.graph.spawnLane(this.player.position.x, this.player.position.z, 220, 520) ||
      { x: this.player.position.x, z: this.player.position.z };
    c.dropMarker = this.effects.marker(new THREE.Vector3(dropPose.x, 0, dropPose.z), {
      color: 0x40e2ff,
      radius: 7,
      height: 14,
    });
    c.dropMarker.setActive(false);
    c.drop = { x: dropPose.x, z: dropPose.z };
  }

  /* ----------------------------- eliminate setup --------------------------- */

  _startEliminate() {
    const c = this.current;
    const base = { x: c.contract.x, z: c.contract.z };
    c.phase = 'eliminate';
    c.objective = 'Clear the location';
    c.hostilesLeft = randInt(3, 5);
    c.areaMarker = this.effects.marker(new THREE.Vector3(base.x, 0, base.z), {
      color: 0xff2e88,
      radius: 10,
      height: 16,
    });

    for (let i = 0; i < c.hostilesLeft; i++) {
      const ang = (i / c.hostilesLeft) * Math.PI * 2 + rand(-0.3, 0.3);
      const r = rand(4, 14);
      const spot = this.city.nearestOpenPoint(base.x + Math.cos(ang) * r, base.z + Math.sin(ang) * r, 0.6, 14);
      const built = createPedMesh(1000 + i * 37);
      const group = built.group || built.mesh || built;
      group.position.set(spot.x, this.city.groundHeightAt(spot.x, spot.z), spot.z);
      group.rotation.y = rand(0, Math.PI * 2);
      group.traverse((o) => {
        if (o.isMesh) o.castShadow = true;
      });
      this.scene.add(group);
      const hostile = {
        mesh: group,
        bones: built.byName || built.bones || null,
        position: group.position,
        health: 110,
        alive: true,
        heading: group.rotation.y,
        cooldown: rand(0.3, 1.4),
        phase: rand(0, 5),
        speed: rand(2.3, 3.2),
      };
      this.hostiles.push(hostile);
    }
  }

  /* -------------------------------- race setup ----------------------------- */

  _startRace() {
    const c = this.current;
    const start = this.graph.spawnLane(this.player.position.x, this.player.position.z, 60, 260) ||
      { x: this.player.position.x + 20, z: this.player.position.z, heading: 0 };
    const car = new Vehicle({
      type: 'super',
      x: start.x,
      z: start.z,
      heading: start.heading,
      color: 0xff2e88,
      world: this.world,
      isPlayer: false,
      lod: 'high',
    });
    this.scene.add(car.mesh);
    this.vehicles.push(car);
    c.car = car;
    c.carMarker = this.effects.marker(new THREE.Vector3(start.x, 0, start.z), {
      color: 0xff2e88,
      radius: 5,
      height: 9,
    });

    let prev = { x: start.x, z: start.z };
    for (let i = 0; i < 5; i++) {
      const pose = this.graph.spawnLane(prev.x, prev.z, 130, 380) || { x: prev.x + 80, z: prev.z };
      const marker = this.effects.marker(new THREE.Vector3(pose.x, 0, pose.z), {
        color: 0x40e2ff,
        radius: 9,
        height: 18,
      });
      marker.setActive(i === 0);
      c.checkpoints.push({ position: new THREE.Vector3(pose.x, 0, pose.z), marker });
      prev = { x: pose.x, z: pose.z };
    }
    c.phase = 'race_car';
    c.objective = 'Get in the marked car';
    c.checkpoints.forEach((cp, idx) => cp.marker.setActive(idx === 0));
  }

  /* -------------------------------- hostiles ------------------------------- */

  raycastHostiles(ox, oy, oz, dx, dy, dz, maxDist = 120) {
    let best = null;
    const len = Math.hypot(dx, dy, dz) || 1;
    const nx = dx / len;
    const ny = dy / len;
    const nz = dz / len;
    for (const h of this.hostiles) {
      if (!h.alive) continue;
      const cx = h.position.x - ox;
      const cy = h.position.y + 1.05 - oy;
      const cz = h.position.z - oz;
      const t = cx * nx + cy * ny + cz * nz;
      if (t < 0.5 || t > maxDist) continue;
      const px = cx - nx * t;
      const py = cy - ny * t;
      const pz = cz - nz * t;
      if (px * px + py * py + pz * pz > 0.55 * 0.55) continue;
      if (best && t >= best.t) continue;
      best = {
        hostile: h,
        t,
        headshot: oy + ny * t > h.position.y + 1.45,
        point: new THREE.Vector3(ox + nx * t, oy + ny * t, oz + nz * t),
        normal: new THREE.Vector3(-nx, 0.1, -nz).normalize(),
      };
    }
    return best;
  }

  damageHostile(hostile, amount, dir) {
    if (!hostile || !hostile.alive) return;
    hostile.health -= amount;
    if (dir) {
      hostile.position.x += (dir.x || 0) * 0.03;
      hostile.position.z += (dir.z || 0) * 0.03;
    }
    if (hostile.health <= 0) {
      hostile.alive = false;
      hostile.death = 0;
      this.state.stats.kills++;
      this.state.addXp(26);
      this.state.addCash(randInt(60, 180), 'Street pickup');
      this.audio?.play('cash', { volume: 0.3 });
      if (this.current) {
        this.current.hostilesLeft = Math.max(0, this.current.hostilesLeft - 1);
        if (this.current.hostilesLeft === 0) this._advance('leave');
      }
    }
  }

  _hostileFire(h) {
    if (!this.player || this.player.dead) return;
    const p = this.player;
    const dx = p.position.x - h.position.x;
    const dz = p.position.z - h.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 42) return;
    const blocked = this.city.raycastColliders(
      h.position.x,
      h.position.y + 1.4,
      h.position.z,
      dx / (dist || 1),
      0,
      dz / (dist || 1),
      dist - 0.5,
    );
    if (blocked) return;
    h.cooldown = rand(1.0, 1.9);
    _muzzle.set(h.position.x + Math.sin(h.heading) * 0.35, h.position.y + 1.4, h.position.z + Math.cos(h.heading) * 0.35);
    _target.set(p.position.x, p.position.y + 1.15, p.position.z);
    this.effects?.muzzleFlash(_muzzle, _v.copy(_target).sub(_muzzle).normalize(), 0xffd0a0);
    this.effects?.tracer(_muzzle, _target, 0xffd0a0, 0.05);
    this.audio?.play('gunshot_pistol', { position: _muzzle, volume: 0.6 });
    if (Math.random() < 0.36 && !p.inVehicle) {
      this.state.damage(rand(4, 10));
      this.effects?.impact(_target, { x: 0, y: 0.2, z: 0 }, 'flesh');
    }
  }

  /* --------------------------------- update -------------------------------- */

  update(dt) {
    this.time += dt;
    for (const c of this.contracts) {
      if (!c.available && c.cooldownUntil && this.time >= c.cooldownUntil) {
        c.available = true;
        c.cooldownUntil = 0;
      }
    }
    this._updateHostiles(dt);

    const c = this.current;
    if (!c) return;

    c.timer -= dt;
    if (c.timer <= 0) {
      this._fail('Out of time');
      return;
    }
    if (this.player.dead) {
      this._fail('You went down');
      return;
    }

    if (c.type === 'steal') this._updateSteal(dt);
    else if (c.type === 'eliminate') this._updateEliminate(dt);
    else this._updateRace(dt);
  }

  _updateSteal(dt) {
    const c = this.current;
    const p = this.player;
    if (c.car && c.car.destroyed) {
      this._fail('The car was destroyed');
      return;
    }
    if (!c.car) {
      this._fail('The car is gone');
      return;
    }
    if (c.phase === 'steal_car') {
      c.carMarker.group.position.set(c.car.position.x, 0, c.car.position.z);
      if (p.vehicle === c.car) {
        this._advance('deliver');
        c.carMarker.setActive(false);
        c.carMarker.dispose();
        c.carMarker = null;
        c.dropMarker.setActive(true);
        this.audio?.play('pickup');
      }
      return;
    }
    if (c.phase === 'deliver') {
      const d = Math.hypot(c.car.position.x - c.drop.x, c.car.position.z - c.drop.z);
      if (d < 8 && Math.abs(c.car.speed) < 5.5) {
        this._complete();
      }
      return;
    }
  }

  _updateEliminate(dt) {
    const c = this.current;
    if (c.phase === 'eliminate') {
      if (c.hostilesLeft <= 0) this._advance('leave');
      return;
    }
    if (c.phase === 'leave') {
      const d = Math.hypot(
        this.player.position.x - c.contract.x,
        this.player.position.z - c.contract.z,
      );
      c.objective = 'Leave the area';
      if (d > 70) this._complete();
    }
  }

  _updateRace(dt) {
    const c = this.current;
    if (!c.car || c.car.destroyed) {
      this._fail('The car was wrecked');
      return;
    }
    const cp = c.checkpoints[c.checkpoint];
    if (!cp) return;
    if (c.phase === 'race_car') {
      if (this.player.vehicle === c.car) {
        this._advance('race');
        c.carMarker?.setActive(false);
      }
      return;
    }
    const d = Math.hypot(c.car.position.x - cp.position.x, c.car.position.z - cp.position.z);
    if (d < 11) {
      cp.marker.setActive(false);
      c.checkpoint++;
      this.audio?.play('pickup', { volume: 0.7 });
      if (c.checkpoint >= c.checkpoints.length) {
        this._complete();
        return;
      }
      const next = c.checkpoints[c.checkpoint];
      next.marker.setActive(true);
      c.objective = `Reach checkpoint ${c.checkpoint + 1} / ${c.checkpoints.length}`;
      this.ui?.notify?.({
        title: `Checkpoint ${c.checkpoint} / ${c.checkpoints.length}`,
        text: `${Math.max(0, Math.round(c.timer))}s remaining`,
        icon: 'flag',
      });
    }
  }

  _updateHostiles(dt) {
    if (!this.hostiles.length) return;
    const p = this.player;
    for (let i = this.hostiles.length - 1; i >= 0; i--) {
      const h = this.hostiles[i];
      if (!h.alive) {
        h.death = (h.death || 0) + dt;
        const fall = Math.min(1, h.death * 2.4);
        h.mesh.rotation.z = fall * 1.5;
        h.mesh.position.y = this.city.groundHeightAt(h.position.x, h.position.z) - fall * 0.12;
        if (h.death > 6) {
          h.mesh.parent?.remove(h.mesh);
          this.hostiles.splice(i, 1);
        }
        continue;
      }
      const dx = p.position.x - h.position.x;
      const dz = p.position.z - h.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 150) continue;
      const desired = Math.atan2(dx, dz);
      h.heading = h.heading + angleDelta(h.heading, desired) * Math.min(1, dt * 5);
      h.mesh.rotation.y = h.heading;

      if (dist > 9 && dist < 120) {
        const nx = h.position.x + Math.sin(h.heading) * h.speed * dt;
        const nz = h.position.z + Math.cos(h.heading) * h.speed * dt;
        const resolved = this.city.resolveCircle(nx, nz, 0.4);
        h.position.x = resolved.x;
        h.position.z = resolved.z;
        h.position.y = damp(h.position.y, this.city.groundHeightAt(h.position.x, h.position.z), 10, dt);
        h.phase += dt * 9;
        this._animateHostile(h, true);
      } else {
        h.phase += dt * 2;
        this._animateHostile(h, false);
      }

      h.cooldown -= dt;
      if (h.cooldown <= 0 && dist < 42) this._hostileFire(h);
    }
  }

  _animateHostile(h, walking) {
    const b = h.bones;
    if (!b) return;
    const s = Math.sin(h.phase);
    if (walking) {
      if (b.thighL) b.thighL.rotation.x = s * 0.6;
      if (b.thighR) b.thighR.rotation.x = -s * 0.6;
      if (b.shinL) b.shinL.rotation.x = Math.max(0, -s) * 0.7;
      if (b.shinR) b.shinR.rotation.x = Math.max(0, s) * 0.7;
    } else if (b.thighL) {
      b.thighL.rotation.x = 0;
      b.thighR.rotation.x = 0;
    }
    if (b.armR) {
      b.armR.rotation.x = -1.35;
      b.armR.rotation.z = -0.1;
    }
    if (b.armL) {
      b.armL.rotation.x = -1.2;
      b.armL.rotation.z = 0.26;
    }
  }

  _advance(phase) {
    const c = this.current;
    if (!c) return;
    c.phase = phase;
    if (phase === 'deliver') c.objective = 'Deliver the car to the drop';
    else if (phase === 'leave') {
      c.objective = 'Leave the area';
      this.ui?.bigMessage?.({ title: 'AREA CLEAR', subtitle: 'Get out of sight', tone: 'good', duration: 2200 });
    } else if (phase === 'race') c.objective = 'Reach checkpoint 1 / 5';
  }

  /* ------------------------------- completion ------------------------------ */

  _complete() {
    const c = this.current;
    if (!c) return;
    const contract = c.contract;
    const bonus = Math.round(clamp(c.timer, 0, 90) * 12);
    const payout = contract.payout + bonus;
    this.state.addCash(payout, contract.title);
    this.state.addXp(contract.xp + 120);
    this.state.stats.missionsDone++;
    contract.available = false;
    contract.completed = true;
    contract.cooldownUntil = this.time + 30;
    this.ui?.bigMessage?.({
      title: 'CONTRACT COMPLETE',
      subtitle: `${contract.title} · $${payout.toLocaleString('en-US')} · +${contract.xp + 120} XP`,
      tone: 'good',
      duration: 3600,
    });
    this.audio?.play('mission_pass');
    this.audio?.play('cash', { volume: 0.7 });
    bus.emit(EV.MISSION_COMPLETE, { id: contract.id, payout, xp: contract.xp + 120 });
    this._cleanup();
  }

  _fail(reason) {
    const c = this.current;
    if (!c) return;
    this.state.stats.missionsFailed++;
    this.ui?.bigMessage?.({ title: 'CONTRACT FAILED', subtitle: reason, tone: 'bad', duration: 3000 });
    this.audio?.play('mission_fail');
    bus.emit(EV.MISSION_FAIL, { id: c.contract.id, reason });
    c.contract.available = false;
    c.contract.cooldownUntil = this.time + 12;
    this._cleanup();
  }

  /** Called by the lead when the player dies or quits mid-contract. */
  failActive(reason = 'Contract failed') {
    if (this.current) this._fail(reason);
  }

  abandon() {
    const c = this.current;
    if (!c) return;
    c.contract.available = false;
    c.contract.cooldownUntil = this.time + 8;
    this.ui?.notify?.({ title: 'Contract abandoned', text: c.contract.title, icon: 'phone' });
    this._cleanup();
  }

  _cleanup() {
    const c = this.current;
    if (c) {
      for (const m of [c.carMarker, c.dropMarker, c.areaMarker]) m?.dispose?.();
      for (const cp of c.checkpoints || []) cp.marker?.dispose?.();
      // Leave the car in the world if the player is driving it; otherwise remove it.
      if (c.car) {
        const v = c.car;
        if (this.player.vehicle === v) {
          // keep it: it becomes the player's ride
        } else {
          this.scene.remove(v.mesh);
          v.dispose?.();
          const idx = this.vehicles.indexOf(v);
          if (idx >= 0) this.vehicles.splice(idx, 1);
        }
      }
      this.current = null;
    }
    for (const h of this.hostiles) {
      h.mesh?.parent?.remove(h.mesh);
    }
    this.hostiles.length = 0;
  }

  dispose() {
    this._cleanup();
  }
}
