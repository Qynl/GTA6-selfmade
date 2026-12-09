/**
 * RIVALS-style armory data.
 *
 * RIVALS cosmetics are per weapon: a skin changes the weapon's finish/silhouette
 * treatment, while a wrap is a universal paint that can go on any weapon. This
 * module keeps those catalogues, the three permanent Skin Cases with their real
 * name/rarity pools, and the per-weapon contract/mastery tracks in one place.
 *
 * All visual treatments are original procedural approximations; no RIVALS art
 * is loaded or redistributed.
 */

import type { SkinDef, SkinFinish, SkinPalette, SkinRarity } from './progression';
import type { WeaponId } from './types';
import { WEAPON_IDS } from '../weapons/data';
import { CASE_SKIN_ROWS, WRAP_ROWS, type CaseSkinRow, type WrapRow } from './armoryData';

const pal = (
  gold: number,
  goldLight: number,
  goldDark: number,
  ceramic: number,
  ceramicShade: number,
  metal: number,
  glow: number,
): SkinPalette => ({ gold, goldLight, goldDark, ceramic, ceramicShade, metal, glow });

type SkinSeed = [
  id: string,
  name: string,
  weapon: WeaponId,
  rarity: SkinRarity,
  collection: string,
  tagline: string,
  gradient: [string, string],
  finish: SkinFinish,
  palette: SkinPalette,
  source?: string,
];

const seed = (s: SkinSeed): SkinDef => {
  const [id, name, weapon, rarity, collection, tagline, gradient, finish, palette, source] = s;
  return {
    id,
    name,
    collection,
    rarity,
    price: 0,
    currency: 'tickets',
    tagline,
    gradient,
    palette,
    weapon,
    finish,
    source: source ?? 'CASE DROP',
  };
};

/**
 * Case skins, mapped onto the ten playable Arena weapons. Names and rarities are
 * from the public RIVALS Skin Case 1/2/3 contents lists; palettes and patterns
 * are our own procedural finishes.
 */
