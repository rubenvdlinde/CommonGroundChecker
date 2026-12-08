/**
 * Combines the answers a check measured with the answers a supplier declared.
 * Where both answer a question the measurement wins; a declaration that says
 * otherwise is kept as a contradiction, which the CycloneDX export records as
 * a counter claim.
 */
import { findAnswer, findQuestion, getFramework } from "../frameworks";
import type { DeclaredAnswer, DeclaredEvidence } from "./index";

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
}

export interface MergedAnswer {
  questionId: string;
  answerId: string;
  seal?: 0 | 1 | 2 | 3 | 4;
  source: "measured" | "declared";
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

/**
 * One answer per question that is measured or declared, in the order of the
 * framework when it is known. Expired declarations count as unanswered.
 */
export function mergeAnswers(measured: MeasuredAnswer[], declared: DeclaredAnswer[], frameworkId?: string): MergedAnswer[] {
  const byQuestion = new Map<string, MergedAnswer>();
  for (const answer of measured) {
    if (frameworkId && answer.frameworkId !== frameworkId) continue;
    if (byQuestion.has(answer.questionId)) continue;
    byQuestion.set(answer.questionId, {
      questionId: answer.questionId,
      answerId: answer.answerId,
      seal: answer.seal ?? sealOf(answer.frameworkId, answer.questionId, answer.answerId),
      source: "measured",
      measured: answer,
      contradiction: false,
    });
  }
  for (const answer of declared) {
    if (answer.expired) continue;
    const existing = byQuestion.get(answer.questionId);
    if (existing) {
      existing.declared = answer;
      existing.contradiction = existing.answerId !== answer.answerId;
      continue;
    }
    byQuestion.set(answer.questionId, {
      questionId: answer.questionId,
      answerId: answer.answerId,
      seal: answer.seal,
      source: "declared",
      declared: answer,
      contradiction: false,
    });
  }
  const framework = getFramework(frameworkId ?? measured[0]?.frameworkId ?? "");
  const order = new Map((framework?.questions ?? []).map((question, index) => [question.id, index]));
  return [...byQuestion.values()].sort(
    (a, b) => (order.get(a.questionId) ?? order.size) - (order.get(b.questionId) ?? order.size)
  );
}
