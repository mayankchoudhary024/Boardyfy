const CACHE = "boardify-v4-1-stream-motivation-20261221";
const FILES = ["./", "./index.html", "./catalog.js", "./manifest.json", "./icon.svg", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && /^board(y)?ify[-_]/i.test(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  const url = new URL(event.request.url);
  if (!url.href.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(event.request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copy)).catch(()=>{});
    }
    return response;
  }).catch(async () => {
    const cached = await caches.match(event.request, {cacheName: CACHE, ignoreSearch: true});
    if (cached) return cached;
    if (event.request.mode === "navigate") {
      const home = await caches.match("./index.html", {cacheName: CACHE});
      if (home) return home;
    }
    return new Response("Offline", {status:503, headers:{"Content-Type":"text/plain"}});
  }));
});