export const WEAPON_SKINS: SkinDef[] = [
  seed(['ak47', 'AK-47', 'assault', 'Rare', 'Skin Case', 'Battered wood furniture, stamped receiver, cold blue steel.', ['#b7643a', '#201711'], 'circuit', pal(0xcf6a36, 0xf0a36f, 0x6e2d13, 0x6b3a20, 0x29160c, 0x4a3428, 0xffb46b)]),
  seed(['aug', 'Augmented Rifle', 'assault', 'Legendary', 'Skin Case 2', 'Bullpup shell with a teal targeting lattice and carbon spine.', ['#6fffe0', '#0b3a3d'], 'circuit', pal(0x2bbfb0, 0x9ffff1, 0x0a6267, 0x12323b, 0x07191f, 0x41646b, 0x6fffe0)]),
  seed(['drumgun', 'Drum Gun', 'assault', 'Legendary', 'Skin Case 3', 'Tommy-gun silhouette, brass drum, lacquered walnut and gold.', ['#ffc86b', '#4a220d'], 'gold', pal(0xe6a33c, 0xffe0a1, 0x7d4a14, 0x4b2410, 0x1d0d06, 0x8b6a42, 0xffbd5f)]),
  seed(['hypersniper', 'Hyper Sniper', 'sniper', 'Legendary', 'Skin Case 2', 'Neon rangefinder, white chassis, charged violet rail.', ['#b697ff', '#24114f'], 'neon', pal(0x8355ff, 0xd3c2ff, 0x3f1f9c, 0xf2efff, 0xbab5d3, 0x8e89b0, 0xb697ff)]),
  seed(['pixelsniper', 'Pixel Sniper', 'sniper', 'Legendary', 'Skin Case', 'Blocky pixel scope and mint tracer rounds.', ['#7dffb1', '#0d3029'], 'digital', pal(0x2dd47d, 0xa0ffd0, 0x096b45, 0x142d28, 0x071613, 0x385f53, 0x7dffb1)]),
  seed(['eventhorizon', 'Event Horizon', 'sniper', 'Legendary', 'Skin Case 3', 'A collapsing star in a black chrome barrel.', ['#ff8bd8', '#21062d'], 'cosmic', pal(0xcf4aa9, 0xffb2e8, 0x6d0c50, 0x160b22, 0x08040d, 0x5a3b69, 0xff8bd8)]),
  seed(['balloonshotgun', 'Balloon Shotgun', 'shotgun', 'Legendary', 'Skin Case', 'A party-store cannon: rubber red shells and helium-blue trim.', ['#ff5f8d', '#40112a'], 'bubbles', pal(0xe23d72, 0xff9fba, 0x7b1739, 0xffd9e7, 0xbc7a92, 0xa07186, 0xff5f8d)]),
  seed(['hypershotgun', 'Hyper Shotgun', 'shotgun', 'Legendary', 'Skin Case 2', 'White-hot venting and an angular plasma muzzle.', ['#ffb35c', '#41160a'], 'flames', pal(0xff7f2c, 0xffcf8a, 0x8c3208, 0x2a1c2e, 0x120a17, 0x6e4e78, 0xffb35c)]),
  seed(['cactus', 'Cactus Shotgun', 'shotgun', 'Common', 'Skin Case 3', 'Desert-green armour with bone-coloured spines.', ['#b6e06b', '#304b1a'], 'camo', pal(0x7fae3e, 0xd6f58f, 0x3d611c, 0x35472a, 0x192314, 0x55643f, 0xb6e06b)]),
  seed(['electroburst', 'Electro Burst', 'burst', 'Legendary', 'Skin Case', 'Arc-blue capacitors and a receiver that hums in three-shot bursts.', ['#6db4ff', '#101f54'], 'circuit', pal(0x2c7cff, 0x9fc8ff, 0x0d3d9e, 0x102649, 0x071224, 0x3e5d86, 0x6db4ff)]),
  seed(['aquaburst', 'Aqua Burst', 'burst', 'Rare', 'Skin Case 2', 'Sea-glass blue body and pale foam accents.', ['#65e4e8', '#133a46'], 'bubbles', pal(0x2bbfc7, 0x9bfff5, 0x0b6975, 0xcdf6f7, 0x86c0c8, 0x86c5ca, 0x65e4e8)]),
  seed(['bullpupburst', 'Bullpup Burst', 'burst', 'Legendary', 'Skin Case 3', 'Compact bullpup conversion in hazard yellow and graphite.', ['#ffe66a', '#3e350c'], 'stripes', pal(0xe0bb34, 0xfff0a1, 0x79600c, 0x2e2d25, 0x14130e, 0x5e5b43, 0xffe66a)]),
  seed(['blaster', 'Blaster', 'handgun', 'Rare', 'Skin Case', 'Retro-future ray pistol with a candy-red heat sink.', ['#ff6b6b', '#4b1120'], 'arcade', pal(0xe33b56, 0xffa0a6, 0x74152b, 0xf5edf1, 0xbeaeb8, 0x9e8c98, 0xff6b6b)]),
  seed(['gumball', 'Gumball Handgun', 'handgun', 'Common', 'Skin Case 3', 'A dispenser-coloured plinker with a clear candy magazine.', ['#ff9ed2', '#3d1734'], 'bubbles', pal(0xe46fac, 0xffc2e2, 0x7b2d5a, 0xfff0fa, 0xd0a8bd, 0xb08da1, 0xff9ed2)]),
  seed(['moneygun', 'Money Gun', 'handgun', 'Legendary', 'Skin Case 3', 'Cash-green lacquer, banknote scrollwork and real gold hardware.', ['#8fff9a', '#153a19'], 'gold', pal(0x4fc96a, 0xb8ffc1, 0x1e6b31, 0x193c21, 0x091a0d, 0x4c6d4f, 0x8fff9a)]),
  seed(['deserteagle', 'Desert Eagle', 'revolver', 'Rare', 'Skin Case', 'Brushed gold slide, black compensator, impossible presence.', ['#ffd36b', '#3d2a06'], 'gold', pal(0xd6a52f, 0xffe9a3, 0x75520c, 0x201c18, 0x0d0a08, 0x6e5b3d, 0xffd36b)]),
  seed(['peppergun', 'Peppergun', 'revolver', 'Legendary', 'Skin Case 3', 'Pepper-red pepperbox with a stainless six-shot cylinder.', ['#ff7261', '#42120e'], 'camo', pal(0xdf4938, 0xffa08f, 0x7b1e14, 0xe8e2d9, 0xaba39a, 0x9c9187, 0xff7261)]),
  seed(['sheriff', 'Sheriff', 'revolver', 'Legendary', 'Skin Case 2', 'Frontier nickel, star badge inset, walnut grip.', ['#f4e5c2', '#3e2b16'], 'marble', pal(0xcab388, 0xfff6dd, 0x715536, 0x5b3b20, 0x24150a, 0x7c6042, 0xffd58a)]),
  seed(['hackerpistols', 'Hacker Pistols', 'energy', 'Rare', 'Skin Case', 'Green terminal glow and a shell full of exposed cable routing.', ['#6dff8a', '#0d3318'], 'digital', pal(0x33d45c, 0xa5ffb8, 0x0e6e2a, 0x13251a, 0x07100b, 0x395d43, 0x6dff8a)]),
  seed(['electrouzi', 'Electro Uzi', 'energy', 'Legendary', 'Skin Case 2', 'Arc-welded micro-SMG with a live blue capacitor window.', ['#63d7ff', '#0c2c52'], 'circuit', pal(0x28a9e0, 0x9be8ff, 0x0b5c8a, 0x102838, 0x071119, 0x3f6078, 0x63d7ff)]),
  seed(['voidpistols', 'Void Pistols', 'energy', 'Legendary', 'Skin Case 2', 'Two black-hole muzzles ringed in violet event light.', ['#c799ff', '#1f0a39'], 'cosmic', pal(0x8c4fe0, 0xdcc4ff, 0x421c81, 0x160f24, 0x08050e, 0x4f4161, 0xc799ff)]),
  seed(['singularity', 'Singularity', 'energy', 'Legendary', 'Skin Case', 'A miniature accretion disc suspended in a graphite frame.', ['#ffb36b', '#25130a'], 'cosmic', pal(0xe48738, 0xffd2a1, 0x7d3f0e, 0x211a1a, 0x0c0908, 0x5e4a42, 0xffb36b)]),
  seed(['boxinggloves', 'Boxing Gloves', 'fists', 'Rare', 'Skin Case', 'Oversized championship leather with white laces.', ['#ff5e5e', '#3d0e15'], 'stripes', pal(0xd63846, 0xff9b9e, 0x741722, 0xf4e7e4, 0xbba7a5, 0xa68e8c, 0xff5e5e)]),
  seed(['brassknuckles', 'Brass Knuckles', 'fists', 'Common', 'Skin Case 2', 'Polished brass over bare knuckle steel.', ['#f2cd70', '#3d2e0b'], 'gold', pal(0xc6a13e, 0xffe6a1, 0x6c500c, 0x1d1b18, 0x0c0a09, 0x74684e, 0xf2cd70)]),
  seed(['fistsofhurt', 'Fists Of Hurt', 'fists', 'Rare', 'Skin Case 3', 'Black hand wraps, red stitching, pure bad intentions.', ['#ff6b52', '#290d08'], 'camo', pal(0xd94b35, 0xffa18b, 0x6e1a0e, 0x1c1718, 0x0a0708, 0x5b4648, 0xff6b52)]),
  seed(['chancla', 'Chancla', 'knife', 'Common', 'Skin Case', 'The legendary flying sandal. Rubber sole, woven strap.', ['#d7b98b', '#3b2a18'], 'stripes', pal(0xb08b58, 0xe5c99c, 0x5e4426, 0x8f6b42, 0x4d3520, 0x72583d, 0xd7b98b)]),
  seed(['aces', 'Aces', 'knife', 'Rare', 'Skin Case', 'Card-sharp daggers with redback pips and a black edge.', ['#ff5f76', '#2b0a13'], 'arcade', pal(0xd63a58, 0xff9aac, 0x72142a, 0xf3e9dd, 0xb7a99a, 0xa69688, 0xff5f76)]),
  seed(['balisong', 'Balisong', 'knife', 'Legendary', 'Skin Case 3', 'Butterfly knife in mirror steel with an iridescent pivot.', ['#c7e3ff', '#24334d'], 'marble', pal(0x9dbbdb, 0xf0f8ff, 0x4d6684, 0xe6edf5, 0xaab5c2, 0xd6e1ec, 0xc7e3ff)]),
  seed(['karambit', 'Karambit', 'knife', 'Legendary', 'Skin Case 2', 'Curved talon blade, carbon-weave handle, coral inlay.', ['#ff8874', '#371116'], 'camo', pal(0xd95743, 0xffb2a2, 0x76251a, 0x20262a, 0x0c1012, 0x525c61, 0xff8874)]),
  seed(['saber', 'Saber', 'knife', 'Legendary', 'Skin Case', 'Arena-clean cutlass with a gold guard and blue plasma fuller.', ['#7dd3ff', '#111f45'], 'neon', pal(0x3f9ee0, 0xb8e9ff, 0x155787, 0xe5edf8, 0xadb8c8, 0xb9c6d5, 0x7dd3ff)]),
  seed(['whoopee', 'Whoopee Cushion', 'grenade', 'Legendary', 'Skin Case', 'Rubber gag grenade. Yes, it makes the sound.', ['#f5e56e', '#3b3713'], 'bubbles', pal(0xd6c33d, 0xfff5a1, 0x736a14, 0xd7c462, 0x8f823b, 0x988b4e, 0xf5e56e)]),
  seed(['discoball', 'Disco Ball', 'grenade', 'Legendary', 'Skin Case', 'Mirrored facets that spray light on detonation.', ['#d6a8ff', '#24103b'], 'arcade', pal(0xad68e0, 0xe8ccff, 0x5d288c, 0xd8dee8, 0x9ca5b5, 0xc7d0dc, 0xd6a8ff)]),
  seed(['fireworkgun', 'Firework Gun', 'grenade', 'Legendary', 'Skin Case', 'A pocket fireworks show with a gold-launch casing.', ['#ff8c5c', '#3c0e1a'], 'flames', pal(0xe05a35, 0xffb48f, 0x7f2110, 0x1d2333, 0x0b0e17, 0x4a5368, 0xff8c5c)]),
  seed(['lightbulb', 'Lightbulb', 'grenade', 'Common', 'Skin Case 3', 'A filament-filled flash in a glass shell.', ['#fff3a6', '#4d3e12'], 'neon', pal(0xf0d85a, 0xffffc2, 0x8c7418, 0xfff6bf, 0xc2b273, 0xb3a878, 0xfff3a6)]),
  seed(['camera', 'Camera', 'grenade', 'Legendary', 'Skin Case 2', 'Flashbang rigged from a vintage camera body.', ['#d7dde8', '#242936'], 'digital', pal(0xaeb8c6, 0xffffff, 0x566171, 0x252b36, 0x10141c, 0x616b7a, 0xd7dde8)]),
];


