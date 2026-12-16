// 森林娃娃屋圖片快取 Service Worker（僅快取圖片，不影響網頁與課程更新）
const IMG_CACHE_NAME = "forest-dollhouse-img-v1";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith("forest-dollhouse-img-") && k !== IMG_CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // 只攔截同網域下的娃娃屋圖片（PNG/JPG/WEBP），HTML、JSON 與 Firebase 維持正常即時連線
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.includes("/assets/dollhouse/")) return;

  event.respondWith(
    caches.open(IMG_CACHE_NAME).then((cache) =>
      cache.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((networkRes) => {
          if (networkRes && networkRes.ok) {
            cache.put(req, networkRes.clone());
          }
          return networkRes;
        });
      })
    )
  );
});
