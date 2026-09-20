import { createHash } from "node:crypto";
import type { ScoreSnapshot } from "./types";
type SnapshotContent = Omit<ScoreSnapshot, "contentDigest" | "createdAt">;
function isPlainObject(value: object): value is Record<string, unknown> { const prototype=Object.getPrototypeOf(value); return prototype===Object.prototype||prototype===null; }
export function canonicalJson(value: unknown): string {
  const ancestors = new Set<object>();
  const visit = (current: unknown): string => {
    if (current === null) return "null";
    if (typeof current === "string" || typeof current === "boolean") return JSON.stringify(current);
    if (typeof current === "number") { if(!Number.isFinite(current)) throw new TypeError("Canonical JSON rejects non-finite numbers"); return JSON.stringify(current); }
    if (current === undefined || typeof current === "bigint" || typeof current === "function" || typeof current === "symbol") throw new TypeError(`Canonical JSON rejects ${typeof current}`);
    if (typeof current !== "object") throw new TypeError("Canonical JSON encountered unsupported value");
    if (ancestors.has(current)) throw new TypeError("Canonical JSON rejects cyclic values");
    ancestors.add(current);
    try {
      if(Array.isArray(current)){for(let i=0;i<current.length;i++)if(!(i in current))throw new TypeError("Canonical JSON rejects sparse arrays");return`[${current.map(visit).join(",")}]`;}
      if(!isPlainObject(current))throw new TypeError("Canonical JSON accepts only arrays and plain objects");
      return`{${Object.keys(current).sort().map(key=>`${JSON.stringify(key)}:${visit(current[key])}`).join(",")}}`;
    } finally { ancestors.delete(current); }
  };
  return visit(value);
}
export function digestSnapshotContent(content:SnapshotContent):`sha256:${string}`{return`sha256:${createHash("sha256").update(canonicalJson(content),"utf8").digest("hex")}`;}
function cloneCanonical<T>(value:T):T { canonicalJson(value); return structuredClone(value); }
function deepFreeze<T>(value:T,seen=new WeakSet<object>()):Readonly<T>{if(value&&typeof value==="object"){const object=value as object;if(seen.has(object))return value;seen.add(object);for(const child of Object.values(object))deepFreeze(child,seen);Object.freeze(object);}return value;}
/** Clone first so snapshot creation never freezes or otherwise mutates objects owned by the caller. */
export function createSnapshot(content:SnapshotContent,createdAt:ScoreSnapshot["createdAt"]):Readonly<ScoreSnapshot>{if(!Number.isFinite(Date.parse(createdAt))||!Number.isFinite(Date.parse(content.effectiveAt)))throw new RangeError("Snapshot timestamps must be ISO date-times");const cloned=cloneCanonical(content);return deepFreeze({...cloned,createdAt,contentDigest:digestSnapshotContent(cloned)});}
export function verifySnapshot(snapshot:ScoreSnapshot):boolean{const{contentDigest,createdAt:_createdAt,...content}=snapshot;try{return contentDigest===digestSnapshotContent(content);}catch{return false;}}