/* -------------------------------------------------------------------------- */
/* Generated case catalogue                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Maps every RIVALS weapon in the case tables onto the closest Arena weapon.
 * Now that the roster carries the real weapon families, a Bow skin sits on the
 * Bow, a Katana skin on the Katana and so on instead of all piling onto the ten
 * launch weapons.
 */
const CASE_WEAPON: Record<string, WeaponId> = {
  'Assault Rifle': 'assault',
  'Burst Rifle': 'burst',
  Sniper: 'sniper',
  Bow: 'bow',
  Crossbow: 'crossbow',
  Slingshot: 'slingshot',
  Shotgun: 'shotgun',
  Shorty: 'shorty',
  Handgun: 'handgun',
  Exogun: 'exogun',
  'Freeze Ray': 'freezeRay',
  'Flare Gun': 'flareGun',
  Revolver: 'revolver',
  'Energy Pistols': 'energy',
  'Energy Rifle': 'energyRifle',
  Distortion: 'distortion',
  Minigun: 'minigun',
  Flamethrower: 'flamethrower',
  'Paintball Gun': 'paintball',
  Uzi: 'uzi',
  Grappler: 'grappler',
  Warper: 'warper',
  Wildcat: 'wildcat',
  Fists: 'fists',
  'Battle Axe': 'battleAxe',
  Chainsaw: 'chainsaw',
  Daggers: 'daggers',
  Katana: 'katana',
  Knife: 'knife',
  Maul: 'maul',
  Scythe: 'scythe',
  Spear: 'spear',
  Gunblade: 'gunblade',
  Trowel: 'trowel',
  Grenade: 'grenade',
  Flashbang: 'flashbang',
  'Smoke Grenade': 'smoke',
  Molotov: 'molotov',
  'Grenade Launcher': 'grenadeLauncher',
  RPG: 'rpg',
  Satchel: 'satchel',
  'Subspace Tripmine': 'tripmine',
  'Jump Pad': 'jumpPad',
  Medkit: 'medkit',
  'Riot Shield': 'riotShield',
  'War Horn': 'warHorn',
  Warpstone: 'warpstone',
  Spray: 'spray',
  Permafrost: 'permafrost',
};

const FINISHES_BY_RARITY: Record<'Common' | 'Rare' | 'Legendary', SkinFinish[]> = {
  Common: ['stripes', 'camo', 'bubbles', 'hex'],
  Rare: ['camo', 'stripes', 'digital', 'circuit', 'bubbles', 'hex'],
  Legendary: ['gold', 'neon', 'marble', 'cosmic', 'circuit', 'flames', 'arcade', 'digital', 'hex'],
};

const FLAVOR = [
  'Cold-forged',
  'Hand-lacquered',
  'Factory-fresh',
  'Battle-worn',
  'Custom-shop',
  'Tournament-grade',
  'Black-market',
  'Museum-piece',
  'Prototype',
  'Arena-issue',
];

const normName = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]/g, '');

