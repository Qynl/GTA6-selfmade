/**
 * Gunplay.
 *
 * Camera-ray hitscan with a real spread cone, rpm-accurate cadence, recoil kick,
 * tracers, muzzle light and hit routing into peds, police, mission hostiles,
 * vehicles and the static city. The camera ray is the authority so shots always
 * land where the crosshair points; the muzzle flash is cosmetic.
 */
import * as THREE from 'three';
import { input } from '../core/input.js';
import { clamp, rand } from '../core/mathx.js';
import { bus, EV } from '../core/events.js';

const _origin = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _point = new THREE.Vector3();
const _normal = new THREE.Vector3();
const _muzzle = new THREE.Vector3();
const _end = new THREE.Vector3();

export class CombatSystem {
  constructor({ scene, camera, player, state, city, peds, police, missions, effects, audio, ui, traffic }) {
    this.scene = scene;
    this.camera = camera;
    this.player = player;
    this.state = state;
    this.city = city;
    this.peds = peds;
    this.police = police;
    this.missions = missions;
    this.effects = effects;
    this.audio = audio;
    this.ui = ui;
    this.traffic = traffic;
    this.enabled = true;

    this.cooldown = 0;
    this.reloading = 0;
    this.reloadTime = 0;
    this.spread = 0;
    this.heat = 0;
    this.shots = 0;
    this.lastHitAt = 0;
    this._tmpV = new THREE.Vector3();
  }

  setEnabled(v) {
    this.enabled = !!v;
  }

  selectWeapon(id) {
    const ok = this.state.equip(id);
    if (!ok) {
      this.ui?.notify?.({
        title: 'Weapon locked',
        text: 'Reach a higher rank to unlock this weapon.',
        icon: 'lock',
      });
      return false;
    }
    this.reloading = 0;
    this.cooldown = 0.2;
    this.audio?.play('ui_click');
    return true;
  }

  reload() {
    const def = this.state.weaponDef;
    if (!def || !def.mag || def.melee) return;
    const ammo = this.state.ammoState;
    if (this.reloading > 0 || ammo.mag >= def.mag || ammo.reserve <= 0) return;
    this.reloading = (this.state.weapon === 'shotgun' ? 2.4 : 1.55);
    this.reloadTime = this.reloading;
    this.audio?.play('reload', { position: this.player.position });
  }

  update(dt) {
    const p = this.player;
    if (!p || p.dead) return;

    if (this.reloading > 0) {
      this.reloading -= dt;
      if (this.reloading <= 0) {
        this.reloading = 0;
        this.state.reload();
      }
    }

    this.cooldown = Math.max(0, this.cooldown - dt);
    this.heat = Math.max(0, this.heat - dt * 0.12);
    const recovery = 0.075;
    this.spread = Math.max(0, this.spread - recovery * dt);

    if (!this.enabled) return;

    if (input.justPressed('weapon1')) this.selectWeapon('pistol');
    if (input.justPressed('weapon2')) {
      const next = this.state.unlocked.includes('smg')
        ? this.state.weapon === 'smg'
          ? this.state.unlocked.includes('shotgun')
            ? 'shotgun'
            : 'smg'
          : 'smg'
        : 'smg';
      this.selectWeapon(next);
    }
    if (input.justPressed('unarmed')) this.selectWeapon('unarmed');
    if (input.justPressed('reload')) this.reload();

    if (this.reloading > 0) return;

    const def = this.state.weaponDef;
    const wantFire = def.auto ? input.down('fire') : input.justPressed('fire');
    if (wantFire) this._fire(def);
  }

