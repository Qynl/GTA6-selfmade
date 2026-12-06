import * as THREE from 'three';
import type { MatKind } from '../core/types';

/**
 * Procedural texture atlas.
 *
 * Everything in RIVALS is bright, low-poly and modular. The range floor/walls
 * are near-white square tiles with a darker seam and a small cross at every
 * tile intersection, so we generate those as a single 256px tile and let the
 * geometry UVs repeat it (see map.ts). No external assets, no network.
 */

type TexKind =
  | MatKind
  | 'sky'
  | 'cloud'
  | 'concrete'
  | 'goldmetal'
  | 'wood'
  | 'darkmetal';

const cache = new Map<string, THREE.Texture>();

function makeCanvas(w: number, h = w): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finish(canvas: HTMLCanvasElement, repeat = true): THREE.Texture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

/** Fine per-pixel grain so big flat surfaces never read as plastic. */
function grain(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number): void {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * amount;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

/** One square tile with bevel + edge seams + corner cross marks. */
function drawTile(
  base: string,
  seam: string,
  bevel: string,
  cross: string,
  crossAlpha = 0.62,
): HTMLCanvasElement {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);
  grain(ctx, S, S, 9);

  // Soft darkening toward the tile edges gives the panels depth.
  const edge = 26;
  const grad = ctx.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, 'rgba(0,0,0,0.055)');
  grad.addColorStop(edge / S, 'rgba(0,0,0,0)');
  grad.addColorStop(1 - edge / S, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.05)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Bevel: bright top/left, dark bottom/right, just inside the seam.
  ctx.strokeStyle = bevel;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(3, S - 3);
  ctx.lineTo(3, 3);
  ctx.lineTo(S - 3, 3);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.10)';
  ctx.beginPath();
  ctx.moveTo(S - 3, 3);
  ctx.lineTo(S - 3, S - 3);
  ctx.lineTo(3, S - 3);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Seams (the tile is repeated, so drawing the border is enough).
  ctx.strokeStyle = seam;
  ctx.lineWidth = 5;
  ctx.strokeRect(2.5, 2.5, S - 5, S - 5);
  // Inner highlight just inside the seam, so the tile reads as a bevelled panel.
  ctx.strokeStyle = bevel;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 2;
  ctx.strokeRect(7.5, 7.5, S - 15, S - 15);
  ctx.globalAlpha = 1;

  // Cross marks at the tile corners, like the range's floor/wall detail.
  ctx.strokeStyle = cross;
  ctx.globalAlpha = crossAlpha;
  ctx.lineWidth = 4;
  const arm = 16;
  const drawCross = (x: number, y: number) => {
    ctx.beginPath();
    ctx.moveTo(x - arm, y);
    ctx.lineTo(x + arm, y);
    ctx.moveTo(x, y - arm);
    ctx.lineTo(x, y + arm);
    ctx.stroke();
  };
  drawCross(0, 0);
  drawCross(S, 0);
  drawCross(0, S);
  drawCross(S, S);
  ctx.globalAlpha = 1;

  // Small scuffs.
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#6d6d78';
  for (let i = 0; i < 12; i++) {
    const r = 1 + Math.random() * 3;
    ctx.beginPath();
    ctx.arc(Math.random() * S, Math.random() * S, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return c;
}

function tileTexture(
  base: string,
  seam: string,
  bevel: string,
  cross: string,
  crossAlpha?: number,
): THREE.Texture {
  return finish(drawTile(base, seam, bevel, cross, crossAlpha));
}

/**
 * Arena's white modular grid: softer, flatter and finer than the range tile.
 * The tiny crosses at tile intersections are the strongest visual signature
 * of the map without reproducing any original texture.
 */
function arenaTexture(dark = false): THREE.Texture {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = dark ? '#d9dae0' : '#f2f2f5';
  ctx.fillRect(0, 0, S, S);
  grain(ctx, S, S, dark ? 8 : 5);

  // Broad, very soft panel shading, then crisp thin seams.
  const shade = ctx.createLinearGradient(0, 0, 0, S);
  shade.addColorStop(0, 'rgba(255,255,255,0.32)');
  shade.addColorStop(0.5, 'rgba(255,255,255,0)');
  shade.addColorStop(1, 'rgba(90,94,108,0.07)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = dark ? '#b9bac4' : '#d5d6de';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, S - 3, S - 3);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(5, 5, S - 10, S - 10);

  // Intersection cross marks.
  ctx.strokeStyle = dark ? '#a9aab5' : '#b8b9c4';
  ctx.globalAlpha = 0.62;
  ctx.lineWidth = 3;
  const arm = 9;
  const cross = (x: number, y: number) => {
    ctx.beginPath();
    ctx.moveTo(x - arm, y);
    ctx.lineTo(x + arm, y);
    ctx.moveTo(x, y - arm);
    ctx.lineTo(x, y + arm);
    ctx.stroke();
  };
  cross(0, 0);
  cross(S, 0);
  cross(0, S);
  cross(S, S);
  ctx.globalAlpha = 1;
  return finish(c);
}

function metalTexture(): THREE.Texture {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#9aa0ab');
  g.addColorStop(0.5, '#b7bcc6');
  g.addColorStop(1, '#8d939e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  grain(ctx, S, S, 16);
  // Brushed streaks.
  for (let i = 0; i < 220; i++) {
    ctx.strokeStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '70,78,90'},${0.02 + Math.random() * 0.05})`;
    ctx.lineWidth = 0.6 + Math.random();
    const y = Math.random() * S;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(S, y + (Math.random() - 0.5) * 2);
    ctx.stroke();
  }
  // Panel lines.
  ctx.strokeStyle = 'rgba(40,46,56,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, S - 2, S - 2);
  return finish(c);
}

function goldTexture(): THREE.Texture {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#f3d995');
  g.addColorStop(0.32, '#e8c471');
  g.addColorStop(0.6, '#d9ad4f');
  g.addColorStop(1, '#eccb80');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  grain(ctx, S, S, 10);
  // Subtle horizontal banding like the gold-plated rifle in the screenshots.
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.02 + Math.random() * 0.05})`;
    ctx.fillRect(0, Math.random() * S, S, 1 + Math.random() * 3);
  }
  // Warm specular streaks.
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.ellipse(S * 0.3, S * 0.18, S * 0.32, S * 0.06, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  return finish(c);
}

function padTexture(): THREE.Texture {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffc21a';
  ctx.fillRect(0, 0, S, S);
  ctx.save();
  ctx.translate(S / 2, S / 2);
  ctx.rotate(-Math.PI / 4);
  ctx.fillStyle = '#23262d';
  for (let i = -S; i < S; i += 64) {
    ctx.fillRect(i, -S, 32, S * 2);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(20,22,28,0.55)';
  ctx.lineWidth = 8;
  ctx.strokeRect(0, 0, S, S);
  grain(ctx, S, S, 12);
  return finish(c);
}

function accentTexture(): THREE.Texture {
  const S = 128;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, S);
  g.addColorStop(0, '#ffd257');
  g.addColorStop(0.48, '#ffc21a');
  g.addColorStop(1, '#e6a300');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  grain(ctx, S, S, 8);
  return finish(c);
}

function redTexture(): THREE.Texture {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d9463a';
  ctx.fillRect(0, 0, S, S);
  grain(ctx, S, S, 12);
  ctx.strokeStyle = 'rgba(90,18,14,0.4)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, S - 4, S - 4);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let i = 0; i < 6; i++) ctx.fillRect(0, i * 44, S, 4);
  return finish(c);
}

function trimTexture(): THREE.Texture {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#b6b7c0';
  ctx.fillRect(0, 0, S, S);
  grain(ctx, S, S, 10);
  ctx.fillStyle = 'rgba(90,92,104,0.28)';
  ctx.fillRect(0, S * 0.42, S, S * 0.16);
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fillRect(0, S * 0.40, S, 2);
  ctx.strokeStyle = 'rgba(70,72,84,0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, S - 2, S - 2);
  return finish(c);
}

function concreteTexture(): THREE.Texture {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d8d8de';
  ctx.fillRect(0, 0, S, S);
  grain(ctx, S, S, 22);
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = `rgba(80,82,92,${Math.random() * 0.05})`;
    ctx.beginPath();
    ctx.arc(Math.random() * S, Math.random() * S, 2 + Math.random() * 12, 0, Math.PI * 2);
    ctx.fill();
  }
  return finish(c);
}

function glassTexture(): THREE.Texture {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(200,232,255,0.55)';
  ctx.fillRect(0, 0, S, S);
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, S * 0.72);
  ctx.lineTo(S * 0.55, 0);
  ctx.lineTo(S * 0.78, 0);
  ctx.lineTo(0, S * 0.95);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(120,170,210,0.7)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, S - 4, S - 4);
  return finish(c);
}

