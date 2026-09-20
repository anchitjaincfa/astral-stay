# ADR 0001: Score trust and security

Status: accepted.

## Decision

Treat scores as auditable claims. Preserve modeled ranges and measured points as separate discriminated types; attach evidence and provenance; publish immutable content-addressed snapshots; keep scoring pure and deterministic. Display uncertainty and freshness next to—not hidden behind—the headline score.

## Threat model and controls

- Host manipulation: no client-side publishing; require authenticated, authorized server writes and reviewer workflow for verified status.
- Fabricated measurements: record instrument, timestamp, precision, source ID, and retrieval time; reserve `verified-on-site` for controlled review.
- Replay/staleness: effective/computed timestamps and freshness UI; reject implausible future timestamps at ingestion.
- Tampering: verify snapshot content hash at read/export; database append-only role; audit supersession links.
- Injection/abuse: runtime schema validation, request-size limits, rate limiting, generic errors, `nosniff`, and strict allowed units. The sample route demonstrates only the UI contract and must not publish.
- Availability: cache immutable snapshots by ID; cap arrays and strings before hashing; time-bound external enrichment.
- Privacy: property coordinates may expose sensitive locations. Serve rounded/public coordinates separately, minimize retained user data, and redact private source URLs.
- Supply chain: lock dependencies, enable automated vulnerability alerts, least-privilege deployment tokens, and secret scanning.

## Consequences

The model is explainable and historical results remain reproducible. Storage grows append-only and correction requires supersession. Scores with weak evidence may still be numerically high, so the UI must never omit the evidence badge or uncertainty range.
