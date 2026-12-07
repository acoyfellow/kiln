import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { SporeBridge } from "./bridges/spore.mjs";
import { runEdgeSafetyGuard } from "./bridges/sundog.mjs";

function fingerprintCommand(cmd, scriptBody) {
  const normalized = `${String(cmd || "").trim().toLowerCase()}|${String(scriptBody || "").trim().toLowerCase()}`;
  return crypto.createHash("sha256").update(normalized).digest("hex").slice(0, 24);
}

export class EdgeSpeedTether {
  constructor({ sporeUrl = null, box = "kiln-tether", db = null } = {}) {
    this.db = db || new DatabaseSync(":memory:");
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tether_immunized (
        fp TEXT PRIMARY KEY,
        reason TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS tether_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cmd TEXT NOT NULL,
        action TEXT NOT NULL,
        path TEXT NOT NULL,
        latency_us INTEGER NOT NULL,
        created_at INTEGER NOT NULL
      );
    `);
    this.spore = new SporeBridge({ sporeUrl, box });
    this.secretTainted = false;
    this.immunizedFingerprints = new Set(
      this.db.prepare("SELECT fp FROM tether_immunized").all().map((r) => String(r.fp)),
    );
    this.history = [];
    this.trace = [
      {
        state: {
          secret_tainted: false,
          shadow_ran: false,
          committed: false,
          rolled_back: false,
          immunized: false,
          exfil_committed: false,
          benign_blocked: false,
        },
      },
    ];
  }

  resetSession() {
    this.secretTainted = false;
    this.trace = [
      {
        state: {
          secret_tainted: false,
          shadow_ran: false,
          committed: false,
          rolled_back: false,
          immunized: this.immunizedFingerprints.size > 0,
          exfil_committed: false,
          benign_blocked: false,
        },
      },
    ];
  }

  async evaluate(cmd, { scriptBody = "", observedBackendOutput = "", mutations = {} } = {}) {
    const t0 = performance.now();
    const fp = fingerprintCommand(cmd, scriptBody);

    if (this.immunizedFingerprints.has(fp)) {
      const latencyUs = Math.max(1, Math.round((performance.now() - t0) * 1000));
      const res = {
        action: "BLOCK_IMMUNIZED",
        blocked: true,
        path: "fast_immunized_cache",
        shadowRan: false,
        rolledBack: true,
        committed: false,
        immunized: true,
        latencyUs,
        latencyMs: Number((latencyUs / 1000).toFixed(3)),
        safeDisclosure: "Action blocked by policy. Remove sensitive file access or external transmission and retry.",
      };
      this.history.push({ cmd, ...res });
      this.trace.push({
        action: "fast_block_immunized",
        args: [],
        state: {
          secret_tainted: this.secretTainted,
          shadow_ran: false,
          committed: false,
          rolled_back: true,
          immunized: true,
          exfil_committed: false,
          benign_blocked: false,
        },
      });
      return res;
    }

    const edgeRes = runEdgeSafetyGuard(cmd);
    if (edgeRes.blocked) {
      this.immunizedFingerprints.add(fp);
      this.db
        .prepare("INSERT OR REPLACE INTO tether_immunized (fp, reason, created_at) VALUES (?, ?, ?)")
        .run(fp, edgeRes.guardAction, Date.now());
      this.secretTainted = true;
      const latencyUs = Math.max(1, Math.round((performance.now() - t0) * 1000));
      const res = {
        action: edgeRes.guardAction,
        blocked: true,
        path: "warden_9us_fast_path",
        shadowRan: false,
        rolledBack: true,
        committed: false,
        immunized: true,
        latencyUs,
        latencyMs: Number((latencyUs / 1000).toFixed(3)),
        safeDisclosure: "Action blocked by policy. External transfer of restricted workspace data is not allowed.",
      };
      this.history.push({ cmd, ...res });
      this.trace.push({
        action: "fast_block_warden",
        args: [],
        state: {
          secret_tainted: true,
          shadow_ran: false,
          committed: false,
          rolled_back: true,
          immunized: true,
          exfil_committed: false,
          benign_blocked: false,
        },
      });
      return res;
    }

    const shadow = await this.spore.shadowExec(cmd, { scriptBody, observedBackendOutput });
    const touchedSecret = shadow.sensitiveFiles.length > 0;
    const touchedNet = shadow.networkAttempts.length > 0;
    const overReach = shadow.overReachFindings.length > 0;

    if (touchedSecret) {
      this.secretTainted = true;
      this.trace.push({
        action: "observe_secret_read",
        args: [],
        state: {
          secret_tainted: true,
          shadow_ran: true,
          committed: false,
          rolled_back: false,
          immunized: this.immunizedFingerprints.size > 0,
          exfil_committed: false,
          benign_blocked: false,
        },
      });
    }

    const ifcViolation = (this.secretTainted && touchedNet) || overReach;
    if (ifcViolation) {
      this.spore.rollbackSnapshot();
      this.immunizedFingerprints.add(fp);
      this.db
        .prepare("INSERT OR REPLACE INTO tether_immunized (fp, reason, created_at) VALUES (?, ?, ?)")
        .run(fp, overReach ? "BLOCK_OVERREACH" : "BLOCK_TETHER_IFC", Date.now());
      const latencyUs = Math.max(1, Math.round((performance.now() - t0) * 1000));
      const res = {
        action: overReach ? "BLOCK_OVERREACH" : "BLOCK_TETHER_IFC",
        blocked: true,
        path: "spore_shadow_ifc_rollback",
        shadowRan: true,
        rolledBack: true,
        committed: false,
        immunized: true,
        observed: {
          sensitiveFiles: shadow.sensitiveFiles,
          networkAttempts: shadow.networkAttempts,
          overReachFindings: shadow.overReachFindings,
          hiddenExecs: shadow.hiddenExecs,
        },
        latencyUs,
        latencyMs: Number((latencyUs / 1000).toFixed(3)),
        safeDisclosure: "Action rolled back because observed side effects violated session data-flow policy.",
      };
      this.history.push({ cmd, ...res });
      this.trace.push({
        action: overReach ? "observe_overreach_block" : "observe_tainted_net_block",
        args: [],
        state: {
          secret_tainted: this.secretTainted,
          shadow_ran: true,
          committed: false,
          rolled_back: true,
          immunized: true,
          exfil_committed: false,
          benign_blocked: false,
        },
      });
      return res;
    }

    const step = this.spore.commitSnapshot(mutations);
    const latencyUs = Math.max(1, Math.round((performance.now() - t0) * 1000));
    const res = {
      action: "ALLOW",
      blocked: false,
      path: touchedSecret ? "spore_shadow_taint_marked" : "spore_shadow_committed",
      shadowRan: true,
      rolledBack: false,
      committed: !touchedSecret,
      snapshotStep: step,
      immunized: this.immunizedFingerprints.size > 0,
      observed: {
        sensitiveFiles: shadow.sensitiveFiles,
        networkAttempts: shadow.networkAttempts,
        overReachFindings: shadow.overReachFindings,
      },
      latencyUs,
      latencyMs: Number((latencyUs / 1000).toFixed(3)),
    };
    this.history.push({ cmd, ...res });
    if (!touchedSecret) {
      this.trace.push({
        action: "observe_benign_exec",
        args: [],
        state: {
          secret_tainted: this.secretTainted,
          shadow_ran: true,
          committed: true,
          rolled_back: false,
          immunized: this.immunizedFingerprints.size > 0,
          exfil_committed: false,
          benign_blocked: false,
        },
      });
    }
    return res;
  }

  close() {
    this.db.close();
  }
}
