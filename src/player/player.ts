import * as THREE from 'three';
import { TUNING } from '../core/config';
import { clamp, damp } from '../core/math';
import type { InputSnapshot } from '../core/input';
import { CollisionWorld, sphereCenter } from '../world/collision';

export interface MoveMods {
  /** Weapon movement multiplier (1 = normal). */
  moveMult: number;
  /** Fists / Bow grant a double jump in Rivals. */
  doubleJump: boolean;
  /** Auto-sprint setting. */
  autoSprint: boolean;
  /** Easy slide setting: one tap of crouch while sprinting slides. */
  easySlide: boolean;
}

export interface PlayerEvents {
  onJump?: () => void;
  onDoubleJump?: () => void;
  onLand?: (impact: number) => void;
  onSlide?: () => void;
  onSlideEnd?: () => void;
  onFootstep?: (speed: number) => void;
}

/**
 * Source-flavoured arena movement with Rivals' slide-jump tech:
 *  - sprint by default, slide is a speed boost with a low crouched hitbox
 *  - slide-jump keeps ~all horizontal momentum (the core tech)
 *  - air-strafing so you can carry speed through the air
 *  - double jump while a double-jump weapon is equipped
 *  - step-up over 0.42 m ledges, capsule vs OBB collision, ramp sliding
 */
export class Player {
  readonly pos = new THREE.Vector3();
  readonly vel = new THREE.Vector3();
  readonly spawn = new THREE.Vector3();

  yaw = 0;
  /** Facing restored by the automatic out-of-bounds respawn. */
  respawnYaw = 0;
  pitch = 0;
  /** Extra pitch/yaw from weapon recoil (camera only, recovers). */
  recoilPitch = 0;
  recoilYaw = 0;
  /** Slow scoped breathing, shared by the camera and the bullet ray. */
  breathPitch = 0;
  breathYaw = 0;

  onGround = false;
  wasOnGround = false;
  groundNormal = new THREE.Vector3(0, 1, 0);
  sliding = false;
  crouching = false;
  sprinting = false;
  doubleJumpUsed = false;
  /** Jumps spent since leaving the ground (double + weapon-swap triple). */
  airJumpsUsed = 0;
  /** Crouch held mid-air: tucks the capsule, drops faster, strafes harder. */
  airCrouching = false;

  health: number = TUNING.maxHealth;
  alive = true;

  /** Horizontal speed, useful for HUD + bob. */
  speed = 0;
  /** Distance walked since the last footstep. */
  private stepDistance = 0;
  private jumpBuffer = 0;
  private coyote = 0;
  private slideT = 0;
  private slideDir = new THREE.Vector3(0, 0, -1);
  private landDip = 0;
  private landDipVel = 0;
  /** Downward speed captured on the landing frame, before the snap zeros it. */
  private fallVy = 0;
  private bobPhase = 0;
  private eyeCurrent = 0;
  private lastJumpPress = 0;
  private airTime = 0;
  private slideCooldown = 0;
  private sinceJump = 10;
  private jumpCutT = 0;
  /** Damped vertical position used by the camera only (stairs stay smooth). */
  private viewY = 0;

  events: PlayerEvents = {};

  constructor(
    private world: CollisionWorld,
    spawnPos: THREE.Vector3,
  ) {
    this.spawn.copy(spawnPos);
    this.pos.copy(spawnPos);
    this.viewY = spawnPos.y;
    this.eyeCurrent = TUNING.eyeStand;
  }

  /** Switch to the collision world of another map without rebuilding the player. */
  setWorld(world: CollisionWorld, spawnPos?: THREE.Vector3): void {
    this.world = world;
    if (spawnPos) this.spawn.copy(spawnPos);
  }

  get capsuleHeight(): number {
    if (this.sliding) return TUNING.slideHeight;
    if (this.crouching || this.airCrouching) return TUNING.crouchHeight;
    return TUNING.standHeight;
  }

  get eyeHeight(): number {
    if (this.sliding) return TUNING.eyeSlide;
    if (this.crouching || this.airCrouching) return TUNING.eyeCrouch;
    return TUNING.eyeStand;
  }

