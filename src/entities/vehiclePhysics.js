/**
 * Vehicle dynamics: a readable arcade-sim hybrid.
 *
 * Model
 * -----
 * - Longitudinal: engine force from a torque curve, 6-speed automatic gearbox
 *   with hysteresis, aero drag + rolling resistance, brakes.
 * - Lateral: the chassis yaws from a bicycle-model steering angle, clamped by the
 *   available lateral grip, while lateral velocity decays at a grip-dependent
 *   rate. The handbrake drops rear grip so the car rotates and drifts.
 * - Collision: three swept circles along the car body against world OBBs, with
 *   position integration sub-stepped so nothing tunnels at 200 km/h.
 * - Everything runs at a fixed 1/60 s step with a max of 4 sub-steps.
 *
 * Input convention: `input.throttle` is -1..1 (negative means brake-then-reverse),
 * `input.brake` is 0..1, `input.steer` is -1..1 (positive = right), `handbrake`
 * is a boolean. This makes W/S and pad triggers both easy to map.
 */
import * as THREE from 'three';
import { clamp, damp, dampAngle, lerp } from '../core/mathx.js';
import { buildVehicleMesh, VEHICLE_SPECS } from './vehicleModels.js';

const STEP = 1 / 60;
const MAX_STEPS = 4;
const GEAR_FRACTIONS = [0.19, 0.34, 0.49, 0.65, 0.82, 1.0];
const COLLISION_CELL = 24;
const WHEEL_CONTACT = new THREE.Vector3();

/** Collider spatial hashes are shared by every vehicle using the same array. */
const HASH_CACHE = new WeakMap();

const EMPTY_WORLD = {
  colliders: [],
  groundHeightAt: () => 0,
  bounds: { minX: -Infinity, maxX: Infinity, minZ: -Infinity, maxZ: Infinity },
};

export class Vehicle {
  constructor({
    type = 'sedan',
    x = 0,
    z = 0,
    heading = 0,
    color,
    world,
    isPlayer = false,
    lod = 'high',
  } = {}) {
    this.type = VEHICLE_SPECS[type] ? type : 'sedan';
    this.spec = VEHICLE_SPECS[this.type];
    this.isPlayer = isPlayer;
    this.world = world || EMPTY_WORLD;

    // Traffic defaults to the cheap LOD; the player and police run high detail.
    const detailed = isPlayer || this.type === 'police' || lod === 'high';
    const model = buildVehicleMesh(this.type, color, { lod: detailed ? 'high' : 'low' });
    this.model = model;
    this.mesh = model.group;
    this.mesh.userData.vehicle = this;

    this.position = new THREE.Vector3(x, 0, z);
    this.velocity = new THREE.Vector3();
    this.heading = heading;
    this.speed = 0;
    this.steerAngle = 0;
    this.speedKph = 0;

    this.health = 1000;
    this.maxHealth = 1000;
    this.destroyed = false;
    this.smoke = 0;
    this.lastImpact = 0;
    this.impactCooldown = 0;

    this.input = { throttle: 0, brake: 0, steer: 0, handbrake: false };
    this.gear = 1;
    this.rpm = 900;
    this.wheelSpin = 0;
    this.throttleSmooth = 0;
    this.braking = false;
    this.reversing = false;
    this.headlightsOn = true;
    this.sirenOn = false;
    this.kinematic = false;
    this.name = this.spec.name;

    this._acc = 0;
    this._elapsed = 0;
    this._shiftTimer = 0;
    this._prevLong = 0;
    this._longAccel = 0;
    this._latAccel = 0;
    this._roll = 0;
    this._pitch = 0;
    this._suspension = 0;
    this._bump = 0;
    this.groundY = 0;
    this._fwd = new THREE.Vector3(0, 0, 1);
    this._right = new THREE.Vector3(1, 0, 0);
    this._hash = null;
    this._hashSource = null;
    this._lastColliderCount = -1;
    this._beamLights = null;

    this.paintBase = new THREE.Color(color ?? this.spec.palette[0]);
    this.paintDamage = 0;

    this.setPose(x, z, heading);
    this._applyLightState();
  }

