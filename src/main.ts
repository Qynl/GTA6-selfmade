import * as THREE from 'three';
import './ui/style.css';
import './ui/lobby.css';
import './ui/armory.css';
import './ui/online.css';
import './ui/mapVote.css';
import { TUNING } from './core/config';
import { clamp, damp, lerp, smoothstep } from './core/math';
import type { BotEntity, GameSettings, MapDef, RemoteTargetAPI, WeaponId, WeaponSlot } from './core/types';
import { Input } from './core/input';
import { loadSave, saveGame, saveSoon, DEFAULT_SETTINGS, type SaveData } from './core/settings';
import { keyLabel } from './core/binds';
import { buildEnvironment, buildRange } from './world/map';
import { ARENA_BOT_SPAWN, ARENA_PLAYER_SPAWN } from './world/arena';
import { buildDuelMaps, DOCK_BARRELS, type DuelMap } from './world/maps';
import { BARREL_DAMAGE, BARREL_RADIUS, ExplosiveBarrels } from './world/barrels';
import { OutOfBounds } from './world/oob';
import { CollisionWorld } from './world/collision';
import { Player } from './player/player';
import { createViewmodel } from './weapons/viewmodels';
import { createEffects } from './render/effects';
import { createAudio } from './audio/audio';
import { createBots } from './game/bots';
import { WeaponSystem } from './weapons/system';
import { WEAPONS } from './weapons/data';
import { Hud } from './ui/hud';
import { Menus, type ScoreRow } from './ui/menu';
import { Theatre } from './ui/theatre';
import { RoundLoadout } from './ui/roundLoadout';
import { MapVote } from './ui/mapVote';
import { ReplayPlayback, type CameraTour } from './replay/playback';
import { ReplayRecorder, deleteClip, loadClips, saveClip, type ReplayClip } from './replay/recorder';
import {
  NetClient,
  type NetCallbacks,
  type NetRemoteState,
  type NetRoomInfo,
  type NetShot,
  type NetSpawn,
} from './net/client';
import { RemoteAvatar } from './net/remote';
import { P2PSession } from './net/p2p';
import {
  XP_MATCH_LOSS,
  XP_MATCH_WIN,
  XP_PER_ELIM,
  dailyReward,
  dailyShop,
  dayStamp,
  passReward,
  passTier,
  skinById,
} from './core/progression';
import { skinProfile } from './core/skinProfiles';
import {
  CASE_BUNDLE_PRICE,
  SKIN_CASES,
  WEAPON_MASTERY,
  WRAP_BOX_KEYS,
  caseById,
  contractById,
  masteryLevel,
  masteryPoints,
  dailyWrapShop,
  rollCase,
  rollWrap,
  wrapBoxById,
  wrapById,
  wrapPrice,
  type CaseOpenCurrency,
  type CaseOpenResult,
  type WrapOpenResult,
} from './core/armory';

/* -------------------------------------------------------------------------- */
/* Boot                                                                       */
/* -------------------------------------------------------------------------- */

const app = document.getElementById('app');
if (!app) throw new Error('Missing #app');
const loader = document.getElementById('loader');

const save: SaveData = loadSave();
const settings: GameSettings = save.settings;

/** Repair old saves and roll the daily shop forward before the lobby mounts. */
function normalizeSave(): void {
  save.ownedSkins = Array.isArray(save.ownedSkins)
    ? save.ownedSkins.filter((id): id is string => typeof id === 'string')
    : [];
  if (!save.ownedSkins.includes('standard')) save.ownedSkins.unshift('standard');
  // The universal slot holds only a universal finish. A weapon finish belongs
  // in equippedWeaponSkins; an older save may still carry one here, so clean it
  // instead of painting that finish onto every other weapon.
  const universal = skinById(save.equippedSkin);
  if (!universal || universal.weapon || !save.ownedSkins.includes(universal.id)) {
    save.equippedSkin = 'standard';
  }
  save.claimedTiers = Array.isArray(save.claimedTiers)
    ? save.claimedTiers.filter((n) => Number.isFinite(n))
    : [];
  save.shopBought = Array.isArray(save.shopBought) ? save.shopBought.filter((id) => typeof id === 'string') : [];
  save.coins = Number.isFinite(save.coins) ? Math.max(0, Math.floor(save.coins)) : 0;
  save.tickets = Number.isFinite(save.tickets) ? Math.max(0, Math.floor(save.tickets)) : 0;
  save.keys = Number.isFinite(save.keys) ? Math.max(0, Math.floor(save.keys)) : 0;
  save.robux = Number.isFinite(save.robux) ? Math.max(0, Math.floor(save.robux)) : 0;
  save.caseCredits = Number.isFinite(save.caseCredits) ? Math.max(0, Math.floor(save.caseCredits)) : 0;
  save.ownedWraps = Array.isArray(save.ownedWraps)
    ? save.ownedWraps.filter((id): id is string => typeof id === 'string' && !!wrapById(id))
    : [];
  if (save.equippedWrap && !save.ownedWraps.includes(save.equippedWrap)) save.equippedWrap = '';
  save.equippedWeaponSkins = save.equippedWeaponSkins && typeof save.equippedWeaponSkins === 'object'
    ? Object.fromEntries(
        Object.entries(save.equippedWeaponSkins).filter(([wid, sid]) => {
          const skin = typeof sid === 'string' ? skinById(sid) : undefined;
          // Standard may be stored per weapon: it is the way back from a
          // weapon finish, and it has no weapon of its own.
          return !!skin && (skin.id === 'standard' || skin.weapon === wid) && save.ownedSkins.includes(skin.id);
        }),
      )
    : {};
  save.weaponPlaytime = save.weaponPlaytime && typeof save.weaponPlaytime === 'object'
    ? Object.fromEntries(
        Object.entries(save.weaponPlaytime)
          .filter(([wid]) => WEAPONS[wid as WeaponId] !== undefined)
          .map(([wid, seconds]) => [wid, Number.isFinite(seconds) ? Math.max(0, Number(seconds)) : 0]),
      )
    : {};
  save.masteryClaimed = save.masteryClaimed && typeof save.masteryClaimed === 'object'
    ? Object.fromEntries(
        Object.entries(save.masteryClaimed)
          .filter(([wid]) => WEAPONS[wid as WeaponId] !== undefined)
          .map(([wid, levels]) => [wid, Array.isArray(levels) ? levels.filter((n) => Number.isFinite(n)) : []]),
      )
    : {};
  save.contractClaimed = save.contractClaimed && typeof save.contractClaimed === 'object'
    ? Object.fromEntries(
        Object.entries(save.contractClaimed)
          .filter(([wid]) => WEAPONS[wid as WeaponId] !== undefined)
          .map(([wid, ids]) => [wid, Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : []]),
      )
    : {};
  save.xp = Number.isFinite(save.xp) ? Math.max(0, Math.floor(save.xp)) : 0;
  save.loginStreak = Number.isFinite(save.loginStreak) ? Math.max(0, Math.floor(save.loginStreak)) : 0;
  const today = dayStamp();
  if (save.shopDay !== today) {
    save.shopDay = today;
    save.shopBought = [];
  }
}
normalizeSave();

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
// Contact shading is baked into the Arena vertex/AO pass; there is no
// projected shadow map, which keeps the software renderer lighter.

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.82;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.domElement.setAttribute('tabindex', '0');
renderer.domElement.setAttribute('aria-label', 'RIVALS Arena');
app.insertBefore(renderer.domElement, app.firstChild);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(settings.fov, window.innerWidth / window.innerHeight, 0.02, 1400);
camera.rotation.order = 'YXZ';
scene.add(camera);
(window as unknown as { __camera?: THREE.Camera }).__camera = camera;

buildEnvironment(scene, renderer);
const rangeMap = buildRange(scene);
// Arena + the three voted maps. `duelMaps[0]` is Arena, which the online duel
// keeps using; the local duel plays the map the vote picked.
const duelMaps: DuelMap[] = buildDuelMaps(scene);
const rangeWorld = new CollisionWorld(rangeMap.boxes);
const duelWorlds = new Map<DuelMap, CollisionWorld>();
for (const dm of duelMaps) {
  dm.map.group.visible = false;
  duelWorlds.set(dm, new CollisionWorld(dm.map.boxes));
}
let activeDuel: DuelMap = duelMaps[0];
const arenaMap = activeDuel.map;
const arenaWorld = duelWorlds.get(activeDuel)!;

/* Docks hazards: explosive barrels and the out-of-bounds terminal. */
const docksMap = duelMaps.find((m) => m.id === 'docks')!;
const explodedBarrels = new Set<number>();
let activeBarrels: ExplosiveBarrels | null = null;
let oobTracker: OutOfBounds | null = null;

function rebuildDockWorld(): void {
  const world = new CollisionWorld(
    docksMap.map.boxes.filter((b) => {
      if (!b.tag?.startsWith('barrel:')) return true;
      return !explodedBarrels.has(Number(b.tag.slice('barrel:'.length)));
    }),
  );
  duelWorlds.set(docksMap, world);
  if (activeDuel === docksMap) {
    activeWorld = world;
    player.setWorld(world);
    weapons.setWorld(world);
  }
}

function resetDockHazards(): void {
  barrels.reset();
  explodedBarrels.clear();
  rebuildDockWorld();
}

const barrels = new ExplosiveBarrels(docksMap.map.group, DOCK_BARRELS, {
  onExplode: (index, point) => {
    explodedBarrels.add(index);
    effects.explosion(point, BARREL_RADIUS);
    audio.explosion();
    const inRadius = (x: number, y: number, z: number): boolean =>
      Math.hypot(x - point.x, y + 0.9 - point.y, z - point.z) <= BARREL_RADIUS;
    if (player.alive && inRadius(player.pos.x, player.pos.y, player.pos.z)) {
      player.takeDamage(BARREL_DAMAGE);
      hud.damageFlash(0.6);
      if (!player.alive) die('EXPLOSIVE BARREL', point);
    }
    for (const b of bots.bots) {
      if (b.alive && inRadius(b.pos.x, b.pos.y, b.pos.z)) bots.damage(b, BARREL_DAMAGE, false);
    }
    rebuildDockWorld();
  },
});

let activeMap: MapDef = rangeMap;
let activeWorld: CollisionWorld = rangeWorld;

function useMap(next: MapDef, world: CollisionWorld): void {
  activeMap = next;
  activeWorld = world;
  rangeMap.group.visible = next === rangeMap;
  for (const dm of duelMaps) dm.map.group.visible = next === dm.map;
  const [sx, sy, sz] = next.spawn;
  player.setWorld(world, new THREE.Vector3(sx, sy, sz));
  player.setLadders(next.ladders ?? []);
  weapons.setWorld(world);
  activeBarrels = next === docksMap.map ? barrels : null;
  oobTracker = next.oob ? new OutOfBounds(next.oob) : null;
  hud.setOobWarning(null);
}

/** The collision world that belongs to one duel map. */
function duelWorldFor(dm: DuelMap): CollisionWorld {
  return duelWorlds.get(dm) ?? arenaWorld;
}

const player = new Player(activeWorld, new THREE.Vector3(rangeMap.spawn[0], rangeMap.spawn[1], rangeMap.spawn[2]));
player.yaw = 0;

const viewmodel = createViewmodel();
camera.add(viewmodel.group);
viewmodel.group.visible = false;
viewmodel.setSkin(skinById(save.equippedSkin));
let lastCosmeticKey = '';

const effects = createEffects(scene);
const audio = createAudio();

const bots = createBots(scene, rangeMap.botSpawns, { count: settings.botCount, difficulty: settings.botDifficulty });
bots.setEnabled(settings.botsEnabled);
const _probeOrigin = new THREE.Vector3();
const _down = new THREE.Vector3(0, -1, 0);
bots.setGroundSampler((x, z, fromY) => {
  _probeOrigin.set(x, fromY + 2.5, z);
  const hit = activeWorld.raycast(_probeOrigin, _down, 14);
  return hit ? hit.point.y : null;
});
bots.setWorldRaycast((origin, dir, maxDist) => {
  const hit = activeWorld.raycast(origin, dir, maxDist);
  return hit ? hit.dist : null;
});


// Arena is mirror-symmetric: both fighters start on identical raised end pads
// and look straight down the map. The central deck is the first piece of cover
// and the landmark to orient by. Online matches always use Arena.
const DUEL_SPAWN_PITCH = -0.03;

const ONLINE_SPAWNS = [
  { x: ARENA_PLAYER_SPAWN[0], y: ARENA_PLAYER_SPAWN[1], z: ARENA_PLAYER_SPAWN[2], yaw: duelMaps[0].spawnYaw },
  { x: ARENA_BOT_SPAWN[0], y: ARENA_BOT_SPAWN[1], z: ARENA_BOT_SPAWN[2], yaw: duelMaps[0].opponentYaw },
];

let net: NetClient | P2PSession | null = null;
let netGeneration = 0;
let p2pRole: 'host' | 'guest' | null = null;
let netOpponent: RemoteAvatar | null = null;
const _netZero = new THREE.Vector3();
// A BotEntity-shaped mirror so online matches get opponent ghosts in the
// Theatre, not just a first-person recording.
const netGhost: BotEntity = {
  id: 9901,
  pos: new THREE.Vector3(...ARENA_BOT_SPAWN),
  vel: new THREE.Vector3(),
  hp: 100,
  maxHp: 100,
  alive: true,
  name: 'OPPONENT',
  bodyCenterY: 1,
  headY: 1.58,
  radius: 0.35,
  height: 1.8,
  hitFlash: 0,
  moving: false,
  deadT: 0,
  aggro: false,
  faceYaw: 0,
};

function syncNetGhost(): void {
  if (!netOpponent) return;
  netGhost.pos.copy(netOpponent.position);
  netGhost.faceYaw = netOpponent.faceYaw;
  netGhost.alive = netOpponent.alive;
  netGhost.hp = netOpponent.health;
  netGhost.moving = netOpponent.isMoving;
}
let onlineMenuOpen = false;
const online = {
  active: false,
  result: false,
  phase: 'idle' as 'idle' | 'waiting' | 'freeze' | 'live' | 'roundEnd' | 'matchEnd',
  room: '',
  slot: 0,
  opponent: 'OPPONENT',
  ownName: 'PLAYER',
  round: 1,
  target: 5,
  scores: [0, 0] as [number, number],
  hp: 100,
  killWeapon: 'assault' as WeaponId,
  roundEndsAt: 0,
};

