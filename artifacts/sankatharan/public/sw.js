const CACHE = "sankatharan-v6";
const FONT_CACHE = "sankatharan-fonts-v2";

// Shell assets to pre-cache on install — includes LCP images for instant repeat visits
const SHELL = [
  "/", "/index.html", "/manifest.json",
  "/icon-192.svg", "/icon-512.svg",
  "/logo.png", "/ai-acharya.jpg",
  // Key pages for offline / instant repeat loads
  "/kundli.html", "/panchang.html",
  "/voice-agent.html", "/tarot.html",
  "/vastu.html",
  // Additional pages
  "/horoscope.html", "/upay.html", "/matching.html",
  "/numerology.html", "/ai-acharya-premium.html",
];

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
      Promise.all(
        keys
          .filter(k => k !== CACHE && k !== FONT_CACHE)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// ── Fetch: tiered strategy ────────────────────────────────────────────────────
self.addEventListener("fetch", e => {
  const { request } = e;
  const url = new URL(request.url);

  // Skip non-GET
  if (request.method !== "GET") return;

  // API calls → network only, never cache
  if (url.pathname.startsWith("/api/")) {
    e.respondWith(fetch(request));
    return;
  }

  // Google Fonts CSS + font files → stale-while-revalidate (long TTL)
  if (
    url.hostname === "fonts.googleapis.com" ||
    url.hostname === "fonts.gstatic.com"
  ) {
    e.respondWith(
      caches.open(FONT_CACHE).then(async cache => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request).then(res => {
          if (res.ok) cache.put(request, res.clone());
          return res;
        });
        // Return cached immediately, refresh in background
        return cached ?? networkPromise;
      })
    );
    return;
  }

  // Same-origin static assets (JS / CSS / images / fonts) → cache-first
  if (
    url.origin === self.location.origin &&
    /\.(js|css|woff2?|ttf|otf|svg|png|jpg|webp|ico)$/.test(url.pathname)
  ) {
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

  // Same-origin navigation (HTML) → network-first, fall back to cached shell
  if (url.origin === self.location.origin) {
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
  }
});

// ── Push notifications ────────────────────────────────────────────────────────
self.addEventListener("push", e => {
  const data = e.data?.json() ?? {};
  e.waitUntil(
    self.registration.showNotification(
      data.title ?? "🪔 संकटहरण",
      {
        body:     data.body  ?? "आज का राशिफल देखें",
        icon:     "/icon-192.svg",
        badge:    "/icon-192.svg",
        tag:      data.tag ?? "sankatharan-push",
        renotify: true,
        vibrate:  [200, 100, 200],
        data:     { url: data.url ?? "/" },
        actions: [
          { action: "open",  title: "देखें 🙏" },
          { action: "close", title: "बाद में"  },
        ],
      }
    )
  );
});

// ── Notification click → open / focus the app ─────────────────────────────────
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const target = e.notification.data?.url ?? "/";
  e.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then(clients => {
        const match = clients.find(c => c.url.includes(self.location.origin));
        if (match) return match.focus().then(c => c.navigate(target));
        return self.clients.openWindow(target);
      })
  );
});