  /* ------------------------------- lifecycle ------------------------------ */

  setPose(x, z, heading = this.heading) {
    this.position.set(x, 0, z);
    const gy = this.world.groundHeightAt ? this.world.groundHeightAt(x, z) : 0;
    this.position.y = gy;
    this.groundY = gy;
    this.heading = heading;
    this.velocity.set(0, 0, 0);
    this.speed = 0;
    this.steerAngle = 0;
    this.gear = 1;
    this.rpm = 900;
    this._acc = 0;
    this._prevLong = 0;
    this._longAccel = 0;
    this._latAccel = 0;
    this.syncMesh();
  }

  setKinematic(on) {
    const wasKinematic = this.kinematic;
    this.kinematic = !!on;
    if (this.kinematic) {
      this._acc = 0;
      this.input.throttle = 0;
      this.input.brake = 0;
      this._lastMeshX = this.mesh.position.x;
      this._lastMeshZ = this.mesh.position.z;
      this._lastMeshHeading = this.mesh.rotation.y;
    } else if (wasKinematic) {
      // Traffic drives the mesh directly; adopt its transform so a stolen car
      // continues from where it was standing instead of teleporting.
      this.position.set(this.mesh.position.x, this.mesh.position.y, this.mesh.position.z);
      this.heading = this.mesh.rotation.y;
      this.velocity.set(0, 0, 0);
      this.speed = 0;
      this.groundY = this.position.y;
      // The AI suspended each wheel independently against the hill. Hand the
      // car back with its stock ride height, or those hill offsets freeze on
      // flat ground and a carjacked cape car rolls on three wheels.
      this.resetWheelSuspension();
      this._slopePitch = 0;
      this._slopeRoll = 0;
      if (this.mesh) {
        this.mesh.rotation.x = 0;
        this.mesh.rotation.z = 0;
      }
      this._acc = 0;
      this._prevLong = 0;
      this._longAccel = 0;
      this._latAccel = 0;
      this.gear = 1;
      this.rpm = 950;
    }
  }

  syncMesh() {
    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = this.heading;
  }

  getSpeedKph() {
    return Math.abs(this.speed) * 3.6;
  }

  /** Read and clear the last collision impact speed (m/s). */
  consumeImpact() {
    const v = this.lastImpact;
    this.lastImpact = 0;
    return v;
  }

  get forward() {
    return { x: Math.sin(this.heading), z: Math.cos(this.heading) };
  }

  /* -------------------------------- damage -------------------------------- */

  applyDamage(amount) {
    if (!Number.isFinite(amount) || amount <= 0) {
      return { destroyed: this.destroyed, impact: 0 };
    }
    const before = this.health;
    this.health = Math.max(0, this.health - amount);
    const impact = before - this.health;
    this.paintDamage = clamp(1 - this.health / this.maxHealth, 0, 1);
    if (this.health <= 0 && !this.destroyed) {
      this.destroyed = true;
      this.velocity.set(0, 0, 0);
      this.speed = 0;
      this.input.throttle = 0;
      this.input.brake = 0;
    }
    return { destroyed: this.destroyed, impact };
  }

  repair() {
    this.health = this.maxHealth;
    this.destroyed = false;
    this.paintDamage = 0;
    this.smoke = 0;
    this._applyPaintDamage();
  }

  _applyPaintDamage() {
    const mat = this.model.materials?.paint;
    if (!mat) return;
    const dmg = clamp(this.paintDamage, 0, 1);
    const soot = new THREE.Color(0x15171a);
    mat.color.copy(this.paintBase).lerp(soot, dmg * 0.72);
    mat.roughness = lerp(0.3, 0.85, dmg);
    mat.emissive?.setRGB(0, 0, 0);
  }

  /* -------------------------------- update -------------------------------- */

