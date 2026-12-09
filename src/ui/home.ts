import type { GameSettings, WeaponId } from '../core/types';
import type { SaveData } from '../core/settings';
import {
  ALL_SKINS,
  DAILY_SHOP_SIZE,
  PASS_REWARDS,
  PASS_TIERS,
  SKINS,
  dailyReward,
  dailyShop,
  dayStamp,
  formatCompact,
  formatCountdown,
  msUntilReset,
  passProgress,
  passReward,
  passTier,
  rarityColor,
  skinById,
  XP_MATCH_WIN,
  type PassReward,
  type SkinDef,
  type SkinRarity,
} from '../core/progression';
import {
  CASE_BUNDLE_PRICE,
  SKIN_CASES,
  WEAPON_MASTERY,
  WRAP_BOX_KEYS,
  WRAP_BOXES,
  WRAP_SHOP_SIZE,
  WRAPS,
  dailyWrapShop,
  wrapPrice,
  caseById,
  caseOdds,
  contractFor,
  masteryLevel,
  masteryPoints,
  masteryProgress,
  wrapById,
  type CaseOpenCurrency,
  type CaseOpenResult,
  type WrapDef,
  type WrapOpenResult,
} from '../core/armory';
import { WEAPONS, WEAPON_IDS } from '../weapons/data';
import { skinTraits } from '../core/skinProfiles';
import { skinWeaponIcon, weaponIcon } from './icons';
import { SkinShowcase } from './showcase';

export type HomeTab = 'play' | 'locker' | 'store' | 'cases' | 'pass';
export type LockerView = 'skins' | 'wraps' | 'mastery';

export interface HomeCallbacks {
  onPlay: () => void;
  onDuel: () => void;
  onOnline: () => void;
  onTheatre: () => void;
  onSettings: () => void;
  onLoadout: () => void;
  onBuySkin: (id: string) => string;
  onEquipSkin: (id: string, weapon?: WeaponId | 'all') => void;
  onEquipWrap: (id: string) => void;
  onBuyWrap: (id: string) => string;
  onOpenWrapBox: (boxId: string) => WrapOpenResult | string;
  onOpenCase: (caseId: string, payWith: CaseOpenCurrency) => CaseOpenResult | string;
  onBuyCaseBundle: () => string;
  onClaimMastery: (weaponId: string, level: number) => string;
  onClaimContract: (weaponId: string, milestoneId: string) => string;
  onClaimPassTier: (tier: number) => string;
  onClaimDaily: () => string;
  /** Fired when the local day rolls over while the menu is open. */
  onNewDay: () => void;
}

const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function rankForElims(elims: number): string {
  if (elims >= 7500) return 'PRIME';
  if (elims >= 1500) return 'DIAMOND';
  if (elims >= 250) return 'GOLD';
  if (elims >= 75) return 'SILVER';
  return 'BRONZE';
}

/**
 * The lobby: a RIVALS-style dashboard with mode cards, an equipped-agent
 * showcase, the Arena Pass, a rotating daily store and the full locker.
 * Reads the live save object so economy changes paint immediately.
 */
export class HomePanel {
  private root: HTMLElement;
  private callbacks: HomeCallbacks;
  private settings: GameSettings;
  private save: SaveData;
  private tab: HomeTab = 'play';
  private lockerView: LockerView = 'skins';
  private lockerWeapon: WeaponId | 'all' = 'all';
  private wrapRarity: SkinRarity | 'all' = 'all';
  private selectedCase = 'case1';
  private selectedSkin = '';
  private selectedWrap = '';
  private caseFilter: 'all' | 'Common' | 'Rare' | 'Legendary' = 'all';
  private wrapPanel: 'collection' | 'shop' = 'collection';
  private clockTimer = 0;
  private toastTimer = 0;
  private unboxTick = 0;
  private unboxEl: HTMLElement | null = null;
  private unboxTimers: number[] = [];
  private unboxKey: ((event: KeyboardEvent) => void) | null = null;
  private showcase: SkinShowcase | null = null;
  private today = dayStamp();

  constructor(
    root: HTMLElement,
    settings: GameSettings,
    save: SaveData,
    callbacks: HomeCallbacks,
  ) {
    this.root = root;
    this.settings = settings;
    this.save = save;
    this.callbacks = callbacks;
    this.root.classList.add('home-root');
    this.render();
    this.bind();
    this.clockTimer = window.setInterval(() => this.tickClock(), 1000);
  }

  /* ---------------------------------------------------------------------- */
  /* Data helpers                                                           */
  /* ---------------------------------------------------------------------- */

  private get coins(): number {
    return Number.isFinite(this.save.coins) ? Math.max(0, Math.floor(this.save.coins)) : 0;
  }

  private get tickets(): number {
    return Number.isFinite(this.save.tickets) ? Math.max(0, Math.floor(this.save.tickets)) : 0;
  }

  private get keys(): number {
    return Number.isFinite(this.save.keys) ? Math.max(0, Math.floor(this.save.keys)) : 0;
  }

  private get robux(): number {
    return Number.isFinite(this.save.robux) ? Math.max(0, Math.floor(this.save.robux)) : 0;
  }

  private get visibleWraps(): WrapDef[] {
    return this.wrapRarity === 'all' ? this.wraps : this.wraps.filter((w) => w.rarity === this.wrapRarity);
  }

  private get wraps(): WrapDef[] {
    return WRAPS;
  }

  private owned(id: string): boolean {
    return this.save.ownedSkins.includes(id) || id === 'standard';
  }

  private shopIds(): string[] {
    return dailyShop(this.today);
  }

  private isBoughtToday(id: string): boolean {
    return this.save.shopDay === this.today && this.save.shopBought.includes(id);
  }

  private dailyAlreadyClaimed(): boolean {
    return this.save.dailyClaimed === this.today;
  }

  private nextClaimableTier(): number | null {
    const reached = passTier(this.save.xp);
    for (const reward of PASS_REWARDS) {
      if (reward.tier <= reached && !this.save.claimedTiers.includes(reward.tier)) return reward.tier;
    }
    return null;
  }

  private skinEquipped(skin: SkinDef): boolean {
    if (skin.id === 'standard') {
      // Standard is the universal factory finish. In FULL COLLECTION it only
      // tracks the global fallback; per-weapon picks stay untouched.
      if (this.lockerWeapon === 'all') return this.save.equippedSkin === 'standard';
      return (this.save.equippedWeaponSkins?.[this.lockerWeapon] ?? this.save.equippedSkin) === 'standard';
    }
    if (skin.weapon) return this.save.equippedWeaponSkins?.[skin.weapon] === skin.id;
    return this.save.equippedSkin === skin.id;
  }

  private canAfford(skin: SkinDef): boolean {
    return skin.currency === 'tickets' ? this.tickets >= skin.price : this.coins >= skin.price;
  }

  private priceLabel(skin: SkinDef): string {
    return `${formatCompact(skin.price)} ${skin.currency === 'tickets' ? 'TICKETS' : 'COINS'}`;
  }

  /* ---------------------------------------------------------------------- */
  /* Render                                                                 */
  /* ---------------------------------------------------------------------- */

  refresh(): void {
    this.today = dayStamp();
    const screen = this.root.closest('.screen') as HTMLElement | null;
    const armory = this.tab === 'locker' || this.tab === 'cases';
    const scroll = armory ? 0 : screen?.scrollTop ?? 0;
    this.render();
    if (screen) screen.scrollTop = scroll;
  }

  setTab(tab: HomeTab): void {
    if (this.tab === tab) {
      if (tab === 'locker' || tab === 'cases') this.refresh();
      return;
    }
    this.tab = tab;
    if (tab === 'locker') this.lockerView = 'skins';
    this.refresh();
    const screen = this.root.closest('.screen') as HTMLElement | null;
    if (screen) screen.scrollTop = 0;
  }

  private openArmory(view: LockerView | 'cases'): void {
    if (view === 'cases') {
      this.tab = 'cases';
    } else {
      this.tab = 'locker';
      this.lockerView = view;
    }
    this.refresh();
    const screen = this.root.closest('.screen') as HTMLElement | null;
    if (screen) screen.scrollTop = 0;
  }

  private render(): void {
    const p = passProgress(this.save.xp);
    const equipped = skinById(this.save.equippedSkin);
    const armory = this.tab === 'locker' || this.tab === 'cases';
    const screen = this.root.closest('.screen') as HTMLElement | null;
    screen?.classList.toggle('armory-screen', armory);
    this.root.classList.toggle('armory-open', armory);
    if (armory) {
      this.root.innerHTML = this.armoryHtml();
      this.tickClock();
      this.syncShowcase();
      return;
    }
    this.showcase?.stop();
    this.root.innerHTML = `
      ${this.topHtml(p.tier)}
      <div class="home-views">
        ${this.playHtml(equipped, p)}
        ${this.storeHtml()}
        ${this.passHtml(p)}
      </div>
      <footer class="home-foot">
        <span>FAN-MADE · ORIGINAL PROCEDURAL ART &amp; AUDIO · NOT AFFILIATED WITH ROBLOX OR RIVALS</span>
        <span>SEASON 01 · CLOUDBREAK <i>v2.0</i></span>
      </footer>
      <div class="home-toast" id="homeToast"></div>
    `;
    this.tickClock();
  }

  /** Mount the 3D turntable when a stage is on screen, and only then. */
  private syncShowcase(): void {
    // While a reveal is open the same canvas lives in the overlay instead.
    if (this.unboxEl) return;
    if (this.tab !== 'locker') {
      this.showcase?.stop();
      return;
    }
    if (this.lockerView === 'wraps') {
      const host = this.root.querySelector('.wrap-stage-art') as HTMLElement | null;
      if (!host) {
        this.showcase?.stop();
        return;
      }
      this.attachShowcase(host, 'assault', skinById('standard'), this.activeWrap());
      return;
    }
    if (this.lockerView === 'skins') {
      const host = this.root.querySelector('.stage-weapon') as HTMLElement | null;
      if (!host) {
        this.showcase?.stop();
        return;
      }
      const active = this.activeSkin();
      this.attachShowcase(host, active.weapon ?? 'assault', active);
      return;
    }
    this.showcase?.stop();
  }

  private attachShowcase(
    host: HTMLElement,
    weapon: WeaponId,
    skin: SkinDef,
    wrap?: WrapDef,
  ): void {
    try {
      this.showcase ??= new SkinShowcase();
      this.showcase.mount(host);
      const ok = this.showcase.show(weapon, skin, wrap);
      host.classList.toggle('has-showcase', ok);
    } catch (error) {
      // A missing second WebGL context must leave the static art in place.
      console.warn('[armory] 3D stage unavailable', error);
      this.showcase?.stop();
    }
  }

