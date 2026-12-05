/**
 * Player character + camera.
 *
 * A fully procedural humanoid rig (no downloaded models): capsule limbs on real
 * joint pivots, layered clothing, and hand-authored walk / run / aim / jump
 * cycles driven by speed and state. The controller is a capsule on flat ground
 * with curb stepping, and the third-person camera is a spring arm that collides
 * with the city.
 */
import * as THREE from 'three';
import { M } from '../core/materials.js';
import { input } from '../core/input.js';
import { clamp, damp, dampAngle, lerp, TAU, angleDelta } from '../core/mathx.js';
import { EV, bus } from '../core/events.js';

const EYE = 1.62;
const CAPSULE_R = 0.36;
const GRAVITY = 21;
const SPEED = { walk: 2.35, jog: 5.15, sprint: 7.55, crouch: 1.45, aim: 2.0 };

function capsule(radius, length, material) {
  const g = new THREE.CapsuleGeometry(radius, length, 4, 10);
  const m = new THREE.Mesh(g, material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function box(w, h, d, material) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/**
 * Build the protagonist. Origin at the feet, +Z forward, 1.78 m tall.
 * Returns the group plus every joint the animation code needs.
 */
export function buildCharacter({ skin = M.skinMid, jacket = M.jacket, shirt = M.shirt } = {}) {
  const root = new THREE.Group();
  root.name = 'PlayerCharacter';

  const rig = new THREE.Group();
  root.add(rig);

  const hips = new THREE.Group();
  hips.position.y = 0.92;
  rig.add(hips);

  // pelvis
  const pelvis = box(0.31, 0.2, 0.21, M.pants);
  pelvis.position.y = 0.02;
  hips.add(pelvis);

  const torso = new THREE.Group();
  torso.position.y = 0.1;
  hips.add(torso);

  const chest = capsule(0.155, 0.34, jacket);
  chest.scale.set(1.16, 1, 0.66);
  chest.position.y = 0.27;
  torso.add(chest);

  // open jacket front + shirt
  const shirtPanel = box(0.13, 0.3, 0.03, shirt);
  shirtPanel.position.set(0, 0.26, 0.115);
  torso.add(shirtPanel);

  // Coral sash across the chest: a strong silhouette read at gameplay distance
  // and the only warm accent on an otherwise cool outfit.
  const sash = box(0.055, 0.52, 0.022, M.blossom);
  sash.position.set(0.015, 0.27, 0.128);
  sash.rotation.z = 0.62;
  torso.add(sash);

  // Subtle stitched seam down the back. No emissive trim on the player:
  // neon belongs to the city, not to the protagonist's jacket.
  const seam = box(0.016, 0.42, 0.008, M.shoes);
  seam.position.set(0, 0.25, -0.119);
  torso.add(seam);

  // Jacket hem / belt break, so the torso does not read as one capsule.
  const hem = box(0.315, 0.05, 0.2, M.shoes);
  hem.position.set(0, 0.11, 0);
  hips.add(hem);

  // A raised, popped collar adds a lot of silhouette for four boxes.
  const collarL = box(0.075, 0.14, 0.07, jacket);
  collarL.position.set(-0.082, 0.485, 0.075);
  collarL.rotation.z = 0.3;
  collarL.rotation.x = -0.18;
  const collarR = collarL.clone();
  collarR.position.x = 0.082;
  collarR.rotation.z = -0.3;
  const collarBack = box(0.235, 0.1, 0.055, jacket);
  collarBack.position.set(0, 0.5, -0.075);
  collarBack.rotation.x = 0.22;
  torso.add(collarL, collarR, collarBack);

  // Rounded deltoids, embedded in the upper arm instead of protruding like
  // shoulder pads. The old horizontal capsules read as toy armour at 2 m.
  for (const side of [-1, 1]) {
    const delt = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), jacket);
    delt.scale.set(1.0, 0.9, 0.92);
    delt.position.set(side * 0.185, 0.43, 0);
    delt.castShadow = true;
    torso.add(delt);
  }

  const neck = new THREE.Group();
  neck.position.y = 0.52;
  torso.add(neck);
  const neckMesh = capsule(0.05, 0.05, skin);
  neckMesh.position.y = 0.03;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.y = 0.13;
  neck.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), skin);
  skull.scale.set(0.94, 1.06, 1.0);
  skull.castShadow = true;
  head.add(skull);
  const jaw = box(0.1, 0.07, 0.09, skin);
  jaw.position.set(0, -0.07, 0.025);
  head.add(jaw);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.122, 16, 12, 0, TAU, 0, Math.PI * 0.62), M.hair);
  hair.scale.set(0.96, 1.0, 1.02);
  hair.position.y = 0.014;
  head.add(hair);
  // ears + nose + mouth: tiny, but they stop the head reading as a ball.
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), skin);
    ear.scale.set(0.7, 1.0, 0.8);
    ear.position.set(side * 0.107, -0.012, -0.002);
    head.add(ear);
    const sideburn = box(0.022, 0.06, 0.02, M.hair);
    sideburn.position.set(side * 0.1, 0.035, 0.036);
    head.add(sideburn);
  }
  const nose = box(0.03, 0.048, 0.035, skin);
  nose.position.set(0, -0.018, 0.118);
  head.add(nose);
  const mouth = box(0.05, 0.009, 0.01, new THREE.MeshStandardMaterial({ color: 0x5a2a26, roughness: 0.8 }));
  mouth.position.set(0, -0.056, 0.112);
  head.add(mouth);
  // brow / sunglasses: a matte visor reads at gameplay distance without
  // catching the sun as two glowing orange eyes in close-up portraits.
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.62, metalness: 0.05 });
  const visor = box(0.19, 0.035, 0.02, visorMat);
  visor.position.set(0, 0.015, 0.108);
  head.add(visor);

  /* --------------------------------- arms --------------------------------- */

  const arms = {};
  for (const side of [-1, 1]) {
    const key = side < 0 ? 'left' : 'right';
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.19, 0.43, 0);
    torso.add(shoulder);
    const upper = capsule(0.055, 0.2, jacket);
    // Taper: wider at the deltoid, narrower at the elbow.
    upper.scale.set(1.12, 1, 1.02);
    upper.position.y = -0.13;
    shoulder.add(upper);
    // rolled sleeve cuff
    const cuff = capsule(0.058, 0.03, jacket);
    cuff.position.y = -0.25;
    shoulder.add(cuff);
    const elbow = new THREE.Group();
    elbow.position.y = -0.27;
    shoulder.add(elbow);
    const fore = capsule(0.047, 0.18, skin);
    fore.position.y = -0.115;
    elbow.add(fore);
    const hand = new THREE.Group();
    hand.position.y = -0.235;
    elbow.add(hand);
    const palm = box(0.072, 0.09, 0.052, skin);
    palm.position.y = -0.03;
    hand.add(palm);
    const thumb = box(0.026, 0.058, 0.03, skin);
    thumb.position.set(side * -0.04, -0.022, 0.03);
    thumb.rotation.z = side * 0.35;
    hand.add(thumb);
    // Three finger blocks read as a hand instead of a mitten at close range.
    for (let f = 0; f < 3; f++) {
      const finger = box(0.018, 0.046, 0.04, skin);
      finger.position.set((f - 1) * 0.022, -0.078, 0.008);
      hand.add(finger);
    }
    arms[key] = { shoulder, elbow, hand, side };
  }

  /* --------------------------------- legs --------------------------------- */

  const legs = {};
  for (const side of [-1, 1]) {
    const key = side < 0 ? 'left' : 'right';
    const hip = new THREE.Group();
    hip.position.set(side * 0.105, -0.06, 0);
    hips.add(hip);
    const thigh = capsule(0.078, 0.26, M.pants);
    thigh.position.y = -0.2;
    hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.y = -0.44;
    hip.add(knee);
    const shin = capsule(0.061, 0.26, M.pants);
    shin.position.y = -0.185;
    knee.add(shin);
    const ankle = new THREE.Group();
    ankle.position.y = -0.4;
    knee.add(ankle);
    const shoe = box(0.11, 0.085, 0.25, M.shoes);
    shoe.position.set(0, -0.02, 0.05);
    ankle.add(shoe);
    // Toe cap: without it the foot reads as a brick at gameplay distance.
    const toe = box(0.102, 0.055, 0.09, M.shoes);
    toe.position.set(0, -0.035, 0.185);
    ankle.add(toe);
    legs[key] = { hip, knee, ankle, side };
  }

  root.traverse((o) => {
    if (o.isMesh) {
      // Only the big volumes cast: 30 tiny hand/face meshes in the shadow
      // pass cost more than they show.
      o.castShadow = (o.geometry.boundingSphere?.radius ?? 0) > 0.16;
      o.receiveShadow = true;
    }
  });

  // Only the larger body parts cast into the shadow map. Every one of the 33
  // pieces used to submit a draw in the shadow pass; the silhouette reads the
  // same with the torso, head and limbs, for half the calls.
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry.computeBoundingSphere();
    const radius = o.geometry.boundingSphere?.radius || 0;
    o.castShadow = radius > 0.1;
  });

  return { group: root, rig, hips, torso, neck, head, arms, legs };
}