  update(dt) {
    if (!this.mesh) return;
    const frameDt = clamp(dt || 0, 0.0001, 0.1);
    this._elapsed += frameDt;

    if (this.kinematic) {
      // The AI controller owns the transform. Derive wheel motion from how far
      // the mesh actually moved so traffic wheels still spin and steer.
      const dx = this.mesh.position.x - (this._lastMeshX ?? this.mesh.position.x);
      const dz = this.mesh.position.z - (this._lastMeshZ ?? this.mesh.position.z);
      const moved = Math.hypot(dx, dz);
      const heading = this.mesh.rotation.y;
      const dHeading = heading - (this._lastMeshHeading ?? heading);
      this._lastMeshX = this.mesh.position.x;
      this._lastMeshZ = this.mesh.position.z;
      this._lastMeshHeading = heading;
      const v = this.speed || moved / Math.max(0.0001, frameDt);
      for (const w of this.model.wheels) {
        w.mesh.rotation.x += (v / Math.max(0.1, w.radius)) * frameDt * Math.sign(this.speed || 1);
        if (w.front) {
          w.steerGroup.rotation.y = dampAngle(
            w.steerGroup.rotation.y,
            clamp(dHeading * 9, -0.5, 0.5),
            8,
            frameDt,
          );
        }
      }
      this._updateSmoke(frameDt);
      return;
    }

    this._acc += frameDt;
    let steps = 0;
    while (this._acc >= STEP && steps < MAX_STEPS) {
      this._step(STEP);
      this._acc -= STEP;
      steps++;
    }
    if (steps >= MAX_STEPS) this._acc = 0;

    this.backfire = Math.max(0, (this.backfire || 0) - frameDt);
    this._visual(frameDt);
    this._updateLights(frameDt);
    this._updateSmoke(frameDt);
  }

