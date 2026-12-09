import * as THREE from 'three';
import { clamp, damp, smoothstep } from '../core/math';
import type { CollisionWorld } from '../world/collision';
import {
  MAX_BOT_SLOTS,
  decodeReplay,
  type DecodedReplay,
  type ReplayBotInfo,
  type ReplayClip,
} from './recorder';

/**
 * 3D replay player used by the in-game theatre. It rebuilds every duelist as a
 * low-poly ghost, interpolates the recorded 12 Hz stream and directs a shot
 * list (orbit, chase, wide, over-shoulder, low tracking, kill push-in) so a
 * saved match plays back like a produced clip instead of a raw demo.
 */

type ShotKind = 'chase' | 'wide' | 'low' | 'orbit' | 'kill';

/**
 * The replay lens never rises above this. Every map has an invisible roof at
 * about 9 m; the old director's 10-12 m "wide" shot sat above it and looked
 * down through the ceiling, which is what made the theatre look broken.
 */
const MAX_CAM_Y = 7.4;

/** Seconds each directed setup holds before the next cut. */
const SHOT_SECONDS: Record<ShotKind, number> = {
  chase: 4.2,
  wide: 4.8,
  low: 3.2,
  orbit: 4.6,
  kill: 2.6,
};

interface TourShot {
  dur: number;
  from: [number, number, number];
  to: [number, number, number];
  lookFrom: [number, number, number];
  lookTo: [number, number, number];
  fov: number;
  caption: string;
}

export interface CameraTour {
  id: string;
  title: string;
  subtitle: string;
  art: string;
  map: string;
  duration: number;
  shots: TourShot[];
}

