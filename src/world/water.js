/**
 * Ocean shader — tropical Pacific shoreline.
 *
 * A single plane with a shore-graded vertex grid. The shader layers the water
 * by depth (clear aqua over the sand shelf, turquoise reef, deep navy), shoals a
 * long swell as it reaches the beach, breaks it into churned whitewater, lays a
 * warm sun path on the surface and melts the far water into the horizon haze.
 *
 * No textures, no reflection pass, no render targets: one draw call.
 */
import * as THREE from 'three';
import { clamp01 } from '../core/mathx.js';

const VERT = /* glsl */ `
  uniform float uTime;
  uniform float uWaveHeight;
  uniform float uShoreX;

  varying vec3 vWorldPosition;
  varying float vShoreDist;
  varying float vCrest;

  void main() {
    vec4 wp0 = modelMatrix * vec4(position, 1.0);

    // Distance offshore, in metres. The ocean lies east of the shoreline.
    float shore = max(wp0.x - uShoreX, 0.0);

    // Shoaling: the same swell stands up as the bottom shallows out.
    float shoal = mix(0.55, 1.0, 1.0 - smoothstep(0.0, 420.0, shore));

    // Long Pacific groundswell: a dominant shore-parallel train with two
    // smaller, slightly angled trains. Real swell arrives in long unbroken
    // lines from the horizon; crossing them equally produced a chessboard.
    float h = 0.0;
    h += sin(wp0.x * 0.024 + wp0.z * 0.007 + uTime * 0.42) * 0.58;
    h += sin(wp0.x * 0.036 - wp0.z * 0.012 - uTime * 0.55) * 0.38;
    h += sin(wp0.x * 0.052 + wp0.z * 0.020 + uTime * 0.68) * 0.24;
    h += sin((wp0.x * 0.55 + wp0.z * 0.84) * 0.095 - uTime * 0.92) * 0.10;
    h *= shoal * uWaveHeight;
    // Flatten the last few metres into the swash so a crest can never punch
    // through the sand at the waterline.
    h *= mix(0.18, 1.0, smoothstep(0.0, 14.0, shore));

    vec4 wp = wp0;
    wp.y += h;

    vWorldPosition = wp.xyz;
    vShoreDist = shore;
    vCrest = h / max(uWaveHeight, 0.001);

    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAG = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uHorizon;
  uniform vec3 uZenith;
  uniform float uNight;
  uniform float uRain;
  uniform float uShoreX;
  uniform float uDetail;

  varying vec3 vWorldPosition;
  varying float vShoreDist;
  varying float vCrest;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
               mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  float fbm2(vec2 p) {
    return vnoise(p) * 0.65 + vnoise(p * 2.11 + 7.7) * 0.35;
  }

  /**
   * Analytic surface gradient: the derivative of every wave is summed, which is
   * both cheaper and far smoother than finite differences over a noisy height.
   * High-frequency chop fades with distance so the horizon never shimmers.
   */
  vec2 waveGradient(vec2 p, float t, float shore, float detail, float camDist) {
    vec2 g = vec2(0.0);

    // Groundswell (same trains as the vertex displacement).
    float shoal = mix(0.55, 1.35, 1.0 - smoothstep(0.0, 300.0, shore));
    g.x += 0.58 * 0.024 * cos(p.x * 0.024 + p.y * 0.007 + t * 0.42);

    vec2 d2 = vec2(0.036, -0.012);
    g += d2 * (0.38 * cos(dot(p, d2) - t * 0.55));

    vec2 d3 = vec2(0.052, 0.020);
    g += d3 * (0.24 * cos(dot(p, d3) + t * 0.68));

    vec2 d4 = vec2(0.0523, 0.0798);
    g += d4 * (0.10 * cos(dot(p, d4) - t * 0.92));

    g *= shoal;

    // Mid-range chop: survives out to 1.2 km so the far water is never a
    // smooth painted plane, then fades before it can alias.
    float mid = detail * (1.0 - smoothstep(500.0, 1500.0, camDist));
    vec2 c0 = vec2(0.94, -0.34);
    g += c0 * (0.33 * 0.12 * cos(dot(p, c0) * 0.12 + t * 0.95)) * mid;

    // Wind chop: three crossing trains, visible up close, gone by 700 m.
    float near = detail * (1.0 - smoothstep(140.0, 760.0, camDist));
    vec2 c1 = vec2(0.66, 0.75);
    g += c1 * (0.17 * 0.32 * cos(dot(p, c1) * 0.32 - t * 2.15)) * near;

    vec2 c2 = vec2(-0.86, 0.51);
    g += c2 * (0.10 * 0.52 * cos(dot(p, c2) * 0.52 + t * 2.75)) * near;

    vec2 c3 = vec2(0.15, -0.99);
    g += c3 * (0.055 * 0.83 * cos(dot(p, c3) * 0.83 - t * 3.60)) * near * near;

    return g * 1.35;
  }

  void main() {
    vec3 P = vWorldPosition;
    float t = uTime;
    float shore = max(vShoreDist, 0.0);

    vec3 toEye = cameraPosition - P;
    float camDist = length(toEye);
    vec3 V = toEye / max(camDist, 0.001);

    // One analytic normal for the whole surface.
    vec2 grad = waveGradient(P.xz, t, shore, uDetail, camDist);
    vec3 N = normalize(vec3(-grad.x, 1.0, -grad.y));

    vec3 sunDir = normalize(uSunDir);
    vec3 L = sunDir;
    float sunUp = smoothstep(-0.03, 0.12, uSunDir.y);

    // ----- reflection -----
    float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0);
    // A real sea is never a mirror at the horizon: it reflects the blue zenith
    // strongly and keeps a deep-water core, which is what stops the far band
    // reading as pale paper.
    fres = mix(0.015, 0.78, fres);

    vec3 R = reflect(-V, N);
    float ry = clamp(R.y, 0.0, 1.0);
    // Grazing rays still see mostly blue sky. Weighting the horizon peach this
    // heavily was what turned the whole sea olive.
    vec3 skyRef = mix(uZenith, uHorizon, pow(1.0 - ry, 4.0) * 0.45);
    skyRef = mix(skyRef, uDeep * 1.25, 0.16);

    // A warm band of sky sits on the sun's side of the horizon.
    vec3 sunAz = normalize(vec3(uSunDir.x, 0.0, uSunDir.z) + vec3(1e-4, 0.0, 0.0));
    vec3 eyeAz = normalize(vec3(-V.x, 0.0, -V.z) + vec3(1e-4, 0.0, 0.0));
    float sunSide = pow(max(dot(eyeAz, sunAz), 0.0), 3.0) * sunUp;
    skyRef = mix(skyRef, uSunColor, sunSide * 0.42 * smoothstep(0.02, 0.30, ry));

    // ----- water body -----
    // Clear sand shelf close in, a short turquoise reef, then deep cobalt by
    // 90 m. The old 195 m reef painted half the visible sea pale turquoise.
    float shelf = 1.0 - smoothstep(2.0, 24.0, shore);
    float reef = 1.0 - smoothstep(10.0, 85.0, shore);

    // Break the depth bands along the shore so they never read as painted stripes.
    float bandNoise = fbm2(vec2(P.z * 0.010, P.x * 0.004));
    float depthMix = clamp(shelf * (0.72 + bandNoise * 0.38) + reef * 0.30, 0.0, 1.0);

    vec3 base = mix(uDeep, uShallow, depthMix);
    // Sunlit sand under the clear shallows: only the first few metres, and only
    // a gentle lift, so the shelf stays saturated turquoise instead of white.
    base = mix(base, uShallow * 1.12 + vec3(0.02, 0.04, 0.03), shelf * 0.34);
    // Warm bounce off the beach at the waterline.
    base += vec3(0.045, 0.035, 0.018) * (1.0 - smoothstep(0.0, 20.0, shore)) * (0.4 + 0.6 * sunUp);

    // Grazing angles reflect the blue dome hard; that is what makes a real sea
    // read deep blue at the horizon rather than as a pale flat band.
    vec3 col = mix(base, skyRef, clamp(fres * 0.42, 0.0, 1.0));
    col = mix(col, uDeep * 1.12 + vec3(0.005, 0.025, 0.055), smoothstep(300.0, 2400.0, camDist) * 0.3);

    // Cooler, much darker water at night.
    col *= mix(1.0, 0.20, clamp(uNight, 0.0, 1.0));

    // ----- sun path -----
    vec3 H = normalize(L + V);
    float ndh = clamp(dot(N, H), 0.0, 1.0);
    float spec = pow(ndh, 360.0) * 4.6 + pow(ndh, 72.0) * 0.14;

    // High-frequency sparkle, only along the reflected sun path and up close.
    float sparkleN = vnoise(P.xz * 1.40 + vec2(t * 0.38, -t * 0.31));
    float sparkle = pow(sparkleN, 14.0) * pow(max(dot(R, L), 0.0), 9.0);
    float glintFade = 1.0 - smoothstep(420.0, 1900.0, camDist);

    col += uSunColor * (spec * sunUp + sparkle * 1.7 * glintFade) * (1.0 - uNight * 0.55);

    // Shimmer of sunlight on the sand under the shallows.
    float shimmer = pow(vnoise(P.xz * 0.22 + vec2(t * 0.15, -t * 0.12)), 3.0);
    col += uSunColor * shimmer * shelf * 0.10 * sunUp;

    // ----- breaking surf -----
    // Whitewater belongs at the break, not across 190 m of open sea.
    float surf = 1.0 - smoothstep(2.0, 52.0, shore);

    // Long shoreward breaker trains, not just a 100 m foam strip: the whitewater
    // marches out past the turquoise so the swell reads from the boardwalk.
    float phase = shore * 0.17 - t * 1.05 + fbm2(vec2(P.z * 0.006, 0.0)) * 4.0;
    float b1 = 0.5 + 0.5 * sin(phase);
    float b2 = 0.5 + 0.5 * sin(shore * 0.52 - t * 1.8 + 1.9);
    float b3 = 0.5 + 0.5 * sin(shore * 0.095 - t * 0.72 + 0.7);
    float churn = vnoise(vec2(P.z * 0.10, shore * 0.15 - t * 0.75));
    float surfCrest = smoothstep(0.30, 0.92, vCrest);

    float white = smoothstep(0.56, 0.9, b1 * 0.24 + b2 * 0.12 + b3 * 0.18 + churn * 0.36 + surfCrest * 0.32);
    white *= surf;

    // Thin swash running up the sand and draining back.
    float swash = (1.0 - smoothstep(0.0, 5.0, shore)) * (0.45 + 0.55 * sin(t * 1.9 + P.z * 0.24));
    white = clamp(white + clamp(swash, 0.0, 1.0) * 0.55, 0.0, 1.0);

    vec3 foamCol = mix(vec3(0.80, 0.9, 0.92), uSunColor, 0.3);
    float foamLight = 0.42 + 0.58 * sunUp;
    col = mix(col, foamCol * foamLight, white * (0.9 - uNight * 0.34));

    // ----- open-ocean swell -----
    // Past the reef the sea used to melt into one pale band. Real swell reads
    // through crest shading, whitecap flecks and wind streaks at grazing angles.
    float open = smoothstep(40.0, 220.0, shore);
    float farField = smoothstep(180.0, 700.0, shore);
    // Analytic swell height, evaluated in the fragment: smooth crest bands at
    // any distance, independent of how coarse the mesh gets offshore.
    float swell = sin(P.x * 0.024 + P.z * 0.007 + t * 0.42) * 0.58
                + sin(P.x * 0.036 - P.z * 0.012 - t * 0.55) * 0.38
                + sin(P.x * 0.052 + P.z * 0.020 + t * 0.68) * 0.24
                + sin((P.x * 0.55 + P.z * 0.84) * 0.095 - t * 0.92) * 0.10;
    float crest = smoothstep(0.16, 0.92, swell);
    float trough = smoothstep(-0.08, -0.82, swell);
    vec3 crestCol = mix(uShallow * 1.2, vec3(0.74, 0.91, 0.90), 0.62);
    col += crestCol * crest * 0.24 * open * sunUp;
    col = mix(col, uDeep * 0.74, trough * 0.20 * open);

    float capNoise = fbm2(vec2(P.z * 0.020, P.x * 0.0075) + vec2(t * 0.012, -t * 0.008));
    float capFine = vnoise(vec2(P.z * 0.22, P.x * 0.16) + vec2(-t * 0.05, t * 0.03));
    float caps = smoothstep(0.62, 0.88, capNoise * 0.78 + capFine * 0.22) * farField * (0.22 + 0.78 * crest);
    caps *= 1.0 - smoothstep(2400.0, 3400.0, camDist);
    col = mix(col, foamCol * foamLight, caps * 0.42 * (1.0 - uNight * 0.4));

    // Long wind streaks: only visible out past the break, never close enough to
    // read as a texture tile.
    float streakN = vnoise(vec2(P.z * 0.045, P.x * 0.0038 - t * 0.010));
    float streaks = smoothstep(0.62, 0.9, streakN) * smoothstep(160.0, 700.0, shore);
    col = mix(col, foamCol, streaks * 0.085 * sunUp);

    // ----- rain -----
    float dimple = vnoise(P.xz * 2.1 + vec2(t * 0.70, -t * 0.50));
    col = mix(col, uHorizon * 0.55, uRain * 0.22);
    col *= 1.0 - uRain * (0.10 + dimple * 0.12);

    // ----- atmospheric haze -----
    // Haze should deepen the sea, not bleach it: the far water keeps a teal
    // core and only picks up the peach sky on the sun's side of the horizon.
    float haze = smoothstep(1400.0, 5600.0, camDist);
    vec2 toSun2 = normalize(vec3(uSunDir.x, 0.0, uSunDir.z) + vec3(1e-4, 0.0, 0.0)).xz;
    vec2 toHorizon2 = normalize(vec3(P.x - cameraPosition.x, 0.0, P.z - cameraPosition.z) + vec3(1e-4, 0.0, 0.0)).xz;
    float hazeSun = pow(max(dot(toHorizon2, toSun2), 0.0), 2.5);

    // Blue distance: the far Pacific keeps its cobalt core and only tints warm
    // toward the sun. Mixing it into the pale horizon colour made it paper-white.
    vec3 hazeCol = mix(uDeep * 1.25 + vec3(0.005, 0.04, 0.08), uZenith * 0.85, 0.36);
    hazeCol = mix(hazeCol, uSunColor, hazeSun * 0.30 * sunUp);
    hazeCol = mix(hazeCol, uZenith * 0.35, uNight * 0.45);
    col = mix(col, hazeCol, haze * 0.65);

    gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
  }
`;

