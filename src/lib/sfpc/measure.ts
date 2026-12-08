/**
 * Answers to the requirements of the Standard for Public Code that a scan can
 * give, derived from the other criteria's results, the repository signals of
 * the commit, the forge and the OpenSSF Scorecard. Each answer is met, partly
 * or not-met, with the evidence it rests on and how certain it is:
 *
 * - `measured`: the signal is the answer, for example an OSI-approved licence
 *   or the share of reviewed changes Scorecard counted. It wins over a declaration.
 * - `partial`: the signal points to an answer but does not prove it, for
 *   example a README heading about the goal. A declaration overrides it.
 *
 * A requirement without a usable signal gets no answer here; it stays unknown
 * unless declared.
 */
import { SFPC_ANSWER_MET as MET, SFPC_ANSWER_NOT_MET as NOT_MET, SFPC_ANSWER_PARTLY as PARTLY } from "../frameworks/sfpc";
import type { CheckResult, PublicCodeData, ScorecardCheck } from "../types";
import type { CodeSignals } from "../sovereignty/codeSignals";
import type { RepoSignals } from "./repoSignals";

export interface Measurement {
  answerId: string;
  confidence: "measured" | "partial";
  evidence: string[];
}

/** The facts a scan has besides its check results. */
export interface SfpcContext {
  /** Host name of the forge, for example "github.com" */
  forgeHost: string;
  /** Whether the repository has its issue tracker switched on; null when unknown */
  hasIssues: boolean | null;
  /** The repository's description on the forge */
  description: string | null;
  code: CodeSignals | null;
  repo: RepoSignals | null;
}

export interface SfpcSignals extends SfpcContext {
  results: Map<string, CheckResult>;
  publiccode: PublicCodeData | null;
  scorecard: Map<string, ScorecardCheck>;
}

type Derivation = (signals: SfpcSignals) => Measurement | null;

function measured(answerId: string, ...evidence: string[]): Measurement {
  return { answerId, confidence: "measured", evidence };
}

function partial(answerId: string, ...evidence: string[]): Measurement {
  return { answerId, confidence: "partial", evidence };
}

/** Forges whose issues, change requests, CI runs and activity graphs are public for a public repository. */
const PUBLIC_FORGES = ["github.com", "gitlab.com", "codeberg.org", "code.overheid.nl"];

const PUBLIC_CI = ["GitHub Actions", "GitLab CI", "Forgejo Actions", "Gitea Actions", "Woodpecker CI"];

/** "Code-Review: 8 / 10 - reason" lines of an older Scorecard result, before it kept every check. */
function scorecardFromEvidence(evidence: string[] = []): ScorecardCheck[] {
  return evidence.flatMap((line) => {
    const match = /^([A-Za-z-]+): (-?\d+) \/ 10 - (.*)$/.exec(line);
    return match ? [{ name: match[1], score: Number(match[2]), reason: match[3] }] : [];
  });
}

/** The signals of a scan from its results and context. */
export function sfpcSignals(results: CheckResult[], context: SfpcContext): SfpcSignals {
  const byId = new Map(results.map((result) => [result.id, result]));
  const scorecardResult = byId.get("openssfscorecard");
  const checks = scorecardResult?.scorecardChecks ?? scorecardFromEvidence(scorecardResult?.evidence);
  return {
    ...context,
    results: byId,
    publiccode: byId.get("publiccode")?.publiccode ?? null,
    scorecard: new Map(checks.map((check) => [check.name, check])),
  };
}

function result(signals: SfpcSignals, id: string): CheckResult | undefined {
  const found = signals.results.get(id);
  return found && !found.notApplicable ? found : undefined;
}

function status(signals: SfpcSignals, id: string): CheckResult["status"] | null {
  return result(signals, id)?.status ?? null;
}

function metric(signals: SfpcSignals, id: string): string | null {
  return signals.results.get("projecthealth")?.metrics?.find((item) => item.id === id)?.value ?? null;
}

