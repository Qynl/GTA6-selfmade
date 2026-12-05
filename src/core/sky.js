/**
 * Sky, atmosphere, sun/moon and time of day.
 *
 * A single shader dome does the whole sky: altitude gradient, sun disc + halo,
 * moon, procedural stars and wind-driven cloud layers. The same dome is baked
 * into a small PMREM cubemap (refreshed sparingly) so every PBR surface in the
 * city gets plausible image-based lighting and neon reflections.
 *
 * The directional light doubles as the moon at night and follows the player's
 * shadow target, keeping a tight 100 m shadow camera for crisp contact shadows.
 */
import * as THREE from 'three';
import { clamp, clamp01, lerp, smoothstep } from './mathx.js';
import { M, setNightFactor } from './materials.js';

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPosition = wp.xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAG = /* glsl */ `
  precision highp float;

  uniform vec3 uSunDir;
  uniform vec3 uMoonDir;
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uSunColor;
  uniform vec3 uGroundHaze;
  uniform float uDay;
  uniform float uNight;
  uniform float uGolden;
  uniform float uCloud;
  uniform float uTime;

  varying vec3 vWorldPosition;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm2(vec2 p) {
    float s = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      s += a * vnoise(p);
      p = p * 2.03 + 11.7;
      a *= 0.5;
    }
    return s;
  }

  float starLayer(vec3 d, float scale, float cut) {
    vec2 sp = vec2(atan(d.z, d.x), asin(clamp(d.y, -1.0, 1.0))) * scale;
    vec2 cell = floor(sp);
    vec2 f = fract(sp) - 0.5;
    float h = hash21(cell);
    vec2 off = vec2(hash21(cell + 3.7), hash21(cell + 9.1)) - 0.5;
    float dist = length(f - off * 0.7);
    float twinkle = 0.62 + 0.38 * sin(uTime * (1.0 + h * 4.0) + h * 30.0);
    return smoothstep(0.06, 0.0, dist) * step(cut, h) * twinkle;
  }

  void main() {
    vec3 dir = normalize(vWorldPosition - cameraPosition);
    float y = dir.y;
    float up = clamp(y, 0.0, 1.0);

    // Sunset glow belongs to the sun's side of the sky; everywhere else the
    // horizon stays cool. Without this the whole dome reads as a red filter.
    vec2 flatDir = normalize(vec2(dir.x, dir.z) + 1e-5);
    vec2 flatSun = normalize(vec2(uSunDir.x, uSunDir.z) + 1e-5);
    float az = max(dot(flatDir, flatSun), 0.0);
    float daylight = uDay * (1.0 - clamp(uGolden * 0.7, 0.0, 1.0));
    // Away from the sun the daytime horizon is still marine cyan, never a grey
    // wash: the old 0.62,0.70,0.75 term desaturated the whole dome.
    vec3 coolHorizon = mix(vec3(0.025, 0.055, 0.11), vec3(0.15, 0.52, 0.78), daylight);
    vec3 horizonCol = mix(
      coolHorizon,
      uHorizon,
      clamp(0.14 + 0.86 * pow(az, 2.4) + uGolden * 0.28, 0.0, 1.0)
    );
    // Altitude, not azimuth, owns the blue: even staring straight at the sun the
    // upper dome must stay marine blue. Azimuth only decides how warm the low
    // band is. This is what stops the menu from becoming a sepia wash.
    // A ground-level camera only sees the first ~0.35 of the dome, so the blue
    // transition has to finish low. At 0.42 the whole menu was still horizon
    // peach; 0.18 puts real marine blue across the top half of the frame.
    vec3 sky = mix(horizonCol, uZenith, smoothstep(0.0, 0.18, up));
    sky = mix(sky, uHorizon, uGolden * 0.28 * (1.0 - smoothstep(0.0, 0.075, y)));
    // Thin, bright band right on the waterline: humid air scatters light there,
    // but it must stay blue-cyan rather than bleaching upward into the dome.
    sky += horizonCol * exp(-max(y, 0.0) * 26.0) * 0.11;

    vec3 sunDir = normalize(uSunDir);
    float sd = max(dot(dir, sunDir), 0.0);
    float sunVis = smoothstep(-0.035, 0.015, uSunDir.y);
    float halo = pow(sd, 220.0) * 0.6 + pow(sd, 22.0) * 0.25 + pow(sd, 4.0) * 0.038;
    sky += uSunColor * halo * sunVis * (0.72 + uGolden * 0.65);
    // The disc sits just inside the haze: a hot, humid sun, not a clipped white
    // point punching through the clouds.
    sky += uSunColor * smoothstep(0.99955, 0.9999, sd) * 3.2 * sunVis;

    vec3 moonDir = normalize(uMoonDir);
    float md = max(dot(dir, moonDir), 0.0);
    float moonVis = smoothstep(-0.02, 0.06, uMoonDir.y);
    sky += vec3(0.78, 0.85, 1.0) * smoothstep(0.99925, 0.9997, md) * 2.4 * moonVis * uNight;
    sky += vec3(0.4, 0.55, 0.9) * pow(md, 120.0) * 0.16 * moonVis * uNight;

    float starAmt = uNight * smoothstep(0.0, 0.2, y);
    sky += vec3(0.86, 0.93, 1.0) * starLayer(dir, 48.0, 0.976) * starAmt * 2.6;
    sky += vec3(0.7, 0.8, 1.0) * starLayer(dir, 108.0, 0.989) * starAmt * 1.1;

    // Warm sodium haze from the resort strip, low and amber. No magenta dome.
    sky += vec3(0.14, 0.095, 0.055) * pow(1.0 - clamp(y, 0.0, 1.0), 7.0) * uNight * 0.75;

    if (y > 0.004) {
      vec2 cuv = dir.xz / max(y, 0.05) * 0.38;
      float c = fbm2(cuv * 1.35 + vec2(uTime * 0.0045, uTime * 0.0014));
      float detail = fbm2(cuv * 4.1 - vec2(uTime * 0.008, 0.0));
      // Trade-wind cumulus: distinct white towers with saturated marine blue
      // between them. The old threshold let a grey ceiling cover the dome.
      // Golden hour should not be an overcast lid: thin the deck and carve a
      // clear gap around the sun so the disc and its water path can read.
      float cover = smoothstep(0.60 - uCloud * 0.16, 0.87, c * 0.8 + detail * 0.2);
      // Golden hour thins the deck, but it must not erase it: a cloudless
      // sunset reads as a colour ramp, not as air.
      cover *= 1.0 - uGolden * 0.42;
      cover *= mix(1.0, smoothstep(0.16, 0.58, sd), uGolden * 0.55);
      // Trade-wind cumulus thin out toward the zenith so the marine blue stays
      // clean overhead while the horizon keeps its stacked cloud bank.
      float horizonFade = smoothstep(0.006, 0.1, y) * (1.0 - smoothstep(0.55, 0.98, y) * 0.55);
      // Blue-shadowed bases, white shoulders, warm sunlit rims.
      vec3 cloudDark = mix(vec3(0.08, 0.10, 0.15), vec3(0.46, 0.58, 0.70), daylight * 0.8);
      vec3 cloudBody = mix(cloudDark, uHorizon * 0.95, 0.32 + 0.4 * uGolden);
      vec3 cloudLit = mix(uSunColor * 1.5, vec3(1.0, 0.985, 0.96), 0.55);
      float rim = pow(max(dot(dir, sunDir), 0.0), 6.0);
      vec3 cloudCol = mix(cloudBody, cloudLit, clamp(0.18 + 0.7 * sd + rim * 0.45, 0.0, 1.0));
      sky = mix(sky, cloudCol, cover * horizonFade * (0.7 + uCloud * 0.3));
    }

    sky = mix(sky, uGroundHaze * (0.35 + 0.65 * uDay), 1.0 - smoothstep(-0.25, 0.0, y));

    sky += (hash21(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.0035;

    gl_FragColor = vec4(max(sky, vec3(0.0)), 1.0);
  }
`;