export class Player {
  constructor({ scene, city, camera, state }) {
    this.scene = scene;
    this.city = city;
    this.camera = camera;
    this.state = state;

    const built = buildCharacter();
    this.character = built;
    this.mesh = built.group;
    this.mesh.visible = true;
    scene.add(this.mesh);

    this.position = new THREE.Vector3(0, 0, 0);
    this.velocity = new THREE.Vector3();
    this.heading = 0;
    this.speed = 0;
    this.vertical = 0;
    this.grounded = true;
    this.crouching = false;
    this.sprinting = false;
    this.aiming = false;
    this.moving = false;
    this.phase = 0;
    this.footDistance = 0;
    this.inVehicle = false;
    this.vehicle = null;
    this.dead = false;
    // Sandbox idles: sit on the beach, dance at the party. Both yield instantly
    // to movement input, so they never trap the player.
    this.sitting = false;
    this.dancing = false;

    this.camYaw = 0;
    this.camPitch = 0.17;
    this.camDist = 6.0;
    this.camHeight = 2.4;

    // Ocean access: the beach shelf drops away past the shoreline, so the
    // player can walk into the surf, swim and dive instead of hitting an
    // invisible wall at the promenade. The old city bounds ended 4 m offshore,
    // where the water is only ankle-deep.
    this.shoreX = city.water?.mesh?.material?.uniforms?.uShoreX?.value ?? (city.bounds?.maxX ?? 0) - 4;
    this.swimMaxX = this.shoreX + 240;
    this.swimming = false;
    this.diving = false;
    this.breath = 1;
    this._breathHint = 0;

    // Soft fill light so the character reads against dark streets and neon.
    this.fillLight = new THREE.PointLight(0xffd6b4, 1.6, 7.5, 2);
    this.fillLight.castShadow = false;
    scene.add(this.fillLight);
    this.camShoulder = 0.34;
    this.camTarget = new THREE.Vector3();
    this.camPos = new THREE.Vector3();
    this.camLook = new THREE.Vector3();
    this.camShake = 0;
    this.camShakeT = 0;
    this.camFov = 72;
    this.orbit = 0;
    this._camInit = false;
    this._recoil = 0;
    this._flinch = 0;
    this._landTimer = 0;
    this._tmp = new THREE.Vector3();

    this._onDamage = () => {
      this._flinch = 1;
      this.addShake(0.22);
    };
    bus.on(EV.PLAYER_DAMAGE, this._onDamage);
  }