  private topHtml(tier: number): string {
    const p = passProgress(this.save.xp);
    const nav = (id: HomeTab, label: string): string =>
      `<button type="button" data-home-tab="${id}" class="${this.tab === id ? 'on' : ''}">${label}</button>`;
    return `
      <header class="home-top">
        <div class="home-logo">RIV<span>Λ</span>LS<em>WEB</em></div>
        <nav class="home-nav" aria-label="Lobby sections">
          ${nav('play', 'PLAY')}
          ${nav('locker', 'LOCKER')}
          ${nav('store', 'STORE')}
          ${nav('cases', 'CASES')}
          ${nav('pass', 'PASS')}
        </nav>
        <div class="home-wallet">
          <span class="wallet-pill keys" title="Keys — main currency">${keyGlyph()}<b>${formatCompact(this.keys)}</b></span>
          <span class="wallet-pill robux" title="R$ — earned by playing, case currency">${robuxGlyph()}<b>${formatCompact(this.robux)}</b></span>
          <span class="wallet-pill tickets" title="Skin tickets">${ticketGlyph()}<b>${formatCompact(this.tickets)}</b></span>
          <button type="button" class="home-level" data-home-tab="pass" title="Arena Pass progress">
            <span class="home-level-ring">${tier}</span>
            <span class="home-level-copy">
              <b>${esc(this.save.name || 'PLAYER')}</b>
              <i>LV ${tier} · ${p.into}/${p.need} XP</i>
            </span>
          </button>
        </div>
      </header>`;
  }

  private playHtml(equipped: SkinDef, p: ReturnType<typeof passProgress>): string {
    const claimTier = this.nextClaimableTier();
    const claimReward = claimTier ? passReward(claimTier) : undefined;
    const daily = dailyReward(this.today, this.save.dailyClaimed, this.save.loginStreak);
    const shop = this.shopIds();
    const rank = rankForElims(this.save.elims);

    const shopMini = shop
      .slice(0, 4)
      .map((id) => {
        const skin = skinById(id);
        return `<div class="mini-offer">
          <span class="mini-swatch" style="--s1:${skin.gradient[0]};--s2:${skin.gradient[1]}">${weaponIcon('assault', 24)}</span>
          <div><b>${esc(skin.name)}</b><i>${this.owned(id) ? 'OWNED' : this.priceLabel(skin)}</i></div>
        </div>`;
      })
      .join('');

    return `
      <section class="home-view ${this.tab === 'play' ? 'on' : ''}" data-view="play">
        <div class="play-grid">
          <div class="play-main">
            <div class="season-line">
              <span class="season-chip">SEASON 01</span>
              <b>CLOUDBREAK</b>
              <i>20-tier Arena Pass · daily rotating store</i>
            </div>

            <button type="button" class="hero-mode" data-act="duel">
              <img class="hero-mode-img" src="./art/home-bg.jpg" alt="" />
              <span class="hero-mode-glow"></span>
              <span class="hero-mode-copy">
                <span class="eyebrow">RANKED · FIRST TO 5 · 4 MAPS</span>
                <strong>ARENA<br />DUEL</strong>
                <em>Four battlefields, voted at the start. Pick the map, pick your loadout, then race to five rounds.</em>
                <span class="hero-play">PLAY <i>▶</i></span>
              </span>
              <span class="hero-mode-meta">
                <small>YOUR RANK</small>
                <b>${rank}</b>
                <small>WIN REWARD</small>
                <strong>+${XP_MATCH_WIN} XP</strong>
              </span>
            </button>

            <div class="mode-duo">
              <button type="button" class="mode-tile" data-act="play">
                <span class="mode-ico">◎</span>
                <span class="mode-tile-copy"><b>TRAINING RANGE</b><i>Free aim, movement tech, endless bots</i></span>
                <em>ENTER</em>
              </button>
              <button type="button" class="mode-tile" data-act="online">
                <span class="mode-ico">⇄</span>
                <span class="mode-tile-copy"><b>ONLINE 1V1</b><i>Direct P2P or relay · static-host ready</i></span>
                <em>CONNECT</em>
              </button>
            </div>

            <div class="quick-row">
              <button type="button" data-act="loadout"><b>LOADOUT</b><i>4 slots · 49 weapons</i></button>
              <button type="button" data-home-tab="cases"><b>SKIN CASES</b><i>249 R$ · 10 tickets</i></button>
              <button type="button" data-act="theatre"><b>THEATRE</b><i>Saved match replays</i></button>
              <button type="button" data-act="settings"><b>SETTINGS</b><i>FOV · sense · crosshair</i></button>
            </div>
          </div>

          <div class="agent-card">
            <img src="./art/home-agent.jpg" alt="Equipped agent render" />
            ${
              equipped.id === 'standard'
                ? ''
                : `<div class="agent-tint" style="background:linear-gradient(160deg, ${equipped.gradient[0]} 0%, ${equipped.gradient[1]} 100%)"></div>`
            }
            <div class="agent-shade"></div>
            <div class="agent-copy">
              <span>EQUIPPED OPERATOR</span>
              <b>${esc(equipped.name)}</b>
              <i style="color:${rarityColor(equipped.rarity)}">${equipped.rarity.toUpperCase()} · ${esc(equipped.collection)}</i>
              <em>${esc(equipped.tagline)}</em>
              <div class="agent-actions">
                <button type="button" data-home-tab="locker">LOCKER</button>
                <button type="button" data-home-tab="store">STORE</button>
              </div>
            </div>
          </div>

          <aside class="home-side">
            <div class="side-card pass-mini">
              <header><span>ARENA PASS</span><b>TIER ${p.tier}</b></header>
              <div class="pass-bar"><i style="width:${Math.round(p.fraction * 100)}%"></i></div>
              <div class="pass-xp">
                <span>${p.tier >= PASS_TIERS ? 'SEASON COMPLETE' : `${p.into} / ${p.need} XP`}</span>
                <span>${PASS_TIERS - p.tier > 0 ? `${PASS_TIERS - p.tier} TIERS LEFT` : 'MAX TIER'}</span>
              </div>
              ${
                claimReward && claimTier
                  ? `<div class="pass-next">
                      ${rewardGlyph(claimReward)}
                      <div><span>TIER ${claimTier} READY</span><b>${esc(claimReward.label)}</b></div>
                      <button type="button" data-act="claim-tier" data-tier="${claimTier}">CLAIM</button>
                    </div>`
                  : p.tier >= PASS_TIERS
                    ? `<div class="pass-next empty"><div><span>SEASON COMPLETE</span><b>ALL ${PASS_TIERS} TIERS CLAIMED</b></div></div>`
                    : `<div class="pass-next empty"><div><span>NEXT AT TIER ${Math.min(PASS_TIERS, p.tier + 1)}</span><b>${esc(passReward(Math.min(PASS_TIERS, p.tier + 1))?.label ?? 'MAXED')}</b></div></div>`
              }
              <button type="button" class="side-link" data-home-tab="pass">VIEW ALL ${PASS_TIERS} TIERS →</button>
            </div>

            <div class="side-card shop-mini">
              <header><span>DAILY STORE</span><b data-countdown>--:--:--</b></header>
              <div class="mini-offers">${shopMini}</div>
              <button type="button" class="side-link" data-home-tab="store">OPEN STORE →</button>
            </div>

            <button type="button" class="daily-claim ${this.dailyAlreadyClaimed() ? 'claimed' : ''}" data-act="claim-daily" ${this.dailyAlreadyClaimed() ? 'disabled' : ''}>
              <span class="daily-claim-glow"></span>
              <span class="daily-claim-copy">
                <small>DAILY DROP${this.dailyAlreadyClaimed() ? '' : ` · DAY ${daily.streak}`}</small>
                <b>${this.dailyAlreadyClaimed() ? 'CLAIMED TODAY' : `+${daily.tickets} TICKETS · +${daily.coins} COINS`}</b>
                <i>${this.dailyAlreadyClaimed() ? 'Back at local midnight' : 'Free every day — keep the streak'}</i>
              </span>
              <span class="daily-claim-cta">${this.dailyAlreadyClaimed() ? '✓' : 'CLAIM'}</span>
            </button>
          </aside>
        </div>

        <div class="career-strip">
          <div class="career-head">
            <span>CAREER PROFILE</span>
            <b>${rank}</b>
            <i>${formatCompact(this.save.elims)} lifetime eliminations</i>
          </div>
          <div class="career-stats">
            <div><span>ELIMINATIONS</span><b>${formatCompact(this.save.elims)}</b></div>
            <div><span>BEST STREAK</span><b>${formatCompact(this.save.bestStreak)}</b></div>
            <div><span>MATCHES</span><b>${formatCompact(this.save.matches)}</b></div>
            <div><span>PLAYTIME</span><b>${formatPlaytime(this.save.playtime)}</b></div>
          </div>
          <div class="career-tip">
            <span>TECH TIP</span>
            <p>Hold crouch in the air to tuck, then land with it held for an instant slide. Jump out of that slide to keep every bit of the speed.</p>
          </div>
        </div>

        <div class="featured-strip">
          <div class="featured-copy">
            <span>SEASON 01 COLLECTION</span>
            <b>CLOUDBREAK</b>
            <i>Four pass-exclusive finishes. Every tier is earnable in-game.</i>
            <button type="button" data-home-tab="pass">VIEW THE PASS →</button>
          </div>
          <div class="featured-skins">
            ${PASS_REWARDS.filter((reward) => reward.skinId)
              .map((reward) => {
                const skin = skinById(reward.skinId!);
                return `<button type="button" class="featured-skin" data-home-tab="pass" style="--s1:${skin.gradient[0]};--s2:${skin.gradient[1]}">
                  <span>TIER ${reward.tier}</span>
                  <b>${esc(skin.name)}</b>
                  <i>${skin.rarity.toUpperCase()}</i>
                  ${skinGun(skin, 54)}
                </button>`;
              })
              .join('')}
          </div>
        </div>
      </section>`;
  }

  private armoryHtml(): string {
    const view = this.tab === 'cases' ? 'cases' : this.lockerView;
    const body =
      this.tab === 'cases'
        ? this.caseRoomHtml()
        : this.lockerView === 'wraps'
          ? this.armoryWrapsHtml()
          : this.lockerView === 'mastery'
            ? `<div class="armory-scroll">${this.masteryHtml()}</div>`
            : this.armoryLockerHtml();
    return `
      <section class="home-view armory-view on armory--${view}">
        ${this.armoryBgHtml()}
        ${this.armoryTopHtml(view)}
        ${body}
        <div class="home-toast" id="homeToast"></div>
      </section>`;
  }

  private armoryBgHtml(): string {
    const dust = Array.from({ length: 20 }, (_, i) => {
      const x = (i * 37 + 11) % 100;
      const y = (i * 53 + 7) % 100;
      const delay = ((i * 7) % 13) / 3;
      const size = 1 + (i % 4) * 0.6;
      return `<span class="armory-dust" style="--x:${x}%;--y:${y}%;--delay:${delay}s;--size:${size}px"></span>`;
    }).join('');
    return `<div class="armory-bg" aria-hidden="true">
      <span class="armory-hall"></span>
      <span class="armory-spot armory-spot-a"></span>
      <span class="armory-spot armory-spot-b"></span>
      <span class="armory-floor"></span>
      <span class="armory-vignette"></span>
      ${dust}
    </div>`;
  }

