import type { SkinDef } from '../core/progression';
import {
  skinProfile,
  skinSignature,
  weaponFamilyOf,
  type SkinProfile,
  type SkinSignature,
} from '../core/skinProfiles';
import type { WeaponId } from '../core/types';

/** Stylised weapon silhouettes drawn as inline SVG (currentColor). */
const PATHS: Record<WeaponId, string> = {
  assault:
    'M3 20h22l5-7h9l4 7h12v5H41l-6 9h-9l5-9H24l-3 3H9l2-3H3z M45 13h3v5h-3z M18 29h6v5h-6z',
  sniper:
    'M2 21h20l4-5h8l2 5h16v4H34l-5 8h-8l4-8H14l-2 3H4l2-3H2z M35 12h14l2 4H35z M49 14h3v4h-3z M51 20h2v9h-2z',
  shotgun:
    'M2 21h26l3-6h10l2 6h13v5H41l-4 7h-8l3-7H18l-2 3H5l2-3H2z M22 27h12v4H22z M37 28h5v6h-5z',
  burst:
    'M4 21h19l4-6h9l2 6h15v4H37l-5 8h-8l4-8H21l-2 3H7l2-3H4z M45 15h2v6h-2z M23 27h6v6h-6z',
  handgun:
    'M16 15h26l2 7H34l-3 4h-3l1 15h-8l-3-15h-4l1-6h1z M42 18h4v4h-4z',
  revolver:
    'M14 16h28l2 7H35l-4 5h-4l1 14h-7l-3-14h-3l1-6h-2z M34 23h6v6h-6z M44 19h3v5h-3z',
  energy:
    'M6 14h18l2 6h8l2-3h10l2 6h8l2 4H44l-3 4h-5l1 12h-7l-2-12h-2l-2 9H16l-2-9h-2l1-6H6z M52 14h6v5h-6z M30 8h6v5h-6z',
  fists:
    'M18 20h8v-6h7v3h7v-3h7v9h-3v13H31V25h-5v11H16V24h-2v-4z M18 12h8v6h-8z M44 12h6v8h-6z',
  knife:
    'M46 8l6 2-2 20-6 6-5-4 2-18z M36 30l5 5-6 12-5-2 4-13z M33 39l6 6-3 7-7-1 2-9z',
  grenade:
    'M27 10h10l2 4-2 4h4v6H23v-6h4l-2-4z M24 26h16l4 14-4 8H24l-4-8z M30 6h4v5h-4z M40 11h8v4h-8z',
  uzi: 'M14 20h26l3-4h8v5h-4l-2 4h-9l-2 4H20l-3 12h-7l2-12h-2l-1-5h5z M44 17h3v4h-3z M24 33h6v4h-6z',
  energyRifle:
    'M3 22h20l4-6h10l2 6h12l3-2h6v5h-7l-2 4h-9l-4 8h-8l3-8H14l-2 3H6l2-3H3z M32 12h6v5h-6z M43 12h5v5h-5z M24 31h10v4H24z',
  minigun:
    'M12 18h18l4-5h12l2 5h9v6H45l-2 5H22l-3 10h-8l2-10h-3l-2-6h4z M24 36h20l3 5H27z M48 15h5v4h-5z M33 10h9v4h-9z',
  flamethrower:
    'M8 22h10l4-6h10l3 6h8l8 3-8 3H36l-3 6H22l-4 10H9l3-10H8z M12 34h10l2 6H14z M46 22h12v4H46z M50 18h4v12h-4z',
  bow: 'M22 6c14 6 18 16 18 22s-4 16-18 22l-2-4c11-5 14-13 14-18S31 15 20 10z M22 6l-2 48 M20 10c-6 8-6 28 0 40 M20 12l30 16-30 16',
  crossbow:
    'M6 25h20l3-5h14l2 5h13v5H43l-3 6H26l-4 9h-8l3-9H6z M15 16l12 6-12 6z M47 16l-12 6 12 6z M33 12h3v9h-3z',
  exogun:
    'M14 16h28l3 7H34l-3 5h-4l2 15h-8l-3-15h-4l1-6h-2z M40 19h6v5h-6z M26 12h8v4h-8z',
  freezeRay:
    'M16 17h24l2 6H33l-2 5h-4l2 15h-7l-3-15h-3l1-6h-1z M20 10h14l3 6H18z M44 19h4v5h-4z',
  flareGun:
    'M13 18h26l3 8H33l-3 4h-3l2 15h-7l-3-15h-4l1-6h-1z M38 16l12 1-9 9z M44 19h5v5h-5z',
  distortion:
    'M16 17h24l2 6H32l-3 5h-4l2 15h-7l-3-15h-3l1-6h-1z M40 18l7 5-7 5z M26 9l4 5-4 4-4-4z',
  katana:
    'M48 5l8 3-3 9-3 12-6 8-5-5 4-12 3-11z M37 32l6 5-8 13-6-3 6-11z M31 42l8 5-3 5-9-2 2-6z M47 8l6 2-2 6-6-2z',
  battleAxe:
    'M10 8h5v40h-5z M15 12c10-2 18 2 22 8-5 1-9 0-12-2 4 4 8 5 14 4-4 10-14 14-24 10z M15 34c9-1 15 3 18 8-6 2-13 1-18-3z',
  chainsaw:
    'M8 18h16l8-5h14v8H34l-6 5H18v6H8z M18 30h30l2 6H20z M20 32h2v4h-2z M26 32h2v4h-2z M32 32h2v4h-2z M38 32h2v4h-2z M44 32h2v4h-2z M46 10h6v4h-6z',
  spear: 'M46 4l10 8-10 8-2-6H18v-4h26z M18 14h6v34h-6z M12 46h18v5H12z M16 8h8v6h-8z',
  scythe: 'M8 6h5v44H8z M12 8c10-2 20 2 26 8-6 0-10-1-14-3 4 5 10 7 18 6-4 9-14 13-24 11l-2-4c8 1 14-2 17-6-5 1-10 0-15-3z',
  flashbang: 'M25 12h14v6H25z M23 20h18v22l-4 6H27l-4-6z M22 26h20v4H22z M22 34h20v4H22z M31 5h3v6h-3z M40 14h8v4h-8z',
  molotov: 'M28 6h8v8l5 8v18l-4 6H28l-4-6V22l4-8z M30 4h4v6h-4z M34 2l7-2 1 4-6 3z M26 26h12v4H26z',
  medkit: 'M6 16h34v4H6z M8 22h30v24H8z M20 28h6v5h5v5h-5v5h-6v-5h-5v-5h5z M46 20h8v20h-8z M48 24h4v12h-4z',
  paintball: 'M10 20h24l3-4h8l1 4h8v6H44l-2 5H26l-3 10h-8l2-10H11z M16 36h14l2 5H18z M20 10h6v6h-6z M40 12h4v4h-4z M48 16h5v4h-5z',
  smoke: 'M14 18h20l2 4 6 2 4 6-2 4-6 1-2 4-6 1-3 4H8l-4-4 2-5 6-1 1-4 4-1 1-5z M18 24h8v3h-8z M30 28h6v3h-6z M12 32h7v3h-7z',
  jumpPad: 'M6 34h52v10H6z M18 30l14-18 14 18z M26 30h12v4H26z M12 44h8v4h-8z M28 44h8v4h-8z M44 44h8v4h-8z',
  shorty:
    'M14 22h30l3 5H34l-2 4h-4l2 14h-8l-3-14h-3l1-5h-3z M42 18h6v6h-6z M18 16h7v5h-7z M22 30h6v4h-6z',
  slingshot:
    'M30 8h4v14l10-8 4 4-14 10 14 10-4 4-10-8v14h-4V34L20 42l-4-4 14-10-14-10 4-4 10 8z M29 6h6v4h-6z M14 14h8v3h-8z M42 14h8v3h-8z',
  wildcat:
    'M16 21h24l2-4h7v5h-3l-2 4h-8l-3 10h-8l2-10h-2l-3 8H15l3-8h-2z M43 18h3v4h-3z M22 33h6v3h-6z M39 25h5v3h-5z',
  rpg:
    'M4 24h34l4-5h10l3 5h7v6h-8l-2 5H41l-4 6h-8l3-6H20l-2 3h-6l2-3H4z M38 19h12v11h-6V24h-6z M22 34h6v6h-6z M6 36h9v4H6z',
  permafrost:
    'M10 20h34l4 6h12v5H46l-3 4h-9l-3 9h-8l2-9H14l-3 7H6l3-7h1z M22 13h14l2 5H20z M38 14h6v4h-6z M26 34h10v4H26z M48 21h2v9h-2z',
  daggers:
    'M24 8l4 10-2 14-4 4-3-4 1-14z M22 37l6 3-3 8-5-1z M42 14l4 8-1 12-4 4-4-4 2-12z M38 39l8 2-2 7-7-1z M14 30h5v4h-5z M45 34h6v3h-6z',
  maul:
    'M29 10h6v10h8v6h-8v18h-6V26h-7v-6h7z M13 14h14v8H13z M15 10h10v5H15z M13 22h14v4H13z M29 6h6v5h-6z',
  gunblade:
    'M46 6l8 3-2 10-2 12-5 8-5-5 3-12 1-11z M37 34l6 5-8 12-6-3 6-11z M31 43l8 5-3 4-9-2z M39 20h9v9h-9z M41 22h2v5h-2z M45 22h2v5h-2z',
  trowel:
    'M20 6h6v15h-6z M18 21h10v4H18z M13 25h20l4 14-8 10-10-4-5-10z M20 30h7v8h-7z M28 8h9v3h-9z',
  satchel:
    'M14 18h32v22H14z M12 18h36v6H12z M16 12h9v5h-9z M31 12h9v5h-9z M18 40h24v4H18z M22 26h9v7h-9z M34 26h4v3h-4z M40 26h3v3h-3z',
  tripmine:
    'M14 32h32v5H14z M20 37h20l4 4H16z M18 26h24v6H18z M26 12h12v3H26z M30 15h4v11h-4z M22 20h6v4h-6z M42 20h5v3h-5z M16 44h6v4h-6z M38 44h6v4h-6z',
  riotShield:
    'M18 6h26v40H18z M22 10h18v24H22z M20 38h22v3H20z M28 44h6v6h-6z M15 12h3v30h-3z M44 12h3v30h-3z',
  warHorn:
    'M10 30c0-10 8-18 18-18v6c-7 0-12 5-12 12s5 12 12 12v6c-10 0-18-8-18-18z M28 12h6v36h-6z M34 20l14-6v8l-14 6z M34 44l14-6v8l-14 6z M48 22h8v12h-8z',
  spray:
    'M24 18h16v18H24z M24 36h16l2 12H22z M27 12h10v6H27z M40 15h7v4h-7z M47 16h4v5h-4z M26 25h12v3H26z M26 31h12v3H26z M17 20h5v3h-5z',
  grenadeLauncher:
    'M10 24h30l4-6h10l2 6h6v6h-9l-3 4h-9l-4 9h-8l3-9H18l-3 7H9l3-7H10z M24 16h10v6H24z M36 40h10v5H36z M18 36h10v4H18z',
  grappler:
    'M12 20h28l3-4h8v5h-4l-3 5h-9l-4 10h-8l3-10H16l-3 8H7l3-8h2z M38 12h10v9H38z M44 6h4v6h-4z M28 33h6v4h-6z M20 26h10v4H20z',
  warper:
    'M20 30l10-18 10 18-10 18z M26 26h8v8h-8z M12 16h8v3h-8z M44 16h8v3h-8z M14 37h7v3h-7z M43 37h7v3h-7z M28 8h8v3h-8z M28 47h8v3h-8z',
  warpstone:
    'M30 6l12 10-2 14-10 10-10-10-2-14z M28 18h8l2 8-6 6-6-6z M44 30h6v3h-6z M12 30h7v3h-7z M40 8h5v3h-5z M18 10h5v3h-5z',
};

