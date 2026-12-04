import * as THREE from 'three';
import type { EffectsAPI } from '../core/types';

/**
 * Pooled visual effects: tracers, muzzle flashes, impacts, decals, particle
 * sprays, explosions, blocky debris and floating damage numbers.
 *
 * Everything is allocated once during construction; spawn functions only
 * toggle pool slots, so sustained fire does not cause GC hitches.
 */

const MAX_SPARKS = 900;
const MAX_SMOKE = 420;
const MAX_TRACERS = 60;
const MAX_DECALS = 80;
const MAX_NUMBERS = 40;
const MAX_CHUNKS = 36;
const MAX_FLASHES = 8;
const MAX_RINGS = 4;

const UP = new THREE.Vector3(0, 1, 0);
const FWD = new THREE.Vector3(0, 0, 1);

/* ------------------------------------------------------------------ */
/* Canvas textures                                                     */
/* ------------------------------------------------------------------ */

function makeCanvas(w: number, h: number): { c: HTMLCanvasElement; g: CanvasRenderingContext2D } {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) throw new Error('2D canvas context unavailable');
  return { c, g };
}

function toTexture(c: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

function radialTexture(size = 64, inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)'): THREE.CanvasTexture {
  const { c, g } = makeCanvas(size, size);
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, inner);
  grd.addColorStop(0.45, inner);
  grd.addColorStop(1, outer);
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  return toTexture(c);
}