  /* ------------------------------- placement ------------------------------ */

  teleport(x, z, heading = this.heading) {
    this.swimming = false;
    this.diving = false;
    this.sitting = false;
    this.dancing = false;
    this.breath = 1;
    this.character.rig.position.y = 0;
    this.mesh.rotation.x = 0;
    this.camDist = 6.0;
    this.camHeight = 2.4;
    this.position.set(x, this.city.groundHeightAt(x, z), z);
    this.velocity.set(0, 0, 0);
    this.vertical = 0;
    this.heading = heading;
    this.camYaw = heading;
    this._camInit = false;
    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = heading;
    if (this.vehicle) {
      this.vehicle.setPose(x, z, heading);
    }
  }

  setVisible(v) {
    this.mesh.visible = v;
  }

  addShake(amount) {
    this.camShake = Math.min(1, this.camShake + amount);
  }

  /* -------------------------------- control ------------------------------- */

  update(dt, ctx) {
    const { state } = this;
    this.dead = state.health <= 0;
    this._ctx = ctx;

    if (this.vehicle) this._updateDriving(dt, ctx);
    else this._updateOnFoot(dt, ctx);

    this._animate(dt);
    this._updateCamera(dt, ctx);

    // Camera fill: brighter at night, subtle by day.
    const night = ctx?.night ?? 0;
    this.fillLight.position.set(this.position.x, this.position.y + 1.55, this.position.z);
    this.fillLight.intensity = this.vehicle ? 0.3 : 0.7 + night * 1.25;
  }

  _lookInput(dt) {
    const m = input.takeMouse();
    this.camYaw -= m.dx * 0.0022;
    this.camPitch = clamp(this.camPitch + m.dy * 0.0019, -0.42, 0.95);
    if (this.camYaw > Math.PI) this.camYaw -= TAU;
    if (this.camYaw < -Math.PI) this.camYaw += TAU;
  }

