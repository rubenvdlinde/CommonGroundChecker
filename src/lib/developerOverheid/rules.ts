/**
 * The repository rules of developer.overheid.nl, the Dutch government's
 * developer portal. Its OSS register scans every listed repository with ORT and
 * the rule set in developer-overheid-nl/ort-config. The checker does not call
 * their API: it applies the same rules to its own scan of the file tree, so a
 * result equals what their configuration checks.
 */
import type { CheckResult } from "../types";

/** The category name in the rating model. */
export const DEVELOPER_OVERHEID_CATEGORY = "developer.overheid.nl";
export const DEVELOPER_OVERHEID_DOC_SLUG = "developer-overheid-nl";
export const DEVELOPER_OVERHEID_DOC_HREF = `/docs/${DEVELOPER_OVERHEID_DOC_SLUG}`;

/** The release of their rule set the rules below follow. */
export const ORT_CONFIG_VERSION = "v0.0.4";
export const ORT_CONFIG_URL = "https://github.com/developer-overheid-nl/ort-config";
export const ORT_CONFIG_RELEASE_URL = `${ORT_CONFIG_URL}/releases/tag/${ORT_CONFIG_VERSION}`;
export const DEVELOPER_OVERHEID_URL = "https://developer.overheid.nl";
export const OSS_REGISTER_URL = "https://oss.developer.overheid.nl/repositories";
export const LAUNCH_CHECKLIST_URL = "https://developer.overheid.nl/kennisbank/open-source/tutorials/os-checklist";

/** The ORT severity their rule reports; the score counts both the same. */
export type OrtSeverity = "ERROR" | "WARNING";

export interface RepositoryRule {
  /** Their rule id */
  rule: string;
  /** The checker criterion that applies the rule */
  criterionId: string;
  severity: OrtSeverity;
  /** The file, as people name it */
  file: string;
  /** Where their rule looks, in words */
  where: string;
  /** Their "how to fix" page */
  howToFixUrl: string;
  /** True for a path of the file tree the rule accepts */
  matches: (path: string) => boolean;
}

const LICENCE_FILE = /^(?:licen[cs]e|copying)(?:\.(?:md|txt))?$/i;
const CHANGELOG_FILE = /^changelog(?:\.md)?$/i;
const KNOWLEDGE_BASE = "https://developer.overheid.nl/kennisbank/open-source";

/** The path in the root, `.github/` or `docs/` whose file name passes the test. */
function inRootGithubOrDocs(path: string, test: (name: string) => boolean): boolean {
  const slash = path.indexOf("/");
  if (slash === -1) return test(path);
  const directory = path.slice(0, slash);
  const name = path.slice(slash + 1);
  return (directory === ".github" || directory === "docs") && !name.includes("/") && test(name);
}

/**
 * The seven repository rules of ort-config v0.0.4, in their order. File names
 * are exact, case included, except for the licence and changelog files, which
 * their rules match ignoring case.
 */
