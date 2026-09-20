# Snapshot schema and migrations

Schema and algorithm versions evolve independently. Stored snapshots are append-only. Corrections create new content and set `supersedesDigest`; they never mutate history.

The content digest is SHA-256 over an explicit allowlist: schema version, property ID, effective time, inputs, provenance, result, and optional supersession. Serialization recursively sorts plain-object keys and preserves array order. Undefined, non-finite numbers, sparse arrays, cycles, and non-JSON/non-plain values are rejected rather than omitted or coerced. `contentDigest`, `createdAt`, and unknown spread properties are never selected, so spreading a prior snapshot into a correction cannot contaminate identity. `createdAt` remains operational append metadata; identical content has the same identity regardless of ingest time. Hashed content is cloned and recursively frozen without freezing caller-owned values.

Recommended storage columns: `content_digest` primary key, `property_id`, `effective_at`, `created_at`, `schema_version`, `algorithm_version`, `supersedes_digest`, and complete JSON payload. Index `(property_id, effective_at desc)`. Enforce append-only permissions and verify the digest on read/export.

Migration order: deploy dual reader; add query columns; backfill columns without rewriting snapshot JSON; deploy a new writer; compare digests/counts; switch reads; retire the old writer after rollback. Algorithm changes create new snapshots under the new algorithm version rather than reinterpret old scores.
