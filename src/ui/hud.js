/**
 * HUD orchestrator. Builds the in-game interface, the map, phone and menus, and
 * updates them from the per-frame context the game loop provides.
 *
 * Public API matches ARCHITECTURE.md:
 *   createUI(api) -> { update, setMode, radar, notify, bigMessage, subtitle,
 *                      help, hitmarker, damageFlash, toast, destroy }
 */
import './ui.css';
import { state, WEAPONS } from '../game/state.js';
import { createRadar } from './radar.js';
import { createMapView } from './mapview.js';
import { createPhone } from './phone.js';
import { createMenus } from './menus.js';

const STAR_PATH =
  'M12 2.2l3.05 6.18 6.82.99-4.94 4.81 1.17 6.8L12 17.77 5.9 20.98l1.17-6.8L2.13 9.37l6.82-.99z';

const WEAPON_ICONS = {
  pistol: `<svg viewBox="0 0 48 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
    <path d="M6 10h26l3 4h6v4h-9l-2-2H20l-2 10H9l3-10H6z"/>
    <path d="M9 13h21"/><path d="M19 18h8"/><path d="M35 18h6"/>
  </svg>`,
  smg: `<svg viewBox="0 0 48 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
    <path d="M4 11h29v6h6v4h-7v3H21v7h-7v-7H8v-5H4z"/>
    <path d="M14 24l2 10h6l-1-10"/><path d="M8 14h25"/><path d="M39 15h5"/>
  </svg>`,
  shotgun: `<svg viewBox="0 0 48 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
    <path d="M3 14h35l6 2v4H12l-5 11H2l4-12H3z"/>
    <path d="M13 20h22"/><circle cx="37" cy="17" r="1.2"/>
  </svg>`,
  fist: `<svg viewBox="0 0 48 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
    <path d="M14 21V9.5a3 3 0 016 0V18M20 18V7a3 3 0 016 0v11M26 18V9a3 3 0 016 0v12"/>
    <path d="M14 21c-4.5 0-7 3-7 7v5h30v-7c0-4-2.5-7-6.5-7"/>
    <path d="M20 18v3M26 18v3"/>
  </svg>`,
  gear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.2 5.2l2.1 2.1M16.7 16.7l2.1 2.1M18.8 5.2l-2.1 2.1M7.3 16.7l-2.1 2.1"/></svg>`,
};

