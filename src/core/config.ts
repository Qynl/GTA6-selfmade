/**
 * Movement / game tuning.
 *
 * Values are in metres and metres-per-second (1 three.js unit = 1 m).
 * Rivals is built on Roblox: WalkSpeed 16 studs/s, JumpPower 50 with gravity
 * 196.2 studs/s^2 (a ~6.4 stud / 1.8 m jump). We keep that floaty, high-jump
 * read while tightening the ground response so it feels like an arena FPS.
 */
export const TUNING = {
  // --- capsule -------------------------------------------------------------
  playerRadius: 0.36,
  standHeight: 1.82,
  crouchHeight: 1.18,
  eyeStand: 1.62,
  eyeCrouch: 0.98,
  eyeSlide: 0.82,
  slideHeight: 1.02,
  stepHeight: 0.42,
  maxSlopeDeg: 54,

  // --- gravity / jumping ---------------------------------------------------
  gravity: 27.2,
  jumpVelocity: 9.8, // ~1.76 m apex — the floaty Roblox jump read
  /** Extra launch off a ramp lip (ground normal below ~20 degrees). */
  rampJumpBoost: 3.1,
  doubleJumpVelocity: 8.35, // added on top of current vertical velocity
  coyoteTime: 0.13,
  jumpBuffer: 0.15,
  /** Releasing jump early clips the arc — variable-height jumps feel smooth. */
  jumpCutWindow: 0.16,
  jumpCutGravity: 1.9,
  // Roblox keeps a chunk of momentum in the air; we allow a little extra on
  // slide-jumps, which is the single most important Rivals movement tech.
  airControl: 0.78,
  airAccel: 34,
  airWishCap: 3.7,
  airDrag: 0.05,
  terminalVelocity: 60,
  // Air crouch ("tuck"): tighter ball, faster fall, sharper strafes.
  airCrouchGravity: 1.28,
  airCrouchControl: 1.32,
  airCrouchDrag: 0.025,

  // --- ground movement -----------------------------------------------------
  walkSpeed: 6.1,
  sprintSpeed: 8.35, // auto-sprint on by default, like every Rivals player has it
  groundAccel: 94,
  groundFriction: 11.0,
  strafeSpeedScale: 0.93,
  backwardSpeedScale: 0.86,

  // --- slide ---------------------------------------------------------------
  slideBoost: 1.42, // ~11.9 m/s at sprint entry
  slideMaxSpeed: 13.1,
  /** Linear deceleration while sliding (m/s^2) — Rivals slides keep their speed. */
  slideFriction: 2.55,
  slideDuration: 1.25,
  slideMinEntry: 5.4,
  slideJumpPreserve: 1.0,
  slideJumpCap: 14.1,
  slideCooldown: 0.0, // Rivals has no slide cooldown
  slideSteer: 1.4,
  rampSlideAccel: 16.5,

  // --- bunny hop -----------------------------------------------------------
  bhopWindow: 0.1,
  bhopSpeedCap: 14.4,
  bhopPreserve: 1.0,
  bhopMinSpeed: 6.2,

  // --- camera --------------------------------------------------------------
  baseFov: 100,
  adsFovDefault: 62,
  sensBase: 0.00082,
  pitchLimit: Math.PI / 2 - 0.02,
  bobFrequency: 9.4,
  bobAmount: 0.026,
  landingDip: 0.075,
  /** Visual-only vertical damping so step-ups and ramps do not snap the eye. */
  eyeSmoothGround: 26,
  eyeSmoothAir: 70,

  // --- combat --------------------------------------------------------------
  maxHealth: 100,
  meleeRange: 3.1,
  grenadeThrowSpeed: 16,
  grenadeFuse: 2.6,
  grenadeRadius: 6.2,
  grenadeDamage: 95,

  // --- sim -----------------------------------------------------------------
  fixedStep: 1 / 128,
  maxFrameDelta: 0.1,
} as const;

export const STORAGE_KEY = 'rivals-web-save-v1';