// Stable indirection so the weapon system can resolve the opponent after the
// WebSocket room fills and the avatar is built.
const netTarget: RemoteTargetAPI = {
  get position() {
    return netOpponent?.position ?? _netZero;
  },
  get faceYaw() {
    return netOpponent?.faceYaw ?? 0;
  },
  get alive() {
    return !!netOpponent?.alive;
  },
  raycast: (origin, dir, maxDist) => netOpponent?.raycast(origin, dir, maxDist) ?? null,
  explode: (center, radius, maxDamage) =>
    netOpponent?.explode(center, radius, maxDamage) ?? 0,
};

const weapons = new WeaponSystem(
  {
    camera,
    player,
    bots,
    effects,
    audio,
    viewmodel,
    world: activeWorld,
    scene,
    props: {
      raycast: (origin, dir, maxDist) => activeBarrels?.raycast(origin, dir, maxDist) ?? null,
      blast: (center, radius, damage) => activeBarrels?.blast(center, radius, damage),
    },
    remote: netTarget,
    skinPitch: (id) => {
      const skin = equippedSkinFor(id);
      return skin.id === 'standard' ? 1 : skinProfile(skin, id).audioPitch;
    },
    onRemoteHit: (damage, head) => {
      const id = weapons.snapshot().weapon.id;
      online.killWeapon = id;
      // The Freeze Ray chill must reach the opponent's own movement, not just
      // their health bar.
      net?.sendHit(damage, head, {
        slow: id === 'freezeRay' ? 2 : 0,
        slowFactor: 0.45,
        x: player.pos.x,
        z: player.pos.z,
      });
    },
  },
  settings.loadout,
);
weapons.onShot = (origin, dir, weapon) => {
  if (online.active && net) net.sendShot(origin, dir, weapon.id);
};
weapons.onAction = (kind) => {
  if (online.active) net?.sendAction(kind);
};
weapons.onGrenadeExplode = (pos) => {
  if (online.active) net?.sendBoom(pos);
};

const hud = new Hud(app);
hud.show(false);
hud.setMeta('SHOOTING RANGE', save.elims);

let mode: 'menu' | 'playing' | 'paused' | 'dead' | 'theatre' | 'roundOver' = 'menu';
type SessionKind = 'range' | 'duel';

const DUEL_TARGET = 5;
const ROUND_SECONDS = 90;
const DUEL_INTRO_TIME = 2.6;
const duel = {
  active: false,
  round: 1,
  playerWins: 0,
  botWins: 0,
  phase: 'idle' as 'idle' | 'intro' | 'loadout' | 'freeze' | 'live' | 'roundEnd' | 'matchEnd',
  freezeT: 0,
  roundTimer: 0,
  roundEndsAt: 0,
  playerDied: false,
};
let spawnGuard = 0;

// One deterministic simulation step. animate() and the __rivals.tick dev hook
// both call this, so a fixed-dt run advances the game without the render loop.
type SimInput = Parameters<typeof weapons.update>[1];
let lastSimInput: SimInput | null = null;
let scriptedSim = false;
let frameCount = 0;
function neutralInput(): SimInput {
  return {
    fire: false,
    firePressed: false,
    fireReleased: false,
    aim: false,
    reloadPressed: false,
    quickMeleePressed: false,
    quickUtilityPressed: false,
    slotPressed: null,
    wheel: 0,
    mouseDX: 0,
    mouseDY: 0,
  } as SimInput;
}
function stepSim(dt: number, input: SimInput, adsScale = 1, advanceBots = true, advanceWeapons = true): void {
  lastSimInput = input;
  if (advanceWeapons) weapons.update(dt, input, adsScale);
  // Lower the aim point while crouched/sliding so duels reward hitbox use.
  const aimY = player.sliding ? 0.55 : player.crouching ? 0.75 : 1.15;
  if (advanceBots) bots.update(dt, player.pos, player.alive, aimY);
  // Spawn protection is part of the simulation: a fixed-dt run must clear it
  // exactly like a rendered frame does.
  if (advanceWeapons) spawnGuard = Math.max(0, spawnGuard - dt);
}
let localPauseStartedAt = 0;

/* Cinematic timelines. */
const INTRO_TIME = 2.9;
const DEATHCAM_TIME = 2.8;
let introT = 0;
let deathCamT = 0;
let deathShown = false;
let deathKiller = new THREE.Vector3();
let deathKillerName = 'THE RANGE';

/* Replay capture + the in-game theatre. */
const recorder = new ReplayRecorder();
let playback: ReplayPlayback | null = null;
let playbackClip: ReplayClip | null = null;
let playbackEventCursor = 0;
let theatreReturn: 'menu' | 'paused' = 'menu';
let playbackPrevMap: MapDef | null = null;
let playbackPrevWorld: CollisionWorld | null = null;
const playbackSavedPos = new THREE.Vector3();
let playbackSavedYaw = 0;

/* -------------------------------------------------------------------------- */
/* Session state                                                              */
/* -------------------------------------------------------------------------- */

const session = {
  elims: 0,
  deaths: 0,
  streak: 0,
  bestStreak: save.bestStreak,
  startTime: 0,
  elapsed: 0,
  bestTTK: 0,
};

const botScores = new Map<number, { kills: number; deaths: number }>();

function scoreForBot(id: number): { kills: number; deaths: number } {
  let s = botScores.get(id);
  if (!s) {
    s = { kills: 0, deaths: 0 };
    botScores.set(id, s);
  }
  return s;
}

/* -------------------------------------------------------------------------- */
/* Menus                                                                      */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/* Cosmetics / pass economy                                                   */
/* -------------------------------------------------------------------------- */

function persistEconomy(): void {
  save.settings = settings;
  saveGame(save);
  menus.syncProgression();
}

/** Resolve the finish for the weapon currently in hand. */
function equippedSkinFor(wid: WeaponId) {
  const specific = save.equippedWeaponSkins[wid];
  if (specific === 'standard') return skinById('standard');
  const weaponSkin = specific ? skinById(specific) : undefined;
  if (weaponSkin?.weapon === wid && save.ownedSkins.includes(weaponSkin.id)) return weaponSkin;
  const universal = skinById(save.equippedSkin);
  if (universal && !universal.weapon && save.ownedSkins.includes(universal.id)) return universal;
  return skinById('standard');
}

/** Apply the per-weapon skin and universal wrap, only when the combination changes. */
function syncEquippedCosmetics(force = false): void {
  const wid = weapons.weapon.id;
  const skin = equippedSkinFor(wid);
  const wrapId = save.equippedWrap;
  const key = `${wid}|${skin.id}|${wrapId}`;
  if (!force && key === lastCosmeticKey) return;
  lastCosmeticKey = key;
  viewmodel.setSkin(skin);
  viewmodel.setWrap(wrapById(wrapId));
}

function equipSkin(id: string, scope?: WeaponId | 'all'): void {
  if (!save.ownedSkins.includes(id)) return;
  const skin = skinById(id);
  if (id === 'standard') {
    // One weapon goes back to the factory finish. In FULL COLLECTION Standard
    // is the universal fallback; it must not wipe the other weapon picks.
    if (scope && scope !== 'all') save.equippedWeaponSkins[scope] = 'standard';
    else save.equippedSkin = 'standard';
  } else if (skin.weapon) {
    save.equippedWeaponSkins[skin.weapon] = skin.id;
  } else {
    save.equippedSkin = skin.id;
  }
  syncEquippedCosmetics(true);
  persistEconomy();
}

function equipWrap(id: string): void {
  if (!id || !save.ownedWraps.includes(id)) return;
  save.equippedWrap = save.equippedWrap === id ? '' : id;
  syncEquippedCosmetics(true);
  persistEconomy();
}

function buyWrapBox(boxId = 'box1'): WrapOpenResult | string {
  const box = wrapBoxById(boxId);
  if (!box) return 'UNKNOWN WRAP BOX';
  if (save.keys < box.keys) return `NOT ENOUGH KEYS (${box.keys} REQUIRED)`;
  save.keys -= box.keys;
  const wrap = rollWrap(box.id);
  const duplicate = save.ownedWraps.includes(wrap.id);
  if (!duplicate) save.ownedWraps.push(wrap.id);
  const keysRefunded = duplicate ? 2 : 0;
  save.keys += keysRefunded;
  persistEconomy();
  return {
    wrapId: wrap.id,
    name: wrap.name,
    rarity: wrap.rarity,
    duplicate,
    keysRefunded,
    boxName: box.name,
  };
}

function openSkinCase(id: string, payWith: CaseOpenCurrency): CaseOpenResult | string {
  const def = caseById(id);
  if (!def) return 'UNKNOWN CASE';
  let paid = '';
  if (payWith === 'credit') {
    if (save.caseCredits < 1) return 'NO CASE CREDITS LEFT';
    save.caseCredits -= 1;
    paid = 'CASE CREDIT';
  } else if (payWith === 'tickets') {
    if (save.tickets < def.priceTickets) return `NOT ENOUGH TICKETS (${def.priceTickets} REQUIRED)`;
    save.tickets -= def.priceTickets;
    paid = `${def.priceTickets} TICKETS`;
  } else {
    if (save.robux < def.priceRobux) return `NOT ENOUGH R$ (${def.priceRobux} REQUIRED)`;
    save.robux -= def.priceRobux;
    paid = `R$ ${def.priceRobux}`;
  }
  const skinId = rollCase(def);
  const skin = skinById(skinId);
  const duplicate = save.ownedSkins.includes(skin.id);
  if (!duplicate) save.ownedSkins.push(skin.id);
  const keysRefunded = duplicate ? 5 : 0;
  save.keys += keysRefunded;
  persistEconomy();
  return {
    caseId: def.id,
    skinId: skin.id,
    name: skin.name,
    rarity: skin.rarity,
    duplicate,
    paid,
    keysRefunded,
  };
}

function buyCaseBundle(): string {
  if (save.robux < CASE_BUNDLE_PRICE) return `NOT ENOUGH R$ (${CASE_BUNDLE_PRICE} REQUIRED)`;
  save.robux -= CASE_BUNDLE_PRICE;
  save.caseCredits += 3;
  persistEconomy();
  return '3 CASE OPENS ADDED · OPEN ANY CASE';
}

function claimMastery(weaponId: string, level: number): string {
  const wid = weaponId as WeaponId;
  if (!WEAPONS[wid]) return 'UNKNOWN WEAPON';
  if (!Number.isFinite(level) || level < 1 || level > 10) return 'UNKNOWN MASTERY LEVEL';
  const kills = save.mastery[wid] ?? 0;
  const seconds = save.weaponPlaytime[wid] ?? 0;
  if (masteryLevel(masteryPoints(kills, seconds)) < level) return `MASTERY ${level} IS STILL LOCKED`;
  if (level === 1 && seconds < 300) return 'MASTERY 1 REQUIRES 5 MINUTES PLAYED';
  const claimed = save.masteryClaimed[wid] ?? (save.masteryClaimed[wid] = []);
  if (claimed.includes(level)) return 'THAT REWARD IS ALREADY CLAIMED';
  const reward = WEAPON_MASTERY[wid]?.[level - 1];
  if (!reward) return 'UNKNOWN MASTERY REWARD';
  claimed.push(level);
  if (reward.kind === 'keys') save.keys += reward.amount;
  else if (reward.kind === 'robux') save.robux += reward.amount;
  else if (reward.kind === 'wrap' && reward.id) {
    if (save.ownedWraps.includes(reward.id)) save.keys += 2;
    else save.ownedWraps.push(reward.id);
  } else if (reward.kind === 'skin' && reward.id) {
    if (!save.ownedSkins.includes(reward.id)) save.ownedSkins.push(reward.id);
  }
  persistEconomy();
  return `${WEAPONS[wid].name.toUpperCase()} MASTERY ${level} · ${reward.label}`;
}

function claimContract(weaponId: string, milestoneId: string): string {
  const wid = weaponId as WeaponId;
  if (!WEAPONS[wid]) return 'UNKNOWN WEAPON';
  const milestone = contractById(wid, milestoneId);
  if (!milestone) return 'UNKNOWN CONTRACT MILESTONE';
  save.contractClaimed ??= {};
  const claimed = save.contractClaimed[wid] ?? (save.contractClaimed[wid] = []);
  if (claimed.includes(milestone.id)) return 'THAT CONTRACT REWARD IS ALREADY CLAIMED';
  const current = milestone.track === 'playtime' ? save.weaponPlaytime[wid] ?? 0 : save.mastery[wid] ?? 0;
  if (current < milestone.threshold) return `CONTRACT LOCKED · ${milestone.label} REQUIRED`;
  claimed.push(milestone.id);
  if (milestone.kind === 'keys') {
    save.keys += milestone.amount;
  } else if (milestone.kind === 'wrap' && milestone.wrapId) {
    if (!save.ownedWraps.includes(milestone.wrapId)) save.ownedWraps.push(milestone.wrapId);
    else save.keys += 2;
  } else if (milestone.kind === 'wrapbox') {
    for (let i = 0; i < milestone.amount; i++) {
      const wrap = rollWrap(milestone.boxId ?? 'box1');
      if (save.ownedWraps.includes(wrap.id)) save.keys += 2;
      else save.ownedWraps.push(wrap.id);
    }
  }
  persistEconomy();
  return `${WEAPONS[wid].name.toUpperCase()} CONTRACT · ${milestone.rewardLabel}`;
}

function buyWrap(id: string): string {
  const wrap = wrapById(id);
  if (!wrap) return 'UNKNOWN WRAP';
  if (!dailyWrapShop(dayStamp()).some((offer) => offer.id === id)) return 'THAT WRAP LEFT THE DAILY SHOP';
  if (save.ownedWraps.includes(id)) return 'ALREADY IN YOUR WRAP COLLECTION';
  const price = wrapPrice(wrap.rarity);
  if (save.keys < price) return `NOT ENOUGH KEYS (${price} REQUIRED)`;
  save.keys -= price;
  save.ownedWraps.push(id);
  persistEconomy();
  return `${wrap.name.toUpperCase()} BOUGHT · EQUIP IT IN THE LOCKER`;
}

