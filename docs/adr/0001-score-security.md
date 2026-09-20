# ADR 0001: Evidence and score security

Status: accepted.

Scores are auditable claims. The system separates numerical quality from trust, preserves modeled uncertainty, and uses immutable content identity. Verified tiers may only originate in authenticated server workflows tied to review records; the public preview cannot create measurements, publish, select algorithms, or elevate evidence.

Threats and controls include: fabricated host evidence (server verification and provenance), stale/replayed claims (effective timestamps and freshness UI), tampering (digest verification and append-only storage), oversized or malformed input (runtime validation, reverse-proxy/body limits, rate limiting), private location leakage (serve rounded public coordinates), and supply-chain compromise (lockfiles, least-privilege tokens, dependency review and secret scanning).

Consumers must show score interval, evidence tier, algorithm version, effective date, and caveats beside the headline score. A high score with weak evidence must never visually resemble a verified measurement.
