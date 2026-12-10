import type { HudState } from '../core/types';
import { formatNumber } from '../core/math';
import { skullIcon, chatIcon, gearIcon, micIcon, signalIcon, weaponIcon, diamondGem } from './icons';

export class Hud {
  private root: HTMLElement;
  private hud: HTMLElement;
  private $: (sel: string) => HTMLElement;
  private slotEls: HTMLElement[] = [];
  private slotSignature = '';
  private lastHealth = -1;
  private lastWeaponName = '';
  private lastAmmo = '';
  private lastRank = '';
  private lastScoped = false;
  private crosshairArms: HTMLElement[] = [];
  private crosshairSquare!: HTMLElement;
  private scopeEl!: HTMLElement;
  private hitEl!: HTMLElement;
  private killToastTimer = 0;
  private dmgDirTimer = 0;
  private fpsAccum = 0;
  private fpsFrames = 0;
  private displayedFps = 60;
  private lowHealth = false;
  private netPing: number | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    this.hud = document.createElement('div');
    this.hud.className = 'hud';
    this.hud.innerHTML = `
      <div class="hud-top">
        <div class="top-left">
          <div class="ico-pill">
            <button class="ico-btn" data-hint="Chat (not available in this build)" aria-disabled="true" tabindex="-1">${chatIcon(16)}</button>
            <button class="ico-btn mic" data-hint="Voice chat (not available in this build)" aria-disabled="true" tabindex="-1">${micIcon(16)}</button>
          </div>
        </div>

        <div class="top-center">
          <div class="elim-badge" title="Session eliminations">
            <div class="elim-skull">${skullIcon(24)}<span class="elim-best" id="elimBest">212</span></div>
            <div class="elim-count" id="elimCount">0</div>
          </div>
          <div class="inf-badge" title="Endless training">∞</div>
          <div class="duel-score" id="duelScore">
            <div class="ds-team you"><span>YOU</span><b id="dsYou">0</b></div>
            <div class="ds-target"><span>FIRST TO</span><b id="dsTarget">5</b><i class="ds-timer" id="dsTimer">1:30</i></div>
            <div class="ds-team"><span id="dsThemLabel">BOT</span><b id="dsThem">0</b></div>
          </div>
        </div>

        <div class="top-right">
          <div class="server-info">
            <div class="region" id="region">ARENA</div>
            <div class="perf">
              <span id="fpsText">60fps</span>
              <span class="sep">·</span>
              <span id="pingText">8ms</span>
              <span class="signal">${signalIcon()}</span>
            </div>
          </div>
          <button class="ico-btn gear" id="gearBtn" aria-label="Settings">${gearIcon(19)}</button>
        </div>
      </div>

      <div class="mastery" id="mastery">
        <div class="mastery-head">
          <div class="weapon-diamond" id="masteryIcon">${weaponIcon('assault', 30)}</div>
          <div class="mastery-name" id="masteryName">Assault Rifle</div>
        </div>
        <div class="mastery-row">
          <div class="row-glyph">${weaponIcon('assault', 18)}</div>
          <div class="row-main">
            <div class="row-labels">
              <span class="row-label">Eliminations</span>
              <span class="row-value" id="masteryElims">0 / 10,000</span>
            </div>
            <div class="bar gold"><i id="masteryElimBar"></i></div>
          </div>
          <div class="rank-gem" id="rankGem">${diamondGem()}<span class="rank-name">Bronze</span></div>
        </div>
        <div class="mastery-row time-row">
          <div class="row-glyph">${weaponIcon('assault', 18)}</div>
          <div class="row-main">
            <div class="row-labels">
              <span class="row-label">Playtime</span>
              <span class="row-value" id="masteryTime">0m / 2d 0h 0m</span>
            </div>
            <div class="bar blue"><i id="masteryTimeBar"></i></div>
          </div>
          <div class="avatar-chip"><span class="avatar-face">◕‿◕</span></div>
          <div class="mult-chip">×1</div>
        </div>
      </div>

      <div class="killfeed" id="killfeed"></div>
      <div class="toast" id="toast"><span></span></div>
      <div class="damage-vignette" id="damageVignette"></div>
      <div class="hit-flash" id="hitFlash"></div>

      <div class="crosshair" id="crosshair">
        <span class="ch-arm ch-up"></span><span class="ch-arm ch-down"></span>
        <span class="ch-arm ch-left"></span><span class="ch-arm ch-right"></span>
        <span class="ch-square"></span>
        <span class="ch-dot"></span>
        <span class="hitmarker" id="hitmarker">
          <i></i><i></i><i></i><i></i>
        </span>
      </div>

      <div class="scope" id="scope">
        <div class="scope-mask"></div>
        <div class="scope-lens"></div>
        <div class="scope-line-v"></div>
        <div class="scope-line-h"></div>
        <div class="scope-dot"></div>
        <div class="scope-ticks"></div>
        <div class="scope-chevrons"></div>
        <div class="scope-zoom">6×</div>
        <div class="scope-range">50<br />100<br />150</div>
      </div>

      <div class="hud-bottom">
        <div class="health-wrap">
          <div class="health-bar" id="healthBar">
            <div class="health-fill" id="healthFill"></div>
            <div class="health-shine"></div>
            <div class="health-text" id="healthText">100</div>
          </div>
        </div>

        <div class="weapon-dock">
          <div class="tech-tip"><b>TECH</b> slide + <kbd id="hintTechMelee">F</kbd> backstab · scythe <kbd id="hintTechJump">SPACE</kbd> air dash</div>
          <div class="weapon-title" id="weaponTitle">Assault Rifle</div>
          <div class="slots" id="slots"></div>
          <div class="dock-hints">
            <span class="hint-chip"><b>Emote</b><kbd id="hintEmote">B</kbd></span>
            <span class="hint-chip"><b>Scoreboard</b><kbd>Tab</kbd></span>
            <span class="hint-chip"><b>Quick Melee</b><kbd id="hintMelee">F</kbd></span>
            <span class="hint-chip"><b>Quick Utility</b><kbd id="hintUtility">G</kbd></span>
          </div>
        </div>
      </div>

      <div class="reload-hint" id="reloadHint"><span>RELOADING</span><i id="reloadBar"></i></div>
      <div class="oob-warning" id="oobWarning"><span id="oobText">RETURN TO THE DUEL</span></div>
      <div class="center-prompt" id="centerPrompt"></div>

      <div class="dmg-dir" id="dmgDir"><span></span></div>
      <div class="cine-bars" id="cineBars"><i></i><i></i></div>
      <div class="cine-card" id="cineCard">
        <span class="cine-kicker" id="cineKicker">CINEMATIC</span>
        <h2 id="cineTitle"></h2>
        <p id="cineSub"></p>
      </div>
      <div class="session-stats" id="sessionStats">
        <span>ACCURACY <b id="statAcc">—</b></span>
        <span>BEST TTK <b id="statTtk">—</b></span>
        <span>STREAK <b id="statStreak">0</b></span>
      </div>
    `;
    root.appendChild(this.hud);

