import type { GameSettings, WeaponId, WeaponSlot } from '../core/types';
import type { SaveData } from '../core/settings';
import {
  BIND_ROWS,
  DEFAULT_BINDS,
  RESERVED_BINDS,
  keyLabel,
  keyToCode,
  withBind,
  type BindAction,
  type KeyBinds,
} from '../core/binds';
import { MELEE_IDS, PRIMARY_IDS, SECONDARY_IDS, UTILITY_IDS, WEAPONS } from '../weapons/data';
import { weaponIcon } from './icons';
import { HomePanel } from './home';
import type { CaseOpenCurrency, CaseOpenResult, WrapOpenResult } from '../core/armory';

/** One colour per weapon, matched to its factory finish in the viewmodel. */
const WEAPON_ACCENT: Record<string, string> = {
  assault: '#f3ca62', burst: '#5fd7ff', sniper: '#c8d98a', shotgun: '#ff8a2a', shorty: '#d8a85a',
  handgun: '#ff5a5f', revolver: '#ffb347', uzi: '#ff5a5f', wildcat: '#ff6a5f', permafrost: '#9fe8ff',
  energy: '#b98cff', energyRifle: '#b98cff', exogun: '#a78bfa', distortion: '#c4b5fd', freezeRay: '#bdf0ff',
  flareGun: '#ff7a3a', minigun: '#d4ad33', flamethrower: '#ff8a2a', bow: '#d8b878', crossbow: '#c9a06a',
  paintball: '#ff6aa0', rpg: '#9aa86a', grenadeLauncher: '#c8b050', slingshot: '#ff6a5f',
  katana: '#e8eef6', knife: '#dfe6f0', daggers: '#dfe6f0', gunblade: '#e8eef6', battleAxe: '#e8eef6',
  chainsaw: '#ff6a4a', spear: '#dfe6f0', scythe: '#c8e08a', maul: '#e8eef6', trowel: '#dfe6f0',
  fists: '#c4b5fd', grenade: '#a3b86a', flashbang: '#dfe6f0', molotov: '#ff8a2a', smoke: '#a3b86a',
  medkit: '#ff6a6a', jumpPad: '#67e8f9', grappler: '#67e8f9', warper: '#c4b5fd', warpstone: '#c4b5fd',
  satchel: '#a3b86a', tripmine: '#c4b5fd', riotShield: '#9fe8ff', warHorn: '#ffd27a', spray: '#ff6aa0',
};

function weaponAccent(id: WeaponId): string {
  return WEAPON_ACCENT[id] ?? '#ffd447';
}

export type ScreenName =
  | 'main'
  | 'pause'
  | 'settings'
  | 'loadout'
  | 'death'
  | 'duel'
  | 'online'
  | 'onlinePause';

export interface MenuCallbacks {
  onPlay: () => void;
  onDuel: () => void;
  onDuelRematch: () => void;
  onSettings: (patch: Partial<GameSettings>) => void;
  onBinds: (binds: KeyBinds) => void;
  onLoadout: (slot: WeaponSlot, id: WeaponId) => void;
  onTheatre: () => void;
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
  onNewDay: () => void;
  onOnlineP2PHost: (name: string) => void;
  onOnlineP2PJoin: (name: string, invite: string) => void;
  onOnlineP2PAnswer: (answer: string) => void;
  onNetHost: (url: string, name: string) => void;
  onNetJoin: (url: string, name: string, code: string) => void;
  onNetBack: () => void;
  onOnlineResume: () => void;
  onOnlineForfeit: () => void;
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
  onRespawn: () => void;
}

export interface ScoreRow {
  name: string;
  kills: number;
  deaths: number;
  score: number;
  you: boolean;
  alive: boolean;
}

interface RangeRow {
  key: keyof GameSettings;
  label: string;
  min: number;
  max: number;
  step: number;
  hint?: string;
  format?: (v: number) => string;
}

const RANGE_ROWS: RangeRow[] = [
  { key: 'sensitivity', label: 'Sensitivity', min: 0.1, max: 3, step: 0.05, hint: 'Mouse look speed. Rivals players usually sit around 0.8–1.4.', format: (v) => v.toFixed(2) },
  { key: 'adsSensitivity', label: 'ADS sensitivity', min: 0.3, max: 1.6, step: 0.05, hint: 'Multiplier while aiming down sights.', format: (v) => `×${v.toFixed(2)}` },
  { key: 'fov', label: 'Field of view', min: 70, max: 120, step: 1, hint: 'Rivals default is 100. 90–100 for duels, 105–110 for open arenas.', format: (v) => `${v}°` },
  { key: 'crosshairGap', label: 'Crosshair gap', min: 0, max: 14, step: 1, format: (v) => `${v}px` },
  { key: 'crosshairThickness', label: 'Crosshair thickness', min: 1, max: 4, step: 1, format: (v) => `${v}px` },
  { key: 'masterVolume', label: 'Master volume', min: 0, max: 1, step: 0.01, format: (v) => `${Math.round(v * 100)}%` },
  { key: 'sfxVolume', label: 'SFX volume', min: 0, max: 1, step: 0.01, format: (v) => `${Math.round(v * 100)}%` },
];

