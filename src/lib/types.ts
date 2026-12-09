// Shared types across checkers and UI

import type { ScanRefKind } from "./scanRef";
import type { CodeSignals } from "./sovereignty/codeSignals";
import type { RepoSignals } from "./sfpc/repoSignals";
import type { Declarations } from "./declarations";
import type { MeasuredAnswer } from "./declarations/merge";
import type { DocumentationSignals } from "./documentation/signals";
import type { DocsLinkReport } from "./documentation/links";
import type { FeatureReport } from "./features/claims";
import type { BenchmarkRun } from "./performance/types";

export type CheckStatus = "pass" | "fail" | "warn" | "info";
export type RequirementLevel = "mandatory" | "recommended" | "informative";
export type ConfidenceLevel = "high" | "medium" | "low";
export type StarRating = 1 | 2 | 3 | 4 | 5;

export interface VersionEvidence {
  source: "release" | "tag" | "manifest" | "readme" | "none";
  detail: string;
}

export interface CheckResult {
  id: string;
  title: string;
  /** Short description of what was checked */
  description: string;
  /** Whether this criterion is mandatory, recommended, or informative */
  requirementLevel?: RequirementLevel;
  status: CheckStatus;
  /** Detail message explaining why pass/fail */
  message: string;
  /** Optional evidence — file paths or URLs found */
  evidence?: string[];
  /** Link to the relevant Common Ground / standard reference */
  referenceUrl?: string;
  /** Optional confidence level for inferred/heuristic checks */
  confidence?: ConfidenceLevel;
  /** 1 to 5 stars; from the criterion's own scale, or derived from its status */
  starRating?: StarRating;
  /** Continuous rating from 0.5 to 5.5, for a criterion measured on a continuous scale */
  rating?: number;
  /** Ratings from 0.5 to 5.5 the check measures for aspects of the rating model, by key */
  aspectRatings?: Record<string, number | null>;
  /** The measured values behind the check's rating, with the thresholds per star level */
  measurements?: MeasurementGroup[];
  /**
   * For a mandatory criterion in its transition period at the time of the check:
   * the date (YYYY-MM-DD) it becomes mandatory. Until then a fail is a warning.
   */
  mandatoryFrom?: string;
  /** True when the criterion does not apply to this component; it then counts in no score, rating or verdict */
  notApplicable?: boolean;
  /**
   * The criterion whose rating already counts what made this one fail, such as
   * the licence file rule for a missing licence. This result then counts in no
   * rating, only in the verdict.
   */
  countedUnder?: string;
  /** For the publiccode criterion: every field the repository's publiccode.yml declares */
  publiccode?: PublicCodeData;
  /** For the usage criterion: what each source says about who uses the component */
  usage?: UsageData;
  /** Informative metrics the check reports without rating them */
  metrics?: InformativeMetric[];
  /** Issue response and fix times against the proposed SLA terms; informative */
  sla?: SlaSummary;
  /** Set when a scan of an unchanged commit copied this result from the analysis that measured it */
  reusedFrom?: ReusedFrom;
  /** Lines of code per language on the production scope, for a check that measures size */
  size?: SizeMeasurement;
  /** Raw measures of the open track, for a scorer to band once open thresholds exist */
  openTrack?: OpenTrackMeasures;
  /** For the project health criterion: where the sampled commits come from, by the domain of their organisation */
  contributorOrigin?: ContributorOrigin;
  /** For a sovereignty criterion: the CSF objective it rates, with an answer per question */
  sovereignty?: SovereigntyObjectiveResult;
  /** For the OpenSSF Scorecard criterion: the score of every Scorecard check */
  scorecardChecks?: ScorecardCheck[];
  /** For a Standard for Public Code criterion: its requirements as a scan answered them */
  sfpc?: SfpcCriterionResult;
  /** For a documentation criterion: its questions as a scan answered them and the facts behind its rating */
  docs?: DocumentationPartResult;
  /** For the declarations criterion: the files read and the declared answers */
  declarations?: Declarations;
  /** Answers to a framework's questions this check measured, such as CSF answers */
  frameworkAnswers?: MeasuredAnswer[];
  /** For the features criterion: the declared features and how each was verified */
  features?: FeatureReport;
  /** For the performance criterion: the benchmark run it is rated from, also when that run could not measure */
  performance?: BenchmarkRun;
}

