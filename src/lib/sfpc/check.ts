/**
 * The Standard for Public Code criteria: one per criterion of the Standard,
 * sfpc-code-in-the-open to sfpc-document-codebase-maturity. Each is rated
 * from the weighted share of its requirements that is met and carries an
 * answer per requirement. They are derived on every scan from the other
 * results, the repository signals and the declarations.
 */
import { SFPC, SFPC_FRAMEWORK_ID } from "../frameworks/sfpc";
import type { MeasuredAnswer } from "../declarations/merge";
import type { CheckResult, CheckStatus, SfpcCriterionResult } from "../types";
import { assessCriteria, complianceToRating, provenanceCounts, requirementCounts, sfpcDeclarations } from "./assess";
import { measureSfpc, sfpcSignals, type SfpcContext } from "./measure";
import type { RepoSignals } from "./repoSignals";

export const SFPC_CATEGORY = "Standard for Public Code";

/** "code-in-the-open" as a criterion id: "sfpc-code-in-the-open". */
export function sfpcCheckId(criterionId: string): string {
  return `sfpc-${criterionId}`;
}

export const SFPC_CHECK_IDS = SFPC.objectives.map((criterion) => sfpcCheckId(criterion.id));

/** Compliance at or above this, with every MUST met, passes. */
export const PASS_COMPLIANCE = 0.75;
/** Compliance at or above this warns; below it fails. */
export const WARN_COMPLIANCE = 0.4;

export function criterionUrl(criterionId: string): string {
  return `${SFPC.sources[0].url}criteria/${criterionId}.html`;
}

export function statusOf(compliance: number, mustsMet: boolean): CheckStatus {
  if (mustsMet && compliance >= PASS_COMPLIANCE) return "pass";
  return compliance >= WARN_COMPLIANCE ? "warn" : "fail";
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

/** The answers the export attests for the checker: measured ones, and partial ones nobody declared. */
function measuredAnswers(criterion: SfpcCriterionResult): MeasuredAnswer[] {
  return criterion.requirements.flatMap((requirement) =>
    requirement.measured && (requirement.provenance === "measured" || requirement.provenance === "partial")
      ? [
          {
            frameworkId: SFPC_FRAMEWORK_ID,
            questionId: requirement.id,
            answerId: requirement.measured.answerId,
            evidence: [],
            checkId: sfpcCheckId(criterion.criterionId),
            rationale: `${requirement.measured.confidence === "measured" ? "Measured" : "Partly measured"}: ${requirement.measured.evidence.join(" ")}`,
          },
        ]
      : []
  );
}

/** The result of one criterion. */
export function criterionResult(criterion: SfpcCriterionResult & { applicable: boolean }): CheckResult {
  const { applicable, ...stored } = criterion;
  const definition = SFPC.objectives.find((item) => item.id === criterion.criterionId);
  const answers = requirementCounts(criterion.requirements);
  const sources = provenanceCounts(criterion.requirements);
  const contradictions = criterion.requirements.filter((item) => item.contradiction).length;
  const openMusts = criterion.requirements.filter(
    (item) => item.level === "MUST" && item.answerId !== "met" && item.answerId !== "not-applicable"
  );
  const percent = Math.round(criterion.compliance * 100);
  const message = applicable
    ? `${percent}% compliant (MUST weighs 3, SHOULD 1, MAY 0). ` +
      `${answers.met} met, ${answers.partly} partly, ${answers.notMet} not met, ${answers.unknown} unknown` +
      `${answers.notApplicable > 0 ? `, ${answers.notApplicable} not applicable` : ""} of ${criterion.requirements.length} requirements. ` +
      `${openMusts.length === 0 ? "Every MUST is met." : `MUST not met: ${openMusts.map((item) => item.id).join(", ")}.`} ` +
      `${sources.measured + sources.partial} measured, ${sources.declared} declared` +
      `${contradictions > 0 ? `; ${plural(contradictions, "contradiction")} between declaration and measurement` : ""}.`
    : `Not applicable: every requirement that counts is declared not applicable.`;
  return {
    id: sfpcCheckId(criterion.criterionId),
    title: definition?.title ?? criterion.criterionId,
    description: definition?.description ?? "",
    status: applicable ? statusOf(criterion.compliance, criterion.mustsMet) : "info",
    ...(applicable ? { rating: Math.round(complianceToRating(criterion.compliance) * 100) / 100 } : { notApplicable: true }),
    message,
    evidence: [],
    referenceUrl: criterionUrl(criterion.criterionId),
    sfpc: stored,
    frameworkAnswers: measuredAnswers(criterion),
  };
}

/** The repository signals stored by an earlier analysis of the same commit, if any. */
export function storedRepoSignals(results: CheckResult[] | null | undefined): RepoSignals | null {
  return (results ?? []).find((result) => result.sfpc?.repoSignals)?.sfpc?.repoSignals ?? null;
}

/** The sixteen Standard for Public Code criteria of a scan. */
export function checkSfpc(results: CheckResult[], context: SfpcContext): CheckResult[] {
  const declarations = results.find((result) => result.declarations)?.declarations;
  const criteria = assessCriteria(measureSfpc(sfpcSignals(results, context)), sfpcDeclarations(declarations));
  return criteria.map((criterion, index) =>
    criterionResult(index === 0 && context.repo ? { ...criterion, repoSignals: context.repo } : criterion)
  );
}