  private armoryTopHtml(view: LockerView | 'cases'): string {
    const tab = (id: LockerView | 'cases', label: string, sub: string): string => {
      const on = view === id;
      return `<button type="button" class="armory-tab ${on ? 'on' : ''}" data-armory="${id}"><b>${label}</b><i>${sub}</i></button>`;
    };
    return `
      <header class="armory-top">
        <button type="button" class="armory-back" data-home-tab="play" aria-label="Back to main menu">‹</button>
        <div class="armory-brand"><b>ARMORY</b><span>SEASON 01 · CLOUDBREAK</span></div>
        <nav class="armory-tabs" aria-label="Armory sections">
          ${tab('skins', 'LOCKER', 'SKINS')}
          ${tab('cases', 'CASES', 'UNBOX')}
          ${tab('wraps', 'WRAPS', 'PAINT')}
          ${tab('mastery', 'MASTERY', 'CONTRACTS')}
        </nav>
        <div class="armory-wallet">
          <span class="aw-chip aw-key" title="Keys">${keyGlyph()}<b>${formatCompact(this.keys)}</b><i>KEYS</i></span>
          <span class="aw-chip aw-robux" title="R$ — case currency">${robuxGlyph()}<b>${formatCompact(this.robux)}</b><i>R$</i></span>
          <span class="aw-chip aw-ticket" title="Skin tickets">${ticketGlyph()}<b>${formatCompact(this.tickets)}</b><i>TICKETS</i></span>
          <button type="button" class="armory-x" data-home-tab="play" aria-label="Close armory">✕</button>
        </div>
      </header>`;
  }

  private armoryLockerHtml(): string {
    const skins = this.armorySkinList();
    const active = this.activeSkin();
    const owned = ALL_SKINS.filter((s) => this.owned(s.id)).length;
    const railItem = (id: WeaponId | 'all'): string => {
      const on = this.lockerWeapon === id;
      if (id === 'all') {
        return `<button type="button" class="rail-item ${on ? 'on' : ''}" data-locker-weapon="all">
          <span class="rail-icon">✦</span>
          <span class="rail-copy"><b>ALL SKINS</b><i>${ALL_SKINS.length} IN THE ARMORY</i></span>
          <span class="rail-count">${ALL_SKINS.length}</span>
        </button>`;
      }
      const list = ALL_SKINS.filter((s) => s.weapon === id);
      // Same fallback as the in-hand finish: a weapon with no pick uses the
      // global skin, which is Standard by default. The rail must not say
      // "0 / 4 OWNED" on a gun that is visibly running Standard Issue.
      const equippedId = this.save.equippedWeaponSkins?.[id] ?? this.save.equippedSkin;
      const equippedSkin = equippedId ? skinById(equippedId) : null;
      return `<button type="button" class="rail-item ${on ? 'on' : ''}" data-locker-weapon="${id}">
        <span class="rail-icon">${weaponIcon(id, 22)}</span>
        <span class="rail-copy"><b>${WEAPONS[id].name.toUpperCase()}</b><i>${equippedSkin ? esc(equippedSkin.name.toUpperCase()) : 'STANDARD ISSUE'}</i></span>
        <span class="rail-count">${list.length + 1}</span>
      </button>`;
    };
    return `
      <div class="armory-body armory-body--locker">
        <aside class="armory-rail">
          <header class="rail-head"><span>WEAPON FAMILY</span><b>${owned} / ${ALL_SKINS.length} COLLECTED</b></header>
          ${railItem('all')}
          ${WEAPON_IDS.map((id) => railItem(id)).join('')}
          <div class="rail-rule"></div>
          <button type="button" class="rail-cta" data-armory="cases"><span>SKIN CASES</span><i>UNBOX →</i></button>
          <button type="button" class="rail-cta" data-armory="wraps"><span>WRAP BOXES</span><i>${this.wraps.length} WRAPS</i></button>
        </aside>
        <main class="armory-stage">
          <span class="stage-ambient" style="--rarity:${rarityColor(active.rarity)}"></span>
          <span class="stage-floor"></span>
          <button type="button" class="stage-arrow left" data-skin-step="-1" aria-label="Previous skin">‹</button>
          <button type="button" class="stage-arrow right" data-skin-step="1" aria-label="Next skin">›</button>
          <span class="stage-live"><b></b>LIVE FINISH PREVIEW</span>
          <div class="stage-weapon" style="--rarity:${rarityColor(active.rarity)};--s1:${active.gradient[0]};--s2:${active.gradient[1]}">
            ${skinGun(active, 330, this.lockerWeapon === 'all' ? undefined : this.lockerWeapon)}
          </div>
          <div class="stage-info">
            <span class="stage-kicker">${esc(active.collection)} · ${active.rarity.toUpperCase()}</span>
            <h2>${esc(active.name)}</h2>
            <i>${active.id === 'standard' ? 'UNIVERSAL FACTORY FINISH' : active.weapon ? WEAPONS[active.weapon].name.toUpperCase() : 'UNIVERSAL OPERATOR SKIN'}</i>
            <p>${esc(active.tagline)}</p>
            <span class="stage-traits">${active.id === 'standard' ? 'FACTORY FINISH · ORIGINAL COLOURS' : esc(skinTraits(active, 3, active.weapon).join(' · '))}</span>
            <div class="stage-actions">${this.stageAction(active)}</div>
          </div>
        </main>
        <aside class="armory-panel">
          <header class="panel-head">
            <div><span>${this.lockerWeapon === 'all' ? 'FULL COLLECTION' : WEAPONS[this.lockerWeapon].name.toUpperCase()}</span><b>${skins.length} SKINS</b></div>
            <button type="button" class="panel-link" data-armory="cases">OPEN CASES →</button>
          </header>
          <div class="armory-skin-grid">
            ${skins.map((skin) => this.armorySkinCard(skin, active.id)).join('')}
          </div>
        </aside>
      </div>`;
  }

  private armorySkinList(): SkinDef[] {
    // Standard Issue stays available as the way back from a weapon finish.
    // A skin is never a one-way door: pick Standard to restore the factory gun.
    const standard = skinById('standard');
    let skins = ALL_SKINS.filter((skin) => skin.id !== 'standard');
    if (this.lockerWeapon === 'all') {
      skins = [...skins.filter((skin) => !!skin.weapon), ...skins.filter((skin) => !skin.weapon)];
    } else {
      skins = skins.filter((skin) => skin.weapon === this.lockerWeapon);
    }
    return [standard, ...skins];
  }

  private activeSkin(): SkinDef {
    const list = this.armorySkinList();
    const picked = list.find((skin) => skin.id === this.selectedSkin);
    if (picked) return picked;
    const equipped = list.find((skin) => this.skinEquipped(skin));
    return equipped ?? list[0] ?? skinById('standard');
  }

  private armorySkinCard(skin: SkinDef, activeId: string): string {
    const owned = this.owned(skin.id);
    const equipped = this.skinEquipped(skin);
    const weapon = skin.weapon ?? (skin.id === 'standard' && this.lockerWeapon !== 'all' ? this.lockerWeapon : CARD_WEAPON[skin.id]);
    return `<button type="button" class="armory-skin ${owned ? 'owned' : 'locked'} ${equipped ? 'equipped' : ''} ${activeId === skin.id ? 'selected' : ''}" data-skin-select="${skin.id}" style="--rarity:${rarityColor(skin.rarity)};--s1:${skin.gradient[0]};--s2:${skin.gradient[1]};--ink:${skinInk(skin)}">
      <span class="as-art">
        ${skinWeaponIcon(skin, 64, weapon)}
        <span class="as-rarity">${skin.rarity.toUpperCase()}</span>
        ${equipped ? '<span class="as-tag">EQUIPPED</span>' : owned ? '<span class="as-tag owned">OWNED</span>' : ''}
      </span>
      <span class="as-body">
        <b>${esc(skin.name)}</b>
        <i>${esc(skin.weapon ? WEAPONS[skin.weapon].name : skin.collection)}</i>
      </span>
    </button>`;
  }

  private stageAction(skin: SkinDef): string {
    if (this.skinEquipped(skin)) return `<span class="abtn abtn-gold is-equipped">EQUIPPED</span>`;
    if (this.owned(skin.id)) {
      return `<button type="button" class="abtn abtn-gold" data-act="equip-skin" data-skin="${skin.id}">EQUIP</button>`;
    }
    const caseId = this.caseForSkin(skin);
    if (caseId) {
      const def = caseById(caseId);
      return `<button type="button" class="abtn abtn-violet" data-act="find-case" data-skin="${skin.id}">FIND IN ${def ? esc(def.short) : 'CASES'} →</button>`;
    }
    if (skin.passOnly) return `<button type="button" class="abtn abtn-cyan" data-home-tab="pass">ARENA PASS</button>`;
    if (this.shopIds().includes(skin.id) && !this.isBoughtToday(skin.id)) {
      return `<button type="button" class="abtn abtn-gold" data-act="buy-skin" data-skin="${skin.id}" ${this.canAfford(skin) ? '' : 'disabled'}>${this.priceLabel(skin)}</button>`;
    }
    return `<button type="button" class="abtn abtn-dark" data-home-tab="store">DAILY STORE</button>`;
  }

  private caseForSkin(skin: SkinDef): string | null {
    if (skin.collection === 'Skin Case') return 'case1';
    if (skin.collection === 'Skin Case 2') return 'case2';
    if (skin.collection === 'Skin Case 3') return 'case3';
    return null;
  }

  /* ---------------------------------------------------------------------- */
  /* Case bay                                                               */
  /* ---------------------------------------------------------------------- */

  private selectedCaseDef(): (typeof SKIN_CASES)[number] {
    return SKIN_CASES.find((def) => def.id === this.selectedCase) ?? SKIN_CASES[0];
  }

  private crateSvg(cls: string): string {
    return `<svg class="crate3d ${cls}" viewBox="0 0 120 110" aria-hidden="true">
      <polygon class="crate-top" points="60,8 108,32 60,56 12,32" />
      <polygon class="crate-left" points="12,32 60,56 60,104 12,80" />
      <polygon class="crate-right" points="108,32 60,56 60,104 108,80" />
      <polygon class="crate-lid" points="60,14 100,34 60,54 20,34" />
      <path class="crate-rib" d="M60 8v48M12 32l48 24 48-24M12 80l48 24 48-24" />
      <path class="crate-brace" d="M16 52l40 20M16 68l40 20M16 84l40 20M64 68l40-20M64 84l40-20" />
      <polygon class="crate-plate" points="20,45 52,61 52,93 20,77" />
      <ellipse class="crate-mark" cx="36" cy="70" rx="13" ry="12" />
      <text x="36" y="77" text-anchor="middle" font-size="20">R</text>
      <text class="crate-label" x="36" y="87" text-anchor="middle">ARMORY</text>
      <g class="crate-corners">
        <polygon points="60,8 67,11.5 60,15 53,11.5" />
        <polygon points="12,32 19,35.5 12,39 5,35.5" />
        <polygon points="108,32 115,35.5 108,39 101,35.5" />
        <polygon points="60,104 67,100.5 60,97 53,100.5" />
      </g>
      <g class="crate-rivets">
        <circle cx="21" cy="47" r="1.2" />
        <circle cx="51" cy="62" r="1.2" />
        <circle cx="21" cy="75" r="1.2" />
        <circle cx="51" cy="91" r="1.2" />
      </g>
    </svg>`;
  }

