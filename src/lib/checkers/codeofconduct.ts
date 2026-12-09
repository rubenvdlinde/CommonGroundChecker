import type { CheckResult } from "../types";
import { checkRepositoryRule, ruleOf } from "../developerOverheid/rules";

/** CODE_OF_CONDUCT.md in the root, .github/ or docs/, the developer.overheid.nl rule MISSING_CODE_OF_CONDUCT_FILE. */
export function checkCodeOfConduct(tree: string[]): CheckResult {
  return checkRepositoryRule(ruleOf("codeofconduct")!, tree, {
    title: "Code of Conduct",
    description:
      "A Code of Conduct should define expected behavior and reporting channels to maintain a safe and inclusive contribution environment.",
    referenceUrl: "https://opensource.guide/code-of-conduct/",
    elsewhere: /(^|\/)code[-_]?of[-_]?conduct(\.(md|rst|txt))?$/i,
  });
}
