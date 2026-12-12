// Stockkarte: hält die App für den Offline-Betrieb vor. Eigene Dateien: zuerst Netz (für Updates), sonst Zwischenspeicher.
const CACHE = "stockkarte-v44";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./manifest-verkauf.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./logo.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  const keep = r => { if (r && (r.ok || r.type === "opaque")) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; };
  if (u.origin === location.origin) {
    if (u.search.includes("code=") || u.hash) return; // Rückkehr von der Microsoft-Anmeldung nicht abfangen
    e.respondWith(fetch(e.request).then(keep).catch(() => caches.match(e.request, {ignoreSearch:true}).then(r => r || caches.match("./index.html"))));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname) || (u.hostname === "cdn.jsdelivr.net" && u.pathname.includes("msal-browser"))) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(keep)));
  }
  // Microsoft-Anmeldung und OneDrive (graph.microsoft.com) laufen immer direkt übers Netz.
});
