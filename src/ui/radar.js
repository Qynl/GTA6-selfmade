/**
 * Radar (HUD minimap) + the shared, cached city map used by the full map and the
 * phone. The radar is drawn procedurally from the road graph every frame so it
 * stays crisp at any zoom and can rotate with the camera; the full map is a
 * one-time 2048px canvas render.
 *
 * No DOM work at import time.
 */
import { CITY, blockRect, districtAt, roadX, roadZ } from '../world/roads.js';
import { CAPE_ROAD, CAPE_RADAR_PATHS } from '../world/capeContract.js';
import { REGION } from '../world/capeTerrain.js';
import { regionHeightAt } from '../world/headland.js';
export const RADAR_CAPE_PATHS = CAPE_RADAR_PATHS;
const HEAD_ROAD = CAPE_RADAR_PATHS.head;
const ISLAND_ROAD = CAPE_RADAR_PATHS.island;
const CAUSEWAY = CAPE_RADAR_PATHS.causeway;

const TAU = Math.PI * 2;

const TERRAIN_BANDS = ['#7a6847', '#43622e', '#5b7432', '#857b4b', '#a1957b'];
const terrainBand = (h) => (h < 2 ? 0 : h < 18 ? 1 : h < 34 ? 2 : h < 52 ? 3 : 4);

const DISTRICT_FILL = {
  beach: '#3a2a31',
  downtown: '#1d2836',
  industrial: '#26262b',
  suburb: '#1c2a22',
  uptown: '#222b38',
  midtown: '#1f2833',
  park: '#16301f',
  marina: '#182b33',
};

/* ------------------------------- full map -------------------------------- */

let cache = null;
let labels = null;

/**
 * Cached city map. Bounds include ocean margin east so the map has a horizon.
 * @returns {{canvas:HTMLCanvasElement,width:number,height:number,scale:number,
 *            bounds:{x0:number,z0:number,x1:number,z1:number},worldW:number,worldD:number}}
 */
