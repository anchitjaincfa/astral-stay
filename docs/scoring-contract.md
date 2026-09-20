# Scoring contract v1

Astral Stay scores are decision aids, not guarantees of weather or visibility. The public score is 0–100 and is accompanied by an uncertainty range, per-criterion explanations, evidence tier, algorithm version, and source provenance.

## Inputs and monotonicity

| Criterion | Weight | Better direction | Normalization |
|---|---:|---|---|
| Sky brightness (mag/arcsec²) | 35% | higher | 17→0, 22→100 |
| Cloud cover (%) | 20% | lower | 100−x |
| Horizon obstruction (%) | 15% | lower | 100−x |
| Distance from artificial light (km) | 15% | higher | 0→0, 50→100 |
| Access reliability (%) | 15% | higher | identity |

Each transform is monotonic and clamped. Overall is the weighted mean. A modeled range is scored at its midpoint, while endpoint propagation produces the displayed score range. A measured point remains a point; it is never silently promoted from a model or represented with false precision.

Evidence tiers from strongest to weakest are `verified-on-site`, `instrument-observed`, `modeled`, `self-reported`, and `unknown`. The aggregate conservatively inherits the weakest input tier. Evidence tier does not inflate the score; it describes trust separately.

## Snapshot behavior

Snapshots are append-only and identified by a SHA-256 digest over canonical content. Corrections create a new snapshot with `supersedesSnapshotId`; they do not mutate history. Consumers should display `algorithmVersion`, effective date, uncertainty, and caveats. Recomputations under a new algorithm create a new snapshot.

## Astronomy limits

Moon phase uses a fixed synodic cycle referenced to a known new moon. Twilight uses a NOAA-style solar crossing approximation. These are appropriate for itinerary hints, commonly within minutes at mid-latitudes, but omit terrain, refraction variability, precise lunar perturbations, and local weather. Polar no-crossing returns `null`. Never use these functions for navigation, safety, occultations, or scientific observation timing; production may replace them with a vetted ephemeris while retaining the interface and provenance.
