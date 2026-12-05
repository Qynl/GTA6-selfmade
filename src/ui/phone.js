/**
 * In-world smartphone: contracts, map, radio, contacts and quick settings.
 * Original device UI, all DOM, refreshed only while open.
 */
import { state } from '../game/state.js';
import { getCityMap } from './radar.js';

const TAU = Math.PI * 2;

const ICONS = {
  close: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 1l12 12M13 1L1 13"/></svg>',
  contracts:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
  radio:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2.5" y="8" width="19" height="12" rx="2"/><path d="M7 8V5.5M7 5.5l10-2"/><circle cx="8" cy="14" r="2.4"/><path d="M15 12.5h4M15 16h4"/></svg>',
  contacts:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8.5" r="3.5"/><path d="M4.5 20c.8-4 3.6-6 7.5-6s6.7 2 7.5 6"/></svg>',
  settings:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.2 5.2l2.1 2.1M16.7 16.7l2.1 2.1M18.8 5.2l-2.1 2.1M7.3 16.7l-2.1 2.1"/></svg>',
};

const TABS = [
  { id: 'contracts', label: 'Contracts', icon: ICONS.contracts },
  { id: 'map', label: 'Map', icon: ICONS.map },
  { id: 'radio', label: 'Radio', icon: ICONS.radio },
  { id: 'contacts', label: 'Contacts', icon: ICONS.contacts },
  { id: 'settings', label: 'Settings', icon: ICONS.settings },
];

const STATION_NAMES = ['Kona FM', 'Palm 88', 'Tradewind'];
const STATION_GENRES = ['Synthwave / 84 BPM', 'Lo-fi / 72 BPM', 'Dark wave / 96 BPM'];

const CONTACTS = [
  { name: 'Rhea Voss', role: 'Fixer', note: 'Runs the contract board on the beachfront.' },
  { name: 'Mako', role: 'Chop shop', note: 'Will move anything with four wheels. No questions.' },
  { name: 'Nova', role: 'Dispatch', note: 'Police scanner, taxi line, and the occasional tip.' },
  { name: 'Saul Rourke', role: 'MCPD detective', note: 'Do not call this number. Seriously.' },
];

