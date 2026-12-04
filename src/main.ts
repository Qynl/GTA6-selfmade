import * as THREE from 'three';
import './ui/style.css';
import { TUNING } from './core/config';
import { clamp, damp, lerp } from './core/math';
import type { GameSettings, WeaponId, WeaponSlot } from './core/types';
import { Input } from './core/input';
import { loadSave, saveGame, saveSoon, DEFAULT_SETTINGS, type SaveData } from './core/settings';
import { buildArena } from './world/map';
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

/* -------------------------------------------------------------------------- */
/* Boot                                                                       */
/* -------------------------------------------------------------------------- */

const app = document.getElementById('app');
if (!app) throw new Error('Missing #app');
const loader = document.getElementById('loader');

const save: SaveData = loadSave();
const settings: GameSettings = save.settings;

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.domElement.setAttribute('tabindex', '0');
renderer.domElement.setAttribute('aria-label', 'RIVALS training range');
app.insertBefore(renderer.domElement, app.firstChild);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(settings.fov, window.innerWidth / window.innerHeight, 0.02, 1400);
camera.rotation.order = 'YXZ';
scene.add(camera);

const map = buildArena(scene);
const world = new CollisionWorld(map.boxes);

const player = new Player(world, new THREE.Vector3(map.spawn[0], map.spawn[1], map.spawn[2]));
player.yaw = 0;

const viewmodel = createViewmodel();
camera.add(viewmodel.group);
viewmodel.group.visible = false;

const effects = createEffects(scene);
const audio = createAudio();

const bots = createBots(scene, map.botSpawns, { count: settings.botCount, difficulty: settings.botDifficulty });
bots.setEnabled(settings.botsEnabled);
const _probeOrigin = new THREE.Vector3();
const _down = new THREE.Vector3(0, -1, 0);
bots.setGroundSampler((x, z, fromY) => {
  _probeOrigin.set(x, fromY + 2.5, z);
  const hit = world.raycast(_probeOrigin, _down, 14);
  return hit ? hit.point.y : null;
});
bots.setWorldRaycast((origin, dir, maxDist) => {
  const hit = world.raycast(origin, dir, maxDist);
  return hit ? hit.dist : null;
});


const weapons = new WeaponSystem(
  { camera, player, bots, effects, audio, viewmodel, world, scene },
  settings.loadout,
);

const hud = new Hud(app);
hud.show(false);
hud.setMeta('United Kingdom', save.elims);

let mode: 'menu' | 'playing' | 'paused' | 'dead' = 'menu';
let spawnGuard = 0;
let renderScale = 1;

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

const menus = new Menus(app, settings, save, {
  onPlay: () => startSession(true),
  onResume: () => resume(),
  onRestart: () => startSession(false),
  onQuit: () => quitToMenu(),
  onRespawn: () => respawn(),
  onSettings: (patch) => applySettings(patch),
  onLoadout: (slot, id) => setLoadout(slot, id),
});

menus.show('main');

// Saved toggles must affect the live scene before the first settings change.
effects.setBloodEnabled(settings.showBlood);
effects.setNumbersEnabled(settings.showDamageNumbers);
viewmodel.setSwayScale(settings.viewmodelSway ? 1 : 0);

document.querySelector('#gearBtn')?.addEventListener('click', () => {
  if (mode === 'playing') pause();
  // Closing settings has to land back on the pause screen, not a hidden menu
  // while the game is still paused.
  menus.show('settings', mode === 'paused' ? 'pause' : 'main');
});

function applySettings(patch: Partial<GameSettings>): void {
  Object.assign(settings, patch);
  save.settings = settings;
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
  });
  bots.setEnabled(settings.botsEnabled);
  bots.setDifficulty(settings.botDifficulty);
  if (patch.botCount !== undefined) bots.setCount(patch.botCount);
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
  renderer.shadowMap.enabled = settings.quality !== 'low';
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
});

/* -------------------------------------------------------------------------- */
/* Input                                                                      */
/* -------------------------------------------------------------------------- */

const input = new Input(renderer.domElement);
input.onLockChange = (locked) => {
  if (!locked && mode === 'playing') pause();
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
  onLand: (impact) => audio.land(impact),
  onSlide: () => audio.slide(),
  onFootstep: (speed) => audio.footstep(speed),
};

