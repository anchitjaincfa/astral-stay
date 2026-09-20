import { computeScore, type ScoreFactor, type ScoreInputs } from "@/lib/scoring";

const FACTORS: readonly ScoreFactor[] = ["sky", "quiet", "wild", "stewardship"];
/** Public preview only: it neither persists nor confers verified/measured evidence. */
export async function POST(request: Request): Promise<Response> {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (!Number.isFinite(length) || length > 16_384) return Response.json({ error: "Request too large" }, { status: 413 });
  try {
    const body = await request.json() as { inputs?: ScoreInputs; algorithmVersion?: unknown; publish?: unknown };
    if (body.algorithmVersion !== undefined || body.publish !== undefined) return Response.json({ error: "Preview controls algorithm version; publishing is unavailable" }, { status: 400 });
    if (!body.inputs || FACTORS.some(factor => !body.inputs?.[factor])) return Response.json({ error: "All four factors are required" }, { status: 400 });
    for (const factor of FACTORS) {
      const input = body.inputs[factor];
      if (input.kind !== "modeled-range" || !["modeled", "self-reported", "unknown"].includes(input.evidenceTier)) {
        return Response.json({ error: `${factor}: public preview accepts modeled ranges only and cannot elevate evidence` }, { status: 403 });
      }
    }
    return Response.json({ preview: true, persisted: false, data: computeScore(body.inputs) }, { headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    return Response.json({ error: error instanceof RangeError ? error.message : "Invalid request" }, { status: 400 });
  }
}