const TOGGLE_ROWS: Array<{ key: keyof GameSettings; label: string; hint?: string }> = [
  { key: 'autoSprint', label: 'Auto sprint', hint: 'Always sprint like every Rivals player does.' },
  { key: 'easySlide', label: 'Easy slide', hint: 'Tap crouch while running to slide.' },
  { key: 'dynamicCrosshair', label: 'Dynamic crosshair', hint: 'Gap follows your weapon spread.' },
  { key: 'crosshairDot', label: 'Crosshair dot' },
  { key: 'crosshairOutline', label: 'Crosshair outline', hint: 'Keeps the reticle readable on white walls.' },
  { key: 'cameraShake', label: 'Camera shake' },
  { key: 'viewmodelSway', label: 'Viewmodel sway' },
  { key: 'showDamageNumbers', label: 'Damage numbers' },
  { key: 'damageFlash', label: 'Damage flashing' },
  { key: 'showBlood', label: 'Show blood' },
  { key: 'showFps', label: 'Show FPS / ping' },
  { key: 'showScoreboardHints', label: 'Show hotkey hints' },
  { key: 'invertY', label: 'Invert Y axis' },
  { key: 'botsEnabled', label: 'Duel bots', hint: 'Turn off for a pure shooting range.' },
];

export class Menus {
  private root: HTMLElement;
  private layer: HTMLElement;
  private callbacks: MenuCallbacks;
  private settings: GameSettings;
  private save: SaveData;
  private screens: Record<string, HTMLElement> = {};
  private returnScreen: ScreenName = 'main';
  private current: ScreenName | 'none' = 'none';
  private scoreOpen = false;
  private scoreEl: HTMLElement;
  private home: HomePanel;
  /** Action waiting for its new key, or null when no row is listening. */
  private rebinding: BindAction | null = null;

  constructor(root: HTMLElement, settings: GameSettings, save: SaveData, callbacks: MenuCallbacks) {
    this.root = root;
    this.settings = settings;
    this.save = save;
    this.callbacks = callbacks;

    this.layer = document.createElement('div');
    this.layer.className = 'menu-layer';
    this.layer.innerHTML = this.templates();
    root.appendChild(this.layer);
    for (const el of Array.from(this.layer.querySelectorAll('.screen')) as HTMLElement[]) {
      if (el.id) this.screens[el.id.replace('scr-', '')] = el;
    }
    this.scoreEl = this.layer.querySelector('#scr-score') as HTMLElement;
    this.home = new HomePanel(
      this.layer.querySelector('#homeRoot') as HTMLElement,
      settings,
      save,
      {
        onPlay: () => callbacks.onPlay(),
        onDuel: () => callbacks.onDuel(),
        onOnline: () => this.show('online'),
        onTheatre: () => callbacks.onTheatre(),
        onSettings: () => this.show('settings', 'main'),
        onLoadout: () => this.show('loadout', 'main'),
        onBuySkin: (id) => callbacks.onBuySkin(id),
        onEquipSkin: (id, weapon) => callbacks.onEquipSkin(id, weapon),
        onEquipWrap: (id) => callbacks.onEquipWrap(id),
        onBuyWrap: (id) => callbacks.onBuyWrap(id),
        onOpenWrapBox: (boxId) => callbacks.onOpenWrapBox(boxId),
        onOpenCase: (caseId, payWith) => callbacks.onOpenCase(caseId, payWith),
        onBuyCaseBundle: () => callbacks.onBuyCaseBundle(),
        onClaimMastery: (weaponId, level) => callbacks.onClaimMastery(weaponId, level),
        onClaimContract: (weaponId, milestoneId) => callbacks.onClaimContract(weaponId, milestoneId),
        onClaimPassTier: (tier) => callbacks.onClaimPassTier(tier),
        onClaimDaily: () => callbacks.onClaimDaily(),
        onNewDay: () => callbacks.onNewDay(),
      },
    );
    this.bind();
    this.syncSettings();
    this.syncLoadout();
    // Capture phase: a row that is waiting for a key owns the keyboard, so the
    // game cannot pause or jump underneath it.
    window.addEventListener('keydown', this.onRebindKey, true);
  }

  get isOpen(): boolean {
    return this.current !== 'none';
  }

  get screen(): string {
    return this.current;
  }