export const CAMERA_TOURS: CameraTour[] = [
  {
    id: 'tour-arena',
    title: 'Arena Flyover',
    subtitle: 'A slow pass over the floating white-grid Arena',
    art: 'loading-duel',
    map: 'Arena',
    duration: 13.5,
    shots: [
      {
        dur: 5,
        from: [13.5, 7.0, 16.5],
        to: [12.5, 6.4, 13.0],
        lookFrom: [0, 1.2, 0],
        lookTo: [-2, 1.0, -4],
        fov: 66,
        caption: 'ARENA · SOUTH-EAST CORNER',
      },
      {
        dur: 4.5,
        from: [13.5, 6.4, 8],
        to: [13.5, 5.8, -8],
        lookFrom: [0, 1.2, 0],
        lookTo: [0, 1.2, -8],
        fov: 62,
        caption: 'EAST FLANK · CORNER PADS',
      },
      {
        dur: 4,
        from: [-13.5, 6.4, -8],
        to: [-13.5, 5.8, 8],
        lookFrom: [0, 1.2, 0],
        lookTo: [0, 1.2, 8],
        fov: 62,
        caption: 'WEST FLANK · SPAWN LANE',
      },
    ],
  },
  {
    id: 'tour-slide',
    title: 'Slide Line',
    subtitle: 'Low and fast down the west corridor',
    art: 'loading-duel',
    map: 'Training Range',
    duration: 10,
    shots: [
      {
        dur: 5,
        from: [-21, 1.5, 15],
        to: [-21, 1.1, -4],
        lookFrom: [-21, 1.2, 10],
        lookTo: [-21, 1.1, -14],
        fov: 72,
        caption: 'WEST CORRIDOR · SLIDE CHAIN',
      },
      {
        dur: 5,
        from: [-15, 5.5, 9],
        to: [-25, 4.4, 13],
        lookFrom: [-27, 3.4, 16],
        lookTo: [-27, 3.2, 16],
        fov: 52,
        caption: 'HIGH PERCH · RAMP SUPER-JUMP',
      },
    ],
  },
  {
    id: 'tour-duel',
    title: 'Duel Distance',
    subtitle: 'The range from a competitor’s eye line',
    art: 'loading-hero',
    map: 'Training Range',
    duration: 11,
    shots: [
      {
        dur: 5.5,
        from: [0, 1.72, 21],
        to: [0, 1.72, 12],
        lookFrom: [0, 1.7, 4],
        lookTo: [0, 1.55, -6],
        fov: 100,
        caption: 'SPAWN · EYE LINE',
      },
      {
        dur: 5.5,
        from: [13.5, 2.4, 2],
        to: [13.5, 1.9, -6],
        lookFrom: [20, 3.6, -12],
        lookTo: [23, 6.4, -16],
        fov: 84,
        caption: 'WINDOW WALL · CATWALK PEEK',
      },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* Ghost actors                                                               */
/* -------------------------------------------------------------------------- */

interface Ghost {
  group: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  torso: THREE.Mesh;
  head: THREE.Mesh;
  mats: THREE.MeshStandardMaterial[];
  extras: THREE.Material[];
  speed: number;
  /** Playback time this ghost died at, or -1 while alive. */
  deadSince: number;
  baseY: number;
}

function box(
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  return mesh;
}

function buildGhost(color: number, accent: number, isPlayer: boolean): Ghost {
  const group = new THREE.Group();
  const mats: THREE.MeshStandardMaterial[] = [];
  const extras: THREE.Material[] = [];
  const mat = (c: number, rough = 0.62): THREE.MeshStandardMaterial => {
    const m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0.08, flatShading: true });
    mats.push(m);
    return m;
  };

  // The Arena floor and the Training Range are both near-white. The old pale
  // ghosts vanished into them, which read as "the theatre is empty". Every
  // duelist is now a dark silhouette with a bright team accent, a floor ring
  // and a contact shadow, so they stay readable from every camera.
  const suit = isPlayer ? 0x1c2433 : new THREE.Color(color).multiplyScalar(0.6).getHex();
  const bodyMat = mat(suit, 0.58);
  const limbMat = mat(suit, 0.68);
  const accentMat = new THREE.MeshStandardMaterial({
    color: accent,
    emissive: accent,
    emissiveIntensity: 0.4,
    roughness: 0.34,
    metalness: 0.12,
    flatShading: true,
  });
  mats.push(accentMat);
  const skinMat = mat(isPlayer ? 0xe2c1a2 : 0xd4af8e, 0.8);
  const gunMat = mat(0x46505f, 0.42);
  const visorMat = mat(0x0a0d13, 0.3);

  const torso = box(0.52, 0.56, 0.3, bodyMat, 0, 1.06, 0);
  group.add(torso);
  // Chest band, back plate and shoulder pads give the blocky silhouette a
  // recognisable read at 12-20 m instead of a white smear.
  group.add(box(0.54, 0.08, 0.315, accentMat, 0, 1.24, 0));
  group.add(box(0.42, 0.36, 0.08, accentMat, 0, 1.1, 0.2));
  group.add(box(0.18, 0.1, 0.16, accentMat, -0.32, 1.37, 0));
  group.add(box(0.18, 0.1, 0.16, accentMat, 0.32, 1.37, 0));

  const head = box(0.34, 0.32, 0.32, skinMat, 0, 1.55, 0);
  group.add(head);
  group.add(box(0.3, 0.09, 0.02, visorMat, 0, 1.58, -0.165));

  const legL = new THREE.Group();
  legL.position.set(-0.13, 0.78, 0);
  legL.add(box(0.18, 0.76, 0.2, limbMat, 0, -0.38, 0));
  legL.add(box(0.2, 0.12, 0.28, visorMat, 0, -0.72, -0.04));
  const legR = new THREE.Group();
  legR.position.set(0.13, 0.78, 0);
  legR.add(box(0.18, 0.76, 0.2, limbMat, 0, -0.38, 0));
  legR.add(box(0.2, 0.12, 0.28, visorMat, 0, -0.72, -0.04));
  group.add(legL, legR);

  const armL = new THREE.Group();
  armL.position.set(-0.33, 1.27, 0);
  armL.add(box(0.14, 0.5, 0.16, limbMat, 0, -0.22, 0));
  const armR = new THREE.Group();
  armR.position.set(0.33, 1.27, 0);
  armR.add(box(0.14, 0.5, 0.16, limbMat, 0, -0.22, 0));
  // Hands forward on the weapon. The rig faces -Z, so a POSITIVE X rotation
  // swings the upper arm forward; the old negative values put both arms behind
  // the body, which read as a T-pose in every replay.
  armL.rotation.set(1.12, 0.22, 0.12);
  armR.rotation.set(1.24, -0.24, -0.12);
  group.add(armL, armR);

  // Blocky rifle held across the chest, dark against the accent body.
  const gun = new THREE.Group();
  gun.position.set(0.12, 1.2, -0.32);
  gun.add(box(0.12, 0.15, 0.66, gunMat, 0, 0, -0.12));
  gun.add(box(0.07, 0.07, 0.42, gunMat, 0, 0.01, -0.56));
  gun.add(box(0.16, 0.22, 0.1, gunMat, 0, -0.12, -0.05));
  gun.add(box(0.09, 0.1, 0.18, accentMat, 0, 0.09, -0.02));
  // A pale muzzle tip reads against the dark suit in a chase shot.
  gun.add(box(0.05, 0.05, 0.05, skinMat, 0, 0.01, -0.78));
  group.add(gun);

  // Team ring + contact shadow: the two cheapest readability wins in a white
  // arena, and they make the replay look directed rather than floating.
  const ringMat = new THREE.MeshBasicMaterial({
    color: accent,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.47, 28), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.035;
  group.add(ring);
  extras.push(ringMat);

  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x05070c,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.46, 24), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);
  extras.push(shadowMat);

  return { group, legL, legR, armL, armR, torso, head, mats, extras, speed: 0, deadSince: -1, baseY: 0 };
}

function disposeGhost(g: Ghost): void {
  g.group.traverse((o) => {
    if (o instanceof THREE.Mesh) o.geometry.dispose();
  });
  for (const m of g.mats) m.dispose();
  for (const m of g.extras) m.dispose();
  g.group.removeFromParent();
}

/* -------------------------------------------------------------------------- */
/* Playback                                                                   */
/* -------------------------------------------------------------------------- */

export class ReplayPlayback {
  readonly group = new THREE.Group();
  time = 0;
  paused = false;
  speed = 1;
  finished = false;
  mode!: 'clip' | 'tour';
  title!: string;
  subtitle!: string;
  duration!: number;
  clip!: ReplayClip | null;
  tour!: CameraTour | null;

  onCaption: ((caption: string, sub: string) => void) | null = null;
  onFinished: (() => void) | null = null;