let shake = 0;
weapons.onShake = (amount) => {
  if (settings.cameraShake) shake = Math.min(1.4, shake + amount);
};
weapons.onKill = (bot, head, weapon) => {
  session.elims += 1;
  session.streak += 1;
  session.bestStreak = Math.max(session.bestStreak, session.streak);
  save.elims += 1;
  save.kills += 1;
  // Credit the weapon that actually landed the kill (grenades and melee can
  // resolve after a swap, so never read the currently equipped slot here).
  const wid = weapon.id;
  save.mastery[wid] = (save.mastery[wid] ?? 0) + 1;
  save.bestStreak = Math.max(save.bestStreak, session.bestStreak);
  scoreForBot(bot.id).deaths += 1;
  hud.toast(head ? 'HEADSHOT ELIMINATED' : `ELIMINATED ${bot.name}`, head);
  hud.killfeed(`<b>You</b> · ${weapon.name} → <b>${escapeHtml(bot.name)}</b>${head ? ' ✦' : ''}`, head);
  session.bestTTK = weapons.snapshot().bestTTK;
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
  player.takeDamage(damage);
  hud.damageFlash(0.35 + damage / 100);
  if (settings.damageFlash) hud.hitFlash();
  audio.damageTaken();
  if (!player.alive) {
    // Credit the closest bot to the shot.
    let closest: { id: number; dist: number } | null = null;
    for (const bot of bots.bots) {
      const d = bot.pos.distanceTo(from);
      if (!closest || d < closest.dist) closest = { id: bot.id, dist: d };
    }
    if (closest) scoreForBot(closest.id).kills += 1;
    die();
  }
};

/* -------------------------------------------------------------------------- */
/* Session lifecycle                                                          */
/* -------------------------------------------------------------------------- */

function startSession(fresh: boolean): void {
  audio.unlock();
  audio.ambient(true);
  applyAudioVolumes();
  mode = 'playing';
  session.startTime = performance.now();
  session.elapsed = 0;
  session.bestTTK = 0;
  spawnGuard = 1.6;
  input.resetButtons();
  if (fresh) {
    session.elims = 0;
    session.deaths = 0;
    session.streak = 0;
  }
  player.respawn(new THREE.Vector3(map.spawn[0], map.spawn[1] + 0.2, map.spawn[2]));
  player.yaw = 0;
  weapons.respawnReset();
  weapons.resetStats();
  bots.reset();
  botScores.clear();
  hud.show(true);
  menus.hide();
  menus.toggleScoreboard([], false);
  viewmodel.group.visible = true;
  input.requestLock();
}

function resume(): void {
  if (mode !== 'paused') return;
  mode = 'playing';
  menus.hide();
  input.resetButtons();
  input.requestLock();
}

function pause(): void {
  if (mode !== 'playing') return;
  mode = 'paused';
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
  if (mode === 'playing') {
    save.playtime += session.elapsed;
    session.elapsed = 0;
  }
  mode = 'menu';
  input.exitLock();
  menus.hide();
  menus.show('main');
  hud.show(false);
  viewmodel.group.visible = false;
  audio.ambient(false);
  saveGame(save);
}

function die(): void {
  if (mode === 'dead') return;
  mode = 'dead';
  session.deaths += 1;
  session.streak = 0;
  save.deaths += 1;
  save.bestStreak = Math.max(save.bestStreak, session.bestStreak);
  audio.damageTaken();
  menus.showDeath('A bot got you. Respawn and keep the streak alive.');
  input.exitLock();
  hud.show(false);
  saveSoon(() => save);
}

function respawn(): void {
  player.respawn(new THREE.Vector3(map.spawn[0], map.spawn[1] + 0.2, map.spawn[2]));
  player.yaw = 0;
  weapons.respawnReset();
  bots.reset();
  spawnGuard = 1.6;
  input.resetButtons();
  mode = 'playing';
  menus.hide();
  hud.show(true);
  viewmodel.group.visible = true;
  input.requestLock();
}

/* -------------------------------------------------------------------------- */
/* Keyboard shortcuts outside the lock                                        */
/* -------------------------------------------------------------------------- */

window.addEventListener('keydown', (e) => {
  if (e.code === 'Tab') {
    e.preventDefault();
    if (e.repeat) return;
    if (mode === 'playing' || mode === 'paused') {
      menus.toggleScoreboard(buildScoreboard());
    }
    return;
  }
  if (e.code === 'Escape') {
    if (menus.screen === 'settings' || menus.screen === 'loadout') {
      menus.back();
      e.preventDefault();
    } else if (menus.screen === 'pause') {
      resume();
      e.preventDefault();
    }
  }
  if (e.code === 'Enter' && mode === 'dead') respawn();
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Tab' && menus.scoreboardOpen) {
    menus.toggleScoreboard(buildScoreboard(), false);
  }
});

