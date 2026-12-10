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
  | 'paver'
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
  tex.anisotropy = 16;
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
  ctx.fillStyle = dark ? '#d7d9e0' : '#f5f5f8';
  ctx.fillRect(0, 0, S, S);
  grain(ctx, S, S, dark ? 8 : 4);

  // Broad, very soft panel shading, then fine light seams. The reference grid
  // is a subtle white-panel rhythm, not dark graph paper: the previous 7 px
  // seams/40 px crosses were too heavy at overview distance.
  const shade = ctx.createLinearGradient(0, 0, 0, S);
  shade.addColorStop(0, 'rgba(255,255,255,0.3)');
  shade.addColorStop(0.5, 'rgba(255,255,255,0)');
  shade.addColorStop(1, 'rgba(96,102,122,0.04)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = dark ? '#7f8597' : '#9ba2b4';
  ctx.lineWidth = 3.7;
  ctx.strokeRect(1.6, 1.6, S - 3.2, S - 3.2);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(4.5, 4.5, S - 9, S - 9);

  // Intersection marks in the reference are four-point stars/plus signs, not
  // Four-point star joints: diagonal rays with a small square centre. This is
  // the signature mark in the reference, visible from both the spawn eye line
  // and the top-down overview.
  ctx.strokeStyle = dark ? '#6f7488' : '#6b7185';
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 2.6;
  const cross = (x: number, y: number) => {
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 6);
    ctx.lineTo(x + 6, y + 6);
    ctx.moveTo(x - 6, y + 6);
    ctx.lineTo(x + 6, y - 6);
    ctx.stroke();
    ctx.fillStyle = dark ? '#686d81' : '#70768a';
    ctx.fillRect(x - 2, y - 2, 4, 4);
  };
  cross(0, 0);
  cross(S, 0);
  cross(0, S);
  cross(S, S);
  ctx.globalAlpha = 1;
  return finish(c);
}

function paverTexture(): THREE.Texture {
  // One real floor paver. The geometry gives a hairline gap; a very faint
  // edge line keeps the 1 m rhythm readable at gameplay and capture distance.
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f3f4f7';
  ctx.fillRect(0, 0, S, S);
  grain(ctx, S, S, 3);
  const vign = ctx.createRadialGradient(S / 2, S / 2, S * 0.1, S / 2, S / 2, S * 0.72);
  vign.addColorStop(0, 'rgba(255,255,255,0.10)');
  vign.addColorStop(1, 'rgba(92,99,116,0.07)');
  ctx.fillStyle = vign;
  ctx.fillRect(0, 0, S, S);
  // Quiet continuous 1 m joint, visible without reading as graph paper.
  ctx.strokeStyle = 'rgba(112,120,138,0.20)';
  ctx.lineWidth = 1.9;
  ctx.strokeRect(1, 1, S - 2, S - 2);
  ctx.strokeStyle = 'rgba(112,118,134,0.38)';
  ctx.lineWidth = 1.2;
  const x = S / 2;
  const y = S / 2;
  ctx.beginPath();
  ctx.moveTo(x - 3.5, y - 3.5);
  ctx.lineTo(x + 3.5, y + 3.5);
  ctx.moveTo(x - 3.5, y + 3.5);
  ctx.lineTo(x + 3.5, y - 3.5);
  ctx.stroke();
  ctx.fillStyle = 'rgba(98,104,120,0.4)';
  ctx.fillRect(x - 1, y - 1, 2, 2);
  return finish(c, false);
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

function blueTexture(): THREE.Texture {
  const S = 256;
  const c = makeCanvas(S);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#315f9e';
  ctx.fillRect(0, 0, S, S);
  // Painted plank/brick courses, so a blue wall reads as built, not plastic.
  ctx.strokeStyle = 'rgba(24,48,86,0.55)';
  ctx.lineWidth = 5;
  for (let y = 0; y <= S; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(S, y);
    ctx.stroke();
    const off = (y / 32) % 2 === 0 ? 0 : 32;
    for (let x = off; x <= S; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 32);
      ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 8; i++) ctx.fillRect(0, i * 34, S, 2);
  grain(ctx, S, S, 10);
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
    case 'paver':
      tex = paverTexture();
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
    case 'blue':
      tex = blueTexture();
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
