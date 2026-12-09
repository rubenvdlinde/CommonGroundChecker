import type { CheckResult } from "./types";

export type CriteriaCategory =
  | "Governance"
  | "Security"
  | "Architecture"
  | "Software Quality"
  | "Deployment & Operations"
  | "Sovereignty (CSF)"
  | "Standard for Public Code"
  | "developer.overheid.nl"
  | "Performance"
  | "AI readiness";

export const CATEGORY_ORDER: CriteriaCategory[] = [
  "Governance",
  "Security",
  "Architecture",
  "Software Quality",
  "Deployment & Operations",
  "Sovereignty (CSF)",
  "Standard for Public Code",
  "developer.overheid.nl",
  "Performance",
  "AI readiness",
];

/**
 * Categories shown with their own rating that never count: not in the overall
 * rating, the verdict, Maintained or the drop alerts.
 */
export const INFORMATIVE_CATEGORIES: readonly CriteriaCategory[] = ["AI readiness"];

/** True for a category that is shown but never counts. */
export function isInformativeCategory(category: string): boolean {
  return (INFORMATIVE_CATEGORIES as readonly string[]).includes(category);
}

/** A category that counts in the overall rating. */
export type CountedCategory = Exclude<CriteriaCategory, "AI readiness">;

export type CategoryWeights = Record<CountedCategory, number>;

/**
 * Performance counts for 10%, a proposal that can be adjusted. A component
 * without a benchmark has no Performance rating, and the weighted mean then
 * leaves the category out instead of counting it as 0. developer.overheid.nl
 * counts for 5.4%, taken from Governance, whose community documents and the
 * presence of the licence file and publiccode.yml moved to it; the other
 * categories keep their weights.
 */
export const CATEGORY_WEIGHTS: CategoryWeights = {
  Governance: 0.09,
  Architecture: 0.144,
  Security: 0.18,
  "Deployment & Operations": 0.144,
  "Software Quality": 0.108,
  "Sovereignty (CSF)": 0.09,
  "Standard for Public Code": 0.09,
  "developer.overheid.nl": 0.054,
  Performance: 0.1,
};

/** A category's share of the overall rating as text, such as "9%". */
export function categoryWeightText(category: CountedCategory, weights: CategoryWeights = CATEGORY_WEIGHTS): string {
  return `${Math.round(weights[category] * 1000) / 10}%`;
}

export const RESULT_ORDER_BY_ID: string[] = [
  "sourcecode",
  "fivelayer",
  "license",
  "eupllicense",
  "licenceconsistency",
  "copyrightowner",
  "spdxheaders",
  "publiccode",
  "declarations",
  "maintenance",
  "usage",
  "docker",
  "dockerimage",
  "cicd",
  "openapi",
  "adrvalidator",
  "standards",
  "features",
  "helmchart",
  "sbom",
  "artifacthub",
  "documentation",
  "docspublished",
  "docsfreshness",
  "docslanguage",
  "tests",
  "coverage",
  "complexity",
  "maintainability",
  "opentrack",
  "sonarqube",
  "coupling",
  "opensourcehealth",
  "testcoderatio",
  "size",
  "duplication",
  "codemetrics",
  "owaspsecurecoding",
  "secretscanning",
  "openssfscorecard",
  "projecthealth",
  "semver",
  "agentinstructions",
  "specifications",
  "architecturedecisions",
  "devenvironment",
  "machineinterfaces",
  "agenttooling",
  "sov-1",
  "sov-2",
  "sov-3",
  "sov-4",
  "sov-5",
  "sov-6",
  "sov-7",
  "sov-8",
  "sfpc-code-in-the-open",
  "sfpc-bundle-policy-and-source-code",
  "sfpc-make-the-codebase-reusable-and-portable",
  "sfpc-welcome-contributors",
  "sfpc-make-contributing-easy",
  "sfpc-maintain-version-control",
  "sfpc-require-review-of-contributions",
  "sfpc-document-codebase-objectives",
  "sfpc-document-the-code",
  "sfpc-use-plain-english",
  "sfpc-use-open-standards",
  "sfpc-use-continuous-integration",
  "sfpc-publish-with-an-open-license",
  "sfpc-make-the-codebase-findable",
  "sfpc-use-a-coherent-style",
  "sfpc-document-codebase-maturity",
  "readme",
  "licensefile",
  "publiccodefile",
  "contributing",
  "security",
  "codeofconduct",
  "changelog",
  "supportfile",
  "governancefile",
  "dco",
  "bestpracticesbadge",
  "performance",
];