  private camera: THREE.PerspectiveCamera;
  private scene: THREE.Scene;
  private world: CollisionWorld | null;
  private decoded: DecodedReplay | null = null;
  private ghosts: Ghost[] = [];
  private playerGhost: Ghost | null = null;
  private camShot: ShotKind | null = null;
  private caption = '';
  private camPos = new THREE.Vector3(0, 8, 20);
  private camLook = new THREE.Vector3(0, 1.5, 0);
  private roll = 0;
  private fov = 60;
  private frameIndex = 0;
  private tempPos = new THREE.Vector3();
  private tempLook = new THREE.Vector3();
  /** The scene's own fog, restored when the theatre closes. */
  private prevFog: THREE.Fog | THREE.FogExp2 | null = null;

  constructor(scene: THREE.Scene, camera: THREE.PerspectiveCamera, world: CollisionWorld | null = null) {
    this.scene = scene;
    this.camera = camera;
    this.world = world;
    this.prevFog = scene.fog ?? null;
    scene.add(this.group);
  }

  playClip(clip: ReplayClip): void {
    this.mode = 'clip';
    this.clip = clip;
    this.tour = null;
    this.title = clip.title;
    this.subtitle = `${clip.map} · ${clip.kills} KILL${clip.kills === 1 ? '' : 'S'} · ${clip.deaths} DEATH${clip.deaths === 1 ? '' : 'S'}`;
    this.duration = Math.max(1, clip.duration);
    this.decoded = decodeReplay(clip);
    this.buildGhosts(clip.bots);
    // Clips saved before the recorder learned to trim still carry their idle
    // lead-in. Skip the standing-around opening on playback too.
    this.time = this.clipStartAt();
    this.finished = false;
    this.paused = false;
    this.speed = 1;
    this.camShot = null;
    this.autoShot = null;
    this.autoShotStep = -1;
    this.frameIndex = 0;
    this.caption = clip.title;
    // Cinematic depth: distant walls fall away instead of competing with the
    // fighters. Restored to the game's own fog when the theatre closes.
    this.scene.fog = new THREE.Fog(0x0d1622, 34, 96);
    this.apply(0);
  }

  /**
   * First moment a clip has any movement. Old recordings opened on up to a
   * minute of nobody moving, which is what made the theatre look broken.
   */
  private clipStartAt(): number {
    const d = this.decoded;
    if (!d || d.frameCount < 4) return 0;
    let moving = -1;
    for (let f = 1; f < d.frameCount && moving < 0; f++) {
      const p = f * 6;
      const q = (f - 1) * 6;
      const pdx = d.player[p] - d.player[q];
      const pdz = d.player[p + 2] - d.player[q + 2];
      if (pdx * pdx + pdz * pdz > 0.0025) moving = f;
      for (let s = 0; s < 6 && moving < 0; s++) {
        const b = (f * 6 + s) * 5;
        const a = ((f - 1) * 6 + s) * 5;
        if (d.bots[b] < 0.5 || d.bots[a] < 0.5) continue;
        const dx = d.bots[b + 1] - d.bots[a + 1];
        const dz = d.bots[b + 3] - d.bots[a + 3];
        if (dx * dx + dz * dz > 0.0025) moving = f;
      }
    }
    if (moving < 3) return 0;
    return Math.max(0, d.times[Math.min(moving + 2, d.frameCount - 1)] - 0.5);
  }

  playTour(tour: CameraTour): void {
    this.mode = 'tour';
    this.clip = null;
    this.tour = tour;
    this.title = tour.title;
    this.subtitle = tour.subtitle;
    this.duration = tour.duration;
    this.decoded = null;
    this.time = 0;
    this.finished = false;
    this.paused = false;
    this.speed = 1;
    this.camShot = null;
    this.caption = '';
    this.scene.fog = new THREE.Fog(0x0d1622, 34, 96);
    this.computeTourCamera();
  }

  private buildGhosts(bots: ReplayBotInfo[]): void {
    this.clearGhosts();
    this.playerGhost = buildGhost(0xf0f1f4, 0xffc531, true);
    this.group.add(this.playerGhost.group);
    this.ghosts.push(this.playerGhost);
    for (let i = 0; i < MAX_BOT_SLOTS; i++) {
      const info = bots[i] ?? { name: `BOT ${i + 1}`, color: 0x9b5cff };
      const g = buildGhost(info.color, 0xffffff, false);
      g.group.visible = false;
      this.group.add(g.group);
      this.ghosts.push(g);
    }
  }

  private clearGhosts(): void {
    for (const g of this.ghosts) disposeGhost(g);
    this.ghosts = [];
    this.playerGhost = null;
  }

  togglePause(): void {
    if (this.finished) return;
    this.paused = !this.paused;
  }

  seek(t: number): void {
    this.time = clamp(t, 0, this.duration);
    this.finished = false;
    this.frameIndex = 0;
    this.camShot = null;
    this.autoShot = null;
    this.apply(0);
  }

  cycleSpeed(): void {
    this.speed = this.speed === 1 ? 0.5 : this.speed === 0.5 ? 1.5 : 1;
  }

  /** Camera mode cycle: automatic director → wide → chase → orbit. */
  private cameraStyle = 0;

  cycleCamera(): string {
    this.cameraStyle = (this.cameraStyle + 1) % 4;
    this.camShot = null;
    this.autoShot = null;
    this.autoShotStep = -1;
    return ['DIRECTOR', 'WIDE', 'CHASE', 'ORBIT'][this.cameraStyle];
  }

  update(dt: number): void {
    if (this.finished) {
      this.apply(0);
      return;
    }
    if (!this.paused) {
      this.time = Math.min(this.duration, this.time + dt * this.speed);
      if (this.time >= this.duration - 0.0001) {
        this.finished = true;
        this.onFinished?.();
      }
    }
    this.apply(dt);
  }

