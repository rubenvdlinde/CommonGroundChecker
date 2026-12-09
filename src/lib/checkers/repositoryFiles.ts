import type { CheckResult } from "../types";
import { checkRepositoryRule, ruleOf } from "../developerOverheid/rules";

/** README.md in the root, the developer.overheid.nl rule MISSING_README_FILE. */
export function checkReadme(tree: string[]): CheckResult {
  return checkRepositoryRule(ruleOf("readme")!, tree, {
    title: "README.md",
    description: "A README.md in the root says what the component is, who it is for and how to start with it.",
    elsewhere: /(^|\/)readme(\.[a-z]+)?$/i,
  });
}

/** A licence file in the root, the developer.overheid.nl rule MISSING_LICENSE_FILE. Whether the licence is open is the licence criterion. */
export function checkLicenceFile(tree: string[]): CheckResult {
  return checkRepositoryRule(ruleOf("licensefile")!, tree, {
    title: "Licence file",
    description: "A LICENSE, LICENCE or COPYING file in the root. Whether its licence is OSI-approved is the licence criterion under Governance.",
    elsewhere: /(^|\/)(licen[cs]e|copying)([.-][a-z0-9.-]+)?$/i,
  });
}

/** publiccode.yml in the root, the developer.overheid.nl rule MISSING_PUBLICCODE_FILE. Whether it is valid is the publiccode.yml criterion. */
export function checkPubliccodeFile(tree: string[]): CheckResult {
  return checkRepositoryRule(ruleOf("publiccodefile")!, tree, {
    title: "publiccode.yml file",
    description: "A publiccode.yml or publiccode.yaml in the root. Whether it is valid is the publiccode.yml criterion under Governance.",
    elsewhere: /(^|\/)publiccode\.ya?ml$/i,
  });
}