export const RESULT_CATEGORY_BY_ID: Record<string, CriteriaCategory> = {
  sourcecode: "Software Quality",
  openapi: "Architecture",
  adrvalidator: "Architecture",
  standards: "Architecture",
  features: "Architecture",
  license: "Governance",
  eupllicense: "Governance",
  licenceconsistency: "Governance",
  copyrightowner: "Governance",
  spdxheaders: "Governance",
  publiccode: "Governance",
  declarations: "Governance",
  maintenance: "Governance",
  usage: "Governance",
  docker: "Deployment & Operations",
  dockerimage: "Deployment & Operations",
  cicd: "Deployment & Operations",
  helmchart: "Deployment & Operations",
  sbom: "Software Quality",
  artifacthub: "Security",
  documentation: "Software Quality",
  docspublished: "Software Quality",
  docsfreshness: "Software Quality",
  docslanguage: "Software Quality",
  tests: "Software Quality",
  coverage: "Software Quality",
  complexity: "Software Quality",
  maintainability: "Software Quality",
  testcoderatio: "Software Quality",
  opensourcehealth: "Security",
  size: "Software Quality",
  duplication: "Software Quality",
  sonarqube: "Software Quality",
  coupling: "Software Quality",
  opentrack: "Software Quality",
  codemetrics: "Software Quality",
  owaspsecurecoding: "Security",
  projecthealth: "Governance",
  secretscanning: "Security",
  openssfscorecard: "Security",
  semver: "Software Quality",
  fivelayer: "Architecture",
  agentinstructions: "AI readiness",
  specifications: "AI readiness",
  architecturedecisions: "AI readiness",
  devenvironment: "AI readiness",
  machineinterfaces: "AI readiness",
  agenttooling: "AI readiness",
  "sov-1": "Sovereignty (CSF)",
  "sov-2": "Sovereignty (CSF)",
  "sov-3": "Sovereignty (CSF)",
  "sov-4": "Sovereignty (CSF)",
  "sov-5": "Sovereignty (CSF)",
  "sov-6": "Sovereignty (CSF)",
  "sov-7": "Sovereignty (CSF)",
  "sov-8": "Sovereignty (CSF)",
  "sfpc-code-in-the-open": "Standard for Public Code",
  "sfpc-bundle-policy-and-source-code": "Standard for Public Code",
  "sfpc-make-the-codebase-reusable-and-portable": "Standard for Public Code",
  "sfpc-welcome-contributors": "Standard for Public Code",
  "sfpc-make-contributing-easy": "Standard for Public Code",
  "sfpc-maintain-version-control": "Standard for Public Code",
  "sfpc-require-review-of-contributions": "Standard for Public Code",
  "sfpc-document-codebase-objectives": "Standard for Public Code",
  "sfpc-document-the-code": "Standard for Public Code",
  "sfpc-use-plain-english": "Standard for Public Code",
  "sfpc-use-open-standards": "Standard for Public Code",
  "sfpc-use-continuous-integration": "Standard for Public Code",
  "sfpc-publish-with-an-open-license": "Standard for Public Code",
  "sfpc-make-the-codebase-findable": "Standard for Public Code",
  "sfpc-use-a-coherent-style": "Standard for Public Code",
  "sfpc-document-codebase-maturity": "Standard for Public Code",
  readme: "developer.overheid.nl",
  licensefile: "developer.overheid.nl",
  publiccodefile: "developer.overheid.nl",
  contributing: "developer.overheid.nl",
  security: "developer.overheid.nl",
  codeofconduct: "developer.overheid.nl",
  changelog: "developer.overheid.nl",
  supportfile: "developer.overheid.nl",
  governancefile: "developer.overheid.nl",
  dco: "developer.overheid.nl",
  bestpracticesbadge: "developer.overheid.nl",
  performance: "Performance",
};

/** DOM id of a criterion's result card, used as the target of links to it. */
export function criterionAnchorId(id: string): string {
  return `criterion-${id}`;
}

/** Path of a criterion's page in the rating guide. */
export function criterionDocHref(id: string): string {
  return `/docs/criteria/${id}`;
}

/**
 * The version of the checklist: its criteria, requirement levels, thresholds
 * and weights. A change accepted through the change process gets a new
 * version, and every analysis records the version it was measured against.
 */
export const CHECKLIST_VERSION = "2026.5";

/** The issue form for a proposal to change the checklist. */
export const CHECKLIST_CHANGE_PROPOSAL_URL =
  "https://github.com/Hugo-ter-Doest/CommonGroundChecker/issues/new?template=checklist-change.yml";

