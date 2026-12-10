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
  /** Published map facts, where the page gives a count or value. */
  publishedBuildings?: number;
  publishedBarrels?: boolean;
  publishedBarrelHealth?: number;
  publishedBarrelDamage?: number;
  publishedLadders?: boolean;
  publishedOobSeconds?: number;
  publishedOobBeeps?: number;
  publishedTerminal?: boolean;
  /** Published gamemode list, kept as text: the sim is duel-only. */
  gamemodes?: string;
  /** Published creator credit. */
  creator?: string;
  /** Published landmark or spawn-layout claim, when it is checkable. */
  publishedBus?: boolean;
  publishedBusText?: string;
  publishedSetting?: string;
  publishedSigns?: string;
  publishedNotes?: string;
  publishedSpawnBetween?: boolean;
  publishedSides?: string;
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
      'explosive barrels (50 damage to explode, 75 damage in radius, respawn when the round is over); out-of-bounds container terminal warning, then death if the player does not return',
    publishedBuildings: 4,
    publishedBarrels: true,
    publishedBarrelHealth: 50,
    publishedBarrelDamage: 75,
    publishedLadders: true,
    publishedOobSeconds: 4,
    publishedOobBeeps: 7,
    publishedTerminal: true,
    gamemodes: '1v1, 2v2, 3v3, 4v4, 5v5, 1v1v1, 2v2v2, Ranked, GG, TDM, FFA',
    creator: '@Nosniy',
    divergence:
      'This repo is a 1v1 duel sim, so the published 2v2 to 5v5, 1v1v1, 2v2v2, Ranked, GG, TDM and FFA modes are not selectable. The four buildings, their interiors, a ladder on each roof, six centre barrels and the out-of-bounds terminal are modelled; barrels come back when the round is over, as published. The wiki publishes no barrel radius, count or placement and no terminal geometry, so those are this repo\u2019s model. Contract rewards are not modelled; the far-off hidden ship is already built as non-colliding decor.',
    unpublished: 'map size, spawn coordinates, barrel radius/count/placement, terminal layout, out-of-bounds area geometry',
    note: 'The page has no Update sections; the 4 s / 7 beeps warning is the Bridge rule the Docks page points to ("just like Bridge").',
  },
  bridge: {
    name: 'Bridge',
    page: WIKI + 'Bridge',
    difficulty: 'Easy',
    spawnsOpposite: true,
    hazards:
      'out-of-bounds kill after 4 seconds (7 beeps); the warning text turns red as the timer runs down; yellow centre bus landmark',
    publishedOobSeconds: 4,
    publishedOobBeeps: 7,
    publishedBus: true,
    publishedBusText: '안녕하세요',
    publishedSetting: 'Seoul, over the Hangang river',
    publishedSigns:
      'guide sign on the Sensei side; Property of Sensei & Co roadside barriers; highway sign to Seoul; fence-mounted side signs with Training Grounds (bottom-left) and Ally Side / Enemy Side (bottom-right)',
    publishedNotes:
      'the most open map; a close-up weapon is recommended; similar to Arena; popular with the Korean community',
    publishedSpawnBetween: true,
    publishedSides: 'TRAINING GROUNDS; SENSEI & CO (Ally Side) and ENEMY (Enemy Side)',
    creator: '@GreatGuyBoom',
    divergence:
      'This repo models Bridge as a 1v1 duel; the page publishes no gamemodes, objective, capture or round rules, so the standard duel applies. Shipped from the page: the mirrored deck, the centre yellow bus with 안녕하세요, the pillar-and-barrier spawns, the Sensei & Co / Enemy side signs, the guide and Seoul highway signs, the branded barriers, and the 4 s / 7 beeps out-of-bounds kill. The exact out-of-bounds footprint and the bus dimensions are this repo\u2019s model; the page publishes neither.',
    unpublished:
      'map size, spawn coordinates, bus and sign dimensions, exact out-of-bounds geometry, objective/capture, round rules',
    note: 'The page has no Update sections and publishes no capture objective, so the standard 1v1 duel applies; it calls Bridge the 14th map and credits @GreatGuyBoom.',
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