  _updateOnFoot(dt, ctx) {
    const { city } = this;
    this._lookInput(dt);

    if (this.sitting || this.dancing) {
      const cancel =
        input.down('forward') || input.down('back') || input.down('left') || input.down('right') ||
        input.justPressed('jump') || input.down('aim');
      if (cancel) {
        this.stand();
      } else {
        this.aiming = false;
        this.crouching = false;
        this.sprinting = false;
        this.speed = 0;
        this.moving = false;
        this.velocity.set(0, 0, 0);
        this.position.y = city.groundHeightAt(this.position.x, this.position.z);
        this.mesh.position.copy(this.position);
        this.mesh.rotation.y = this.heading;
        this.character.rig.position.y = 0;
        return;
      }
    }

    // The beach runs straight into the Pacific. Once the sand is more than
    // knee-deep, hand control to the swimmer instead of walking on the seabed.
    const groundY = city.groundHeightAt(this.position.x, this.position.z);
    if (!this.swimming && this.position.x > this.shoreX + 2 && groundY < -0.55) this._enterWater(ctx);
    if (this.swimming) {
      this._updateSwimming(dt, ctx);
      return;
    }

    this.aiming = input.down('aim') && !this.sprinting;
    this.crouching = input.down('crawl') && !this.sprinting;
    this.sprinting = input.down('sprint') && !this.aiming && !this.crouching;

    let ix = 0;
    let iz = 0;
    if (input.down('forward')) iz += 1;
    if (input.down('back')) iz -= 1;
    if (input.down('right')) ix += 1;
    if (input.down('left')) ix -= 1;
    const inputLen = Math.hypot(ix, iz);
    if (inputLen > 1) {
      ix /= inputLen;
      iz /= inputLen;
    }

    // Camera-relative movement.
    const sinY = Math.sin(this.camYaw);
    const cosY = Math.cos(this.camYaw);
    const dirX = ix * cosY + iz * sinY;
    const dirZ = -ix * sinY + iz * cosY;
    const wish = Math.hypot(dirX, dirZ);

    let maxSpeed = SPEED.jog;
    if (this.sprinting) maxSpeed = SPEED.sprint;
    else if (this.crouching) maxSpeed = SPEED.crouch;
    else if (this.aiming) maxSpeed = SPEED.aim;
    else if (!input.down('sprint') && wish > 0.1) maxSpeed = SPEED.jog;
    if (wish < 0.05) maxSpeed = 0;

    const accel = this.grounded ? 34 : 9;
    const targetVX = wish > 0 ? (dirX / wish) * maxSpeed : 0;
    const targetVZ = wish > 0 ? (dirZ / wish) * maxSpeed : 0;
    this.velocity.x = damp(this.velocity.x, targetVX, wish > 0 ? accel : 12, dt);
    this.velocity.z = damp(this.velocity.z, targetVZ, wish > 0 ? accel : 12, dt);

    // Jump + gravity.
    if (input.justPressed('jump') && this.grounded && !this.crouching) {
      this.vertical = 5.6;
      this.grounded = false;
      ctx.audio?.play('jump', { position: this.position });
    }
    if (!this.grounded) {
      this.vertical -= GRAVITY * dt;
      this.position.y += this.vertical * dt;
      if (this.position.y <= groundY) {
        this.position.y = groundY;
        this.vertical = 0;
        this.grounded = true;
        this._landTimer = 0.18;
        ctx.audio?.play('land', { position: this.position });
      }
    } else {
      // Step up curbs smoothly, step down with a little drop.
      if (groundY > this.position.y + 0.001) this.position.y = damp(this.position.y, groundY, 18, dt);
      else this.position.y = damp(this.position.y, groundY, 12, dt);
    }

    const nextX = this.position.x + this.velocity.x * dt;
    const nextZ = this.position.z + this.velocity.z * dt;
    const resolved = city.resolveCircle(nextX, nextZ, CAPSULE_R);
    // Allow the walkable strip to continue down the wet sand far enough for
    // the depth test to catch the player; the old city bounds stopped 4 m past
    // the waterline, where the water is only ankle-deep.
    this.position.x = clamp(resolved.x, city.bounds.minX + 1, this.shoreX + 12);
    this.position.z = clamp(resolved.z, city.bounds.minZ + 1, city.bounds.maxZ - 1);
    if (resolved.hit) {
      // Kill velocity into the wall, keep the tangential component.
      const into = this.velocity.x * resolved.normalX + this.velocity.z * resolved.normalZ;
      if (into < 0) {
        this.velocity.x -= into * resolved.normalX;
        this.velocity.z -= into * resolved.normalZ;
      }
    }

    this.speed = Math.hypot(this.velocity.x, this.velocity.z);
    this.moving = this.speed > 0.35;

    // Facing: camera direction while aiming, travel direction otherwise.
    if (this.aiming) {
      this.heading = dampAngle(this.heading, this.camYaw, 16, dt);
    } else if (this.moving) {
      const travel = Math.atan2(this.velocity.x, this.velocity.z);
      this.heading = dampAngle(this.heading, travel, 11, dt);
    }

    // Footstep audio + camera shake rhythm.
    if (this.grounded && this.moving) {
      this.footDistance += this.speed * dt;
      const stride = this.sprinting ? 1.15 : this.crouching ? 0.55 : 0.78;
      if (this.footDistance > stride) {
        this.footDistance = 0;
        const onSand = this.position.x > this.city.bounds.maxX - 40;
        ctx.audio?.play(onSand ? 'footstep_sand' : 'footstep_concrete', {
          position: this.position,
          volume: this.sprinting ? 0.55 : 0.32,
        });
      }
    }

    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = this.heading;
    this.character.rig.position.y = this.crouching ? -0.32 : 0;

    // Weapon ready / fire intent is consumed by combat.
    if (input.justPressed('reload')) ctx.combat?.reload();
  }

  /** Sit down on the sand, facing where the camera looks. */
  sit() {
    if (this.inVehicle || this.swimming || this.dead || !this.grounded) return false;
    this.sitting = true;
    this.dancing = false;
    this.velocity.set(0, 0, 0);
    this.speed = 0;
    this.moving = false;
    this.heading = this.camYaw;
    this.camDist = 4.6;
    this.camHeight = 1.55;
    this._camInit = false;
    return true;
  }

  /** Dance at the beach party (or wherever the player is standing). */
  dance() {
    if (this.inVehicle || this.swimming || this.dead || !this.grounded) return false;
    this.dancing = true;
    this.sitting = false;
    this.velocity.set(0, 0, 0);
    this.speed = 0;
    this.moving = false;
    this.camDist = 6.0;
    this.camHeight = 2.3;
    return true;
  }

  stand() {
    if (!this.sitting && !this.dancing) return false;
    this.sitting = false;
    this.dancing = false;
    this.camDist = 6.0;
    this.camHeight = 2.4;
    this._camInit = false;
    return true;
  }

  _updateDriving(dt, ctx) {
    const v = this.vehicle;
    this._lookInput(dt);

    // Cars do not float. The surf drags them to a stop; once the water is deep
    // enough the driver is thrown out and has to swim.
    if (v.position.x > this.shoreX + 2) {
      v.input.throttle = 0;
      v.input.brake = 1;
      v.input.handbrake = true;
      v.speed *= Math.max(0, 1 - 2.2 * dt);
      if (v.position.x > this.shoreX + 4 && Math.abs(v.speed) < 1.3) {
        const sx = v.position.x;
        const sz = v.position.z;
        this.exitVehicle(ctx);
        this.position.set(sx, -0.05, sz);
        this._enterWater(ctx);
        ctx?.ui?.help?.('Engine flooded — swimming to shore');
        return;
      }
    }

    const steerInput = (input.down('left') ? 1 : 0) - (input.down('right') ? 1 : 0);
    v.input.steer = steerInput;
    v.input.throttle = input.down('forward') ? 1 : input.down('back') ? -1 : 0;
    v.input.brake = input.down('back') && v.speed > 0.5 ? 1 : 0;
    v.input.handbrake = input.down('handbrake');

    // Look-back (B) swings the chase camera around for a moment.
    if (input.down('lookBack')) this.orbit = Math.PI;
    else this.orbit = damp(this.orbit, 0, 6, dt);

    this.heading = v.heading;
    this.speed = Math.abs(v.speed);
    this.moving = this.speed > 0.4;
    this.mesh.visible = false;
  }