function starTexture(size = 128): THREE.CanvasTexture {
  const { c, g } = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;
  const glow = g.createRadialGradient(cx, cy, 0, cx, cy, size / 2);
  glow.addColorStop(0, 'rgba(255,255,240,1)');
  glow.addColorStop(0.18, 'rgba(255,238,190,0.95)');
  glow.addColorStop(0.5, 'rgba(255,190,90,0.28)');
  glow.addColorStop(1, 'rgba(255,150,50,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, size, size);
  // Four-point flare.
  g.translate(cx, cy);
  for (let i = 0; i < 4; i++) {
    g.rotate(Math.PI / 2);
    const grad = g.createLinearGradient(0, 0, cx, 0);
    grad.addColorStop(0, 'rgba(255,245,220,0.95)');
    grad.addColorStop(1, 'rgba(255,200,110,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, -size * 0.022);
    g.lineTo(cx * 0.98, 0);
    g.lineTo(0, size * 0.022);
    g.closePath();
    g.fill();
  }
  return toTexture(c);
}

function smokeTexture(size = 96): THREE.CanvasTexture {
  const { c, g } = makeCanvas(size, size);
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, 'rgba(255,255,255,0.9)');
  grd.addColorStop(0.4, 'rgba(255,255,255,0.35)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  return toTexture(c);
}

/* ------------------------------------------------------------------ */
/* Particle pool                                                       */
/* ------------------------------------------------------------------ */

interface Particle {
  live: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  max: number;
  s0: number;
  s1: number;
  a0: number;
  drag: number;
  gravity: number;
  c0: THREE.Color;
  c1: THREE.Color;
}

const PARTICLE_VERT = /* glsl */ `
  attribute float asize;
  attribute float aalpha;
  attribute vec3 acolor;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vColor = acolor;
    vAlpha = aalpha;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(asize * (520.0 / max(0.05, -mv.z)), 1.0, 190.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  uniform float uSoft;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, uSoft, d) * vAlpha;
    if (a <= 0.003) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

class ParticlePool {
  readonly points: THREE.Points;
  private parts: Particle[] = [];
  private cursor = 0;
  private liveCount = 0;
  private posAttr: THREE.BufferAttribute;
  private colAttr: THREE.BufferAttribute;
  private sizeAttr: THREE.BufferAttribute;
  private alphaAttr: THREE.BufferAttribute;
  private positions: Float32Array;
  private colors: Float32Array;
  private sizes: Float32Array;
  private alphas: Float32Array;
  private material: THREE.ShaderMaterial;

  constructor(
    private capacity: number,
    blending: THREE.Blending,
    soft = 0.12,
    private zOrder = 30,
  ) {
    this.positions = new Float32Array(capacity * 3);
    this.colors = new Float32Array(capacity * 3);
    this.sizes = new Float32Array(capacity);
    this.alphas = new Float32Array(capacity);

    const geo = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage);
    this.colAttr = new THREE.BufferAttribute(this.colors, 3).setUsage(THREE.DynamicDrawUsage);
    this.sizeAttr = new THREE.BufferAttribute(this.sizes, 1).setUsage(THREE.DynamicDrawUsage);
    this.alphaAttr = new THREE.BufferAttribute(this.alphas, 1).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', this.posAttr);
    geo.setAttribute('acolor', this.colAttr);
    geo.setAttribute('asize', this.sizeAttr);
    geo.setAttribute('aalpha', this.alphaAttr);
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);

    this.material = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      uniforms: { uSoft: { value: soft } },
      transparent: true,
      depthWrite: false,
      blending,
    });

    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = zOrder;

    for (let i = 0; i < capacity; i++) {
      this.parts.push({
        live: false,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        life: 0,
        max: 1,
        s0: 0.1,
        s1: 0.1,
        a0: 1,
        drag: 0,
        gravity: 0,
        c0: new THREE.Color(1, 1, 1),
        c1: new THREE.Color(1, 1, 1),
      });
    }
  }

  spawn(opts: {
    pos: THREE.Vector3;
    vel: THREE.Vector3;
    life: number;
    size: number;
    sizeEnd?: number;
    color: THREE.ColorRepresentation;
    colorEnd?: THREE.ColorRepresentation;
    alpha?: number;
    drag?: number;
    gravity?: number;
  }): void {
    const p = this.parts[this.cursor];
    this.cursor = (this.cursor + 1) % this.capacity;
    if (!p.live) this.liveCount++;
    p.live = true;
    p.pos.copy(opts.pos);
    p.vel.copy(opts.vel);
    p.life = opts.life;
    p.max = opts.life;
    p.s0 = opts.size;
    p.s1 = opts.sizeEnd ?? opts.size;
    p.a0 = opts.alpha ?? 1;
    p.drag = opts.drag ?? 1.8;
    p.gravity = opts.gravity ?? 12;
    p.c0.set(opts.color);
    p.c1.set(opts.colorEnd ?? opts.color);
  }

  update(dt: number): void {
    if (this.liveCount === 0) return;
    let live = 0;
    const pos = this.positions;
    const col = this.colors;
    const siz = this.sizes;
    const alp = this.alphas;
    for (let i = 0; i < this.capacity; i++) {
      const p = this.parts[i];
      const i3 = i * 3;
      if (!p.live) {
        alp[i] = 0;
        continue;
      }
      p.life -= dt;
      if (p.life <= 0) {
        p.live = false;
        alp[i] = 0;
        continue;
      }
      live++;
      const damp = Math.max(0, 1 - p.drag * dt);
      p.vel.multiplyScalar(damp);
      p.vel.y -= p.gravity * dt;
      p.pos.addScaledVector(p.vel, dt);

      const t = 1 - p.life / p.max;
      const fadeIn = Math.min(1, t / 0.08);
      const fadeOut = Math.min(1, p.life / (p.max * 0.42));
      const alpha = p.a0 * fadeIn * fadeOut;
      const size = p.s0 + (p.s1 - p.s0) * Math.sqrt(t);

      pos[i3] = p.pos.x;
      pos[i3 + 1] = p.pos.y;
      pos[i3 + 2] = p.pos.z;
      col[i3] = p.c0.r + (p.c1.r - p.c0.r) * t;
      col[i3 + 1] = p.c0.g + (p.c1.g - p.c0.g) * t;
      col[i3 + 2] = p.c0.b + (p.c1.b - p.c0.b) * t;
      siz[i] = size;
      alp[i] = alpha;
    }
    this.liveCount = live;
    this.posAttr.needsUpdate = true;
    this.colAttr.needsUpdate = true;
    this.sizeAttr.needsUpdate = true;
    this.alphaAttr.needsUpdate = true;
  }

  dispose(): void {
    this.points.geometry.dispose();
    this.material.dispose();
  }
}

/* ------------------------------------------------------------------ */
/* Effects                                                             */
/* ------------------------------------------------------------------ */

interface TracerSlot {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  life: number;
  max: number;
  width: number;
}

interface DecalSlot {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  life: number;
  max: number;
  baseOpacity: number;
}

interface NumberSlot {
  sprite: THREE.Sprite;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
  life: number;
  max: number;
  spread: THREE.Vector3;
}

interface FlashSlot {
  sprite: THREE.Sprite;
  mat: THREE.SpriteMaterial;
  life: number;
  max: number;
  scale: number;
}

interface ChunkSlot {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  spin: THREE.Vector3;
  life: number;
  max: number;
  size: number;
}

interface RingSlot {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  life: number;
  max: number;
  radius: number;
}

const tmpV = new THREE.Vector3();
const tmpV2 = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();
const tmpColor = new THREE.Color();

export class Effects implements EffectsAPI {
  private sparks: ParticlePool;
  private smoke: ParticlePool;
  private tracers: TracerSlot[] = [];
  private decals: DecalSlot[] = [];
  private numbers: NumberSlot[] = [];
  private flashes: FlashSlot[] = [];
  private chunks: ChunkSlot[] = [];
  private rings: RingSlot[] = [];

  private muzzleLight: THREE.PointLight;
  private boomLight: THREE.PointLight;
  private tracerCursor = 0;
  private decalCursor = 0;
  private numberCursor = 0;
  private flashCursor = 0;
  private chunkCursor = 0;
  private ringCursor = 0;

  private starTex: THREE.CanvasTexture;
  private smokeTex: THREE.CanvasTexture;
  private decalTex: THREE.CanvasTexture;
  private tracerGeo: THREE.CylinderGeometry;
  private decalGeo: THREE.PlaneGeometry;
  private chunkGeo: THREE.BoxGeometry;
  private ringGeo: THREE.RingGeometry;
  private shellGeo: THREE.SphereGeometry;
  private shellMat: THREE.MeshBasicMaterial;
  private shellMesh: THREE.Mesh;
  private shellLife = 0;
  private shellMax = 0.22;
  private shellRadius = 1;

  private chunkMats: THREE.MeshStandardMaterial[];

  constructor(private scene: THREE.Scene) {
    this.sparks = new ParticlePool(MAX_SPARKS, THREE.AdditiveBlending, 0.06, 32);
    this.smoke = new ParticlePool(MAX_SMOKE, THREE.NormalBlending, 0.02, 31);
    this.starTex = starTexture();
    this.smokeTex = smokeTexture();
    this.decalTex = radialTexture(64, 'rgba(255,255,255,0.95)', 'rgba(255,255,255,0)');

    this.tracerGeo = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true);
    this.decalGeo = new THREE.PlaneGeometry(1, 1);
    this.chunkGeo = new THREE.BoxGeometry(1, 1, 1);
    this.ringGeo = new THREE.RingGeometry(0.82, 1, 48);
    this.shellGeo = new THREE.SphereGeometry(1, 20, 14);
    this.shellMat = new THREE.MeshBasicMaterial({
      color: 0xffb764,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.shellMesh = new THREE.Mesh(this.shellGeo, this.shellMat);
    this.shellMesh.visible = false;
    this.shellMesh.renderOrder = 28;
    this.scene.add(this.shellMesh);

    this.chunkMats = [
      new THREE.MeshStandardMaterial({ color: 0xd94b3f, roughness: 0.75 }),
      new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0x2e3440, roughness: 0.8 }),
    ];

    for (let i = 0; i < MAX_TRACERS; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffe9b0,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(this.tracerGeo, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.renderOrder = 26;
      this.scene.add(mesh);
      this.tracers.push({ mesh, mat, life: 0, max: 1, width: 0.02 });
    }

    for (let i = 0; i < MAX_DECALS; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.decalTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
      });
      const mesh = new THREE.Mesh(this.decalGeo, mat);
      mesh.visible = false;
      mesh.renderOrder = 5;
      this.scene.add(mesh);
      this.decals.push({ mesh, mat, life: 0, max: 12, baseOpacity: 0.5 });
    }

    for (let i = 0; i < MAX_NUMBERS; i++) {
      const { c, g } = makeCanvas(256, 128);
      const tex = toTexture(c);
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        opacity: 0,
        sizeAttenuation: true,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      sprite.renderOrder = 100;
      sprite.scale.set(0.62, 0.31, 1);
      this.scene.add(sprite);
      this.numbers.push({ sprite, canvas: c, ctx: g, tex, life: 0, max: 0.85, spread: new THREE.Vector3() });
    }

    for (let i = 0; i < MAX_FLASHES; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.starTex,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0,
        rotation: Math.random() * Math.PI * 2,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      sprite.renderOrder = 27;
      this.scene.add(sprite);
      this.flashes.push({ sprite, mat, life: 0, max: 0.05, scale: 0.5 });
    }

    for (let i = 0; i < MAX_CHUNKS; i++) {
      const mesh = new THREE.Mesh(this.chunkGeo, this.chunkMats[i % this.chunkMats.length]);
      mesh.visible = false;
      mesh.castShadow = false;
      this.scene.add(mesh);
      this.chunks.push({
        mesh,
        vel: new THREE.Vector3(),
        spin: new THREE.Vector3(),
        life: 0,
        max: 1.4,
        size: 0.18,
      });
    }

    for (let i = 0; i < MAX_RINGS; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffd9a0,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(this.ringGeo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.visible = false;
      mesh.renderOrder = 29;
      this.scene.add(mesh);
      this.rings.push({ mesh, mat, life: 0, max: 0.4, radius: 3 });
    }

    this.muzzleLight = new THREE.PointLight(0xffd9a0, 0, 14, 2);
    this.muzzleLight.castShadow = false;
    this.scene.add(this.muzzleLight);

    this.boomLight = new THREE.PointLight(0xff9a44, 0, 42, 2);
    this.boomLight.castShadow = false;
    this.scene.add(this.boomLight);
  }

  /* ---------------------------------------------------------------- */

  tracer(from: THREE.Vector3, to: THREE.Vector3, color = 0xffe9b0, width = 0.022): void {
    tmpV.subVectors(to, from);
    const len = tmpV.length();
    if (len < 0.02) return;
    const slot = this.tracers[this.tracerCursor];
    this.tracerCursor = (this.tracerCursor + 1) % this.tracers.length;
    tmpV.multiplyScalar(1 / len);
    slot.mesh.position.copy(from).addScaledVector(tmpV, len * 0.5);
    tmpQ.setFromUnitVectors(UP, tmpV);
    slot.mesh.quaternion.copy(tmpQ);
    slot.mesh.scale.set(width, len, width);
    slot.mesh.visible = true;
    slot.mat.color.set(color);
    slot.mat.opacity = 0.95;
    slot.life = 0.055;
    slot.max = 0.055;
    slot.width = width;
  }

  muzzleFlash(pos: THREE.Vector3, dir: THREE.Vector3, scale: number): void {
    const slot = this.flashes[this.flashCursor];
    this.flashCursor = (this.flashCursor + 1) % this.flashes.length;
    slot.sprite.position.copy(pos).addScaledVector(dir, 0.05);
    slot.sprite.scale.setScalar(scale);
    slot.sprite.material.rotation = Math.random() * Math.PI * 2;
    slot.mat.opacity = 1;
    slot.sprite.visible = true;
    slot.life = 0.05;
    slot.max = 0.05;
    slot.scale = scale;

    this.muzzleLight.position.copy(pos);
    this.muzzleLight.intensity = 9 * Math.min(2.4, scale);

    for (let i = 0; i < 3; i++) {
      tmpV.set((Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7).add(dir);
      this.smoke.spawn({
        pos,
        vel: tmpV.clone().multiplyScalar(0.7 + Math.random()),
        life: 0.28 + Math.random() * 0.2,
        size: 0.06,
        sizeEnd: 0.24,
        color: 0xc8c8c8,
        alpha: 0.22,
        drag: 2.6,
        gravity: -0.6,
      });
    }
  }

  impact(point: THREE.Vector3, normal: THREE.Vector3, kind: 'world' | 'flesh' | 'metal' | 'glass'): void {
    const n = normal.lengthSq() > 0.0001 ? normal : UP;
    const count = kind === 'metal' ? 14 : kind === 'glass' ? 12 : kind === 'flesh' ? 8 : 7;

    for (let i = 0; i < count; i++) {
      tmpV.set(
        n.x + (Math.random() - 0.5) * 1.1,
        n.y + (Math.random() - 0.5) * 1.1 + 0.25,
        n.z + (Math.random() - 0.5) * 1.1,
      ).normalize();
      const speed = 2.2 + Math.random() * (kind === 'metal' ? 9 : 5);
      const color =
        kind === 'metal' ? 0xffd27a : kind === 'glass' ? 0xbfe9ff : kind === 'flesh' ? 0xd1352c : 0xcfc9c0;
      this.sparks.spawn({
        pos: point,
        vel: tmpV.clone().multiplyScalar(speed),
        life: 0.18 + Math.random() * 0.35,
        size: 0.035 + Math.random() * 0.045,
        sizeEnd: 0.004,
        color,
        colorEnd: kind === 'metal' ? 0xff6a00 : 0x777777,
        alpha: 1,
        drag: 2.2,
        gravity: 14,
      });
    }

    if (kind === 'world' || kind === 'glass') {
      for (let i = 0; i < 4; i++) {
        tmpV.copy(n).multiplyScalar(0.6 + Math.random() * 0.9);
        tmpV.x += (Math.random() - 0.5) * 0.7;
        tmpV.z += (Math.random() - 0.5) * 0.7;
        tmpV.y += Math.random() * 0.5;
        this.smoke.spawn({
          pos: point,
          vel: tmpV,
          life: 0.4 + Math.random() * 0.35,
          size: 0.12,
          sizeEnd: 0.5,
          color: kind === 'glass' ? 0xd8eef7 : 0xbfbcb6,
          alpha: 0.35,
          drag: 2.4,
          gravity: -0.4,
        });
      }
    }

    if (kind === 'flesh') {
      this.blood(point, n);
    }

    // Decal
    const slot = this.decals[this.decalCursor];
    this.decalCursor = (this.decalCursor + 1) % this.decals.length;
    slot.mesh.position.copy(point).addScaledVector(n, 0.012);
    tmpQ.setFromUnitVectors(FWD, n);
    slot.mesh.quaternion.copy(tmpQ);
    const size = kind === 'flesh' ? 0.26 : 0.2 + Math.random() * 0.1;
    slot.mesh.scale.setScalar(size);
    slot.mesh.rotateZ(Math.random() * Math.PI * 2);
    slot.mat.color.set(kind === 'flesh' ? 0x7a1410 : kind === 'metal' ? 0x2a2620 : 0x565049);
    slot.baseOpacity = kind === 'flesh' ? 0.55 : 0.4;
    slot.mat.opacity = slot.baseOpacity;
    slot.life = 10 + Math.random() * 4;
    slot.max = slot.life;
    slot.mesh.visible = true;
  }

  private bloodEnabled = true;
  private numbersEnabled = true;

  setBloodEnabled(on: boolean): void {
    this.bloodEnabled = on;
  }

  setNumbersEnabled(on: boolean): void {
    this.numbersEnabled = on;
  }

  blood(point: THREE.Vector3, dir: THREE.Vector3): void {
    if (!this.bloodEnabled) return;
    for (let i = 0; i < 10; i++) {
      tmpV.set(
        dir.x + (Math.random() - 0.5) * 1.4,
        dir.y + (Math.random() - 0.2) * 1.4,
        dir.z + (Math.random() - 0.5) * 1.4,
      ).normalize();
      this.smoke.spawn({
        pos: point,
        vel: tmpV.clone().multiplyScalar(1.6 + Math.random() * 3.4),
        life: 0.32 + Math.random() * 0.3,
        size: 0.06 + Math.random() * 0.05,
        sizeEnd: 0.14,
        color: 0x9e1712,
        colorEnd: 0x53100c,
        alpha: 0.85,
        drag: 2.6,
        gravity: 9,
      });
    }
  }

  explosion(point: THREE.Vector3, radius: number): void {
    this.shellMesh.position.copy(point);
    this.shellMesh.scale.setScalar(0.4);
    this.shellMat.opacity = 0.85;
    this.shellMesh.visible = true;
    this.shellLife = 0.22;
    this.shellMax = 0.22;
    this.shellRadius = radius;

    for (let i = 0; i < 80; i++) {
      tmpV.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).normalize();
      const speed = 4 + Math.random() * 20;
      this.sparks.spawn({
        pos: point,
        vel: tmpV.clone().multiplyScalar(speed),
        life: 0.25 + Math.random() * 0.6,
        size: 0.05 + Math.random() * 0.09,
        sizeEnd: 0.005,
        color: 0xffd08a,
        colorEnd: 0xff4a00,
        alpha: 1,
        drag: 1.1,
        gravity: 15,
      });
    }
    for (let i = 0; i < 26; i++) {
      tmpV.set(Math.random() * 2 - 1, Math.random() * 1.6, Math.random() * 2 - 1);
      this.smoke.spawn({
        pos: point,
        vel: tmpV.multiplyScalar(1.6 + Math.random() * 3.2),
        life: 0.7 + Math.random() * 0.8,
        size: 0.5,
        sizeEnd: 2.8,
        color: 0x6b6862,
        colorEnd: 0x3a3835,
        alpha: 0.4,
        drag: 1.6,
        gravity: -1.2,
      });
    }
    for (let i = 0; i < 12; i++) {
      this.spawnChunk(point, 6 + Math.random() * 9, 0.16 + Math.random() * 0.2);
    }

    const ring = this.rings[this.ringCursor];
    this.ringCursor = (this.ringCursor + 1) % this.rings.length;
    ring.mesh.position.set(point.x, point.y + 0.06, point.z);
    ring.mesh.scale.setScalar(0.6);
    ring.mat.opacity = 0.85;
    ring.mesh.visible = true;
    ring.life = 0.45;
    ring.max = 0.45;
    ring.radius = radius * 1.5;

    this.boomLight.position.copy(point);
    this.boomLight.intensity = 90;
  }

  killBurst(point: THREE.Vector3): void {
    for (let i = 0; i < 22; i++) {
      tmpV.set(Math.random() * 2 - 1, Math.random() * 1.8, Math.random() * 2 - 1).normalize();
      this.sparks.spawn({
        pos: point,
        vel: tmpV.clone().multiplyScalar(2 + Math.random() * 7),
        life: 0.4 + Math.random() * 0.5,
        size: 0.04 + Math.random() * 0.07,
        sizeEnd: 0.006,
        color: 0xffffff,
        colorEnd: 0xff6a6a,
        alpha: 1,
        drag: 1.6,
        gravity: 12,
      });
    }
    for (let i = 0; i < 10; i++) {
      tmpV.set(Math.random() * 2 - 1, Math.random() * 1.6, Math.random() * 2 - 1);
      this.smoke.spawn({
        pos: point,
        vel: tmpV.multiplyScalar(2.4),
        life: 0.5 + Math.random() * 0.4,
        size: 0.25,
        sizeEnd: 0.9,
        color: 0xb01818,
        colorEnd: 0x4a0a0a,
        alpha: 0.45,
        drag: 2,
        gravity: 2.5,
      });
    }
    for (let i = 0; i < 10; i++) {
      this.spawnChunk(point, 3 + Math.random() * 5, 0.1 + Math.random() * 0.14);
    }
  }

  damageNumber(point: THREE.Vector3, amount: number, crit: boolean): void {
    if (!this.numbersEnabled) return;
    const slot = this.numbers[this.numberCursor];
    this.numberCursor = (this.numberCursor + 1) % this.numbers.length;
    const text = String(Math.max(1, Math.round(amount)));
    const g = slot.ctx;
    g.clearRect(0, 0, slot.canvas.width, slot.canvas.height);
    g.font = `900 ${crit ? 100 : 82}px "Arial Black", "Arial Bold", Arial, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 16;
    g.strokeStyle = 'rgba(0,0,0,0.75)';
    g.strokeText(text, 128, 66);
    g.fillStyle = crit ? '#ffd93d' : '#ffffff';
    g.fillText(text, 128, 66);
    slot.tex.needsUpdate = true;

    slot.sprite.position.copy(point);
    slot.spread.set((Math.random() - 0.5) * 0.35, Math.random() * 0.2, (Math.random() - 0.5) * 0.35);
    slot.sprite.scale.set(crit ? 0.86 : 0.62, crit ? 0.43 : 0.31, 1);
    (slot.sprite.material as THREE.SpriteMaterial).opacity = 1;
    slot.sprite.visible = true;
    slot.life = 0.85;
    slot.max = 0.85;
  }

  private spawnChunk(point: THREE.Vector3, speed: number, size: number): void {
    const slot = this.chunks[this.chunkCursor];
    this.chunkCursor = (this.chunkCursor + 1) % this.chunks.length;
    slot.mesh.position.copy(point).add(
      tmpV2.set((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.4),
    );
    slot.mesh.scale.setScalar(size);
    slot.mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    slot.vel.set(Math.random() * 2 - 1, Math.random() * 1.4 + 0.2, Math.random() * 2 - 1).normalize().multiplyScalar(speed);
    slot.spin.set((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18);
    slot.mesh.visible = true;
    slot.life = 1.2 + Math.random() * 0.6;
    slot.max = slot.life;
    slot.size = size;
  }

  /* ---------------------------------------------------------------- */

  update(dt: number, _camera: THREE.Camera): void {
    const d = Math.min(dt, 0.05);

    this.sparks.update(d);
    this.smoke.update(d);

    for (const t of this.tracers) {
      if (t.life <= 0) continue;
      t.life -= d;
      const k = Math.max(0, t.life / t.max);
      t.mat.opacity = 0.95 * k;
      t.mesh.scale.x = t.width * (0.35 + k * 0.9);
      t.mesh.scale.z = t.width * (0.35 + k * 0.9);
      if (t.life <= 0) t.mesh.visible = false;
    }

    for (const dec of this.decals) {
      if (dec.life <= 0) continue;
      dec.life -= d;
      const k = Math.max(0, Math.min(1, dec.life / 1.2));
      dec.mat.opacity = dec.baseOpacity * k;
      if (dec.life <= 0) dec.mesh.visible = false;
    }

    for (const n of this.numbers) {
      if (n.life <= 0) continue;
      n.life -= d;
      const k = Math.max(0, n.life / n.max);
      n.sprite.position.y += d * 1.15;
      n.sprite.position.x += d * n.spread.x;
      n.sprite.position.z += d * n.spread.z;
      const mat = n.sprite.material as THREE.SpriteMaterial;
      mat.opacity = k > 0.6 ? 1 : k / 0.6;
      if (n.life <= 0) n.sprite.visible = false;
    }

    for (const f of this.flashes) {
      if (f.life <= 0) continue;
      f.life -= d;
      f.mat.opacity = Math.max(0, f.life / f.max);
      f.sprite.visible = f.life > 0;
    }

    for (const c of this.chunks) {
      if (c.life <= 0) continue;
      c.life -= d;
      c.vel.y -= 22 * d;
      c.vel.multiplyScalar(1 - 0.6 * d);
      c.mesh.position.addScaledVector(c.vel, d);
      c.mesh.rotation.x += c.spin.x * d;
      c.mesh.rotation.y += c.spin.y * d;
      c.mesh.rotation.z += c.spin.z * d;
      const k = Math.max(0, c.life / 0.4);
      c.mesh.scale.setScalar(c.size * Math.min(1, k));
      if (c.life <= 0) c.mesh.visible = false;
    }

    for (const r of this.rings) {
      if (r.life <= 0) continue;
      r.life -= d;
      const t = 1 - r.life / r.max;
      const s = 0.5 + t * r.radius;
      r.mesh.scale.setScalar(s);
      r.mat.opacity = 0.85 * (1 - t) * (1 - t);
      if (r.life <= 0) r.mesh.visible = false;
    }

    if (this.shellLife > 0) {
      this.shellLife -= d;
      const t = 1 - this.shellLife / this.shellMax;
      this.shellMesh.scale.setScalar(0.4 + t * this.shellRadius);
      this.shellMat.opacity = 0.85 * (1 - t) * (1 - t);
      if (this.shellLife <= 0) this.shellMesh.visible = false;
    }

    if (this.muzzleLight.intensity > 0.02) {
      this.muzzleLight.intensity *= Math.exp(-d * 55);
    } else {
      this.muzzleLight.intensity = 0;
    }
    if (this.boomLight.intensity > 0.02) {
      this.boomLight.intensity *= Math.exp(-d * 9);
    } else {
      this.boomLight.intensity = 0;
    }
  }

  dispose(): void {
    this.scene.remove(this.shellMesh, this.muzzleLight, this.boomLight);
    this.shellGeo.dispose();
    this.shellMat.dispose();
    this.sparks.dispose();
    this.smoke.dispose();
    this.starTex.dispose();
    this.smokeTex.dispose();
    this.decalTex.dispose();
    this.tracerGeo.dispose();
    this.decalGeo.dispose();
    this.chunkGeo.dispose();
    this.ringGeo.dispose();
    this.chunkMats.forEach((m) => m.dispose());

    for (const t of this.tracers) {
      this.scene.remove(t.mesh);
      t.mat.dispose();
    }
    for (const d of this.decals) {
      this.scene.remove(d.mesh);
      d.mat.dispose();
    }
    for (const n of this.numbers) {
      this.scene.remove(n.sprite);
      n.tex.dispose();
      (n.sprite.material as THREE.SpriteMaterial).dispose();
    }
    for (const f of this.flashes) {
      this.scene.remove(f.sprite);
      f.mat.dispose();
    }
    for (const c of this.chunks) this.scene.remove(c.mesh);
    for (const r of this.rings) {
      this.scene.remove(r.mesh);
      r.mat.dispose();
    }
  }
}

export function createEffects(scene: THREE.Scene): Effects {
  return new Effects(scene);
}
