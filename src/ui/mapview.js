/**
 * Full-screen city map: cached static render, free pan/zoom, blips, district
 * labels and click-to-set-waypoint. Redraws at ~24 fps only while open.
 */
import { getCityMap, getDistrictLabels } from './radar.js';

const TAU = Math.PI * 2;

const ICONS = {
  close: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 1l12 12M13 1L1 13"/></svg>',
  plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 2v12M2 8h12"/></svg>',
  minus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 8h12"/></svg>',
  target:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="5.4"/><circle cx="8" cy="8" r="1.6" fill="currentColor" stroke="none"/><path d="M8 0v3M8 13v3M0 8h3M13 8h3"/></svg>',
};

export function createMapView(api) {
  const root = document.createElement('div');
  root.className = 'mc-overlay mc-map-overlay';
  root.innerHTML = `
    <div class="mc-panel mc-map-panel mc-anim-in">
      <div class="mc-map-head">
        <h3 class="mc-map-title">Paradise Vice</h3>
        <span class="mc-label">City Map</span>
        <div class="mc-map-legend">
          <span class="mc-legend-item"><i class="mc-dot is-player"></i>You</span>
          <span class="mc-legend-item"><i class="mc-dot is-mission"></i>Contract</span>
          <span class="mc-legend-item"><i class="mc-dot is-police"></i>Police</span>
          <span class="mc-legend-item"><i class="mc-dot is-shop"></i>Business</span>
        </div>
        <button class="mc-close" type="button" aria-label="Close map">${ICONS.close}</button>
      </div>
      <div class="mc-map-body">
        <canvas class="mc-map-canvas"></canvas>
        <div class="mc-map-side">
          <h5>Waypoint</h5>
          <div class="mc-map-waypoint">No waypoint set</div>
          <button class="mc-btn is-wide" data-act="clear" type="button">Clear waypoint</button>
          <button class="mc-btn is-primary is-wide" data-act="close" type="button">Back to game</button>
        </div>
        <div class="mc-map-tools">
          <button class="mc-map-tool" data-act="zoom-in" type="button" aria-label="Zoom in">${ICONS.plus}</button>
          <button class="mc-map-tool" data-act="zoom-out" type="button" aria-label="Zoom out">${ICONS.minus}</button>
          <button class="mc-map-tool" data-act="center" type="button" aria-label="Centre on player">${ICONS.target}</button>
        </div>
        <div class="mc-map-scale"><i></i><span data-scale>500 m</span></div>
        <div class="mc-map-hint">Drag to pan &middot; scroll to zoom &middot; <b>click</b> to set waypoint</div>
      </div>
    </div>`;

  const canvas = root.querySelector('.mc-map-canvas');
  const ctx2d = canvas.getContext('2d');
  const waypointEl = root.querySelector('.mc-map-waypoint');
  const scaleEl = root.querySelector('[data-scale]');
  const clearBtn = root.querySelector('[data-act="clear"]');

  let open = false;
  let map = null;
  let latest = null;
  let cam = { x: 0, z: 0, zoom: 0.8 };
  let drag = null;
  let moved = 0;
  let lastDraw = 0;
  let dpr = Math.min(2, window.devicePixelRatio || 1);
  let size = { w: 1, h: 1 };
  let centredOnce = false;

  const isOpen = () => open;

  function ensureMap() {
    if (!map) map = getCityMap();
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    size = { w: Math.max(1, rect.width), h: Math.max(1, rect.height) };
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(size.w * dpr);
    const h = Math.round(size.h * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function clampCam() {
    ensureMap();
    const b = map.bounds;
    const w = b.x1 - b.x0;
    const d = b.z1 - b.z0;
    const margin = 120;
    cam.x = Math.min(b.x1 - margin, Math.max(b.x0 + margin, cam.x));
    cam.z = Math.min(b.z1 - margin, Math.max(b.z0 + margin, cam.z));
    const fit = Math.min(size.w / w, size.h / d, 1.2);
    cam.zoom = Math.min(3.2, Math.max(Math.max(0.28, fit * 0.9), cam.zoom));
  }

  function toScreen(wx, wz) {
    return {
      x: size.w / 2 + (wx - cam.x) * cam.zoom,
      y: size.h / 2 + (wz - cam.z) * cam.zoom,
    };
  }

  function toWorld(sx, sy) {
    return {
      x: cam.x + (sx - size.w / 2) / cam.zoom,
      z: cam.z + (sy - size.h / 2) / cam.zoom,
    };
  }

  function draw() {
    if (!open) return;
    ensureMap();
    resize();
    const p = latest?.player || { x: 0, z: 0, heading: 0 };
    const w = size.w;
    const h = size.h;

    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx2d.clearRect(0, 0, w, h);
    ctx2d.fillStyle = '#050a10';
    ctx2d.fillRect(0, 0, w, h);

    // static map image, drawn in world units
    const topLeft = toScreen(map.bounds.x0, map.bounds.z0);
    const mw = map.worldW * cam.zoom;
    const mh = map.worldD * cam.zoom;
    ctx2d.imageSmoothingEnabled = true;
    ctx2d.imageSmoothingQuality = 'high';
    ctx2d.drawImage(map.canvas, topLeft.x, topLeft.y, mw, mh);

    // district labels (screen space)
    if (cam.zoom > 0.3) {
      const alpha = Math.min(0.92, 0.62 + (cam.zoom - 0.3) * 0.5);
      ctx2d.save();
      ctx2d.globalAlpha = alpha;
      ctx2d.fillStyle = 'rgba(232, 244, 255, 0.95)';
      ctx2d.shadowColor = 'rgba(4, 10, 16, 0.9)';
      ctx2d.shadowBlur = 4;
      ctx2d.font = '700 10.5px system-ui, -apple-system, sans-serif';
      ctx2d.textAlign = 'center';
      ctx2d.textBaseline = 'middle';
      for (const label of getDistrictLabels()) {
        const s = toScreen(label.x, label.z);
        if (s.x < -80 || s.y < -40 || s.x > w + 80 || s.y > h + 40) continue;
        const text = label.name.split('').join('\u200a');
        // A cape label at the edge used to be sliced mid-word. Keep the text
        // inside the panel while its anchor stays on the landmass.
        const pad = 60;
        const lx = Math.max(pad, Math.min(w - pad, s.x));
        const ly = Math.max(18, Math.min(h - 18, s.y));
        ctx2d.fillText(text, lx, ly);
      }
      ctx2d.restore();
    }

    // viewport grid frame
    ctx2d.save();
    ctx2d.strokeStyle = 'rgba(64, 226, 255, 0.05)';
    ctx2d.lineWidth = 1;
    for (let x = 0; x < w; x += 64) {
      ctx2d.beginPath();
      ctx2d.moveTo(x, 0);
      ctx2d.lineTo(x, h);
      ctx2d.stroke();
    }
    for (let y = 0; y < h; y += 64) {
      ctx2d.beginPath();
      ctx2d.moveTo(0, y);
      ctx2d.lineTo(w, y);
      ctx2d.stroke();
    }
    ctx2d.restore();

    // waypoint route line
    const wp = latest?.waypoint;
    const playerS = toScreen(p.x, p.z);
    if (wp) {
      const ws = toScreen(wp.x, wp.z);
      ctx2d.save();
      ctx2d.strokeStyle = 'rgba(64, 226, 255, 0.8)';
      ctx2d.lineWidth = 1.6;
      ctx2d.setLineDash([7, 7]);
      ctx2d.beginPath();
      ctx2d.moveTo(playerS.x, playerS.y);
      ctx2d.lineTo(ws.x, ws.y);
      ctx2d.stroke();
      ctx2d.setLineDash([]);
      drawWaypoint(ws.x, ws.y);
      ctx2d.restore();
    }

    // blips
    const blips = Array.isArray(latest?.blips) ? latest.blips : [];
    for (const b of blips) {
      if (b.kind === 'player') continue;
      const s = toScreen(b.x, b.z);
      if (s.x < -30 || s.y < -30 || s.x > w + 30 || s.y > h + 30) continue;
      drawBlip(s.x, s.y, b.kind);
    }

    // player
    ctx2d.save();
    ctx2d.translate(playerS.x, playerS.y);
    ctx2d.rotate(Math.PI - (p.heading ?? 0));
    ctx2d.shadowColor = 'rgba(255,255,255,0.9)';
    ctx2d.shadowBlur = 14;
    ctx2d.fillStyle = '#ffffff';
    ctx2d.beginPath();
    ctx2d.moveTo(0, -9);
    ctx2d.lineTo(6.2, 7);
    ctx2d.lineTo(0, 3.4);
    ctx2d.lineTo(-6.2, 7);
    ctx2d.closePath();
    ctx2d.fill();
    ctx2d.restore();

    // scale bar
    const metres = 500;
    const px = metres * cam.zoom;
    scaleEl.textContent = px > 220 ? '1 km' : px < 60 ? '200 m' : '500 m';
  }

  function drawBlip(x, y, kind) {
    const colors = {
      mission: '#ffcf5c',
      waypoint: '#40e2ff',
      police: '#ff3b4e',
      vehicle: '#e9f2ff',
      shop: '#55e08a',
    };
    const color = colors[kind] || '#e9f2ff';
    ctx2d.save();
    ctx2d.translate(x, y);
    ctx2d.shadowColor = color;
    ctx2d.shadowBlur = 12;
    ctx2d.fillStyle = color;
    if (kind === 'mission' || kind === 'waypoint') {
      ctx2d.beginPath();
      ctx2d.moveTo(0, -6);
      ctx2d.lineTo(6, 0);
      ctx2d.lineTo(0, 6);
      ctx2d.lineTo(-6, 0);
      ctx2d.closePath();
      ctx2d.fill();
      ctx2d.fillStyle = '#08111a';
      ctx2d.beginPath();
      ctx2d.arc(0, 0, 1.6, 0, TAU);
      ctx2d.fill();
    } else if (kind === 'police') {
      const flip = Math.floor(performance.now() / 200) % 2 === 0;
      ctx2d.fillStyle = flip ? '#ff3b4e' : '#4d82ff';
      ctx2d.beginPath();
      ctx2d.arc(0, 0, 4.4, 0, TAU);
      ctx2d.fill();
      ctx2d.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx2d.lineWidth = 1.2;
      ctx2d.stroke();
    } else if (kind === 'shop') {
      ctx2d.beginPath();
      ctx2d.arc(0, 0, 4.2, 0, TAU);
      ctx2d.fill();
      ctx2d.fillStyle = '#06110c';
      ctx2d.font = '700 7px system-ui, sans-serif';
      ctx2d.textAlign = 'center';
      ctx2d.textBaseline = 'middle';
      ctx2d.fillText('$', 0, 0.5);
    } else {
      ctx2d.fillRect(-3.6, -2.4, 7.2, 4.8);
    }
    ctx2d.restore();
  }

  function drawWaypoint(x, y) {
    ctx2d.save();
    ctx2d.translate(x, y);
    ctx2d.strokeStyle = '#40e2ff';
    ctx2d.fillStyle = '#40e2ff';
    ctx2d.lineWidth = 1.6;
    ctx2d.beginPath();
    ctx2d.arc(0, 0, 9, 0, TAU);
    ctx2d.stroke();
    ctx2d.beginPath();
    ctx2d.moveTo(0, -14);
    ctx2d.lineTo(0, -5);
    ctx2d.stroke();
    ctx2d.beginPath();
    ctx2d.moveTo(1, -14);
    ctx2d.lineTo(10, -11);
    ctx2d.lineTo(1, -8);
    ctx2d.closePath();
    ctx2d.fill();
    ctx2d.restore();
  }

  /* ------------------------------ interaction ----------------------------- */

  function updateWaypointLabel() {
    const wp = latest?.waypoint;
    if (!wp) {
      waypointEl.textContent = 'No waypoint set';
      clearBtn.style.visibility = 'hidden';
      return;
    }
    const p = latest?.player;
    const dist = p ? Math.round(Math.hypot(wp.x - p.x, wp.z - p.z)) : null;
    waypointEl.innerHTML = `GRID <b>${Math.round(wp.x)}, ${Math.round(wp.z)}</b>${
      dist != null ? `<br>${dist} m away` : ''
    }`;
    clearBtn.style.visibility = 'visible';
  }

  function onPointerDown(e) {
    if (e.button === 2) {
      api.clearWaypoint?.();
      return;
    }
    if (e.button !== 0) return;
    canvas.setPointerCapture?.(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, camX: cam.x, camZ: cam.z };
    moved = 0;
    canvas.classList.add('is-dragging');
  }

  function onPointerMove(e) {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    moved = Math.max(moved, Math.hypot(dx, dy));
    cam.x = drag.camX - dx / cam.zoom;
    cam.z = drag.camZ - dy / cam.zoom;
    clampCam();
    draw();
  }

  function onPointerUp(e) {
    if (!drag) return;
    const wasDrag = moved > 5;
    drag = null;
    canvas.classList.remove('is-dragging');
    if (!wasDrag && e.button === 0) {
      const rect = canvas.getBoundingClientRect();
      const world = toWorld(e.clientX - rect.left, e.clientY - rect.top);
      api.setWaypoint?.(world.x, world.z);
      latest = latest ? { ...latest, waypoint: { x: world.x, z: world.z } } : latest;
      updateWaypointLabel();
      draw();
    }
  }

  function onWheel(e) {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const before = toWorld(mx, my);
    const factor = e.deltaY > 0 ? 0.86 : 1.16;
    cam.zoom = Math.min(3.2, Math.max(0.28, cam.zoom * factor));
    const after = toWorld(mx, my);
    cam.x += before.x - after.x;
    cam.z += before.z - after.z;
    clampCam();
    draw();
  }

  function centreOnPlayer() {
    const p = latest?.player;
    ensureMap();
    if (p) {
      cam.x = p.x;
      cam.z = p.z;
    }
    cam.zoom = Math.max(cam.zoom, 1.1);
    clampCam();
    draw();
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', () => {
    drag = null;
    canvas.classList.remove('is-dragging');
  });
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('dblclick', centreOnPlayer);

  root.querySelector('.mc-close').addEventListener('click', () => api.openMap?.(false));
  root.querySelector('[data-act="close"]').addEventListener('click', () => api.openMap?.(false));
  root.querySelector('[data-act="clear"]').addEventListener('click', () => {
    api.clearWaypoint?.();
    latest = latest ? { ...latest, waypoint: null } : latest;
    updateWaypointLabel();
    draw();
  });
  root.querySelector('[data-act="zoom-in"]').addEventListener('click', () => {
    cam.zoom = Math.min(3.2, cam.zoom * 1.22);
    clampCam();
    draw();
  });
  root.querySelector('[data-act="zoom-out"]').addEventListener('click', () => {
    cam.zoom = Math.max(0.28, cam.zoom / 1.22);
    clampCam();
    draw();
  });
  root.querySelector('[data-act="center"]').addEventListener('click', centreOnPlayer);
  root.addEventListener('pointerdown', (e) => {
    if (e.target === root) api.openMap?.(false);
  });

  root.querySelector('.mc-map-panel').addEventListener('pointerdown', (e) => e.stopPropagation());

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => open && draw()) : null;
  if (ro) ro.observe(canvas);

  return {
    el: root,
    get isOpen() {
      return open;
    },
    setOpen(next) {
      open = !!next;
      root.classList.toggle('is-open', open);
      if (open) {
        ensureMap();
        resize();
        const p = latest?.player;
        if (!centredOnce && p) {
          cam.x = p.x;
          cam.z = p.z;
          centredOnce = true;
        }
        clampCam();
        updateWaypointLabel();
        draw();
      } else {
        drag = null;
      }
    },
    update(ctx) {
      latest = ctx;
      if (!open) return;
      const now = performance.now();
      if (now - lastDraw < 42) {
        // still keep the waypoint readout live without repainting the map
        return;
      }
      lastDraw = now;
      draw();
    },
    centreOnPlayer,
    destroy() {
      ro?.disconnect();
      root.remove();
    },
  };
}
