/**
 * Runtime performance instrumentation (development / QA).
 *
 * `attachProfiler(engine)` never changes rendering. It exposes cheap scene
 * introspection so the draw-call budget can be measured on real hardware:
 *
 *   const perf = attachProfiler(engine);
 *   perf.snapshot();        // JSON-serialisable counters + top contributors
 *   await perf.measure(90); // avg fps / p95 frame time / draw calls
 *   perf.toggle();          // F3 overlay
 *
 * The module has no top-level DOM or engine access, so it is safe to import
 * anywhere and tree-shakes to nothing when unused.
 */

const OVERLAY_ID = '__mirage_perf_overlay';

const round = (n) => Math.round(Number(n) || 0);

function trianglesOf(object) {
  const geo = object.geometry;
  if (!geo) return 0;
  const index = geo.index;
  const position = geo.attributes && geo.attributes.position;
  let tris = index ? index.count / 3 : position ? position.count / 3 : 0;
  if (object.isInstancedMesh) tris *= object.count || 1;
  return tris;
}

function nameOf(object) {
  if (object.name) return object.name;
  if (object.isInstancedMesh) return 'instanced';
  if (object.isSkinnedMesh) return 'skinned';
  if (object.isMesh) return 'mesh';
  if (object.isLight) return `light:${object.type}`;
  return '';
}

/**
 * Walk the scene once and bucket meshes by their nearest named ancestor, which
 * turns thousands of anonymous child meshes into a readable attribution table.
 */
function walkScene(scene) {
  const byGroup = new Map();
  const topByTriangles = [];
  let objects = 0;
  let visibleMeshes = 0;
  let instanced = 0;
  let skinned = 0;

  const visit = (object, groupName, path) => {
    objects++;
    let group = groupName;
    let chain = path;
    if (object !== scene && object.name) {
      group = object.name;
      chain = path ? `${path}/${object.name}` : object.name;
    }

    if (object.isMesh) {
      if (object.visible) visibleMeshes++;
      if (object.isInstancedMesh) instanced++;
      if (object.isSkinnedMesh) skinned++;
      const tris = trianglesOf(object);
      let bucket = byGroup.get(group);
      if (!bucket) {
        bucket = { name: group, meshes: 0, visible: 0, triangles: 0, instanced: 0, path: chain || group };
        byGroup.set(group, bucket);
      }
      bucket.meshes++;
      if (object.visible) bucket.visible++;
      bucket.triangles += tris;
      if (object.isInstancedMesh) bucket.instanced++;
      if (tris > 0) {
        topByTriangles.push({ name: nameOf(object), path: chain || group, triangles: tris, instances: object.isInstancedMesh ? object.count : 1 });
      }
    }

    const children = object.children;
    for (let i = 0; i < children.length; i++) visit(children[i], group, chain);
  };

  visit(scene, scene.name || 'Scene', '');

  topByTriangles.sort((a, b) => b.triangles - a.triangles);
  return {
    objects,
    visibleMeshes,
    instanced,
    skinned,
    byGroup: [...byGroup.values()].sort((a, b) => b.triangles - a.triangles || b.meshes - a.meshes),
    topByTriangles: topByTriangles.slice(0, 15),
  };
}

function noopProfiler() {
  const empty = { fps: 0, frameMs: 0, drawCalls: 0, triangles: 0, programs: 0, textures: 0, geometries: 0, objects: 0, visibleMeshes: 0, instanced: 0, skinned: 0, byGroup: [], topByTriangles: [] };
  return {
    snapshot: () => ({ ...empty, byGroup: [], topByTriangles: [] }),
    measure: () => Promise.resolve({ avgFps: 0, p95FrameMs: 0, avgDrawCalls: 0, maxDrawCalls: 0, avgTriangles: 0 }),
    toggle: () => {},
    dispose: () => {},
  };
}

