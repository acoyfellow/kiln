import crypto from "node:crypto";
import vm from "node:vm";

export class AccreteIsolateStore {
  constructor() {
    this.bundles = new Map();
  }

  freeze({ name, sourceCode, exportName = "solve", proofReceipt = null }) {
    const t0 = performance.now();
    if (!proofReceipt?.anticheatOk || !proofReceipt?.blindGraded) {
      throw new Error("Accrete freeze refused: candidate requires both anticheatOk and blindGraded proof.");
    }
    const contentHash = crypto.createHash("sha256").update(String(sourceCode)).digest("hex");
    const cleanJs = String(sourceCode || "")
      .replace(new RegExp("\\bexport\\s+default\\s+", "g"), "module.exports.default = ")
      .replace(new RegExp("\\bexport\\s+function\\s+(\\w+)", "g"), "function $1")
      .replace(new RegExp("\\bexport\\s+const\\s+(\\w+)", "g"), "const $1");

    const script = new vm.Script(
      `${cleanJs}\nif (typeof ${exportName} === "function") module.exports.${exportName} = ${exportName};`,
      { filename: `accrete://${name}/${contentHash.slice(0, 12)}.mjs` },
    );

    const buildMs = Number(Math.max(0.05, performance.now() - t0).toFixed(3));
    const entry = {
      name,
      exportName,
      contentHash,
      script,
      buildMs,
      networkAllowed: false,
      secretsInjected: false,
      containerTimeOnRepeatMs: 0,
      proofReceipt,
      calls: 0,
    };
    this.bundles.set(contentHash, entry);
    return {
      name,
      contentHash,
      buildMs,
      networkAllowed: false,
      secretsInjected: false,
      proofReceipt,
    };
  }

  run(contentHash, ...args) {
    const entry = this.bundles.get(contentHash);
    if (!entry) throw new Error(`Unknown Accrete isolate hash: ${contentHash}`);
    const t0 = performance.now();
    const sandbox = {
      module: { exports: {} },
      exports: {},
      JSON,
      Math,
      Number,
      String,
      Array,
      Object,
      Map,
      Set,
      RegExp,
      Error,
      TypeError,
      RangeError,
      SyntaxError,
    };
    const ctx = vm.createContext(sandbox);
    entry.script.runInContext(ctx, { timeout: 100 });
    const fn = sandbox.module.exports[entry.exportName] || sandbox.module.exports.default;
    const output = fn(...args);
    entry.calls += 1;
    const latencyUs = Math.max(1, Math.round((performance.now() - t0) * 1000));
    return {
      ok: true,
      output,
      contentHash,
      latencyUs,
      containerTimeMs: 0,
      networkAllowed: false,
      secretsInjected: false,
    };
  }
}