const PALETTE = {
  // Hawaiian golden hour: marine blue overhead, peach and humid haze low down.
  dayZenith: new THREE.Color(0x064b9e),
  dayHorizon: new THREE.Color(0x86d6e8),
  duskZenith: new THREE.Color(0x24507f),
  duskHorizon: new THREE.Color(0xff8a4a),
  duskPink: new THREE.Color(0xf08a72),
  nightZenith: new THREE.Color(0x03070f),
  nightHorizon: new THREE.Color(0x121c28),
  cityGlow: new THREE.Color(0x2e1d12),
  // Blue humid haze, not beige: this is the colour that made noon look dusty.
  haze: new THREE.Color(0x9fd2df),
  ambient: new THREE.Color(0x3c4652),
  sunHigh: new THREE.Color(0xfff4e2),
  sunLow: new THREE.Color(0xffab63),
  moon: new THREE.Color(0xa8c2e8),
  groundDay: new THREE.Color(0x3c444c),
  sandBounce: new THREE.Color(0xb08a5c),
  groundNight: new THREE.Color(0x0a0b0d),
  rain: new THREE.Color(0x8b96a0),
};

function normSettings(q) {
  if (q && typeof q === 'object') return q;
  const low = q === 'low';
  return { shadows: !low, shadowSize: low ? 1024 : 2048, shadowDistance: low ? 90 : 140 };
}

