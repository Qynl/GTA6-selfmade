import type { OobZone } from '../core/types';

export interface OobStep {
  inside: boolean;
  /** Seconds left before the kill, 0 when outside. */
  left: number;
  /** True on the exact frame a warning beep is due (7 across the 4 s). */
  beep: boolean;
  died: boolean;
}

/**
 * The Docks terminal out-of-bounds rule, as published: entering the terminal
 * shows a warning; if the player does not return within 4 seconds (7 beeps)
 * they die. Bridge publishes the same 4 s / 7 beeps rule.
 */
export class OutOfBounds {
  private t = 0;
  private beeps = 0;

  constructor(private zone: OobZone) {}

  reset(): void {
    this.t = 0;
    this.beeps = 0;
  }

  /** Docks marks the bad rectangle; Bridge marks the playable deck. */
  isOutside(pos: { x: number; z: number }): boolean {
    const within =
      pos.x >= this.zone.min[0] &&
      pos.x <= this.zone.max[0] &&
      pos.z >= this.zone.min[1] &&
      pos.z <= this.zone.max[1];
    return this.zone.invert ? !within : within;
  }

  update(dt: number, pos: { x: number; z: number }): OobStep {
    const inside = this.isOutside(pos);
    if (!inside) {
      this.reset();
      return { inside: false, left: 0, beep: false, died: false };
    }
    this.t = Math.min(this.zone.seconds, this.t + Math.max(0, dt));
    const left = Math.max(0, this.zone.seconds - this.t);
    // Beeps at 0, 4/7, 8/7 ... 24/7 s: seven across the four seconds.
    const due = Math.min(this.zone.beeps, Math.floor((this.t / this.zone.seconds) * this.zone.beeps) + 1);
    let beep = false;
    if (due > this.beeps) {
      this.beeps = due;
      beep = true;
    }
    return { inside: true, left, beep, died: this.t >= this.zone.seconds };
  }
}
