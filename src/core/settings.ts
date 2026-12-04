import type { GameSettings } from './types';
import { STORAGE_KEY } from './config';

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
