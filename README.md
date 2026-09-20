# Astral Stay

A private, offline-ready guest field guide for dark-sky stays.

## Guest demo

- `/s/demo` — arrival preflight and offline field-pack download
- `/s/demo/tonight` — amber-first night guide and stow-phone ritual
- `/offline` — resilient connectivity fallback

No account, analytics, geolocation, camera, or microphone permissions are required. Demo routes emit `noindex` metadata and deployment-wide `X-Robots-Tag` protection. Security headers are defined in `next.config.mjs`.

## Run and verify

```bash
npm install
npm run typecheck
npm run build
npm run dev
```

Open `http://localhost:3000/s/demo`. To verify offline behavior, load both demo screens once, choose **Save offline pack**, then enable browser offline mode and revisit them.

## Deployment runbook

1. Import this private repository into Vercel.
2. Keep Preview Deployment Protection enabled for non-production branches.
3. Deploy; no environment variables are required for the demo.
4. Confirm `/s/demo`, `/s/demo/tonight`, `/offline`, and `/sw.js` return successfully.
5. Confirm response headers include CSP, `X-Robots-Tag`, `X-Content-Type-Options`, and `Referrer-Policy`.
6. Test keyboard focus, reduced motion, 200% zoom, and offline reload on a real phone.

The service worker intentionally caches only same-origin GET responses. Increment `CACHE` in `public/sw.js` whenever offline content changes materially.

## Roadmap

- Signed, expiring stay links backed by server-side authorization
- Host-authored arrival details and emergency contacts
- Weather/stargazing freshness timestamps with cached last-known values
- Install icons and native share/install prompts
- Automated accessibility, Lighthouse, and Playwright offline tests
- Cache eviction on checkout and encrypted-at-rest guest data
