# Score schema and migration policy

Current schema: `1.0.0`. Current algorithm: `1.0.0`. They version independently.

- Patch: clarifications or compatible optional fields; existing readers remain valid.
- Minor: additive fields or evidence types with backward-compatible defaults.
- Major: field meaning, units, required fields, or discriminated-union changes.

Storage should enforce unique `snapshotId`, an index on `(propertyId, effectiveAt desc)`, and append-only permissions. Persist the complete JSON snapshot plus query columns; do not reconstruct old scores using current code.

Migration sequence: deploy dual-reader → backfill only normalized query columns → deploy dual-writer if required → verify hashes and record counts → switch reader → retire old writer after rollback window. Never rewrite an existing snapshot. If source data was wrong, publish a superseding snapshot. If an algorithm changed, recompute into a new snapshot with the new algorithm version.

Example relational shape:

```sql
create table score_snapshots (
  snapshot_id text primary key,
  property_id text not null,
  schema_version text not null,
  algorithm_version text not null,
  effective_at timestamptz not null,
  computed_at timestamptz not null,
  supersedes_snapshot_id text references score_snapshots(snapshot_id),
  payload jsonb not null,
  created_at timestamptz not null default now()
);
create index score_property_effective on score_snapshots(property_id, effective_at desc);
```