function buySkin(id: string): string {
  const skin = skinById(id);
  if (skin.id !== id || id === 'standard') return 'THAT SKIN IS NOT FOR SALE';
  if (save.ownedSkins.includes(id)) return 'ALREADY IN YOUR LOCKER';
  if (skin.passOnly) return 'THIS SKIN IS ARENA PASS ONLY';
  if (!dailyShop(dayStamp()).includes(id)) return 'THAT OFFER LEFT THE STORE';
  const balance = skin.currency === 'tickets' ? save.tickets : save.coins;
  if (balance < skin.price) return `NOT ENOUGH ${skin.currency.toUpperCase()}`;
  if (skin.currency === 'tickets') save.tickets -= skin.price;
  else save.coins -= skin.price;
  save.ownedSkins.push(id);
  if (!save.shopBought.includes(id)) save.shopBought.push(id);
  persistEconomy();
  return `${skin.name.toUpperCase()} BOUGHT · EQUIP IT IN THE LOCKER`;
}

function claimPassTier(tier: number): string {
  const reward = passReward(tier);
  if (!reward) return 'UNKNOWN PASS TIER';
  if (passTier(save.xp) < tier) return `TIER ${tier} IS STILL LOCKED`;
  if (save.claimedTiers.includes(tier)) return 'THAT REWARD IS ALREADY CLAIMED';
  save.claimedTiers.push(tier);
  if (reward.kind === 'tickets') {
    save.tickets += reward.amount;
  } else if (reward.kind === 'coins') {
    save.coins += reward.amount;
  } else if (reward.skinId) {
    if (!save.ownedSkins.includes(reward.skinId)) save.ownedSkins.push(reward.skinId);
    persistEconomy();
    return `TIER ${tier} · ${skinById(reward.skinId).name.toUpperCase()} UNLOCKED`;
  }
  persistEconomy();
  return `TIER ${tier} · ${reward.label} CLAIMED`;
}

function claimDaily(): string {
  const today = dayStamp();
  if (save.dailyClaimed === today) return 'ALREADY CLAIMED TODAY';
  const reward = dailyReward(today, save.dailyClaimed, save.loginStreak);
  save.tickets += reward.tickets;
  save.coins += reward.coins;
  save.xp += 100;
  save.dailyClaimed = today;
  save.loginStreak = reward.streak;
  persistEconomy();
  return `DAILY DROP · +${reward.tickets} TICKETS · +${reward.coins} COINS`;
}

/** Midnight rollover while the lobby is open. */
function rollDailyShop(): void {
  const today = dayStamp();
  if (save.shopDay === today) return;
  save.shopDay = today;
  save.shopBought = [];
  save.settings = settings;
  saveGame(save);
}

const menus = new Menus(app, settings, save, {
  onPlay: () => startSession(true, 'range'),
  onDuel: () => startDuel(true),
  onDuelRematch: () => {
    if (online.result) {
      online.result = false;
      menus.hideNetRoom();
      menus.setNetStatus('HOST A ROOM OR ENTER A CODE');
      menus.show('online');
      return;
    }
    startDuel();
  },
  onNetHost: (url, name) => connectOnline(true, url, name),
  onNetJoin: (url, name, code) => connectOnline(false, url, name, code),
  onNetBack: () => cancelOnline(),
  onOnlineResume: () => resumeOnlineMenu(),
  onOnlineForfeit: () => forfeitOnline(),
  onResume: () => resume(),
  onRestart: () => (duel.active ? startDuel() : startSession(false)),
  onQuit: () => quitToMenu(),
  onRespawn: () => respawn(),
  onSettings: (patch) => applySettings(patch),
  onBinds: (binds) => applySettings({ keybinds: binds }),
  onLoadout: (slot, id) => setLoadout(slot, id),
  onTheatre: () => openTheatre(),
  onBuySkin: (id) => buySkin(id),
  onEquipSkin: (id, weapon) => equipSkin(id, weapon),
  onEquipWrap: (id) => equipWrap(id),
  onBuyWrap: (id) => buyWrap(id),
  onOpenWrapBox: (boxId) => buyWrapBox(boxId),
  onOpenCase: (caseId, payWith) => openSkinCase(caseId, payWith),
  onBuyCaseBundle: () => buyCaseBundle(),
  onClaimMastery: (weaponId, level) => claimMastery(weaponId, level),
  onClaimContract: (weaponId, milestoneId) => claimContract(weaponId, milestoneId),
  onClaimPassTier: (tier) => claimPassTier(tier),
  onClaimDaily: () => claimDaily(),
  onNewDay: () => rollDailyShop(),
  onOnlineP2PHost: (name) => connectP2P(true, name),
  onOnlineP2PJoin: (name, invite) => connectP2P(false, name, invite),
  onOnlineP2PAnswer: (answer) => acceptP2PAnswer(answer),
});

menus.setNetName(save.name || 'PLAYER');
menus.setRelayUrl(defaultRelayUrl());

const theatre = new Theatre(app, {
  onPlayClip: (clip) => beginPlayback(clip),
  onPlayTour: (tour) => beginPlayback(tour),
  onDelete: (id) => theatre.setClips(deleteClip(id)),
  onExit: () => exitTheatre(),
  onSeek: (fraction) => {
    if (!playback) return;
    playback.seek(fraction * playback.duration);
    syncPlaybackEvents();
    theatre.showEnd(false);
  },
  onTogglePause: () => {
    if (!playback) return;
    playback.togglePause();
    theatre.setPaused(playback.paused);
  },
  onCycleSpeed: () => {
    if (!playback) return;
    playback.cycleSpeed();
    theatre.setSpeed(playback.speed);
  },
  onCycleCamera: () => {
    if (!playback) return;
    theatre.setCamera(playback.cycleCamera());
  },
  onReplay: () => {
    if (!playback) return;
    playback.seek(0);
    playback.paused = false;
    playbackEventCursor = 0;
    theatre.showEnd(false);
    theatre.setPaused(false);
  },
});

theatre.setClips(loadClips());
menus.show('main');

/* Pre-round loadout picker (RIVALS-style). Every pick is applied through the
 * same setLoadout path the pause menu uses, so the live viewmodel updates. */
let roundLoadoutOpen = false;
const roundLoadout = new RoundLoadout(app, {
  onChange: (slot, id) => setLoadout(slot, id),
  onConfirm: () => confirmRoundLoadout(),
});

/* Pre-match map vote. The lobby is visible behind the overlay; a pick starts
 * the duel on that map, and Escape returns to the lobby without a change. */
const mapVote = new MapVote(app, {
  onPick: (map) => {
    activeDuel = map;
    startSession(true, 'duel');
  },
  onCancel: () => {
    // Nothing to restore: the vote is only opened from the main lobby.
  },
});

// Saved toggles must affect the live scene before the first settings change.
effects.setBloodEnabled(settings.showBlood);
effects.setNumbersEnabled(settings.showDamageNumbers);
viewmodel.setSwayScale(settings.viewmodelSway ? 1 : 0);

document.querySelector('#gearBtn')?.addEventListener('click', () => {
  if (mode === 'theatre' || roundLoadoutOpen) return;
  if (online.active) {
    openOnlineMenu();
    return;
  }
  if (mode === 'playing') pause();
  // Closing settings has to land back on the pause screen, not a hidden menu
  // while the game is still paused.
  menus.show('settings', mode === 'paused' ? 'pause' : 'main');
});

/** Key labels for the HUD dock hints, so a rebind shows the right key. */
function hudKeyLabels(): { emote: string; melee: string; utility: string; jump: string } {
  return {
    emote: keyLabel(settings.keybinds.emote),
    melee: keyLabel(settings.keybinds.melee),
    utility: keyLabel(settings.keybinds.utility),
    jump: keyLabel(settings.keybinds.jump),
  };
}

function applySettings(patch: Partial<GameSettings>): void {
  Object.assign(settings, patch);
  save.settings = settings;
  applyAudioVolumes();
  applyQuality();
  input.setBinds(settings.keybinds);
  hud.setStyleSettings({
    color: settings.crosshairColor,
    gap: settings.crosshairGap,
    thickness: settings.crosshairThickness,
    dot: settings.crosshairDot,
    outline: settings.crosshairOutline,
    dynamic: settings.dynamicCrosshair,
    showFps: settings.showFps,
    showHints: settings.showScoreboardHints,
    keys: hudKeyLabels(),
  });
  bots.setDifficulty(settings.botDifficulty);
  // Never let the settings panel delete or multiply the opponent during a
  // live local duel; the new count is restored when the session ends.
  if (!duel.active && !online.active) {
    bots.setEnabled(settings.botsEnabled);
    if (patch.botCount !== undefined) bots.setCount(patch.botCount);
  }
  effects.setBloodEnabled(settings.showBlood);
  effects.setNumbersEnabled(settings.showDamageNumbers);
  viewmodel.setSwayScale(settings.viewmodelSway ? 1 : 0);
  saveSoon(() => save);
}

function setLoadout(slot: WeaponSlot, id: WeaponId): void {
  settings.loadout[slot] = id;
  save.settings = settings;
  weapons.setLoadout(slot, id);
  menus.syncLoadout();
  saveSoon(() => save);
}

function applyAudioVolumes(): void {
  audio.setMasterVolume(settings.masterVolume);
  audio.setSfxVolume(settings.sfxVolume);
  audio.setMusicVolume(settings.musicVolume);
}

function applyQuality(): void {
  // Resolution cap only. Arena contact shading is baked vertex/AO; no shadow
  // pass is used at any quality setting.
  applyRendererSize();
}

applyAudioVolumes();
applyQuality();
hud.setStyleSettings({
  color: settings.crosshairColor,
  gap: settings.crosshairGap,
  thickness: settings.crosshairThickness,
  dot: settings.crosshairDot,
  outline: settings.crosshairOutline,
  dynamic: settings.dynamicCrosshair,
  showFps: settings.showFps,
  showHints: settings.showScoreboardHints,
  keys: hudKeyLabels(),
});

/* -------------------------------------------------------------------------- */
/* Input                                                                      */
/* -------------------------------------------------------------------------- */

const input = new Input(renderer.domElement);
input.setBinds(settings.keybinds);
let lockPauseTimer = 0;
let suppressLockPauseUntil = 0;

input.onLockChange = (locked) => {
  if (locked) {
    hud.setPrompt(null);
    if (lockPauseTimer) {
      window.clearTimeout(lockPauseTimer);
      lockPauseTimer = 0;
    }
    return;
  }
  if (mode !== 'playing' || introT > 0) return;
  if (roundLoadoutOpen) return;
  hud.setPrompt('CLICK TO AIM');
  // Chrome swallows the Esc keydown when it releases pointer lock, so fall
  // back to a delayed pause. A just-respawned lock request may legitimately
  // fail; the suppress window keeps that from opening the pause menu.
  if (performance.now() < suppressLockPauseUntil) return;
  if (lockPauseTimer) window.clearTimeout(lockPauseTimer);
  lockPauseTimer = window.setTimeout(() => {
    lockPauseTimer = 0;
    if (mode === 'playing' && !input.isLocked) pause();
  }, 320);
};

renderer.domElement.addEventListener('click', () => {
  if (mode === 'playing' && !input.isLocked) input.requestLock();
});

/* -------------------------------------------------------------------------- */
/* Player wiring                                                              */
/* -------------------------------------------------------------------------- */

player.events = {
  onJump: () => audio.jump(),
  onDoubleJump: () => audio.doubleJump(),
  onAirDash: () => {
    audio.doubleJump();
    if (settings.cameraShake) shake = Math.min(1.4, shake + 0.28);
  },
  onLand: (impact) => audio.land(impact),
  onSlide: () => audio.slide(),
  onFootstep: (speed) => audio.footstep(speed),
};

let shake = 0;
/** 1 -> 0 over one slide-spin; drives a full camera roll flourish. */
let spinRollT = 0;
weapons.onShake = (amount) => {
  if (settings.cameraShake) shake = Math.min(1.4, shake + amount);
};
weapons.onTech = (kind) => {
  if (kind === 'slideSpin') {
    hud.toast('SLIDE SPIN · BACKSTAB', true);
    audio.hitmarker(true);
    spinRollT = 1;
  }
};
weapons.onKill = (bot, head, weapon) => {
  session.elims += 1;
  session.streak += 1;
  session.bestStreak = Math.max(session.bestStreak, session.streak);
  save.elims += 1;
  save.kills += 1;
  save.coins += 4;
  save.xp += XP_PER_ELIM;
  // Credit the weapon that actually landed the kill (grenades and melee can
  // resolve after a swap, so never read the currently equipped slot here).
  const wid = weapon.id;
  save.mastery[wid] = (save.mastery[wid] ?? 0) + 1;
  save.robux += 2;
  if (save.mastery[wid] % 5 === 0) save.keys += 1;
  save.bestStreak = Math.max(save.bestStreak, session.bestStreak);
  scoreForBot(bot.id).deaths += 1;
  hud.toast(head ? 'HEADSHOT ELIMINATED' : `ELIMINATED ${bot.name}`, head);
  hud.killfeed(`<b>You</b> · ${weapon.name} → <b>${escapeHtml(bot.name)}</b>${head ? ' ✦' : ''}`, head);
  session.bestTTK = weapons.snapshot().bestTTK;
  recorder.addKill(bot, head, weapon.name);
  if (duel.active) winDuelRound();
  if (head && session.streak >= 3) audio.hitmarkerKill();
  saveSoon(() => save);
};

bots.onBotShot = (from, to) => {
  effects.tracer(from, to, 0xffcf78, 0.012);
  // Suppression: bullets cracking past your head.
  const eye = player.eye(_tmpA);
  const seg = _tmpB.copy(to).sub(from);
  const len = seg.length();
  if (len > 0.01) {
    seg.multiplyScalar(1 / len);
    const t = clamp(_tmpC.copy(eye).sub(from).dot(seg), 0, len);
    const closest = _tmpD.copy(from).addScaledVector(seg, t);
    if (closest.distanceTo(eye) < 1.9) audio.whizz();
  }
  audio.shot('handgun');
};

