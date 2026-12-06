/**
 * The one lane/station factory.
 *
 * City lanes and Cape Halcyon lanes have different geometry (grid axes versus
 * free centreline stations), but they must not have different schemas. This
 * module owns every field the traffic, radar and spawn systems rely on, so a
 * lane can be created from either source without an ad-hoc object literal.
 */

/**
 * Create one traffic lane/station.
 *
 * City lanes pass `from`/`to` nodes plus an axis and offset; cape lanes pass
 * already-offset endpoints (`ax/az/bx/bz`) with `axis: 'cape'`. All fields are
 * initialized here so callers never have to patch a partial schema.
 */
export function createLane({
  id,
  axis,
  dir = 1,
  offset = 0,
  from = null,
  to = null,
  ax,
  az,
  bx,
  bz,
  district = '',
  cape = false,
  turn = false,
  speedLimit,
} = {}) {
  let lax = ax;
  let laz = az;
  let lbx = bx;
  let lbz = bz;

  if (from && to) {
    if (axis === 'x') {
      lax = from.x;
      laz = from.z + offset;
      lbx = to.x;
      lbz = to.z + offset;
    } else if (axis === 'z') {
      lax = from.x + offset;
      laz = from.z;
      lbx = to.x + offset;
      lbz = to.z;
    }
  }

  const length = axis === 'x'
    ? Math.abs(lbx - lax)
    : axis === 'z'
      ? Math.abs(lbz - laz)
      : Math.hypot(lbx - lax, lbz - laz);

  return {
    id,
    axis,
    dir,
    offset,
    from,
    to,
    district,
    cape,
    turn,
    length,
    speedLimit: speedLimit ?? (dir === 1 && axis === 'x' ? 13.4 : 11.2),
    next: [],
    fromNode: null,
    toNode: null,
    ax: lax,
    az: laz,
    bx: lbx,
    bz: lbz,
    heading: Math.atan2(lbx - lax, lbz - laz),
  };
}

/**
 * Split a sampled centreline into short, tangent-preserving stations.
 * The returned segments carry the right-hand normal used by the cape lane
 * descriptor; city lanes do not need this step.
 */
export function stationize(points, spacing = 7.5) {
  const segs = [];
  let i = 0;
  while (i < points.length - 1) {
    let j = i + 1;
    while (j < points.length - 1 && Math.hypot(points[j].x - points[i].x, points[j].z - points[i].z) < spacing) j++;
    const a = points[i];
    const b = points[j];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz);
    if (len > 1.2) segs.push({ a, b, rx: -dz / len, rz: dx / len, len });
    i = j;
  }
  return segs;
}
