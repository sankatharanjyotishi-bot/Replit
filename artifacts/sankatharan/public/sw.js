const CACHE = "sankatharan-v2";

// Shell assets to pre-cache on install
const SHELL = ["/", "/index.html", "/manifest.json", "/icon-192.svg", "/icon-512.svg"];

// ── Install: pre-cache the app shell ─────────────────────────────────────────
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(SHELL))
  );
});

// ── Activate: remove old caches ───────────────────────────────────────────────
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// ── Fetch: tiered strategy ────────────────────────────────────────────────────
self.addEventListener("fetch", e => {
  const { request } = e;
  const url = new URL(request.url);

  // 1. Skip non-GET and cross-origin requests
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // 2. API calls → network-first, no caching
  if (url.pathname.startsWith("/api/")) {
    e.respondWith(fetch(request));
    return;
  }

  // 3. Static assets (JS / CSS / fonts / images / SVG) → cache-first
  if (/\.(js|css|woff2?|ttf|otf|svg|png|jpg|webp|ico)$/.test(url.pathname)) {
    e.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached;
        return fetch(request).then(res => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE).then(c => c.put(request, clone));
          }
          return res;
        });
      })
    );
    return;
  }

  // 4. Navigation (HTML) → network-first, fall back to cached shell
  e.respondWith(
    fetch(request)
      .then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(request, clone));
        }
        return res;
      })
      .catch(() => caches.match("/index.html"))
  );
});

// ── Push notifications ────────────────────────────────────────────────────────
self.addEventListener("push", e => {
  const data = e.data?.json() ?? {};
  e.waitUntil(
    self.registration.showNotification(
      data.title ?? "🪔 संकटहरण",
      {
        body:    data.body  ?? "आज का राशिफल देखें",
        icon:    "/icon-192.svg",
        badge:   "/icon-192.svg",
        tag:     "sankatharan-push",
        renotify: true,
        data: { url: data.url ?? "/" },
      }
    )
  );
});

// ── Notification click → open / focus the app ─────────────────────────────────
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const target = e.notification.data?.url ?? "/";
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(clients => {
      const match = clients.find(c => c.url.includes(self.location.origin));
      if (match) return match.focus().then(c => c.navigate(target));
      return self.clients.openWindow(target);
    })
  );
});
