const PWA_RUNTIME_CACHE = 'apk-studio-pwa-runtime-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(PWA_RUNTIME_CACHE).then((cache) => cache.addAll(['./']).catch(() => undefined))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'CACHE_STANDALONE_APP') return;
  const html = typeof data.html === 'string' ? data.html : '';
  const manifestJson = typeof data.manifestJson === 'string' ? data.manifestJson : '';
  if (!html) return;

  event.waitUntil(
    caches.open(PWA_RUNTIME_CACHE).then(async (cache) => {
      await cache.put(
        new Request('/pwa-standalone.html'),
        new Response(html, {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        })
      );
      if (manifestJson) {
        await cache.put(
          new Request('/pwa-standalone-manifest.json'),
          new Response(manifestJson, {
            status: 200,
            headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
          })
        );
      }
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname === '/pwa-standalone.html' || url.pathname === '/pwa-standalone-manifest.json') {
    event.respondWith(
      caches.open(PWA_RUNTIME_CACHE).then(async (cache) => {
        const cached = await cache.match(new Request(url.pathname));
        if (cached) return cached;
        return fetch(req);
      })
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(PWA_RUNTIME_CACHE).then((cache) => cache.put(req, copy)).catch(() => undefined);
        }
        return res;
      })
      .catch(async () => {
        const cache = await caches.open(PWA_RUNTIME_CACHE);
        const hit = await cache.match(req);
        if (hit) return hit;
        if (req.mode === 'navigate') {
          const standalone = await cache.match(new Request('/pwa-standalone.html'));
          if (standalone) return standalone;
          const root = await cache.match(new Request('./'));
          if (root) return root;
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      })
  );
});
