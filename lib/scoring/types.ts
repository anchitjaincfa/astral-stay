export type ScoreFactor = "sky" | "quiet" | "wild" | "stewardship";
export type EvidenceTier = "verified-on-site" | "instrument-observed" | "modeled" | "self-reported" | "unknown";
export type IsoDateTime = string & { readonly __isoDateTime: unique symbol };
export type Score = number & { readonly __score0To100: unique symbol };

export interface ModeledRange {
  readonly kind: "modeled-range";
  readonly low: number;
  readonly high: number;
  readonly model: string;
  readonly confidence: number;
  readonly evidenceTier: Extract<EvidenceTier, "modeled" | "self-reported" | "unknown">;
}
export interface MeasuredPoint {
  readonly kind: "measured-point";
  readonly value: number;
  readonly instrument: string;
  readonly measuredAt: IsoDateTime;
  readonly evidenceTier: Extract<EvidenceTier, "verified-on-site" | "instrument-observed">;
}
export type FactorInput = ModeledRange | MeasuredPoint;
export type ScoreInputs = Readonly<Record<ScoreFactor, FactorInput>>;

export interface CriterionScore {
  readonly factor: ScoreFactor;
  readonly score: Score;
  readonly interval: readonly [Score, Score];
  readonly weight: number;
  readonly evidenceTier: EvidenceTier;
}
export interface ScoreResult {
  readonly algorithmVersion: "1.0.0";
  readonly overall: Score;
  readonly interval: readonly [Score, Score];
  readonly criteria: readonly CriterionScore[];
  readonly weakestEvidence: EvidenceTier;
  readonly caveats: readonly string[];
}
export interface Provenance {
  readonly sourceId: string;
  readonly retrievedAt: IsoDateTime;
  readonly sourceUrl?: string;
  readonly license?: string;
}
/** `createdAt` is operational metadata and intentionally excluded from contentDigest. */
export interface ScoreSnapshot {
  readonly schemaVersion: "1.0.0";
  readonly contentDigest: `sha256:${string}`;
  readonly propertyId: string;
  readonly effectiveAt: IsoDateTime;
  readonly createdAt: IsoDateTime;
  readonly inputs: ScoreInputs;
  readonly provenance: readonly Provenance[];
  readonly result: ScoreResult;
  readonly supersedesDigest?: `sha256:${string}`;
}
