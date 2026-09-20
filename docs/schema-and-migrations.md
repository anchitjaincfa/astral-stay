# Snapshot schema and migrations

Schema and algorithm versions evolve independently. Stored snapshots are append-only. Corrections create new content and set `supersedesDigest`; they never mutate history.

The content digest is SHA-256 over a recursively key-sorted JSON serialization of schema version, property ID, effective time, inputs, provenance, result, and optional supersession. Undefined object members are omitted. Arrays preserve order. `contentDigest` cannot hash itself. `createdAt` is operational append metadata and is deliberately excluded, so identical content has the same identity regardless of ingest time. No field included in the digest may be mutated after creation; the implementation deep-freezes returned snapshots.

Recommended storage columns: `content_digest` primary key, `property_id`, `effective_at`, `created_at`, `schema_version`, `algorithm_version`, `supersedes_digest`, and complete JSON payload. Index `(property_id, effective_at desc)`. Enforce append-only permissions and verify the digest on read/export.

Migration order: deploy dual reader; add query columns; backfill columns without rewriting snapshot JSON; deploy a new writer; compare digests/counts; switch reads; retire the old writer after rollback. Algorithm changes create new snapshots under the new algorithm version rather than reinterpret old scores.