export interface CriterionVersion {
  /** The checklist version the criterion was introduced in */
  introducedIn: string;
  /**
   * The date (YYYY-MM-DD) from which a mandatory criterion counts as mandatory.
   * Before it, a fail is a warning: it does not fail the mandatory set and
   * does not block the verdict.
   */
  mandatoryFrom?: string;
  /**
   * A stricter threshold proposed for a later checklist version. Before its
   * date the current threshold applies; from that date the stricter one does.
   */
  stricterFrom?: StricterThreshold;
}

export interface StricterThreshold {
  /** The checklist version that introduces the stricter threshold */
  version: string;
  /** The date (YYYY-MM-DD) from which it counts */
  date: string;
  /** What changes, in one sentence */
  change: string;
}

export type CriterionVersions = Record<string, CriterionVersion>;

/**
 * From checklist 2027.1 Suitable for Common Ground needs two organisations
 * under usedBy: our proposal, where the ALV text asks for one or more. The
 * date is the one the checklist already uses for 2027.1 (Artifact Hub).
 */
export const USERS_THRESHOLD_FROM: StricterThreshold = {
  version: "2027.1",
  date: "2027-05-19",
  change: "Suitable for Common Ground needs 2 organisations under usedBy instead of 1 (our proposal)",
};

export const CRITERION_VERSIONS: CriterionVersions = {
  sourcecode: { introducedIn: "2026.1" },
  fivelayer: { introducedIn: "2026.1" },
  license: { introducedIn: "2026.1" },
  eupllicense: { introducedIn: "2026.1" },
  copyrightowner: { introducedIn: "2026.1" },
  publiccode: { introducedIn: "2026.1" },
  maintenance: { introducedIn: "2026.1" },
  docker: { introducedIn: "2026.1" },
  dockerimage: { introducedIn: "2026.1" },
  cicd: { introducedIn: "2026.1" },
  openapi: { introducedIn: "2026.1" },
  adrvalidator: { introducedIn: "2026.1" },
  standards: { introducedIn: "2026.2" },
  features: { introducedIn: "2026.3" },
  helmchart: { introducedIn: "2026.1" },
  sbom: { introducedIn: "2026.1" },
  artifacthub: { introducedIn: "2026.2", mandatoryFrom: "2027-05-19" },
  documentation: { introducedIn: "2026.1" },
  docspublished: { introducedIn: "2026.4" },
  docsfreshness: { introducedIn: "2026.4" },
  docslanguage: { introducedIn: "2026.4" },
  changelog: { introducedIn: "2026.1" },
  tests: { introducedIn: "2026.1" },
  coverage: { introducedIn: "2026.1" },
  complexity: { introducedIn: "2026.1" },
  maintainability: { introducedIn: "2026.1" },
  codemetrics: { introducedIn: "2026.1" },
  owaspsecurecoding: { introducedIn: "2026.1" },
  contributing: { introducedIn: "2026.1" },
  codeofconduct: { introducedIn: "2026.1" },
  security: { introducedIn: "2026.1" },
  semver: { introducedIn: "2026.1" },
  usage: { introducedIn: "2026.2", stricterFrom: USERS_THRESHOLD_FROM },
  projecthealth: { introducedIn: "2026.2" },
  licenceconsistency: { introducedIn: "2026.2" },
  spdxheaders: { introducedIn: "2026.2" },
  testcoderatio: { introducedIn: "2026.2" },
  secretscanning: { introducedIn: "2026.2" },
  openssfscorecard: { introducedIn: "2026.2" },
  opensourcehealth: { introducedIn: "2026.2" },
  size: { introducedIn: "2026.2" },
  duplication: { introducedIn: "2026.2" },
  sonarqube: { introducedIn: "2026.2" },
  coupling: { introducedIn: "2026.2" },
  opentrack: { introducedIn: "2026.2" },
  agentinstructions: { introducedIn: "2026.2" },
  declarations: { introducedIn: "2026.2" },
  specifications: { introducedIn: "2026.2" },
  architecturedecisions: { introducedIn: "2026.2" },
  devenvironment: { introducedIn: "2026.2" },
  machineinterfaces: { introducedIn: "2026.2" },
  agenttooling: { introducedIn: "2026.2" },
  "sov-1": { introducedIn: "2026.3" },
  "sov-2": { introducedIn: "2026.3" },
  "sov-3": { introducedIn: "2026.3" },
  "sov-4": { introducedIn: "2026.3" },
  "sov-5": { introducedIn: "2026.3" },
  "sov-6": { introducedIn: "2026.3" },
  "sov-7": { introducedIn: "2026.3" },
  "sov-8": { introducedIn: "2026.3" },
  "sfpc-code-in-the-open": { introducedIn: "2026.3" },
  "sfpc-bundle-policy-and-source-code": { introducedIn: "2026.3" },
  "sfpc-make-the-codebase-reusable-and-portable": { introducedIn: "2026.3" },
  "sfpc-welcome-contributors": { introducedIn: "2026.3" },
  "sfpc-make-contributing-easy": { introducedIn: "2026.3" },
  "sfpc-maintain-version-control": { introducedIn: "2026.3" },
  "sfpc-require-review-of-contributions": { introducedIn: "2026.3" },
  "sfpc-document-codebase-objectives": { introducedIn: "2026.3" },
  "sfpc-document-the-code": { introducedIn: "2026.3" },
  "sfpc-use-plain-english": { introducedIn: "2026.3" },
  "sfpc-use-open-standards": { introducedIn: "2026.3" },
  "sfpc-use-continuous-integration": { introducedIn: "2026.3" },
  "sfpc-publish-with-an-open-license": { introducedIn: "2026.3" },
  "sfpc-make-the-codebase-findable": { introducedIn: "2026.3" },
  "sfpc-use-a-coherent-style": { introducedIn: "2026.3" },
  "sfpc-document-codebase-maturity": { introducedIn: "2026.3" },
  performance: { introducedIn: "2026.4" },
  readme: { introducedIn: "2026.5" },
  licensefile: { introducedIn: "2026.5" },
  publiccodefile: { introducedIn: "2026.5" },
  supportfile: { introducedIn: "2026.5" },
  governancefile: { introducedIn: "2026.5" },
  dco: { introducedIn: "2026.5" },
  bestpracticesbadge: { introducedIn: "2026.5" },
};

