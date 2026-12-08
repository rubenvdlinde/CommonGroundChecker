/**
 * The Standard for Public Code assessment of a component: per requirement the
 * answer that counts, per criterion a compliance share and a rating.
 *
 * - A measured answer wins over a declaration; a declaration that says
 *   otherwise is kept as a contradiction. A declaration overrides a partial
 *   measurement, which is a signal, not the answer.
 * - An expired declaration does not count.
 * - Met counts 1, partly met 0.5, not met and unanswered 0.
 * - A MUST requirement weighs 3, a SHOULD 1, a MAY 0: a MAY is shown, never counted.
 * - A requirement declared not applicable is left out of its criterion. A
 *   criterion with no counted requirement left is not applicable and is left
 *   out of the category.
 * - Compliance is the weighted share of the counted requirements that is met;
 *   the criterion rating is 0.5 + 5 x compliance.
 */
import { ANSWER_NOT_APPLICABLE, getAnswer, type DeclaredAnswer, type Declarations } from "../declarations";
import {
  SFPC,
  SFPC_ANSWER_MET,
  SFPC_ANSWER_PARTLY,
  SFPC_FRAMEWORK_ID,
  requirementWeight,
} from "../frameworks/sfpc";
import type { FrameworkQuestion } from "../frameworks/types";
import type { AnswerProvenance, SfpcCriterionResult, SfpcRequirementResult } from "../types";
import type { Measurement } from "./measure";

export type DeclaredAnswerLookup = (requirementId: string) => DeclaredAnswer | undefined;

export const NO_DECLARATIONS: DeclaredAnswerLookup = () => undefined;

/** The sfpc answers of a repository's declarations. */
export function sfpcDeclarations(declarations: Declarations | null | undefined): DeclaredAnswerLookup {
  return declarations ? (id) => getAnswer(declarations, SFPC_FRAMEWORK_ID, id) : NO_DECLARATIONS;
}

const ANSWER_TEXT: Record<string, string> = {
  met: "met",
  partly: "partly met",
  "not-met": "not met",
  [ANSWER_NOT_APPLICABLE]: "not applicable",
};

/** The value of an answer in the compliance share. */
export function answerValue(answerId: string | null): number {
  if (answerId === SFPC_ANSWER_MET) return 1;
  if (answerId === SFPC_ANSWER_PARTLY) return 0.5;
  return 0;
}

function declaredOf(declared: DeclaredAnswer | undefined): SfpcRequirementResult["declared"] {
  return declared
    ? {
        answerId: declared.answerId,
        evidence: declared.evidence.map((item) => (item.title ? `${item.title}: ${item.url}` : item.url)),
        declaredBy: declared.declaredBy,
        declaredAt: declared.declaredAt,
        ...(declared.validUntil ? { validUntil: declared.validUntil } : {}),
        ...(declared.note ? { note: declared.note } : {}),
        expired: declared.expired,
      }
    : null;
}

/** One requirement with the answer that counts and where it comes from. */
export function assessRequirement(
  requirement: FrameworkQuestion,
  measurement: Measurement | undefined,
  declared: DeclaredAnswer | undefined
): SfpcRequirementResult {
  const valid =
    !!declared &&
    !declared.expired &&
    (declared.answerId === ANSWER_NOT_APPLICABLE || requirement.answers.some((answer) => answer.id === declared.answerId));
  const wins = measurement?.confidence === "measured";
  let answerId: string | null = null;
  let provenance: AnswerProvenance = "unknown";
  if (wins) {
    answerId = measurement!.answerId;
    provenance = "measured";
  } else if (valid) {
    answerId = declared!.answerId;
    provenance = "declared";
  } else if (measurement) {
    answerId = measurement.answerId;
    provenance = "partial";
  }
  const contradiction =
    wins && valid && declared!.answerId !== measurement!.answerId
      ? `Declared ${ANSWER_TEXT[declared!.answerId] ?? declared!.answerId}, but the scan measured ${ANSWER_TEXT[measurement!.answerId]}; the measurement counts.`
      : null;
  return {
    id: requirement.id,
    level: requirement.level ?? "MAY",
    text: requirement.text,
    answerId,
    provenance,
    measured: measurement ? { answerId: measurement.answerId, confidence: measurement.confidence, evidence: measurement.evidence } : null,
    declared: declaredOf(declared),
    contradiction,
  };
}

/** The requirements that count: not a MAY, not declared not applicable. */
export function countedRequirements(requirements: SfpcRequirementResult[]): SfpcRequirementResult[] {
  return requirements.filter((item) => requirementWeight(item.level) > 0 && item.answerId !== ANSWER_NOT_APPLICABLE);
}

/** The weighted share of the counted requirements that is met, 0 to 1; null when none counts. */
export function complianceOf(requirements: SfpcRequirementResult[]): number | null {
  const counted = countedRequirements(requirements);
  const total = counted.reduce((sum, item) => sum + requirementWeight(item.level), 0);
  if (total <= 0) return null;
  return counted.reduce((sum, item) => sum + requirementWeight(item.level) * answerValue(item.answerId), 0) / total;
}

/** Every applicable MUST requirement is met. */
export function mustsMet(requirements: SfpcRequirementResult[]): boolean {
  return countedRequirements(requirements)
    .filter((item) => item.level === "MUST")
    .every((item) => item.answerId === SFPC_ANSWER_MET);
}

/** A compliance share on the 0.5 to 5.5 rating scale. */
export function complianceToRating(compliance: number): number {
  return 0.5 + 5 * Math.min(1, Math.max(0, compliance));
}

/** Every criterion of the Standard, assessed from the measurements and declarations; compliance null when not applicable. */
export function assessCriteria(
  measurements: Record<string, Measurement>,
  declarations: DeclaredAnswerLookup = NO_DECLARATIONS
): Array<SfpcCriterionResult & { applicable: boolean }> {
  return SFPC.objectives.map((criterion) => {
    const requirements = SFPC.questions
      .filter((question) => question.objectiveId === criterion.id)
      .map((question) => assessRequirement(question, measurements[question.id], declarations(question.id)));
    const compliance = complianceOf(requirements);
    return {
      criterionId: criterion.id,
      compliance: compliance ?? 0,
      applicable: compliance !== null,
      mustsMet: mustsMet(requirements),
      requirements,
      standardVersion: SFPC.version,
    };
  });
}

export interface RequirementCounts {
  met: number;
  partly: number;
  notMet: number;
  unknown: number;
  notApplicable: number;
}

/** How many requirements are met, partly met, not met, unanswered and not applicable. */
export function requirementCounts(requirements: SfpcRequirementResult[]): RequirementCounts {
  const counts: RequirementCounts = { met: 0, partly: 0, notMet: 0, unknown: 0, notApplicable: 0 };
  for (const item of requirements) {
    if (item.answerId === null) counts.unknown += 1;
    else if (item.answerId === ANSWER_NOT_APPLICABLE) counts.notApplicable += 1;
    else if (item.answerId === SFPC_ANSWER_MET) counts.met += 1;
    else if (item.answerId === SFPC_ANSWER_PARTLY) counts.partly += 1;
    else counts.notMet += 1;
  }
  return counts;
}

export interface ProvenanceCounts {
  measured: number;
  partial: number;
  declared: number;
  unknown: number;
}

export function provenanceCounts(requirements: SfpcRequirementResult[]): ProvenanceCounts {
  const counts: ProvenanceCounts = { measured: 0, partial: 0, declared: 0, unknown: 0 };
  for (const item of requirements) counts[item.provenance] += 1;
  return counts;
}
