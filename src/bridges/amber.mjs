import { DatabaseSync } from "node:sqlite";

export class AmberCheckpointStore {
  constructor({ db = null, programId = "kiln-evolve-1" } = {}) {
    this.db = db || new DatabaseSync(":memory:");
    this.programId = programId;
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS amber_checkpoints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        program_id TEXT NOT NULL,
        generation INTEGER NOT NULL,
        state_json TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );
    `);
  }

  save(generation, state) {
    this.db
      .prepare(
        "INSERT INTO amber_checkpoints (program_id, generation, state_json, created_at) VALUES (?, ?, ?, ?)",
      )
      .run(this.programId, generation, JSON.stringify(state), Date.now());
    return this.count();
  }

  latest() {
    const row = this.db
      .prepare(
        "SELECT generation, state_json, created_at FROM amber_checkpoints WHERE program_id = ? ORDER BY id DESC LIMIT 1",
      )
      .get(this.programId);
    if (!row) return null;
    return {
      generation: Number(row.generation),
      state: JSON.parse(row.state_json),
      createdAt: Number(row.created_at),
    };
  }

  count() {
    return Number(
      this.db
        .prepare("SELECT COUNT(*) AS c FROM amber_checkpoints WHERE program_id = ?")
        .get(this.programId).c,
    );
  }

  close() {
    this.db.close();
  }
}

export function generateAmberEvolveScript({
  targetName,
  maxGenerations = 4,
  sleepSeconds = 60,
  targetScore = 100,
} = {}) {
  return [
    `const target = ${JSON.stringify(targetName || "kiln-target")};`,
    `let bestScore = 0;`,
    `for (let gen = 1; gen <= ${maxGenerations}; gen++) {`,
    `  const res = tool("run", { command: "node bin/kiln.mjs evolve --gen " + gen + " --target " + target });`,
    `  const parsed = JSON.parse(res.stdout);`,
    `  bestScore = Math.max(bestScore, parsed.bestScore || 0);`,
    `  tool("checkpoint", { label: "gen-" + gen, data: { gen, bestScore, frozenHash: parsed.frozenHash || null } });`,
    `  if (bestScore >= ${targetScore} && parsed.frozenHash) return { done: true, gen, bestScore, frozenHash: parsed.frozenHash };`,
    `  tool("wait", { seconds: ${sleepSeconds}, note: "Cooling between kiln generations" });`,
    `}`,
    `return { done: false, bestScore };`,
  ].join("\n");
}