  _fire(def) {
    const p = this.player;
    if (this.cooldown > 0) return;

    if (def.melee) {
      this.cooldown = 60 / def.rpm;
      this._melee(def);
      return;
    }

    if (this.state.ammoState.mag <= 0) {
      this.audio?.play('dryfire', { position: p.position, volume: 0.5 });
      this.reload();
      return;
    }
    if (!this.state.consumeAmmo()) return;

    this.cooldown = 60 / def.rpm;
    this.shots++;
    this.spread = Math.min(0.12, this.spread + def.spread * 1.35 + 0.004);

    // Muzzle / camera kick.
    p.kickRecoil?.(def.pellets > 1 ? 1.6 : 0.85);
    if (!p.inVehicle) p.camPitch = clamp((p.camPitch || 0) - 0.006, -0.42, 0.95);

    const { origin, dir } = p.getAimRay(_origin, _dir);
    const muzzle = p.inVehicle
      ? _muzzle.copy(origin).addScaledVector(dir, 1.2).add(new THREE.Vector3(0, -0.25, 0))
      : p.getMuzzle(_muzzle);

    this.effects?.muzzleFlash(muzzle, dir, def.tracerColor || 0xffd9a0);
    this.audio?.play(`gunshot_${this.state.weapon}`, {
      position: p.position,
      volume: p.inVehicle ? 0.55 : 1,
    });
    if (!p.inVehicle) this.effects?.shellCasing(muzzle, dir);

    const pellets = def.pellets || 1;
    for (let i = 0; i < pellets; i++) {
      const spread = pellets > 1 ? def.spread * 1.6 : this.spread;
      const sx = rand(-1, 1) * spread;
      const sy = rand(-1, 1) * spread;
      // Build a perpendicular basis for cone sampling.
      const right = this._right || (this._right = new THREE.Vector3());
      const up = this._up || (this._up = new THREE.Vector3());
      right.set(dir.z, 0, -dir.x).normalize();
      up.crossVectors(right, dir).normalize();
      _end
        .copy(dir)
        .addScaledVector(right, sx)
        .addScaledVector(up, sy)
        .normalize();

      const hit = this._trace(_origin, _end, def.range, def);
      const dist = hit ? hit.t : def.range;
      const endpoint = new THREE.Vector3().copy(_origin).addScaledVector(_end, dist);
      this.effects?.tracer(muzzle, endpoint, def.tracerColor || 0xffe1a8, pellets > 1 ? 0.04 : 0.055);
      if (hit) {
        this._applyHit(hit, def, _end);
      }
    }

    // Heat: sustained public gunfire brings the police.
    this.heat += 0.16;
    if (this.heat >= 1) {
      this.heat = 0;
      if (this.state.wanted < 3) this.state.raiseWanted(1);
      this.peds?.alertGunshot?.(p.position.x, p.position.z);
    }
    if (this.shots % 9 === 0) this.peds?.alertGunshot?.(p.position.x, p.position.z);
  }

  _melee(def) {
    const p = this.player;
    this.audio?.play('whoosh', { position: p.position, volume: 0.5 });
    const origin = p.position;
    const fx = Math.sin(p.heading);
    const fz = Math.cos(p.heading);
    const targetX = origin.x + fx * 1.4;
    const targetZ = origin.z + fz * 1.4;
    const hit = this.peds?.nearest?.(targetX, targetZ, 1.8);
    if (hit) {
      hit.hit?.(def.damage, { x: fx, z: fz });
      this.ui?.hitmarker?.('hit');
      this.effects?.impact(
        { x: hit.x, y: 1.2, z: hit.z },
        { x: -fx, y: 0.2, z: -fz },
        'flesh',
      );
      this.audio?.play('hit_flesh', { position: origin });
      if (!hit.alive) {
        this.ui?.hitmarker?.('kill');
        this.state.addXp(14);
        this.state.stats.kills++;
      }
    }
    p.kickRecoil?.(0.5);
  }