function hashText(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function hslHex(h: number, s: number, l: number): number {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const light = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return ((Math.round((r + m) * 255) << 16) | (Math.round((g + m) * 255) << 8) | Math.round((b + m) * 255)) >>> 0;
}

function slugId(prefix: string, name: string, used: Set<string>): string {
  const base = `${prefix}${normName(name).slice(0, 40) || 'finish'}`;
  let id = base;
  let n = 2;
  while (used.has(id)) id = `${base}${n++}`;
  used.add(id);
  return id;
}

const USED_SKIN_IDS = new Set(WEAPON_SKINS.map((skin) => skin.id));
const CASE_SKIN_OBJECTS = new Map<string, SkinDef>();
const CASE_SKIN_BY_NAME = new Map(WEAPON_SKINS.map((skin) => [normName(skin.name), skin]));

function makeCaseSkin(row: CaseSkinRow): SkinDef {
  const h = hashText(`${row.caseNo}:${row.name}`);
  const hue = h % 360;
  const finish = FINISHES_BY_RARITY[row.rarity][h % FINISHES_BY_RARITY[row.rarity].length];
  const flavor = FLAVOR[(h >>> 9) % FLAVOR.length];
  const collection = row.caseNo === 1 ? 'Skin Case' : `Skin Case ${row.caseNo}`;
  const skin = seed([
    slugId('', row.name, USED_SKIN_IDS),
    row.name,
    CASE_WEAPON[row.weapon] ?? 'assault',
    row.rarity,
    collection,
    `${flavor} ${finish === 'none' ? 'satin' : finish} finish. RIVALS ${row.weapon} skin, rebuilt for the Arena.`,
    [`hsl(${hue} 82% 62%)`, `hsl(${(hue + 38) % 360} 66% 11%)`],
    finish,
    pal(
      hslHex(hue, 68, 54),
      hslHex(hue, 85, 74),
      hslHex(hue, 61, 27),
      hslHex((hue + 24) % 360, 58, 66),
      hslHex((hue + 24) % 360, 46, 38),
      hslHex((hue + 205) % 360, 25, 42),
      hslHex((hue + 58) % 360, 92, 64),
    ),
    'CASE DROP',
  ]);
  return skin;
}

for (const row of CASE_SKIN_ROWS) {
  const key = `${row.caseNo}|${normName(row.name)}`;
  let skin = CASE_SKIN_BY_NAME.get(normName(row.name));
  if (!skin) {
    skin = makeCaseSkin(row);
    CASE_SKIN_BY_NAME.set(normName(row.name), skin);
    WEAPON_SKINS.push(skin);
  }
  CASE_SKIN_OBJECTS.set(key, skin);
}

function buildCasePool(caseNo: 1 | 2 | 3): CaseEntry[] {
  return CASE_SKIN_ROWS.filter((row) => row.caseNo === caseNo).map((row) => {
    const skin = CASE_SKIN_OBJECTS.get(`${caseNo}|${normName(row.name)}`);
    if (!skin) throw new Error(`Missing case skin: case ${caseNo} / ${row.name}`);
    return { skinId: skin.id, rarity: row.rarity };
  });
}

/** One Glorious mastery skin per loadout weapon, awarded at contract level 10. */
const GLORIOUS_NAMES: Record<WeaponId, string> = {
  assault: 'Glorious Assault Rifle',
  sniper: 'Glorious Sniper',
  shotgun: 'Glorious Shotgun',
  burst: 'Glorious Burst Rifle',
  handgun: 'Glorious Handgun',
  revolver: 'Glorious Revolver',
  energy: 'Glorious Energy Pistols',
  fists: 'Glorious Fists',
  knife: 'Glorious Knife',
  grenade: 'Glorious Grenade',
  uzi: 'Glorious Uzi',
  energyRifle: 'Glorious Energy Rifle',
  minigun: 'Glorious Minigun',
  flamethrower: 'Glorious Flamethrower',
  bow: 'Glorious Bow',
  crossbow: 'Glorious Crossbow',
  exogun: 'Glorious Exogun',
  freezeRay: 'Glorious Freeze Ray',
  flareGun: 'Glorious Flare Gun',
  distortion: 'Glorious Distortion',
  katana: 'Glorious Katana',
  battleAxe: 'Glorious Battle Axe',
  chainsaw: 'Glorious Chainsaw',
  spear: 'Glorious Spear',
  scythe: 'Glorious Scythe',
  flashbang: 'Glorious Flashbang',
  molotov: 'Glorious Molotov',
  medkit: 'Glorious Medkit',
  paintball: 'Glorious Paintball Gun',
  smoke: 'Glorious Smoke Grenade',
  jumpPad: 'Glorious Jump Pad',
  slingshot: 'Glorious Slingshot',
  wildcat: 'Glorious Wildcat',
  rpg: 'Glorious RPG',
  shorty: 'Glorious Shorty',
  permafrost: 'Glorious Permafrost',
  daggers: 'Glorious Daggers',
  maul: 'Glorious Maul',
  gunblade: 'Glorious Gunblade',
  trowel: 'Glorious Trowel',
  grappler: 'Glorious Grappler',
  warper: 'Glorious Warper',
  warpstone: 'Glorious Warpstone',
  satchel: 'Glorious Satchel',
  tripmine: 'Glorious Subspace Tripmine',
  riotShield: 'Glorious Riot Shield',
  warHorn: 'Glorious War Horn',
  spray: 'Glorious Spray',
  grenadeLauncher: 'Glorious Grenade Launcher',
};

export const GLORIOUS_SKINS: SkinDef[] = WEAPON_IDS.map((weapon) =>
  seed([
    `glorious_${weapon}`,
    GLORIOUS_NAMES[weapon],
    weapon,
    'Legendary',
    'Glorious',
    'The end of the contract: white marble, gold seams and a live arena crest.',
    ['#ffe29a', '#6b4a0b'],
    'gold',
    pal(0xe6b93f, 0xfff1bd, 0x8a5c12, 0xf4f0e4, 0xc9c0ad, 0xd8cfba, 0xffd36b),
    'WEAPON MASTERY',
  ]),
);

/* -------------------------------------------------------------------------- */
/* Wraps                                                                       */
/* -------------------------------------------------------------------------- */

export interface WrapDef {
  id: string;
  name: string;
  rarity: SkinRarity;
  pattern: SkinFinish;
  body: number;
  accent: number;
  glow: number;
  gradient: [string, string];
  source: string;
}

const wrap = (
  id: string,
  name: string,
  rarity: SkinRarity,
  pattern: SkinFinish,
  body: number,
  accent: number,
  glow: number,
  gradient: [string, string],
  source = 'WRAP BOX',
): WrapDef => ({ id, name, rarity, pattern, body, accent, glow, gradient, source });

export const WRAPS: WrapDef[] = [
  wrap('beige', 'Beige', 'Common', 'none', 0xb8aa90, 0x7f7159, 0xd8cbb4, ['#d8cbb4', '#827258'], 'GRENADE CONTRACT'),
  wrap('blue', 'Blue', 'Common', 'none', 0x3f79c4, 0x1d3e72, 0x7fc1ff, ['#7fc1ff', '#1d3e72'], 'CONTRACT'),
  wrap('classic', 'Classic', 'Common', 'stripes', 0xe7e2d5, 0xbfae86, 0xffd98a, ['#fff4dc', '#a88d58'], 'DAILY SHOP'),
  wrap('carbon', 'Carbon Fiber', 'Rare', 'camo', 0x252b32, 0x4d5863, 0x8fa5b8, ['#5c6a76', '#151a1f'], 'WRAP BOX 2'),
  wrap('chrome', 'Chrome', 'Rare', 'marble', 0xe8edf3, 0x9aa8b8, 0xffffff, ['#ffffff', '#7f8c9b'], 'WRAP BOX'),
  wrap('damascus', 'Damascus', 'Rare', 'marble', 0x4c5665, 0x8b99ab, 0xc8d8ec, ['#a8b8ca', '#2f3742'], 'WRAP BOX'),
  wrap('blackdamascus', 'Black Damascus', 'Rare', 'marble', 0x1c2026, 0x4b5562, 0x9fb0c6, ['#66727f', '#090b0e'], 'DAILY SHOP'),
  wrap('geometric', 'Geometric', 'Rare', 'digital', 0x27406b, 0x5a8ec9, 0x8ed8ff, ['#7bc2ff', '#10233f'], 'PIXEL BUNDLE'),
  wrap('groove', 'Groove', 'Rare', 'arcade', 0x6e2b69, 0xd65ab5, 0xffa1e5, ['#ff8bdd', '#391535'], 'DAILY SHOP'),
  wrap('sea', 'Sea Glass', 'Rare', 'bubbles', 0x69bfb2, 0x2f7d78, 0xbffcf0, ['#b7fff3', '#256b66'], 'EVENT'),
  wrap('sleet', 'Sleet', 'Rare', 'frost', 0x9eb8cf, 0x506a84, 0xe1f5ff, ['#e8f8ff', '#4f6b86'], 'WRAP BOX'),
  wrap('cardinal', 'Cardinal', 'Rare', 'stripes', 0x9e1e2b, 0xd0545b, 0xffa5a5, ['#ff7a82', '#4b0a10'], 'WRAP BOX 2'),
  wrap('encrypt', 'Encrypt', 'Rare', 'digital', 0x1f4a38, 0x51c48c, 0x8dffc0, ['#7cffc0', '#0e2a20'], 'WRAP BOX 2'),
  wrap('amber', 'Amber', 'Legendary', 'gold', 0xc7781e, 0xffc45c, 0xffe6a8, ['#ffd37a', '#6b3a07'], 'WRAP BOX'),
  wrap('arabesque', 'Arabesque', 'Legendary', 'marble', 0x284c5e, 0xc8a75a, 0xffe7a3, ['#ffe8b0', '#173340'], 'WRAP BOX'),
  wrap('a5', 'A5', 'Legendary', 'digital', 0x352d4f, 0xa99bf0, 0xe0d7ff, ['#c9bcff', '#1b162d'], 'WRAP BOX'),
  wrap('empress', 'Empress', 'Legendary', 'gold', 0x6b1f38, 0xffc85f, 0xffeab0, ['#ffd985', '#3a0b1b'], 'SHOP'),
  wrap('glass', 'Glass', 'Legendary', 'frost', 0xb9e8f2, 0x6fb8c9, 0xe8fdff, ['#e3ffff', '#5c9ba9'], 'CONTRACT'),
  wrap('greenflame', 'Greenflame', 'Legendary', 'flames', 0x1e3a22, 0x67ff7b, 0xc2ffb8, ['#8aff9c', '#0d1c10'], 'CANDY BUNDLE'),
  wrap('greensparkle', 'Green Sparkle', 'Legendary', 'stars', 0x213d2a, 0x7cff98, 0xe0ffe4, ['#b6ffc5', '#102116'], 'WRAP BOX 3'),
  wrap('gold', 'Gold', 'Legendary', 'gold', 0xb8861e, 0xffdc70, 0xfff0b8, ['#ffe79c', '#6b4c08'], '2,000 ELIMINATIONS'),
  wrap('diamond', 'Diamond', 'Legendary', 'stars', 0x9fe7ff, 0x52a9d9, 0xf0feff, ['#eaffff', '#35738f'], '5,000 ELIMINATIONS'),
  wrap('darkmatter', 'Dark Matter', 'Mythical', 'cosmic', 0x171021, 0x7646b8, 0xd9b8ff, ['#b184ff', '#08040d'], '40,000 ELIMINATIONS'),
  wrap('splattered', 'Splattered', 'Mythical', 'camo', 0x2a1a2c, 0xff4b8b, 0xffa1c7, ['#ff6b9e', '#1a0b17'], '250 KEYS'),
];


/* ---- generated universal wrap catalogue ---------------------------------- */

const WRAP_PATTERNS: Record<'Common' | 'Rare' | 'Legendary' | 'Mythical', SkinFinish[]> = {
  Common: ['stripes', 'camo', 'bubbles', 'hex'],
  Rare: ['camo', 'stripes', 'digital', 'circuit', 'bubbles', 'hex', 'marble'],
  Legendary: ['gold', 'neon', 'marble', 'cosmic', 'flames', 'arcade', 'digital', 'frost'],
  Mythical: ['cosmic', 'stars', 'gold', 'flames', 'hex'],
};

const USED_WRAP_IDS = new Set(WRAPS.map((w) => w.id));
const EXISTING_WRAPS = new Set(WRAPS.map((w) => normName(w.name)));
const WIKI_WRAP_RARITY = new Map(WRAP_ROWS.map((row) => [normName(row.name), row.rarity]));
// Handcrafted previews keep their art but take the wiki's exact rarity tier.
for (const w of WRAPS) {
  const rarity = WIKI_WRAP_RARITY.get(normName(w.name));
  if (rarity) w.rarity = rarity;
}

function wrapSourceLabel(source: string): string {
  const s = source.toLowerCase();
  if (s.includes('wrap box')) {
    const m = source.match(/Wrap Box\s*(\d+)?/i);
    return m?.[1] ? `WRAP BOX ${m[1]}` : 'WRAP BOX 1';
  }
  if (s.includes('contract')) return 'WEAPON CONTRACT';
  if (s.includes('season pass')) return 'SEASON PASS';
  if (s.includes('bundle')) return 'BUNDLE';
  if (s.includes('shop')) return 'DAILY SHOP';
  return 'RIVALS EVENT';
}

function makeWrap(row: WrapRow): WrapDef {
  const h = hashText(row.name);
  const hue = h % 360;
  const patterns = WRAP_PATTERNS[row.rarity];
  const pattern = patterns[(h >>> 7) % patterns.length];
  const sat = row.rarity === 'Common' ? 36 : row.rarity === 'Rare' ? 55 : row.rarity === 'Legendary' ? 72 : 82;
  const lift = row.rarity === 'Mythical' ? 55 : row.rarity === 'Legendary' ? 48 : 42;
  return {
    id: slugId('wrap_', row.name, USED_WRAP_IDS),
    name: row.name,
    rarity: row.rarity,
    pattern,
    body: hslHex(hue, sat, 34),
    accent: hslHex((hue + 45) % 360, Math.min(90, sat + 18), lift),
    glow: hslHex((hue + 70) % 360, 88, 65),
    gradient: [`hsl(${hue} ${Math.min(95, sat + 20)}% ${lift + 12}%)`, `hsl(${(hue + 38) % 360} ${sat}% 10%)`],
    source: wrapSourceLabel(row.source),
  };
}

for (const row of WRAP_ROWS) {
  if (EXISTING_WRAPS.has(normName(row.name))) continue;
  WRAPS.push(makeWrap(row));
}

export const WRAP_BY_ID = new Map(WRAPS.map((w) => [w.id, w]));

export function wrapById(id: string | undefined): WrapDef | undefined {
  return id ? WRAP_BY_ID.get(id) : undefined;
}

/* -------------------------------------------------------------------------- */
/* Cases                                                                       */
/* -------------------------------------------------------------------------- */

export interface CaseEntry {
  skinId: string;
  rarity: 'Common' | 'Rare' | 'Legendary';
}

export interface SkinCaseDef {
  id: string;
  name: string;
  short: string;
  tagline: string;
  priceRobux: number;
  priceTickets: number;
  accent: string;
  gradient: [string, string];
  pool: CaseEntry[];
}


export const SKIN_CASES: SkinCaseDef[] = [
  {
    id: 'case1',
    name: 'SKIN CASE',
    short: 'CASE 1',
    tagline: 'The original 49-skin permanent case. Every RIVALS Skin Case finish, rebuilt for the Arena loadout.',
    priceRobux: 249,
    priceTickets: 10,
    accent: '#ffc531',
    gradient: ['#f2c35c', '#5b3a08'],
    pool: buildCasePool(1),
  },
  {
    id: 'case2',
    name: 'SKIN CASE 2',
    short: 'CASE 2',
    tagline: 'The second 48-skin permanent pool: Augmented Rifle, Void Pistols, Hyper Sniper, Hyper Shotgun and more.',
    priceRobux: 249,
    priceTickets: 10,
    accent: '#7df9ff',
    gradient: ['#7df9ff', '#103b55'],
    pool: buildCasePool(2),
  },
  {
    id: 'case3',
    name: 'SKIN CASE 3',
    short: 'CASE 3',
    tagline: 'The third 48-skin permanent pool: Event Horizon, Money Gun, Balisong, Peppergun and more.',
    priceRobux: 249,
    priceTickets: 10,
    accent: '#c084fc',
    gradient: ['#c084fc', '#2a1048'],
    pool: buildCasePool(3),
  },
];

export type CaseOpenCurrency = 'robux' | 'tickets' | 'credit';

export interface CaseOpenResult {
  caseId: string;
  skinId: string;
  name: string;
  rarity: SkinRarity;
  duplicate: boolean;
  paid: string;
  keysRefunded: number;
}

export interface WrapOpenResult {
  wrapId: string;
  name: string;
  rarity: SkinRarity;
  duplicate: boolean;
  keysRefunded: number;
  boxName: string;
}

export const CASE_BUNDLE_PRICE = 724;
export const WRAP_BOX_KEYS = 5;

export interface WrapBoxDef {
  id: 'box1' | 'box2' | 'box3';
  name: string;
  short: string;
  keys: number;
  pool: string[];
  chance: number;
  counts: Record<'Common' | 'Rare' | 'Legendary' | 'Mythical', number>;
  accent: string;
  gradient: [string, string];
}

const WRAP_ID_BY_NAME = new Map(WRAPS.map((w) => [normName(w.name), w.id]));

function buildWrapBox(no: 1 | 2 | 3): WrapBoxDef {
  const pool = WRAP_ROWS
    .filter((row) => (no === 1 && row.source === 'Unboxed from the Wrap Box') || row.source === `Unboxed from the Wrap Box ${no}`)
    .map((row) => WRAP_ID_BY_NAME.get(normName(row.name)))
    .filter((id): id is string => !!id);
  const counts = { Common: 0, Rare: 0, Legendary: 0, Mythical: 0 };
  for (const id of pool) {
    const wrapDef = wrapById(id);
    if (wrapDef) counts[wrapDef.rarity as keyof typeof counts]++;
  }
  return {
    id: `box${no}`,
    name: `WRAP BOX ${no}`,
    short: `BOX ${no}`,
    keys: WRAP_BOX_KEYS,
    pool,
    chance: pool.length > 0 ? 100 / pool.length : 0,
    counts,
    accent: ['#64d2ff', '#c084fc', '#ff6b8a'][no - 1],
    gradient: [
      ['#64d2ff', '#1e3a5f'],
      ['#c084fc', '#3b1e5f'],
      ['#ff6b8a', '#5f1e2e'],
    ][no - 1] as [string, string],
  };
}

/** Exact RIVALS pools: 28 / 37 / 27 wraps, equal chance per wrap, 5 Keys each. */
export const WRAP_BOXES: WrapBoxDef[] = [buildWrapBox(1), buildWrapBox(2), buildWrapBox(3)];
export const WRAP_BOX_BY_ID = new Map(WRAP_BOXES.map((box) => [box.id, box]));

export function wrapBoxById(id: string | undefined): WrapBoxDef | undefined {
  return id ? WRAP_BOX_BY_ID.get(id as WrapBoxDef['id']) : undefined;
}

export const CASE_BY_ID = new Map(SKIN_CASES.map((c) => [c.id, c]));

export function caseById(id: string | undefined): SkinCaseDef | undefined {
  return id ? CASE_BY_ID.get(id) : undefined;
}

export type CaseRarity = 'Common' | 'Rare' | 'Legendary';
/** One source of truth for both the roll and the copy shown in the lobby. */
export const CASE_RARITY_TABLE: { rarity: CaseRarity; chance: number }[] = [
  { rarity: 'Common', chance: 60 },
  { rarity: 'Rare', chance: 30 },
  { rarity: 'Legendary', chance: 10 },
];

/** Exact rarity odds. Each tier is rolled first, then a skin inside it. */
export function caseOdds(): { Common: number; Rare: number; Legendary: number } {
  return CASE_RARITY_TABLE.reduce(
    (odds, tier) => ({ ...odds, [tier.rarity]: tier.chance }),
    { Common: 0, Rare: 0, Legendary: 0 },
  );
}

export function rollCase(def: SkinCaseDef, rng: () => number = Math.random): string {
  let ticket = rng() * 100;
  let rarity: CaseRarity = 'Legendary';
  for (const tier of CASE_RARITY_TABLE) {
    if (ticket < tier.chance) {
      rarity = tier.rarity;
      break;
    }
    ticket -= tier.chance;
  }
  const candidates = def.pool.filter((entry) => entry.rarity === rarity);
  const pool = candidates.length > 0 ? candidates : def.pool;
  return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))].skinId;
}

