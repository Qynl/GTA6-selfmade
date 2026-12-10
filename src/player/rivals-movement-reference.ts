// RIVALS movement facts, read per entry on 2026-12-10 through the wiki API.
//
// Sources read for this file:
//  - https://robloxrivals.fandom.com/wiki/Mechanics (minor mechanics; it does
//    not describe movement at all)
//  - https://robloxrivals.fandom.com/wiki/Techs (movement techniques; it names
//    slide jumping, fast slides and multi-jumps but publishes no numbers)
//  - one title request per entry for its own candidate article (the exact
//    title, plus parenthetical and case variants); every request returned
//    "missing", so no entry has an article of its own.
//
// The shipped values are this repo's tuning, kept separate from the published
// facts. `tuningKey` lets the guard check the recorded value against TUNING.
export interface RivalsMovementRow {
  id: string;
  name: string;
  /** The shipped value, recorded from this repo's tuning. */
  shippedValue: number;
  unit: string;
  tuningKey: string;
  /** Candidate article URL this row is about. */
  page: string;
  ownArticle: false;
  /** What each title request returned, recorded per entry. */
  articleCheck: string;
  /** The technique named on the Techs page, when it names this entry. */
  publishedTech: string | null;
  /** True only if a Techs page statement gives a number for this entry. */
  publishedValue: null;
  divergence: string;
  unpublished: string;
}

const TECH = 'https://robloxrivals.fandom.com/wiki/Techs';
const ev = (ids: string) => ids;

