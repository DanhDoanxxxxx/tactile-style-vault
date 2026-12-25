// ============================================================================
// CORE SCHEDULER — Visibility-Aware 60fps Loop + IntersectionObserver
// Fixes GPU/CPU waste when cards are scrolled off-screen or in another tab!
// ============================================================================
window.Vault = window.Vault || {};

window.Vault.Scheduler = (() => {
  const tasks = new Map(); // id -> { el, fn }
  const visible = new Set();
  let running = false;
  let frameCount = 0;
  const startTime = performance.now();

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((ent) => {
        const id = ent.target.dataset.schedId;
        if (!id) return;
        if (ent.isIntersecting) visible.add(id);
        else visible.delete(id);
      });
    },
    { rootMargin: '120px 0px', threshold: 0.01 }
  );

  function register(id, el, fn) {
    if (!el) return;
    unregister(id);
    el.dataset.schedId = id;
    tasks.set(id, { el, fn });
    io.observe(el);
    visible.add(id); // Optimistic first frame until IO confirms
    ensureLoop();
  }

  function unregister(id) {
    const prev = tasks.get(id);
    if (prev && prev.el) io.unobserve(prev.el);
    tasks.delete(id);
    visible.delete(id);
  }

  function clearAll() {
    tasks.forEach((t) => { if (t.el) io.unobserve(t.el); });
    tasks.clear();
    visible.clear();
  }

  function ensureLoop() {
    if (running) return;
    running = true;
    requestAnimationFrame(tick);
  }

  function tick(now) {
    frameCount += 1;
    const sec = (now - startTime) * 0.001;

    if (!document.hidden) {
      tasks.forEach(({ el, fn }, id) => {
        // Strictly skip detached, display:none, or off-screen canvases!
        if (!el.isConnected || el.offsetParent === null || !visible.has(id)) return;
        try {
          fn(sec, frameCount, el);
        } catch (err) {
          console.error('[Vault Scheduler] Task error:', id, err);
        }
      });
    }
    requestAnimationFrame(tick);
  }

  return { register, unregister, clearAll };
})();