/**
 * Shore-graded grid: ~42% of the columns are packed into the first 7.5% of the
 * plane, which is the visible surf zone. Keeps the swell silhouette readable
 * without spending vertices on the empty horizon.
 */
function buildOceanGeometry(size, segmentsX, segmentsZ, startX = -3000) {
  const nx = Math.max(16, Math.min(120, segmentsX | 0));
  const nz = Math.max(16, Math.min(120, segmentsZ | 0));

  const denseShare = 0.42;
  const denseSpan = 0.075;
  const grade = (u) => {
    if (u <= denseShare) return (u / denseShare) * denseSpan;
    const v = (u - denseShare) / (1 - denseShare);
    return denseSpan + v * (1 - denseSpan);
  };

  const vertexCount = (nx + 1) * (nz + 1);
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices = new Uint32Array(nx * nz * 6);

  let p = 0;
  let q = 0;
  for (let j = 0; j <= nz; j++) {
    const v = j / nz;
    for (let i = 0; i <= nx; i++) {
      const u = i / nx;
      // Column grading starts at the shoreline, not under the city: the surf
      // zone needs the vertices, the empty horizon does not.
      positions[p++] = startX + size * grade(u);
      positions[p++] = 0;
      positions[p++] = -size / 2 + size * v;
      uvs[q++] = u;
      uvs[q++] = v;
    }
  }

  let k = 0;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i;
      const b = a + 1;
      const c = a + nx + 1;
      const d = c + 1;
      indices[k++] = a;
      indices[k++] = c;
      indices[k++] = b;
      indices[k++] = b;
      indices[k++] = c;
      indices[k++] = d;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(startX + size / 2, 0, 0), size * 0.75);
  return geometry;
}