  private apply(dt: number): void {
    if (this.mode === 'tour') {
      this.computeTourCamera();
    } else {
      this.interpolateActors();
      this.computeShotCamera(dt);
    }
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
    this.camera.rotation.z += this.roll;
    if (Math.abs(this.camera.fov - this.fov) > 0.01) {
      this.camera.fov = damp(this.camera.fov, this.fov, 6, Math.max(dt, 0.016));
      this.camera.updateProjectionMatrix();
    }
    window.__fov = this.camera.fov;
  }

  /* ------------------------------- actors -------------------------------- */

  private interpolateActors(): void {
    const d = this.decoded;
    if (!d || !this.playerGhost) return;
    const t = this.time;
    const len = d.times.length;
    let i = Math.min(this.frameIndex, len - 2);
    if (i < 0) i = 0;
    while (i < len - 2 && d.times[i + 1] < t) i++;
    while (i > 0 && d.times[i] > t) i--;
    this.frameIndex = i;
    const t0 = d.times[i];
    const t1 = d.times[Math.min(i + 1, len - 1)];
    const a = t1 > t0 ? clamp((t - t0) / (t1 - t0), 0, 1) : 0;

    const p = i * 6;
    const p2 = Math.min(i + 1, len - 1) * 6;
    const x = d.player[p] + (d.player[p2] - d.player[p]) * a;
    const y = d.player[p + 1] + (d.player[p2 + 1] - d.player[p + 1]) * a;
    const z = d.player[p + 2] + (d.player[p2 + 2] - d.player[p + 2]) * a;
    const yaw = angleLerp(d.player[p + 3], d.player[p2 + 3], a);
    const alive = d.player[p + 5] > 0.5;

    const dtFrame = Math.max(0.0001, t1 - t0);
    const pspd = Math.hypot(d.player[p2] - x, d.player[p2 + 2] - z) / dtFrame;
    const pg = this.playerGhost;
    if (alive) {
      pg.deadSince = -1;
      pg.group.visible = true;
      animateGhost(pg, x, y, z, yaw, t, pspd);
    } else {
      showReplayDeath(pg, x, y, z, yaw, t, 0);
    }

    for (let s = 0; s < MAX_BOT_SLOTS; s++) {
      const ghost = this.ghosts[s + 1];
      if (!ghost) continue;
      const o = i * MAX_BOT_SLOTS * 5 + s * 5;
      const o2 = Math.min(i + 1, len - 1) * MAX_BOT_SLOTS * 5 + s * 5;
      const aliveBot = d.bots[o] > 0.5;
      const bx = d.bots[o + 1] + (d.bots[o2 + 1] - d.bots[o + 1]) * a;
      const by = d.bots[o + 2] + (d.bots[o2 + 2] - d.bots[o + 2]) * a;
      const bz = d.bots[o + 3] + (d.bots[o2 + 3] - d.bots[o + 3]) * a;
      const byaw = angleLerp(d.bots[o + 4], d.bots[o2 + 4], a) + Math.PI;
      if (!aliveBot) {
        showReplayDeath(ghost, bx, by, bz, byaw, t, s);
        continue;
      }
      ghost.deadSince = -1;
      ghost.group.visible = true;
      const bspd = Math.hypot(d.bots[o2 + 1] - bx, d.bots[o2 + 3] - bz) / dtFrame;
      // Bots are authored facing +Z; the ghost rig faces -Z like the viewmodel.
      animateGhost(ghost, bx, by, bz, byaw, t, bspd);
    }
  }

  private playerAt(): { x: number; y: number; z: number; yaw: number } {
    const d = this.decoded;
    if (!d) return { x: 0, y: 0, z: 0, yaw: 0 };
    const i = Math.min(this.frameIndex, d.times.length - 1);
    const p = i * 6;
    return { x: d.player[p], y: d.player[p + 1], z: d.player[p + 2], yaw: d.player[p + 3] };
  }

  private botAt(slot: number): { x: number; y: number; z: number } | null {
    const d = this.decoded;
    if (!d) return null;
    const i = Math.min(this.frameIndex, d.times.length - 1);
    const o = i * MAX_BOT_SLOTS * 5 + slot * 5;
    if (d.bots[o] < 0.5) return null;
    return { x: d.bots[o + 1], y: d.bots[o + 2], z: d.bots[o + 3] };
  }

  private nearestBot(): { x: number; y: number; z: number } | null {
    const p = this.playerAt();
    let best: { x: number; y: number; z: number } | null = null;
    let bestD = Infinity;
    for (let s = 0; s < MAX_BOT_SLOTS; s++) {
      const b = this.botAt(s);
      if (!b) continue;
      const d = (b.x - p.x) ** 2 + (b.z - p.z) ** 2;
      if (d < bestD) {
        bestD = d;
        best = b;
      }
    }
    return best;
  }

  /* ------------------------------- camera -------------------------------- */

  private autoShot: ShotKind | null = null;
  private autoShotUntil = 0;
  private autoShotStep = -1;

