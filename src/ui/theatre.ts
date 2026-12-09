import {
  CAMERA_TOURS,
  type CameraTour,
} from '../replay/playback';
import {
  formatClipDate,
  formatDuration,
  type ReplayClip,
} from '../replay/recorder';

/**
 * THEATRE — the in-game gallery.
 *
 * Matches recorded by the replay recorder appear as cards with generated key
 * art; pressing play hands the clip to the 3D ReplayPlayback that runs behind
 * this overlay. The cinematic tab ships three directed camera films of the
 * arena so the gallery is never empty.
 */

export interface TheatreCallbacks {
  onPlayClip: (clip: ReplayClip) => void;
  onPlayTour: (tour: CameraTour) => void;
  onDelete: (id: string) => void;
  onExit: () => void;
  onSeek: (fraction: number) => void;
  onTogglePause: () => void;
  onCycleSpeed: () => void;
  onCycleCamera: () => void;
  onReplay: () => void;
}

export class Theatre {
  readonly root: HTMLElement;
  private callbacks: TheatreCallbacks;
  private clips: ReplayClip[] = [];
  private tab: 'clips' | 'tours' = 'clips';
  private playing = false;
  private listEl: HTMLElement;
  private playerEl: HTMLElement;
  private titleEl: HTMLElement;
  private subEl: HTMLElement;
  private barEl: HTMLElement;
  private timeEl: HTMLElement;
  private pauseBtn: HTMLElement;
  private speedBtn: HTMLElement;
  private cameraBtn: HTMLElement;
  private endEl: HTMLElement;
  private seekEl: HTMLElement;
  private titlecardEl: HTMLElement;
  private titleTimer = 0;
  private fraction = 0;

  constructor(root: HTMLElement, callbacks: TheatreCallbacks) {
    this.callbacks = callbacks;
    this.root = document.createElement('div');
    this.root.className = 'theatre hidden';
    this.root.innerHTML = `
      <header class="th-head">
        <div class="th-brand">
          <span class="th-kicker">IN-ENGINE CAPTURES</span>
          <h1>THEATRE</h1>
        </div>
        <div class="th-tabs" role="tablist">
          <button class="th-tab on" data-tab="clips" role="tab" aria-selected="true">MY MATCHES</button>
          <button class="th-tab" data-tab="tours" role="tab" aria-selected="false">CINEMATICS</button>
        </div>
        <button class="th-close" data-close aria-label="Close theatre">✕</button>
      </header>
      <div class="th-body" id="thList"></div>
      <footer class="th-foot">
        <span><b>V</b> in a match saves the last 30 seconds</span>
        <span>Replays are rendered in-engine — nothing is downloaded or uploaded.</span>
      </footer>

      <div class="th-player hidden">
        <div class="th-fade"></div>
        <div class="th-bars"><i></i><i></i></div>
        <div class="th-titlecard">
          <span class="th-now">NOW PLAYING</span>
          <h2 data-title></h2>
          <p data-sub></p>
        </div>
        <div class="th-end hidden">
          <span>REPLAY COMPLETE</span>
          <div>
            <button class="th-btn th-btn-gold" data-p="replay">PLAY AGAIN</button>
            <button class="th-btn" data-p="back">BACK TO THEATRE</button>
          </div>
        </div>
        <div class="th-hud">
          <div class="th-progress" data-seek role="slider" aria-label="Replay position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><i></i></div>
          <div class="th-controls">
            <button class="th-btn th-btn-gold" data-p="pause">PAUSE</button>
            <span class="th-time">0:00 / 0:00</span>
            <span class="th-spacer"></span>
            <button class="th-btn" data-p="camera">CAM · DIRECTOR</button>
            <button class="th-btn" data-p="speed">1.0×</button>
            <button class="th-btn" data-p="exit">EXIT ✕</button>
          </div>
        </div>
      </div>
    `;
    root.appendChild(this.root);

    this.listEl = this.root.querySelector('#thList') as HTMLElement;
    this.playerEl = this.root.querySelector('.th-player') as HTMLElement;
    this.titleEl = this.root.querySelector('[data-title]') as HTMLElement;
    this.subEl = this.root.querySelector('[data-sub]') as HTMLElement;
    this.barEl = this.root.querySelector('.th-progress i') as HTMLElement;
    this.timeEl = this.root.querySelector('.th-time') as HTMLElement;
    this.pauseBtn = this.root.querySelector('[data-p="pause"]') as HTMLElement;
    this.speedBtn = this.root.querySelector('[data-p="speed"]') as HTMLElement;
    this.cameraBtn = this.root.querySelector('[data-p="camera"]') as HTMLElement;
    this.endEl = this.root.querySelector('.th-end') as HTMLElement;
    this.seekEl = this.root.querySelector('[data-seek]') as HTMLElement;
    this.titlecardEl = this.root.querySelector('.th-titlecard') as HTMLElement;

    this.bind();
    this.render();
  }

