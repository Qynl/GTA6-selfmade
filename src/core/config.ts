/**
 * Movement / game tuning.
 *
 * Values are in metres and metres-per-second (1 three.js unit = 1 m).
 * Rivals is built on Roblox: WalkSpeed 16 studs/s, JumpPower 50 with gravity
 * 196.2 studs/s^2 (a ~6.4 stud / 1.8 m jump). We keep that floaty, high-jump
 * read while tightening the ground response so it feels like an arena FPS.
 *
 * Movement budget (no walk/sprint split — one fast run speed):
 *   run 8.4 · crouch 6.1 · slide burst 11.5 · hard cap 11.8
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
  jumpVelocity: 9.8, // ~1.77 m apex — the floaty Roblox jump read
  doubleJumpVelocity: 8.35,
  /**
   * Ceiling for the vertical speed a double jump can leave you with. The second
   * jump used to add on top of an existing rise and could launch you like a
   * rocket; this caps the combined result.
   */
  doubleJumpMaxRise: 10.6,
  /**
   * Scythe air dash: one upward burst per airtime. It replaces the jump's
   * rise instead of stacking on top of it, so a dash off a slide-jump apex
   * reaches the high ground without turning into flight.
   */
  airDashVelocity: 15.4,
  /** Small forward shove in the dash, for gap crossings. */
  airDashForward: 2.6,
  coyoteTime: 0.13,
  jumpBuffer: 0.15,
  /** Releasing jump early clips the arc — variable-height jumps feel smooth. */
  jumpCutWindow: 0.16,
  jumpCutGravity: 1.9,
  // Roblox keeps a chunk of momentum in the air. Air control turns the arc;
  // it can never add unlimited speed because of the hard horizontal cap.
  airControl: 0.9,
  airAccel: 34,
  airWishCap: 3.4,
  airDrag: 0.04,
  terminalVelocity: 60,
  // Air crouch ("tuck"): tighter ball and sharper strafes. It does NOT change
  // gravity — a heavier fall made jump arcs feel broken.
  airCrouchWishCap: 3.9,
  airCrouchControl: 1.25,
  airCrouchDrag: 0.02,

  // --- ground movement -----------------------------------------------------
  /** Crouch (not slide) walk speed. */
  walkSpeed: 6.1,
  /** The one normal run speed. Auto-sprint is always on, like Rivals. */
  sprintSpeed: 8.4,
  groundAccel: 96,
  groundFriction: 11.5,
  strafeSpeedScale: 0.94,
  backwardSpeedScale: 0.88,

  // --- slide ---------------------------------------------------------------
  /**
   * RIVALS' slide is a short, punchy burst, not a long glide: it always bursts
   * to the same speed (never a multiplier of whatever speed you happened to
   * carry), drains back to run speed over the slide, and a slide-jump keeps
   * most of what is left. One fixed entry speed means a slide from a walk, a
   * ramp or a previous chain feels identical.
   */
  slideSpeed: 11.5,
  slideDuration: 0.62,
  slideMinEntry: 7.0, // you must actually be running to start one
  slideJumpCap: 11.2,
  slideCooldown: 0.22,
  /** Radians per second the slide direction can be steered. */
  slideSteerRate: 6.5,
  /** Brief airtime (ramp seams, kerbs) that must not cancel a slide. */
  slideAirGrace: 0.1,
  /** Blocked / slowed below this, the slide gives up. */
  slideExitSpeed: 3.8,

  /**
   * HARD horizontal speed ceiling for every movement source — slide, ramp,
   * bunny hop, air strafing, landing preservation. One clamp after every
   * velocity change means no chain of tech can ever run away.
   */
  moveSpeedCap: 11.8,

  // --- bunny hop -----------------------------------------------------------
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
