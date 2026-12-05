/**
 * Input: keyboard + pointer-lock mouse + wheel, with per-frame edge detection.
 *
 * Gameplay asks semantic actions (`input.down('sprint')`), UI asks raw keys.
 * Mouse buttons are only read while the pointer is locked so UI clicks never
 * fire the weapon.
 */
import { clamp } from './mathx.js';

const ACTIONS = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  sprint: ['ShiftLeft', 'ShiftRight'],
  jump: ['Space'],
  crawl: ['KeyC', 'ControlLeft'],
  enter: ['KeyF'],
  interact: ['KeyE'],
  fire: ['Mouse0'],
  aim: ['Mouse2'],
  reload: ['KeyR'],
  weapon1: ['Digit1'],
  weapon2: ['Digit2'],
  unarmed: ['Digit3'],
  wheel: ['KeyQ'],
  phone: ['KeyP'],
  map: ['KeyM'],
  pause: ['Escape'],
  radioNext: ['KeyN'],
  camera: ['KeyV'],
  horn: ['KeyH'],
  lookBack: ['KeyB'],
  headlights: ['KeyL'],
  handbrake: ['Space'],
  torch: ['KeyG'],
};

const keyToActions = new Map();
for (const [action, codes] of Object.entries(ACTIONS)) {
  for (const code of codes) {
    if (!keyToActions.has(code)) keyToActions.set(code, []);
    keyToActions.get(code).push(action);
  }
}

const MOUSE_ACTIONS = new Set(['fire', 'aim']);
const SWALLOW = new Set([
  'Space',
  'Tab',
  'KeyQ',
  'KeyP',
  'KeyM',
  'F1',
  'F5',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Slash',
  'Quote',
]);

class Input {
  constructor() {
    this.keys = new Set();
    this.pressed = new Set();
    this.released = new Set();
    this.mouse = { dx: 0, dy: 0, wheel: 0, x: 0, y: 0 };
    this.buttons = new Set();
    this.buttonsPressed = new Set();
    this.locked = false;
    this.everLocked = false;
    this.enabled = true;
    this.canvas = null;
    this.onLockChange = null;
    this.sensitivity = 1;
    this.invertY = false;
    this._touch = { x: 0, y: 0, active: false };
    this.dragging = false;
    this._dragX = 0;
    this._dragY = 0;
    this._clickHandlers = [];
    this._bound = false;
  }

  attach(canvas) {
    this.canvas = canvas;
    if (this._bound) return;
    this._bound = true;

    window.addEventListener('keydown', (e) => {
      const isGameKey = keyToActions.has(e.code);
      if (isGameKey && this.locked) e.preventDefault();
      if (e.code === 'Tab' && this.locked) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.code);
      this.pressed.add(e.code);
      if (SWALLOW.has(e.code) && this.locked) e.preventDefault();
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      this.released.add(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.buttons.clear();
      // Do not leave inputs stuck while the tab is in the background.
      this.mouse.dx = 0;
      this.mouse.dy = 0;
    });

    canvas.addEventListener('mousedown', (e) => {
      e.preventDefault();
      const code = 'Mouse' + e.button;
      if (!this.buttons.has(code)) this.buttonsPressed.add(code);
      this.buttons.add(code);
      // Fallback for browsers/iframes that refuse pointer lock: drag to look.
      if (!this.locked && e.button === 0) {
        this.dragging = true;
        this._dragX = e.clientX;
        this._dragY = e.clientY;
      }
    });

    window.addEventListener('mouseup', (e) => {
      this.buttons.delete('Mouse' + e.button);
      if (e.button === 0) this.dragging = false;
    });

    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      if (this.locked) {
        this.mouse.dx += e.movementX * this.sensitivity;
        this.mouse.dy += e.movementY * this.sensitivity * (this.invertY ? -1 : 1);
        return;
      }
      if (!this.dragging) return;
      this.mouse.dx += (e.clientX - this._dragX) * this.sensitivity * 1.2;
      this.mouse.dy += (e.clientY - this._dragY) * this.sensitivity * 1.2 * (this.invertY ? -1 : 1);
      this._dragX = e.clientX;
      this._dragY = e.clientY;
    });

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    canvas.addEventListener(
      'wheel',
      (e) => {
        if (!this.locked) return;
        e.preventDefault();
        this.mouse.wheel += Math.sign(e.deltaY);
      },
      { passive: false },
    );

    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === canvas;
      if (this.locked) this.everLocked = true;
      if (!this.locked) {
        this.keys.clear();
        this.buttons.clear();
      }
      if (this.onLockChange) this.onLockChange(this.locked);
    });

    document.addEventListener('pointerlockerror', () => {
      this.locked = false;
      if (this.onLockChange) this.onLockChange(false);
    });

    window.addEventListener('gamepadconnected', () => {
      console.info('[input] gamepad connected; keyboard and mouse remain primary');
    });
  }

  requestLock() {
    if (!this.canvas || this.locked) return;
    const p = this.canvas.requestPointerLock?.({ unadjustedMovement: true });
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Older browsers reject the options object; retry plainly.
        try {
          this.canvas.requestPointerLock();
        } catch {
          /* ignore */
        }
      });
    }
  }

  exitLock() {
    if (document.pointerLockElement) document.exitPointerLock();
  }

  down(action) {
    if (!this.enabled) return false;
    const codes = ACTIONS[action];
    if (!codes) return false;
    for (const c of codes) {
      if (c.startsWith('Mouse')) {
        if (this.buttons.has(c)) return true;
      } else if (this.keys.has(c)) return true;
    }
    return false;
  }

  justPressed(action) {
    if (!this.enabled) return false;
    const codes = ACTIONS[action];
    if (!codes) return false;
    for (const c of codes) {
      if (c.startsWith('Mouse')) {
        if (this.buttonsPressed.has(c)) return true;
      } else if (this.pressed.has(c)) return true;
    }
    return false;
  }

  keyDown(code) {
    return this.keys.has(code);
  }

  keyPressed(code) {
    return this.pressed.has(code);
  }

  /** Consume accumulated mouse delta. */
  takeMouse() {
    const dx = this.mouse.dx;
    const dy = this.mouse.dy;
    this.mouse.dx = 0;
    this.mouse.dy = 0;
    return { dx: clamp(dx, -260, 260), dy: clamp(dy, -260, 260) };
  }

  takeWheel() {
    const w = this.mouse.wheel;
    this.mouse.wheel = 0;
    return w;
  }

  /** Clear per-frame edges. Call once at the end of every frame. */
  update() {
    this.pressed.clear();
    this.released.clear();
    this.buttonsPressed.clear();
    this.mouse.dx = 0;
    this.mouse.dy = 0;
    this.mouse.wheel = 0;
  }

  /** Release all held state (used when opening menus). */
  releaseAll() {
    this.keys.clear();
    this.buttons.clear();
    this.pressed.clear();
    this.buttonsPressed.clear();
  }
}

export const input = new Input();
export { ACTIONS };
