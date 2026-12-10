// RIVALS map facts read from each map's own community-wiki page on
// 2026-12-10 (robloxrivals.fandom.com). The wiki publishes layout, difficulty,
// gamemodes and hazards, but no map dimensions, spawn coordinates or round
// timers: those are marked unpublished here rather than copied or invented.
//
// Each row records what the page states and, in `divergence`, how this repo's
// builder differs and why. `spawnsOpposite` is a published layout claim that
// the map guard checks against the shipped spawn points, so a drift in either
// layer fails.
//
// This is external evidence. MAP_REFERENCE in map-reference.ts stays the frozen
// record of this repo's own builders; the two layers must not be merged.
export interface RivalsMapRow {
  name: string;
  /** The map page this row was read from. */
  page: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  /** Published layout claim: the two duel spawns face each other. */
  spawnsOpposite: boolean;
  /** Published hazards or map mechanics. Empty when the page lists none. */
  hazards: string;
  /** How this repo's map differs from the page, and why. Never empty. */
  divergence: string;
  /** Fields the wiki does not publish for this map. Never empty. */
  unpublished: string;
  note?: string;
}

const WIKI = 'https://robloxrivals.fandom.com/wiki/';

export const RIVALS_MAPS: Record<string, RivalsMapRow> = {
  crossroads: {
    name: 'Crossroads',
    page: WIKI + 'Crossroads',
    difficulty: 'Medium',
    spawnsOpposite: true,
    hazards: '',
    divergence:
      'The page says the layout recreates Classic: Crossroads (2006); this repo\u2019s Crossroads is an original layout with its own 52 x 52 m bounds.',
    unpublished: 'map size, spawn coordinates, round timers, cover positions',
    note: 'The page publishes no numeric geometry, so every dimension here is this repo\u2019s own model.',
  },
  docks: {
    name: 'Docks',
    page: WIKI + 'Docks',
    difficulty: 'Medium',
    spawnsOpposite: true,
    hazards:
      'water kills on contact; explosive barrels deal 75 damage after taking 50; breakable windows; out-of-bounds container terminal',
    divergence:
      'This repo\u2019s Docks has no water death, no explosive barrels and no breakable windows; its 48 x 38 m platform is this repo\u2019s model.',
    unpublished: 'map size, spawn coordinates, barrel count and placement',
  },
  bridge: {
    name: 'Bridge',
    page: WIKI + 'Bridge',
    difficulty: 'Easy',
    spawnsOpposite: true,
    hazards: 'out-of-bounds kill after 4 seconds (7 beeps)',
    divergence:
      'This repo\u2019s Bridge keeps the narrow 20.2 x 47.2 m road and opposing spawns but has no out-of-bounds kill timer or warning screen.',
    unpublished: 'map size, spawn coordinates',
    note: 'The page has no metrics box; the category navigation lists Bridge under Easy.',
  },
  arena: {
    name: 'Arena',
    page: WIKI + 'Arena',
    difficulty: 'Easy',
    spawnsOpposite: true,
    hazards: '',
    divergence:
      'This repo\u2019s Arena is a mirrored duel arena with ramps and no special hazards, matching the published description; its 42.4 x 50.4 m bounds are this repo\u2019s model.',
    unpublished: 'map size, spawn coordinates, round timers',
  },
  range: {
    name: 'Shooting Range',
    page: WIKI + 'Shooting_Range',
    difficulty: 'Easy',
    spawnsOpposite: false,
    hazards: '',
    divergence:
      'This repo\u2019s Range is the lobby-accessible practice map, as published, but it has no ziplines and no weapon-switch targets; its 66 x 66 m bounds are this repo\u2019s model.',
    unpublished: 'map size, spawn coordinates, target placement',
    note: 'The page says the Shooting Range is the only map available in the lobby and in a match.',
  },
};
