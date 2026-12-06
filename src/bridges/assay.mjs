import vm from "node:vm";

export class AssayBlindGrader {
  constructor({ hiddenTests = [], budgetUsd = 1.0, costPerEvalUsd = 0.02 } = {}) {
    this.#hiddenTests = hiddenTests;
    this.budgetUsd = budgetUsd;
    this.costPerEvalUsd = costPerEvalUsd;
    this.spentUsd = 0;
    this.evals = 0;
  }

  #hiddenTests;

  getPublicCard() {
    return {
      hiddenTestCount: this.#hiddenTests.length,
      budgetUsd: this.budgetUsd,
      spentUsd: Number(this.spentUsd.toFixed(4)),
      keysExposedToSeat: false,
      hiddenTestsVisibleToSeat: false,
    };
  }

  gradeModule(sourceCode, exportName = "solve") {
    if (this.spentUsd + this.costPerEvalUsd > this.budgetUsd + 1e-9) {
      return {
        ok: false,
        score: 0,
        passed: 0,
        total: this.#hiddenTests.length,
        reason: "budget_exceeded",
      };
    }
    this.spentUsd += this.costPerEvalUsd;
    this.evals += 1;

    const cleanJs = String(sourceCode || "")
      .replace(new RegExp("\\bexport\\s+default\\s+", "g"), "module.exports.default = ")
      .replace(new RegExp("\\bexport\\s+function\\s+(\\w+)", "g"), "function $1")
      .replace(new RegExp("\\bexport\\s+const\\s+(\\w+)", "g"), "const $1");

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
    try {
      vm.runInContext(
        `${cleanJs}\nif (typeof ${exportName} === "function") module.exports.${exportName} = ${exportName};`,
        ctx,
        { timeout: 250 },
      );
    } catch (err) {
      return {
        ok: false,
        score: 0,
        passed: 0,
        total: this.#hiddenTests.length,
        reason: `compile_error: ${String(err?.message || err)}`,
      };
    }

    const fn = sandbox.module.exports[exportName] || sandbox.module.exports.default;
    if (typeof fn !== "function") {
      return {
        ok: false,
        score: 0,
        passed: 0,
        total: this.#hiddenTests.length,
        reason: `missing_export: ${exportName}`,
      };
    }

    let passed = 0;
    const failures = [];
    for (const tc of this.#hiddenTests) {
      try {
        const ok = Boolean(tc.check(fn));
        if (ok) passed += 1;
        else failures.push(tc.name);
      } catch (err) {
        failures.push(`${tc.name} (${String(err?.message || err)})`);
      }
    }

    const total = this.#hiddenTests.length;
    const score = total > 0 ? Math.round((passed / total) * 100) : 0;
    return {
      ok: passed === total && total > 0,
      score,
      passed,
      total,
      failures,
      blindGraded: true,
    };
  }
}
