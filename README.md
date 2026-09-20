# Astral Stay

Verified stargazing stays, property-level sky scoring, and offline guest field guides.

## Score engine

The framework-independent TypeScript engine lives in `src/lib/scoring`. It distinguishes modeled ranges from measured points, carries evidence/provenance, propagates uncertainty, and produces immutable versioned snapshots. `src/server/score-service.ts` is the persistence boundary; `src/app/api/scores/route.ts` is the UI-facing preview contract.

```bash
npm install
npm test
npm run typecheck
```

See `docs/scoring-contract.md`, `docs/schema-and-migrations.md`, and `docs/adr/0001-score-trust-and-security.md` before changing the algorithm or publishing path.