function darkMetalTexture(): THREE.Texture {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#454b57');
  g.addColorStop(0.5, '#5b6270');
  g.addColorStop(1, '#3b404a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  grain(ctx, S, S, 14);
  ctx.strokeStyle = 'rgba(20,24,30,0.6)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, S - 3, S - 3);
  return finish(c);
}

function woodTexture(): THREE.Texture {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#b98a55';
  ctx.fillRect(0, 0, S, S);
  grain(ctx, S, S, 18);
  for (let i = 0; i < 34; i++) {
    ctx.strokeStyle = `rgba(96,60,30,${0.05 + Math.random() * 0.12})`;
    ctx.lineWidth = 1 + Math.random() * 2;
    const y = Math.random() * S;
    ctx.beginPath();
    for (let x = 0; x <= S; x += 8) {
      ctx.lineTo(x, y + Math.sin((x / S) * Math.PI * 2 + i) * 4);
    }
    ctx.stroke();
  }
  return finish(c);
}

/** Big soft cumulus billboard, feathered alpha (screenshot-style clouds). */
function cloudTexture(): THREE.Texture {
  const S = 512;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, S, S);

  const blob = (x: number, y: number, r: number, a: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(0.55, `rgba(252,253,255,${a * 0.86})`);
    g.addColorStop(0.82, `rgba(238,244,252,${a * 0.4})`);
    g.addColorStop(1, 'rgba(228,238,250,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  // Layered puffs give a cauliflower top and a flatter, shaded base.
  blob(S * 0.5, S * 0.56, S * 0.30, 0.95);
  blob(S * 0.31, S * 0.6, S * 0.22, 0.9);
  blob(S * 0.7, S * 0.6, S * 0.21, 0.9);
  blob(S * 0.43, S * 0.4, S * 0.20, 0.95);
  blob(S * 0.6, S * 0.42, S * 0.17, 0.92);
  blob(S * 0.24, S * 0.46, S * 0.14, 0.8);
  blob(S * 0.79, S * 0.47, S * 0.13, 0.8);
  blob(S * 0.5, S * 0.33, S * 0.14, 0.9);
  blob(S * 0.36, S * 0.29, S * 0.10, 0.85);
  // Shaded underside.
  ctx.globalCompositeOperation = 'source-atop';
  const shade = ctx.createLinearGradient(0, S * 0.5, 0, S * 0.86);
  shade.addColorStop(0, 'rgba(255,255,255,0)');
  shade.addColorStop(1, 'rgba(150,176,206,0.42)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, S * 0.32, S, S * 0.62);
  ctx.globalCompositeOperation = 'source-over';

  const tex = finish(c, false);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function getTexture(kind: TexKind): THREE.Texture {
  const hit = cache.get(kind);
  if (hit) return hit;
  let tex: THREE.Texture;
  switch (kind) {
    case 'tile':
      tex = tileTexture('#e9e9ee', '#b0b1bd', '#ffffff', '#a4a5b2');
      break;
    case 'tileDark':
      tex = tileTexture('#b3b4be', '#8f909c', '#e2e2e8', '#7e8090', 0.6);
      break;
    case 'arena':
      tex = arenaTexture(false);
      break;
    case 'arenaDark':
      tex = arenaTexture(true);
      break;
    case 'trim':
      tex = trimTexture();
      break;
    case 'metal':
      tex = metalTexture();
      break;
    case 'glass':
      tex = glassTexture();
      break;
    case 'gold':
    case 'goldmetal':
      tex = goldTexture();
      break;
    case 'accent':
      tex = accentTexture();
      break;
    case 'pad':
      tex = padTexture();
      break;
    case 'red':
      tex = redTexture();
      break;
    case 'concrete':
      tex = concreteTexture();
      break;
    case 'darkmetal':
      tex = darkMetalTexture();
      break;
    case 'wood':
      tex = woodTexture();
      break;
    case 'cloud':
      tex = cloudTexture();
      break;
    case 'sky':
      // Sky is drawn with a shader in map.ts; this fallback keeps the union total.
      tex = tileTexture('#9ed0f2', '#8ec2e8', '#cfeaff', '#7fb6e0');
      break;
    default:
      tex = tileTexture('#e9e9ee', '#b0b1bd', '#ffffff', '#a4a5b2');
  }
  cache.set(kind, tex);
  return tex;
}

/** Shadow-friendly standard material factory used by map.ts. */
export function makeMaterial(
  kind: MatKind,
  opts: { tile?: number; metalness?: number; roughness?: number; transparent?: boolean } = {},
): THREE.MeshStandardMaterial {
  const tex = getTexture(kind);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    color: 0xffffff,
    roughness: opts.roughness ?? 0.82,
    metalness: opts.metalness ?? 0.03,
    transparent: opts.transparent ?? false,
    opacity: opts.transparent ? 0.4 : 1,
    side: THREE.FrontSide,
  });
  if (kind === 'gold') {
    mat.metalness = 0.72;
    mat.roughness = 0.3;
  }
  if (kind === 'glass') {
    mat.transparent = true;
    mat.opacity = 0.38;
    mat.roughness = 0.06;
    mat.metalness = 0.05;
    mat.depthWrite = false;
  }
  if (kind === 'pad') {
    mat.emissive = new THREE.Color(0xffb400);
    mat.emissiveIntensity = 0.18;
  }
  if (kind === 'accent') {
    mat.emissive = new THREE.Color(0xffab00);
    mat.emissiveIntensity = 0.12;
  }
  if (kind === 'red') {
    mat.emissive = new THREE.Color(0x8a1d16);
    mat.emissiveIntensity = 0.14;
  }
  return mat;
}

/** Sky dome shader material: deep blue zenith, pale horizon, soft sun bloom. */
export function skyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    uniforms: {
      zenith: { value: new THREE.Color('#4c8fd4') },
      mid: { value: new THREE.Color('#84bfeb') },
      horizon: { value: new THREE.Color('#e9f4fc') },
      sunDir: { value: new THREE.Vector3(0.52, 0.68, 0.32).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 zenith;
      uniform vec3 mid;
      uniform vec3 horizon;
      uniform vec3 sunDir;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, -1.0, 1.0);
        vec3 col = mix(horizon, mid, smoothstep(-0.02, 0.28, h));
        col = mix(col, zenith, smoothstep(0.18, 0.95, h));
        float sun = pow(max(dot(normalize(vDir), normalize(sunDir)), 0.0), 320.0);
        float glow = pow(max(dot(normalize(vDir), normalize(sunDir)), 0.0), 18.0);
        col += vec3(1.0, 0.95, 0.85) * sun * 0.55;
        col += vec3(1.0, 0.94, 0.82) * glow * 0.055;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}
