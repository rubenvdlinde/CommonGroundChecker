import type { CheckResult } from "../types";
import { checkRepositoryRule, ruleOf } from "../developerOverheid/rules";

/** CONTRIBUTING.md in the root, the developer.overheid.nl rule MISSING_CONTRIBUTING_FILE. */
export function checkContributing(tree: string[]): CheckResult {
  return checkRepositoryRule(ruleOf("contributing")!, tree, {
    title: "Contributing guide",
    description:
      "A CONTRIBUTING.md in the root should explain how external developers can propose changes, run checks, and submit pull requests.",
    referenceUrl:
      "https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/setting-guidelines-for-repository-contributors",
    elsewhere: /(^|\/)contributing(\.(md|rst|txt))?$/i,
  });
}
