// 古い URL のうさぎクイズに残っている「端末にためる仕組み」を止めて、自分を消します。
// (サイトは https://koinonia-nagoya.pages.dev/ にひっこしました)
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  try { await Promise.all((await caches.keys()).map(k => caches.delete(k))); } catch (err) {}
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: "window" })) { try { c.navigate(c.url); } catch (err) {} }
})()));