  _step(h) {
    const s = this.spec;
    let throttle = clamp(this.input.throttle || 0, -1, 1);
    let brake = clamp(this.input.brake || 0, 0, 1);
    const steer = clamp(this.input.steer || 0, -1, 1);
    const handbrake = !!this.input.handbrake;

    if (this.destroyed) {
      throttle = 0;
      brake = Math.max(brake, 0.35);
    }

    // Negative throttle while rolling forward is a brake, not reverse.
    if (throttle < 0 && this.speed > 0.5) {
      brake = Math.max(brake, -throttle);
      throttle = 0;
    }

    this.throttleSmooth = damp(this.throttleSmooth, throttle, 9, h);
    this.braking = brake > 0.12 || (throttle < 0 && this.speed > 0.3);

    const sinH = Math.sin(this.heading);
    const cosH = Math.cos(this.heading);
    this._fwd.set(sinH, 0, cosH);
    this._right.set(cosH, 0, -sinH);

    let vLong = this.velocity.dot(this._fwd);
    let vLat = this.velocity.dot(this._right);

    // --- engine -----------------------------------------------------------
    let force = 0;
    if (throttle > 0.001) {
      const ratio = clamp(vLong / s.topSpeed, 0, 1);
      const torque = 1 - 0.62 * ratio * ratio;
      force = throttle * s.accel * torque;
    } else if (throttle < -0.001 && vLong < 0.5) {
      const revRatio = clamp(-vLong / 12, 0, 1);
      force = throttle * s.accel * 0.5 * (1 - revRatio * 0.75);
    }
    vLong += force * h;

    // --- brakes -----------------------------------------------------------
    if (brake > 0) {
      const dv = brake * s.brake * h;
      if (Math.abs(vLong) <= dv) vLong = 0;
      else vLong -= Math.sign(vLong) * dv;
    }
    // The handbrake scrubs some speed but keeps momentum for the slide.
    if (handbrake) vLong *= Math.max(0, 1 - 0.22 * h);

    // --- drag + rolling resistance ---------------------------------------
    if (Math.abs(vLong) > 0.05) {
      const drag = 0.00095 * vLong * Math.abs(vLong);
      const rolling = 0.32 * Math.sign(vLong);
      vLong -= (drag + rolling) * h;
    } else if (!throttle) {
      vLong = 0;
    }

    // --- steering + yaw ---------------------------------------------------
    const speedAbs = Math.abs(vLong);
    const maxSteer = lerp(0.6, 0.12, clamp(speedAbs / 42, 0, 1));
    const steerTarget = steer * maxSteer * (handbrake ? 1.12 : 1);
    this.steerAngle = damp(this.steerAngle, steerTarget, 12, h);

    let yawRate = (vLong / Math.max(1.4, s.wheelbase)) * Math.tan(this.steerAngle);
    if (handbrake) yawRate *= 1.5;
    const latMax = s.grip * 1.2;
    const yawLimit = latMax / Math.max(4.5, speedAbs);
    yawRate = clamp(yawRate, -yawLimit, yawLimit);
    this.heading += yawRate * h;

    // --- lateral grip -----------------------------------------------------
    const gripLat = handbrake ? s.grip * 0.26 : s.grip * 1.05;
    // Slight loss of grip with speed keeps high-speed cornering alive.
    const gripScale = 1 - 0.28 * clamp(speedAbs / s.topSpeed, 0, 1);
    vLat *= Math.exp(-gripLat * gripScale * h);
    if (handbrake && speedAbs > 4) {
      // Kick the tail out so the handbrake is usable, not just a brake.
      vLat -= steer * speedAbs * 0.9 * h;
    }
    vLat = clamp(vLat, -16, 16);

    // --- recompose + integrate -------------------------------------------
    this.velocity.set(
      sinH * vLong + cosH * vLat,
      0,
      cosH * vLong - sinH * vLat,
    );

    this.speed = vLong;
    this.speedKph = Math.abs(vLong) * 3.6;

    const dist = Math.hypot(this.velocity.x, this.velocity.z) * h;
    const subMoves = Math.min(5, Math.max(1, Math.ceil(dist / 0.32)));
    const subH = h / subMoves;
    for (let i = 0; i < subMoves; i++) {
      this.position.x += this.velocity.x * subH;
      this.position.z += this.velocity.z * subH;
      this._resolveCollisions();
    }

    this._clampBounds();

    // --- ground / curb ----------------------------------------------------
    const gy = this.world.groundHeightAt
      ? this.world.groundHeightAt(this.position.x, this.position.z)
      : 0;
    const dh = gy - this.groundY;
    if (Math.abs(dh) > 0.02) {
      this._bump = clamp(Math.abs(dh) * 0.8, 0, 0.08);
      // Hitting a curb at speed costs a little speed and rattles the car.
      if (dh > 0 && speedAbs > 6) this.speed *= 0.985;
    }
    this.groundY = gy;
    // Slope grounding must be tight: at 100 km/h up a 10 % grade the old
    // 14 Hz damping left the car 0.3 m buried in the hill. Curbs still get a
    // tiny amount of smoothing from the damp, but the body now stays on soil.
    this.position.y = damp(this.position.y, gy, 34, h);
    // Damping alone leaves a fast car 10–15 cm under a climbing road. The body
    // origin is the tyre contact reference, so never let it fall below the
    // sampled ground; the slope pitch/roll samples the four wheels separately.
    if (this.position.y < gy - 0.002) this.position.y = gy;

    // --- acceleration bookkeeping (for body roll/pitch) -------------------
    this._longAccel = damp(this._longAccel, (vLong - this._prevLong) / h, 8, h);
    this._latAccel = damp(this._latAccel, yawRate * vLong, 10, h);
    this._prevLong = vLong;

    this._updateGearbox(h, vLong);
    this.impactCooldown = Math.max(0, this.impactCooldown - h);
    if (this.destroyed) {
      this.velocity.multiplyScalar(Math.max(0, 1 - 2.2 * h));
      this.speed = this.velocity.dot(this._fwd);
    }
  }

