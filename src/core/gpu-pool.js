// ============================================================================
// CORE GPU POOL — Full-Quality PC WebGL2 Context Manager (60fps Native Res)
// Prevents hitting Chrome's 16-WebGL-context hard ceiling (even at 50+ shaders)
// while preserving 100% native resolution, 100% 60fps, and zero startup freeze!
//   • Staggered Lazy-Mount: compiles at most 1 visible shader per frame
//   • LRU Eviction (cap = 10 active contexts): parks far off-screen shaders
//     with a crisp snapshot poster before releasing WEBGL_lose_context
//   • Cinema Inspector Controls: Pause/Freeze-Frame, Speed (0.25x/1x/2x), PNG Snapshot
// ============================================================================
window.Vault = window.Vault || {};

window.Vault.GpuPool = (() => {
  const MAX_ACTIVE_CONTEXTS = 10; // Safely below Chromium's 16-context hard cap!
  const entries = new Map();      // id -> { id, canvas, mount, render, unmount, runner, visible, lastSeen, posterImg }
  let activeCount = 0;
  let running = false;
  let paused = false;
  let speed = 1.0;
  let simSec = 0;
  let lastTickMs = performance.now();
  const lookDev = { exposure: 1.0, contrast: 1.0, saturation: 1.0, hue: 0 };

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
    { rootMargin: '220px 0px', threshold: 0.01 }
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

  function evictOldestOffscreen(sec) {
    let victim = null;
    entries.forEach((item) => {
      if (!item.runner || item.visible) return;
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
    return true;
  }

  function register(id, canvas, hooks) {
    if (!canvas) return;
    unregister(id);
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

  // Capture a synchronous crisp PNG data URL from any live GPU canvas (baking active Look-Dev grading!)
  function snapshotCanvas(canvas) {
    if (!canvas) return null;
    const id = canvas.dataset?.gpuId;
    const item = id ? entries.get(id) : null;
    if (item) {
      if (!item.runner) {
        if (activeCount >= MAX_ACTIVE_CONTEXTS) evictOldestOffscreen(simSec);
        try {
          item.runner = item.mount(item.canvas);
          if (item.runner) activeCount += 1;
        } catch (_) {}
      }
      if (item.runner) {
        try {
          item.render(item.runner, simSec);
        } catch (_) {}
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
    const dt = Math.min(0.05, Math.max(0, (now - lastTickMs) * 0.001));
    lastTickMs = now;
    if (!paused && !document.hidden) {
      simSec += dt * speed;
    }

    const stylesSection = document.getElementById('view-styles');
    const stylesVisible = !stylesSection || !stylesSection.classList.contains('hidden');

    if (!document.hidden && stylesVisible) {
      let mountedThisFrame = false;

      entries.forEach((item) => {
        if (!item.canvas.isConnected || item.canvas.offsetParent === null || !item.visible) return;

        if (!item.runner) {
          if (mountedThisFrame) return;
          if (activeCount >= MAX_ACTIVE_CONTEXTS) {
            if (!evictOldestOffscreen(simSec)) return;
          }
          try {
            item.runner = item.mount(item.canvas);
            if (item.runner) {
              activeCount += 1;
              mountedThisFrame = true;
              if (item.posterImg) item.posterImg.style.display = 'none';
            }
          } catch (err) {
            console.warn('[GpuPool] Mount failed:', item.id, err);
          }
        }

        if (item.runner) {
          try {
            item.render(item.runner, simSec);
          } catch (err) {
            console.warn('[GpuPool] Render error:', item.id, err);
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
