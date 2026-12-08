import * as THREE from 'three';

/**
 * One-shot raymarched sky.
 *
 * A full 3D cloud field is marched once into an equirectangular render target,
 * then shown on a back-side sphere. The cost is paid at startup only, so the
 * Arena keeps a normal frame budget while the sky has real volumetric density,
 * sun scattering and a ground-plane shadow instead of billboard sprites.
 */
export function createVolumetricSky(renderer: THREE.WebGLRenderer, sunDirection: THREE.Vector3): THREE.Mesh {
  // 1024x512 is the largest bake that starts in a few seconds on a software
  // rasteriser; the capture path still renders it at native canvas resolution.
  const width = 1024;
  const height = 512;
  const target = new THREE.WebGLRenderTarget(width, height, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: THREE.UnsignedByteType,
    depthBuffer: false,
    stencilBuffer: false,
  });
  target.texture.colorSpace = THREE.SRGBColorSpace;
  target.texture.wrapS = THREE.RepeatWrapping;
  target.texture.wrapT = THREE.ClampToEdgeWrapping;
  target.texture.generateMipmaps = false;

  const quadScene = new THREE.Scene();
  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { uSun: { value: sunDirection.clone().normalize() } },
      vertexShader: /* glsl */ `
        varying vec2 vSkyUv;
        void main() {
          vSkyUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec2 vSkyUv;
        uniform vec3 uSun;

        #define PI 3.14159265359

        float hash13(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }

        float noise3(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float n000 = hash13(i + vec3(0.0, 0.0, 0.0));
          float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
          float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
          float n110 = hash13(i + vec3(1.0, 1.0, 0.0));
          float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
          float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
          float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
          float n111 = hash13(i + vec3(1.0, 1.0, 1.0));
          return mix(
            mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
            mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
            f.z
          );
        }

        float fbm3(vec3 p) {
          float sum = 0.0;
          float amp = 0.5;
          for (int i = 0; i < 3; i++) {
            sum += amp * noise3(p);
            p = p * 2.03 + vec3(17.1, 9.2, 4.7);
            amp *= 0.5;
          }
          return sum;
        }

        float cloudLobe(vec3 p, vec3 c, vec3 r) {
          vec3 q = (p - c) / r;
          return smoothstep(1.0, 0.84, length(q));
        }

        // Cloud density: a dense sea below the floating Arena plus sparse
        // cumulus towers above it. The towers are a stack of overlapping lobes
        // so the silhouette has real cauliflower shelves, not one soft ball.
        float cloudDensity(vec3 p) {
          float h = p.y;
          float sea = smoothstep(-78.0, -56.0, h) * (1.0 - smoothstep(-31.0, -12.0, h));
          float tower = smoothstep(-8.0, 14.0, h) * (1.0 - smoothstep(88.0, 150.0, h));

          float column = fbm3(vec3(p.xz * 0.0038, 2.1));
          float towerMask = smoothstep(0.56, 0.74, column);

          // The hero cumulus is real instanced geometry now (cloudVolume.ts);
          // this bake only supplies sky and the far cloud-sea haze.
          float hero = 0.0;

          vec3 q = vec3(p.x * 0.016, p.y * 0.023, p.z * 0.016);
          q.xz += (vec2(
            fbm3(vec3(p.xz * 0.006, 8.0)),
            fbm3(vec3(p.zx * 0.006, 11.0))
          ) - 0.5) * 0.9;
          float baseNoise = fbm3(q);
          float detail = fbm3(q * 4.6 + vec3(4.1, 7.3, 9.7));
          float billow = smoothstep(0.43, 0.50, baseNoise + detail * 0.20 - 0.09);
          // Hard, repeated shelf bands carve the cauliflower edges instead of
          // leaving one soft plume after the volume march.
          float shelves = fbm3(vec3(p.x * 0.055, p.y * 0.095, p.z * 0.055) + vec3(2.0, 7.0, 1.0));
          float shelfBand = smoothstep(0.34, 0.52, shelves);

          float seaCol = smoothstep(0.34, 0.58, fbm3(vec3(p.xz * 0.006, 5.0)));
          float d = sea * (0.34 + 0.95 * seaCol) * (0.5 + 0.6 * billow);
          d += tower * towerMask * (0.04 + 0.12 * billow);
          float cauliflower = smoothstep(0.32, 0.56, fbm3(p * vec3(0.082, 0.10, 0.082) + vec3(5.3, 2.1, 8.7)));
          d += hero * (0.92 + 0.72 * billow) * (0.38 + 1.45 * cauliflower) * (0.46 + 0.9 * shelfBand);

          // Low, separate cloud towers around the Arena give the top-down
          // background actual billows instead of a uniform violet wash.
          float seaLobes =
            cloudLobe(p, vec3(-135.0, -44.0, -120.0), vec3(80.0, 26.0, 70.0)) +
            cloudLobe(p, vec3(120.0, -45.0, -145.0), vec3(90.0, 28.0, 75.0)) +
            cloudLobe(p, vec3(-170.0, -46.0, 40.0), vec3(95.0, 30.0, 80.0)) +
            cloudLobe(p, vec3(170.0, -46.0, 55.0), vec3(100.0, 30.0, 85.0)) +
            cloudLobe(p, vec3(-40.0, -47.0, -230.0), vec3(110.0, 26.0, 70.0)) +
            cloudLobe(p, vec3(60.0, -47.0, 220.0), vec3(120.0, 28.0, 80.0));
          d += seaLobes * (0.30 + 0.35 * billow);
          // Remove the low-density halo so the volume resolves to crisp
          // cumulus shelves at capture resolution instead of a soft plume.
          d = max(d - 0.028, 0.0) * 1.45;
          return d;
        }

        vec3 skyGradient(vec3 rd) {
          // Deep cobalt zenith, cyan-white horizon. The lower hemisphere is
          // haze and cloud sea, not empty blue.
          vec3 zenith = vec3(0.015, 0.10, 0.42);
          vec3 mid = vec3(0.06, 0.32, 0.68);
          vec3 horizon = vec3(0.50, 0.72, 0.94);
          float up = clamp(rd.y, 0.0, 1.0);
          vec3 col = mix(horizon, mid, smoothstep(0.0, 0.14, up));
          col = mix(col, zenith, smoothstep(0.18, 0.8, up));
          col = mix(vec3(0.70, 0.81, 0.91), col, smoothstep(-0.22, 0.015, rd.y));

          float sun = max(dot(rd, normalize(uSun)), 0.0);
          col += vec3(0.55, 0.38, 0.16) * pow(sun, 9.0) * 0.30;
          col += vec3(0.90, 0.82, 0.68) * pow(sun, 220.0) * 0.35;
          return col;
        }

        void main() {
          float phi = (vSkyUv.x - 0.5) * 2.0 * PI;
          float theta = (vSkyUv.y - 0.5) * PI;
          vec3 rd = normalize(vec3(
            cos(theta) * sin(phi),
            sin(theta),
            cos(theta) * cos(phi)
          ));

          vec3 ro = vec3(0.0, 26.0, 0.0);
          float t = 4.0;
          float transmittance = 1.0;
          vec3 scatter = vec3(0.0);
          vec3 sunDir = normalize(uSun);

          for (int i = 0; i < 28; i++) {
            vec3 p = ro + rd * t;
            float density = cloudDensity(p);

            if (density > 0.002) {
              // Cheap light march through the cloud toward the sun. This is
              // what gives the towers a bright crown and a blue-grey belly.
              float shadow = 0.0;
              float ls = 6.0;
              for (int j = 0; j < 2; j++) {
                shadow += cloudDensity(p + sunDir * ls) * ls;
                ls *= 3.6;
              }
              float sunT = exp(-shadow * 0.014);

              // Soft ground shadow on the cloud sea directly below the Arena.
              float under = smoothstep(34.0, 2.0, length(p.xz)) *
                            smoothstep(-8.0, -34.0, p.y);
              sunT *= 1.0 - under * 0.42;

              vec3 base = mix(vec3(0.22, 0.29, 0.46), vec3(1.0, 0.99, 0.97), smoothstep(0.10, 0.38, sunT));
              base += vec3(0.92, 0.66, 0.34) * pow(sunT, 5.0) * 0.16;

              float step = max(6.0, t * 0.065);
              float a = 1.0 - exp(-density * step * 0.11);
              scatter += transmittance * a * base;
              transmittance *= (1.0 - a);
            }

            t += max(6.0, t * 0.065);
            if (t > 3000.0 || transmittance < 0.02) break;
          }

          vec3 col = scatter + transmittance * skyGradient(rd);
          // The underside of the cloud deck is a deeper violet-grey. This is
          // what the top-down reference shows around the floating box, and it
          // separates the white map from the sea instead of a pale wash.
          col = mix(vec3(0.52, 0.53, 0.68), col, smoothstep(-0.82, -0.05, rd.y));
          // A thin atmospheric veil at the horizon ties the sea and sky
          // together and hides the finite edge of the volume.
          col = mix(col, vec3(0.71, 0.82, 0.92), smoothstep(0.06, -0.14, rd.y) * 0.24);
          // Match the reference's lavender-grey exposure; the sky is not tone-mapped.
          col *= vec3(0.78, 0.77, 0.88);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
  quadScene.add(quad);
  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);

  // Render the sky once. Preserve renderer state so the first real frame is
  // unaffected.
  const prevTarget = renderer.getRenderTarget();
  const prevColor = new THREE.Color();
  renderer.getClearColor(prevColor);
  const prevAlpha = renderer.getClearAlpha();
  renderer.setClearColor(0x000000, 1);
  renderer.setRenderTarget(target);
  renderer.render(quadScene, quadCamera);
  renderer.setRenderTarget(prevTarget);
  renderer.setClearColor(prevColor, prevAlpha);

  quad.geometry.dispose();
  (quad.material as THREE.ShaderMaterial).dispose();

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(600, 48, 28),
    new THREE.MeshBasicMaterial({
      map: target.texture,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    }),
  );
  sky.name = 'Volumetric Sky';
  // Turn the baked sky so the hero cumulus sits centre-right behind the
  // Arena from the reference side angle, not off the right edge.
  sky.rotation.y = 4.71;
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  return sky;
}

/**
 * Structured lower-hemisphere cloud sea.
 *
 * The equirectangular sky bakes its upper hemisphere and horizon well, but the
 * top-down camera looks through the sphere's pole where every longitude maps
 * to one texel. This large shaded cloud deck fills that lower hemisphere with
 * an independent FBM field, so the overhead view has billows and blue troughs
 * without touching the side-view composition.
 */
export function createCloudSea(renderer: THREE.WebGLRenderer, sunDirection: THREE.Vector3): THREE.Mesh {
  const SIZE = 2048;
  const target = new THREE.WebGLRenderTarget(SIZE, SIZE, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: THREE.UnsignedByteType,
    depthBuffer: false,
    stencilBuffer: false,
  });
  target.texture.colorSpace = THREE.SRGBColorSpace;
  target.texture.wrapS = THREE.ClampToEdgeWrapping;
  target.texture.wrapT = THREE.ClampToEdgeWrapping;
  target.texture.generateMipmaps = false;

  const bakeScene = new THREE.Scene();
  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { uSun: { value: sunDirection.clone().normalize() } },
      vertexShader: /* glsl */ `
        varying vec2 vCloudUv;
        void main() {
          vCloudUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec2 vCloudUv;
        uniform vec3 uSun;

        float hash12(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }

        float noise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
            mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        float fbm2(vec2 p) {
          float sum = 0.0;
          float amp = 0.5;
          for (int i = 0; i < 5; i++) {
            sum += amp * noise2(p);
            p = p * 2.03 + vec2(17.1, 9.2);
            amp *= 0.5;
          }
          return sum;
        }

        void main() {
          vec2 world = (vCloudUv - 0.5) * 900.0;
          vec2 p = world * 0.022;
          float broad = fbm2(p * 0.30 + vec2(3.1, 1.4));
          float banks = fbm2(p * 0.8 + vec2(1.7, 4.1));
          float detail = fbm2(p * 2.0 + vec2(8.4, 2.6));
          float mask = smoothstep(0.46, 0.58, broad * 0.50 + banks * 0.38 + detail * 0.12);
          // Authored cumulus banks around the Arena so the overhead view has
          // actual cloud masses at the frame edges, not a uniform deck.
          float lobed = 0.0;
          lobed = max(lobed, smoothstep(1.0, 0.64, length((world - vec2(-46.0, -58.0)) / 48.0)));
          lobed = max(lobed, smoothstep(1.0, 0.68, length((world - vec2(50.0, -52.0)) / 54.0)));
          lobed = max(lobed, smoothstep(1.0, 0.66, length((world - vec2(-58.0, 42.0)) / 52.0)));
          lobed = max(lobed, smoothstep(1.0, 0.68, length((world - vec2(56.0, 58.0)) / 50.0)));
          lobed = max(lobed, smoothstep(1.0, 0.7, length((world - vec2(-8.0, -92.0)) / 58.0)));
          lobed = max(lobed, smoothstep(1.0, 0.7, length((world - vec2(22.0, 88.0)) / 62.0)));
          mask = max(mask, lobed * 1.0);

          float dx = fbm2((p + vec2(0.035, 0.0)) * 1.2) - banks;
          float dz = fbm2((p + vec2(0.0, 0.035)) * 1.2) - banks;
          vec3 n = normalize(vec3(-dx * 8.0, 1.0, -dz * 8.0));
          vec3 sun = normalize(vec3(uSun.x, 0.62, uSun.z));
          float lit = 0.48 + 0.52 * max(dot(n, sun), 0.0);

          vec3 trough = vec3(0.035, 0.055, 0.12);
          vec3 cloud = mix(vec3(0.24, 0.31, 0.48), vec3(0.92, 0.93, 0.96), smoothstep(0.62, 0.98, lit));
          cloud += vec3(0.14, 0.08, 0.03) * pow(lit, 4.0);
          vec3 col = mix(trough, cloud, smoothstep(0.26, 0.44, mask));
          float haze = smoothstep(120.0, 800.0, length(world));
          col = mix(col, vec3(0.68, 0.73, 0.85), haze * 0.4);
          col *= vec3(0.54, 0.59, 0.76);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
  bakeScene.add(quad);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
  const prevTarget = renderer.getRenderTarget();
  const prevColor = new THREE.Color();
  renderer.getClearColor(prevColor);
  const prevAlpha = renderer.getClearAlpha();
  renderer.setClearColor(0x000000, 1);
  renderer.setRenderTarget(target);
  renderer.render(bakeScene, cam);
  renderer.setRenderTarget(prevTarget);
  renderer.setClearColor(prevColor, prevAlpha);
  quad.geometry.dispose();
  (quad.material as THREE.ShaderMaterial).dispose();

  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(1200, 1200),
    new THREE.MeshBasicMaterial({
      map: target.texture,
      depthWrite: true,
      fog: false,
      toneMapped: false,
    }),
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -44;
  sea.name = 'Cloud Sea';
  sea.frustumCulled = false;
  sea.renderOrder = -9;
  return sea;
}