export const RIVALS_MOVEMENT: Record<string, RivalsMovementRow> = {
  sprint: {
    id: 'sprint', name: 'Sprint', shippedValue: 8.4, unit: 'm/s', tuningKey: 'sprintSpeed',
    page: 'https://robloxrivals.fandom.com/wiki/Sprint', ownArticle: false,
    articleCheck: ev('Sprint: no article (missing)'),
    publishedTech: null, publishedValue: null,
    divergence: 'No article and no Techs entry: the wiki publishes no sprint speed. This repo\u2019s 8.4 m/s run is its own tuning (repo side).',
    unpublished: 'sprint speed, acceleration, caps',
  },
  walk: {
    id: 'walk', name: 'Walk', shippedValue: 6.1, unit: 'm/s', tuningKey: 'walkSpeed',
    page: 'https://robloxrivals.fandom.com/wiki/Walk', ownArticle: false,
    articleCheck: ev('Walk: no article (missing)'),
    publishedTech: null, publishedValue: null,
    divergence: 'No article and no Techs entry: the wiki publishes no walk speed. This repo\u2019s 6.1 m/s walk is its own tuning (repo side).',
    unpublished: 'walk speed, sprint switch',
  },
  crouch: {
    id: 'crouch', name: 'Crouch', shippedValue: 1.18, unit: 'm height', tuningKey: 'crouchHeight',
    page: 'https://robloxrivals.fandom.com/wiki/Crouch', ownArticle: false,
    articleCheck: ev('Crouch: no article (missing)'),
    publishedTech: null, publishedValue: null,
    divergence: 'No article: the wiki publishes no crouch height. This repo\u2019s 1.18 m crouch height is its own tuning (repo side); the Techs page only says a crouch input helps a leap.',
    unpublished: 'crouch height, crouch speed',
  },
  jump: {
    id: 'jump', name: 'Jump', shippedValue: 9.8, unit: 'm/s launch', tuningKey: 'jumpVelocity',
    page: 'https://robloxrivals.fandom.com/wiki/Jump', ownArticle: false,
    articleCheck: ev('Jump: no article (missing)'),
    publishedTech: null, publishedValue: null,
    divergence: 'No article: the wiki publishes no jump height or launch speed. This repo\u2019s 9.8 m/s launch and 1.77 m apex are its own tuning (repo side).',
    unpublished: 'jump launch speed, apex, gravity',
  },
  doubleJump: {
    id: 'doubleJump', name: 'Double Jump', shippedValue: 8.35, unit: 'm/s launch', tuningKey: 'doubleJumpVelocity',
    page: 'https://robloxrivals.fandom.com/wiki/Double_Jump', ownArticle: false,
    articleCheck: ev('Double_Jump: no article (missing); Double_Jump_(mechanic): no article (missing); Double_jump: no article (missing)'),
    publishedTech: 'Triple Jump / Quadruple Jump', publishedValue: null,
    divergence: 'Double_Jump has no article. The Techs page describes multi-jumps by swapping weapons but publishes no launch speed; this repo grants a double jump from Fists and Bow at 8.35 m/s (repo side).',
    unpublished: 'launch speed, height cap, weapon grants',
  },
  slide: {
    id: 'slide', name: 'Slide', shippedValue: 11.5, unit: 'm/s', tuningKey: 'slideSpeed',
    page: 'https://robloxrivals.fandom.com/wiki/Slide', ownArticle: false,
    articleCheck: ev('Slide: no article (missing); Sliding: no article (missing)'),
    publishedTech: 'Fast Slide', publishedValue: null,
    divergence: 'Slide and Sliding have no article. The Techs page lists a Fast Slide technique but publishes no speed; this repo\u2019s 11.5 m/s slide for 0.62 s is its own tuning (repo side).',
    unpublished: 'slide speed, duration, cooldown, entry threshold',
  },
  slideJump: {
    id: 'slideJump', name: 'Slide Jump', shippedValue: 11.2, unit: 'm/s cap', tuningKey: 'slideJumpCap',
    page: 'https://robloxrivals.fandom.com/wiki/Slide_Jump', ownArticle: false,
    articleCheck: ev('Slide_Jump: no article (missing); Slide_Jumping: no article (missing); Slide_jump: no article (missing)'),
    publishedTech: 'Slide Jumping', publishedValue: null,
    divergence: 'The title variants have no article. The Techs page names Slide Jumping and tells players to jump near the end of a slide, but publishes no speed; this repo caps the jump at 11.2 m/s (repo side).',
    unpublished: 'exit speed, cap, timing window',
  },
  airDash: {
    id: 'airDash', name: 'Air Dash', shippedValue: 15.4, unit: 'm/s', tuningKey: 'airDashVelocity',
    page: 'https://robloxrivals.fandom.com/wiki/Air_Dash', ownArticle: false,
    articleCheck: ev('Air_Dash: no article (missing); Dash: no article (missing); Dash_(mechanic): no article (missing)'),
    publishedTech: null, publishedValue: null,
    divergence: 'No article: the wiki describes weapon dashes only in weapon pages and publishes no air-dash speed. This repo\u2019s 15.4 m/s air dash is its own tuning (repo side).',
    unpublished: 'dash speed, forward push, weapon grants',
  },
  bhop: {
    id: 'bhop', name: 'Bunny Hop', shippedValue: 6.2, unit: 'm/s threshold', tuningKey: 'bhopMinSpeed',
    page: 'https://robloxrivals.fandom.com/wiki/Bunny_Hop', ownArticle: false,
    articleCheck: ev('Bunny_Hop: no article (missing); Bhop: no article (missing); Bunny_hopping: no article (missing)'),
    publishedTech: null, publishedValue: null,
    divergence: 'No article and no Techs entry: the wiki publishes no bunny-hop threshold. This repo\u2019s 6.2 m/s minimum is its own tuning (repo side).',
    unpublished: 'speed threshold, jump timing window',
  },
  coyoteTime: {
    id: 'coyoteTime', name: 'Coyote Time', shippedValue: 0.13, unit: 's', tuningKey: 'coyoteTime',
    page: 'https://robloxrivals.fandom.com/wiki/Coyote_Time', ownArticle: false,
    articleCheck: ev('Coyote_Time: no article (missing); Coyote_time: no article (missing)'),
    publishedTech: null, publishedValue: null,
    divergence: 'No article: the wiki publishes no coyote window. This repo\u2019s 0.13 s window is its own tuning (repo side).',
    unpublished: 'window length',
  },
  jumpBuffer: {
    id: 'jumpBuffer', name: 'Jump Buffer', shippedValue: 0.15, unit: 's', tuningKey: 'jumpBuffer',
    page: 'https://robloxrivals.fandom.com/wiki/Jump_Buffer', ownArticle: false,
    articleCheck: ev('Jump_Buffer: no article (missing); Jump_buffering: no article (missing)'),
    publishedTech: null, publishedValue: null,
    divergence: 'No article: the wiki publishes no input buffer. This repo\u2019s 0.15 s buffer is its own tuning (repo side).',
    unpublished: 'buffer length',
  },
  jumpCut: {
    id: 'jumpCut', name: 'Jump Cut', shippedValue: 1.9, unit: 'x gravity', tuningKey: 'jumpCutGravity',
    page: 'https://robloxrivals.fandom.com/wiki/Jump_Cut', ownArticle: false,
    articleCheck: ev('Jump_Cut: no article (missing); Variable_jump: no article (missing)'),
    publishedTech: null, publishedValue: null,
    divergence: 'No article: the wiki publishes no variable-jump rule. This repo\u2019s 1.9x gravity cut is its own tuning (repo side).',
    unpublished: 'cut multiplier, cut window',
  },
  airControl: {
    id: 'airControl', name: 'Air Control', shippedValue: 0.9, unit: 'control', tuningKey: 'airControl',
    page: 'https://robloxrivals.fandom.com/wiki/Air_Control', ownArticle: false,
    articleCheck: ev('Air_Control: no article (missing); Air_strafe: no article (missing)'),
    publishedTech: null, publishedValue: null,
    divergence: 'No article: the wiki publishes no air-control figure. This repo\u2019s 0.9 control is its own tuning (repo side).',
    unpublished: 'control ratio, acceleration, wish cap',
  },
};