bots.onPlayerHit = (damage, from) => {
  if (mode !== 'playing' || spawnGuard > 0) return;
  // Red arc pointing at the shooter, like Rivals' damage indicator.
  const away = Math.atan2(from.x - player.pos.x, from.z - player.pos.z);
  let rel = away - (player.yaw + Math.PI);
  while (rel > Math.PI) rel -= Math.PI * 2;
  while (rel < -Math.PI) rel += Math.PI * 2;
  // A raised Riot Shield eats frontal hits only; shots from behind still land.
  const guarded = player.blocking && Math.abs(rel) < 1.35;
  const dealt = guarded ? damage * 0.25 : damage;
  player.takeDamage(dealt);
  hud.damageFlash(guarded ? 0.15 : 0.35 + dealt / 100);
  if (settings.damageFlash) hud.hitFlash();
  if (guarded) {
    hud.toast('BLOCKED', false);
    audio.hitmarker(false);
  } else {
    audio.damageTaken();
  }
  hud.damageDirection(rel);

  if (!player.alive) {
    // Credit the closest bot to the shot and hand it to the kill cam.
    let closest: (typeof bots.bots)[number] | null = null;
    let closestDist = Infinity;
    for (const bot of bots.bots) {
      const d = bot.pos.distanceTo(from);
      if (d < closestDist) {
        closest = bot;
        closestDist = d;
      }
    }
    if (closest) scoreForBot(closest.id).kills += 1;
    die(closest?.name ?? 'THE RANGE', closest?.pos);
  }
};

/* -------------------------------------------------------------------------- */
/* Session lifecycle                                                          */
/* -------------------------------------------------------------------------- */

function startSession(fresh: boolean, kind: SessionKind = 'range'): void {
  dismissRoundLoadout();
  if (recorder.recording) finalizeRecording();
  if (online.active) closeOnlineSession();
  online.result = false;
  hud.setPing(null);
  const isDuel = kind === 'duel';
  const sessionMap = isDuel ? activeDuel.map : rangeMap;
  resetDockHazards();
  useMap(sessionMap, isDuel ? duelWorldFor(activeDuel) : rangeWorld);
  bots.setSpawns(sessionMap.botSpawns, isDuel ? activeDuel.botBounds : undefined);
  duel.active = isDuel;
  if (isDuel) {
    duel.round = 1;
    duel.playerWins = 0;
    duel.botWins = 0;
    duel.phase = 'intro';
    duel.freezeT = 0;
    duel.roundTimer = 0;
    duel.roundEndsAt = 0;
    duel.playerDied = false;
  } else {
    duel.phase = 'idle';
    duel.freezeT = 0;
    duel.roundTimer = 0;
    duel.roundEndsAt = 0;
    duel.playerDied = false;
  }
  audio.unlock();
  audio.ambient(true);
  applyAudioVolumes();
  mode = 'playing';
  session.startTime = performance.now();
  session.elapsed = 0;
  session.bestTTK = 0;
  spawnGuard = 1.6;
  introT = isDuel ? DUEL_INTRO_TIME : INTRO_TIME;
  deathShown = false;
  suppressLockPauseUntil = performance.now() + 2500;
  input.resetButtons();
  if (fresh) {
    session.elims = 0;
    session.deaths = 0;
    session.streak = 0;
  }
  weapons.resetStats();
  botScores.clear();
  if (isDuel) {
    bots.setCount(1);
    bots.setEnabled(true);
    player.respawn(new THREE.Vector3(...activeDuel.spawn));
    bots.placeBot(0, new THREE.Vector3(...activeDuel.opponentSpawn), activeDuel.opponentYaw);
  } else {
    bots.setCount(settings.botCount);
    bots.setEnabled(settings.botsEnabled);
    player.respawn(new THREE.Vector3(sessionMap.spawn[0], sessionMap.spawn[1] + 0.2, sessionMap.spawn[2]));
    bots.reset();
  }
  player.yaw = isDuel ? activeDuel.spawnYaw : 0;
  player.pitch = isDuel ? DUEL_SPAWN_PITCH : 0;
  player.respawnYaw = player.yaw;
  weapons.respawnReset();
  bots.setNameplatesVisible(false);
  recorder.start(
    bots.bots,
    sessionMap.name,
    isDuel ? 'loading-duel' : fresh ? 'loading-arena' : 'loading-hero',
    isDuel ? 'DUEL' : 'TRAINING',
  );
  hud.setDuelMode(isDuel);
  hud.setDuelOpponent('BOT');
  hud.setDuelScore(duel.playerWins, duel.botWins);
  hud.setMeta(isDuel ? activeDuel.name.toUpperCase() : 'SHOOTING RANGE', save.elims);
  hud.show(true);
  hud.setGameplayVisible(false);
  hud.showCinematic(
    true,
    isDuel ? '1V1 DUEL' : 'THE TRAINING RANGE',
    isDuel ? `FIRST TO 5 · ROUND 1 · ${activeDuel.name.toUpperCase()}` : 'SLIDE · JUMP · AIM',
    isDuel ? activeDuel.name.toUpperCase() : 'MATCH START',
  );
  menus.hide();
  menus.toggleScoreboard([], false);
  viewmodel.group.visible = false;
  input.requestLock();
}

function startDuel(withVote = false): void {
  if (withVote) {
    openMapVote();
    return;
  }
  startSession(true, 'duel');
}

/** Open the pre-match map vote. The lobby stays behind the overlay. */
function openMapVote(): void {
  if (mode !== 'menu' || online.active) return;
  mapVote.open(duelMaps);
}

/** Short round freeze, then reset both fighters for the next round. */
function beginDuelRound(): void {
  if (duel.playerWins >= DUEL_TARGET || duel.botWins >= DUEL_TARGET) {
    finishDuel();
    return;
  }
  duel.phase = 'loadout';
  duel.freezeT = 0;
  duel.roundEndsAt = 0;
  hud.setDuelTarget(DUEL_TARGET);
  hud.setDuelTimer(ROUND_SECONDS);
  duel.playerDied = false;
  resetDockHazards();
  player.respawn(new THREE.Vector3(...activeDuel.spawn));
  player.yaw = activeDuel.spawnYaw;
  player.pitch = DUEL_SPAWN_PITCH;
  player.respawnYaw = player.yaw;
  weapons.respawnReset();
  bots.setEnabled(true);
  bots.setCount(1);
  bots.placeBot(0, new THREE.Vector3(...activeDuel.opponentSpawn), activeDuel.opponentYaw);
  bots.setNameplatesVisible(false);
  spawnGuard = 1.0;
  suppressLockPauseUntil = performance.now() + 2200;
  mode = 'playing';
  hud.show(true);
  hud.setDuelMode(true);
  hud.setDuelScore(duel.playerWins, duel.botWins);
  viewmodel.group.visible = true;
  input.resetButtons();
  // RIVALS-style pre-round loadout: the round clock stays stopped until the
  // player deploys (or the picker's own countdown does it for them).
  openRoundLoadout();
}

/** Open the pre-round picker and freeze the duel until the player deploys. */
function openRoundLoadout(): void {
  if (!duel.active || roundLoadoutOpen) return;
  roundLoadoutOpen = true;
  duel.phase = 'loadout';
  duel.freezeT = 0;
  duel.roundEndsAt = 0;
  input.exitLock();
  hud.setPrompt(null);
  hud.showCinematic(false);
  hud.setGameplayVisible(false);
  viewmodel.group.visible = true;
  roundLoadout.open(settings.loadout, duel.round);
}

/** Deploy: apply the picks, then run the short round card and start the clock. */
function confirmRoundLoadout(): void {
  if (!roundLoadoutOpen) return;
  roundLoadoutOpen = false;
  roundLoadout.close();
  if (!duel.active) return;
  duel.phase = 'freeze';
  duel.freezeT = 1.15;
  duel.roundEndsAt = 0;
  hud.setDuelScore(duel.playerWins, duel.botWins);
  hud.showCinematic(true, `ROUND ${duel.round}`, `${duel.playerWins} — ${duel.botWins}`, activeDuel.name.toUpperCase());
  hud.setGameplayVisible(false);
  viewmodel.group.visible = true;
  input.resetButtons();
  suppressLockPauseUntil = performance.now() + 1400;
  input.requestLock();
}

/** Close the picker without deploying (leaving the match, match over, etc.). */
function dismissRoundLoadout(): void {
  if (!roundLoadoutOpen) return;
  roundLoadoutOpen = false;
  roundLoadout.close();
}

function beginNextDuelRound(): void {
  if (duel.playerWins >= DUEL_TARGET || duel.botWins >= DUEL_TARGET) {
    finishDuel();
    return;
  }
  duel.round += 1;
  beginDuelRound();
}

function winDuelRound(reason: 'elimination' | 'time' = 'elimination'): void {
  if (!duel.active || duel.phase !== 'live') return;
  duel.phase = 'roundEnd';
  duel.playerWins += 1;
  save.robux += 10;
  save.keys += 1;
  saveSoon(() => save);
  duel.roundTimer = 1.8;
  duel.roundEndsAt = 0;
  duel.playerDied = false;
  mode = 'roundOver';
  hud.setDuelScore(duel.playerWins, duel.botWins);
  hud.setDuelTimer(0);
  hud.showCinematic(
    true,
    `ROUND ${duel.round} WON`,
    `${duel.playerWins} — ${duel.botWins}`,
    reason === 'time' ? `${activeDuel.name.toUpperCase()} · TIME UP` : activeDuel.name.toUpperCase(),
  );
  hud.setGameplayVisible(false);
  bots.setNameplatesVisible(false);
  if (reason !== 'time') audio.hitmarkerKill();
}

function loseDuelRoundByTime(): void {
  if (!duel.active || duel.phase !== 'live') return;
  duel.phase = 'roundEnd';
  duel.botWins += 1;
  duel.roundTimer = 1.8;
  duel.roundEndsAt = 0;
  duel.playerDied = false;
  mode = 'roundOver';
  hud.setDuelScore(duel.playerWins, duel.botWins);
  hud.setDuelTimer(0);
  hud.showCinematic(true, `ROUND ${duel.round} LOST`, `${duel.playerWins} — ${duel.botWins}`, `${activeDuel.name.toUpperCase()} · TIME UP`);
  hud.setGameplayVisible(false);
  bots.setNameplatesVisible(false);
}

function endDuelByTime(): void {
  if (!duel.active || duel.phase !== 'live') return;
  const bot = bots.bots[0];
  const botHp = bot?.alive ? bot.hp : 0;
  if (player.health === botHp) {
    if (Math.random() < 0.5) winDuelRound('time');
    else loseDuelRoundByTime();
    return;
  }
  if (player.health > botHp) winDuelRound('time');
  else loseDuelRoundByTime();
}

function finishDuel(): void {
  dismissRoundLoadout();
  const won = duel.playerWins >= DUEL_TARGET;
  duel.phase = 'matchEnd';
  mode = 'menu';
  introT = 0;
  deathCamT = 0;
  deathShown = false;
  input.exitLock();
  hud.show(false);
  hud.showCinematic(false);
  hud.setDuelMode(false);
  hud.setGameplayVisible(true);
  viewmodel.group.visible = false;
  audio.ambient(false);
  finalizeRecording();
  bots.setEnabled(settings.botsEnabled);
  bots.setCount(settings.botCount);
  duel.active = false;
  save.matches += 1;
  const rewardXp = won ? XP_MATCH_WIN : XP_MATCH_LOSS;
  const rewardCoins = won ? 140 : 45;
  save.xp += rewardXp;
  save.coins += rewardCoins;
  saveGame(save);
  menus.showDuelResult(won, duel.playerWins, duel.botWins, 'BOT', false, false, DUEL_TARGET, rewardXp, rewardCoins);
}

/* -------------------------------------------------------------------------- */
/* Online duel                                                                */
/* -------------------------------------------------------------------------- */