export const REPOSITORY_RULES: RepositoryRule[] = [
  {
    rule: "MISSING_README_FILE",
    criterionId: "readme",
    severity: "ERROR",
    file: "README.md",
    where: "README.md in the root, exactly so named",
    howToFixUrl: `${KNOWLEDGE_BASE}/standaarden/readme-md`,
    matches: (path) => path === "README.md",
  },
  {
    rule: "MISSING_LICENSE_FILE",
    criterionId: "licensefile",
    severity: "ERROR",
    file: "LICENSE",
    where: "LICENSE, LICENCE or COPYING in the root, in any case, with no extension or .md or .txt. The text is not read",
    howToFixUrl: `${KNOWLEDGE_BASE}/tutorials/open-source-software-licenties`,
    matches: (path) => LICENCE_FILE.test(path),
  },
  {
    rule: "MISSING_PUBLICCODE_FILE",
    criterionId: "publiccodefile",
    severity: "ERROR",
    file: "publiccode.yml",
    where: "publiccode.yml or publiccode.yaml in the root. Its content is not validated",
    howToFixUrl: `${KNOWLEDGE_BASE}/tutorials/publiccode-yml-toevoegen`,
    matches: (path) => path === "publiccode.yml" || path === "publiccode.yaml",
  },
  {
    rule: "MISSING_CONTRIBUTING_FILE",
    criterionId: "contributing",
    severity: "ERROR",
    file: "CONTRIBUTING.md",
    where: "CONTRIBUTING.md in the root only, not in .github/ or docs/",
    howToFixUrl: `${KNOWLEDGE_BASE}/standaarden/contributing-md`,
    matches: (path) => path === "CONTRIBUTING.md",
  },
  {
    rule: "MISSING_SECURITY_FILE",
    criterionId: "security",
    severity: "ERROR",
    file: "SECURITY.md",
    where: "SECURITY.md in the root, .github/ or docs/",
    howToFixUrl: `${KNOWLEDGE_BASE}/standaarden/security`,
    matches: (path) => inRootGithubOrDocs(path, (name) => name === "SECURITY.md"),
  },
  {
    rule: "MISSING_CODE_OF_CONDUCT_FILE",
    criterionId: "codeofconduct",
    severity: "WARNING",
    file: "CODE_OF_CONDUCT.md",
    where: "CODE_OF_CONDUCT.md in the root, .github/ or docs/",
    howToFixUrl: `${KNOWLEDGE_BASE}/standaarden/code-of-conduct-md`,
    matches: (path) => inRootGithubOrDocs(path, (name) => name === "CODE_OF_CONDUCT.md"),
  },
  {
    rule: "MISSING_CHANGELOG_FILE",
    criterionId: "changelog",
    severity: "WARNING",
    file: "CHANGELOG",
    where: "CHANGELOG or CHANGELOG.md, in any case, in the root, .github/ or docs/",
    howToFixUrl: `${KNOWLEDGE_BASE}/tutorials/changelog-bijhouden`,
    matches: (path) => inRootGithubOrDocs(path, (name) => CHANGELOG_FILE.test(name)),
  },
];

/** Their dependency rule, which their score leaves out. */
export const VULNERABILITY_RULE = {
  rule: "VULNERABILITY_IN_DEPENDENCY",
  severity: "WARNING" as OrtSeverity,
  what: "a dependency with any known advisory in OSV, whatever its severity",
};

/** The criterion ids of the seven rules, in their order. */
export const RULE_CRITERION_IDS = REPOSITORY_RULES.map((rule) => rule.criterionId);

export function ruleOf(criterionId: string): RepositoryRule | undefined {
  return REPOSITORY_RULES.find((rule) => rule.criterionId === criterionId);
}

/** What each criterion says besides the rule: its title, the description and a reference. */
export interface RuleCriterionText {
  title: string;
  description: string;
  referenceUrl?: string;
  /** Other places the file is often kept, named in the message when only those have it */
  elsewhere?: RegExp;
}

/**
 * A criterion that applies one repository rule to the file tree. It passes
 * when the rule passes. Otherwise it warns, and names a file their rule does
 * not see, such as a CONTRIBUTING.md in .github/, so it can be moved.
 */
export function checkRepositoryRule(rule: RepositoryRule, tree: string[], text: RuleCriterionText): CheckResult {
  const base = {
    id: rule.criterionId,
    title: text.title,
    description: text.description,
    referenceUrl: text.referenceUrl ?? rule.howToFixUrl,
  };
  const found = tree.filter(rule.matches);
  if (found.length > 0) {
    return {
      ...base,
      status: "pass",
      message: `${found[0]} found. This passes ${rule.rule} of developer.overheid.nl.`,
      evidence: found.slice(0, 10),
    };
  }
  const elsewhere = text.elsewhere ? tree.filter((path) => text.elsewhere!.test(path)).slice(0, 5) : [];
  const hint =
    elsewhere.length > 0
      ? ` Found ${elsewhere.join(", ")}, which their rule does not see. Their rule looks for ${rule.where}.`
      : ` Their rule looks for ${rule.where}.`;
  return {
    ...base,
    status: "warn",
    message: `No ${rule.file} where developer.overheid.nl looks, so ${rule.rule} fails.${hint}`,
    evidence: elsewhere,
  };
}