export function getCityMap() {
  if (cache) return cache;
  const W = 2048;
  const bounds = {
    x0: CITY.minX - 30,
    z0: REGION.minZ - 30,
    x1: REGION.maxX + 30,
    z1: CITY.maxZ + 30,
  };
  const worldW = bounds.x1 - bounds.x0;
  const worldD = bounds.z1 - bounds.z0;
  const scale = W / worldW;
  const H = Math.round(worldD * scale);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const mx = (x) => (x - bounds.x0) * scale;
  const mz = (z) => (z - bounds.z0) * scale;

  // ocean base
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0b2437');
  g.addColorStop(1, '#061724');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Cape Halcyon and Isla Verano, banded by real elevation. The bands are what
  // make the map read as terrain rather than a flat silhouette.
  const cell = 18;
  for (let z = REGION.minZ; z < REGION.maxZ; z += cell) {
    for (let x = REGION.minX; x < REGION.maxX; x += cell) {
      const h = regionHeightAt(x + cell / 2, z + cell / 2);
      if (h === null || h < 0.15) continue;
      ctx.fillStyle = TERRAIN_BANDS[terrainBand(h)];
      ctx.fillRect(mx(x), mz(z), cell * scale + 1, cell * scale + 1);
    }
  }
  // Contour edges at every height-band change: the map now reads as stepped
  // relief instead of a single flat island silhouette.
  ctx.strokeStyle = 'rgba(245, 246, 226, 0.2)';
  ctx.lineWidth = 1;
  for (let z = REGION.minZ; z < REGION.maxZ; z += cell) {
    for (let x = REGION.minX; x < REGION.maxX; x += cell) {
      const h = regionHeightAt(x + cell / 2, z + cell / 2);
      if (h === null || h < 0.15) continue;
      const b = terrainBand(h);
      const left = regionHeightAt(x - cell / 2, z + cell / 2);
      const up = regionHeightAt(x + cell / 2, z - cell / 2);
      if ((left !== null && left >= 0.15 && terrainBand(left) !== b) || (up !== null && up >= 0.15 && terrainBand(up) !== b)) {
        ctx.strokeRect(mx(x), mz(z), cell * scale, cell * scale);
      }
    }
  }

  // causeway deck and the two coastal drives
  const strokePath = (path, width, color, dash) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    path.points.forEach((p, i) => (i ? ctx.lineTo(mx(p.x), mz(p.z)) : ctx.moveTo(mx(p.x), mz(p.z))));
    ctx.stroke();
    ctx.restore();
  };
  strokePath(HEAD_ROAD, 5, '#8b939c');
  strokePath(ISLAND_ROAD, 4, '#8b939c');
  strokePath(CAUSEWAY, 8, '#59636c');
  strokePath(CAUSEWAY, 1.2, 'rgba(255,255,255,0.45)', [7, 8]);

  // land mass
  ctx.fillStyle = '#0a1016';
  ctx.fillRect(mx(CITY.minX), mz(CITY.minZ), (CITY.maxX - CITY.minX) * scale, (CITY.maxZ - CITY.minZ) * scale);

  // blocks
  for (let j = 0; j < CITY.rows; j++) {
    for (let i = 0; i < CITY.cols; i++) {
      const r = blockRect(i, j);
      const d = districtAt(i, j);
      const x = mx(r.x0);
      const y = mz(r.z0);
      const w = CITY.blockW * scale;
      const h = CITY.blockD * scale;
      ctx.fillStyle = DISTRICT_FILL[d] || '#151b23';
      ctx.fillRect(x, y, w, h);

      if (d === 'park') {
        ctx.fillStyle = 'rgba(64, 140, 92, 0.22)';
        ctx.fillRect(x, y, w, h);
        // paths
        ctx.strokeStyle = 'rgba(140, 180, 150, 0.16)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.1, y + h * 0.5);
        ctx.bezierCurveTo(x + w * 0.4, y + h * 0.2, x + w * 0.6, y + h * 0.8, x + w * 0.9, y + h * 0.45);
        ctx.stroke();
      } else if (d === 'industrial') {
        ctx.fillStyle = 'rgba(120, 130, 140, 0.09)';
        for (let k = 0; k < 3; k++) {
          const bw = w * (0.22 + hash(i, j, k) * 0.24);
          const bh = h * (0.25 + hash(i, j, k + 7) * 0.3);
          ctx.fillRect(x + w * 0.12 + k * w * 0.26, y + h * 0.2 + hash(i, j, k + 3) * h * 0.4, bw, bh);
        }
      } else if (d === 'suburb') {
        ctx.fillStyle = 'rgba(70, 120, 80, 0.1)';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(180, 190, 200, 0.13)';
        for (let k = 0; k < 4; k++) {
          const bw = w * 0.16;
          const bh = h * 0.2;
          ctx.fillRect(x + w * 0.08 + (k % 2) * w * 0.46, y + h * 0.1 + Math.floor(k / 2) * h * 0.44, bw, bh);
        }
      } else {
        // building masses, deterministic per block
        const count = 2 + Math.floor(hash(i, j, 1) * 3);
        ctx.fillStyle = 'rgba(160, 190, 215, 0.1)';
        for (let k = 0; k < count; k++) {
          const bw = w * (0.2 + hash(i, j, k + 11) * 0.35);
          const bh = h * (0.2 + hash(i, j, k + 21) * 0.4);
          const bx = x + w * 0.08 + hash(i, j, k + 31) * (w - bw - w * 0.16);
          const by = y + h * 0.08 + hash(i, j, k + 41) * (h - bh - h * 0.16);
          ctx.fillRect(bx, by, bw, bh);
        }
      }

      // neon beach tint on the front row
      if (d === 'beach') {
        ctx.fillStyle = 'rgba(255, 46, 136, 0.05)';
        ctx.fillRect(x, y, w, h);
      }
    }
  }

  // roads
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#48586a';
  ctx.lineWidth = CITY.roadW * scale;
  ctx.beginPath();
  for (let i = 0; i <= CITY.cols; i++) {
    ctx.moveTo(mx(roadX(i)), mz(CITY.minZ));
    ctx.lineTo(mx(roadX(i)), mz(CITY.maxZ));
  }
  for (let j = 0; j <= CITY.rows; j++) {
    ctx.moveTo(mx(CITY.minX), mz(roadZ(j)));
    ctx.lineTo(mx(CITY.maxX), mz(roadZ(j)));
  }
  ctx.stroke();

  // centre lines
  ctx.strokeStyle = 'rgba(165, 190, 212, 0.34)';
  ctx.lineWidth = Math.max(1, scale * 0.6);
  ctx.setLineDash([scale * 5, scale * 7]);
  ctx.beginPath();
  for (let i = 0; i <= CITY.cols; i++) {
    ctx.moveTo(mx(roadX(i)), mz(CITY.minZ));
    ctx.lineTo(mx(roadX(i)), mz(CITY.maxZ));
  }
  for (let j = 0; j <= CITY.rows; j++) {
    ctx.moveTo(mx(CITY.minX), mz(roadZ(j)));
    ctx.lineTo(mx(CITY.maxX), mz(roadZ(j)));
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // beach + promenade
  ctx.fillStyle = '#3a3222';
  ctx.fillRect(mx(CITY.maxX), mz(CITY.minZ), CITY.beachWidth * scale, (CITY.maxZ - CITY.minZ) * scale);
  ctx.strokeStyle = 'rgba(255, 225, 190, 0.35)';
  ctx.lineWidth = Math.max(1.5, scale * 1.2);
  ctx.beginPath();
  ctx.moveTo(mx(CITY.maxX), mz(CITY.minZ));
  ctx.lineTo(mx(CITY.maxX), mz(CITY.maxZ));
  ctx.stroke();

  // shoreline + ocean gradient
  const shoreX = mx(CITY.beachX);
  const og = ctx.createLinearGradient(shoreX, 0, W, 0);
  og.addColorStop(0, 'rgba(24, 88, 106, 0.55)');
  og.addColorStop(0.2, 'rgba(9, 45, 66, 0.25)');
  og.addColorStop(1, 'rgba(4, 14, 24, 0)');
  ctx.fillStyle = og;
  ctx.fillRect(shoreX, 0, W - shoreX, H);
  ctx.strokeStyle = 'rgba(120, 230, 255, 0.5)';
  ctx.lineWidth = Math.max(1, scale * 0.9);
  ctx.beginPath();
  ctx.moveTo(shoreX, mz(CITY.minZ));
  ctx.lineTo(shoreX, mz(CITY.maxZ));
  ctx.stroke();

  // The approach cuts through the old north apron, which is painted after the
  // first road pass; redraw the two landmark routes on top of the city.
  strokePath(HEAD_ROAD, 5, '#8b939c');
  strokePath(CAUSEWAY, 8, '#59636c');
  strokePath(CAUSEWAY, 1.2, 'rgba(255,255,255,0.45)', [7, 8]);

  // subtle city edge fade
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 2;
  ctx.strokeRect(mx(CITY.minX), mz(CITY.minZ), (CITY.maxX - CITY.minX) * scale, (CITY.maxZ - CITY.minZ) * scale);

  cache = { canvas, width: W, height: H, scale, bounds, worldW, worldD };
  return cache;
}

