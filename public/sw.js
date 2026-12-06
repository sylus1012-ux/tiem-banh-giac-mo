// Tiệm Bánh Giấc Mơ Safe Network-Only SW (Static Fallback)
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((k) => caches.delete(k).catch(() => false))))
      .catch(() => {})
  );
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
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;
    if (
      req.mode === 'navigate' ||
      url.pathname === '/' ||
      url.pathname === '/index.html' ||
      url.pathname === '/api/app-version' ||
      url.pathname === '/version.json' ||
      url.pathname === '/build-version.json'
    ) {
      event.respondWith(
        fetch(new Request(req, { cache: 'no-store' })).catch(() => fetch(req))
      );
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
        await Promise.all(keys.map((key) => caches.delete(key)));
      } catch (e) {}
      try {
        await self.clients.claim();
      } catch (e) {}
      try {
        const windowClients = await self.clients.matchAll({
          type: 'window',
          includeUncontrolled: true,
        });
        for (const client of windowClients) {
          try {
            client.postMessage({ type: 'TBGM_FORCE_RELOAD' });
          } catch (e) {}
        }
      } catch (e) {}
    })()
  );
});
