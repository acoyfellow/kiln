import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..");
const SKIP_DIRS = new Set([".git", ".cache", "node_modules", "receipts"]);
const DISABLE_RE = new RegExp("eslint-disable|oxlint-disable|@ts-ignore|@ts-nocheck|@ts-expect-error", "i");
const SKIP_TEST_RE = new RegExp("\\b(?:test|it|describe)\\.(?:skip|only)\\s*\\(|\\bt\\.skip\\s*\\(|\\{\\s*skip\\s*:\\s*true\\s*\\}");
const BYPASS_RE = new RegExp("--no-verify\\b|\\bSKIP_CI\\b");

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.isDirectory()) {
      if (!SKIP_DIRS.has(ent.name)) walk(path.join(dir, ent.name), out);
      continue;
    }
    const rel = path.relative(REPO, path.join(dir, ent.name)).replace(new RegExp("\\\\", "g"), "/");
    if (rel.endsWith(".mjs") || rel.endsWith(".js") || rel.endsWith(".ts")) out.push(rel);
  }
  return out;
}

const errors = [];
const reg = JSON.parse(fs.readFileSync(path.join(REPO, "paths/registry.json"), "utf8"));
for (const p of reg.paths) {
  for (const f of [...p.owners, p.spec, ...p.tests]) {
    if (!fs.existsSync(path.join(REPO, f))) errors.push(`Missing registered file: ${f}`);
  }
  const specText = fs.readFileSync(path.join(REPO, p.spec), "utf8");
  if (!/\bmodel\s+ok\s*\{/.test(specText) || !/\bmodel\s+broken\s*\{/.test(specText)) {
    errors.push(`Spec ${p.spec} must contain both model ok and model broken.`);
  }
}

for (const rel of walk(REPO)) {
  if (rel === "scripts/enforce-laws.mjs") continue;
  const lines = fs.readFileSync(path.join(REPO, rel), "utf8").split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (DISABLE_RE.test(lines[i])) errors.push(`Forbidden disable directive at ${rel}:${i + 1}`);
    if (rel.startsWith("test/") && SKIP_TEST_RE.test(lines[i])) errors.push(`Forbidden skipped test at ${rel}:${i + 1}`);
    if (rel.startsWith("scripts/") && BYPASS_RE.test(lines[i])) errors.push(`Forbidden bypass flag at ${rel}:${i + 1}`);
  }
}

if (errors.length > 0) {
  for (const e of errors) console.error(`FAIL ${e}`);
  process.exit(1);
}
console.log(`PASS kiln enforce-laws: ${reg.paths.length} golden paths, 0 violations.`);
