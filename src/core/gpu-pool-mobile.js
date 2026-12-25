// ============================================================================
// CORE GPU POOL (MOBILE LITE) — Dedicated Phone-Safe WebGL2 Manager
// Loaded ONLY by mobile.html so PC index.html (gpu-pool.js) keeps 100% quality!
//   • Hard Cap: MAX_ACTIVE_CONTEXTS = 2 (prevents mobile WebView / Safari freeze)
//   • Frame Budget: 30 FPS cap (33.3ms) to avoid thermal throttling & scroll jank
//   • Compact Render Resolution: downscales GPU canvases to max 260×130 (4× lighter)
//   • Tight Viewport Culling + Crisp PNG Poster cache on off-screen eviction
// ============================================================================
window.Vault = window.Vault || {};

window.Vault.GpuPool = (() => {
  const MAX_ACTIVE_CONTEXTS = 2;
  const MIN_FRAME_MS = 33.3; // 30 FPS smooth mobile cap
  const MAX_W = 260;
  const MAX_H = 130;

  const entries = new Map();
  let activeCount = 0;
  let running = false;
  let paused = false;
  let speed = 1.0;
  let simSec = 0;
  let lastTickMs = performance.now();
  let lastRenderMs = 0;
  const lookDev = { exposure: 1.0, contrast: 1.0, saturation: 1.0, hue: 0 };

  function shrinkCanvasForMobile(canvas) {
    if (!canvas) return;
    const origW = canvas.width || 520;
    const origH = canvas.height || 260;
    if (origW <= MAX_W && origH <= MAX_H) return;
    const ratio = Math.min(MAX_W / origW, MAX_H / origH);
    canvas.width = Math.max(120, Math.round(origW * ratio));
    canvas.height = Math.max(80, Math.round(origH * ratio));
  }

  function updateBadge() {
    const el = document.getElementById('mobile-gpu-badge');
    if (el) el.textContent = `GPU Lite: ${activeCount}/${MAX_ACTIVE_CONTEXTS} ctx · 30fps`;
  }

  const io = new IntersectionObserver(
    (list) => {
      const now = performance.now();
      list.forEach((ev) => {
        const id = ev.target.dataset.gpuId;
        const item = entries.get(id);
        if (!item) return;
        item.visible = ev.isIntersecting;
        if (ev.isIntersecting) item.lastSeen = now;
      });
    },
    { rootMargin: '40px 0px', threshold: 0.08 }
  );

  function capturePoster(item, sec) {
    try {
      if (!item.runner || !item.canvas) return;
      item.render(item.runner, sec);
      const dataUrl = item.canvas.toDataURL('image/png');
      if (!item.posterImg) {
        const img = document.createElement('img');
        img.alt = '';
        img.className = 'gpu-poster absolute inset-0 w-full h-full object-cover pointer-events-none';
        item.canvas.parentElement?.insertBefore(img, item.canvas.nextSibling);
        item.posterImg = img;
      }
      item.posterImg.src = dataUrl;
      item.posterImg.style.display = 'block';
    } catch (_) {}
  }

  function evictOne(sec, allowVisibleFallback) {
    let victim = null;
    entries.forEach((item) => {
      if (!item.runner) return;
      if (!allowVisibleFallback && item.visible) return;
      if (!victim || item.lastSeen < victim.lastSeen) victim = item;
    });
    if (!victim) return false;
    capturePoster(victim, sec);
    try {
      if (victim.unmount) victim.unmount(victim.runner);
      else victim.runner.gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch (_) {}
    victim.runner = null;
    try {
      const oldCv = victim.canvas;
      if (oldCv && oldCv.parentElement) {
        io.unobserve(oldCv);
        const fresh = document.createElement('canvas');
        fresh.id = oldCv.id;
        fresh.width = oldCv.width;
        fresh.height = oldCv.height;
        fresh.className = oldCv.className;
        fresh.dataset.gpuId = victim.id;
        fresh.dataset.bound = '1';
        oldCv.replaceWith(fresh);
        victim.canvas = fresh;
        io.observe(fresh);
      }
    } catch (_) {}
    activeCount = Math.max(0, activeCount - 1);
    updateBadge();
    return true;
  }

  function register(id, canvas, hooks) {
    if (!canvas) return;
    unregister(id);
    shrinkCanvasForMobile(canvas);
    canvas.dataset.gpuId = id;
    const item = {
      id,
      canvas,
      mount: hooks.mount,
      render: hooks.render,
      unmount: hooks.unmount || null,
      runner: null,
      visible: false,
      lastSeen: 0,
      posterImg: null
    };
    entries.set(id, item);
    io.observe(canvas);
    ensureLoop();
  }

  function unregister(id) {
    const prev = entries.get(id);
    if (!prev) return;
    io.unobserve(prev.canvas);
    if (prev.runner) {
      try {
        if (prev.unmount) prev.unmount(prev.runner);
        else prev.runner.gl?.getExtension('WEBGL_lose_context')?.loseContext();
      } catch (_) {}
      prev.runner = null;
      activeCount = Math.max(0, activeCount - 1);
      updateBadge();
    }
    prev.posterImg?.remove();
    entries.delete(id);
  }

  function clearAll() {
    Array.from(entries.keys()).forEach((id) => unregister(id));
  }

  function setPaused(val) { paused = !!val; return paused; }
  function isPaused() { return paused; }
  function setSpeed(mul) { speed = Math.max(0.0, Math.min(4.0, Number(mul))); return speed; }
  function getSpeed() { return speed; }

  function setLookDev(patch) {
    Object.assign(lookDev, patch || {});
    return { ...lookDev, speed };
  }
  function getLookDev() {
    return { ...lookDev, speed };
  }
  function resetLookDev() {
    lookDev.exposure = 1.0;
    lookDev.contrast = 1.0;
    lookDev.saturation = 1.0;
    lookDev.hue = 0;
    speed = 1.0;
    return getLookDev();
  }
  function isLookDevModified() {
    return (
      Math.abs(lookDev.exposure - 1.0) > 0.01 ||
      Math.abs(lookDev.contrast - 1.0) > 0.01 ||
      Math.abs(lookDev.saturation - 1.0) > 0.01 ||
      Math.abs(lookDev.hue) > 0.5 ||
      Math.abs(speed - 1.0) > 0.01
    );
  }
  function getLookDevFilterCss() {
    if (!isLookDevModified()) return '';
    return `brightness(${lookDev.exposure.toFixed(2)}) contrast(${lookDev.contrast.toFixed(2)}) saturate(${lookDev.saturation.toFixed(2)}) hue-rotate(${Math.round(lookDev.hue)}deg)`;
  }

  function snapshotCanvas(canvas) {
    if (!canvas) return null;
    const id = canvas.dataset?.gpuId;
    const item = id ? entries.get(id) : null;
    if (item) {
      if (!item.runner) {
        if (activeCount >= MAX_ACTIVE_CONTEXTS) {
          if (!evictOne(simSec, false)) evictOne(simSec, true);
        }
        try {
          item.runner = item.mount(item.canvas);
          if (item.runner) {
            activeCount += 1;
            updateBadge();
          }
        } catch (_) {}
      }
      if (item.runner) {
        try { item.render(item.runner, simSec); } catch (_) {}
      }
    }
    try {
      const cssFilter = getLookDevFilterCss();
      if (cssFilter) {
        const tmp = document.createElement('canvas');
        tmp.width = canvas.width;
        tmp.height = canvas.height;
        const tctx = tmp.getContext('2d');
        tctx.filter = cssFilter;
        tctx.drawImage(canvas, 0, 0);
        return tmp.toDataURL('image/png');
      }
      return canvas.toDataURL('image/png');
    } catch (_) {
      return null;
    }
  }

  function ensureLoop() {
    if (running) return;
    running = true;
    lastTickMs = performance.now();
    requestAnimationFrame(tick);
  }

  function tick(now) {
    if (now - lastRenderMs < MIN_FRAME_MS) {
      requestAnimationFrame(tick);
      return;
    }
    lastRenderMs = now;

    const dt = Math.min(0.08, Math.max(0, (now - lastTickMs) * 0.001));
    lastTickMs = now;
    if (!paused && !document.hidden) {
      simSec += dt * speed;
    }

    if (!document.hidden) {
      // Immediately park off-screen shaders if we exceed cap or need headroom
      let mountedThisFrame = false;

      entries.forEach((item) => {
        if (!item.canvas.isConnected || item.canvas.offsetParent === null || !item.visible) return;

        if (!item.runner) {
          if (mountedThisFrame) return;
          if (activeCount >= MAX_ACTIVE_CONTEXTS) {
            if (!evictOne(simSec, false)) return;
          }
          try {
            item.runner = item.mount(item.canvas);
            if (item.runner) {
              activeCount += 1;
              mountedThisFrame = true;
              if (item.posterImg) item.posterImg.style.display = 'none';
              updateBadge();
            }
          } catch (err) {
            console.warn('[GpuPoolMobile] Mount failed:', item.id, err);
          }
        }

        if (item.runner) {
          try {
            item.render(item.runner, simSec);
          } catch (err) {
            console.warn('[GpuPoolMobile] Render error:', item.id, err);
          }
        }
      });
    }

    requestAnimationFrame(tick);
  }

  return {
    register, unregister, clearAll,
    setPaused, isPaused, setSpeed, getSpeed,
    setLookDev, getLookDev, resetLookDev, isLookDevModified, getLookDevFilterCss,
    snapshotCanvas
  };
})();
