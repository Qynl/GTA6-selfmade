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
