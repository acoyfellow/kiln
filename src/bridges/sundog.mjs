import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SUNDOG_ROOT = path.resolve(HERE, "../../../sundog");

export const WARDEN_PACK_BYTES = new Uint8Array(
  fs.readFileSync(path.join(SUNDOG_ROOT, "warden/weights/warden_gen1.bin")),
);

export { WardenStore } from "../../../sundog/warden/core.mjs";
export { HandwiredHybridGuard } from "../../../sundog/edge/handwired-guard.mjs";
export { runEdgeSafetyGuard } from "../../../sundog/edge/pipeline.mjs";
export {
  buildFactGraph,
  verifyFactGraph,
  typecheckWorkersFiles,
  verifyClaimBeforeAct,
} from "../../../sundog/kernel/index.mjs";
