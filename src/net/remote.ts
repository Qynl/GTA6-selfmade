import * as THREE from 'three';
import { clamp } from '../core/math';
import { skinById } from '../core/progression';
import type { NetRemoteState } from './client';

const GOLD = 0xf5b21b;
const BODY = 0x2a303c;
const BODY_DARK = 0x1c212a;
const TRIM = 0xe8edf5;

export interface RemoteHit {
  dist: number;
  point: THREE.Vector3;
  head: boolean;
}

/**
 * The other player in an online duel: a primitive-built rival with the same
 * silhouette language as the range bots, a gold accent, a nameplate and a
 * small health bar. Positions arrive at ~22 Hz and are damped into 60 fps.
 */
export class RemoteAvatar {
  readonly group = new THREE.Group();
  readonly hitboxes: THREE.Mesh[] = [];

  private bodyRoot = new THREE.Group();
  private headGroup = new THREE.Group();
  private armR = new THREE.Group();
  private armL = new THREE.Group();
  private legR = new THREE.Group();
  private legL = new THREE.Group();
  private rifle = new THREE.Group();
  private knife = new THREE.Group();
  private frag = new THREE.Mesh();
  private bodyHit: THREE.Mesh;
  private headHit: THREE.Mesh;
  private camera?: THREE.Camera;
  private weapon = '';
  private actionT = 0;
  private throwT = 0;
  private reloading = false;
  private equipT = 0;
  private nameSprite: THREE.Sprite;
  private nameTexture: THREE.CanvasTexture;
  private healthFill: THREE.Mesh;
  private healthBg: THREE.Mesh;
  private nameplateParts: THREE.Object3D[] = [];
  private ray = new THREE.Raycaster();
  private bodyMat: THREE.MeshStandardMaterial;
  private darkMat: THREE.MeshStandardMaterial;
  private trimMat: THREE.MeshStandardMaterial;
  private goldMat: THREE.MeshStandardMaterial;
  private gunMat: THREE.MeshStandardMaterial;
  private skinId = '';

  private target = new THREE.Vector3();
  private current = new THREE.Vector3();
  private targetYaw = 0;
  private currentYaw = 0;
  private targetPitch = 0;
  private currentPitch = 0;
  private moving = false;
  private sliding = false;
  private sprinting = false;
  private _alive = true;
  private deathT = 0;
  private walkPhase = 0;
  private hp = 100;

