import { createHash } from "node:crypto"; import type { ScoreSnapshot } from "./types.js";
function canonical(value:unknown):string {if(Array.isArray(value))return`[${value.map(canonical).join(",")}]`;if(value&&typeof value==="object")return`{${Object.entries(value as Record<string,unknown>).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>`${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;return JSON.stringify(value);}
export function snapshotId(snapshot:Omit<ScoreSnapshot,"snapshotId">):string{return`ss_${createHash("sha256").update(canonical(snapshot)).digest("hex")}`;}
export function createSnapshot(input:Omit<ScoreSnapshot,"snapshotId">):Readonly<ScoreSnapshot>{return deepFreeze({...input,snapshotId:snapshotId(input)});}
function deepFreeze<T>(v:T):Readonly<T>{if(v&&typeof v==="object"&&!Object.isFrozen(v)){Object.freeze(v);Object.values(v as object).forEach(deepFreeze);}return v;}
export function verifySnapshot(snapshot:ScoreSnapshot):boolean{const{snapshotId:claimed,...body}=snapshot;return claimed===snapshotId(body);}
