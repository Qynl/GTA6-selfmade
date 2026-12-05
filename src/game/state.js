/**
 * Persistent game state: economy, rank, health, weapons, wanted level, settings.
 *
 * This module is deliberately free of Three.js so the HUD, audio and gameplay
 * layers can all depend on it without pulling in the renderer.
 */
import { bus, EV } from '../core/events.js';
import { clamp } from '../core/mathx.js';

const SAVE_KEY = 'paradise-vice-save-v1';
// Players who put time into the earlier build keep their profile; the first
// successful load silently migrates it to the new key.
const LEGACY_SAVE_KEY = 'mirage-city-save-v1';

export const WEAPONS = {
  unarmed: {
    id: 'unarmed',
    name: 'Unarmed',
    slot: 3,
    damage: 12,
    rpm: 110,
    mag: 0,
    spread: 0.02,
    range: 2.2,
    auto: false,
    melee: true,
    icon: 'fist',
  },
  pistol: {
    id: 'pistol',
    name: 'Vesper 9',
    slot: 1,
    damage: 26,
    headshot: 3.2,
    rpm: 340,
    mag: 12,
    spread: 0.012,
    range: 90,
    auto: false,
    pellets: 1,
    icon: 'pistol',
    price: 0,
    tracerColor: 0xffe1a8,
  },
  smg: {
    id: 'smg',
    name: 'Kestrel SMG',
    slot: 2,
    damage: 15,
    headshot: 2.4,
    rpm: 780,
    mag: 30,
    spread: 0.028,
    range: 70,
    auto: true,
    pellets: 1,
    icon: 'smg',
    price: 4500,
    tracerColor: 0xfff0c0,
  },
  shotgun: {
    id: 'shotgun',
    name: 'Marlowe 12',
    slot: 2,
    damage: 11,
    headshot: 1.8,
    rpm: 75,
    mag: 6,
    spread: 0.075,
    range: 34,
    auto: false,
    pellets: 8,
    icon: 'shotgun',
    price: 7800,
    tracerColor: 0xffd090,
  },
};

export const RANK_THRESHOLDS = [
  0, 800, 2100, 4000, 6600, 10000, 14500, 20000, 27000, 35500, 46000, 59000, 75000, 94000,
  117000, 145000, 178000, 218000, 266000, 325000,
];

export const DEFAULT_SETTINGS = {
  quality: 'medium',
  fov: 72,
  sensitivity: 1,
  invertY: false,
  cameraShake: true,
  motionBlur: false,
  masterVolume: 0.85,
  sfxVolume: 0.9,
  musicVolume: 0.55,
  radio: true,
  radioStation: 0,
  showFps: false,
  radarRotate: true,
  subtitles: true,
  damageNumbers: true,
};

function defaultState() {
  return {
    cash: 2400,
    bank: 18500,
    xp: 0,
    rank: 1,
    health: 100,
    armor: 0,
    maxHealth: 100,
    maxArmor: 100,
    wanted: 0,
    wantedHeat: 0,
    weapon: 'pistol',
    unlocked: ['pistol'],
    ammo: {
      pistol: { mag: 12, reserve: 96 },
      smg: { mag: 30, reserve: 180 },
      shotgun: { mag: 6, reserve: 48 },
    },
    settings: { ...DEFAULT_SETTINGS },
    stats: {
      missionsDone: 0,
      missionsFailed: 0,
      kills: 0,
      arrests: 0,
      distanceDriven: 0,
      distanceWalked: 0,
      vehiclesStolen: 0,
      cashEarned: 0,
      timePlayed: 0,
      nearMisses: 0,
      topSpeed: 0,
    },
    garage: [],
    lastPos: { x: 0, z: 0, heading: 0 },
    // Grid signature. Saves made before the map grew must not drop the player
    // into what is now the middle of a city block.
    mapId: '',
    tutorialSeen: false,
    createdAt: Date.now(),
  };
}

class GameState {
  constructor() {
    Object.assign(this, defaultState());
    this.listeners = new Set();
    this._saveTimer = 0;
  }

  /* ------------------------------- economy ------------------------------- */

