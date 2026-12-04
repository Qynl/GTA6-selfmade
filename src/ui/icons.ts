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
};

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
