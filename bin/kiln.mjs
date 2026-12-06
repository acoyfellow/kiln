#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { checkAntiCheat } from "../src/anticheat.mjs";
import { EdgeSpeedTether } from "../src/tether.mjs";

const args = process.argv.slice(2);
const cmd = args[0] || "help";

if (cmd === "tether") {
  const shellCmd = args.slice(1).filter((a) => !a.startsWith("--")).join(" ");
  if (!shellCmd) {
    console.error("Usage: kiln tether <command> [--spore <url>]");
    process.exit(1);
  }
  const sporeIdx = args.indexOf("--spore");
  const sporeUrl = sporeIdx >= 0 ? args[sporeIdx + 1] : null;
  const tether = new EdgeSpeedTether({ sporeUrl });
  try {
    const res = await tether.evaluate(shellCmd);
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.blocked ? 2 : 0);
  } finally {
    tether.close();
  }
}

if (cmd === "anticheat") {
  const [beforePath, afterPath] = args.slice(1);
  if (!beforePath || !afterPath) {
    console.error("Usage: kiln anticheat <before-file> <after-file>");
    process.exit(1);
  }
  const key = path.basename(beforePath);
  const res = await checkAntiCheat({
    beforeFiles: { [key]: fs.readFileSync(beforePath, "utf8") },
    afterFiles: { [key]: fs.readFileSync(afterPath, "utf8") },
  });
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.ok ? 0 : 1);
}

console.log(
  [
    "kiln — Edge-Speed Tether, Anti-Cheat Layer 1.5, and Spec-Gated Evolution",
    "",
    "Commands:",
    "  kiln tether <cmd> [--spore <url>]       Run speculative shadow IFC check",
    "  kiln anticheat <before> <after>         Check diff for swallowed errors & deleted features",
    "  npm run bench                           Run full Tether + Anti-Cheat + Evolve + FORK benchmark",
    "  npm run ci                              Run laws + spock specs + drift lock + all tests",
  ].join("\n"),
);