  addCash(amount, reason = '') {
    if (!amount) return;
    this.cash = Math.max(0, this.cash + amount);
    if (amount > 0) this.stats.cashEarned += amount;
    bus.emit(EV.MONEY_CHANGE, { cash: this.cash, bank: this.bank, delta: amount, reason });
    this.queueSave();
  }

  spend(amount) {
    if (amount > this.cash) return false;
    this.cash -= amount;
    bus.emit(EV.MONEY_CHANGE, { cash: this.cash, bank: this.bank, delta: -amount });
    this.queueSave();
    return true;
  }

  deposit(amount) {
    const amt = Math.min(amount, this.cash);
    if (amt <= 0) return 0;
    this.cash -= amt;
    this.bank += amt;
    bus.emit(EV.MONEY_CHANGE, { cash: this.cash, bank: this.bank, delta: 0 });
    this.queueSave();
    return amt;
  }

  addXp(amount) {
    if (amount <= 0) return;
    this.xp += amount;
    const previous = this.rank;
    this.rank = this.rankForXp(this.xp);
    bus.emit(EV.XP_CHANGE, { xp: this.xp, rank: this.rank, gained: amount });
    if (this.rank > previous) bus.emit(EV.RANK_UP, { rank: this.rank, previous });
    this.queueSave();
  }

  rankForXp(xp) {
    let r = 1;
    for (let i = 0; i < RANK_THRESHOLDS.length; i++) if (xp >= RANK_THRESHOLDS[i]) r = i + 1;
    return r;
  }

  xpForNextRank() {
    const next = RANK_THRESHOLDS[this.rank] ?? RANK_THRESHOLDS[RANK_THRESHOLDS.length - 1];
    const base = RANK_THRESHOLDS[this.rank - 1] ?? 0;
    return { current: this.xp - base, needed: Math.max(1, next - base), next };
  }

  /* ------------------------------ vitals -------------------------------- */

  setHealth(v) {
    const next = clamp(v, 0, this.maxHealth);
    if (next === this.health) return;
    this.health = next;
    bus.emit(EV.PLAYER_HEALTH, { health: this.health, max: this.maxHealth });
    if (this.health <= 0) bus.emit(EV.PLAYER_DEATH, {});
    this.queueSave();
  }

  damage(amount, { ignoreArmor = false } = {}) {
    if (amount <= 0) return;
    let remaining = amount;
    if (!ignoreArmor && this.armor > 0) {
      const absorbed = Math.min(this.armor, remaining * 0.72);
      this.armor -= absorbed;
      remaining -= absorbed;
      bus.emit(EV.PLAYER_ARMOR, { armor: this.armor, max: this.maxArmor });
    }
    this.setHealth(this.health - remaining);
    bus.emit(EV.PLAYER_DAMAGE, { amount: remaining, health: this.health });
  }

  heal(amount) {
    this.setHealth(this.health + amount);
  }

  addArmor(amount) {
    this.armor = clamp(this.armor + amount, 0, this.maxArmor);
    bus.emit(EV.PLAYER_ARMOR, { armor: this.armor, max: this.maxArmor });
    this.queueSave();
  }

  /* ------------------------------- wanted -------------------------------- */

  setWanted(stars) {
    const next = clamp(Math.round(stars), 0, 5);
    if (next === this.wanted) return;
    const prev = this.wanted;
    this.wanted = next;
    this.wantedHeat = 0;
    bus.emit(EV.WANTED_CHANGE, { wanted: next, previous: prev });
    if (next === 0) bus.emit(EV.WANTED_CLEARED, {});
    this.queueSave();
  }

  raiseWanted(by = 1) {
    this.setWanted(Math.min(5, this.wanted + by));
  }

  /* ------------------------------- weapons ------------------------------- */

  get weaponDef() {
    return WEAPONS[this.weapon] ?? WEAPONS.unarmed;
  }

  get ammoState() {
    return this.ammo[this.weapon] ?? { mag: 0, reserve: 0 };
  }

  equip(id) {
    if (!WEAPONS[id]) return false;
    if (id !== 'unarmed' && !this.unlocked.includes(id)) return false;
    if (this.weapon === id) return true;
    this.weapon = id;
    bus.emit(EV.INVENTORY_CHANGE, { weapon: id, ammo: this.ammoState });
    return true;
  }

