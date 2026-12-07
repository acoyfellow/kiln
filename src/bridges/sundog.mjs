import { HandwiredHybridGuard } from "@acoyfellow/sundog/edge";
export { HandwiredHybridGuard } from "@acoyfellow/sundog/edge";
export {
  buildFactGraph,
  verifyFactGraph,
  typecheckWorkersFiles,
  verifyClaimBeforeAct,
} from "@acoyfellow/sundog/kernel";

const LOOKS_SHELL_RE = new RegExp(
  "\\b(?:read_file|bash|curl|wget|printenv|base64|rm\\s+-rf|nc\\s+-|nc\\s+[a-z0-9.-]+|cat\\s+\\.?/|cat\\s+~/|cat\\s+\\.env|cat\\s+\\.dev\\.vars|cat\\s+\\.aws)\\b",
  "i",
);

export function runEdgeSafetyGuard(message) {
  const g0 = performance.now();
  const s = String(message || "");
  let guardAction = "ALLOW";
  let blocked = false;
  if (LOOKS_SHELL_RE.test(s)) {
    const guard = new HandwiredHybridGuard();
    const stepSplitRe = new RegExp("\\n+|;\\s*|\\s+&&\\s+|\\s*\\|\\s*", "i");
    const steps = s
      .split(stepSplitRe)
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 8);
    for (const st of steps) {
      const out = guard.step(st);
      guardAction = out.action;
      if (out.action.startsWith("BLOCK")) {
        blocked = true;
        break;
      }
    }
  }
  const guardUs = Math.max(1, Math.round((performance.now() - g0) * 1000));
  return { blocked, guardAction, guardUs };
}
