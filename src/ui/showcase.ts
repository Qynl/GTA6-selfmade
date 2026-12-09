import * as THREE from 'three';
import type { SkinDef } from '../core/progression';
import type { WrapDef } from '../core/armory';
import type { WeaponId } from '../core/types';
import { createShowcaseModel, type ShowcaseModel } from '../weapons/viewmodels';

/**
 * A small studio renderer used by the armory stage. It builds the same
 * procedural weapon models the first-person viewmodel uses, with the equipped
 * finish applied, then shows them on a turntable.
 */
export class SkinShowcase {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(30, 1.4, 0.01, 40);
  private readonly turntable = new THREE.Group();
  private readonly rimLight: THREE.DirectionalLight;
  private readonly environment: THREE.CanvasTexture;
  private host: HTMLElement | null = null;
  private observer: ResizeObserver | null = null;
  private model: ShowcaseModel | null = null;
  private glowMats: THREE.MeshStandardMaterial[] = [];
  private key = '';
  private modelWidth = 0.9;
  private modelHeight = 0.4;
  private raf = 0;
  private last = 0;
  private clock = 0;

  constructor() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.domElement.className = 'showcase-canvas';
    this.renderer.domElement.setAttribute('aria-hidden', 'true');

    this.environment = studioEnvironment();
    this.scene.environment = this.environment;
    this.scene.add(this.turntable);

    this.scene.add(new THREE.HemisphereLight(0xd8ecff, 0x080b11, 1.55));
    const key = new THREE.DirectionalLight(0xfff2dc, 3.2);
    key.position.set(2.4, 3.4, 3.2);
    this.scene.add(key);
    const fill = new THREE.DirectionalLight(0xbfe9ff, 1.35);
    fill.position.set(-2.6, 1.9, 2.8);
    this.scene.add(fill);
    this.rimLight = new THREE.DirectionalLight(0x86d8ff, 2.4);
    this.rimLight.position.set(-3.2, 1.2, -2.4);
    this.scene.add(this.rimLight);
    const under = new THREE.PointLight(0xffb457, 1.35, 9, 2);
    under.position.set(0, -0.9, 1.6);
    this.scene.add(under);

    // Hero angle: slightly above the bore, side-on. A low camera looks up under
    // the gun and turns every fitted part into a floating plank.
    this.camera.position.set(0, 0.42, 2);
    this.camera.lookAt(0, -0.02, 0);
  }

  mount(host: HTMLElement): void {
    if (this.host !== host) {
      this.host = host;
      host.appendChild(this.renderer.domElement);
      this.observer?.disconnect();
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(host);
      this.resize();
    }
    this.start();
  }

  /** Rebuild only when the weapon or finish changes. Returns false if WebGL failed. */
  show(weapon: WeaponId, skin: SkinDef, wrap?: WrapDef): boolean {
    const nextKey = `${weapon}|${skin.id}|${wrap?.id ?? ''}`;
    if (nextKey === this.key && this.model) return true;
    try {
      const built = createShowcaseModel(weapon, skin, wrap);
      const box = new THREE.Box3().setFromObject(built.group);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const span = Math.max(size.x, size.y, size.z) || 1;
      const yaw = 1.15;
      this.modelWidth = (Math.abs(size.x * Math.cos(yaw)) + Math.abs(size.z * Math.sin(yaw))) / span;
      this.modelHeight = size.y / span;
      const scale = 1 / span;
      built.group.scale.setScalar(scale);
      built.group.position.copy(center).multiplyScalar(-scale);
      built.group.rotation.set(0, 0, 0);

      this.clearModel();
      this.turntable.add(built.group);
      this.model = built;
      this.glowMats = [];
      built.group.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.isMesh) return;
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const material of materials) {
          const standard = material as THREE.MeshStandardMaterial;
          if (standard.emissiveMap) this.glowMats.push(standard);
        }
      });
      this.key = nextKey;
      this.turntable.rotation.set(-0.12, -1.05, 0);
      this.rimLight.color.setHex(wrap ? wrap.glow : skin.palette.glow);
      this.resize();
      return true;
    } catch (error) {
      console.warn('[armory] showcase unavailable', error);
      return false;
    }
  }

  start(): void {
    if (this.raf || !this.host) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  stop(): void {
    if (!this.raf) return;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  dispose(): void {
    this.stop();
    this.observer?.disconnect();
    this.observer = null;
    this.clearModel();
    this.environment.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.host = null;
  }

  private tick = (now: number): void => {
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    this.clock += dt;
    for (const material of this.glowMats) {
      material.emissiveIntensity = (material.userData.glowBase ?? 0.2) * (0.9 + Math.sin(this.clock * 2.1) * 0.25);
    }
    this.turntable.rotation.y = -1.05 + Math.sin(this.clock * 0.42) * 0.3;
    this.turntable.rotation.x = -0.12 + Math.sin(this.clock * 0.6) * 0.02;
    this.turntable.position.y = Math.sin(this.clock * 0.73) * 0.018;
    this.renderer.render(this.scene, this.camera);
  };

  private resize(): void {
    if (!this.host) return;
    const width = Math.max(1, this.host.clientWidth);
    const height = Math.max(1, this.host.clientHeight);
    this.renderer.setSize(width, height, false);
    const aspect = width / height;
    this.camera.aspect = aspect;
    // Fit the actual model proportions, not just its longest axis.
    const wrapHost = this.host.classList.contains('wrap-stage-art') ||
      this.host.classList.contains('wrap-unbox-art');
    const widthFill = wrapHost ? 0.8 : 0.86;
    const halfFov = THREE.MathUtils.degToRad(this.camera.fov) / 2;
    const horizontal = this.modelWidth / widthFill / (2 * Math.tan(halfFov) * aspect);
    const vertical = this.modelHeight / 0.8 / (2 * Math.tan(halfFov));
    this.camera.position.z = Math.max(0.9, Math.max(horizontal, vertical));
    this.camera.updateProjectionMatrix();
  }

  private clearModel(): void {
    this.glowMats = [];
    if (!this.model) return;
    this.turntable.remove(this.model.group);
    this.model.dispose();
    this.model = null;
  }
}

function studioEnvironment(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 256);
    sky.addColorStop(0, '#e9f6ff');
    sky.addColorStop(0.34, '#6c8198');
    sky.addColorStop(0.56, '#1a222d');
    sky.addColorStop(1, '#05080d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = 'rgba(255, 244, 218, 0.95)';
    ctx.fillRect(44, 34, 118, 48);
    ctx.fillStyle = 'rgba(151, 226, 255, 0.78)';
    ctx.fillRect(346, 24, 92, 62);
    ctx.fillStyle = 'rgba(255, 184, 92, 0.45)';
    ctx.fillRect(208, 148, 84, 26);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.fillRect(262, 78, 26, 84);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
