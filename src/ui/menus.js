/**
 * Main menu, pause menu, settings, controls and credits.
 * All screens sit above the live-rendered city; nothing here stops the renderer.
 */
import { state } from '../game/state.js';

const ICONS = {
  close: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 1l12 12M13 1L1 13"/></svg>',
  back: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M10 2L4 8l6 6"/></svg>',
};

const CONTROLS = [
  ['On foot', 'W A S D', 'Move'],
  ['', 'Shift', 'Sprint'],
  ['', 'Space', 'Jump'],
  ['', 'C', 'Crouch'],
  ['', 'E', 'Interact'],
  ['', 'F', 'Enter / exit vehicle'],
  ['Combat', 'LMB', 'Fire'],
  ['', 'RMB', 'Aim'],
  ['', 'R', 'Reload'],
  ['', '1 / 2 / 3', 'Weapons'],
  ['', 'Q', 'Weapon wheel'],
  ['Driving', 'W / S', 'Throttle / brake'],
  ['', 'A / D', 'Steer'],
  ['', 'Space', 'Handbrake'],
  ['', 'H', 'Horn'],
  ['', 'V', 'Camera'],
  ['Interface', 'P', 'Phone'],
  ['', 'M', 'City map'],
  ['', 'N', 'Next radio station'],
  ['', 'Esc', 'Pause'],
];

function el(tag, className, html) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html != null) node.innerHTML = html;
  return node;
}

function fmtMoney(n) {
  return `$${Math.round(Number(n) || 0).toLocaleString('en-US')}`;
}

function keycap(text) {
  const k = el('span', 'mc-key is-small', text);
  return k;
}