  /* ------------------------------ vehicle use ----------------------------- */

  enterVehicle(vehicle) {
    if (!vehicle || this.vehicle || vehicle.destroyed) return false;
    this.sitting = false;
    this.dancing = false;
    this.vehicle = vehicle;
    this.inVehicle = true;
    this.swimming = false;
    this.diving = false;
    this.mesh.rotation.x = 0;
    this.character.rig.position.y = 0;
    vehicle.isPlayer = true;
    vehicle.claimed = true;
    vehicle.setKinematic?.(false);
    vehicle.input = { throttle: 0, brake: 0, steer: 0, handbrake: false };
    this.mesh.visible = false;
    this.camDist = 6.6;
    this.camHeight = 2.2;
    this.camPitch = 0.12;
    this.orbit = 0;
    bus.emit(EV.VEHICLE_ENTER, { vehicle });
    return true;
  }

  exitVehicle(ctx) {
    const v = this.vehicle;
    if (!v) return false;
    // Find a door side that is not inside a wall.
    const side = new THREE.Vector3(Math.cos(v.heading), 0, -Math.sin(v.heading));
    const candidates = [1.9, -1.9];
    let placed = false;
    for (const s of candidates) {
      const x = v.position.x + side.x * s;
      const z = v.position.z + side.z * s;
      if (this.city.isWalkable(x, z, CAPSULE_R)) {
        this.position.set(x, this.city.groundHeightAt(x, z), z);
        placed = true;
        break;
      }
    }
    if (!placed) {
      const back = new THREE.Vector3(-Math.sin(v.heading), 0, -Math.cos(v.heading));
      this.position.set(
        v.position.x + back.x * 2.6,
        this.city.groundHeightAt(v.position.x + back.x * 2.6, v.position.z + back.z * 2.6),
        v.position.z + back.z * 2.6,
      );
    }
    this.heading = v.heading;
    this.camYaw = v.heading;
    this.velocity.set(0, 0, 0);
    this.vertical = 0;
    this.grounded = true;
    this.mesh.visible = true;
    this.mesh.rotation.x = 0;
    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = this.heading;
    v.isPlayer = false;
    v.input.throttle = 0;
    v.input.brake = 0;
    v.input.steer = 0;
    v.input.handbrake = false;
    this.vehicle = null;
    this.inVehicle = false;
    this.camDist = 6.0;
    this.camHeight = 2.4;
    this._camInit = false;
    ctx?.audio?.play('car_door_close', { position: this.position });
    bus.emit(EV.VEHICLE_EXIT, { vehicle: v });
    return true;
  }

  /* ------------------------------- water ---------------------------------- */

  _enterWater(ctx) {
    if (this.swimming) return;
    this.swimming = true;
    this.diving = false;
    this.breath = 1;
    this.grounded = false;
    this.vertical = 0;
    this.velocity.multiplyScalar(0.35);
    this.position.y = Math.max(this.position.y, -0.05);
    this.camDist = 5.5;
    this.camHeight = 1.18;
    this._camInit = false;
    this.character.rig.position.y = 0.35;
    this.mesh.rotation.x = -1.22;
    ctx?.audio?.play?.('splash', { position: this.position, volume: 0.7 });
    ctx?.ui?.help?.('SWIMMING — WASD swim · SHIFT sprint · HOLD SPACE to dive, release to surface');
  }

  _exitWater(ctx) {
    this.swimming = false;
    this.diving = false;
    this.mesh.rotation.x = 0;
    this.character.rig.position.y = 0;
    this.position.y = this.city.groundHeightAt(this.position.x, this.position.z);
    this.grounded = true;
    this.vertical = 0;
    this.camDist = 6.0;
    this.camHeight = 2.4;
    this._camInit = false;
    ctx?.audio?.play?.('splash', { position: this.position, volume: 0.45 });
    ctx?.ui?.help?.('Back on the sand');
  }

