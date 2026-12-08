/**
 * The Sovereignty (CSF) criteria: one per objective of the EU Cloud
 * Sovereignty Framework, sov-1 to sov-8. Each is rated from its objective's
 * score and carries its SEAL and an answer per question. They are derived on
 * every scan from the other results, the code signals and the declarations.
 */
import { CSF } from "../frameworks/csf";
import type { CheckResult, CheckStatus, SovereigntyObjectiveResult } from "../types";
import { assessObjectives, csfDeclarations, objectiveScore, scoreToRating } from "./assess";
import type { MeasuredAnswer } from "../declarations/merge";
import { CSF_FRAMEWORK_ID } from "../frameworks/csf";
import type { CodeSignals } from "./codeSignals";
import { measureCsf } from "./measure";
import { sovereigntySignals, type SovereigntyContext } from "./signals";

export const SOVEREIGNTY_CATEGORY = "Sovereignty (CSF)";

/** "SOV-6" as a criterion id: "sov-6". */
export function sovereigntyCheckId(objectiveId: string): string {
  return objectiveId.toLowerCase();
}

export const SOVEREIGNTY_CHECK_IDS = CSF.objectives.map((objective) => sovereigntyCheckId(objective.id));

export const CSF_REFERENCE_URL =
  "https://commission.europa.eu/funding-and-tenders/find-calls-tender/tender-opportunities-department/tender-opportunities-digital-services_en#cloud-sovereignty-framework";

/** The SEAL names of the framework, "SEAL-2 Data sovereignty". */
export function sealLabel(seal: number | null): string {
  if (seal === null) return "SEAL unknown";
  const level = CSF.levels.find((item) => item.value === seal);
  return level ? `${level.id} ${level.title}` : `SEAL-${seal}`;
}

function statusOf(seal: number): CheckStatus {
  if (seal >= 3) return "pass";
  return seal >= 1 ? "warn" : "fail";
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

/** The measured answers of an objective, as the CycloneDX export reads them. */
function measuredAnswers(objective: SovereigntyObjectiveResult): MeasuredAnswer[] {
  return objective.questions.flatMap((question) =>
    question.measured
      ? [
          {
            frameworkId: CSF_FRAMEWORK_ID,
            questionId: question.id,
            answerId: question.measured.answerId,
            evidence: [],
            checkId: sovereigntyCheckId(objective.objectiveId),
            rationale: `${question.measured.confidence === "measured" ? "Measured" : "Partly measured"}: ${question.measured.evidence.join(" ")}`,
          },
        ]
      : []
  );
}

/** The result of one objective. */
export function objectiveResult(objective: SovereigntyObjectiveResult): CheckResult {
  const definition = CSF.objectives.find((item) => item.id === objective.objectiveId);
  const count = (provenance: string) => objective.questions.filter((question) => question.provenance === provenance).length;
  const measured = count("measured") + count("partial");
  const declared = count("declared");
  const unknown = count("unknown");
  const contradictions = objective.questions.filter((question) => question.contradiction).length;
  const weakest = objective.questions.filter((question) => question.seal === objective.seal).map((question) => question.id);
  const weakestText = weakest.length > 0 ? ` (${weakest.join(", ")})` : "";
  const score = objectiveScore(objective);
  if (objective.seal === null) {
    return {
      id: sovereigntyCheckId(objective.objectiveId),
      title: `${objective.objectiveId} ${definition?.title ?? ""}`.trim(),
      description: definition?.description ?? "",
      status: "info",
      notApplicable: true,
      message: `Not applicable: the supplier declared all ${objective.questions.length} questions not applicable. The objective is left out of the overall SEAL and the score.`,
      evidence: [],
      referenceUrl: CSF_REFERENCE_URL,
      sovereignty: objective,
      frameworkAnswers: measuredAnswers(objective),
    };
  }
  return {
    id: sovereigntyCheckId(objective.objectiveId),
    title: `${objective.objectiveId} ${definition?.title ?? ""}`.trim(),
    description: definition?.description ?? "",
    status: statusOf(objective.seal),
    rating: Math.round(scoreToRating(score) * 100) / 100,
    message:
      `${sealLabel(objective.seal)}: the lowest SEAL of its ${objective.questions.length} questions${weakestText}. ` +
      `Score ${Math.round(score * 100)}% of its points. ${measured} measured, ${declared} declared, ${unknown} unknown` +
      `${unknown > 0 ? "; unknown answers count as SEAL-0" : ""}${contradictions > 0 ? `; ${plural(contradictions, "contradiction")} between declaration and measurement` : ""}.`,
    evidence: [],
    referenceUrl: CSF_REFERENCE_URL,
    sovereignty: objective,
    frameworkAnswers: measuredAnswers(objective),
  };
}

/** The code signals stored by an earlier analysis of the same commit, if any. */
export function storedCodeSignals(results: CheckResult[] | null | undefined): CodeSignals | null {
  return (results ?? []).find((result) => result.sovereignty?.codeSignals)?.sovereignty?.codeSignals ?? null;
}

/** The eight sovereignty criteria of a scan. */
export function checkSovereignty(results: CheckResult[], context: SovereigntyContext): CheckResult[] {
  const signals = sovereigntySignals(results, context);
  const declarations = results.find((result) => result.declarations)?.declarations;
  const objectives = assessObjectives(measureCsf(signals), csfDeclarations(declarations));
  return objectives.map((objective, index) =>
    objectiveResult(index === 0 && context.code ? { ...objective, codeSignals: context.code } : objective)
  );
}