const TOAST_ICONS = {
  cash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/></svg>`,
  xp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2l2.6 6.4L21 9.2l-4.8 4.4L17.5 21 12 17.4 6.5 21l1.3-7.4L3 9.2l6.4-.8z"/></svg>`,
  mission: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 21V4h11l-2 4 2 4H6"/></svg>`,
  warn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3l9.5 17H2.5z"/><path d="M12 9v5M12 17.2v.2"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M10.5 5.5h3"/></svg>`,
  car: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 14l2-6h14l2 6v4H3z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>`,
  star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2.5l3 6.2 6.8 1-4.9 4.8 1.2 6.8L12 17.9 5.9 21.3l1.2-6.8L2.2 9.7l6.8-1z"/></svg>`,
  gear: WEAPON_ICONS.gear,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 12.5l5 5L20 6.5"/></svg>`,
  info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><path d="M12 10.5V17M12 7.2v.2"/></svg>`,
};

const TONE_CLASS = {
  gold: 'is-gold',
  pink: 'is-pink',
  red: 'is-red',
  green: 'is-green',
  cyan: 'is-cyan',
};

function h(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function setText(node, value) {
  if (!node) return;
  const text = value == null ? '' : String(value);
  if (node.__mcText !== text) {
    node.__mcText = text;
    node.textContent = text;
  }
}

function money(n) {
  const v = Math.round(Number(n) || 0);
  return `${v < 0 ? '-' : ''}$${Math.abs(v).toLocaleString('en-US')}`;
}

function clockText(clock) {
  if (!clock) return '--:--';
  const hh = String(Math.floor(clock.hours ?? 0)).padStart(2, '0');
  const mm = String(Math.floor(clock.minutes ?? 0)).padStart(2, '0');
  return `${hh}:${mm}`;
}

function timerText(t) {
  if (t == null) return '';
  if (typeof t === 'string') return t;
  const secs = Math.max(0, Math.floor(t));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function createUI(api = {}) {
  const root = document.getElementById('ui-root') || document.body;
  const shell = h('div', 'mc-ui-shell');
  shell.style.position = 'absolute';
  shell.style.inset = '0';
  shell.style.pointerEvents = 'none';
  root.appendChild(shell);

  /* -------------------------------- template ------------------------------- */

  const hud = h('div', 'mc-hud is-hidden');
  hud.innerHTML = `
    <div class="mc-damage"></div>
    <div class="mc-wanted">
      <div class="mc-stars" role="img" aria-label="Wanted level"></div>
      <div class="mc-wanted-text" data-wanted-text>No heat</div>
    </div>
    <div class="mc-toasts" aria-live="polite"></div>
    <div class="mc-mission" data-mission>
      <div class="mc-mission-title" data-mission-title>Contract</div>
      <div class="mc-mission-objective" data-mission-objective></div>
      <div class="mc-mission-meta">
        <span class="is-timer" data-mission-timer></span>
        <span data-mission-distance></span>
      </div>
    </div>
    <div class="mc-radar">
      <div class="mc-radar-ring"></div>
      <div class="mc-radar-meta">
        <span class="mc-clock" data-clock>--:--</span>
        <span class="mc-district" data-district>Oceanfront</span>
      </div>
      <div class="mc-vitals">
        <div class="mc-vital is-health" data-vital-health><i class="mc-vital-fill" data-health-fill></i></div>
        <div class="mc-vital is-armor" data-vital-armor><i class="mc-vital-fill" data-armor-fill></i></div>
      </div>
    </div>
    <div class="mc-top-right">
      <div class="mc-cash" data-cash>$0</div>
      <div class="mc-bank" data-bank>Bank $0</div>
      <div class="mc-rank">
        <div class="mc-rank-badge" data-rank>1</div>
        <div class="mc-rank-meta">
          <div class="mc-rank-row"><span>Rank</span><span data-xp-label>0 / 0</span></div>
          <div class="mc-xp"><div class="mc-xp-fill" data-xp-fill></div></div>
        </div>
      </div>
    </div>
    <div class="mc-weapon">
      <div class="mc-weapon-info">
        <div class="mc-weapon-name" data-weapon-name>Unarmed</div>
        <div class="mc-ammo" data-ammo><span data-ammo-mag>--</span><small data-ammo-reserve-wrap> / <span data-ammo-reserve>0</span></small></div>
      </div>
      <div class="mc-weapon-icon" data-weapon-icon></div>
    </div>
    <div class="mc-speedo" data-speedo>
      <span class="mc-speedo-value" data-speed>0</span>
      <span class="mc-speedo-unit">km/h</span>
      <span class="mc-gear" data-gear>D1</span>
    </div>
    <div class="mc-radio" data-radio>
      <div class="mc-radio-station" data-radio-station></div>
      <div class="mc-radio-track" data-radio-track></div>
    </div>
    <div class="mc-breath" data-breath><span>AIR</span><div class="mc-breath-track"><i data-breath-fill></i></div></div>
    <div class="mc-prompt" data-prompt><span class="mc-key" data-prompt-key>F</span><span class="mc-prompt-text" data-prompt-text></span></div>
    <div class="mc-help" data-help></div>
    <div class="mc-subtitle" data-subtitle></div>
    <div class="mc-big"><div class="mc-big-title" data-big-title></div><div class="mc-big-sub" data-big-sub></div></div>
    <div class="mc-reticle" data-reticle><i></i><b></b><b></b><b></b><b></b></div>
    <div class="mc-hitmarker" data-hitmarker></div>
    <div class="mc-fps" data-fps></div>
    <div class="mc-touch-note">Desktop + keyboard / mouse recommended</div>`;
  shell.appendChild(hud);

  const $ = (sel) => hud.querySelector(sel);
  const damageEl = $('.mc-damage');
  const starsEl = $('.mc-stars');
  const wantedEl = $('.mc-wanted');
  const wantedText = $('[data-wanted-text]');
  const toastsEl = $('.mc-toasts');
  const missionEl = $('[data-mission]');
  const missionTitle = $('[data-mission-title]');
  const missionObjective = $('[data-mission-objective]');
  const missionTimer = $('[data-mission-timer]');
  const missionDistance = $('[data-mission-distance]');
  const clockEl = $('[data-clock]');
  const districtEl = $('[data-district]');
  const healthBar = $('[data-vital-health]');
  const armorBar = $('[data-vital-armor]');
  const healthFill = $('[data-health-fill]');
  const armorFill = $('[data-armor-fill]');
  const cashEl = $('[data-cash]');
  const bankEl = $('[data-bank]');
  const rankEl = $('[data-rank]');
  const xpLabel = $('[data-xp-label]');
  const xpFill = $('[data-xp-fill]');
  const weaponName = $('[data-weapon-name]');
  const ammoEl = $('[data-ammo]');
  const ammoMag = $('[data-ammo-mag]');
  const ammoReserve = $('[data-ammo-reserve]');
  const ammoReserveWrap = $('[data-ammo-reserve-wrap]');
  const weaponIcon = $('[data-weapon-icon]');
  const speedoEl = $('[data-speedo]');
  const speedEl = $('[data-speed]');
  const gearEl = $('[data-gear]');
  const radioEl = $('[data-radio]');
  const radioStation = $('[data-radio-station]');
  const radioTrack = $('[data-radio-track]');
  const promptEl = $('[data-prompt]');
  const promptKey = $('[data-prompt-key]');
  const promptTextEl = $('[data-prompt-text]');
  const breathEl = $('[data-breath]');
  const breathFill = $('[data-breath-fill]');
  const helpEl = $('[data-help]');
  const subtitleEl = $('[data-subtitle]');
  const bigEl = $('.mc-big');
  const bigTitle = $('[data-big-title]');
  const bigSub = $('[data-big-sub]');
  const hitEl = $('[data-hitmarker]');
  const reticleEl = $('[data-reticle]');
  const fpsEl = $('[data-fps]');

  // wanted stars
  for (let i = 0; i < 5; i++) {
    const wrap = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    wrap.setAttribute('viewBox', '0 0 24 24');
    wrap.setAttribute('class', 'mc-star');
    wrap.innerHTML = `<path d="${STAR_PATH}" stroke-linejoin="round"/>`;
    starsEl.appendChild(wrap);
  }
  const starNodes = [...starsEl.querySelectorAll('.mc-star')];

  /* ------------------------------- subsystems ------------------------------ */

  const radar = createRadar({ size: 196 });
  radar.canvas.style.position = 'relative';
  radar.canvas.style.zIndex = '1';
  hud.querySelector('.mc-radar').insertBefore(radar.canvas, hud.querySelector('.mc-radar-meta'));

  const mapView = createMapView(api);
  const phone = createPhone(api, (payload) => notify(payload));
  const menus = createMenus(api);
  shell.appendChild(mapView.el);
  shell.appendChild(phone.el);
  shell.appendChild(menus.el);

  /* ------------------------------ wheel overlay ---------------------------- */

  const WHEEL_ORDER = [
    { angle: -Math.PI / 2, weapon: 'pistol' },
    { angle: 0, weapon: 'smg' },
    { angle: Math.PI / 2, weapon: 'shotgun' },
    { angle: Math.PI, weapon: 'unarmed' },
  ];

  const wheel = h('div', 'mc-overlay mc-wheel');
  const wheelStage = h('div', 'mc-wheel-stage');
  const wheelCenter = h('div', 'mc-wheel-center');
  wheelCenter.innerHTML = `<div class="mc-label">Weapon</div><div class="mc-wheel-name" data-wheel-name>Vesper 9</div><div class="mc-wheel-ammo" data-wheel-ammo>12 / 96</div>`;
  wheelStage.appendChild(wheelCenter);
  const wheelSlots = WHEEL_ORDER.map(({ angle, weapon }) => {
    const def = WEAPONS[weapon];
    const slot = h('button', 'mc-wheel-slot');
    slot.type = 'button';
    slot.style.left = `${50 + Math.cos(angle) * 32}%`;
    slot.style.top = `${50 + Math.sin(angle) * 32}%`;
    slot.dataset.weapon = weapon;
    slot.innerHTML = `${WEAPON_ICONS[def.icon] || WEAPON_ICONS.fist}<span>${def.name}</span>`;
    slot.addEventListener('click', (e) => {
      e.stopPropagation();
      chooseWeapon(weapon);
    });
    wheelStage.appendChild(slot);
    return slot;
  });
  wheel.appendChild(wheelStage);
  wheel.addEventListener('pointerdown', (e) => {
    if (e.target === wheel || e.target === wheelStage) confirmWheel();
  });
  shell.appendChild(wheel);

  const wheelName = wheelCenter.querySelector('[data-wheel-name]');
  const wheelAmmo = wheelCenter.querySelector('[data-wheel-ammo]');
  let wheelActive = 'pistol';

  function setWheelActive(id) {
    if (!WHEEL_ORDER.some((w) => w.weapon === id)) return;
    wheelActive = id;
    const def = WEAPONS[id];
    const ammo = state.ammo[id];
    wheelSlots.forEach((slot) => {
      const on = slot.dataset.weapon === id;
      slot.classList.toggle('is-active', on);
      slot.classList.toggle(
        'is-locked',
        slot.dataset.weapon !== 'unarmed' && !state.unlocked.includes(slot.dataset.weapon),
      );
    });
    setText(wheelName, def.name);
    setText(wheelAmmo, def.mag ? `${ammo?.mag ?? 0} / ${ammo?.reserve ?? 0}` : 'Melee');
  }

  function chooseWeapon(id) {
    if (!WEAPONS[id]) return;
    if (id !== 'unarmed' && !state.unlocked.includes(id)) {
      notify({ title: 'Locked', text: `${WEAPONS[id].name} is not in your loadout.`, icon: 'warn', tone: 'red' });
      return;
    }
    if (typeof api.selectWeapon === 'function') api.selectWeapon(id);
    else state.equip(id);
    setWheelActive(id);
    api.openWheel?.(false);
  }

  function confirmWheel() {
    chooseWeapon(wheelActive);
  }

  wheelStage.addEventListener('mousemove', (e) => {
    const rect = wheelStage.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    if (Math.hypot(dx, dy) < 46) return;
    const angle = Math.atan2(dy, dx);
    let best = WHEEL_ORDER[0];
    let bestD = Infinity;
    for (const w of WHEEL_ORDER) {
      let d = Math.abs(Math.atan2(Math.sin(angle - w.angle), Math.cos(angle - w.angle)));
      if (d < bestD) {
        bestD = d;
        best = w;
      }
    }
    setWheelActive(best.weapon);
  });

  /* ------------------------------- death / complete ------------------------ */

  const deadOverlay = h('div', 'mc-overlay mc-dead');
  deadOverlay.innerHTML = `
    <div class="mc-dead-inner">
      <h2 class="mc-dead-title">Flatlined</h2>
      <div class="mc-dead-sub">Paradise Vice Memorial</div>
      <div class="mc-dead-actions">
        <button class="mc-btn is-primary" data-respawn type="button">Get back up</button>
        <button class="mc-btn" data-hospital type="button">Wake up at the clinic</button>
      </div>
      <div class="mc-dead-note">The clinic bills your account. Your weapons stay with you.</div>
    </div>`;
  deadOverlay.querySelector('[data-respawn]').addEventListener('click', () => api.respawn?.());
  deadOverlay.querySelector('[data-hospital]').addEventListener('click', () => api.respawnAtHospital?.());
  shell.appendChild(deadOverlay);

  const completeOverlay = h('div', 'mc-overlay');
  completeOverlay.innerHTML = `
    <div class="mc-panel mc-complete-panel mc-anim-in">
      <h2 class="mc-complete-title">Contract complete</h2>
      <div class="mc-complete-sub" data-complete-sub>Payment wired</div>
      <div class="mc-complete-stats">
        <div class="mc-complete-stat"><b data-complete-cash>$0</b><span>Payout</span></div>
        <div class="mc-complete-stat"><b data-complete-xp>0</b><span>XP</span></div>
        <div class="mc-complete-stat"><b data-complete-rank>1</b><span>Rank</span></div>
      </div>
      <button class="mc-btn is-primary" data-complete-ok type="button">Back to the night</button>
    </div>`;
  completeOverlay.querySelector('[data-complete-ok]').addEventListener('click', () => api.resume?.());
  shell.appendChild(completeOverlay);

  /* --------------------------------- toasts -------------------------------- */

  const liveToasts = [];

  function notify({ title, text, icon = 'info', tone = 'cyan', duration = 4400 } = {}) {
    while (liveToasts.length >= 4) removeToast(liveToasts[0], true);
    const node = h('div', `mc-toast ${TONE_CLASS[tone] || ''}`);
    const iconEl = h('div', 'mc-toast-icon');
    iconEl.innerHTML = TOAST_ICONS[icon] || TOAST_ICONS.info;
    node.appendChild(iconEl);
    const body = h('div');
    if (title) body.appendChild(h('div', 'mc-toast-title', title));
    if (text) body.appendChild(h('div', 'mc-toast-text', text));
    node.appendChild(body);
    toastsEl.appendChild(node);
    const entry = { node, timer: 0, duration };
    liveToasts.push(entry);
    entry.timer = window.setTimeout(() => removeToast(entry), duration);
    return entry;
  }

  function removeToast(entry, instant = false) {
    const idx = liveToasts.indexOf(entry);
    if (idx >= 0) liveToasts.splice(idx, 1);
    if (!entry) return;
    window.clearTimeout(entry.timer);
    if (instant) {
      entry.node.remove();
      return;
    }
    entry.node.classList.add('is-out');
    window.setTimeout(() => entry.node.remove(), 320);
  }

  /* ------------------------------ messages -------------------------------- */

  let bigToken = 0;
  function bigMessage({ title, subtitle = '', tone = 'pink', duration = 2600 } = {}) {
    bigToken++;
    const token = bigToken;
    setText(bigTitle, title || '');
    setText(bigSub, subtitle || '');
    bigEl.classList.remove('is-gold', 'is-red', 'is-pink');
    bigEl.classList.add('is-on');
    if (tone) bigEl.classList.add(`is-${tone}`);
    window.setTimeout(() => {
      if (token === bigToken) bigEl.classList.remove('is-on');
    }, Math.max(400, duration));
  }

  let subtitleTimer = 0;
  function subtitle(text, duration = 4200) {
    if (!text) {
      subtitleEl.classList.remove('is-on');
      return;
    }
    setText(subtitleEl, text);
    subtitleEl.classList.add('is-on');
    window.clearTimeout(subtitleTimer);
    subtitleTimer = window.setTimeout(() => subtitleEl.classList.remove('is-on'), Math.max(900, duration));
  }

  let helpTimer = 0;
  function help(text) {
    window.clearTimeout(helpTimer);
    if (!text) {
      helpEl.classList.remove('is-on');
      return;
    }
    helpEl.innerHTML = text;
    helpEl.classList.add('is-on');
    helpTimer = window.setTimeout(() => helpEl.classList.remove('is-on'), 6500);
  }

  let damageLevel = 0;
  let lastDamageOpacity = -1;

  function hitmarker(kind = 'hit') {
    hitEl.classList.remove('is-hit', 'is-kill', 'is-head');
    void hitEl.offsetWidth;
    hitEl.classList.add('is-hit');
    if (kind === 'kill') hitEl.classList.add('is-kill');
    else if (kind === 'head') hitEl.classList.add('is-head');
    window.setTimeout(() => hitEl.classList.remove('is-hit'), 200);
  }

  function damageFlash(amount = 12) {
    damageLevel = Math.min(1, damageLevel + Math.min(0.7, Math.max(0.18, Number(amount) / 60)));
  }

  function toast(text) {
    if (!text) return;
    notify({ title: '', text: String(text), tone: 'cyan', duration: 3000 });
  }

  /* --------------------------------- state -------------------------------- */

  let mode = 'loading';
  let lastCtx = null;
  let prevCash = null;
  let cashFlashTimer = 0;
  let wantedFlashTimer = 0;
  let lastWeaponIcon = '';
  let lastSubtitleKey = '';
  let lastRadioKey = '';
  let radioTimer = 0;

  function setMode(next) {
    mode = next;
    const playing = next === 'playing';
    hud.classList.toggle('is-hidden', !(playing || next === 'paused'));
    hud.style.opacity = next === 'paused' ? '0.35' : '';
    mapView.setOpen(next === 'map');
    phone.setOpen(next === 'phone');
    wheel.classList.toggle('is-open', next === 'wheel');
    deadOverlay.classList.toggle('is-open', next === 'dead');
    completeOverlay.classList.toggle('is-open', next === 'complete');
    if (next === 'menu') menus.showMain();
    else if (next === 'paused') menus.showPause('overview');
    else menus.hide();
    if (next === 'wheel') {
      setWheelActive(state.weapon && state.weapon !== 'unarmed' ? state.weapon : 'pistol');
    }
    if (next !== 'playing' && next !== 'paused' && next !== 'dead') {
      promptEl.classList.remove('is-on');
    }
  }

  let lastWanted = -1;

  function updateWanted(wanted) {
    const stars = Math.max(0, Math.min(5, Number(wanted) || 0));
    if (stars === lastWanted) return;
    lastWanted = stars;
    for (let i = 0; i < starNodes.length; i++) starNodes[i].classList.toggle('is-on', i < stars);
    wantedEl.classList.toggle('is-hot', stars >= 3);
    setText(wantedText, stars === 0 ? 'No heat' : `Wanted · ${stars} star${stars === 1 ? '' : 's'}`);
    starsEl.setAttribute('aria-label', stars === 0 ? 'No wanted level' : `Wanted level ${stars} of 5`);
  }

  function updateMoney(cash, bank) {
    const value = Number(cash) || 0;
    setText(cashEl, money(value));
    setText(bankEl, `Bank ${money(bank)}`);
    if (prevCash != null && value !== prevCash) {
      const gain = value > prevCash;
      cashEl.classList.add(gain ? 'is-gain' : 'is-loss');
      window.clearTimeout(cashFlashTimer);
      cashFlashTimer = window.setTimeout(() => {
        cashEl.classList.remove('is-gain', 'is-loss');
      }, 900);
    }
    prevCash = value;
  }

  function updateVitals(vitals) {
    const health = Math.max(0, Number(vitals?.health ?? state.health) || 0);
    const maxHealth = Math.max(1, Number(vitals?.maxHealth ?? state.maxHealth) || 100);
    const armor = Math.max(0, Number(vitals?.armor ?? state.armor) || 0);
    const maxArmor = Math.max(1, Number(vitals?.maxArmor ?? state.maxArmor) || 100);
    const hp = Math.min(1, health / maxHealth);
    healthFill.style.transform = `scaleX(${hp})`;
    armorFill.style.transform = `scaleX(${Math.min(1, armor / maxArmor)})`;
    healthBar.classList.toggle('is-low', hp < 0.3);
    armorBar.style.opacity = armor > 0 ? '1' : '0.4';
    // damage vignette
    damageLevel = Math.max(0, damageLevel - 0.012);
    if (hp < 0.28 && health > 0) damageLevel = Math.max(damageLevel, 0.32);
    const opacity = Math.min(0.92, damageLevel);
    damageEl.classList.toggle('is-on', damageLevel > 0.03);
    if (Math.abs(opacity - lastDamageOpacity) > 0.004) {
      lastDamageOpacity = opacity;
      damageEl.style.opacity = opacity.toFixed(3);
    }
    damageEl.classList.toggle('is-critical', hp < 0.24 && health > 0);
  }

  function updateWeapon(weaponCtx) {
    const def = state.weaponDef;
    const icon = weaponCtx?.icon || def.icon || 'fist';
    const name = weaponCtx?.name || def.name;
    const mag = weaponCtx?.mag ?? state.ammoState?.mag ?? 0;
    const reserve = weaponCtx?.reserve ?? state.ammoState?.reserve ?? 0;
    if (icon !== lastWeaponIcon) {
      lastWeaponIcon = icon;
      weaponIcon.innerHTML = WEAPON_ICONS[icon] || WEAPON_ICONS.fist;
      weaponIcon.classList.remove('is-swap');
      void weaponIcon.offsetWidth;
      weaponIcon.classList.add('is-swap');
    }
    setText(weaponName, name);
    if (!def.mag) {
      setText(ammoMag, '—');
      ammoReserveWrap.style.display = 'none';
      ammoEl.classList.remove('is-empty');
    } else {
      setText(ammoMag, mag);
      setText(ammoReserve, reserve);
      ammoReserveWrap.style.display = '';
      ammoEl.classList.toggle('is-empty', mag === 0);
    }
  }

  let lastMissionSig = '';

  function updateMission(mission) {
    if (!mission) {
      if (lastMissionSig !== 'none') {
        lastMissionSig = 'none';
        missionEl.classList.remove('is-on');
      }
      return;
    }
    const timer = timerText(mission.timer);
    const dist = mission.distance;
    const sig = `${mission.title || ''}|${mission.objective || ''}|${timer}|${dist == null ? '' : Math.round(dist)}`;
    if (sig === lastMissionSig) return;
    lastMissionSig = sig;
    missionEl.classList.add('is-on');
    setText(missionTitle, mission.title || 'Contract');
    setText(missionObjective, mission.objective || '');
    setText(missionTimer, timer || '');
    missionTimer.style.display = timer ? '' : 'none';
    setText(missionDistance, dist != null ? `${Math.round(dist)} m` : '');
    missionDistance.style.display = dist != null ? '' : 'none';
  }

  /* --------------------------------- update -------------------------------- */

  function update(dt, ctx) {
    lastCtx = ctx;
    if (!ctx) return;
    // The HUD always reads the live player, not a context snapshot that a
    // paused/early frame may have left behind. This is what keeps the speedo
    // and radar correct by construction during a replay or a normal frame.
    const live = api.player;
    const p = live
      ? { ...(ctx.player || {}), x: live.position.x, z: live.position.z, heading: live.heading, vehicle: live.vehicle }
      : (ctx.player || {});
    const vehicle = p.vehicle || null;

    // clock/district
    setText(clockEl, clockText(ctx.clock));
    setText(districtEl, ctx.district || 'Paradise Vice');

    updateMoney(ctx.money?.cash ?? state.cash, ctx.money?.bank ?? state.bank);
    updateWanted(ctx.wanted ?? state.wanted);
    updateVitals(ctx.vitals);
    updateWeapon(ctx.weapon);
    updateMission(ctx.mission);
    updateRank(ctx.rank);

    // mission subtitle fallback
    const subKey = ctx.subtitle || '';
    if (subKey !== lastSubtitleKey) {
      lastSubtitleKey = subKey;
      if (subKey) subtitle(subKey, 4200);
    }

    // aiming reticle
    if (reticleEl) reticleEl.classList.toggle('is-on', !!p.aiming && mode === 'playing' && !vehicle);

    // swimming breath
    if (breathEl) {
      const swimming = !!p.swimming;
      breathEl.classList.toggle('is-on', swimming && mode === 'playing');
      if (swimming) {
        const air = Math.max(0, Math.min(1, p.breath ?? 1));
        breathFill.style.width = `${Math.round(air * 100)}%`;
        breathFill.classList.toggle('is-low', air < 0.28);
      }
    }

    // prompt
    if (ctx.prompt && (mode === 'playing' || mode === 'paused')) {
      setText(promptKey, ctx.prompt.key || 'E');
      setText(promptTextEl, ctx.prompt.text || '');
      promptEl.classList.add('is-on');
    } else {
      promptEl.classList.remove('is-on');
    }

    // speedometer
    if (vehicle && mode === 'playing') {
      speedoEl.classList.add('is-on');
      setText(speedEl, Math.round(vehicle.speedKph ?? 0));
      const gear = vehicle.gear != null ? String(vehicle.gear) : '';
      setText(gearEl, gear ? (typeof gear === 'string' ? gear : `D${gear}`) : '');
    } else {
      speedoEl.classList.remove('is-on');
    }

    // radio caption
    const station = ctx.station;
    const radioKey = station ? `${station.name || ''}|${station.track || ''}` : '';
    if (radioKey && radioKey !== lastRadioKey) {
      lastRadioKey = radioKey;
      setText(radioStation, station.name || 'Radio');
      setText(radioTrack, station.track || '');
      radioEl.classList.add('is-on');
      radioTimer = 4.5;
    }
    if (radioTimer > 0) {
      radioTimer -= dt;
      if (radioTimer <= 0) radioEl.classList.remove('is-on');
    }

    // fps
    if (state.settings.showFps) {
      fpsEl.classList.add('is-on');
      const fps = ctx.stats?.fps ?? 0;
      setText(fpsEl, `${Math.round(fps)} FPS · ${ctx.stats?.drawCalls ?? 0} draws`);
    } else {
      fpsEl.classList.remove('is-on');
    }

    // radar
    if (mode === 'playing' || mode === 'dead' || mode === 'paused') {
      radar.update(
        {
          player: { x: p.x ?? 0, z: p.z ?? 0, heading: p.heading ?? 0, vehicle },
          camera: ctx.camera,
          blips: ctx.blips,
          waypoint: ctx.waypoint,
        },
        { rotate: state.settings.radarRotate !== false },
      );
      radar.canvas.style.opacity = mode === 'paused' ? '0.4' : '1';
    }

    // overlays
    mapView.update(ctx);
    phone.update(ctx);
    menus.update(ctx);
  }

  function updateRank(rankCtx) {
    const level = rankCtx?.level ?? state.rank;
    const current = rankCtx?.xpCurrent ?? 0;
    const needed = rankCtx?.xpNeeded ?? 1;
    setText(rankEl, level);
    setText(xpLabel, `${Math.floor(current)} / ${Math.ceil(needed)}`);
    const pct = Math.round(Math.max(0, Math.min(1, needed ? current / needed : 0)) * 1000) / 10;
    if (xpFill.__mcPct !== pct) {
      xpFill.__mcPct = pct;
      xpFill.style.width = `${pct}%`;
    }
  }

  /* -------------------------------- keyboard ------------------------------- */

  function onKeyDownCapture(e) {
    if (e.code !== 'Escape' && e.code !== 'KeyM' && e.code !== 'KeyP' && e.code !== 'KeyQ') return;
    const overlayOpen =
      mode === 'map' || mode === 'phone' || mode === 'wheel' || mode === 'paused' || mode === 'dead' || mode === 'menu';
    if (!overlayOpen) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (mode === 'map') api.openMap?.(false);
      else if (mode === 'phone') api.openPhone?.(false);
      else if (mode === 'wheel') api.openWheel?.(false);
      else if (mode === 'paused') api.resume?.();
      else if (mode === 'dead') api.respawn?.();
      else if (mode === 'menu') {
        menus.handleEscape?.();
      }
      return;
    }
    if (mode === 'playing') return;
    // While an overlay owns the screen, swallow gameplay toggles.
    e.preventDefault();
    e.stopPropagation();
  }

  window.addEventListener('keydown', onKeyDownCapture, true);

  function destroy() {
    window.removeEventListener('keydown', onKeyDownCapture, true);
    liveToasts.forEach((t) => window.clearTimeout(t.timer));
    radar.destroy?.();
    mapView.destroy?.();
    phone.destroy?.();
    menus.destroy?.();
    shell.remove();
  }

  return {
    update,
    setMode,
    radar,
    notify,
    bigMessage,
    subtitle,
    help,
    hitmarker,
    damageFlash,
    toast,
    destroy,
    get mode() {
      return mode;
    },
    get ctx() {
      return lastCtx;
    },
  };
}