function buildScoreboard(): ScoreRow[] {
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

function updatePlayingCamera(dt: number): void {
  const ads = weapons.adsAmount;
  const targetFov = lerp(settings.fov, weapons.weapon.adsFov, ads);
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

  camera.rotation.y = player.yaw + player.recoilYaw + shakeX;
  camera.rotation.x = clamp(player.pitch + player.recoilPitch + shakeY, -TUNING.pitchLimit, TUNING.pitchLimit);
  const strafe = input.snapshot().right;
  const targetRoll =
    -strafe * 0.008 -
    (player.sliding ? 0.045 : 0) -
    (player.sprinting ? 0.008 : 0) +
    shakeZ;
  cameraRoll = damp(cameraRoll, targetRoll, 9, dt);
  camera.rotation.z = cameraRoll;
}

let perfAccum = 0;
let adaptiveShadowsOff = false;

function basePixelRatio(): number {
  const cap = settings.quality === 'low' ? 1 : settings.quality === 'medium' ? 1.3 : 2;
  return Math.min(window.devicePixelRatio || 1, cap);
}

function applyRendererSize(): void {
  renderer.setPixelRatio(basePixelRatio() * renderScale);
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function updateAdaptiveResolution(dt: number): void {
  perfAccum += dt;
  if (perfAccum < 2.5) return;
  perfAccum = 0;
  if (measuredFps < 46 && renderScale > 0.66) {
    renderScale = Math.max(0.66, renderScale - 0.17);
    applyRendererSize();
  } else if (measuredFps < 32 && !adaptiveShadowsOff) {
    adaptiveShadowsOff = true;
    renderer.shadowMap.enabled = false;
  } else if (measuredFps > 58 && renderScale < 1) {
    renderScale = Math.min(1, renderScale + 0.11);
    applyRendererSize();
  }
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

function frame(now: number): void {
  requestAnimationFrame(frame);
  const rawDt = (now - last) / 1000;
  last = now;
  const dt = Math.min(Math.max(rawDt, 0), TUNING.maxFrameDelta);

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
    // Look first so movement uses the fresh yaw.
    const adsScale = lerp(1, settings.adsSensitivity, weapons.adsAmount);
    player.applyLook(snap.mouseDX, snap.mouseDY, TUNING.sensBase * settings.sensitivity, adsScale, settings.invertY);

    // Emote (B): a first-person weapon flourish plus a callout line.
    if (snap.emotePressed) {
      const lines = ['GG!', 'NICE SHOT!', 'EZ', 'ON TOP!', 'TOO FAST!'];
      hud.toast(lines[Math.floor(Math.random() * lines.length)], true);
      viewmodel.melee();
      audio.meleeSwing();
    }

    const modeMods = {
      moveMult: weapons.weapon.moveMult,
      doubleJump: weapons.weapon.doubleJump,
      autoSprint: settings.autoSprint,
      easySlide: settings.easySlide,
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

    weapons.update(dt, snap, adsScale);
    // Lower the aim point while crouched/sliding so duels reward hitbox use.
    const aimY = player.sliding ? 0.55 : player.crouching ? 0.75 : 1.15;
    bots.update(dt, player.pos, player.alive, aimY);
    spawnGuard = Math.max(0, spawnGuard - dt);

    updatePlayingCamera(dt);
    effects.update(dt, camera);
    updateAdaptiveResolution(dt);

    // Session time bookkeeping (playtime is banked on pause / quit).
    session.elapsed += dt;

    hud.update(buildHudState(snap));
    if (menus.scoreboardOpen) menus.setScoreboard(buildScoreboard());

    if (player.pos.y < -20) respawn();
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
    health: player.health,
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
    region: 'United Kingdom',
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

requestAnimationFrame(frame);

// Hand the first painted frame a beat to compile shaders, then reveal the menu.
window.setTimeout(() => {
  loader?.classList.add('done');
  window.setTimeout(() => loader?.remove(), 600);
}, 320);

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
      start: () => void;
      mode: () => string;
      teleport: (x: number, y: number, z: number) => void;
      damagePlayer: (n: number) => void;
    };
  }
}

window.__rivals = {
  player,
  weapons,
  bots,
  world,
  scene,
  camera,
  renderer,
  input,
  settings,
  save,
  session,
          start: () => startSession(true),
  mode: () => mode,
  teleport: (x, y, z) => player.setPosition(x, y, z),
  damagePlayer: (n) => {
    player.takeDamage(n);
    if (!player.alive) die();
  },
};

void DEFAULT_SETTINGS;
void WEAPONS;
void save.bestTTK;
