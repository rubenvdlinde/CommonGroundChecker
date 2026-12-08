/**
 * Combines the answers a check measured with the answers a supplier declared,
 * by the rule of ./precedence: a fully measured answer wins and a declaration
 * that says otherwise is kept as a contradiction, which the CycloneDX export
 * records as a counter claim; a declaration wins over a partial measurement,
 * which is kept next to it as a signal.
 */
import { findAnswer, findQuestion, getFramework } from "../frameworks";
import type { DeclaredAnswer, DeclaredEvidence } from "./index";
import { resolveAnswer, type MeasurementConfidence } from "./precedence";

/** An answer a check measured; the check puts it on CheckResult.frameworkAnswers. */
export interface MeasuredAnswer {
  frameworkId: string;
  questionId: string;
  answerId: string;
  /** Taken from the framework when left out */
  seal?: 0 | 1 | 2 | 3 | 4;
  evidence: DeclaredEvidence[];
  /** Id of the check that measured it */
  checkId: string;
  /** Why the check chose this answer */
  rationale?: string;
  /** Measured is the answer, partial a signal; read from the rationale and the framework when left out */
  confidence?: MeasurementConfidence;
}

export interface MergedAnswer {
  questionId: string;
  answerId: string;
  seal?: 0 | 1 | 2 | 3 | 4;
  source: "measured" | "declared";
  /** The measurement: the answer when the source is measured, else a signal next to the declaration */
  measured?: MeasuredAnswer;
  /** The declaration, when one that has not expired exists */
  declared?: DeclaredAnswer;
  /** Both exist and give different answers */
  contradiction: boolean;
}

function sealOf(frameworkId: string, questionId: string, answerId: string): MergedAnswer["seal"] {
  const framework = getFramework(frameworkId);
  const question = framework ? findQuestion(framework, questionId) : undefined;
  return question ? (findAnswer(question, answerId)?.seal as MergedAnswer["seal"]) : undefined;
}

/** The confidence of a measured answer; older results carry it only in the rationale. */
export function confidenceOf(answer: MeasuredAnswer): MeasurementConfidence {
  if (answer.confidence) return answer.confidence;
  if (answer.rationale?.startsWith("Partly measured")) return "partial";
  const framework = getFramework(answer.frameworkId);
  const question = framework ? findQuestion(framework, answer.questionId) : undefined;
  return !question || question.measurability === "measurable" ? "measured" : "partial";
}

/**
 * One answer per question that is measured or declared, in the order of the
 * framework when it is known. Expired declarations count as unanswered.
 */
export function mergeAnswers(measured: MeasuredAnswer[], declared: DeclaredAnswer[], frameworkId?: string): MergedAnswer[] {
  const measuredBy = new Map<string, MeasuredAnswer>();
  for (const answer of measured) {
    if (frameworkId && answer.frameworkId !== frameworkId) continue;
    if (!measuredBy.has(answer.questionId)) measuredBy.set(answer.questionId, answer);
  }
  const declaredBy = new Map<string, DeclaredAnswer>();
  for (const answer of declared) {
    if (!answer.expired && !declaredBy.has(answer.questionId)) declaredBy.set(answer.questionId, answer);
  }
  const merged: MergedAnswer[] = [];
  for (const questionId of new Set([...measuredBy.keys(), ...declaredBy.keys()])) {
    const measurement = measuredBy.get(questionId);
    const declaration = declaredBy.get(questionId);
    const outcome = resolveAnswer({
      measured: measurement ? { answerId: measurement.answerId, confidence: confidenceOf(measurement) } : null,
      declared: declaration ?? null,
    });
    const source = outcome.provenance === "declared" ? "declared" : "measured";
    merged.push({
      questionId,
      answerId: outcome.answerId!,
      seal:
        source === "declared"
          ? declaration!.seal
          : (measurement!.seal ?? sealOf(measurement!.frameworkId, questionId, measurement!.answerId)),
      source,
      ...(measurement ? { measured: measurement } : {}),
      ...(declaration ? { declared: declaration } : {}),
      contradiction: outcome.contradiction,
    });
  }
  const framework = getFramework(frameworkId ?? measured[0]?.frameworkId ?? "");
  const order = new Map((framework?.questions ?? []).map((question, index) => [question.id, index]));
  return merged.sort((a, b) => (order.get(a.questionId) ?? order.size) - (order.get(b.questionId) ?? order.size));
}