  _updateGearbox(h, vLong) {
    const s = this.spec;
    this._shiftTimer = Math.max(0, this._shiftTimer - h);
    const absV = Math.abs(vLong);
    const frac = clamp(absV / s.topSpeed, 0, 1.1);

    if (this.destroyed) {
      this.rpm = damp(this.rpm, 0, 2, h);
      return;
    }

    if (vLong < -0.5) {
      this.gear = 'R';
      this.reversing = true;
      this.rpm = 900 + clamp(absV / 12, 0, 1) * 3600;
      return;
    }
    this.reversing = false;
    if (this.gear === 'R') this.gear = 1;

    let g = typeof this.gear === 'number' ? this.gear : 1;
    const previousGear = g;
    if (this._shiftTimer <= 0) {
      if (g < 6 && frac > GEAR_FRACTIONS[g - 1] * 0.97) {
        g++;
        this._shiftTimer = 0.34;
        this.shiftFlash = 0.18;
      } else if (g > 1 && frac < GEAR_FRACTIONS[g - 2] * 0.9) {
        g--;
        this._shiftTimer = 0.42;
      }
    }
    if (g < previousGear && (this.type === 'coupe' || this.type === 'super' || this.type === 'police')) {
      this.backfire = 0.22; // consumed by the effects/audio layer
    }
    this.gear = g;

    const hi = GEAR_FRACTIONS[g - 1];
    const lo = g > 1 ? GEAR_FRACTIONS[g - 2] : 0;
    const t = clamp((frac - lo) / Math.max(0.001, hi - lo), 0, 1);
    const targetRpm = 950 + t * 6300 + (this.throttleSmooth > 0.2 && absV < 2 ? 250 : 0);
    this.rpm = damp(this.rpm, targetRpm, 9, h);
  }

  _clampBounds() {
    const b = this.world.bounds;
    if (!b) return;
    if (this.position.x < b.minX) {
      this.position.x = b.minX;
      this.velocity.x = Math.abs(this.velocity.x) * 0.2;
    } else if (this.position.x > b.maxX) {
      this.position.x = b.maxX;
      this.velocity.x = -Math.abs(this.velocity.x) * 0.2;
    }
    if (this.position.z < b.minZ) {
      this.position.z = b.minZ;
      this.velocity.z = Math.abs(this.velocity.z) * 0.2;
    } else if (this.position.z > b.maxZ) {
      this.position.z = b.maxZ;
      this.velocity.z = -Math.abs(this.velocity.z) * 0.2;
    }
  }

  /* ------------------------------- collision ------------------------------ */

  _buildHash() {
    const colliders = this.world.colliders || [];
    if (this._hash && this._hashSource === colliders && this._lastColliderCount === colliders.length) {
      return;
    }
    const cached = HASH_CACHE.get(colliders);
    if (cached && cached.count === colliders.length) {
      this._hash = cached.hash;
      this._hashSource = colliders;
      this._lastColliderCount = colliders.length;
      return;
    }
    const hash = new Map();
    for (let i = 0; i < colliders.length; i++) {
      const b = colliders[i];
      if (!b || !Number.isFinite(b.x) || !Number.isFinite(b.z)) continue;
      if ((b.y1 ?? 100) < 0.25) continue;
      if ((b.y0 ?? 0) > 2.7) continue;
      const hw = b.hw ?? 1;
      const hd = b.hd ?? 1;
      const gx0 = Math.floor((b.x - hw - 2) / COLLISION_CELL);
      const gx1 = Math.floor((b.x + hw + 2) / COLLISION_CELL);
      const gz0 = Math.floor((b.z - hd - 2) / COLLISION_CELL);
      const gz1 = Math.floor((b.z + hd + 2) / COLLISION_CELL);
      for (let gx = gx0; gx <= gx1; gx++) {
        for (let gz = gz0; gz <= gz1; gz++) {
          const key = (gx + 512) * 1024 + (gz + 512);
          let cell = hash.get(key);
          if (!cell) {
            cell = [];
            hash.set(key, cell);
          }
          cell.push(b);
        }
      }
    }
    HASH_CACHE.set(colliders, { hash, count: colliders.length });
    this._hash = hash;
    this._hashSource = colliders;
    this._lastColliderCount = colliders.length;
  }