export function createSky(scene, renderer, { quality = 'high' } = {}) {
  let settings = normSettings(quality);

  /* ------------------------------- dome ---------------------------------- */

  const uniforms = {
    uSunDir: { value: new THREE.Vector3(0.3, 0.4, -0.86).normalize() },
    uMoonDir: { value: new THREE.Vector3(-0.3, -0.4, 0.86).normalize() },
    uZenith: { value: new THREE.Color(0x2c6ca6) },
    uHorizon: { value: new THREE.Color(0xc4dae7) },
    uSunColor: { value: new THREE.Color(0xfff3e0) },
    uGroundHaze: { value: new THREE.Color(0x2a2b2e) },
    uDay: { value: 1 },
    uNight: { value: 0 },
    uGolden: { value: 0 },
    uCloud: { value: 0.3 },
    uTime: { value: 0 },
  };

  const skyMaterial = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    toneMapped: false,
  });

  const skyGeometry = new THREE.SphereGeometry(2400, 48, 24);
  const skyMesh = new THREE.Mesh(skyGeometry, skyMaterial);
  skyMesh.renderOrder = -1000;
  skyMesh.frustumCulled = false;
  skyMesh.name = 'SkyDome';
  scene.add(skyMesh);

  /* ------------------------------ lighting -------------------------------- */

  const sunLight = new THREE.DirectionalLight(0xfff0dd, 2.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(settings.shadowSize || 2048, settings.shadowSize || 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 520;
  sunLight.shadow.camera.left = -95;
  sunLight.shadow.camera.right = 95;
  sunLight.shadow.camera.top = 95;
  sunLight.shadow.camera.bottom = -95;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.32;
  sunLight.shadow.radius = 4.2;
  // Sun shadows should stay blue and readable, not black holes at noon.
  sunLight.shadow.intensity = 0.62;
  sunLight.shadow.camera.updateProjectionMatrix();
  sunLight.position.set(120, 220, 90);
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Warm ground bounce: at a beach the sand is the second-largest light source,
  // and without it every facade facing away from the sun turns to dark slate.
  const hemi = new THREE.HemisphereLight(0xbdd7e6, 0x6b5a3f, 0.62);
  scene.add(hemi);

  const ambient = new THREE.AmbientLight(0x33405a, 0.22);
  scene.add(ambient);

  /* ------------------------------- fog ------------------------------------ */

  scene.fog = new THREE.FogExp2(0xc4dae7, 0.0009);
  renderer.setClearColor(0xc4dae7, 1);

  /* --------------------------- environment IBL ---------------------------- */

  const envScene = new THREE.Scene();
  const envMaterial = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    toneMapped: false,
  });
  const envDome = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 12), envMaterial);
  envDome.frustumCulled = false;
  envScene.add(envDome);

  const envGround = new THREE.Mesh(
    new THREE.CircleGeometry(120, 24),
    new THREE.MeshBasicMaterial({ color: 0x1a1e24, fog: false }),
  );
  envGround.rotation.x = -Math.PI / 2;
  envGround.position.y = -4;
  envScene.add(envGround);

  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT = null;
  let envTimer = 99;
  let envHours = -999;

  /* ------------------------------ state ----------------------------------- */

  const state = {
    hours: 18.3,
    timeScale: 24 / 1440, // 24 in-game hours per 24 real minutes
    nightFactor: 0,
    // Lights and windows come on at dusk, before astronomical night.
    lampFactor: 0,
    rain: 0,
    envMap: null,
    sunDir: new THREE.Vector3(),
    moonDir: new THREE.Vector3(),
    sunColor: new THREE.Color(),
    horizonColor: new THREE.Color(),
    zenithColor: new THREE.Color(),
    sunLight,
  };

  const tmpHorizon = new THREE.Color();
  const tmpZenith = new THREE.Color();
  const tmpSun = new THREE.Color();
  const tmpGround = new THREE.Color();
  let lastNightApplied = -1;
  let nightTimer = 0;

  function updatePalette() {
    // Sunrise 6.6 h, solar noon 12.6 h, sunset 18.6 h.
    const theta = ((state.hours - 6.6) / 24) * Math.PI * 2;
    const elev = Math.sin(theta);
    const goldenW = clamp01(1 - Math.abs(elev - 0.04) / 0.42);
    // The true arc swings inland in the evening, but the signature shot of this
    // coast needs the low sun over the Pacific. Bias the azimuth east as the sun
    // drops, so golden hour lights the water, rims the palms and throws long
    // shadows inland. The high sun keeps its physical arc.
    const sunX = Math.cos(theta) * (1 - goldenW * 0.9) + 0.9 * goldenW;
    state.sunDir.set(sunX, elev, -0.28).normalize();
    state.moonDir.set(-sunX * 0.92, -elev, 0.34).normalize();

    const day = smoothstep(-0.08, 0.18, elev);
    const night = 1 - smoothstep(-0.26, -0.015, elev);
    const lamp = 1 - smoothstep(0.02, 0.3, elev);
    const golden = clamp01(1 - Math.abs(elev - 0.04) / 0.42) * (1 - night * 0.55);
    const rain = clamp01(state.rain);
    state.nightFactor = night;
    state.lampFactor = lamp;

    tmpHorizon.copy(PALETTE.nightHorizon).lerp(PALETTE.dayHorizon, day);
    // Peach horizon, with only a breath of rose; the rest of the dome is left
    // to the shader's azimuthal falloff so the glow stays on the sun's side.
    tmpHorizon.lerp(PALETTE.duskHorizon, golden * 0.9);
    tmpHorizon.lerp(PALETTE.duskPink, golden * golden * 0.18);
    tmpHorizon.lerp(PALETTE.cityGlow, night * 0.4);
    tmpHorizon.lerp(PALETTE.rain, rain * 0.5);
    tmpHorizon.lerp(PALETTE.haze, 0.04 + golden * 0.05);

    tmpZenith.copy(PALETTE.nightZenith).lerp(PALETTE.dayZenith, day);
    // Saturated marine blue overhead: what makes the peach horizon read as
    // sunlight rather than as a colour filter.
    tmpZenith.lerp(PALETTE.duskZenith, golden * 0.78);
    tmpZenith.lerp(PALETTE.rain, rain * 0.34);
    tmpZenith.lerp(PALETTE.haze, golden * 0.015);

    tmpSun.copy(PALETTE.sunLow).lerp(PALETTE.sunHigh, smoothstep(0.02, 0.46, elev));
    tmpGround.copy(PALETTE.groundNight).lerp(PALETTE.groundDay, day);

    state.sunColor.copy(tmpSun);
    state.horizonColor.copy(tmpHorizon);
    state.zenithColor.copy(tmpZenith);

    uniforms.uSunDir.value.copy(state.sunDir);
    uniforms.uMoonDir.value.copy(state.moonDir);
    uniforms.uZenith.value.copy(tmpZenith);
    uniforms.uHorizon.value.copy(tmpHorizon);
    uniforms.uSunColor.value.copy(tmpSun);
    uniforms.uGroundHaze.value.copy(tmpGround);
    uniforms.uDay.value = day;
    uniforms.uNight.value = night;
    uniforms.uGolden.value = golden;
    // Big cumulus with blue between them, rather than an even grey ceiling.
    // A few trade-wind cumulus give the blue some scale; the old 0.1 base was
    // effectively a clear sky, but heavy cover greys the whole dome out.
    uniforms.uCloud.value = 0.44 + rain * 0.6;

    // Directional light doubles as the moon after dusk.
    const useMoon = elev < -0.045;
    const dir = useMoon ? state.moonDir : state.sunDir;
    const target = sunLight.target.position;
    sunLight.position.set(
      target.x + dir.x * 230,
      Math.max(18, target.y + dir.y * 230),
      target.z + dir.z * 230,
    );
    sunLight.color.copy(useMoon ? PALETTE.moon : tmpSun);
    // A high tropical sun is the key light; the old 2.15 with a 1.2 hemisphere
    // fill flattened every surface into the same pale wash.
    sunLight.intensity = useMoon
      ? 0.5 + night * 0.35
      : 0.28 + day * 3.05 * (1 - rain * 0.5) + golden * 0.35;

    // Sky fill is blue from above; the ground bounce is warm sand and stucco,
    // which keeps shadows luminous instead of the old teal nightclub look.
    hemi.color.copy(tmpHorizon).lerp(tmpZenith, 0.34);
    hemi.groundColor.copy(tmpGround).lerp(PALETTE.sandBounce, 0.55 + day * 0.3);
    // Enough blue sky fill that noon shadows stay luminous instead of black.
    hemi.intensity = (0.38 + day * 0.62 + night * 0.22) * (1 - rain * 0.22);
    ambient.color.copy(PALETTE.ambient).lerp(tmpHorizon, 0.25);
    ambient.intensity = 0.18 + night * 0.3 + golden * 0.06;

    const fog = scene.fog;
    // Clean marine aerial perspective. No beige desaturation at noon: distant
    // buildings should sink into blue air, not into dust.
    fog.color.copy(tmpHorizon).lerp(tmpZenith, 0.55);
    fog.color.multiplyScalar(lerp(0.70, 0.94, day) * (1.0 + golden * 0.05));
    // Real marine air: distant blocks and the pier sink into blue haze.
    // The old 0.00032 daylight density left the horizon razor-crisp.
    fog.density = 0.00125 - day * 0.00047 + rain * 0.0016;
    renderer.setClearColor(fog.color, 1);

    if (envRT) scene.environmentIntensity = 0.12 + day * 0.46 + night * 0.1;
  }

  function generateEnvironment() {
    try {
      const rt = pmrem.fromScene(envScene, 0, 0.5, 400);
      if (envRT) envRT.dispose();
      envRT = rt;
      state.envMap = rt.texture;
      scene.environment = rt.texture;
      scene.environmentIntensity = 0.12 + uniforms.uDay.value * 0.46 + uniforms.uNight.value * 0.1;
    } catch (err) {
      console.warn('[sky] environment bake failed', err);
    }
  }

  function applyMaterialNight(night) {
    if (!M || !M.neonPink) return;
    try {
      setNightFactor(night);
    } catch {
      /* materials not ready yet */
    }
  }

  /* ------------------------------- update --------------------------------- */

  state.update = (dt, camera, elapsed) => {
    state.hours = (state.hours + dt * state.timeScale) % 24;
    // The shadow camera is only ±95 m: it has to travel with the player or the
    // beach and every outer district get no contact shadows at all.
    if (camera) {
      sunLight.target.position.set(camera.position.x, 0, camera.position.z);
      sunLight.target.updateMatrixWorld();
    }
    updatePalette();
    uniforms.uTime.value = elapsed || (uniforms.uTime.value + dt);

    if (camera) skyMesh.position.copy(camera.position);

    envTimer += dt;
    const hourDrift = Math.abs(state.hours - envHours);
    // PMREM is a multi-ms frame spike on integrated GPUs; the sky barely
    // changes between bakes, so refresh every 90 s or half an in-game hour.
    if (envTimer > 90 || hourDrift > 0.6) {
      envTimer = 0;
      envHours = state.hours;
      generateEnvironment();
    }

    nightTimer += dt;
    if (nightTimer > 0.6 && Math.abs(state.lampFactor - lastNightApplied) > 0.045) {
      nightTimer = 0;
      lastNightApplied = state.lampFactor;
      applyMaterialNight(state.lampFactor);
    }
  };

  state.setTimeOfDay = (h) => {
    state.hours = ((h % 24) + 24) % 24;
    envTimer = 99;
    updatePalette();
    lastNightApplied = state.lampFactor;
    applyMaterialNight(state.lampFactor);
  };

  state.getTimeOfDay = () => state.hours;

  state.setQuality = (q) => {
    settings = normSettings(q);
    const size = settings.shadowSize || 2048;
    sunLight.castShadow = settings.shadows !== false;
    if (sunLight.shadow.map && sunLight.shadow.mapSize.x !== size) {
      sunLight.shadow.map.dispose();
      sunLight.shadow.map = null;
    }
    sunLight.shadow.mapSize.set(size, size);
    sunLight.shadow.radius = size >= 2048 ? 4.2 : 3.0;
    const ext = Math.min(120, settings.shadowDistance || 100);
    sunLight.shadow.camera.left = -ext;
    sunLight.shadow.camera.right = ext;
    sunLight.shadow.camera.top = ext;
    sunLight.shadow.camera.bottom = -ext;
    sunLight.shadow.camera.updateProjectionMatrix();
  };

  state.dispose = () => {
    scene.remove(skyMesh, sunLight, sunLight.target, hemi, ambient);
    skyGeometry.dispose();
    skyMaterial.dispose();
    envDome.geometry.dispose();
    envMaterial.dispose();
    envGround.geometry.dispose();
    envGround.material.dispose();
    if (envRT) envRT.dispose();
    pmrem.dispose();
    scene.environment = null;
  };

  // Push a valid palette before the first frame (menu render).
  updatePalette();
  state.setQuality(settings);
  state.update(0, null, 0);

  return state;
}