/**
 * Sampled human commits counted by the region of their organisation's domain
 * (an EU/EEA or other country-code domain); generic domains such as .com and
 * unknown organisations count as unknown. Counts only.
 */
export interface ContributorOrigin {
  eu: number;
  nonEu: number;
  unknown: number;
  scope: string;
  /** The owning organisation's public profile location and the region read from it or from its website */
  owner: { name: string | null; location: string | null; region: "eu" | "non-eu" | null } | null;
  /** Commits placed by a public profile location rather than a country-code domain */
  fromProfiles?: number;
}

/** Where an answer to a framework question comes from. */
export type AnswerProvenance = "measured" | "partial" | "declared" | "unknown";

/** One CSF question as a scan answered it. */
export interface SovereigntyQuestionResult {
  /** For example "SOV-6.3" */
  id: string;
  title: string;
  /** The answer that counts, "1" to "5" or "not-applicable", or null when unanswered */
  answerId: string | null;
  answerText: string | null;
  /** SEAL of the answer that counts; null when unanswered or declared not applicable */
  seal: number | null;
  points: number;
  maxPoints: number;
  provenance: AnswerProvenance;
  /** What the scan measured, also when a declaration overrides it */
  measured: {
    answerId: string;
    confidence: "measured" | "partial";
    evidence: string[];
    /** The highest answer the evidence does not contradict */
    maxAnswerId: string;
  } | null;
  /** What the supplier declared, also when it expired */
  declared: {
    answerId: string;
    evidence: string[];
    declaredBy: string;
    declaredAt: string;
    validUntil?: string;
    note?: string;
    expired: boolean;
  } | null;
  /** Set when the declaration and the measurement disagree */
  contradiction: string | null;
}

/** One CSF objective as a scan rated it. */
export interface SovereigntyObjectiveResult {
  /** For example "SOV-6" */
  objectiveId: string;
  /** The lowest SEAL of its answered questions that can lower it; null when none is answered (not assessed) or every question is declared not applicable */
  seal: number | null;
  /** Answered questions among the applicable ones; absent on results stored before coverage was kept */
  answered?: number;
  /** Questions not declared not applicable */
  applicable?: number;
  points: number;
  maxPoints: number;
  /** The objective's weight in the CSF score, 0 to 1 */
  weight: number;
  questions: SovereigntyQuestionResult[];
  /** The framework version the questions come from, for example "2026-06" */
  frameworkVersion: string;
  /** On the first objective only: the code signals of the commit, so a scan of an unchanged commit can reuse them */
  codeSignals?: CodeSignals;
}

/** One check of an OpenSSF Scorecard, 0 to 10, or -1 when it does not apply. */
export interface ScorecardCheck {
  name: string;
  score: number;
  reason?: string;
}

/** One requirement of the Standard for Public Code as a scan answered it. */
export interface SfpcRequirementResult {
  /** For example "code-in-the-open.3" */
  id: string;
  level: "MUST" | "SHOULD" | "MAY";
  text: string;
  /** "met", "partly", "not-met" or "not-applicable"; null when unanswered */
  answerId: string | null;
  provenance: AnswerProvenance;
  /** What the scan measured, also when a declaration overrides it */
  measured: { answerId: string; confidence: "measured" | "partial"; evidence: string[] } | null;
  /** What the supplier declared, also when it expired */
  declared: SovereigntyQuestionResult["declared"];
  /** Set when the declaration and the measurement disagree */
  contradiction: string | null;
}

/** One question of the documentation framework as a scan answered it. */
export type DocumentationQuestionResult = Omit<SfpcRequirementResult, "level" | "text"> & { title: string };