/* ========================================================================== */
/* SVG helpers                                                                */
/* ========================================================================== */

type Pt = [number, number];

const f = (n: number): string => (Math.round(n * 100) / 100).toString();

const poly = (pts: Pt[], opacity = 0.92, extra = ''): string =>
  `<path d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}z" opacity="${opacity}"${extra}/>`;

const rect = (x: number, y: number, w: number, h: number, opacity = 0.92, rx = 0): string =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0.4, w))}" height="${f(Math.max(0.4, h))}"${
    rx > 0 ? ` rx="${f(rx)}"` : ''
  } opacity="${opacity}"/>`;

const line = (x1: number, y1: number, x2: number, y2: number, width = 1, opacity = 0.6): string =>
  `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" stroke="currentColor" stroke-width="${f(
    width,
  )}" stroke-linecap="round" fill="none" opacity="${opacity}"/>`;

const circle = (cx: number, cy: number, r: number, opacity = 0.9, ring = 0): string =>
  ring > 0
    ? `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="currentColor" stroke-width="${f(
        ring,
      )}" opacity="${opacity}"/>`
    : `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" opacity="${opacity}"/>`;

const shine = (x: number, y: number, w: number, h: number): string =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="#fff" opacity=".22"/>`;

const lightClip = (x: number, y: number, w: number, h: number, opacity = 0.35): string =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="#fff" opacity="${opacity}"/>`;

/** Scale a whole drawing so its widest dimension fits the 64 x 56 card box. */
function fit(drawing: string, width: number, height: number, anchorY = 26): string {
  // Hard clamp: the first pass let long-barrelled models bleed out of the
  // 64 x 56 card box, so a 30 cm suppressor landed on the next card. Every
  // model is now guaranteed to sit inside a 54 x 42 envelope, centred on the
  // card's optical middle.
  const s = Math.min(0.9, 48 / Math.max(1, width), 38 / Math.max(1, height));
  const tx = 32 - (width * s) / 2;
  const ty = anchorY - (height * s) / 2 + 1;
  return `<g transform="translate(${f(tx)} ${f(ty)}) scale(${f(s)})">${drawing}</g>`;
}


/** Scale a drawing about its optical centre. */
function around(inner: string, k: number, cx = 26, cy = 27): string {
  return `<g transform="translate(${f(cx)} ${f(cy)}) scale(${f(k)}) translate(${f(-cx)} ${f(-cy)})">${inner}</g>`;
}

/**
 * Two to four engraved bars placed from the skin hash. They are what stops two
 * finishes with the same archetype from rendering identical art: the silhouette
 * proportions differ, and the engraving is unique per skin.
 */
function identityMarks(sig: SkinSignature): string {
  let h = 2166136261;
  for (let i = 0; i < sig.key.length; i++) h = Math.imul(h ^ sig.key.charCodeAt(i), 16777619);
  const count = 2 + (sig.detail % 3);
  let out = '';
  for (let i = 0; i < count; i++) {
    const seed = Math.imul(h + i * 2654435761, 2246822519) >>> 0;
    const x = 9 + (seed % 44);
    const y = 11 + ((seed >>> 7) % 31);
    const w = 1.4 + ((seed >>> 13) % 4);
    out += rect(x, y, w, 1.1, 0.42);
  }
  return out;
}

/* ========================================================================== */
/* Guns                                                                       */
/* ========================================================================== */

interface GunGeom {
  stockW: number;
  recvW: number;
  recvH: number;
  barrelLen: number;
  barrelR: number;
  bodyY: number;
  barrelY: number;
}