  _resolveCollisions() {
    this._buildHash();
    if (!this._hash || this._hash.size === 0) return;

    const s = this.spec;
    const radius = s.width * 0.47;
    const offsets = [s.length * 0.34, 0, -s.length * 0.34];
    const sinH = Math.sin(this.heading);
    const cosH = Math.cos(this.heading);

    for (const off of offsets) {
      const cx = this.position.x + sinH * off;
      const cz = this.position.z + cosH * off;
      const gx = Math.floor(cx / COLLISION_CELL);
      const gz = Math.floor(cz / COLLISION_CELL);
      const key = (gx + 512) * 1024 + (gz + 512);
      const cell = this._hash.get(key);
      if (!cell) continue;
      for (let i = 0; i < cell.length; i++) {
        const b = cell[i];
        const rot = b.rot || 0;
        const c = Math.cos(-rot);
        const sn = Math.sin(-rot);
        let lx = (cx - b.x) * c - (cz - b.z) * sn;
        let lz = (cx - b.x) * sn + (cz - b.z) * c;
        const hw = b.hw ?? 1;
        const hd = b.hd ?? 1;
        const px = clamp(lx, -hw, hw);
        const pz = clamp(lz, -hd, hd);
        let nx = lx - px;
        let nz = lz - pz;
        let d = Math.hypot(nx, nz);
        if (d >= radius) continue;

        if (d < 0.0001) {
          // Centre is inside the box: exit along the shallowest axis.
          const toX = hw - Math.abs(lx);
          const toZ = hd - Math.abs(lz);
          if (toX < toZ) {
            nx = lx >= 0 ? 1 : -1;
            nz = 0;
          } else {
            nx = 0;
            nz = lz >= 0 ? 1 : -1;
          }
          d = 0;
        } else {
          nx /= d;
          nz /= d;
        }
        const pen = radius - d;
        // rotate normal back into world space
        const wx = nx * Math.cos(rot) - nz * Math.sin(rot);
        const wz = nx * Math.sin(rot) + nz * Math.cos(rot);

        this.position.x += wx * pen;
        this.position.z += wz * pen;

        const vn = this.velocity.x * wx + this.velocity.z * wz;
        if (vn < 0) {
          const impact = -vn;
          this.velocity.x -= wx * vn * 1.18;
          this.velocity.z -= wz * vn * 1.18;
          this.velocity.multiplyScalar(0.94);
          if (impact > 1.4 && this.impactCooldown <= 0) {
            this.impactCooldown = 0.22;
            this.lastImpact = impact;
            const dmg = impact * 5.2 + Math.max(0, impact - 12) * 8;
            this.applyDamage(dmg);
            this._impactAge = 0;
          }
        }
      }
    }

    // Other vehicles (traffic, police) can be registered as soft circles.
    const dyn = this.world.dynamicColliders;
    if (dyn && dyn.length) {
      for (let i = 0; i < dyn.length; i++) {
        const o = dyn[i];
        if (!o || o.vehicle === this) continue;
        const dx = this.position.x - o.x;
        const dz = this.position.z - o.z;
        const minD = radius + (o.r || 1.1);
        const d2 = dx * dx + dz * dz;
        if (d2 > minD * minD || d2 < 1e-6) continue;
        const d = Math.sqrt(d2);
        const nx = dx / d;
        const nz = dz / d;
        const pen = minD - d;
        this.position.x += nx * pen;
        this.position.z += nz * pen;
        const vn = this.velocity.x * nx + this.velocity.z * nz;
        if (vn < 0) {
          this.velocity.x -= nx * vn * 1.05;
          this.velocity.z -= nz * vn * 1.05;
          if (-vn > 2.5) this.applyDamage(-vn * 2.4);
        }
      }
    }
  }

  /* -------------------------------- visuals ------------------------------- */

  _spinWheels(dt) {
    const v = this.kinematic ? this.speed : this.velocity.dot(this._fwd);
    for (const w of this.model.wheels) {
      w.mesh.rotation.x += (v / Math.max(0.1, w.radius)) * dt;
    }
  }

  /** Restore the stock wheel-arch ride height, cancelling AI suspension travel. */
  resetWheelSuspension() {
    if (!this.model?.wheels) return;
    for (const w of this.model.wheels) {
      const steer = w?.steerGroup;
      if (steer && steer.userData.baseY !== undefined) steer.position.y = steer.userData.baseY;
    }
    this.mesh?.updateMatrixWorld(true);
  }

