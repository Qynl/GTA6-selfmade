import * as THREE from 'three';
import type { BoxDef } from '../core/types';

/**
 * Static collision world built from the map's BoxDefs.
 *
 * Every box becomes an oriented box (OBB). The player is a vertical capsule
 * resolved as a chain of spheres, which handles floors, walls, ceilings,
 * tiled steps and ramps without special cases. Shots use the same boxes with
 * a slab ray test.
 */

export interface Collider {
  center: THREE.Vector3;
  half: THREE.Vector3;
  quat: THREE.Quaternion;
  invQuat: THREE.Quaternion;
  /** World-space AABB used for cheap broadphase rejection. */
  min: THREE.Vector3;
  max: THREE.Vector3;
  radius: number;
}

export interface RayHit {
  dist: number;
  point: THREE.Vector3;
  normal: THREE.Vector3;
  collider: Collider;
}

export interface ResolveResult {
  /** Accumulated world-space correction applied to the capsule origin. */
  push: THREE.Vector3;
  /** Contact normals gathered this frame (world space, unit length). */
  normals: THREE.Vector3[];
  /** Deepest contact normal, handy for ground checks. */
  strongest: THREE.Vector3 | null;
}

const UP = new THREE.Vector3(0, 1, 0);

export class CollisionWorld {
  readonly colliders: Collider[] = [];

  constructor(boxes: BoxDef[]) {
    for (const b of boxes) {
      if (b.collide === false) continue;
      const q = new THREE.Quaternion();
      if (b.rot) q.setFromEuler(new THREE.Euler(b.rot[0], b.rot[1], b.rot[2], 'XYZ'));
      const half = new THREE.Vector3(b.size[0] / 2, b.size[1] / 2, b.size[2] / 2);
      const center = new THREE.Vector3(b.pos[0], b.pos[1], b.pos[2]);

      // World AABB of the oriented box (support along each axis).
      const min = new THREE.Vector3(Infinity, Infinity, Infinity);
      const max = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
      const corner = new THREE.Vector3();
      for (let i = 0; i < 8; i++) {
        corner
          .set(i & 1 ? half.x : -half.x, i & 2 ? half.y : -half.y, i & 4 ? half.z : -half.z)
          .applyQuaternion(q)
          .add(center);
        min.min(corner);
        max.max(corner);
      }
      this.colliders.push({
        center,
        half,
        quat: q,
        invQuat: q.clone().invert(),
        min,
        max,
        radius: Math.max(half.x, half.y, half.z),
      });
    }
  }

  raycast(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number, out?: RayHit): RayHit | null {
    let best: RayHit | null = null;

    for (const c of this.colliders) {
      // Broadphase: expanded AABB vs ray interval.
      if (!rayHitsAabb(origin, dir, maxDist, c.min, c.max)) continue;

      const lo = _v1.copy(origin).sub(c.center).applyQuaternion(c.invQuat);
      const ld = _v2.copy(dir).applyQuaternion(c.invQuat);

      let tmin = 0;
      let tmax = maxDist;
      let axis = -1;
      let normalSign = 0;

      for (let a = 0; a < 3; a++) {
        const o = a === 0 ? lo.x : a === 1 ? lo.y : lo.z;
        const d = a === 0 ? ld.x : a === 1 ? ld.y : ld.z;
        const h = a === 0 ? c.half.x : a === 1 ? c.half.y : c.half.z;

        if (Math.abs(d) < 1e-9) {
          if (o < -h || o > h) {
            axis = -1;
            tmin = Infinity;
            break;
          }
          continue;
        }

        let t1 = (-h - o) / d;
        let t2 = (h - o) / d;
        let s = -1;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
          s = 1;
        }
        if (t1 > tmin) {
          tmin = t1;
          axis = a;
          normalSign = s * (d > 0 ? 1 : -1);
          // Entering face normal points opposite the ray direction.
          normalSign = -Math.sign(d);
        }
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) {
          tmin = Infinity;
          break;
        }
      }

      if (axis < 0 || tmin === Infinity || tmin > maxDist) continue;
      if (best && tmin >= best.dist) continue;

      const normal = _v3.set(0, 0, 0);
      if (axis === 0) normal.x = normalSign;
      else if (axis === 1) normal.y = normalSign;
      else normal.z = normalSign;
      normal.applyQuaternion(c.quat).normalize();