function gunGeom(sig: SkinSignature, family: 'rifle' | 'pistol'): GunGeom {
  const pistol = family === 'pistol';
  const stockW = pistol || sig.stock === 'none' ? 0 : 9 + sig.detail * 1.1;
  const recvW = (pistol ? 20 : 20) + sig.bodyLen * 16;
  const recvH = (pistol ? 7 : 8.4) + sig.bodyH * 6.5;
  const barrelLen = (pistol ? 5 : 8) + sig.barrelLen * 16;
  const barrelR = (pistol ? 1.5 : 1.9) + sig.barrelR * 2.6;
  return { stockW, recvW, recvH, barrelLen, barrelR, bodyY: 25, barrelY: 24 };
}

function drawStock(sig: SkinSignature, x: number, w: number, g: GunGeom): string {
  if (w <= 0) return '';
  const y = g.bodyY - g.recvH * 0.42;
  switch (sig.stock) {
    case 'solid':
      return (
        poly([[x + w, y], [x + 2, y - 1], [x, y + 4], [x + 1, y + 10], [x + w, y + 9]], 0.92) +
        rect(x + 1, y + 1, 2.2, 8, 0.55) +
        line(x + 3, y + 2, x + w - 1, y + 2, 0.9, 0.35)
      );
    case 'skeletal':
      return (
        line(x, y + 1, x + w, y + 2, 1.7, 0.85) +
        line(x, y + 9, x + w, y + 8, 1.7, 0.85) +
        rect(x, y, 2.4, 11, 0.9) +
        line(x + w * 0.6, y + 2, x + w * 0.6, y + 8, 1.2, 0.6)
      );
    case 'folded':
      return (
        poly([[x + w, y + 1], [x + w - 4, y + 2], [x + w - 6, y + 8], [x + w + 1, y + 7]], 0.9) +
        circle(x + w - 2, y + 4, 1.5, 0.6, 0.9)
      );
    case 'twin':
      return (
        line(x + 1, y + 1, x + w, y + 2, 1.5, 0.85) +
        line(x + 1, y + 8, x + w, y + 7, 1.5, 0.85) +
        rect(x, y - 1, 2, 12, 0.85)
      );
    case 'fin':
      return poly([[x + w, y], [x + w, y + 10], [x + 1, y + 6], [x + 3, y + 2]], 0.85);
    case 'ring':
      return circle(x + 4, y + 5, 4.4, 0.75, 1.6) + line(x + w, y + 2, x + 7, y + 4, 1.4, 0.8);
    default:
      return '';
  }
}

function drawReceiver(sig: SkinSignature, x: number, w: number, g: GunGeom): string {
  const y = g.bodyY - g.recvH / 2;
  const h = g.recvH;
  const chamfer = sig.archetype === 'hyper' || sig.archetype === 'cosmic' ? 4 : 1.6;
  const body = poly(
    [
      [x + chamfer, y],
      [x + w - chamfer * 0.6, y + 0.6],
      [x + w, y + 2],
      [x + w, y + h - 1.4],
      [x + w - 1.6, y + h],
      [x + chamfer, y + h],
      [x, y + h - 2],
      [x, y + 2],
    ],
    0.94,
  );
  const topRail = rect(x + 3, y - 1.6, w - 6, 1.8, 0.72, 0.6);
  const panels =
    rect(x + 2.4, y + 2.4, w * 0.42, h - 5, 0.5) +
    rect(x + w * 0.52, y + 2.6, w * 0.34, h - 6, 0.42) +
    shine(x + 2.4, y + 1.6, w * 0.5, 0.9);
  const port = rect(x + w * 0.58, y + 2.4, w * 0.2, 2.4, 0.85);
  const bolts = Array.from({ length: sig.detail }, (_, i) =>
    circle(x + 4 + i * (w - 8) / Math.max(1, sig.detail - 1), y + h - 2.2, 0.7, 0.5),
  ).join('');
  return body + topRail + panels + port + bolts;
}

function drawHandguard(sig: SkinSignature, x: number, w: number, g: GunGeom): string {
  const y = g.barrelY - 1.4;
  const h = 5 + sig.bodyH * 2.4;
  const vents = sig.archetype === 'pixel'
    ? Array.from({ length: 4 }, (_, i) => rect(x + 2 + i * (w - 4) / 4, y + 1, (w - 6) / 5, h - 2, i % 2 ? 0.5 : 0.75)).join('')
    : Array.from({ length: 3 }, (_, i) => rect(x + 2.5 + i * (w - 5) / 3, y + 1.4, 1.8, h - 3, 0.55)).join('');
  return (
    rect(x, y, w, h, 0.9, 1.2) +
    rect(x + 1, y - 1.2, w - 2, 1.4, 0.75, 0.6) +
    vents +
    shine(x + 1.4, y + 0.8, w - 3, 0.8)
  );
}

function drawBarrel(sig: SkinSignature, x: number, len: number, g: GunGeom): string {
  const r = g.barrelR;
  const y = g.barrelY - r;
  const shroud = sig.archetype === 'hyper' || sig.archetype === 'cosmic'
    ? rect(x, y - 1.3, Math.min(len * 0.55, 10), r * 2 + 2.6, 0.6, 1)
    : '';
  const gasTube = sig.archetype === 'ak' ? rect(x - 2, y - 3.4, len * 0.7, 1.4, 0.7, 0.6) : '';
  return (
    rect(x, y, len, r * 2, 0.88, r * 0.6) +
    shroud +
    shine(x + 1, y + 0.4, len - 2, 0.7) +
    gasTube
  );
}

function drawMuzzle(sig: SkinSignature, x: number, y: number, g: GunGeom): string {
  const r = g.barrelR;
  switch (sig.muzzle) {
    case 'brake':
      return rect(x, y - r - 1, 4.6, r * 2 + 2, 0.95, 0.8) + rect(x + 1, y - r * 0.4, 3, 1, 0.5) + rect(x + 1, y + r * 0.5, 3, 1, 0.5);
    case 'suppressor':
      return rect(x, y - r - 0.8, 11, r * 2 + 1.6, 0.92, 3) + line(x + 3, y - r + 0.6, x + 3, y + r - 0.4, 0.7, 0.4) + line(x + 7, y - r + 0.6, x + 7, y + r - 0.4, 0.7, 0.4);
    case 'prongs':
      return rect(x, y - r - 1, 3, r * 2 + 2, 0.9) + poly([[x + 3, y - r - 1], [x + 10, y - 1], [x + 3, y]], 0.75) + poly([[x + 3, y], [x + 10, y + 1], [x + 3, y + r + 1]], 0.75);
    case 'spike':
      return poly([[x, y - r - 1], [x + 11, y], [x, y + r + 1]], 0.9) + rect(x - 0.5, y - r - 1.4, 2, r * 2 + 2.8, 0.8);
    case 'coil':
      return circle(x + 2.4, y, r + 1.4, 0.85, 1.1) + circle(x + 5.4, y, r + 1, 0.7, 1) + circle(x + 8, y, r + 0.6, 0.55, 0.9);
    case 'blade':
      return rect(x - 1, y + r, 9, 1.6, 0.85) + poly([[x + 8, y + r], [x + 12, y + r + 4], [x + 8, y + r + 4]], 0.75) + rect(x, y - r - 0.8, 3, r * 2 + 1.4, 0.9);
    case 'none':
      return rect(x, y - r - 0.6, 2.4, r * 2 + 1.2, 0.72, 0.8);
    default:
      return '';
  }
}