  private caseRoomHtml(): string {
    const def = this.selectedCaseDef();
    const credits = Math.max(0, Math.floor(this.save.caseCredits ?? 0));
    const odds = caseOdds();
    const pool = def.pool.filter((entry) => this.caseFilter === 'all' || entry.rarity === this.caseFilter);
    const filter = (rarity: 'all' | 'Common' | 'Rare' | 'Legendary', label: string): string => {
      const count = rarity === 'all' ? def.pool.length : def.pool.filter((entry) => entry.rarity === rarity).length;
      return `<button type="button" class="content-chip ${this.caseFilter === rarity ? 'on' : ''}" data-case-filter="${rarity}">${label} <b>${count}</b></button>`;
    };
    return `
      <div class="case-room">
        <aside class="case-info">
          <span class="stage-kicker">PERMANENT CASE · ${esc(def.short)}</span>
          <h2>${esc(def.name)}</h2>
          <p>${esc(def.tagline)}</p>
          <div class="case-odds-meter" aria-label="Drop odds">
            <span class="common" style="flex:${odds.Common}"><b>${Math.round(odds.Common)}%</b><i>COMMON</i></span>
            <span class="rare" style="flex:${odds.Rare}"><b>${Math.round(odds.Rare)}%</b><i>RARE</i></span>
            <span class="legendary" style="flex:${odds.Legendary}"><b>${Math.round(odds.Legendary)}%</b><i>LEGENDARY</i></span>
          </div>
          <div class="case-open-actions">
            <button type="button" class="abtn abtn-gold abtn-open" data-act="open-case" data-case="${def.id}" data-pay="robux" ${this.robux < def.priceRobux ? 'disabled' : ''}>
              <span>OPEN CASE</span><b>${robuxGlyph()} ${def.priceRobux}</b>
            </button>
            <button type="button" class="abtn abtn-cyan abtn-open" data-act="open-case" data-case="${def.id}" data-pay="tickets" ${this.tickets < def.priceTickets ? 'disabled' : ''}>
              <span>OPEN WITH TICKETS</span><b>${ticketGlyph()} ${def.priceTickets}</b>
            </button>
            ${credits > 0 ? `<button type="button" class="abtn abtn-violet" data-act="open-case" data-case="${def.id}" data-pay="credit"><span>USE CASE CREDIT</span><b>${credits} LEFT</b></button>` : ''}
          </div>
          <button type="button" class="case-bundle-btn" data-act="buy-case-bundle" ${this.robux < CASE_BUNDLE_PRICE ? 'disabled' : ''}>
            <span>BUY 3 CASE OPENS</span><b>${robuxGlyph()} ${CASE_BUNDLE_PRICE}</b><i>SAVE 3% · USE ON ANY CASE</i>
          </button>
          <div class="case-highlights">
            <span class="case-highlights-head">TOP DROPS · LEGENDARY</span>
            ${def.pool
              .filter((entry) => entry.rarity === 'Legendary')
              .slice(0, 5)
              .map((entry) => {
                const skin = skinById(entry.skinId);
                return `<button type="button" class="case-highlight" data-skin-preview="${skin.id}" style="--ink:${skinInk(skin)}">
                  <span class="ch-art">${skinWeaponIcon(skin, 32, skin.weapon)}</span>
                  <span class="ch-copy"><b>${esc(skin.name)}</b><i>${esc(skin.weapon ? WEAPONS[skin.weapon].name : 'UNIVERSAL')}</i></span>
                  <em>10%</em>
                </button>`;
              })
              .join('')}
            <span class="case-odds-note">The rarity rolls first — 60 / 30 / 10 — then one finish from that tier.</span>
          </div>
          <div class="case-credit-line">
            <span>CASE CREDITS</span><b>${credits}</b>
            <i>Duplicates refund 5 Keys.</i>
          </div>
        </aside>
        <main class="case-visual" style="--case-accent:${def.accent};--s1:${def.gradient[0]};--s2:${def.gradient[1]}">
          <span class="case-halo"></span>
          <span class="case-beams"></span>
          <span class="case-ring"></span>
          ${this.crateSvg('case-crate-big')}
          <span class="case-platform"></span>
          <span class="case-plaque"><b>${esc(def.name)}</b><i>${def.pool.length} SKINS · ONE RANDOM DROP</i></span>
        </main>
        <aside class="case-contents">
          <header class="contents-head">
            <div><span>CASE CONTENTS</span><b>${pool.length} OF ${def.pool.length} SKINS</b></div>
            <button type="button" class="panel-link" data-armory="skins">LOCKER →</button>
          </header>
          <div class="contents-filters">
            ${filter('all', 'ALL')}${filter('Common', 'COMMON')}${filter('Rare', 'RARE')}${filter('Legendary', 'LEGENDARY')}
          </div>
          <div class="contents-grid">
            ${pool.map((entry) => {
              const skin = skinById(entry.skinId);
              const owned = this.owned(skin.id);
              const weapon = skin.weapon ?? CARD_WEAPON[skin.id];
              return `<button type="button" class="content-item ${owned ? 'owned' : ''}" data-skin-preview="${skin.id}" style="--rarity:${rarityColor(entry.rarity)};--s1:${skin.gradient[0]};--s2:${skin.gradient[1]}">
                <span class="ci-art" style="--ink:${skinInk(skin)}">${skinWeaponIcon(skin, 42, weapon)}</span>
                <span class="ci-copy"><b>${esc(skin.name)}</b><i>${esc(skin.weapon ? WEAPONS[skin.weapon].name : 'UNIVERSAL')} · ${entry.rarity}</i></span>
                ${owned ? '<span class="ci-own">✓</span>' : ''}
              </button>`;
            }).join('')}
          </div>
        </aside>
        <div class="case-strip" aria-label="Permanent cases">
          ${SKIN_CASES.map((pick) => `<button type="button" class="case-pick ${pick.id === def.id ? 'on' : ''}" data-case-select="${pick.id}" style="--case-accent:${pick.accent}">
            <span class="cp-crate">${this.crateSvg('')}</span>
            <span class="cp-copy"><b>${esc(pick.name)}</b><i>${pick.pool.length} SKINS</i></span>
            <span class="cp-price">${robuxGlyph()} ${pick.priceRobux}</span>
            ${pick.id === def.id ? '<span class="cp-on">SELECTED</span>' : ''}
          </button>`).join('')}
        </div>
      </div>`;
  }

  /* ---------------------------------------------------------------------- */
  /* Wraps                                                                  */
  /* ---------------------------------------------------------------------- */

  private activeWrap(): WrapDef {
    const chosen = this.wraps.find((wrap) => wrap.id === this.selectedWrap);
    if (chosen) return chosen;
    const equipped = this.wraps.find((wrap) => wrap.id === this.save.equippedWrap);
    return equipped ?? this.wraps[0];
  }

  private wrapAction(wrap: WrapDef): string {
    const owned = this.save.ownedWraps?.includes(wrap.id) ?? false;
    if (this.save.equippedWrap === wrap.id) return `<span class="abtn abtn-gold is-equipped">EQUIPPED</span>`;
    if (owned) return `<button type="button" class="abtn abtn-gold" data-act="equip-wrap" data-wrap="${wrap.id}">EQUIP ON ALL WEAPONS</button>`;
    const box = WRAP_BOXES.find((entry) => entry.pool.includes(wrap.id));
    if (box) {
      return `<button type="button" class="abtn abtn-violet" data-act="open-wrap" data-box="${box.id}" ${this.keys < box.keys ? 'disabled' : ''}>UNBOX IN ${box.name} · ${box.keys} KEYS</button>`;
    }
    const offer = dailyWrapShop(this.today).some((entry) => entry.id === wrap.id);
    if (offer) {
      const price = wrapPrice(wrap.rarity);
      return `<button type="button" class="abtn abtn-cyan" data-act="buy-wrap" data-wrap-buy="${wrap.id}" ${this.keys < price ? 'disabled' : ''}>BUY · ${keyGlyph()} ${price}</button>`;
    }
    return `<button type="button" class="abtn abtn-dark" data-wrap-panel="shop">DAILY WRAP SHOP</button>`;
  }

  private armoryWrapCard(wrap: WrapDef): string {
    const owned = this.save.ownedWraps?.includes(wrap.id) ?? false;
    const equipped = this.save.equippedWrap === wrap.id;
    return `<button type="button" class="armory-wrap ${owned ? 'owned' : 'locked'} ${equipped ? 'equipped' : ''} ${this.activeWrap().id === wrap.id ? 'selected' : ''}" data-wrap-select="${wrap.id}" style="--rarity:${rarityColor(wrap.rarity)};--s1:${wrap.gradient[0]};--s2:${wrap.gradient[1]}">
      <span class="aw-swatch"><span class="wrap-swatch pattern-${wrap.pattern}"></span></span>
      <span class="aw-body"><b>${esc(wrap.name)}</b><i>${wrap.rarity.toUpperCase()}${owned ? '' : ' · LOCKED'}</i></span>
      ${equipped ? '<span class="aw-tag">EQUIPPED</span>' : owned ? '<span class="aw-check">✓</span>' : ''}
    </button>`;
  }

