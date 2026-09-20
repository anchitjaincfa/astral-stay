const CORE_CACHE = "astral-guest-core-v4";
const PACK_CACHE = "astral-guest-pack-v4";
const GUIDE_PATHS = ["/s/demo", "/s/demo/tonight"];
const FALLBACK = "/offline";
const DISABLED = "/__astral_guest_pack_disabled__";
const REFRESH_TIMEOUT_MS = 2500;

function boundedRefresh(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REFRESH_TIMEOUT_MS);
  return fetch(request, { signal: controller.signal }).finally(() => clearTimeout(timer));
}

async function disabled() {
  return Boolean(await (await caches.open(CORE_CACHE)).match(DISABLED));
}

async function cacheResponse(cache, key, response) {
  if (response && response.ok) await cache.put(key, response.clone());
  return response;
}

async function documentAndAssets(path, cacheName) {
  const cache = await caches.open(cacheName);
  const response = await fetch(new Request(path, { headers: { Accept: "text/html" } }));
  if (!response.ok) throw new Error(`Could not save ${path}`);
  await cache.put(path, response.clone());
  const html = await response.text();
  const assets = [...html.matchAll(/(?:src|href)=["'](\/_next\/[^"']+)["']/g)].map((match) => match[1]);
  await Promise.all([...new Set(assets)].map(async (asset) => {
    try {
      const assetResponse = await fetch(asset);
      if (assetResponse.ok) await cache.put(asset, assetResponse);
    } catch {}
  }));
}

async function packGuest() {
  const core = await caches.open(CORE_CACHE);
  await core.delete(DISABLED);
  await Promise.all(GUIDE_PATHS.map((path) => documentAndAssets(path, PACK_CACHE)));
}

function notify(client, data) {
  client?.postMessage({ source: "astral-guest", ...data });
}

self.addEventListener("install", (event) => {
  event.waitUntil(documentAndAssets(FALLBACK, CORE_CACHE).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  const current = new Set([CORE_CACHE, PACK_CACHE]);
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith("astral-guest-") && !current.has(key)).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener("message", (event) => {
  const client = event.source;
  const type = event.data?.type;
  if (type === "PACK_STATUS") {
    event.waitUntil(Promise.all([disabled(), caches.open(PACK_CACHE)])
      .then(async ([isDisabled, pack]) => {
        const guides = await Promise.all(GUIDE_PATHS.map((path) => pack.match(path)));
        notify(client, { type: "PACK_STATUS", saved: !isDisabled && guides.every(Boolean), disabled: isDisabled });
      })
      .catch((error) => notify(client, { type: "PACK_ERROR", error: error.message })));
  }
  if (type === "PACK_GUEST") {
    event.waitUntil(packGuest()
      .then(() => notify(client, { type: "PACK_DONE" }))
      .catch((error) => notify(client, { type: "PACK_ERROR", error: error.message || "Save failed." })));
  }
  if (type === "REMOVE_GUEST") {
    event.waitUntil(caches.delete(PACK_CACHE)
      .then(async () => {
        const core = await caches.open(CORE_CACHE);
        await core.put(DISABLED, new Response("disabled"));
        notify(client, { type: "PACK_REMOVED" });
      })
      .catch((error) => notify(client, { type: "PACK_ERROR", error: error.message })));
  }
});

async function offlineShell() {
  return (await (await caches.open(CORE_CACHE)).match(FALLBACK)) || new Response(
    "Offline. No saved guide is available on this device.",
    { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}

async function guideNavigation(request, event) {
  if (await disabled()) {
    try { return await fetch(request); } catch { return offlineShell(); }
  }
  const pack = await caches.open(PACK_CACHE);
  const path = new URL(request.url).pathname;
  const cached = await pack.match(path);
  if (cached) {
    event.waitUntil(boundedRefresh(request).then((response) => cacheResponse(pack, path, response)).catch(() => {}));
    return cached;
  }
  try { return await cacheResponse(pack, path, await fetch(request)); } catch { return offlineShell(); }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate" && GUIDE_PATHS.includes(url.pathname)) {
    event.respondWith(guideNavigation(request, event));
    return;
  }
  if (url.pathname.startsWith("/_next/") && ["script", "style", "font"].includes(request.destination)) {
    event.respondWith((async () => {
      const core = await caches.open(CORE_CACHE);
      const coreHit = await core.match(request);
      if (await disabled()) return coreHit || fetch(request);
      const pack = await caches.open(PACK_CACHE);
      const hit = (await pack.match(request)) || coreHit;
      if (hit) {
        event.waitUntil(boundedRefresh(request).then((response) => cacheResponse(pack, request, response)).catch(() => {}));
        return hit;
      }
      return fetch(request).then((response) => cacheResponse(pack, request, response));
    })());
  }
});
