/**
 * Cinematic post-processing chain.
 *
 * RenderPass -> UnrealBloom -> Grade (ACES tone map, split tone, chromatic
 * aberration, radial speed smear, vignette, film grain, damage pulse, sRGB) ->
 * optional FXAA.
 *
 * Tone mapping is deliberately NOT applied when the scene renders into the
 * composer's half-float target (Three only tone maps to screen), so the grade
 * pass owns the final ACES curve. That keeps bloom working on true HDR values.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';
import { clamp01 } from './mathx.js';

const GRADE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Contact ambient occlusion reconstructed from the scene depth buffer.
 *
 * The depth texture is attached to the composer's render targets, so this costs
 * one full-screen pass and zero extra scene draws (unlike the stock GTAOPass,
 * which re-renders the whole city as normals). It darkens the creases the eye
 * expects: building bases, kerbs, parasol poles, people against sand.
 */
const AO_FRAG = /* glsl */ `
  precision highp float;

  uniform sampler2D tDiffuse;
  uniform sampler2D tDepth;
  uniform mat4 uInvProj;
  uniform mat4 uProj;
  uniform vec2 uResolution;
  uniform float uRadius;
  uniform float uIntensity;
  uniform float uEnabled;

  varying vec2 vUv;

  vec3 viewPos(vec2 uv, float d) {
    vec4 clip = vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
    vec4 v = uInvProj * clip;
    return v.xyz / v.w;
  }

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec4 base = texture2D(tDiffuse, vUv);
    float d = texture2D(tDepth, vUv).x;
    float ao = 1.0;

    if (uEnabled > 0.5 && d < 0.99998) {
      vec3 p = viewPos(vUv, d);
      float depthDist = -p.z;
      // Most of the frame is far city or sky. Skip the 12 taps there: the AO
      // fades out past 80 m anyway, so this is free performance.
      // Micro-normal from the reconstructed surface. Flat surfaces give zero
      // occlusion; creases and silhouettes are where the taps disagree.
      vec3 n = normalize(cross(dFdx(p), dFdy(p)));
      if (dot(n, normalize(-p)) < 0.0) n = -n;

      float pxPerUnit = uProj[1][1] * 0.5 * uResolution.y / max(depthDist, 0.08);
      float rot = hash12(gl_FragCoord.xy + 0.37) * 6.2831853;
      float occ = 0.0;

      if (depthDist < 82.0) for (int i = 0; i < 12; i++) {
        float fi = float(i);
        float a = rot + fi * 2.3999632;
        float rr = uRadius * (0.22 + 0.78 * sqrt((fi + 0.5) / 12.0));
        vec2 suv = vUv + vec2(cos(a), sin(a)) * (rr * pxPerUnit) / uResolution;
        float sd = texture2D(tDepth, suv).x;
        if (sd >= 0.99998) continue;
        vec3 s = viewPos(suv, sd);
        vec3 dv = s - p;
        float len = length(dv);
        if (len < 0.012) continue;
        float ndl = dot(n, dv / len);
        float fall = 1.0 - smoothstep(uRadius * 0.35, uRadius, len);
        occ += max(0.0, ndl - 0.12) * fall;
      }

      ao = clamp(1.0 - (occ / 12.0) * uIntensity, 0.0, 1.0);
      // Distant AO is noise at this resolution; fade it out before it shimmers.
      ao = mix(1.0, ao, 1.0 - smoothstep(80.0, 170.0, depthDist));
    }

    gl_FragColor = vec4(base.rgb * ao, base.a);
  }
`;