  private armoryWrapsHtml(): string {
    const owned = this.save.ownedWraps?.length ?? 0;
    const active = this.activeWrap();
    const filtered = this.visibleWraps;
    return `
      <div class="armory-body armory-body--wraps">
        <aside class="armory-rail wrap-rail">
          <header class="rail-head"><span>UNIVERSAL PAINT</span><b>${owned} / ${this.wraps.length} COLLECTED</b></header>
          ${WRAP_BOXES.map((box) => `<button type="button" class="armory-box" data-act="open-wrap" data-box="${box.id}" ${this.keys < box.keys ? 'disabled' : ''} style="--box-a:${box.accent};--box-b:${box.gradient[1]}">
            <span class="box-art">${keyGlyph()}</span>
            <span class="box-copy"><b>${box.short}</b><i>${box.pool.length} wraps · ${box.chance.toFixed(2)}%</i></span>
            <span class="box-price">${keyGlyph()} ${box.keys}</span>
            <em>OPEN BOX</em>
          </button>`).join('')}
          <div class="wrap-rail-note">
            <span>HOW WRAP BOXES WORK</span>
            <p>One random universal wrap per box. Every finish in a box has equal chance. Duplicates return 2 Keys.</p>
            <div class="wrap-rail-stats"><span><b>${this.wraps.length}</b>WRAPS</span><span><b>${WRAP_BOXES.length}</b>BOXES</span><span><b>${WRAP_BOX_KEYS}</b>KEYS</span></div>
          </div>
          <div class="rail-rule"></div>
          <div class="wrap-shop-note"><span>WRAP SHOP</span><b>Keys only · 8 daily offers</b></div>
          <button type="button" class="rail-cta" data-wrap-panel="shop"><span>DAILY WRAP SHOP</span><i>BROWSE →</i></button>
        </aside>
        <main class="armory-stage wrap-stage">
          <span class="wrap-stage-glow" style="--s1:${active.gradient[0]};--s2:${active.gradient[1]};--rarity:${rarityColor(active.rarity)}"></span>
          <span class="stage-floor"></span>
          <span class="stage-live"><b></b>APPLIED TO ASSAULT RIFLE</span>
          <div class="wrap-stage-art" style="--s1:${active.gradient[0]};--s2:${active.gradient[1]};--rarity:${rarityColor(active.rarity)}">
            <span class="wrap-stage-swatch wrap-swatch pattern-${active.pattern}"></span>
            <span class="wrap-stage-chip"><span class="wrap-swatch pattern-${active.pattern}"></span><span><b>${esc(active.name)}</b><i>UNIVERSAL WRAP</i></span></span>
          </div>
          <div class="stage-info">
            <span class="stage-kicker">${esc(active.source)} · ${active.rarity.toUpperCase()}</span>
            <h2>${esc(active.name)}</h2>
            <i>UNIVERSAL WRAP</i>
            <p>One finish for every weapon in the armory. It paints the chassis, hardware and tracers without changing the silhouette.</p>
            <span class="stage-traits">${this.wraps.filter((wrap) => wrap.pattern === active.pattern).length} finishes use this pattern</span>
            <div class="stage-actions">${this.wrapAction(active)}</div>
          </div>
        </main>
        <aside class="armory-panel">
          <header class="panel-head">
            <div><span>${this.wrapPanel === 'shop' ? 'KEYS ONLY · ROTATES DAILY' : 'WRAP COLLECTION'}</span><b>${this.wrapPanel === 'shop' ? `${WRAP_SHOP_SIZE} OF ${this.wraps.length}` : `${filtered.length} WRAPS`}</b></div>
            <div class="panel-toggle">
              <button type="button" class="${this.wrapPanel === 'collection' ? 'on' : ''}" data-wrap-panel="collection">COLLECTION</button>
              <button type="button" class="${this.wrapPanel === 'shop' ? 'on' : ''}" data-wrap-panel="shop">SHOP</button>
            </div>
          </header>
          ${this.wrapPanel === 'shop'
            ? this.wrapShopHtml()
            : `<div class="wrap-filters">
                <button type="button" class="content-chip ${this.wrapRarity === 'all' ? 'on' : ''}" data-wrap-rarity="all">ALL <b>${this.wraps.length}</b></button>
                ${(['Common', 'Rare', 'Legendary', 'Mythical'] as SkinRarity[]).map((rarity) => `<button type="button" class="content-chip ${this.wrapRarity === rarity ? 'on' : ''}" data-wrap-rarity="${rarity}">${rarity.toUpperCase()} <b>${this.wraps.filter((wrap) => wrap.rarity === rarity).length}</b></button>`).join('')}
              </div>
              <div class="armory-wrap-grid">${filtered.map((wrap) => this.armoryWrapCard(wrap)).join('')}</div>`}
        </aside>
      </div>`;
  }

  /* ---------------------------------------------------------------------- */
  /* Unboxing                                                               */
  /* ---------------------------------------------------------------------- */

