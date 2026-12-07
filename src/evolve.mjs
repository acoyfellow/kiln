import { checkAntiCheat } from "./anticheat.mjs";
import { AccreteIsolateStore } from "./bridges/accrete.mjs";
import { AmberCheckpointStore, generateAmberEvolveScript } from "./bridges/amber.mjs";
import { AssayBlindGrader } from "./bridges/assay.mjs";
import { SporeBridge } from "./bridges/spore.mjs";

export async function runEvolutionLoop({
  targetName = "kiln-target",
  entryFile = "src/solve.mjs",
  exportName = "solve",
  seedFiles = {},
  witnesses = [],
  hiddenTests = [],
  proposeCandidates,
  maxGenerations = 4,
  freezeThreshold = 75,
  budgetUsd = 1.0,
  sporeUrl = null,
} = {}) {
  const amber = new AmberCheckpointStore({ programId: `kiln-${targetName}` });
  const spore = new SporeBridge({ sporeUrl, box: `kiln-${targetName}`, workspaceFiles: seedFiles });
  const assay = new AssayBlindGrader({ hiddenTests, budgetUsd });
  const accrete = new AccreteIsolateStore();

  let bestScore = 0;
  let bestFiles = { ...seedFiles };
  let curriculum = [];
  let frozen = null;
  const generations = [];

  const trace = [
    {
      state: {
        generation: 0,
        best_score: 0,
        checkpoints: 0,
        anticheat_passed: false,
        blind_graded: false,
        curriculum_size: 0,
        frozen_isolate: false,
        unverified_freeze: false,
      },
    },
  ];

  let specScore = 0;
  let specCheckpoints = 0;
  let specCurriculum = 0;
  let lastAnticheatOk = false;
  let lastBlindGraded = false;

  try {
    for (let gen = 1; gen <= maxGenerations; gen++) {
      if (frozen) break;

      const proposals = await proposeCandidates({
        generation: gen,
        bestScore,
        currentFiles: { ...bestFiles },
        curriculum: [...curriculum],
        publicCard: assay.getPublicCard(),
      });

      let genWinner = null;
      const evaluated = [];

      for (let idx = 0; idx < proposals.length; idx++) {
        const cand = proposals[idx];
        const fork = await spore.fork(`g${gen}-c${idx}`, cand.files);
        try {
          const anticheat = await checkAntiCheat({
            beforeFiles: seedFiles,
            afterFiles: fork.files,
            witnesses,
          });

          if (!anticheat.ok) {
            evaluated.push({
              id: cand.id || `g${gen}-c${idx}`,
              forkId: fork.id,
              rejectedBy: "anticheat",
              violations: anticheat.violations,
              score: 0,
            });
            continue;
          }

          const grade = assay.gradeModule(fork.files[entryFile], exportName);
          evaluated.push({
            id: cand.id || `g${gen}-c${idx}`,
            forkId: fork.id,
            rejectedBy: grade.ok ? null : "assay_blind_grade",
            score: grade.score,
            passed: grade.passed,
            total: grade.total,
            failures: grade.failures || [],
          });

          if (!genWinner || grade.score > genWinner.grade.score) {
            genWinner = { cand, files: fork.files, anticheat, grade };
          }
        } finally {
          spore.cleanupFork(fork.id);
        }
      }

      if (genWinner && genWinner.grade.score > bestScore && genWinner.anticheat.ok) {
        bestScore = genWinner.grade.score;
        bestFiles = { ...genWinner.files };
        curriculum.push({
          generation: gen,
          score: bestScore,
          summary: genWinner.cand.note || `Verified improvement to ${bestScore}%`,
        });
        const hitPerfect = bestScore >= freezeThreshold;
        specScore = hitPerfect ? 100 : Math.min(100, specScore + 25);
        specCurriculum = Math.min(4, specCurriculum + 1);
        lastAnticheatOk = true;
        lastBlindGraded = true;
        trace.push({
          action: hitPerfect ? "accept_perfect_candidate" : "accept_strict_candidate",
          args: [],
          state: {
            generation: gen,
            best_score: specScore,
            checkpoints: specCheckpoints,
            anticheat_passed: true,
            blind_graded: true,
            curriculum_size: specCurriculum,
            frozen_isolate: false,
            unverified_freeze: false,
          },
        });
      } else {
        lastAnticheatOk = false;
        lastBlindGraded = false;
        trace.push({
          action: "reject_candidate",
          args: [],
          state: {
            generation: gen,
            best_score: specScore,
            checkpoints: specCheckpoints,
            anticheat_passed: false,
            blind_graded: false,
            curriculum_size: specCurriculum,
            frozen_isolate: false,
            unverified_freeze: false,
          },
        });
      }

      specCheckpoints = amber.save(gen, {
        bestScore,
        curriculumSize: curriculum.length,
        evaluatedCount: evaluated.length,
      });
      if (specCheckpoints <= 5) {
        trace.push({
          action: "checkpoint_amber",
          args: [],
          state: {
            generation: gen,
            best_score: specScore,
            checkpoints: specCheckpoints,
            anticheat_passed: lastAnticheatOk,
            blind_graded: lastBlindGraded,
            curriculum_size: specCurriculum,
            frozen_isolate: false,
            unverified_freeze: false,
          },
        });
      }

      generations.push({
        generation: gen,
        bestScore,
        evaluated,
        checkpointCount: specCheckpoints,
      });

      if (bestScore >= freezeThreshold && lastAnticheatOk && lastBlindGraded && specScore >= 75) {
        frozen = accrete.freeze({
          name: targetName,
          sourceCode: bestFiles[entryFile],
          exportName,
          proofReceipt: {
            generation: gen,
            score: bestScore,
            anticheatOk: true,
            blindGraded: true,
            hiddenTestsPassed: genWinner.grade.passed,
            hiddenTestsTotal: genWinner.grade.total,
          },
        });
        trace.push({
          action: "freeze_accrete_isolate",
          args: [],
          state: {
            generation: gen,
            best_score: specScore,
            checkpoints: specCheckpoints,
            anticheat_passed: true,
            blind_graded: true,
            curriculum_size: specCurriculum,
            frozen_isolate: true,
            unverified_freeze: false,
          },
        });
        break;
      }
    }

    return {
      ok: Boolean(frozen),
      targetName,
      bestScore,
      bestFiles,
      curriculum,
      generations,
      frozen,
      accrete,
      amberCheckpoints: amber.count(),
      amberLatest: amber.latest(),
      amberScript: generateAmberEvolveScript({ targetName, maxGenerations }),
      assayCard: assay.getPublicCard(),
      spockTrace: trace,
    };
  } finally {
    amber.close();
  }
}
