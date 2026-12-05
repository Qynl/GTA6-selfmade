/**
 * Coastal landmarks.
 *
 * The city grid gives the beach its hotels and palms; this module gives the
 * horizon the things a real resort coast actually has, all of them visible from
 * the Oceanfront spawn:
 *
 *  - a timber pier running 210 m out over the water, with lamps and a pavilion
 *  - a slowly turning Ferris wheel at the end of the pier
 *  - an anchored sailing catamaran and a small fishing boat, both bobbing
 *  - a hazy cruise ship on the horizon
 *  - a flock of gulls circling the beach
 *  - a lit airship drifting over downtown
 *
 * Everything is merged or instanced (about 16 draw calls) and animated with a
 * handful of matrix writes per frame. No textures, no lights, no allocations in
 * `update`.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CITY, roadZ } from './roads.js';
import { makeRng } from '../core/mathx.js';

const TAU = Math.PI * 2;

/* --------------------------------- palette -------------------------------- */

const CREAM = 0xf2e8d6;
const CORAL = 0xd9715a;
const LAGOON = 0x3aa3a0;
const TIMBER = 0x7a5a3c;
const HAZE = 0xa9b6bd;
const LAMP = 0xffd79a;
const WATER_Y = -0.22;

/* ------------------------------ geometry utils ---------------------------- */

function normalizeGeometry(source) {
  let g = source.index ? source.toNonIndexed() : source;
  if (g !== source) source.dispose();
  for (const name of Object.keys(g.attributes)) {
    if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
  }
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) {
    const count = g.attributes.position.count;
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
  }
  g.morphAttributes = {};
  return g;
}

function merge(parts) {
  if (!parts.length) return null;
  const normalized = parts.map(normalizeGeometry);
  const merged = mergeGeometries(normalized, false);
  normalized.forEach((g) => g.dispose());
  return merged;
}

function box(w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rx) g.rotateX(rx);
  if (ry) g.rotateY(ry);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  return g;
}

function cyl(rt, rb, h, seg, x, y, z, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg);
  if (rx) g.rotateX(rx);
  if (ry) g.rotateY(ry);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  return g;
}

function sphere(r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 12, rings = 8) {
  const g = new THREE.SphereGeometry(r, seg, rings);
  g.scale(sx, sy, sz);
  g.translate(x, y, z);
  return g;
}

function cone(r, h, seg, x, y, z, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.ConeGeometry(r, h, seg);
  if (rx) g.rotateX(rx);
  if (ry) g.rotateY(ry);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  return g;
}

/** A flat triangle (sails, fins, wings) in the XY plane. */
function triangle(ax, ay, bx, by, cx, cy, z = 0) {
  const g = new THREE.BufferGeometry();
  g.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([ax, ay, z, bx, by, z, cx, cy, z], 3),
  );
  g.computeVertexNormals();
  return g;
}

/* --------------------------------- builder -------------------------------- */