function drawMag(sig: SkinSignature, x: number, y: number, g: GunGeom): string {
  switch (sig.mag) {
    case 'drum':
      return (
        circle(x + 6, y + 7, 6.6, 0.95) +
        circle(x + 6, y + 7, 3.4, 0.45) +
        circle(x + 6, y + 7, 1.4, 0.9) +
        rect(x + 4.4, y - 1, 3.2, 3, 0.85) +
        Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return circle(x + 6 + Math.cos(a) * 5, y + 7 + Math.sin(a) * 5, 0.55, 0.4);
        }).join('')
      );
    case 'curve':
      return (
        poly([[x, y], [x + 4.6, y], [x + 6.4, y + 5], [x + 5.4, y + 12], [x + 1.2, y + 12], [x + 1.6, y + 5]], 0.92) +
        line(x + 1.4, y + 2, x + 4.8, y + 2, 0.8, 0.4) +
        line(x + 1.8, y + 6, x + 5.6, y + 6, 0.8, 0.4) +
        line(x + 2.2, y + 9, x + 5.8, y + 9, 0.8, 0.4)
      );
    case 'stick':
      return rect(x + 1.6, y, 3.4, 14, 0.92, 0.6) + rect(x + 2.2, y + 1, 0.8, 11, 0.45);
    case 'battery':
      return rect(x + 1.2, y, 4.6, 9, 0.9, 1) + rect(x + 2, y + 1.6, 3, 5.6, 0.55) + rect(x + 2.2, y + 2.4, 1.2, 4, 0.9);
    case 'shell':
      return rect(x + 1, y, 4.2, 6.4, 0.85, 1.6) + circle(x + 3.1, y + 3.2, 1.5, 0.55);
    case 'none':
      return '';
    default:
      return rect(x + 1, y, 4, 10, 0.92, 0.6) + rect(x + 1.8, y + 1, 2.4, 7.4, 0.45) + rect(x + 0.6, y + 10, 4.8, 1.6, 0.75, 0.5);
  }
}

function drawSight(sig: SkinSignature, x: number, y: number, g: GunGeom): string {
  const top = y - g.recvH / 2;
  switch (sig.sight) {
    case 'scope':
      return (
        rect(x, top - 5.4, 12, 4, 0.92, 1.2) +
        circle(x + 12, top - 3.4, 2.2, 0.9) +
        circle(x + 12, top - 3.4, 1, 0.5) +
        rect(x + 3, top - 1.6, 1.6, 1.8, 0.7) +
        rect(x + 8, top - 1.6, 1.6, 1.8, 0.7)
      );
    case 'holo':
      return (
        rect(x + 1, top - 3.6, 6.4, 3.4, 0.9, 0.8) +
        rect(x + 2.2, top - 3, 3.6, 1.8, 0.45) +
        rect(x + 3.6, top - 0.4, 1.2, 1.2, 0.8)
      );
    case 'carry':
      return (
        rect(x - 1, top - 3.4, 11, 1.6, 0.85, 0.7) +
        rect(x, top - 2, 1.4, 2, 0.7) +
        rect(x + 8.4, top - 2, 1.4, 2, 0.7)
      );
    case 'orb':
      return circle(x + 4, top - 3.2, 2.6, 0.9) + circle(x + 4, top - 3.2, 1.1, 0.4) + rect(x + 3.2, top - 0.8, 1.4, 1.4, 0.7);
    case 'irons':
      return rect(x + 1, top - 2.4, 1.4, 2.6, 0.85) + rect(x + 7, top - 2.2, 1.2, 2.4, 0.8) + line(x + 1.4, top - 1.6, x + 8, top - 1.4, 0.7, 0.5);
    default:
      return rect(x + 3, top - 1.2, 4, 1.4, 0.6);
  }
}

function drawTriggerGrip(sig: SkinSignature, x: number, y: number, g: GunGeom): string {
  const grip = poly([[x, y], [x + 4.4, y], [x + 4, y + 9], [x + 0.6, y + 9.6]], 0.9);
  const guard = `<path d="M${f(x + 4.6)} ${f(y + 0.4)}q3 1.6 0 4.2" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".6"/>`;
  return grip + (sig.archetype === 'ak' ? line(x + 1, y + 2, x + 3.6, y + 2, 0.8, 0.45) : '') + guard;
}

/** Signature props shared by every gun archetype. */
function drawGunProp(sig: SkinSignature, g: GunGeom, geom: { recvX: number; recvW: number; muzzleX: number; topY: number; magY: number }): string {
  const { recvX, recvW, muzzleX, topY, magY } = geom;
  const midX = recvX + recvW * 0.5;
  switch (sig.archetype) {
    case 'cosmic':
      return (
        circle(midX, topY + 4, 5.6, 0.28, 1.1) +
        circle(midX, topY + 4, 8.4, 0.18, 0.8) +
        circle(midX, topY + 4, 2.2, 0.85) +
        circle(muzzleX + 2, topY + 4, 1.4, 0.8)
      );
    case 'pixel': {
      let out = '';
      for (let i = 0; i < 5; i++) {
        out += rect(recvX + 2 + i * 4, topY - 3 - (i % 2) * 2, 4, 3 + (i % 2) * 2, 0.55 + (i % 2) * 0.2);
      }
      return out + rect(recvX + 8, topY + 5, 6, 4, 0.4);
    }
    case 'balloon':
      return (
        circle(muzzleX - 1, topY - 4, 4.4, 0.72) +
        circle(muzzleX + 4, topY - 7, 3.4, 0.62) +
        circle(muzzleX - 6, topY - 8, 2.8, 0.55) +
        line(muzzleX - 1, topY - 0.5, muzzleX + 1, topY + 4, 0.7, 0.5) +
        line(muzzleX + 4, topY - 4, muzzleX + 1, topY + 4, 0.7, 0.5)
      );
    case 'cactus':
      return (
        Array.from({ length: 6 }, (_, i) => poly([[recvX + 4 + i * 4.4, topY - 1], [recvX + 6 + i * 4.4, topY - 6], [recvX + 7.6 + i * 4.4, topY - 1]], 0.8)).join('') +
        circle(midX, topY + 4, 3.4, 0.35) +
        circle(midX + 8, topY + 2, 2, 0.5)
      );
    case 'camera':
      return (
        rect(recvX + 5, topY + 1, 13, 9, 0.25, 2) +
        circle(recvX + 11.5, topY + 5.5, 4.6, 0.9) +
        circle(recvX + 11.5, topY + 5.5, 2.6, 0.35) +
        circle(recvX + 11.5, topY + 5.5, 1.1, 0.55) +
        rect(recvX + 7, topY - 2.4, 5, 3, 0.8, 0.8)
      );
    case 'tech':
      return (
        rect(recvX + 4, topY + 1.4, 7, 4, 0.55, 0.8) +
        line(recvX + 5, topY + 2.6, recvX + 10, topY + 2.6, 0.6, 0.9) +
        line(recvX + 5, topY + 4, recvX + 9, topY + 4, 0.6, 0.7) +
        line(recvX + recvW * 0.6, topY + 2, muzzleX - 3, topY - 2, 0.6, 0.5)
      );
    case 'aqua':
      return (
        circle(recvX + 10, topY + 4, 4.6, 0.3) +
        circle(recvX + 14, topY + 1.6, 2.6, 0.38) +
        circle(recvX + 6, topY + 1, 1.8, 0.5) +
        shine(recvX + 8, topY + 2, 2, 1)
      );
    case 'money':
      return (
        rect(recvX + 6, magY + 3, 5, 9, 0.9, 0.6) +
        rect(recvX + 8, magY + 2, 5, 9, 0.7, 0.6) +
        rect(recvX + 10, magY + 1, 5, 9, 0.5, 0.6) +
        circle(recvX + 12, magY + 6, 1.4, 0.8)
      );
    case 'candy':
      return (
        circle(recvX + 9, topY + 3, 3.4, 0.55) +
        circle(recvX + 15, topY + 5, 2.2, 0.45) +
        circle(recvX + 6, topY - 1, 1.8, 0.6)
      );
    case 'flame':
      return (
        poly([[recvX + 6, topY - 1], [recvX + 8, topY - 8], [recvX + 10, topY - 2], [recvX + 12, topY - 6], [recvX + 13, topY - 1]], 0.6) +
        circle(midX, topY + 4, 2.6, 0.35)
      );
    default:
      return '';
  }
}

/**
 * Bow and crossbow cards: a limb-and-string silhouette with a wrapped riser,
 * never a rifle receiver with a stock and magazine. Proportions come from the
 * skin signature so each archery skin still reads differently.
 */