  _updateSwimming(dt, ctx) {
    const { city } = this;
    this.aiming = false;
    this.crouching = false;
    this.sprinting = input.down('sprint');

    let ix = 0;
    let iz = 0;
    if (input.down('forward')) iz += 1;
    if (input.down('back')) iz -= 1;
    if (input.down('right')) ix += 1;
    if (input.down('left')) ix -= 1;
    const inputLen = Math.hypot(ix, iz);
    if (inputLen > 1) {
      ix /= inputLen;
      iz /= inputLen;
    }
    const sinY = Math.sin(this.camYaw);
    const cosY = Math.cos(this.camYaw);
    const dirX = ix * cosY + iz * sinY;
    const dirZ = -ix * sinY + iz * cosY;
    const wish = Math.hypot(dirX, dirZ);
    const maxSpeed = this.sprinting ? 4.05 : 2.35;
    const targetVX = wish > 0 ? (dirX / wish) * maxSpeed : 0;
    const targetVZ = wish > 0 ? (dirZ / wish) * maxSpeed : 0;
    this.velocity.x = damp(this.velocity.x, targetVX, 7, dt);
    this.velocity.z = damp(this.velocity.z, targetVZ, 7, dt);

    this.position.x += this.velocity.x * dt;
    this.position.z += this.velocity.z * dt;
    this.position.x = clamp(this.position.x, this.shoreX - 2, this.swimMaxX);
    this.position.z = clamp(this.position.z, city.bounds.minZ + 4, city.bounds.maxZ - 4);

    const groundY = city.groundHeightAt(this.position.x, this.position.z);
    if (groundY > -0.5 && this.position.x < this.shoreX + 5) {
      this._exitWater(ctx);
      return;
    }

    const surface = (city.water?.mesh?.position?.y ?? 0) + 0.12;
    // Holding dive is allowed all the way to empty lungs: the old 5 % gate
    // surfaced the player before the damage branch could ever run.
    const dive = input.down('jump');
    this.diving = dive;
    const bob = Math.sin(performance.now() * 0.0017) * 0.05;
    this.position.y = damp(this.position.y, surface + (dive ? -1.05 : 0.04) + bob, 7, dt);
    this.vertical = 0;
    this.grounded = false;

    this.speed = Math.hypot(this.velocity.x, this.velocity.z);
    this.moving = this.speed > 0.25;
    if (this.moving) {
      this.heading = dampAngle(this.heading, Math.atan2(this.velocity.x, this.velocity.z), 8, dt);
    }

    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = this.heading;
    this.mesh.rotation.x = -1.22;
    this.character.rig.position.y = 0.35;

    if (dive) this.breath = Math.max(0, this.breath - dt / 18);
    else this.breath = Math.min(1, this.breath + dt / 8);
    if (this.breath <= 0.001) this.state.damage(6 * dt);

    this._breathHint = (this._breathHint || 0) - dt;
    if (dive && this.breath < 0.28 && this._breathHint <= 0) {
      this._breathHint = 7;
      ctx?.ui?.help?.('Air low — release SPACE to surface');
    }
  }

  /* -------------------------------- camera -------------------------------- */

  _updateCamera(dt, ctx) {
    const cam = this.camera;
    if (!cam) return;

    if (this.vehicle) {
      const v = this.vehicle;
      const speedKph = v.getSpeedKph ? v.getSpeedKph() : Math.abs(v.speed) * 3.6;
      const yaw = v.heading + this.orbit;
      const pitch = clamp(this.camPitch + 0.06, -0.1, 0.6);
      const dist = this.camDist + Math.min(3.2, speedKph * 0.012);
      const target = this._tmp.set(v.position.x, v.position.y + this.camHeight, v.position.z);
      const desired = new THREE.Vector3(
        target.x - Math.sin(yaw) * Math.cos(pitch) * dist,
        target.y + Math.sin(pitch) * dist + 0.5,
        target.z - Math.cos(yaw) * Math.cos(pitch) * dist,
      );
      const hit = this.city.raycastColliders(
        target.x,
        target.y,
        target.z,
        desired.x - target.x,
        desired.y - target.y,
        desired.z - target.z,
        dist,
      );
      if (hit) {
        const k = Math.max(0.4, (hit.t - 0.5) / dist);
        desired.set(target.x + (desired.x - target.x) * k, target.y + (desired.y - target.y) * k, target.z + (desired.z - target.z) * k);
      }
      if (!this._camInit) {
        this.camPos.copy(desired);
        this.camLook.copy(target);
        this._camInit = true;
      } else {
        this.camPos.lerp(desired, 1 - Math.exp(-9 * dt));
        this.camLook.lerp(target, 1 - Math.exp(-14 * dt));
      }
      cam.position.copy(this.camPos);
      this._applyShake(dt, cam);
      cam.lookAt(this.camLook.x, this.camLook.y + 0.35, this.camLook.z);
      const targetFov = 60 + Math.min(14, speedKph * 0.06);
      this.camFov = damp(this.camFov, targetFov, 3, dt);
      cam.fov = this.camFov;
      cam.updateProjectionMatrix();
      return;
    }

    // On foot
    const aiming = this.aiming;
    const shoulder = aiming ? 0.52 : 0.32;
    const dist = aiming ? 2.45 : this.camDist + (this.crouching ? -0.35 : 0);
    const pitch = clamp(this.camPitch + (aiming ? 0.02 : 0.04), -0.42, 0.95);
    const target = this._tmp.set(this.position.x, this.position.y + this.camHeight + (this.crouching ? -0.28 : 0), this.position.z);
    const rightX = Math.cos(this.camYaw);
    const rightZ = -Math.sin(this.camYaw);
    target.x += rightX * shoulder;
    target.z += rightZ * shoulder;

    const desired = new THREE.Vector3(
      target.x - Math.sin(this.camYaw) * Math.cos(pitch) * dist,
      target.y + Math.sin(pitch) * dist + 0.35,
      target.z - Math.cos(this.camYaw) * Math.cos(pitch) * dist,
    );
    const hit = this.city.raycastColliders(
      target.x,
      target.y,
      target.z,
      desired.x - target.x,
      desired.y - target.y,
      desired.z - target.z,
      dist,
    );
    if (hit) {
      // Never let the wall clamp shove the camera into the character's back.
      const k = Math.max(0.55, (hit.t - 0.35) / dist);
      desired.set(
        target.x + (desired.x - target.x) * k,
        target.y + (desired.y - target.y) * k,
        target.z + (desired.z - target.z) * k,
      );
    }
    if (!this._camInit) {
      this.camPos.copy(desired);
      this.camLook.copy(target);
      this._camInit = true;
    } else {
      this.camPos.lerp(desired, 1 - Math.exp(-16 * dt));
      this.camLook.lerp(target, 1 - Math.exp(-20 * dt));
    }
    cam.position.copy(this.camPos);
    this._applyShake(dt, cam);
    cam.lookAt(this.camLook.x, this.camLook.y + (aiming ? 0.06 : 0.12), this.camLook.z);
    this.camFov = damp(this.camFov, aiming ? 50 : 64, 6, dt);
    cam.fov = this.camFov;
    cam.updateProjectionMatrix();
  }