export function rollWrap(boxId: string = 'box1', rng: () => number = Math.random): WrapDef {
  const box = wrapBoxById(boxId) ?? WRAP_BOXES[0];
  const id = box.pool[Math.min(box.pool.length - 1, Math.floor(rng() * box.pool.length))];
  return wrapById(id) ?? WRAPS[0];
}

export const WRAP_SHOP_SIZE = 8;

/** Stable mixed-rarity order; each day takes the next eight, covering all 352 in 44 days. */
const WRAP_SHOP_ORDER = [...WRAPS].sort((a, b) => {
  const diff = (hashText(`${a.id}|shop`) % 100003) - (hashText(`${b.id}|shop`) % 100003);
  return diff || a.id.localeCompare(b.id);
});

export function wrapPrice(rarity: SkinRarity): number {
  return rarity === 'Mythical' ? 16 : rarity === 'Legendary' ? 8 : rarity === 'Rare' ? 4 : 2;
}

/** Key shop rotation: eight wraps a day, sequential so every obtainable wrap appears. */
export function dailyWrapShop(day: string, count = WRAP_SHOP_SIZE): WrapDef[] {
  const [y, m, d] = day.split('-').map(Number);
  const stamp = Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d)
    ? Math.floor(Date.UTC(y, m - 1, d) / 86400000)
    : 0;
  const start = ((stamp * WRAP_SHOP_SIZE) % WRAP_SHOP_ORDER.length + WRAP_SHOP_ORDER.length) % WRAP_SHOP_ORDER.length;
  return Array.from({ length: Math.min(count, WRAP_SHOP_ORDER.length) }, (_, i) => WRAP_SHOP_ORDER[(start + i) % WRAP_SHOP_ORDER.length]);
}


