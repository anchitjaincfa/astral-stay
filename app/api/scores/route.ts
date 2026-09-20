import { computeScore, type ScoreFactor, type ScoreInputs } from "@/lib/scoring";

const FACTORS: readonly ScoreFactor[] = ["sky", "quiet", "wild", "stewardship"];
const MAX_BODY_BYTES = 16_384;
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
/** Public preview only: it neither persists nor confers verified/measured evidence. */
export async function POST(request: Request): Promise<Response> {
  const advertisedLength = request.headers.get("content-length");
  if (advertisedLength !== null) {
    const length = Number(advertisedLength);
    if (!Number.isFinite(length) || length < 0) return json({ error: "Invalid Content-Length" }, 400);
    if (length > MAX_BODY_BYTES) return json({ error: "Request too large" }, 413);
  }
  let body: { inputs?: ScoreInputs; algorithmVersion?: unknown; publish?: unknown };
  try {
    const bytes = new Uint8Array(await request.arrayBuffer());
    if (bytes.byteLength > MAX_BODY_BYTES) return json({ error: "Request too large" }, 413);
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    body = JSON.parse(text) as typeof body;
  } catch {
    return json({ error: "Malformed JSON request" }, 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "JSON object required" }, 400);
  if (body.algorithmVersion !== undefined || body.publish !== undefined) return json({ error: "Preview controls algorithm version; publishing is unavailable" }, 400);
  if (!body.inputs || typeof body.inputs !== "object" || FACTORS.some(factor => !body.inputs?.[factor])) return json({ error: "All four factors are required" }, 400);
  for (const factor of FACTORS) {
    const input = body.inputs[factor];
    if (!input || input.kind !== "modeled-range" || !["modeled", "self-reported", "unknown"].includes(input.evidenceTier)) {
      return json({ error: `${factor}: public preview accepts modeled ranges only and cannot elevate evidence` }, 403);
    }
  }
  try {
    return json({ preview: true, persisted: false, data: computeScore(body.inputs) });
  } catch (error) {
    return json({ error: error instanceof RangeError ? error.message : "Invalid score input" }, 400);
  }
}
