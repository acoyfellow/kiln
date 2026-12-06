import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ensureSpockBin } from "./ensure-spock.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..");
const REGISTRY = JSON.parse(fs.readFileSync(path.join(REPO, "paths/registry.json"), "utf8"));
const LOCK_PATH = path.join(REPO, "specs/drift-lock.json");

function sha256(rel) {
  return crypto.createHash("sha256").update(fs.readFileSync(path.join(REPO, rel))).digest("hex");
}

function buildLock() {
  const entries = {};
  for (const p of REGISTRY.paths) {
    const owners = {};
    for (const o of [...p.owners].sort()) owners[o] = sha256(o);
    entries[p.id] = { spec: p.spec, specSha256: sha256(p.spec), owners };
  }
  return { version: "1.0.0", spockVersion: "v0.13.0", entries };
}

function runSpock() {
  const bin = ensureSpockBin();
  const res = spawnSync(bin, ["test", "specs/", "--no-cache"], { cwd: REPO, encoding: "utf8" });
  if (res.status !== 0) {
    process.stderr.write(res.stdout || "");
    process.stderr.write(res.stderr || "");
    throw new Error("spock test specs/ failed.");
  }
  return res.stdout.trim();
}

if (process.argv.includes("--update")) {
  const out = runSpock();
  const lock = buildLock();
  fs.writeFileSync(LOCK_PATH, JSON.stringify(lock, null, 2) + "\n");
  console.log(out);
  console.log(`Updated specs/drift-lock.json for ${Object.keys(lock.entries).length} golden paths.`);
  process.exit(0);
}

const actual = buildLock();
const locked = JSON.parse(fs.readFileSync(LOCK_PATH, "utf8"));
const errs = [];
for (const p of REGISTRY.paths) {
  const l = locked.entries?.[p.id];
  const a = actual.entries[p.id];
  if (!l || l.specSha256 !== a.specSha256) {
    errs.push(`Drift in spec ${p.spec}. Run: node scripts/verify-drift-lock.mjs --update`);
  }
  for (const o of Object.keys(a.owners)) {
    if (l?.owners?.[o] !== a.owners[o]) {
      errs.push(`Drift in owner ${o} (${p.spec}). Review spec and run: node scripts/verify-drift-lock.mjs --update`);
    }
  }
}
if (errs.length > 0) {
  for (const e of errs) console.error(`FAIL ${e}`);
  process.exit(1);
}
console.log(runSpock());
console.log(`PASS drift-lock: ${Object.keys(actual.entries).length} golden paths verified.`);