    this.$ = (sel: string): HTMLElement => {
      const el = this.hud.querySelector(sel);
      if (!el) throw new Error(`HUD element missing: ${sel}`);
      return el as HTMLElement;
    };

    this.crosshairArms = Array.from(this.hud.querySelectorAll('.ch-arm')) as HTMLElement[];
    this.crosshairSquare = this.hud.querySelector('.ch-square') as HTMLElement;
    this.scopeEl = this.$('#scope');
    this.hitEl = this.$('#hitmarker');
  }

  setMeta(region: string, bestElims: number): void {
    this.$('#region').textContent = region;
    this.$('#elimBest').textContent = String(bestElims);
  }

  /** Switch the top-centre HUD between the range elim badge and duel score. */
  setDuelMode(on: boolean): void {
    this.hud.classList.toggle('duel-mode', on);
  }

  setDuelScore(you: number, them: number): void {
    this.$('#dsYou').textContent = String(you);
    this.$('#dsThem').textContent = String(them);
  }

  setDuelTarget(target: number): void {
    this.$('#dsTarget').textContent = String(target);
  }

  private lastDuelTimer = '';

  setDuelTimer(seconds: number): void {
    const left = Math.max(0, Math.ceil(seconds));
    const m = Math.floor(left / 60);
    const s = left % 60;
    const text = `${m}:${String(s).padStart(2, '0')}`;
    if (text === this.lastDuelTimer) return;
    this.lastDuelTimer = text;
    this.$('#dsTimer').textContent = text;
  }

  setDuelOpponent(label: string): void {
    const el = this.$('#dsThemLabel');
    el.textContent = label.toUpperCase().slice(0, 10);
  }

  /** null restores the local ping readout; a number shows measured relay RTT. */
  setPing(ms: number | null): void {
    this.netPing = ms;
  }

  setStyleSettings(opts: {
    color: string;
    gap: number;
    thickness: number;
    dot: boolean;
    outline: boolean;
    dynamic: boolean;
    showFps: boolean;
    showHints: boolean;
    /** Player-chosen key labels for the dock hints. */
    keys?: { emote: string; melee: string; utility: string; jump: string };
  }): void {
    this.hud.style.setProperty('--ch-color', opts.color);
    this.hud.style.setProperty('--ch-gap', `${opts.gap}px`);
    this.hud.style.setProperty('--ch-thickness', `${opts.thickness}px`);
    this.hud.classList.toggle('no-dot', !opts.dot);
    this.hud.classList.toggle('no-outline', !opts.outline);
    this.hud.classList.toggle('dynamic-crosshair', opts.dynamic);
    this.hud.classList.toggle('hide-fps', !opts.showFps);
    this.hud.classList.toggle('hide-hints', !opts.showHints);
    if (opts.keys) {
      this.$('#hintEmote').textContent = opts.keys.emote;
      this.$('#hintMelee').textContent = opts.keys.melee;
      this.$('#hintUtility').textContent = opts.keys.utility;
      this.$('#hintTechMelee').textContent = opts.keys.melee;
      this.$('#hintTechJump').textContent = opts.keys.jump;
    }
  }

  show(visible: boolean): void {
    this.hud.classList.toggle('hidden', !visible);
  }

  /** Hide every gameplay layer but leave the cinematic bars/title card. */
  setGameplayVisible(visible: boolean): void {
    this.hud.classList.toggle('cine-only', !visible);
  }

  update(s: HudState): void {
    // --- health -----------------------------------------------------------
    if (s.health !== this.lastHealth) {
      this.lastHealth = s.health;
      const pct = Math.max(0, Math.min(1, s.health / s.maxHealth)) * 100;
      this.$('#healthFill').style.width = `${pct}%`;
      this.$('#healthText').textContent = String(Math.ceil(s.health));
      const bar = this.$('#healthBar');
      bar.classList.toggle('low', pct <= 30);
      bar.classList.toggle('mid', pct > 30 && pct <= 60);
      bar.classList.toggle('critical', pct <= 12);
    }

    // --- eliminations -----------------------------------------------------
    const el = this.$('#elimCount');
    if (el.textContent !== String(s.eliminationsSession)) el.textContent = String(s.eliminationsSession);

    // --- mastery ----------------------------------------------------------
    const weapon = s.weapon;
    if (weapon.name !== this.lastWeaponName) {
      this.lastWeaponName = weapon.name;
      this.$('#masteryName').textContent = weapon.name;
      this.$('#masteryIcon').innerHTML = weaponIcon(weapon.id, 30);
      this.$('#weaponTitle').textContent = weapon.name;
      (this.hud.querySelectorAll('.row-glyph')[0] as HTMLElement).innerHTML = weaponIcon(weapon.id, 18);
      (this.hud.querySelectorAll('.row-glyph')[1] as HTMLElement).innerHTML = weaponIcon(weapon.id, 18);
    }
    const elims = Math.round(s.elims);
    this.$('#masteryElims').textContent = `${formatNumber(elims)} / ${formatNumber(s.masteryTarget)}`;
    this.$('#masteryElimBar').style.width = `${Math.min(100, (elims / s.masteryTarget) * 100)}%`;
    this.$('#masteryTime').textContent = `${fmtPlaytime(s.playtime)} / ${fmtPlaytime(s.playtimeTarget)}`;
    this.$('#masteryTimeBar').style.width = `${Math.min(100, (s.playtime / s.playtimeTarget) * 100)}%`;
    if (s.rank !== this.lastRank) {
      this.lastRank = s.rank;
      this.$('#rankGem').innerHTML = `${diamondGem()}<span class="rank-name">${s.rank}</span>`;
      this.$('#rankGem').className = `rank-gem rank-${s.rank.toLowerCase()}`;
    }

    // --- slots ------------------------------------------------------------
    const sig = s.slots.map((x) => `${x.weapon.id}${x.active ? '*' : ''}`).join('|');
    if (sig !== this.slotSignature) {
      this.slotSignature = sig;
      const wrap = this.$('#slots');
      wrap.innerHTML = s.slots
        .map(
          (slot) => `
        <div class="slot ${slot.active ? 'active' : ''}" data-weapon="${slot.weapon.id}">
          <div class="slot-icon">${weaponIcon(slot.weapon.id, 38)}</div>
          <div class="slot-meta">
            <span class="slot-name">${slot.weapon.name}</span>
            <span class="slot-ammo">${slot.ammoText}</span>
          </div>
          <span class="slot-key">${slot.key}</span>
        </div>`,
        )
        .join('');
      this.slotEls = Array.from(wrap.querySelectorAll('.slot')) as HTMLElement[];
    }

    if (s.slots.length) {
      const ammoStr = s.slots.map((x) => x.ammoText).join('/');
      if (ammoStr !== this.lastAmmo) {
        this.lastAmmo = ammoStr;
        s.slots.forEach((slot, i) => {
          const ammoEl = this.slotEls[i]?.querySelector('.slot-ammo');
          if (ammoEl) ammoEl.textContent = slot.ammoText;
        });
      }
    }

    this.$('#reloadHint').classList.toggle('show', s.reloading);
    if (s.reloading) {
      this.$('#reloadBar').style.width = `${Math.min(1, s.reloadT) * 100}%`;
    }

    // --- crosshair --------------------------------------------------------
    const pxPerRad = window.innerHeight / 2 / Math.tan(((window as unknown as { __fov?: number }).__fov ?? 100) * Math.PI / 360);
    const spreadPx = Math.min(48, s.spread * pxPerRad);
    const dynamic = this.hud.classList.contains('dynamic-crosshair');
    this.hud.style.setProperty('--ch-spread', `${dynamic ? spreadPx : 0}px`);
    this.hud.classList.toggle('sprinting', false);

    // --- hitmarker --------------------------------------------------------
    const hm = Math.min(1, s.hitmarker * 7);
    this.hitEl.style.opacity = String(hm);
    this.hitEl.classList.toggle('crit', s.hitmarkerCrit);
    this.hitEl.style.transform = `translate(-50%, -50%) scale(${1.15 - Math.min(0.15, s.hitmarker * 0.5)})`;

    // --- scope ------------------------------------------------------------
    if (s.scoped !== this.lastScoped) {
      this.lastScoped = s.scoped;
      this.scopeEl.classList.toggle('show', s.scoped);
      this.hud.classList.toggle('scoped', s.scoped);
    }

    // --- fps --------------------------------------------------------------
    this.fpsAccum += window.__frameDt ?? 0.016;
    this.fpsFrames++;
    if (this.fpsAccum > 0.4) {
      this.displayedFps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
      this.$('#fpsText').textContent = `${this.displayedFps}fps`;
      this.$('#pingText').textContent =
        this.netPing !== null ? `${Math.max(1, Math.round(this.netPing))}ms` : `${8 + Math.round(Math.random() * 4)}ms`;
    }

    const acc = this.$('#statAcc');
    acc.textContent = s.accuracy > 0 ? `${Math.round(s.accuracy * 100)}%` : '—';
    this.$('#statTtk').textContent = s.bestTTK > 0 ? `${s.bestTTK.toFixed(2)}s` : '—';
    this.$('#statStreak').textContent = String(s.streak);
  }

  /** Letterbox + title card used by the match intro and the death cam. */
  showCinematic(on: boolean, title = '', sub = '', kicker = 'CINEMATIC'): void {
    this.$('#cineBars').classList.toggle('on', on);
    const card = this.$('#cineCard');
    card.classList.toggle('on', on && !!title);
    if (title) this.$('#cineTitle').textContent = title;
    if (sub) this.$('#cineSub').textContent = sub;
    this.$('#cineKicker').textContent = kicker;
  }

  setCinematicText(title: string, sub = ''): void {
    this.$('#cineTitle').textContent = title;
    if (sub) this.$('#cineSub').textContent = sub;
  }

  /** Red arc showing where a shot came from, relative to the camera. */
  damageDirection(angle: number): void {
    const el = this.$('#dmgDir');
    el.style.transform = `rotate(${angle}rad)`;
    el.style.opacity = '1';
    window.clearTimeout(this.dmgDirTimer);
    this.dmgDirTimer = window.setTimeout(() => {
      el.style.opacity = '0';
    }, 620);
  }

  setPrompt(text: string | null): void {
    const el = this.$('#centerPrompt');
    el.textContent = text ?? '';
    el.classList.toggle('show', !!text);
  }

  /** Docks/Bridge out-of-bounds warning: seconds left and the red heat. */
  setOobWarning(seconds: number | null): void {
    const el = this.$('#oobWarning');
    const on = seconds !== null;
    el.classList.toggle('show', on);
    if (!on) return;
    const left = Math.max(0, seconds);
    const heat = Math.min(1, Math.max(0, 1 - left / 4));
    this.$('#oobText').textContent = `RETURN TO THE DUEL ${left.toFixed(1)}`;
    el.style.color = `rgb(255, ${Math.round(210 - heat * 160)}, ${Math.round(190 - heat * 150)})`;
  }

  toast(text: string, crit = false): void {
    const el = this.$('#toast');
    el.querySelector('span')!.textContent = text;
    el.classList.remove('show', 'crit');
    void el.offsetWidth;
    el.classList.add('show');
    el.classList.toggle('crit', crit);
    this.killToastTimer = window.setTimeout(() => el.classList.remove('show'), 1200);
  }

  killfeed(text: string, crit = false): void {
    const feed = this.$('#killfeed');
    const row = document.createElement('div');
    row.className = `kill-row${crit ? ' crit' : ''}`;
    row.innerHTML = text;
    feed.appendChild(row);
    while (feed.children.length > 5) feed.removeChild(feed.firstElementChild!);
    window.setTimeout(() => {
      row.classList.add('fade');
      window.setTimeout(() => row.remove(), 400);
    }, 3600);
  }

  damageFlash(strength: number): void {
    const el = this.$('#damageVignette');
    el.style.opacity = String(Math.min(0.85, strength));
    setTimeout(() => {
      el.style.opacity = '0';
    }, 90);
  }

  hitFlash(): void {
    const el = this.$('#hitFlash');
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
  }

  destroy(): void {
    window.clearTimeout(this.killToastTimer);
    this.hud.remove();
  }
}

function fmtPlaytime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

declare global {
  interface Window {
    __frameDt?: number;
    __fov?: number;
  }
}

export { diamondGem };