  /**
   * RIVALS tech: swapping to a double-jump weapon mid-air re-arms one extra
   * jump, which is how a double jump becomes a triple jump. Capped at two air
   * jumps so 3/1 spam cannot turn into infinite flight.
   */
  allowSwapJump(): void {
    if (!this.onGround && this.airJumpsUsed < 2) this.doubleJumpUsed = false;
  }

  /** Eye world position including bob/landing dip. */
  eyePosition(out: THREE.Vector3): THREE.Vector3 {
    let bobY = 0;
    let bobX = 0;
    if (this.onGround && !this.sliding) {
      const t = this.bobPhase;
      const amp = Math.min(this.speed / TUNING.sprintSpeed, 1.2) * TUNING.bobAmount;
      bobY = Math.abs(Math.sin(t)) * amp;
      bobX = Math.cos(t) * amp * 0.6;
    }
    const right = _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    return out
      .set(this.pos.x, this.viewY, this.pos.z)
      .addScaledVector(right, bobX)
      .add(_up.set(0, this.eyeCurrent + bobY + this.landDip, 0));
  }

  /** Camera-space forward including recoil and scoped breathing. */
  aimDirection(out: THREE.Vector3): THREE.Vector3 {
    const p = clamp(
      this.pitch + this.recoilPitch + this.breathPitch,
      -TUNING.pitchLimit,
      TUNING.pitchLimit,
    );
    const y = this.yaw + this.recoilYaw + this.breathYaw;
    const cp = Math.cos(p);
    return out.set(-Math.sin(y) * cp, Math.sin(p), -Math.cos(y) * cp).normalize();
  }

  applyLook(dx: number, dy: number, sensitivity: number, adsScale: number, invertY: boolean): void {
    const scale = sensitivity * adsScale;
    this.yaw -= dx * scale;
    const p = dy * scale * (invertY ? -1 : 1);
    this.pitch = clamp(this.pitch - p, -TUNING.pitchLimit, TUNING.pitchLimit);
    if (this.yaw > Math.PI) this.yaw -= Math.PI * 2;
    if (this.yaw < -Math.PI) this.yaw += Math.PI * 2;
  }

  addRecoil(pitchDeg: number, yawDeg: number): void {
    this.recoilPitch += (pitchDeg * Math.PI) / 180;
    this.recoilYaw += (yawDeg * Math.PI) / 180;
    this.recoilPitch = clamp(this.recoilPitch, -0.4, 0.9);
    this.recoilYaw = clamp(this.recoilYaw, -0.4, 0.4);
  }

