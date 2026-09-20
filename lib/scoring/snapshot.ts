import { createHash } from "node:crypto";
import type { ScoreSnapshot } from "./types";

type SnapshotContent = Omit<ScoreSnapshot, "contentDigest" | "createdAt">;
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record).sort().filter(key => record[key] !== undefined).map(key => `${JSON.stringify(key)}:${canonicalJson(record[key])}`).join(",")}}`;
}
export function digestSnapshotContent(content: SnapshotContent): `sha256:${string}` {
  return `sha256:${createHash("sha256").update(canonicalJson(content), "utf8").digest("hex")}`;
}
function deepFreeze<T>(value: T): Readonly<T> { if (value && typeof value === "object" && !Object.isFrozen(value)) { Object.freeze(value); Object.values(value as object).forEach(deepFreeze); } return value; }
/** createdAt records the append event but cannot destabilize identity for identical score content. */
export function createSnapshot(content: SnapshotContent, createdAt: ScoreSnapshot["createdAt"]): Readonly<ScoreSnapshot> {
  if (!Number.isFinite(Date.parse(createdAt)) || !Number.isFinite(Date.parse(content.effectiveAt))) throw new RangeError("Snapshot timestamps must be ISO date-times");
  return deepFreeze({ ...content, createdAt, contentDigest: digestSnapshotContent(content) });
}
export function verifySnapshot(snapshot: ScoreSnapshot): boolean {
  const { contentDigest, createdAt: _createdAt, ...content } = snapshot;
  return contentDigest === digestSnapshotContent(content);
}