  constructor(scene: THREE.Scene, name: string, camera?: THREE.Camera) {
    this.camera = camera;
    this.group.name = `remote-${name}`;
    this.group.add(this.bodyRoot);

    const mat = (color: number, rough = 0.6, metal = 0.05) =>
      new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
    const bodyMat = (this.bodyMat = mat(BODY, 0.58));
    const darkMat = (this.darkMat = mat(BODY_DARK, 0.62));
    const trimMat = (this.trimMat = mat(TRIM, 0.55));
    const goldMat = (this.goldMat = mat(GOLD, 0.32, 0.5));
    const gunMat = (this.gunMat = mat(0x171b22, 0.4, 0.6));

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.68, 0.34), bodyMat);
    torso.position.y = 1.06;
    torso.castShadow = false;
    this.bodyRoot.add(torso);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.36), darkMat);
    chest.position.set(0, 1.13, -0.01);
    this.bodyRoot.add(chest);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.36), goldMat);
    stripe.position.y = 1.26;
    this.bodyRoot.add(stripe);

    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.36), darkMat);
    belt.position.y = 0.75;
    this.bodyRoot.add(belt);

    this.headGroup.position.set(0, 1.4, 0);
    this.bodyRoot.add(this.headGroup);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), trimMat);
    head.position.y = 0.18;
    head.castShadow = false;
    this.headGroup.add(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.03), darkMat);
    visor.position.set(0, 0.19, -0.19);
    this.headGroup.add(visor);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.38), goldMat);
    cap.position.y = 0.37;
    this.headGroup.add(cap);

    const makeArm = (side: number): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.39, 1.35, 0);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.56, 0.2), bodyMat);
      upper.position.y = -0.28;
      upper.castShadow = false;
      pivot.add(upper);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.16, 0.22), goldMat);
      hand.position.y = -0.63;
      pivot.add(hand);
      this.bodyRoot.add(pivot);
      return pivot;
    };
    this.armR = makeArm(1);
    this.armL = makeArm(-1);

    const makeLeg = (side: number): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.15, 0.72, 0);
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.24), darkMat);
      thigh.position.y = -0.36;
      thigh.castShadow = false;
      pivot.add(thigh);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.34), trimMat);
      shoe.position.set(0, -0.7, -0.03);
      pivot.add(shoe);
      this.bodyRoot.add(pivot);
      return pivot;
    };
    this.legR = makeLeg(1);
    this.legL = makeLeg(-1);

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.52), gunMat);
    receiver.position.z = -0.16;
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 0.44), gunMat);
    barrel.position.z = -0.56;
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.22), gunMat);
    stock.position.z = 0.16;
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.12), goldMat);
    mag.position.set(0, -0.14, -0.16);
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, 0.16), trimMat);
    sight.position.set(0, 0.075, -0.2);
    this.rifle.add(receiver, barrel, stock, mag, sight);
    this.rifle.position.set(0, -0.46, -0.08);
    this.rifle.rotation.x = 0.62;
    this.armR.add(this.rifle);

    // Raised rifle pose: right hand on the grip, left hand forward on the handguard.
    this.armR.rotation.x = -0.64;
    this.armR.rotation.z = 0.08;
    this.armL.rotation.x = -1.0;
    this.armL.rotation.z = -0.35;
    this.armL.position.z = -0.12;

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.035, 0.28), trimMat);
    blade.position.z = -0.18;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.03, 0.035), goldMat);
    guard.position.z = -0.02;
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.12), darkMat);
    grip.position.z = 0.06;
    this.knife.add(blade, guard, grip);
    this.knife.position.set(0, -0.58, -0.04);
    this.knife.rotation.x = -0.35;
    this.knife.visible = false;
    this.armR.add(this.knife);

    this.frag.geometry = new THREE.SphereGeometry(0.095, 8, 6);
    this.frag.material = mat(0x4d5a35, 0.7);
    this.frag.position.set(0, -0.62, -0.06);
    this.frag.visible = false;
    this.armR.add(this.frag);

    // Invisible, tight hitboxes so shots do not slip between limbs.
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false,
    });
    this.bodyHit = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.32, 0.44), hitMat);
    this.bodyHit.position.y = 0.94;
    this.bodyHit.userData.head = false;
    this.headHit = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), hitMat);
    this.headHit.position.y = 1.58;
    this.headHit.userData.head = true;
    this.group.add(this.bodyHit, this.headHit);
    this.hitboxes.push(this.bodyHit, this.headHit);

    // Nameplate.
    this.nameTexture = makeNameTexture(name);
    this.nameSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.nameTexture, transparent: true, depthWrite: false }),
    );
    this.nameSprite.position.y = 2.22;
    this.nameSprite.scale.set(1.7, 0.42, 1);
    this.nameSprite.renderOrder = 3;
    this.nameplateParts.push(this.nameSprite);
    this.group.add(this.nameSprite);

    const bgMat = new THREE.MeshBasicMaterial({
      color: 0x0b0d12,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const fillMat = new THREE.MeshBasicMaterial({ color: 0xf04b3f, depthWrite: false });
    this.healthBg = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.09), bgMat);
    this.healthBg.position.y = 1.94;
    this.healthFill = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.055), fillMat);
    this.healthFill.position.set(0, 1.94, 0.001);
    this.nameplateParts.push(this.healthBg, this.healthFill);
    this.group.add(this.healthBg, this.healthFill);

    this.current.set(-21, 0, -7);
    this.target.copy(this.current);
    this.group.position.copy(this.current);
    scene.add(this.group);
    this.setNameplateVisible(false);
  }

  get position(): THREE.Vector3 {
    return this.current;
  }

  /** Model forward is -Z, so expose a bot-style +Z yaw for melee math. */
  get faceYaw(): number {
    return this.currentYaw + Math.PI;
  }

  get alive(): boolean {
    return this._alive;
  }

  get isMoving(): boolean {
    return this.moving;
  }

  setState(state: NetRemoteState): void {
    if (state.weapon) this.setWeapon(state.weapon);
    if (state.skin) this.setSkin(state.skin);
    this.target.set(state.x, state.y, state.z);
    this.targetYaw = state.yaw;
    this.targetPitch = clamp(state.pitch, -1.1, 1.1);
    this.moving = state.moving;
    this.sliding = state.sliding;
    this.sprinting = state.sprinting;
    this.reloading = state.reloading;
    if (!this._alive && state.alive) {
      this._alive = true;
      this.deathT = 0;
      this.group.rotation.z = 0;
      this.bodyRoot.position.y = 0;
    }
    if (state.alive === false && this._alive) this.setAlive(false);
    if (this.current.distanceToSquared(this.target) > 36) this.current.copy(this.target);
  }

  /** Recolour the rival's armour and rifle to match the skin they equipped. */
  setSkin(id: string): void {
    if (id === this.skinId) return;
    const skin = skinById(id);
    this.skinId = skin.id;
    this.bodyMat.color.setHex(skin.palette.ceramicShade);
    this.darkMat.color.setHex(skin.palette.ceramic);
    this.trimMat.color.setHex(skin.palette.metal);
    this.goldMat.color.setHex(skin.palette.gold);
    this.gunMat.color.setHex(skin.palette.goldDark);
    this.gunMat.metalness = 0.55;
  }

  /** Swap the primitive held in the right hand to match the remote loadout. */
  setWeapon(id: string): void {
    if (id === this.weapon) return;
    this.weapon = id;
    this.equipT = 0.22;
    const ranged = ['assault', 'sniper', 'shotgun', 'burst', 'handgun', 'revolver', 'energy'].includes(id);
    this.rifle.visible = ranged;
    this.knife.visible = id === 'knife';
    this.frag.visible = id === 'grenade';
  }

  playMelee(): void {
    if (!this._alive) return;
    this.actionT = 0.34;
  }

  playThrow(): void {
    if (!this._alive) return;
    this.throwT = 0.5;
  }

  spawn(pos: { x: number; y: number; z: number }, yaw: number): void {
    this.actionT = 0;
    this.throwT = 0;
    this.reloading = false;
    this.equipT = 0;
    this.setWeapon('assault');
    this.current.set(pos.x, pos.y, pos.z);
    this.target.copy(this.current);
    this.currentYaw = yaw;
    this.targetYaw = yaw;
    this.currentPitch = 0;
    this.targetPitch = 0;
    this._alive = true;
    this.deathT = 0;
    this.hp = 100;
    this.group.position.copy(this.current);
    this.group.rotation.set(0, yaw, 0);
    this.bodyRoot.position.set(0, 0, 0);
    this.bodyRoot.rotation.set(0, 0, 0);
    this.walkPhase = 0;
    this.setHealth(100);
    this.setNameplateVisible(false);
  }

  setAlive(alive: boolean): void {
    this._alive = alive;
    if (!alive) {
      this.deathT = 0;
      this.setNameplateVisible(false);
    }
  }

  setHealth(hp: number): void {
    this.hp = clamp(hp, 0, 100);
    const pct = this.hp / 100;
    this.healthFill.scale.x = Math.max(0.001, pct);
    this.healthFill.position.x = -0.43 + 0.43 * pct;
    (this.healthFill.material as THREE.MeshBasicMaterial).color.setHex(
      pct > 0.5 ? 0x65d87a : pct > 0.25 ? 0xf5b21b : 0xf04b3f,
    );
  }

  /** Server-confirmed remote HP, shown above the head. */
  get health(): number {
    return this.hp;
  }

  setNameplateVisible(visible: boolean): void {
    for (const part of this.nameplateParts) part.visible = visible;
  }

  update(dt: number): void {
    if (!this._alive) {
      this.deathT = Math.min(1, this.deathT + dt * 2.2);
      const t = 1 - Math.pow(1 - this.deathT, 3);
      this.group.position.copy(this.current);
      this.group.rotation.z = -t * Math.PI * 0.48;
      this.bodyRoot.position.y = -t * 0.18;
      this.updateBillboards();
      return;
    }

    const stiffness = this.sprinting ? 20 : 17;
    const alpha = 1 - Math.exp(-stiffness * dt);
    this.current.lerp(this.target, alpha);
    const dy = Math.atan2(
      Math.sin(this.targetYaw - this.currentYaw),
      Math.cos(this.targetYaw - this.currentYaw),
    );
    this.currentYaw += dy * Math.min(1, dt * 15);
    this.currentPitch += (this.targetPitch - this.currentPitch) * Math.min(1, dt * 14);

    this.group.position.copy(this.current);
    this.group.rotation.set(0, this.currentYaw, 0);
    this.group.rotation.z = 0;

    const speedScale = this.sprinting ? 1.5 : this.moving ? 1 : 0.25;
    this.walkPhase += dt * 8.5 * speedScale;
    const swing = Math.sin(this.walkPhase) * (this.moving ? (this.sprinting ? 0.78 : 0.48) : 0.04);
    this.legR.rotation.x = swing;
    this.legL.rotation.x = -swing;
    this.bodyRoot.position.y = this.moving ? Math.abs(Math.sin(this.walkPhase)) * 0.035 : 0;
    this.bodyRoot.rotation.set(0, 0, 0);

    if (this.sliding) {
      this.bodyRoot.position.y = -0.42;
      this.bodyRoot.rotation.x = -0.55;
      this.legR.rotation.x = -0.7;
      this.legL.rotation.x = -0.35;
    } else {
      this.bodyRoot.rotation.x = 0;
    }

    this.armR.rotation.x = -0.64 + swing * 0.08;
    this.armR.rotation.z = 0.08;
    this.armL.rotation.x = -1.0 - swing * 0.08;
    this.armL.rotation.z = -0.35;
    this.armL.position.z = -0.12;
    this.rifle.rotation.x = 0.62;
    this.rifle.rotation.z = 0;
    this.rifle.position.y = -0.46;

    this.equipT = Math.max(0, this.equipT - dt);
    const equipDip = this.equipT > 0 ? Math.sin((1 - this.equipT / 0.22) * Math.PI) : 0;
    if (equipDip > 0) this.rifle.position.y = -0.46 - equipDip * 0.22;

    if (this.reloading && this.actionT <= 0 && this.throwT <= 0) {
      const bob = Math.sin(performance.now() * 0.012) * 0.1;
      this.armL.rotation.x = -0.35 + bob;
      this.armL.rotation.z = -0.75;
      this.armL.position.z = -0.02;
      this.rifle.rotation.x = 0.82;
      this.rifle.rotation.z = 0.45;
    }

    if (this.actionT > 0) {
      this.actionT = Math.max(0, this.actionT - dt);
      const arc = Math.sin((1 - this.actionT / 0.34) * Math.PI);
      this.armR.rotation.x = -0.64 - arc * 1.45;
      this.armR.rotation.z = 0.08 + arc * 0.55;
      this.armL.rotation.x = -1.0 + arc * 0.25;
    } else if (this.throwT > 0) {
      this.throwT = Math.max(0, this.throwT - dt);
      const arc = Math.sin((1 - this.throwT / 0.5) * Math.PI);
      this.armR.rotation.x = -0.64 - arc * 1.7;
      this.armR.rotation.z = 0.08 - arc * 0.22;
    }

    this.headGroup.rotation.x = this.currentPitch;

    // Slide hitboxes and plates follow the lowered body pose.
    const crouch = this.sliding;
    this.bodyHit.position.y = crouch ? 0.62 : 0.94;
    this.bodyHit.position.z = crouch ? -0.06 : 0;
    this.headHit.position.y = crouch ? 1.12 : 1.58;
    this.headHit.position.z = crouch ? -0.14 : 0;
    this.nameSprite.position.y = crouch ? 1.9 : 2.22;
    this.healthBg.position.y = crouch ? 1.62 : 1.94;
    this.healthFill.position.y = crouch ? 1.62 : 1.94;

    this.updateBillboards();
  }

  private updateBillboards(): void {
    // Planes face the camera; the nameplate is a sprite and does this itself.
    if (this.camera) {
      this.healthBg.quaternion.copy(this.camera.quaternion);
      this.healthFill.quaternion.copy(this.camera.quaternion);
    }
  }

  muzzle(out = new THREE.Vector3()): THREE.Vector3 {
    return this.rifle.localToWorld(out.set(0, 0, -0.8));
  }

  raycast(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): RemoteHit | null {
    if (!this._alive) return null;
    this.ray.set(origin, dir);
    this.ray.near = 0;
    this.ray.far = maxDist;
    const hits = this.ray.intersectObjects(this.hitboxes, false);
    if (!hits.length) return null;
    const hit = hits[0];
    return {
      dist: hit.distance,
      point: hit.point.clone(),
      head: hit.object.userData.head === true,
    };
  }

  explode(center: THREE.Vector3, radius: number, maxDamage: number): number {
    if (!this._alive) return 0;
    const dx = this.current.x - center.x;
    const dy = this.current.y + 1.0 - center.y;
    const dz = this.current.z - center.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist > radius) return 0;
    const falloff = 1 - clamp(dist / radius, 0, 1);
    return maxDamage * (0.35 + 0.65 * falloff);
  }

  dispose(): void {
    this.group.removeFromParent();
    this.nameTexture.dispose();
    (this.nameSprite.material as THREE.SpriteMaterial).dispose();
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) m.dispose();
      }
    });
  }
}

function makeNameTexture(name: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 128);
  ctx.fillStyle = 'rgba(9, 11, 16, 0.72)';
  roundRect(ctx, 8, 18, 496, 92, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 178, 27, 0.55)';
  ctx.lineWidth = 3;
  roundRect(ctx, 8, 18, 496, 92, 16);
  ctx.stroke();
  ctx.fillStyle = '#f5b21b';
  ctx.font = '900 54px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name.toUpperCase().slice(0, 14), 256, 64, 450);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  return texture;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