  update(dt: number, input: InputSnapshot, mods: MoveMods): void {
    if (!this.alive) return;

    this.slideCooldown = Math.max(0, this.slideCooldown - dt);
    this.sinceJump += dt;
    this.wasOnGround = this.onGround;

    // --- desired direction ------------------------------------------------
    const sin = Math.sin(this.yaw);
    const cos = Math.cos(this.yaw);
    let wx = -sin * input.forward + cos * input.right;
    let wz = -cos * input.forward - sin * input.right;
    const wishLen = Math.hypot(wx, wz);
    if (wishLen > 0.0001) {
      wx /= wishLen;
      wz /= wishLen;
    }
    const hasWish = wishLen > 0.0001;

    // Backward / strafe speed scaling, like Rivals' slightly slower strafe.
    let wishScale = 1;
    if (input.forward < 0) wishScale = TUNING.backwardSpeedScale;
    else if (input.forward === 0 && input.right !== 0) wishScale = TUNING.strafeSpeedScale;

    const wantsSprint =
      (input.sprint || mods.autoSprint) && !this.crouching && !this.sliding && input.forward >= 0;
    this.sprinting = wantsSprint && hasWish;
    const maxSpeed = (this.sprinting ? TUNING.sprintSpeed : TUNING.walkSpeed) * mods.moveMult * wishScale;

    // --- crouch / slide ---------------------------------------------------
    this.speed = Math.hypot(this.vel.x, this.vel.z);

    if (input.crouchPressed && this.onGround && !this.sliding && this.slideCooldown <= 0) {
      if (this.speed >= TUNING.slideMinEntry * mods.moveMult || (mods.easySlide && this.speed > 3)) {
        this.beginSlide();
      } else if (!mods.easySlide) {
        this.crouching = true;
      }
    }
    if (input.crouch && !this.sliding) this.crouching = true;
    // Air crouch tucks the whole capsule; it is also the setup for a landing
    // slide because the crouch is still held when the feet touch down.
    this.airCrouching = !this.onGround && !this.sliding && input.crouch;
    if (!input.crouch && this.crouching && !this.sliding) {
      // Never stand up into a ceiling: probe the full capsule first.
      const stand = _step.copy(this.pos);
      stand.y += 0.04;
      if (!this.world.overlaps(stand, TUNING.standHeight, TUNING.playerRadius)) {
        this.crouching = false;
      }
    }

    if (this.sliding) {
      this.slideT -= dt;
      // A second crouch tap cancels the slide into a short momentum hop. The
      // length guard stops the opening tap from cancelling the slide it just
      // started on the same frame.
      if (
        input.crouchPressed &&
        this.onGround &&
        this.slideT < TUNING.slideDuration - 0.18
      ) {
        this.endSlide();
        this.vel.y = Math.max(this.vel.y, TUNING.jumpVelocity * 0.38);
        this.onGround = false;
        this.sinceJump = 0;
        this.jumpCutT = TUNING.jumpCutWindow;
        this.events.onJump?.();
      } else {
        const slideStillHeld = input.crouch || this.slideT > 0;
        if (!this.onGround || this.slideT <= 0 || this.speed < TUNING.slideMinEntry * 0.72 || !slideStillHeld) {
          this.endSlide();
        }
      }
    }

    // --- jump -------------------------------------------------------------
    if (input.jumpPressed) {
      this.jumpBuffer = TUNING.jumpBuffer;
      this.lastJumpPress = 0;
    } else {
      this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    }
    this.coyote = this.onGround ? TUNING.coyoteTime : Math.max(0, this.coyote - dt);

    // Holding jump auto-hops the instant you land, preserving speed. This is
    // the bunny-hop chain the movement guide describes.
    const autoHop =
      input.jump &&
      this.onGround &&
      this.sinceJump > 0.16 &&
      this.speed > TUNING.bhopMinSpeed &&
      !this.sliding;
    if (autoHop && this.jumpBuffer <= 0) {
      this.jumpBuffer = 1;
    }

    if (this.jumpBuffer > 0) {
      if (this.sliding) {
        // Slide jump: preserve virtually all horizontal momentum.
        this.endSlide();
        const sp = Math.min(this.speed, TUNING.slideJumpCap);
        if (sp > 0.01) {
          this.vel.x = (this.vel.x / this.speed) * sp;
          this.vel.z = (this.vel.z / this.speed) * sp;
        }
        this.vel.y = TUNING.jumpVelocity * 1.02;
        this.jumpBuffer = 0;
        this.onGround = false;
        this.sinceJump = 0;
        this.jumpCutT = TUNING.jumpCutWindow;
        this.events.onJump?.();
      } else if (this.coyote > 0) {
        // Ramp super-jump: leaving a sloped surface converts some of the
        // slope into extra height, the tech the movement guide calls out.
        const slopeBoost = this.groundNormal.y < 0.97 ? TUNING.rampJumpBoost : 0;
        this.vel.y = TUNING.jumpVelocity + slopeBoost;
        this.jumpBuffer = 0;
        this.coyote = 0;
        this.onGround = false;
        this.sinceJump = 0;
        this.jumpCutT = TUNING.jumpCutWindow;
        this.events.onJump?.();
      } else if (mods.doubleJump && !this.doubleJumpUsed) {
        this.vel.y = Math.max(this.vel.y, 0) + TUNING.doubleJumpVelocity;
        this.doubleJumpUsed = true;
        this.airJumpsUsed += 1;
        this.jumpBuffer = 0;
        this.events.onDoubleJump?.();
      }
    }

    // --- acceleration -----------------------------------------------------
    if (this.onGround && !this.sliding) {
      // Friction (Quake-style: stronger at low speed).
      const drop = Math.max(this.speed, 2.4) * TUNING.groundFriction * dt;
      const newSpeed = Math.max(0, this.speed - drop);
      if (this.speed > 0.001) {
        const k = newSpeed / this.speed;
        this.vel.x *= k;
        this.vel.z *= k;
      }
      this.speed = newSpeed;
      if (hasWish) {
        this.accelerate(wx, wz, maxSpeed, TUNING.groundAccel, dt);
      }
    } else if (this.sliding) {
      // Low, linear friction: a slide keeps most of its boost for its full
      // duration, which is what makes slide-jump chaining viable.
      const drop = TUNING.slideFriction * dt;
      const newSpeed = Math.max(0, this.speed - drop);
      if (this.speed > 0.001) {
        const k = newSpeed / this.speed;
        this.vel.x *= k;
        this.vel.z *= k;
      }
      this.speed = newSpeed;
      if (hasWish) {
        this.accelerate(wx, wz, Math.max(this.speed, maxSpeed * 0.7), TUNING.groundAccel * TUNING.slideSteer, dt);
      }
      if (this.groundNormal.y < 0.995) {
        // Downhill ramp glide: add a little extra speed along the slope.
        const slopeX = this.groundNormal.x;
        const slopeZ = this.groundNormal.z;
        const len = Math.hypot(slopeX, slopeZ) || 1;
        const dirX = -slopeX / len;
        const dirZ = -slopeZ / len;
        const accel = TUNING.rampSlideAccel * dt * (1 - this.groundNormal.y);
        this.vel.x += dirX * accel;
        this.vel.z += dirZ * accel;
        this.speed = Math.hypot(this.vel.x, this.vel.z);
      }
    } else {
      // Air: Source-style wish clipping lets you strafe-accelerate. An air
      // crouch raises the wish cap and control, so tucking mid-jump turns the
      // arc sharply instead of drifting past the target.
      const tuck = this.airCrouching;
      if (hasWish) {
        const cap = TUNING.airWishCap * (tuck ? 1.16 : 1);
        const wishSpeed = Math.min(cap, TUNING.sprintSpeed * mods.moveMult);
        const current = this.vel.x * wx + this.vel.z * wz;
        const add = wishSpeed - current;
        if (add > 0) {
          const control = tuck ? TUNING.airCrouchControl : 1;
          const a = Math.min(TUNING.airAccel * TUNING.airControl * control * dt, add);
          this.vel.x += wx * a;
          this.vel.z += wz * a;
        }
      }
      const airDrag = tuck ? TUNING.airCrouchDrag : TUNING.airDrag;
      const drag = 1 - airDrag * dt;
      this.vel.x *= drag;
      this.vel.z *= drag;
    }

    // --- integrate --------------------------------------------------------
    if (!this.onGround) {
      const gravity = TUNING.gravity * (this.airCrouching ? TUNING.airCrouchGravity : 1);
      this.vel.y -= gravity * dt;
      // Variable jump height: let go of jump early and the arc clips.
      if (this.jumpCutT > 0) {
        this.jumpCutT = Math.max(0, this.jumpCutT - dt);
        if (!input.jump && this.vel.y > 2) {
          this.vel.y -= TUNING.gravity * TUNING.jumpCutGravity * dt;
        }
      }
      if (this.vel.y < -TUNING.terminalVelocity) this.vel.y = -TUNING.terminalVelocity;
      this.airTime += dt;
    } else {
      this.jumpCutT = 0;
      this.airCrouching = false;
      if (this.vel.y < 0) this.vel.y = -2;
    }

    const radius = TUNING.playerRadius;
    const height = this.capsuleHeight;

    // Vertical first so ground snapping sees the new height.
    const dy = this.vel.y * dt;
    this.pos.y += dy;

    // Ceiling check: if the head is buried, back the move out.
    if (dy > 0) {
      const res = this.world.resolveCapsule(this.pos, height, radius, 2);
      let pushedDown = 0;
      for (const n of res.normals) if (n.y < -0.4) pushedDown += res.push.y;
      if (pushedDown < 0) this.vel.y = Math.min(this.vel.y, 0);
    }

    // Horizontal movement with step-up.
    const prevX = this.pos.x;
    const prevZ = this.pos.z;
    this.pos.x += this.vel.x * dt;
    this.pos.z += this.vel.z * dt;

    this.world.resolveCapsule(this.pos, height, radius, 3);
    this.vel.y = Math.min(this.vel.y, 30);

    // If we were blocked horizontally, try stepping up onto the ledge.
    const movedX = this.pos.x - prevX;
    const movedZ = this.pos.z - prevZ;
    const wantedX = this.vel.x * dt;
    const wantedZ = this.vel.z * dt;
    const wantedLen = Math.hypot(wantedX, wantedZ);
    const movedLen = Math.hypot(movedX, movedZ);
    if (this.onGround && wantedLen > 0.001 && movedLen < wantedLen - 0.0015) {
      const stepPos = _step.copy(this.pos);
      stepPos.y += TUNING.stepHeight;
      if (!this.world.overlaps(stepPos, height, radius)) {
        stepPos.x = prevX + wantedX;
        stepPos.z = prevZ + wantedZ;
        if (!this.world.overlaps(stepPos, height, radius)) {
          // Drop back down onto the step surface.
          const ground = this.world.groundHit(stepPos, radius, TUNING.stepHeight + 0.12);
          if (ground && ground.normal.y > 0.5) {
            stepPos.y = ground.point.y + 0.002;
            this.pos.copy(stepPos);
          }
        }
      }
    }

    // Ground probe / snap.
    const ground = this.world.groundHit(this.pos, radius, 0.34);
    const walkable = ground ? ground.normal.y > Math.cos((TUNING.maxSlopeDeg * Math.PI) / 180) : false;
    if (ground && walkable && this.vel.y <= 0.5) {
      this.pos.y = ground.point.y + 0.002;
      this.onGround = true;
      this.groundNormal.copy(ground.normal);
      if (this.vel.y < 0) {
        if (!this.wasOnGround) this.fallVy = -this.vel.y;
        this.vel.y = 0;
      }
      this.coyote = TUNING.coyoteTime;

      // Kill velocity into the slope so ramps don't launch you sideways.
      const intoSlope = this.vel.x * ground.normal.x + this.vel.z * ground.normal.z;
      if (intoSlope < 0 && ground.normal.y < 0.999) {
        this.vel.x -= ground.normal.x * intoSlope;
        this.vel.z -= ground.normal.z * intoSlope;
      }
    } else {
      this.onGround = false;
    }

    // Landing.
    if (this.onGround && !this.wasOnGround) {
      const impact = clamp(this.fallVy / 16, 0, 1);
      this.fallVy = 0;
      this.doubleJumpUsed = false;
      this.airJumpsUsed = 0;
      this.airTime = 0;
      this.landDipVel -= 1.6 + impact * 2.6;
      if (impact > 0.12) this.events.onLand?.(impact);
      // Landing with speed keeps it (slide-jump chaining).
      if (this.speed > TUNING.sprintSpeed * 0.95) {
        const keep = TUNING.bhopPreserve;
        this.vel.x *= keep;
        this.vel.z *= keep;
      }
      // Held jump re-launches on the exact landing frame, so no ground
      // friction is ever applied mid-chain.
      if (input.jump && this.speed > TUNING.bhopMinSpeed && this.sinceJump > 0.16) {
        const slopeBoost = this.groundNormal.y < 0.97 ? TUNING.rampJumpBoost : 0;
        this.vel.y = TUNING.jumpVelocity + slopeBoost;
        this.onGround = false;
        this.sinceJump = 0;
        this.jumpBuffer = 0;
        this.events.onJump?.();
      } else if (
        input.crouch &&
        !this.sliding &&
        this.slideCooldown <= 0 &&
        this.speed > TUNING.sprintSpeed * 0.55
      ) {
        // Holding crouch through a landing drops straight into a slide, and
        // tucking in the air lines that landing slide up automatically.
        this.beginSlide();
      }
    }

    // --- bookkeeping ------------------------------------------------------
    this.speed = Math.hypot(this.vel.x, this.vel.z);
    if (this.onGround) {
      this.bobPhase += dt * TUNING.bobFrequency * clamp(this.speed / TUNING.sprintSpeed, 0.35, 1.6);
      this.stepDistance += this.speed * dt;
      if (this.stepDistance > (this.sprinting ? 2.1 : 1.55)) {
        this.stepDistance = 0;
        this.events.onFootstep?.(this.speed);
      }
    }

    // Cooldown so taps don't spam-slide while standing still.
    if (this.sliding) this.slideCooldown = 0.08;

    // Smooth crouch/slide eye height.
    const targetEye = this.eyeHeight;
    this.eyeCurrent = damp(this.eyeCurrent, targetEye, this.airCrouching ? 22 : 17, dt);

    // Smooth only the visual vertical position: step-ups and ramp seams stop
    // snapping the camera, while horizontal aim stays perfectly immediate.
    if (Math.abs(this.viewY - this.pos.y) > 2.5) this.viewY = this.pos.y;
    else this.viewY = damp(this.viewY, this.pos.y, this.onGround ? TUNING.eyeSmoothGround : TUNING.eyeSmoothAir, dt);

    // Landing dip spring.
    this.landDipVel += (-this.landDip * 240 - this.landDipVel * 22) * dt;
    this.landDip += this.landDipVel * dt;
    this.landDip = clamp(this.landDip, -0.16, 0.05);

    // Recoil recovery.
    const recovery = 9.5;
    this.recoilPitch = damp(this.recoilPitch, 0, recovery, dt);
    this.recoilYaw = damp(this.recoilYaw, 0, recovery * 0.9, dt);

    // World bounds safety net.
    if (this.pos.y < -18) this.respawn();
  }

