import type { BoxDef, MatKind } from '../core/types';
import type { DuelMap } from '../world/maps';

/**
 * RIVALS-style pre-match map vote.
 *
 * Every duel opens on this screen: each map in the pool is a large card with a
 * real picture of the layout, its difficulty and the live vote share. The
 * player votes with a click or 1-4; two rival voters lock their picks at ~1 s
 * and ~3 s, so the bars move like a real lobby. After 8 seconds the winner is
 * framed, held for a beat, and handed to the duel.
 *
 * The picture is not stock art: `drawMapPreview()` projects the map's own
 * BoxDefs (the same list collision is built from) with a small isometric
 * renderer, so every card is a top-down portrait of the actual battlefield.
 */

const VOTE_SECONDS = 8;
const PICKED_HOLD_MS = 1200;

export interface MapVoteCallbacks {
  onPick: (map: DuelMap) => void;
  onCancel: () => void;
}

type VoterId = 'you' | 'r1' | 'r2';

const VOTER_LABEL: Record<VoterId, string> = { you: 'YOU', r1: 'R1', r2: 'R2' };

/* -------------------------------------------------------------------------- */
/* Preview renderer                                                           */
/* -------------------------------------------------------------------------- */

type RGB = [number, number, number];

const MATERIAL_COLOR: Record<MatKind, RGB> = {
  arena: [231, 237, 248],
  arenaDark: [166, 175, 190],
  tile: [218, 222, 230],
  tileDark: [146, 152, 165],
  trim: [138, 147, 162],
  metal: [111, 120, 134],
  glass: [116, 189, 219],
  gold: [205, 165, 62],
  accent: [255, 185, 43],
  pad: [255, 178, 44],
  red: [184, 61, 55],
  blue: [49, 95, 158],
  grass: [108, 153, 84],
  asphalt: [70, 76, 86],
  brick: [156, 83, 71],
  roof: [56, 65, 78],
  water: [54, 121, 160],
  sand: [209, 190, 148],
  stone: [134, 140, 151],
};

const previewCache = new Map<string, string>();

const rgba = (c: RGB, shade: number, alpha = 1): string =>
  `rgba(${Math.round(c[0] * shade)},${Math.round(c[1] * shade)},${Math.round(c[2] * shade)},${alpha})`;

/**
 * Isometric portrait of one map, drawn from its collision boxes. Floors and
 * roads are painted first, then solids sorted far-to-near, then spawn markers
 * and a vignette. 720 x 400 gives a crisp card at any lobby resolution.
 */
