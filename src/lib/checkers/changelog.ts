import type { CheckResult } from "../types";
import { checkRepositoryRule, ruleOf } from "../developerOverheid/rules";

/** CHANGELOG or CHANGELOG.md in the root, .github/ or docs/, the developer.overheid.nl rule MISSING_CHANGELOG_FILE. */
export function checkChangelog(tree: string[]): CheckResult {
  return checkRepositoryRule(ruleOf("changelog")!, tree, {
    title: "Changelog presence",
    description: "A changelog file helps stakeholders understand what changed between releases.",
    referenceUrl: "https://keepachangelog.com/en/1.0.0/",
    elsewhere: /(^|\/)(changelog|changes|history|news|release[-_]notes)(\.(md|txt|rst|adoc))?$/i,
  });
}
