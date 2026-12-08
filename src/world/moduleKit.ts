import * as THREE from 'three';

/**
 * Surface-only chamfered module kit.
 *
 * The old Arena filled each construction box with solid 1 m cubes built from
 * RoundedBoxGeometry. Most of those triangles were internal and invisible.
 * This kit emits one beveled 1 m panel for each exposed face cell instead:
 * a raised face, four chamfer strips and a hairline reveal to the dark core.
 * That keeps the visible modular rhythm, adds crisp bevel highlights and
 * four-point star joints, and removes the hidden volume.
 */

type Vec = [number, number, number];

interface Face {
  n: Vec;
  u: Vec;
  v: Vec;
  dim: 0 | 1 | 2;
  su: number;
  sv: number;
  bottom: boolean;
}

interface Vertex {
  p: Vec;
  uv: [number, number];
  shade: number;
}

function add(a: Vec, b: Vec, scale = 1): Vec {
  return [a[0] + b[0] * scale, a[1] + b[1] * scale, a[2] + b[2] * scale];
}

function pushQuad(
  out: Vertex[],
  a: Vertex,
  b: Vertex,
  c: Vertex,
  d: Vertex,
): void {
  // Two triangles preserve a crisp flat chamfer normal.
  out.push(a, b, c, a, c, d);
}

export function buildChamferShell(
  sx: number,
  sy: number,
  sz: number,
  gap = 0.002,
  yieldDepth = 0.004,
  bottomY = 0,
): THREE.BufferGeometry {
  const faces: Face[] = [
    { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0], dim: 0, su: sz, sv: sy, bottom: false },
    { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0], dim: 0, su: sz, sv: sy, bottom: false },
    { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1], dim: 1, su: sx, sv: sz, bottom: false },
    { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], dim: 1, su: sx, sv: sz, bottom: true },
    { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], dim: 2, su: sx, sv: sy, bottom: false },
    { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0], dim: 2, su: sx, sv: sy, bottom: false },
  ];
  const half: Vec = [sx / 2, sy / 2, sz / 2];
  const verts: Vertex[] = [];

  for (const face of faces) {
    // Floor-adjacent undersides are hidden, but ceiling and overhang bottoms
    // must stay: the tunnel soffit is seen from inside the arch.
    if (face.bottom && bottomY <= 0.25) continue;

    const n = face.n;
    const u = face.u;
    const v = face.v;
    const origin: Vec = [n[0] * half[face.dim], n[1] * half[face.dim], n[2] * half[face.dim]];
    // Fine 1 m modules with a hairline reveal. The modules are real, with a
    // 2 mm seam and 4 mm chamfer, so they read as the reference grid rather
    // than the heavy inflated ridges of the earlier pass.
    const nu = Math.max(1, Math.round(face.su / 1.0));
    const nv = Math.max(1, Math.round(face.sv / 1.0));
    const cu = face.su / nu;
    const cv = face.sv / nv;

    for (let iu = 0; iu < nu; iu++) {
      for (let iv = 0; iv < nv; iv++) {
        const ou = -face.su / 2 + (iu + 0.5) * cu;
        const ov = -face.sv / 2 + (iv + 0.5) * cv;
        const center = add(add(origin, u, ou), v, ov);
        const tu = Math.max(0.02, cu - gap);
        const tv = Math.max(0.02, cv - gap);
        const bevel = Math.min(0.005, Math.min(tu, tv) * 0.02);
        const innerU = tu / 2 - bevel;
        const innerV = tv / 2 - bevel;

        const corner = (su: number, sv: number, raised: boolean): Vec => {
          const p = add(add(center, u, su), v, sv);
          return raised ? add(p, n, yieldDepth) : p;
        };
        const o00 = corner(-tu / 2, -tv / 2, false);
        const o10 = corner(tu / 2, -tv / 2, false);
        const o11 = corner(tu / 2, tv / 2, false);
        const o01 = corner(-tu / 2, tv / 2, false);
        const i00 = corner(-innerU, -innerV, true);
        const i10 = corner(innerU, -innerV, true);
        const i11 = corner(innerU, innerV, true);
        const i01 = corner(-innerU, innerV, true);

        const shadeAt = (p: Vec): number => {
          const t = Math.min(1, Math.max(0, (p[1] + sy / 2) / Math.max(0.001, sy)));
          return 0.76 + 0.24 * t;
        };
        const baseShade = (shadeAt(o00) + shadeAt(o11)) * 0.5;
        // Fine chamfer with a dark seam valley: the panel stays flat white and
        // only the 45-degree shelf catches the light.
        const outerShade = baseShade * 0.99;
        const innerShade = baseShade * 1.0;
        // Each tile spans one metre and gets exactly one texture repeat, so
        // each module carries one four-point star joint at its centre.
        const innerUV: [number, number][] = [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ];
        const outerUV: [number, number][] = [
          [-0.02, -0.02],
          [1.02, -0.02],
          [1.02, 1.02],
          [-0.02, 1.02],
        ];
        const ov00: Vertex = { p: o00, uv: outerUV[0], shade: outerShade };
        const ov10: Vertex = { p: o10, uv: outerUV[1], shade: outerShade };
        const ov11: Vertex = { p: o11, uv: outerUV[2], shade: outerShade };
        const ov01: Vertex = { p: o01, uv: outerUV[3], shade: outerShade };
        const iv00: Vertex = { p: i00, uv: innerUV[0], shade: innerShade };
        const iv10: Vertex = { p: i10, uv: innerUV[1], shade: innerShade };
        const iv11: Vertex = { p: i11, uv: innerUV[2], shade: innerShade };
        const iv01: Vertex = { p: i01, uv: innerUV[3], shade: innerShade };

        // Raised central face, then the four real chamfer shelves. The gaps
        // between adjacent tiles leave a small four-point star at each joint.
        pushQuad(verts, iv00, iv10, iv11, iv01);
        pushQuad(verts, ov00, ov10, iv10, iv00);
        pushQuad(verts, ov10, ov11, iv11, iv10);
        pushQuad(verts, ov11, ov01, iv01, iv11);
        pushQuad(verts, ov01, ov00, iv00, iv01);
      }
    }
  }

  const count = verts.length;
  const positions = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const v = verts[i];
    positions[i * 3] = v.p[0];
    positions[i * 3 + 1] = v.p[1];
    positions[i * 3 + 2] = v.p[2];
    uvs[i * 2] = v.uv[0];
    uvs[i * 2 + 1] = v.uv[1];
    colors[i * 3] = v.shade;
    colors[i * 3 + 1] = v.shade;
    colors[i * 3 + 2] = v.shade;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}