/** The start of a YYYY-MM-DD date in UTC, or null for anything else. */
function parseDate(date: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date ? null : parsed;
}

/** True for a valid YYYY-MM-DD date. */
export function isMandatoryFromDate(value: unknown): value is string {
  return typeof value === "string" && parseDate(value) !== null;
}

/**
 * The date a mandatory criterion becomes mandatory, when that date is still
 * after `now`. Null when the criterion is not mandatory, has no such date, or
 * already counts as mandatory.
 */
export function upcomingMandatoryFrom(
  result: Pick<CheckResult, "id" | "requirementLevel">,
  now: Date,
  versions: CriterionVersions = CRITERION_VERSIONS
): string | null {
  if (result.requirementLevel !== "mandatory") return null;
  const mandatoryFrom = versions[result.id]?.mandatoryFrom;
  if (!mandatoryFrom) return null;
  const date = parseDate(mandatoryFrom);
  return date && now.getTime() < date.getTime() ? mandatoryFrom : null;
}

/** A result with its transition date when, at `now`, it is a mandatory criterion that is not mandatory yet. */
export function withTransition<T extends Pick<CheckResult, "id" | "requirementLevel" | "mandatoryFrom">>(
  result: T,
  now: Date,
  versions: CriterionVersions = CRITERION_VERSIONS
): T {
  const mandatoryFrom = upcomingMandatoryFrom(result, now, versions);
  return mandatoryFrom === null ? result : { ...result, mandatoryFrom };
}

/** True when the stricter threshold of a criterion counts at `now`; false when it has none or its date is still ahead. */
export function stricterThresholdApplies(id: string, now: Date, versions: CriterionVersions = CRITERION_VERSIONS): boolean {
  const date = versions[id]?.stricterFrom?.date;
  const parsed = date ? parseDate(date) : null;
  return parsed !== null && now.getTime() >= parsed.getTime();
}

/** "19 May 2027" */
export function formatTransitionDate(date: string): string {
  const parsed = parseDate(date);
  return parsed
    ? parsed.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    : date;
}

/** True for a mandatory criterion in its transition period: it does not count as mandatory yet. */
export function isInTransition(result: Pick<CheckResult, "requirementLevel" | "mandatoryFrom">): boolean {
  return result.requirementLevel === "mandatory" && isMandatoryFromDate(result.mandatoryFrom);
}

/** "Becomes mandatory on 1 March 2027" */
export function transitionNotice(mandatoryFrom: string): string {
  return `Becomes mandatory on ${formatTransitionDate(mandatoryFrom)}`;
}

/** "Measured against checklist version 2026.1", or "version unknown" for an analysis from before the checklist had versions. */
export function checklistVersionLabel(version: string | null | undefined): string {
  return version ? `Measured against checklist version ${version}` : "Measured against checklist version unknown";
}