/** One part of the documentation measure as a scan rated it. */
export interface DocumentationPartResult {
  part: "coverage" | "published" | "freshness" | "language";
  questions: DocumentationQuestionResult[];
  /** On the coverage criterion only: the documentation signals of the commit, so a scan of an unchanged commit can reuse them */
  signals?: DocumentationSignals;
  /** On the published criterion: the sites and links visited */
  links?: DocsLinkReport | null;
  /** On the published criterion: links counted, broken among them and the share */
  linkHealth?: { counted: number; broken: number; share: number | null };
  /** On the freshness criterion: the dates it compares */
  freshness?: {
    lastDocsChange: string | null;
    lastCodeChange: string | null;
    lastRelease: { tag: string; publishedAt: string } | null;
    /** Days the documentation is older than the code; null when it did not change in the window */
    lagDays: number | null;
  };
}

/** One criterion of the Standard for Public Code as a scan rated it. */
export interface SfpcCriterionResult {
  /** For example "code-in-the-open" */
  criterionId: string;
  /** Weighted share of its requirements that is met, 0 to 1 */
  compliance: number;
  /** Every applicable MUST requirement is met */
  mustsMet: boolean;
  requirements: SfpcRequirementResult[];
  /** The version of the Standard, for example "0.8.0" */
  standardVersion: string;
  /** On the first criterion only: the repository signals of the commit, so a scan of an unchanged commit can reuse them */
  repoSignals?: RepoSignals;
}

/** The analysis a reused result was measured in. */
export interface ReusedFrom {
  /** Id of that analysis, or null when the store gave none */
  analysisId: string | null;
  checkedAt: string;
  commit: string;
}

/** `full` when every check ran; `partial` when the code checks were reused. */
export type ScanMode = "full" | "partial";

/** The kind of evidence a usage source gives. */
export type UsageSourceKind = "declared" | "downloads" | "containers" | "ecosystem";

/** One count a usage source reports, for example "downloads last month". */
export interface UsageFigure {
  label: string;
  value: number;
}

/**
 * What one source says about the use of a component. Counts only: no names of
 * people, logins or e-mail addresses. Only the declared users list names, and
 * those are the organisations publiccode.yml names.
 */
export interface UsageSource {
  /** Stable id, for example "npm" or "dockerhub" */
  id: string;
  kind: UsageSourceKind;
  /** Name of the source as shown, for example "npm" */
  source: string;
  /** The package, app or image measured, or null for the repository itself */
  subject: string | null;
  /** Page of the subject at the source */
  url: string | null;
  /** Date of the measurement, YYYY-MM-DD */
  measuredAt: string;
  /** One line on what the figures do and do not say */
  caveat: string;
  figures: UsageFigure[];
  /** For declared users: the organisations named */
  names?: string[];
  /** Shown in place of the figures, when they would suggest more than they say */
  summary?: string;
  /** Why the source applies but could not be measured */
  notMeasured?: string;
}

export interface UsageData {
  sources: UsageSource[];
}

/** A named party in publiccode.yml, such as `organisation` or an entry of `fundedBy` */
export interface PublicCodeParty {
  name: string | null;
  uri: string | null;
}

export interface PublicCodeContractor {
  name: string | null;
  until: string | null;
  email: string | null;
  website: string | null;
}

export interface PublicCodeContact {
  name: string | null;
  email: string | null;
  phone: string | null;
  affiliation: string | null;
}

export interface PublicCodeDependency {
  name: string | null;
  versionMin: string | null;
  versionMax: string | null;
  version: string | null;
  optional: boolean | null;
}

/** The `description` of publiccode.yml in one language */
export interface PublicCodeDescription {
  /** Language code, for example "nl" or "en" */
  language: string;
  localisedName: string | null;
  genericName: string | null;
  shortDescription: string | null;
  longDescription: string | null;
  documentation: string | null;
  apiDocumentation: string | null;
  features: string[];
  /** Absolute http(s) URLs */
  screenshots: string[];
  videos: string[];
  awards: string[];
}

