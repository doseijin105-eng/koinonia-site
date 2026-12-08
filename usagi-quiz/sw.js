// モフ博士のうさぎクイズ: オフラインでも遊べるようにするためのキャッシュ
const VERSION = "usagi-quiz-v34";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./config.js", "./furigana.js",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png", "./icons/favicon-32.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  // ランキング(/api/): いつもネットから取る
  if (url.pathname.startsWith("/api/")) return;
  const netFirst = res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; };
  if (req.mode === "navigate") { e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put("./index.html", copy)); return res; }).catch(() => caches.match("./index.html"))); return; }
  if (url.origin === location.origin && url.pathname.endsWith("/config.js")) { e.respondWith(fetch(req).then(netFirst).catch(() => caches.match(req))); return; }
  if (url.origin === location.origin || url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com")) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(netFirst)));
  }
});
