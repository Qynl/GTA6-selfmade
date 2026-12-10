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
  divergence: string;
}

export const RIVALS_ITEMS: Record<string, RivalsItemRow> = {
  "grenade": {
    id: "grenade", name: "Grenade",
    page: "https://robloxrivals.fandom.com/wiki/Grenade", ownArticle: true,
    articleCheck: "article: Grenade (5260 bytes of wikitext)",
    queries: ["exact title read: Grenade"],
    publishedCost: "Free (0 {{Key", publishedKeys: 0, shippedKeys: 0, currency: "keys",
    divergence: "Cost matches: the page says Free (0 {{Key, the shipped item costs 0 keys. Other fields (cooldown, ammo, effect) are this repo's tuning.",
  },
  "freezeRay": {
    id: "freezeRay", name: "Freeze Ray",
    page: "https://robloxrivals.fandom.com/wiki/Freeze_Ray", ownArticle: true,
    articleCheck: "article: Freeze Ray (5834 bytes of wikitext)",
    queries: ["exact title read: Freeze Ray"],
    publishedCost: "45 {{Key", publishedKeys: 45, shippedKeys: 30, currency: "keys",
    divergence: "Cost differs or uses another currency: the page says 45 {{Key, this repo's item costs 30 keys. The difference is on the repo side; other fields are this repo's tuning.",
  },
  "flashbang": {
    id: "flashbang", name: "Flashbang",
    page: "https://robloxrivals.fandom.com/wiki/Flashbang", ownArticle: true,
    articleCheck: "article: Flashbang (6281 bytes of wikitext)",
    queries: ["exact title read: Flashbang"],
    publishedCost: "15 {{Key", publishedKeys: 15, shippedKeys: 20, currency: "keys",
    divergence: "Cost differs or uses another currency: the page says 15 {{Key, this repo's item costs 20 keys. The difference is on the repo side; other fields are this repo's tuning.",
  },
  "molotov": {
    id: "molotov", name: "Molotov",
    page: "https://robloxrivals.fandom.com/wiki/Molotov", ownArticle: true,
    articleCheck: "article: Molotov (5215 bytes of wikitext)",
    queries: ["exact title read: Molotov"],
    publishedCost: "25 {{Key", publishedKeys: 25, shippedKeys: 30, currency: "keys",
    divergence: "Cost differs or uses another currency: the page says 25 {{Key, this repo's item costs 30 keys. The difference is on the repo side; other fields are this repo's tuning.",
  },
  "smoke": {
    id: "smoke", name: "Smoke Grenade",
    page: "https://robloxrivals.fandom.com/wiki/Smoke_Grenade", ownArticle: true,
    articleCheck: "article: Smoke Grenade (6475 bytes of wikitext)",
    queries: ["exact title read: Smoke Grenade"],
    publishedCost: "10 {{Key", publishedKeys: 10, shippedKeys: 20, currency: "keys",
    divergence: "Cost differs or uses another currency: the page says 10 {{Key, this repo's item costs 20 keys. The difference is on the repo side; other fields are this repo's tuning.",
  },
  "medkit": {
    id: "medkit", name: "Medkit",
    page: "https://robloxrivals.fandom.com/wiki/Medkit", ownArticle: true,
    articleCheck: "article: Medkit (5625 bytes of wikitext)",
    queries: ["exact title read: Medkit"],
    publishedCost: "300 {{Key", publishedKeys: 300, shippedKeys: 25, currency: "keys",
    divergence: "Cost differs or uses another currency: the page says 300 {{Key, this repo's item costs 25 keys. The difference is on the repo side; other fields are this repo's tuning.",
  },
  "jumpPad": {
    id: "jumpPad", name: "Jump Pad",
    page: "https://robloxrivals.fandom.com/wiki/Jump_Pad", ownArticle: true,
    articleCheck: "article: Jump Pad (3712 bytes of wikitext)",
    queries: ["exact title read: Jump Pad"],
    publishedCost: "9 {{Jump_Shards", publishedKeys: 9, shippedKeys: 30, currency: "jump shards",
    divergence: "Cost differs or uses another currency: the page says 9 {{Jump_Shards, this repo's item costs 30 keys. The difference is on the repo side; other fields are this repo's tuning.",
  },
  "grappler": {
    id: "grappler", name: "Grappler",
    page: "https://robloxrivals.fandom.com/wiki/Grappler", ownArticle: true,
    articleCheck: "article: Grappler (4226 bytes of wikitext)",
    queries: ["exact title read: Grappler"],
    publishedCost: "575{{Key", publishedKeys: 575, shippedKeys: 45, currency: "keys",
    divergence: "Cost differs or uses another currency: the page says 575{{Key, this repo's item costs 45 keys. The difference is on the repo side; other fields are this repo's tuning.",
  },
  "warpstone": {
    id: "warpstone", name: "Warpstone",
    page: "https://robloxrivals.fandom.com/wiki/Warpstone", ownArticle: true,
    articleCheck: "article: Warpstone (4482 bytes of wikitext)",
    queries: ["exact title read: Warpstone"],
    publishedCost: "400 {{Key", publishedKeys: 400, shippedKeys: 55, currency: "keys",
    divergence: "Cost differs or uses another currency: the page says 400 {{Key, this repo's item costs 55 keys. The difference is on the repo side; other fields are this repo's tuning.",
  },
  "satchel": {
    id: "satchel", name: "Satchel",
    page: "https://robloxrivals.fandom.com/wiki/Satchel", ownArticle: true,
    articleCheck: "article: Satchel (5303 bytes of wikitext)",
    queries: ["exact title read: Satchel"],
    publishedCost: "35 {{Key", publishedKeys: 35, shippedKeys: 45, currency: "keys",
    divergence: "Cost differs or uses another currency: the page says 35 {{Key, this repo's item costs 45 keys. The difference is on the repo side; other fields are this repo's tuning.",
  },
  "tripmine": {
    id: "tripmine", name: "Subspace Tripmine",
    page: "https://robloxrivals.fandom.com/wiki/Subspace_Tripmine", ownArticle: true,
    articleCheck: "article: Subspace Tripmine (5827 bytes of wikitext)",
    queries: ["exact title read: Subspace Tripmine"],
    publishedCost: "250 {{Key", publishedKeys: 250, shippedKeys: 60, currency: "keys",
    divergence: "Cost differs or uses another currency: the page says 250 {{Key, this repo's item costs 60 keys. The difference is on the repo side; other fields are this repo's tuning.",
  },
  "warHorn": {
    id: "warHorn", name: "War Horn",
    page: "https://robloxrivals.fandom.com/wiki/War_Horn", ownArticle: true,
    articleCheck: "article: War Horn (4236 bytes of wikitext)",
    queries: ["exact title read: War Horn"],
    publishedCost: "30 {{Key", publishedKeys: 30, shippedKeys: 55, currency: "keys",
    divergence: "Cost differs or uses another currency: the page says 30 {{Key, this repo's item costs 55 keys. The difference is on the repo side; other fields are this repo's tuning.",
  },
};

export const RIVALS_ITEM_COUNT = 12;
