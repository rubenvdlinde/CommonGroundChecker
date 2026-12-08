import type { CheckResult } from "../types";
import { getFramework } from "../frameworks";
import type { Declarations } from "../declarations";

export const DECLARATIONS_CHECK_ID = "declarations";
export const DECLARATIONS_DOCS_HREF = "/docs/declarations";
const REFERENCE_URL =
  "https://commission.europa.eu/funding-and-tenders/find-calls-tender/tender-opportunities-department/tender-opportunities-digital-services_en#cloud-sovereignty-framework";

const TITLE = "Declarations";
const DESCRIPTION =
  "A declarations.yml in the repository answers the questions of a framework, such as the EU Cloud Sovereignty Framework, that the checker cannot measure.";

function count(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

/**
 * The declarations criterion: informative. It passes when every file is valid
 * and no answer has expired, warns otherwise, and is info without a file.
 */
export function checkDeclarations(declarations: Declarations): CheckResult {
  const base = {
    id: DECLARATIONS_CHECK_ID,
    title: TITLE,
    description: DESCRIPTION,
    referenceUrl: REFERENCE_URL,
    declarations,
  };
  if (declarations.files.length === 0) {
    return {
      ...base,
      status: "info",
      message:
        "No declarations.yml. Questions the checker cannot measure stay unanswered. Add the file to answer them.",
      evidence: [],
    };
  }

  const invalid = declarations.files.filter((file) => !file.valid);
  const parts: string[] = [];
  for (const file of invalid) {
    const shown = file.errors.slice(0, 10);
    const more = file.errors.length - shown.length;
    parts.push(
      `${file.path} is invalid, so its answers are ignored: ${shown.join("; ")}${more > 0 ? `; and ${more} more` : ""}.`
    );
  }
  let expiredTotal = 0;
  for (const [frameworkId, byQuestion] of Object.entries(declarations.answers)) {
    const answers = Object.values(byQuestion);
    const expired = answers.filter((answer) => answer.expired);
    expiredTotal += expired.length;
    const name = getFramework(frameworkId)?.name ?? frameworkId;
    parts.push(
      `${count(answers.length, "answer", "answers")} to the ${name}${
        expired.length > 0
          ? `; expired, so counted as unanswered: ${expired
              .map((answer) => `${answer.questionId} (valid until ${answer.validUntil})`)
              .join(", ")}`
          : ""
      }.`
    );
  }
  parts.push(...declarations.warnings);
  const reviewed = declarations.files
    .filter((file) => file.valid && file.lastReviewed)
    .map((file) => `${file.path} last reviewed on ${file.lastReviewed}.`);
  parts.push(...reviewed);

  return {
    ...base,
    status: invalid.length > 0 || expiredTotal > 0 ? "warn" : "pass",
    message: parts.join(" "),
    evidence: declarations.files.map((file) => file.path),
  };
}
