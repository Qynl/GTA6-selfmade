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
    subtitle: 'A slow pass over the whole training range',
    art: 'loading-arena',
    map: 'Training Range',
    duration: 13.5,
    shots: [
      {
        dur: 5,
        from: [-34, 24, 36],
        to: [-12, 8.5, 18],
        lookFrom: [0, 2, -2],
        lookTo: [0, 2.2, -8],
        fov: 48,
        caption: 'TRAINING RANGE · SECTOR 01',
      },
      {
        dur: 4.5,
        from: [-6, 3.1, 15],
        to: [3, 5.2, 4],
        lookFrom: [0, 2, 0],
        lookTo: [8, 3, -8],
        fov: 60,
        caption: 'CENTRAL PLATFORM · RAMP LINE',
      },
      {
        dur: 4,
        from: [27, 11, 14],
        to: [23, 8, -4],
        lookFrom: [22, 4, -10],
        lookTo: [23, 6.5, -16],
        fov: 55,
        caption: 'EAST LANE · CATWALK',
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
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildGhost(color: number, accent: number, isPlayer: boolean): Ghost {
  const group = new THREE.Group();
  const mats: THREE.MeshStandardMaterial[] = [];
  const mat = (c: number, rough = 0.62): THREE.MeshStandardMaterial => {
    const m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0.08, flatShading: true });
    mats.push(m);
    return m;
  };

  const bodyMat = mat(color);
  const limbMat = mat(color, 0.7);
  const accentMat = mat(accent, 0.4);
  const skinMat = mat(0xf4f5f8, 0.75);
  const gunMat = mat(isPlayer ? 0xd9a72e : 0x2b2d33, 0.32);

  const torso = box(0.52, 0.56, 0.3, bodyMat, 0, 1.06, 0);
  group.add(torso);
  // Accent band across the chest, like the reference avatars.
  group.add(box(0.54, 0.08, 0.315, accentMat, 0, 1.24, 0));

  const head = box(0.34, 0.32, 0.32, skinMat, 0, 1.55, 0);
  group.add(head);
  // Visor
  group.add(box(0.3, 0.09, 0.02, mat(0x161a22, 0.35), 0, 1.58, -0.165));

  const legL = new THREE.Group();
  legL.position.set(-0.13, 0.78, 0);
  legL.add(box(0.18, 0.76, 0.2, limbMat, 0, -0.38, 0));
  const legR = new THREE.Group();
  legR.position.set(0.13, 0.78, 0);
  legR.add(box(0.18, 0.76, 0.2, limbMat, 0, -0.38, 0));
  group.add(legL, legR);

  const armL = new THREE.Group();
  armL.position.set(-0.33, 1.27, 0);
  armL.add(box(0.14, 0.5, 0.16, limbMat, 0, -0.22, 0));
  const armR = new THREE.Group();
  armR.position.set(0.33, 1.27, 0);
  armR.add(box(0.14, 0.5, 0.16, limbMat, 0, -0.22, 0));
  // Hands forward on the weapon.
  armL.rotation.set(-1.15, 0.18, 0.1);
  armR.rotation.set(-1.28, -0.2, -0.1);
  group.add(armL, armR);

  // Blocky rifle held across the chest.
  const gun = new THREE.Group();
  gun.position.set(0.12, 1.1, -0.3);
  gun.add(box(0.12, 0.15, 0.66, gunMat, 0, 0, -0.12));
  gun.add(box(0.07, 0.07, 0.42, gunMat, 0, 0.01, -0.56));
  gun.add(box(0.16, 0.22, 0.1, gunMat, 0, -0.12, -0.05));
  gun.add(box(0.09, 0.1, 0.18, accentMat, 0, 0.09, -0.02));
  group.add(gun);

  return { group, legL, legR, armL, armR, torso, head, mats, speed: 0, deadSince: -1, baseY: 0 };
}

