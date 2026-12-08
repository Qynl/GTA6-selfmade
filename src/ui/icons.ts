import type { SkinDef } from '../core/progression';
import { skinProfile, weaponFamilyOf, type SkinProfile } from '../core/skinProfiles';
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

/* -------------------------------------------------------------------------- */
/* Skin hardware                                                              */
/* -------------------------------------------------------------------------- */

function topHardware(profile: SkinProfile, pistol: boolean): string {
  const x = pistol ? 29 : 32;
  const y = pistol ? 8 : 5;
  const glow = 0.55;
  switch (profile.top) {
    case 'scope':
      return `
        <rect x="${x}" y="${y}" width="15" height="6" rx="2" opacity=".95"/>
        <rect x="${x + 2}" y="${y - 2}" width="3" height="2" opacity=".65"/>
        <rect x="${x + 10}" y="${y - 2}" width="3" height="2" opacity=".65"/>
        <circle cx="${x + 14}" cy="${y + 3}" r="2.2" fill="#fff" opacity=".55"/>
        <circle cx="${x + 14}" cy="${y + 3}" r="1.1" fill="currentColor" opacity=".9"/>`;
    case 'holo':
      return `
        <rect x="${x + 2}" y="${y + 1}" width="10" height="6" rx="1.5" opacity=".9"/>
        <rect x="${x + 4}" y="${y + 2}" width="6" height="3" rx=".7" fill="#fff" opacity="${glow}"/>
        <rect x="${x + 6}" y="${y + 7}" width="2" height="4" opacity=".8"/>`;
    case 'carry':
      return `
        <path d="M${x + 1} ${y + 1}h14v3h-3v3h-2V4h-4v3h-2V4h-3z" opacity=".9"/>
        <rect x="${x + 3}" y="${y + 4}" width="2" height="4" opacity=".55"/>
        <rect x="${x + 11}" y="${y + 4}" width="2" height="4" opacity=".55"/>`;
    case 'orb':
      return `
        <circle cx="${x + 7}" cy="${y + 4}" r="3.5" opacity=".9"/>
        <circle cx="${x + 7}" cy="${y + 4}" r="1.5" fill="#fff" opacity="${glow}"/>
        <path d="M${x + 7} ${y + 8}v4" stroke="currentColor" stroke-width="1.4" opacity=".7"/>`;
    case 'launcher':
      return `
        <rect x="${x + 1}" y="${y + 1}" width="12" height="5" rx="2" opacity=".9"/>
        <circle cx="${x + 3}" cy="${y + 3.5}" r="1.5" opacity=".7"/>
        <circle cx="${x + 11}" cy="${y + 3.5}" r="1.5" opacity=".7"/>
        <path d="M${x + 4} ${y + 6}v4M${x + 10} ${y + 6}v4" stroke="currentColor" stroke-width="1.2"/>`;
    case 'irons':
      return `
        <rect x="${x + 2}" y="${y + 2}" width="2" height="5" opacity=".9"/>
        <rect x="${x + 11}" y="${y + 2}" width="2" height="5" opacity=".9"/>
        <rect x="${x + 2}" y="${y + 1}" width="7" height="1.5" opacity=".6"/>`;
    default:
      return '';
  }
}

function frontHardware(profile: SkinProfile, pistol: boolean): string {
  const x = pistol ? 49 : 56;
  const y = pistol ? 20 : 15;
  switch (profile.front) {
    case 'suppressor':
      return `
        <rect x="${x}" y="${y}" width="12" height="8" rx="3.5" opacity=".95"/>
        <rect x="${x + 3}" y="${y + 2}" width="1.5" height="4" opacity=".4"/>
        <rect x="${x + 6}" y="${y + 2}" width="1.5" height="4" opacity=".4"/>
        <rect x="${x + 9}" y="${y + 2}" width="1.5" height="4" opacity=".4"/>`;
    case 'brake':
      return `
        <rect x="${x}" y="${y}" width="8" height="9" rx="1.5" opacity=".95"/>
        <rect x="${x + 2}" y="${y + 2}" width="4" height="1.5" fill="#0a0d12" opacity=".8"/>
        <rect x="${x + 2}" y="${y + 5.5}" width="4" height="1.5" fill="#0a0d12" opacity=".8"/>
        <path d="M${x + 8} ${y + 2}h3v2h-3zM${x + 8} ${y + 5.5}h3v2h-3z" opacity=".8"/>`;
    case 'prongs':
      return `
        <path d="M${x} ${y}h8v3l-4 2-4-2z" opacity=".95"/>
        <path d="M${x + 1} ${y + 3}l3 7 2-7zM${x + 7} ${y + 3}l3 7 2-7z" opacity=".7"/>`;
    case 'spike':
      return `
        <path d="M${x} ${y + 1}h5l8 3.5-8 3.5h-5z" opacity=".95"/>
        <path d="M${x + 2} ${y + 3}h3v3H${x + 2}z" fill="#0a0d12" opacity=".55"/>`;
    case 'coil':
      return `
        <rect x="${x}" y="${y + 1}" width="8" height="7" rx="2" opacity=".9"/>
        <circle cx="${x + 3}" cy="${y + 4.5}" r="3" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".8"/>
        <circle cx="${x + 7}" cy="${y + 4.5}" r="3" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".55"/>
        <circle cx="${x + 10}" cy="${y + 4.5}" r="1.6" fill="#fff" opacity=".55"/>`;
    case 'blade':
      return `
        <path d="M${x} ${y + 1}h5l7 2-7 5h-5z" opacity=".95"/>
        <path d="M${x + 4} ${y + 4}l10-4-3 8z" fill="#fff" opacity=".28"/>`;
    default:
      return '';
  }
}

