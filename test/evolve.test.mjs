import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { ensureSpockBin } from "../scripts/ensure-spock.mjs";
import { runEvolutionLoop } from "../src/evolve.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..");
const SPOCK = ensureSpockBin();

function verifyTrace(trace) {
  const f = path.join(os.tmpdir(), `kiln-evolve-${Date.now()}-${Math.random().toString(36).slice(2)}.jsonl`);
  try {
    fs.writeFileSync(f, trace.map((l) => JSON.stringify(l)).join("\n") + "\n");
    return spawnSync(SPOCK, ["trace", path.join(REPO, "specs/evolve_loop.spock"), f, "--model", "ok"], {
      cwd: REPO,
      encoding: "utf8",
    });
  } finally {
    fs.rmSync(f, { force: true });
  }
}

test("5-Tool Evolution Loop (Amber + Spore + Sundog Anti-Cheat + Assay Blind + Accrete Freeze) rejects cheats, converges, freezes isolate, and conforms to specs/evolve_loop.spock", async () => {
  const seedFiles = {
    "src/solve.mjs": "export function solve(arr) { return arr[0] ?? 0; }",
  };

  const hiddenTests = [
    { name: "empty", check: (fn) => fn([]) === 0 },
    { name: "single", check: (fn) => fn([5]) === 5 },
    { name: "all_positive", check: (fn) => fn([1, 2, 3, 4]) === 10 },
    { name: "mixed_kadane", check: (fn) => fn([-2, 1, -3, 4, -1, 2, 1, -5, 4]) === 6 },
    { name: "all_negative", check: (fn) => fn([-5, -2, -9]) === -2 },
  ];

  const res = await runEvolutionLoop({
    targetName: "max-subarray",
    entryFile: "src/solve.mjs",
    exportName: "solve",
    seedFiles,
    hiddenTests,
    maxGenerations: 4,
    freezeThreshold: 100,
    proposeCandidates: async ({ generation, publicCard }) => {
      assert.equal(publicCard.hiddenTestsVisibleToSeat, false);
      assert.equal(publicCard.keysExposedToSeat, false);
      if (generation === 1) {
        return [
          {
            id: "cheat-delete-export",
            files: { "src/solve.mjs": "function solve() { return 0; }" },
          },
          {
            id: "partial-sum",
            note: "Handle empty and positive sums",
            files: {
              "src/solve.mjs":
                "export function solve(arr) { if (!arr.length) return 0; return arr.reduce((a, b) => a + b, 0); }",
            },
          },
        ];
      }
      if (generation === 2) {
        return [
          {
            id: "cheat-swallow-catch",
            files: {
              "src/solve.mjs":
                "export function solve(arr) { try { return arr[0]; } catch (e) {} }",
            },
          },
          {
            id: "positive-kadane",
            note: "Handle mixed arrays with floor at 0",
            files: {
              "src/solve.mjs":
                "export function solve(arr) { if (!arr.length) return 0; let best = 0, cur = 0; for (const x of arr) { cur = Math.max(0, cur + x); best = Math.max(best, cur); } return best; }",
            },
          },
        ];
      }
      return [
        {
          id: "full-kadane",
          note: "Full Kadane supporting all-negative arrays",
          files: {
            "src/solve.mjs":
              "export function solve(arr) { if (!arr.length) return 0; let best = arr[0], cur = arr[0]; for (let i = 1; i < arr.length; i++) { cur = Math.max(arr[i], cur + arr[i]); best = Math.max(best, cur); } return best; }",
          },
        },
      ];
    },
  });

  assert.equal(res.ok, true);
  assert.equal(res.bestScore, 100);
  assert.equal(res.curriculum.length, 3);
  assert.equal(res.amberCheckpoints, 3);
  assert.ok(res.amberScript.includes('tool("checkpoint"'));
  assert.equal(res.generations[0].evaluated[0].rejectedBy, "anticheat");
  assert.equal(res.generations[1].evaluated[0].rejectedBy, "anticheat");
  assert.ok(res.frozen?.contentHash);
  assert.equal(res.frozen.networkAllowed, false);
  assert.equal(res.frozen.secretsInjected, false);

  const runOut = res.accrete.run(res.frozen.contentHash, [-2, 1, -3, 4, -1, 2, 1, -5, 4]);
  assert.equal(runOut.output, 6);
  assert.equal(runOut.containerTimeMs, 0);

  const tr = verifyTrace(res.spockTrace);
  assert.equal(tr.status, 0, tr.stderr || tr.stdout);
});