function drawBow(sig: SkinSignature): string {
  const bend = 9 + sig.bodyLen * 9;
  const tip = 9 + sig.barrelLen * 4;
  const bottom = 47 - sig.barrelLen * 4;
  let out = '';
  // Limbs, drawn as one stroked curve through the riser.
  out += `<path d="M${f(31)} ${f(tip)}C${f(31 + bend)} ${f(18)},${f(31 + bend)} ${f(38)},${f(31)} ${f(bottom)}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" opacity=".92"/>`;
  // String.
  out += line(31, tip, 31, bottom, 1, 0.55);
  // Riser and grip.
  out += rect(27.6, 25, 6.8, 12, 0.95, 1.2);
  out += rect(29.4, 22, 3.2, 5, 0.7, 0.6);
  // Accent wraps and sight hardware from the signature.
  for (let i = 0; i < Math.min(6, sig.detail); i++) {
    out += rect(26.6, 14 + i * 3.2, 2.6, 1.3, 0.62, 0.4);
    out += rect(32.8, 14 + i * 3.2, 2.6, 1.3, 0.62, 0.4);
  }
  if (sig.sight !== 'none') out += rect(34.4, 26, 4.6, 2, 0.8, 0.6);
  if (sig.mag !== 'none') out += rect(34.2, 30, 3.2, 7, 0.75, 0.6);
  return out;
}

function drawRifle(sig: SkinSignature, prof: SkinProfile): string {
  const g = gunGeom(sig, 'rifle');
  const wood = sig.wood ? 0.72 : 0.92;
  const recvX = g.stockW;
  const recvY = g.bodyY - g.recvH / 2;
  const barrelStart = recvX + g.recvW;
  const muzzleX = barrelStart + 2 + g.barrelLen;
  const width = muzzleX + 12;
  const magX = recvX + g.recvW * 0.46;
  const gripX = recvX + g.recvW * 0.22;

  let out = '';
  out += drawStock(sig, 0, g.stockW, g);
  if (sig.archetype === 'bullpup') {
    out += rect(recvX + g.recvW * 0.45, recvY + 1, g.recvW * 0.6, g.recvH + 3, 0.88, 1.4);
    out += rect(recvX + g.recvW * 0.62, recvY - 2.4, g.recvW * 0.3, 2, 0.7, 0.6);
  }
  out += drawHandguard(sig, recvX + g.recvW * 0.74, g.recvW * 0.42, g);
  out += drawBarrel(sig, barrelStart, g.barrelLen, g);
  out += drawReceiver(sig, recvX, g.recvW, g);
  if (sig.wood) {
    out += rect(recvX + 2, recvY + 1.6, g.recvW * 0.3, g.recvH - 3.2, wood);
    out += line(recvX + 3, recvY + 2.6, recvX + 3, recvY + g.recvH - 2, 0.7, 0.35);
  }
  out += drawMag(sig, magX, recvY + g.recvH, g);
  out += drawTriggerGrip(sig, gripX, recvY + g.recvH, g);
  out += drawSight(sig, recvX + g.recvW * 0.3, g.barrelY, g);
  out += drawMuzzle(sig, muzzleX + 2, g.barrelY, g);
  out += drawGunProp(sig, g, {
    recvX,
    recvW: g.recvW,
    muzzleX: muzzleX + 2,
    topY: recvY,
    magY: recvY + g.recvH,
  });
  if (prof.charm !== 'none') {
    out += line(magX + 4, recvY + g.recvH + 6, magX + 4, recvY + g.recvH + 9, 0.6, 0.55);
    out += circle(magX + 4, recvY + g.recvH + 10.4, 1.5, 0.7, 0.7);
  }
  out += identityMarks(sig);
  return fit(out, width, 34, 26);
}

function drawPistol(sig: SkinSignature, prof: SkinProfile, dual: boolean): string {
  const g = gunGeom(sig, 'pistol');
  const slideW = g.recvW;
  const slideH = g.recvH;
  const x = 0;
  const slideY = 16;
  const barrelEnd = x + slideW + 2 + g.barrelLen;
  const body = (alpha = 1): string => {
    let out = '';
    out += rect(x, slideY, slideW, slideH, 0.94 * alpha, 1);
    out += rect(x + 1.4, slideY + 1.2, slideW - 6, slideH - 3.4, 0.45 * alpha);
    out += shine(x + 2, slideY + 1, slideW * 0.42, 0.8);
    out += line(x + 3, slideY + slideH * 0.62, x + slideW * 0.5, slideY + slideH * 0.62, 0.7, 0.45 * alpha);
    // grip + magazine
    const gripY = slideY + slideH;
    out += poly([[x + 3, gripY], [x + 13, gripY], [x + 12, gripY + 12], [x + 4.4, gripY + 12.4]], 0.9 * alpha);
    out += rect(x + 5.6, gripY + 1.6, 5.4, 9.4, 0.5 * alpha, 0.6);
    out += line(x + 5.6, gripY + 4, x + 11, gripY + 4, 0.8, 0.5 * alpha);
    out += line(x + 5.6, gripY + 7, x + 11, gripY + 7, 0.8, 0.5 * alpha);
    out += rect(x + 4.2, gripY + 11.4, 7.6, 1.5, 0.75 * alpha, 0.5);
    // trigger guard
    out += `<path d="M${f(x + 13)} ${f(gripY + 0.6)}q4 3 0.4 5.4" fill="none" stroke="currentColor" stroke-width="1.2" opacity="${
      0.6 * alpha
    }"/>`;
    // sights
    out += rect(x + 2, slideY - 1.4, 1.4, 1.8, 0.85 * alpha);
    out += rect(x + slideW - 5, slideY - 1.4, 1.4, 1.8, 0.8 * alpha);
    if (sig.sight === 'holo') out += rect(x + 2, slideY - 3.6, 5, 2.6, 0.75 * alpha, 0.7);
    if (sig.sight === 'scope') out += rect(x + 2, slideY - 4, 8, 3, 0.8 * alpha, 1);
    if (sig.sight === 'orb') out += circle(x + 4, slideY - 3, 1.8, 0.85 * alpha);
    // barrel + muzzle
    out += rect(x + slideW - 0.4, slideY + slideH * 0.36, 2 + g.barrelLen, slideH * 0.3, 0.85 * alpha, 0.6);
    out += drawMuzzle(sig, barrelEnd, slideY + slideH * 0.5, g);
    return out;
  };
  let out = '';
  if (dual) out += `<g transform="translate(9 -9) scale(.82)" opacity=".55">${body(0.85)}</g>`;
  out += body();
  if (dual) out += `<g transform="translate(-7 6) scale(.82)" opacity=".8">${body(0.9)}</g>`;
  out += drawGunProp(sig, g, {
    recvX: x,
    recvW: slideW,
    muzzleX: barrelEnd,
    topY: slideY - 3,
    magY: slideY + slideH + 4,
  });
  if (prof.charm !== 'none') out += circle(x + 8, slideY + slideH + 14, 1.6, 0.7, 0.7);
  out += identityMarks(sig);
  return fit(out, barrelEnd + 14, 32, 24);
}