export function drawMapPreview(
  layout: BoxDef[],
  accent: string,
  spawn?: [number, number, number],
  opponentSpawn?: [number, number, number],
  bounds?: { min: [number, number, number]; max: [number, number, number] },
  width = 720,
  height = 400,
): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Background: deep navy with a soft accent bloom.
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#0a1320');
  bg.addColorStop(0.55, '#0d1926');
  bg.addColorStop(1, '#070c14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  const bloom = ctx.createRadialGradient(width * 0.5, height * 0.42, 8, width * 0.5, height * 0.42, width * 0.62);
  bloom.addColorStop(0, `${accent}30`);
  bloom.addColorStop(0.55, `${accent}12`);
  bloom.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, width, height);

  const boxes = layout.filter((b) => b.render !== false);
  if (boxes.length === 0) return canvas.toDataURL('image/png');

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let maxTop = 1;
  for (const b of boxes) {
    if (!bounds) {
      minX = Math.min(minX, b.pos[0] - b.size[0] / 2);
      maxX = Math.max(maxX, b.pos[0] + b.size[0] / 2);
      minZ = Math.min(minZ, b.pos[2] - b.size[2] / 2);
      maxZ = Math.max(maxZ, b.pos[2] + b.size[2] / 2);
    }
    maxTop = Math.max(maxTop, b.pos[1] + b.size[1] / 2);
  }
  // Fit the playable bounds, not the scenery. Docks and Bridge have a 90 m
  // water plane and a 14 m crane; fitting those shrank the actual map into a
  // small island in a big blue diamond. The water is still drawn, just clipped.
  if (bounds) {
    minX = bounds.min[0];
    maxX = bounds.max[0];
    minZ = bounds.min[2];
    maxZ = bounds.max[2];
  }
  maxTop = Math.min(maxTop, 9);
  minX -= 1;
  maxX += 1;
  minZ -= 1;
  maxZ += 1;

  // Fit the isometric extents into the card, with room for the shadow.
  const pad = 34;
  const isoXSpan = maxX - minX + (maxZ - minZ);
  const isoYSpan = (maxX - minX + maxZ - minZ) * 0.5 + maxTop * 0.92;
  const k = Math.min((width - pad * 2) / isoXSpan, (height - pad * 2) / isoYSpan) * 0.92;
  const isoMinX = (minX - maxZ) * k;
  const isoMaxX = (maxX - minZ) * k;
  const isoMinY = ((minX + minZ) * 0.5 - maxTop * 0.92) * k;
  const isoMaxY = (maxX + maxZ) * 0.5 * k;
  const ox = width / 2 - (isoMinX + isoMaxX) / 2;
  const oy = height / 2 - (isoMinY + isoMaxY) / 2 + 8;

  const p = (x: number, z: number, y: number): [number, number] => [
    ox + (x - z) * k,
    oy + ((x + z) * 0.5 - y * 0.92) * k,
  ];
  const poly = (pts: Array<[number, number]>, fill: string, stroke?: string): void => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  };

  // Contact shadow under the whole map.
  ctx.save();
  ctx.translate(width / 2, oy + (maxX + maxZ) * 0.5 * k + 6);
  ctx.scale(1, 0.24);
  const shadow = ctx.createRadialGradient(0, 0, 4, 0, 0, Math.max(width, height) * 0.42);
  shadow.addColorStop(0, 'rgba(0,0,0,0.55)');
  shadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(width, height) * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const topOf = (b: BoxDef): number => b.pos[1] + b.size[1] / 2;
  const bottomOf = (b: BoxDef): number => b.pos[1] - b.size[1] / 2;

  // 0. Base floor. Arena's paver plane is not a BoxDef (it is a single plane in
  // buildArena), so the card needs its own floor diamond or the map would float
  // on the background. Grass, stone and asphalt slabs paint over it.
  poly(
    [p(minX, minZ, 0), p(maxX, minZ, 0), p(maxX, maxZ, 0), p(minX, maxZ, 0)],
    'rgba(206,216,230,0.94)',
  );

  // 1. Water and anything below the play floor (big soft shapes).
  for (const b of boxes) {
    const top = topOf(b);
    if (top > 0.15) continue;
    const c = MATERIAL_COLOR[b.mat ?? 'tile'];
    const alpha = (b.mat === 'water' ? 0.55 : 0.92) * (b.collide === false ? 0.9 : 1);
    const gold = b.mat === 'accent' || b.mat === 'pad';
    const corners = [
      p(b.pos[0] - b.size[0] / 2, b.pos[2] - b.size[2] / 2, Math.max(top, -1)),
      p(b.pos[0] + b.size[0] / 2, b.pos[2] - b.size[2] / 2, Math.max(top, -1)),
      p(b.pos[0] + b.size[0] / 2, b.pos[2] + b.size[2] / 2, Math.max(top, -1)),
      p(b.pos[0] - b.size[0] / 2, b.pos[2] + b.size[2] / 2, Math.max(top, -1)),
    ];
    poly(corners, rgba(c, gold ? 1 : 0.86, alpha));
  }

  // 2. Grid on the play floor, drawn once over the ground.
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = '#dce8f8';
  ctx.lineWidth = 1;
  const step = 4;
  for (let x = Math.ceil(minX / step) * step; x <= maxX; x += step) {
    const a = p(x, minZ, 0);
    const b = p(x, maxZ, 0);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
  for (let z = Math.ceil(minZ / step) * step; z <= maxZ; z += step) {
    const a = p(minX, z, 0);
    const b = p(maxX, z, 0);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Solids: far to near, sides then top. Only the two camera-facing sides
  // are painted so a back face never bleeds over a front one.
  const solids = boxes
    .filter((b) => topOf(b) > 0.15)
    .sort((a, b) => a.pos[0] + a.pos[2] - (b.pos[0] + b.pos[2]) || a.pos[1] - b.pos[1]);

  for (const b of solids) {
    const c = MATERIAL_COLOR[b.mat ?? 'tile'];
    const alpha = b.mat === 'glass' ? 0.68 : b.mat === 'water' ? 0.7 : 1;
    const top = topOf(b);
    const bottom = Math.max(bottomOf(b), 0);
    const rot = b.rot?.[1] ?? 0;
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    const hx = b.size[0] / 2;
    const hz = b.size[2] / 2;
    const local: Array<[number, number]> = [
      [-hx, -hz],
      [hx, -hz],
      [hx, hz],
      [-hx, hz],
    ];
    const world = local.map(([lx, lz]) => [b.pos[0] + lx * cos + lz * sin, b.pos[2] - lx * sin + lz * cos] as [number, number]);
    const topPts = world.map(([x, z]) => p(x, z, top));
    const gold = b.mat === 'accent' || b.mat === 'pad';
    const shade = gold ? 1 : 0.94;
    poly(topPts, rgba(c, shade, alpha), 'rgba(0,0,0,0.28)');
    // A ramp is a tilted slab: draw its top only, so the card reads a slope
    // instead of a wall standing where the ramp is.
    if (b.rot && Math.abs(b.rot[0]) > 0.01) continue;
    // Side faces whose normal points toward the camera (+x, +z).
    for (let i = 0; i < 4; i++) {
      const a = world[i];
      const d = world[(i + 1) % 4];
      // Outward normal of edge a->d (footprint is anticlockwise in x/z).
      const nx = d[1] - a[1];
      const nz = -(d[0] - a[0]);
      if (nx + nz <= 0.001) continue;
      const bottomA = p(a[0], a[1], bottom);
      const bottomB = p(d[0], d[1], bottom);
      const topB = p(d[0], d[1], top);
      const topA = p(a[0], a[1], top);
      const brightness = nx > nz ? 0.62 : 0.78;
      poly([topA, topB, bottomB, bottomA], rgba(c, gold ? 0.82 : brightness, alpha));
    }
  }

  // 4. Spawn markers: two glowing pads, so the card shows the duel axis.
  const marker = (pos: [number, number, number] | undefined, color: string): void => {
    if (!pos) return;
    const m = p(pos[0], pos[2], pos[1] + 0.06);
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(m[0], m[1], 5.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  };
  marker(spawn, accent);
  marker(opponentSpawn, '#ffffff');

  // 5. Cinematic vignette + a thin accent frame.
  const vig = ctx.createRadialGradient(width / 2, height / 2, height * 0.28, width / 2, height / 2, width * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(2,5,10,0.72)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = `${accent}55`;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, width - 2, height - 2);

  return canvas.toDataURL('image/png');
}

/* -------------------------------------------------------------------------- */
/* Overlay                                                                    */
/* -------------------------------------------------------------------------- */

export class MapVote {
  private callbacks: MapVoteCallbacks;
  private maps: DuelMap[] = [];
  private votes = new Map<VoterId, string>();
  private playerVote: string | null = null;
  private phase: 'idle' | 'voting' | 'picked' = 'idle';
  private startedAt = 0;
  private interval = 0;
  private timeout = 0;
  private lastSecond = -1;
  private winner: DuelMap | null = null;
  /** Inline styles and markup live in mapVote.css, imported by main.ts. */
  readonly root: HTMLElement;

  constructor(host: HTMLElement, callbacks: MapVoteCallbacks) {
    this.callbacks = callbacks;
    this.root = document.createElement('div');
    this.root.className = 'mv-layer hidden';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-modal', 'true');
    this.root.setAttribute('aria-label', 'Map vote');
    host.appendChild(this.root);
    this.root.addEventListener('click', this.onClick);
    window.addEventListener('keydown', this.onKey);
  }

  get isOpen(): boolean {
    return this.phase !== 'idle';
  }

  open(maps: DuelMap[]): void {
    this.closeTimers();
    this.maps = maps.slice();
    this.votes.clear();
    this.playerVote = null;
    this.winner = null;
    this.phase = 'voting';
    this.startedAt = performance.now();
    this.lastSecond = -1;
    this.root.classList.remove('hidden', 'locked');
    this.root.innerHTML = this.html();
    for (const img of Array.from(this.root.querySelectorAll('.mv-art img')) as HTMLImageElement[]) {
      const id = img.dataset.mapId ?? '';
      const map = this.maps.find((m) => m.id === id);
      if (!map) continue;
      let src = previewCache.get(map.id);
      if (!src) {
        src = drawMapPreview(map.layout, map.accent, map.spawn, map.opponentSpawn, map.botBounds);
        if (src) previewCache.set(map.id, src);
      }
      if (src) img.src = src;
    }
    this.renderVotes();
    this.setClock(VOTE_SECONDS);
    this.interval = window.setInterval(() => this.tick(), 100);
  }

  close(): void {
    this.closeTimers();
    this.phase = 'idle';
    this.root.classList.add('hidden');
    this.root.innerHTML = '';
  }

  private closeTimers(): void {
    if (this.interval) window.clearInterval(this.interval);
    if (this.timeout) window.clearTimeout(this.timeout);
    this.interval = 0;
    this.timeout = 0;
  }

  private html(): string {
    return `
      <div class="mv-backdrop" aria-hidden="true">
        <span class="mv-haze"></span>
        <span class="mv-floor"></span>
      </div>
      <div class="mv-shell">
        <header class="mv-head">
          <div class="mv-title">
            <span class="mv-kicker">PRE-MATCH · RANKED DUEL</span>
            <h1>MAP VOTE</h1>
          </div>
          <div class="mv-clock" aria-live="polite">
            <span>TIME LEFT</span>
            <b data-mv-clock>8</b>
          </div>
          <button type="button" class="mv-cancel" data-mv-cancel aria-label="Cancel map vote">✕</button>
        </header>
        <p class="mv-sub">
          <b>YOU + 2 RIVALS</b> PICK THE BATTLEFIELD · HIGHEST VOTE WINS
          <span>CLICK A CARD OR PRESS <b>1–4</b> · YOU CAN CHANGE YOUR VOTE</span>
        </p>
        <div class="mv-grid" data-mv-grid>
          ${this.maps.map((map, i) => this.card(map, i)).join('')}
        </div>
        <footer class="mv-foot">
          <span class="mv-status" data-mv-status>CASTING RIVAL VOTES…</span>
          <span>TIE GOES TO YOUR PICK</span>
        </footer>
      </div>`;
  }

  private card(map: DuelMap, index: number): string {
    return `
      <article class="mv-card" data-mv-card="${map.id}" tabindex="0" role="button"
        aria-label="Vote for ${map.name}" style="--mv-accent:${map.accent}">
        <div class="mv-art">
          <img data-map-id="${map.id}" alt="${map.name} map overview" draggable="false" />
          <span class="mv-index">${index + 1}</span>
          <span class="mv-diff mv-diff--${map.difficulty.toLowerCase()}">${map.difficulty.toUpperCase()}</span>
          <span class="mv-yours">YOUR VOTE</span>
          <span class="mv-picked-badge">MAP PICKED</span>
        </div>
        <div class="mv-info">
          <div class="mv-name">
            <h2>${map.name}</h2>
            <span class="mv-chips" data-mv-chips="${map.id}"></span>
          </div>
          <p>${map.tagline}</p>
          <div class="mv-meter">
            <span class="mv-bar"><i data-mv-bar="${map.id}"></i></span>
            <b data-mv-pct="${map.id}">0%</b>
          </div>
          <div class="mv-count" data-mv-count="${map.id}">0 / 3 VOTES</div>
        </div>
      </article>`;
  }

  private onClick = (event: MouseEvent): void => {
    const el = event.target as HTMLElement;
    if (el.closest('[data-mv-cancel]')) {
      if (this.phase === 'voting') this.cancel();
      return;
    }
    if (this.phase !== 'voting') return;
    const card = el.closest('[data-mv-card]') as HTMLElement | null;
    if (!card) return;
    const id = card.dataset.mvCard;
    if (id) this.vote('you', id);
  };

  private onKey = (event: KeyboardEvent): void => {
    if (this.phase === 'idle') return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (this.phase === 'voting') this.cancel();
      return;
    }
    if (this.phase !== 'voting') return;
    const card = (event.target as HTMLElement).closest?.('[data-mv-card]') as HTMLElement | null;
    if (card && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      if (card.dataset.mvCard) this.vote('you', card.dataset.mvCard);
      return;
    }
    const n = Number(event.key);
    if (Number.isInteger(n) && n >= 1 && n <= this.maps.length) {
      event.preventDefault();
      this.vote('you', this.maps[n - 1].id);
    }
  };

  private cancel(): void {
    this.close();
    this.callbacks.onCancel();
  }

  private vote(voter: VoterId, mapId: string): void {
    if (this.phase !== 'voting' || !this.maps.some((m) => m.id === mapId)) return;
    this.votes.set(voter, mapId);
    if (voter === 'you') {
      this.playerVote = mapId;
      this.status('YOUR VOTE IS LOCKED · YOU CAN STILL CHANGE IT');
    }
    this.renderVotes();
  }

  private tick(): void {
    if (this.phase !== 'voting') return;
    const elapsed = (performance.now() - this.startedAt) / 1000;
    const left = Math.max(0, VOTE_SECONDS - elapsed);
    const second = Math.ceil(left);
    if (second !== this.lastSecond) {
      this.lastSecond = second;
      this.setClock(second);
    }
    // Rival picks: one at ~1 s, one at ~3 s, each on a different card so the
    // bars visibly move even if the player has not voted yet.
    if (elapsed >= 1.0 && !this.votes.has('r1')) {
      this.vote('r1', this.maps[1 % this.maps.length].id);
      this.status('RIVAL R1 VOTED');
    }
    if (elapsed >= 3.0 && !this.votes.has('r2')) {
      this.vote('r2', this.maps[2 % this.maps.length].id);
      this.status('RIVAL R2 VOTED');
    }
    if (left <= 0) this.finish();
  }

  private setClock(seconds: number): void {
    const el = this.root.querySelector('[data-mv-clock]') as HTMLElement | null;
    if (!el) return;
    el.textContent = String(seconds);
    el.classList.toggle('low', seconds <= 3);
  }

  private status(text: string): void {
    const el = this.root.querySelector('[data-mv-status]') as HTMLElement | null;
    if (el) el.textContent = text;
  }

  private counts(): Map<string, number> {
    const counts = new Map<string, number>();
    for (const map of this.maps) counts.set(map.id, 0);
    for (const id of this.votes.values()) counts.set(id, (counts.get(id) ?? 0) + 1);
    return counts;
  }

  private renderVotes(): void {
    const counts = this.counts();
    const total = this.votes.size;
    for (const map of this.maps) {
      const n = counts.get(map.id) ?? 0;
      const pct = total > 0 ? Math.round((n / total) * 100) : 0;
      const bar = this.root.querySelector(`[data-mv-bar="${map.id}"]`) as HTMLElement | null;
      const pctEl = this.root.querySelector(`[data-mv-pct="${map.id}"]`) as HTMLElement | null;
      const countEl = this.root.querySelector(`[data-mv-count="${map.id}"]`) as HTMLElement | null;
      const chips = this.root.querySelector(`[data-mv-chips="${map.id}"]`) as HTMLElement | null;
      const card = this.root.querySelector(`[data-mv-card="${map.id}"]`) as HTMLElement | null;
      if (bar) bar.style.width = `${pct}%`;
      if (pctEl) pctEl.textContent = total > 0 ? `${pct}%` : '0%';
      if (countEl) countEl.textContent = `${n} / 3 VOTE${n === 1 ? '' : 'S'}`;
      if (chips) {
        const voters = (Array.from(this.votes.entries()) as Array<[VoterId, string]>)
          .filter(([, id]) => id === map.id)
          .map(([voter]) => `<i class="mv-chip mv-chip--${voter}">${VOTER_LABEL[voter]}</i>`)
          .join('');
        chips.innerHTML = voters;
      }
      if (card) {
        card.classList.toggle('voted', this.playerVote === map.id);
        card.setAttribute('aria-pressed', this.playerVote === map.id ? 'true' : 'false');
      }
    }
  }

  private finish(): void {
    if (this.phase !== 'voting') return;
    const counts = this.counts();
    let best = -1;
    for (const n of counts.values()) best = Math.max(best, n);
    const tied = this.maps.filter((m) => (counts.get(m.id) ?? 0) === best);
    // The player's pick wins a tie; otherwise the earliest card in the pool.
    const winner =
      (this.playerVote && tied.find((m) => m.id === this.playerVote)) || tied[0] || this.maps[0];
    const pct = this.votes.size > 0 ? Math.round(((counts.get(winner.id) ?? 0) / this.votes.size) * 100) : 0;
    const tieText = tied.length > 1 ? ' · TIE RULE' : '';
    this.phase = 'picked';
    this.winner = winner;
    if (this.interval) window.clearInterval(this.interval);
    this.interval = 0;
    const total = this.votes.size;
    if (this.root.querySelector('[data-mv-clock]')) this.setClock(0);
    const picked = this.root.querySelector(`[data-mv-card="${winner.id}"]`) as HTMLElement | null;
    picked?.classList.add('picked');
    this.root.classList.add('locked');
    this.status(`MAP PICKED · ${winner.name.toUpperCase()} · ${pct}%${tieText}`);
    const status = this.root.querySelector('[data-mv-status]') as HTMLElement | null;
    if (status) status.classList.add('picked');
    const sub = this.root.querySelector('.mv-sub') as HTMLElement | null;
    if (sub) sub.innerHTML = `<b>${winner.name.toUpperCase()}</b> SELECTED · DEPLOYING TO ${winner.difficulty.toUpperCase()}`;
    this.timeout = window.setTimeout(() => {
      this.timeout = 0;
      if (!this.winner) return;
      const pick = this.winner;
      this.close();
      this.callbacks.onPick(pick);
    }, PICKED_HOLD_MS);
  }

  destroy(): void {
    this.closeTimers();
    this.root.removeEventListener('click', this.onClick);
    window.removeEventListener('keydown', this.onKey);
    this.root.remove();
  }
}
