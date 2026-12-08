/**
 * The CSF assessment of a component: per question the answer that counts, per
 * objective a SEAL and a score, and overall the lowest objective SEAL, the
 * weakest-link rule of the framework.
 *
 * - Which answer counts follows ../declarations/precedence: a fully measured
 *   answer wins over a declaration, and a declaration that says otherwise is
 *   kept as a contradiction; a declaration wins over a partial measurement,
 *   which is shown next to it. A declaration above the highest answer the
 *   evidence allows is also shown as a contradiction. An expired declaration
 *   does not count.
 * - An unanswered question is left out of the SEAL, as the Commission's
 *   calculator does: the objective SEAL is the lowest SEAL of its answered
 *   questions, and every SEAL carries its coverage (answered of applicable
 *   questions). An objective without answered questions is not assessed and
 *   is skipped by the weakest-link rule. The score still counts an unanswered
 *   question as 0 points.
 * - Nine questions give every answer SEAL 4 in the calculator, so they never
 *   lower a SEAL: they add points, but do not set their objective's SEAL. An
 *   objective whose answered questions are all of these has no SEAL.
 * - A question declared not applicable is left out of its objective: it sets
 *   no SEAL and adds no points or maximum points. An objective whose questions
 *   are all not applicable has no SEAL and no score, and is skipped by the
 *   weakest-link rule and the Sovereignty Score.
 * - The category rating is the CSF Sovereignty Score (the weighted objective
 *   scores, 0 to 1) mapped linearly onto 0.5 to 5.5: 0.5 + 5 x score.
 */
import { CSF, CSF_FRAMEWORK_ID, csfLimitsSeal } from "../frameworks/csf";
import { ANSWER_NOT_APPLICABLE, getAnswer, type DeclaredAnswer, type Declarations } from "../declarations";
import type { Framework, FrameworkQuestion } from "../frameworks/types";
import { resolveAnswer } from "../declarations/precedence";
import { coverageOf, type Coverage } from "./summary";
import type { SovereigntyObjectiveResult, SovereigntyQuestionResult } from "../types";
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

function contradictionOf(
  question: FrameworkQuestion,
  measurement: Measurement | undefined,
  declared: DeclaredAnswer | undefined,
  measurementCounts: boolean
): string | null {
  if (!measurement || !declared || declared.expired) return null;
  if (measurementCounts) {
    if (declared.answerId === measurement.answerId) return null;
    const what = declared.answerId === ANSWER_NOT_APPLICABLE ? "Declared not applicable" : `Declared answer ${declared.answerId}`;
    return `${what}, but the scan measured answer ${measurement.answerId}; the measurement counts.`;
  }
  if (declared.answerId === ANSWER_NOT_APPLICABLE) return null;
  const top = question.answers[question.answers.length - 1]?.id;
  const max = measurement.maxAnswerId ?? top;
  if (answerNumber(declared.answerId) > answerNumber(max)) {
    return `Declared answer ${declared.answerId}, but the evidence allows at most answer ${max}.`;
  }
  return null;
}

/** One question with the answer that counts and where it comes from. */
export function assessQuestion(
  question: FrameworkQuestion,
  measurement: Measurement | undefined,
  declared: DeclaredAnswer | undefined
): SovereigntyQuestionResult {
  const validDeclaration =
    !!declared &&
    !declared.expired &&
    (declared.answerId === ANSWER_NOT_APPLICABLE || question.answers.some((answer) => answer.id === declared.answerId));
  const outcome = resolveAnswer({ measured: measurement, declared: validDeclaration ? declared : null });
  const notApplicable = outcome.answerId === ANSWER_NOT_APPLICABLE;
  const answer = question.answers.find((item) => item.id === outcome.answerId) ?? null;
  const top = question.answers[question.answers.length - 1]?.id ?? "1";
  return {
    id: question.id,
    title: question.title,
    answerId: notApplicable ? ANSWER_NOT_APPLICABLE : (answer?.id ?? null),
    answerText: notApplicable ? "Not applicable" : answer?.text || null,
    seal: answer ? (answer.seal ?? 0) : null,
    points: answer?.points ?? 0,
    maxPoints: notApplicable ? 0 : question.maxPoints,
    provenance: notApplicable || answer ? outcome.provenance : "unknown",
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
    contradiction: contradictionOf(question, measurement, declared, outcome.provenance === "measured"),
  };
}

/** The lowest of the SEALs that count; null when there is none. */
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
      seal: lowest(questions.map((question) => (csfLimitsSeal(question.id) ? question.seal : null))),
      ...coverageOf(questions),
      points: questions.reduce((sum, question) => sum + question.points, 0),
      maxPoints: questions.reduce((sum, question) => sum + question.maxPoints, 0),
      weight: objective.weight,
      questions,
      frameworkVersion: framework.version,
    };
  });
}

/** Not applicable: every question was declared not applicable. */
export function objectiveNotApplicable(objective: Pick<SovereigntyObjectiveResult, "questions">): boolean {
  return coverageOf(objective.questions).applicable === 0;
}

/** Not assessed: questions apply, but none is answered. */
export function objectiveNotAssessed(objective: Pick<SovereigntyObjectiveResult, "questions">): boolean {
  const coverage = coverageOf(objective.questions);
  return coverage.applicable > 0 && coverage.answered === 0;
}

/** The share of an objective's maximum points it earned, 0 to 1. */
export function objectiveScore(objective: Pick<SovereigntyObjectiveResult, "points" | "maxPoints">): number {
  return objective.maxPoints > 0 ? Math.min(1, Math.max(0, objective.points / objective.maxPoints)) : 0;
}

/** A score from 0 to 1 on the 0.5 to 5.5 rating scale. */
export function scoreToRating(score: number): number {
  return 0.5 + 5 * Math.min(1, Math.max(0, score));
}

/** The CSF Sovereignty Score: the weighted objective scores, 0 to 1; unanswered questions count as 0 points. */
export function sovereigntyScore(objectives: SovereigntyObjectiveResult[]): number {
  const applicable = objectives.filter((objective) => !objectiveNotApplicable(objective));
  const weight = applicable.reduce((sum, objective) => sum + objective.weight, 0);
  if (weight <= 0) return 0;
  return applicable.reduce((sum, objective) => sum + objectiveScore(objective) * objective.weight, 0) / weight;
}

/** The overall SEAL: the lowest SEAL of the assessed objectives. Null when none is assessed. */
export function overallSeal(objectives: Array<Pick<SovereigntyObjectiveResult, "seal">>): number | null {
  return lowest(objectives.map((objective) => objective.seal));
}

/** The coverage of all objectives together. */
export function overallCoverage(objectives: Array<Pick<SovereigntyObjectiveResult, "questions">>): Coverage {
  return coverageOf(objectives.flatMap((objective) => objective.questions));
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

export { coverageOf, type Coverage };
