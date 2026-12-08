import type { SkinDef } from './progression';
import type { WeaponId } from './types';

/**
 * Procedural silhouette identity for one skin.
 *
 * The case catalogue has 145 finishes but the playable roster has only ten
 * base viewmodels. A profile gives every finish its own attachments, proportions
 * and motion so it is no longer the same gun with a different colour map.
 */
export type SkinFrame = 'standard' | 'compact' | 'long' | 'heavy' | 'split' | 'angular' | 'skeletal' | 'bullpup';
export type SkinTop = 'irons' | 'holo' | 'scope' | 'carry' | 'orb' | 'launcher' | 'none';
export type SkinFront = 'brake' | 'suppressor' | 'prongs' | 'spike' | 'coil' | 'blade' | 'none';
export type SkinStock = 'solid' | 'skeletal' | 'folded' | 'twin' | 'fin' | 'ring' | 'none';
export type SkinSide = 'canister' | 'rail' | 'fins' | 'chain' | 'orb' | 'spikes' | 'mag';
export type SkinCharm = 'none' | 'diamond' | 'ring' | 'bolt' | 'drop';
export type SkinEdge = 'plain' | 'serrated' | 'energy' | 'hook' | 'cleaver' | 'twin';
export type SkinShell = 'frag' | 'canister' | 'orb' | 'disc' | 'cluster';
export type SkinMotion = 'light' | 'balanced' | 'heavy';

export interface SkinProfile {
  seed: number;
  frame: SkinFrame;
  top: SkinTop;
  front: SkinFront;
  stock: SkinStock;
  side: SkinSide;
  charm: SkinCharm;
  edge: SkinEdge;
  shell: SkinShell;
  motion: SkinMotion;
  /** Pitch multiplier used by the synthesized weapon audio. */
  audioPitch: number;
  /** 0-2. Used by the art/viewmodel to pick an accent material. */
  accent: number;
  /** Number of decorative plates, fins or spikes (3-7). */
  detailCount: number;
  /** Small deterministic scale change so even same-category skins differ. */
  lengthJitter: number;
  /** Small deterministic rotation for an asymmetric finish. */
  tilt: number;
  /** Short labels shown on the locker card. */
  traits: string[];
}

const FRAME_LABEL: Record<SkinFrame, string> = {
  standard: 'STANDARD FRAME',
  compact: 'COMPACT FRAME',
  long: 'LONG FRAME',
  heavy: 'HEAVY FRAME',
  split: 'SPLIT FRAME',
  angular: 'ANGULAR FRAME',
  skeletal: 'SKELETAL FRAME',
  bullpup: 'BULLPUP FRAME',
};

const TOP_LABEL: Record<SkinTop, string> = {
  irons: 'IRON SIGHTS',
  holo: 'HOLO SIGHT',
  scope: 'TELESCOPIC SCOPE',
  carry: 'CARRY RAIL',
  orb: 'ORB SIGHT',
  launcher: 'UNDERBARREL',
  none: 'SHAVED TOP',
};

const FRONT_LABEL: Record<SkinFront, string> = {
  brake: 'MUZZLE BRAKE',
  suppressor: 'SUPPRESSOR',
  prongs: 'TRIPLE PRONGS',
  spike: 'SPIKE MUZZLE',
  coil: 'PLASMA COIL',
  blade: 'BAYONET',
  none: 'FLUSH MUZZLE',
};

const STOCK_LABEL: Record<SkinStock, string> = {
  solid: 'SOLID STOCK',
  skeletal: 'SKELETAL STOCK',
  folded: 'FOLDED STOCK',
  twin: 'TWIN RAILS',
  fin: 'FIN STOCK',
  ring: 'RING STOCK',
  none: 'STOCKLESS',
};

const SIDE_LABEL: Record<SkinSide, string> = {
  canister: 'SIDE CANISTER',
  rail: 'SIDE RAIL',
  fins: 'SIDE FINS',
  chain: 'SIDE CHAIN',
  orb: 'SIDE ORB',
  spikes: 'SIDE SPIKES',
  mag: 'EXTENDED MAG',
};

const CHARM_LABEL: Record<SkinCharm, string> = {
  none: '',
  diamond: 'DIAMOND CHARM',
  ring: 'RING CHARM',
  bolt: 'BOLT CHARM',
  drop: 'DROP CHARM',
};

const EDGE_LABEL: Record<SkinEdge, string> = {
  plain: 'CLEAN EDGE',
  serrated: 'SERRATED EDGE',
  energy: 'ENERGY EDGE',
  hook: 'HOOK POINT',
  cleaver: 'CLEAVER BLADE',
  twin: 'TWIN BLADE',
};

const SHELL_LABEL: Record<SkinShell, string> = {
  frag: 'FRAG SHELL',
  canister: 'CANISTER SHELL',
  orb: 'ORB SHELL',
  disc: 'DISC SHELL',
  cluster: 'CLUSTER SHELL',
};

const MOTION_LABEL: Record<SkinMotion, string> = {
  light: 'LIGHT RECOIL',
  balanced: 'BALANCED RECOIL',
  heavy: 'HEAVY RECOIL',
};