function drawRevolver(sig: SkinSignature, prof: SkinProfile): string {
  const g = gunGeom(sig, 'pistol');
  const slideY = 16;
  const slideH = g.recvH;
  const slideW = g.recvW + 4;
  const barrelEnd = slideW + g.barrelLen + 2;
  let out = '';
  out += rect(0, slideY, slideW, slideH, 0.94, 1);
  out += shine(1, slideY + 1, slideW * 0.5, 0.8);
  out += circle(slideW * 0.48, slideY + slideH + 1.6, 5, 0.9);
  out += circle(slideW * 0.48, slideY + slideH + 1.6, 1.6, 0.4);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    out += circle(slideW * 0.48 + Math.cos(a) * 3.4, slideY + slideH + 1.6 + Math.sin(a) * 3.4, 0.7, 0.5);
  }
  out += poly([[3, slideY + slideH], [12, slideY + slideH], [11, slideY + slideH + 13], [4, slideY + slideH + 13.5]], 0.9);
  out += line(5, slideY + slideH + 4, 10, slideY + slideH + 4, 0.8, 0.5);
  out += rect(2, slideY - 1.4, 1.4, 1.8, 0.85);
  out += rect(slideW - 4, slideY - 1.8, 1.4, 2, 0.8);
  out += `<path d="M13 ${f(slideY + slideH + 0.6)}q4 3 0.5 5.6" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".6"/>`;
  out += rect(slideW - 1, slideY + slideH * 0.42, 2 + g.barrelLen, slideH * 0.26, 0.88, 0.6);
  out += rect(slideW * 0.2, slideY + slideH * 0.36, slideW * 0.3, slideH * 0.28, 0.35);
  out += drawMuzzle(sig, barrelEnd, slideY + slideH * 0.55, g);
  if (prof.charm !== 'none') out += circle(8, slideY + slideH + 16, 1.6, 0.7, 0.7);
  return fit(out, barrelEnd + 12, 34, 25);
}

/* ========================================================================== */
/* Melee                                                                      */
/* ========================================================================== */

function drawMelee(sig: SkinSignature, prof: SkinProfile): string {
  let out = '';
  let w = 50;
  let h = 34;
  switch (sig.archetype) {
    case 'saber':
      out +=
        rect(4, 24, 12, 4, 0.9, 1) +
        rect(2, 22.6, 3, 6.8, 0.85, 0.8) +
        poly([[16, 25.8], [40 + sig.barrelLen * 8, 8], [44 + sig.barrelLen * 8, 10.6], [17, 28.6]], 0.9) +
        poly([[18, 26.2], [42 + sig.barrelLen * 8, 9.4], [43, 11], [18.6, 27.4]], 0.35) +
        line(20, 26, 41, 10, 0.9, 0.7);
      w = 50;
      break;
    case 'katana':
      out +=
        rect(3, 25, 11, 3.6, 0.85, 1) +
        circle(15, 26.6, 2.4, 0.75, 1.1) +
        poly([[17, 26.4], [36, 12 + sig.bodyH * 4], [45, 9], [41, 14], [20, 28.6]], 0.92) +
        poly([[19, 26.8], [38, 13.6], [42, 11.6], [20, 28]], 0.3);
      w = 49;
      break;
    case 'balisong':
      out +=
        rect(2, 21, 15, 3.4, 0.9, 1.2) +
        rect(2, 27.4, 15, 3.4, 0.9, 1.2) +
        circle(18, 26, 2.6, 0.85, 0.8) +
        poly([[18, 25], [34, 13], [42, 9], [38, 16], [20, 27.4]], 0.9) +
        line(6, 22.6, 15, 22.6, 0.7, 0.45) +
        line(6, 29, 15, 29, 0.7, 0.45);
      w = 46;
      break;
    case 'karambit':
      out +=
        rect(4, 24, 9, 4, 0.85, 1) +
        circle(3.4, 29.4, 3.4, 0.75, 1.2) +
        `<path d="M13 25.6C22 12 38 12 45 24c3 6-1 11-7 11" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" opacity=".9"/>` +
        `<path d="M14 25.4C23 14 37 14 43 24" fill="none" stroke="#fff" stroke-width="1" opacity=".25"/>`;
      w = 48;
      break;
    case 'chancla':
      out +=
        poly([[6, 18], [40, 15], [46, 22], [44, 30], [14, 33], [5, 27]], 0.94) +
        poly([[8, 20], [39, 17.4], [43, 22], [42, 27.6], [15, 30.4], [7, 25.6]], 0.4) +
        line(16, 22, 28, 22, 1.2, 0.75) +
        line(28, 22, 34, 29, 1.2, 0.75) +
        line(28, 22, 22, 30, 1.2, 0.75) +
        circle(30, 22.4, 1.6, 0.7);
      w = 48;
      h = 26;
      break;
    case 'scythe':
      out +=
        line(8, 42, 30, 8, 2.4, 0.9) +
        `<path d="M30 8c10-4 16 2 15 10-8-4-13-3-17 1" fill="currentColor" opacity=".9"/>` +
        rect(6, 38, 6, 8, 0.8, 1);
      w = 50;
      h = 44;
      break;
    case 'spear':
      out +=
        line(3, 32, 38, 18, 2, 0.9) +
        poly([[38, 14.4], [50, 11], [44, 20.4]], 0.9) +
        rect(3, 29, 7, 7, 0.7, 1);
      w = 50;
      h = 30;
      break;
    case 'axe':
      out +=
        line(6, 40, 26, 10, 3.2, 0.9) +
        `<path d="M24 6c11 0 19 7 19 16-11 3-19-1-24-8z" fill="currentColor" opacity=".92"/>` +
        `<path d="M27 8.6c5 0 9 3 10 8-5 0-9-2-11-5z" fill="#fff" opacity=".2"/>` +
        rect(5, 32, 6, 8, 0.8, 1);
      w = 46;
      h = 42;
      break;
    case 'saw':
      out +=
        poly([[2, 22], [28, 18], [36, 23], [34, 33], [8, 35], [2, 29]], 0.92) +
        poly([[28, 18], [50, 14], [54, 22], [52, 30], [34, 27]], 0.85) +
        Array.from({ length: 7 }, (_, i) => poly([[46 + i * 0.4, 16.4 + i * 1.6], [51, 17.4 + i * 1.6], [49.4, 21 + i * 1.6]], 0.75)).join('') +
        circle(12, 26, 4, 0.3) +
        circle(12, 26, 1.6, 0.7) +
        line(6, 24, 30, 22, 1, 0.35);
      w = 52;
      h = 26;
      break;
    case 'hammer':
      out +=
        poly([[24, 6], [40, 4], [44, 12], [42, 22], [26, 24], [22, 15]], 0.94) +
        rect(23, 21, 6, 20, 0.85, 1) +
        rect(20, 23, 12, 3, 0.7, 0.6) +
        poly([[28, 8], [38, 6.6], [40, 12], [30, 13.4]], 0.3);
      w = 46;
      h = 42;
      break;
    case 'shovel':
      out +=
        rect(10, 8, 4.4, 22, 0.85, 1) +
        rect(6, 5, 12, 4, 0.75, 1) +
        poly([[12, 29], [23, 33], [23, 43], [12, 46], [10.4, 37]], 0.92) +
        poly([[13, 32.4], [20, 35], [20, 41.4], [13, 43.6]], 0.3);
      w = 30;
      h = 40;
      break;
    default:
      out +=
        rect(2, 25, 14, 4.4, 0.9, 1.2) +
        rect(1, 23.4, 3, 7.6, 0.8, 0.8) +
        poly([[16, 24.4], [40 + sig.barrelLen * 8, 12], [47 + sig.barrelLen * 6, 14], [18, 29]], 0.94) +
        poly([[18, 25.6], [41, 14.6], [44, 15.6], [19, 27.6]], 0.35) +
        line(18, 26.4, 40, 15.4, 0.8, 0.55);
      w = 52;
      break;
  }
  if (prof.charm !== 'none') out += circle(8, 38, 2, 0.7, 1);
  if (sig.stock === 'ring') out += circle(6, 22, 2.6, 0.6, 1);
  for (let i = 0; i < sig.detail - 1; i++) {
    out += poly([[18 + i * 3.4, 31 + (i % 2)], [21 + i * 3.4, 33 + (i % 2)], [19 + i * 3.4, 35 + (i % 2)]], 0.5);
  }
  out = around(out, 0.9 + sig.barrelLen * 0.2) + identityMarks(sig);
  return fit(out, w * (0.9 + sig.barrelLen * 0.2), h * (0.9 + sig.barrelLen * 0.2), 25);
}