/** A criterion's status as an answer: pass is met, warn is partly, fail is not met; null when it did not run. */
function fromStatus(signals: SfpcSignals, id: string, what: string): Measurement | null {
  const found = result(signals, id);
  if (!found || (found.status !== "pass" && found.status !== "warn" && found.status !== "fail")) return null;
  const answer = found.status === "pass" ? MET : found.status === "warn" ? PARTLY : NOT_MET;
  return measured(answer, `${what}: ${found.title} ${found.status}. ${found.message}`.trim());
}

function scorecardCheck(
  signals: SfpcSignals,
  name: string,
  thresholds: { met: number; partly: number },
  confidence: Measurement["confidence"] = "measured"
): Measurement | null {
  const check = signals.scorecard.get(name);
  if (!check || check.score < 0) return null;
  const answer = check.score >= thresholds.met ? MET : check.score >= thresholds.partly ? PARTLY : NOT_MET;
  const evidence = `OpenSSF Scorecard ${name}: ${check.score} / 10${check.reason ? ` (${check.reason})` : ""}.`;
  return confidence === "measured" ? measured(answer, evidence) : partial(answer, evidence);
}

function onPublicForge(signals: SfpcSignals): boolean {
  return PUBLIC_FORGES.includes((signals.forgeHost ?? "").toLowerCase());
}

function list(items: string[], limit = 3): string {
  return items.length > limit ? `${items.slice(0, limit).join(", ")} and ${items.length - limit} more` : items.join(", ");
}

/** Hours in "median 5.0 hours", "median 3.2 days" or "median 12 minutes"; null for anything else. */
export function medianHours(value: string | null): number | null {
  const match = value ? /median ([\d.]+) (minutes|hours|days)/.exec(value) : null;
  if (!match) return null;
  const amount = Number(match[1]);
  return match[2] === "minutes" ? amount / 60 : match[2] === "days" ? amount * 24 : amount;
}

function publicIssueTracker(signals: SfpcSignals): Measurement | null {
  if (signals.hasIssues === true && onPublicForge(signals)) {
    return measured(MET, `The issue tracker on ${signals.forgeHost} is switched on and public.`);
  }
  if (signals.hasIssues === false) {
    return partial(NOT_MET, `The issue tracker on ${signals.forgeHost} is switched off; a tracker elsewhere can be declared.`);
  }
  return null;
}

function contributionGuidelines(signals: SfpcSignals): Measurement | null {
  return fromStatus(signals, "contributing", "Contribution guidelines");
}

function licence(signals: SfpcSignals): Measurement | null {
  const found = result(signals, "license");
  if (!found) return null;
  return found.status === "pass"
    ? measured(MET, `Licence: ${found.message}`)
    : measured(found.status === "warn" ? PARTLY : NOT_MET, `Licence: ${found.message}`);
}

function styleGuide(signals: SfpcSignals): Measurement | null {
  const repo = signals.repo;
  if (!repo) return null;
  const configs = repo.styleConfigs.filter((item) => !item.endsWith("(EditorConfig)"));
  if (configs.length > 0) return measured(MET, `Lint or format configuration: ${list(configs)}.`);
  if (repo.styleGuideMentions.length > 0) return measured(MET, `A style guide is named in ${list(repo.styleGuideMentions)}.`);
  if (repo.styleConfigs.length > 0) return measured(PARTLY, `Only an EditorConfig file: ${list(repo.styleConfigs)}.`);
  return partial(NOT_MET, "No lint or format configuration and no style guide named in the README or contribution guidelines.");
}

