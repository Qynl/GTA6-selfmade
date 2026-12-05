/**
 * Tiny synchronous event bus. Every subsystem talks through this instead of
 * importing each other, which keeps the game loop free of circular imports.
 */
class Emitter {
  constructor() {
    this.map = new Map();
  }

  on(type, fn) {
    if (!this.map.has(type)) this.map.set(type, new Set());
    this.map.get(type).add(fn);
    return () => this.off(type, fn);
  }

  once(type, fn) {
    const wrap = (payload) => {
      this.off(type, wrap);
      fn(payload);
    };
    return this.on(type, wrap);
  }

  off(type, fn) {
    const set = this.map.get(type);
    if (set) set.delete(fn);
  }

  emit(type, payload) {
    const set = this.map.get(type);
    if (!set) return;
    for (const fn of [...set]) {
      try {
        fn(payload);
      } catch (err) {
        console.error(`[bus] handler failed for "${type}"`, err);
      }
    }
  }

  clear() {
    this.map.clear();
  }
}

export const bus = new Emitter();

/** Canonical event names. */
export const EV = {
  // lifecycle
  BOOT_PROGRESS: 'boot:progress',
  GAME_READY: 'game:ready',
  GAME_STARTED: 'game:started',
  GAME_PAUSED: 'game:paused',
  GAME_RESUMED: 'game:resumed',

  // hud / feedback
  TOAST: 'hud:toast',
  BIG_MESSAGE: 'hud:big',
  SUBTITLE: 'hud:subtitle',
  HELP: 'hud:help',
  HITMARKER: 'hud:hitmarker',
  DAMAGE_OVERLAY: 'hud:damage',

  // player
  PLAYER_DAMAGE: 'player:damage',
  PLAYER_HEALTH: 'player:health',
  PLAYER_DEATH: 'player:death',
  PLAYER_RESPAWN: 'player:respawn',
  PLAYER_ARMOR: 'player:armor',

  // vehicles
  VEHICLE_ENTER: 'vehicle:enter',
  VEHICLE_EXIT: 'vehicle:exit',
  VEHICLE_DAMAGE: 'vehicle:damage',
  VEHICLE_DESTROYED: 'vehicle:destroyed',

  // wanted / police
  WANTED_CHANGE: 'wanted:change',
  WANTED_CLEARED: 'wanted:cleared',

  // economy / progression
  MONEY_CHANGE: 'state:money',
  XP_CHANGE: 'state:xp',
  RANK_UP: 'state:rankup',
  INVENTORY_CHANGE: 'state:inventory',

  // missions
  MISSION_OFFER: 'mission:offer',
  MISSION_START: 'mission:start',
  MISSION_OBJECTIVE: 'mission:objective',
  MISSION_COMPLETE: 'mission:complete',
  MISSION_FAIL: 'mission:fail',
  WAYPOINT: 'map:waypoint',

  // audio
  AUDIO_SFX: 'audio:sfx',
  AUDIO_MUSIC: 'audio:music',

  // ui
  UI_PHONE: 'ui:phone',
  UI_MAP: 'ui:map',
  UI_WHEEL: 'ui:wheel',
  UI_ACTION: 'ui:action',
};
