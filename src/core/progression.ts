/**
 * Cosmetics, the free battle pass and the daily shop.
 *
 * Everything is deterministic from the local date so a static site needs no
 * backend: the same four skins rotate for every player on a given day, and
 * progress lives in the existing localStorage save.
 */

export type SkinRarity = 'Common' | 'Standard' | 'Rare' | 'Epic' | 'Legendary' | 'Mythical';
export type Currency = 'coins' | 'tickets';
export type SkinFinish =
  | 'none'
  | 'hex'
  | 'chevron'
  | 'frost'
  | 'ember'
  | 'stars'
  | 'circuit'
  | 'camo'
  | 'flames'
  | 'stripes'
  | 'digital'
  | 'bubbles'
  | 'arcade'
  | 'gold'
  | 'neon'
  | 'marble'
  | 'cosmic';

/** Colours a skin pushes into the shared viewmodel materials. */
export interface SkinPalette {
  gold: number;
  goldLight: number;
  goldDark: number;
  ceramic: number;
  ceramicShade: number;
  metal: number;
  glow: number;
}

export interface SkinDef {
  id: string;
  name: string;
  collection: string;
  rarity: SkinRarity;
  /** 0 means it cannot be bought from the store. */
  price: number;
  currency: Currency;
  tagline: string;
  /** CSS gradient used by the locker/store cards. */
  gradient: [string, string];
  /** True for skins that only drop from the Arena Pass. */
  passOnly?: boolean;
  palette: SkinPalette;
  /** RIVALS skins belong to one weapon; operator skins leave this undefined. */
  weapon?: import('./types').WeaponId;
  /** Explicit procedural finish; older operator skins fall back to collection. */
  finish?: SkinFinish;
  /** Human-readable source shown on locked cards. */
  source?: string;
}

const P = (
  gold: number,
  goldLight: number,
  goldDark: number,
  ceramic: number,
  ceramicShade: number,
  metal: number,
  glow: number,
): SkinPalette => ({ gold, goldLight, goldDark, ceramic, ceramicShade, metal, glow });

