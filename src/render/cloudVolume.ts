import * as THREE from 'three';

type Lobe = {
  pos: [number, number, number];
  scale: [number, number, number];
  rot: number;
  shade: number;
};

/**
 * Sculpted cumulus backdrop.
 *
 * This is deliberately geometry, not a billboard or a soft shader plume: each
 * low-poly icosahedron is a lobe, and the tower is built from overlapping
 * clusters at shrinking radii. Smooth-shaded low-poly lobes overlap into hard
 * shelf silhouettes and blue-grey, self-shaded undersides. Everything is one
 * instanced draw call.
 */
export function createCloudVolume(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Hero Cloud';

  const lobes: Lobe[] = [];
  const add = (
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    shade: number,
    rot = 0,
  ): void => {
    lobes.push({ pos: [x, y, z], scale: [sx, sy, sz], rot, shade });
  };

  // Stem and base: broad, heavy, with a visibly lumpy rim.
  add(0, -10, 0, 24, 22, 20, 0.42);
  add(-18, -2, 2, 22, 14, 17, 0.48, 0.4);
  add(18, -1, -2, 24, 15, 18, 0.45, -0.3);
  const baseRing = 8;
  for (let i = 0; i < baseRing; i++) {
    const a = (i / baseRing) * Math.PI * 2 + 0.2;
    add(
      Math.cos(a) * (28 + (i % 2) * 4),
      5 + (i % 3) * 3,
      Math.sin(a) * (18 + (i % 2) * 3),
      19 + (i % 3) * 3,
      12 + (i % 2) * 3,
      16 + (i % 2) * 2,
      0.48,
      a,
    );
  }

  // Lower/middle shelves. Each ring is staggered so no two lobes pair across
  // the centre; the overlap is what creates the cauliflower shoulders.
  const tiers: Array<[number, number, number, number, number]> = [
    [18, 26, 15, 17, 12],
    [31, 23, 13, 15, 12],
    [43, 19, 12, 14, 11],
    [54, 16, 10, 12, 10],
    [64, 13, 8, 11, 9],
    [73, 10, 7, 10, 9],
  ];
  tiers.forEach(([y, radius, rx, ry, rz], tier) => {
    const count = 7 - Math.floor(tier / 2);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + tier * 0.63 + 0.1;
      add(
        Math.cos(a) * radius,
        y + Math.sin(i * 1.7 + tier) * 3,
        Math.sin(a) * radius * 0.68,
        rx + ((i + tier) % 3) * 2,
        ry + ((i + tier) % 2) * 2,
        rz + ((i + tier) % 3) * 2,
        0.68 + tier * 0.045,
        a,
      );
    }
    // A central lobe keeps every shelf solid rather than a ring of separate
    // sausages.
    add(0, y + 2, 0, radius * 0.72, ry + 2, radius * 0.58, 0.72 + tier * 0.04, tier);
  });

  // Solid stacked lobes are the shelf silhouette; separate flat discs read as
  // flying saucers, so the overlapping tiers carry the cauliflower edges.

  // Anvil/crown: wide flat overlapping lobes with a bright upper edge.
  add(-18, 82, -2, 31, 9, 23, 0.9, 0.2);
  add(16, 84, 1, 29, 8, 22, 0.95, -0.2);
  add(0, 78, 0, 27, 12, 21, 0.85, 0.1);
  add(-4, 89, 3, 18, 7, 16, 0.98, 0.4);
  // A single vertical cumulus column; open sky stays visible around it.
  add(28, 77, -3, 20, 8, 18, 0.88, -0.4);
  // Broad overlapping lobes, not flat flying saucers: the crown and the
  // staggered shoulders carry the anvil silhouette.

  const geometry = new THREE.IcosahedronGeometry(1, 2);
  const material = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    flatShading: false,
  });
  const mesh = new THREE.InstancedMesh(geometry, material, lobes.length);
  mesh.name = 'Hero Cloud Lobes';
  mesh.frustumCulled = false;

  const matrix = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const color = new THREE.Color();
  for (let i = 0; i < lobes.length; i++) {
    const lobe = lobes[i];
    pos.set(...lobe.pos);
    scale.set(...lobe.scale);
    quat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), lobe.rot);
    matrix.compose(pos, quat, scale);
    mesh.setMatrixAt(i, matrix);
    // Lower lobes are cooler and darker; the crown stays near white. This
    // supplies the blue-grey belly even where the hemi light is generous.
    const t = Math.min(1, Math.max(0, lobe.shade));
    color.setRGB(
      0.62 + t * 0.38,
      0.70 + t * 0.30,
      0.82 + t * 0.18,
    );
    mesh.setColorAt(i, color);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  group.add(mesh);

  // A broad anvil, not a narrow tower: the reference side view shows a huge
  // horizontal cumulus shelf spanning the sky above the box.
  group.scale.set(2.2, 1.2, 1.5);
  group.position.set(0, 0, -190);
  return group;
}

/**
 * Large scalloped cloud-sea masses around the floating Arena. They replace a
 * flat mottled backdrop with real low-poly volumes that read in the side and
 * top captures. One instanced draw call, no per-frame work.
 */
export function createCloudSeaVolume(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Cloud Sea Volume';

  const lobes: Lobe[] = [];
  const add = (
    x: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    shade: number,
    rot = 0,
  ): void => {
    lobes.push({ pos: [x, -38 + (lobes.length % 3) * 2, z], scale: [sx, sy, sz], rot, shade });
  };

  // A staggered ring of big, flattened islands. The near ring is lower so it
  // never occludes the Arena; the outer ring fills the top capture surround.
  const inner = 11;
  for (let i = 0; i < inner; i++) {
    const a = (i / inner) * Math.PI * 2 + 0.17;
    add(
      Math.cos(a) * (82 + (i % 3) * 12),
      Math.sin(a) * (104 + (i % 2) * 14),
      31 + (i % 3) * 8,
      10 + (i % 2) * 2,
      25 + (i % 3) * 6,
      0.5 + (i % 3) * 0.12,
      a,
    );
  }
  const outer = 10;
  for (let i = 0; i < outer; i++) {
    const a = (i / outer) * Math.PI * 2 + 0.6;
    add(
      Math.cos(a) * (165 + (i % 3) * 24),
      Math.sin(a) * (185 + (i % 2) * 26),
      48 + (i % 3) * 14,
      13 + (i % 2) * 3,
      38 + (i % 3) * 10,
      0.35 + (i % 3) * 0.14,
      -a,
    );
  }

  const geometry = new THREE.IcosahedronGeometry(1, 2);
  const material = new THREE.MeshLambertMaterial({ color: 0x9aacc8, flatShading: false });
  const mesh = new THREE.InstancedMesh(geometry, material, lobes.length);
  mesh.name = 'Cloud Sea Mounds';
  mesh.frustumCulled = false;
  const matrix = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const color = new THREE.Color();
  for (let i = 0; i < lobes.length; i++) {
    const lobe = lobes[i];
    pos.set(...lobe.pos);
    scale.set(...lobe.scale);
    quat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), lobe.rot);
    matrix.compose(pos, quat, scale);
    mesh.setMatrixAt(i, matrix);
    const t = Math.min(1, Math.max(0, lobe.shade));
    color.setRGB(0.10 + t * 0.42, 0.14 + t * 0.36, 0.22 + t * 0.30);
    mesh.setColorAt(i, color);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  group.add(mesh);
  return group;
}
