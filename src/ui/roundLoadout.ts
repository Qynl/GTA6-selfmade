import type { WeaponId, WeaponSlot } from '../core/types';
import { MELEE_IDS, PRIMARY_IDS, SECONDARY_IDS, UTILITY_IDS, WEAPONS } from '../weapons/data';
import { weaponIcon } from './icons';

/**
 * PRE-ROUND LOADOUT
 *
 * RIVALS lets you re-pick your four slots before a round starts. This overlay
 * does the same: it opens during the round freeze (the round clock is not
 * running), shows every weapon in the slot you are editing with its real
 * stats, and confirms on DEPLOY / Enter / Esc / the 12 second auto-deploy.
 *
 * The picker never blocks the match: it always auto-confirms, Escape confirms
 * instead of closing nothing, and every pick is applied immediately through
 * the same `onLoadout` path the pause menu uses.
 */

export interface RoundLoadoutCallbacks {
  /** Apply one slot immediately (same path as the pause-menu loadout). */
  onChange: (slot: WeaponSlot, id: WeaponId) => void;
  /** Deploy / ready: main.ts starts the round. */
  onConfirm: () => void;
}

interface SlotDef {
  slot: WeaponSlot;
  label: string;
  hint: string;
  ids: WeaponId[];
}

const SLOTS: SlotDef[] = [
  { slot: 'primary', label: 'PRIMARY', hint: 'Main gun', ids: PRIMARY_IDS },
  { slot: 'secondary', label: 'SECONDARY', hint: 'Sidearm', ids: SECONDARY_IDS },
  { slot: 'melee', label: 'MELEE', hint: 'Close range', ids: MELEE_IDS },
  { slot: 'utility', label: 'UTILITY', hint: 'Gadget', ids: UTILITY_IDS },
];

const DEPLOY_MS = 12_000;

function statChips(id: WeaponId): string {
  const w = WEAPONS[id];
  const chips: string[] = [];
  chips.push(`<span><b>${w.damage}${w.pellets > 1 ? `×${w.pellets}` : ''}</b> DMG</span>`);
  const rate = w.fireDelay > 0 ? (1 / w.fireDelay).toFixed(1) : '—';
  chips.push(`<span><b>${rate}</b> /S</span>`);
  chips.push(`<span><b>${w.ranged ? w.magSize : '∞'}</b> MAG</span>`);
  const move = Math.round((w.moveMult - 1) * 100);
  chips.push(`<span><b>${move >= 0 ? '+' : ''}${move}%</b> MOVE</span>`);
  return chips.join('');
}

export class RoundLoadout {
  private readonly root: HTMLElement;
  private readonly callbacks: RoundLoadoutCallbacks;
  private readonly slotsEl: HTMLElement;
  private readonly gridEl: HTMLElement;
  private readonly roundEl: HTMLElement;
  private readonly barEl: HTMLElement;
  private readonly secsEl: HTMLElement;
  private readonly summaryEl: HTMLElement;

  private loadout: Record<WeaponSlot, WeaponId> = {
    primary: PRIMARY_IDS[0],
    secondary: SECONDARY_IDS[0],
    melee: MELEE_IDS[0],
    utility: UTILITY_IDS[0],
  };
  private activeSlot = 0;
  private visible = false;
  private confirmed = false;
  private expiresAt = 0;
  private timer = 0;