export const SKINS: SkinDef[] = [
  {
    id: 'standard',
    name: 'Standard Issue',
    collection: 'Arena I',
    rarity: 'Standard',
    price: 0,
    currency: 'coins',
    tagline: 'Factory finish. Every weapon keeps its own field colours.',
    gradient: ['#f3ca62', '#8a6213'],
    palette: P(0xd9a72e, 0xf3ca62, 0x9c7018, 0xf2f0ea, 0xd6d3ca, 0xc9ccd2, 0x8b5cf6),
  },
  {
    id: 'ion',
    name: 'Ion Prime',
    collection: 'Cloudbreak',
    rarity: 'Epic',
    price: 0,
    currency: 'tickets',
    tagline: 'Charged cyan plating with a reactor-blue core.',
    gradient: ['#7df9ff', '#0b5d8a'],
    passOnly: true,
    palette: P(0x1fb7cf, 0x8af4ff, 0x0a6a86, 0xdff9ff, 0xa9dfea, 0x9fe9f7, 0x22d3ee),
  },
  {
    id: 'toxic',
    name: 'Toxic Wave',
    collection: 'Cloudbreak',
    rarity: 'Epic',
    price: 0,
    currency: 'tickets',
    tagline: 'Hazard lime over gunmetal. Do not lick the magazine.',
    gradient: ['#c9ff4d', '#2f4f0b'],
    passOnly: true,
    palette: P(0x86b325, 0xd8ff70, 0x4a6a0c, 0x1c2416, 0x12180d, 0x6f7a55, 0xa3e635),
  },
  {
    id: 'aurora',
    name: 'Aurora Shift',
    collection: 'Cloudbreak',
    rarity: 'Legendary',
    price: 0,
    currency: 'tickets',
    tagline: 'Polar light caught in the plating: teal into violet.',
    gradient: ['#5eead4', '#7c3aed'],
    passOnly: true,
    palette: P(0x2dd4bf, 0xa5f3e8, 0x115e59, 0x2a1a4a, 0x180f2c, 0x8b7cc9, 0x8b5cf6),
  },
  {
    id: 'obsidian',
    name: 'Obsidian Prime',
    collection: 'Cloudbreak',
    rarity: 'Legendary',
    price: 0,
    currency: 'tickets',
    tagline: 'Blacked-out bodywork with molten gold seams. Tier 20.',
    gradient: ['#f6d365', '#1a1408'],
    passOnly: true,
    palette: P(0xe0b23c, 0xffe08a, 0x7a5410, 0x14161c, 0x0a0b10, 0x4b4f5a, 0xffc531),
  },
  {
    id: 'crimson',
    name: 'Crimson Protocol',
    collection: 'Redline',
    rarity: 'Epic',
    price: 130,
    currency: 'tickets',
    tagline: 'Arena red with a blacked-out receiver and hot seams.',
    gradient: ['#ff5a5a', '#5b0b0b'],
    palette: P(0xc41f35, 0xff6b7d, 0x7a0f1e, 0x241115, 0x120709, 0x6b5158, 0xef4444),
  },
  {
    id: 'void',
    name: 'Voidlight',
    collection: 'Redline',
    rarity: 'Legendary',
    price: 210,
    currency: 'tickets',
    tagline: 'Violet energy bleeding out of a matte-black shell.',
    gradient: ['#a78bfa', '#2b0b52'],
    palette: P(0x7c3aed, 0xc4b5fd, 0x3b1378, 0x1b1029, 0x0c0714, 0x54486e, 0x8b5cf6),
  },
  {
    id: 'frost',
    name: 'Frostline',
    collection: 'Northwind',
    rarity: 'Rare',
    price: 70,
    currency: 'tickets',
    tagline: 'Ice-white ceramic with pale blue frosted steel.',
    gradient: ['#dbeafe', '#5b8fb9'],
    palette: P(0x9ec9e8, 0xe8f6ff, 0x5d86a0, 0xf4fbff, 0xc4dcea, 0xcfe6f2, 0x60a5fa),
  },
  {
    id: 'chrome',
    name: 'Chromeheart',
    collection: 'Northwind',
    rarity: 'Epic',
    price: 150,
    currency: 'tickets',
    tagline: 'Mirror-polished metal and white lacquer. Pure flex.',
    gradient: ['#f8fafc', '#64748b'],
    palette: P(0xb8c2cc, 0xffffff, 0x6c7784, 0xf7f9fb, 0xd7dde3, 0xf2f5f8, 0xa5b4c3),
  },
  {
    id: 'molten',
    name: 'Molten Core',
    collection: 'Forgeline',
    rarity: 'Legendary',
    price: 230,
    currency: 'tickets',
    tagline: 'Cooled slag armour with live orange cracks.',
    gradient: ['#ff9d3f', '#4a1503'],
    palette: P(0xc2571a, 0xffb15c, 0x702d08, 0x241a16, 0x120c0a, 0x6e5748, 0xf97316),
  },
  {
    id: 'midnight',
    name: 'Midnight Ops',
    collection: 'Nightfall',
    rarity: 'Rare',
    price: 1600,
    currency: 'coins',
    tagline: 'Flat navy, dead-quiet steel, no reflections to give you away.',
    gradient: ['#334155', '#0b1120'],
    palette: P(0x4e6a8f, 0x7d9cc0, 0x26384f, 0x1a2230, 0x0d131c, 0x3d4c61, 0x38bdf8),
  },
  {
    id: 'ronin',
    name: 'Neon Ronin',
    collection: 'Nightfall',
    rarity: 'Epic',
    price: 2400,
    currency: 'coins',
    tagline: 'Magenta neon on lacquered black. Loud in every sense.',
    gradient: ['#f472b6', '#3b0764'],
    palette: P(0xdb2777, 0xff8ec7, 0x701a4e, 0x191020, 0x0b060f, 0x5b4459, 0xec4899),
  },
  {
    id: 'starfall',
    name: 'Starfall',
    collection: 'Nightfall',
    rarity: 'Epic',
    price: 2600,
    currency: 'coins',
    tagline: 'Indigo anodised body with a cold silver starline.',
    gradient: ['#818cf8', '#1e1b4b'],
    palette: P(0x4f46e5, 0xa5b4fc, 0x2e2a86, 0x14162e, 0x090a17, 0x707894, 0x6366f1),
  },
  {
    id: 'cloud',
    name: 'Cloudbreaker',
    collection: 'Arena I',
    rarity: 'Rare',
    price: 1400,
    currency: 'coins',
    tagline: 'Sky-white body with the arena sunset in the trim.',
    gradient: ['#fef3c7', '#7cc4f2'],
    palette: P(0xe0a33c, 0xffe2a1, 0x9a6a16, 0xf6fbff, 0xcfe4f1, 0xc9dce8, 0xffc531),
  },
];

import { GLORIOUS_SKINS, WEAPON_SKINS } from './armory';

/** Full locker catalogue: operator finishes plus every weapon skin. */
export const ALL_SKINS: SkinDef[] = [...SKINS, ...WEAPON_SKINS, ...GLORIOUS_SKINS];
export const SKIN_BY_ID = new Map<string, SkinDef>(ALL_SKINS.map((s) => [s.id, s]));

export const DEFAULT_SKIN_ID = 'standard';

export function skinById(id: string | undefined): SkinDef {
  return (id && SKIN_BY_ID.get(id)) || SKIN_BY_ID.get(DEFAULT_SKIN_ID)!;
}

export function rarityColor(rarity: SkinRarity): string {
  switch (rarity) {
    case 'Legendary':
      return '#ffc531';
    case 'Mythical':
      return '#ff6b8a';
    case 'Common':
      return '#cbd5e1';
    case 'Epic':
      return '#c084fc';
    case 'Rare':
      return '#64d2ff';
    default:
      return '#cbd5e1';
  }
}