  _applyShake(dt, cam) {
    if (this.camShake > 0.001 && this.state.settings.cameraShake) {
      this.camShakeT += dt * 34;
      const s = this.camShake * 0.09;
      cam.position.x += Math.sin(this.camShakeT * 1.7) * s;
      cam.position.y += Math.cos(this.camShakeT * 2.3) * s;
      cam.position.z += Math.sin(this.camShakeT * 1.1) * s * 0.6;
      this.camShake = damp(this.camShake, 0, 5, dt);
    } else {
      this.camShake = 0;
    }
  }

  /* ------------------------------- animation ------------------------------ */

  _animate(dt) {
    if (!this.mesh.visible) return;
    const c = this.character;

    if (this.swimming) {
      // Horizontal freestyle: alternating overhead catch, flutter kick, head
      // up toward the horizon. The root is already pitched flat by the swimmer.
      this.phase += dt * (2.0 + this.speed * 1.5);
      const s = Math.sin(this.phase);
      const s2 = Math.sin(this.phase * 2);
      c.hips.position.y = 0.92;
      c.hips.rotation.y = 0;
      c.torso.rotation.x = 0;
      c.torso.rotation.z = 0;
      c.head.rotation.x = 0.3;
      c.head.rotation.y = 0;
      c.legs.left.hip.rotation.x = s2 * 0.38;
      c.legs.right.hip.rotation.x = -s2 * 0.38;
      c.legs.left.knee.rotation.x = 0.24 + Math.abs(s2) * 0.2;
      c.legs.right.knee.rotation.x = 0.24 + Math.abs(s2) * 0.2;
      c.legs.left.ankle.rotation.x = -0.1;
      c.legs.right.ankle.rotation.x = -0.1;
      c.arms.left.shoulder.rotation.x = -1.25 + s * 0.85;
      c.arms.right.shoulder.rotation.x = -1.25 - s * 0.85;
      c.arms.left.shoulder.rotation.z = 0.28;
      c.arms.right.shoulder.rotation.z = -0.28;
      c.arms.left.elbow.rotation.x = -0.2;
      c.arms.right.elbow.rotation.x = -0.2;
      this._recoil = 0;
      this._flinch = 0;
      return;
    }

    if (this.sitting) {
      const t = performance.now() * 0.001;
      c.hips.position.y = 0.36;
      c.hips.rotation.y = 0;
      c.torso.position.y = 0.1;
      c.torso.rotation.x = 0.02;
      c.torso.rotation.z = 0;
      c.head.rotation.x = 0.04 + Math.sin(t * 0.5) * 0.03;
      c.head.rotation.y = Math.sin(t * 0.28) * 0.35;
      for (const side of [-1, 1]) {
        const leg = side < 0 ? c.legs.left : c.legs.right;
        leg.hip.rotation.x = side < 0 ? -1.42 : -1.3;
        leg.knee.rotation.x = side < 0 ? 1.38 : 1.24;
        leg.ankle.rotation.x = -0.12;
      }
      for (const side of [-1, 1]) {
        const arm = side < 0 ? c.arms.left : c.arms.right;
        arm.shoulder.rotation.x = -0.3;
        arm.shoulder.rotation.z = side * 0.5;
        arm.elbow.rotation.x = -0.35;
      }
      return;
    }

    if (this.dancing) {
      const t = performance.now() * 0.001;
      const beat = Math.sin(t * 4.2);
      const beat2 = Math.sin(t * 2.1);
      c.hips.position.y = 0.9 + Math.abs(beat) * 0.03;
      c.hips.rotation.y = beat * 0.32;
      c.torso.position.y = 0.1;
      c.torso.rotation.z = -beat * 0.14;
      c.torso.rotation.x = 0.04;
      c.head.rotation.y = beat2 * 0.28;
      c.head.rotation.x = 0;
      c.arms.left.shoulder.rotation.x = -1.3 + beat * 0.5;
      c.arms.right.shoulder.rotation.x = -1.3 - beat * 0.5;
      c.arms.left.shoulder.rotation.z = 0.62;
      c.arms.right.shoulder.rotation.z = -0.62;
      c.arms.left.elbow.rotation.x = -0.5 - Math.abs(beat) * 0.3;
      c.arms.right.elbow.rotation.x = -0.5 - Math.abs(beat) * 0.3;
      for (const side of [-1, 1]) {
        const leg = side < 0 ? c.legs.left : c.legs.right;
        leg.hip.rotation.x = beat * 0.14 * side;
        leg.knee.rotation.x = 0.16 + Math.abs(beat) * 0.18;
        leg.ankle.rotation.x = -0.06;
      }
      return;
    }

    const speed = this.speed;
    const moving = speed > 0.25;
    const runBlend = clamp(speed / SPEED.jog, 0, 1.35);

    if (moving && this.grounded) {
      this.phase += dt * (2.2 + speed * 1.25);
    } else {
      this.phase = damp(this.phase, Math.round(this.phase / Math.PI) * Math.PI, 4, dt);
    }

    const swing = Math.sin(this.phase);
    const swing2 = Math.sin(this.phase * 2);
    const walkAmt = clamp(speed / 3.2, 0, 1) * (moving ? 1 : 0);
    const sprintAmt = clamp((speed - 4.6) / 3, 0, 1);

    // Idle breathing
    const breathe = Math.sin(performance.now() * 0.0016) * 0.012;
    c.torso.position.y = 0.1 + breathe + Math.abs(swing2) * 0.018 * walkAmt;
    c.torso.rotation.x = damp(c.torso.rotation.x, (this.sprinting ? 0.16 : 0.04) * runBlend + this._flinch * 0.18, 8, dt);
    c.torso.rotation.z = damp(c.torso.rotation.z, -this.velocity.x * 0.005 + swing * 0.03 * walkAmt, 8, dt);
    c.hips.rotation.y = damp(c.hips.rotation.y, swing * 0.12 * walkAmt, 14, dt);
    c.head.rotation.y = damp(c.head.rotation.y, this.aiming ? 0 : -swing * 0.03, 10, dt);
    c.head.rotation.x = this.aiming ? 0.04 : 0;

    // Legs
    for (const side of [-1, 1]) {
      const leg = side < 0 ? c.legs.left : c.legs.right;
      const s = side < 0 ? 1 : -1;
      const hipSwing = swing * s;
      let hipRot = hipSwing * (0.62 * walkAmt + sprintAmt * 0.5);
      let kneeRot = Math.max(0, -hipSwing) * (0.95 * walkAmt + sprintAmt * 0.5);
      if (!this.grounded) {
        hipRot = side < 0 ? -0.45 : 0.28;
        kneeRot = 0.65;
      } else if (this.crouching) {
        hipRot = -0.55;
        kneeRot = 1.0;
      }
      leg.hip.rotation.x = damp(leg.hip.rotation.x, hipRot, 18, dt);
      leg.knee.rotation.x = damp(leg.knee.rotation.x, kneeRot, 16, dt);
      leg.ankle.rotation.x = damp(leg.ankle.rotation.x, -kneeRot * 0.35 + hipRot * 0.2, 12, dt);
    }

    // Arms
    for (const side of [-1, 1]) {
      const arm = side < 0 ? c.arms.left : c.arms.right;
      const s = side < 0 ? -1 : 1;
      let shoulderRot = swing * s * (0.5 * walkAmt + sprintAmt * 0.35);
      let elbowRot = -0.18 - Math.max(0, swing * s) * 0.5 * walkAmt;
      let shoulderZ = s * (0.08 + 0.05 * walkAmt);
      if (this.aiming) {
        if (side > 0) {
          shoulderRot = -1.5 + (this._recoil || 0) * 0.28;
          elbowRot = -0.12;
          shoulderZ = 0.05;
        } else {
          shoulderRot = -1.32 - (this._recoil || 0) * 0.2;
          elbowRot = -0.62;
          shoulderZ = -0.32;
        }
      } else if (!this.grounded) {
        shoulderRot = -0.5;
        shoulderZ = s * 0.4;
      } else if (this.crouching) {
        shoulderRot = -0.5 + swing * s * 0.15;
        elbowRot = -0.8;
      }
      arm.shoulder.rotation.x = damp(arm.shoulder.rotation.x, shoulderRot, 18, dt);
      arm.shoulder.rotation.z = damp(arm.shoulder.rotation.z, shoulderZ, 12, dt);
      arm.elbow.rotation.x = damp(arm.elbow.rotation.x, elbowRot, 16, dt);
    }

    this._recoil = Math.max(0, (this._recoil || 0) - dt * 6);
    this._flinch = Math.max(0, this._flinch - dt * 3);
    this._landTimer = Math.max(0, this._landTimer - dt);
    c.hips.position.y = 0.92 + (this.crouching ? -0.06 : 0) - this._landTimer * 0.25;
  }

