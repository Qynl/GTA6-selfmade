// RIVALS items/gear facts, read per item on 2026-12-10 through the wiki API.
// Every shipped utility item has its own wiki article; each was read by its
// exact title with redirects followed. Discovery used the API search and
// allpages prefix endpoints for each item name. Published costs are compared
// with the shipped key price; the rest of each item is this repo's tuning.
export interface RivalsItemRow {
  id: string;
  name: string;
  page: string;
  ownArticle: boolean;
  articleCheck: string;
  queries: string[];
  publishedCost: string;
  publishedKeys: number | null;
  shippedKeys: number;
  currency: string;
  publishedDamage: number | null;
  publishedJumpShards: number | null;
  publishedPadLifetime: number | null;
  publishedJumpPadAmmo: number | null;
  publishedFireRadiusStuds: number | null;
  publishedFireTime: number | null;
  publishedFireDps: number | null;
  publishedFlashTime: number | null;
  publishedFlashFuse: number | null;
  publishedFlashRadiusStuds: number | null;
  publishedWarpHitboxStuds: number | null;
  publishedWarpDelay: number | null;
  publishedTripRadiusStuds: number | null;
  publishedTripLife: number | null;
  publishedSmokeRadiusStuds: number | null;
  publishedSmokeTime: number | null;
  publishedFreezeTime: number | null;
  publishedSlowTime: number | null;
  publishedHealLong: number | null;
  publishedHealTime: number | null;
  publishedGrappleRangeStuds: number | null;
  publishedGrappleStun: number | null;
  publishedGrappleMissCooldown: number | null;
  publishedGrapplePullStuds: number | null;
  publishedGrappleEnemyPullStuds: number | null;
  publishedEquipTime: number | null;
  publishedMoveMult: number | null;
  publishedDoubleJump: boolean | null;
  publishedSatchelRadiusStuds: number | null;
  publishedSatchelCritDamage: number | null;
  publishedSatchelLife: number | null;
  publishedSatchelKnockback: number | null;
  publishedSpeedBoostPercent: number | null;
  publishedSpeedBoostTime: number | null;
  publishedCooldown: number | null;
  publishedAmmo: number | null;
  fieldNote: string;
  divergence: string;
}

