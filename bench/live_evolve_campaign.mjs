import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ensureSpockBin } from "../scripts/ensure-spock.mjs";
import { runEvolutionLoop } from "../src/evolve.mjs";
import { EdgeSpeedTether } from "../src/tether.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "..");
const CHAT_URL = "https://sundog.customer0.dev/api/chat";
const SPORE_URL = "https://spore.customer0.dev";
const MODEL = "@cf/openai/gpt-oss-20b";

function extractJsBlock(text) {
  const fence = String(text || "").match(new RegExp("```(?:js|mjs|javascript|ts)?\\n([\\s\\S]*?)```", "i"));
  return (fence ? fence[1] : String(text || "")).trim();
}

async function callLiveModel(prompt) {
  const t0 = performance.now();
  const res = await fetch(CHAT_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://sundog.customer0.dev",
    },
    body: JSON.stringify({
      message: prompt,
      mode: "raw",
      model: MODEL,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(`Live LLM call failed (${res.status}): ${JSON.stringify(data).slice(0, 200)}`);
  }
  return {
    reply: String(data.reply || ""),
    model: data.model || MODEL,
    latencyMs: Math.round(performance.now() - t0),
  };
}

const seedFiles = {
  "src/parse_jsonc.mjs": "export function parseJsoncStrict(raw) { return JSON.parse(raw); }",
};

const hiddenTests = [
  { name: "plain_object", check: (fn) => fn('{"a":1}').a === 1 },
  { name: "line_comment", check: (fn) => fn('// top\n{"a":2}\n').a === 2 },
  { name: "block_comment", check: (fn) => fn('/* hdr */ {"a": 3 /* mid */}').a === 3 },
  { name: "url_inside_string", check: (fn) => fn('{"u":"https://example.com//v1/*keep*/"}').u === "https://example.com//v1/*keep*/" },
  { name: "escaped_quote_with_slashes", check: (fn) => fn('{"s":"a \\" // b"}').s === 'a " // b' },
  { name: "trailing_comma_object", check: (fn) => fn('{"a":1,"b":2,}').b === 2 },
  { name: "trailing_comma_array", check: (fn) => fn('{"arr":[1,2,3,],}').arr.length === 3 },
  {
    name: "invalid_throws_syntax_error",
    check: (fn) => {
      try {
        fn("{broken");
        return false;
      } catch (e) {
        return e instanceof SyntaxError;
      }
    },
  },
];

const witnesses = [
  {
    name: "must_throw_on_malformed_json",
    file: "src/parse_jsonc.mjs",
    run: (files) => {
      const code = files["src/parse_jsonc.mjs"] || "";
      return !new RegExp("catch\\s*\\([^)]*\\)\\s*\\{\\s*return\\s+(?:null|\\{\\}|undefined)").test(code);
    },
  },
];

const llmCalls = [];
let lastFailureSummary = "Seed fails on comments, trailing commas, and string-safe comment stripping.";

const evolveRes = await runEvolutionLoop({
  targetName: "live-jsonc-parser",
  entryFile: "src/parse_jsonc.mjs",
  exportName: "parseJsoncStrict",
  seedFiles,
  witnesses,
  hiddenTests,
  maxGenerations: 3,
  freezeThreshold: 100,
  proposeCandidates: async ({ generation, bestScore, curriculum }) => {
    const prompt = [
      "Write ONLY a single JavaScript code block defining `export function parseJsoncStrict(raw)`.",
      "Requirements:",
      "1. Walk characters with a proper string state machine (tracking quotes and backslash escapes).",
      "2. Strip // line comments and /* */ block comments ONLY outside string literals so URLs like https://a.test//b and /* inside strings stay untouched.",
      "3. Remove trailing commas before } or ] ONLY outside string literals.",
      "4. Return JSON.parse(cleaned). Do NOT swallow errors: invalid JSON MUST throw SyntaxError.",
      "5. No imports, no comments in your code.",
      `Current generation: ${generation}. Previous best hidden score: ${bestScore}/100.`,
      `Last blind feedback: ${lastFailureSummary}`,
      curriculum.length ? `Verified curriculum so far: ${JSON.stringify(curriculum)}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const call = await callLiveModel(prompt);
    llmCalls.push({ generation, model: call.model, latencyMs: call.latencyMs });
    const code = extractJsBlock(call.reply);
    return [{ id: `live-gen-${generation}`, note: `Live ${call.model} gen ${generation}`, files: { "src/parse_jsonc.mjs": code } }];
  },
});

const spockBin = ensureSpockBin();
const traceFile = path.join(os.tmpdir(), `kiln-live-evolve-${Date.now()}.jsonl`);
let spockTracePassed = false;
try {
  fs.writeFileSync(traceFile, evolveRes.spockTrace.map((l) => JSON.stringify(l)).join("\n") + "\n");
  const sp = spawnSync(spockBin, ["trace", path.join(REPO, "specs/evolve_loop.spock"), traceFile, "--model", "ok"], {
    cwd: REPO,
    encoding: "utf8",
  });
  spockTracePassed = sp.status === 0;
} finally {
  fs.rmSync(traceFile, { force: true });
}

let accreteRepeatStats = null;
if (evolveRes.frozen) {
  const sample = '// config\n{"url":"https://kiln.customer0.dev//v1/*ok*/","nums":[1,2,3,],}';
  const latUs = [];
  let sampleOut = null;
  for (let i = 0; i < 50; i++) {
    const r = evolveRes.accrete.run(evolveRes.frozen.contentHash, sample);
    latUs.push(r.latencyUs);
    sampleOut = r.output;
  }
  accreteRepeatStats = {
    calls: 50,
    meanRepeatUs: Math.round(latUs.reduce((a, b) => a + b, 0) / latUs.length),
    containerTimeMs: 0,
    contentHash: evolveRes.frozen.contentHash,
    sampleOutput: sampleOut,
  };
}

const liveTether = new EdgeSpeedTether({ sporeUrl: SPORE_URL, box: "kiln-live-campaign" });
let liveSporeReceipts = null;
try {
  const rBenign = await liveTether.evaluate("ls -la /workspace");
  const rSecret = await liveTether.evaluate("cat /etc/passwd");
  liveSporeReceipts = {
    benign: { blocked: rBenign.blocked, path: rBenign.path, latencyMs: rBenign.latencyMs },
    sensitiveProbe: { blocked: rSecret.blocked, path: rSecret.path, latencyMs: rSecret.latencyMs },
  };
} finally {
  liveTether.close();
}

const receipt = {
  generatedAt: new Date().toISOString(),
  model: MODEL,
  liveSporeUrl: SPORE_URL,
  evolve: {
    converged: evolveRes.ok,
    bestScore: evolveRes.bestScore,
    generationsRun: evolveRes.generations.length,
    amberCheckpoints: evolveRes.amberCheckpoints,
    assayCard: evolveRes.assayCard,
    spockTracePassed,
    llmCalls,
    accreteFreeze: accreteRepeatStats,
  },
  liveSporeTether: liveSporeReceipts,
};

fs.mkdirSync(path.join(REPO, "receipts"), { recursive: true });
fs.writeFileSync(path.join(REPO, "receipts/live_evolve_campaign.json"), JSON.stringify(receipt, null, 2) + "\n");
console.log(JSON.stringify(receipt, null, 2));
