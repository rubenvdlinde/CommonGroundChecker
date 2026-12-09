/**
 * Reads declarations and measured framework answers back from a stored
 * result, by shape: the store keeps them as the scan wrote them.
 */
import type { Declarations } from "./index";
import type { MeasuredAnswer } from "./merge";

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export function readDeclarations(raw: unknown): Declarations | undefined {
  if (!isObject(raw) || typeof raw.checkedOn !== "string" || !Array.isArray(raw.files) || !isObject(raw.answers)) {
    return undefined;
  }
  return {
    checkedOn: raw.checkedOn,
    files: raw.files as Declarations["files"],
    answers: raw.answers as Declarations["answers"],
    warnings: Array.isArray(raw.warnings) ? raw.warnings.filter((item): item is string => typeof item === "string") : [],
    ...(isObject(raw.features) && Array.isArray(raw.features.functions) && Array.isArray(raw.features.standards)
      ? { features: raw.features as unknown as Declarations["features"] }
      : {}),
  };
}

export function readFrameworkAnswers(raw: unknown): MeasuredAnswer[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const answers = raw.filter(
    (item): item is MeasuredAnswer =>
      isObject(item) &&
      typeof item.frameworkId === "string" &&
      typeof item.questionId === "string" &&
      typeof item.answerId === "string" &&
      typeof item.checkId === "string"
  );
  return answers.map((answer) => ({ ...answer, evidence: Array.isArray(answer.evidence) ? answer.evidence : [] }));
}