/* -------------------------------------------------------------------------- */
/* Weapon contracts / mastery                                                  */
/* -------------------------------------------------------------------------- */

export const MASTERY_LEVELS = 10;
/** Level thresholds in contract points. */
export const MASTERY_XP = [0, 140, 320, 560, 900, 1340, 1900, 2600, 3500, 4700];

export type MasteryRewardKind = 'keys' | 'robux' | 'wrap' | 'skin';
export interface MasteryReward {
  level: number;
  label: string;
  kind: MasteryRewardKind;
  amount: number;
  id?: string;
}

const MASTERY_WRAP: Record<WeaponId, string> = {
  assault: 'carbon',
  sniper: 'sleet',
  shotgun: 'cardinal',
  burst: 'encrypt',
  handgun: 'chrome',
  revolver: 'damascus',
  energy: 'geometric',
  fists: 'amber',
  knife: 'blackdamascus',
  grenade: 'greenflame',
  uzi: 'groove',
  energyRifle: 'a5',
  minigun: 'blackdamascus',
  flamethrower: 'amber',
  bow: 'sea',
  crossbow: 'carbon',
  exogun: 'chrome',
  freezeRay: 'sleet',
  flareGun: 'cardinal',
  distortion: 'geometric',
  katana: 'damascus',
  battleAxe: 'empress',
  chainsaw: 'splattered',
  spear: 'arabesque',
  scythe: 'darkmatter',
  flashbang: 'glass',
  molotov: 'greenflame',
  medkit: 'classic',
  paintball: 'groove',
  smoke: 'chrome',
  jumpPad: 'geometric',
  slingshot: 'sea',
  wildcat: 'cardinal',
  rpg: 'blackdamascus',
  shorty: 'classic',
  permafrost: 'sleet',
  daggers: 'blackdamascus',
  maul: 'carbon',
  gunblade: 'damascus',
  trowel: 'beige',
  grappler: 'geometric',
  warper: 'a5',
  warpstone: 'darkmatter',
  satchel: 'carbon',
  tripmine: 'splattered',
  riotShield: 'chrome',
  warHorn: 'amber',
  spray: 'groove',
  grenadeLauncher: 'carbon',
};