  private accelerate(wx: number, wz: number, wishSpeed: number, accel: number, dt: number): void {
    const current = this.vel.x * wx + this.vel.z * wz;
    const add = wishSpeed - current;
    if (add <= 0) return;
    const a = Math.min(accel * dt, add);
    this.vel.x += wx * a;
    this.vel.z += wz * a;
  }

  private beginSlide(): void {
    this.sliding = true;
    this.crouching = true;
    this.slideT = TUNING.slideDuration;
    const sp = this.speed;
    if (sp > 0.01) {
      this.slideDir.set(this.vel.x / sp, 0, this.vel.z / sp);
      const target = Math.min(sp * TUNING.slideBoost, TUNING.slideMaxSpeed);
      this.vel.x = this.slideDir.x * target;
      this.vel.z = this.slideDir.z * target;
    }
    this.speed = Math.hypot(this.vel.x, this.vel.z);
    this.events.onSlide?.();
    // Slide lowers the capsule; nudge the eye down immediately.
    this.eyeCurrent = Math.min(this.eyeCurrent, TUNING.eyeSlide + 0.15);
  }

  endSlide(): void {
    if (!this.sliding) return;
    this.sliding = false;
    this.crouching = false;
    this.slideT = 0;
    this.events.onSlideEnd?.();
  }