export const RIVALS_ITEMS: Record<string, RivalsItemRow> = {
  "grenade": {
    id: "grenade", name: "Grenade",
    page: "https://robloxrivals.fandom.com/wiki/Grenade", ownArticle: true,
    articleCheck: "article: Grenade (5260 bytes of wikitext)",
    queries: ["exact title read: Grenade"],
    publishedCost: "Free (0 {{Key", publishedKeys: 0, shippedKeys: 0, currency: "keys",
    publishedDamage: 75,
    publishedJumpShards: null, publishedPadLifetime: null, publishedJumpPadAmmo: null,
    publishedFireRadiusStuds: null, publishedFireTime: null, publishedFireDps: null,
    publishedFlashTime: null, publishedFlashFuse: null, publishedFlashRadiusStuds: null,
    publishedWarpHitboxStuds: null, publishedWarpDelay: null,
    publishedTripRadiusStuds: null, publishedTripLife: null,
    publishedSmokeRadiusStuds: null, publishedSmokeTime: null,
    publishedFreezeTime: null, publishedSlowTime: null,
    publishedHealLong: null, publishedHealTime: null,
    publishedGrappleRangeStuds: null, publishedGrappleStun: null, publishedGrappleMissCooldown: null,
    publishedGrapplePullStuds: null, publishedGrappleEnemyPullStuds: null, publishedEquipTime: null,
    publishedMoveMult: null, publishedDoubleJump: null,
    publishedSatchelRadiusStuds: null, publishedSatchelCritDamage: null, publishedSatchelLife: null, publishedSatchelKnockback: null,
    publishedSpeedBoostPercent: null, publishedSpeedBoostTime: null,
    publishedCooldown: null, publishedAmmo: null, fieldNote: "explosion 75, equip 0.50 s",
    divergence: "Cost matches the page's infobox: Free (0 {{Key (no other price is documented). Other fields (cooldown, ammo, effect) are this repo's tuning.",
  },
  "freezeRay": {
    id: "freezeRay", name: "Freeze Ray",
    page: "https://robloxrivals.fandom.com/wiki/Freeze_Ray", ownArticle: true,
    articleCheck: "article: Freeze Ray (5834 bytes of wikitext)",
    queries: ["exact title read: Freeze Ray"],
    publishedCost: "45 {{Key", publishedKeys: 45, shippedKeys: 45, currency: "keys",
    publishedDamage: 0,
    publishedJumpShards: null, publishedPadLifetime: null, publishedJumpPadAmmo: null,
    publishedFireRadiusStuds: null, publishedFireTime: null, publishedFireDps: null,
    publishedFlashTime: null, publishedFlashFuse: null, publishedFlashRadiusStuds: null,
    publishedWarpHitboxStuds: null, publishedWarpDelay: null,
    publishedTripRadiusStuds: null, publishedTripLife: null,
    publishedSmokeRadiusStuds: null, publishedSmokeTime: null,
    publishedFreezeTime: 4, publishedSlowTime: 2.5,
    publishedHealLong: null, publishedHealTime: null,
    publishedGrappleRangeStuds: null, publishedGrappleStun: null, publishedGrappleMissCooldown: null,
    publishedGrapplePullStuds: null, publishedGrappleEnemyPullStuds: null, publishedEquipTime: null,
    publishedMoveMult: null, publishedDoubleJump: null,
    publishedSatchelRadiusStuds: null, publishedSatchelCritDamage: null, publishedSatchelLife: null, publishedSatchelKnockback: null,
    publishedSpeedBoostPercent: null, publishedSpeedBoostTime: null,
    publishedCooldown: 0.5, publishedAmmo: 1, fieldNote: "Conflict: freeze duration 3 s in the older text, 4 s in the newer update list (newer 4 s used); slow duration 1 s older, 2.5 s newer (used). Cooldown 0.5 s, ammo 1.",
    divergence: "Cost matches the page's infobox: 45 {{Key (no other price is documented). Other fields (cooldown, ammo, effect) are this repo's tuning.",
  },
  "flashbang": {
    id: "flashbang", name: "Flashbang",
    page: "https://robloxrivals.fandom.com/wiki/Flashbang", ownArticle: true,
    articleCheck: "article: Flashbang (6281 bytes of wikitext)",
    queries: ["exact title read: Flashbang"],
    publishedCost: "15 {{Key", publishedKeys: 15, shippedKeys: 15, currency: "keys",
    publishedDamage: null,
    publishedJumpShards: null, publishedPadLifetime: null, publishedJumpPadAmmo: null,
    publishedFireRadiusStuds: null, publishedFireTime: null, publishedFireDps: null,
    publishedFlashTime: 3, publishedFlashFuse: 1.5, publishedFlashRadiusStuds: null,
    publishedWarpHitboxStuds: null, publishedWarpDelay: null,
    publishedTripRadiusStuds: null, publishedTripLife: null,
    publishedSmokeRadiusStuds: null, publishedSmokeTime: null,
    publishedFreezeTime: null, publishedSlowTime: null,
    publishedHealLong: null, publishedHealTime: null,
    publishedGrappleRangeStuds: null, publishedGrappleStun: null, publishedGrappleMissCooldown: null,
    publishedGrapplePullStuds: null, publishedGrappleEnemyPullStuds: null, publishedEquipTime: null,
    publishedMoveMult: null, publishedDoubleJump: null,
    publishedSatchelRadiusStuds: null, publishedSatchelCritDamage: null, publishedSatchelLife: null, publishedSatchelKnockback: null,
    publishedSpeedBoostPercent: null, publishedSpeedBoostTime: null,
    publishedCooldown: 0.5, publishedAmmo: 2, fieldNote: "Blind duration newest 3 s (the older text says 4 s); detonation delay 1.50 s from the update list; cooldown 0.50 s, ammo 2. No radius is published.",
    divergence: "Cost matches the page's infobox: 15 {{Key (no other price is documented). Other fields (cooldown, ammo, effect) are this repo's tuning.",
  },
  "molotov": {
    id: "molotov", name: "Molotov",
    page: "https://robloxrivals.fandom.com/wiki/Molotov", ownArticle: true,
    articleCheck: "article: Molotov (5215 bytes of wikitext)",
    queries: ["exact title read: Molotov"],
    publishedCost: "25 {{Key", publishedKeys: 25, shippedKeys: 25, currency: "keys",
    publishedDamage: 45,
    publishedJumpShards: null, publishedPadLifetime: null, publishedJumpPadAmmo: null,
    publishedFireRadiusStuds: 16, publishedFireTime: 7, publishedFireDps: 25,
    publishedFlashTime: null, publishedFlashFuse: null, publishedFlashRadiusStuds: null,
    publishedWarpHitboxStuds: null, publishedWarpDelay: null,
    publishedTripRadiusStuds: null, publishedTripLife: null,
    publishedSmokeRadiusStuds: null, publishedSmokeTime: null,
    publishedFreezeTime: null, publishedSlowTime: null,
    publishedHealLong: null, publishedHealTime: null,
    publishedGrappleRangeStuds: null, publishedGrappleStun: null, publishedGrappleMissCooldown: null,
    publishedGrapplePullStuds: null, publishedGrappleEnemyPullStuds: null, publishedEquipTime: null,
    publishedMoveMult: null, publishedDoubleJump: null,
    publishedSatchelRadiusStuds: null, publishedSatchelCritDamage: null, publishedSatchelLife: null, publishedSatchelKnockback: null,
    publishedSpeedBoostPercent: null, publishedSpeedBoostTime: null,
    publishedCooldown: null, publishedAmmo: null, fieldNote: "fire 7 s, 25 damage per second",
    divergence: "Cost matches the page's infobox: 25 {{Key (no other price is documented). Other fields (cooldown, ammo, effect) are this repo's tuning.",
  },
  "smoke": {
    id: "smoke", name: "Smoke Grenade",
    page: "https://robloxrivals.fandom.com/wiki/Smoke_Grenade", ownArticle: true,
    articleCheck: "article: Smoke Grenade (6475 bytes of wikitext)",
    queries: ["exact title read: Smoke Grenade"],
    publishedCost: "10 {{Key", publishedKeys: 10, shippedKeys: 10, currency: "keys",
    publishedDamage: null,
    publishedJumpShards: null, publishedPadLifetime: null, publishedJumpPadAmmo: null,
    publishedFireRadiusStuds: null, publishedFireTime: null, publishedFireDps: null,
    publishedFlashTime: null, publishedFlashFuse: null, publishedFlashRadiusStuds: null,
    publishedWarpHitboxStuds: null, publishedWarpDelay: null,
    publishedTripRadiusStuds: null, publishedTripLife: null,
    publishedSmokeRadiusStuds: 24, publishedSmokeTime: 15,
    publishedFreezeTime: null, publishedSlowTime: null,
    publishedHealLong: null, publishedHealTime: null,
    publishedGrappleRangeStuds: null, publishedGrappleStun: null, publishedGrappleMissCooldown: null,
    publishedGrapplePullStuds: null, publishedGrappleEnemyPullStuds: null, publishedEquipTime: null,
    publishedMoveMult: null, publishedDoubleJump: null,
    publishedSatchelRadiusStuds: null, publishedSatchelCritDamage: null, publishedSatchelLife: null, publishedSatchelKnockback: null,
    publishedSpeedBoostPercent: null, publishedSpeedBoostTime: null,
    publishedCooldown: 0.5, publishedAmmo: 3, fieldNote: "Conflict: cloud lifetime 30 s in the oldest text, 10 s after the cut, newest 15 s (newer 15 s used); newest max charges 3; radius 24 studs. Cooldown 0.50 s.",
    divergence: "Cost matches the page's infobox: 10 {{Key (no other price is documented). Other fields (cooldown, ammo, effect) are this repo's tuning.",
  },
  "medkit": {
    id: "medkit", name: "Medkit",
    page: "https://robloxrivals.fandom.com/wiki/Medkit", ownArticle: true,
    articleCheck: "article: Medkit (5625 bytes of wikitext)",
    queries: ["exact title read: Medkit"],
    publishedCost: "300 {{Key", publishedKeys: 300, shippedKeys: 300, currency: "keys",
    publishedDamage: null,
    publishedJumpShards: null, publishedPadLifetime: null, publishedJumpPadAmmo: null,
    publishedFireRadiusStuds: null, publishedFireTime: null, publishedFireDps: null,
    publishedFlashTime: null, publishedFlashFuse: null, publishedFlashRadiusStuds: null,
    publishedWarpHitboxStuds: null, publishedWarpDelay: null,
    publishedTripRadiusStuds: null, publishedTripLife: null,
    publishedSmokeRadiusStuds: null, publishedSmokeTime: null,
    publishedFreezeTime: null, publishedSlowTime: null,
    publishedHealLong: 70, publishedHealTime: 5.25,
    publishedGrappleRangeStuds: null, publishedGrappleStun: null, publishedGrappleMissCooldown: null,
    publishedGrapplePullStuds: null, publishedGrappleEnemyPullStuds: null, publishedEquipTime: null,
    publishedMoveMult: null, publishedDoubleJump: null,
    publishedSatchelRadiusStuds: null, publishedSatchelCritDamage: null, publishedSatchelLife: null, publishedSatchelKnockback: null,
    publishedSpeedBoostPercent: null, publishedSpeedBoostTime: null,
    publishedCooldown: 90, publishedAmmo: 1, fieldNote: "Conflict: the infobox long_heal_time says 6.00 s, while the trivia says the real long heal is 5.25 s; the newer 5.25 s is used. Quick heal newest 25, long heal 70.",
    divergence: "Cost matches the page's infobox: 300 {{Key (no other price is documented). Other fields (cooldown, ammo, effect) are this repo's tuning.",
  },
  "jumpPad": {
    id: "jumpPad", name: "Jump Pad",
    page: "https://robloxrivals.fandom.com/wiki/Jump_Pad", ownArticle: true,
    articleCheck: "article: Jump Pad (3712 bytes of wikitext)",
    queries: ["exact title read: Jump Pad"],
    publishedCost: "9 {{Jump_Shards", publishedKeys: 9, shippedKeys: 30, currency: "jump shards",
    publishedDamage: null,
    publishedJumpShards: 9, publishedPadLifetime: 90, publishedJumpPadAmmo: 3,
    publishedFireRadiusStuds: null, publishedFireTime: null, publishedFireDps: null,
    publishedFlashTime: null, publishedFlashFuse: null, publishedFlashRadiusStuds: null,
    publishedWarpHitboxStuds: null, publishedWarpDelay: null,
    publishedTripRadiusStuds: null, publishedTripLife: null,
    publishedSmokeRadiusStuds: null, publishedSmokeTime: null,
    publishedFreezeTime: null, publishedSlowTime: null,
    publishedHealLong: null, publishedHealTime: null,
    publishedGrappleRangeStuds: null, publishedGrappleStun: null, publishedGrappleMissCooldown: null,
    publishedGrapplePullStuds: null, publishedGrappleEnemyPullStuds: null, publishedEquipTime: null,
    publishedMoveMult: null, publishedDoubleJump: null,
    publishedSatchelRadiusStuds: null, publishedSatchelCritDamage: null, publishedSatchelLife: null, publishedSatchelKnockback: null,
    publishedSpeedBoostPercent: null, publishedSpeedBoostTime: null,
    publishedCooldown: 0.5, publishedAmmo: 3, fieldNote: "Cost is 9 Jump Shards, a different currency from keys, so the 30-key price is deliberately not equal to 9. Lifetime 90 s and ammo 3 from the infobox; Update 13 raised max ammo 1 -> 2, so infobox 3 and update 2 disagree (infobox used).",
    divergence: "Currency mismatch: the page's infobox prices it at 9 {{Jump_Shards, not keys; this repo charges 30 keys. Documented as a currency mismatch, not forced to equal. Other fields are this repo's tuning.",
  },
  "grappler": {
    id: "grappler", name: "Grappler",
    page: "https://robloxrivals.fandom.com/wiki/Grappler", ownArticle: true,
    articleCheck: "article: Grappler (4236 bytes of wikitext)",
    queries: ["exact title read: Grappler"],
    publishedCost: "575{{Key", publishedKeys: 575, shippedKeys: 575, currency: "keys",
    publishedDamage: null,
    publishedJumpShards: null, publishedPadLifetime: null, publishedJumpPadAmmo: null,
    publishedFireRadiusStuds: null, publishedFireTime: null, publishedFireDps: null,
    publishedFlashTime: null, publishedFlashFuse: null, publishedFlashRadiusStuds: null,
    publishedWarpHitboxStuds: null, publishedWarpDelay: null,
    publishedTripRadiusStuds: null, publishedTripLife: null,
    publishedSmokeRadiusStuds: null, publishedSmokeTime: null,
    publishedFreezeTime: null, publishedSlowTime: null,
    publishedHealLong: null, publishedHealTime: null,
    publishedGrappleRangeStuds: 100, publishedGrappleStun: 0.8, publishedGrappleMissCooldown: 1,
    publishedGrapplePullStuds: 100, publishedGrappleEnemyPullStuds: 100, publishedEquipTime: 0.5,
    publishedMoveMult: 0.9, publishedDoubleJump: true,
    publishedSatchelRadiusStuds: null, publishedSatchelCritDamage: null, publishedSatchelLife: null, publishedSatchelKnockback: null,
    publishedSpeedBoostPercent: null, publishedSpeedBoostTime: null,
    publishedCooldown: 8, publishedAmmo: null, fieldNote: "Hook range 100 studs, hook speed 128 studs/s, pull speed 100 studs/s, enemy pull speed 100 studs/s; stun about 0.8 s; miss cooldown 1 s; equip 0.50 s; move speed -10%; double jumps 1; cooldown 8 s. A miss spends no charge (repo tuning).",
    divergence: "Cost matches the page's infobox: 575{{Key (no other price is documented). Hook range, hook speed, pull speeds, stun, miss cooldown, equip time, move speed and double jump are adopted; Update 25's hooked enemy turns to face the hooker. The enemy pull is modelled for bots; the online opponent has no pull API, so that path is not wired yet.",
  },
  "warpstone": {
    id: "warpstone", name: "Warpstone",
    page: "https://robloxrivals.fandom.com/wiki/Warpstone", ownArticle: true,
    articleCheck: "article: Warpstone (4482 bytes of wikitext)",
    queries: ["exact title read: Warpstone"],
    publishedCost: "400 {{Key", publishedKeys: 400, shippedKeys: 400, currency: "keys",
    publishedDamage: null,
    publishedJumpShards: null, publishedPadLifetime: null, publishedJumpPadAmmo: null,
    publishedFireRadiusStuds: null, publishedFireTime: null, publishedFireDps: null,
    publishedFlashTime: null, publishedFlashFuse: null, publishedFlashRadiusStuds: null,
    publishedWarpHitboxStuds: 0.25, publishedWarpDelay: 30,
    publishedTripRadiusStuds: null, publishedTripLife: null,
    publishedSmokeRadiusStuds: null, publishedSmokeTime: null,
    publishedFreezeTime: null, publishedSlowTime: null,
    publishedHealLong: null, publishedHealTime: null,
    publishedGrappleRangeStuds: null, publishedGrappleStun: null, publishedGrappleMissCooldown: null,
    publishedGrapplePullStuds: null, publishedGrappleEnemyPullStuds: null, publishedEquipTime: null,
    publishedMoveMult: null, publishedDoubleJump: null,
    publishedSatchelRadiusStuds: null, publishedSatchelCritDamage: null, publishedSatchelLife: null, publishedSatchelKnockback: null,
    publishedSpeedBoostPercent: null, publishedSpeedBoostTime: null,
    publishedCooldown: 30, publishedAmmo: null, fieldNote: "Conflict: stone hitbox 4 studs in the older text, 0.25 studs in the newer update list (newer used); cooldown 30 s.",
    divergence: "Cost matches the page's infobox: 400 {{Key (no other price is documented). Other fields (cooldown, ammo, effect) are this repo's tuning.",
  },
  "satchel": {
    id: "satchel", name: "Satchel",
    page: "https://robloxrivals.fandom.com/wiki/Satchel", ownArticle: true,
    articleCheck: "article: Satchel (5327 bytes of wikitext)",
    queries: ["exact title read: Satchel"],
    publishedCost: "35 {{Key", publishedKeys: 35, shippedKeys: 35, currency: "keys",
    publishedDamage: 25,
    publishedJumpShards: null, publishedPadLifetime: null, publishedJumpPadAmmo: null,
    publishedFireRadiusStuds: null, publishedFireTime: null, publishedFireDps: null,
    publishedFlashTime: null, publishedFlashFuse: null, publishedFlashRadiusStuds: null,
    publishedWarpHitboxStuds: null, publishedWarpDelay: null,
    publishedTripRadiusStuds: null, publishedTripLife: null,
    publishedSmokeRadiusStuds: null, publishedSmokeTime: null,
    publishedFreezeTime: null, publishedSlowTime: null,
    publishedHealLong: null, publishedHealTime: null,
    publishedGrappleRangeStuds: null, publishedGrappleStun: null, publishedGrappleMissCooldown: null,
    publishedGrapplePullStuds: null, publishedGrappleEnemyPullStuds: null, publishedEquipTime: 0,
    publishedMoveMult: 1, publishedDoubleJump: false,
    publishedSatchelRadiusStuds: 12, publishedSatchelCritDamage: 50, publishedSatchelLife: 90, publishedSatchelKnockback: 1.5,
    publishedSpeedBoostPercent: null, publishedSpeedBoostTime: null,
    publishedCooldown: 0.5, publishedAmmo: 3, fieldNote: "Explosion 25, critical damage 50 on a surface-bound charge, radius 12 studs, ammo 3, cooldown 0.50 s, equip 0.00 s, move speed Normal, thrown lifetime 90 s (1 min 30 s). Update 10: launch damage 50 -> 20, no sticking to unshielded teammates, wall charges crit, knockback 125% -> 150%. Update 11: damage 20 -> 25, crit 40 -> 50. Manual detonation is bound to right-click; a bullet or another blast also triggers a charge (repo key choice).",
    divergence: "Cost matches the page's infobox: 35 {{Key (no other price is documented). Explosion damage and radius, critical damage, ammo, cooldown, equip time, move speed, lifetime and knockback are adopted; the 150% knockback scales the thrower's own launch because this repo applies no shove to targets. The page publishes no fuse: a satchel arms on the surface it sticks to and waits for manual detonation, a bullet, another blast, or its 90 s lifetime. Riot Shield sticking is not modelled because bots carry no shield.",
  },
  "tripmine": {
    id: "tripmine", name: "Subspace Tripmine",
    page: "https://robloxrivals.fandom.com/wiki/Subspace_Tripmine", ownArticle: true,
    articleCheck: "article: Subspace Tripmine (5827 bytes of wikitext)",
    queries: ["exact title read: Subspace Tripmine"],
    publishedCost: "250 {{Key", publishedKeys: 250, shippedKeys: 250, currency: "keys",
    publishedDamage: 150,
    publishedJumpShards: null, publishedPadLifetime: null, publishedJumpPadAmmo: null,
    publishedFireRadiusStuds: null, publishedFireTime: null, publishedFireDps: null,
    publishedFlashTime: null, publishedFlashFuse: null, publishedFlashRadiusStuds: null,
    publishedWarpHitboxStuds: null, publishedWarpDelay: null,
    publishedTripRadiusStuds: 12, publishedTripLife: 60,
    publishedSmokeRadiusStuds: null, publishedSmokeTime: null,
    publishedFreezeTime: null, publishedSlowTime: null,
    publishedHealLong: null, publishedHealTime: null,
    publishedGrappleRangeStuds: null, publishedGrappleStun: null, publishedGrappleMissCooldown: null,
    publishedGrapplePullStuds: null, publishedGrappleEnemyPullStuds: null, publishedEquipTime: null,
    publishedMoveMult: null, publishedDoubleJump: null,
    publishedSatchelRadiusStuds: null, publishedSatchelCritDamage: null, publishedSatchelLife: null, publishedSatchelKnockback: null,
    publishedSpeedBoostPercent: null, publishedSpeedBoostTime: null,
    publishedCooldown: 0.5, publishedAmmo: 2, fieldNote: "cooldown 0.50 s, ammo 2, explosion 150, lifetime 60 s",
    divergence: "Cost matches the page's infobox: 250 {{Key (no other price is documented). Other fields (cooldown, ammo, effect) are this repo's tuning.",
  },
  "warHorn": {
    id: "warHorn", name: "War Horn",
    page: "https://robloxrivals.fandom.com/wiki/War_Horn", ownArticle: true,
    articleCheck: "article: War Horn (4252 bytes of wikitext)",
    queries: ["exact title read: War Horn"],
    publishedCost: "30 {{Key", publishedKeys: 30, shippedKeys: 30, currency: "keys",
    publishedDamage: null,
    publishedJumpShards: null, publishedPadLifetime: null, publishedJumpPadAmmo: null,
    publishedFireRadiusStuds: null, publishedFireTime: null, publishedFireDps: null,
    publishedFlashTime: null, publishedFlashFuse: null, publishedFlashRadiusStuds: null,
    publishedWarpHitboxStuds: null, publishedWarpDelay: null,
    publishedTripRadiusStuds: null, publishedTripLife: null,
    publishedSmokeRadiusStuds: null, publishedSmokeTime: null,
    publishedFreezeTime: null, publishedSlowTime: null,
    publishedHealLong: null, publishedHealTime: null,
    publishedGrappleRangeStuds: null, publishedGrappleStun: null, publishedGrappleMissCooldown: null,
    publishedGrapplePullStuds: null, publishedGrappleEnemyPullStuds: null, publishedEquipTime: 0.4,
    publishedMoveMult: 1, publishedDoubleJump: false,
    publishedSatchelRadiusStuds: null, publishedSatchelCritDamage: null, publishedSatchelLife: null, publishedSatchelKnockback: null,
    publishedSpeedBoostPercent: 25, publishedSpeedBoostTime: 6,
    publishedCooldown: 45, publishedAmmo: null, fieldNote: "Speed boost +25% for 6.00 s, cooldown 45.00 s, equip 0.40 s, move speed Normal, cost 30 keys. Update 15: boost 35% -> 30%, duration 5 -> 6 s. Update 18: boost 30% -> 25%. No ammo or charge count is published; one charge per life is repo tuning. The Team Deathmatch / Free For All ban is a gamemode rule with no counterpart in this repo.",
    divergence: "Cost matches the page's infobox: 30 {{Key (no other price is documented). The +25% speed boost for 6 s, cooldown, equip time and Normal move speed are adopted. The page publishes no heal or gun refill, so the old repo heal/refill is removed. Team scope is the local player because the sim has no teammates; enemies are never boosted. The TDM/FFA ban is not modelled.",
  },
};

export const RIVALS_ITEM_COUNT = 12;