  /**
   * Pitch and roll the whole car against the height field. Shared by player
   * driving and by AI traffic: a kinematic cape car must still sit on the
   * grade instead of floating flat over a 10 % climb.
   */
  alignToGround(dt = 1 / 60) {
    if (!this.mesh || !this.world?.groundHeightAt) return;
    const s = this.spec;
    const heading = this.mesh.rotation.y;
    const fx = Math.sin(heading);
    const fz = Math.cos(heading);
    const rx = Math.cos(heading);
    const rz = -Math.sin(heading);
    const wb = Math.max(2.2, s.wheelbase || s.length * 0.55);
    const track = Math.max(1.3, s.width * 0.82);
    const gh = this.world.groundHeightAt;
    const cx = this.mesh.position.x;
    const cz = this.mesh.position.z;
    const hFront = gh(cx + fx * wb * 0.5, cz + fz * wb * 0.5);
    const hRear = gh(cx - fx * wb * 0.5, cz - fz * wb * 0.5);
    const hRight = gh(cx + rx * track * 0.5, cz + rz * track * 0.5);
    const hLeft = gh(cx - rx * track * 0.5, cz - rz * track * 0.5);
    const pitch = Math.atan2(hFront - hRear, wb);
    const roll = Math.atan2(hRight - hLeft, track);
    // A kinematic AI car is driven by a lane station every frame; a 7 Hz
    // suspension filter lags a 10 % switchback by up to 0.3 m at the wheels.
    // Traffic follows the sampled road plane immediately; the player keeps the
    // softer filter so kerbs and impacts still have suspension travel.
    if (this.kinematic) {
      this._slopePitch = pitch;
      this._slopeRoll = roll;
    } else {
      this._slopePitch = damp(this._slopePitch || 0, pitch, 7, dt);
      this._slopeRoll = damp(this._slopeRoll || 0, roll, 7, dt);
    }
    // Positive X rotation lowers +Z, so a nose-up grade needs a negative X.
    this.mesh.rotation.x = -this._slopePitch;
    this.mesh.rotation.z = this._slopeRoll;

    // A single body plane cannot follow a cambered switchback exactly. The
    // lane car gets four independent suspension heights, solved against the
    // same height field the wheels are standing on; body attitude stays soft
    // but every tyre centre lands at ground + radius.
    if (this.kinematic && this.model?.wheels) {
      this.mesh.updateMatrixWorld(true);
      const vertical = Math.max(0.3, Math.cos(this._slopePitch) * Math.cos(this._slopeRoll));
      const p = WHEEL_CONTACT;
      for (const w of this.model.wheels) {
        if (!w?.steerGroup || !w.mesh) continue;
        const steer = w.steerGroup;
        if (steer.userData.baseY === undefined) steer.userData.baseY = steer.position.y;
        steer.position.y = steer.userData.baseY;
        for (let pass = 0; pass < 2; pass++) {
          steer.updateMatrixWorld(true);
          w.mesh.getWorldPosition(p);
          const target = gh(p.x, p.z) + w.radius;
          const delta = (target - p.y) / vertical;
          steer.position.y += delta;
        }
      }
      this.mesh.updateMatrixWorld(true);
    }
  }

  _visual(dt) {
    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = this.heading;

    this.alignToGround(dt);

    this._spinWheels(dt);

    const wheels = this.model.wheels;
    for (const w of wheels) {
      if (w.front) {
        w.steerGroup.rotation.y = dampAngle(w.steerGroup.rotation.y, this.steerAngle, 16, dt);
      }
    }

    // Body roll and pitch, plus a small suspension bounce after kerbs.
    this._bump = damp(this._bump, 0, 7, dt);
    const speedFrac = clamp(Math.abs(this.speed) / this.spec.topSpeed, 0, 1);
    const rollTarget = clamp(this._latAccel * 0.0038, -0.07, 0.07) * (0.55 + speedFrac * 0.6);
    const pitchTarget = clamp(-this._longAccel * 0.0065, -0.055, 0.055);
    this._roll = damp(this._roll, rollTarget, 9, dt);
    this._pitch = damp(this._pitch, pitchTarget, 8, dt);
    this._suspension = damp(this._suspension, 0, 11, dt);

    const chassis = this.model.chassis;
    if (chassis) {
      chassis.rotation.z = this._roll;
      chassis.rotation.x = this._pitch;
      chassis.position.y = this._bump + this._suspension;
    }

    this._applyPaintDamage();
    this.smoke = this.health < this.maxHealth * 0.35 ? 1 - this.health / (this.maxHealth * 0.35) : 0;
    if (this._impactAge !== undefined) this._impactAge += dt;
  }