const GRADE_FRAG = /* glsl */ `
  precision highp float;

  uniform sampler2D tDiffuse;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uExposure;
  uniform float uNight;
  uniform float uWetness;
  uniform float uDamage;
  uniform float uSpeed;
  uniform float uGrain;
  uniform float uSaturation;
  uniform float uSharpen;
  uniform vec2 uSunUv;
  uniform float uSunVis;

  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec3 acesFilmic(vec3 x) {
    // Narkowicz ACES fit: keeps sunlit stucco on the shoulder of the curve.
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  vec3 srgbEncode(vec3 c) {
    return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
  }

  void main() {
    vec2 uv = vUv;
    vec2 dir = uv - 0.5;
    float r2 = dot(dir, dir);

    // Chromatic aberration grows with speed and damage.
    float ca = (0.0003 + uSpeed * 0.0032 + uDamage * 0.0022) * (0.25 + r2);
    vec3 col;
    col.r = texture2D(tDiffuse, uv + dir * ca).r;
    col.g = texture2D(tDiffuse, uv).g;
    col.b = texture2D(tDiffuse, uv - dir * ca).b;

    // Radial speed smear: three extra taps, only while moving fast.
    if (uSpeed > 0.02) {
      vec3 smear = col;
      float k = uSpeed * 0.045;
      smear += texture2D(tDiffuse, uv - dir * k).rgb;
      smear += texture2D(tDiffuse, uv - dir * k * 2.0).rgb;
      col = mix(col, smear * 0.3333, clamp(uSpeed * 0.7, 0.0, 0.6));
    }

    // Rain sheen: slight cool lift and contrast.
    col *= mix(1.0, 1.04, uWetness);
    col += vec3(0.005, 0.006, 0.008) * uWetness;

    // Veiling glare when the camera looks into the sun: a broad warm haze that
    // lifts the shadows locally, like shooting toward the light on humid film.
    if (uSunVis > 0.001) {
      float sd = length(uv - uSunUv);
      float glare = exp(-sd * sd * 26.0) * 0.1 + exp(-sd * 5.0) * 0.015;
      col += vec3(1.0, 0.84, 0.62) * glare * uSunVis;
    }

    // Unsharp mask in linear HDR, before the tone curve, so it adds detail
    // rather than haloed clipped highlights.
    vec2 px = 1.0 / max(uResolution, vec2(1.0));
    vec3 soft = texture2D(tDiffuse, uv + vec2(px.x, 0.0)).rgb
              + texture2D(tDiffuse, uv - vec2(px.x, 0.0)).rgb
              + texture2D(tDiffuse, uv + vec2(0.0, px.y)).rgb
              + texture2D(tDiffuse, uv - vec2(0.0, px.y)).rgb;
    soft *= 0.25;
    col += (col - soft) * uSharpen;

    col *= uExposure;
    col = acesFilmic(col);

    float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));

    // Photographic split tone: a breath of cool in the shadows, warm cream in
    // the highlights. No teal-and-orange blockbuster filter.
    col += vec3(-0.012, 0.002, 0.016) * (1.0 - smoothstep(0.0, 0.55, luma));
    col += vec3(0.024, 0.012, -0.014) * smoothstep(0.45, 1.0, luma);
    col = mix(vec3(luma), col, uSaturation * 1.02);

    // Gentle S-curve for contrast, then a filmic toe that keeps black without
    // crushing the shadow detail out of a sunlit street.
    col = clamp(col, 0.0, 1.0);
    col = col * col * (3.0 - 2.0 * col) * 0.22 + col * 0.78;
    col = max(col - 0.004, 0.0) / 0.996;



    // Night cooling, gently: moonlight blue, not cyan.
    col *= mix(vec3(1.0), vec3(0.94, 0.98, 1.04), uNight * 0.45);

    // Damage pulse: red edge wash.
    float edge = smoothstep(0.1, 0.62, r2 * 2.4);
    float pulse = 0.75 + 0.25 * sin(uTime * 6.0);
    col = mix(col, vec3(0.55, 0.02, 0.05), edge * uDamage * pulse * 0.55);

    // Vignette.
    float vig = 1.0 - smoothstep(0.3, 1.0, length(dir) * 1.38);
    col *= mix(0.7, 1.0, vig);

    // Film grain (luma weighted, very subtle).
    float grain = hash12(uv * uResolution + fract(uTime) * 371.0) - 0.5;
    col += grain * uGrain * (0.35 + 0.65 * (1.0 - luma));

    // Filmic black lift, then encode.
    col = max(col, vec3(0.0));
    col = col * 0.985 + 0.0045;
    col = srgbEncode(clamp(col, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
  }
`;

function normalize(q) {
  if (q && typeof q === 'object') return q;
  const low = q === 'low';
  return {
    bloom: !low,
    pixelRatio: low ? 1 : 1.5,
    label: low ? 'Performance' : 'High',
  };
}