function releasesMarked(signals: SfpcSignals): Measurement | null {
  const semver = result(signals, "semver");
  const releases = metric(signals, "release-frequency");
  if (semver?.status === "pass" || semver?.status === "fail") {
    return measured(MET, `Released versions are marked: ${semver.message}`);
  }
  const count = releases ? /(\d+) in 12 months/.exec(releases) : null;
  if (count && Number(count[1]) > 0) return measured(MET, `Release frequency: ${releases}.`);
  if (semver) return measured(NOT_MET, `No released version found: ${semver.message}`);
  return null;
}

const DERIVATIONS: Record<string, Derivation> = {
  // Code in the open
  "code-in-the-open.1": (s) =>
    onPublicForge(s) ? partial(MET, `The source code is public on ${s.forgeHost}; whether every version in use is published is for the supplier to declare.`) : null,
  "code-in-the-open.3": (s) => {
    const found = result(s, "secretscanning");
    if (!found || (found.status !== "pass" && found.status !== "fail")) return null;
    return measured(found.status === "pass" ? MET : NOT_MET, `Secret scanning: ${found.message}`);
  },
  "code-in-the-open.4": (s) => {
    const semver = result(s, "semver");
    return semver && semver.status !== "warn" && onPublicForge(s)
      ? partial(MET, `Tags and branches are public on ${s.forgeHost}, older versions included.`)
      : null;
  },

  // Make the codebase reusable and portable
  "make-the-codebase-reusable-and-portable.1": (s) => {
    const users = s.publiccode?.usedBy ?? [];
    if (users.length >= 2) return partial(MET, `In use by ${users.length} organisations according to publiccode.yml: ${list(users)}.`);
    return null;
  },
  "make-the-codebase-reusable-and-portable.2": (s) => {
    const proprietary = (s.publiccode?.dependsOn.proprietary ?? []).flatMap((item) => item.name ?? []);
    const cloud = s.code?.cloudSdks ?? [];
    if (proprietary.length > 0) return measured(NOT_MET, `publiccode.yml lists proprietary dependencies: ${list(proprietary)}.`);
    if (cloud.length > 0) return partial(PARTLY, `Runtime dependencies on cloud provider SDKs: ${list(cloud)}.`);
    if (s.publiccode && s.code) return partial(MET, "No proprietary dependency in publiccode.yml and no cloud provider SDK among the dependencies.");
    return null;
  },
  "make-the-codebase-reusable-and-portable.3": (s) => {
    const users = s.publiccode?.usedBy ?? [];
    if (!s.publiccode) return null;
    return measured(users.length >= 2 ? MET : users.length === 1 ? PARTLY : NOT_MET, `publiccode.yml usedBy names ${users.length === 0 ? "no organisation" : list(users)}.`);
  },
  "make-the-codebase-reusable-and-portable.5": (s) => {
    const fromScorecard = scorecardCheck(s, "Contributors", { met: 10, partly: 3 }, "partial");
    if (fromScorecard) return fromScorecard;
    const diversity = metric(s, "organizational-diversity");
    const count = diversity ? /^(\d+) organisations?/.exec(diversity) : null;
    if (!count) return null;
    const organisations = Number(count[1]);
    return partial(organisations >= 3 ? MET : organisations === 2 ? PARTLY : NOT_MET, `Organizational diversity of recent commits: ${diversity}.`);
  },
  "make-the-codebase-reusable-and-portable.6": (s) => {
    const files = s.repo?.configuration ?? [];
    return files.length > 0 ? partial(MET, `Configuration examples: ${list(files)}.`) : null;
  },
  "make-the-codebase-reusable-and-portable.7": (s) => {
    if (s.publiccode?.localisation.localisationReady === true) return measured(MET, "publiccode.yml says localisationReady: true.");
    const translations = s.repo?.translations ?? [];
    if (translations.length > 0) return measured(MET, `Translation files: ${list(translations)}.`);
    if (s.publiccode?.localisation.localisationReady === false) return measured(NOT_MET, "publiccode.yml says localisationReady: false.");
    return s.repo ? partial(NOT_MET, "No translation catalogue or locale directory found.") : null;
  },
  "make-the-codebase-reusable-and-portable.10": (s) => {
    const cloud = s.code?.cloudSdks ?? [];
    if (cloud.length > 0) return partial(PARTLY, `Runtime dependencies on cloud provider SDKs: ${list(cloud)}.`);
    return s.code ? partial(MET, "No cloud provider SDK among the runtime dependencies.") : null;
  },

  // Welcome contributors
  "welcome-contributors.1": publicIssueTracker,
  "welcome-contributors.2": contributionGuidelines,
  "welcome-contributors.3": (s) => {
    const files = [...new Set([...(s.repo?.governance ?? []), ...(s.code?.governanceFiles ?? [])])];
    if (files.length > 0) return measured(MET, `Governance document: ${list(files)}.`);
    return s.repo ? partial(NOT_MET, "No GOVERNANCE file; governance documented elsewhere can be declared.") : null;
  },
  "welcome-contributors.5": (s) => {
    const parties = [
      ...(s.publiccode?.maintenance.contractors ?? []).flatMap((item) => item.name ?? []),
      ...(s.publiccode?.fundedBy ?? []).flatMap((item) => item.name ?? []),
    ];
    if (parties.length > 0) return partial(MET, `publiccode.yml names maintainers or funders: ${list(parties)}.`);
    return s.publiccode?.maintenance.type ? partial(PARTLY, `publiccode.yml maintenance type: ${s.publiccode.maintenance.type}.`) : null;
  },
  "welcome-contributors.6": (s) => {
    if (s.publiccode?.roadmap) return measured(MET, `Roadmap in publiccode.yml: ${s.publiccode.roadmap}.`);
    if ((s.repo?.roadmap ?? []).length > 0) return measured(MET, `Roadmap file: ${list(s.repo!.roadmap)}.`);
    return s.repo ? partial(NOT_MET, "No roadmap in publiccode.yml or the repository.") : null;
  },
  "welcome-contributors.7": (s) =>
    onPublicForge(s) ? partial(MET, `${s.forgeHost} publishes the commit, contributor and issue activity of a public repository.`) : null,
  "welcome-contributors.8": (s) => fromStatus(s, "codeofconduct", "Code of conduct"),

  // Make contributing easy
  "make-contributing-easy.1": publicIssueTracker,
  "make-contributing-easy.2": (s) => {
    const repo = s.repo;
    if (!repo || !repo.readme) return null;
    if (repo.linksToIssues && repo.linksToChanges) return measured(MET, "The README or contribution guidelines link to the issue tracker and to change requests.");
    if (repo.linksToIssues || repo.linksToChanges)
      return partial(PARTLY, `The documentation links to ${repo.linksToIssues ? "the issue tracker" : "change requests"} only.`);
    return partial(NOT_MET, "The README and contribution guidelines link to neither the issue tracker nor change requests.");
  },
  "make-contributing-easy.3": (s) => {
    const channels = s.repo?.channels ?? [];
    const contacts = (s.publiccode?.maintenance.contacts ?? []).flatMap((contact) => contact.email ?? []);
    if (channels.length > 0) return partial(MET, `Communication channels named: ${list(channels)}.`);
    if (contacts.length > 0) return partial(PARTLY, `Only maintenance contacts in publiccode.yml: ${list(contacts)}.`);
    return s.repo ? partial(NOT_MET, "No mailing list, chat or forum named in the README, contribution guidelines or support file.") : null;
  },
  "make-contributing-easy.4": (s) => {
    const channels = s.repo?.securityPrivateChannel ?? [];
    if (channels.length > 0) return measured(MET, `Private channel for security reports: ${list(channels)}.`);
    const security = result(s, "security");
    if (security?.status === "pass") return partial(PARTLY, "The security policy names no email address or private report form.");
    return security ? measured(NOT_MET, `No security policy: ${security.message}`) : null;
  },
  "make-contributing-easy.5": (s) => fromStatus(s, "security", "Security policy"),

  // Maintain version control
  "maintain-version-control.1": (s) =>
    onPublicForge(s) ? partial(MET, `The codebase is in a public Git repository on ${s.forgeHost}; whether all its files are is for the supplier to declare.`) : null,
  "maintain-version-control.4": (s) => measured(MET, `Git, a distributed version control system, on ${s.forgeHost}.`),
  "maintain-version-control.5": (s) => {
    if (!s.repo?.contributing) return s.repo ? partial(NOT_MET, "No contribution guidelines.") : null;
    return s.repo.commitGuidance
      ? partial(MET, `${s.repo.contributing} says how to make commits.`)
      : partial(NOT_MET, `${s.repo.contributing} says nothing about how to group changes in commits.`);
  },
  "maintain-version-control.6": releasesMarked,

  // Require review of contributions
  "require-review-of-contributions.1": (s) => scorecardCheck(s, "Code-Review", { met: 8, partly: 4 }),
  "require-review-of-contributions.5": (s) => scorecardCheck(s, "CI-Tests", { met: 8, partly: 4 }, "partial"),
  "require-review-of-contributions.7": (s) => scorecardCheck(s, "Branch-Protection", { met: 8, partly: 3 }, "partial"),
  "require-review-of-contributions.8": (s) => {
    const value = metric(s, "time-to-first-response");
    if (value === "no response") return partial(NOT_MET, "Time to first response on change requests: none of them got one.");
    const hours = medianHours(value);
    if (hours === null) return null;
    return partial(hours <= 48 ? MET : hours <= 120 ? PARTLY : NOT_MET, `Time to first response on change requests: ${value}.`);
  },

  // Document codebase objectives
  "document-codebase-objectives.1": (s) => {
    const headings = s.repo?.objectiveDocs ?? [];
    const long = (s.publiccode?.descriptions ?? []).find((item) => (item.longDescription ?? "").length >= 150);
    if (headings.length > 0) return partial(MET, `Objectives in ${list(headings)}.`);
    if (long) return partial(MET, "publiccode.yml has a long description of what the codebase is for.");
    return s.repo ? partial(NOT_MET, "No goal, mission or about section in the README and no long description in publiccode.yml.") : null;
  },

  // Document the code
  "document-the-code.1": (s) => {
    const documentation = result(s, "documentation");
    const features = (s.publiccode?.descriptions ?? []).some((item) => (item.features ?? []).length > 0);
    if (documentation?.status === "pass") return partial(features ? MET : PARTLY, `Documentation: ${documentation.message}${features ? " publiccode.yml lists the features." : ""}`);
    return documentation ? partial(NOT_MET, `Documentation: ${documentation.message}`) : null;
  },
  "document-the-code.2": (s) => {
    const docs = s.repo?.installDocs ?? [];
    if (docs.length > 0) return measured(MET, `Install or run instructions: ${list(docs)}.`);
    return s.repo ? partial(NOT_MET, "No install or run section in the README and no install document.") : null;
  },
  "document-the-code.3": (s) => {
    const docs = s.repo?.exampleDocs ?? [];
    return docs.length > 0 ? partial(MET, `Examples or usage: ${list(docs)}.`) : s.repo ? partial(NOT_MET, "No usage or example section or directory.") : null;
  },
  "document-the-code.4": (s) => {
    const short = (s.publiccode?.descriptions ?? []).find((item) => item.shortDescription);
    if (short) return partial(MET, `publiccode.yml has a short description: "${short.shortDescription}".`);
    return s.description ? partial(PARTLY, `Only the forge description: "${s.description}".`) : null;
  },
  "document-the-code.5": (s) => {
    const files = s.repo?.standaloneRun ?? [];
    return files.length > 0 ? partial(MET, `A standalone copy runs from ${list(files)}.`) : null;
  },
  "document-the-code.7": (s) => {
    const docs = s.repo?.architectureDocs ?? [];
    return docs.length > 0 ? partial(MET, `Architecture or component documentation: ${list(docs)}.`) : null;
  },
  "document-the-code.8": (s) => {
    if (!s.repo) return null;
    return s.repo.docsInCi.length > 0
      ? measured(MET, `Documentation checks in CI: ${list(s.repo.docsInCi)}.`)
      : measured(NOT_MET, "No Markdown lint, link check or prose lint in the CI configuration.");
  },

  // Use plain English
  "use-plain-english.1": (s) => {
    const languages = [...new Set((s.publiccode?.descriptions ?? []).map((item) => item.language))];
    return languages.length > 0 ? partial(MET, `publiccode.yml describes the codebase in: ${languages.join(", ")}.`) : null;
  },
  "use-plain-english.2": (s) => {
    const languages = (s.publiccode?.descriptions ?? []).map((item) => item.language);
    if (languages.includes("en") || languages.some((language) => language.startsWith("en-"))) return partial(MET, "publiccode.yml has an English description.");
    if (s.repo?.readmeEnglish === true) return partial(MET, "The README is written in English.");
    if (s.repo?.readmeEnglish === false) return partial(NOT_MET, "The README is not written in English.");
    return null;
  },
  "use-plain-english.7": (s) => {
    const grade = s.repo?.readmeGrade;
    if (grade === null || grade === undefined) return null;
    const answer = grade <= 9 ? MET : grade <= 12 ? PARTLY : NOT_MET;
    return partial(answer, `Readability signal only: the README prose has a Flesch-Kincaid grade of ${grade} (lower secondary is about 9 or less).`);
  },
  "use-plain-english.8": (s) => {
    const languages = s.publiccode?.localisation.availableLanguages ?? [];
    return languages.length > 1 ? partial(MET, `publiccode.yml lists ${languages.length} languages: ${list(languages, 6)}.`) : null;
  },

  // Use open standards
  "use-open-standards.1": (s) => {
    const openapi = result(s, "openapi");
    if (openapi?.status === "pass") return partial(MET, `Data exchange is described in an open standard: ${openapi.message}`);
    return null;
  },
  "use-open-standards.3": (s) => {
    const supports = s.publiccode?.supports ?? [];
    return supports.length > 0 ? partial(MET, `publiccode.yml lists the standards it supports: ${list(supports, 5)}.`) : null;
  },
  "use-open-standards.6": (s) =>
    result(s, "openapi")?.status === "pass" ? partial(MET, "OpenAPI, a machine-testable open standard, describes the interface.") : null,

  // Use continuous integration
  "use-continuous-integration.1": (s) => {
    const coverage = result(s, "coverage");
    if (coverage && (coverage.status === "pass" || coverage.status === "fail")) {
      return measured(coverage.status === "pass" ? MET : PARTLY, `Test coverage: ${coverage.message}`);
    }
    const tests = result(s, "tests");
    if (!tests) return null;
    return tests.status === "pass" ? measured(PARTLY, `Automated tests exist, coverage unknown: ${tests.message}`) : measured(NOT_MET, `Tests: ${tests.message}`);
  },
  "use-continuous-integration.2": (s) => {
    const fromScorecard = scorecardCheck(s, "CI-Tests", { met: 8, partly: 4 });
    if (fromScorecard) return fromScorecard;
    const ci = result(s, "cicd");
    return ci?.status === "pass" ? partial(PARTLY, `CI is configured, whether it gates every change is unknown: ${ci.message}`) : null;
  },
  "use-continuous-integration.3": contributionGuidelines,
  "use-continuous-integration.4": (s) => {
    const value = metric(s, "contributor-absence-factor");
    if (value === null) return null;
    const factor = Number(value);
    if (!Number.isFinite(factor)) return null;
    return measured(factor >= 2 ? MET : PARTLY, `Contributor absence factor ${factor}: ${factor >= 2 ? "more than one person" : "one person"} made half of the recent commits.`);
  },
  "use-continuous-integration.5": (s) => {
    const ci = result(s, "cicd");
    if (!ci || ci.status !== "pass") return ci ? measured(NOT_MET, `No CI configuration: ${ci.message}`) : null;
    const systems = s.code?.ciSystems ?? [];
    if (systems.some((system) => PUBLIC_CI.includes(system)) && onPublicForge(s)) {
      return measured(MET, `CI runs on ${list(systems.filter((system) => PUBLIC_CI.includes(system)))}; results of a public repository are public.`);
    }
    return systems.length > 0 ? measured(PARTLY, `CI runs on ${list(systems)}; whether its results are public is unknown.`) : null;
  },
  "use-continuous-integration.6": (s) => {
    if (!s.repo?.contributing) return s.repo ? partial(NOT_MET, "No contribution guidelines.") : null;
    return s.repo.singleIssueGuidance
      ? partial(MET, `${s.repo.contributing} asks for focused contributions.`)
      : partial(NOT_MET, `${s.repo.contributing} does not ask for one issue per contribution.`);
  },
  "use-continuous-integration.7": (s) => {
    const coverage = result(s, "coverage");
    const services = s.repo?.coverageMonitoring ?? [];
    if (coverage && (coverage.status === "pass" || coverage.status === "fail")) return measured(MET, `Coverage is reported: ${coverage.message}`);
    if (services.length > 0) return measured(MET, `Coverage is monitored: ${list(services)}.`);
    return s.repo ? measured(NOT_MET, "No coverage report or coverage service found.") : null;
  },
  "use-continuous-integration.9": (s) =>
    s.repo && s.repo.docsInCi.length > 0 ? partial(MET, `Documentation checks in CI: ${list(s.repo.docsInCi)}.`) : null,

  // Publish with an open license
  "publish-with-an-open-license.1": licence,
  "publish-with-an-open-license.2": licence,
  "publish-with-an-open-license.3": (s) => {
    const found = result(s, "license");
    if (!found) return null;
    const file = found.evidence?.[0];
    return file ? measured(MET, `Licence file: ${file}.`) : measured(NOT_MET, "No licence file found.");
  },
  "publish-with-an-open-license.4": (s) => {
    const cla = s.repo?.cla;
    if (!cla) return null;
    if (cla.assignsCopyright) return partial(NOT_MET, `A contributor licence agreement transfers copyright: ${list(cla.files)}.`);
    if (cla.files.length > 0) return partial(PARTLY, `A contributor licence agreement is mentioned: ${list(cla.files)}; whether it transfers copyright is for the supplier to declare.`);
    return partial(MET, "No contributor licence agreement found.");
  },
  "publish-with-an-open-license.5": (s) => {
    const spdx = result(s, "spdxheaders");
    const rating = typeof spdx?.rating === "number" ? spdx.rating : spdx?.starRating ?? null;
    if (!spdx || rating === null) return null;
    return measured(rating >= 4.5 ? MET : rating >= 2.5 ? PARTLY : NOT_MET, `SPDX headers: ${spdx.message}`);
  },

  // Make the codebase findable
  "make-the-codebase-findable.2": (s) => {
    const short = (s.publiccode?.descriptions ?? []).find((item) => item.shortDescription)?.shortDescription;
    if (short) return measured(MET, `Short description in publiccode.yml: "${short}".`);
    if (s.description) return measured(MET, `Description on the forge: "${s.description}".`);
    return measured(NOT_MET, "No short description in publiccode.yml or on the forge.");
  },
  "make-the-codebase-findable.3": (s) => {
    const publiccode = result(s, "publiccode");
    if (!publiccode) return null;
    return publiccode.status === "pass"
      ? partial(PARTLY, "publiccode.yml lets catalogues harvest the codebase; whether it was submitted is for the maintainers to declare.")
      : partial(NOT_MET, "No valid publiccode.yml for catalogues to harvest.");
  },
  "make-the-codebase-findable.4": (s) => {
    const landing = s.publiccode?.landingURL;
    return landing ? partial(MET, `Website: ${landing}.`) : null;
  },
  "make-the-codebase-findable.7": (s) => {
    const files = s.repo?.citation ?? [];
    return files.length > 0 ? partial(MET, `Citation or identifier metadata: ${list(files)}.`) : null;
  },
  "make-the-codebase-findable.8": (s) => fromStatus(s, "publiccode", "Machine-readable metadata"),
  "make-the-codebase-findable.9": (s) => {
    const landing = s.publiccode?.landingURL;
    if (!landing) return null;
    const host = (() => {
      try {
        return new URL(landing).hostname;
      } catch {
        return null;
      }
    })();
    const shared = host && /(^|\.)(github\.(com|io)|gitlab\.(com|io)|codeberg\.(org|page)|readthedocs\.io)$/.test(host);
    return host && !shared ? partial(MET, `Own domain: ${host}.`) : null;
  },

  // Use a coherent style
  "use-a-coherent-style.1": styleGuide,
  "use-a-coherent-style.2": (s) => {
    const repo = s.repo;
    if (!repo) return null;
    if (repo.styleInCi.length > 0) return measured(MET, `Style checks in CI: ${list(repo.styleInCi)}.`);
    if (repo.styleConfigs.length > 0) return measured(PARTLY, "Lint or format configuration exists, but no CI job runs it.");
    return measured(NOT_MET, "No lint or format check in CI.");
  },
  "use-a-coherent-style.3": (s) => {
    const rules = s.repo?.commentRules ?? [];
    return rules.length > 0 ? partial(MET, `Lint rules on comments or docblocks: ${list(rules)}.`) : null;
  },
  "use-a-coherent-style.4": (s) => {
    const linters = s.repo?.proseLinters ?? [];
    return linters.length > 0 ? partial(MET, `Prose lint configuration: ${list(linters)}.`) : null;
  },

  // Document codebase maturity
  "document-codebase-maturity.1": (s) => {
    const semver = result(s, "semver");
    if (!semver) return null;
    return semver.status === "warn" ? measured(NOT_MET, `No version: ${semver.message}`) : measured(MET, semver.message);
  },
  "document-codebase-maturity.2": (s) => {
    const status = s.publiccode?.developmentStatus;
    if (status) return measured(MET, `publiccode.yml developmentStatus: ${status}.`);
    return s.publiccode ? measured(NOT_MET, "publiccode.yml gives no developmentStatus.") : s.repo ? partial(NOT_MET, "No publiccode.yml with a developmentStatus.") : null;
  },
  "document-codebase-maturity.4": (s) => fromStatus(s, "changelog", "Changelog"),
  "document-codebase-maturity.5": (s) => {
    const files = s.repo?.versioningMethod ?? [];
    if (files.length > 0) return measured(MET, `The versioning method is named in ${list(files)}.`);
    return s.repo ? partial(NOT_MET, "No versioning method named in the README, contribution guidelines or changelog.") : null;
  },
  "document-codebase-maturity.6": (s) => {
    const semver = result(s, "semver");
    if (!semver || semver.status === "warn") return null;
    return measured(semver.status === "pass" ? MET : NOT_MET, semver.message);
  },
};

/** The requirement ids a scan can derive an answer for. */
export const DERIVED_REQUIREMENTS = Object.keys(DERIVATIONS);

/** The answer of every requirement the signals answer. */
export function measureSfpc(signals: SfpcSignals): Record<string, Measurement> {
  const out: Record<string, Measurement> = {};
  for (const [id, derive] of Object.entries(DERIVATIONS)) {
    const measurement = derive(signals);
    if (measurement) out[id] = measurement;
  }
  return out;
}