  /** A kill inside its push-in window, when the victim is actually recorded. */
  private killWindow(): { t: number; x: number; y: number; z: number; slot?: number } | null {
    const clip = this.clip;
    if (!clip) return null;
    for (const e of clip.events) {
      if (e.kind !== 'kill') continue;
      const since = this.time - e.t;
      if (since < 0 || since >= SHOT_SECONDS.kill) continue;
      // The ragdoll fades out ~1.8 s after death; holding the push-in past that
      // point frames an empty patch of floor. Cut back to the fight instead.
      const ghost = e.slot !== undefined ? this.ghosts[e.slot + 1] : null;
      if (ghost && !ghost.group.visible) continue;
      return e;
    }
    return null;
  }

  /**
   * Pick the setup for this frame. The director rotates real shots and never
   * repeats the previous one; the manual modes lock WIDE / CHASE / ORBIT. A kill
   * always cuts to the victim.
   */
  private currentShot(kill: { t: number } | null): ShotKind {
    if (this.cameraStyle === 1) return 'wide';
    if (this.cameraStyle === 2) return 'chase';
    if (this.cameraStyle === 3) return 'orbit';
    if (kill) return 'kill';
    if (!this.autoShot || this.time >= this.autoShotUntil) {
      const cycle: ShotKind[] = ['chase', 'wide', 'low', 'orbit'];
      this.autoShotStep = (this.autoShotStep + 1) % cycle.length;
      this.autoShot = cycle[this.autoShotStep];
      this.autoShotUntil = this.time + SHOT_SECONDS[this.autoShot];
    }
    return this.autoShot;
  }

  private computeShotCamera(dt: number): void {
    const p = this.playerAt();
    const bot = this.nearestBot();
    const playerGhost = this.playerGhost;
    const playerVisible = !!playerGhost && playerGhost.group.visible && playerGhost.deadSince < 0;
    // If the player is down, direct the camera at whoever is still standing.
    const focus = playerVisible ? { x: p.x, y: p.y, z: p.z } : bot ?? { x: p.x, y: p.y, z: p.z };
    const other = playerVisible ? bot : null;

    // Action line: player -> opponent (falls back to the recorded facing).
    let ax = -Math.sin(p.yaw);
    let az = -Math.cos(p.yaw);
    if (other) {
      const dx = other.x - focus.x;
      const dz = other.z - focus.z;
      const len = Math.hypot(dx, dz);
      if (len > 0.5) {
        ax = dx / len;
        az = dz / len;
      }
    }
    const rx = -az;
    const rz = ax;
    const sep = other ? Math.hypot(other.x - focus.x, other.z - focus.z) : 0;
    const mid = other
      ? { x: (focus.x + other.x) / 2, y: (focus.y + other.y) / 2, z: (focus.z + other.z) / 2 }
      : focus;

    const kill = this.killWindow();
    const shot = this.currentShot(kill);
    const cut = shot !== this.camShot;
    this.camShot = shot;

    const focusY = focus.y + 1.28;
    const subjectPoint = _subject.set(focus.x, focus.y + 1.42, focus.z);
    if (shot === 'kill') subjectPoint.copy(this.killPoint(kill!));

    const chosen = this.pickShot(shot, focus, other, mid, ax, az, rx, rz, sep, kill, subjectPoint);
    const pos = this.tempPos.copy(chosen.pos);
    const look = this.tempLook.copy(chosen.look);
    this.fov = chosen.fov;

    // Handheld life so even a locked-off setup breathes.
    const n = this.time;
    pos.x += Math.sin(n * 1.7) * 0.018 + Math.sin(n * 0.53) * 0.026;
    pos.y += Math.sin(n * 1.3 + 2) * 0.018;
    look.x += Math.sin(n * 0.9 + 1) * 0.03;
    look.y += Math.sin(n * 1.1 + 3) * 0.024;

    if (cut || dt === 0) {
      this.camPos.copy(pos);
      this.camLook.copy(look);
    } else {
      this.camPos.lerp(pos, 1 - Math.exp(-7 * dt));
      this.camLook.lerp(look, 1 - Math.exp(-9 * dt));
    }
    // A fast cut can lerp the lens through a corner even when both endpoints
    // are clear. Snap to the verified endpoint instead of showing the inside
    // of a wall for a frame.
    if (this.world && !this.cameraClear(this.camPos)) this.camPos.copy(pos);
    this.roll = Math.sin(n * 0.7) * 0.01;
  }

  /** Victim chest point for the kill push-in, kept above the floor. */
  private killPoint(k: { x: number; y: number; z: number; slot?: number }): THREE.Vector3 {
    const ghost = k.slot !== undefined ? this.ghosts[k.slot + 1] : null;
    if (ghost) {
      ghost.torso.getWorldPosition(_victim);
      _victim.y = Math.max(_victim.y, ghost.group.position.y + 0.55);
    } else {
      _victim.set(k.x, k.y, k.z);
    }
    return _victim;
  }