export function createLandmarks({ materials = null, quality = 'high', seed = 4242 } = {}) {
  const rng = makeRng(seed);
  const group = new THREE.Group();
  group.name = 'Landmarks';

  const geos = [];
  const mats = [];
  const tickers = [];
  const owned = (g) => {
    if (g) geos.push(g);
    return g;
  };
  const material = (params) => {
    const m = new THREE.MeshStandardMaterial(params);
    mats.push(m);
    return m;
  };

  const low = quality === 'low';
  const cream = material({ color: CREAM, roughness: 0.78, metalness: 0.06 });
  const coral = material({ color: CORAL, roughness: 0.72, metalness: 0.04 });
  const lagoon = material({ color: LAGOON, roughness: 0.7, metalness: 0.05 });
  const timber = material({
    color: TIMBER,
    roughness: 0.9,
    metalness: 0.02,
    map: materials?.wood?.map || null,
    normalMap: materials?.wood?.normalMap || null,
  });
  const trimmed = material({ color: 0xd9c9a8, roughness: 0.82, metalness: 0.04 });
  const sailcloth = material({ color: 0xf6f0e4, roughness: 0.86, metalness: 0.0, side: THREE.DoubleSide });
  const hullWhite = material({ color: 0xeef1ef, roughness: 0.4, metalness: 0.12 });
  const hazeShip = material({ color: 0xe4e9e8, roughness: 0.72, metalness: 0.04 });
  const windowGlow = new THREE.MeshBasicMaterial({
    color: 0xffe1b0,
    toneMapped: false,
    transparent: true,
    opacity: 0.85,
  });
  mats.push(windowGlow);
  const lampGlow = new THREE.MeshBasicMaterial({ color: LAMP, toneMapped: false });
  mats.push(lampGlow);
  const wakeMaterial = new THREE.MeshBasicMaterial({
    color: 0xdff3f2,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  mats.push(wakeMaterial);

  /* --------------------------------- pier ---------------------------------- */

  const PIER_Z = roadZ(3);
  const PIER_X0 = CITY.beachX - 6;
  const PIER_LEN = 214;
  const PIER_X1 = PIER_X0 + PIER_LEN;
  const DECK_Y = 1.12;
  const HUB_X = PIER_X1 - 24;
  const HUB_Y = 18.4;

  {
    const parts = [];
    // Deck: one solid ribbon plus cross beams and edge stringers.
    parts.push(box(PIER_LEN, 0.28, 6.2, PIER_X0 + PIER_LEN / 2, DECK_Y, PIER_Z));
    for (const side of [-1, 1]) {
      parts.push(box(PIER_LEN, 0.22, 0.28, PIER_X0 + PIER_LEN / 2, DECK_Y - 0.24, PIER_Z + side * 3.05));
      // railing: top rail, mid rail, posts
      parts.push(box(PIER_LEN, 0.09, 0.12, PIER_X0 + PIER_LEN / 2, DECK_Y + 1.02, PIER_Z + side * 3.02));
      parts.push(box(PIER_LEN, 0.06, 0.08, PIER_X0 + PIER_LEN / 2, DECK_Y + 0.55, PIER_Z + side * 3.02));
      for (let x = PIER_X0 + 2; x <= PIER_X1 - 2; x += 11) {
        parts.push(box(0.12, 1.05, 0.12, x, DECK_Y + 0.52, PIER_Z + side * 3.02));
      }
    }
    // Pilings and cross-bracing, standing on the seabed.
    for (let x = PIER_X0 + 6; x <= PIER_X1 - 2; x += 13) {
      for (const side of [-1, 1]) {
        parts.push(cyl(0.3, 0.34, 7.2, 7, x, DECK_Y - 3.8, PIER_Z + side * 2.5));
      }
      parts.push(box(0.24, 0.24, 5.8, x, DECK_Y - 0.72, PIER_Z));
    }
    // Entry ramp from the sand up to the deck.
    parts.push(box(7.6, 0.28, 4.2, PIER_X0 - 1.5, (DECK_Y + 0.16) / 2, PIER_Z, 0, 0, 0.19));
    const deck = owned(merge(parts));
    const mesh = new THREE.Mesh(deck, timber);
    mesh.name = 'PierDeck';
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    group.add(mesh);

    // Lamp posts + globes: two merged meshes for the whole pier.
    const posts = [];
    const globes = [];
    for (let x = PIER_X0 + 14, i = 0; x <= PIER_X1 - 8; x += 26, i++) {
      const side = i % 2 === 0 ? 1 : -1;
      posts.push(cyl(0.07, 0.09, 3.4, 6, x, DECK_Y + 1.9, PIER_Z + side * 2.72));
      posts.push(box(0.5, 0.07, 0.07, x, DECK_Y + 3.5, PIER_Z + side * 2.5));
      globes.push(sphere(0.24, x, DECK_Y + 3.42, PIER_Z + side * 2.55, 1, 1.1, 1, 6, 4));
    }
    // Pavilion at the end of the pier.
    const pavY = DECK_Y;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        posts.push(cyl(0.15, 0.18, 3.2, 6, PIER_X1 - 9 + sx * 4.2, pavY + 1.7, PIER_Z + sz * 4.2));
      }
    }
    posts.push(box(11, 0.22, 11, PIER_X1 - 9, pavY + 3.35, PIER_Z));
    const postMesh = new THREE.Mesh(owned(merge(posts)), timber);
    postMesh.name = 'PierLamps';
    group.add(postMesh);

    const coneRoof = cone(8.6, 3.4, 4, 0, 0, 0, 0, Math.PI / 4, 0);
    coneRoof.translate(PIER_X1 - 9, pavY + 5.1, PIER_Z);
    const pavilion = new THREE.Mesh(owned(coneRoof), trimmed);
    pavilion.name = 'PierPavilion';
    group.add(pavilion);

    const globeMesh = new THREE.Mesh(owned(merge(globes)), lampGlow);
    globeMesh.name = 'PierLampGlobes';
    group.add(globeMesh);
  }

  /* ------------------------------ ferris wheel ------------------------------ */

  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(HUB_X, HUB_Y, PIER_Z);
  group.add(wheelGroup);

  {
    const staticParts = [];
    // A-frame legs from the deck to the hub.
    for (const side of [-1, 1]) {
      for (const dz of [-2.4, 2.4]) {
        // Foot 8 m out from the hub, meeting it at the top.
        const legLen = Math.hypot(8, HUB_Y - DECK_Y - 0.4);
        const tilt = Math.atan2(8, HUB_Y - DECK_Y - 0.4);
        staticParts.push(
          box(0.4, legLen, 0.4, HUB_X + side * 4, (HUB_Y + DECK_Y) / 2, PIER_Z + dz, 0, 0, side * tilt),
        );
      }
    }
    staticParts.push(cyl(0.9, 1.1, 3.2, 8, HUB_X, DECK_Y + 0.5, PIER_Z));
    const base = owned(merge(staticParts));
    const baseMesh = new THREE.Mesh(base, trimmed);
    baseMesh.name = 'WheelBase';
    group.add(baseMesh);

    // Rotating rim + spokes, in the XY plane facing the beach.
    const spinParts = [];
    spinParts.push(new THREE.TorusGeometry(15, 0.26, 5, 56));
    spinParts.push(new THREE.TorusGeometry(10.2, 0.12, 4, 44));
    spinParts.push(cyl(1.15, 1.15, 1.6, 10, 0, 0, 0, Math.PI / 2, 0, 0));
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      // Rotate the spoke around its own centre first, then place it halfway
      // between the hub and the rim.
      spinParts.push(
        box(0.16, 15, 0.16, Math.cos(a) * 7.5, Math.sin(a) * 7.5, 0, 0, 0, a - Math.PI / 2),
      );
    }
    const spinMesh = new THREE.Mesh(owned(merge(spinParts)), cream);
    spinMesh.name = 'WheelSpokes';
    spinMesh.castShadow = false;
    wheelGroup.add(spinMesh);

    const glow = owned(merge([new THREE.TorusGeometry(15.35, 0.07, 3, 56)]));
    const glowMesh = new THREE.Mesh(glow, lampGlow);
    glowMesh.name = 'WheelLights';
    wheelGroup.add(glowMesh);

    // Gondolas stay upright while the rim turns; their matrices are rewritten
    // each frame from the wheel angle.
    const gondolaParts = [
      box(2.3, 1.5, 2.0, 0, 0, 0),
      box(2.55, 0.18, 2.2, 0, 0.86, 0),
      box(0.1, 1.0, 0.1, 0, 1.45, 0),
    ];
    const gondolaGeo = owned(merge(gondolaParts));
    const gondolaMat = material({ color: 0xffffff, roughness: 0.62, metalness: 0.06 });
    const gondolas = new THREE.InstancedMesh(gondolaGeo, gondolaMat, 12);
    gondolas.name = 'Gondolas';
    gondolas.castShadow = false;
    gondolas.frustumCulled = true;
    const colours = [CORAL, CREAM, LAGOON, 0xe4b363, 0x7ba7b8, 0xd88f7a];
    const col = new THREE.Color();
    for (let i = 0; i < 12; i++) {
      col.setHex(colours[i % colours.length]);
      gondolas.setColorAt(i, col);
    }
    if (gondolas.instanceColor) gondolas.instanceColor.needsUpdate = true;
    const gondolaPivot = new THREE.Group();
    gondolaPivot.position.set(HUB_X, HUB_Y, PIER_Z);
    gondolaPivot.add(gondolas);
    group.add(gondolaPivot);

    const dummy = new THREE.Object3D();
    let spin = 0;
    tickers.push((t) => {
      spin = t * 0.055;
      wheelGroup.rotation.z = spin;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + spin;
        dummy.position.set(Math.cos(a) * 15, Math.sin(a) * 15 - 1.1, 0.9);
        dummy.rotation.set(0, 0, Math.sin(t * 0.9 + i) * 0.035);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        gondolas.setMatrixAt(i, dummy.matrix);
      }
      gondolas.instanceMatrix.needsUpdate = true;
    });
    tickers[tickers.length - 1](0);
  }

  /* --------------------------------- boats ---------------------------------- */

  function buildCatamaran(x, z, heading) {
    const boat = new THREE.Group();
    boat.position.set(x, WATER_Y, z);
    boat.rotation.y = heading;

    const hullParts = [];
    for (const side of [-1, 1]) {
      hullParts.push(box(1.25, 0.95, 7.2, side * 1.65, 0.5, 0));
      hullParts.push(cone(0.62, 2.6, 5, side * 1.65, 0.5, 4.6, Math.PI / 2, 0, 0));
      hullParts.push(box(1.3, 0.12, 7.4, side * 1.65, 0.98, 0));
    }
    const hull = new THREE.Mesh(owned(merge(hullParts)), hullWhite);
    hull.castShadow = false;
    boat.add(hull);

    const deckParts = [
      box(4.9, 0.2, 6.2, 0, 1.06, 0.2),
      box(3.5, 1.35, 2.9, 0, 1.85, -0.6),
      cyl(0.1, 0.12, 12.5, 7, 0, 7.3, 0.5),
      cyl(0.07, 0.07, 5.4, 6, 0, 2.1, 2.5, Math.PI / 2, 0, 0),
    ];
    const deck = new THREE.Mesh(owned(merge(deckParts)), timber);
    boat.add(deck);

    const sailGeo = owned(
      merge([
        triangle(0, 1.6, 0, 0, 12.6, 0.02, 4.6, 3.2, 0.02),
        triangle(0, 1.4, 0, 0, 11.2, -0.1, -3.6, 2.6, -0.1),
      ]),
    );
    const sail = new THREE.Mesh(sailGeo, sailcloth);
    sail.position.set(0, 0, 0.5);
    boat.add(sail);
    group.add(boat);
    return boat;
  }

  function buildFishingBoat(x, z, heading) {
    const boat = new THREE.Group();
    boat.position.set(x, WATER_Y, z);
    boat.rotation.y = heading;
    const hull = new THREE.Mesh(
      owned(
        merge([
          box(3.2, 1.3, 9, 0, 0.55, 0),
          cone(1.6, 3.4, 5, 0, 0.55, 6.1, Math.PI / 2, 0, 0),
          box(2.4, 1.7, 3, 0, 2.0, -1.1),
          cyl(0.07, 0.09, 5.6, 6, 0, 3.5, 1.2),
        ]),
      ),
      coral,
    );
    boat.add(hull);
    const trim = new THREE.Mesh(owned(merge([box(2.6, 0.18, 3.2, 0, 2.95, -1.1)])), cream);
    boat.add(trim);
    group.add(boat);
    return boat;
  }

  const catamaran = buildCatamaran(PIER_X0 + 78, PIER_Z + 42, 0.45);
  const fisher = buildFishingBoat(PIER_X0 + 292, PIER_Z - 156, -0.8);

  {
    const rings = [];
    const ring1 = new THREE.RingGeometry(2.6, 9.5, 22, 1);
    ring1.rotateX(-Math.PI / 2);
    ring1.translate(PIER_X0 + 78, WATER_Y + 0.16, PIER_Z + 42);
    const ring2 = new THREE.RingGeometry(2.2, 7, 18, 1);
    ring2.rotateX(-Math.PI / 2);
    ring2.translate(PIER_X0 + 292, WATER_Y + 0.16, PIER_Z - 156);
    rings.push(ring1, ring2);
    const wake = new THREE.Mesh(owned(merge(rings)), wakeMaterial);
    wake.name = 'BoatWakes';
    group.add(wake);

    tickers.push((t) => {
      catamaran.position.y = WATER_Y + Math.sin(t * 0.85) * 0.09;
      catamaran.rotation.z = Math.sin(t * 0.62 + 0.4) * 0.025;
      catamaran.rotation.x = Math.sin(t * 0.51) * 0.018;
      fisher.position.y = WATER_Y + Math.sin(t * 0.72 + 2.1) * 0.11;
      fisher.rotation.z = Math.sin(t * 0.55 + 1.2) * 0.03;
    });
  }

  /* ------------------------------- cruise ship ------------------------------ */

  {
    const hullParts = [
      box(26, 20, 236, 0, 4, 0),
      cone(13, 34, 4, 0, 4, 133, Math.PI / 2, 0, 0),
      box(22, 14, 150, 0, 23, -12),
      box(16, 8, 34, 0, 32, -30),
      cyl(6, 7, 18, 8, 0, 40, -58),
    ];
    const hull = new THREE.Mesh(owned(merge(hullParts)), hazeShip);
    hull.name = 'CruiseShip';
    const windowParts = [];
    for (let i = 0; i < 3; i++) {
      windowParts.push(box(0.35, 0.7, 176, -11.2, 17 + i * 5.4, -6));
      windowParts.push(box(0.35, 0.7, 176, 11.2, 17 + i * 5.4, -6));
    }
    const windows = new THREE.Mesh(owned(merge(windowParts)), windowGlow);
    const ship = new THREE.Group();
    ship.add(hull, windows);
    ship.position.set(CITY.beachX + 1900, WATER_Y, -520);
    ship.rotation.y = 0.06;
    group.add(ship);
  }

  /* --------------------------------- gulls --------------------------------- */

  const GULLS = low ? 10 : 22;
  const gullGeoParts = [];
  {
    const body = new THREE.BufferGeometry();
    body.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [
          0, 0, 0.42, -0.1, 0, 0.02, 0, 0, -0.3,
          0, 0, 0.42, 0, 0, -0.3, 0.1, 0, 0.02,
          -0.1, 0.01, 0.06, -0.62, 0.16, -0.1, -0.1, 0.01, -0.14,
          0.1, 0.01, 0.06, 0.1, 0.01, -0.14, 0.62, 0.16, -0.1,
          0, 0.01, -0.3, -0.16, 0.02, -0.46, 0.16, 0.02, -0.46,
        ],
        3,
      ),
    );
    body.computeVertexNormals();
    gullGeoParts.push(body);
  }
  const gullGeo = owned(merge(gullGeoParts));
  const gullMat = material({ color: 0xf3efe4, roughness: 0.9, metalness: 0, side: THREE.DoubleSide });
  const gulls = new THREE.InstancedMesh(gullGeo, gullMat, GULLS);
  gulls.name = 'Gulls';
  gulls.castShadow = false;
  gulls.frustumCulled = false;
  group.add(gulls);

  const gullSeeds = [];
  for (let i = 0; i < GULLS; i++) {
    gullSeeds.push({
      radius: 42 + rng() * 95,
      phase: rng() * TAU,
      speed: 0.16 + rng() * 0.16,
      alt: 11 + rng() * 30,
      bob: rng() * TAU,
      z: -90 + rng() * 190,
    });
  }

  {
    const dummy = new THREE.Object3D();
    tickers.push((t) => {
      for (let i = 0; i < GULLS; i++) {
        const g = gullSeeds[i];
        const a = g.phase + t * g.speed;
        dummy.position.set(
          CITY.beachX + 24 + Math.cos(a) * g.radius,
          g.alt + Math.sin(t * 1.15 + g.bob) * 1.4,
          g.z + Math.sin(a) * g.radius * 0.7,
        );
        dummy.rotation.set(
          Math.sin(t * 0.9 + g.bob) * 0.12,
          -a + Math.PI / 2,
          Math.cos(a) * 0.32,
        );
        dummy.scale.setScalar(0.9 + (i % 5) * 0.06);
        dummy.updateMatrix();
        gulls.setMatrixAt(i, dummy.matrix);
      }
      gulls.instanceMatrix.needsUpdate = true;
    });
    tickers[tickers.length - 1](0);
  }

  /* --------------------------------- blimp --------------------------------- */

  const blimp = new THREE.Group();
  {
    const envelope = sphere(1, 0, 0, 0, 32, 9.5, 9.5, 20, 12);
    const parts = [
      envelope,
      box(0.5, 5, 3.4, -31.5, 1.2, 0),
      box(0.5, 3.4, 5, -31.5, 1.2, 0),
      box(8.5, 2.6, 3.4, 1.5, -9.6, 0),
      box(3.2, 0.6, 4, 1.5, -11.1, 0),
    ];
    const body = new THREE.Mesh(owned(merge(parts)), cream);
    body.name = 'Blimp';
    blimp.add(body);

    const panels = [];
    for (const side of [-1, 1]) {
      const p = new THREE.PlaneGeometry(17, 4.2);
      // Face the panel outward, then move it to that side of the envelope.
      if (side < 0) p.rotateY(Math.PI);
      p.translate(2, 0.4, side * 9.4);
      panels.push(p);
    }
    const panel = new THREE.Mesh(owned(merge(panels)), windowGlow);
    blimp.add(panel);
    blimp.position.set(CITY.maxX - 430, 122, -340);
    group.add(blimp);

    const baseX = CITY.maxX - 430;
    const baseY = 122;
    tickers.push((t) => {
      blimp.position.x = baseX + Math.sin(t * 0.028) * 42;
      blimp.position.y = baseY + Math.sin(t * 0.42) * 1.6;
      blimp.rotation.y = Math.sin(t * 0.021) * 0.3;
      blimp.rotation.z = Math.sin(t * 0.33) * 0.015;
    });
  }

  /* --------------------------------- update -------------------------------- */

  function update(time = 0) {
    for (const fn of tickers) {
      try {
        fn(time);
      } catch {
        /* one broken ticker must never stop the rest */
      }
    }
  }
  update(0);

  function dispose() {
    for (const g of geos) g.dispose?.();
    geos.length = 0;
    for (const m of mats) m.dispose?.();
    mats.length = 0;
    group.clear();
  }

  return { group, update, dispose };
}
