// Bump the cache revision if the artwork changes without a new URL.
const prefix = "milanesa-art-" + self.registration.scope + "-",
  version = prefix + "044";
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== version) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (
    req.method !== "GET" ||
    req.destination !== "image" ||
    !req.url.startsWith(self.registration.scope) ||
    !/^[a-z0-9_-]+\.webp\?v=(013|028)$/i.test(
      req.url.slice(self.registration.scope.length),
    )
  )
    return;
  event.respondWith(
    (async () => {
      let cache;
      try {
        cache = await caches.open(version);
        if (req.cache !== "reload" && req.cache !== "no-cache") {
          const found = await cache.match(req);
          if (found) return found;
        }
      } catch {}
      const result = await fetch(req);
      if (
        cache &&
        result.status === 200 &&
        result.headers.get("content-type")?.startsWith("image/")
      ) {
        const save = cache.put(req, result.clone()).catch(() => {});
        event.waitUntil(save);
      }
      return result;
    })(),
  );
});