const MASTERY_WRAP_2: Record<WeaponId, string> = {
  assault: 'gold',
  sniper: 'diamond',
  shotgun: 'empress',
  burst: 'a5',
  handgun: 'glass',
  revolver: 'arabesque',
  energy: 'greensparkle',
  fists: 'darkmatter',
  knife: 'splattered',
  grenade: 'greenflame',
  uzi: 'diamond',
  energyRifle: 'glass',
  minigun: 'gold',
  flamethrower: 'empress',
  bow: 'greensparkle',
  crossbow: 'a5',
  exogun: 'arabesque',
  freezeRay: 'diamond',
  flareGun: 'gold',
  distortion: 'glass',
  katana: 'greensparkle',
  battleAxe: 'darkmatter',
  chainsaw: 'empress',
  spear: 'a5',
  scythe: 'splattered',
  flashbang: 'glass',
  molotov: 'amber',
  medkit: 'gold',
  paintball: 'a5',
  smoke: 'glass',
  jumpPad: 'diamond',
  slingshot: 'a5',
  wildcat: 'diamond',
  rpg: 'gold',
  shorty: 'cardinal',
  permafrost: 'glass',
  daggers: 'splattered',
  maul: 'empress',
  gunblade: 'gold',
  trowel: 'classic',
  grappler: 'a5',
  warper: 'glass',
  warpstone: 'darkmatter',
  satchel: 'amber',
  tripmine: 'splattered',
  riotShield: 'chrome',
  warHorn: 'empress',
  spray: 'groove',
  grenadeLauncher: 'amber',
};

/* -------------------------------------------------------------------------- */
/* RIVALS weapon contract milestones                                           */
/* -------------------------------------------------------------------------- */

export type ContractTrack = 'playtime' | 'elims';
export type ContractRewardKind = 'keys' | 'wrap' | 'wrapbox';

export interface ContractMilestone {
  id: string;
  track: ContractTrack;
  /** Seconds for playtime, eliminations for the elims track. */
  threshold: number;
  label: string;
  rewardLabel: string;
  kind: ContractRewardKind;
  amount: number;
  wrapId?: string;
  boxId?: 'box1' | 'box2' | 'box3';
}

const MELEE_WEAPONS = new Set<WeaponId>(['fists', 'knife']);
const PLAY_WRAP = MASTERY_WRAP;
const PLAY_WRAP_2 = MASTERY_WRAP_2;

/**
 * The exact RIVALS contract table: eight playtime milestones and nine
 * elimination milestones. Charms and finishers do not exist in Arena, so those
 * slots pay the equivalent key value instead; every wrap and Wrap Box is real.
 */
