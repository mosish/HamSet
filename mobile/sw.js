const prefix = "hamset-" + self.registration.scope + "-",
  cacheName = prefix + "c99cd0695fa2357d";
const files = [
  "index.html",
  "manifest.webmanifest",
  "icon192.png",
  "icon512.png",
  "icon180.png",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(
          files.map(
            (f) =>
              new Request(new URL(f, self.registration.scope), {
                cache: "reload",
              }),
          ),
        ),
      ),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    !url.href.startsWith(self.registration.scope)
  )
    return;
  const path =
    url.pathname.slice(new URL(self.registration.scope).pathname.length) ||
    "index.html";
  if (files.includes(path))
    e.respondWith(
      caches
        .open(cacheName)
        .then(
          async (cache) =>
            (await cache.match(new URL(path, self.registration.scope))) ||
            fetch(e.request),
        ),
    );
});