  /**
   * Build every plausible camera for this shot and take the best clear one.
   *
   * The old director had one hard-coded position per shot and a chain of
   * fallbacks that ended in a bird's-eye above the map's invisible ceiling —
   * which is exactly what the theatre showed: a tiny fighter under a wall that
   * filled half the frame. A ring of candidates at human height, scored on
   * clearance, line of sight and framing, always finds a real shot.
   */
  private pickShot(
    shot: ShotKind,
    focus: { x: number; y: number; z: number },
    other: { x: number; y: number; z: number } | null,
    mid: { x: number; y: number; z: number },
    ax: number,
    az: number,
    rx: number,
    rz: number,
    sep: number,
    kill: { t: number; x: number; y: number; z: number; slot?: number } | null,
    subject: THREE.Vector3,
  ): { pos: THREE.Vector3; look: THREE.Vector3; fov: number } {
    const candidates: Array<{ pos: THREE.Vector3; look: THREE.Vector3; fov: number; weight: number }> = [];
    const add = (
      px: number,
      py: number,
      pz: number,
      lx: number,
      ly: number,
      lz: number,
      fov: number,
      weight: number,
    ): void => {
      if (py > MAX_CAM_Y) return;
      candidates.push({
        pos: new THREE.Vector3(px, py, pz),
        look: new THREE.Vector3(lx, ly, lz),
        fov,
        weight,
      });
    };
    const focusY = focus.y + 1.28;

    if (shot === 'kill' && kill) {
      const victim = this.killPoint(kill);
      let dx = focus.x - victim.x;
      let dz = focus.z - victim.z;
      let len = Math.hypot(dx, dz);
      if (len < 0.8) {
        dx = ax;
        dz = az;
        len = 1;
      }
      const since = this.time - kill.t;
      const off = 4.0 - Math.min(1.7, since * 0.5);
      const base = Math.atan2(dz, dx);
      for (const turn of [0, 0.45, -0.45, 0.9, -0.9]) {
        const a = base + turn;
        add(
          victim.x + Math.cos(a) * off,
          victim.y + 0.95,
          victim.z + Math.sin(a) * off,
          victim.x,
          victim.y,
          victim.z,
          44,
          1.2 - Math.abs(turn) * 0.12,
        );
      }
    } else if (shot === 'chase') {
      // Over the right shoulder, looking at the opponent. The shoulder offset
      // keeps the player's back off the centre of the frame.
      for (const side of [1.35, -1.35, 0.6, -0.6]) {
        for (const back of [4.4, 5.3]) {
          for (const height of [1.95, 2.25]) {
            add(
              focus.x - ax * back + rx * side,
              focus.y + height,
              focus.z - az * back + rz * side,
              other ? other.x : focus.x + ax * 3.2,
              other ? other.y + 1.2 : focusY - 0.04,
              other ? other.z : focus.z + az * 3.2,
              60,
              1.0 - Math.abs(side) * 0.03 - (back - 4.4) * 0.03,
            );
          }
        }
      }
    } else if (shot === 'wide') {
      // Side-on to the action line, far enough back that both fighters read.
      // A distant bot (training, spawn-to-spawn) is not worth framing: the
      // player becomes the subject and the shot stays a real wide.
      const near = other !== null && sep < 14;
      const cx = near ? mid.x : focus.x;
      const cz = near ? mid.z : focus.z;
      const cy = near ? mid.y : focus.y;
      const dist = clamp(6.4 + (near ? sep * 0.22 : 0), 6.4, 9.2);
      for (const side of [1, -1]) {
        for (const turn of [0, 0.35, -0.35, 0.7, -0.7]) {
          const a = Math.atan2(rz, rx) + (side > 0 ? 0 : Math.PI) + turn;
          add(
            cx + Math.cos(a) * dist,
            cy + 2.55,
            cz + Math.sin(a) * dist,
            cx,
            cy + 1.05,
            cz,
            clamp(50 + (near ? sep * 0.7 : 0), 50, 62),
            0.95 - Math.abs(turn) * 0.06,
          );
        }
      }
      // A lower three-quarter from the player's side is the fallback wide.
      for (const side of [1, -1]) {
        add(
          cx + rx * 5.6 * side - ax * 2.0,
          cy + 3.0,
          cz + rz * 5.6 * side - az * 2.0,
          cx,
          cy + 1.0,
          cz,
          54,
          0.86,
        );
      }
    } else if (shot === 'low') {
      for (const side of [1, -1]) {
        for (const forward of [-1.4, 0.2]) {
          add(
            focus.x + rx * 4.0 * side - ax * forward,
            focus.y + 0.62,
            focus.z + rz * 4.0 * side - az * forward,
            focus.x,
            focusY - 0.06,
            focus.z,
            60,
            0.9 - Math.abs(forward) * 0.03,
          );
        }
      }
    } else {
      // Orbit: a slow arc around the subject, with a few fixed offsets so the
      // solver can dodge a pillar without abandoning the move.
      const base = this.time * 0.55;
      for (const turn of [0, 0.5, -0.5, 1.0, -1.0]) {
        const a = base + turn;
        add(
          focus.x + Math.cos(a) * 5.0,
          focus.y + 2.1,
          focus.z + Math.sin(a) * 5.0,
          focus.x,
          focusY,
          focus.z,
          60,
          0.85 - Math.abs(turn) * 0.05,
        );
      }
    }

    let best: { pos: THREE.Vector3; look: THREE.Vector3; fov: number } | null = null;
    let bestScore = -Infinity;
    for (const c of candidates) {
      const score = this.scoreCandidate(c, subject, other, focus);
      if (score <= bestScore) continue;
      bestScore = score;
      best = c;
    }
    if (best) return best;

    // No composed shot is clear. Walk a ring around the subject at three
    // heights and take the first clean angle; this is still a real shot, not
    // a diagram from above the roof.
    for (const [radius, height] of [[3.2, 1.9], [4.6, 2.4], [6.0, 3.2], [7.2, 4.2]] as const) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.26;
        const pos = new THREE.Vector3(
          subject.x + Math.cos(a) * radius,
          Math.min(MAX_CAM_Y, subject.y + height),
          subject.z + Math.sin(a) * radius,
        );
        const look = new THREE.Vector3(subject.x, subject.y - 0.2, subject.z);
        if (this.scoreCandidate({ pos, look, fov: 58, weight: 0.5 }, subject, other, focus) > -Infinity) {
          return { pos, look, fov: 58 };
        }
      }
    }

    // Last resort: a close shoulder shot. It is better to be tight than to
    // show the fight from outside the map, but the fallback must still be
    // checked — an unchecked point is how the lens ended up inside a wall.
    const look = new THREE.Vector3(subject.x, subject.y, subject.z);
    const fallback = new THREE.Vector3(subject.x + 2.4, Math.min(MAX_CAM_Y, subject.y + 1.7), subject.z + 2.4);
    if (this.cameraClear(fallback) && this.canSee(fallback, subject)) {
      return { pos: fallback, look, fov: 60 };
    }
    for (const lift of [5.5, 7.0]) {
      const high = new THREE.Vector3(subject.x + 0.01, Math.min(MAX_CAM_Y, subject.y + lift), subject.z);
      if (this.cameraClear(high) && this.canSee(high, subject)) {
        return { pos: high, look, fov: 60 };
      }
    }
    // The subject is in the open by definition; a point just above their head
    // is the one place that cannot be inside a wall.
    return { pos: new THREE.Vector3(subject.x, subject.y + 0.2, subject.z), look, fov: 70 };
  }

  /** Score one camera candidate. -Infinity means it cannot be used. */
  private scoreCandidate(
    c: { pos: THREE.Vector3; look: THREE.Vector3; fov: number; weight: number },
    subject: THREE.Vector3,
    other: { x: number; y: number; z: number } | null,
    focus: { x: number; y: number; z: number },
  ): number {
    if (c.pos.y > MAX_CAM_Y) return -Infinity;
    if (!this.cameraClear(c.pos)) return -Infinity;
    if (!this.nearClear(c.pos, c.look)) return -Infinity;
    if (!this.frameClear(c.pos, c.look, c.fov)) return -Infinity;
    if (!this.canSee(c.pos, subject)) return -Infinity;
    // A chest-only ray accepted shots where the lower half of the fighter was
    // hidden behind a corner. Check the head and waist too, so a "clear" shot
    // shows the whole body.
    _headPoint.set(subject.x, subject.y + 0.15, subject.z);
    if (!this.canSee(c.pos, _headPoint)) return -Infinity;
    // A fallen body's waist is on the floor; skip that ray on the kill push-in
    // so the camera can still frame the ragdoll.
    if (subject.y > 0.9) {
      _waistPoint.set(subject.x, subject.y - 0.55, subject.z);
      if (!this.canSee(c.pos, _waistPoint)) return -Infinity;
    }
    if (!this.framesPoint(c.pos, c.look, subject, c.fov)) return -Infinity;

    let score = c.weight;
    if (other) {
      _otherPoint.set(other.x, other.y + 1.2, other.z);
      if (this.framesPoint(c.pos, c.look, _otherPoint, c.fov)) score += 0.16;
      else score -= 0.22;
    }
    const d = c.pos.distanceTo(subject);
    score -= Math.abs(d - 4.2) * 0.035;
    const h = c.pos.y - focus.y;
    score -= Math.max(0, h - 3.6) * 0.1;
    score -= Math.max(0, 1.1 - h) * 0.06;
    // Stay near the previous lens so the solver does not flip between two
    // equally good angles every frame.
    score -= c.pos.distanceTo(this.camPos) * 0.012;
    return score;
  }

  /** A camera-sized volume clear of every collider. */
  private cameraClear(pos: THREE.Vector3): boolean {
    if (!this.world) return true;
    _feet.set(pos.x, pos.y - 0.35, pos.z);
    return !this.world.overlaps(_feet, 0.7, 0.35);
  }

  /** No wall within the near plane of the lens. */
  private nearClear(pos: THREE.Vector3, look: THREE.Vector3): boolean {
    if (!this.world) return true;
    _ray.copy(look).sub(pos);
    const d = _ray.length();
    if (d < 0.05) return true;
    _ray.multiplyScalar(1 / d);
    return !this.world.raycast(pos, _ray, Math.min(0.7, d - 0.05));
  }

  /**
   * No wall within a metre of the left or right frame edge. A lens that is
   * clear but 30 cm from a wall still shows a flat grey slab over half the
   * picture; this is the check that stops it.
   */
  private frameClear(pos: THREE.Vector3, look: THREE.Vector3, fov: number): boolean {
    if (!this.world) return true;
    _ray.copy(look).sub(pos);
    if (_ray.lengthSq() < 0.0001) return true;
    _ray.normalize();
    _frameRight.set(-_ray.z, 0, _ray.x);
    if (_frameRight.lengthSq() < 0.0001) return true;
    _frameRight.normalize();
    const halfH = Math.atan(Math.tan(((fov * Math.PI) / 180) / 2) * this.camera.aspect);
    for (const sign of [-1, 1]) {
      const a = halfH * 0.9 * sign;
      _sample.copy(_ray).multiplyScalar(Math.cos(a)).addScaledVector(_frameRight, Math.sin(a)).normalize();
      const hit = this.world.raycast(pos, _sample, 1.0);
      if (hit && Math.abs(hit.normal.y) < 0.5) return false;
    }
    return true;
  }

  private computeTourCamera(): void {
    const tour = this.tour;
    if (!tour) return;
    let t = this.time;
    let shot = tour.shots[0];
    for (const s of tour.shots) {
      if (t <= s.dur) {
        shot = s;
        break;
      }
      t -= s.dur;
    }
    const span = Math.max(0.0001, shot.dur);
    const k = smoothstep(0, 1, clamp(t / span, 0, 1));
    const ease = k * k * (3 - 2 * k);
    this.camPos.set(
      shot.from[0] + (shot.to[0] - shot.from[0]) * ease,
      shot.from[1] + (shot.to[1] - shot.from[1]) * ease,
      shot.from[2] + (shot.to[2] - shot.from[2]) * ease,
    );
    this.camLook.set(
      shot.lookFrom[0] + (shot.lookTo[0] - shot.lookFrom[0]) * ease,
      shot.lookFrom[1] + (shot.lookTo[1] - shot.lookFrom[1]) * ease,
      shot.lookFrom[2] + (shot.lookTo[2] - shot.lookFrom[2]) * ease,
    );
    this.fov = shot.fov;
    this.roll = Math.sin(this.time * 0.4) * 0.008;
    if (shot.caption !== this.caption) {
      this.caption = shot.caption;
      this.onCaption?.(shot.caption, tour.subtitle);
    }
  }

  /** True when the subject projects inside the safe area of the frame. */
  private framesPoint(
    pos: THREE.Vector3,
    look: THREE.Vector3,
    subject: THREE.Vector3,
    fov: number,
  ): boolean {
    const cam = this.camera;
    const prevFov = cam.fov;
    cam.position.copy(pos);
    cam.fov = fov;
    cam.lookAt(look);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
    _ndc.copy(subject).project(cam);
    cam.fov = prevFov;
    cam.updateProjectionMatrix();
    // Portrait windows have almost no horizontal room; there the subject just
    // has to be on screen rather than inside a 90% safe area.
    const limit = cam.aspect < 1.15 ? 0.99 : 0.88;
    return _ndc.z > -1 && _ndc.z < 1 && Math.abs(_ndc.x) < limit && Math.abs(_ndc.y) < limit;
  }

  /** Unobstructed line from the lens to a subject point. */
  private canSee(from: THREE.Vector3, to: THREE.Vector3): boolean {
    if (!this.world) return true;
    _ray.copy(to).sub(from);
    const dist = _ray.length();
    if (dist < 0.4) return true;
    _ray.multiplyScalar(1 / dist);
    return !this.world.raycast(from, _ray, dist - 0.35);
  }

  dispose(): void {
    this.clearGhosts();
    this.scene.remove(this.group);
    this.scene.fog = this.prevFog;
    this.prevFog = null;
  }
}