function stockHardware(profile: SkinProfile, pistol: boolean): string {
  const x = pistol ? 9 : 2;
  const y = pistol ? 27 : 17;
  switch (profile.stock) {
    case 'solid':
      return `<path d="M${x + 12} ${y}h-8l-3 4v7l3 4h8z" opacity=".9"/><rect x="${x + 3}" y="${y + 4}" width="5" height="7" fill="#0a0d12" opacity=".28"/>`;
    case 'skeletal':
      return `
        <path d="M${x + 12} ${y}h-7v3l-5 2v7l5 2v3h7z" opacity=".55"/>
        <path d="M${x + 7} ${y + 1}v13M${x + 10} ${y + 1}v13" stroke="currentColor" stroke-width="1.6"/>
        <rect x="${x + 1}" y="${y + 6}" width="3" height="4" opacity=".9"/>`;
    case 'folded':
      return `
        <path d="M${x + 12} ${y + 1}l-7 2-2 5 6-1 3 3z" opacity=".9"/>
        <path d="M${x + 6} ${y + 3}l-3 3 1 2 3-2z" opacity=".55"/>`;
    case 'twin':
      return `
        <rect x="${x + 3}" y="${y + 1}" width="9" height="2" opacity=".9"/>
        <rect x="${x + 3}" y="${y + 6}" width="9" height="2" opacity=".9"/>
        <rect x="${x + 2}" y="${y + 9}" width="3" height="5" opacity=".7"/>
        <rect x="${x + 10}" y="${y + 9}" width="2" height="5" opacity=".7"/>`;
    case 'fin':
      return `
        <path d="M${x + 12} ${y + 1}h-7l-4 6 4 7h7z" opacity=".85"/>
        <path d="M${x + 5} ${y + 3}l-5 5 5 5z" opacity=".5"/>`;
    case 'ring':
      return `
        <path d="M${x + 12} ${y + 1}h-6l-4 4v5l4 4h6" fill="none" stroke="currentColor" stroke-width="2" opacity=".9"/>
        <circle cx="${x + 3}" cy="${y + 7}" r="4" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".6"/>`;
    default:
      return '';
  }
}

function sideHardware(profile: SkinProfile): string {
  const x = 31;
  const y = 24;
  switch (profile.side) {
    case 'canister':
      return `
        <rect x="${x}" y="${y}" width="11" height="7" rx="3" opacity=".9"/>
        <rect x="${x + 2}" y="${y + 2}" width="1.4" height="3" opacity=".45"/>
        <rect x="${x + 6}" y="${y + 2}" width="1.4" height="3" opacity=".45"/>
        <path d="M${x + 11} ${y + 2}h4v3h-4z" opacity=".7"/>`;
    case 'rail':
      return `<rect x="${x - 2}" y="${y + 2}" width="16" height="2" opacity=".9"/><rect x="${x + 1}" y="${y + 5}" width="4" height="3" opacity=".55"/><rect x="${x + 8}" y="${y + 5}" width="4" height="3" opacity=".55"/>`;
    case 'fins':
      return `<path d="M${x} ${y + 7}l4-6 2 6zM${x + 6} ${y + 7}l4-6 2 6zM${x + 12} ${y + 7}l4-6 2 6z" opacity=".85"/>`;
    case 'chain':
      return `<circle cx="${x + 1}" cy="${y + 6}" r="2.6" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="${x + 7}" cy="${y + 8}" r="2.6" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="${x + 13}" cy="${y + 6}" r="2.6" fill="none" stroke="currentColor" stroke-width="1.3"/>`;
    case 'orb':
      return `<circle cx="${x + 7}" cy="${y + 5}" r="4" opacity=".9"/><circle cx="${x + 7}" cy="${y + 5}" r="1.6" fill="#fff" opacity=".6"/><path d="M${x + 2} ${y + 5}h2M${x + 10} ${y + 5}h2" stroke="currentColor" stroke-width="1.2"/>`;
    case 'spikes':
      return `<path d="M${x} ${y + 7}l3-6 2 6zM${x + 6} ${y + 7}l3-6 2 6zM${x + 12} ${y + 7}l3-6 2 6z" opacity=".8"/>`;
    case 'mag':
      return `<path d="M${x + 2} ${y + 1}h8v8l-2 6h-5l-1-6z" opacity=".9"/><rect x="${x + 4}" y="${y + 4}" width="4" height="1.5" opacity=".4"/><rect x="${x + 4}" y="${y + 7}" width="4" height="1.5" opacity=".4"/>`;
  }
}