/** The fields of publiccode.yml, normalised; a field the file leaves out is null or empty */
export interface PublicCodeData {
  publiccodeYmlVersion: string | null;
  name: string | null;
  applicationSuite: string | null;
  url: string | null;
  landingURL: string | null;
  isBasedOn: string[];
  softwareVersion: string | null;
  releaseDate: string | null;
  /** Absolute http(s) URL */
  logo: string | null;
  platforms: string[];
  categories: string[];
  usedBy: string[];
  roadmap: string | null;
  developmentStatus: string | null;
  softwareType: string | null;
  /** The `id` of every `supports` entry: standards, regulations and the Common Ground layer */
  supports: string[];
  intendedAudience: {
    countries: string[];
    unsupportedCountries: string[];
    scope: string[];
  };
  descriptions: PublicCodeDescription[];
  legal: {
    license: string | null;
    mainCopyrightOwner: string | null;
    repoOwner: string | null;
    authorsFile: string | null;
  };
  maintenance: {
    type: string | null;
    contractors: PublicCodeContractor[];
    contacts: PublicCodeContact[];
  };
  localisation: {
    localisationReady: boolean | null;
    availableLanguages: string[];
  };
  dependsOn: {
    open: PublicCodeDependency[];
    proprietary: PublicCodeDependency[];
    hardware: PublicCodeDependency[];
  };
  organisation: PublicCodeParty | null;
  fundedBy: PublicCodeParty[];
}

/** A measured value that is shown with its explanation but earns no stars. */
export interface InformativeMetric {
  /** Stable kebab-case id, for example "contributor-absence-factor" */
  id: string;
  /** Name of the metric in its source model, for example "Contributor Absence Factor" */
  name: string;
  /** Definition of the metric */
  referenceUrl: string;
  /** The value as shown, or null when it was not measured */
  value: string | null;
  /** What the value means, or why it was not measured */
  explanation: string;
  /** The proposed KPI target and whether the value meets it; informative, never stars */
  target?: KpiResult;
}

/** A KPI target as shown, and whether the measured value meets it; null when it cannot be compared. */
export interface KpiResult {
  text: string;
  met: boolean | null;
}

/** Response or fix times of the issues of one category, in working days. */
export interface SlaTimes {
  /** Issues with a response or fix that was measured */
  measured: number;
  median: number | null;
  worst: number | null;
  /** Issues that missed the term, measured or still waiting */
  breaches: number;
  /** Issues still waiting for a response or fix */
  waiting: number;
}

/** The SLA measurement of one issue category. */
export interface SlaCategorySummary {
  category: string;
  label: string;
  respondDays: number | null;
  fixDays: number | "next-release" | null;
  count: number;
  /** Null when the response was not measured, as for security advisories */
  response: SlaTimes | null;
  /** Null when the category has no fix term */
  fix: SlaTimes | null;
}

/** An open issue past its response or fix due date. */
export interface SlaBreach {
  title: string;
  url: string;
  category: string;
  kind: "response" | "fix";
  due: string;
}

/** Issue response and fix times over open and recently closed issues. */
export interface SlaSummary {
  /** Why nothing was measured; null when it was */
  notMeasured: string | null;
  from: string;
  to: string;
  categories: SlaCategorySummary[];
  /** The open breaches, longest overdue first; at most 20 */
  openBreaches: SlaBreach[];
  /** All open breaches, also those not listed */
  openBreachCount: number;
  /** How fixes were dated: by the stable release after the closing change, or by closing as completed */
  fixesByRelease: number;
  fixesByClose: number;
  notes: string[];
}

/** A star level that has a threshold of its own; below 2 stars is 1 star. */
export type StarLevel = 5 | 4 | 3 | 2;

export const STAR_LEVELS: readonly StarLevel[] = [5, 4, 3, 2];

