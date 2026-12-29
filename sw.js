/*! (c) 2026 Black Stone. All rights reserved. */
/* Offline cache. VERSION is set automatically on every GitHub update. */
const VERSION = "dev";
const PREFIX = "monthly-expenses-" + self.registration.scope + "|";
const CACHE = PREFIX + VERSION;
const FILES = ["./", "index.html", "style.css", "app.js", "guard.js", "update.js", "help.js", "build.js", "manifest.webmanifest",
  "vendor/xlsx.full.min.js", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png",
  "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/black-stone.jpg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith(PREFIX) && k !== CACHE) || /^monthly-expenses-(v\d+|dev)$/.test(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* One version at a time: serve this version's files; version.json always comes from the network. */
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.endsWith("version.json")) return;
  e.respondWith(caches.open(CACHE).then(async c =>
    (await c.match(req, { ignoreSearch: true })) || fetch(req).catch(async () => (req.mode === "navigate" && await c.match("index.html")) || Response.error())));
});
