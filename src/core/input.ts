/**
 * Keyboard + pointer-lock mouse input with edge-triggered presses.
 *
 * The game reads a snapshot once per render frame: `endFrame()` clears the
 * "pressed" edges and accumulated mouse delta.
 */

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

  private has(code: string): boolean {
    return this.down.has(code);
  }

  private hit(code: string): boolean {
    return this.pressed.has(code);
  }

  snapshot(): InputSnapshot {
    const active = this.enabled;
    const forward = active ? (this.has('KeyW') ? 1 : 0) - (this.has('KeyS') ? 1 : 0) : 0;
    const right = active ? (this.has('KeyD') ? 1 : 0) - (this.has('KeyA') ? 1 : 0) : 0;

    let slotPressed: number | null = null;
    for (let i = 0; i < 4; i++) {
      if (this.hit(`Digit${i + 1}`)) slotPressed = i;
    }

    return {
      forward,
      right,
      jump: active && this.has('Space'),
      jumpPressed: active && (this.hit('Space') || this.hit('KeyE')),
      crouch: active && (this.has('KeyC') || this.has('ControlLeft')),
      crouchPressed: active && (this.hit('KeyC') || this.hit('ControlLeft')),
      sprint: active && this.has('ShiftLeft'),
      fire: active && this.mouseButtons.has(0),
      firePressed: active && this.mousePressed.has(0),
      fireReleased: active && this.mouseReleased.has(0),
      aim: active && this.mouseButtons.has(2),
      reloadPressed: active && this.hit('KeyR'),
      quickMeleePressed: active && this.hit('KeyF'),
      quickUtilityPressed: active && this.hit('KeyG'),
      slotPressed,
      wheel: active ? this.wheelDelta : 0,
      mouseDX: active ? this.dx : 0,
      mouseDY: active ? this.dy : 0,
      interactPressed: active && this.hit('KeyE'),
      emotePressed: active && this.hit('KeyB'),
      clipPressed: active && this.hit('KeyV'),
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