/** One measured value against the thresholds of the star levels. */
export interface MeasurementRow {
  /** What is measured, for example "Python, more than 15 lines" */
  label: string;
  /** The measured value as shown, for example "58.8%" */
  value: string;
  /** The threshold per star level as shown, for example "at most 48.0%"; a missing level has no threshold */
  thresholds: Partial<Record<StarLevel, string>>;
  /** The stars this value earns, or null when no level applies */
  stars: StarRating | null;
  /** Shown in place of the stars when they are null, for example "below 4 stars" */
  starsText?: string;
}

/** The measurements of one property of a check, for example unit size. */
export interface MeasurementGroup {
  /** Stable kebab-case id, for example "unit-size" */
  id: string;
  title: string;
  /** Keys in the check's `aspectRatings` this property counts in */
  aspects: string[];
  rows: MeasurementRow[];
}

/** The language families the size effort models have factors for. */
export type SizeFamily = "php" | "python" | "javascript" | "typescript" | "vue" | "html" | "css" | "sql";

/** The lines of code of one language, as the line counter names it. */
export interface SizeLanguage {
  language: string;
  /** The family whose effort factors apply, or null when no model has one */
  family: SizeFamily | null;
  files: number;
  loc: number;
}

/** The size of the production code: lines of code (not blank, not comment) per language. */
export interface SizeMeasurement {
  /** The line counter and its version, for example "scc 4.1.0" */
  tool: string;
  files: number;
  loc: number;
  languages: SizeLanguage[];
}

export interface AspectRating {
  /** Rating from 0.5 to 5.5, or null when none of its inputs count */
  rating: number | null;
  /** For a document-count aspect: the inputs that pass */
  found?: number;
  /** For a document-count aspect: the inputs that were measured */
  expected?: number;
}

export interface Endorsement {
  /** Suitable for Common Ground: no mandatory criterion fails, the overall rating is at least 2.5, the component has a valid maintenance contract, its estimated maintainability is at least 4 stars, and publiccode.yml declares developmentStatus stable and enough organisations under usedBy */
  passed: boolean;
  reasons: string[];
  /** Informative notes that do not affect the verdict, such as a threshold that becomes stricter later */
  notes?: string[];
}

/** Repository details read from publiccode.yml */
export interface PublicCodeDetails {
  displayName: string | null;
  shortDescription: string | null;
  /** Absolute http(s) URL of the logo */
  logoUrl: string | null;
  developmentStatus: string | null;
  maintenanceType: string | null;
  maintainers: string[];
}

/** One clone pair as the open-track duplication tool reported it. */
export interface OpenTrackClone {
  language: string;
  file: string;
  startLine: number;
  endLine: number;
  otherFile: string;
  otherStartLine: number;
  otherEndLine: number;
  lines: number;
}

/** Duplicated lines as a percentage of all lines, per language and overall. */
export interface OpenTrackDuplication {
  /** Tool and version that measured, such as "jscpd 5.4.2" */
  tool: string;
  /** Over all languages; null when a language was not measured */
  percentage: number | null;
  /** Per language; null for a language that was not measured */
  languages: Record<string, number | null>;
  largestClones: OpenTrackClone[];
}

export interface OpenTrackMeasures {
  duplication?: OpenTrackDuplication;
  coupling?: CouplingMeasures;
}

/** Fan-in bands of the module-coupling risk profile: up to 10, 11 to 20, 21 to 50 and over 50 depending modules. */
export type FanInBand = "low" | "moderate" | "high" | "veryHigh";