  private templates(): string {
    const range = (r: RangeRow): string => `
      <div class="setting">
        <label>${r.label}</label>
        <output data-out="${String(r.key)}">–</output>
        <input type="range" data-key="${String(r.key)}" data-kind="range" min="${r.min}" max="${r.max}" step="${r.step}" />
        ${r.hint ? `<span class="hint">${r.hint}</span>` : ''}
      </div>`;

    const toggle = (t: { key: keyof GameSettings; label: string; hint?: string }): string => `
      <div class="setting">
        <label>${t.label}</label>
        <button class="toggle" data-key="${String(t.key)}" data-kind="toggle" aria-label="${t.label}"></button>
        ${t.hint ? `<span class="hint">${t.hint}</span>` : ''}
      </div>`;

    const statLine = (label: string, value: string): string =>
      `<div class="wc-stat"><span>${label}</span><b>${value}</b></div>`;

    const card = (slot: WeaponSlot, id: WeaponId): string => {
      const w = WEAPONS[id];
      return `
        <button class="weapon-card" data-slot="${slot}" data-weapon="${id}" style="--wacc:${weaponAccent(id)}">
          <span class="wc-cost">${w.keys === 0 ? 'FREE' : `${w.keys} KEYS`}</span>
          <div class="wc-top">
            <span class="wc-icon">${weaponIcon(id, 64)}</span>
            <span class="wc-name">${w.name}</span>
          </div>
          <div class="wc-desc">${w.description}</div>
          <div class="wc-stats">
            ${statLine(w.ranged ? 'Damage' : 'Melee', w.ranged ? (w.id === 'shotgun' ? `${w.damage}×${w.pellets}` : `${w.damage}`) : `${w.damage}`)}
            ${statLine('Fire rate', `${(1 / w.fireDelay).toFixed(1)}/s`)}
            ${statLine('Ammo', Number.isFinite(w.magSize) ? `${w.magSize} / ${w.reserve}` : '∞')}
            ${statLine('Move', `${w.moveMult >= 1 ? '+' : ''}${Math.round((w.moveMult - 1) * 100)}%`)}
          </div>
        </button>`;
    };

    const groupTitle = (group: string) =>
      `<div class="binds-group">${group}</div>`;

    const bindRow = (row: (typeof BIND_ROWS)[number]): string => `
      <div class="bind-row">
        <span>${row.label}</span>
        <button type="button" class="bind-key" data-bind="${row.action}" aria-label="Change the ${row.label} key">${keyLabel(this.settings.keybinds[row.action] ?? '')}</button>
      </div>`;

    const bindGroups = (['Movement', 'Weapons', 'Interface'] as const)
      .map((group) =>
        `<div class="binds-col">${groupTitle(group)}${BIND_ROWS.filter((r) => r.group === group)
          .map(bindRow)
          .join('')}</div>`,
      )
      .join('');

    return `
      <!-- MAIN -->
      <div class="screen has-art" id="scr-main">
        <div class="menu-bg" aria-hidden="true"><img src="./art/home-bg.jpg" alt="" /><i></i></div>
        <div id="homeRoot"></div>
      </div>

      <!-- PAUSE -->
      <div class="screen" id="scr-pause">
        <div class="screen-inner" style="display:flex;justify-content:center">
          <div class="panel pause-card">
            <h2>PAUSED</h2>
            <p>Your session is still live. Bots are frozen while this menu is open.</p>
            <div class="pause-stats" id="pauseStats">
              <div class="pause-stat"><span>Eliminations</span><b data-ps="kills">0</b></div>
              <div class="pause-stat"><span>Accuracy</span><b data-ps="acc">—</b></div>
              <div class="pause-stat"><span>Best TTK</span><b data-ps="ttk">—</b></div>
            </div>
            <div class="menu-actions" style="max-width:none;margin-top:10px">
              <button class="btn btn-primary" data-act="resume">Resume</button>
              <div class="btn-row">
                <button class="btn btn-ghost btn-small" data-act="loadout-pause" style="flex:1">Loadout</button>
                <button class="btn btn-ghost btn-small" data-act="settings-pause" style="flex:1">Settings</button>
                <button class="btn btn-ghost btn-small" data-act="theatre" style="flex:1">Theatre</button>
              </div>
              <div class="btn-row">
                <button class="btn btn-ghost btn-small" data-act="restart" style="flex:1">Restart session</button>
                <button class="btn btn-ghost btn-small" data-act="quit" style="flex:1">Main menu</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ONLINE LOBBY -->
      <div class="screen" id="scr-online">
        <div class="screen-inner online-shell">
          <div class="online-head">
            <button class="online-back" data-act="net-back" aria-label="Back">←</button>
            <div class="online-title">
              <span class="duel-kicker">STATIC-SITE READY · WEBRTC</span>
              <h2>ONLINE 1V1</h2>
            </div>
            <div class="online-mode-switch">
              <button class="on" data-net-mode="p2p">DIRECT P2P</button>
              <button data-net-mode="relay">RELAY</button>
            </div>
          </div>
          <p class="online-sub">Direct is truly peer-to-peer: no game server, no subscription and no server to keep alive. It works from a static GitHub&nbsp;Pages build — trade one code each way and play.</p>

          <section class="net-panel" data-net-panel="p2p">
            <label class="net-field"><span>CALLSIGN</span><input id="netName" maxlength="14" autocomplete="off" spellcheck="false" /></label>
            <div class="p2p-grid">
              <div class="p2p-half">
                <h3>HOST</h3>
                <p>Generate an invite, send it to your rival, then paste their reply.</p>
                <button class="btn btn-primary btn-small" data-act="p2p-host">CREATE INVITE</button>
                <label class="code-field">
                  <span>1 · SEND THIS INVITE</span>
                  <textarea id="p2pInvite" readonly spellcheck="false" placeholder="Your invite code appears here"></textarea>
                  <button type="button" class="net-copy" data-act="copy-invite">COPY</button>
                </label>
                <label class="code-field">
                  <span>2 · PASTE THEIR REPLY</span>
                  <textarea id="p2pAnswerIn" spellcheck="false" placeholder="Paste your rival's reply code"></textarea>
                </label>
                <button class="btn btn-ghost btn-small" data-act="p2p-answer">START MATCH</button>
              </div>
              <div class="p2p-or"><span>OR</span></div>
              <div class="p2p-half">
                <h3>JOIN</h3>
                <p>Paste the host's invite, then send your reply code back to them.</p>
                <label class="code-field">
                  <span>1 · PASTE THE INVITE</span>
                  <textarea id="p2pInviteIn" spellcheck="false" placeholder="Paste the host's invite code"></textarea>
                </label>
                <button class="btn btn-primary btn-small" data-act="p2p-join">GENERATE REPLY</button>
                <label class="code-field">
                  <span>2 · SEND THIS REPLY</span>
                  <textarea id="p2pAnswerOut" readonly spellcheck="false" placeholder="Your reply code appears here"></textarea>
                  <button type="button" class="net-copy" data-act="copy-answer">COPY</button>
                </label>
              </div>
            </div>
            <div class="net-status" id="netStatus">PICK HOST OR JOIN</div>
            <div class="net-room" id="netRoom" hidden>
              <span>DIRECT SESSION</span><b id="netRoomCode">P2P</b>
              <button class="net-copy" data-act="net-copy">COPY</button>
            </div>
          </section>

          <section class="net-panel relay-panel" data-net-panel="relay" hidden>
            <div class="relay-head"><h3>RELAY ROOM</h3><p>Server-arbitrated rooms through a Node relay. Use this when you want a four-character code instead of copy-paste signalling.</p></div>
            <label class="net-field"><span>RELAY</span><input id="netUrl" spellcheck="false" autocomplete="off" /></label>
            <label class="net-field"><span>CALLSIGN</span><input id="netRelayName" maxlength="14" autocomplete="off" spellcheck="false" /></label>
            <div class="net-actions">
              <button class="btn btn-primary btn-small" data-act="net-host">HOST ROOM</button>
              <div class="net-join">
                <input id="netCode" placeholder="CODE" maxlength="4" autocomplete="off" spellcheck="false" />
                <button class="btn btn-ghost btn-small" data-act="net-join">JOIN</button>
              </div>
            </div>
            <p class="relay-note">Self-host <code>server/index.mjs</code> and point the field at its WSS URL. Rooms hold exactly two players.</p>
          </section>

          <div class="online-foot">
            <span>DIRECT uses WebRTC with a public STUN lookup. A strict symmetric NAT can block it; fall back to the relay in that case.</span>
            <button class="btn btn-ghost btn-small" data-act="net-back">BACK TO LOBBY</button>
          </div>
        </div>
      </div>

      <!-- ONLINE MATCH MENU -->
      <div class="screen" id="scr-onlinePause">
        <div class="screen-inner" style="display:flex;justify-content:center">
          <div class="panel pause-card online-menu-card">
            <div class="duel-kicker">ONLINE DUEL · LIVE</div>
            <h2>MATCH MENU</h2>
            <p>The match does not pause. Your opponent can still move while this menu is open.</p>
            <div class="menu-actions" style="max-width:none;margin-top:12px">
              <button class="btn btn-primary" data-act="online-resume">RESUME</button>
              <button class="btn btn-ghost btn-small" data-act="online-forfeit" style="color:#ff7a70">FORFEIT MATCH</button>
            </div>
          </div>
        </div>
      </div>

      <!-- DUEL RESULT -->
      <div class="screen" id="scr-duel">
        <div class="screen-inner" style="display:flex;justify-content:center">
          <div class="panel pause-card duel-card">
            <div class="duel-kicker" id="duelKicker">1V1 DUEL · FIRST TO 5</div>
            <h2 id="duelResult">VICTORY</h2>
            <div class="duel-final">
              <div class="duel-final-side you"><span>YOU</span><b id="duelYou">5</b></div>
              <div class="duel-final-mid"><span>SET</span><b id="duelSetTarget">5</b></div>
              <div class="duel-final-side"><span id="duelThemLabel">BOT</span><b id="duelThem">0</b></div>
            </div>
            <p id="duelSub">Every round reset; every kill on the tape.</p>
            <div class="menu-actions" style="max-width:none;margin-top:14px">
              <button class="btn btn-primary" data-act="duel-rematch" id="duelRematch">REMATCH</button>
              <div class="btn-row">
                <button class="btn btn-ghost btn-small" data-act="quit" style="flex:1">Main menu</button>
                <button class="btn btn-ghost btn-small" data-act="theatre" style="flex:1">Theatre</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- SETTINGS -->
      <div class="screen" id="scr-settings">
        <div class="screen-inner">
          <div class="panel">
            <h2 style="font-size:12px;letter-spacing:3px;color:#ffc531;font-weight:900;margin-bottom:14px">SETTINGS</h2>
            <div class="settings-grid">
              <div class="settings-col">
                ${RANGE_ROWS.map(range).join('')}
                <div class="setting">
                  <label>Crosshair colour</label>
                  <input type="color" data-key="crosshairColor" data-kind="color" />
                  <span class="hint">Cyan or green reads best on the white tiles.</span>
                </div>
              </div>
              <div class="settings-col">
                ${TOGGLE_ROWS.map(toggle).join('')}
                <div class="setting">
                  <label>Bot difficulty</label>
                  <select class="select" data-key="botDifficulty" data-kind="select">
                    <option value="0">Rookie</option>
                    <option value="1">Easy</option>
                    <option value="2">Rivals player</option>
                    <option value="3">Diamond</option>
                  </select>
                  <span class="hint">Applies immediately.</span>
                </div>
                <div class="setting">
                  <label>Bot count</label>
                  <select class="select" data-key="botCount" data-kind="select">
                    <option value="1">1</option><option value="2">2</option>
                    <option value="3">3</option><option value="4">4</option>
                    <option value="5">5</option><option value="6">6</option>
                  </select>
                  <span class="hint">Applies immediately.</span>
                </div>
                <div class="setting">
                  <label>Quality</label>
                  <select class="select" data-key="quality" data-kind="select">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                  <span class="hint">Shadows and render scale.</span>
                </div>
              </div>
            </div>
            <div class="settings-binds">
              <div class="binds-head">
                <h3>CONTROLS</h3>
                <p>Click a key, then press the key you want. Esc cancels. Tab, Enter and 1–4 stay with the game. Fire and aim stay on the mouse.</p>
              </div>
              <div class="binds-grid">${bindGroups}</div>
              <div class="binds-note" id="bindNote">Keys save as soon as you press them.</div>
              <p class="binds-tech">Movement tech: slide then jump to keep your speed. With the Scythe, press jump again in the air to dash up. With the Knife, attack during a slide to spin into a backstab.</p>
            </div>
            <div class="settings-actions">
              <button class="btn btn-ghost btn-small" data-act="defaults">Reset defaults</button>
              <div class="btn-row">
                <button class="btn btn-primary btn-small" data-act="close-settings">Done</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- LOADOUT -->
      <div class="screen" id="scr-loadout">
        <div class="screen-inner">
          <div class="panel">
            <div class="loadout-head">
              <h2 style="font-size:12px;letter-spacing:3px;color:#ffc531;font-weight:900">LOADOUT</h2>
              <span style="font-size:9px;color:rgba(255,255,255,.35);letter-spacing:1px">EVERY WEAPON IS UNLOCKED IN TRAINING</span>
            </div>
            <div class="loadout-grid">
              <div class="loadout-col"><h3>Primary</h3>${PRIMARY_IDS.map((id) => card('primary', id)).join('')}</div>
              <div class="loadout-col"><h3>Secondary</h3>${SECONDARY_IDS.map((id) => card('secondary', id)).join('')}</div>
              <div class="loadout-col"><h3>Melee</h3>${MELEE_IDS.map((id) => card('melee', id)).join('')}</div>
              <div class="loadout-col"><h3>Utility</h3>${UTILITY_IDS.map((id) => card('utility', id)).join('')}</div>
            </div>
            <div class="settings-actions">
              <span style="font-size:9px;color:rgba(255,255,255,.35)">Fists grant a double jump · Knife is the fastest movement bonus</span>
              <button class="btn btn-primary btn-small" data-act="close-loadout">Done</button>
            </div>
          </div>
        </div>
      </div>

      <!-- DEATH -->
      <div class="screen" id="scr-death">
        <div class="screen-inner" style="display:flex;justify-content:center">
          <div class="panel pause-card" style="text-align:center">
            <h2 style="color:#ff5b52">ELIMINATED</h2>
            <p id="deathSub">A bot got you. Respawn and keep the streak alive.</p>
            <div class="menu-actions" style="max-width:none">
              <button class="btn btn-primary" data-act="respawn">Respawn</button>
              <button class="btn btn-ghost btn-small" data-act="quit">Main menu</button>
            </div>
          </div>
        </div>
      </div>

      <!-- SCOREBOARD -->
      <div class="screen" id="scr-score" style="background:rgba(6,9,14,.55);backdrop-filter:blur(3px)">
        <div class="panel scoreboard">
          <h2>SCOREBOARD</h2>
          <table class="score-table">
            <thead><tr><th>Player</th><th class="num" data-col="kills">Elims</th><th class="num" data-col="deaths">Deaths</th><th class="num">Score</th></tr></thead>
            <tbody id="scoreBody"></tbody>
          </table>
        </div>
      </div>
    `;
  }

