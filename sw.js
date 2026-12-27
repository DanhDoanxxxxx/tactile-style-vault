// ============================================================================
// TACTILE STYLE VAULT — Offline-First PWA Service Worker (Zero External JS)
// Pre-caches all core Studio, Mobile Lite & 4 Showcase Games assets cleanly.
// ============================================================================
const CACHE_NAME = 'tactile-vault-v14.0';

const CORE_ASSETS = [
  './',
  './index.html',
  './mobile.html',
  './manifest.webmanifest',
  './assets/icon.svg',
  './css/tailwind-static.css',
  './css/tokens.css',
  './css/vault.css',
  './src/core/utils.js',
  './src/core/recorder.js',
  './src/core/storage.js',
  './src/core/audio.js',
  './src/core/scheduler.js',
  './src/core/gpu-pool.js',
  './src/core/gpu-pool-mobile.js',
  './src/data/styles-catalog.js',
  './src/data/hud-fonts-catalog.js',
  './src/engines/demos-core.js',
  './src/engines/demos-wave1.js',
  './src/engines/demos-wave2.js',
  './src/engines/demos-ui-systems.js',
  './src/engines/shaders-gpu.js',
  './src/engines/shaders-wave3.js',
  './src/engines/shaders-wave4.js',
  './src/engines/shaders-wave5.js',
  './src/engines/shaders-wave6.js',
  './src/engines/shaders-webgpu.js',
  './src/engines/shaders-wave8.js',
  './src/engines/shaders-wave9.js',
  './src/ui/palette-bar.js',
  './src/ui/exporter.js',
  './src/ui/art-bible-view.js',
  './src/ui/compare-view.js',
  './src/ui/styles-view.js',
  './src/ui/hud-fonts-view.js',
  './src/ui/sandbox-view.js',
  './src/ui/mixer-view.js',
  './src/ui/foley-motion-view.js',
  './src/ui/cmd-palette.js',
  './src/ui/app.js',
  './src/ui/mobile-app.js',
  './games/dong-ho-atelier/index.html',
  './games/dong-ho-atelier/css/dongho.css',
  './games/dong-ho-atelier/src/foley.js',
  './games/dong-ho-atelier/src/game.js',
  './games/radiology-lab/index.html',
  './games/radiology-lab/css/lab.css',
  './games/radiology-lab/src/foley.js',
  './games/radiology-lab/src/game.js',
  './games/mai-son-ta/index.html',
  './games/mai-son-ta/css/lacquer.css',
  './games/mai-son-ta/src/foley.js',
  './games/mai-son-ta/src/game.js',
  './games/sumi-chronicle/index.html',
  './games/sumi-chronicle/css/sumi.css',
  './games/sumi-chronicle/src/foley.js',
  './games/sumi-chronicle/src/game.js',
  './games/royal-seal/index.html',
  './games/royal-seal/css/desk.css',
  './games/royal-seal/src/foley.js',
  './games/royal-seal/src/game.js',
  './games/abyssal-p7/index.html',
  './games/abyssal-p7/css/game.css',
  './games/abyssal-p7/src/engine/audio-foley.js',
  './games/abyssal-p7/src/engine/renderer-webgl2.js',
  './games/abyssal-p7/src/engine/world.js',
  './games/abyssal-p7/src/main.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first with automatic offline cache fallback:
  // Always serves fresh code when online (never stale-JS traps), 100% offline-ready when disconnected!
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((exact) =>
          exact || caches.match(req, { ignoreSearch: true }).then((loose) =>
            loose || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)
          )
        )
      )
  );
});
