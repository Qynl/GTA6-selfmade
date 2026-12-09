/**
 * Keyboard + pointer-lock mouse input with edge-triggered presses.
 *
 * The game reads a snapshot once per render frame: `endFrame()` clears the
 * "pressed" edges and accumulated mouse delta.
 */

import { DEFAULT_BINDS, type BindAction, type KeyBinds } from './binds';

export interface InputSnapshot {
  forward: number;
  right: number;
  jump: boolean;
  jumpPressed: boolean;
  crouch: boolean;
  crouchPressed: boolean;
  sprint: boolean;
  fire: boolean;
  firePressed: boolean;
  fireReleased: boolean;
  aim: boolean;
  reloadPressed: boolean;
  quickMeleePressed: boolean;
  quickUtilityPressed: boolean;
  slotPressed: number | null;
  wheel: number;
  mouseDX: number;
  mouseDY: number;
  interactPressed: boolean;
  emotePressed: boolean;
  /** V — save the last 30 seconds to the theatre. */
  clipPressed: boolean;
}

export class Input {
  private down = new Set<string>();
  private pressed = new Set<string>();
  private mouseButtons = new Set<number>();
  private mousePressed = new Set<number>();
  private mouseReleased = new Set<number>();
  private wheelDelta = 0;
  private dx = 0;
  private dy = 0;
  private locked = false;
  /** Browsers can fire one huge synthetic mousemove when the pointer locks. */
  private lockGraceUntil = 0;

  /** Suppresses gameplay input while menus are open. */
  enabled = true;

  private binds: KeyBinds = { ...DEFAULT_BINDS };

  onLockChange: ((locked: boolean) => void) | null = null;

  constructor(private target: HTMLElement) {
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    document.addEventListener('pointerlockchange', this.handlePointerLock);
    document.addEventListener('mousemove', this.handleMouseMove);
    document.addEventListener('mousedown', this.handleMouseDown);
    document.addEventListener('mouseup', this.handleMouseUp);
    document.addEventListener('contextmenu', this.handleContextMenu);
    document.addEventListener('wheel', this.handleWheel, { passive: false });
  }

  /** Apply the player's key table. Missing entries fall back to the default. */
  setBinds(binds: KeyBinds): void {
    this.binds = { ...DEFAULT_BINDS, ...binds };
  }

  /** Drop any held mouse buttons (menu clicks can bleed into the first frame). */
  resetButtons(): void {
    this.mouseButtons.clear();
    this.mousePressed.clear();
    this.mouseReleased.clear();
    this.dx = 0;
    this.dy = 0;
  }

  requestLock(): void {
    if (document.pointerLockElement !== this.target) {
      void this.target.requestPointerLock();
    }
  }

  exitLock(): void {
    if (document.pointerLockElement === this.target) document.exitPointerLock();
  }

  get isLocked(): boolean {
    return this.locked;
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.code === 'Tab' || e.code === 'Space') e.preventDefault();
    if (e.code === 'F3' || (e.ctrlKey && e.code === 'KeyR')) return;
    if (!this.down.has(e.code)) this.pressed.add(e.code);
    this.down.add(e.code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.down.delete(e.code);
  };

  private handleBlur = (): void => {
    this.down.clear();
    this.pressed.clear();
    this.mouseButtons.clear();
    this.mousePressed.clear();
    this.mouseReleased.clear();
  };

  private handlePointerLock = (): void => {
    this.locked = document.pointerLockElement === this.target;
    if (this.locked) this.lockGraceUntil = performance.now() + 140;
    if (!this.locked) {
      this.down.clear();
      this.pressed.clear();
      this.mouseButtons.clear();
      this.mousePressed.clear();
      this.mouseReleased.clear();
    }
    this.onLockChange?.(this.locked);
  };

  private handleMouseMove = (e: MouseEvent): void => {
    if (!this.locked || !this.enabled) return;
    if (performance.now() < this.lockGraceUntil) return;
    // Reject single-event spikes (lock warp, alt-tab, remote input) instead of
    // letting them snap the camera to the pitch clamp.
    if (Math.abs(e.movementX) > 320 || Math.abs(e.movementY) > 320) return;
    this.dx += e.movementX;
    this.dy += e.movementY;
  };

  private handleMouseDown = (e: MouseEvent): void => {
    if (!this.locked) return;
    if (e.button === 0 || e.button === 2) e.preventDefault();
    if (!this.mouseButtons.has(e.button)) this.mousePressed.add(e.button);
    this.mouseButtons.add(e.button);
  };

  private handleMouseUp = (e: MouseEvent): void => {
    if (this.mouseButtons.has(e.button)) this.mouseReleased.add(e.button);
    this.mouseButtons.delete(e.button);
  };

  private handleContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private handleWheel = (e: WheelEvent): void => {
    if (!this.locked || !this.enabled) return;
    e.preventDefault();
    this.wheelDelta += Math.sign(e.deltaY);
  };

  private held(action: BindAction): boolean {
    const code = this.binds[action];
    return !!code && this.down.has(code);
  }

  private tapped(action: BindAction): boolean {
    const code = this.binds[action];
    return !!code && this.pressed.has(code);
  }

  snapshot(): InputSnapshot {
    const active = this.enabled;
    const forward = active ? (this.held('forward') ? 1 : 0) - (this.held('back') ? 1 : 0) : 0;
    const right = active ? (this.held('right') ? 1 : 0) - (this.held('left') ? 1 : 0) : 0;

    let slotPressed: number | null = null;
    for (let i = 0; i < 4; i++) {
      if (this.pressed.has(`Digit${i + 1}`)) slotPressed = i;
    }

    const jump = this.held('jump');
    const jumpPressed = this.tapped('jump');
    const interactPressed = this.tapped('interact');

    return {
      forward,
      right,
      // Interact also starts a jump, the way the old fixed E key did.
      jump: active && jump,
      jumpPressed: active && (jumpPressed || interactPressed),
      crouch: active && this.held('crouch'),
      crouchPressed: active && this.tapped('crouch'),
      sprint: active && this.held('sprint'),
      fire: active && this.mouseButtons.has(0),
      firePressed: active && this.mousePressed.has(0),
      fireReleased: active && this.mouseReleased.has(0),
      aim: active && this.mouseButtons.has(2),
      reloadPressed: active && this.tapped('reload'),
      quickMeleePressed: active && this.tapped('melee'),
      quickUtilityPressed: active && this.tapped('utility'),
      slotPressed,
      wheel: active ? this.wheelDelta : 0,
      mouseDX: active ? this.dx : 0,
      mouseDY: active ? this.dy : 0,
      interactPressed: active && interactPressed,
      emotePressed: active && this.tapped('emote'),
      clipPressed: active && this.tapped('clip'),
    };
  }

  endFrame(): void {
    this.pressed.clear();
    this.mousePressed.clear();
    this.mouseReleased.clear();
    this.wheelDelta = 0;
    this.dx = 0;
    this.dy = 0;
  }

  dispose(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    document.removeEventListener('pointerlockchange', this.handlePointerLock);
    document.removeEventListener('mousemove', this.handleMouseMove);
    document.removeEventListener('mousedown', this.handleMouseDown);
    document.removeEventListener('mouseup', this.handleMouseUp);
    document.removeEventListener('contextmenu', this.handleContextMenu);
    document.removeEventListener('wheel', this.handleWheel);
  }
}