  private revealCase(result: CaseOpenResult, payWith: CaseOpenCurrency): void {
    this.closeUnbox();
    const def = caseById(result.caseId) ?? SKIN_CASES[0];
    const skin = skinById(result.skinId);
    const reel = Array.from({ length: 38 }, (_, i) =>
      skinById(def.pool[(i * 11 + result.skinId.length) % def.pool.length].skinId),
    );
    const winnerIndex = 33;
    reel[winnerIndex] = skin;
    const payLabel = payWith === 'tickets'
      ? `${ticketGlyph()} ${def.priceTickets}`
      : payWith === 'credit'
        ? '1 CASE CREDIT'
        : `${robuxGlyph()} ${def.priceRobux}`;
    const container = document.createElement('div');
    container.className = 'unbox';
    container.dataset.phase = 'charge';
    container.style.setProperty('--rarity', rarityColor(skin.rarity));
    container.innerHTML = `
      <div class="unbox-hall" aria-hidden="true"><span></span></div>
      <div class="unbox-head">
        <span class="unbox-kicker">${esc(def.name)} · ${esc(result.paid)}</span>
        <b>OPENING CASE</b>
      </div>
      <button type="button" class="unbox-skip" data-unbox-skip>SKIP</button>
      <div class="unbox-crate-wrap" aria-hidden="true">
        <span class="unbox-burst"></span>
        ${this.crateSvg('unbox-crate')}
      </div>
      <div class="unbox-reel-panel">
        <div class="unbox-reel-label"><span>UNBOXING</span><b>${esc(def.name)}</b></div>
        <div class="unbox-reel-mask">
          <span class="unbox-marker"></span>
          <div class="unbox-reel">
            ${reel.map((entry, i) => `<div class="unbox-card ${i === winnerIndex ? 'winner' : ''}" style="--rarity:${rarityColor(entry.rarity)};--s1:${entry.gradient[0]};--s2:${entry.gradient[1]}">
              ${skinWeaponIcon(entry, 54, entry.weapon)}
              <b>${esc(entry.name)}</b>
              <i>${entry.rarity.toUpperCase()}</i>
            </div>`).join('')}
          </div>
        </div>
        <span class="unbox-reel-hint">THE REEL PICKS YOUR FINISH</span>
      </div>
      <div class="unbox-result">
        <span class="unbox-rays"></span>
        ${Array.from({ length: 14 }, (_, i) => `<span class="unbox-spark" style="--i:${i}"></span>`).join('')}
        <span class="unbox-rarity">${skin.rarity.toUpperCase()}</span>
        <div class="unbox-art">${skinGun(skin, 300)}</div>
        <span class="unbox-weapon">${esc(skin.weapon ? WEAPONS[skin.weapon].name.toUpperCase() : 'UNIVERSAL')} · ${esc(skin.collection.toUpperCase())}</span>
        <h2>${esc(skin.name)}</h2>
        <p>${esc(skin.tagline)}</p>
        <span class="unbox-note ${result.duplicate ? 'dup' : ''}">${result.duplicate ? `DUPLICATE · +${result.keysRefunded} KEYS RETURNED` : 'ADDED TO YOUR LOCKER'}</span>
        <div class="unbox-actions">
          <button type="button" class="abtn abtn-gold" data-unbox-equip>EQUIP NOW</button>
          <button type="button" class="abtn abtn-cyan" data-unbox-again><span>OPEN ANOTHER · ${payLabel}</span></button>
          <button type="button" class="abtn abtn-dark" data-unbox-close>CONTINUE</button>
        </div>
        <span class="unbox-error" data-unbox-error></span>
      </div>`;
    document.body.appendChild(container);
    this.unboxEl = container;
    this.attachShowcase(container.querySelector('.unbox-art') as HTMLElement, skin.weapon ?? 'assault', skin);
    this.sfx(72, 1.1, 0.03, 'sawtooth');
    this.unboxTimers.push(window.setTimeout(() => this.startReel(container), 1500));
    container.addEventListener('click', (event) => {
      const el = event.target as HTMLElement;
      if (el.closest('[data-unbox-skip]')) {
        this.showUnboxResult(container);
        return;
      }
      if (el.closest('[data-unbox-close]')) {
        this.closeUnbox();
        return;
      }
      if (el.closest('[data-unbox-equip]')) {
        this.callbacks.onEquipSkin(skin.id);
        this.refresh();
        const button = el.closest('[data-unbox-equip]') as HTMLButtonElement;
        button.textContent = 'EQUIPPED ✓';
        button.disabled = true;
        this.sfx(880, 0.12, 0.035);
        return;
      }
      if (el.closest('[data-unbox-again]')) {
        const button = el.closest('[data-unbox-again]') as HTMLButtonElement;
        button.disabled = true;
        const next = this.callbacks.onOpenCase(def.id, payWith);
        if (typeof next === 'string') {
          const error = container.querySelector('[data-unbox-error]') as HTMLElement | null;
          if (error) error.textContent = next;
          button.disabled = false;
          this.sfx(140, 0.18, 0.03, 'square');
          return;
        }
        this.closeUnbox();
        this.refresh();
        this.revealCase(next, payWith);
      }
    });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') this.closeUnbox();
    };
    this.unboxKey = onKey;
    window.addEventListener('keydown', onKey);
  }

  private startReel(container: HTMLElement): void {
    if (this.unboxEl !== container || container.dataset.phase !== 'charge') return;
    const reel = container.querySelector('.unbox-reel') as HTMLElement | null;
    const mask = container.querySelector('.unbox-reel-mask') as HTMLElement | null;
    const winner = container.querySelector('.unbox-card.winner') as HTMLElement | null;
    container.dataset.phase = 'reel';
    this.sfx(180, 0.28, 0.022, 'triangle');
    if (!reel || !mask || !winner) {
      this.showUnboxResult(container);
      return;
    }
    const target = winner.offsetLeft + winner.offsetWidth / 2 - mask.clientWidth / 2;
    requestAnimationFrame(() => {
      reel.style.transform = `translate3d(${-Math.max(0, target)}px, 0, 0)`;
    });
    reel.addEventListener('transitionend', (event) => {
      if ((event as TransitionEvent).propertyName === 'transform') this.showUnboxResult(container);
    }, { once: true });
    // Hold briefly on the centred winner if transitionend is throttled away.
    this.unboxTimers.push(window.setTimeout(() => this.showUnboxResult(container), 4600));
    this.unboxTick = window.setInterval(() => {
      if (container.dataset.phase === 'reel') this.sfx(340 + Math.random() * 300, 0.035, 0.012);
    }, 85);
  }

  private showUnboxResult(container: HTMLElement): void {
    if (this.unboxEl !== container || container.dataset.phase === 'result') return;
    container.dataset.phase = 'result';
    window.clearInterval(this.unboxTick);
    const rarity = container.style.getPropertyValue('--rarity');
    this.sfx(523, 0.2, 0.03);
    window.setTimeout(() => this.sfx(659, 0.22, 0.03), 90);
    window.setTimeout(() => this.sfx(784, 0.34, 0.035), 180);
    if (rarity === '#ffc531' || rarity === '#ff9d3f') window.setTimeout(() => this.sfx(1046, 0.45, 0.03), 300);
  }

  private closeUnbox(): void {
    if (this.unboxEl) {
      this.unboxEl.remove();
      this.unboxEl = null;
    }
    window.clearInterval(this.unboxTick);
    for (const timer of this.unboxTimers) window.clearTimeout(timer);
    this.unboxTimers = [];
    if (this.unboxKey) {
      window.removeEventListener('keydown', this.unboxKey);
      this.unboxKey = null;
    }
    this.syncShowcase();
  }

  private sfx(frequency: number, duration = 0.08, gain = 0.03, type: OscillatorType = 'square'): void {
    const ctx = uiAudio();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume();
      const oscillator = ctx.createOscillator();
      const amp = ctx.createGain();
      const volume = Math.max(0.0001, gain * this.settings.masterVolume * this.settings.sfxVolume);
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
      amp.gain.setValueAtTime(0.0001, ctx.currentTime);
      amp.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.006);
      amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      oscillator.connect(amp);
      amp.connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + duration + 0.03);
    } catch {
      /* Audio is optional; a blocked context must never break the reveal. */
    }
  }

  private revealWrap(result: WrapOpenResult, boxId: string): void {
    this.closeUnbox();
    const wrap = wrapById(result.wrapId);
    if (!wrap) return;
    const container = document.createElement('div');
    container.className = 'unbox unbox--wrap';
    container.dataset.phase = 'result';
    container.style.setProperty('--rarity', rarityColor(wrap.rarity));
    container.innerHTML = `
      <div class="unbox-hall" aria-hidden="true"><span></span></div>
      <div class="unbox-result">
        <span class="unbox-rays"></span>
        <span class="unbox-rarity">${wrap.rarity.toUpperCase()}</span>
        <div class="wrap-unbox-art" style="--s1:${wrap.gradient[0]};--s2:${wrap.gradient[1]}"><span class="wrap-swatch pattern-${wrap.pattern}"></span><span class="wrap-unbox-gun">${wrapGun(wrap, 230)}</span></div>
        <span class="unbox-weapon">UNIVERSAL WRAP · ${esc(result.boxName)}</span>
        <h2>${esc(wrap.name)}</h2>
        <span class="unbox-note ${result.duplicate ? 'dup' : ''}">${result.duplicate ? `DUPLICATE · +${result.keysRefunded} KEYS RETURNED` : 'ADDED TO YOUR WRAP COLLECTION'}</span>
        <div class="unbox-actions">
          <button type="button" class="abtn abtn-gold" data-unbox-equip-wrap>EQUIP NOW</button>
          <button type="button" class="abtn abtn-cyan" data-unbox-again-wrap>OPEN ANOTHER · ${WRAP_BOX_KEYS} KEYS</button>
          <button type="button" class="abtn abtn-dark" data-unbox-close>CONTINUE</button>
        </div>
        <span class="unbox-error" data-unbox-error></span>
      </div>`;
    document.body.appendChild(container);
    this.unboxEl = container;
    this.attachShowcase(container.querySelector('.wrap-unbox-art') as HTMLElement, 'assault', skinById('standard'), wrap);
    this.sfx(523, 0.2, 0.03);
    window.setTimeout(() => this.sfx(784, 0.3, 0.034), 100);
    container.addEventListener('click', (event) => {
      const el = event.target as HTMLElement;
      if (el.closest('[data-unbox-close]')) {
        this.closeUnbox();
        return;
      }
      if (el.closest('[data-unbox-equip-wrap]')) {
        this.callbacks.onEquipWrap(wrap.id);
        this.refresh();
        const button = el.closest('[data-unbox-equip-wrap]') as HTMLButtonElement;
        button.textContent = 'EQUIPPED ✓';
        button.disabled = true;
        return;
      }
      if (el.closest('[data-unbox-again-wrap]')) {
        const button = el.closest('[data-unbox-again-wrap]') as HTMLButtonElement;
        button.disabled = true;
        const next = this.callbacks.onOpenWrapBox(boxId);
        if (typeof next === 'string') {
          const error = container.querySelector('[data-unbox-error]') as HTMLElement | null;
          if (error) error.textContent = next;
          button.disabled = false;
          return;
        }
        this.closeUnbox();
        this.refresh();
        this.revealWrap(next, boxId);
      }
    });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') this.closeUnbox();
    };
    this.unboxKey = onKey;
    window.addEventListener('keydown', onKey);
  }

  private previewSkin(id: string): void {
    const skin = skinById(id);
    if (!skin || skin.id === 'standard') return;
    this.selectedSkin = skin.id;
    this.lockerWeapon = skin.weapon ?? 'all';
    this.tab = 'locker';
    this.lockerView = 'skins';
    this.refresh();
  }

  private stepSkin(direction: number): void {
    const list = this.armorySkinList();
    if (list.length === 0) return;
    const current = list.findIndex((skin) => skin.id === this.activeSkin().id);
    const next = list[(current + direction + list.length) % list.length];
    this.selectedSkin = next.id;
    this.refresh();
    this.sfx(620, 0.04, 0.015);
  }



  private wrapsHtml(): string {
    const owned = this.save.ownedWraps?.length ?? 0;
    return `
      <div class="wrap-hero">
        <div>
          <span class="eyebrow">UNIVERSAL PAINT · ${owned} / ${this.wraps.length} COLLECTED</span>
          <h3>WRAP BOXES</h3>
          <p>Three exact RIVALS pools, 5 Keys each and equal odds per wrap. Every finish is universal here, so one pull can be equipped on all ten weapons.</p>
        </div>
        <div class="wrap-box-row">
          ${WRAP_BOXES.map((box) => `<button type="button" class="wrap-box-card" data-act="open-wrap" data-box="${box.id}" ${this.keys < box.keys ? 'disabled' : ''} style="--box-a:${box.accent};--box-b:${box.gradient[1]}">
            <span>${box.short}</span>
            <b>${keyGlyph()} ${box.keys}</b>
            <i>${box.pool.length} wraps · ${box.chance.toFixed(2)}% each</i>
            <em>${box.counts.Mythical} MYTHICAL · ${box.counts.Legendary} LEGENDARY</em>
          </button>`).join('')}
        </div>
      </div>
      ${this.wrapShopHtml()}
      <div class="locker-filters wrap-filters">
        <button type="button" class="filter-chip ${this.wrapRarity === 'all' ? 'on' : ''}" data-wrap-rarity="all">ALL ${this.wraps.length}</button>
        ${(['Common', 'Rare', 'Legendary', 'Mythical'] as SkinRarity[]).map((rarity) => {
          const count = this.wraps.filter((w) => w.rarity === rarity).length;
          return `<button type="button" class="filter-chip ${this.wrapRarity === rarity ? 'on' : ''}" data-wrap-rarity="${rarity}">${rarity.toUpperCase()} ${count}</button>`;
        }).join('')}
      </div>
      <div class="wrap-grid">
        ${this.visibleWraps.map((w) => this.wrapCard(w)).join('')}
      </div>`;
  }

  private wrapShopHtml(): string {
    const shop = dailyWrapShop(this.today);
    return `<section class="wrap-shop">
      <div class="wrap-shop-head">
        <div><span class="eyebrow">KEYS ONLY · ROTATES DAILY</span><h3>WRAP SHOP</h3></div>
        <i>${WRAP_SHOP_SIZE} OF ${this.wraps.length} · 44-DAY ROTATION</i>
      </div>
      <div class="wrap-shop-grid">
        ${shop.map((w) => {
          const owned = this.save.ownedWraps?.includes(w.id) ?? false;
          const price = wrapPrice(w.rarity);
          const disabled = owned || this.keys < price;
          return `<article class="wrap-shop-card" style="--s1:${w.gradient[0]};--s2:${w.gradient[1]};--rarity:${rarityColor(w.rarity)}">
            <span class="wrap-shop-swatch"><span class="wrap-swatch pattern-${w.pattern}"></span></span>
            <div><b>${esc(w.name)}</b><i>${w.rarity.toUpperCase()}</i></div>
            ${owned
              ? `<span class="wrap-shop-owned">OWNED</span>`
              : `<button type="button" class="wrap-shop-buy" data-act="buy-wrap" data-wrap-buy="${w.id}" ${disabled ? 'disabled' : ''}>${keyGlyph()} ${price}</button>`}
          </article>`;
        }).join('')}
      </div>
    </section>`;
  }

  private wrapCard(w: WrapDef): string {
    const owned = this.save.ownedWraps?.includes(w.id) ?? false;
    const equipped = this.save.equippedWrap === w.id;
    const action = equipped
      ? `<span class="skin-btn equipped">EQUIPPED</span>`
      : owned
        ? `<button type="button" class="skin-btn" data-act="equip-wrap" data-wrap="${w.id}">EQUIP</button>`
        : `<span class="wrap-source-tag">${esc(w.source)}</span>`;
    return `
      <article class="wrap-card ${owned ? 'owned' : 'locked'} ${equipped ? 'active' : ''}" style="--s1:${w.gradient[0]};--s2:${w.gradient[1]};--rarity:${rarityColor(w.rarity)}">
        <div class="wrap-art">
          <span class="wrap-swatch pattern-${w.pattern}"></span>
          <span class="wrap-initial">${esc(w.name.slice(0, 2).toUpperCase())}</span>
          <span class="skin-rarity">${w.rarity.toUpperCase()}</span>
          ${equipped ? '<span class="skin-equipped-tag">EQUIPPED</span>' : ''}
        </div>
        <div class="skin-body">
          <span class="skin-collection">${esc(w.source)}</span>
          <b>${esc(w.name)}</b>
          ${action}
        </div>
      </article>`;
  }

  private masteryHtml(): string {
    const wid = this.lockerWeapon === 'all' ? 'assault' : this.lockerWeapon;
    const weapon = WEAPONS[wid];
    const kills = this.save.mastery[wid] ?? 0;
    const seconds = this.save.weaponPlaytime?.[wid] ?? 0;
    const progress = masteryProgress(kills, seconds);
    const claimed = this.save.masteryClaimed?.[wid] ?? [];
    const contracts = contractFor(wid);
    const contractsClaimed = this.save.contractClaimed?.[wid] ?? [];
    const rewards = WEAPON_MASTERY[wid] ?? [];
    return `
      <div class="mastery-page">
        <div class="mastery-hero">
          <div class="mastery-weapon-icon">${weaponIcon(wid, 66)}</div>
          <div class="mastery-hero-copy">
            <span class="eyebrow">WEAPON CONTRACT · ${esc(weapon.name.toUpperCase())}</span>
            <h3>MASTERY LV ${progress.level}<i>/10</i></h3>
            <p>${formatCompact(kills)} eliminations · ${formatPlaytime(seconds)} equipped · ${formatCompact(progress.points)} contract points</p>
          </div>
          <div class="mastery-level-badge">${progress.level}</div>
        </div>
        <div class="mastery-progress"><i style="width:${Math.round(progress.fraction * 100)}%"></i></div>
        <div class="mastery-progress-copy"><span>${progress.level >= 10 ? 'CONTRACT COMPLETE' : `${formatCompact(progress.into)} / ${formatCompact(progress.need)} TO LV ${progress.level + 1}`}</span><span>${contractsClaimed.length} / ${contracts.length} CONTRACT REWARDS</span></div>
        <div class="mastery-section-head level-head">
          <span class="eyebrow">MASTERY LEVEL REWARDS</span>
          <h3>LEVEL TRACK · BONUS</h3>
          <p>Extra Arena rewards layered on top of the contract: keys, R$, wraps and a Glorious weapon at level 10.</p>
        </div>
        <div class="mastery-track">
          ${rewards
            .map((reward) => {
              const isClaimed = claimed.includes(reward.level);
              const unlocked = progress.level >= reward.level;
              const action = isClaimed
                ? `<i class="claimed-tag">CLAIMED</i>`
                : unlocked
                  ? `<button type="button" class="pass-claim" data-act="claim-mastery" data-weapon="${wid}" data-level="${reward.level}">CLAIM</button>`
                  : `<i class="locked-tag">LV ${reward.level}</i>`;
              return `<article class="mastery-tier ${unlocked ? 'unlocked' : ''} ${isClaimed ? 'claimed' : ''}">
                <span class="tier-num">LV ${reward.level}</span>
                <div class="tier-icon">${masteryGlyph(reward.kind)}</div>
                <b class="tier-label">${esc(reward.label)}</b>
                ${action}
              </article>`;
            })
            .join('')}
        </div>
        <div class="mastery-section-head">
          <span class="eyebrow">RIVALS CONTRACT · ${contractsClaimed.length} / ${contracts.length} CLAIMED</span>
          <h3>WEAPON CONTRACT</h3>
          <p>Every real RIVALS milestone. Playtime and eliminations are tracked separately; melee uses the half-length elimination track.</p>
        </div>
        <div class="contract-grid">
          ${this.contractColumn(wid, 'playtime', seconds, contracts, contractsClaimed)}
          ${this.contractColumn(wid, 'elims', kills, contracts, contractsClaimed)}
        </div>
        <div class="pass-note">
          <span>CONTRACT POINTS</span>
          <b>+25 per elimination</b>
          <b>+1 per minute equipped</b>
          <b>Keys + R$ from every match</b>
          <b>Glorious skin at LV 10</b>
        </div>
      </div>`;
  }

  private contractColumn(
    weaponId: WeaponId,
    track: 'playtime' | 'elims',
    current: number,
    contracts: ReturnType<typeof contractFor>,
    claimed: string[],
  ): string {
    const rows = contracts.filter((milestone) => milestone.track === track);
    const title = track === 'playtime' ? 'PLAYTIME' : 'ELIMINATIONS';
    return `<div class="contract-column">
      <div class="contract-column-head"><b>${title}</b><span>${track === 'playtime' ? 'EQUIPPED TIME' : 'LIFETIME'}</span></div>
      ${rows
        .map((milestone) => {
          const isClaimed = claimed.includes(milestone.id);
          const unlocked = current >= milestone.threshold;
          const fraction = Math.min(1, current / milestone.threshold);
          const action = isClaimed
            ? `<i class="claimed-tag">CLAIMED</i>`
            : unlocked
              ? `<button type="button" class="pass-claim" data-act="claim-contract" data-weapon="${weaponId}" data-milestone="${milestone.id}">CLAIM</button>`
              : `<i class="contract-progress">${track === 'playtime' ? formatPlaytime(current) : formatCompact(current)} / ${track === 'playtime' ? formatPlaytime(milestone.threshold) : formatCompact(milestone.threshold)}</i>`;
          return `<div class="contract-row ${unlocked ? 'unlocked' : ''} ${isClaimed ? 'claimed' : ''}" style="--contract-fill:${Math.round(fraction * 100)}%">
            <span class="contract-reward-icon">${masteryGlyph(milestone.kind === 'keys' ? 'keys' : 'wrap')}</span>
            <div class="contract-copy"><b>${esc(milestone.label)}</b><i>${esc(milestone.rewardLabel)}</i><span class="contract-bar"><em></em></span></div>
            ${action}
          </div>`;
        })
        .join('')}
    </div>`;
  }

  private storeHtml(): string {
    return `
      <section class="home-view ${this.tab === 'store' ? 'on' : ''}" data-view="store">
        <div class="view-head">
          <div>
            <span class="eyebrow">ROTATING OFFERS · ${DAILY_SHOP_SIZE} PER DAY</span>
            <h2>DAILY STORE</h2>
            <p>Four hand-picked skins, reseeded from your local date. Pass skins never appear here.</p>
          </div>
          <div class="store-clock">
            <span>NEW OFFERS IN</span>
            <b data-countdown>--:--:--</b>
            <i>RESETS AT LOCAL MIDNIGHT</i>
          </div>
        </div>
        <div class="shop-grid">
          ${this.shopIds()
            .map((id) => this.storeCard(skinById(id)))
            .join('')}
        </div>
        <div class="vault-strip">
          <div class="vault-balance">
            <span>${ticketGlyph()}</span>
            <div><small>SKIN TICKETS</small><b>${formatCompact(this.tickets)}</b></div>
          </div>
          <div class="vault-balance">
            <span>${coinGlyph()}</span>
            <div><small>COINS</small><b>${formatCompact(this.coins)}</b></div>
          </div>
          <p>Every Arena Pass tier pays out tickets or coins, and the daily drop tops you up. Reach tier 5, 10, 15 and 20 for the exclusive season skins.</p>
          <button type="button" data-home-tab="pass">EARN TICKETS →</button>
        </div>
        ${this.seasonBand('store')}
      </section>`;
  }

  private seasonBand(where: 'store' | 'pass'): string {
    const skins = PASS_REWARDS.filter((reward) => reward.skinId).map((reward) => ({
      reward,
      skin: skinById(reward.skinId!),
    }));
    return `<div class="featured-strip season-band ${where}">
      <div class="featured-copy">
        <span>${where === 'store' ? 'THE VAULT' : 'SEASON 01 REWARDS'}</span>
        <b>${where === 'store' ? 'CLOUDBREAK SET' : 'FOUR EXCLUSIVE FINISHES'}</b>
        <i>${where === 'store' ? 'Pass rewards never enter the daily rotation. Earn the set on the free track.' : 'Reach tier 5, 10, 15 and 20. Every tier is earnable — no premium pass.'}</i>
        <button type="button" data-home-tab="${where === 'store' ? 'pass' : 'locker'}">${where === 'store' ? 'OPEN THE PASS →' : 'PREVIEW IN LOCKER →'}</button>
      </div>
      <div class="featured-skins">
        ${skins
          .map(
            ({ reward, skin }) => `<button type="button" class="featured-skin" data-home-tab="pass" style="--s1:${skin.gradient[0]};--s2:${skin.gradient[1]}">
              <span>TIER ${reward.tier}</span>
              <b>${esc(skin.name)}</b>
              <i>${skin.rarity.toUpperCase()}</i>
              ${skinGun(skin, 54)}
            </button>`,
          )
          .join('')}
      </div>
    </div>`;
  }

  private storeCard(skin: SkinDef): string {
    const owned = this.owned(skin.id);
    const bought = this.isBoughtToday(skin.id);
    let action: string;
    if (owned) {
      action = this.save.equippedSkin === skin.id
        ? `<span class="skin-btn equipped">EQUIPPED</span>`
        : `<button type="button" class="skin-btn" data-act="equip-skin" data-skin="${skin.id}">EQUIP</button>`;
    } else if (bought) {
      action = `<span class="skin-btn equipped">PURCHASED · EQUIP IN LOCKER</span>`;
    } else {
      action = `<button type="button" class="skin-btn buy" data-act="buy-skin" data-skin="${skin.id}" ${this.canAfford(skin) ? '' : 'disabled'}>${this.priceLabel(skin)}</button>`;
    }
    return `
      <article class="skin-card store-card ${owned ? 'owned' : ''}" style="--s1:${skin.gradient[0]};--s2:${skin.gradient[1]};--rarity:${rarityColor(skin.rarity)}">
        <div class="skin-art tall">
          <span class="store-badge">TODAY ONLY</span>
          <span class="skin-finish ${finishClass(skin)}"></span>
          ${skinGun(skin, 118)}
          <span class="skin-shine"></span>
          <span class="skin-rarity">${skin.rarity.toUpperCase()}</span>
        </div>
        <div class="skin-body">
          <span class="skin-collection">${esc(skin.collection)}</span>
          <b>${esc(skin.name)}</b>
          <i>${esc(skin.tagline)}</i>
          <div class="store-buy-row">${action}</div>
        </div>
      </article>`;
  }

  private passHtml(p: ReturnType<typeof passProgress>): string {
    return `
      <section class="home-view ${this.tab === 'pass' ? 'on' : ''}" data-view="pass">
        <div class="view-head">
          <div>
            <span class="eyebrow">FREE TRACK · NO PREMIUM CURRENCY</span>
            <h2>ARENA PASS</h2>
            <p>Season 01 · Cloudbreak. XP comes from eliminations, wins and the daily drop — every tier is earnable in-game.</p>
          </div>
          <div class="pass-big">
            <small>YOUR TIER</small>
            <b>${p.tier}<i>/${PASS_TIERS}</i></b>
            <span>${p.tier >= PASS_TIERS ? 'ALL TIERS UNLOCKED' : `${p.into} / ${p.need} XP`}</span>
          </div>
        </div>
        <div class="pass-progress"><i style="width:${Math.round(p.fraction * 100)}%"></i></div>
        <div class="pass-track">
          ${PASS_REWARDS.map((reward) => this.passTierCard(reward, p.tier)).join('')}
        </div>
        <div class="pass-note">
          <span>HOW TO EARN XP</span>
          <b>+18 per elimination</b>
          <b>+150 per win</b>
          <b>+55 per loss</b>
          <b>+100 daily drop</b>
        </div>
        ${this.seasonBand('pass')}
      </section>`;
  }

  private passTierCard(reward: PassReward, currentTier: number): string {
    const unlocked = currentTier >= reward.tier;
    const claimed = this.save.claimedTiers.includes(reward.tier);
    const skin = reward.skinId ? skinById(reward.skinId) : null;
    const action = claimed
      ? `<i class="claimed-tag">CLAIMED</i>`
      : unlocked
        ? `<button type="button" class="pass-claim" data-act="claim-tier" data-tier="${reward.tier}">CLAIM</button>`
        : `<i class="locked-tag">${reward.tier - currentTier} TIER${reward.tier - currentTier === 1 ? '' : 'S'} AWAY</i>`;
    return `
      <article class="pass-tier ${unlocked ? 'unlocked' : ''} ${claimed ? 'claimed' : ''} ${skin ? 'skin-tier' : ''}" style="${skin ? `--s1:${skin.gradient[0]};--s2:${skin.gradient[1]}` : ''}">
        <span class="tier-num">TIER ${reward.tier}</span>
        <div class="tier-icon ${skin ? 'skin-mini' : ''}">
          ${skin ? `${weaponIcon('assault', 54)}<span class="mini-shine"></span>` : rewardGlyph(reward)}
        </div>
        <b class="tier-label">${esc(reward.label)}</b>
        ${action}
      </article>`;
  }

  /* ---------------------------------------------------------------------- */
  /* Behaviour                                                              */
  /* ---------------------------------------------------------------------- */

  private bind(): void {
    this.root.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      const tabEl = target.closest('[data-home-tab]') as HTMLElement | null;
      if (tabEl) {
        const tab = tabEl.dataset.homeTab as HomeTab | undefined;
        if (tab === 'play' || tab === 'locker' || tab === 'store' || tab === 'cases' || tab === 'pass') {
          this.setTab(tab);
        }
        return;
      }

      const armoryEl = target.closest('[data-armory]') as HTMLElement | null;
      if (armoryEl) {
        const view = armoryEl.dataset.armory;
        if (view === 'skins' || view === 'cases' || view === 'wraps' || view === 'mastery') {
          this.openArmory(view);
          this.sfx(700, 0.04, 0.015);
        }
        return;
      }

      const casePickEl = target.closest('[data-case-select]') as HTMLElement | null;
      if (casePickEl) {
        const id = casePickEl.dataset.caseSelect;
        if (id && SKIN_CASES.some((def) => def.id === id)) {
          this.selectedCase = id;
          this.caseFilter = 'all';
          this.refresh();
          this.sfx(560, 0.05, 0.018);
        }
        return;
      }

      const caseFilterEl = target.closest('[data-case-filter]') as HTMLElement | null;
      if (caseFilterEl) {
        const value = caseFilterEl.dataset.caseFilter;
        this.caseFilter = value === 'Common' || value === 'Rare' || value === 'Legendary' ? value : 'all';
        this.refresh();
        return;
      }

      const previewEl = target.closest('[data-skin-preview]') as HTMLElement | null;
      if (previewEl) {
        const id = previewEl.dataset.skinPreview;
        if (id) this.previewSkin(id);
        return;
      }

      const skinPickEl = target.closest('[data-skin-select]') as HTMLElement | null;
      if (skinPickEl) {
        const id = skinPickEl.dataset.skinSelect;
        if (id) {
          this.selectedSkin = id;
          this.refresh();
          this.sfx(660, 0.035, 0.012);
        }
        return;
      }

      const skinStepEl = target.closest('[data-skin-step]') as HTMLElement | null;
      if (skinStepEl) {
        this.stepSkin(Number(skinStepEl.dataset.skinStep) > 0 ? 1 : -1);
        return;
      }

      const wrapPickEl = target.closest('[data-wrap-select]') as HTMLElement | null;
      if (wrapPickEl) {
        const id = wrapPickEl.dataset.wrapSelect;
        if (id) {
          this.selectedWrap = id;
          this.refresh();
          this.sfx(600, 0.035, 0.012);
        }
        return;
      }

      const wrapPanelEl = target.closest('[data-wrap-panel]') as HTMLElement | null;
      if (wrapPanelEl) {
        this.wrapPanel = wrapPanelEl.dataset.wrapPanel === 'shop' ? 'shop' : 'collection';
        this.refresh();
        return;
      }

      const lockerEl = target.closest('[data-locker]') as HTMLElement | null;
      if (lockerEl) {
        const view = lockerEl.dataset.locker as LockerView | undefined;
        if (view === 'skins' || view === 'wraps' || view === 'mastery') {
          this.lockerView = view;
          this.refresh();
        }
        return;
      }

      const wrapFilterEl = target.closest('[data-wrap-rarity]') as HTMLElement | null;
      if (wrapFilterEl) {
        const rarity = wrapFilterEl.dataset.wrapRarity;
        this.wrapRarity = rarity === 'Common' || rarity === 'Rare' || rarity === 'Epic' || rarity === 'Legendary' || rarity === 'Mythical' ? rarity : 'all';
        this.refresh();
        return;
      }

      const filterEl = target.closest('[data-locker-weapon]') as HTMLElement | null;
      if (filterEl) {
        const weapon = filterEl.dataset.lockerWeapon;
        this.lockerWeapon = weapon === 'all' || (weapon && WEAPONS[weapon as WeaponId]) ? (weapon as WeaponId | 'all') : 'all';
        this.selectedSkin = '';
        this.refresh();
        return;
      }

      const actionEl = target.closest('[data-act]') as HTMLButtonElement | null;
      if (!actionEl || actionEl.disabled) return;
      switch (actionEl.dataset.act) {
        case 'duel':
          this.callbacks.onDuel();
          break;
        case 'play':
          this.callbacks.onPlay();
          break;
        case 'online':
          this.callbacks.onOnline();
          break;
        case 'theatre':
          this.callbacks.onTheatre();
          break;
        case 'settings':
          this.callbacks.onSettings();
          break;
        case 'loadout':
          this.callbacks.onLoadout();
          break;
        case 'find-case': {
          const id = actionEl.dataset.skin;
          if (!id) break;
          const skin = skinById(id);
          const caseId = this.caseForSkin(skin);
          if (!caseId) break;
          this.selectedCase = caseId;
          this.caseFilter = 'all';
          this.tab = 'cases';
          this.refresh();
          this.toast(`SHOWING ${skin.name.toUpperCase()} IN ${caseById(caseId)?.name ?? 'CASES'}`);
          break;
        }
        case 'equip-skin': {
          const id = actionEl.dataset.skin;
          if (id) {
            this.callbacks.onEquipSkin(id, this.lockerWeapon);
            this.refresh();
            this.toast(`${skinById(id).name} equipped`);
          }
          break;
        }
        case 'buy-skin': {
          const id = actionEl.dataset.skin;
          if (id) {
            const message = this.callbacks.onBuySkin(id);
            this.refresh();
            this.toast(message);
          }
          break;
        }
        case 'claim-tier': {
          const tier = Number(actionEl.dataset.tier);
          if (Number.isFinite(tier)) {
            const message = this.callbacks.onClaimPassTier(tier);
            this.refresh();
            this.toast(message);
          }
          break;
        }
        case 'claim-daily': {
          const message = this.callbacks.onClaimDaily();
          this.refresh();
          this.toast(message);
          break;
        }
        case 'equip-wrap': {
          const id = actionEl.dataset.wrap;
          if (id) {
            this.callbacks.onEquipWrap(id);
            this.refresh();
            this.toast('WRAP EQUIPPED');
          }
          break;
        }
        case 'buy-wrap': {
          const id = actionEl.dataset.wrapBuy;
          if (id) {
            const result = this.callbacks.onBuyWrap(id);
            this.refresh();
            this.toast(result);
          }
          break;
        }
        case 'open-wrap': {
          const boxId = (target.closest('[data-box]') as HTMLElement | null)?.dataset.box ?? 'box1';
          const result = this.callbacks.onOpenWrapBox(boxId);
          if (typeof result === 'string') {
            this.toast(result);
          } else {
            this.refresh();
            this.revealWrap(result, boxId);
          }
          break;
        }
        case 'open-case': {
          const caseId = actionEl.dataset.case;
          const pay = (actionEl.dataset.pay ?? 'robux') as 'robux' | 'tickets' | 'credit';
          if (!caseId) break;
          const result = this.callbacks.onOpenCase(caseId, pay);
          if (typeof result === 'string') {
            this.toast(result);
            this.refresh();
          } else {
            this.refresh();
            this.revealCase(result, pay);
          }
          break;
        }
        case 'buy-case-bundle': {
          const message = this.callbacks.onBuyCaseBundle();
          this.refresh();
          this.toast(message);
          break;
        }
        case 'claim-contract': {
          const weaponId = actionEl.dataset.weapon;
          const milestoneId = actionEl.dataset.milestone;
          if (weaponId && milestoneId) {
            const message = this.callbacks.onClaimContract(weaponId, milestoneId);
            this.refresh();
            this.toast(message);
          }
          break;
        }
        case 'claim-mastery': {
          const weaponId = actionEl.dataset.weapon;
          const level = Number(actionEl.dataset.level);
          if (weaponId && Number.isFinite(level)) {
            const message = this.callbacks.onClaimMastery(weaponId, level);
            this.refresh();
            this.toast(message);
          }
          break;
        }
      }
    });
  }

  private toast(message: string): void {
    const el = this.root.querySelector('#homeToast') as HTMLElement | null;
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => el.classList.remove('show'), 2600);
  }

  private tickClock(): void {
    const now = new Date();
    const today = dayStamp(now);
    if (today !== this.today) {
      this.today = today;
      this.callbacks.onNewDay();
      this.refresh();
      return;
    }
    const text = formatCountdown(msUntilReset(now));
    for (const el of Array.from(this.root.querySelectorAll('[data-countdown]')) as HTMLElement[]) {
      if (el.textContent !== text) el.textContent = text;
    }
  }

  destroy(): void {
    this.tab = 'play';
    this.showcase?.dispose();
    this.showcase = null;
    this.closeUnbox();
    window.clearInterval(this.clockTimer);
    window.clearTimeout(this.toastTimer);
    const screen = this.root.closest('.screen') as HTMLElement | null;
    screen?.classList.remove('armory-screen');
    this.root.innerHTML = '';
    this.root.classList.remove('home-root', 'armory-open');
  }
}

