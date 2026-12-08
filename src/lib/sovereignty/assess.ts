/**
 * The CSF assessment of a component: per question the answer that counts
 * (declared over measured), per objective a SEAL and a score, and overall the
 * lowest objective SEAL, the weakest-link rule of the framework.
 *
 * - An unanswered question counts as SEAL-0 and 0 points.
 * - A declaration sets the answer, also above what was measured; when it
 *   claims more than the evidence allows, or less than a measured answer, the
 *   contradiction is shown. An expired declaration does not count.
 * - A question declared not applicable is left out of its objective: it sets
 *   no SEAL and adds no points or maximum points. An objective whose questions
 *   are all not applicable has no SEAL and no score, and is skipped by the
 *   weakest-link rule and the Sovereignty Score.
 * - The objective SEAL is the lowest SEAL of its questions; its score is its
 *   points over its maximum points.
 * - The category rating is the CSF Sovereignty Score (the weighted objective
 *   scores, 0 to 1) mapped linearly onto 0.5 to 5.5: 0.5 + 5 x score.
 */
import { CSF, CSF_FRAMEWORK_ID } from "../frameworks/csf";
import { ANSWER_NOT_APPLICABLE, getAnswer, type DeclaredAnswer, type Declarations } from "../declarations";
import type { Framework, FrameworkQuestion } from "../frameworks/types";
import type { AnswerProvenance, SovereigntyObjectiveResult, SovereigntyQuestionResult } from "../types";
import type { Measurement } from "./measure";

/** The declared answer to a question, or undefined when the supplier did not declare one. */
export type DeclaredAnswerLookup = (questionId: string) => DeclaredAnswer | undefined;

export const NO_DECLARATIONS: DeclaredAnswerLookup = () => undefined;

/** The CSF answers of a repository's declarations. */
export function csfDeclarations(declarations: Declarations | null | undefined): DeclaredAnswerLookup {
  return declarations ? (questionId) => getAnswer(declarations, CSF_FRAMEWORK_ID, questionId) : NO_DECLARATIONS;
}

function answerNumber(id: string | undefined): number {
  return Number(id ?? 0);
}

function contradictionOf(question: FrameworkQuestion, measurement: Measurement | undefined, declared: DeclaredAnswer | undefined): string | null {
  if (!measurement || !declared || declared.expired) return null;
  if (declared.answerId === ANSWER_NOT_APPLICABLE) return `Declared not applicable, but the scan measured answer ${measurement.answerId}.`;
  const top = question.answers[question.answers.length - 1]?.id;
  const max = measurement.maxAnswerId ?? top;
  if (answerNumber(declared.answerId) > answerNumber(max)) {
    return `Declared answer ${declared.answerId}, but the evidence allows at most answer ${max}.`;
  }
  if (measurement.confidence === "measured" && answerNumber(declared.answerId) < answerNumber(measurement.answerId)) {
    return `Declared answer ${declared.answerId}, lower than the measured answer ${measurement.answerId}.`;
  }
  return null;
}