      const point = new THREE.Vector3().copy(dir).multiplyScalar(tmin).add(origin);
      const hit: RayHit = out ?? { dist: 0, point: new THREE.Vector3(), normal: new THREE.Vector3(), collider: c };
      hit.dist = tmin;
      hit.point.copy(point);
      hit.normal.copy(normal);
      hit.collider = c;
      best = hit;
    }

    return best;
  }

  /** True if the vertical capsule at `pos` (feet origin) overlaps geometry. */
  overlaps(pos: THREE.Vector3, height: number, radius: number): boolean {
    const feet = pos.y;
    const head = feet + height;
    for (const c of this.colliders) {
      if (
        pos.x + radius < c.min.x ||
        pos.x - radius > c.max.x ||
        head < c.min.y ||
        feet > c.max.y ||
        pos.z + radius < c.min.z ||
        pos.z - radius > c.max.z
      ) {
        continue;
      }
      const count = sphereCount(height, radius);
      for (let i = 0; i < count; i++) {
        sphereCenter(pos, height, radius, i, count, _v1);
        if (sphereHitsBox(_v1, radius, c)) return true;
      }
    }
    return false;
  }

  /**
   * Push a vertical capsule out of every overlapping collider.
   * Returns the total correction; the caller adds it to the capsule origin.
   */
  resolveCapsule(pos: THREE.Vector3, height: number, radius: number, iterations = 4): ResolveResult {
    const push = new THREE.Vector3();
    const normals: THREE.Vector3[] = [];
    let strongest: THREE.Vector3 | null = null;

    const count = sphereCount(height, radius);
    const feet = pos.y;
    const head = feet + height;

    for (let iter = 0; iter < iterations; iter++) {
      let moved = false;

      for (const c of this.colliders) {
        if (
          pos.x + radius < c.min.x ||
          pos.x - radius > c.max.x ||
          head < c.min.y ||
          feet > c.max.y ||
          pos.z + radius < c.min.z ||
          pos.z - radius > c.max.z
        ) {
          continue;
        }

        for (let i = 0; i < count; i++) {
          sphereCenter(pos, height, radius, i, count, _v1);
          const local = _v2.copy(_v1).sub(c.center).applyQuaternion(c.invQuat);

          const cx = clamp(local.x, -c.half.x, c.half.x);
          const cy = clamp(local.y, -c.half.y, c.half.y);
          const cz = clamp(local.z, -c.half.z, c.half.z);

          const dx = local.x - cx;
          const dy = local.y - cy;
          const dz = local.z - cz;
          const distSq = dx * dx + dy * dy + dz * dz;

          if (distSq > radius * radius) continue;

          let nx = 0;
          let ny = 0;
          let nz = 0;
          let depth = 0;

          if (distSq > 1e-10) {
            const dist = Math.sqrt(distSq);
            nx = dx / dist;
            ny = dy / dist;
            nz = dz / dist;
            depth = radius - dist;
          } else {
            // Sphere centre is inside the box: escape along the nearest face.
            const px = c.half.x - Math.abs(local.x);
            const py = c.half.y - Math.abs(local.y);
            const pz = c.half.z - Math.abs(local.z);
            if (px < py && px < pz) {
              nx = local.x >= 0 ? 1 : -1;
              depth = px + radius;
            } else if (py < pz) {
              ny = local.y >= 0 ? 1 : -1;
              depth = py + radius;
            } else {
              nz = local.z >= 0 ? 1 : -1;
              depth = pz + radius;
            }
          }

          const correction = _v3.set(nx, ny, nz).applyQuaternion(c.quat).multiplyScalar(depth);
          pos.add(correction);
          push.add(correction);

          const normal = _v4.copy(correction).normalize();
          if (normal.lengthSq() > 0.5) {
            normals.push(normal.clone());
            if (!strongest || normal.y > strongest.y) strongest = normal.clone();
          }
          moved = true;
        }
      }

      if (!moved) break;
    }

    return { push, normals, strongest };
  }

  /** Highest surface under the capsule origin, within `maxDrop` metres. */
  groundHit(pos: THREE.Vector3, radius: number, maxDrop: number): RayHit | null {
    _origin.set(pos.x, pos.y + 0.08, pos.z);
    _dir.set(0, -1, 0);
    const hit = this.raycast(_origin, _dir, maxDrop + 0.08, _reuseHit);
    return hit;
  }
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _origin = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _reuseHit: RayHit = {
  dist: 0,
  point: new THREE.Vector3(),
  normal: new THREE.Vector3(),
  collider: null as unknown as Collider,
};

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

export function sphereCount(height: number, radius: number): number {
  const span = Math.max(0.001, height - radius * 2);
  return Math.max(2, Math.ceil(span / (radius * 0.9)) + 1);
}

/** Sphere centre for index i in a vertical capsule chain. */
export function sphereCenter(
  pos: THREE.Vector3,
  height: number,
  radius: number,
  i: number,
  count: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  const y0 = pos.y + radius;
  const y1 = pos.y + height - radius;
  const t = count <= 1 ? 0 : i / (count - 1);
  return out.set(pos.x, y0 + (y1 - y0) * t, pos.z);
}

function sphereHitsBox(center: THREE.Vector3, radius: number, c: Collider): boolean {
  const local = _v4.copy(center).sub(c.center).applyQuaternion(c.invQuat);
  const cx = clamp(local.x, -c.half.x, c.half.x);
  const cy = clamp(local.y, -c.half.y, c.half.y);
  const cz = clamp(local.z, -c.half.z, c.half.z);
  const dx = local.x - cx;
  const dy = local.y - cy;
  const dz = local.z - cz;
  return dx * dx + dy * dy + dz * dz < radius * radius;
}

function rayHitsAabb(
  origin: THREE.Vector3,
  dir: THREE.Vector3,
  maxDist: number,
  min: THREE.Vector3,
  max: THREE.Vector3,
): boolean {
  let tmin = 0;
  let tmax = maxDist;
  for (let a = 0; a < 3; a++) {
    const o = a === 0 ? origin.x : a === 1 ? origin.y : origin.z;
    const d = a === 0 ? dir.x : a === 1 ? dir.y : dir.z;
    const lo = a === 0 ? min.x : a === 1 ? min.y : min.z;
    const hi = a === 0 ? max.x : a === 1 ? max.y : max.z;
    if (Math.abs(d) < 1e-9) {
      if (o < lo || o > hi) return false;
      continue;
    }
    let t1 = (lo - o) / d;
    let t2 = (hi - o) / d;
    if (t1 > t2) {
      const t = t1;
      t1 = t2;
      t2 = t;
    }
    if (t1 > tmin) tmin = t1;
    if (t2 < tmax) tmax = t2;
    if (tmin > tmax) return false;
  }
  return true;
}

/** Solve a ray against the world, convenience wrapper. */
export function raycastWorld(
  world: CollisionWorld,
  origin: THREE.Vector3,
  dir: THREE.Vector3,
  maxDist: number,
): RayHit | null {
  return world.raycast(origin, dir, maxDist);
}

export { UP };
