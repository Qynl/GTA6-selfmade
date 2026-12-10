import * as THREE from 'three';

/**
 * Explosive Barrels, as published on the Explosive Barrel page:
 *   - after being dealt 50 damage the barrel explodes;
 *   - the explosion deals 75 damage to any player within its radius;
 *   - barrels respawn when the round is over.
 * The wiki publishes no radius, so BARREL_RADIUS is this repo's tuning and is
 * named as unpublished in the Docks row.
 */
export const BARREL_HEALTH = 50;
export const BARREL_DAMAGE = 75;
export const BARREL_RADIUS = 5;

export interface BarrelHit {
  index: number;
  dist: number;
  /** Apply weapon damage. Returns true when this hit made the barrel explode. */
  damage(amount: number): boolean;
}

export interface BarrelEvents {
  onExplode: (index: number, point: THREE.Vector3) => void;
}

interface Barrel {
  pos: THREE.Vector3;
  mesh: THREE.Group;
  hp: number;
  alive: boolean;
}

/** One barrel's state and its hitscan volume. */
export class ExplosiveBarrels {
  private barrels: Barrel[] = [];
  private events: BarrelEvents;
  private bodyMat: THREE.MeshStandardMaterial;
  private ringMat: THREE.MeshStandardMaterial;
  private capMat: THREE.MeshStandardMaterial;

  constructor(parent: THREE.Object3D, spots: ReadonlyArray<readonly [number, number]>, events: BarrelEvents) {
    this.events = events;
    // Three shared materials for every barrel, not three per barrel.
    this.bodyMat = new THREE.MeshStandardMaterial({ color: 0xb63a2e, roughness: 0.62, metalness: 0.35 });
    this.ringMat = new THREE.MeshStandardMaterial({ color: 0x2a2e35, roughness: 0.5, metalness: 0.7 });
    this.capMat = new THREE.MeshStandardMaterial({ color: 0xd9dee5, roughness: 0.4, metalness: 0.6 });
    for (const [x, z] of spots) this.barrels.push(this.makeBarrel(parent, x, z));
  }

  private makeBarrel(parent: THREE.Object3D, x: number, z: number): Barrel {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.2, 14), this.bodyMat);
    body.position.y = 0.6;
    body.castShadow = true;
    group.add(body);
    for (const y of [0.24, 0.96]) {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.09, 14), this.ringMat);
      ring.position.y = y;
      group.add(ring);
    }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 14), this.capMat);
    cap.position.y = 1.23;
    group.add(cap);
    parent.add(group);
    return { pos: new THREE.Vector3(x, 0.6, z), mesh: group, hp: BARREL_HEALTH, alive: true };
  }

  /** Hitscan against the barrels: the nearest live barrel along the ray. */
  raycast(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): BarrelHit | null {
    let best: BarrelHit | null = null;
    for (let i = 0; i < this.barrels.length; i++) {
      const b = this.barrels[i];
      if (!b.alive) continue;
      // Ray vs sphere around the barrel body: cheap, plenty accurate at 0.55 m.
      const ox = origin.x - b.pos.x;
      const oy = origin.y - b.pos.y;
      const oz = origin.z - b.pos.z;
      const bq = ox * dir.x + oy * dir.y + oz * dir.z;
      const cq = ox * ox + oy * oy + oz * oz - 0.55 * 0.55;
      const disc = bq * bq - cq;
      if (disc < 0) continue;
      const t = -bq - Math.sqrt(disc);
      if (t < 0 || t > maxDist) continue;
      if (!best || t < best.dist) {
        const index = i;
        best = {
          index,
          dist: t,
          damage: (amount: number) => this.damage(index, amount),
        };
      }
    }
    return best;
  }

  /** Apply damage; on the 50th point the barrel explodes and returns true. */
  damage(index: number, amount: number): boolean {
    const b = this.barrels[index];
    if (!b || !b.alive || amount <= 0) return false;
    b.hp = Math.max(0, b.hp - amount);
    if (b.hp > 0) return false;
    b.alive = false;
    b.mesh.visible = false;
    const point = new THREE.Vector3(b.pos.x, 0.8, b.pos.z);
    this.events.onExplode(index, point);
    return true;
  }

  /** An explosion inside the radius deals its damage to every barrel hit. */
  blast(center: THREE.Vector3, radius: number, damage: number): void {
    for (let i = 0; i < this.barrels.length; i++) {
      const b = this.barrels[i];
      if (b.alive && b.pos.distanceTo(center) <= radius) this.damage(i, damage);
    }
  }

  /** Round over: every barrel is back, at full health. */
  reset(): void {
    for (const b of this.barrels) {
      b.hp = BARREL_HEALTH;
      b.alive = true;
      b.mesh.visible = true;
    }
  }

  get aliveCount(): number {
    return this.barrels.filter((b) => b.alive).length;
  }
}
