const CACHE_NAME = "pigmentfan-v1-20261227";
const PRECACHE = [
  "/",
  "/color-palette-generator",
  "/image-color-picker",
  "/hex-color-picker",
  "/rgb-color-picker",
  "/color-contrast-checker",
  "/color-wheel",
  "/gradient-generator",
  "/pastel-color-palette",
  "/shades-and-tints",
  "/about",
  "/privacy",
  "/assets/styles.css",
  "/src/color.js",
  "/src/card.js",
  "/src/app.js",
  "/favicon.svg",
  "/manifest.webmanifest",
  "/fonts/syne-latin-700-normal.woff2",
  "/fonts/work-sans-latin-400-normal.woff2",
  "/fonts/work-sans-latin-500-normal.woff2",
  "/fonts/work-sans-latin-600-normal.woff2",
  "/fonts/work-sans-latin-700-normal.woff2",
  "/fonts/ibm-plex-mono-latin-500-normal.woff2",
  "/fonts/ibm-plex-mono-latin-600-normal.woff2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_vercel/")) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      });
    })
  );
});