export const CONTRACT_MILESTONES: Record<WeaponId, ContractMilestone[]> = Object.fromEntries(
  WEAPON_IDS.map((weapon) => {
    const melee = MELEE_WEAPONS.has(weapon);
    const wrap = WRAP_BY_ID.get(PLAY_WRAP[weapon]);
    const wrap2 = WRAP_BY_ID.get(PLAY_WRAP_2[weapon]);
    const elims = (n: number): number => (melee ? Math.max(1, Math.round(n / 2)) : n);
    return [
      weapon,
      [
        { id: 'p5m', track: 'playtime', threshold: 300, label: '5 MINUTES PLAYED', rewardLabel: '1 KEY', kind: 'keys', amount: 1 },
        { id: 'p20m', track: 'playtime', threshold: 1200, label: '20 MINUTES PLAYED', rewardLabel: 'CHARM CAPSULE · +2 KEYS', kind: 'keys', amount: 2 },
        { id: 'p1h', track: 'playtime', threshold: 3600, label: '1 HOUR PLAYED', rewardLabel: wrap?.name.toUpperCase() ?? 'WEAPON WRAP', kind: 'wrap', amount: 1, wrapId: wrap?.id },
        { id: 'p6h', track: 'playtime', threshold: 21600, label: '6 HOURS PLAYED', rewardLabel: 'CHARM CAPSULE · +3 KEYS', kind: 'keys', amount: 3 },
        { id: 'p12h', track: 'playtime', threshold: 43200, label: '12 HOURS PLAYED', rewardLabel: 'WRAP BOX 1', kind: 'wrapbox', amount: 1, boxId: 'box1' },
        { id: 'p24h', track: 'playtime', threshold: 86400, label: '24 HOURS PLAYED', rewardLabel: wrap2?.name.toUpperCase() ?? 'SECOND WRAP', kind: 'wrap', amount: 1, wrapId: wrap2?.id },
        { id: 'p48h', track: 'playtime', threshold: 172800, label: '48 HOURS PLAYED', rewardLabel: 'WRAP BOX 2', kind: 'wrapbox', amount: 1, boxId: 'box2' },
        { id: 'p72h', track: 'playtime', threshold: 259200, label: '72 HOURS PLAYED', rewardLabel: 'CHIBI CHARM · +10 KEYS', kind: 'keys', amount: 10 },
        { id: 'k5', track: 'elims', threshold: elims(5), label: `${elims(5)} ELIMINATIONS`, rewardLabel: '1 KEY', kind: 'keys', amount: 1 },
        { id: 'k20', track: 'elims', threshold: elims(20), label: `${elims(20)} ELIMINATIONS`, rewardLabel: 'CHARM CAPSULE · +2 KEYS', kind: 'keys', amount: 2 },
        { id: 'k100', track: 'elims', threshold: elims(100), label: `${elims(100)} ELIMINATIONS`, rewardLabel: 'CHARM CAPSULE · +3 KEYS', kind: 'keys', amount: 3 },
        { id: 'k250', track: 'elims', threshold: elims(250), label: `${elims(250)} ELIMINATIONS`, rewardLabel: 'WRAP BOX 1', kind: 'wrapbox', amount: 1, boxId: 'box1' },
        { id: 'k2k', track: 'elims', threshold: elims(2000), label: `${elims(2000).toLocaleString()} ELIMINATIONS`, rewardLabel: 'GOLD WRAP', kind: 'wrap', amount: 1, wrapId: 'gold' },
        { id: 'k10k', track: 'elims', threshold: elims(10000), label: `${elims(10000).toLocaleString()} ELIMINATIONS`, rewardLabel: 'DIAMOND WRAP', kind: 'wrap', amount: 1, wrapId: 'diamond' },
        { id: 'k20k', track: 'elims', threshold: elims(20000), label: `${elims(20000).toLocaleString()} ELIMINATIONS`, rewardLabel: 'MIDAS TOUCH · +15 KEYS', kind: 'keys', amount: 15 },
        { id: 'k30k', track: 'elims', threshold: elims(30000), label: `${elims(30000).toLocaleString()} ELIMINATIONS`, rewardLabel: 'DIAMOND HANDS · +20 KEYS', kind: 'keys', amount: 20 },
        { id: 'k40k', track: 'elims', threshold: elims(40000), label: `${elims(40000).toLocaleString()} ELIMINATIONS`, rewardLabel: 'DARK MATTER WRAP', kind: 'wrap', amount: 1, wrapId: 'darkmatter' },
      ] satisfies ContractMilestone[],
    ];
  }),
) as Record<WeaponId, ContractMilestone[]>;

export function contractFor(weapon: WeaponId): ContractMilestone[] {
  return CONTRACT_MILESTONES[weapon] ?? [];
}

export function contractById(weapon: WeaponId, id: string): ContractMilestone | undefined {
  return contractFor(weapon).find((milestone) => milestone.id === id);
}


const reward = (
  level: number,
  label: string,
  kind: MasteryRewardKind,
  amount: number,
  id?: string,
): MasteryReward => ({ level, label, kind, amount, id });

export const WEAPON_MASTERY: Record<WeaponId, MasteryReward[]> = Object.fromEntries(
  WEAPON_IDS.map((weapon) => {
    const wrap = WRAP_BY_ID.get(MASTERY_WRAP[weapon]);
    const wrap2 = WRAP_BY_ID.get(MASTERY_WRAP_2[weapon]);
    return [
      weapon,
      [
        reward(1, '5 MINUTES PLAYED · 1 KEY', 'keys', 1),
        reward(2, '5 ELIMINATIONS · 1 KEY', 'keys', 1),
        reward(3, '20 MINUTES PLAYED · 2 KEYS', 'keys', 2),
        reward(4, '20 ELIMINATIONS · 25 R$', 'robux', 25),
        reward(5, `1 HOUR PLAYED · ${wrap?.name.toUpperCase() ?? 'WRAP'}`, 'wrap', 1, wrap?.id),
        reward(6, '100 ELIMINATIONS · 3 KEYS', 'keys', 3),
        reward(7, '12 HOURS PLAYED · 2 KEYS', 'keys', 2),
        reward(8, `24 HOURS PLAYED · ${wrap2?.name.toUpperCase() ?? 'RARE WRAP'}`, 'wrap', 1, wrap2?.id),
        reward(9, '250 ELIMINATIONS · 5 KEYS', 'keys', 5),
        reward(10, `72 HOURS PLAYED · GLORIOUS ${weapon.toUpperCase()}`, 'skin', 1, `glorious_${weapon}`),
      ] satisfies MasteryReward[],
    ];
  }),
) as Record<WeaponId, MasteryReward[]>;

/** Contract points: kills are the fast lane, equipped playtime keeps ticking. */
export function masteryPoints(kills: number, seconds: number): number {
  const safeKills = Number.isFinite(kills) ? Math.max(0, kills) : 0;
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  return Math.floor(safeKills * 25 + safeSeconds / 60);
}

export function masteryLevel(points: number): number {
  let level = 1;
  for (let i = 0; i < MASTERY_XP.length; i++) {
    if (points >= MASTERY_XP[i]) level = i + 1;
  }
  return Math.min(MASTERY_LEVELS, level);
}

export interface MasteryProgress {
  level: number;
  points: number;
  into: number;
  need: number;
  fraction: number;
  next?: MasteryReward;
}

export function masteryProgress(kills: number, seconds: number): MasteryProgress {
  const points = masteryPoints(kills, seconds);
  const level = masteryLevel(points);
  const floor = MASTERY_XP[level - 1] ?? 0;
  const ceil = MASTERY_XP[level] ?? MASTERY_XP[MASTERY_XP.length - 1];
  const into = Math.max(0, points - floor);
  const need = level >= MASTERY_LEVELS ? Math.max(1, into) : Math.max(1, ceil - floor);
  return {
    level,
    points,
    into,
    need,
    fraction: level >= MASTERY_LEVELS ? 1 : Math.min(1, into / need),
  };
}