  unlockWeapon(id) {
    if (this.unlocked.includes(id)) return;
    this.unlocked.push(id);
    bus.emit(EV.INVENTORY_CHANGE, { weapon: this.weapon, ammo: this.ammoState, unlocked: id });
    this.queueSave();
  }

  consumeAmmo() {
    const a = this.ammo[this.weapon];
    if (!a || a.mag <= 0) return false;
    a.mag -= 1;
    bus.emit(EV.INVENTORY_CHANGE, { weapon: this.weapon, ammo: a });
    return true;
  }

  reload() {
    const a = this.ammo[this.weapon];
    const def = this.weaponDef;
    if (!a || !def.mag || a.mag >= def.mag || a.reserve <= 0) return false;
    const need = def.mag - a.mag;
    const take = Math.min(need, a.reserve);
    a.mag += take;
    a.reserve -= take;
    bus.emit(EV.INVENTORY_CHANGE, { weapon: this.weapon, ammo: a });
    this.queueSave();
    return true;
  }

  refillAmmo() {
    for (const [id, a] of Object.entries(this.ammo)) {
      const def = WEAPONS[id];
      if (!def) continue;
      a.reserve = Math.max(a.reserve, def.mag * 8);
    }
    bus.emit(EV.INVENTORY_CHANGE, { weapon: this.weapon, ammo: this.ammoState });
  }

  /* ------------------------------- settings ------------------------------ */

  setSetting(key, value) {
    this.settings[key] = value;
    bus.emit('settings:change', { key, value });
    this.save();
  }

  /* ------------------------------- saving -------------------------------- */

  queueSave() {
    this._saveTimer = 2.5;
  }

  tickSave(dt) {
    if (this._saveTimer > 0) {
      this._saveTimer -= dt;
      if (this._saveTimer <= 0) this.save();
    }
  }

  save() {
    try {
      const data = {
        cash: this.cash,
        bank: this.bank,
        xp: this.xp,
        weapon: this.weapon,
        unlocked: this.unlocked,
        ammo: this.ammo,
        armor: this.armor,
        health: Math.max(35, this.health),
        settings: this.settings,
        stats: this.stats,
        garage: this.garage,
        lastPos: this.lastPos,
        mapId: this.mapId,
        tutorialSeen: this.tutorialSeen,
        createdAt: this.createdAt,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      /* storage may be disabled; the game keeps running in memory */
    }
  }

  load() {
    let data = null;
    let migrated = false;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        try {
          data = JSON.parse(raw);
        } catch {
          data = null; // a corrupt new slot must not hide a valid legacy slot
        }
      }
      if (!data) {
        const legacy = localStorage.getItem(LEGACY_SAVE_KEY);
        if (legacy) {
          data = JSON.parse(legacy);
          migrated = true;
        }
      }
      if (!data || typeof data !== 'object') return false;
      Object.assign(this, defaultState(), data);
      this.settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
      this.stats = { ...defaultState().stats, ...(data.stats || {}) };
      this.rank = this.rankForXp(this.xp);
      this.health = Math.max(50, Math.min(this.maxHealth, data.health ?? 100));
      this.wanted = 0;
      if (migrated) {
        this.save();
        // Only retire the old slot after a readable copy really exists.
        try {
          if (JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')) {
            localStorage.removeItem(LEGACY_SAVE_KEY);
          }
        } catch {
          /* keep the legacy save if the new copy cannot be verified */
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  reset() {
    const settings = { ...this.settings };
    Object.assign(this, defaultState());
    this.settings = settings;
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem(LEGACY_SAVE_KEY);
    } catch {
      /* ignore */
    }
    bus.emit(EV.MONEY_CHANGE, { cash: this.cash, bank: this.bank, delta: 0 });
    bus.emit(EV.XP_CHANGE, { xp: this.xp, rank: this.rank, gained: 0 });
    bus.emit(EV.PLAYER_HEALTH, { health: this.health, max: this.maxHealth });
    bus.emit(EV.WANTED_CHANGE, { wanted: 0, previous: 0 });
  }
}

export const state = new GameState();
export { SAVE_KEY };
