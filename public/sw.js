// Tiệm Bánh Giấc Mơ — Safe Network-First Service Worker (PWA & Standalone Ready)
// Build markers below are stamped on every Vite build so browsers immediately detect new deploys.
const TBGM_SW_RELEASE_VERSION = '__TBGM_SW_RELEASE_VERSION__';
const TBGM_SW_BUILD_VERSION = '__TBGM_SW_BUILD_VERSION__';

const IMMUTABLE_CACHE = `tbgm-immutable-${TBGM_SW_BUILD_VERSION}`;
const MEDIA_CACHE = 'tbgm-media-v1';
const MAX_MEDIA_ENTRIES = 75;

const IMMUTABLE_ASSET_RE = /^\/assets\/[^/]+-[A-Za-z0-9_-]{6,}\.(?:js|css|woff2?|ttf)$/i;
const STATIC_MEDIA_RE =
  /^\/(?:assets\/.+\.(?:webp|png|jpe?g|gif|svg|avif|ico)|pwa-[^/]+\.png|apple-touch-icon\.png|favicon\.ico)$/i;

async function trimCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxEntries) {
      const overflow = keys.length - maxEntries;
      await Promise.all(keys.slice(0, overflow).map((k) => cache.delete(k).catch(() => false)));
    }
  } catch {
    // Ignore cache trim errors
  }
}

async function cacheFirst(req, cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(req);
    if (cached) return cached;
    const response = await fetch(req);
    if (response && response.ok && response.type === 'basic' && !response.redirected) {
      cache.put(req, response.clone()).catch(() => {});
      if (maxEntries) {
        void trimCache(cacheName, maxEntries);
      }
    }
    return response;
  } catch {
    return fetch(req);
  }
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('message', (event) => {
  if (event && event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  try {
    const req = event.request;
    if (!req || req.method !== 'GET') return;

    // CRITICAL: Never intercept navigation requests (`req.mode === 'navigate'`).
    // Auth proxies (such as Cloud Run / AI Studio preview __cookie_check redirects)
    // reject `event.respondWith()` with a Fetch spec TypeError if a redirected
    // response is returned for a navigate request, causing a blank white/gray screen.
    if (req.mode === 'navigate') return;

    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    // Always let HTML shell, SW scripts, manifest, and API/version endpoints go straight to network
    if (
      url.pathname === '/' ||
      url.pathname === '/index.html' ||
      url.pathname === '/sw.js' ||
      url.pathname === '/dev-sw.js' ||
      url.pathname === '/registerSW.js' ||
      url.pathname === '/manifest.webmanifest' ||
      url.pathname === '/manifest.json' ||
      url.pathname === '/version.json' ||
      url.pathname === '/build-version.json' ||
      url.pathname.startsWith('/api/')
    ) {
      return;
    }

    // Cache-First for content-hashed Vite JS/CSS/font bundles (auto-purged on every new build)
    if (IMMUTABLE_ASSET_RE.test(url.pathname)) {
      event.respondWith(cacheFirst(req, IMMUTABLE_CACHE, 0));
      return;
    }

    // Capped Cache-First for static wallpapers, icons & artwork for instant repeat loads
    if (STATIC_MEDIA_RE.test(url.pathname)) {
      event.respondWith(cacheFirst(req, MEDIA_CACHE, MAX_MEDIA_ENTRIES));
    }
  } catch {
    // Let browser handle normally
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((key) => key !== IMMUTABLE_CACHE && key !== MEDIA_CACHE)
            .map((key) => caches.delete(key).catch(() => false))
        );
      } catch {}
      try {
        await self.clients.claim();
        const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const client of clientList) {
          client.postMessage({
            type: 'TBGM_SW_ACTIVATED',
            version: TBGM_SW_RELEASE_VERSION,
            buildVersion: TBGM_SW_BUILD_VERSION,
          });
        }
      } catch {}
    })()
  );
});
