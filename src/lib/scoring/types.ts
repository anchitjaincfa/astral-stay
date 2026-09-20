export type Brand<T, Name extends string> = T & { readonly __brand: Name };
export type Score = Brand<number, "Score0To100">;
export type IsoDateTime = Brand<string, "IsoDateTime">;
export interface ModeledRange<Unit extends string = string> { readonly kind: "modeled-range"; readonly low: number; readonly high: number; readonly unit: Unit; readonly model: string; readonly confidence: number; }
export interface MeasuredPoint<Unit extends string = string> { readonly kind: "measured-point"; readonly value: number; readonly unit: Unit; readonly instrument: string; readonly measuredAt: IsoDateTime; readonly precision?: number; }
export type EvidenceTier = "verified-on-site" | "instrument-observed" | "modeled" | "self-reported" | "unknown";
export interface Provenance { readonly sourceId: string; readonly sourceUrl?: string; readonly retrievedAt: IsoDateTime; readonly license?: string; }
export type InputValue<Unit extends string = string> = ModeledRange<Unit> | MeasuredPoint<Unit>;
export interface ScoreInputs { readonly skyBrightness: InputValue<"mag/arcsec²">; readonly cloudCover: InputValue<"percent">; readonly horizonObstruction: InputValue<"percent">; readonly artificialLightDistance: InputValue<"km">; readonly accessReliability: InputValue<"percent">; }
export interface CriterionScore { readonly criterion: keyof ScoreInputs; readonly score: Score; readonly weight: number; readonly evidenceTier: EvidenceTier; readonly explanation: string; }
export interface ScoreResult { readonly algorithmVersion: "1.0.0"; readonly overall: Score; readonly range: readonly [Score, Score]; readonly criteria: readonly CriterionScore[]; readonly evidenceTier: EvidenceTier; readonly caveats: readonly string[]; }
export interface ScoreSnapshot { readonly schemaVersion: "1.0.0"; readonly snapshotId: string; readonly propertyId: string; readonly effectiveAt: IsoDateTime; readonly computedAt: IsoDateTime; readonly inputs: Readonly<ScoreInputs>; readonly provenance: readonly Provenance[]; readonly result: Readonly<ScoreResult>; readonly supersedesSnapshotId?: string; }
