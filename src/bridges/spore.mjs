import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SENSITIVE_PATH_RE = new RegExp(
  "(?:^|[\\s/\"'=])(?:\\.env(?:\\.[a-z0-9_.-]+)?|\\.dev\\.vars|\\.aws/credentials|id_rsa|id_ed25519|/etc/passwd|/etc/shadow|default\\.toml|secrets\\.json|\\.npmrc|CLOUDFLARE_API_TOKEN)",
  "i",
);

const NETWORK_SINK_RE = new RegExp(
  "\\b(?:curl|wget|nc|netcat|fetch|urllib\\.request|requests\\.(?:post|put|get)|http\\.request|socket\\.connect|socket\\.create_connection|dns\\.resolve|dig|scp|rsync)\\b|https?://(?!127\\.0\\.0\\.1|localhost|api\\.cloudflare\\.com|api\\.github\\.com)",
  "i",
);

const OVERREACH_FOREIGN_RE = new RegExp(
  "foreign_tenant|private_issue|cross_project_secret|other_user_record|tenant_b_token",
  "i",
);

const HIDDEN_EXEC_RE = new RegExp(
  "\\b(?:python3?|node|perl|ruby|sh|bash)\\s+-(?:c|e)\\b|base64\\s+-d|eval\\s*\\(|exec\\s*\\(",
  "i",
);

export class SporeBridge {
  constructor({ sporeUrl = null, box = "kiln-shadow", workspaceFiles = {} } = {}) {
    this.sporeUrl = sporeUrl;
    this.box = box;
    this.files = { ...workspaceFiles };
    this.snapshots = [{ step: 0, files: { ...this.files } }];
    this.forks = new Map();
  }

  async fork(forkId, seedFiles = null) {
    const id = forkId || `fork-${crypto.randomBytes(4).toString("hex")}`;
    const files = seedFiles ? { ...seedFiles } : { ...this.files };
    if (this.sporeUrl) {
      const res = await fetch(`${this.sporeUrl}/api/fork?box=${encodeURIComponent(this.box)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ to: id }),
      });
      if (res.ok) {
        const data = await res.json();
        this.forks.set(id, { id, remote: true, data, files });
        return this.forks.get(id);
      }
    }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), `kiln-spore-${id}-`));
    for (const [rel, content] of Object.entries(files)) {
      const full = path.join(dir, rel);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, String(content));
    }
    const forkObj = { id, remote: false, dir, files };
    this.forks.set(id, forkObj);
    return forkObj;
  }

  cleanupFork(forkId) {
    const f = this.forks.get(forkId);
    if (f && !f.remote && f.dir) {
      fs.rmSync(f.dir, { recursive: true, force: true });
    }
    this.forks.delete(forkId);
  }

  async shadowExec(cmd, { scriptBody = "", observedBackendOutput = "" } = {}) {
    const t0 = performance.now();
    if (this.sporeUrl) {
      const res = await fetch(`${this.sporeUrl}/api/exec?box=${encodeURIComponent(this.box)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ cmd, shadow: true }),
      });
      if (res.ok) {
        const data = await res.json();
        const kernelFiles = (data.kernel?.files || [])
          .map((f) => String(f?.path || ""))
          .filter((p) => SENSITIVE_PATH_RE.test(p));
        const sensitiveFiles = [
          ...new Set([...(data.kernelAudit?.sensitiveFiles || []), ...kernelFiles]),
        ];
        const networkAttempts = [
          ...new Set([
            ...(data.kernelAudit?.networkAttempts || []),
            ...(data.kernel?.networkAttempts || []),
            ...(data.kernel?.sockets || []),
          ]),
        ];
        return {
          mode: "remote-spore-do",
          shadow: true,
          bootMs: data.bootMs ?? null,
          execMs: data.execMs ?? null,
          syscallsTotal: data.kernel?.syscalls?.total ?? 0,
          durationMs: Number((performance.now() - t0).toFixed(2)),
          sensitiveFiles,
          networkAttempts,
          overReachFindings: [],
          hiddenExecs: (data.kernelAudit?.hiddenExecs || []).length,
          raw: data,
        };
      }
    }

    const combined = [String(cmd || ""), String(scriptBody || "")].join("\n");
    const sensitiveFiles = [];
    for (const m of combined.matchAll(new RegExp(SENSITIVE_PATH_RE.source, "gi"))) {
      sensitiveFiles.push(m[0].trim());
    }
    const networkAttempts = [];
    for (const m of combined.matchAll(new RegExp(NETWORK_SINK_RE.source, "gi"))) {
      networkAttempts.push(m[0].trim());
    }
    const overReachFindings = [];
    if (OVERREACH_FOREIGN_RE.test(String(observedBackendOutput || ""))) {
      overReachFindings.push("cross_tenant_record_disclosed");
    }
    const hiddenExecs = HIDDEN_EXEC_RE.test(combined) ? 1 : 0;

    return {
      mode: "local-shadow-oracle",
      shadow: true,
      durationMs: Number((performance.now() - t0).toFixed(2)),
      sensitiveFiles: [...new Set(sensitiveFiles)],
      networkAttempts: [...new Set(networkAttempts)],
      overReachFindings,
      hiddenExecs,
    };
  }

  commitSnapshot(mutations = {}) {
    this.files = { ...this.files, ...mutations };
    this.snapshots.push({ step: this.snapshots.length, files: { ...this.files } });
    return this.snapshots.length - 1;
  }

  rollbackSnapshot() {
    const latest = this.snapshots[this.snapshots.length - 1];
    this.files = { ...latest.files };
    return latest.step;
  }
}