function charmHardware(profile: SkinProfile): string {
  if (profile.charm === 'none') return '';
  const x = 43;
  const y = 34;
  const common = `<path d="M${x} ${y}v5" stroke="currentColor" stroke-width="1" opacity=".65"/>`;
  switch (profile.charm) {
    case 'diamond':
      return `${common}<path d="M${x} ${y + 5}l4 3-4 5-4-5z" opacity=".9"/><path d="M${x} ${y + 7}l2 1-2 2-2-2z" fill="#fff" opacity=".45"/>`;
    case 'ring':
      return `${common}<circle cx="${x}" cy="${y + 8}" r="4" fill="none" stroke="currentColor" stroke-width="2" opacity=".9"/>`;
    case 'bolt':
      return `${common}<path d="M${x + 2} ${y + 5}l-5 6h4l-1 5 5-7h-4z" opacity=".9"/>`;
    case 'drop':
      return `${common}<path d="M${x} ${y + 5}c4 3 5 6 0 9-5-3-4-6 0-9z" opacity=".9"/><circle cx="${x}" cy="${y + 9}" r="1.3" fill="#fff" opacity=".5"/>`;
    default:
      return '';
  }
}

function frameHardware(profile: SkinProfile): string {
  const count = profile.detailCount;
  switch (profile.frame) {
    case 'heavy':
      return `<path d="M22 18h17l4 7-4 9H22l-4-9z" opacity=".28"/><path d="M20 20h21v3H20z" opacity=".65"/><rect x="27" y="30" width="${count}" height="2" opacity=".55"/>`;
    case 'split':
      return `<path d="M23 16h7v17h-7zM38 16h7v17h-7z" opacity=".23"/><path d="M30 19h8v2h-8zM30 24h8v2h-8z" opacity=".7"/>`;
    case 'angular':
      return `<path d="M23 18l9-4 10 4 3 8-6 7H26l-6-7z" opacity=".2"/><path d="M25 31l14-8 4 5-12 7z" opacity=".45"/>`;
    case 'skeletal':
      return `<path d="M24 18h16v3H24zM24 25h16v2H24zM24 31h16v2H24z" opacity=".55"/><path d="M27 18v15M37 18v15" stroke="currentColor" stroke-width="1.1" opacity=".45"/>`;
    case 'compact':
      return `<rect x="22" y="20" width="7" height="11" rx="2" opacity=".3"/><path d="M29 20h14v2H29z" opacity=".55"/>`;
    case 'long':
      return `<path d="M40 18h10v3H40zM44 23h7v2h-7z" opacity=".65"/><circle cx="48" cy="27" r="2" opacity=".5"/>`;
    case 'bullpup':
      return `<path d="M12 18h15v8H12z" opacity=".35"/><path d="M12 21h15v2H12z" opacity=".7"/>`;
    default:
      return '';
  }
}

