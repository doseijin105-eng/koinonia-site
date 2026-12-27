// モフ博士のうさぎクイズ: オフラインでも遊べるようにするためのキャッシュ
const VERSION = "usagi-quiz-v39";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./config.js", "./furigana.js",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png", "./icons/favicon-32.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => /^usagi-quiz-v\d+$/.test(k) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  // ランキング(/api/): いつもネットから取る
  if (url.pathname.startsWith("/api/")) return;
  const cached = key => caches.open(VERSION).then(cache => cache.match(key));
  const save = (key, res) => {
    if (res.ok && !res.redirected) {
      const copy = res.clone();
      e.waitUntil(caches.open(VERSION).then(cache => cache.put(key, copy)).catch(() => {}));
    }
    return res;
  };
  const netFirst = res => save(req, res);
  if (req.mode === "navigate") {
    const home = new URL("./", self.registration.scope);
    const index = new URL("index.html", home);
    const key = url.pathname === home.pathname || url.pathname === index.pathname ? index.href : req;
    e.respondWith(fetch(req).then(res => save(key, res)).catch(async () =>
      (await cached(key)) || Response.error()));
    return;
  }
  if (url.origin === location.origin && /\/(config|en|i18n)\.js$/.test(url.pathname)) { e.respondWith(fetch(req).then(netFirst).catch(() => cached(req))); return; }
  if (url.origin === location.origin || url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com")) {
    e.respondWith(cached(req).then(hit => hit || fetch(req).then(netFirst)));
  }
});