/** The coupling measurements of one language, from one tool's module dependency graph. */
export interface MeasuredCoupling {
  measured: true;
  /** Tool and version that produced the graph */
  tool: string;
  /** Which files were measured, when that is narrower than the production scope */
  scope?: string;
  modules: number;
  edges: number;
  loc: number;
  componentDefinition: string;
  components: number;
  /** Share of code in modules no other component depends on, 0 to 1 */
  componentIndependence: number;
  componentEntanglement: {
    violationDegree: number;
    density: number;
    communicationLines: number;
    violations: Record<string, number>;
  };
  moduleCoupling: {
    /** Upper fan-in of the low, moderate and high bands */
    bounds: number[];
    /** Share of code per fan-in band, 0 to 1 */
    riskProfile: Record<FanInBand, number>;
    /** Share of code above each bound, 0 to 1 */
    above: number[];
    /** Code lines per exact fan-in, keyed by the fan-in as a string, in ascending order */
    fanInHistogram: Record<string, number>;
    highestFanIn: { module: string; fanIn: number }[];
  };
  cycles: {
    moduleCycles: number;
    modulesInCycles: number;
    locShareInCycles: number;
    largestModuleCycle: number;
    componentCycles: number;
    largestComponentCycle: number;
  };
  /** PHP: the number of pdepend runs */
  batches?: number;
  /** Python: the repository's own import-linter contracts; null when it declares none */
  contracts?: { kept: number; broken: number } | { error: string } | null;
  /** JavaScript: relative or aliased imports dependency-cruiser could not resolve */
  unresolvedLocalImports?: number;
  /** "declared" when the components come from the repository's own definition, else "directories" */
  componentDefinitionKind?: "declared" | "directories";
  /** With declared components: the same figures with directory components, for comparison */
  directoryView?: CouplingComponentView;
  /** With declared components and a declared area order: the file references against that order (informative) */
  areaOrder?: AreaOrderMeasure;
}

/** Component figures of one language under one component definition. */
export interface CouplingComponentView {
  componentDefinition: string;
  components: number;
  componentIndependence: number;
  componentEntanglement: MeasuredCoupling["componentEntanglement"];
  componentCycles: number;
  largestComponentCycle: number;
}

/** File references from a functional area to an area higher in the order the app declares. */
export interface AreaOrderMeasure {
  /** The areas, bottom to top */
  order: string[];
  references: number;
  topSources: { file: string; references: number }[];
  areaPairs: { from: string; to: string; references: number }[];
  /** Areas of the order that no measured file belongs to */
  unknownAreas: string[];
}

export interface UnmeasuredCoupling {
  measured: false;
  reason: string;
  files: number;
}

/** The open-track coupling report, per language group (php, python, javascript). */
export interface CouplingMeasures {
  version: number;
  languages: Record<string, MeasuredCoupling | UnmeasuredCoupling>;
}

export interface CheckReport {
  repoUrl: string;
  owner: string;
  repo: string;
  checkedAt: string;
  scoringConfigId: string | null;
  /** The checklist version the analysis was measured against */
  checklistVersion: string;
  score: number; // 0-100
  /** Overall rating from 0.5 to 5.5, or null when no criterion counts */
  rating: number | null;
  /** Rating per category, or null for a category without counted criteria */
  categoryRatings: Record<string, number | null>;
  /** Rating per aspect id */
  aspectRatings: Record<string, AspectRating>;
  endorsement: Endorsement;
  /** Titles of mandatory criteria that could not be measured and were left out of the score */
  notMeasured: string[];
  results: CheckResult[];
  /** Branch or tag name that was scanned. */
  scannedRef: string;
  scannedRefKind: ScanRefKind;
  /** Commit SHA that was scanned, or null when the provider did not return one. */
  scannedCommit: string | null;
  /** Set when the requested ref could not be used, e.g. no release to scan. */
  scanRefWarning?: string;
  scanMode?: ScanMode;
  /** Why the scan was full or partial, for example "the commit changed" */
  scanModeReason?: string;
  /** Seconds from the start of the scan until its results were complete */
  scanDurationSeconds?: number;
  /** Hash of the checker's own version and its pinned tool versions */
  toolFingerprint?: string;
  /** Hash of the scan settings the code checks depend on */
  inputsFingerprint?: string;
  repoMeta: {
    description: string | null;
    language: string | null;
    stars: number;
    forks: number;
    defaultBranch: string;
    topics: string[];
    license: string | null;
    version: string | null;
    versionEvidence: VersionEvidence;
  } & PublicCodeDetails;
}