/* ========================================================================== */
/* Fists                                                                      */
/* ========================================================================== */

function drawFist(sig: SkinSignature, prof: SkinProfile): string {
  let out = '';
  if (sig.archetype === 'boxing') {
    out +=
      poly([[6, 20], [18, 14], [30, 16], [34, 24], [31, 32], [18, 35], [8, 30]], 0.94) +
      poly([[10, 22], [18, 17], [28, 19], [30, 25], [27, 30], [18, 32], [12, 28]], 0.3) +
      rect(17, 16, 2.6, 12, 0.7, 0.6) +
      rect(22, 17, 2.6, 11, 0.65, 0.6) +
      line(8, 24, 14, 26, 1.4, 0.8) +
      line(8, 28, 14, 29.4, 1.4, 0.8);
    out += `<g transform="translate(18 6) scale(.82)" opacity=".7">${out}</g>`;
    return fit(out, 56, 40, 25);
  }
  if (sig.archetype === 'brass') {
    out +=
      line(6, 24, 38, 24, 3.4, 0.85) +
      circle(12, 24, 3, 0.5, 2.4) +
      circle(20, 24, 3, 0.5, 2.4) +
      circle(28, 24, 3, 0.5, 2.4) +
      circle(36, 24, 3, 0.5, 2.4) +
      rect(5, 20.6, 3.4, 6.8, 0.9) +
      rect(6, 27, 4, 8, 0.75, 1);
    return fit(out, 44, 34, 25);
  }
  // Wraps / gauntlets
  out +=
    poly([[8, 18], [26, 16], [31, 22], [29, 32], [12, 33], [7, 26]], 0.92) +
    rect(9, 19.4, 15, 1.6, 0.85) +
    rect(9.6, 22.6, 15, 1.6, 0.8) +
    rect(10.2, 25.8, 15, 1.6, 0.75) +
    rect(10.8, 29, 14, 1.6, 0.7) +
    line(18, 33, 20, 40, 1.2, 0.6);
  out += `<g transform="translate(22 2) scale(.8)" opacity=".7">${poly([[8, 18], [26, 16], [31, 22], [29, 32], [12, 33], [7, 26]], 0.9)}</g>`;
  if (prof.charm !== 'none') out += circle(20, 38, 1.8, 0.7, 0.8);
  out += identityMarks(sig);
  return fit(out, 52, 40, 24);
}

/* ========================================================================== */
/* Grenades                                                                   */
/* ========================================================================== */

function drawGrenade(sig: SkinSignature, prof: SkinProfile): string {
  let out = '';
  switch (sig.archetype) {
    case 'bulb':
      out +=
        circle(24, 30, 11, 0.55) +
        circle(24, 30, 11, 0.85, 1) +
        `<path d="M18 36c2 4 10 4 12 0" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".8"/>` +
        `<path d="M22 34c0 3 1 5 2 6" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".6"/>` +
        rect(19, 9.4, 10, 4, 0.9, 1) +
        rect(19.6, 6.4, 8.8, 3.4, 0.8, 1) +
        line(20, 12, 28, 12, 0.8, 0.5) +
        line(20, 15, 28, 15, 0.8, 0.5) +
        circle(21.6, 26, 2, 0.5);
      break;
    case 'disco':
      out +=
        circle(24, 27, 11.4, 0.9) +
        Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2;
          const b = a + 0.42;
          return poly(
            [
              [24 + Math.cos(a) * 11, 27 + Math.sin(a) * 11],
              [24 + Math.cos(a + 0.24) * 11, 27 + Math.sin(a + 0.24) * 11],
              [24 + Math.cos(a + 0.24) * 4, 27 + Math.sin(a + 0.24) * 4],
              [24 + Math.cos(b) * 4, 27 + Math.sin(b) * 4],
            ],
            0.4,
          );
        }).join('') +
        circle(24, 6.4, 2, 0.8) +
        rect(23, 8, 2, 6, 0.7) +
        line(12, 16, 8, 10, 0.8, 0.45) +
        line(36, 18, 40, 12, 0.8, 0.45);
      break;
    case 'whoopee':
      out +=
        poly([[8, 30], [22, 22], [40, 26], [42, 36], [26, 42], [10, 38]], 0.9) +
        poly([[12, 30], [23, 25], [37, 28], [38, 34], [25, 38], [13, 35]], 0.35) +
        rect(38, 27, 8, 3.4, 0.85, 1.6) +
        `<path d="M46 28.6c5 1 6-3 3-5" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".7"/>` +
        line(12, 40, 6, 44, 1.2, 0.5);
      break;
    case 'dynamite':
      out +=
        rect(14, 18, 6, 22, 0.92, 1.6) +
        rect(21, 15, 6, 25, 0.86, 1.6) +
        rect(28, 18, 6, 22, 0.92, 1.6) +
        rect(12, 24, 22, 4, 0.65, 0.6) +
        `<path d="M28 15c4-4 6-8 10-6" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".8"/>` +
        circle(39, 8.4, 2.2, 0.85) +
        line(16, 22, 16, 36, 0.7, 0.4);
      break;
    case 'bag':
      out +=
        poly([[12, 20], [30, 16], [40, 24], [38, 40], [18, 42], [10, 30]], 0.9) +
        line(14, 19, 30, 16, 1.4, 0.7) +
        circle(24, 29, 3.4, 0.45) +
        `<path d="M24 25.6v6.8M20.6 29h6.8" stroke="currentColor" stroke-width="1.2" opacity=".8"/>` +
        circle(40, 40, 3, 0.8) +
        circle(44, 36, 2.4, 0.7) +
        circle(10, 36, 2, 0.6);
      break;
    case 'camera':
      out +=
        rect(10, 20, 28, 18, 0.92, 2.4) +
        circle(24, 29, 6.6, 0.95) +
        circle(24, 29, 3.6, 0.35) +
        circle(24, 29, 1.6, 0.55) +
        rect(12, 15, 8, 5, 0.85, 1) +
        rect(28, 16.4, 5, 3.6, 0.7, 0.8) +
        line(12, 24, 12, 34, 0.8, 0.4);
      break;
    case 'tube':
      out +=
        line(8, 38, 14, 10, 3, 0.9) +
        rect(4, 34, 8, 8, 0.85, 1) +
        rect(11, 20, 9, 20, 0.55, 1) +
        rect(18, 22, 9, 16, 0.4, 1) +
        rect(25, 24, 8, 12, 0.3, 1) +
        rect(32, 26, 6, 8, 0.25, 1) +
        circle(44, 12, 5.4, 0.85) +
        circle(44, 12, 2.2, 0.35);
      break;
    case 'pad':
      out +=
        rect(6, 26, 32, 6, 0.92, 2) +
        rect(8, 32, 28, 4, 0.55, 1.6) +
        `<path d="M10 26q10-12 24 0" fill="none" stroke="currentColor" stroke-width="2.2" opacity=".8"/>` +
        `<path d="M14 26q8-7 16 0" fill="none" stroke="currentColor" stroke-width="1" opacity=".4"/>`;
      break;
    case 'crate':
      out +=
        rect(9, 14, 28, 24, 0.9, 2) +
        rect(11, 16, 24, 20, 0.35, 1.4) +
        line(9, 14, 37, 38, 1.4, 0.6) +
        line(37, 14, 9, 38, 1.4, 0.6) +
        rect(20, 22, 6, 6, 0.55, 1) +
        circle(23, 25, 1.6, 0.8);
      break;
    case 'horn':
      out +=
        `<path d="M10 28l16-10v20L10 32z" fill="currentColor" opacity=".92"/>` +
        `<path d="M26 18c8 0 12 4 12 10s-4 10-12 10" fill="none" stroke="currentColor" stroke-width="3.2" opacity=".9"/>` +
        rect(26, 22, 5, 12, 0.45, 1.4) +
        rect(20, 20, 5, 16, 0.3, 1.4) +
        line(12, 30, 22, 30, 1, 0.4);
      break;
    case 'bottle':
      out +=
        rect(14, 18, 16, 18, 0.92, 2.2) +
        rect(19, 10, 6, 9, 0.85, 1) +
        rect(13, 12, 18, 4, 0.7, 1) +
        lightClip(16, 22, 12, 5, 0.28) +
        circle(22, 38, 2.4, 0.6);
      break;
    case 'trap':
      out +=
        circle(24, 27, 10, 0.22, 1.2) +
        rect(19, 16, 10, 12, 0.92, 1.4) +
        rect(21, 18, 6, 3, 0.35, 0.6) +
        line(19, 22, 29, 22, 0.8, 0.5) +
        line(24, 11, 24, 15, 1.2, 0.8) +
        line(17, 8, 24, 12, 0.8, 0.5) +
        line(31, 8, 24, 12, 0.8, 0.5) +
        `<path d="M16 40q8 6 16 0" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".5"/>`;
      break;
    case 'balloon':
      out +=
        circle(18, 20, 6, 0.8) +
        circle(30, 16, 5, 0.7) +
        circle(38, 25, 4.4, 0.65) +
        line(18, 26, 24, 40, 0.8, 0.55) +
        line(30, 21, 24, 40, 0.8, 0.55) +
        line(38, 30, 24, 40, 0.8, 0.55) +
        circle(24, 41, 2, 0.8);
      break;
    case 'cosmic':
      out +=
        circle(24, 27, 9.6, 0.8) +
        circle(24, 27, 5, 0.35) +
        `<ellipse cx="24" cy="27" rx="15" ry="4.4" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".55" transform="rotate(-18 24 27)"/>`;
      break;
    default:
      out +=
        circle(24, 28, 9, 0.9) +
        rect(21, 10, 6, 4, 0.85, 1) +
        line(16, 20, 32, 20, 0.9, 0.45) +
        line(14, 28, 34, 28, 0.9, 0.45) +
        line(16, 36, 32, 36, 0.9, 0.45) +
        rect(33, 15, 4, 4, 0.7, 0.8);
      break;
  }
  if (prof.charm !== 'none') out += circle(40, 12, 2, 0.7, 0.9);
  for (let i = 0; i < sig.detail - 1; i++) {
    const a = (i / Math.max(1, sig.detail - 1)) * Math.PI * 2 + sig.variant * 0.4;
    out += circle(24 + Math.cos(a) * 14, 27 + Math.sin(a) * 14, 1.5, 0.55);
  }
  const gk = 0.88 + sig.bodyH * 0.22;
  out = around(out, gk, 24, 28) + identityMarks(sig);
  return fit(out, 52 * gk, 46 * gk, 26);
}

