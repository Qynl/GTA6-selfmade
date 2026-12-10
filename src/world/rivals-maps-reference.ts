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
  /** The wiki list page that publishes creator, difficulty or modes. */
  publishedListPage?: string;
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
  /** Published source game and named areas, when the page names them. */
  classicSource?: string;
  publishedAreas?: string;
  publishedRewards?: string;
  publishedHiddenCow?: boolean;
  publishedJumpShard?: boolean;
  /** Published landmark or spawn-layout claim, when it is checkable. */
  publishedBus?: boolean;
  publishedBusText?: string;
  publishedSetting?: string;
  publishedSigns?: string;
  publishedNotes?: string;
  publishedSpawnBetween?: boolean;
  publishedSides?: string;
  /** Every Update N change the page or its linked update index publishes. */
  publishedUpdates?: string;
  /** A separate published variant map, if one exists. */
  publishedVariant?: string;
  /** True only when that variant is actually shipped here. */
  publishedVariantShipped?: boolean;
  /** Every Arena-affecting published update number, for the wiring guard. */
  publishedUpdateNumbers?: number[];
  /** Raw pixel readings from the published Big Arena front view. */
  bigArenaMeasured?: {
    image: string;
    imageSize: [number, number];
    visibleArenaWidthPx: number;
    widthTolerancePx: number;
    centralGateWidthPx: number;
    sideBlockWidthPx: number;
    frontWallWidthPx: number;
    backBlockWidthPx: number;
    centralGateHeightPx: number;
    pixelTolerancePx: number;
    note: string;
  };
  bigArenaMeasurementNotes?: string;
  bigArenaModelBasis?: string;
  bigArenaModelProportions?: {
    floorAspect: number;
    centralGateWidth: number;
    sideBlockWidth: number;
    frontWallWidth: number;
    backBlockWidth: number;
    centralGateHeight: number;
    wallHeight: number;
    spawnOffset: number;
    platformLevel: number;
    barLength: number;
    barRotation: number;
  };
  /** Raw pixel readings from the published side image; never a wiki size. */
  rangeMeasured?: {
    image: string;
    imageSize: [number, number];
    floorVisibleSpanPx: number;
    floorSpanTolerancePx: number;
    floorSpanNote: string;
    centralTowerWidthPx: number;
    centralTowerHeightPx: number;
    cornerTowerWidthPx: number;
    cornerTowerHeightPx: number;
    platformLevelPx: number;
    bridgeLevelPx: number;
    barAngleRad: number;
    barAngleToleranceRad: number;
    pixelTolerancePx: number;
  };
  /** Where a measured fraction was not honoured, and why. */
  rangeMeasurementNotes?: string;
  /** Repo fractions derived from the pixel readings; never a wiki size. */
  rangeModelBasis?: string;
  rangeModelProportions?: {
    floorAspect: number;
    centralTowerWidth: number;
    centralTowerHeight: number;
    cornerTowerWidth: number;
    cornerTowerHeight: number;
    platformLevel: number;
    bridgeLevel: number;
    archWidth: number;
    archHeight: number;
    barLength: number;
    barRotation: number;
    wedgeLength: number;
    wedgeRotation: number;
    wallHeight: number;
    spawnOffset: number;
    wireCount: number;
  };
  /** Repo-measured proportions from the published top-down; never a wiki size. */
  modelProportions?: {
    floorAspect: number;
    endWidth: number;
    endDepth: number;
    sideWidth: number;
    sideDepth: number;
    towerWidth: number;
    towerDepth: number;
    gateWidth: number;
    lWidth: number;
    barLength: number;
    barRotation: number;
    wedgeLength: number;
    wedgeRotation: number;
  };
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
    creator: '@ShadowTrojan',
    gamemodes: '1v1, 2v2, 3v3, 1v1v1, 2v2v2, Ranked 2v2, 3v3',
    classicSource:
      'Classic: Crossroads (2006), which the page says it faithfully recreates; several areas were modified to suit a fast-paced battleground (page Overview).',
    publishedAreas:
      'white stepped platform with the large RIVALS sign; hidden cow on a white-tiled floor beside a green wall; blue-and-white tower; gray dark-roofed building; white drum building; yellow vehicle; red arch; large green hills',
    publishedRewards:
      '10 rounds: 1 Key; 40: Charm Capsule; 100: Wrap Box; 300: Finisher Pack; 600: 4 Keys; 1,000: Diorama Crossroads Charm for all weapons',
    publishedNotes:
      'the page says the map is particularly favored by players who use high-mobility movement techniques',
    publishedHiddenCow: true,
    publishedJumpShard: true,
    divergence:
      'Shipped from the published side view and the hidden-cow gallery image: the white stepped platform and its large RIVALS sign, the hidden cow on a white-tiled floor beside a green wall, the blue-and-white tower, the gray dark-roofed building, the white drum building, the yellow vehicle, the red arch and the large green hills. The page publishes no floor plan, dimensions, spawn coordinates or landmark sizes, so the 52 x 52 m bounds and the coordinates here are this repo\u2019s model. The page says areas were modified; the early Classic hospital/playground and green ramp are therefore not shipped. The 1v1 sim has no collectible system, so the Jump Shard is scenery (Maps page). The page publishes no objective, capture, round timer, lives or round rules, so the standard first-to-five duel applies. Contract rewards and the published 2v2+ team modes are not modelled.',
    unpublished:
      'map size, spawn coordinates, exact floor plan and landmark dimensions, vehicle details, objective/capture, round timers, lives, round rules, reward implementation',
    note:
      'The page has no Update sections. The hidden cow is in the gallery; the Jump Shard is on the Maps page. It is a direct homage to Classic: Crossroads and has a larger Big Crossroads variant.',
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
    creator: '@Nosniy',
    gamemodes: 'Beginner 2v2, 1v1, 2v2, Ranked 1v1, Ranked 2v2',
    publishedAreas:
      'the page prose says clean grid design with angled blocks and cover; the published gallery top-down and side view show one central square tower with a doorway, two L corners, two gated corners, two side blocks, two thin angled bars, two thick angled wedges, two end blocks, and four white walls with open sky above',
    publishedRewards:
      '10 rounds: 1 Key; 40: Charm Capsule; 100: Wrap Box; 300: Finisher Pack; 600: 4 Keys; 1,000: Diorama Arena Charm for all weapons',
    publishedNotes:
      'originally a test map made in 5 minutes and in the game for a long time; most players pick it because it is at the top of the map-voting screen and in Beginner 2v2; temporarily recoloured black for Halloween in Updates 6, 16 and 24 and for the Festive Event in Updates 8 and 17; Update 24 also shipped a bug that let players walk through the four outer walls; the original texture is plain white',
    publishedUpdates:
      'Update 1: the separate Big Arena variant released for 3v3 and up; Update 5: Big Arena added to 1v1v1; Update 6: Arena decorated for the Spooky Event; Update 8: Arena recoloured for the Festive Event; Update 11: Arena removed from Ranked 3v3 and Big Arena added; Update 16: Arena recoloured for Halloween and invisible barriers/out-of-bounds areas fixed in all maps; Update 17: Arena recoloured for the Festive Event; Update 19: Beginner duels now only support Arena; Update 24: Arena petrified into towerstone for the Spooky Event, with a release bug that allowed walking through the four outer walls. The Arena page itself has no Update sections and publishes no routed, blocked or removed Arena path.',
    publishedVariant:
      'Big Arena \u2014 a larger, more complicated mirrored version for larger teams, released in Update 1 and added to 1v1v1 in Update 5',
    publishedVariantShipped: false,
    publishedUpdateNumbers: [1, 5, 6, 8, 11, 16, 17, 19, 24],
    modelProportions: {
      floorAspect: 0.7391304348,
      endWidth: 0.2823529412,
      endDepth: 0.07391304348,
      sideWidth: 0.1588235294,
      sideDepth: 0.06956521739,
      towerWidth: 0.2058823529,
      towerDepth: 0.152173913,
      gateWidth: 0.1588235294,
      lWidth: 0.1705882353,
      barLength: 0.2705882353,
      barRotation: 0.55,
      wedgeLength: 0.2235294118,
      wedgeRotation: -0.55,
    },
    divergence:
      'Shipped from the published top-down layout and side view: the flat white-grid box with four open white walls, the central 7 m square tower with its one south-facing doorway, and the thirteen cover masses shown by the page (the tower plus two L corners, two gated corners, two side blocks, two thin angled bars, two thick angled wedges and two end blocks). The 34 x 46 m floor and every coordinate are this repo\u2019s model; the page publishes no dimensions, spawn coordinates or cover sizes. The model records the top-down fractions it was built from: end blocks 0.282 x 0.074 of the floor, side blocks 0.159 x 0.070, tower 0.206 x 0.152, gates 0.159 wide, L corners 0.171 wide, bars 0.271 long at 31.5 degrees and wedges 0.224 long at -31.5 degrees. This repo is a 1v1 duel sim, so Beginner 2v2, 2v2, Ranked 1v1/2v2 and larger teams are not selectable. There is no contract-reward or event-palette system: those published rewards and the Spooky/Festive recolours are recorded, not shipped. The page publishes no objective, capture, hazard, round timer, lives or round rules, so the standard first-to-five duel applies. The separate Big Arena variant is not shipped. No ramps, galleries or raised end pads are claimed.',
    unpublished:
      'map size, spawn coordinates, cover dimensions, wall height, objective/capture, round timers, lives, round rules, contract-reward implementation, Spooky/Festive palette implementation, Big Arena layout',
    note: 'The page has no Update sections; its trivia links Updates 6, 16 and 24 for the Halloween recolour and Updates 8 and 17 for the Festive recolour. Update 19 makes Arena the only Beginner-duel map. Update 11 removed Arena from Ranked 3v3. Big Arena has its own page and is not built here.',
  },
  range: {
    name: 'Shooting Range',
    page: WIKI + 'Shooting_Range',
    difficulty: 'Easy',
    spawnsOpposite: true,
    hazards: 'black ropes considered electrical wires, as on Station; no damage value is published',
    gamemodes: '5v5; 1v1v1, 2v2v2, 3v3v3; GG, TDM, FFA',
    creator: '@Nosniy',
    publishedAreas:
      'the page publishes only a side view and an icon, no top-down: a white multi-level arena with tall square towers, open arches, raised platforms and bridges, black overhead wires, and a lobby target line; it says the map is similar to Arena but much larger and more complicated than Big Arena',
    publishedRewards:
      '10 rounds: 1 Key; 40: Charm Capsule; 100: Wrap Box; 300: Finisher Pack; 600: 4 Keys; 1,000: Diorama Shooting Range Charm for all weapons',
    publishedNotes:
      'only map accessible in the Lobby and in a match; targets or trash bins used to switch weapons are not visible in Duels; black ropes are considered electrical wires, as on Station; available in 5v5, 1v1v1/2v2v2 and 3v3v3, with GG/TDM/FFA',
    publishedUpdates:
      'The Shooting Range page has no Update section and no wiki update page names a Range change; no published update numbers are recorded.',
    publishedUpdateNumbers: [],
    rangeMeasured: {
      image: 'evidence/range-side.webp',
      imageSize: [1000, 519],
      floorVisibleSpanPx: 820,
      floorSpanTolerancePx: 20,
      floorSpanNote:
        'visible front edge from x=0 to x=820 at y=500; the floor is cropped at the left and bottom, so 820 px is a lower bound, not the full floor width',
      centralTowerWidthPx: 70,
      centralTowerHeightPx: 280,
      cornerTowerWidthPx: 55,
      cornerTowerHeightPx: 165,
      platformLevelPx: 60,
      bridgeLevelPx: 85,
      barAngleRad: -0.32,
      barAngleToleranceRad: 0.08,
      pixelTolerancePx: 8,
    },
    rangeMeasurementNotes:
      'Measured on evidence/range-side.webp at 1000 x 519 with a 50 px ruler: central tower x=535..605, y=170..450; corner tower x=315..370, y=185..350; platform deck y=390 and bridge deck y=365 above the y=450 floor baseline; foreground bar edge (620,500) to (830,430). The central tower width, corner tower, platform and bridge fractions are used directly. The central y=170..450 reading is top-to-floor baseline, not a true tower height: the base is occluded, so 280/820 = 0.341 is an upper bound. A 22.5 m tower would cross the 20 m ceiling, so the built height is capped at 19.8 m (0.300) and this is the named playability deviation. The bar length is projected and occluded, so the 8 m length stays a model choice; the wedge angle, arch size, wall height, spawn offset and wire count cannot be read reliably and stay labelled model choices. The page has no top-down and no published floor width, so these are repo measurements of the image, not published dimensions.',
    rangeModelBasis:
      'repo model derived from measured pixels in evidence/range-side.webp: 70 px central width, 280 px central height, 55 px corner width, 165 px corner height, 60 px platform rise, 85 px bridge rise and a -0.32 rad bar edge, each divided by the visible 820 px floor span with a +/-8 px tolerance (floor span +/-20 px); the floor span is cropped, so every fraction is a model upper bound, not a published number',
    rangeModelProportions: {
      floorAspect: 1,
      centralTowerWidth: 0.0853658537,
      centralTowerHeight: 0.3,
      cornerTowerWidth: 0.0670731707,
      cornerTowerHeight: 0.2012195122,
      platformLevel: 0.0731707317,
      bridgeLevel: 0.1036585366,
      archWidth: 0.1272727273,
      archHeight: 0.07575757576,
      barLength: 0.1212121212,
      barRotation: -0.32,
      wedgeLength: 0.09090909091,
      wedgeRotation: -0.6,
      wallHeight: 0.01818181818,
      spawnOffset: 0.4242424242,
      wireCount: 8,
    },
    divergence:
      'Shipped from the published side view and icon: the white multi-level arena with a central 5.61 m tower, four 4.42 m corner towers, four open arches, four raised platforms, four bridges, black overhead wires, a low white parapet and the lobby target line. The pixel readings (70 x 280 px central, 55 x 165 px corner, 60 px platform rise, 85 px bridge rise, -0.32 rad bar edge on an 820 px visible floor span) are in evidence/range-measurements.txt; the floor is cropped, so the resulting fractions are model upper bounds, not published sizes. The 66 x 66 m floor, 1.2 m wall, both spawns, the uncropped floor, arch sizes and every coordinate remain repo model choices. The measured central height would be 22.5 m; it is capped at 19.8 m for the 20 m ceiling, and that deviation is named in the row. The bar length projection, wedge angle, arch size, wall height, spawn offset and wire count are not legible enough to measure and stay model choices. The page says the Range is the only map accessible in the Lobby and in a match; this repo\u2019s vote offers five maps, so that published claim is not reproduced in the local vote. Targets are hidden in the duel map, as the page says; the large-team modes are not selectable in this 1v1 sim. The black wires are visual only because the page publishes no damage value.',
    unpublished:
      'map size, top-down layout, full floor span, spawn coordinates, cover dimensions, wall height, arch size, bar length, wedge angle, target placement, wire damage, round timers, large-team mode implementation, update changes',
    note: 'The page publishes only a side view and an icon; it has no top-down, no dimensions and no Update section. The committed pixel readings are in evidence/range-measurements.txt; they are repo measurements, not published numbers.',
  },
  bigArena: {
    name: 'Big Arena',
    page: WIKI + 'Big_Arena',
    publishedListPage: WIKI + 'Maps#Big_Arena',
    difficulty: 'Easy',
    spawnsOpposite: true,
    hazards: '',
    creator: '@Nosniy',
    gamemodes:
      '3v3, 4v4, 5v5, 1v1v1, 2v2v2, Ranked 3v3, Gun Game, Team Deathmatch, Free For All, Any special gamemode (juggernaut, etc.)',
    publishedAreas:
      'the Big Arena page publishes one front view: a two-door central gate under a flat cap, two large side blocks with raised tops, two back blocks, a low front wall, a white grid floor and surrounding walls; the prose says larger and more complicated than Arena, mirrored, with more walls and ramps',
    publishedNotes:
      'the Big Arena page says larger teams in Duels; the wiki Maps list adds creator @Nosniy, difficulty Easy and the 3v3 to 5v5, 1v1v1, 2v2v2, Ranked 3v3, Gun Game, Team Deathmatch, Free For All and special-mode list',
    bigArenaMeasured: {
      image: 'evidence/big-arena-page.webp',
      imageSize: [625, 387],
      visibleArenaWidthPx: 590,
      widthTolerancePx: 15,
      centralGateWidthPx: 205,
      sideBlockWidthPx: 205,
      frontWallWidthPx: 275,
      backBlockWidthPx: 185,
      centralGateHeightPx: 60,
      pixelTolerancePx: 8,
      note:
        'front-view readings x=0..610 for the arena band, y=0..315 above the title strip; the floor is cropped and seen in perspective, so the 590 px width is a visible-width model, not a published floor size',
    },
    bigArenaMeasurementNotes:
      'Measured on evidence/big-arena-page.webp at 625 x 387 with a 25 px ruler. Central gate x=205..410 and y=90..150; side blocks x=0..205 and x=410..610; front low wall x=180..455; back blocks x=60..245 and x=365..590. The gate, side-block, front-wall and back-block widths are used directly. The gate height 60 px is used; its 55 px door opening is not used because the perspective makes the floor edge ambiguous, so the 5.5 m opening is a labelled model choice. The page publishes no top-down, so floor depth, side/back block depth, ramps, platform heights and the two rotated bars are model choices, not measurements. The visible arena width is 590 px +/- 15 because the frame edge is soft; every fraction is the repo model, never a published number.',
    bigArenaModelBasis:
      'repo model derived from measured pixels in evidence/big-arena-page.webp: 205 px central gate, 205 px side blocks, 275 px front wall, 185 px back blocks and 60 px central gate height, each divided by the 590 px visible arena width with +/-8 px structure tolerance (visible width +/-15 px); the floor is cropped and perspective, so these are model fractions, not published dimensions',
    bigArenaModelProportions: {
      floorAspect: 0.8571428571,
      centralGateWidth: 0.3474576271,
      sideBlockWidth: 0.3474576271,
      frontWallWidth: 0.4661016949,
      backBlockWidth: 0.313559322,
      centralGateHeight: 0.09722222222,
      wallHeight: 0.1111111111,
      spawnOffset: 0.5,
      platformLevel: 0.04305555556,
      barLength: 0.1388888889,
      barRotation: -0.42,
    },
    divergence:
      'Shipped from the one published front view and the wiki Maps fields: the larger mirrored white-grid box with the two-door central gate, two side blocks with raised decks, two back blocks, a low front wall, four ramps, two rotated bars, two inner crates and the surrounding walls. The pixel readings are in evidence/big-arena-measurements.txt: gate 205 px, side blocks 205 px, front wall 275 px, back blocks 185 px and gate height 60 px on a 590 px visible width. Divided into the 72 m model floor, the gate and side blocks are 25.02 m, the front wall 33.56 m, the back blocks 22.58 m and the gate top 7.0 m. The 72 x 84 m floor, every depth, the 8 m wall, the 5.5 m door opening, the platform heights, the ramps, the visible side-ramp top landings and both bar angles are repo model choices, because the page publishes no dimensions and no top-down. The page publishes no spawn coordinates; the two team ends are mirrored at z=+/-36. This is a 1v1 duel sim, so the published 3v3 to 5v5, 1v1v1, 2v2v2, Ranked 3v3, Gun Game, Team Deathmatch, Free For All and special modes are recorded, not selectable in the local vote. No hazards are published and none are modelled.',
    unpublished:
      'map size, top-down layout, full floor span, spawn coordinates, block depths, wall height, door opening height, platform heights, ramp run/rise, ramp top landings, rotated-cover angles, round timers, lives, round rules, large-team mode implementation',
    note: 'The Big Arena page publishes only one front view and no dimensions or Update section; the wiki Maps list supplies the creator, difficulty and mode list. The committed pixel readings are in evidence/big-arena-measurements.txt.',
  },
};