  get isOpen(): boolean {
    return !this.root.classList.contains('hidden');
  }

  get isPlaying(): boolean {
    return this.playing;
  }

  open(clips: ReplayClip[]): void {
    this.clips = clips;
    this.root.classList.remove('hidden');
    this.showPlayer(false);
    this.root.classList.remove('playing');
    this.render();
  }

  close(): void {
    this.root.classList.add('hidden');
    this.root.classList.remove('playing');
    if (this.titleTimer) window.clearTimeout(this.titleTimer);
    this.titleTimer = 0;
    this.titlecardEl.classList.remove('faded');
    this.playing = false;
  }

  setClips(clips: ReplayClip[]): void {
    this.clips = clips;
    if (!this.playing) this.render();
  }

  private bind(): void {
    this.root.addEventListener('click', (e) => {
      const el = e.target as HTMLElement;
      const tab = el.closest('[data-tab]') as HTMLElement | null;
      if (tab) {
        this.tab = tab.dataset.tab === 'tours' ? 'tours' : 'clips';
        this.render();
        return;
      }
      if (el.closest('[data-close]')) {
        this.callbacks.onExit();
        return;
      }
      const playClip = el.closest('[data-play-clip]') as HTMLElement | null;
      if (playClip) {
        const clip = this.clips.find((c) => c.id === playClip.dataset.playClip);
        if (clip) this.callbacks.onPlayClip(clip);
        return;
      }
      const playTour = el.closest('[data-play-tour]') as HTMLElement | null;
      if (playTour) {
        const tour = CAMERA_TOURS.find((t) => t.id === playTour.dataset.playTour);
        if (tour) this.callbacks.onPlayTour(tour);
        return;
      }
      const del = el.closest('[data-del]') as HTMLElement | null;
      if (del) {
        const id = del.dataset.del as string;
        if (window.confirm('Delete this replay?')) this.callbacks.onDelete(id);
        return;
      }

      const p = (el.closest('[data-p]') as HTMLElement | null)?.dataset.p;
      switch (p) {
        case 'pause': this.callbacks.onTogglePause(); break;
        case 'speed': this.callbacks.onCycleSpeed(); break;
        case 'camera': this.callbacks.onCycleCamera(); break;
        case 'exit': this.callbacks.onExit(); break;
        case 'replay': this.callbacks.onReplay(); break;
        case 'back': this.callbacks.onExit(); break;
      }
    });

    const seek = (e: MouseEvent): void => {
      const rect = this.seekEl.getBoundingClientRect();
      if (rect.width <= 0) return;
      this.callbacks.onSeek(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
    };
    this.seekEl.addEventListener('click', seek);
    this.seekEl.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const next = Math.max(0, Math.min(1, this.fraction + (e.key === 'ArrowLeft' ? -0.05 : 0.05)));
      this.callbacks.onSeek(next);
    });
  }

  private render(): void {
    for (const b of Array.from(this.root.querySelectorAll('.th-tab')) as HTMLElement[]) {
      const on = b.dataset.tab === this.tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    if (this.tab === 'clips') {
      this.listEl.innerHTML = this.clips.length
        ? this.clips.map((c) => this.clipCard(c)).join('')
        : `<div class="th-empty">
            <div class="th-empty-icon">◉</div>
            <h3>NO REPLAYS YET</h3>
            <p>Play a match, then press <b>V</b> to save the last 30 seconds. Every session is also recorded automatically and kept here when you leave the range.</p>
          </div>`;
    } else {
      this.listEl.innerHTML = CAMERA_TOURS.map((t) => this.tourCard(t)).join('');
    }
  }

  private clipCard(c: ReplayClip): string {
    const acc = c.accuracy > 0 ? `${Math.round(c.accuracy * 100)}%` : '—';
    return `
      <article class="th-card">
        <div class="th-thumb">
          <img src="./art/${c.art}.jpg" alt="" loading="lazy" />
          <span class="th-dur">${formatDuration(c.duration)}</span>
          <span class="th-tag">REPLAY</span>
          <button class="th-play" data-play-clip="${c.id}" aria-label="Play replay">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>
          </button>
        </div>
        <div class="th-card-body">
          <h3>${escapeHtml(c.title)}</h3>
          <div class="th-meta">${escapeHtml(c.map)} · ${formatClipDate(c.date)}</div>
          <div class="th-stats">
            <span>KILLS <b>${c.kills}</b></span>
            <span>DEATHS <b>${c.deaths}</b></span>
            <span>SESS ACC <b>${acc}</b></span>
            <span>SESS TTK <b>${c.bestTTK > 0 ? `${c.bestTTK.toFixed(2)}s` : '—'}</b></span>
          </div>
          <div class="th-card-actions">
            <button class="th-btn th-btn-gold" data-play-clip="${c.id}">WATCH REPLAY</button>
            <button class="th-btn th-btn-ghost" data-del="${c.id}">DELETE</button>
          </div>
        </div>
      </article>`;
  }

  private tourCard(t: CameraTour): string {
    return `
      <article class="th-card">
        <div class="th-thumb">
          <img src="./art/${t.art}.jpg" alt="" loading="lazy" />
          <span class="th-dur">${formatDuration(t.duration)}</span>
          <span class="th-tag">CINEMATIC</span>
          <button class="th-play" data-play-tour="${t.id}" aria-label="Play cinematic">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>
          </button>
        </div>
        <div class="th-card-body">
          <h3>${escapeHtml(t.title)}</h3>
          <div class="th-meta">${escapeHtml(t.map)} · DIRECTORED CAMERA</div>
          <div class="th-stats">
            <span>SHOTS <b>${t.shots.length}</b></span>
            <span>LENGTH <b>${formatDuration(t.duration)}</b></span>
            <span>ENGINE <b>IN-GAME</b></span>
          </div>
          <div class="th-card-actions">
            <button class="th-btn th-btn-gold" data-play-tour="${t.id}">PLAY CINEMATIC</button>
          </div>
        </div>
      </article>`;
  }

  showPlayer(active: boolean): void {
    this.playing = active;
    this.playerEl.classList.toggle('hidden', !active);
    this.root.classList.toggle('playing', active);
    this.listEl.style.display = active ? 'none' : '';
    (this.root.querySelector('.th-head') as HTMLElement).style.display = active ? 'none' : '';
    (this.root.querySelector('.th-foot') as HTMLElement).style.display = active ? 'none' : '';
    if (active) {
      this.endEl.classList.add('hidden');
      this.pauseBtn.textContent = 'PAUSE';
      // Restart the fade-from-black for every new replay.
      this.playerEl.classList.remove('fade-in');
      void this.playerEl.offsetWidth;
      this.playerEl.classList.add('fade-in');
      this.titlecardEl.classList.remove('faded');
      if (this.titleTimer) window.clearTimeout(this.titleTimer);
      this.titleTimer = window.setTimeout(() => {
        this.titleTimer = 0;
        this.titlecardEl.classList.add('faded');
      }, 4500);
    } else {
      if (this.titleTimer) window.clearTimeout(this.titleTimer);
      this.titleTimer = 0;
      this.titlecardEl.classList.remove('faded');
    }
  }

  setTitle(title: string, subtitle: string): void {
    this.titleEl.textContent = title;
    this.subEl.textContent = subtitle;
  }

  setProgress(t: number, duration: number, paused: boolean): void {
    const f = duration > 0 ? Math.min(1, t / duration) : 0;
    this.fraction = f;
    this.barEl.style.width = `${f * 100}%`;
    this.seekEl.setAttribute('aria-valuenow', String(Math.round(f * 100)));
    this.timeEl.textContent = `${formatDuration(t)} / ${formatDuration(duration)}`;
    this.pauseBtn.textContent = paused ? 'RESUME' : 'PAUSE';
  }

  setSpeed(speed: number): void {
    this.speedBtn.textContent = `${speed.toFixed(1)}×`;
  }

  setCamera(name: string): void {
    this.cameraBtn.textContent = `CAM · ${name}`;
  }

  showEnd(show: boolean): void {
    this.endEl.classList.toggle('hidden', !show);
  }

  setPaused(paused: boolean): void {
    this.pauseBtn.textContent = paused ? 'RESUME' : 'PAUSE';
  }

  destroy(): void {
    this.root.remove();
  }
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
