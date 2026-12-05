/**
 * Visual effects: pooled sparks, dust, tracers, muzzle flashes, explosions and
 * mission markers. Everything is allocated once and recycled, so sustained
 * firefights never trigger GC pauses.
 */
import * as THREE from 'three';
import { rand, clamp01 } from '../core/mathx.js';

let puffTexture = null;
function getPuffTexture() {
  if (puffTexture) return puffTexture;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  puffTexture = new THREE.CanvasTexture(c);
  puffTexture.colorSpace = THREE.SRGBColorSpace;
  return puffTexture;
}

const UP = new THREE.Vector3(0, 0, 1);
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _color = new THREE.Color();

export class Effects {
  constructor({ scene, camera }) {
    this.scene = scene;
    this.camera = camera;
    this.group = new THREE.Group();
    this.group.name = 'Effects';
    scene.add(this.group);

    /* -------------------------------- sparks ------------------------------- */
    this.sparkMax = 260;
    this.sparks = [];
    const sparkGeo = new THREE.BoxGeometry(0.03, 0.03, 0.1);
    const sparkMat = new THREE.MeshBasicMaterial({
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    this.sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, this.sparkMax);
    this.sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.sparkMesh.frustumCulled = false;
    this.sparkMesh.count = 0;
    this.sparkMesh.setColorAt(0, new THREE.Color(1, 1, 1));
    this.group.add(this.sparkMesh);
    for (let i = 0; i < this.sparkMax; i++) {
      this.sparks.push({
        active: false,
        x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        life: 0, maxLife: 1,
        spin: 0,
        scale: 1,
      });
    }
    this._sparkCursor = 0;

    /* --------------------------------- dust -------------------------------- */
    this.dustMax = 90;
    this.dust = [];
    const dustGeo = new THREE.PlaneGeometry(1, 1);
    const dustMat = new THREE.MeshBasicMaterial({
      map: getPuffTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    this.dustMesh = new THREE.InstancedMesh(dustGeo, dustMat, this.dustMax);
    this.dustMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.dustMesh.frustumCulled = false;
    this.dustMesh.count = 0;
    this.dustMesh.setColorAt(0, new THREE.Color(1, 1, 1));
    this.group.add(this.dustMesh);
    for (let i = 0; i < this.dustMax; i++) {
      this.dust.push({
        active: false,
        x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
        life: 0, maxLife: 1, size: 1, grow: 1,
      });
    }
    this._dustCursor = 0;

    /* -------------------------------- tracers ------------------------------ */
    this.tracerMax = 26;
    this.tracers = [];
    const tracerGeo = new THREE.BoxGeometry(0.022, 0.022, 1);
    const tracerMat = new THREE.MeshBasicMaterial({
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    this.tracerMesh = new THREE.InstancedMesh(tracerGeo, tracerMat, this.tracerMax);
    this.tracerMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.tracerMesh.frustumCulled = false;
    this.tracerMesh.count = 0;
    this.tracerMesh.setColorAt(0, new THREE.Color(1, 1, 1));
    this.group.add(this.tracerMesh);
    for (let i = 0; i < this.tracerMax; i++) {
      this.tracers.push({
        active: false,
        ax: 0, ay: 0, az: 0, bx: 0, by: 0, bz: 0,
        life: 0, maxLife: 0.06,
        color: new THREE.Color(1, 0.85, 0.5),
        width: 1,
      });
    }
    this._tracerCursor = 0;

    /* ----------------------------- muzzle flash ---------------------------- */
    this.flash = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 0.9),
      new THREE.MeshBasicMaterial({
        map: getPuffTexture(),
        color: 0xffd9a0,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    this.flash.visible = false;
    this.flash.frustumCulled = false;
    this.group.add(this.flash);
    this.flashTime = 0;
    this.flashLight = new THREE.PointLight(0xffcf8a, 0, 16, 2);
    this.group.add(this.flashLight);
    this.flashLightTime = 0;

    /* ------------------------------- markers ------------------------------- */
    this.markers = [];

    this._time = 0;
  }

  /* ------------------------------ particles ------------------------------- */

  _spawnSpark(x, y, z, vx, vy, vz, life, scale = 1, color = 0xffc070) {
    const p = this.sparks[this._sparkCursor];
    this._sparkCursor = (this._sparkCursor + 1) % this.sparkMax;
    p.active = true;
    p.x = x; p.y = y; p.z = z;
    p.vx = vx; p.vy = vy; p.vz = vz;
    p.life = life;
    p.maxLife = life;
    p.scale = scale;
    p.color = color;
  }

  _spawnDust(x, y, z, size, life = 0.8, color = 0x8f8a80) {
    const p = this.dust[this._dustCursor];
    this._dustCursor = (this._dustCursor + 1) % this.dustMax;
    p.active = true;
    p.x = x; p.y = y; p.z = z;
    p.vx = rand(-0.6, 0.6);
    p.vy = rand(0.15, 0.7);
    p.vz = rand(-0.6, 0.6);
    p.life = life;
    p.maxLife = life;
    p.size = size;
    p.grow = 1.8 + Math.random();
    p.color = color;
  }

  muzzleFlash(position, direction, color = 0xffd9a0) {
    this.flash.position.copy(position);
    if (direction) this.flash.position.addScaledVector(direction, 0.16);
    this.flash.rotation.copy(this.camera?.rotation || this.flash.rotation);
    this.flash.scale.setScalar(rand(0.8, 1.25));
    this.flash.material.color.setHex(color);
    this.flash.visible = true;
    this.flashTime = 0.055;
    this.flashLight.position.copy(position);
    this.flashLight.color.setHex(color);
    this.flashLight.intensity = 9;
    this.flashLightTime = 0.06;
    if (direction) {
      for (let i = 0; i < 3; i++) {
        this._spawnSpark(
          position.x,
          position.y,
          position.z,
          direction.x * rand(3, 9) + rand(-1.5, 1.5),
          direction.y * rand(3, 9) + rand(-0.5, 1.6),
          direction.z * rand(3, 9) + rand(-1.5, 1.5),
          rand(0.07, 0.16),
          0.7,
          color,
        );
      }
    }
  }

  tracer(from, to, color = 0xffe1a8, life = 0.055) {
    const t = this.tracers[this._tracerCursor];
    this._tracerCursor = (this._tracerCursor + 1) % this.tracerMax;
    t.active = true;
    t.ax = from.x; t.ay = from.y; t.az = from.z;
    t.bx = to.x; t.by = to.y; t.bz = to.z;
    t.life = life;
    t.maxLife = life;
    t.color.setHex(color);
    t.width = 1;
  }

  impact(point, normal, kind = 'concrete') {
    const n = normal || { x: 0, y: 1, z: 0 };
    const isMetal = kind === 'metal' || kind === 'glass';
    const color = isMetal ? 0xfff0c0 : kind === 'sand' ? 0xd8c8a8 : 0xffb060;
    const count = isMetal ? 7 : 5;
    for (let i = 0; i < count; i++) {
      this._spawnSpark(
        point.x + n.x * 0.05,
        point.y + n.y * 0.05,
        point.z + n.z * 0.05,
        n.x * rand(2, 6) + rand(-2.4, 2.4),
        n.y * rand(1.5, 5) + rand(0.4, 3),
        n.z * rand(2, 6) + rand(-2.4, 2.4),
        rand(0.18, 0.5),
        1,
        color,
      );
    }
    this._spawnDust(
      point.x + n.x * 0.1,
      point.y + n.y * 0.1,
      point.z + n.z * 0.1,
      kind === 'flesh' ? 0.28 : 0.42,
      0.55,
      kind === 'flesh' ? 0x8a2a2a : isMetal ? 0xb8bcc2 : 0x9a938a,
    );
  }

  explosion(point, scale = 1) {
    for (let i = 0; i < 26 * scale; i++) {
      const a = Math.random() * Math.PI * 2;
      const up = rand(1, 8);
      const sp = rand(3, 13) * scale;
      this._spawnSpark(
        point.x,
        point.y + 0.4,
        point.z,
        Math.cos(a) * sp,
        up,
        Math.sin(a) * sp,
        rand(0.25, 0.8),
        rand(1, 2.2) * scale,
        i % 3 === 0 ? 0xffffff : 0xff8a2a,
      );
    }
    for (let i = 0; i < 9 * scale; i++) {
      this._spawnDust(
        point.x + rand(-1.5, 1.5),
        point.y + rand(0.2, 1.6),
        point.z + rand(-1.5, 1.5),
        rand(1.4, 3) * scale,
        rand(0.9, 1.8),
        0x403c38,
      );
    }
    this.flashLight.position.copy(point);
    this.flashLight.position.y += 1;
    this.flashLight.color.setHex(0xff9a40);
    this.flashLight.intensity = 40 * scale;
    this.flashLightTime = 0.35;
  }

  smoke(position, amount = 1) {
    for (let i = 0; i < amount; i++) {
      this._spawnDust(
        position.x + rand(-0.3, 0.3),
        position.y + rand(0.2, 0.9),
        position.z + rand(-0.3, 0.3),
        rand(0.4, 0.9),
        rand(1.2, 2.4),
        0x2c2a28,
      );
    }
  }

  shellCasing(position, direction) {
    this._spawnSpark(
      position.x,
      position.y,
      position.z,
      (direction?.x || 0) * 1.2 + rand(-1.5, 1.5),
      rand(1.4, 2.8),
      (direction?.z || 0) * 1.2 + rand(-1.5, 1.5),
      0.5,
      0.55,
      0xd8b060,
    );
  }

  /* -------------------------------- markers -------------------------------- */

  marker(position, { color = 0xff2e88, radius = 1.7, height = 9, label = '' } = {}) {
    const group = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.82, radius, 40),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    group.add(ring);

    const inner = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.8, 32),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.12,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.05;
    group.add(inner);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.55, radius * 0.95, height, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    beam.position.y = height / 2;
    group.add(beam);

    group.position.copy(position);
    this.group.add(group);
    const markerList = this.markers;
    const entry = {
      group,
      ring,
      inner,
      beam,
      label,
      active: true,
      phase: Math.random() * 10,
      setPosition(v) {
        group.position.copy(v);
      },
      setActive(on) {
        group.visible = !!on;
        entry.active = !!on;
      },
      setColor(hex) {
        ring.material.color.setHex(hex);
        inner.material.color.setHex(hex);
        beam.material.color.setHex(hex);
      },
      dispose() {
        group.removeFromParent();
        ring.geometry.dispose();
        ring.material.dispose();
        inner.geometry.dispose();
        inner.material.dispose();
        beam.geometry.dispose();
        beam.material.dispose();
        const i = markerList.indexOf(entry);
        if (i >= 0) markerList.splice(i, 1);
      },
    };
    this.markers.push(entry);
    return entry;
  }

  clear() {
    for (const m of [...this.markers]) m.dispose();
    for (const s of this.sparks) s.active = false;
    for (const d of this.dust) d.active = false;
    for (const t of this.tracers) t.active = false;
    this.flash.visible = false;
    this.flashLight.intensity = 0;
  }

  /* --------------------------------- update -------------------------------- */

  update(dt) {
    this._time += dt;
    const q = this.camera?.quaternion || _q.identity();

    if (this.flashTime > 0) {
      this.flashTime -= dt;
      if (this.flashTime <= 0) this.flash.visible = false;
    }
    if (this.flashLightTime > 0) {
      this.flashLightTime -= dt;
      this.flashLight.intensity *= Math.max(0, 1 - dt * 22);
      if (this.flashLightTime <= 0) this.flashLight.intensity = 0;
    }

    /* sparks */
    let n = 0;
    for (const p of this.sparks) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy -= 15 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < 0.04) {
        p.y = 0.04;
        p.vy *= -0.32;
        p.vx *= 0.7;
        p.vz *= 0.7;
      }
      const k = p.life / p.maxLife;
      _p.set(p.x, p.y, p.z);
      _dir.set(p.vx, p.vy, p.vz);
      const len = _dir.length() || 1;
      _dir.multiplyScalar(1 / len);
      _q.setFromUnitVectors(UP, _dir);
      _s.set(p.scale, p.scale, p.scale * (0.6 + Math.min(4, len * 0.14)));
      _m.compose(_p, _q, _s);
      this.sparkMesh.setMatrixAt(n, _m);
      _color.setHex(p.color).multiplyScalar(0.35 + k * 0.9);
      this.sparkMesh.setColorAt(n, _color);
      n++;
      if (n >= this.sparkMax) break;
    }
    this.sparkMesh.count = n;
    this.sparkMesh.instanceMatrix.needsUpdate = true;
    if (this.sparkMesh.instanceColor) this.sparkMesh.instanceColor.needsUpdate = true;

    /* dust */
    let dn = 0;
    for (const p of this.dust) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vy *= Math.max(0, 1 - dt * 1.6);
      p.vx *= Math.max(0, 1 - dt * 1.4);
      p.vz *= Math.max(0, 1 - dt * 1.4);
      const k = p.life / p.maxLife;
      const size = p.size * (1 + (1 - k) * p.grow);
      _p.set(p.x, p.y, p.z);
      _s.set(size, size, size);
      _m.compose(_p, q, _s);
      this.dustMesh.setMatrixAt(dn, _m);
      _color.setHex(p.color).multiplyScalar(k * 0.9 + 0.1);
      this.dustMesh.setColorAt(dn, _color);
      dn++;
      if (dn >= this.dustMax) break;
    }
    this.dustMesh.count = dn;
    this.dustMesh.instanceMatrix.needsUpdate = true;
    if (this.dustMesh.instanceColor) this.dustMesh.instanceColor.needsUpdate = true;

    /* tracers */
    let tn = 0;
    for (const t of this.tracers) {
      if (!t.active) continue;
      t.life -= dt;
      if (t.life <= 0) {
        t.active = false;
        continue;
      }
      _p.set((t.ax + t.bx) / 2, (t.ay + t.by) / 2, (t.az + t.bz) / 2);
      _dir.set(t.bx - t.ax, t.by - t.ay, t.bz - t.az);
      const len = _dir.length() || 1;
      _dir.multiplyScalar(1 / len);
      _q.setFromUnitVectors(UP, _dir);
      _s.set(t.width, t.width, len);
      _m.compose(_p, _q, _s);
      this.tracerMesh.setMatrixAt(tn, _m);
      const k = clamp01(t.life / t.maxLife);
      _color.copy(t.color).multiplyScalar(0.4 + k);
      this.tracerMesh.setColorAt(tn, _color);
      tn++;
      if (tn >= this.tracerMax) break;
    }
    this.tracerMesh.count = tn;
    this.tracerMesh.instanceMatrix.needsUpdate = true;
    if (this.tracerMesh.instanceColor) this.tracerMesh.instanceColor.needsUpdate = true;

    /* markers */
    for (const m of this.markers) {
      if (!m.active) continue;
      const pulse = 0.85 + Math.sin(this._time * 3 + m.phase) * 0.12;
      m.ring.scale.setScalar(pulse);
      m.ring.rotation.z += dt * 0.6;
      m.beam.material.opacity = 0.1 + Math.sin(this._time * 2 + m.phase) * 0.04;
    }
  }

  dispose() {
    this.clear();
    this.group.traverse((o) => {
      if (o.isMesh) {
        o.geometry?.dispose?.();
        o.material?.dispose?.();
      }
    });
    this.scene.remove(this.group);
  }
}