/** One question with the answer that counts and where it comes from. */
export function assessQuestion(
  question: FrameworkQuestion,
  measurement: Measurement | undefined,
  declared: DeclaredAnswer | undefined
): SovereigntyQuestionResult {
  const notApplicable = !!declared && !declared.expired && declared.answerId === ANSWER_NOT_APPLICABLE;
  const validDeclaration =
    notApplicable || (!!declared && !declared.expired && question.answers.some((answer) => answer.id === declared.answerId));
  const answerId = validDeclaration ? declared!.answerId : (measurement?.answerId ?? null);
  const answer = question.answers.find((item) => item.id === answerId) ?? null;
  const provenance: AnswerProvenance = notApplicable
    ? "declared"
    : !answer
    ? "unknown"
    : validDeclaration
      ? "declared"
      : measurement!.confidence === "measured"
        ? "measured"
        : "partial";
  const top = question.answers[question.answers.length - 1]?.id ?? "1";
  return {
    id: question.id,
    title: question.title,
    answerId: notApplicable ? ANSWER_NOT_APPLICABLE : (answer?.id ?? null),
    answerText: notApplicable ? "Not applicable" : answer?.text || null,
    seal: notApplicable ? null : (answer?.seal ?? 0),
    points: answer?.points ?? 0,
    maxPoints: notApplicable ? 0 : question.maxPoints,
    provenance,
    measured: measurement
      ? {
          answerId: measurement.answerId,
          confidence: measurement.confidence,
          evidence: measurement.evidence,
          maxAnswerId: measurement.maxAnswerId ?? top,
        }
      : null,
    declared: declared
      ? {
          answerId: declared.answerId,
          evidence: declared.evidence.map((item) => (item.title ? `${item.title}: ${item.url}` : item.url)),
          declaredBy: declared.declaredBy,
          declaredAt: declared.declaredAt,
          ...(declared.validUntil ? { validUntil: declared.validUntil } : {}),
          ...(declared.note ? { note: declared.note } : {}),
          expired: declared.expired,
        }
      : null,
    contradiction: contradictionOf(question, measurement, declared),
  };
}

/** The lowest of the SEALs that count; null when every question is not applicable. */
function lowest(seals: Array<number | null>): number | null {
  const counted = seals.filter((seal): seal is number => seal !== null);
  return counted.length > 0 ? Math.min(...counted) : null;
}

/** Every objective of the framework, assessed from the measurements and declarations. */
export function assessObjectives(
  measurements: Record<string, Measurement>,
  declarations: DeclaredAnswerLookup = NO_DECLARATIONS,
  framework: Framework = CSF
): SovereigntyObjectiveResult[] {
  return framework.objectives.map((objective) => {
    const questions = framework.questions
      .filter((question) => question.objectiveId === objective.id)
      .map((question) => assessQuestion(question, measurements[question.id], declarations(question.id)));
    return {
      objectiveId: objective.id,
      seal: lowest(questions.map((question) => question.seal)),
      points: questions.reduce((sum, question) => sum + question.points, 0),
      maxPoints: questions.reduce((sum, question) => sum + question.maxPoints, 0),
      weight: objective.weight,
      questions,
      frameworkVersion: framework.version,
    };
  });
}

/** The share of an objective's maximum points it earned, 0 to 1. */
export function objectiveScore(objective: Pick<SovereigntyObjectiveResult, "points" | "maxPoints">): number {
  return objective.maxPoints > 0 ? Math.min(1, Math.max(0, objective.points / objective.maxPoints)) : 0;
}

/** A score from 0 to 1 on the 0.5 to 5.5 rating scale. */
export function scoreToRating(score: number): number {
  return 0.5 + 5 * Math.min(1, Math.max(0, score));
}

/** The CSF Sovereignty Score: the weighted objective scores, 0 to 1. */
export function sovereigntyScore(objectives: SovereigntyObjectiveResult[]): number {
  const applicable = objectives.filter((objective) => objective.seal !== null);
  const weight = applicable.reduce((sum, objective) => sum + objective.weight, 0);
  if (weight <= 0) return 0;
  return applicable.reduce((sum, objective) => sum + objectiveScore(objective) * objective.weight, 0) / weight;
}

/** The overall SEAL: the lowest SEAL of the applicable objectives. Null when none applies. */
export function overallSeal(objectives: Array<Pick<SovereigntyObjectiveResult, "seal">>): number | null {
  return lowest(objectives.map((objective) => objective.seal));
}

export interface ProvenanceCounts {
  measured: number;
  partial: number;
  declared: number;
  unknown: number;
}

export function provenanceCounts(objectives: SovereigntyObjectiveResult[]): ProvenanceCounts {
  const counts: ProvenanceCounts = { measured: 0, partial: 0, declared: 0, unknown: 0 };
  for (const objective of objectives) for (const question of objective.questions) counts[question.provenance] += 1;
  return counts;
}