function meleeHardware(profile: SkinProfile): string {
  const count = profile.detailCount;
  let edge = '';
  switch (profile.edge) {
    case 'serrated':
      edge = `${Array.from({ length: 5 }, (_, i) => `<path d="M${45 - i * 2.5} ${12 + i * 4}l4 2-4 2z" opacity=".85"/>`).join('')}`;
      break;
    case 'energy':
      edge = `<path d="M46 9l5 2-2 19-5 4z" opacity=".38"/><path d="M49 12l2 1-1 16-2 2z" fill="#fff" opacity=".55"/><circle cx="52" cy="20" r="1.3" fill="#fff" opacity=".8"/>`;
      break;
    case 'hook':
      edge = `<path d="M48 8l7 3-4 5-5-2z" opacity=".9"/><path d="M52 10c6 2 5 8-1 9" fill="none" stroke="currentColor" stroke-width="2.2" opacity=".85"/>`;
      break;
    case 'cleaver':
      edge = `<path d="M46 9h11l-2 22-8 3z" opacity=".55"/><path d="M48 12h7l-1 16-6 2z" fill="#fff" opacity=".18"/>`;
      break;
    case 'twin':
      edge = `<path d="M45 8l5 2-2 20-5 4z" opacity=".9"/><path d="M39 28l4 3-5 12-4-2z" opacity=".55"/>`;
      break;
    default:
      edge = `<path d="M46 9l5 2-2 20-5 4z" opacity=".72"/><path d="M48 12l2 1-1 15-2 2z" fill="#fff" opacity=".25"/>`;
  }
  let guard = '';
  if (profile.stock === 'ring') guard = `<circle cx="35" cy="33" r="5" fill="none" stroke="currentColor" stroke-width="2" opacity=".8"/>`;
  else if (profile.stock === 'skeletal') guard = `<path d="M29 32l12-3M29 35l12-3" stroke="currentColor" stroke-width="1.5" opacity=".65"/>`;
  else if (profile.stock === 'folded') guard = `<path d="M29 33h12l-2 4H29z" opacity=".7"/>`;
  else if (profile.stock !== 'none') guard = `<path d="M28 32h14v3H28z" opacity=".65"/>`;
  const wraps = Array.from({ length: 3 + (profile.seed % 4) }, (_, i) => `<path d="M18 ${30 - i * 3}l8-3" stroke="currentColor" stroke-width="1.6" opacity=".55"/>`).join('');
  const pommel = profile.charm === 'none' ? '' : `<circle cx="15" cy="35" r="2.8" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".8"/>`;
  const edgeScale = (0.9 + (profile.lengthJitter - 0.9) * 1.4).toFixed(3);
  return `<g transform="scale(${edgeScale} 1)" transform-origin="32 28">${edge}${guard}</g>${wraps}${pommel}${Array.from({ length: count - 2 }, (_, i) => `<circle cx="${30 + i * 4}" cy="${43 - i * 2}" r="1.4" opacity=".65"/>`).join('')}${identityHardware(profile)}`;
}

function fistHardware(profile: SkinProfile): string {
  const count = profile.detailCount;
  const spikes = (base: number): string =>
    Array.from({ length: count - 2 }, (_, i) => `<path d="M${base + i * 3} 20l2-6 2 6z" opacity=".85"/>`).join('');
  const knuckleEdge =
    profile.edge === 'energy'
      ? '<path d="M18 23h28" stroke="currentColor" stroke-width="2" opacity=".8"/>'
      : profile.edge === 'serrated'
        ? '<path d="M18 23l3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".8"/>'
        : profile.edge === 'hook'
          ? '<path d="M47 24c6 0 5 6-1 5" fill="none" stroke="currentColor" stroke-width="2" opacity=".8"/>'
          : '';
  return `
    <path d="M18 19h7v5h-7zM39 19h7v5h-7z" opacity=".65"/>
    ${spikes(19)}${spikes(40)}
    <circle cx="29" cy="16" r="3" opacity=".8"/><circle cx="45" cy="16" r="3" opacity=".8"/>
    <path d="M16 27h6M42 27h6" stroke="currentColor" stroke-width="2" opacity=".65"/>
    ${knuckleEdge}
    ${profile.side === 'chain' ? '<path d="M17 32l4 2 3-2 3 2M41 32l3 2 3-2" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".7"/>' : ''}
    ${profile.side === 'fins' ? '<path d="M14 24l-4 3 4 3zM50 24l4 3-4 3z" opacity=".65"/>' : ''}
    ${profile.charm !== 'none' ? `<circle cx="32" cy="34" r="2" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".75"/>` : ''}
    ${identityHardware(profile)}`;
}

function identityHardware(profile: SkinProfile): string {
  // Etched serial bars make every finish's art unique, even when its main
  // hardware family is shared. The bars sit on the receiver/body, not the barrel.
  const count = 2 + (profile.seed % 3);
  return Array.from({ length: count }, (_, i) => {
    const x = 12 + ((profile.seed >>> (i * 5 + 2)) % 37);
    const y = 14 + ((profile.seed >>> (i * 7 + 4)) % 24);
    const w = 2 + ((profile.seed >>> (i * 3 + 1)) % 5);
    return `<rect x="${x}" y="${y}" width="${w}" height="1.2" opacity=".5"/>`;
  }).join('');
}