export function createWater({
  size = 6000,
  segments = 96,
  sunDir = new THREE.Vector3(0.35, 0.55, -0.75).normalize(),
  shoreX = 757,
} = {}) {
  const xSegments = segments >= 80 ? 120 : Math.max(24, segments);
  const zSegments = segments >= 80 ? 96 : Math.max(20, Math.round(segments * 0.8));
  const geometry = buildOceanGeometry(size, xSegments, zSegments, shoreX - 24);

  const uniforms = {
    uTime: { value: 0 },
    uWaveHeight: { value: 0.85 },
    uSunDir: { value: sunDir.clone().normalize() },
    uSunColor: { value: new THREE.Color(0xfff2dc) },
    uDeep: { value: new THREE.Color(0x043a60) },
    uShallow: { value: new THREE.Color(0x12b6c6) },
    uHorizon: { value: new THREE.Color(0x86d6e8) },
    uZenith: { value: new THREE.Color(0x064b9e) },
    uNight: { value: 0 },
    uRain: { value: 0 },
    uShoreX: { value: shoreX },
    uDetail: { value: 1 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    fog: false,
    toneMapped: false,
    side: THREE.FrontSide,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'Ocean';
  mesh.position.y = -0.42;
  mesh.receiveShadow = false;
  mesh.castShadow = false;
  mesh.renderOrder = -1;

  let elapsed = 0;
  let qualityName = 'high';

  const water = {
    mesh,
    uniforms,
    update(dt, camera, opts = {}) {
      elapsed += dt;
      uniforms.uTime.value = elapsed;
      if (opts.sunDir) uniforms.uSunDir.value.copy(opts.sunDir).normalize();
      if (opts.sunColor) uniforms.uSunColor.value.copy(opts.sunColor);
      if (opts.horizon) uniforms.uHorizon.value.copy(opts.horizon);
      if (opts.zenith) uniforms.uZenith.value.copy(opts.zenith);
      if (typeof opts.night === 'number') uniforms.uNight.value = clamp01(opts.night);
      if (typeof opts.rain === 'number') uniforms.uRain.value = clamp01(opts.rain);
      if (typeof opts.shoreX === 'number') uniforms.uShoreX.value = opts.shoreX;
    },
    setQuality(settings) {
      let name = qualityName;
      if (typeof settings === 'string') name = settings;
      else if (settings && typeof settings === 'object') {
        // Engine quality presets carry no name, so infer from the shadow budget.
        const shadow = settings.shadowSize || 2048;
        name = shadow >= 4096 ? 'ultra' : shadow >= 2048 ? 'high' : 'medium';
      }
      qualityName = name;
      uniforms.uDetail.value = name === 'low' ? 0.55 : name === 'ultra' ? 1.25 : 1.0;
      uniforms.uWaveHeight.value = name === 'low' ? 0.65 : name === 'ultra' ? 1.08 : 0.95;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };

  return water;
}
