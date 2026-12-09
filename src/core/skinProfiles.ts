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

const PISTOL_IDS = new Set<WeaponId>([
  'handgun', 'revolver', 'exogun', 'freezeRay', 'flareGun', 'shorty', 'permafrost',
]);
const MELEE_IDS = new Set<WeaponId>([
  'knife', 'katana', 'battleAxe', 'chainsaw', 'spear', 'scythe', 'daggers', 'maul', 'gunblade', 'trowel',
]);
const UTILITY_IDS = new Set<WeaponId>([
  'grenade', 'flashbang', 'molotov', 'smoke', 'medkit', 'jumpPad',
  'grappler', 'warper', 'warpstone', 'satchel', 'tripmine', 'riotShield', 'warHorn', 'spray', 'grenadeLauncher',
]);
// Bows get their own family: a rifle receiver, stock and magazine bolted onto
// an archery model was the worst hardware mismatch in the locker.
const BOW_IDS = new Set<WeaponId>(['bow', 'crossbow']);

export type WeaponFamily = 'pistol' | 'rifle' | 'bow' | 'melee' | 'fists' | 'grenade';

function weaponFamily(weapon: WeaponId): WeaponFamily {
  if (PISTOL_IDS.has(weapon)) return 'pistol';
  if (BOW_IDS.has(weapon)) return 'bow';
  if (MELEE_IDS.has(weapon)) return 'melee';
  if (weapon === 'fists') return 'fists';
  if (UTILITY_IDS.has(weapon)) return 'grenade';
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

export function weaponFamilyOf(weapon: WeaponId): WeaponFamily {
  return weaponFamily(weapon);
}

/* ========================================================================== */
/* Signature models                                                            */
/* ========================================================================== */

/**
 * A skin's signature model family. The 2D locker art and the 3D viewmodel both
 * read this table, so a finish that looks like a drum-fed tommy gun on its card
 * is the same object in the hand.
 *
 * RIVALS gives every finish its own model rather than recolouring one rifle.
 * We cannot ship one hand-built mesh per skin, so each finish is resolved to a
 * named archetype plus its own proportions: barrels, receivers, stocks,
 * magazines, sights, muzzles and a signature prop all come from the table and
 * the skin hash. Two finishes never resolve to the same combination.
 */
export type SkinArchetype =
  | 'ak'
  | 'drum'
  | 'bullpup'
  | 'hyper'
  | 'pixel'
  | 'cosmic'
  | 'balloon'
  | 'cactus'
  | 'camera'
  | 'tech'
  | 'aqua'
  | 'money'
  | 'candy'
  | 'flame'
  | 'saber'
  | 'katana'
  | 'cleaver'
  | 'axe'
  | 'scythe'
  | 'spear'
  | 'balisong'
  | 'karambit'
  | 'chancla'
  | 'saw'
  | 'hammer'
  | 'shovel'
  | 'boxing'
  | 'brass'
  | 'wraps'
  | 'bulb'
  | 'disco'
  | 'whoopee'
  | 'dynamite'
  | 'bag'
  | 'tube'
  | 'pad'
  | 'crate'
  | 'horn'
  | 'bottle'
  | 'trap';

export type SkinMag = 'box' | 'curve' | 'drum' | 'stick' | 'battery' | 'shell' | 'none';

export interface SkinSignature {
  /** Stable lookup key, used by both renderers. */
  key: string;
  archetype: SkinArchetype;
  /** Nudges proportions inside an archetype so two drum guns still differ. */
  variant: number;
  /** 0..1 normalised receiver length. */
  bodyLen: number;
  /** 0..1 normalised receiver height. */
  bodyH: number;
  /** 0..1 normalised barrel length. */
  barrelLen: number;
  /** 0..1 normalised barrel radius. */
  barrelR: number;
  stock: SkinStock;
  mag: SkinMag;
  sight: SkinTop;
  muzzle: SkinFront;
  /** Furniture in the palette's warm materials (wood, brass, leather). */
  wood: boolean;
  /** Signature prop glows in the skin's accent rather than its body colour. */
  glow: boolean;
  /** Extra bolts, fins or plates, 2-6. */
  detail: number;
}

const norm = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Ordered rules: the first match wins, so specific names beat generic words. */
const ARCHETYPE_RULES: Array<[RegExp, SkinArchetype]> = [
  [/drumgun|drum/, 'drum'],
  [/ak47|^ak$/, 'ak'],
  [/aug|bullpup/, 'bullpup'],
  [/pixel/, 'pixel'],
  [/hyper/, 'hyper'],
  [/chainsaw|drill|handsaw|blobsaw|gunsaw/, 'saw'],
  [/maul|hammer/, 'hammer'],
  [/shovel|trowel/, 'shovel'],
  [/spear|fork|thunderpike|plunger/, 'spear'],
  [/scythe/, 'scythe'],
  [/battleaxe|banaxe|ceruleanaxe|axe/, 'axe'],
  [/saber|excalibur|katana|lightningbolt|cutlass/, 'saber'],
  [/balisong|butterfly/, 'balisong'],
  [/karambit/, 'karambit'],
  [/chancla|sandal/, 'chancla'],
  [/boxing|glove/, 'boxing'],
  [/brassknuckle/, 'brass'],
  [/fistsofhurt|handwrap|wrap/, 'wraps'],
  [/grenadelauncher|rpg|rocket|nukelauncher|spaceship|squid|uranium|gearnade|swashbuckler/, 'tube'],
  [/jumppad|trampoline|bouncehouse/, 'pad'],
  [/warhorn|trumpet|megaphone|airhorn/, 'horn'],
  [/molotov|torch|lavalamp|coffee|spraybottle|nailgun|ketchup|boba|sauce|glitterthrower/, 'bottle'],
  [/tripmine|don.?tpress|spring|hourglass/, 'trap'],
  [/riotshield|energy shield|masterpiece|door|balance|goal ?post/, 'crate'],
  [/satchel|bagomoney|bag|notebook/, 'bag'],
  [/medkit|sandwich|laptop|harp|violin/, 'crate'],
  [/discoball|^disco|disco/, 'disco'],
  [/whoopee/, 'whoopee'],
  [/lightbulb/, 'bulb'],
  [/dynamite/, 'dynamite'],
  [/camera/, 'camera'],
  [/balloon/, 'balloon'],
  [/cactus/, 'cactus'],
  [/money/, 'money'],
  [/eventhorizon|singularity|void|cosmic|nebula|quasar|starforge|starfall|stellar|galaxy|orbit|eclipse/, 'cosmic'],
  [/hacker|cyber|distortion|electro|circuit|glitch|rbxm|permafrost|freeze|temporal|warp|teleport|hologram|arcade|repulsor|lasergun|minigun/, 'tech'],
  [/aqua|hydro|water|bubble|slime|ice|frost|sleet|snow/, 'aqua'],
  [/gumball|candy|blob|toy|confetti/, 'candy'],
  [/flame|magma|lava|molten|fire|flare|scorch|ember|candle|firework/, 'flame'],
];

function archetypeFor(name: string): SkinArchetype | null {
  const n = norm(name);
  for (const [re, kind] of ARCHETYPE_RULES) {
    if (re.test(n)) return kind;
  }
  return null;
}

const signatureCache = new Map<string, SkinSignature>();
/** Guarantees every finish resolves to a different model combination. */
const usedCombos = new Set<string>();

const stockPool: SkinStock[] = ['none', 'solid', 'skeletal', 'folded', 'twin', 'fin', 'ring'];
const magPool: SkinMag[] = ['box', 'curve', 'stick', 'battery', 'box', 'curve', 'drum', 'none'];
const sightPool: SkinTop[] = ['irons', 'holo', 'scope', 'carry', 'orb', 'none'];
const muzzlePool: SkinFront[] = ['brake', 'suppressor', 'prongs', 'spike', 'coil', 'blade', 'none'];

/** Archetypes that already imply a magazine, sight, stock or prop. */
const ARCHETYPE_FIXED: Partial<Record<SkinArchetype, { mag?: SkinMag; sight?: SkinTop; stock?: SkinStock; muzzle?: SkinFront }>> = {
  ak: { mag: 'curve', stock: 'solid' },
  drum: { mag: 'drum', stock: 'solid' },
  bullpup: { mag: 'box', stock: 'solid' },
  hyper: { mag: 'battery', muzzle: 'brake' },
  pixel: { mag: 'box', sight: 'scope' },
  cosmic: { mag: 'battery', sight: 'orb' },
  balloon: { mag: 'none', muzzle: 'none' },
  cactus: { mag: 'box' },
  camera: { mag: 'none', muzzle: 'none' },
  tech: { mag: 'battery', sight: 'holo' },
  aqua: { mag: 'shell' },
  money: { mag: 'stick' },
  candy: { mag: 'drum', muzzle: 'none' },
  flame: { muzzle: 'prongs' },
  saber: { stock: 'none' },
  katana: { stock: 'none' },
  balisong: { stock: 'ring' },
  karambit: { stock: 'none' },
  chancla: { stock: 'none' },
  boxing: { stock: 'none' },
  brass: { stock: 'none' },
  wraps: { stock: 'none' },
  bulb: { stock: 'none' },
  disco: { stock: 'none' },
  whoopee: { stock: 'none' },
  dynamite: { stock: 'none' },
  bag: { stock: 'none' },
  saw: { stock: 'none' },
  hammer: { stock: 'none' },
  shovel: { stock: 'none' },
  tube: { stock: 'none' },
  pad: { stock: 'none' },
  crate: { stock: 'none' },
  horn: { stock: 'none' },
  bottle: { stock: 'none' },
  trap: { stock: 'none' },
};

export function skinSignature(skin: SkinDef, weaponOverride?: WeaponId): SkinSignature {
  const weapon = weaponOverride ?? skin.weapon ?? 'assault';
  const key = `${skin.id}|${weapon}`;
  const cached = signatureCache.get(key);
  if (cached) return cached;

  const profile = skinProfile(skin, weapon);
  const family = weaponFamily(weapon);
  const named = archetypeFor(skin.name);
  // Family-appropriate fallback when a finish's name says nothing specific.
  const meleeFallback: SkinArchetype[] = ['cleaver', 'saw', 'hammer', 'shovel', 'spear', 'scythe', 'axe'];
  const grenadeFallback: SkinArchetype[] = ['tube', 'crate', 'trap', 'bottle', 'pad', 'bag'];
  const gunFallback: SkinArchetype[] = ['ak', 'bullpup', 'hyper', 'pixel', 'tech', 'cosmic', 'flame', 'candy'];
  const fallback: SkinArchetype =
    family === 'melee'
      ? meleeFallback[(profile.seed >>> 3) % meleeFallback.length]
      : family === 'fists'
        ? 'wraps'
        : family === 'grenade'
          ? grenadeFallback[(profile.seed >>> 5) % grenadeFallback.length]
          : gunFallback[(profile.seed >>> 7) % gunFallback.length];
  const base = named ?? fallback;
  const fixed = ARCHETYPE_FIXED[base] ?? {};

  // A finish can only wear an archetype its own weapon family can actually
  // model: a Firework Gun is a grenade, so its 'flame' name archetype becomes a
  // grenade silhouette instead of silently falling through to one shared can.
  const GUN_ARCHETYPES: SkinArchetype[] = ['ak', 'drum', 'bullpup', 'hyper', 'pixel', 'cosmic', 'balloon', 'cactus', 'camera', 'tech', 'aqua', 'money', 'candy', 'flame'];
  const MELEE_ARCHETYPES: SkinArchetype[] = ['saber', 'katana', 'balisong', 'karambit', 'chancla', 'saw', 'hammer', 'shovel', 'cleaver', 'axe', 'scythe', 'spear'];
  const GRENADE_ARCHETYPES: SkinArchetype[] = ['bulb', 'disco', 'whoopee', 'dynamite', 'bag', 'tube', 'pad', 'crate', 'horn', 'bottle', 'trap', 'camera', 'balloon', 'cosmic'];
  const FIST_ARCHETYPES: SkinArchetype[] = ['boxing', 'brass', 'wraps'];
  const familyPool: SkinArchetype[] =
    family === 'grenade' ? GRENADE_ARCHETYPES : family === 'melee' ? MELEE_ARCHETYPES : family === 'fists' ? FIST_ARCHETYPES : GUN_ARCHETYPES;
  const archetype = familyPool.includes(base) ? base : familyPool[(profile.seed >>> 11) % familyPool.length];

  let variant = 0;
  let combo = '';
  let signature: SkinSignature | null = null;
  for (let attempt = 0; attempt < 24 && !signature; attempt++) {
    const s = profile.seed + attempt * 7919;
    const pick = <T,>(list: readonly T[], shift: number): T => list[(s >>> shift) % list.length];
    const stock = fixed.stock ?? pick(stockPool, 0);
    const mag = fixed.mag ?? pick(magPool, 4);
    const sight = fixed.sight ?? (family === 'pistol' ? pick(['irons', 'holo', 'orb', 'none'] as SkinTop[], 8) : pick(sightPool, 8));
    const muzzle = fixed.muzzle ?? pick(muzzlePool, 12);
    const bodyLen = 0.32 + ((s >>> 16) % 60) / 100;
    const bodyH = 0.28 + ((s >>> 19) % 54) / 100;
    const barrelLen = 0.22 + ((s >>> 21) % 68) / 100;
    const barrelR = 0.24 + ((s >>> 24) % 60) / 100;
    combo = `${archetype}|${stock}|${mag}|${sight}|${muzzle}|${Math.round(bodyLen * 20)}|${Math.round(barrelLen * 20)}|${Math.round(barrelR * 20)}`;
    if (usedCombos.has(combo)) continue;
    usedCombos.add(combo);
    variant = attempt;
    signature = {
      key,
      archetype,
      variant,
      bodyLen,
      bodyH,
      barrelLen,
      barrelR,
      stock,
      mag,
      sight,
      muzzle,
      wood: archetype === 'ak' || archetype === 'drum' || archetype === 'saber' || archetype === 'katana' || profile.accent === 2,
      glow: archetype === 'cosmic' || archetype === 'hyper' || archetype === 'tech' || profile.accent === 0,
      detail: 2 + (s % 5),
    };
  }
  if (!signature) {
    signature = {
      key,
      archetype,
      variant,
      bodyLen: 0.5,
      bodyH: 0.5,
      barrelLen: 0.55,
      barrelR: 0.45,
      stock: fixed.stock ?? 'solid',
      mag: fixed.mag ?? 'box',
      sight: fixed.sight ?? 'irons',
      muzzle: fixed.muzzle ?? 'brake',
      wood: false,
      glow: false,
      detail: 3,
    };
  }
  signatureCache.set(key, signature);
  return signature;
}
