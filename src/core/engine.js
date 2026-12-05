/**
 * Engine core: renderer, camera, quality presets, post-processing, sky and the
 * main frame loop. Subsystems register themselves and are updated in order.
 */
import * as THREE from 'three';
import { bus } from './events.js';
import { clamp } from './mathx.js';
import { createPostFX } from './postfx.js';
import { createSky } from './sky.js';

export const QUALITY = {
  low: {
    label: 'Performance',
    pixelRatio: 1,
    shadows: false,
    shadowSize: 1024,
    shadowDistance: 90,
    bloom: false,
    rain: false,
    traffic: 24,
    peds: 26,
    lod: 420,
    lights: 4,
  },
  medium: {
    label: 'Balanced',
    // 1:1 pixels at 1080p: the single biggest lever for a mid-range laptop.
    pixelRatio: 1,
    shadows: true,
    // 1536 keeps soft noon contact shadows at 120 m without paying 2048² fill
    // on the Balanced preset; High/Ultra still get 2048/4096.
    shadowSize: 1536,
    shadowDistance: 120,
    bloom: true,
    rain: true,
    traffic: 46,
    peds: 80,
    lod: 680,
    lights: 6,
  },
  high: {
    label: 'High',
    pixelRatio: 1.25,
    shadows: true,
    shadowSize: 2048,
    shadowDistance: 170,
    bloom: true,
    rain: true,
    traffic: 60,
    peds: 96,
    lod: 900,
    lights: 10,
  },
  ultra: {
    label: 'Ultra',
    pixelRatio: 1.5,
    shadows: true,
    shadowSize: 4096,
    shadowDistance: 220,
    bloom: true,
    rain: true,
    traffic: 68,
    peds: 116,
    lod: 1300,
    lights: 12,
  },
};

class Engine {
  constructor() {
    this.canvas = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.composer = null;
    this.sky = null;
    this.postfx = null;
    this.systems = [];
    this.running = false;
    this.paused = false;
    this.quality = 'high';
    this.settings = QUALITY.high;
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.frame = 0;
    this._fpsAccum = 0;
    this._fpsFrames = 0;
    this._adaptAccum = 0;
    this._adaptFrames = 0;
    this._adaptCooldown = 6;
    this.autoQuality = true;
    // World systems (water LOD, light pools) must follow every quality change,
    // including the adaptive step-down and the benchmark harness.
    this.onQualityChange = null;
    this._onResize = () => this.resize();
    this._raf = 0;
    this.stats = { fps: 60, frameMs: 16.6, cpuMs: 0, drawCalls: 0, triangles: 0 };
  }

  async init({ canvas, quality = 'high' }) {
    this.canvas = canvas;
    this.quality = QUALITY[quality] ? quality : 'high';
    this.settings = QUALITY[this.quality];

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'high-performance',
      stencil: false,
      alpha: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.settings.pixelRatio));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = this.settings.shadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.info.autoReset = false;
    this.renderer = renderer;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.15, 3200);
    this.camera.position.set(0, 24, 40);

    this.sky = createSky(this.scene, renderer, { quality: this.quality });
    this.postfx = createPostFX(renderer, this.scene, this.camera, {
      quality: this.quality,
      bloom: this.settings.bloom,
    });
    this.composer = this.postfx.composer;

    window.addEventListener('resize', this._onResize);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.clock.stop();
      else this.clock.start();
    });

    return this;
  }

  addSystem(system, priority = 0) {
    system._priority = priority;
    this.systems.push(system);
    this.systems.sort((a, b) => a._priority - b._priority);
    return () => this.removeSystem(system);
  }

  removeSystem(system) {
    const i = this.systems.indexOf(system);
    if (i >= 0) this.systems.splice(i, 1);
  }

  setQuality(q) {
    if (!QUALITY[q]) return;
    this.quality = q;
    this.settings = QUALITY[q];
    const dpr = Math.min(window.devicePixelRatio || 1, this.settings.pixelRatio);
    this.renderer.setPixelRatio(dpr);
    this.renderer.shadowMap.enabled = this.settings.shadows;
    this.renderer.shadowMap.needsUpdate = true;
    this.sky?.setQuality?.(this.settings);
    // PostFX needs the preset NAME, not the settings object: AO intensity,
    // FXAA and bloom are keyed by name, and passing the object left Performance
    // running the full AO pass.
    this.postfx?.setQuality?.(q);
    this.resize();
    this.onQualityChange?.(q, this.settings);
    bus.emit('engine:quality', { quality: q, settings: this.settings });
  }

  resize() {
    if (!this.renderer) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.postfx?.setSize?.(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.settings.pixelRatio));
  }

  setPaused(paused) {
    this.paused = paused;
    if (paused) this.clock.stop();
    else this.clock.start();
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.start();
    const loop = () => {
      if (!this.running) return;
      this._raf = requestAnimationFrame(loop);
      this.tick();
    };
    this._raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this._raf);
  }

  tick() {
    const raw = this.clock.getDelta();
    const dt = clamp(raw, 0.0001, 0.05);
    if (!this.paused) {
      this.elapsed += dt;
      this.frame++;
      // CPU cost of the simulation, separate from GPU frame time: this is the
      // number that tells you whether the game logic can carry 60 fps even on
      // a weak GPU.
      const cpuStart = performance.now();
      for (const s of this.systems) {
        try {
          s.update?.(dt, this);
        } catch (err) {
          console.error('[engine] system failed', s?.constructor?.name, err);
        }
      }
      this.sky?.update?.(dt, this.camera, this.elapsed);
      this.stats.cpuMs = performance.now() - cpuStart;
    }

    this.renderer.info.reset();
    if (this.postfx) this.postfx.render(dt, this.elapsed);
    else this.renderer.render(this.scene, this.camera);

    this.stats.drawCalls = this.renderer.info.render.calls;
    this.stats.triangles = this.renderer.info.render.triangles;

    this._fpsAccum += raw;
    this._fpsFrames++;
    if (this._fpsAccum >= 0.5) {
      this.stats.fps = Math.round(this._fpsFrames / this._fpsAccum);
      this.stats.frameMs = (this._fpsAccum / this._fpsFrames) * 1000;
      this._fpsAccum = 0;
      this._fpsFrames = 0;
      bus.emit('engine:fps', this.stats);
    }

    // Adaptive quality: step down once if the GPU is clearly struggling.
    if (this.autoQuality && !this.paused) {
      this._adaptAccum += raw;
      this._adaptFrames++;
      if (this._adaptAccum > 3) {
        const fps = this._adaptFrames / this._adaptAccum;
        this._adaptAccum = 0;
        this._adaptFrames = 0;
        if (this._adaptCooldown > 0) this._adaptCooldown -= 3;
        else if (fps < 34 && this.quality !== 'low') {
          const order = ['ultra', 'high', 'medium', 'low'];
          const next = order[Math.min(order.length - 1, order.indexOf(this.quality) + 1)];
          console.warn(`[engine] ${fps.toFixed(0)} fps, stepping quality ${this.quality} -> ${next}`);
          this.setQuality(next);
          this._adaptCooldown = 8;
          bus.emit('hud:toast', {
            title: 'Performance mode',
            text: `Graphics set to ${QUALITY[next].label}`,
            icon: 'gear',
          });
        }
      }
    }
  }
}

export const engine = new Engine();
