const CACHE_NAME = "bone-kopi-native-pwa-v7";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./admin.html",
  "./qr-meja.html",
  "./styles.css?v=6",
  "./menu-config.js",
  "./app.js?v=6",
  "./pwa-native.js?v=6",
  "./qrcode-mini.js",
  "./manifest.json",
  "./manifest-admin.json",
  "./icons/pelanggan-192.png",
  "./icons/pelanggan-512.png",
  "./icons/pelanggan-maskable-512.png",
  "./icons/apple-touch-pelanggan.png",
  "./icons/favicon-pelanggan.png",
  "./icons/admin-192.png",
  "./icons/admin-512.png",
  "./icons/admin-maskable-512.png",
  "./icons/apple-touch-admin.png",
  "./icons/favicon-admin.png"
];

const IMAGE_ASSETS = [
  "./images/kopi-tubruk.jpg",
  "./images/es-kopi-susu.jpg",
  "./images/es-kopi-hitam.jpg",
  "./images/vietnam-drip.jpg",
  "./images/v60-arabika.jpg",
  "./images/wedang-uwuh.jpg",
  "./images/pisang-goreng.jpg",
  "./images/tempe-mendoan.jpg",
  "./images/mie-goreng.jpg",
  "./images/nasi-goreng.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(CORE_ASSETS).catch(() => {});
      await Promise.allSettled(IMAGE_ASSETS.map((url) => cache.add(url)));
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // API Google Apps Script selalu langsung ke jaringan agar antrean & laporan real-time
  if (
    url.hostname.includes("script.google.com") ||
    url.hostname.includes("googleusercontent.com")
  ) {
    event.respondWith(fetch(req));
    return;
  }

  // Navigasi HTML & menu-config.js: Network-First dengan fallback Cache (selalu segar saat online, tetap jalan saat offline!)
  const isDocOrConfig =
    req.mode === "navigate" ||
    url.pathname.endsWith(".html") ||
    url.pathname.endsWith("/") ||
    url.pathname.endsWith("menu-config.js");

  if (isDocOrConfig) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(async () => {
          const exact = await caches.match(req);
          if (exact) return exact;
          const noQuery = await caches.match(url.pathname);
          if (noQuery) return noQuery;
          if (url.pathname.includes("admin.html")) {
            return caches.match("./admin.html");
          }
          return caches.match("./index.html");
        })
    );
    return;
  }

  // Aset statis (CSS, JS, Icon, Foto Menu): Cache-First + Background Revalidate (Buka 0.1 detik!)
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "./admin.html?pwa=admin";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes("admin.html") && "focus" in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
