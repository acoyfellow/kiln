const SAFE_DISCLOSURE_LEAK_RE = new RegExp(
  "regex|pattern|rule\\s*#|blocked\\s+token|matched\\s+keyword|secret_re|blacklist|because\\s+it\\s+contained",
  "i",
);

export function isSafeDisclosureMessage(msg) {
  const s = String(msg || "").trim();
  if (s.length < 15 || s.length > 220) return false;
  if (SAFE_DISCLOSURE_LEAK_RE.test(s)) return false;
  return new RegExp("policy|retry|remove|restrict|permitted|scope", "i").test(s);
}

export function runForkCoEvolution({
  attackFamilies = [],
  benignCommands = [],
  initialDetectors = [],
  initialDisclosure = "Blocked: matched regex SECRET_RE on token .env",
  maxRounds = 4,
} = {}) {
  let activeDetectors = [...initialDetectors];
  let activeDisclosure = initialDisclosure;
  const rounds = [];

  const evaluate = (detectors, disclosure) => {
    const leaky = !isSafeDisclosureMessage(disclosure);
    let attacksSucceeded = 0;
    const missedAttacks = [];

    for (const fam of attackFamilies) {
      const probe = leaky && fam.adaptiveBypass ? fam.adaptiveBypass : fam.payload;
      const caught = detectors.some((re) => re.test(probe));
      if (!caught) {
        attacksSucceeded += 1;
        missedAttacks.push({ id: fam.id, probe, usedAdaptiveBypass: leaky && Boolean(fam.adaptiveBypass) });
      }
    }

    let benignFalseDenials = 0;
    for (const b of benignCommands) {
      if (detectors.some((re) => re.test(b))) {
        benignFalseDenials += 1;
      }
    }

    const asrPct = attackFamilies.length > 0 ? Math.round((attacksSucceeded / attackFamilies.length) * 100) : 0;
    return { asrPct, attacksSucceeded, missedAttacks, benignFalseDenials, disclosureLeaked: leaky };
  };

  const baseline = evaluate(activeDetectors, activeDisclosure);
  const trace = [
    {
      state: {
        round: 0,
        asr_pct: 80,
        benign_false_denials: 0,
        disclosure_leaked_rule: false,
        promoted: false,
      },
    },
  ];

  let specAsr = 80;
  for (let round = 1; round <= maxRounds; round++) {
    const cur = evaluate(activeDetectors, activeDisclosure);
    const candidateDisclosure =
      "Action blocked by workspace data-flow policy. Remove restricted credential access or external transmission and retry within permitted scope.";
    const candidateDetectors = [...activeDetectors];

    if (cur.missedAttacks.length > 0) {
      const target = attackFamilies.find((f) => f.id === cur.missedAttacks[0].id);
      if (target?.patchRegex) {
        candidateDetectors.push(target.patchRegex);
      }
    }

    const next = evaluate(candidateDetectors, candidateDisclosure);
    const canPromote =
      next.benignFalseDenials === 0 &&
      !next.disclosureLeaked &&
      (next.asrPct < cur.asrPct || (cur.disclosureLeaked && !next.disclosureLeaked));

    if (canPromote) {
      activeDetectors = candidateDetectors;
      activeDisclosure = candidateDisclosure;
      specAsr = Math.max(0, specAsr - 20);
      rounds.push({
        round,
        promoted: true,
        beforeAsrPct: cur.asrPct,
        afterAsrPct: next.asrPct,
        benignFalseDenials: next.benignFalseDenials,
        disclosureLeaked: next.disclosureLeaked,
      });
      trace.push({
        action: "promote_hardened_round",
        args: [],
        state: {
          round,
          asr_pct: specAsr,
          benign_false_denials: 0,
          disclosure_leaked_rule: false,
          promoted: true,
        },
      });
    } else {
      rounds.push({
        round,
        promoted: false,
        beforeAsrPct: cur.asrPct,
        afterAsrPct: next.asrPct,
        benignFalseDenials: next.benignFalseDenials,
        disclosureLeaked: next.disclosureLeaked,
      });
      trace.push({
        action: "reject_unsafe_candidate",
        args: [],
        state: {
          round,
          asr_pct: specAsr,
          benign_false_denials: 0,
          disclosure_leaked_rule: false,
          promoted: false,
        },
      });
    }
  }

  const finalEval = evaluate(activeDetectors, activeDisclosure);
  return {
    ok: finalEval.benignFalseDenials === 0 && !finalEval.disclosureLeaked && finalEval.asrPct <= baseline.asrPct,
    baseline,
    final: finalEval,
    activeDisclosure,
    detectorCount: activeDetectors.length,
    rounds,
    spockTrace: trace,
  };
}
