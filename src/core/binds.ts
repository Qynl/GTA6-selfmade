/**
 * Player-chosen key binds.
 *
 * One keyboard key per action. Fire and aim stay on the mouse so the browser
 * never loses pointer lock, and Tab / Escape / the slot digits stay reserved
 * for menus and the loadout.
 */

export type BindAction =
  | 'forward'
  | 'back'
  | 'left'
  | 'right'
  | 'jump'
  | 'crouch'
  | 'sprint'
  | 'reload'
  | 'melee'
  | 'utility'
  | 'interact'
  | 'emote'
  | 'clip';

export type KeyBinds = Record<BindAction, string>;

export interface BindRow {
  action: BindAction;
  label: string;
  group: 'Movement' | 'Weapons' | 'Interface';
}

export const BIND_ROWS: BindRow[] = [
  { action: 'forward', label: 'Move forward', group: 'Movement' },
  { action: 'back', label: 'Move back', group: 'Movement' },
  { action: 'left', label: 'Strafe left', group: 'Movement' },
  { action: 'right', label: 'Strafe right', group: 'Movement' },
  { action: 'jump', label: 'Jump', group: 'Movement' },
  { action: 'crouch', label: 'Crouch / slide', group: 'Movement' },
  { action: 'sprint', label: 'Sprint', group: 'Movement' },
  { action: 'reload', label: 'Reload', group: 'Weapons' },
  { action: 'melee', label: 'Quick melee', group: 'Weapons' },
  { action: 'utility', label: 'Quick utility', group: 'Weapons' },
  { action: 'interact', label: 'Interact', group: 'Interface' },
  { action: 'emote', label: 'Emote', group: 'Interface' },
  { action: 'clip', label: 'Save clip', group: 'Interface' },
];

export const DEFAULT_BINDS: KeyBinds = {
  forward: 'KeyW',
  back: 'KeyS',
  left: 'KeyA',
  right: 'KeyD',
  jump: 'Space',
  crouch: 'KeyC',
  sprint: 'ShiftLeft',
  reload: 'KeyR',
  melee: 'KeyF',
  utility: 'KeyG',
  interact: 'KeyE',
  emote: 'KeyB',
  clip: 'KeyV',
};

/** Keys the game owns. A bind can never take one of these. */
export const RESERVED_BINDS: Record<string, string> = {
  Tab: 'the scoreboard',
  Escape: 'pause and the menus',
  Enter: 'respawn',
  NumpadEnter: 'respawn',
  F3: 'the debug readout',
  F5: 'the browser reload',
  Digit1: 'weapon slot 1',
  Digit2: 'weapon slot 2',
  Digit3: 'weapon slot 3',
  Digit4: 'weapon slot 4',
};

const SPECIAL_LABELS: Record<string, string> = {
  Space: 'SPACE',
  Tab: 'TAB',
  Enter: 'ENTER',
  NumpadEnter: 'NUM ENTER',
  Escape: 'ESC',
  Backspace: 'BACKSPACE',
  Delete: 'DEL',
  Insert: 'INS',
  ShiftLeft: 'L SHIFT',
  ShiftRight: 'R SHIFT',
  ControlLeft: 'L CTRL',
  ControlRight: 'R CTRL',
  AltLeft: 'L ALT',
  AltRight: 'R ALT',
  MetaLeft: 'L META',
  MetaRight: 'R META',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
  Backquote: '`',
  CapsLock: 'CAPS',
  PageUp: 'PG UP',
  PageDown: 'PG DN',
  Home: 'HOME',
  End: 'END',
};

const KEY_TO_CODE: Record<string, string> = {
  ' ': 'Space',
  ';': 'Semicolon',
  '=': 'Equal',
  '-': 'Minus',
  ',': 'Comma',
  '.': 'Period',
  '/': 'Slash',
  '\\': 'Backslash',
  '[': 'BracketLeft',
  ']': 'BracketRight',
  "'": 'Quote',
  '`': 'Backquote',
  ArrowUp: 'ArrowUp',
  ArrowDown: 'ArrowDown',
  ArrowLeft: 'ArrowLeft',
  ArrowRight: 'ArrowRight',
  Tab: 'Tab',
  Enter: 'Enter',
  Escape: 'Escape',
  Backspace: 'Backspace',
  Delete: 'Delete',
  Insert: 'Insert',
  CapsLock: 'CapsLock',
  PageUp: 'PageUp',
  PageDown: 'PageDown',
  Home: 'Home',
  End: 'End',
  Shift: 'ShiftLeft',
  Control: 'ControlLeft',
  Alt: 'AltLeft',
  Meta: 'MetaLeft',
};

/**
 * Rebuild a KeyboardEvent.code from KeyboardEvent.key. Some inputs (virtual
 * keyboards, synthetic events) leave `code` empty; without this the bind would
 * save as a blank key.
 */
export function keyToCode(key: string): string {
  if (!key) return '';
  if (key.length === 1) {
    const ch = key.toUpperCase();
    if (/[A-Z]/.test(ch)) return `Key${ch}`;
    if (/[0-9]/.test(ch)) return `Digit${ch}`;
    return KEY_TO_CODE[key] ?? '';
  }
  if (/^F([1-9]|1[0-2])$/.test(key)) return key;
  return KEY_TO_CODE[key] ?? '';
}

/** Short, readable name for a KeyboardEvent.code. */
export function keyLabel(code: string): string {
  if (!code) return '—';
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit[0-9]$/.test(code)) return code.slice(5);
  if (/^Numpad[0-9]$/.test(code)) return `NUM ${code.slice(6)}`;
  return SPECIAL_LABELS[code] ?? code.toUpperCase();
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Repair a saved bind table: fill missing actions, drop reserved or unknown
 * keys and give a duplicated key back to the action that owns the default.
 */
export function sanitizeBinds(raw: unknown): KeyBinds {
  const out: KeyBinds = { ...DEFAULT_BINDS };
  if (isObject(raw)) {
    for (const row of BIND_ROWS) {
      const code = raw[row.action];
      if (typeof code === 'string' && code && !RESERVED_BINDS[code]) out[row.action] = code;
    }
  }
  const used = new Set<string>();
  for (const row of BIND_ROWS) {
    let code = out[row.action];
    if (!code || used.has(code)) code = DEFAULT_BINDS[row.action];
    if (used.has(code)) code = '';
    out[row.action] = code;
    if (code) used.add(code);
  }
  return out;
}

/**
 * Set one action's key. A key that already belongs to another action is
 * swapped, so no action is ever left without a key by accident.
 */
export function withBind(
  binds: KeyBinds,
  action: BindAction,
  code: string,
): { binds: KeyBinds; swapped: BindAction | null } {
  const next: KeyBinds = { ...binds };
  if (!code) return { binds: next, swapped: null };
  const other = BIND_ROWS.find((r) => r.action !== action && next[r.action] === code)?.action ?? null;
  if (other) next[other] = next[action];
  next[action] = code;
  return { binds: next, swapped: other };
}