  _updateLights(dt) {
    this._elapsedLights = (this._elapsedLights || 0) + dt;
    const mats = this.model.materials;
    if (!mats) return;

    const brakeOn = this.braking || this.destroyed;
    if (mats.brakeMat) {
      mats.brakeMat.emissiveIntensity = damp(
        mats.brakeMat.emissiveIntensity ?? 1.1,
        brakeOn ? 4.6 : 1.1,
        18,
        dt,
      );
    }
    if (mats.revMat) {
      mats.revMat.emissiveIntensity = damp(
        mats.revMat.emissiveIntensity ?? 0.05,
        this.reversing ? 1.8 : 0.05,
        14,
        dt,
      );
    }
    if (mats.headMat) {
      mats.headMat.emissiveIntensity = this.headlightsOn ? 2.4 : 0.15;
    }

    if (this.sirenOn && this.model.sirenLights.length === 2) {
      const phase = (this._elapsedLights * 3.2) % 1;
      const [red, blue] = this.model.sirenLights;
      const on = phase < 0.5;
      red.material.emissiveIntensity = on ? 5.5 : 0.35;
      blue.material.emissiveIntensity = on ? 0.35 : 5.5;
    } else if (this.model.sirenLights.length === 2) {
      for (const m of this.model.sirenLights) m.material.emissiveIntensity = 1.1;
    }
  }

  _updateSmoke(dt) {
    // Smoke is rendered by the effects layer if it polls `smoke`; nothing here.
    if (this.destroyed) {
      this.smoke = 1;
      this.rpm = damp(this.rpm, 0, 2, dt);
      this.speed = damp(this.speed, 0, 4, dt);
    }
  }

  _applyLightState() {
    const mats = this.model?.materials;
    if (!mats) return;
    if (mats.headMat) mats.headMat.emissiveIntensity = this.headlightsOn ? 2.4 : 0.15;
  }

  setHeadlights(on) {
    this.headlightsOn = !!on;
    const mats = this.model?.materials;
    if (mats?.headMat) mats.headMat.emissiveIntensity = on ? 2.4 : 0.15;
    if (this._beamLights) {
      for (const l of this._beamLights) l.intensity = on ? l.userData.base : 0;
    }
  }

  /**
   * Optional real spotlights for the player car (night driving). Off by default
   * because each dynamic light costs every lit material a shader slot.
   */
  enableBeams(on = true) {
    if (!on) {
      if (this._beamLights) {
        for (const l of this._beamLights) l.intensity = 0;
      }
      return;
    }
    if (this._beamLights) return;
    const spots = [];
    const s = this.spec;
    for (const x of [-s.width * 0.3, s.width * 0.3]) {
      const light = new THREE.SpotLight(0xfff2d8, 620, 55, Math.PI * 0.17, 0.5, 1.5);
      light.position.set(x, 0.75, s.length * 0.48);
      light.target.position.set(x * 1.4, -0.6, s.length * 0.48 + 22);
      light.userData.base = 620;
      this.mesh.add(light);
      this.mesh.add(light.target);
      spots.push(light);
    }
    this._beamLights = spots;
  }

  setSiren(on) {
    this.sirenOn = !!on;
    this.syncSirenAudio = true;
  }

  dispose() {
    this.model?.dispose?.();
    this.mesh.removeFromParent();
    this.kinematic = true;
    this._hash = null;
  }
}

export default Vehicle;
