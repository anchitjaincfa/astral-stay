const CORE_CACHE = "astral-guest-core-v6";
const PACK_CACHE = "astral-guest-pack-v6";
const PREFS_CACHE = "astral-guest-prefs";
const ENABLED = "/__astral_guest_pack_enabled_v6__";
const GUIDE_PATHS = ["/s/demo", "/s/demo/tonight"];
const FALLBACK = "/offline";
const REFRESH_TIMEOUT_MS = 2500;
let packGeneration = 0;

function boundedRefresh(request) { const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), REFRESH_TIMEOUT_MS); return fetch(request, { signal: controller.signal }).finally(() => clearTimeout(timer)); }
async function packEnabled() { return Boolean(await (await caches.open(PREFS_CACHE)).match(ENABLED)); }
function assertGeneration(generation) { if (generation !== null && generation !== packGeneration) throw new Error("Pack operation superseded"); }
async function documentAndAssets(path, cacheName, generation = null) { const cache = await caches.open(cacheName); const response = await fetch(new Request(path, { headers: { Accept: "text/html" } })); if (!response.ok) throw new Error(`Could not save ${path}`); assertGeneration(generation); await cache.put(path, response.clone()); const html = await response.text(); const assets = [...html.matchAll(/(?:src|href)=["'](\/_next\/[^"']+)["']/g)].map((match) => match[1]); await Promise.all([...new Set(assets)].map(async (asset) => { try { const assetResponse = await fetch(asset); assertGeneration(generation); if (assetResponse.ok) await cache.put(asset, assetResponse); } catch (error) { if (generation !== null && generation !== packGeneration) throw error; } })); }
async function repairCore() { await documentAndAssets(FALLBACK, CORE_CACHE); }
async function packGuest() { const generation = ++packGeneration; await repairCore(); await Promise.all(GUIDE_PATHS.map((path) => documentAndAssets(path, PACK_CACHE, generation))); assertGeneration(generation); await (await caches.open(PREFS_CACHE)).put(ENABLED, new Response("enabled")); }
async function writePackIfCurrent(cache, key, response, generation) { if (generation !== packGeneration || !(await packEnabled())) return response; if (response?.ok) await cache.put(key, response.clone()); return response; }
function notify(client, data) { client?.postMessage({ source: "astral-guest", ...data }); }

self.addEventListener("install", (event) => event.waitUntil(repairCore().catch(() => {}).then(() => self.skipWaiting())));
self.addEventListener("activate", (event) => { const current = new Set([CORE_CACHE, PACK_CACHE, PREFS_CACHE]); event.waitUntil(caches.keys().then(async (keys) => { const obsolete = keys.filter((key) => key.startsWith("astral-guest-") && !current.has(key)); await Promise.all(obsolete.map((key) => caches.delete(key))); if (obsolete.some((key) => key.includes("pack-"))) { const prefs = await caches.open(PREFS_CACHE); const prefKeys = await prefs.keys(); await Promise.all(prefKeys.filter((request) => new URL(request.url).pathname.startsWith("/__astral_guest_pack_enabled_") && new URL(request.url).pathname !== ENABLED).map((request) => prefs.delete(request))); } }).then(() => repairCore().catch(() => {})).then(() => self.clients.claim())); });
self.addEventListener("message", (event) => { const client = event.source; const type = event.data?.type;
  if (type === "PACK_STATUS") event.waitUntil(Promise.all([packEnabled(), caches.open(PACK_CACHE)]).then(async ([enabled, pack]) => { const guides = await Promise.all(GUIDE_PATHS.map((path) => pack.match(path))); notify(client, { type: "PACK_STATUS", saved: enabled && guides.every(Boolean), enabled }); }).catch((error) => notify(client, { type: "PACK_ERROR", error: error.message })));
  if (type === "PACK_GUEST") event.waitUntil(packGuest().then(() => notify(client, { type: "PACK_DONE" })).catch((error) => { if (error.message !== "Pack operation superseded") notify(client, { type: "PACK_ERROR", error: error.message || "Save failed." }); }));
  if (type === "REMOVE_GUEST") { packGeneration += 1; event.waitUntil(Promise.all([caches.delete(PACK_CACHE), caches.open(PREFS_CACHE).then((prefs) => prefs.delete(ENABLED))]).then(async () => { await caches.delete(PACK_CACHE); notify(client, { type: "PACK_REMOVED" }); }).catch((error) => notify(client, { type: "PACK_ERROR", error: error.message }))); }
});

async function offlineShell() { return (await (await caches.open(CORE_CACHE)).match(FALLBACK)) || new Response("Offline. No saved guide is available on this device.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }); }
async function guideNavigation(request, event) { if (!(await packEnabled())) { try { const response = await fetch(request); event.waitUntil(repairCore().catch(() => {})); return response; } catch { return offlineShell(); } } const generation = packGeneration; const pack = await caches.open(PACK_CACHE); const path = new URL(request.url).pathname; const cached = await pack.match(path); if (cached) { event.waitUntil(boundedRefresh(request).then((response) => writePackIfCurrent(pack, path, response, generation)).catch(() => {})); return cached; } try { return await writePackIfCurrent(pack, path, await fetch(request), generation); } catch { return offlineShell(); } }
async function guestAssetRequest(event) { const referrer = event.request.referrer; if (referrer) { const path = new URL(referrer).pathname; if (path === FALLBACK || GUIDE_PATHS.includes(path)) return true; } if (event.clientId) { const client = await self.clients.get(event.clientId); if (client) { const path = new URL(client.url).pathname; return path === FALLBACK || GUIDE_PATHS.includes(path); } } return false; }

self.addEventListener("fetch", (event) => { const request = event.request; if (request.method !== "GET") return; const url = new URL(request.url); if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate" && GUIDE_PATHS.includes(url.pathname)) { event.respondWith(guideNavigation(request, event)); return; }
  if (url.pathname.startsWith("/_next/") && ["script", "style", "font"].includes(request.destination)) event.respondWith((async () => { if (!(await guestAssetRequest(event))) return fetch(request); const core = await caches.open(CORE_CACHE); const coreHit = await core.match(request); if (!(await packEnabled())) return coreHit || fetch(request); const generation = packGeneration; const pack = await caches.open(PACK_CACHE); const hit = (await pack.match(request)) || coreHit; if (hit) { event.waitUntil(boundedRefresh(request).then((response) => writePackIfCurrent(pack, request, response, generation)).catch(() => {})); return hit; } return fetch(request).then((response) => writePackIfCurrent(pack, request, response, generation)); })());
});
