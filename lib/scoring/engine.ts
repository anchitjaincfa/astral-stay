import type { CriterionScore, EvidenceTier, FactorInput, Score, ScoreFactor, ScoreInputs, ScoreResult } from "./types";
export const SCORE_WEIGHTS: Readonly<Record<ScoreFactor, number>> = Object.freeze({ sky: .4, quiet: .3, wild: .2, stewardship: .1 });
const FACTORS = Object.freeze(Object.keys(SCORE_WEIGHTS) as ScoreFactor[]);
const EVIDENCE_RANK: Readonly<Record<EvidenceTier, number>> = Object.freeze({ "verified-on-site": 5, "instrument-observed": 4, modeled: 3, "self-reported": 2, unknown: 1 });
const MODELED_EVIDENCE: readonly EvidenceTier[] = ["modeled", "self-reported", "unknown"];
const MEASURED_EVIDENCE: readonly EvidenceTier[] = ["verified-on-site", "instrument-observed"];
const clampScore = (value: number): Score => Math.min(100, Math.max(0, value)) as Score;
function assertWeights(): void { const weights=Object.values(SCORE_WEIGHTS); if(weights.some(w=>!Number.isFinite(w)||w<0)||Math.abs(weights.reduce((a,b)=>a+b,0)-1)>Number.EPSILON*8) throw new Error("Score weights must be finite, non-negative, and sum to 1"); }
function validateInput(factor: ScoreFactor, candidate: unknown): asserts candidate is FactorInput {
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) throw new RangeError(`${factor} must be a factor input object`);
  const input = candidate as Record<string, unknown>;
  if (input.kind === "measured-point") {
    if (typeof input.evidenceTier !== "string" || !MEASURED_EVIDENCE.includes(input.evidenceTier as EvidenceTier)) throw new RangeError(`${factor}: measured-point requires measured evidence`);
    if (typeof input.value !== "number" || !Number.isFinite(input.value) || input.value < 0 || input.value > 100) throw new RangeError(`${factor}.value must be finite and within 0..100`);
    if (typeof input.instrument !== "string" || !input.instrument.trim() || typeof input.measuredAt !== "string" || !Number.isFinite(Date.parse(input.measuredAt))) throw new RangeError(`${factor} measurement metadata is invalid`);
    return;
  }
  if (input.kind === "modeled-range") {
    if (typeof input.evidenceTier !== "string" || !MODELED_EVIDENCE.includes(input.evidenceTier as EvidenceTier)) throw new RangeError(`${factor}: modeled-range cannot claim measured evidence`);
    const numbers = [input.low, input.high, input.confidence];
    if (!numbers.every(value => typeof value === "number" && Number.isFinite(value)) || (input.low as number) < 0 || (input.high as number) > 100 || (input.low as number) > (input.high as number) || (input.confidence as number) < 0 || (input.confidence as number) > 1 || typeof input.model !== "string" || !input.model.trim()) throw new RangeError(`${factor} modeled range must be finite, ordered, within 0..100, and have confidence 0..1`);
    return;
  }
  throw new RangeError(`${factor}.kind must be modeled-range or measured-point`);
}
const bounds=(input:FactorInput):readonly[number,number]=>input.kind==="measured-point"?[input.value,input.value]:[input.low,input.high];
/** All factors are positive: increasing any factor cannot decrease its criterion or total score. */
export function computeScore(inputs: ScoreInputs): ScoreResult {
  assertWeights(); if(!inputs||typeof inputs!=="object"||Array.isArray(inputs)) throw new RangeError("Score inputs must be an object");
  for(const factor of FACTORS) validateInput(factor,(inputs as unknown as Record<string,unknown>)[factor]);
  const criteria:CriterionScore[]=FACTORS.map(factor=>{const input=inputs[factor];const[low,high]=bounds(input);return Object.freeze({factor,score:clampScore((low+high)/2),interval:Object.freeze([clampScore(low),clampScore(high)]) as readonly[Score,Score],weight:SCORE_WEIGHTS[factor],evidenceTier:input.evidenceTier});});
  const weighted=(pick:(criterion:CriterionScore)=>number)=>clampScore(criteria.reduce((total,criterion)=>total+pick(criterion)*criterion.weight,0));
  const low=weighted(c=>c.interval[0]),high=weighted(c=>c.interval[1]);if(low>high)throw new Error("Invariant violation: score interval is inverted");
  const weakestEvidence=criteria.reduce((weakest,c)=>EVIDENCE_RANK[c.evidenceTier]<EVIDENCE_RANK[weakest]?c.evidenceTier:weakest,criteria[0]!.evidenceTier);
  const modeled=criteria.filter(c=>inputs[c.factor].kind==="modeled-range").map(c=>c.factor);
  return Object.freeze({algorithmVersion:"1.0.0",overall:weighted(c=>c.score),interval:Object.freeze([low,high]) as readonly[Score,Score],criteria:Object.freeze(criteria),weakestEvidence,caveats:Object.freeze(modeled.length?[`Modeled uncertainty: ${modeled.join(", ")}`]:[])});
}
