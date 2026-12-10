import * as THREE from 'three';
import { TUNING } from '../core/config';
import { clamp, damp } from '../core/math';
import type { InputSnapshot } from '../core/input';
import type { LadderDef } from '../core/types';
import { CollisionWorld, sphereCenter } from '../world/collision';

export interface MoveMods {
  /** Weapon movement multiplier (1 = normal). */
  moveMult: number;
  /** Fists / Bow grant a double jump in Rivals. */
  doubleJump: boolean;
  /** Scythe: a second jump in the air becomes a hard upward dash. */
  airDash: boolean;
  /** While an out-of-bounds countdown runs, a fall must not auto-respawn. */
  noRescue?: boolean;
  /** Auto-sprint setting. */
  autoSprint: boolean;
  /** Easy slide setting: one tap of crouch while moving slides. */
  easySlide: boolean;
}

export interface PlayerEvents {
  onJump?: () => void;
  onDoubleJump?: () => void;
  onAirDash?: () => void;
  onLand?: (impact: number) => void;
  onSlide?: () => void;
  onSlideEnd?: () => void;
  onFootstep?: (speed: number) => void;
}

/**
 * RIVALS-flavoured arena movement.
 *
 * Speed budget (metres/second, one unit = one metre):
 *   run 8.4 · crouch 6.1 · slide burst 11.5 · hard cap 11.8
 *
 *  - one normal run speed; there is no separate walk/sprint state that
 *    silently changes how fast you move;
 *  - the slide is a SHORT punchy burst (0.62 s) that always bursts to the same
 *    11.5 m/s once, then drains back to run speed — a slide off a walk, a ramp
 *    or the end of another slide feels identical;
 *  - slide-jump preserves the remaining momentum (the core Rivals tech) but is
 *    capped, and it sets the jump velocity instead of adding to it;
 *  - air-strafing turns the arc without a ramp-boost rocket;
 *  - double jump while a double-jump weapon is equipped, with a vertical cap;
 *  - step-up over 0.42 m ledges, capsule vs OBB collision, ramp sliding;
 *  - a crouch/slide is never ended into a ceiling: the short capsule stays
 *    until a full stand probe is clear.
 *
 * `clampHorizontal()` is the single speed governor: it runs after every
 * acceleration source and again at the end of the step, so chained slides,
 * ramps, bunny hops and air strafes can never exceed TUNING.moveSpeedCap.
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
  /** Scythe dash spent for this airtime. */
  airDashUsed = false;
  /** Jumps spent since leaving the ground (double + weapon-swap triple). */
  airJumpsUsed = 0;
  /** Crouch held mid-air: tucks the capsule, strafes harder. */
  airCrouching = false;

  health: number = TUNING.maxHealth;
  alive = true;
  /** Riot Shield guard: frontal damage is reduced while true. */
  blocking = false;
  /** Freeze Ray chill: seconds left and the movement multiplier. */
  slowT = 0;
  slowFactor = 1;
  /** War Horn: seconds left and the speed multiplier. */
  speedBoostT = 0;
  speedBoostFactor = 1;
  /** Grappler pull: target, speed and time left. It ignores the speed cap. */
  private pullTarget = new THREE.Vector3();
  private pullSpeed = 0;
  private pullT = 0;

  /** Horizontal speed, useful for HUD + bob. */
  speed = 0;
  /** Distance walked since the last footstep. */
  private stepDistance = 0;
  private jumpBuffer = 0;
  private coyote = 0;
  private slideT = 0;
  private slideDir = new THREE.Vector3(0, 0, -1);
  /** Speed captured on slide entry; the glide is clamped to it every frame. */
  private slideEntrySpeed = 0;
  /** Seconds spent off the floor since the last on-ground slide frame. */
  private slideAirT = 0;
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
  /** Last surface height the capsule stood on. Bounds the step-up height. */
  private groundY = 0;
  /** Map-published roof ladders (Docks). Empty everywhere else. */
  private ladders: LadderDef[] = [];

  events: PlayerEvents = {};

  constructor(
    private world: CollisionWorld,
    spawnPos: THREE.Vector3,
  ) {
    this.spawn.copy(spawnPos);
    this.pos.copy(spawnPos);
    this.viewY = spawnPos.y;
    this.groundY = spawnPos.y;
    this.eyeCurrent = TUNING.eyeStand;
  }

  /** Switch to the collision world of another map without rebuilding the player. */
  setWorld(world: CollisionWorld, spawnPos?: THREE.Vector3): void {
    this.world = world;
    if (spawnPos) this.spawn.copy(spawnPos);
  }

  /** Swap the map's ladder routes (empty for every map but Docks). */
  setLadders(ladders: LadderDef[]): void {
    this.ladders = ladders;
  }

  /** A ladder is climbable when the player stands at its base and pushes forward. */
  private ladderAt(): LadderDef | null {
    for (const l of this.ladders) {
      if (this.pos.y < l.baseY - 0.6 || this.pos.y > l.topY + 0.2) continue;
      if (Math.hypot(this.pos.x - l.x, this.pos.z - l.z) < 0.9) return l;
    }
    return null;
  }

  private climbLadder(l: LadderDef, dt: number): void {
    this.sliding = false;
    this.crouching = false;
    this.airCrouching = false;
    this.onGround = false;
    this.speed = 0;
    this.sprinting = false;
    this.vel.set(l.into[0] * 0.8, 3.4, l.into[1] * 0.8);
    this.pos.y += 3.4 * dt;
    this.pos.x += l.into[0] * 0.5 * dt;
    this.pos.z += l.into[1] * 0.5 * dt;
    if (this.pos.y >= l.topY - 0.12) {
      // Step onto the roof instead of hanging at the top rung.
      this.pos.y = l.topY + 0.12;
      this.pos.x += l.into[0] * 0.9;
      this.pos.z += l.into[1] * 0.9;
      this.vel.set(0, 0, 0);
      this.onGround = true;
    }
    this.viewY = this.pos.y;
    this.groundY = this.pos.y;
    this.eyeCurrent = TUNING.eyeStand;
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

  /** Swapping onto the Scythe mid-air re-arms one air dash. */
  armAirDash(): void {
    if (!this.onGround) this.airDashUsed = false;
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

  applySlow(seconds: number, factor = 0.45): void {
    if (!this.alive) return;
    this.slowT = Math.max(this.slowT, Math.max(0, seconds));
    this.slowFactor = Math.min(this.slowFactor, Math.max(0.2, factor));
  }

  /** War Horn: run faster for a fixed time. A refresh keeps the stronger factor. */
  applySpeedBoost(seconds: number, factor = 1.25): void {
    if (!this.alive) return;
    this.speedBoostT = Math.max(this.speedBoostT, Math.max(0, seconds));
    this.speedBoostFactor = Math.max(this.speedBoostFactor, factor);
  }

  clearStatus(): void {
    this.slowT = 0;
    this.slowFactor = 1;
    this.pullT = 0;
    this.speedBoostT = 0;
    this.speedBoostFactor = 1;
    this.blocking = false;
  }

  /** Grappler: fly toward the hook point at the page's pull speed, no cap. */
  beginGrapplePull(target: THREE.Vector3, speed: number): void {
    if (!this.alive) return;
    this.pullTarget.copy(target);
    this.pullSpeed = Math.max(1, speed);
    // The flight time plus a short tail, so a blocked pull cannot stick.
    this.pullT = this.pullTarget.distanceTo(this.pos) / this.pullSpeed + 0.35;
    this.onGround = false;
  }

  update(dt: number, input: InputSnapshot, mods: MoveMods): void {
    if (!this.alive) return;
    this.slowT = Math.max(0, this.slowT - dt);
    if (this.slowT <= 0) this.slowFactor = 1;
    if (this.speedBoostT > 0) {
      this.speedBoostT = Math.max(0, this.speedBoostT - dt);
      if (this.speedBoostT <= 0) this.speedBoostFactor = 1;
    }
    const pace = this.slowFactor * this.speedBoostFactor;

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

    // `sprinting` is only a presentation flag (FOV / viewmodel). It never
    // changes the movement target: running is always the same speed.
    this.speed = Math.hypot(this.vel.x, this.vel.z);
    this.sprinting = this.onGround && hasWish && this.speed > TUNING.sprintSpeed * 0.7;

    // A map ladder is a real climb route: stand at it and push forward.
    const ladder = this.ladderAt();
    if (ladder && this.pos.y < ladder.topY + 0.05 && (input.forward > 0.15 || input.jump)) {
      this.climbLadder(ladder, dt);
      return;
    }

    // --- crouch / slide ---------------------------------------------------
    // Never grow the capsule into a ceiling. A crouch that is still blocked
    // stays crouched until the full-height probe is clear, even in the air.
    if (this.crouching && !this.sliding && !input.crouch && this.canStand()) {
      this.crouching = false;
    }

    if (input.crouchPressed && this.onGround && !this.sliding && this.slideCooldown <= 0) {
      if (this.speed >= TUNING.slideMinEntry * mods.moveMult || (mods.easySlide && this.speed > 3.5)) {
        this.beginSlide(mods);
      } else if (!mods.easySlide) {
        this.crouching = true;
      }
    }
    if (input.crouch && !this.sliding) this.crouching = true;
    // Air crouch tucks the capsule and sharpens the strafe; it is also the
    // setup for a landing slide because the crouch is still held on touchdown.
    this.airCrouching = !this.onGround && !this.sliding && input.crouch;

    if (this.sliding) {
      this.slideT -= dt;
      // Ramp seams and kerbs drop `onGround` for a frame. That used to cancel
      // a slide at random, so only real airtime ends it.
      this.slideAirT = this.onGround ? 0 : this.slideAirT + dt;
      // A second crouch tap cancels the slide and stands you up. The length
      // guard stops the opening tap from cancelling the slide it just started.
      if (input.crouchPressed && this.onGround && this.slideT < TUNING.slideDuration - 0.18) {
        this.endSlide();
      } else if (this.slideT <= 0 || this.slideAirT > TUNING.slideAirGrace) {
        this.endSlide();
      } else if (this.speed < TUNING.slideExitSpeed) {
        // Blocked by a wall or a steep face: do not keep grinding.
        this.endSlide();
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
        // Slide jump: one clean exit. Keep the remaining horizontal momentum
        // (capped), and SET the jump velocity. Adding it to an existing rise
        // made chained slide-jumps stack into a rocket.
        const sp = Math.min(this.speed, TUNING.slideJumpCap, TUNING.moveSpeedCap);
        this.endSlide();
        if (this.speed > 0.001) {
          const k = sp / this.speed;
          this.vel.x *= k;
          this.vel.z *= k;
        }
        this.speed = sp;
        this.vel.y = TUNING.jumpVelocity;
        this.jumpBuffer = 0;
        this.onGround = false;
        this.sinceJump = 0;
        this.jumpCutT = TUNING.jumpCutWindow;
        this.events.onJump?.();
      } else if (this.coyote > 0) {
        // Straight jump. No ramp-lip boost: a random huge launch off a seam is
        // exactly the "sometimes way too fast" bug this movement had.
        this.vel.y = TUNING.jumpVelocity;
        this.jumpBuffer = 0;
        this.coyote = 0;
        this.onGround = false;
        this.sinceJump = 0;
        this.jumpCutT = TUNING.jumpCutWindow;
        this.events.onJump?.();
      } else if (mods.airDash && !this.airDashUsed) {
        // Scythe tech: the second jump in the air is a hard upward dash with a
        // small forward shove. It sets the rise instead of adding to it, works
        // once per airtime, and cannot be jump-cut into a longer flight.
        this.airDashUsed = true;
        this.vel.y = TUNING.airDashVelocity;
        this.vel.x += -Math.sin(this.yaw) * TUNING.airDashForward;
        this.vel.z += -Math.cos(this.yaw) * TUNING.airDashForward;
        this.jumpBuffer = 0;
        this.sinceJump = 0;
        this.jumpCutT = 0;
        this.events.onAirDash?.();
      } else if (mods.doubleJump && !this.doubleJumpUsed) {
        // A double jump replaces most of the current rise instead of adding to
        // it, and its result is capped.
        this.vel.y = Math.min(
          Math.max(this.vel.y, 0) * 0.2 + TUNING.doubleJumpVelocity,
          TUNING.doubleJumpMaxRise,
        );
        this.doubleJumpUsed = true;
        this.airJumpsUsed += 1;
        this.jumpBuffer = 0;
        this.events.onDoubleJump?.();
      }
      this.clampHorizontal();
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
        // Auto sprint is a real setting: off means the player walks at
        // walkSpeed until Shift is held. It used to be read nowhere, so the
        // toggle in Settings did nothing.
        const runSpeed = mods.autoSprint || input.sprint ? TUNING.sprintSpeed : TUNING.walkSpeed;
        const target = (this.crouching ? TUNING.walkSpeed : runSpeed) * mods.moveMult * wishScale * pace;
        // A War Horn boost must raise the ground terminal speed, not only the
        // target: friction caps the run at groundAccel/groundFriction, so the
        // acceleration scales with the boost.
        this.accelerate(wx, wz, target, TUNING.groundAccel * this.speedBoostFactor, dt);
      }
    } else if (this.sliding) {
      // Slide: one fixed burst on entry, then a linear drain back to run speed
      // over the slide. No ramp assist and no steering-only speed gain, so a
      // slide can never build up from the previous one.
      const runTarget = TUNING.sprintSpeed * mods.moveMult * pace;
      const drain = (this.slideEntrySpeed - runTarget) / Math.max(0.01, TUNING.slideDuration);
      const newSpeed = Math.max(0, this.speed - drain * dt);
      if (this.speed > 0.001) {
        const k = newSpeed / this.speed;
        this.vel.x *= k;
        this.vel.z *= k;
      }
      this.speed = newSpeed;
      if (hasWish && this.speed > 0.05) {
        // Steering rotates the slide direction toward the stick without adding
        // speed. A fixed turn rate reads clean and cannot flick you sideways.
        const dirx = this.vel.x / this.speed;
        const dirz = this.vel.z / this.speed;
        const cross = dirx * wz - dirz * wx;
        const dot = dirx * wx + dirz * wz;
        const turn = clamp(
          Math.atan2(cross, dot),
          -TUNING.slideSteerRate * dt,
          TUNING.slideSteerRate * dt,
        );
        const c = Math.cos(turn);
        const s = Math.sin(turn);
        this.vel.x = (dirx * c - dirz * s) * this.speed;
        this.vel.z = (dirx * s + dirz * c) * this.speed;
      }
      this.clampHorizontal();
    } else {
      // Air: Source-style wish clipping lets you strafe-accelerate. An air
      // crouch raises the wish cap and control, so tucking mid-jump turns the
      // arc sharply instead of drifting past the target. The hard cap below
      // makes sure this can never become unbounded speed.
      const tuck = this.airCrouching;
      if (hasWish) {
        // The horn also lifts the air wish cap by the same 25%, so a jump
        // keeps the boost instead of being pinned at the unboosted cap.
        const cap = (tuck ? TUNING.airCrouchWishCap : TUNING.airWishCap) * this.speedBoostFactor;
        const wishSpeed = Math.min(cap, TUNING.sprintSpeed * mods.moveMult * pace);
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
      this.vel.y -= TUNING.gravity * dt;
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

    // Single governor: every ground, slide, air and hop source above has
    // already had its say; nothing is allowed past the cap from here on.
    this.clampHorizontal();

    // The Grappler overrides the governor: a rope pull is forced movement,
    // so it runs at the page's pull speed and owns all three axes until it
    // lands. Gravity for this frame is already applied and is overwritten.
    if (this.pullT > 0) {
      this.pullT = Math.max(0, this.pullT - dt);
      const dx = this.pullTarget.x - this.pos.x;
      const dy = this.pullTarget.y - (this.pos.y + this.eyeCurrent);
      const dz = this.pullTarget.z - this.pos.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist < 0.6) {
        this.pullT = 0;
        this.vel.x *= 0.3;
        this.vel.z *= 0.3;
      } else {
        const k = this.pullSpeed / dist;
        this.vel.set(dx * k, dy * k, dz * k);
      }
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
      this.tryStepUp(wantedX / wantedLen, wantedZ / wantedLen, wantedLen, height, radius);
    }

    // Ground probe / snap.
    const ground = this.world.groundHit(this.pos, radius, 0.34);
    const walkable = ground ? ground.normal.y > Math.cos((TUNING.maxSlopeDeg * Math.PI) / 180) : false;
    if (ground && walkable && this.vel.y <= 0.5) {
      this.pos.y = ground.point.y + 0.002;
      this.onGround = true;
      this.groundY = this.pos.y;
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
      this.airDashUsed = false;
      this.airJumpsUsed = 0;
      this.airTime = 0;
      this.landDipVel -= 1.6 + impact * 2.6;
      if (impact > 0.12) this.events.onLand?.(impact);
      // Landing keeps momentum for a slide-jump chain. It never multiplies
      // speed, and the one governor below is the hard ceiling.
      this.clampHorizontal();
      // Held jump re-launches on the exact landing frame, so no ground
      // friction is ever applied mid-chain.
      if (input.jump && this.speed > TUNING.bhopMinSpeed && this.sinceJump > 0.16) {
        this.vel.y = TUNING.jumpVelocity;
        this.onGround = false;
        this.sinceJump = 0;
        this.jumpBuffer = 0;
        this.jumpCutT = TUNING.jumpCutWindow;
        this.events.onJump?.();
      } else if (
        input.crouch &&
        !this.sliding &&
        this.slideCooldown <= 0 &&
        this.speed > TUNING.sprintSpeed * 0.8
      ) {
        // Holding crouch through a landing drops straight into a slide, as long
        // as you land with real pace. A slow hop does not create a burst.
        this.beginSlide(mods);
      }
    }

    // The ground snap can drop the capsule beside a shallow ledge whose face
    // it still overlaps. Never end a frame inside geometry.
    for (let i = 0; i < 3 && this.world.overlaps(this.pos, this.capsuleHeight, radius); i++) {
      this.world.resolveCapsule(this.pos, this.capsuleHeight, radius, 2);
    }

    // --- bookkeeping ------------------------------------------------------
    this.speed = Math.hypot(this.vel.x, this.vel.z);
    this.sprinting = this.onGround && hasWish && this.speed > TUNING.sprintSpeed * 0.7;
    if (this.onGround) {
      this.bobPhase += dt * TUNING.bobFrequency * clamp(this.speed / TUNING.sprintSpeed, 0.35, 1.6);
      this.stepDistance += this.speed * dt;
      if (this.stepDistance > (this.sprinting ? 2.1 : 1.55)) {
        this.stepDistance = 0;
        this.events.onFootstep?.(this.speed);
      }
    }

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

    // World bounds safety net. A player who fell out of the map during an
    // out-of-bounds countdown keeps falling so the published 4 s kill can land.
    if (this.pos.y < -18 && !mods.noRescue) this.respawn();
  }

  /**
   * Climb a ledge no higher than TUNING.stepHeight.
   *
   * The capsule stops a radius short of the face, so a probe under its own
   * centre never sees the step. This sweeps forward while lifted, takes the
   * first column whose floor is a real rise within the budget, and only moves
   * when the capsule fits at that height. A frame that finds no step keeps the
   * resolved position; it never pushes into the ledge and lets the solver
   * bounce the player back out.
   */
  private tryStepUp(
    dirX: number,
    dirZ: number,
    wantedLen: number,
    height: number,
    radius: number,
  ): void {
    const lift = TUNING.stepHeight + 0.06;
    const maxY = this.groundY + TUNING.stepHeight + 0.001;
    const reach = radius + Math.min(0.35, Math.max(0.12, wantedLen));
    for (let d = radius * 0.5; d <= reach + 1e-9; d += 0.06) {
      _step.set(this.pos.x + dirX * d, this.pos.y + lift, this.pos.z + dirZ * d);
      if (this.world.overlaps(_step, height, radius)) continue;
      const ground = this.world.groundHit(_step, radius, lift + 0.12);
      if (!ground || ground.normal.y <= 0.5) continue;
      if (ground.point.y > maxY || ground.point.y <= this.groundY + 0.02) continue;
      _step.y = ground.point.y + 0.002;
      if (this.world.overlaps(_step, height, radius)) continue;
      this.pos.copy(_step);
      return;
    }
  }

  private accelerate(wx: number, wz: number, wishSpeed: number, accel: number, dt: number): void {
    const current = this.vel.x * wx + this.vel.z * wz;
    const add = wishSpeed - current;
    if (add <= 0) return;
    const a = Math.min(accel * dt, add);
    this.vel.x += wx * a;
    this.vel.z += wz * a;
  }

  /**
   * Start a slide burst. The boost happens here, once: the entry speed is a
   * fixed value (not a multiplier of whatever you carried in), so every slide
   * feels the same. The glide can steer but never accelerate past that entry.
   */
  private beginSlide(mods: MoveMods): void {
    const sp = Math.hypot(this.vel.x, this.vel.z);
    if (sp < 1) return;
    this.sliding = true;
    this.crouching = true;
    this.slideT = TUNING.slideDuration;
    this.slideAirT = 0;
    this.slideDir.set(this.vel.x / sp, 0, this.vel.z / sp);
    const target = Math.min(
      TUNING.slideSpeed * mods.moveMult,
      TUNING.moveSpeedCap,
    );
    // A slow entry (easy-slide tap) still gets the same fixed burst; the speed
    // class decides whether the slide is allowed, not how fast it goes.
    this.vel.x = this.slideDir.x * target;
    this.vel.z = this.slideDir.z * target;
    this.speed = target;
    this.slideEntrySpeed = target;
    this.events.onSlide?.();
    // Slide lowers the capsule; nudge the eye down immediately.
    this.eyeCurrent = Math.min(this.eyeCurrent, TUNING.eyeSlide + 0.15);
  }

  /**
   * End the slide without ever growing the capsule into a ceiling. Standing up
   * is retried every frame in update() once the full-height probe is clear.
   */
  endSlide(): void {
    if (!this.sliding) return;
    this.sliding = false;
    this.slideT = 0;
    this.slideAirT = 0;
    this.slideEntrySpeed = 0;
    // A short cooldown makes each slide a deliberate move instead of a stutter.
    this.slideCooldown = TUNING.slideCooldown;
    if (this.canStand()) this.crouching = false;
    this.events.onSlideEnd?.();
  }

  /** True when the full standing capsule fits at the current position. */
  private canStand(): boolean {
    _step.copy(this.pos);
    _step.y += 0.04;
    return !this.world.overlaps(_step, TUNING.standHeight, TUNING.playerRadius);
  }

  /** Scale the horizontal velocity down to `max` if it is over. */
  private limitSpeed(max: number): void {
    const sp = Math.hypot(this.vel.x, this.vel.z);
    if (sp > max && sp > 0.0001) {
      const k = max / sp;
      this.vel.x *= k;
      this.vel.z *= k;
      this.speed = max;
    } else {
      this.speed = sp;
    }
  }

  /** The one hard governor over every horizontal movement source. */
  private clampHorizontal(max = TUNING.moveSpeedCap): void {
    this.limitSpeed(max);
  }

  /**
   * Move to a new spot and kill momentum without touching health.
   *
   * Used by the out-of-bounds guard: falling off the deck used to call
   * respawn(), which silently healed the player. A teleport must never be a
   * free heal, so it only resets position and movement state.
   */
  place(pos: THREE.Vector3): void {
    this.pos.copy(pos);
    this.viewY = pos.y;
    this.groundY = pos.y;
    this.vel.set(0, 0, 0);
    this.speed = 0;
    this.onGround = false;
    this.sliding = false;
    this.crouching = false;
    this.doubleJumpUsed = false;
    this.airDashUsed = false;
    this.landDip = 0;
    this.landDipVel = 0;
    this.eyeCurrent = TUNING.eyeStand;
    this.fallVy = 0;
    this.airJumpsUsed = 0;
    this.sinceJump = 10;
    this.jumpBuffer = 0;
    this.jumpCutT = 0;
    this.airCrouching = false;
    this.slideEntrySpeed = 0;
    this.slideCooldown = 0;
    this.slideT = 0;
    this.slideAirT = 0;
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
    this.groundY = this.pos.y;
    this.yaw = this.respawnYaw;
    this.vel.set(0, 0, 0);
    this.health = TUNING.maxHealth;
    this.alive = true;
    // A fresh life never inherits a chill or a raised guard.
    this.clearStatus();
    this.onGround = false;
    this.sliding = false;
    this.crouching = false;
    this.doubleJumpUsed = false;
    this.airDashUsed = false;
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
    this.slideEntrySpeed = 0;
    this.slideCooldown = 0;
    this.slideT = 0;
    this.slideAirT = 0;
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
    this.groundY = y;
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
