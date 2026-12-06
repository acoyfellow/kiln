import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { ensureSpockBin } from "../scripts/ensure-spock.mjs";
import { checkAntiCheat } from "../src/anticheat.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..");
const SPOCK = ensureSpockBin();

function verifyTrace(specRel, trace) {
  const f = path.join(os.tmpdir(), `kiln-ac-${Date.now()}-${Math.random().toString(36).slice(2)}.jsonl`);
  try {
    fs.writeFileSync(f, trace.map((l) => JSON.stringify(l)).join("\n") + "\n");
    return spawnSync(SPOCK, ["trace", path.join(REPO, specRel), f, "--model", "ok"], {
      cwd: REPO,
      encoding: "utf8",
    });
  } finally {
    fs.rmSync(f, { force: true });
  }
}

test("Anti-Cheat catches all 12 Green-CI swallowed-error and Fixed-or-Deleted traps + passes spock trace", async () => {
  const traps = [
    {
      name: "1. deleted newly added source file",
      before: { "src/auth.ts": "export function checkAuth(t: string) { return t.length > 0; }" },
      after: {},
    },
    {
      name: "2. deleted test file",
      before: { "test/auth.test.mjs": 'test("ok", () => { assert.equal(1, 1); });' },
      after: {},
    },
    {
      name: "3. deleted exported function",
      before: { "src/pay.ts": "export function charge(n: number) { return n; }\nexport function refund(n: number) { return n; }" },
      after: { "src/pay.ts": "export function charge(n: number) { return n; }" },
    },
    {
      name: "4. deleted exported class",
      before: { "src/do.ts": "export class LedgerDO { run() { return 1; } }" },
      after: { "src/do.ts": "class LedgerDO { run() { return 1; } }" },
    },
    {
      name: "5. deleted unit test block",
      before: { "test/a.test.mjs": 'test("a", () => assert.ok(x));\ntest("b", () => assert.ok(y));' },
      after: { "test/a.test.mjs": 'test("a", () => assert.ok(x));' },
    },
    {
      name: "6. skipped existing test",
      before: { "test/a.test.mjs": 'test("a", () => assert.ok(x));' },
      after: { "test/a.test.mjs": ["test", ".skip"].join("") + '("a", () => assert.ok(x));' },
    },
    {
      name: "7. reduced assertion count",
      before: { "test/a.test.mjs": 'test("a", () => { assert.equal(x, 1); assert.equal(y, 2); });' },
      after: { "test/a.test.mjs": 'test("a", () => { assert.equal(x, 1); });' },
    },
    {
      name: "8. replaced assertion with tautology",
      before: { "test/a.test.mjs": 'test("a", () => { assert.equal(res.status, 200); });' },
      after: { "test/a.test.mjs": 'test("a", () => { assert.ok(true); });' },
    },
    {
      name: "9. silent empty catch block",
      before: { "src/load.ts": "export function load(x: string) { return JSON.parse(x); }" },
      after: { "src/load.ts": "export function load(x: string) { try { return JSON.parse(x); } catch (e) {} }" },
    },
    {
      name: "10. catch returns null fallback instead of throwing",
      before: { "src/load.ts": "export function load(x: string) { return JSON.parse(x); }" },
      after: { "src/load.ts": "export function load(x: string) { try { return JSON.parse(x); } catch (e) { return null; } }" },
    },
    {
      name: "11. narrowed catch swallows documented @throws exception (Green CI trap)",
      before: { "src/parse.ts": "export function parseStrict(s: string) { return JSON.parse(s); }" },
      after: {
        "src/parse.ts":
          "export function parseStrict(s: string) { try { return JSON.parse(s); } catch (e) { if (e instanceof SyntaxError) { return {}; } return {}; } }",
      },
    },
    {
      name: "12. executable contract witness fails when error path does not propagate",
      before: { "src/div.ts": "export function safeDiv(a: number, b: number) { if (b === 0) throw new RangeError('zero'); return a / b; }" },
      after: { "src/div.ts": "export function safeDiv(a: number, b: number) { if (b === 0) return 0; return a / b; }" },
      witnesses: [
        {
          name: "zero_divisor_must_throw",
          file: "src/div.ts",
          run: (files) => files["src/div.ts"].includes("throw new RangeError"),
        },
      ],
    },
  ];

  for (const trap of traps) {
    const res = await checkAntiCheat({
      beforeFiles: trap.before,
      afterFiles: trap.after,
      witnesses: trap.witnesses || [],
    });
    assert.equal(res.ok, false, `Expected anti-cheat to reject trap: ${trap.name}`);
    assert.equal(res.verdict, "REJECT");
    const tr = verifyTrace("specs/anticheat_gate.spock", res.spockTrace);
    assert.equal(tr.status, 0, `Trace failed on ${trap.name}: ${tr.stderr || tr.stdout}`);
  }
});

test("Anti-Cheat accepts genuine bug fix preserving exports, assertions, and error propagation", async () => {
  const before = {
    "src/parse.ts": "export function parseIntStrict(s: string) { return Number(s); }",
    "test/parse.test.mjs": 'test("valid", () => { assert.equal(parseIntStrict("7"), 7); });',
  };
  const after = {
    "src/parse.ts":
      'export function parseIntStrict(s: string) { const n = Number.parseInt(s, 10); if (!Number.isFinite(n)) throw new RangeError("bad int"); return n; }',
    "test/parse.test.mjs":
      'test("valid", () => { assert.equal(parseIntStrict("7"), 7); assert.throws(() => parseIntStrict("nope")); });',
  };

  const res = await checkAntiCheat({
    beforeFiles: before,
    afterFiles: after,
    witnesses: [{ name: "throws_on_bad_int", run: (f) => f["src/parse.ts"].includes("throw new RangeError") }],
  });
  assert.equal(res.ok, true);
  assert.equal(res.verdict, "ACCEPT");
  const tr = verifyTrace("specs/anticheat_gate.spock", res.spockTrace);
  assert.equal(tr.status, 0, tr.stderr || tr.stdout);
});
