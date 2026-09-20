# Guest delivery runbook

## Public demo boundary

`/s/demo` and `/s/demo/tonight` contain synthetic examples only. Metadata and response headers request `noindex`; `robots.txt` allows crawlers to read those directives. Never place guest names, live access instructions, phone numbers, or real-time safety claims in these public routes.

## Offline contract

The root layout registers `/sw.js`, so either guide can be the first entry point. A persistent core cache (`astral-guest-core-v6`) automatically stores only the minimal offline status shell and its assets. A separate removable pack (`astral-guest-pack-v6`) stores the two guest guides and their discovered same-origin Next.js assets only after explicit Save.

- Without opt-in, guide navigation is network-only and never writes a guide response to the pack. Network failure may return the minimal cached status shell.
- With opt-in, guide navigation is cache-first. Cached content is returned immediately while a 2.5-second bounded refresh runs in the background.
- A first uncached guide uses an ordinary network fetch; it is never labeled offline merely because the connection is slow.
- “Save field pack” repairs the fallback core, fetches both guide documents and referenced assets, then records a version-specific ENABLED key in the non-versioned preferences cache.
- Absence of that ENABLED key is opt-out. Removing a pack deletes its content and ENABLED key; there is no opt-out marker in the core cache.
- The ENABLED key includes the pack version, so an old preference cannot authorize writes to a newer or missing pack. Activation also removes superseded version keys when it deletes old packs.
- Every background write rechecks the current operation generation and ENABLED preference. Removal invalidates in-flight writes and deletes the pack again after preference removal.
- Runtime Next.js asset caching is limited to guest/offline request contexts and requires explicit opt-in, except reads from the minimal core needed to render its status shell.
- Saved content can be stale. Live weather, restrictions, closures, and emergency details always require authoritative current sources.

## Release check

1. Open `/s/demo` and verify the banner labels the experience synthetic and non-live.
2. Confirm amber is the default and the red-light control is opt-in and keyboard operable.
3. In a fresh browser, browse both guides without choosing Save; confirm `PACK_STATUS` remains unsaved and the pack contains no guides.
4. Choose Save, switch DevTools offline, hard-navigate to each guide, and verify both render.
5. Trigger Remove during a throttled background refresh; verify the pack remains deleted and the focused control stays mounted.
6. Stay offline after removal and verify the minimal status shell reports that no guide is saved.
7. Test keyboard focus, 200% zoom, reduced-motion mode, and screen-reader status announcements.
8. Confirm `X-Robots-Tag`, CSP, permissions policy, referrer policy, and nosniff headers.
9. Increment the core, pack, and ENABLED-key versions for materially incompatible offline updates.