/* ========================================================================== */
/* Public API                                                                 */
/* ========================================================================== */

/**
 * Draw a skin's own weapon model. Every finish composites a complete weapon
 * from receiver, barrel, stock, magazine, sight, muzzle and its signature prop
 * rather than tinting one shared silhouette, so no two cards show the same gun.
 */
export function skinWeaponIcon(skin: SkinDef, size = 92, weaponOverride?: WeaponId): string {
  const weapon = weaponOverride ?? skin.weapon ?? 'assault';
  const family = weaponFamilyOf(weapon);
  const sig = skinSignature(skin, weapon);
  const prof = skinProfile(skin, weapon);
  const art =
    skin.id === 'standard'
      ? `<path d="${PATHS[weapon]}" opacity=".92"/>`
      : family === 'melee'
        ? drawMelee(sig, prof)
        : family === 'fists'
          ? drawFist(sig, prof)
          : family === 'bow'
            ? drawBow(sig)
            : family === 'grenade'
              ? drawGrenade(sig, prof)
            : weapon === 'revolver'
              ? drawRevolver(sig, prof)
              : weapon === 'energy'
                ? drawPistol(sig, prof, true)
                : weapon === 'handgun'
                  ? drawPistol(sig, prof, false)
                  : drawRifle(sig, prof);
  return `<svg class="wicon skin-wicon" width="${size}" height="${size}" viewBox="0 0 64 56" fill="currentColor" aria-hidden="true">${art}</svg>`;
}

export function weaponIcon(id: WeaponId, size = 34): string {
  return `<svg class="wicon" width="${size}" height="${size}" viewBox="0 0 64 56" fill="currentColor" aria-hidden="true"><path d="${PATHS[id]}"/></svg>`;
}

export const skullIcon = (size = 22): string => `
<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M12 2C7.3 2 3.5 5.6 3.5 10.2c0 2.7 1.3 5.1 3.4 6.7V21c0 .6.4 1 1 1h1.7l.6-2.4h3.6l.6 2.4h1.7c.6 0 1-.4 1-1v-4.1c2.1-1.6 3.4-4 3.4-6.7C20.5 5.6 16.7 2 12 2zm-3.2 10.6a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4zm6.4 0a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4z"/>
</svg>`;

export const gearIcon = (size = 20): string => `
<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
  <path d="M19.4 13a7.6 7.6 0 0 0 .1-1 7.6 7.6 0 0 0-.1-1l2.1-1.6a.5.5 0 0 0 .1-.6l-2-3.4a.5.5 0 0 0-.6-.2l-2.5 1a7.4 7.4 0 0 0-1.7-1l-.4-2.6a.5.5 0 0 0-.5-.4h-4a.5.5 0 0 0-.5.4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1a.5.5 0 0 0-.6.2l-2 3.4a.5.5 0 0 0 .1.6L4.5 11a7.6 7.6 0 0 0 0 2l-2.1 1.6a.5.5 0 0 0-.1.6l2 3.4c.1.2.4.3.6.2l2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.6c0 .2.2.4.5.4h4c.3 0 .5-.2.5-.4l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.5 1c.2.1.5 0 .6-.2l2-3.4a.5.5 0 0 0-.1-.6L19.4 13zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z"/>
</svg>`;

export const chatIcon = (size = 16): string => `
<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 1-2z"/></svg>`;

export const micIcon = (size = 16): string => `
<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 15a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v7a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12h-2z"/></svg>`;

export const signalIcon = (): string => `
<svg width="18" height="14" viewBox="0 0 18 14" fill="currentColor" aria-hidden="true">
  <rect x="0" y="9" width="3" height="5" rx="1"/><rect x="5" y="6" width="3" height="8" rx="1"/>
  <rect x="10" y="3" width="3" height="11" rx="1"/><rect x="15" y="0" width="3" height="14" rx="1"/>
</svg>`;

export const trophyIcon = (size = 14): string => `
<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h12v3h3v3c0 3-2.4 5.4-5.3 5.9A6 6 0 0 1 13 17.9V20h4v2H7v-2h4v-2.1a6 6 0 0 1-2.7-2.9C5.4 14.4 3 12 3 9V6h3V3zm0 5H4.5v1c0 1.7 1.1 3.1 2.7 3.6A6 6 0 0 1 6 9V8zm12 0v1c0 .9-.3 1.8-.7 2.6 1.6-.5 2.7-1.9 2.7-3.6V8H18z"/></svg>`;

export const diamondGem = (): string => `
<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
  <defs>
    <linearGradient id="gemR" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff8a8a"/><stop offset="0.45" stop-color="#e0202f"/><stop offset="1" stop-color="#8e0d18"/>
    </linearGradient>
  </defs>
  <path d="M20 2l13 8 5 10-18 18L2 20 7 10z" fill="url(#gemR)" stroke="#2a0509" stroke-width="1.4"/>
  <path d="M20 2l13 8H7z" fill="#ffb3b3" opacity=".55"/>
  <path d="M7 10h26l-6 8H13z" fill="#ffffff" opacity=".18"/>
  <path d="M13 18h14l-7 20z" fill="#ffffff" opacity=".12"/>
</svg>`;