function disposeGhost(g: Ghost): void {
  g.group.traverse((o) => {
    if (o instanceof THREE.Mesh) o.geometry.dispose();
  });
  for (const m of g.mats) m.dispose();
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
  private shotIndex = -1;
  private caption = '';
  private camPos = new THREE.Vector3(0, 8, 20);
  private camLook = new THREE.Vector3(0, 1.5, 0);
  private roll = 0;
  private fov = 60;
  private frameIndex = 0;
  private tempPos = new THREE.Vector3();
  private tempLook = new THREE.Vector3();

  constructor(scene: THREE.Scene, camera: THREE.PerspectiveCamera, world: CollisionWorld | null = null) {
    this.scene = scene;
    this.camera = camera;
    this.world = world;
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
    this.time = 0;
    this.finished = false;
    this.paused = false;
    this.speed = 1;
    this.shotIndex = -1;
    this.frameIndex = 0;
    this.caption = clip.title;
    this.apply(0);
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
    this.shotIndex = -1;
    this.caption = '';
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
    this.shotIndex = -1;
    this.apply(0);
  }

  cycleSpeed(): void {
    this.speed = this.speed === 1 ? 0.5 : this.speed === 0.5 ? 1.5 : 1;
  }

  /** Camera mode cycle: automatic director → wide → chase → orbit. */
  private cameraStyle = 0;

  cycleCamera(): string {
    this.cameraStyle = (this.cameraStyle + 1) % 4;
    this.shotIndex = -1;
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

  private computeShotCamera(dt: number): void {
    const p = this.playerAt();
    const bot = this.nearestBot();
    const clip = this.clip;

    // Kill push-in: whenever a kill happens in the recording, cut to the victim
    // for a slow dolly. This is the shot that makes the theatre feel directed.
    let kill: { t: number; x: number; y: number; z: number; slot?: number } | null = null;
    if (clip) {
      for (const e of clip.events) {
        if (e.kind !== 'kill') continue;
        const since = this.time - e.t;
        if (since >= 0 && since < 2.6) {
          kill = e;
          break;
        }
      }
    }

    let shot = 0;
    if (this.cameraStyle === 1) shot = 2;
    else if (this.cameraStyle === 2) shot = 1;
    else if (this.cameraStyle === 3) shot = 0;
    else shot = Math.floor(this.time / 5.2) % 5;

    if (kill && this.cameraStyle === 0) shot = 5;

    let cut = false;
    if (shot !== this.shotIndex) {
      this.shotIndex = shot;
      cut = true;
    } else {
      // Hard cut inside the same shot type every 5.2 s keeps it moving.
      const phase = Math.floor(this.time / 5.2);
      if (phase !== this.shotPhase) cut = true;
      this.shotPhase = phase;
    }

    const pos = this.tempPos;
    const look = this.tempLook;

    switch (shot) {
      case 1: {
        // Chase: just behind the player's shoulder.
        const fwdX = -Math.sin(p.yaw);
        const fwdZ = -Math.cos(p.yaw);
        pos.set(p.x - fwdX * 3.4, p.y + 2.05, p.z - fwdZ * 3.4);
        look.set(p.x + fwdX * 4, p.y + 1.45, p.z + fwdZ * 4);
        this.fov = 62;
        break;
      }
      case 2: {
        // Wide 3/4 shot that always frames the duel, not empty floor.
        const cx = (p.x + (bot?.x ?? p.x)) / 2;
        const cz = (p.z + (bot?.z ?? p.z)) / 2;
        const angle = this.time * 0.22 + 0.7;
        const radius = 11 + Math.sin(this.time * 0.17) * 1.5;
        pos.set(cx + Math.cos(angle) * radius, Math.max(p.y, bot?.y ?? p.y) + 8.2, cz + Math.sin(angle) * radius);
        look.set(cx, p.y + 1.15, cz);
        this.fov = 50;
        break;
      }
      case 3: {
        // Orbit around the duel.
        const cx = (p.x + (bot?.x ?? p.x)) / 2;
        const cz = (p.z + (bot?.z ?? p.z)) / 2;
        const angle = this.time * 0.5;
        pos.set(cx + Math.cos(angle) * 6.4, p.y + 3.1, cz + Math.sin(angle) * 6.4);
        look.set(cx, p.y + 1.2, cz);
        this.fov = 58;
        break;
      }
      case 4: {
        // Low tracking, ground level.
        const fwdX = -Math.sin(p.yaw);
        const fwdZ = -Math.cos(p.yaw);
        pos.set(p.x + fwdX * 1.8 - fwdZ * 2.4, p.y + 0.55, p.z + fwdZ * 1.8 + fwdX * 2.4);
        look.set(p.x, p.y + 1.1, p.z);
        this.fov = 50;
        break;
      }
      case 5: {
        // Kill push-in framed on the victim's actual torso, which follows the
        // ragdoll down. Falls back to the event point for melee/legacy events.
        const since = kill ? this.time - kill.t : 0;
        const k = kill!;
        const ghost = k.slot !== undefined ? this.ghosts[k.slot + 1] : null;
        if (ghost) ghost.torso.getWorldPosition(_victim);
        else _victim.set(k.x, k.y, k.z);
        let dx = p.x - _victim.x;
        let dz = p.z - _victim.z;
        let len = Math.hypot(dx, dz);
        if (len < 1) {
          // Melee kill: the shooter is standing on the victim. Pull back behind
          // the player's facing instead of putting the camera inside the body.
          dx = Math.sin(p.yaw);
          dz = Math.cos(p.yaw);
          len = 1;
        }
        const off = 4.6 - Math.min(2.4, since * 0.6);
        pos.set(_victim.x + (dx / len) * off, _victim.y + 0.9, _victim.z + (dz / len) * off);
        look.copy(_victim);
        this.fov = 42;
        break;
      }
      default: {
        // Over-shoulder follow.
        const fwdX = -Math.sin(p.yaw);
        const fwdZ = -Math.cos(p.yaw);
        const rightX = Math.cos(p.yaw);
        const rightZ = -Math.sin(p.yaw);
        pos.set(p.x - fwdX * 3.4 + rightX * 0.85, p.y + 2.05, p.z - fwdZ * 3.4 + rightZ * 0.85);
        look.set(p.x + fwdX * 5.5, p.y + 1.25, p.z + fwdZ * 5.5);
        this.fov = 62;
        break;
      }
    }

    this.clampCamera(pos, look);

    // Handheld noise so even static shots breathe.
    const n = this.time;
    pos.x += Math.sin(n * 1.7) * 0.02 + Math.sin(n * 0.53) * 0.03;
    pos.y += Math.sin(n * 1.3 + 2) * 0.02;
    look.x += Math.sin(n * 0.9 + 1) * 0.04;
    look.y += Math.sin(n * 1.1 + 3) * 0.03;

    if (cut || dt === 0) {
      this.camPos.copy(pos);
      this.camLook.copy(look);
    } else {
      this.camPos.lerp(pos, 1 - Math.exp(-6 * dt));
      this.camLook.lerp(look, 1 - Math.exp(-8 * dt));
    }
    this.roll = Math.sin(n * 0.7) * 0.012;
  }

  private shotPhase = 0;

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

  /** Keep the camera out of walls, crates and the arena shell. */
  private clampCamera(pos: THREE.Vector3, look: THREE.Vector3): void {
    if (!this.world) return;
    _wall.copy(pos).sub(look);
    const dist = _wall.length();
    if (dist < 0.02) return;
    _wall.multiplyScalar(1 / dist);
    const hit = this.world.raycast(look, _wall, dist + 0.3);
    if (hit && hit.dist < dist) {
      pos.copy(look).addScaledVector(_wall, Math.max(0.6, hit.dist - 0.4));
      pos.y = Math.max(pos.y, look.y + 0.45);
    }
  }

  dispose(): void {
    this.clearGhosts();
    this.scene.remove(this.group);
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
  g.armL.rotation.x = -1.15 - stride * 0.18;
  g.armR.rotation.x = -1.28 + stride * 0.14;
  g.torso.rotation.z = Math.sin(time * 6.5) * g.speed * 0.03;
  g.head.rotation.z = -Math.sin(time * 6.5) * g.speed * 0.04;
}

const _wall = new THREE.Vector3();
const _victim = new THREE.Vector3();

function angleLerp(a: number, b: number, t: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