function hash(i, j, k) {
  let h = (i * 374761393 + j * 668265263 + k * 2246822519) >>> 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** District label anchors for the full map. */
export function getDistrictLabels() {
  if (labels) return labels;
  const acc = new Map();
  for (let j = 0; j < CITY.rows; j++) {
    for (let i = 0; i < CITY.cols; i++) {
      const d = districtAt(i, j);
      if (d === 'beach' && i !== 13) continue;
      const r = blockRect(i, j);
      if (!acc.has(d)) acc.set(d, { sumX: 0, sumZ: 0, n: 0 });
      const a = acc.get(d);
      a.sumX += r.cx;
      a.sumZ += r.cz;
      a.n++;
    }
  }
  const names = {
    beach: 'OCEANFRONT',
    downtown: 'DOWNTOWN',
    industrial: 'THE DOCKS',
    suburb: 'PALMETTO HEIGHTS',
    uptown: 'NORTHSHORE',
    midtown: 'PARADISE CENTER',
    park: 'BOTANIC PARK',
    marina: 'MARINA',
  };
  labels = [...acc.entries()].map(([d, a]) => ({
    district: d,
    name: names[d] || d.toUpperCase(),
    x: a.sumX / a.n,
    z: a.sumZ / a.n,
  }));
  labels.push({ district: 'ocean', name: 'PARADISE BAY', x: CITY.beachX + 190, z: 0 });
  labels.push({ district: 'cape', name: REGION.capeName, x: 760, z: -1080 });
  labels.push({ district: 'island', name: REGION.island.name, x: REGION.island.x, z: REGION.island.z });
  labels.push({ district: 'bridge', name: 'HALCYON CAUSEWAY', x: 1268, z: -1242 });
  return labels;
}

/* --------------------------------- radar --------------------------------- */

const BLIP_STYLE = {
  mission: { color: '#ffcf5c', shape: 'diamond' },
  waypoint: { color: '#40e2ff', shape: 'diamond' },
  police: { color: '#ff3b4e', shape: 'police' },
  vehicle: { color: '#e9f2ff', shape: 'vehicle' },
  shop: { color: '#55e08a', shape: 'circle' },
  player: { color: '#ffffff', shape: 'arrow' },
};

/**
 * @param {{size?:number, blipScale?:number}} opts
 */
export function createRadar({ size = 196 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'mc-radar-canvas';
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let cssSize = size;
  let px = Math.round(size * dpr);
  canvas.width = px;
  canvas.height = px;
  let lastRotate = null;
  let frameTime = 0;

  function setSize(next) {
    cssSize = next;
    px = Math.round(next * dpr);
    canvas.width = px;
    canvas.height = px;
  }

  function project(wx, wz, originX, originZ, rot, zoom, center) {
    const dx = wx - originX;
    const dz = wz - originZ;
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    return [center + (dx * c - dz * s) * zoom, center + (dx * s + dz * c) * zoom];
  }

  function drawBlip(x, y, kind, t, scale) {
    const style = BLIP_STYLE[kind] || BLIP_STYLE.vehicle;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = style.color;
    ctx.strokeStyle = 'rgba(4, 8, 12, 0.9)';
    ctx.lineWidth = 1.4;
    if (style.shape === 'diamond') {
      const s = 4.6 * scale;
      const pulse = 1 + Math.sin(t * 4) * 0.14;
      ctx.shadowColor = style.color;
      ctx.shadowBlur = 9;
      ctx.beginPath();
      ctx.moveTo(0, -s * pulse);
      ctx.lineTo(s * pulse, 0);
      ctx.lineTo(0, s * pulse);
      ctx.lineTo(-s * pulse, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#08111a';
      ctx.beginPath();
      ctx.arc(0, 0, 1.4 * scale, 0, TAU);
      ctx.fill();
    } else if (style.shape === 'police') {
      const flip = Math.floor(t * 5) % 2 === 0;
      ctx.fillStyle = flip ? '#ff3b4e' : '#3d7dff';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 3.4 * scale, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (style.shape === 'vehicle') {
      ctx.shadowColor = 'rgba(255,255,255,0.5)';
      ctx.shadowBlur = 6;
      ctx.fillRect(-3.2 * scale, -2 * scale, 6.4 * scale, 4 * scale);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#0a1119';
      ctx.fillRect(-2.2 * scale, -1.1 * scale, 4.4 * scale, 2.2 * scale);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, 3.4 * scale, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#06110c';
      ctx.font = `700 ${6.5 * scale}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', 0, 0.4 * scale);
    }
    ctx.restore();
  }

  /**
   * @param {object} c ctx snapshot from hud
   * @param {{rotate?:boolean, fps?:number}} opts
   */
  function update(c, opts = {}) {
    frameTime += 0.016;
    const t = performance.now() / 1000;
    const R = px / 2;
    const player = c?.player || { x: 0, z: 0, heading: 0 };
    const inVehicle = !!player.vehicle;
    const camHeading = c?.camera?.heading ?? player.heading ?? 0;
    const rotateMap = opts.rotate !== false && inVehicle;
    const rot = rotateMap ? camHeading + Math.PI : 0;

    const radiusMeters = inVehicle ? 155 : 98;
    const zoom = (R - 2) / radiusMeters;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, px, px);
    ctx.save();
    ctx.beginPath();
    ctx.arc(R, R, R, 0, TAU);
    ctx.clip();

    // ground
    ctx.fillStyle = '#080d13';
    ctx.fillRect(0, 0, px, px);

    ctx.translate(R, R);
    ctx.rotate(rot);
    ctx.scale(zoom, zoom);
    ctx.translate(-player.x, -player.z);

    // ocean east of the shoreline
    const shore = CITY.beachX;
    const ocean = ctx.createLinearGradient(shore, 0, shore + 260, 0);
    ocean.addColorStop(0, '#0d2b3a');
    ocean.addColorStop(1, '#050e16');
    ctx.fillStyle = ocean;
    ctx.fillRect(shore, player.z - radiusMeters * 2, radiusMeters * 4, radiusMeters * 4);

    // Near the second landmass, blit its cached elevation-shaded chart. One
    // drawImage replaces hundreds of height samples per frame, and the radar
    // shows the same coastline and height bands as the full map.
    if (player.z < REGION.maxZ + 240 && player.x > REGION.minX - 350) {
      const map = getCityMap();
      const sx = (REGION.minX - map.bounds.x0) * map.scale;
      const cropZ1 = -870; // keep the old city's north edge out of the crop
      const sy = (REGION.minZ - map.bounds.z0) * map.scale;
      const sw = (REGION.maxX - REGION.minX) * map.scale;
      const sh = (cropZ1 - REGION.minZ) * map.scale;
      ctx.globalAlpha = 0.92;
      ctx.drawImage(map.canvas, sx, sy, sw, sh, REGION.minX, REGION.minZ, REGION.maxX - REGION.minX, cropZ1 - REGION.minZ);
      ctx.globalAlpha = 1;
    }

    // beach sand
    ctx.fillStyle = '#2b2519';
    ctx.fillRect(CITY.maxX, player.z - radiusMeters * 2, CITY.beachWidth, radiusMeters * 4);
    ctx.fillStyle = 'rgba(255, 219, 170, 0.18)';
    ctx.fillRect(shore - 1, player.z - radiusMeters * 2, 2, radiusMeters * 4);

    // visible blocks only
    const half = radiusMeters * 1.5;
    const i0 = Math.max(0, Math.floor((player.x - half - CITY.minX) / CITY.pitchX));
    const i1 = Math.min(CITY.cols, Math.ceil((player.x + half - CITY.minX) / CITY.pitchX));
    const j0 = Math.max(0, Math.floor((player.z - half - CITY.minZ) / CITY.pitchZ));
    const j1 = Math.min(CITY.rows, Math.ceil((player.z + half - CITY.minZ) / CITY.pitchZ));
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const r = blockRect(i, j);
        const d = districtAt(i, j);
        ctx.fillStyle = DISTRICT_FILL[d] || '#141a22';
        ctx.fillRect(r.x0, r.z0, CITY.blockW, CITY.blockD);
        if (d === 'park') {
          ctx.fillStyle = 'rgba(64, 150, 96, 0.28)';
          ctx.fillRect(r.x0, r.z0, CITY.blockW, CITY.blockD);
        } else {
          // building massing hint
          ctx.fillStyle = 'rgba(160, 190, 215, 0.12)';
          ctx.fillRect(r.x0 + 8, r.z0 + 8, CITY.blockW - 16, CITY.blockD - 16);
        }
      }
    }

    // roads
    ctx.lineCap = 'butt';
    ctx.strokeStyle = '#323d49';
    ctx.lineWidth = CITY.roadW;
    ctx.beginPath();
    for (let i = Math.max(0, i0 - 1); i <= Math.min(CITY.cols, i1 + 1); i++) {
      ctx.moveTo(roadX(i), player.z - half);
      ctx.lineTo(roadX(i), player.z + half);
    }
    for (let j = Math.max(0, j0 - 1); j <= Math.min(CITY.rows, j1 + 1); j++) {
      ctx.moveTo(player.x - half, roadZ(j));
      ctx.lineTo(player.x + half, roadZ(j));
    }
    ctx.stroke();

    ctx.strokeStyle = 'rgba(180, 200, 218, 0.24)';
    ctx.lineWidth = 0.7;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    for (let i = Math.max(0, i0 - 1); i <= Math.min(CITY.cols, i1 + 1); i++) {
      ctx.moveTo(roadX(i), player.z - half);
      ctx.lineTo(roadX(i), player.z + half);
    }
    for (let j = Math.max(0, j0 - 1); j <= Math.min(CITY.rows, j1 + 1); j++) {
      ctx.moveTo(player.x - half, roadZ(j));
      ctx.lineTo(player.x + half, roadZ(j));
    }
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();

    // view cone
    ctx.save();
    ctx.translate(R, R);
    const cone = ctx.createRadialGradient(0, 0, 4, 0, 0, R * 0.85);
    cone.addColorStop(0, 'rgba(64, 226, 255, 0.16)');
    cone.addColorStop(1, 'rgba(64, 226, 255, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R * 0.85, -Math.PI / 2 - 0.48, -Math.PI / 2 + 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // blips
    const blipScale = Math.max(0.72, px / 260);
    const list = Array.isArray(c?.blips) ? c.blips : [];
    for (const b of list) {
      if (b.kind === 'player') continue;
      const [bx, by] = project(b.x, b.z, player.x, player.z, rot, zoom, R);
      const dx = bx - R;
      const dy = by - R;
      const dist = Math.hypot(dx, dy);
      const maxR = R - 9;
      let x = bx;
      let y = by;
      let clamped = false;
      if (dist > maxR) {
        x = R + (dx / dist) * maxR;
        y = R + (dy / dist) * maxR;
        clamped = true;
      }
      ctx.globalAlpha = clamped ? 0.75 : 1;
      if (clamped) {
        // off-radar chevron
        const a = Math.atan2(dy, dx);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = BLIP_STYLE[b.kind]?.color || '#fff';
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(3.4, 2.4);
        ctx.lineTo(-3.4, 2.4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        drawBlip(x, y, b.kind, t, blipScale);
      }
      ctx.globalAlpha = 1;
    }

    // waypoint from ctx even if the lead did not include it in blips
    if (c?.waypoint) {
      const [bx, by] = project(c.waypoint.x, c.waypoint.z, player.x, player.z, rot, zoom, R);
      const dx = bx - R;
      const dy = by - R;
      const dist = Math.hypot(dx, dy);
      const maxR = R - 9;
      const x = dist > maxR ? R + (dx / dist) * maxR : bx;
      const y = dist > maxR ? R + (dy / dist) * maxR : by;
      drawBlip(x, y, 'waypoint', t, blipScale);
    }

    // player arrow
    ctx.save();
    ctx.translate(R, R);
    if (!rotateMap) ctx.rotate(Math.PI - (player.heading ?? 0));
    ctx.shadowColor = 'rgba(255,255,255,0.8)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -7.5);
    ctx.lineTo(5.2, 5.4);
    ctx.lineTo(0, 2.6);
    ctx.lineTo(-5.2, 5.4);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // rim + ticks
    ctx.save();
    ctx.translate(R, R);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, R - 0.5, 0, TAU);
    ctx.stroke();

    // north marker (rotates with the map)
    const nx = Math.sin(rot) * (R - 11);
    const ny = -Math.cos(rot) * (R - 11);
    ctx.fillStyle = 'rgba(6, 11, 16, 0.9)';
    ctx.beginPath();
    ctx.arc(nx, ny, 7, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.stroke();
    ctx.fillStyle = '#eaf6ff';
    ctx.font = '700 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', nx, ny + 0.5);
    ctx.restore();

    lastRotate = rotateMap;
    return { rotateMap };
  }

  return {
    canvas,
    ctx,
    get size() {
      return cssSize;
    },
    get dpr() {
      return dpr;
    },
    get rotateMap() {
      return lastRotate;
    },
    update,
    setSize,
    destroy() {
      canvas.remove();
    },
  };
}

/** Project a world position to full-map pixel coordinates. */
export function worldToMap(x, z, map = getCityMap()) {
  return { x: (x - map.bounds.x0) * map.scale, y: (z - map.bounds.z0) * map.scale };
}