export function attachProfiler(engine) {
  if (!engine || !engine.renderer || !engine.scene) return noopProfiler();
  if (typeof window === 'undefined') return noopProfiler();

  const renderer = engine.renderer;
  const scene = engine.scene;

  const snapshot = () => {
    const stats = engine.stats || {};
    const sceneStats = walkScene(scene);
    return {
      fps: round(stats.fps),
      frameMs: Math.round((stats.frameMs || 0) * 10) / 10,
      drawCalls: round(stats.drawCalls ?? renderer.info.render.calls),
      triangles: round(stats.triangles ?? renderer.info.render.triangles),
      programs: renderer.info.programs ? renderer.info.programs.length : 0,
      textures: renderer.info.memory ? renderer.info.memory.textures : 0,
      geometries: renderer.info.memory ? renderer.info.memory.geometries : 0,
      ...sceneStats,
    };
  };

  const rendererName = () => {
    try {
      const gl = renderer.getContext();
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) return String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || 'unknown');
      return String(gl.getParameter(gl.RENDERER) || 'unknown');
    } catch {
      return 'unknown';
    }
  };

  const percentile = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(sorted.length * p)))] || 0;

  /**
   * Run a fixed-length frame-time measurement.
   *
   * Reports median / p95 / p99 frame times, 1%-low FPS, average draw calls and
   * triangles, and the CPU-side update cost. p95 is the honest "can it hold
   * 60" number: on a 60 Hz display a healthy run has p95 <= 17 ms.
   */
  const measure = (frames = 180) =>
    new Promise((resolve) => {
      const samples = [];
      const started = performance.now();
      let last = started;
      let raf = 0;
      let done = false;

      const finish = () => {
        if (done) return;
        done = true;
        if (raf) cancelAnimationFrame(raf);
        const times = samples.map((s) => s.dt).sort((a, b) => a - b);
        const n = times.length || 1;
        const avgDt = times.reduce((sum, v) => sum + v, 0) / n;
        const p50 = percentile(times, 0.5);
        const p95 = percentile(times, 0.95);
        const p99 = percentile(times, 0.99);
        // 1% low: mean of the slowest 1% of frames.
        const slow = times.slice(Math.max(0, n - Math.max(1, Math.round(n * 0.01))));
        const low1 = slow.reduce((sum, v) => sum + v, 0) / (slow.length || 1);
        const draws = samples.map((s) => s.drawCalls);
        const tris = samples.map((s) => s.triangles);
        const cpu = samples.map((s) => s.cpuMs).filter((v) => Number.isFinite(v));
        resolve({
          frames: samples.length,
          avgFps: avgDt > 0 ? Math.round((1000 / avgDt) * 10) / 10 : 0,
          avgFrameMs: Math.round(avgDt * 100) / 100,
          medianFrameMs: Math.round(p50 * 100) / 100,
          p95FrameMs: Math.round(p95 * 100) / 100,
          p99FrameMs: Math.round(p99 * 100) / 100,
          onePercentLowFps: low1 > 0 ? Math.round((1000 / low1) * 10) / 10 : 0,
          cpuMs: cpu.length ? Math.round((cpu.reduce((a, b) => a + b, 0) / cpu.length) * 100) / 100 : null,
          cpuP95Ms: cpu.length ? Math.round(percentile(cpu.slice().sort((a, b) => a - b), 0.95) * 100) / 100 : null,
          avgDrawCalls: draws.length ? Math.round(draws.reduce((a, b) => a + b, 0) / draws.length) : 0,
          maxDrawCalls: draws.length ? Math.max(...draws) : 0,
          avgTriangles: tris.length ? Math.round(tris.reduce((a, b) => a + b, 0) / tris.length) : 0,
          programs: renderer.info.programs ? renderer.info.programs.length : 0,
          quality: engine.quality,
          pixelRatio: renderer.getPixelRatio(),
          drawingBuffer: (() => {
            const gl = renderer.getContext();
            return { width: gl.drawingBufferWidth, height: gl.drawingBufferHeight };
          })(),
          renderer: rendererName(),
        });
      };

      const sample = () => {
        const now = performance.now();
        const stats = engine.stats || {};
        samples.push({
          dt: Math.max(0.0001, now - last),
          drawCalls: round(stats.drawCalls),
          triangles: round(stats.triangles),
          cpuMs: stats.cpuMs,
        });
        last = now;
        if (samples.length >= frames || now - started > 30000) finish();
        else raf = requestAnimationFrame(sample);
      };

      raf = requestAnimationFrame(sample);
      setTimeout(finish, 30500);
    });

  /**
   * Full benchmark: pin quality, warm up, measure, restore. Returns the report
   * that `window.__MIRAGE_PERF__.benchmark()` prints for QA.
   */
  const benchmark = async ({ frames = 240, quality = null, warmup = 1200 } = {}) => {
    const prevAuto = engine.autoQuality;
    const prevQuality = engine.quality;
    engine.autoQuality = false;
    if (quality && quality !== engine.quality) engine.setQuality(quality);
    await new Promise((r) => setTimeout(r, warmup));
    const report = await measure(frames);
    if (quality && prevQuality !== quality) engine.setQuality(prevQuality);
    engine.autoQuality = prevAuto;
    if (typeof console !== 'undefined') {
      console.info('[perf:benchmark]', report);
    }
    return report;
  };

  let overlay = null;
  let overlayTimer = 0;

  const paintOverlay = () => {
    if (!overlay) return;
    const stats = engine.stats || {};
    const info = renderer.info;
    overlay.textContent =
      `${round(stats.fps)} fps  ${(stats.frameMs || 0).toFixed(1)} ms\n` +
      `draws ${round(stats.drawCalls)}  tris ${(round(stats.triangles) / 1000).toFixed(0)}k\n` +
      `progs ${info.programs ? info.programs.length : 0}  tex ${info.memory ? info.memory.textures : 0}  geo ${info.memory ? info.memory.geometries : 0}`;
  };

  const hideOverlay = () => {
    if (overlayTimer) {
      clearInterval(overlayTimer);
      overlayTimer = 0;
    }
    if (overlay) {
      overlay.remove();
      overlay = null;
    }
  };

  const showOverlay = () => {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;
    overlay.style.cssText = [
      'position:fixed',
      'left:10px',
      'bottom:10px',
      'z-index:2147483000',
      'padding:7px 9px',
      'border-radius:4px',
      'background:rgba(6,10,14,0.72)',
      'color:#9fe8dc',
      'font:11px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace',
      'letter-spacing:0.02em',
      'white-space:pre',
      'pointer-events:none',
      'text-shadow:0 1px 2px rgba(0,0,0,0.8)',
    ].join(';');
    document.body.appendChild(overlay);
    paintOverlay();
    overlayTimer = setInterval(paintOverlay, 200);
  };

  const toggle = () => {
    if (overlay) hideOverlay();
    else showOverlay();
    return !!overlay;
  };

  const onKeyDown = (event) => {
    if (event.key !== 'F3') return;
    event.preventDefault();
    toggle();
  };
  window.addEventListener('keydown', onKeyDown, true);

  let logged = false;
  const logOnce = (reason) => {
    if (logged) return;
    logged = true;
    if (typeof console === 'undefined' || !console.table) return;
    const snap = snapshot();
    console.info(
      `[perf:${reason}] ${snap.fps} fps · ${snap.frameMs} ms · ${snap.drawCalls} draws · ${Math.round(snap.triangles / 1000)}k tris · ${snap.visibleMeshes} meshes`,
    );
    console.table(
      snap.byGroup.slice(0, 12).map((g) => ({
        group: g.name.slice(0, 30),
        meshes: g.meshes,
        visible: g.visible,
        instanced: g.instanced,
        kTris: Math.round(g.triangles / 100) / 10,
      })),
    );
  };

  if (location.search.includes('perf')) setTimeout(() => logOnce('query'), 1200);
  else setTimeout(() => logOnce('auto'), 3000);
  if (location.search.includes('bench')) {
    setTimeout(() => {
      benchmark({ frames: 240 }).then((report) => {
        window.__MIRAGE_BENCH__ = report;
        console.info('[perf] benchmark ready: window.__MIRAGE_BENCH__', report);
      });
    }, 2200);
  }

  const profiler = {
    snapshot,
    measure,
    benchmark,
    toggle,
    dispose() {
      hideOverlay();
      window.removeEventListener('keydown', onKeyDown, true);
      setTimeout(() => {
        logged = true;
      }, 0);
    },
  };

  window.__MIRAGE_PERF__ = profiler;
  window.__PARADISE_PERF__ = profiler;
  return profiler;
}

export default attachProfiler;