function showReplayDeath(g: Ghost, x: number, y: number, z: number, yaw: number, time: number, slot: number): void {
  if (g.deadSince < 0) {
    g.deadSince = time;
    g.baseY = y;
    g.group.rotation.z = 0;
    for (const m of g.mats) {
      m.transparent = false;
      m.opacity = 1;
    }
  }
  const dead = time - g.deadSince;
  if (dead > 1.8) {
    g.group.visible = false;
    return;
  }
  g.group.visible = true;
  g.group.position.set(x, g.baseY, z);
  g.group.rotation.y = yaw;
  const fall = 1 - Math.pow(1 - Math.min(1, dead / 0.42), 3);
  g.group.rotation.z = (slot % 2 === 0 ? 1 : -1) * 1.42 * fall;
  g.group.position.y -= fall * 0.12;
  const fade = clamp(1 - (dead - 0.7) / 1.1, 0, 1);
  for (const m of g.mats) {
    m.transparent = fade < 0.999;
    m.opacity = fade;
  }
  g.legL.rotation.x = 0;
  g.legR.rotation.x = 0;
}

function animateGhost(
  g: Ghost,
  x: number,
  y: number,
  z: number,
  yaw: number,
  time: number,
  speed: number,
): void {
  // Speed comes from the recorded frame delta, not the render delta, so the
  // gait reads the same at 30, 60 or 144 fps.
  const target = clamp(speed / 7, 0, 1);
  g.speed += (target - g.speed) * 0.22;
  g.group.position.set(x, y, z);
  g.group.rotation.y = yaw;
  g.group.rotation.z = 0;
  for (const m of g.mats) {
    m.transparent = false;
    m.opacity = 1;
  }
  const stride = Math.sin(time * 13) * g.speed * 0.62;
  g.legL.rotation.x = stride;
  g.legR.rotation.x = -stride;
  g.armL.rotation.x = 1.12 + stride * 0.06;
  g.armR.rotation.x = 1.24 - stride * 0.05;
  g.torso.rotation.z = Math.sin(time * 6.5) * g.speed * 0.03;
  g.head.rotation.z = -Math.sin(time * 6.5) * g.speed * 0.04;
}

const _victim = new THREE.Vector3();
const _ray = new THREE.Vector3();
const _feet = new THREE.Vector3();
const _subject = new THREE.Vector3();
const _otherPoint = new THREE.Vector3();
const _headPoint = new THREE.Vector3();
const _waistPoint = new THREE.Vector3();
const _sample = new THREE.Vector3();
const _frameRight = new THREE.Vector3();
const _ndc = new THREE.Vector3();

function angleLerp(a: number, b: number, t: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
