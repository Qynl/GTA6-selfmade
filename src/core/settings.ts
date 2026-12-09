import type { GameSettings, WeaponId } from './types';
import { STORAGE_KEY } from './config';
import { WEAPONS } from '../weapons/data';
import { DEFAULT_BINDS, sanitizeBinds } from './binds';

/** Pick a real weapon for every loadout slot, whatever the save contains. */
export function sanitizeLoadout(loadout: GameSettings['loadout']): GameSettings['loadout'] {
  const pick = (slot: keyof GameSettings['loadout'], fallback: WeaponId): WeaponId => {
    const id = loadout?.[slot];
    return id && WEAPONS[id] && WEAPONS[id].slot === slot ? id : fallback;
  };
  return {
    primary: pick('primary', 'assault'),
    secondary: pick('secondary', 'handgun'),
    melee: pick('melee', 'fists'),
    utility: pick('utility', 'grenade'),
  };
}

export const DEFAULT_SETTINGS: GameSettings = {
  sensitivity: 1.0,
  fov: 100,
  adsSensitivity: 0.85,
  invertY: false,
  showFps: true,
  cameraShake: true,
  viewmodelSway: true,
  crosshairColor: '#ffffff',
  crosshairGap: 5,
  crosshairThickness: 2,
  crosshairDot: true,
  crosshairOutline: true,
  dynamicCrosshair: true,
  autoSprint: true,
  easySlide: true,
  masterVolume: 0.85,
  sfxVolume: 1.0,
  musicVolume: 0.55,
  showDamageNumbers: true,
  damageFlash: true,
  showBlood: true,
  botsEnabled: true,
  botCount: 2,
  botDifficulty: 1,
  loadout: {
    primary: 'assault',
    secondary: 'handgun',
    melee: 'fists',
    utility: 'grenade',
  },
  quality: 'high',
  showScoreboardHints: true,
  keybinds: { ...DEFAULT_BINDS },
};

export interface SaveData {
  settings: GameSettings;
  /** Lifetime eliminations per weapon, the number the mastery card shows. */
  mastery: Record<string, number>;
  elims: number;
  playtime: number;
  bestStreak: number;
  bestTTK: number;
  matches: number;
  kills: number;
  deaths: number;
  name: string;
  /* --- cosmetics / economy ---------------------------------------------- */
  coins: number;
  tickets: number;
  /** RIVALS-style earned currency: Keys are the main currency. */
  keys: number;
  /** Non-purchasable stand-in for Robux, earned by playing. */
  robux: number;
  /** Prepaid case openings from the discounted three-case bundle. */
  caseCredits: number;
  /** Lifetime Arena Pass XP. */
  xp: number;
  ownedSkins: string[];
  equippedSkin: string;
  /** Per-weapon skin selection. A weapon with no entry uses the stock finish. */
  equippedWeaponSkins: Record<string, string>;
  ownedWraps: string[];
  equippedWrap: string;
  /** Lifetime seconds equipped with each weapon, for contract/mastery playtime. */
  weaponPlaytime: Record<string, number>;
  /** Claimed mastery levels per weapon. */
  masteryClaimed: Record<string, number[]>;
  /** Claimed RIVALS contract milestone ids per weapon. */
  contractClaimed: Record<string, string[]>;
  /** Pass tiers whose reward has been collected. */
  claimedTiers: number[];
  /** Day stamp of the last login reward. */
  dailyClaimed: string;
  loginStreak: number;
  /** Day the current shop offers were rolled for. */
  shopDay: string;
  /** Skin ids already bought from the current day's shop. */
  shopBought: string[];
}

export const DEFAULT_SAVE: SaveData = {
  settings: DEFAULT_SETTINGS,
  mastery: {},
  elims: 0,
  playtime: 0,
  bestStreak: 0,
  bestTTK: 0,
  matches: 0,
  kills: 0,
  deaths: 0,
  name: 'Player',
  coins: 250,
  tickets: 30,
  keys: 25,
  robux: 750,
  caseCredits: 0,
  xp: 0,
  ownedSkins: ['standard'],
  equippedSkin: 'standard',
  equippedWeaponSkins: {},
  ownedWraps: [],
  equippedWrap: '',
  weaponPlaytime: {},
  masteryClaimed: {},
  contractClaimed: {},
  claimedTiers: [],
  dailyClaimed: '',
  loginStreak: 0,
  shopDay: '',
  shopBought: [],
};

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function merge<T>(base: T, override: unknown): T {
  if (!isObject(base) || !isObject(override)) {
    return (override === undefined ? base : (override as T));
  }
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const key of Object.keys(override)) {
    const b = (base as Record<string, unknown>)[key];
    const o = override[key];
    out[key] = isObject(b) && isObject(o) ? merge(b, o) : o;
  }
  return out as T;
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed)) return structuredClone(DEFAULT_SAVE);
    const merged = merge(DEFAULT_SAVE, parsed);
    // Guard against corrupt numeric fields.
    merged.elims = Number.isFinite(merged.elims) ? merged.elims : 0;
    merged.playtime = Number.isFinite(merged.playtime) ? merged.playtime : 0;
    merged.bestTTK = Number.isFinite(merged.bestTTK) ? merged.bestTTK : 0;
    merged.settings.fov = Math.min(120, Math.max(70, merged.settings.fov));
    merged.settings.sensitivity = Math.min(4, Math.max(0.1, merged.settings.sensitivity));
    // A save can name a weapon that no longer exists (or one from the wrong
    // slot after a rebalance). Fall back to the default for that slot instead
    // of crashing the loadout or equipping an undefined weapon.
    merged.settings.loadout = sanitizeLoadout(merged.settings.loadout);
    merged.settings.keybinds = sanitizeBinds(merged.settings.keybinds);
    return merged;
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function saveGame(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* storage full / private mode — the game still runs */
  }
}

let saveTimer = 0;
export function saveSoon(get: () => SaveData): void {
  if (saveTimer) window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    saveTimer = 0;
    saveGame(get());
  }, 400);
}
