# Guest delivery runbook

## Public demo boundary

`/s/demo` and `/s/demo/tonight` contain synthetic examples only. Metadata and response headers request `noindex`; `robots.txt` allows crawlers to read those directives. Never place guest names, live access instructions, phone numbers, or real-time safety claims in these public routes.

## Offline contract

The root layout registers `/sw.js`, so either guide can be the first entry point. A persistent core cache (`astral-guest-core-v5`) owns the offline status shell and its assets. A separate removable pack (`astral-guest-pack-v5`) owns the two guest guides and their discovered same-origin Next.js scripts/styles.

- Guide navigations are cache-first. A cached response is returned immediately while a 2.5-second bounded refresh runs in the background.
- A first uncached guide uses an ordinary network fetch; it is never labeled offline merely because the connection is slow. Only background refreshes of already-cached content use the 2.5-second bound.
- Required scripts, styles, and fonts use stale-while-revalidate after the worker takes control.
- “Save field pack” records durable opt-in in the non-versioned preferences cache, repairs the fallback core, and fetches both guide documents plus referenced assets. Ordinary browsing never marks a pack saved or writes guide responses into the pack.
- “Remove field pack” deletes the removable pack and writes an opt-out marker in the persistent core cache. The truthful offline status shell remains available, while browsing cannot silently rebuild guest guides until the guest explicitly saves again.
- Saved content can be stale. Live weather, restrictions, closures, and emergency details are explicitly out of scope.

## Release check

1. Open `/s/demo` and verify the banner labels the experience synthetic and non-live.
2. Confirm amber is the default and the red-light control is opt-in and keyboard operable.
3. Open `/s/demo/tonight` directly in a fresh browser and verify `/sw.js` registers.
4. Save the field pack, switch DevTools offline, hard-navigate to each guide, and verify both render.
5. Remove the pack, stay offline, and verify the fallback reports that no guide is saved.
6. Test keyboard focus, 200% zoom, reduced-motion mode, and a screen reader status announcement.
7. Confirm `X-Robots-Tag`, CSP, permissions policy, referrer policy, and nosniff headers.
8. Increment the cache constant for any materially incompatible offline update.