  /** Called by combat for the recoil animation kick. */
  kickRecoil(amount = 1) {
    this._recoil = Math.min(1.4, (this._recoil || 0) + amount);
    this.addShake(0.06 * amount);
  }

  /** World-space muzzle position (right hand). */
  getMuzzle(out = new THREE.Vector3()) {
    const hand = this.character.arms.right.hand;
    hand.getWorldPosition(out);
    // push forward out of the palm along the aim direction
    out.x += Math.sin(this.camYaw) * 0.35;
    out.z += Math.cos(this.camYaw) * 0.35;
    out.y += 0.02;
    return out;
  }

  /** Camera ray for aim/hitscan. */
  getAimRay(origin = new THREE.Vector3(), dir = new THREE.Vector3()) {
    this.camera.getWorldPosition(origin);
    this.camera.getWorldDirection(dir);
    return { origin, dir };
  }

  dispose() {
    bus.off(EV.PLAYER_DAMAGE, this._onDamage);
    this.scene.remove(this.mesh);
    this.mesh.traverse((o) => {
      if (o.isMesh) {
        o.geometry?.dispose?.();
      }
    });
  }
}

export { EYE, CAPSULE_R };

/** Small helper the police module uses for officer spawn orientation. */
export function faceTowards(fromX, fromZ, toX, toZ) {
  return Math.atan2(toX - fromX, toZ - fromZ);
}

export function angleTo(fromX, fromZ, toX, toZ) {
  return Math.atan2(toX - fromX, toZ - fromZ);
}

export { angleDelta, lerp };
