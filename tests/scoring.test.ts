import { describe, expect, it } from "vitest";
import { canonicalJson, computeScore, createSnapshot, digestSnapshotContent, SCORE_WEIGHTS, verifySnapshot, type IsoDateTime, type ScoreFactor, type ScoreInputs } from "../lib/scoring";
const at = "2026-01-01T00:00:00.000Z" as IsoDateTime;
const input = (value: number) => ({ kind: "measured-point" as const, value, instrument: "test-fixture", measuredAt: at, evidenceTier: "instrument-observed" as const });
const baseline = (): ScoreInputs => ({ sky: input(50), quiet: input(50), wild: input(50), stewardship: input(50) });
describe("score engine", () => {
  it("has finite normalized weights", () => expect(Object.values(SCORE_WEIGHTS).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12));
  it("is monotonic for every positive factor", () => { const base = computeScore(baseline()).overall; for (const factor of Object.keys(SCORE_WEIGHTS) as ScoreFactor[]) { const improved = { ...baseline(), [factor]: input(51) }; expect(computeScore(improved).overall).toBeGreaterThan(base); } });
  it("keeps modeled intervals ordered and clamped", () => { const modeled = Object.fromEntries((Object.keys(SCORE_WEIGHTS) as ScoreFactor[]).map(f => [f, { kind: "modeled-range", low: 0, high: 100, model: "fixture", confidence: .5, evidenceTier: "modeled" }])) as unknown as ScoreInputs; const result = computeScore(modeled); expect(result.interval).toEqual([0, 100]); expect(result.interval[0]).toBeLessThanOrEqual(result.overall); expect(result.overall).toBeLessThanOrEqual(result.interval[1]); });
  it.each([NaN, Infinity, -1, 101])("rejects invalid point %s", value => expect(() => computeScore({ ...baseline(), sky: input(value) })).toThrow(RangeError));
  it("rejects inverted modeled bounds", () => expect(() => computeScore({ ...baseline(), sky: { kind: "modeled-range", low: 80, high: 20, model: "bad", confidence: .8, evidenceTier: "modeled" } })).toThrow(RangeError));
});
describe("snapshot identity", () => {
  const content = { schemaVersion: "1.0.0" as const, propertyId: "stay_1", effectiveAt: at, inputs: baseline(), provenance: [], result: computeScore(baseline()) };
  it("canonicalizes object key order", () => expect(canonicalJson({ b: 2, a: 1 })).toBe(canonicalJson({ a: 1, b: 2 })));
  it("is deterministic and excludes operational createdAt", () => { const a = createSnapshot(content, "2026-01-02T00:00:00Z" as IsoDateTime); const b = createSnapshot(content, "2026-02-02T00:00:00Z" as IsoDateTime); expect(a.contentDigest).toBe(b.contentDigest); expect(a.contentDigest).toBe(digestSnapshotContent(content)); expect(verifySnapshot(a)).toBe(true); expect(Object.isFrozen(a.inputs.sky)).toBe(true); });
});
