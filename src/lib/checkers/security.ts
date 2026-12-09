import type { CheckResult } from "../types";
import { checkRepositoryRule, ruleOf } from "../developerOverheid/rules";

/** SECURITY.md in the root, .github/ or docs/, the developer.overheid.nl rule MISSING_SECURITY_FILE. */
export function checkSecurity(tree: string[]): CheckResult {
  return checkRepositoryRule(ruleOf("security")!, tree, {
    title: "Security policy",
    description:
      "A SECURITY.md should explain how to report vulnerabilities privately, which versions are supported, and how security disclosures are handled.",
    referenceUrl:
      "https://docs.github.com/en/code-security/getting-started/adding-a-security-policy-to-your-repository",
    elsewhere: /(^|\/)security(\.(md|rst|txt))?$/i,
  });
}