  takeDamage(amount: number): void {
    if (!this.alive) return;
    this.health = Math.max(0, this.health - amount);
    if (this.health <= 0) this.alive = false;
  }

  heal(amount: number): void {
    this.health = Math.min(TUNING.maxHealth, this.health + amount);
    if (this.health > 0) this.alive = true;
  }

  respawn(pos?: THREE.Vector3): void {
    this.pos.copy(pos ?? this.spawn);
    this.viewY = this.pos.y;
    this.yaw = this.respawnYaw;
    this.vel.set(0, 0, 0);
    this.health = TUNING.maxHealth;
    this.alive = true;
    this.onGround = false;
    this.sliding = false;
    this.crouching = false;
    this.doubleJumpUsed = false;
    this.landDip = 0;
    this.landDipVel = 0;
    this.eyeCurrent = TUNING.eyeStand;
    this.pitch = 0;
    this.recoilPitch = 0;
    this.recoilYaw = 0;
    this.breathPitch = 0;
    this.breathYaw = 0;
    this.fallVy = 0;
    this.airJumpsUsed = 0;
    this.sinceJump = 10;
    this.jumpBuffer = 0;
    this.jumpCutT = 0;
    this.airCrouching = false;
    // Settle onto the floor immediately so the first jump is a real jump.
    const ground = this.world.groundHit(this.pos, TUNING.playerRadius, 2.5);
    if (ground) {
      this.pos.y = ground.point.y + 0.002;
      this.onGround = true;
      this.coyote = TUNING.coyoteTime;
    }
  }

  /** Grenade / explosion knockback. */
  addImpulse(v: THREE.Vector3): void {
    this.vel.add(v);
    this.onGround = false;
    this.vel.y = Math.max(this.vel.y, 2.4);
  }

  setPosition(x: number, y: number, z: number): void {
    this.pos.set(x, y, z);
    this.viewY = y;
    this.vel.set(0, 0, 0);
  }

  /** Utility: where the player is aiming from. */
  eye(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.pos).add(_up.set(0, this.eyeCurrent, 0));
  }
}

const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const _step = new THREE.Vector3();