/* -------------------------------------------------------------------------- */
/* UI audio                                                                   */
/* -------------------------------------------------------------------------- */

let uiAudioContext: AudioContext | null = null;

/** Lazily create one context; browsers only allow it after a user gesture. */
function uiAudio(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null;
  try {
    uiAudioContext ??= new AudioContext();
    return uiAudioContext;
  } catch {
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/* Small glyphs                                                               */
/* -------------------------------------------------------------------------- */

function finishClass(skin: SkinDef): string {
  if (skin.finish) return `finish-${skin.finish}`;
  switch (skin.collection) {
    case 'Cloudbreak':
      return 'finish-hex';
    case 'Redline':
      return 'finish-chevron';
    case 'Northwind':
      return 'finish-frost';
    case 'Forgeline':
      return 'finish-ember';
    case 'Nightfall':
      return 'finish-stars';
    default:
      return '';
  }
}

const CARD_WEAPON: Record<string, WeaponId> = {
  standard: 'assault',
  ion: 'energy',
  toxic: 'shotgun',
  aurora: 'sniper',
  obsidian: 'assault',
  crimson: 'burst',
  void: 'sniper',
  frost: 'handgun',
  chrome: 'revolver',
  molten: 'shotgun',
  midnight: 'sniper',
  ronin: 'knife',
  starfall: 'energy',
  cloud: 'assault',
};

function skinInk(skin: SkinDef): string {
  return `#${skin.palette.goldLight.toString(16).padStart(6, '0')}`;
}

function skinGun(skin: SkinDef, size: number, weaponOverride?: WeaponId): string {
  const trim = `#${skin.palette.gold.toString(16).padStart(6, '0')}`;
  const body = `#${skin.palette.ceramic.toString(16).padStart(6, '0')}`;
  const weapon = weaponOverride ?? skin.weapon ?? CARD_WEAPON[skin.id] ?? 'assault';
  return `<span class="skin-gun" style="--gun-trim:${trim};--gun-body:${body};--gun-glow:${skin.gradient[0]}">
    <span class="gun-layer gun-body">${skinWeaponIcon(skin, size, weapon)}</span>
    <span class="gun-layer gun-trim">${skinWeaponIcon(skin, size, weapon)}</span>
  </span>`;
}

function wrapGun(wrap: WrapDef, size: number): string {
  const hex = (value: number): string => `#${value.toString(16).padStart(6, '0')}`;
  return `<span class="skin-gun" style="--gun-trim:${hex(wrap.accent)};--gun-body:${hex(wrap.body)};--gun-glow:${hex(wrap.glow)}">
    <span class="gun-layer gun-body">${weaponIcon('assault', size)}</span>
    <span class="gun-layer gun-trim">${weaponIcon('assault', size)}</span>
  </span>`;
}

function keyGlyph(): string {
  return `<i class="cur cur-key" aria-hidden="true">⚿</i>`;
}

function robuxGlyph(): string {
  return `<i class="cur cur-robux" aria-hidden="true">R$</i>`;
}

function masteryGlyph(kind: string): string {
  if (kind === 'wrap') return '<span class="rw rw-wrap">▧</span>';
  if (kind === 'skin') return '<span class="rw rw-skin">✦</span>';
  if (kind === 'robux') return '<span class="rw rw-robux">R$</span>';
  return '<span class="rw rw-key">⚿</span>';
}

function coinGlyph(): string {
  return `<i class="cur cur-coin" aria-hidden="true">◆</i>`;
}

function ticketGlyph(): string {
  return `<i class="cur cur-ticket" aria-hidden="true">▤</i>`;
}

function rewardGlyph(reward: PassReward): string {
  if (reward.kind === 'tickets') return `<span class="rw rw-ticket">▤</span>`;
  if (reward.kind === 'coins') return `<span class="rw rw-coin">◆</span>`;
  return `<span class="rw rw-skin">✦</span>`;
}

function formatPlaytime(seconds: number): string {
  const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}