  constructor(host: HTMLElement, callbacks: RoundLoadoutCallbacks) {
    this.callbacks = callbacks;
    this.root = document.createElement('div');
    this.root.className = 'rl-layer';
    this.root.hidden = true;
    this.root.innerHTML = `
      <div class="rl-panel" role="dialog" aria-modal="true" aria-label="Pre-round loadout">
        <header class="rl-head">
          <div>
            <span class="rl-kicker">PRE-ROUND · EVERY WEAPON UNLOCKED</span>
            <h2>CHOOSE YOUR LOADOUT</h2>
          </div>
          <div class="rl-round">
            <span>NEXT UP</span>
            <b data-rl-round>ROUND 1</b>
          </div>
        </header>
        <div class="rl-slots" data-rl-slots></div>
        <div class="rl-grid" data-rl-grid></div>
        <footer class="rl-foot">
          <div class="rl-summary" data-rl-summary></div>
          <div class="rl-controls">
            <span class="rl-hint"><b>1–4</b> slot · <b>↑↓</b> weapon · <b>←→</b> slot · <b>ENTER</b> deploy</span>
            <div class="rl-countdown">
              <span class="rl-bar"><i data-rl-bar></i></span>
              <b data-rl-secs>12</b>
              <span>SEC</span>
            </div>
            <button type="button" class="rl-deploy" data-rl-deploy>DEPLOY ▶</button>
          </div>
        </footer>
      </div>`;
    host.appendChild(this.root);

    this.slotsEl = this.root.querySelector('[data-rl-slots]') as HTMLElement;
    this.gridEl = this.root.querySelector('[data-rl-grid]') as HTMLElement;
    this.roundEl = this.root.querySelector('[data-rl-round]') as HTMLElement;
    this.barEl = this.root.querySelector('[data-rl-bar]') as HTMLElement;
    this.secsEl = this.root.querySelector('[data-rl-secs]') as HTMLElement;
    this.summaryEl = this.root.querySelector('[data-rl-summary]') as HTMLElement;

    this.root.addEventListener('click', (e) => {
      const el = e.target as HTMLElement;
      const slotBtn = el.closest('[data-rl-slot]') as HTMLElement | null;
      if (slotBtn) {
        this.activeSlot = Math.max(0, Math.min(SLOTS.length - 1, Number(slotBtn.dataset.rlSlot)));
        this.render();
        return;
      }
      const weaponBtn = el.closest('[data-rl-weapon]') as HTMLElement | null;
      if (weaponBtn) {
        this.pick(weaponBtn.dataset.rlWeapon as WeaponId);
        return;
      }
      if (el.closest('[data-rl-deploy]')) this.confirm();
    });
  }

  get isOpen(): boolean {
    return this.visible;
  }

  open(loadout: Record<WeaponSlot, WeaponId>, round: number): void {
    // Calling open twice (intro end and round start both fire) must not stack a
    // second keydown listener or a second countdown interval.
    if (this.visible) return;
    this.loadout = { ...loadout };
    this.activeSlot = 0;
    this.visible = true;
    this.confirmed = false;
    this.root.hidden = false;
    // Force a reflow so the entrance transition runs every round.
    void this.root.offsetWidth;
    this.root.classList.add('on');
    this.roundEl.textContent = `ROUND ${round}`;
    this.expiresAt = performance.now() + DEPLOY_MS;
    this.render();
    this.tick();
    window.clearInterval(this.timer);
    this.timer = window.setInterval(() => this.tick(), 100);
    // Capture phase: while this is open the picker owns the keyboard, so the
    // game cannot pause or move underneath it.
    window.addEventListener('keydown', this.onKey, true);
    // Move focus into the dialog so keyboard and screen-reader users are not
    // left on the game canvas behind the overlay.
    requestAnimationFrame(() => {
      (this.root.querySelector('[data-rl-deploy]') as HTMLElement | null)?.focus();
    });
  }

  close(): void {
    if (!this.visible) return;
    this.visible = false;
    window.removeEventListener('keydown', this.onKey, true);
    window.clearInterval(this.timer);
    this.timer = 0;
    this.root.classList.remove('on');
    this.root.hidden = true;
  }

  /** Slot list for the HUD summary line. */
  current(): Record<WeaponSlot, WeaponId> {
    return { ...this.loadout };
  }

  private pick(id: WeaponId): void {
    const def = SLOTS[this.activeSlot];
    if (!def || !def.ids.includes(id)) return;
    this.loadout[def.slot] = id;
    this.callbacks.onChange(def.slot, id);
    this.render();
  }

  private cycleWeapon(dir: number): void {
    const def = SLOTS[this.activeSlot];
    if (!def || def.ids.length === 0) return;
    const at = Math.max(0, def.ids.indexOf(this.loadout[def.slot]));
    const next = def.ids[(at + dir + def.ids.length) % def.ids.length];
    this.pick(next);
  }