  /** Raycast the whole world, returning the nearest damageable hit. */
  _trace(origin, dir, range, def) {
    let best = null;
    const consider = (hit, kind) => {
      if (!hit) return;
      const t = hit.t ?? range;
      if (!best || t < best.t) best = { ...hit, kind, t };
    };

    const pedHit = this.peds?.raycast?.(origin.x, origin.y, origin.z, dir.x, dir.y, dir.z, range);
    if (pedHit) {
      const t = pedHit.t ?? pedHit.distance ?? range;
      const point = pedHit.point
        ? new THREE.Vector3(pedHit.point.x, pedHit.point.y, pedHit.point.z)
        : new THREE.Vector3().copy(origin).addScaledVector(dir, t);
      consider({ ...pedHit, t, point }, 'ped');
    }

    const officerHit = this.police?.raycast?.(origin.x, origin.y, origin.z, dir.x, dir.y, dir.z, range);
    if (officerHit) consider({ ...officerHit, point: officerHit.point || this._point.clone() }, 'officer');

    const hostileHit = this.missions?.raycastHostiles?.(origin.x, origin.y, origin.z, dir.x, dir.y, dir.z, range);
    if (hostileHit) consider({ ...hostileHit, point: hostileHit.point || this._point.clone() }, 'hostile');

    // Vehicles (police cruisers and any car near the ray).
    const cars = [];
    if (this.police?.cars) cars.push(...this.police.cars);
    if (this.traffic?.cars) for (const c of this.traffic.cars) if (c.vehicle) cars.push(c.vehicle);
    for (const v of cars) {
      if (!v || !v.position) continue;
      const cx = v.position.x;
      const cy = v.position.y + 0.75;
      const cz = v.position.z;
      const ox = cx - origin.x;
      const oy = cy - origin.y;
      const oz = cz - origin.z;
      const t = ox * dir.x + oy * dir.y + oz * dir.z;
      if (t < 0 || t > range) continue;
      const px = origin.x + dir.x * t;
      const py = origin.y + dir.y * t;
      const pz = origin.z + dir.z * t;
      const d2 = (px - cx) ** 2 + (py - cy) ** 2 + (pz - cz) ** 2;
      if (d2 < 2.6 * 2.6) {
        consider(
          {
            t,
            vehicle: v,
            point: new THREE.Vector3(px, py, pz),
            normal: new THREE.Vector3(-dir.x, 0.3, -dir.z).normalize(),
          },
          'vehicle',
        );
      }
    }

    const worldHit = this.city?.raycastColliders?.(
      origin.x, origin.y, origin.z, dir.x, dir.y, dir.z, range,
    );
    if (worldHit) {
      consider(
        {
          t: worldHit.t,
          point: new THREE.Vector3(worldHit.x, worldHit.y, worldHit.z),
          normal: new THREE.Vector3(worldHit.nx || 0, 0.1, worldHit.nz || 0).normalize(),
        },
        'world',
      );
    }

    return best;
  }

  _applyHit(hit, def, dir) {
    const damage = def.damage * (hit.headshot ? def.headshot || 2 : 1);
    const point = hit.point || this._point;
    const normal = hit.normal || _normal.set(-dir.x, 0.05, -dir.z).normalize();

    switch (hit.kind) {
      case 'ped': {
        const ped = hit.ped;
        if (this.peds?.damageAt) {
          this.peds.damageAt(point.x, point.z, 1.15, damage, dir, ped);
        } else {
          ped?.hit?.(damage, dir);
        }
        this.effects?.impact(point, normal, 'flesh');
        this.audio?.play('hit_flesh', { position: point });
        this.ui?.hitmarker?.(hit.headshot ? 'head' : 'hit');
        if (ped && ped.alive === false) {
          this.ui?.hitmarker?.('kill');
          this.state.addXp(16);
          this.state.stats.kills++;
        }
        break;
      }
      case 'officer': {
        this.police?.damageOfficer?.(hit.officer, damage, dir);
        this.effects?.impact(point, normal, 'flesh');
        this.audio?.play('hit_flesh', { position: point });
        this.ui?.hitmarker?.(hit.headshot ? 'head' : 'hit');
        this.state.raiseWanted(1);
        break;
      }
      case 'hostile': {
        this.missions?.damageHostile?.(hit.hostile, damage, dir);
        this.effects?.impact(point, normal, 'flesh');
        this.audio?.play('hit_flesh', { position: point });
        this.ui?.hitmarker?.(hit.headshot ? 'head' : 'hit');
        break;
      }
      case 'vehicle': {
        const v = hit.vehicle;
        if (v?.applyDamage) v.applyDamage(damage * 1.4);
        else if (v?.damage) v.damage(damage * 1.4);
        this.effects?.impact(point, normal, 'metal');
        this.audio?.play('hit_metal', { position: point });
        this.ui?.hitmarker?.('hit');
        break;
      }
      default: {
        this.effects?.impact(point, normal, 'concrete');
        this.audio?.play('hit_metal', { position: point, volume: 0.35 });
        break;
      }
    }
  }

  dispose() {
    this.enabled = false;
  }
}