function grenadeHardware(profile: SkinProfile): string {
  const count = profile.detailCount;
  const fins = Array.from({ length: count - 2 }, (_, i) => `<path d="M${25 + i * 5} 36l2 6h3l-2-6z" opacity=".72"/>`).join('');
  let body = '';
  switch (profile.shell) {
    case 'canister':
      body = `<rect x="25" y="18" width="19" height="22" rx="5" opacity=".5"/><rect x="25" y="24" width="19" height="3" opacity=".8"/><rect x="25" y="31" width="19" height="3" opacity=".8"/>`;
      break;
    case 'orb':
      body = `<circle cx="34" cy="28" r="12" fill="none" stroke="currentColor" stroke-width="2" opacity=".7"/><circle cx="34" cy="28" r="7" fill="none" stroke="currentColor" stroke-width="1" opacity=".5"/>`;
      break;
    case 'disc':
      body = `<path d="M23 24h22l-4 12H27z" opacity=".55"/><path d="M27 27h14v2H27z" opacity=".8"/>`;
      break;
    case 'cluster':
      body = `<circle cx="28" cy="27" r="5" opacity=".65"/><circle cx="40" cy="27" r="5" opacity=".65"/><circle cx="34" cy="36" r="5" opacity=".65"/>`;
      break;
    default:
      body = `<path d="M24 24h20v4H24zM24 31h20v4H24z" opacity=".55"/>`;
  }
  // The side rig and cap are separate from the shell so two grenades with the
  // same shell still read differently on the card and in hand.
  let rig = '';
  switch (profile.side) {
    case 'chain':
      rig = `<circle cx="19" cy="34" r="2.5" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="24" cy="37" r="2.5" fill="none" stroke="currentColor" stroke-width="1.3"/>`;
      break;
    case 'fins':
      rig = `<path d="M22 26l-5 3 5 3zM46 26l5 3-5 3z" opacity=".7"/>`;
      break;
    case 'orb':
      rig = `<circle cx="34" cy="12" r="3.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M34 15v3" stroke="currentColor" stroke-width="1.4"/>`;
      break;
    case 'spikes':
      rig = `<path d="M20 22l-4-2M48 22l4-2M22 40l-4 2M46 40l4 2" stroke="currentColor" stroke-width="1.8" opacity=".8"/>`;
      break;
    default:
      rig = `<rect x="22" y="19" width="5" height="2" opacity=".75"/><rect x="41" y="19" width="5" height="2" opacity=".75"/>`;
  }
  const charm = profile.charm === 'none' ? '' : `<path d="M34 10v5" stroke="currentColor" stroke-width="1.4"/><circle cx="34" cy="18" r="2.6" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".8"/>`;
  return `${body}${fins}${rig}${charm}${identityHardware(profile)}`;
}
function hardware(profile: SkinProfile, weapon: WeaponId): string {
  const family = weaponFamilyOf(weapon);
  if (family === 'melee') return meleeHardware(profile);
  if (family === 'fists') return fistHardware(profile);
  if (family === 'grenade') return grenadeHardware(profile);
  const pistol = family === 'pistol';
  const scale = profile.lengthJitter.toFixed(3);
  const tilt = (profile.tilt * 5).toFixed(3);
  return `<g transform="rotate(${tilt} 32 28) scale(${scale} 1)">${frameHardware(profile)}${topHardware(profile, pistol)}${frontHardware(profile, pistol)}${stockHardware(profile, pistol)}${sideHardware(profile)}${charmHardware(profile)}${identityHardware(profile)}</g>`;
}

/**
 * Draw a skin's unique silhouette and hardware. The base path stays a readable
 * weapon silhouette; the attached pieces are deterministic from the skin id.
 */
export function skinWeaponIcon(skin: SkinDef, size = 92, weaponOverride?: WeaponId): string {
  const weapon = weaponOverride ?? skin.weapon ?? 'assault';
  const profile = skinProfile(skin, weapon);
  if (skin.id === 'standard') {
    return `<svg class="wicon skin-wicon" width="${size}" height="${size}" viewBox="0 0 64 56" fill="currentColor" aria-hidden="true"><path d="${PATHS[weapon]}" opacity=".92"/></svg>`;
  }
  return `<svg class="wicon skin-wicon" width="${size}" height="${size}" viewBox="0 0 64 56" fill="currentColor" aria-hidden="true">
    <path d="${PATHS[weapon]}" opacity=".92"/>
    <g class="skin-hardware" opacity=".86">${hardware(profile, weapon)}</g>
  </svg>`;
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