  private cycleSlot(dir: number): void {
    this.activeSlot = (this.activeSlot + dir + SLOTS.length) % SLOTS.length;
    this.render();
  }

  private render(): void {
    this.slotsEl.innerHTML = SLOTS.map((def, i) => {
      const id = this.loadout[def.slot];
      const w = WEAPONS[id];
      return `<button type="button" class="rl-slot ${i === this.activeSlot ? 'on' : ''}" data-rl-slot="${i}" aria-pressed="${i === this.activeSlot}">
        <span class="rl-slot-key">${i + 1}</span>
        <span class="rl-slot-icon">${weaponIcon(id, 30)}</span>
        <span class="rl-slot-copy">
          <i>${def.label}</i>
          <b>${w.name}</b>
        </span>
      </button>`;
    }).join('');

    const def = SLOTS[this.activeSlot];
    this.gridEl.innerHTML = def.ids.map((id) => {
      const w = WEAPONS[id];
      const on = this.loadout[def.slot] === id;
      return `<button type="button" class="rl-weapon ${on ? 'on' : ''}" data-rl-weapon="${id}" aria-pressed="${on}">
        <span class="rl-weapon-top">
          <span class="rl-weapon-icon">${weaponIcon(id, 40)}</span>
          <span class="rl-weapon-name"><b>${w.name}</b><i>${w.tier.toUpperCase()} · ${def.hint}</i></span>
          <span class="rl-weapon-check">${on ? '✓' : ''}</span>
        </span>
        <span class="rl-weapon-desc">${w.description}</span>
        <span class="rl-weapon-stats">${statChips(id)}</span>
      </button>`;
    }).join('');

    this.summaryEl.innerHTML = SLOTS.map((s) => {
      const w = WEAPONS[this.loadout[s.slot]];
      return `<span><i>${s.label.slice(0, 3)}</i><b>${w.name}</b></span>`;
    }).join('');
  }

  private tick(): void {
    if (!this.visible) return;
    const left = Math.max(0, this.expiresAt - performance.now());
    this.barEl.style.width = `${(left / DEPLOY_MS) * 100}%`;
    this.secsEl.textContent = String(Math.ceil(left / 1000));
    this.root.classList.toggle('urgent', left < 3200);
    if (left <= 0) this.confirm();
  }

  private confirm(): void {
    if (!this.visible || this.confirmed) return;
    this.confirmed = true;
    this.close();
    this.callbacks.onConfirm();
  }

  private onKey = (e: KeyboardEvent): void => {
    if (!this.visible) return;
    const code = e.code;
    if (code === 'Tab') {
      // Simple focus trap: the dialog owns Tab while it is open.
      e.preventDefault();
      e.stopPropagation();
      const items = Array.from(this.root.querySelectorAll<HTMLElement>('button')).filter(
        (b) => !b.hasAttribute('disabled'),
      );
      if (items.length === 0) return;
      const current = items.indexOf(document.activeElement as HTMLElement);
      const step = e.shiftKey ? -1 : 1;
      items[(current + step + items.length) % items.length].focus();
      return;
    }
    if (code === 'Enter' || code === 'NumpadEnter' || code === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.confirm();
      return;
    }
    const digit = /^(Digit|Numpad)([1-4])$/.exec(code);
    if (digit) {
      e.preventDefault();
      e.stopPropagation();
      this.activeSlot = Number(digit[2]) - 1;
      this.render();
      return;
    }
    if (code === 'ArrowUp' || code === 'KeyW') {
      e.preventDefault();
      e.stopPropagation();
      this.cycleWeapon(-1);
      return;
    }
    if (code === 'ArrowDown' || code === 'KeyS') {
      e.preventDefault();
      e.stopPropagation();
      this.cycleWeapon(1);
      return;
    }
    if (code === 'ArrowLeft' || code === 'KeyA') {
      e.preventDefault();
      e.stopPropagation();
      this.cycleSlot(-1);
      return;
    }
    if (code === 'ArrowRight' || code === 'KeyD') {
      e.preventDefault();
      e.stopPropagation();
      this.cycleSlot(1);
    }
  };
}