/* -------------------------------------------------------------------------- */
/* Battle pass                                                                */
/* -------------------------------------------------------------------------- */

export const PASS_TIERS = 20;
export const XP_PER_TIER = 400;

export type PassRewardKind = 'tickets' | 'coins' | 'skin';

export interface PassReward {
  tier: number;
  kind: PassRewardKind;
  amount: number;
  skinId?: string;
  label: string;
}

const PASS_SKIN_TIERS: Record<number, string> = {
  5: 'ion',
  10: 'toxic',
  15: 'aurora',
  20: 'obsidian',
};

function buildPass(): PassReward[] {
  const rewards: PassReward[] = [];
  for (let tier = 1; tier <= PASS_TIERS; tier++) {
    const skinId = PASS_SKIN_TIERS[tier];
    if (skinId) {
      const skin = skinById(skinId);
      rewards.push({ tier, kind: 'skin', amount: 1, skinId, label: skin.name });
      continue;
    }
    const tickets = tier % 2 === 0;
    const amount = tickets ? 20 + tier * 2 : 140 + tier * 15;
    rewards.push({
      tier,
      kind: tickets ? 'tickets' : 'coins',
      amount,
      label: tickets ? `${amount} SKIN TICKETS` : `${amount} COINS`,
    });
  }
  return rewards;
}

export const PASS_REWARDS: PassReward[] = buildPass();

/** 1-based tier for a total XP amount, capped at the final tier. */
export function passTier(xp: number): number {
  const safe = Number.isFinite(xp) ? Math.max(0, xp) : 0;
  return Math.min(PASS_TIERS, Math.floor(safe / XP_PER_TIER) + 1);
}

export interface PassProgress {
  tier: number;
  into: number;
  need: number;
  fraction: number;
  total: number;
}

export function passProgress(xp: number): PassProgress {
  const safe = Number.isFinite(xp) ? Math.max(0, xp) : 0;
  const capped = Math.min(safe, PASS_TIERS * XP_PER_TIER);
  const tier = passTier(capped);
  const maxed = capped >= PASS_TIERS * XP_PER_TIER;
  const into = maxed ? XP_PER_TIER : capped % XP_PER_TIER;
  return {
    tier,
    into,
    need: maxed ? XP_PER_TIER : XP_PER_TIER,
    fraction: maxed ? 1 : into / XP_PER_TIER,
    total: capped,
  };
}

export function passReward(tier: number): PassReward | undefined {
  return PASS_REWARDS.find((r) => r.tier === tier);
}

export const XP_PER_ELIM = 18;
export const XP_MATCH_WIN = 150;
export const XP_MATCH_LOSS = 55;

/* -------------------------------------------------------------------------- */
/* Daily shop / login reward                                                  */
/* -------------------------------------------------------------------------- */

/** Local calendar day, so the reset matches the player's midnight. */
export function dayStamp(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function msUntilReset(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, next.getTime() - now.getTime());
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function hash32(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const DAILY_SHOP_SIZE = 4;

/** Store skins only (pass rewards stay exclusive to the pass). */
const SHOP_POOL = SKINS.filter((s) => !s.passOnly && s.id !== DEFAULT_SKIN_ID).map((s) => s.id);

/** Four stable, date-seeded store offers. */
export function dailyShop(day: string): string[] {
  const rng = mulberry32(hash32(`rivals-shop:${day}`));
  const pool = [...SHOP_POOL];
  const picks: string[] = [];
  while (picks.length < DAILY_SHOP_SIZE && pool.length > 0) {
    const index = Math.floor(rng() * pool.length);
    picks.push(pool.splice(index, 1)[0]);
  }
  return picks;
}

export const DAILY_REWARD = { tickets: 30, coins: 150 } as const;

/** One escalating login bonus per day, up to a seven-day streak. */
export function dailyReward(
  day: string,
  previousDay: string,
  previousStreak: number,
): { tickets: number; coins: number; streak: number } {
  const yesterday = new Date(`${day}T12:00:00`);
  yesterday.setDate(yesterday.getDate() - 1);
  const continues = previousDay === dayStamp(yesterday);
  const base = Number.isFinite(previousStreak) ? Math.max(0, Math.floor(previousStreak)) : 0;
  const streak = continues ? Math.min(7, base + 1) : 1;
  return {
    tickets: DAILY_REWARD.tickets + (streak - 1) * 10,
    coins: DAILY_REWARD.coins + (streak - 1) * 50,
    streak,
  };
}

/** True when the saved shop belongs to an earlier day. */
export function shopNeedsReset(shopDay: string, today: string): boolean {
  return shopDay !== today;
}

export function formatCompact(n: number): string {
  if (!Number.isFinite(n)) return '0';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1000).toFixed(1)}K`;
  return Math.floor(n).toLocaleString('en-US');
}