function defaultRelayUrl(): string {
  const proto = typeof location !== 'undefined' && location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${location.host}/ws`;
}

function makeNetCallbacks(gen: number): NetCallbacks {
  const live = () => gen === netGeneration;
  return {
    onStatus: (text, error) => {
      if (live()) menus.setNetStatus(text, error);
    },
    onRoom: (room: NetRoomInfo) => {
      if (!live()) return;
      online.room = room.code;
      online.slot = room.slot;
      const other = room.slot === 0 ? 1 : 0;
      const otherName = room.names[other];
      if (otherName) online.opponent = otherName;
      menus.setNetName(online.ownName);
      menus.showNetRoom(room.code, room.waiting);
    },
    onStart: (names, target) => {
      if (!live()) return;
      online.target = target;
      const other = online.slot === 0 ? 1 : 0;
      if (names[other]) online.opponent = names[other];
      menus.setNetStatus('OPPONENT FOUND · STARTING…');
    },
    onRoundStart: (round, scores, freezeMs, spawns, roundMs) => {
      if (!live()) return;
      void freezeMs;
      if (!online.active) beginOnlineSession();
      applyOnlineRound(round, scores, spawns, roundMs);
    },
    onLive: (_round, roundMs) => {
      if (!live() || !online.active) return;
      online.phase = 'live';
      online.roundEndsAt = performance.now() + roundMs;
      hud.showCinematic(false);
      hud.setGameplayVisible(true);
      hud.setPrompt(null);
      netOpponent?.setNameplateVisible(true);
      spawnGuard = 1.1;
    },
    onState: (state: NetRemoteState) => {
      if (!live() || !online.active) return;
      // A state packet sent just before the killing shot must not stand the
      // corpse back up after roundEnd has already dropped it.
      if (online.phase !== 'live' && online.phase !== 'freeze') return;
      netOpponent?.setState(state);
    },
    onShot: (shot: NetShot) => {
      if (!live() || !online.active || !netOpponent) return;
      const weapon = shot.weapon in WEAPONS ? (shot.weapon as WeaponId) : 'assault';
      const muzzle = netOpponent.muzzle();
      const dir = new THREE.Vector3(shot.dx, shot.dy, shot.dz);
      if (dir.lengthSq() < 0.001) return;
      dir.normalize();
      const end = muzzle.clone().addScaledVector(dir, 70);
      effects.tracer(muzzle, end, 0xfff1b8, 0.018);
      effects.muzzleFlash(muzzle, dir, 1);
      audio.shot(weapon);
    },
    onAction: (kind) => {
      if (!live() || !online.active || !netOpponent) return;
      audio.meleeSwing();
      if (kind === 'melee') netOpponent.playMelee();
      else netOpponent.playThrow();
    },
    onBoom: (pos) => {
      if (!live() || !online.active) return;
      const p = new THREE.Vector3(pos.x, pos.y, pos.z);
      effects.explosion(p, TUNING.grenadeRadius);
      audio.explosion();
      const dist = p.distanceTo(player.eye(new THREE.Vector3()));
      if (settings.cameraShake) shake = Math.min(1.4, shake + Math.max(0, 0.9 - dist * 0.05));
    },
    onDamaged: (hp, damage, head, name, slow = 0, slowFactor = 0.45, blocked = false) => {
      if (!live() || !online.active) return;
      if (online.phase !== 'live') return;
      online.hp = Math.max(0, hp);
      player.health = online.hp;
      if (slow > 0) {
        player.applySlow(slow, slowFactor);
        hud.toast('CHILLED', false);
      }
      if (blocked) hud.toast('BLOCKED', false);
      hud.damageFlash(blocked ? 0.15 : 0.35 + damage / 130);
      if (settings.damageFlash) hud.hitFlash();
      if (!blocked) audio.damageTaken();
      const from = netOpponent?.position ?? player.pos;
      const away = Math.atan2(from.x - player.pos.x, from.z - player.pos.z);
      let rel = away - (player.yaw + Math.PI);
      while (rel > Math.PI) rel -= Math.PI * 2;
      while (rel < -Math.PI) rel += Math.PI * 2;
      hud.damageDirection(rel);
      if (online.hp <= 0) {
        online.phase = 'roundEnd';
        player.alive = false;
        netOpponent?.setNameplateVisible(false);
        hud.killfeed(
          `<b>${name.toUpperCase().slice(0, 12)}</b> eliminated <b>YOU</b>${head ? ' · HEADSHOT' : ''}`,
          head,
        );
        die(name, new THREE.Vector3(from.x, from.y, from.z));
      }
    },
    onHitmark: (_damage, _head, hp) => {
      if (!live() || !online.active) return;
      netOpponent?.setHealth(hp);
    },
    onRoundEnd: (winner, scores, reason) => {
      if (!live() || !online.active) return;
      if (onlineMenuOpen) dismissOnlineMenu();
      online.roundEndsAt = 0;
      hud.setDuelTimer(0);
      online.scores = scores;
      const you = scores[online.slot] ?? 0;
      const them = scores[online.slot === 0 ? 1 : 0] ?? 0;
      hud.setDuelScore(you, them);
      online.phase = 'roundEnd';
      if (winner === online.slot) {
        const timed = reason === 'time';
        if (!timed) {
          session.elims += 1;
          session.streak += 1;
          save.elims += 1;
          save.kills += 1;
          const winWeapon = online.killWeapon;
          save.mastery[winWeapon] = (save.mastery[winWeapon] ?? 0) + 1;
          saveSoon(() => save);
          netOpponent?.setHealth(0);
          netOpponent?.setAlive(false);
          netOpponent?.setNameplateVisible(false);
          syncNetGhost();
          recorder.addKill(netGhost, false, online.killWeapon);
          audio.hitmarkerKill();
          if (netOpponent) {
            effects.killBurst(netOpponent.position.clone().add(new THREE.Vector3(0, 1.35, 0)));
            hud.killfeed(`<b>YOU</b> eliminated <b>${online.opponent.toUpperCase().slice(0, 12)}</b>`, true);
          }
        } else {
          syncNetGhost();
        }
        mode = 'roundOver';
        hud.showCinematic(
          true,
          `ROUND ${online.round} WON`,
          `${you} — ${them}`,
          reason === 'time' ? 'ONLINE DUEL · TIME UP' : 'ONLINE DUEL',
        );
        hud.setGameplayVisible(false);
      } else {
        session.streak = 0;
        if (mode !== 'dead') {
          mode = 'roundOver';
          hud.showCinematic(
            true,
            `ROUND ${online.round} LOST`,
            `${you} — ${them}`,
            reason === 'time' ? 'ONLINE DUEL · TIME UP' : 'ONLINE DUEL',
          );
          hud.setGameplayVisible(false);
        }
      }
    },
    onMatchEnd: (winner, scores, forfeit) => {
      if (!live() || !online.active) return;
      online.scores = scores;
      finishOnlineMatch(winner === online.slot, forfeit);
    },
    onPeerLeft: (name) => {
      if (!live()) return;
      const wasActive = online.active;
      closeOnlineSession();
      if (wasActive) {
        quitToMenu();
        menus.hideNetRoom();
        menus.setNetStatus(`${name.toUpperCase().slice(0, 12)} LEFT THE MATCH`, true);
        menus.show('online');
      } else {
        menus.hideNetRoom();
        menus.setNetStatus('OPPONENT LEFT · HOST A NEW ROOM', true);
      }
    },
    onEmote: (name, text) => {
      if (!live()) return;
      netOpponent?.playMelee();
      hud.toast(`${name.toUpperCase().slice(0, 12)}: ${text}`, false);
    },
    onClosed: (reason) => {
      if (!live()) return;
      const wasActive = online.active;
      net = null;
      if (wasActive) {
        closeOnlineSession();
        quitToMenu();
        menus.hideNetRoom();
        menus.setNetStatus(reason, true);
        menus.show('online');
      } else {
        menus.hideNetRoom();
        menus.setNetStatus(reason, true);
      }
    },
    onError: (message) => {
      if (!live()) return;
      const wasActive = online.active;
      netGeneration += 1;
      net?.close();
      net = null;
      if (wasActive) {
        closeOnlineSession();
        quitToMenu();
        menus.setNetStatus(message, true);
        menus.show('online');
        return;
      }
      menus.hideNetRoom();
      menus.setNetStatus(message, true);
    },
  };
}

function connectOnline(create: boolean, url: string, name: string, code = ''): void {
  cancelOnline();
  online.ownName = (name || save.name || 'PLAYER').trim().slice(0, 14) || 'PLAYER';
  online.opponent = 'OPPONENT';
  online.result = false;
  save.name = online.ownName;
  menus.setNetName(online.ownName);
  saveSoon(() => save);
  const gen = netGeneration;
  const client = new NetClient(makeNetCallbacks(gen));
  net = client;
  client.connect(url, { create, code, name: online.ownName });
}

/** Serverless direct room: WebRTC offer/answer traded through the lobby UI. */
function connectP2P(create: boolean, name: string, invite = ''): void {
  cancelOnline();
  online.ownName = (name || save.name || 'PLAYER').trim().slice(0, 14) || 'PLAYER';
  online.opponent = 'OPPONENT';
  online.result = false;
  save.name = online.ownName;
  menus.setNetName(online.ownName);
  saveSoon(() => save);
  const gen = netGeneration;
  const session = new P2PSession(makeNetCallbacks(gen));
  net = session;
  p2pRole = create ? 'host' : 'guest';
  if (create) {
    void session
      .host(online.ownName)
      .then((code) => {
        if (gen !== netGeneration) return;
        menus.setP2PInvite(code);
      })
      .catch(() => {
        /* P2PSession already pushed a readable status line. */
      });
  } else {
    void session
      .join(invite, online.ownName)
      .then((code) => {
        if (gen !== netGeneration) return;
        menus.setP2PAnswer(code);
        menus.setNetStatus('REPLY READY · SEND IT BACK TO THE HOST');
      })
      .catch(() => {
        /* status reported by the session */
      });
  }
}

function acceptP2PAnswer(answer: string): void {
  if (p2pRole !== 'host' || !(net instanceof P2PSession)) {
    menus.setNetStatus('CREATE AN INVITE FIRST', true);
    return;
  }
  void net.acceptAnswer(answer).catch(() => {
    /* status reported by the session */
  });
}

function cancelOnline(): void {
  closeOnlineSession();
  p2pRole = null;
  menus.hideNetRoom();
  menus.resetOnlineInputs();
  menus.setNetStatus('PICK HOST OR JOIN');
}

function beginOnlineSession(): void {
  if (online.active) return;
  useMap(arenaMap, arenaWorld);
  online.active = true;
  online.result = false;
  online.phase = 'waiting';
  online.hp = 100;
  duel.active = false;
  hud.setDuelMode(true);
  hud.setDuelOpponent(online.opponent);
  hud.setDuelScore(0, 0);
  hud.setPing(0);
  hud.setMeta(`ONLINE · ${online.room || 'ROOM'}`, save.elims);
  hud.show(true);
  hud.setGameplayVisible(false);
  viewmodel.group.visible = false;
  bots.setEnabled(false);
  bots.setCount(0);
  bots.setNameplatesVisible(false);
  session.elims = 0;
  session.deaths = 0;
  session.streak = 0;
  session.bestTTK = 0;
  session.elapsed = 0;
  session.startTime = performance.now();
  weapons.resetStats();
  if (!netOpponent) netOpponent = new RemoteAvatar(scene, online.opponent, camera);
  const spawn = ONLINE_SPAWNS[online.slot] ?? ONLINE_SPAWNS[0];
  const remoteSpawn = ONLINE_SPAWNS[online.slot === 0 ? 1 : 0] ?? ONLINE_SPAWNS[1];
  netOpponent.spawn(remoteSpawn, remoteSpawn.yaw);
  online.roundEndsAt = 0;
  hud.setDuelTimer(ROUND_SECONDS);
  netGhost.name = online.opponent;
  netGhost.alive = true;
  syncNetGhost();
  player.respawn(new THREE.Vector3(spawn.x, spawn.y, spawn.z));
  player.clearStatus();
  player.yaw = spawn.yaw;
  player.pitch = DUEL_SPAWN_PITCH;
  player.respawnYaw = spawn.yaw;
  hud.setDuelTarget(online.target);
  weapons.respawnReset();
  audio.unlock();
  audio.ambient(true);
  applyAudioVolumes();
  recorder.start([netGhost], `ARENA · ${online.room || 'ONLINE'}`, 'loading-duel', 'ONLINE DUEL');
  menus.hide();
  menus.toggleScoreboard([], false);
  input.resetButtons();
}

function applyOnlineRound(
  round: number,
  scores: [number, number],
  spawns?: NetSpawn[],
  roundMs = ROUND_SECONDS * 1000,
): void {
  if (onlineMenuOpen) dismissOnlineMenu();
  online.round = round;
  online.scores = scores;
  online.hp = 100;
  online.phase = 'freeze';
  online.roundEndsAt = 0;
  hud.setDuelTimer(roundMs / 1000);
  const you = scores[online.slot] ?? 0;
  const them = scores[online.slot === 0 ? 1 : 0] ?? 0;
  const spawn = spawns?.[online.slot] ?? ONLINE_SPAWNS[online.slot] ?? ONLINE_SPAWNS[0];
  const remoteSpawn =
    spawns?.[online.slot === 0 ? 1 : 0] ?? ONLINE_SPAWNS[online.slot === 0 ? 1 : 0] ?? ONLINE_SPAWNS[1];
  player.respawn(new THREE.Vector3(spawn.x, spawn.y, spawn.z));
  player.clearStatus();
  player.yaw = spawn.yaw;
  player.respawnYaw = spawn.yaw;
  player.pitch = DUEL_SPAWN_PITCH;
  player.health = 100;
  player.alive = true;
  weapons.respawnReset();
  netOpponent?.spawn(remoteSpawn, remoteSpawn.yaw);
  netOpponent?.setNameplateVisible(false);
  netOpponent?.setAlive(true);
  netGhost.alive = true;
  netGhost.hp = 100;
  syncNetGhost();
  mode = 'playing';
  introT = 0;
  deathCamT = 0;
  deathShown = false;
  spawnGuard = 1.1;
  suppressLockPauseUntil = performance.now() + 2400;
  hud.show(true);
  hud.setDuelMode(true);
  hud.setDuelOpponent(online.opponent);
  hud.setDuelScore(you, them);
  hud.showCinematic(true, `ROUND ${round}`, `${you} — ${them}`, 'ONLINE DUEL');
  hud.setGameplayVisible(false);
  hud.setPrompt(null);
  viewmodel.group.visible = true;
  input.resetButtons();
  input.requestLock();
}

function sendNetState(): void {
  if (!online.active || !net) return;
  const speed = Math.hypot(player.vel.x, player.vel.z);
  const w = weapons.snapshot();
  net.sendState({
    x: player.pos.x,
    y: player.pos.y,
    z: player.pos.z,
    yaw: player.yaw,
    pitch: player.pitch,
    moving: speed > 0.6,
    blocking: player.blocking,
    sliding: player.sliding,
    sprinting: player.sprinting,
    alive: player.alive && online.hp > 0,
    weapon: w.weapon.id,
    reloading: w.reloading,
    skin: save.equippedSkin,
  });
}

function closeOnlineSession(): void {
  onlineMenuOpen = false;
  input.enabled = true;
  netGeneration += 1;
  if (net) {
    net.close();
    net = null;
  }
  netOpponent?.dispose();
  netOpponent = null;
  online.active = false;
  online.phase = 'idle';
  online.hp = 100;
  online.scores = [0, 0];
  online.roundEndsAt = 0;
  hud.setDuelMode(false);
  hud.setDuelOpponent('BOT');
  hud.setPing(null);
  hud.setMeta('ARENA', save.elims);
  bots.setEnabled(settings.botsEnabled);
  bots.setCount(settings.botCount);
}

function finishOnlineMatch(won: boolean, forfeit = false): void {
  if (online.phase === 'matchEnd') return;
  onlineMenuOpen = false;
  input.enabled = true;
  const opponent = online.opponent;
  const you = online.scores[online.slot] ?? 0;
  const them = online.scores[online.slot === 0 ? 1 : 0] ?? 0;
  online.phase = 'matchEnd';
  online.active = false;
  online.result = true;
  netGeneration += 1;
  if (net) {
    net.close();
    net = null;
  }
  netOpponent?.dispose();
  netOpponent = null;
  mode = 'menu';
  introT = 0;
  deathCamT = 0;
  deathShown = false;
  input.exitLock();
  hud.show(false);
  hud.showCinematic(false);
  hud.setDuelMode(false);
  hud.setDuelOpponent('BOT');
  hud.setPing(null);
  hud.setDuelTimer(0);
  hud.setDuelTarget(DUEL_TARGET);
  hud.setGameplayVisible(true);
  // Keep the online lobby from showing the finished room's code after a
  // detour through the Theatre or Main menu.
  menus.hideNetRoom();
  hud.setMeta('ARENA', save.elims);
  viewmodel.group.visible = false;
  audio.ambient(false);
  finalizeRecording();
  online.room = '';
  online.roundEndsAt = 0;
  bots.setEnabled(settings.botsEnabled);
  bots.setCount(settings.botCount);
  save.matches += 1;
  const rewardXp = won ? XP_MATCH_WIN : XP_MATCH_LOSS;
  const rewardCoins = won ? 140 : 45;
  save.xp += rewardXp;
  save.coins += rewardCoins;
  saveGame(save);
  menus.showDuelResult(won, you, them, opponent, true, forfeit, online.target, rewardXp, rewardCoins);
}

function openOnlineMenu(): void {
  if (!online.active || mode !== 'playing') return;
  if (online.phase !== 'live' && online.phase !== 'freeze') return;
  onlineMenuOpen = true;
  input.enabled = false;
  input.exitLock();
  menus.show('onlinePause');
  hud.setPrompt(null);
}

function dismissOnlineMenu(): void {
  if (!onlineMenuOpen) return;
  onlineMenuOpen = false;
  input.enabled = true;
  menus.hide();
}

function resumeOnlineMenu(): void {
  if (!online.active) {
    menus.hide();
    return;
  }
  dismissOnlineMenu();
  mode = 'playing';
  input.requestLock();
}

function forfeitOnline(): void {
  if (!online.active) {
    menus.hide();
    return;
  }
  dismissOnlineMenu();
  mode = 'playing';
  const gen = netGeneration;
  if (net) net.sendForfeit();
  else quitToMenu();
  // If the relay never answers, do not strand the player in a live world.
  window.setTimeout(() => {
    if (gen === netGeneration && online.active) quitToMenu();
  }, 2600);
}

function resume(): void {
  if (mode !== 'paused') return;
  mode = 'playing';
  if (duel.active && duel.phase === 'live' && duel.roundEndsAt > 0 && localPauseStartedAt > 0) {
    duel.roundEndsAt += performance.now() - localPauseStartedAt;
  }
  localPauseStartedAt = 0;
  suppressLockPauseUntil = performance.now() + 2000;
  menus.hide();
  input.resetButtons();
  input.requestLock();
}

function pause(): void {
  if (online.active) {
    openOnlineMenu();
    return;
  }
  if (mode !== 'playing') return;
  mode = 'paused';
  localPauseStartedAt = performance.now();
  input.exitLock();
  hud.setPrompt(null);
  const snap = weapons.snapshot();
  const accuracy = snap.shots > 0 ? snap.hits / snap.shots : 0;
  menus.show('pause');
  menus.updatePauseStats(session.elims, accuracy, snap.bestTTK);
  viewmodel.group.visible = true;
  audio.ambient(false);
  save.playtime += session.elapsed;
  session.elapsed = 0;
  saveSoon(() => save);
}

function quitToMenu(): void {
  dismissRoundLoadout();
  if (mode === 'playing') {
    save.playtime += session.elapsed;
    session.elapsed = 0;
  }
  if (online.active) closeOnlineSession();
  online.result = false;
  finalizeRecording();
  mode = 'menu';
  introT = 0;
  deathCamT = 0;
  input.exitLock();
  menus.hide();
  menus.hideNetRoom();
  menus.show('main');
  hud.show(false);
  hud.showCinematic(false);
  hud.setGameplayVisible(true);
  viewmodel.group.visible = false;
  if (duel.active) {
    duel.active = false;
    duel.phase = 'idle';
    hud.setDuelMode(false);
    bots.setEnabled(settings.botsEnabled);
    bots.setCount(settings.botCount);
  }
  audio.ambient(false);
  saveGame(save);
}

function die(killerName = 'THE RANGE', from?: THREE.Vector3): void {
  if (mode === 'dead') return;
  mode = 'dead';
  bots.setNameplatesVisible(false);
  if (online.active) {
    player.health = 0;
    online.phase = 'roundEnd';
    if (onlineMenuOpen) dismissOnlineMenu();
  }
      if (duel.active) {
      duel.phase = 'roundEnd';
      duel.playerDied = true;
      duel.botWins += 1;
      duel.roundTimer = 1.2;
      duel.roundEndsAt = 0;
      hud.setDuelScore(duel.playerWins, duel.botWins);
      hud.setDuelTimer(0);
    }
  session.deaths += 1;
  session.streak = 0;
  save.deaths += 1;
  save.bestStreak = Math.max(save.bestStreak, session.bestStreak);
  recorder.addDeath();
  audio.damageTaken();

  // Cinematic death cam first; the menu only appears when the shot is over.
  deathKiller.copy(from ?? player.pos);
  deathKillerName = killerName;
  deathCamT = DEATHCAM_TIME;
  deathShown = false;
  input.exitLock();
  viewmodel.group.visible = false;
  hud.show(true);
  hud.setGameplayVisible(false);
  hud.showCinematic(true, `ELIMINATED BY ${killerName.toUpperCase()}`, 'SPECTATING · KILL CAM', 'KILL CAM');
  saveSoon(() => save);
}

function respawn(): void {
  const dm = duel.active ? activeDuel : null;
  player.respawn(
    dm
      ? new THREE.Vector3(...dm.spawn)
      : new THREE.Vector3(activeMap.spawn[0], activeMap.spawn[1] + 0.2, activeMap.spawn[2]),
  );
  player.yaw = dm ? dm.spawnYaw : 0;
  player.pitch = dm ? DUEL_SPAWN_PITCH : 0;
  player.respawnYaw = player.yaw;
  weapons.respawnReset();
  bots.reset();
  bots.setNameplatesVisible(true);
  oobTracker?.reset();
  hud.setOobWarning(null);
  spawnGuard = 2.6;
  deathCamT = 0;
  suppressLockPauseUntil = performance.now() + 2200;
  input.resetButtons();
  mode = 'playing';
  menus.hide();
  hud.show(true);
  hud.setGameplayVisible(true);
  hud.showCinematic(false);
  viewmodel.group.visible = true;
  input.requestLock();
}

/* -------------------------------------------------------------------------- */
/* Keyboard shortcuts outside the lock                                        */
/* -------------------------------------------------------------------------- */

window.addEventListener('keydown', (e) => {
  if (roundLoadoutOpen) return; // the picker handles its own keys in capture
  if (mode === 'theatre') {
    if (e.code === 'Escape') {
      e.preventDefault();
      exitTheatre();
    } else if (e.code === 'Space' && playback) {
      e.preventDefault();
      playback.togglePause();
      theatre.setPaused(playback.paused);
    } else if (e.code === 'KeyC' && playback) {
      theatre.setCamera(playback.cycleCamera());
    }
    return;
  }
  if (e.code === 'Tab') {
    e.preventDefault();
    if (e.repeat) return;
    if (mode === 'playing' || mode === 'paused') {
      menus.toggleScoreboard(buildScoreboard());
    }
    return;
  }
  if (e.code === 'Escape') {
    if (onlineMenuOpen || menus.screen === 'onlinePause') {
      resumeOnlineMenu();
      e.preventDefault();
      return;
    }
    if (mode === 'playing' && introT <= 0) {
      pause();
      e.preventDefault();
      return;
    }
    if (mode === 'dead' && !deathShown) {
      deathCamT = 0;
      e.preventDefault();
    } else if (menus.screen === 'settings' || menus.screen === 'loadout') {
      menus.back();
      e.preventDefault();
    } else if (menus.screen === 'pause') {
      resume();
      e.preventDefault();
    }
  }
  if (e.code === 'Enter' && mode === 'dead' && deathShown) respawn();
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Tab' && menus.scoreboardOpen) {
    menus.toggleScoreboard(buildScoreboard(), false);
  }
});

function buildScoreboard(): ScoreRow[] {
  menus.setScoreboardMode(online.active);
  const acc = weaponAccuracy();
  const rows: ScoreRow[] = [
    {
      name: `${save.name}`,
      kills: session.elims,
      deaths: session.deaths,
      score: session.elims * 100 + acc * 50,
      you: true,
      alive: player.alive,
    },
  ];
  if (online.active) {
    const you = online.scores[online.slot] ?? 0;
    const them = online.scores[online.slot === 0 ? 1 : 0] ?? 0;
    rows[0].kills = you;
    rows[0].deaths = them;
    rows[0].score = you * 100;
    rows.push({
      name: online.opponent,
      kills: them,
      deaths: you,
      score: them * 100,
      you: false,
      alive: !!netOpponent?.alive,
    });
    return rows;
  }
  for (const bot of bots.bots) {
    const s = scoreForBot(bot.id);
    rows.push({
      name: bot.name,
      kills: s.kills,
      deaths: s.deaths,
      score: s.kills * 100 + (bot.alive ? 25 : 0),
      you: false,
      alive: bot.alive,
    });
  }
  rows.sort((a, b) => b.score - a.score);
  return rows;
}

function weaponAccuracy(): number {
  const snap = weapons.snapshot();
  return snap.shots > 0 ? snap.hits / snap.shots : 0;
}

/* -------------------------------------------------------------------------- */
/* Camera                                                                     */
/* -------------------------------------------------------------------------- */

let fovCurrent = settings.fov;
let cameraRoll = 0;
let scopeBlend = 0;

function updatePlayingCamera(dt: number): void {
  const ads = weapons.adsAmount;
  // A touch of speed-FOV on top of sprinting sells the momentum of a
  // slide-jump without ever touching the reticle. ADS overrides it.
  const speedFov = Math.max(0, (player.speed - TUNING.sprintSpeed) * 0.3) * (1 - ads);
  const targetFov = lerp(settings.fov, weapons.weapon.adsFov, ads) + speedFov;
  fovCurrent = damp(fovCurrent, targetFov, 14, dt);
  if (Math.abs(camera.fov - fovCurrent) > 0.005) {
    camera.fov = fovCurrent;
    camera.updateProjectionMatrix();
  }
  window.__fov = camera.fov;

  player.eyePosition(camera.position);

  shake = damp(shake, 0, 7.5, dt);
  const shakeScale = settings.cameraShake ? shake : 0;
  const shakeX = (Math.random() * 2 - 1) * shakeScale * 0.007;
  const shakeY = (Math.random() * 2 - 1) * shakeScale * 0.009;
  const shakeZ = (Math.random() * 2 - 1) * shakeScale * 0.012;

  // Scoped breathing: a slow figure-eight that is far smaller than weapon
  // sway, so a held angle is stable but never mechanically frozen.
  scopeBlend = damp(scopeBlend, weapons.scopeActive ? 1 : 0, 11, dt);
  const scopeT = performance.now() / 1000;
  // Store breathing on the player so the camera and the fired ray share the
  // same offset; the scope can never sit a few pixels off the bullet.
  player.breathYaw = Math.sin(scopeT * 1.05) * 0.0015 * scopeBlend;
  player.breathPitch = Math.cos(scopeT * 0.82) * 0.0011 * scopeBlend;
  camera.rotation.y = player.yaw + player.recoilYaw + shakeX + player.breathYaw;
  camera.rotation.x = clamp(
    player.pitch + player.recoilPitch + shakeY + player.breathPitch,
    -TUNING.pitchLimit,
    TUNING.pitchLimit,
  );
  const strafe = input.snapshot().right;
  const targetRoll =
    -strafe * 0.008 -
    (player.sliding ? 0.045 : 0) -
    (player.sprinting ? 0.008 : 0) -
    (player.airCrouching ? 0.012 : 0) +
    shakeZ;
  cameraRoll = damp(cameraRoll, targetRoll, 9, dt);
  // Slide-spin flourish: one eased 360° roll that lands exactly where it
  // started. It never touches yaw or pitch, so the reticle is honest while
  // the camera sells the spin.
  if (spinRollT > 0) spinRollT = Math.max(0, spinRollT - dt / 0.38);
  const spinK = 1 - spinRollT;
  const spinEase = spinK * spinK * (3 - 2 * spinK);
  camera.rotation.z = cameraRoll + spinEase * Math.PI * 2;
}


function basePixelRatio(): number {
  const cap = settings.quality === 'low' ? 1 : settings.quality === 'medium' ? 1.3 : 2;
  return Math.min(window.devicePixelRatio || 1, cap);
}

function applyRendererSize(): void {
  renderer.setPixelRatio(basePixelRatio());
  renderer.setSize(window.innerWidth, window.innerHeight);
}

/* -------------------------------------------------------------------------- */
/* Cinematic cameras                                                          */
/* -------------------------------------------------------------------------- */

const _camA = new THREE.Vector3();
const _camB = new THREE.Vector3();
const _camC = new THREE.Vector3();
const _camEye = new THREE.Vector3();
const _camAim = new THREE.Vector3();

function updateIntroCamera(dt: number): void {
  if (duel.active) {
    updateDuelIntroCamera(dt);
    return;
  }
  const k = clamp(1 - introT / INTRO_TIME, 0, 1);
  const k1 = smoothstep(0.06, 0.72, k);
  const k2 = smoothstep(0.54, 1, k);
  const sx = activeMap.spawn[0];
  const sz = activeMap.spawn[2];

  _camEye.copy(player.pos).add(_camA.set(0, player.eyeHeight, 0));
  const aim = player.aimDirection(_camAim).multiplyScalar(30).add(_camEye);

  // Stay inside the shell: a path that starts outside crosses the 11m south
  // wall below its lip and fills the opening shot with masonry.
  const pos = _camA
    .set(sx + 16, 17, sz + 6)
    .lerp(_camB.set(sx + 4, 5.6, sz + 5), k1)
    .lerp(_camEye, k2);
  const look = _camC
    .set(0, 5.4, -8)
    .lerp(_camB.set(sx, 4.0, sz - 5), k1)
    .lerp(aim, k2);

  camera.position.copy(pos);
  camera.lookAt(look);
  camera.rotation.z = (1 - k2) * 0.03;
  camera.fov = damp(camera.fov, lerp(44, settings.fov, k2), 5, dt);
  camera.updateProjectionMatrix();
  window.__fov = camera.fov;
}

function updateDuelIntroCamera(dt: number): void {
  const k = clamp(1 - introT / DUEL_INTRO_TIME, 0, 1);
  const k1 = smoothstep(0.04, 0.66, k);
  const k2 = smoothstep(0.58, 1, k);
  const eye = player.eye(_camEye);
  const aim = player.aimDirection(_camAim).multiplyScalar(28).add(eye);

  // Start outside the south-east corner of the map, high enough that the whole
  // play space reads at once. The sweep then drops over the cover before
  // settling into the player's eyes. The radius comes from the map's own
  // bounds, so Crossroads / Docks / Bridge open as well as Arena.
  const b = activeDuel.botBounds;
  const cx = (b.min[0] + b.max[0]) / 2;
  const cz = (b.min[2] + b.max[2]) / 2;
  const span = Math.min(38, Math.max(b.max[0] - b.min[0], b.max[2] - b.min[2]));
  const startR = span * 1.1 + 8;
  const pos = _camA
    .set(cx + startR, Math.min(34, 12 + span * 0.62), cz + startR * 1.28)
    .lerp(_camB.set(cx + span * 0.36, 7.5, cz + span * 0.52), k1)
    .lerp(eye, k2);
  const look = _camC
    .set(cx, 2.0, cz)
    .lerp(_camB.set(cx, 2.6, cz - 2.0), k1)
    .lerp(aim, k2);

  camera.position.copy(pos);
  camera.lookAt(look);
  camera.rotation.z = Math.sin(k * Math.PI) * 0.015;
  camera.fov = damp(camera.fov, lerp(52, settings.fov, k2), 5, dt);
  camera.updateProjectionMatrix();
  window.__fov = camera.fov;
}

function endIntro(): void {
  introT = 0;
  // The intro uses a tight cinematic FOV. Restore the gameplay FOV in the
  // same frame, otherwise the first-person weapon can fill the whole round
  // card at 48 degrees before the damping catches up.
  fovCurrent = settings.fov;
  camera.fov = settings.fov;
  camera.updateProjectionMatrix();
  if (duel.active) {
    bots.setNameplatesVisible(false);
    viewmodel.group.visible = true;
    spawnGuard = 1.0;
    input.resetButtons();
    // First round of the match: pick a loadout before the clock starts.
    openRoundLoadout();
    return;
  }
  bots.setNameplatesVisible(true);
  hud.setGameplayVisible(true);
  hud.showCinematic(false);
  viewmodel.group.visible = true;
  // Rivals gives you a beat to leave spawn; bots should not delete you the
  // instant the flythrough ends.
  spawnGuard = 2.6;
  input.resetButtons();
  hud.toast('PRESS V TO SAVE A CLIP', false);
}

function updateDeathCamera(dt: number): void {
  const k = clamp(1 - deathCamT / DEATHCAM_TIME, 0, 1);
  const eye = player.eye(_camEye);
  const focus = _camA.copy(deathKiller);
  focus.y += 1.15;

  // Sit behind the death spot on the line to the killer, so the shot is framed
  // on them instead of on a random wall. Pull in if geometry is in the way.
  let dx = eye.x - focus.x;
  let dz = eye.z - focus.z;
  let len = Math.hypot(dx, dz);
  if (len < 0.35) {
    dx = 0;
    dz = 1;
    len = 1;
  }
  dx /= len;
  dz /= len;
  const rightX = -dz;
  const rightZ = dx;
  const dist = 2.7 + (1 - k) * 0.9;
  let camX = eye.x + dx * dist + rightX * (0.9 - k * 0.5);
  let camZ = eye.z + dz * dist + rightZ * (0.9 - k * 0.5);
  let camY = eye.y + 1.9 - k * 0.25 + Math.sin(k * Math.PI) * 0.35;

  const toCam = _camB.set(camX - focus.x, 0, camZ - focus.z);
  const flat = toCam.length();
  if (flat > 0.001) {
    toCam.multiplyScalar(1 / flat);
    const wall = activeWorld.raycast(focus, toCam, flat + 0.5);
    if (wall && wall.dist < flat) {
      const safe = Math.max(0.7, wall.dist - 0.3);
      camX = focus.x + toCam.x * safe;
      camZ = focus.z + toCam.z * safe;
      camY = Math.max(camY, focus.y + 0.45);
    }
  }

  camera.position.set(camX, camY, camZ);
  camera.lookAt(focus);
  camera.rotation.z = 0.03 * (1 - k);
  camera.fov = damp(camera.fov, 58, 3.5, dt);
  camera.updateProjectionMatrix();
  window.__fov = camera.fov;
}

/* -------------------------------------------------------------------------- */
/* Theatre                                                                    */
/* -------------------------------------------------------------------------- */

function openTheatre(): void {
  if (mode === 'theatre') return;
  theatreReturn = mode === 'paused' ? 'paused' : 'menu';
  mode = 'theatre';
  introT = 0;
  deathCamT = 0;
  menus.hide();
  hud.show(false);
  hud.showCinematic(false);
  viewmodel.group.visible = false;
  input.exitLock();
  audio.ambient(false);
  theatre.open(loadClips());
}

function exitTheatre(): void {
  if (playback) {
    stopPlayback();
    return;
  }
  theatre.close();
  mode = theatreReturn;
  if (mode === 'paused') menus.show('pause');
  else menus.show('main');
  hud.show(false);
  viewmodel.group.visible = false;
  audio.ambient(false);
}

function beginPlayback(item: ReplayClip | CameraTour): void {
  stopPlayback(false);
  // The theatre can be opened from the main menu, where the training range is
  // the active map. Find the map named by the clip/tour across the whole
  // registry (Arena, Crossroads, Docks, Bridge, Training Range) so a recorded
  // duel plays back on the battlefield it was played on.
  const wanted = (item.map ?? '').toLowerCase();
  const catalogue: Array<{ def: MapDef; world: CollisionWorld }> = [
    { def: rangeMap, world: rangeWorld },
    ...duelMaps.map((dm) => ({ def: dm.map, world: duelWorldFor(dm) })),
  ];
  const target =
    catalogue.find((entry) => entry.def.name.toLowerCase() === wanted) ??
    catalogue.find(
      (entry) =>
        wanted.length > 2 &&
        (wanted.includes(entry.def.name.toLowerCase()) || entry.def.name.toLowerCase().includes(wanted)),
    ) ??
    catalogue.find((entry) => entry.def === arenaMap) ??
    catalogue[0];
  const targetMap = target.def;
  const targetWorld = target.world;
  playbackPrevMap = activeMap;
  playbackPrevWorld = activeWorld;
  playbackSavedPos.copy(player.pos);
  playbackSavedYaw = player.yaw;
  useMap(targetMap, targetWorld);
  const pb = new ReplayPlayback(scene, camera, targetWorld);
  playback = pb;
  (window as unknown as { __replay?: ReplayPlayback }).__replay = pb;
  playbackClip = 'shots' in item ? null : item;
  playbackEventCursor = 0;
  bots.setEnabled(false);
  pb.onFinished = () => theatre.showEnd(true);
  pb.onCaption = (caption, subtitle) => theatre.setTitle(caption, subtitle);
  theatre.showPlayer(true);
  theatre.showEnd(false);
  theatre.setSpeed(1);
  theatre.setCamera('DIRECTOR');
  try {
    if ('shots' in item) pb.playTour(item);
    else pb.playClip(item);
  } catch (err) {
    // Decoding is the only place a corrupt localStorage clip can throw; fall
    // back to the gallery rather than leaving a broken player on screen.
    console.warn('[theatre] replay failed:', err);
    stopPlayback();
    return;
  }
  theatre.setTitle(pb.title, pb.subtitle);
  theatre.setProgress(0, pb.duration, false);
  audio.uiClick();
}

function stopPlayback(refresh = true): void {
  if (!playback) return;
  playback.dispose();
  playback = null;
  (window as unknown as { __replay?: ReplayPlayback }).__replay = undefined;
  playbackClip = null;
  playbackEventCursor = 0;
  if (playbackPrevMap && playbackPrevWorld) {
    useMap(playbackPrevMap, playbackPrevWorld);
    // useMap resets the player to the map spawn; put them back where they were
    // so closing the theatre while paused does not teleport them.
    player.pos.copy(playbackSavedPos);
    player.yaw = playbackSavedYaw;
    player.respawnYaw = playbackSavedYaw;
  }
  playbackPrevMap = null;
  playbackPrevWorld = null;
  bots.setEnabled(settings.botsEnabled);
  theatre.showPlayer(false);
  if (refresh) theatre.setClips(loadClips());
  camera.fov = settings.fov;
  camera.updateProjectionMatrix();
  camera.rotation.z = 0;
  window.__fov = camera.fov;
}

function syncPlaybackEvents(): void {
  if (!playback || !playbackClip) return;
  const events = playbackClip.events;
  // Seeking backwards re-arms every event ahead of the playhead.
  playbackEventCursor = events.findIndex((e) => e.t > playback!.time);
  if (playbackEventCursor < 0) playbackEventCursor = events.length;
}

function saveHighlight(): void {
  const clip = recorder.makeClip(30);
  if (!clip) {
    hud.toast('NO CLIP YET', false);
    return;
  }
  theatre.setClips(saveClip(clip));
  hud.toast('CLIP SAVED · THEATRE', false);
}

function finalizeRecording(): void {
  const clip = recorder.finish();
  if (clip && clip.duration >= 2 && clip.frameCount > 20) {
    theatre.setClips(saveClip(clip));
  }
  recorder.reset();
}

let menuOrbit = 0;
function updateMenuCamera(dt: number): void {
  menuOrbit += dt * 0.055;
  const radius = 26;
  const x = Math.sin(menuOrbit) * radius;
  const z = Math.cos(menuOrbit) * radius + 6;
  const y = 8.5 + Math.sin(menuOrbit * 0.7) * 1.4;
  camera.position.set(x, y, z);
  camera.lookAt(0, 2.4, 0);
  camera.rotation.z = 0;
  if (Math.abs(camera.fov - settings.fov) > 0.01) {
    camera.fov = settings.fov;
    camera.updateProjectionMatrix();
  }
  window.__fov = camera.fov;
}

/* -------------------------------------------------------------------------- */
/* Main loop                                                                  */
/* -------------------------------------------------------------------------- */

let last = performance.now();
let accumulator = 0;
let fpsFrames = 0;
let fpsTime = 0;
let measuredFps = 60;

const _tmpA = new THREE.Vector3();
const _tmpB = new THREE.Vector3();
const _tmpC = new THREE.Vector3();
const _tmpD = new THREE.Vector3();

let rafQueued = false;

function queueFrame(): void {
  if (rafQueued) return;
  rafQueued = true;
  requestAnimationFrame((now) => {
    rafQueued = false;
    frame(now);
  });
}

function frame(now: number): void {
  queueFrame();
  const rawDt = (now - last) / 1000;
  last = now;
  const dt = Math.min(Math.max(rawDt, 0), TUNING.maxFrameDelta);

  // Contract playtime is tracked per equipped weapon; it is persisted with the
  // normal economy save (kills/session end/unload), not on every frame.
  if (mode === 'playing' && dt > 0) {
    const activeWeapon = weapons.weapon.id;
    save.weaponPlaytime[activeWeapon] = (save.weaponPlaytime[activeWeapon] ?? 0) + dt;
  }
  syncEquippedCosmetics();

  fpsFrames++;
  fpsTime += rawDt;
  if (fpsTime > 0.5) {
    measuredFps = Math.round(fpsFrames / fpsTime);
    fpsFrames = 0;
    fpsTime = 0;
  }

  const snap = input.snapshot();
  window.__frameDt = dt;

  if (mode === 'playing') {
    // The match starts on a cinematic flythrough of the arena.
    if (introT > 0) {
      introT = Math.max(0, introT - dt);
      updateIntroCamera(dt);
      effects.update(dt, camera);
      session.elapsed += dt;
      if (introT <= 0) endIntro();
      renderer.render(scene, camera);
      input.endFrame();
      return;
    }

    // Online freeze: the relay owns the clock; wait for its `live` message.
    if (online.active && online.phase === 'freeze') {
      netOpponent?.update(dt);
      syncNetGhost();
      // Keep the equipped viewmodel in its normal local pose while the round
      // card is up; skipping this leaves the weapon at the camera origin.
      stepSim(dt, { ...snap, ...neutralInput() }, 1, false);
      updatePlayingCamera(dt);
      effects.update(dt, camera);
      sendNetState();
      hud.update(buildHudState(snap));
      hud.setPrompt(input.isLocked ? null : 'CLICK TO AIM');
      hud.setPing(net?.ping ?? null);
      renderer.render(scene, camera);
      input.endFrame();
      return;
    }

    // Pre-round loadout: world frozen, round clock stopped, picker owns input.
    if (duel.active && duel.phase === 'loadout') {
      stepSim(dt, { ...snap, ...neutralInput() }, 1, false);
      updatePlayingCamera(dt);
      effects.update(dt, camera);
      hud.update(buildHudState(snap));
      hud.setPrompt(null);
      renderer.render(scene, camera);
      input.endFrame();
      return;
    }

    // Duel round freeze: the spawn is set, the card is up, no one moves yet.
    if (duel.active && duel.freezeT > 0) {
      duel.freezeT = Math.max(0, duel.freezeT - dt);
      // Same as the online freeze: tick the viewmodel without accepting fire
      // or reload edges while the round card is up.
      stepSim(dt, { ...snap, ...neutralInput() }, 1, false);
      updatePlayingCamera(dt);
      effects.update(dt, camera);
      hud.update(buildHudState(snap));
      hud.setPrompt(input.isLocked ? null : 'CLICK TO AIM');
      if (duel.freezeT <= 0) {
        duel.phase = 'live';
        duel.roundEndsAt = performance.now() + ROUND_SECONDS * 1000;
        hud.showCinematic(false);
        hud.setGameplayVisible(true);
        bots.setNameplatesVisible(true);
        spawnGuard = 1.2;
      }
      renderer.render(scene, camera);
      input.endFrame();
      return;
    }

    // Look first so movement uses the fresh yaw.
    const adsScale = lerp(1, settings.adsSensitivity, weapons.adsAmount);
    player.applyLook(snap.mouseDX, snap.mouseDY, TUNING.sensBase * settings.sensitivity, adsScale, settings.invertY);

    // Emote (B): a first-person weapon flourish plus a callout line.
    if (snap.emotePressed) {
      const lines = ['GG!', 'NICE SHOT!', 'EZ', 'ON TOP!', 'TOO FAST!'];
      const line = lines[Math.floor(Math.random() * lines.length)];
      hud.toast(line, true);
      if (online.active) net?.sendEmote(line);
      viewmodel.melee();
      audio.meleeSwing();
    }

    const oobOutside = oobTracker?.isOutside(player.pos) ?? false;
    const modeMods = {
      moveMult: weapons.weapon.moveMult,
      doubleJump: weapons.weapon.doubleJump,
      airDash: weapons.weapon.airDash === true,
      autoSprint: settings.autoSprint,
      easySlide: settings.easySlide,
      // If the player fell off while the OOB warning runs, keep falling so the
      // 4 s kill lands instead of the generic y-respawn rescuing them.
      noRescue: oobOutside,
    };

    accumulator += dt;
    let steps = 0;
    const stepInput = { ...snap };
    while (accumulator >= TUNING.fixedStep && steps < 8) {
      player.update(TUNING.fixedStep, stepInput, modeMods);
      accumulator -= TUNING.fixedStep;
      steps++;
      stepInput.jumpPressed = false;
      stepInput.crouchPressed = false;
    }
    if (steps === 8) accumulator = 0;

    // Docks terminal: warning and 7 beeps over 4 s, then death.
    if (oobTracker) {
      const ob = oobTracker.update(dt, player.pos);
      if (ob.beep) audio.oobBeep();
      hud.setOobWarning(ob.inside ? ob.left : null);
      if (ob.died && player.alive) die('OUT OF BOUNDS');
    }

    if (online.active) {
      netOpponent?.update(dt);
      syncNetGhost();
    }
    // RIVALS round clock: 1:30, then the side with the higher total HP takes
    // the round; a dead-even trade awards the point randomly.
    if (duel.active && duel.phase === 'live' && duel.roundEndsAt > 0) {
      const left = (duel.roundEndsAt - performance.now()) / 1000;
      hud.setDuelTimer(left);
      if (left <= 0) endDuelByTime();
    }

    // Riot Shield guard: hold aim with the shield out to raise it.
    player.blocking = player.alive && snap.aim && weapons.weapon.id === 'riotShield';
    frameCount += 1;
    if (!scriptedSim) stepSim(dt, snap, adsScale);
    if (online.active) sendNetState();


    updatePlayingCamera(dt);
    effects.update(dt, camera);

    // Session time bookkeeping (playtime is banked on pause / quit).
    session.elapsed += dt;

    const live = weapons.snapshot();
    recorder.sample(dt, player, online.active ? [netGhost] : bots.bots, live.weapon.id);
    recorder.updateStats(
      live.shots > 0 ? live.hits / live.shots : 0,
      live.bestTTK,
      session.streak,
    );
    if (snap.clipPressed) saveHighlight();

    hud.update(buildHudState(snap));
    hud.setPrompt(input.isLocked ? null : 'CLICK TO AIM');
    hud.setPing(online.active ? (net?.ping ?? null) : null);
    if (online.active && online.phase === 'live' && online.roundEndsAt > 0) {
      hud.setDuelTimer((online.roundEndsAt - performance.now()) / 1000);
    }
    if (menus.scoreboardOpen) menus.setScoreboard(buildScoreboard());

    if (player.pos.y < -20 && !oobOutside) {
      // Out of bounds: put the player back on the deck WITHOUT restoring
      // health. The arena shell is tall enough that this should only fire as a
      // safety net, and a safety net must never be a free heal.
      if (online.active) {
        const sp = ONLINE_SPAWNS[online.slot] ?? ONLINE_SPAWNS[0];
        player.place(new THREE.Vector3(sp.x, sp.y, sp.z));
        player.yaw = sp.yaw;
        player.respawnYaw = sp.yaw;
      } else if (duel.active) {
        player.place(new THREE.Vector3(...activeDuel.spawn));
        player.yaw = activeDuel.spawnYaw;
        player.respawnYaw = player.yaw;
      } else {
        player.place(new THREE.Vector3(activeMap.spawn[0], activeMap.spawn[1] + 0.2, activeMap.spawn[2]));
        player.yaw = 0;
        player.respawnYaw = player.yaw;
      }
      input.resetButtons();
    }
  } else if (mode === 'dead') {
    if (online.active) hud.update(buildHudState(snap));
    if (deathCamT > 0) {
      deathCamT = Math.max(0, deathCamT - dt);
      updateDeathCamera(dt);
    }
    effects.update(dt, camera);
    if (deathCamT <= 0 && !deathShown) {
      deathShown = true;
      if (online.active) {
        online.phase = 'roundEnd';
        const you = online.scores[online.slot] ?? 0;
        const them = online.scores[online.slot === 0 ? 1 : 0] ?? 0;
        hud.showCinematic(true, `ROUND ${online.round} LOST`, `${you} — ${them}`, 'ONLINE DUEL');
        hud.setGameplayVisible(false);
        mode = 'roundOver';
        return;
      }
      if (duel.active) {
        duel.phase = 'roundEnd';
        duel.roundTimer = 1.2;
        hud.showCinematic(true, `ROUND ${duel.round} LOST`, `${duel.playerWins} — ${duel.botWins}`, 'DUEL');
        hud.setGameplayVisible(false);
        mode = 'roundOver';
        return;
      }
      hud.show(false);
      hud.showCinematic(false);
      menus.showDeath(`Eliminated by ${deathKillerName}. Respawn and keep the streak alive.`);
    }
  } else if (mode === 'roundOver') {
    if (online.active) {
      // The relay starts the next round; keep the kill/death presentation live.
      netOpponent?.update(dt);
      syncNetGhost();
      effects.update(dt, camera);
    } else {
      duel.roundTimer = Math.max(0, duel.roundTimer - dt);
      if (!duel.playerDied) stepSim(dt, neutralInput(), 1, true, false);
      effects.update(dt, camera);
      if (duel.roundTimer <= 0) beginNextDuelRound();
    }
  } else if (mode === 'theatre') {
    if (playback) {
      const wasPlaying = !playback.paused && !playback.finished;
      playback.update(dt);
      theatre.setProgress(playback.time, playback.duration, playback.paused);
      if (playback.finished) theatre.showEnd(true);
      if (wasPlaying && playbackClip) {
        for (; playbackEventCursor < playbackClip.events.length; playbackEventCursor++) {
          const ev = playbackClip.events[playbackEventCursor];
          if (ev.t > playback.time) break;
          if (ev.kind === 'kill') audio.hitmarkerKill();
          else if (ev.kind === 'death') audio.damageTaken();
        }
      }
    } else {
      updateMenuCamera(dt);
    }
    effects.update(dt, camera);
  } else {
    updateMenuCamera(dt);
    effects.update(dt, camera);
    if (mode === 'menu') viewmodel.group.visible = false;
  }

  renderer.render(scene, camera);
  input.endFrame();
}

function buildHudState(snap: ReturnType<Input['snapshot']>): Parameters<Hud['update']>[0] {
  void snap;
  const wsnap = weapons.snapshot();
  const mastery = save.mastery[wsnap.weapon.id] ?? 0;
  const accuracy = wsnap.shots > 0 ? wsnap.hits / wsnap.shots : 0;
  return {
    health: online.active ? online.hp : player.health,
    maxHealth: TUNING.maxHealth,
    weapon: wsnap.weapon,
    ammo: wsnap.ammo,
    reserve: wsnap.reserve,
    reloading: wsnap.reloading,
    reloadT: wsnap.reloadT,
    slots: wsnap.slots,
    elims: mastery,
    masteryTarget: 10000,
    playtime: save.playtime + session.elapsed,
    playtimeTarget: 172800,
    rank: rankFor(mastery),
    xpMult: 1,
    fps: measuredFps,
    ping: 8,
    region: activeMap.name.toUpperCase(),
    eliminationsSession: session.elims,
    streak: session.streak,
    scoped: wsnap.scoped,
    spread: wsnap.spread,
    hitmarker: wsnap.hitmarker,
    hitmarkerCrit: wsnap.hitmarkerCrit,
    killToast: null,
    damageNumbersEnabled: settings.showDamageNumbers,
    accuracy,
    dps: 0,
    bestTTK: wsnap.bestTTK,
    sessionTime: session.elapsed,
    showFps: settings.showFps,
  };
}

function rankFor(elims: number): string {
  // Tuned to the reference screenshots: 269 and 589 elims read Gold, 2,053 and
  // 6,365 read Diamond, with the 10,000 mastery cap left for Prime.
  if (elims >= 7500) return 'Prime';
  if (elims >= 1500) return 'Diamond';
  if (elims >= 250) return 'Gold';
  if (elims >= 75) return 'Silver';
  return 'Bronze';
}

/* -------------------------------------------------------------------------- */
/* Resize / lifecycle                                                         */
/* -------------------------------------------------------------------------- */

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener('beforeunload', () => {
  save.settings = settings;
  if (recorder.recording) finalizeRecording();
  saveGame(save);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (mode === 'playing') pause();
    saveGame(save);
  }
});

/* -------------------------------------------------------------------------- */
/* Go                                                                         */
/* -------------------------------------------------------------------------- */

queueFrame();
runBootSequence();

/**
 * Cinematic boot screen: generated key art, rotating tips, real asset progress.
 * Once the art and the first frames are in, it fades into the menu.
 */
function runBootSequence(): void {
  if (!loader) return;
  const bar = loader.querySelector('#ldBar') as HTMLElement | null;
  const pct = loader.querySelector('#ldPct') as HTMLElement | null;
  const status = loader.querySelector('#ldStatus') as HTMLElement | null;
  const tip = loader.querySelector('#ldTip') as HTMLElement | null;
  const tips = [
    'Slide-jump: sprint, slide, then jump at the end of the slide — it keeps your momentum.',
    'Scythe tech: press jump again in the air to dash up to the high ground.',
    'Knife tech: attack during a slide to spin into a 150-damage backstab.',
    'Fists grant a double jump. Swap to your rifle and back mid-air for a triple jump.',
    'Your own grenades never hurt you. Ride the blast to reach the catwalk.',
    'The Assault Rifle deals 12 damage up close and 6 at range. Headshots are ×1.25.',
    'Tap crouch again mid-slide to cancel into a hop and keep your speed.',
    'Press V at any time to save the last 30 seconds to the Theatre.',
    'Ads-ing tightens the cone but slows your strafe. Hip-fire up close, ADS at range.',
  ];
  let tipIndex = Math.floor(Math.random() * tips.length);
  if (tip) tip.textContent = tips[tipIndex];
  const tipTimer = window.setInterval(() => {
    tipIndex = (tipIndex + 1) % tips.length;
    if (!tip) return;
    tip.style.opacity = '0';
    window.setTimeout(() => {
      tip.textContent = tips[tipIndex];
      tip.style.opacity = '1';
    }, 220);
  }, 3200);

  const art = ['loading-hero', 'loading-duel', 'loading-arena', 'loading-agent'];
  let assetsReady = false;
  let pending = art.length;
  for (const name of art) {
    const img = new Image();
    const done = (): void => {
      pending -= 1;
      if (pending <= 0) assetsReady = true;
    };
    img.onload = done;
    img.onerror = done;
    img.src = `./art/${name}.jpg`;
  }

  const phases: Array<[number, string]> = [
    [0, 'BUILDING THE ARENA'],
    [0.3, 'STREAMING TEXTURES'],
    [0.56, 'COMPILING SHADERS'],
    [0.8, 'WARMING THE RANGE'],
  ];
  const started = performance.now();
  let progress = 0;
  let lastPhase = -1;
  let finished = false;

  const tick = (): void => {
    if (finished) return;
    const elapsed = performance.now() - started;
    if (elapsed > 6000) assetsReady = true;
    const target = Math.min(1, elapsed / 2400) * (assetsReady ? 1 : 0.9);
    progress = damp(progress, target, 4.5, 1 / 60);

    let phase = 0;
    for (let i = 0; i < phases.length; i++) if (progress >= phases[i][0]) phase = i;
    if (phase !== lastPhase && status) {
      lastPhase = phase;
      status.textContent = phases[phase][1];
    }
    if (bar) bar.style.width = `${Math.round(progress * 100)}%`;
    if (pct) pct.textContent = `${Math.round(progress * 100)}%`;

    if ((progress >= 0.994 && elapsed > 2200) || elapsed > 7000) {
      finished = true;
      window.clearInterval(tipTimer);
      if (bar) bar.style.width = '100%';
      if (pct) pct.textContent = '100%';
      if (status) status.textContent = 'READY';
      window.setTimeout(() => {
        loader?.classList.add('done');
        window.setTimeout(() => loader?.remove(), 750);
      }, 360);
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/* Test / debug surface (used by the automated smoke checks). */
declare global {
  interface Window {
    __rivals?: {
      player: Player;
      weapons: WeaponSystem;
      bots: ReturnType<typeof createBots>;
      world: CollisionWorld;
      scene: THREE.Scene;
      camera: THREE.PerspectiveCamera;
      settings: GameSettings;
      save: SaveData;
      input: Input;
      renderer: THREE.WebGLRenderer;
      session: typeof session;
      duel: typeof duel;
      online: typeof online;
      start: () => void;
      startDuel: () => void;
      mode: () => string;
      teleport: (x: number, y: number, z: number) => void;
      damagePlayer: (n: number) => void;
      benchFrame: (n?: number) => { frames: number; ms: number; fps: number };
      tick: (n?: number, dt?: number) => number;
      releaseSim: () => void;
      frames: () => number;
      scripted: () => boolean;
    };
  }
}

if (import.meta.env.DEV) {
  window.__rivals = {
  player,
  weapons,
  bots,
  get world() {
    return activeWorld;
  },
  scene,
  camera,
  renderer,
  input,
  settings,
  save,
  session,
  duel,
  online,
  start: () => startSession(true),
  tick: (n = 1, dt = 1 / 60) => {
    // Works on a fresh page: seed a neutral input when no frame has run yet.
    const input = lastSimInput ?? neutralInput();
    // The scripted run takes ownership of the simulation so the render loop
    // cannot add extra steps and inflate damage or timers.
    scriptedSim = true;
    let stepped = 0;
    for (let i = 0; i < n; i++) {
      stepSim(dt, input);
      stepped += 1;
    }
    return stepped;
  },
  releaseSim: () => {
    scriptedSim = false;
    lastSimInput = null;
  },
  frames: () => frameCount,
  scripted: () => scriptedSim,
  startDuel: () => startDuel(),
  mode: () => mode,
  teleport: (x, y, z) => player.setPosition(x, y, z),
  damagePlayer: (n) => {
    player.takeDamage(n);
    if (!player.alive) die();
  },
  benchFrame: (n = 120) => {
    // Measure active gameplay, not the cinematic intro branch: force the live
    // duel state and feed a monotonic 60 Hz clock so updates and rendering both
    // run for every sampled frame.
    const prevMode = mode;
    const prevIntro = introT;
    const prevPhase = duel.phase;
    mode = 'playing';
    introT = 0;
    deathCamT = 0;
    if (duel.active) duel.phase = 'live';
    const start = performance.now();
    for (let i = 0; i < n; i++) frame(start + (i * 1000) / 60);
    const ms = (performance.now() - start) / n;
    last = performance.now();
    mode = prevMode;
    introT = prevIntro;
    duel.phase = prevPhase;
    return { frames: n, ms: +ms.toFixed(3), fps: +(1000 / ms).toFixed(1) };
  },
  };
}

void DEFAULT_SETTINGS;
void WEAPONS;
void save.bestTTK;
