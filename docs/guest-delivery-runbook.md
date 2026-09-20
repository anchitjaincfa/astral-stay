# Guest delivery runbook

## Public demo boundary

`/s/demo` and `/s/demo/tonight` contain synthetic examples only. Metadata and response headers request `noindex`; `robots.txt` allows crawlers to read those directives. Never place guest names, live access instructions, phone numbers, or real-time safety claims in these public routes.

## Offline contract

The root layout registers `/sw.js`, so either guide can be the first entry point. One versioned cache (`astral-guest-pack-v2`) owns guest documents and their discovered same-origin Next.js scripts/styles.

- Guide navigations are cache-first. A cached response is returned immediately while a 2.5-second bounded refresh runs in the background.
- The first uncached navigation waits at most 2.5 seconds, then shows the cached offline inspector or an honest 503 message.
- Required scripts, styles, and fonts use stale-while-revalidate after the worker takes control.
- “Save field pack” fetches both guide documents, the fallback, and assets referenced in their HTML.
- “Remove field pack” deletes the entire guest cache.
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
