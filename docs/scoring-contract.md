# Scoring contract and audit

Version 1 combines the existing product factors: sky 40%, quiet 30%, wild access 20%, and stewardship 10%. Each input is already normalized to 0–100 and is positive-direction: a larger factor is always better. The total is the weighted mean.

## Audit invariants

- Every numeric input must be finite. Points and both range endpoints must be within 0–100.
- Modeled bounds are ordered; confidence is finite and within 0–1.
- Weights are finite, non-negative, and sum to one. The engine checks this at runtime.
- Every factor is an identity transform, so increasing one input while fixing the others cannot decrease the result. Tests exercise all four factors independently.
- Endpoint propagation yields an ordered, clamped interval containing the midpoint score.
- Modeled ranges and measured points are distinct discriminated types. They cannot be silently substituted.
- Aggregate evidence reports the weakest tier; evidence never increases a numerical score.

`algorithmVersion` changes whenever weighting or semantic behavior changes. It is server-owned, not a client input.

## Trust boundary

`POST /api/scores` is an explicitly non-publishing preview. It accepts all four factors only as modeled ranges with `modeled`, `self-reported`, or `unknown` evidence. It rejects algorithm-version and publish controls plus any claim of measured or verified evidence. It returns `preview: true` and `persisted: false`. Production publishing must live behind authenticated server code, validate evidence against trusted ingestion records, rate-limit, cap request bodies independently of the optional Content-Length header, and write append-only snapshots.

## Astronomy honesty

Moon illumination uses a fixed synodic period around a reference new moon. Twilight uses a NOAA-style solar crossing approximation. Both are itinerary hints, not an ephemeris. They omit terrain, local horizon, atmospheric variability, and fine perturbations; never use them for navigation, safety, occultations, or scientific timing. A missing polar crossing returns `null`.