function hashText(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const cache = new Map<string, SkinProfile>();

function pick<T>(list: readonly T[], n: number): T {
  return list[n % list.length];
}

function weaponFamily(weapon: WeaponId): 'pistol' | 'rifle' | 'melee' | 'fists' | 'grenade' {
  if (weapon === 'handgun' || weapon === 'revolver') return 'pistol';
  if (weapon === 'knife') return 'melee';
  if (weapon === 'fists') return 'fists';
  if (weapon === 'grenade') return 'grenade';
  return 'rifle';
}

export function skinProfile(skin: SkinDef, weaponOverride?: WeaponId): SkinProfile {
  const weapon = weaponOverride ?? skin.weapon ?? 'assault';
  const key = `${skin.id}|${weapon}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const seed = hashText(`${skin.id}|${skin.name}|${weapon}|${skin.finish ?? ''}`);
  const family = weaponFamily(weapon);
  const n = (shift: number): number => (seed >>> shift) % 997;
  const framePool: SkinFrame[] =
    family === 'pistol'
      ? ['standard', 'compact', 'split', 'angular', 'heavy', 'skeletal']
      : family === 'melee'
        ? ['standard', 'angular', 'skeletal', 'heavy', 'split']
        : ['standard', 'compact', 'long', 'heavy', 'split', 'angular', 'skeletal', 'bullpup'];
  const frame = pick(framePool, n(0));
  const top: SkinTop =
    family === 'pistol'
      ? pick(['irons', 'holo', 'orb', 'scope', 'none'], n(4))
      : family === 'rifle'
        ? pick(['irons', 'holo', 'scope', 'carry', 'orb', 'launcher'], n(4))
        : 'none';
  const front: SkinFront =
    family === 'pistol'
      ? pick(['brake', 'suppressor', 'spike', 'coil', 'none'], n(8))
      : family === 'melee'
        ? pick(['blade', 'spike', 'none'], n(8))
        : pick(['brake', 'suppressor', 'prongs', 'spike', 'coil', 'blade'], n(8));
  const stock: SkinStock =
    family === 'pistol'
      ? pick(['none', 'ring', 'fin', 'folded'], n(12))
      : family === 'melee'
        ? pick(['solid', 'ring', 'skeletal', 'none'], n(12))
        : pick(['solid', 'skeletal', 'folded', 'twin', 'fin', 'ring', 'none'], n(12));
  const side: SkinSide =
    family === 'grenade'
      ? pick(['canister', 'fins', 'chain', 'orb', 'spikes'], n(16))
      : pick(['canister', 'rail', 'fins', 'chain', 'orb', 'spikes', 'mag'], n(16));
  const charm: SkinCharm = pick(['none', 'none', 'diamond', 'ring', 'bolt', 'drop'], n(20));
  const edge: SkinEdge = pick(['plain', 'serrated', 'energy', 'hook', 'cleaver', 'twin'], n(24));
  const shell: SkinShell = pick(['frag', 'canister', 'orb', 'disc', 'cluster'], n(28));
  const motion: SkinMotion = pick(['light', 'balanced', 'heavy'], n(32));
  const profile: SkinProfile = {
    seed,
    frame,
    top,
    front,
    stock,
    side,
    charm,
    edge,
    shell,
    motion,
    audioPitch: 0.88 + (n(36) % 25) / 100,
    accent: n(40) % 3,
    detailCount: 3 + (n(44) % 5),
    lengthJitter: 0.9 + (n(48) % 23) / 100,
    tilt: ((n(52) % 15) - 7) * 0.012,
    traits: [],
  };

  const traits: string[] = [MOTION_LABEL[motion]];
  if (family === 'melee') {
    traits.unshift(EDGE_LABEL[edge]);
    traits.push(STOCK_LABEL[stock]);
  } else if (family === 'fists') {
    traits.unshift('GAUNTLET FRAME');
    traits.push(SIDE_LABEL[side]);
  } else if (family === 'grenade') {
    traits.unshift(SHELL_LABEL[shell]);
    traits.push(SIDE_LABEL[side]);
  } else {
    traits.unshift(TOP_LABEL[top]);
    traits.push(FRONT_LABEL[front]);
    if (traits.length < 4) traits.push(STOCK_LABEL[stock]);
  }
  if (charm !== 'none') traits.push(CHARM_LABEL[charm]);
  if (FRAME_LABEL[frame] && family !== 'fists' && family !== 'grenade' && traits.length < 5) traits.push(FRAME_LABEL[frame]);
  profile.traits = traits.filter(Boolean);
  cache.set(key, profile);
  return profile;
}

export function skinTraits(skin: SkinDef, limit = 3, weaponOverride?: WeaponId): string[] {
  return skinProfile(skin, weaponOverride).traits.slice(0, limit);
}

export function weaponFamilyOf(weapon: WeaponId): 'pistol' | 'rifle' | 'melee' | 'fists' | 'grenade' {
  return weaponFamily(weapon);
}
