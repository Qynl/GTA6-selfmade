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
  gravity: 26.5,
  jumpVelocity: 9.65, // ~1.76 m apex — the floaty Roblox jump read
  /** Extra launch off a ramp lip (ground normal below ~20 degrees). */
  rampJumpBoost: 3.1,
  doubleJumpVelocity: 8.2, // added on top of current vertical velocity
  coyoteTime: 0.12,
  jumpBuffer: 0.14,
  // Roblox keeps a chunk of momentum in the air; we allow a little extra on
  // slide-jumps, which is the single most important Rivals movement tech.
  airControl: 0.7,
  airAccel: 30,
  airWishCap: 3.4,
  airDrag: 0.06,
  terminalVelocity: 58,

  // --- ground movement -----------------------------------------------------
  walkSpeed: 6.1,
  sprintSpeed: 8.35, // auto-sprint on by default, like every Rivals player has it
  groundAccel: 88,
  groundFriction: 11.2,
  strafeSpeedScale: 0.92,
  backwardSpeedScale: 0.86,

  // --- slide ---------------------------------------------------------------
  slideBoost: 1.4, // ~11.7 m/s at sprint entry
  slideMaxSpeed: 12.8,
  /** Linear deceleration while sliding (m/s^2) — Rivals slides keep their speed. */
  slideFriction: 2.9,
  slideDuration: 1.05,
  slideMinEntry: 5.4,
  slideJumpPreserve: 1.0,
  slideJumpCap: 13.6,
  slideCooldown: 0.0, // Rivals has no slide cooldown
  slideSteer: 1.35,
  rampSlideAccel: 15.5,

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
  bobAmount: 0.028,
  landingDip: 0.075,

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