function esc(text) {
  return String(text ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

export function createPhone(api, notify) {
  const root = document.createElement('div');
  root.className = 'mc-overlay mc-phone-overlay';
  root.innerHTML = `
    <div class="mc-phone-panel mc-anim-in" role="dialog" aria-label="Phone">
      <div class="mc-phone-screen">
        <div class="mc-phone-notch"></div>
        <div class="mc-phone-status">
          <span data-clock>--:--</span>
          <span class="mc-signal">
            <i style="height:4px"></i><i style="height:6px"></i><i style="height:8px"></i><i style="height:10px"></i>
            <span data-battery style="margin-left:6px">84%</span>
          </span>
        </div>
        <div class="mc-phone-head">
          <h3 class="mc-phone-title" data-title>Contracts</h3>
          <div class="mc-phone-sub" data-sub>Paradise Vice &middot; verified work</div>
        </div>
        <div class="mc-phone-content" data-content></div>
        <div class="mc-phone-tabs">
          ${TABS.map(
            (t) =>
              `<button class="mc-phone-tab${t.id === 'contracts' ? ' is-active' : ''}" data-tab="${t.id}" type="button">${t.icon}<span>${t.label}</span></button>`,
          ).join('')}
        </div>
        <button class="mc-close" type="button" aria-label="Close phone" style="top:34px;right:16px;width:28px;height:28px">${ICONS.close}</button>
      </div>
    </div>`;

  const content = root.querySelector('[data-content]');
  const titleEl = root.querySelector('[data-title]');
  const subEl = root.querySelector('[data-sub]');
  const clockEl = root.querySelector('[data-clock]');
  const batteryEl = root.querySelector('[data-battery]');
  const panel = root.querySelector('.mc-phone-panel');

  let tab = 'contracts';
  let open = false;
  let latest = null;
  let lastClock = '';
  let contractSignature = '';
  let miniMap = null;
  let miniCtx = null;
  let miniCanvas = null;
  let lastMini = 0;

  const subs = {
    contracts: 'Paradise Vice &middot; verified work',
    map: 'Live position &middot; tap to drop a pin',
    radio: 'Broadcast band &middot; no ads, no signal',
    contacts: 'People who answer after midnight',
    settings: 'Device preferences',
  };

  function contractsList() {
    let list = null;
    try {
      list = api.getContracts?.();
    } catch {
      list = null;
    }
    if (!Array.isArray(list)) list = latest?.contracts;
    if (!Array.isArray(list)) list = [];
    return list.filter(Boolean).slice(0, 8);
  }

  function renderContracts() {
    const list = contractsList();
    const activeId = latest?.mission?.id;
    titleEl.textContent = 'Contracts';
    if (!list.length) {
      content.innerHTML = `<div class="mc-phone-empty">No open contracts.<br>Check back after dark — the board updates every few minutes.</div>`;
      return;
    }
    content.innerHTML = list
      .map((c) => {
        const active = activeId && c.id === activeId;
        const payout = c.payout ?? c.cash ?? c.reward ?? 0;
        const dist = c.distance != null ? `${Math.round(c.distance)} m` : null;
        const tag = c.tag ?? c.type ?? 'Job';
        return `<div class="mc-phone-card${active ? ' is-hot' : ''}">
          <div class="mc-phone-card-top">
            <div class="mc-phone-card-title">${esc(c.title || 'Unnamed contract')}</div>
            <div class="mc-phone-card-tag">${active ? 'ACTIVE' : `$${Number(payout).toLocaleString('en-US')}`}</div>
          </div>
          <div class="mc-phone-card-meta">
            <span>${esc(tag)}</span>
            ${dist ? `<span>${dist}</span>` : ''}
            ${c.xp ? `<span>${Number(c.xp).toLocaleString('en-US')} XP</span>` : ''}
          </div>
          ${c.description || c.text ? `<p>${esc(c.description || c.text)}</p>` : ''}
          <button class="mc-btn is-primary is-wide" data-accept="${esc(c.id)}" type="button"${
            active || c.available === false ? ' disabled' : ''
          }>${active ? 'In progress' : c.available === false ? 'Locked' : 'Accept contract'}</button>
        </div>`;
      })
      .join('');
    content.querySelectorAll('[data-accept]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-accept');
        api.acceptMission?.(id);
      });
    });
  }

  function renderMap() {
    titleEl.textContent = 'Map';
    content.innerHTML = `
      <div class="mc-phone-map"><canvas data-mini style="display:block;width:100%;height:240px"></canvas></div>
      <div style="margin-top:10px">
        <button class="mc-btn is-wide" data-openmap type="button">Open full map</button>
      </div>
      <div class="mc-phone-row" style="margin-top:10px">
        <div>Waypoint<small data-wp>Not set</small></div>
        <button class="mc-btn" data-clearwp type="button">Clear</button>
      </div>`;
    miniCanvas = content.querySelector('[data-mini]');
    miniCtx = miniCanvas?.getContext('2d') || null;
    if (miniCanvas) {
      const rect = miniCanvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      miniCanvas.width = Math.max(1, Math.round((rect.width || 320) * dpr));
      miniCanvas.height = Math.max(1, Math.round((rect.height || 240) * dpr));
    }
    content.querySelector('[data-openmap]')?.addEventListener('click', () => api.openMap?.(true));
    content.querySelector('[data-clearwp]')?.addEventListener('click', () => {
      api.clearWaypoint?.();
      if (latest) latest.waypoint = null;
      const wp = content.querySelector('[data-wp]');
      if (wp) wp.textContent = 'Not set';
      drawMiniMap(true);
    });
    miniCanvas?.addEventListener('click', (e) => {
      if (!miniCanvas) return;
      const map = getCityMap();
      const rect = miniCanvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * miniCanvas.width;
      const y = ((e.clientY - rect.top) / rect.height) * miniCanvas.height;
      const sx = miniCanvas.width / map.width;
      const sy = miniCanvas.height / map.height;
      const s = Math.min(sx, sy);
      const offX = (miniCanvas.width - map.width * s) / 2;
      const offY = (miniCanvas.height - map.height * s) / 2;
      const wx = (x - offX) / s / map.scale + map.bounds.x0;
      const wz = (y - offY) / s / map.scale + map.bounds.z0;
      if (wx < map.bounds.x0 || wz < map.bounds.z0 || wx > map.bounds.x1 || wz > map.bounds.z1) return;
      api.setWaypoint?.(wx, wz);
      if (latest) latest.waypoint = { x: wx, z: wz };
      const wp = content.querySelector('[data-wp]');
      if (wp) wp.textContent = `${Math.round(wx)}, ${Math.round(wz)}`;
      drawMiniMap(true);
    });
    drawMiniMap(true);
  }

  function drawMiniMap(force = false) {
    if (!miniCtx || !miniCanvas) return;
    const now = performance.now();
    if (!force && now - lastMini < 220) return;
    lastMini = now;
    const map = getCityMap();
    const W = miniCanvas.width;
    const H = miniCanvas.height;
    const s = Math.min(W / map.width, H / map.height);
    const offX = (W - map.width * s) / 2;
    const offY = (H - map.height * s) / 2;
    miniCtx.setTransform(1, 0, 0, 1, 0, 0);
    miniCtx.clearRect(0, 0, W, H);
    miniCtx.fillStyle = '#050a10';
    miniCtx.fillRect(0, 0, W, H);
    miniCtx.drawImage(map.canvas, offX, offY, map.width * s, map.height * s);

    const toX = (wx) => offX + (wx - map.bounds.x0) * map.scale * s;
    const toY = (wz) => offY + (wz - map.bounds.z0) * map.scale * s;

    const wp = latest?.waypoint;
    if (wp) {
      miniCtx.fillStyle = '#40e2ff';
      miniCtx.beginPath();
      miniCtx.arc(toX(wp.x), toY(wp.z), 4, 0, TAU);
      miniCtx.fill();
    }
    const p = latest?.player;
    if (p) {
      miniCtx.save();
      miniCtx.translate(toX(p.x), toY(p.z));
      miniCtx.rotate(Math.PI - (p.heading ?? 0));
      miniCtx.fillStyle = '#fff';
      miniCtx.beginPath();
      miniCtx.moveTo(0, -6);
      miniCtx.lineTo(4.4, 5);
      miniCtx.lineTo(0, 2.4);
      miniCtx.lineTo(-4.4, 5);
      miniCtx.closePath();
      miniCtx.fill();
      miniCtx.restore();
    }
  }

  function renderRadio() {
    titleEl.textContent = 'Radio';
    const activeIndex = Number(state.settings.radioStation ?? 0);
    const live = latest?.station;
    content.innerHTML = `
      <div class="mc-phone-card" style="padding:16px">
        <div class="mc-phone-card-meta" style="margin:0 0 6px">Now playing</div>
        <div style="font-family:var(--display);font-size:26px;transform:skewX(-4deg);color:#fff">${esc(
          live?.name || STATION_NAMES[activeIndex] || 'Neon FM',
        )}</div>
        <div style="margin-top:4px;font-size:10.5px;color:#9fb4c6">${esc(live?.track || 'Signal locked')}</div>
        <div style="display:flex;gap:8px;margin-top:14px">
          <button class="mc-btn" data-radio-prev type="button">Prev</button>
          <button class="mc-btn is-primary" data-radio-next type="button">Next station</button>
        </div>
      </div>
      ${STATION_NAMES.map(
        (name, i) => `<div class="mc-phone-station${i === activeIndex ? ' is-on' : ''}">
          <div>
            <div class="mc-phone-station-name">${name}</div>
            <div class="mc-phone-station-genre">${STATION_GENRES[i]}</div>
          </div>
          <button class="mc-phone-play" data-station="${i}" type="button" aria-label="Tune ${name}">${
            i === activeIndex
              ? '<svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor"><rect x="3" y="2" width="3.4" height="12"/><rect x="9.6" y="2" width="3.4" height="12"/></svg>'
              : '<svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor"><path d="M4 2l9 6-9 6z"/></svg>'
          }</button>
        </div>`,
      ).join('')}
      <div class="mc-phone-row" style="margin-top:10px">
        <div>Radio<small>Music while you drive</small></div>
        <button class="mc-toggle${state.settings.radio ? ' is-on' : ''}" data-radio-toggle type="button" aria-label="Toggle radio"></button>
      </div>`;

    content.querySelector('[data-radio-next]')?.addEventListener('click', () => api.nextStation?.());
    content.querySelector('[data-radio-prev]')?.addEventListener('click', () => {
      const next = (Number(state.settings.radioStation ?? 0) + STATION_NAMES.length - 1) % STATION_NAMES.length;
      api.setRadioStation?.(next);
    });
    content.querySelectorAll('[data-station]').forEach((btn) => {
      btn.addEventListener('click', () => api.setRadioStation?.(Number(btn.getAttribute('data-station'))));
    });
    content.querySelector('[data-radio-toggle]')?.addEventListener('click', (e) => {
      const on = !state.settings.radio;
      api.setSetting?.('radio', on);
      e.currentTarget.classList.toggle('is-on', on);
    });
  }

  function renderContacts() {
    titleEl.textContent = 'Contacts';
    content.innerHTML = CONTACTS.map(
      (c) => `<div class="mc-phone-card">
        <div class="mc-phone-card-top">
          <div>
            <div class="mc-phone-card-title">${esc(c.name)}</div>
            <div class="mc-phone-card-meta" style="margin-top:3px"><span>${esc(c.role)}</span></div>
          </div>
          <button class="mc-btn" data-call="${esc(c.name)}" type="button">Call</button>
        </div>
        <p>${esc(c.note)}</p>
      </div>`,
    ).join('');
    content.querySelectorAll('[data-call]').forEach((btn) => {
      btn.addEventListener('click', () => {
        notify?.({ title: 'Calling', text: `${btn.getAttribute('data-call')} is not picking up.`, icon: 'phone' });
      });
    });
  }

  function renderSettings() {
    titleEl.textContent = 'Settings';
    const s = state.settings;
    content.innerHTML = `
      ${toggleRow('Radio', 'Music while you drive', 'radio', s.radio)}
      ${toggleRow('Camera shake', 'Impact and speed feedback', 'cameraShake', s.cameraShake)}
      ${toggleRow('Subtitles', 'Mission dialogue and hints', 'subtitles', s.subtitles)}
      ${toggleRow('Damage numbers', 'Show hit feedback', 'damageNumbers', s.damageNumbers)}
      <div class="mc-phone-row" style="margin-top:10px">
        <div>Master volume<small data-vol>${Math.round((s.masterVolume ?? 0.85) * 100)}%</small></div>
        <input class="mc-range" data-vol-range type="range" min="0" max="1" step="0.05" value="${s.masterVolume ?? 0.85}" />
      </div>
      <div class="mc-phone-row">
        <div>Quality<small>Graphics preset</small></div>
        <select class="mc-select" data-quality>
          ${['low', 'medium', 'high', 'ultra']
            .map((q) => `<option value="${q}"${s.quality === q ? ' selected' : ''}>${q[0].toUpperCase() + q.slice(1)}</option>`)
            .join('')}
        </select>
      </div>`;

    content.querySelectorAll('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-toggle');
        const on = !state.settings[key];
        api.setSetting?.(key, on);
        btn.classList.toggle('is-on', on);
      });
    });
    const range = content.querySelector('[data-vol-range]');
    range?.addEventListener('input', () => {
      const v = Number(range.value);
      const label = content.querySelector('[data-vol]');
      if (label) label.textContent = `${Math.round(v * 100)}%`;
      api.setSetting?.('masterVolume', v);
    });
    content.querySelector('[data-quality]')?.addEventListener('change', (e) => {
      api.setSetting?.('quality', e.target.value);
    });
  }

  function toggleRow(label, hint, key, on) {
    return `<div class="mc-phone-row">
      <div>${esc(label)}<small>${esc(hint)}</small></div>
      <button class="mc-toggle${on ? ' is-on' : ''}" data-toggle="${esc(key)}" type="button" aria-label="Toggle ${esc(label)}"></button>
    </div>`;
  }

  function renderTab() {
    titleEl.innerHTML = tab[0].toUpperCase() + tab.slice(1);
    subEl.innerHTML = subs[tab] || '';
    root.querySelectorAll('[data-tab]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-tab') === tab);
    });
    if (tab === 'contracts') renderContracts();
    else if (tab === 'map') renderMap();
    else if (tab === 'radio') renderRadio();
    else if (tab === 'contacts') renderContacts();
    else renderSettings();
    contractSignature = contractSignatureOf();
  }

  function contractSignatureOf() {
    return contractsList()
      .map((c) => `${c.id}:${c.payout ?? c.cash ?? ''}:${c.distance != null ? Math.round(c.distance / 25) : ''}`)
      .join('|');
  }

  function selectTab(next) {
    if (!TABS.some((t) => t.id === next)) return;
    tab = next;
    renderTab();
    content.scrollTop = 0;
  }

  root.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => selectTab(btn.getAttribute('data-tab')));
  });
  root.querySelector('.mc-close').addEventListener('click', () => api.openPhone?.(false));
  root.addEventListener('pointerdown', (e) => {
    if (e.target === root) api.openPhone?.(false);
  });
  panel.addEventListener('pointerdown', (e) => e.stopPropagation());

  return {
    el: root,
    get isOpen() {
      return open;
    },
    setOpen(next) {
      open = !!next;
      root.classList.toggle('is-open', open);
      if (open) {
        renderTab();
      }
    },
    update(ctx) {
      latest = ctx;
      const clock = ctx?.clock;
      const text = clock
        ? `${String(clock.hours ?? 0).padStart(2, '0')}:${String(clock.minutes ?? 0).padStart(2, '0')}`
        : '--:--';
      if (text !== lastClock) {
        lastClock = text;
        clockEl.textContent = text;
      }
      if (batteryEl) batteryEl.textContent = '84%';
      if (!open) return;

      if (tab === 'contracts') {
        const sig = contractSignatureOf();
        if (sig !== contractSignature) renderContracts();
      } else if (tab === 'map') {
        const wp = content.querySelector('[data-wp]');
        if (wp) wp.textContent = latest?.waypoint
          ? `${Math.round(latest.waypoint.x)}, ${Math.round(latest.waypoint.z)}`
          : 'Not set';
        drawMiniMap();
      } else if (tab === 'radio') {
        const name = latest?.station?.name;
        const active = content.querySelector('.mc-phone-station.is-on .mc-phone-station-name');
        if (name && active && active.textContent !== name) {
          renderRadio();
        }
      }
    },
    destroy() {
      root.remove();
    },
  };
}