export function createMenus(api) {
  const root = el('div', 'mc-menu-root');

  /* ------------------------------- main menu ------------------------------ */

  const main = el('div', 'mc-overlay mc-menu');
  main.innerHTML = `
    <div class="mc-menu-inner">
      <h1 class="mc-logo">PARADISE<br />VICE</h1>
      <div class="mc-logo-sub">Paradise has a price</div>
      <div class="mc-menu-rule"></div>
      <nav class="mc-menu-nav">
        <button class="mc-menu-item is-primary" data-nav="play" type="button">Play<span class="mc-menu-item-meta">Enter the city</span></button>
        <button class="mc-menu-item" data-nav="continue" type="button">Continue<span class="mc-menu-item-meta" data-continue>Saved profile</span></button>
        <button class="mc-menu-item" data-nav="settings" type="button">Settings</button>
        <button class="mc-menu-item" data-nav="controls" type="button">Controls</button>
        <button class="mc-menu-item" data-nav="credits" type="button">Credits</button>
      </nav>
      <div class="mc-save-chip" data-save><i></i><span>Rank 1 &middot; $2,400</span></div>
      <div class="mc-menu-foot">
        <span>v1.0 &middot; <b>100% client-side</b></span>
        <span>1:1 scale &middot; <b>procedural assets</b></span>
        <span>WebGL2 / Three.js</span>
      </div>
    </div>
    <div class="mc-menu-side">
      <div class="mc-label">Original work</div>
      <p>
        Paradise Vice is an independent open-world sandbox. Its city, characters, brands and soundtrack are
        invented for this build; every texture and sound is generated at runtime in your browser.
      </p>
    </div>`;

  const saveChip = main.querySelector('[data-save] span');
  const continueMeta = main.querySelector('[data-continue]');

  main.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nav = btn.getAttribute('data-nav');
      if (nav === 'play') api.start?.();
      else if (nav === 'continue') api.start?.();
      else if (nav === 'settings') showSub('settings');
      else if (nav === 'controls') showSub('controls');
      else if (nav === 'credits') showSub('credits');
    });
  });

  /* -------------------------------- submenu ------------------------------- */

  const sub = el('div', 'mc-overlay');
  const subPanel = el('div', 'mc-panel mc-anim-in');
  subPanel.style.width = 'min(760px, 92vw)';
  subPanel.style.maxHeight = '88vh';
  subPanel.style.overflow = 'hidden';
  subPanel.innerHTML = `
    <div style="display:flex;align-items:center;gap:14px;padding:18px 64px 14px 24px;border-bottom:1px solid rgba(255,255,255,.09)">
      <button class="mc-btn is-ghost" data-sub-back type="button" style="height:32px;padding:0 12px">${ICONS.back} Back</button>
      <span class="mc-label" data-sub-title>Settings</span>
    </div>
    <div data-sub-body style="padding:22px 24px 26px;overflow-y:auto;max-height:calc(88vh - 72px)"></div>`;
  sub.appendChild(subPanel);
  const subTitle = subPanel.querySelector('[data-sub-title]');
  const subBody = subPanel.querySelector('[data-sub-body]');
  subPanel.querySelector('[data-sub-back]').addEventListener('click', () => {
    sub.classList.remove('is-open');
    closeSubHandler = null;
  });
  sub.addEventListener('pointerdown', (e) => {
    if (e.target === sub) {
      sub.classList.remove('is-open');
      closeSubHandler = null;
    }
  });
  subPanel.addEventListener('pointerdown', (e) => e.stopPropagation());

  let closeSubHandler = null;

  function showSub(kind) {
    subTitle.textContent = kind === 'settings' ? 'Settings' : kind === 'controls' ? 'Controls' : 'Credits';
    subBody.innerHTML = '';
    if (kind === 'settings') subBody.appendChild(settingsForm());
    else if (kind === 'controls') subBody.appendChild(controlsPanel());
    else subBody.appendChild(creditsPanel());
    sub.classList.add('is-open');
    closeSubHandler = () => sub.classList.remove('is-open');
  }

  /* ------------------------------ pause menu ------------------------------ */

  const pause = el('div', 'mc-overlay mc-pause');
  pause.innerHTML = `
    <div class="mc-panel mc-pause-panel mc-anim-in">
      <div class="mc-pause-side">
        <h2 class="mc-pause-title">Paused</h2>
        <div class="mc-pause-sub">Paradise Vice</div>
        <div class="mc-pause-nav">
          <button class="mc-tab is-active" data-pause="resume" type="button">Resume</button>
          <button class="mc-tab" data-pause="map" type="button">City map</button>
          <button class="mc-tab" data-pause="settings" type="button">Settings</button>
          <button class="mc-tab" data-pause="controls" type="button">Controls</button>
          <button class="mc-tab" data-pause="quit" type="button">Quit to menu</button>
        </div>
        <div class="mc-pause-foot">
          <div class="mc-label" data-pause-meta>Rank 1</div>
          <div style="font-family:var(--mono);font-size:11px;color:#cfe3f2" data-pause-cash>$2,400</div>
        </div>
      </div>
      <div class="mc-pause-body" data-pause-body></div>
    </div>`;
  const pauseClose = el('button', 'mc-close', ICONS.close);
  pauseClose.setAttribute('aria-label', 'Resume');
  pauseClose.addEventListener('click', () => api.resume?.());
  pause.querySelector('.mc-pause-panel').appendChild(pauseClose);

  pause.addEventListener('pointerdown', (e) => {
    if (e.target === pause) api.resume?.();
  });
  pause.querySelector('.mc-pause-panel').addEventListener('pointerdown', (e) => e.stopPropagation());

  const pauseBody = pause.querySelector('[data-pause-body]');
  const pauseMeta = pause.querySelector('[data-pause-meta]');
  const pauseCash = pause.querySelector('[data-pause-cash]');
  let pauseTab = 'overview';
  let pausedCtx = null;

  pause.querySelectorAll('[data-pause]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.getAttribute('data-pause');
      if (act === 'resume') api.resume?.();
      else if (act === 'map') api.openMap?.(true);
      else if (act === 'quit') {
        if (typeof api.quitToMenu === 'function') api.quitToMenu();
        else api.closeOverlay?.();
      } else {
        pauseTab = act;
        pause.querySelectorAll('[data-pause]').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderPauseBody();
      }
    });
  });

  function renderPauseBody() {
    pauseBody.innerHTML = '';
    if (pauseTab === 'settings') pauseBody.appendChild(settingsForm());
    else if (pauseTab === 'controls') pauseBody.appendChild(controlsPanel());
    else pauseBody.appendChild(overviewPanel());
    pauseMeta.textContent = `Rank ${state.rank} · ${state.stats.missionsDone} contracts`;
    pauseCash.textContent = fmtMoney(state.cash);
  }

  function overviewPanel() {
    const wrap = el('div');
    wrap.innerHTML = `
      <h3 class="mc-section-title">Session</h3>
      <div class="mc-section-sub">Your night so far</div>
      <div class="mc-complete-stats" style="justify-content:flex-start;gap:36px;margin:0 0 20px">
        <div class="mc-complete-stat"><b>${state.stats.missionsDone}</b><span>Contracts</span></div>
        <div class="mc-complete-stat"><b>${state.stats.kills}</b><span>Takedowns</span></div>
        <div class="mc-complete-stat"><b>${Math.round(state.stats.distanceDriven / 1000)}</b><span>Km driven</span></div>
        <div class="mc-complete-stat"><b>${fmtMoney(state.bank)}</b><span>In the bank</span></div>
      </div>`;
    const mission = pausedCtx?.mission;
    if (mission) {
      const card = el('div', 'mc-phone-card is-hot');
      card.innerHTML = `
        <div class="mc-phone-card-top">
          <div class="mc-phone-card-title">${mission.title || 'Active contract'}</div>
          <div class="mc-phone-card-tag">Active</div>
        </div>
        <p>${mission.objective || ''}</p>`;
      wrap.appendChild(card);
    } else {
      const note = el('div', 'mc-phone-empty');
      note.innerHTML = 'No active contract.<br>Open your phone (P) to browse the board.';
      wrap.appendChild(note);
    }
    const btn = el('button', 'mc-btn is-primary', 'Resume game');
    btn.type = 'button';
    btn.addEventListener('click', () => api.resume?.());
    wrap.appendChild(btn);
    return wrap;
  }

  /* ------------------------------- settings ------------------------------- */

  function settingRow(label, hint, control) {
    const row = el('div', 'mc-setting');
    const left = el('div');
    left.appendChild(el('div', 'mc-setting-label', label));
    if (hint) left.appendChild(el('div', 'mc-setting-hint', hint));
    row.appendChild(left);
    const right = el('div', 'mc-setting-control');
    right.appendChild(control);
    row.appendChild(right);
    return row;
  }

  function slider(key, min, max, step, format = (v) => String(v)) {
    const wrap = el('div');
    wrap.style.display = 'flex';
    wrap.style.alignItems = 'center';
    wrap.style.gap = '10px';
    const range = document.createElement('input');
    range.type = 'range';
    range.className = 'mc-range';
    range.min = String(min);
    range.max = String(max);
    range.step = String(step);
    range.value = String(state.settings[key] ?? min);
    const value = el('span', 'mc-range-value', format(Number(range.value)));
    range.addEventListener('input', () => {
      const v = Number(range.value);
      value.textContent = format(v);
      api.setSetting?.(key, v);
    });
    wrap.appendChild(range);
    wrap.appendChild(value);
    return wrap;
  }

  function toggle(key) {
    const btn = el('button', 'mc-toggle' + (state.settings[key] ? ' is-on' : ''));
    btn.type = 'button';
    btn.setAttribute('aria-label', `Toggle ${key}`);
    btn.addEventListener('click', () => {
      const on = !state.settings[key];
      api.setSetting?.(key, on);
      btn.classList.toggle('is-on', on);
    });
    return btn;
  }

  function select(key, options) {
    const sel = document.createElement('select');
    sel.className = 'mc-select';
    for (const value of options) {
      const opt = document.createElement('option');
      opt.value = value;
      opt.textContent = value[0].toUpperCase() + value.slice(1);
      if (state.settings[key] === value) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => api.setSetting?.(key, sel.value));
    return sel;
  }

  function settingsForm() {
    const wrap = el('div');
    wrap.appendChild(el('h3', 'mc-section-title', 'Settings'));
    wrap.appendChild(el('div', 'mc-section-sub', 'Tuned for this machine'));

    wrap.appendChild(settingRow('Graphics quality', 'Shadows, bloom and population density', select('quality', ['low', 'medium', 'high', 'ultra'])));
    wrap.appendChild(settingRow('Field of view', 'Camera lens, 60–100°', slider('fov', 60, 100, 1, (v) => `${v}°`)));
    wrap.appendChild(settingRow('Mouse sensitivity', 'Look speed', slider('sensitivity', 0.2, 2.5, 0.05, (v) => v.toFixed(2))));
    wrap.appendChild(settingRow('Invert Y axis', 'Flipped vertical look', toggle('invertY')));
    wrap.appendChild(settingRow('Camera shake', 'Impacts, speed and explosions', toggle('cameraShake')));
    wrap.appendChild(settingRow('Subtitles', 'Mission dialogue and hints', toggle('subtitles')));
    wrap.appendChild(settingRow('Show performance', 'FPS and draw calls', toggle('showFps')));

    const audioTitle = el('h3', 'mc-section-title', 'Audio');
    audioTitle.style.marginTop = '26px';
    wrap.appendChild(audioTitle);
    wrap.appendChild(el('div', 'mc-section-sub', 'Master, music and effects'));
    wrap.appendChild(settingRow('Master volume', '', slider('masterVolume', 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`)));
    wrap.appendChild(settingRow('Music volume', '', slider('musicVolume', 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`)));
    wrap.appendChild(settingRow('Effects volume', '', slider('sfxVolume', 0, 1, 0.05, (v) => `${Math.round(v * 100)}%`)));

    const danger = el('div');
    danger.style.marginTop = '26px';
    danger.style.display = 'flex';
    danger.style.alignItems = 'center';
    danger.style.justifyContent = 'space-between';
    danger.style.gap = '16px';
    const note = el('div');
    note.appendChild(el('div', 'mc-setting-label', 'Reset profile'));
    note.appendChild(el('div', 'mc-setting-hint', 'Erases cash, rank, contracts and garage. Cannot be undone.'));
    danger.appendChild(note);
    const reset = el('button', 'mc-btn is-danger', 'Reset save');
    reset.type = 'button';
    let armed = false;
    let timer = 0;
    reset.addEventListener('click', () => {
      if (!armed) {
        armed = true;
        reset.textContent = 'Click again to confirm';
        timer = window.setTimeout(() => {
          armed = false;
          reset.textContent = 'Reset save';
        }, 3200);
        return;
      }
      window.clearTimeout(timer);
      armed = false;
      reset.textContent = 'Reset save';
      api.resetSave?.();
    });
    danger.appendChild(reset);
    wrap.appendChild(danger);
    return wrap;
  }

  /* ------------------------------- controls -------------------------------- */

  function controlsPanel() {
    const wrap = el('div');
    wrap.appendChild(el('h3', 'mc-section-title', 'Controls'));
    wrap.appendChild(el('div', 'mc-section-sub', 'Keyboard and mouse'));
    const grid = el('div', 'mc-controls-grid');
    let lastGroup = '';
    for (const [group, keys, action] of CONTROLS) {
      if (group && group !== lastGroup) {
        lastGroup = group;
        const head = el('div', 'mc-label', group);
        head.style.gridColumn = '1 / -1';
        head.style.marginTop = '14px';
        grid.appendChild(head);
      }
      const row = el('div', 'mc-control-row');
      row.appendChild(el('span', null, action));
      const keysWrap = el('div', 'mc-control-keys');
      for (const k of keys.split(' / ')) keysWrap.appendChild(keycap(k));
      row.appendChild(keysWrap);
      grid.appendChild(row);
    }
    wrap.appendChild(grid);
    const tip = el('div', 'mc-faint');
    tip.style.marginTop = '18px';
    tip.style.fontSize = '10.5px';
    tip.style.lineHeight = '1.6';
    tip.style.color = '#5f748a';
    tip.textContent = 'Mouse look requires pointer lock. Press Esc to release the cursor.';
    wrap.appendChild(tip);
    return wrap;
  }

  function creditsPanel() {
    const wrap = el('div', 'mc-credits');
    wrap.innerHTML = `
      <h3 class="mc-section-title">Credits</h3>
      <div class="mc-section-sub">An original work</div>
      <p>
        <b>PARADISE VICE</b> is an independent open-world sandbox built for the browser. The city, its districts,
        businesses, characters and soundtrack are original inventions made for this project.
      </p>
      <h4>Engineering</h4>
      <p>Real-time renderer, procedural PBR materials and city generator built on Three.js. Vehicle dynamics,
      pedestrian and traffic simulation, ballistics, mission scripting and UI are all custom code running
      client-side.</p>
      <h4>Art &amp; sound</h4>
      <p>Every texture, normal map, facade, neon sign and vehicle livery is drawn at runtime on canvas.
      All audio — engines, sirens, weapons and radio — is synthesized with the Web Audio API. No samples,
      no external assets, no network calls.</p>
      <h4>Thanks</h4>
      <p>To everyone who still believes a browser can hold a city.</p>
      <div class="mc-tiny">
        © 2026 Paradise Vice. An original work. Not affiliated with, endorsed by, or derived from any existing
        game, studio, city or brand. All trademarks belong to their respective owners.
      </div>`;
    return wrap;
  }

  /* ------------------------------- behaviour ------------------------------- */

  function refreshSaveChip() {
    const rank = state.rank || 1;
    const hasProgress = state.xp > 0 || state.stats.missionsDone > 0 || state.bank !== 18500;
    if (saveChip) saveChip.textContent = `Rank ${rank} · ${fmtMoney(state.cash)}`;
    if (continueMeta) continueMeta.textContent = hasProgress ? `Rank ${rank} · resume` : 'New profile';
  }

  function hideAll() {
    main.classList.remove('is-open');
    pause.classList.remove('is-open');
    sub.classList.remove('is-open');
    closeSubHandler = null;
  }

  // Mount the screens. Without this the whole menu system exists but is orphaned.
  root.appendChild(main);
  root.appendChild(sub);
  root.appendChild(pause);

  return {
    el: root,
    get isOpen() {
      return main.classList.contains('is-open') || pause.classList.contains('is-open') || sub.classList.contains('is-open');
    },
    get screen() {
      if (sub.classList.contains('is-open')) return 'sub';
      if (pause.classList.contains('is-open')) return 'pause';
      if (main.classList.contains('is-open')) return 'main';
      return null;
    },
    showMain() {
      hideAll();
      refreshSaveChip();
      main.classList.add('is-open');
    },
    showPause(tab = 'overview') {
      hideAll();
      pauseTab = tab === 'settings' || tab === 'controls' ? tab : 'overview';
      pause
        .querySelectorAll('[data-pause]')
        .forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-pause') === pauseTab));
      renderPauseBody();
      pause.classList.add('is-open');
    },
    showSub,
    hide: hideAll,
    update(ctx) {
      pausedCtx = ctx;
    },
    handleEscape() {
      if (sub.classList.contains('is-open')) {
        closeSubHandler?.();
        return true;
      }
      if (pause.classList.contains('is-open')) {
        api.resume?.();
        return true;
      }
      return main.classList.contains('is-open');
    },
    destroy() {
      root.remove();
    },
  };
}
