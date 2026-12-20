/* Offline cache. Bump VERSION when you upload a new version of the app. */
const VERSION = "v5";
const CACHE = "monthly-expenses-" + VERSION;
const FILES = ["./", "index.html", "style.css", "app.js", "manifest.webmanifest",
  "vendor/xlsx.full.min.js", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png",
  "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("monthly-expenses-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Same-origin: serve cached copy instantly, refresh it in the background. */
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r })
      .catch(async () => hit || (req.mode === "navigate" ? await c.match("index.html") : null) || Response.error());
    return hit || net;
  }));
});