export function createPostFX(renderer, scene, camera, { quality = 'high', bloom = true } = {}) {
  let settings = normalize(quality);
  if (typeof bloom === 'boolean' && bloom === false) settings = { ...settings, bloom: false };

  const size = renderer.getSize(new THREE.Vector2());
  const sized = new THREE.Vector2(size.x || 1280, size.y || 720);
  const dpr = renderer.getPixelRatio();

  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(dpr);
  composer.setSize(size.x || 1280, size.y || 720);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  /* ------------------------- contact ambient occlusion ---------------------- */

  const depthTextures = [];
  function makeDepth(w, h) {
    const d = new THREE.DepthTexture(Math.max(1, w), Math.max(1, h));
    d.type = THREE.UnsignedIntType;
    d.minFilter = THREE.NearestFilter;
    d.magFilter = THREE.NearestFilter;
    return d;
  }

  function ensureDepth() {
    const w = composer.renderTarget1.width;
    const h = composer.renderTarget1.height;
    for (const rt of [composer.renderTarget1, composer.renderTarget2]) {
      const d = rt.depthTexture;
      if (!d || d.image.width !== w || d.image.height !== h) {
        if (d) {
          const i = depthTextures.indexOf(d);
          if (i >= 0) depthTextures.splice(i, 1);
          d.dispose();
        }
        rt.depthTexture = makeDepth(w, h);
        depthTextures.push(rt.depthTexture);
      }
      rt.depthBuffer = true;
    }
  }

  const aoUniforms = {
    tDiffuse: { value: null },
    tDepth: { value: null },
    uInvProj: { value: new THREE.Matrix4() },
    uProj: { value: new THREE.Matrix4() },
    uResolution: { value: new THREE.Vector2(size.x * dpr, size.y * dpr) },
    uRadius: { value: 1.15 },
    uIntensity: { value: 0.8 },
    uEnabled: { value: 1 },
  };

  const aoPass = new ShaderPass(
    new THREE.ShaderMaterial({
      uniforms: aoUniforms,
      vertexShader: GRADE_VERT,
      fragmentShader: AO_FRAG,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  const bsRender = aoPass.render.bind(aoPass);
  aoPass.render = (rnd, writeBuffer, readBuffer, delta, mask) => {
    aoUniforms.tDepth.value = readBuffer.depthTexture || null;
    aoUniforms.uInvProj.value.copy(camera.projectionMatrixInverse);
    aoUniforms.uProj.value.copy(camera.projectionMatrix);
    bsRender(rnd, writeBuffer, readBuffer, delta, mask);
  };
  composer.addPass(aoPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(size.x || 1280, size.y || 720),
    0.26,
    0.42,
    1.45,
  );
  bloomPass.enabled = settings.bloom !== false;
  composer.addPass(bloomPass);

  const gradeUniforms = {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(size.x * dpr, size.y * dpr) },
    uTime: { value: 0 },
    uExposure: { value: 1.0 },
    uNight: { value: 0 },
    uWetness: { value: 0 },
    uDamage: { value: 0 },
    uSpeed: { value: 0 },
    uGrain: { value: 0.0042 },
    uSaturation: { value: 1.07 },
    uSharpen: { value: 0.18 },
    uSunUv: { value: new THREE.Vector2(0.5, 0.5) },
    uSunVis: { value: 0 },
  };

  const gradePass = new ShaderPass(
    new THREE.ShaderMaterial({
      uniforms: gradeUniforms,
      vertexShader: GRADE_VERT,
      fragmentShader: GRADE_FRAG,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  composer.addPass(gradePass);

  const fxaaPass = new ShaderPass(FXAAShader);
  fxaaPass.enabled = false;
  composer.addPass(fxaaPass);

  let qualityName = typeof quality === 'string' ? quality : 'high';
  let menuMode = false;
  // FXAA smooths the hard silhouettes of procedural geometry; it is cheap and
  // the difference between "clean game" and "low-poly stair-steps".
  fxaaPass.enabled = qualityName !== 'low';
  aoPass.enabled = qualityName !== 'low';
  aoUniforms.uIntensity.value =
    qualityName === 'ultra' ? 1.05 : qualityName === 'high' ? 0.92 : 0.78;

  const post = {
    composer,
    bloomPass,
    aoPass,
    gradePass,
    fxaaPass,

    render(dt, elapsed) {
      gradeUniforms.uTime.value = elapsed || (gradeUniforms.uTime.value + dt);
      // Single source of truth for exposure: the renderer's tone mapping exposure.
      gradeUniforms.uExposure.value = renderer.toneMappingExposure || 1.0;
      composer.render(dt);
    },

    setSize(w, h) {
      const pr = renderer.getPixelRatio();
      composer.setPixelRatio(pr);
      composer.setSize(w, h);
      ensureDepth();
      gradeUniforms.uResolution.value.set(w * pr, h * pr);
      aoUniforms.uResolution.value.set(w * pr, h * pr);
      const inv = 1 / Math.max(1, pr);
      fxaaPass.material.uniforms.resolution.value.set(inv / Math.max(1, w), inv / Math.max(1, h));
    },

    setQuality(q) {
      settings = normalize(q);
      // Accept a preset name (engine path) or a settings object (bench/QA) and
      // derive the name from its shadow/pixel budget when needed.
      const name =
        typeof q === 'string'
          ? q
          : q?.qualityName ||
            (q?.shadowSize >= 4096
              ? 'ultra'
              : q?.pixelRatio >= 1.2
                ? 'high'
                : q?.shadowSize >= 1024
                  ? 'medium'
                  : 'low');
      qualityName = name;
      bloomPass.enabled = !menuMode && settings.bloom !== false;
      fxaaPass.enabled = name !== 'low';
      bloomPass.strength = name === 'low' ? 0.18 : name === 'ultra' ? 0.32 : 0.26;
      bloomPass.threshold = name === 'low' ? 1.6 : 1.45;
      aoPass.enabled = name !== 'low';
      aoUniforms.uIntensity.value = name === 'ultra' ? 1.05 : name === 'high' ? 0.92 : 0.78;
      gradeUniforms.uSharpen.value = name === 'low' ? 0.1 : 0.18;
      // Pixel ratio is set by the engine *before* this call; resync the composer.
      const pr = renderer.getPixelRatio();
      renderer.getSize(sized);
      composer.setPixelRatio(pr);
      composer.setSize(sized.x, sized.y);
      ensureDepth();
      gradeUniforms.uResolution.value.set(sized.x * pr, sized.y * pr);
      aoUniforms.uResolution.value.set(sized.x * pr, sized.y * pr);
      const inv = 1 / Math.max(1, pr);
      fxaaPass.material.uniforms.resolution.value.set(
        inv / Math.max(1, sized.x),
        inv / Math.max(1, sized.y),
      );
    },

    /** Menu uses the clean cinematic render; quality changes must not undo it. */
    setMenuMode(on) {
      menuMode = !!on;
      bloomPass.enabled = !menuMode && settings.bloom !== false;
    },

    setWetness(v) {
      gradeUniforms.uWetness.value = clamp01(v);
    },

    setDamage(v) {
      gradeUniforms.uDamage.value = clamp01(v);
    },

    setSpeed(v) {
      gradeUniforms.uSpeed.value = clamp01(v);
    },

    setNight(v) {
      gradeUniforms.uNight.value = clamp01(v);
    },

    /**
     * Screen-space sun position (0..1) and visibility (0..1) for veiling glare.
     * Callers can leave both at their defaults for no glare at all.
     */
    setSun(uv, visibility) {
      if (uv) gradeUniforms.uSunUv.value.set(uv.x, uv.y);
      gradeUniforms.uSunVis.value = clamp01(visibility ?? 0);
    },

    dispose() {
      composer.dispose?.();
      bloomPass.dispose?.();
      gradePass.material.dispose();
      fxaaPass.material.dispose();
      aoPass.material.dispose?.();
      for (const t of depthTextures) t.dispose?.();
      depthTextures.length = 0;
    },
  };

  post.setSize(size.x || window.innerWidth || 1280, size.y || window.innerHeight || 720);
  ensureDepth();
  return post;
}
