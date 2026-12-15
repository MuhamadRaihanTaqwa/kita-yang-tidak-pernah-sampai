const VERSION = "r-memoirs-v37";
const SHELL_CACHE = `${VERSION}-shell`;
const PAGE_CACHE = `${VERSION}-pages`;
const ROOT = new URL(self.registration.scope);

const SHELL_URLS = [
  ROOT.href,
  new URL("offline.html", ROOT).href,
  new URL("manifest.webmanifest", ROOT).href,
  new URL("pwa.js", ROOT).href,
  new URL("pwa.css", ROOT).href,
  new URL("icons/icon-192.png", ROOT).href,
  new URL("icons/icon-512.png", ROOT).href,
  new URL("icons/icon-maskable-512.png", ROOT).href,
  new URL("icons/apple-touch-icon.png", ROOT).href
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(cache => cache.addAll(SHELL_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter(key => key.startsWith("r-memoirs-") &&
        key !== SHELL_CACHE && key !== PAGE_CACHE)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

async function cacheNavigation(request, response) {
  if (!response || !response.ok || response.type === "opaque") return;
  const cache = await caches.open(PAGE_CACHE);
  const url = new URL(request.url);
  await cache.put(request, response.clone());

  // Keep directory and index.html aliases together for GitHub Pages routes.
  if (url.pathname.endsWith("/index.html")) {
    const directoryUrl = new URL("./", url);
    await cache.put(directoryUrl.href, response.clone());
  } else if (url.pathname.endsWith("/")) {
    const indexUrl = new URL("index.html", url);
    await cache.put(indexUrl.href, response.clone());
  }
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const pageCache = await caches.open(PAGE_CACHE);
      const cached = await pageCache.match(request, {ignoreSearch: true});

      try {
        const response = await fetch(request);
        if (response && response.ok) {
          event.waitUntil(
            cacheNavigation(request, response.clone()).catch(() => {})
          );
        }
        return response;
      } catch (error) {
        if (cached) return cached;
        const shell = await caches.open(SHELL_CACHE);
        return await shell.match(new URL("offline.html", ROOT).href) ||
          new Response("R. / Memoirs sedang offline.", {
            status: 503,
            headers: {"Content-Type": "text/plain; charset=utf-8"}
          });
      }
    })());
    return;
  }

  // Same-origin app shell resources: cache first, then update from network.
  if (url.pathname.startsWith(ROOT.pathname)) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && response.ok && response.type === "basic") {
          const cache = await caches.open(SHELL_CACHE);
          event.waitUntil(cache.put(request, response.clone()).catch(() => {}));
        }
        return response;
      } catch (error) {
        return new Response("", {status: 504, statusText: "Offline"});
      }
    })());
  }
});