  private bind(): void {
    this.layer.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      const bindEl = target.closest('[data-bind]') as HTMLElement | null;
      if (bindEl) {
        this.startRebind(bindEl.dataset.bind as BindAction);
        return;
      }
      const actionEl = target.closest('[data-act]') as HTMLElement | null;
      if (actionEl) {
        const act = actionEl.dataset.act;
        switch (act) {
          case 'play': this.callbacks.onPlay(); break;
          case 'duel': this.callbacks.onDuel(); break;
          case 'online': this.show('online'); break;
          case 'p2p-host': {
            const name = this.callsign();
            this.setP2PInvite('');
            this.setP2PAnswer('');
            this.callbacks.onOnlineP2PHost(name);
            break;
          }
          case 'p2p-join': {
            const invite = (this.layer.querySelector('#p2pInviteIn') as HTMLTextAreaElement | null)?.value ?? '';
            if (invite.trim().length < 20) {
              this.setNetStatus('PASTE THE FULL HOST INVITE FIRST', true);
              break;
            }
            this.setP2PAnswer('');
            this.callbacks.onOnlineP2PJoin(this.callsign(), invite.trim());
            break;
          }
          case 'p2p-answer': {
            const answer = (this.layer.querySelector('#p2pAnswerIn') as HTMLTextAreaElement | null)?.value ?? '';
            if (answer.trim().length < 20) {
              this.setNetStatus('PASTE THE FULL REPLY CODE FIRST', true);
              break;
            }
            this.callbacks.onOnlineP2PAnswer(answer.trim());
            break;
          }
          case 'copy-invite':
          case 'copy-answer': {
            const field = act === 'copy-invite' ? '#p2pInvite' : '#p2pAnswerOut';
            const code = (this.layer.querySelector(field) as HTMLTextAreaElement | null)?.value ?? '';
            if (code) void navigator.clipboard?.writeText(code);
            this.setNetStatus('CODE COPIED · SEND IT TO YOUR RIVAL');
            break;
          }
          case 'net-mode': {
            const mode = (actionEl as HTMLElement).dataset.netMode === 'relay' ? 'relay' : 'p2p';
            this.setOnlineMode(mode);
            break;
          }
          case 'net-host': {
            const url = (this.layer.querySelector('#netUrl') as HTMLInputElement | null)?.value ?? '';
            const name = (this.layer.querySelector('#netRelayName') as HTMLInputElement | null)?.value ?? 'PLAYER';
            this.callbacks.onNetHost(url, name);
            break;
          }
          case 'net-join': {
            const url = (this.layer.querySelector('#netUrl') as HTMLInputElement | null)?.value ?? '';
            const name = (this.layer.querySelector('#netRelayName') as HTMLInputElement | null)?.value ?? 'PLAYER';
            const code = (this.layer.querySelector('#netCode') as HTMLInputElement | null)?.value ?? '';
            if (code.trim().length < 4) {
              this.setNetStatus('ENTER THE 4-CHARACTER ROOM CODE', true);
              break;
            }
            this.callbacks.onNetJoin(url, name, code.trim().toUpperCase());
            break;
          }
          case 'net-back': this.callbacks.onNetBack(); this.show('main'); break;
          case 'net-copy': {
            const code = this.layer.querySelector('#netRoomCode')?.textContent ?? '';
            void navigator.clipboard?.writeText(code);
            this.setNetStatus('ROOM CODE COPIED');
            break;
          }
          case 'duel-rematch': this.callbacks.onDuelRematch(); break;
          case 'online-resume': this.callbacks.onOnlineResume(); break;
          case 'online-forfeit': this.callbacks.onOnlineForfeit(); break;
          case 'resume': this.callbacks.onResume(); break;
          case 'restart': this.callbacks.onRestart(); break;
          case 'quit': this.callbacks.onQuit(); break;
          case 'respawn': this.callbacks.onRespawn(); break;
          case 'settings-main': this.show('settings', 'main'); break;
          case 'settings-pause': this.show('settings', 'pause'); break;
          case 'loadout-main': this.show('loadout', 'main'); break;
          case 'loadout-pause': this.show('loadout', 'pause'); break;
          case 'close-settings': this.show(this.returnScreen, 'main'); break;
          case 'close-loadout': this.show(this.returnScreen, 'main'); break;
          case 'defaults': this.resetDefaults(); break;
          case 'theatre': this.callbacks.onTheatre(); break;
        }
        return;
      }

      const card = target.closest('.weapon-card') as HTMLElement | null;
      if (card) {
        const slot = card.dataset.slot as WeaponSlot;
        const id = card.dataset.weapon as WeaponId;
        if (slot && id) {
          this.callbacks.onLoadout(slot, id);
          this.syncLoadout();
        }
        return;
      }

      const toggle = target.closest('[data-kind="toggle"]') as HTMLElement | null;
      if (toggle) {
        const key = toggle.dataset.key as keyof GameSettings;
        const value = !(this.settings[key] as boolean);
        this.callbacks.onSettings({ [key]: value } as Partial<GameSettings>);
        toggle.classList.toggle('on', value);
      }
    });

    this.layer.addEventListener('input', (e) => {
      const el = e.target as HTMLInputElement;
      const key = el.dataset.key as keyof GameSettings | undefined;
      const kind = el.dataset.kind;
      if (!key) return;
      if (kind === 'range') {
        const value = Number(el.value);
        const out = this.layer.querySelector(`[data-out="${key}"]`) as HTMLElement | null;
        const row = RANGE_ROWS.find((r) => r.key === key);
        if (out && row?.format) out.textContent = row.format(value);
        this.callbacks.onSettings({ [key]: value } as Partial<GameSettings>);
      } else if (kind === 'color') {
        this.callbacks.onSettings({ crosshairColor: el.value });
      }
    });

    this.layer.addEventListener('change', (e) => {
      const el = e.target as HTMLSelectElement;
      const key = el.dataset.key as keyof GameSettings | undefined;
      if (!key) return;
      if (key === 'quality') this.callbacks.onSettings({ quality: el.value as GameSettings['quality'] });
      else this.callbacks.onSettings({ [key]: Number(el.value) } as Partial<GameSettings>);
    });
  }

  private resetDefaults(): void {
    const patch: Partial<GameSettings> = {
      sensitivity: 1,
      adsSensitivity: 0.85,
      fov: 100,
      crosshairColor: '#ffffff',
      crosshairGap: 5,
      crosshairThickness: 2,
      crosshairDot: true,
      crosshairOutline: true,
      dynamicCrosshair: true,
      autoSprint: true,
      easySlide: true,
      masterVolume: 0.85,
      sfxVolume: 1,
      cameraShake: true,
      viewmodelSway: true,
      showDamageNumbers: true,
      damageFlash: true,
      showBlood: true,
      showFps: true,
      showScoreboardHints: true,
      invertY: false,
      quality: 'high',
      keybinds: { ...DEFAULT_BINDS },
    };
    this.callbacks.onSettings(patch);
    this.syncSettings();
    this.setBindNote('Default keys restored.');
  }

  /** Wait for the next key press and give it to this action. */
  private startRebind(action: BindAction): void {
    if (!BIND_ROWS.some((r) => r.action === action)) return;
    this.rebinding = action;
    this.syncBinds();
    const row = BIND_ROWS.find((r) => r.action === action);
    this.setBindNote(`Press a key for ${row?.label ?? action}. Esc cancels.`);
  }

  private onRebindKey = (e: KeyboardEvent): void => {
    const action = this.rebinding;
    if (!action) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return;
    if (e.code === 'Escape' || (!e.code && e.key === 'Escape')) {
      this.rebinding = null;
      this.syncBinds();
      this.setBindNote('Change cancelled.');
      return;
    }
    const code = e.code || keyToCode(e.key);
    if (!code) {
      this.setBindNote('That key is not supported. Pick another key.');
      return;
    }
    const reserved = RESERVED_BINDS[code];
    if (reserved) {
      this.setBindNote(`${keyLabel(code)} is used for ${reserved}. Pick another key.`);
      return;
    }
    if (code === 'MetaLeft' || code === 'MetaRight') {
      this.setBindNote('That key belongs to the system. Pick another key.');
      return;
    }
    const { binds, swapped } = withBind(this.settings.keybinds, action, code);
    this.settings.keybinds = binds;
    this.rebinding = null;
    this.callbacks.onBinds(binds);
    this.syncBinds();
    const row = BIND_ROWS.find((r) => r.action === action);
    const other = swapped ? BIND_ROWS.find((r) => r.action === swapped) : undefined;
    this.setBindNote(
      other && swapped
        ? `${row?.label} is now ${keyLabel(code)}. ${other.label} took ${keyLabel(binds[swapped])}.`
        : `${row?.label} is now ${keyLabel(code)}.`,
    );
  };

  private setBindNote(text: string): void {
    const el = this.layer.querySelector('#bindNote') as HTMLElement | null;
    if (el) el.textContent = text;
  }

  /** Repaint every key button from the current settings. */
  private syncBinds(): void {
    for (const btn of Array.from(this.layer.querySelectorAll('[data-bind]')) as HTMLElement[]) {
      const action = btn.dataset.bind as BindAction;
      const listening = action === this.rebinding;
      btn.classList.toggle('listening', listening);
      btn.textContent = listening
        ? 'PRESS A KEY'
        : keyLabel(this.settings.keybinds[action] ?? '');
    }
  }

  syncSettings(): void {
    for (const el of Array.from(this.layer.querySelectorAll('[data-key]')) as HTMLElement[]) {
      const key = el.dataset.key as keyof GameSettings;
      const kind = el.dataset.kind;
      const value = this.settings[key];
      if (kind === 'range' && el instanceof HTMLInputElement) {
        el.value = String(value);
        const row = RANGE_ROWS.find((r) => r.key === key);
        const out = this.layer.querySelector(`[data-out="${key}"]`) as HTMLElement | null;
        if (out && row?.format) out.textContent = row.format(Number(value));
      } else if (kind === 'toggle') {
        el.classList.toggle('on', !!value);
      } else if (kind === 'color' && el instanceof HTMLInputElement) {
        el.value = String(value);
      } else if (kind === 'select' && el instanceof HTMLSelectElement) {
        el.value = String(value);
      }
    }
    this.syncBinds();
  }

  syncLoadout(): void {
    for (const card of Array.from(this.layer.querySelectorAll('.weapon-card')) as HTMLElement[]) {
      const slot = card.dataset.slot as WeaponSlot;
      const id = card.dataset.weapon as WeaponId;
      card.classList.toggle('selected', this.settings.loadout[slot] === id);
    }
  }

  updateSave(save: SaveData): void {
    this.save = save;
    this.home.refresh();
  }

  /** Repaint the lobby after the economy or pass state changed. */
  syncProgression(): void {
    this.home.refresh();
  }

  showHomeTab(tab: 'play' | 'locker' | 'store' | 'cases' | 'pass'): void {
    this.home.setTab(tab);
  }

  show(screen: ScreenName, returnTo: ScreenName = 'main'): void {
    if (screen === 'settings' || screen === 'loadout') this.returnScreen = returnTo;
    if (screen !== 'settings' && screen !== 'loadout') this.returnScreen = screen;
    if (screen === 'settings') this.syncSettings();
    if (screen === 'loadout') this.syncLoadout();
    if (screen === 'main') this.home.refresh();
    this.current = screen;
    for (const key of Object.keys(this.screens)) {
      this.screens[key].classList.toggle('show', key === screen);
    }
  }

  hide(): void {
    this.current = 'none';
    for (const key of Object.keys(this.screens)) this.screens[key].classList.remove('show');
    this.scoreOpen = false;
    this.scoreEl.classList.remove('show');
  }

  back(): boolean {
    if (this.current === 'duel') {
      this.show('main');
      return true;
    }
    if (this.current === 'online') {
      this.callbacks.onNetBack();
      this.show('main');
      return true;
    }
    if (this.current === 'onlinePause') {
      this.callbacks.onOnlineResume();
      return true;
    }
    if (this.current === 'settings' || this.current === 'loadout') {
      this.show(this.returnScreen, this.returnScreen);
      return true;
    }
    if (this.current === 'pause') {
      this.callbacks.onResume();
      return true;
    }
    return false;
  }

  updatePauseStats(kills = 0, accuracy = 0, ttk = 0): void {
    const k = this.layer.querySelector('[data-ps="kills"]');
    const a = this.layer.querySelector('[data-ps="acc"]');
    const t = this.layer.querySelector('[data-ps="ttk"]');
    if (k) k.textContent = String(kills);
    if (a) a.textContent = accuracy > 0 ? `${Math.round(accuracy * 100)}%` : '—';
    if (t) t.textContent = ttk > 0 ? `${ttk.toFixed(2)}s` : '—';
  }

  showDeath(subtitle: string): void {
    const sub = this.layer.querySelector('#deathSub');
    if (sub) sub.textContent = subtitle;
    this.show('death');
  }

  showDuelResult(
    won: boolean,
    you: number,
    them: number,
    opponent = 'BOT',
    online = false,
    forfeit = false,
    target = 5,
    rewardXp = 0,
    rewardCoins = 0,
  ): void {
    const title = this.layer.querySelector('#duelResult');
    const kicker = this.layer.querySelector('#duelKicker');
    const setTarget = this.layer.querySelector('#duelSetTarget');
    if (kicker) kicker.textContent = `1V1 DUEL · FIRST TO ${target}`;
    if (setTarget) setTarget.textContent = String(target);
    const sub = this.layer.querySelector('#duelSub');
    const y = this.layer.querySelector('#duelYou');
    const t = this.layer.querySelector('#duelThem');
    const label = this.layer.querySelector('#duelThemLabel');
    const rematch = this.layer.querySelector('#duelRematch');
    if (title) title.textContent = won ? 'VICTORY' : 'DEFEAT';
    if (title) title.classList.toggle('lost', !won);
    if (y) y.textContent = String(you);
    if (t) t.textContent = String(them);
    if (label) label.textContent = online ? opponent.toUpperCase().slice(0, 12) : 'BOT';
    if (rematch) rematch.textContent = online ? 'FIND NEW MATCH' : 'REMATCH';
    if (sub) {
      sub.textContent = online
        ? forfeit
          ? won
            ? `${opponent} forfeited the set. The win is yours — find another room.`
            : `You forfeited the online set. ${opponent} takes it — find another room.`
          : won
            ? `First to ${target} online. ${opponent} takes second — find another room when you're ready.`
            : `${opponent} took the online set. Every round resets; find another room and run it back.`
        : won
          ? 'First to five. The range is yours — run it back or take the tape to the Theatre.'
          : 'The bot took the set. Every round resets; review the tape and queue again.';
      if (rewardXp > 0 || rewardCoins > 0) {
        sub.textContent += ` · +${rewardXp} XP · +${rewardCoins} COINS`;
      }
    }
    this.show('duel');
  }

  setNetStatus(text: string, error = false): void {
    const el = this.layer.querySelector('#netStatus');
    if (!el) return;
    el.textContent = text;
    el.classList.toggle('err', error);
  }

  showNetRoom(code: string, waiting: boolean): void {
    const room = this.layer.querySelector('#netRoom') as HTMLElement | null;
    const codeEl = this.layer.querySelector('#netRoomCode');
    if (codeEl) codeEl.textContent = code;
    if (room) room.hidden = false;
    this.setNetStatus(waiting ? 'ROOM OPEN · WAITING FOR OPPONENT' : 'OPPONENT FOUND · STARTING…');
  }

  hideNetRoom(): void {
    const room = this.layer.querySelector('#netRoom') as HTMLElement | null;
    const code = this.layer.querySelector('#netRoomCode');
    if (room) room.hidden = true;
    if (code) code.textContent = '----';
    this.setNetStatus('HOST A ROOM OR ENTER A CODE');
  }

  setNetName(name: string): void {
    for (const id of ['#netName', '#netRelayName'] as const) {
      const input = this.layer.querySelector(id) as HTMLInputElement | null;
      if (input) input.value = name;
    }
  }

  setRelayUrl(url: string): void {
    const input = this.layer.querySelector('#netUrl') as HTMLInputElement | null;
    if (input && !input.value) input.value = url;
  }

  private callsign(): string {
    const input = this.layer.querySelector('#netName') as HTMLInputElement | null;
    return (input?.value ?? 'PLAYER').trim().slice(0, 14) || 'PLAYER';
  }

  setOnlineMode(mode: 'p2p' | 'relay'): void {
    for (const btn of Array.from(this.layer.querySelectorAll('[data-net-mode]')) as HTMLElement[]) {
      btn.classList.toggle('on', btn.dataset.netMode === mode);
    }
    for (const panel of Array.from(this.layer.querySelectorAll('[data-net-panel]')) as HTMLElement[]) {
      panel.hidden = panel.dataset.netPanel !== mode;
    }
    this.setNetStatus(mode === 'p2p' ? 'PICK HOST OR JOIN' : 'HOST A ROOM OR ENTER A CODE');
  }

  setP2PInvite(code: string): void {
    const field = this.layer.querySelector('#p2pInvite') as HTMLTextAreaElement | null;
    if (field) field.value = code;
  }

  setP2PAnswer(code: string): void {
    const field = this.layer.querySelector('#p2pAnswerOut') as HTMLTextAreaElement | null;
    if (field) field.value = code;
  }

  resetOnlineInputs(): void {
    const ids = ['#p2pInvite', '#p2pInviteIn', '#p2pAnswerIn', '#p2pAnswerOut'] as const;
    for (const id of ids) {
      const field = this.layer.querySelector(id) as HTMLTextAreaElement | null;
      if (field) field.value = '';
    }
  }

  setScoreboardMode(rounds: boolean): void {
    const kills = this.layer.querySelector('[data-col="kills"]');
    const deaths = this.layer.querySelector('[data-col="deaths"]');
    if (kills) kills.textContent = rounds ? 'Rounds' : 'Elims';
    if (deaths) deaths.textContent = rounds ? 'Losses' : 'Deaths';
  }

  setScoreboard(rows: ScoreRow[]): void {
    const body = this.layer.querySelector('#scoreBody');
    if (!body) return;
    body.innerHTML = rows
      .map(
        (r) => `<tr class="${r.you ? 'you' : ''}${r.alive ? '' : ' dead'}">
          <td>${escapeHtml(r.name)}</td>
          <td class="num">${r.kills}</td>
          <td class="num">${r.deaths}</td>
          <td class="num">${Math.round(r.score)}</td>
        </tr>`,
      )
      .join('');
  }

  toggleScoreboard(rows: ScoreRow[], force?: boolean): boolean {
    this.scoreOpen = force ?? !this.scoreOpen;
    this.setScoreboard(rows);
    this.scoreEl.classList.toggle('show', this.scoreOpen);
    return this.scoreOpen;
  }

  get scoreboardOpen(): boolean {
    return this.scoreOpen;
  }

  destroy(): void {
    this.home.destroy();
    this.layer.remove();
  }
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