export const RIVALS_MOVEMENT_PAGE = 'https://robloxrivals.fandom.com/wiki/Mechanics';
export const RIVALS_TECHS_PAGE = TECH;
export const RIVALS_MOVEMENT_COUNT = 13;

// Discovery pass on 2026-12-10: 18 API search terms and 18 prefix lookups
// (slide, sliding, slide jump, slide jumping, fast slide, jump, double jump,
// triple jump, bunny hop, bhop, dash, air dash, momentum, air control, crouch,
// sprint, movement, strafe). Every candidate below was then read by its exact
// title with redirects followed. Techs is the only article whose subject is
// movement; the rest are items or weapons that mention a movement term.
export interface MovementDiscovery {
  queries: string[];
  candidates: { title: string; url: string; result: string }[];
  /** The article that covers this entry, or null when none does. */
  article: string | null;
  articleUrl: string | null;
  /** What the pages state numerically about this entry. */
  publishedValues: string;
}

export const RIVALS_MOVEMENT_DISCOVERY: Record<string, MovementDiscovery> = {
  sprint: {
    queries: ['sprint', 'movement', 'strafe'],
    candidates: [
      { title: 'Techs', url: TECH, result: 'article: mentions Sprint once as a setup step, no value' },
      { title: 'Fun Facts', url: 'https://robloxrivals.fandom.com/wiki/Fun_Facts', result: 'article: does not cover sprint' },
    ], article: null, articleUrl: null, publishedValues: 'none: the pages give no sprint speed',
  },
  walk: {
    queries: ['movement', 'sprint'],
    candidates: [{ title: 'Techs', url: TECH, result: 'article: no walk section or value' }],
    article: null, articleUrl: null, publishedValues: 'none',
  },
  crouch: {
    queries: ['crouch', 'slide'],
    candidates: [
      { title: 'Techs', url: TECH, result: 'article: says a crouch input makes a slide leap faster, no value' },
      { title: 'Emotes', url: 'https://robloxrivals.fandom.com/wiki/Emotes', result: 'article: unrelated' },
    ], article: null, articleUrl: null, publishedValues: 'none: no crouch height or speed',
  },
  jump: {
    queries: ['jump', 'double jump', 'triple jump'],
    candidates: [
      { title: 'Techs', url: TECH, result: 'article: describes jump techs, no speed or height' },
      { title: 'Jump Pad', url: 'https://robloxrivals.fandom.com/wiki/Jump_Pad', result: 'article: item, 3 ammo, 90 s lifetime, 0.50 s cooldown; no player jump value' },
      { title: 'Jump Shard', url: 'https://robloxrivals.fandom.com/wiki/Jump_Shard', result: 'article: collectable, 9 unlock the Jump Pad; no jump value' },
    ], article: null, articleUrl: null, publishedValues: 'none for the player jump; Jump Pad 0.50 s cooldown and 90 s lifetime are item fields',
  },
  doubleJump: {
    queries: ['double jump', 'triple jump', 'jump', 'movement'],
    candidates: [
      { title: 'Techs', url: TECH, result: 'article: names Double, Triple and Quadruple Jump sections, no numbers' },
      { title: 'Fists', url: 'https://robloxrivals.fandom.com/wiki/Fists', result: 'article: double_jumps=1, move_speed=+5%' },
      { title: 'Bow', url: 'https://robloxrivals.fandom.com/wiki/Bow', result: 'article: double_jumps=1, move_speed=+5%' },
      { title: 'Daggers', url: 'https://robloxrivals.fandom.com/wiki/Daggers', result: 'article: double_jumps=1, move_speed=+10% (trivia says +15% to +5%; conflict)' },
    ],
    article: 'Techs', articleUrl: TECH,
    publishedValues: 'Fists and Bow: 1 double jump each, +5% move; Daggers: 1 double jump, +10% infobox (its trivia says +5%)',
  },
  slide: {
    queries: ['slide', 'sliding', 'fast slide'],
    candidates: [
      { title: 'Techs', url: TECH, result: 'article: Fast Slide section, no speed or duration' },
      { title: 'Playground', url: 'https://robloxrivals.fandom.com/wiki/Playground', result: 'article: map, mentions slide routes only' },
      { title: 'Knife', url: 'https://robloxrivals.fandom.com/wiki/Knife', result: 'article: weapon, mentions slide routes only' },
    ], article: 'Techs', articleUrl: TECH, publishedValues: 'none: no slide speed, duration or cooldown',
  },
  slideJump: {
    queries: ['slide jump', 'slide jumping', 'fast slide'],
    candidates: [
      { title: 'Techs', url: TECH, result: 'article: Slide Jumping section with the 2/3 timing rule, no speed' },
      { title: 'Maps', url: 'https://robloxrivals.fandom.com/wiki/Maps', result: 'article: map index, mentions slide jumps only' },
    ], article: 'Techs', articleUrl: TECH, publishedValues: 'none; the 2/3-of-the-slide timing is the only published rule',
  },
  airDash: {
    queries: ['dash', 'air dash', 'momentum'],
    candidates: [
      { title: 'Techs', url: TECH, result: 'article: dash appears only in weapon descriptions' },
      { title: 'Daggers', url: 'https://robloxrivals.fandom.com/wiki/Daggers', result: 'article: no air dash' },
      { title: 'Katana', url: 'https://robloxrivals.fandom.com/wiki/Katana', result: 'article: no air dash' },
      { title: 'Flamethrower', url: 'https://robloxrivals.fandom.com/wiki/Flamethrower', result: 'article: no air dash; move_speed=-5%' },
    ], article: null, articleUrl: null, publishedValues: 'none: no air-dash field on any page',
  },
  bhop: {
    queries: ['bunny hop', 'bhop', 'movement'],
    candidates: [
      { title: 'Techs', url: TECH, result: 'article: no bunny-hop section' },
      { title: 'Fun Facts', url: 'https://robloxrivals.fandom.com/wiki/Fun_Facts', result: 'article: no bunny-hop rule' },
      { title: 'Gamemodes', url: 'https://robloxrivals.fandom.com/wiki/Gamemodes', result: 'article: has a Bunny Sniping mode, unrelated' },
    ], article: null, articleUrl: null, publishedValues: 'none',
  },
  coyoteTime: {
    queries: ['movement', 'jump'],
    candidates: [{ title: 'Techs', url: TECH, result: 'article: no coyote-time section' }],
    article: null, articleUrl: null, publishedValues: 'none',
  },
  jumpBuffer: {
    queries: ['jump', 'movement'],
    candidates: [{ title: 'Techs', url: TECH, result: 'article: no input-buffer section' }],
    article: null, articleUrl: null, publishedValues: 'none',
  },
  jumpCut: {
    queries: ['jump', 'movement'],
    candidates: [{ title: 'Techs', url: TECH, result: 'article: no variable-jump section' }],
    article: null, articleUrl: null, publishedValues: 'none',
  },
  airControl: {
    queries: ['air control', 'strafe', 'momentum'],
    candidates: [
      { title: 'Techs', url: TECH, result: 'article: no air-control section' },
      { title: 'Fun Facts', url: 'https://robloxrivals.fandom.com/wiki/Fun_Facts', result: 'article: no air-control rule' },
      { title: 'Distortion', url: 'https://robloxrivals.fandom.com/wiki/Distortion', result: 'article: weapon, move_speed=Normal, no air control' },
    ], article: null, articleUrl: null, publishedValues: 'none',
  },
};

/** Movement-subject articles found by the discovery pass (Techs only). */
export const RIVALS_MOVEMENT_ARTICLES = 1;
export const RIVALS_MOVEMENT_QUERIES_RUN = 36;
