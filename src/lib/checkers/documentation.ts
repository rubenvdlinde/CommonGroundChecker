/**
 * The documentation criteria of the Software Quality category, one per part:
 *
 * - documentation (coverage): which of seven kinds exist. Each kind found
 *   counts 1, partly met 0.5; rating 0.5 + 5 x the share. Pass from half.
 * - docspublished: the documentation site answers and the links work. Site
 *   60%, links 40%: a link score of 1 - 5 x the broken share, so 20% broken
 *   links score 0. Rating 0.5 + 5 x the score.
 * - docsfreshness: how far the documentation lags behind the code. Changed
 *   since the last release, or at most 30 days behind: 5.5; 90 days 4.5;
 *   180 days 3.5; 365 days 2.5; more, or no change in 12 months: 1.
 * - docslanguage: Dutch and English 5.5, Dutch only 4.5, English with a
 *   Dutch description in publiccode.yml 3, English only 2, a Dutch
 *   description only 1.5, neither 0.5.
 *
 * Every part is a set of questions of the docs framework. A measurement that
 * finds documentation is the answer; one that finds nothing is a signal, so
 * documentation that lives elsewhere can be declared in the docs section of
 * declarations.yml (../declarations/precedence). They are derived on every
 * scan from the stored signals, the link check and the declarations.
 */
import type { CheckResult, CheckStatus, DocumentationPartResult, DocumentationQuestionResult, PublicCodeData } from "../types";
import { ANSWER_NOT_APPLICABLE, getAnswer, type Declarations } from "../declarations";
import type { MeasuredAnswer } from "../declarations/merge";
import { assessRequirement } from "../sfpc/assess";
import type { Measurement } from "../sfpc/measure";
import { findQuestion } from "../frameworks";
import {
  DOCS,
  DOCS_DUTCH_QUESTION,
  DOCS_ENGLISH_QUESTION,
  DOCS_FRAMEWORK_ID,
  DOCS_FRESHNESS_QUESTION,
  DOCS_SITE_QUESTION,
  DOC_KINDS,
  DOC_KIND_TITLES,
  docsQuestionId,
  kindLabel,
} from "../frameworks/docs";
import { isDocsSiteUrl, isOwnSite, type DocumentationSignals, type RepoName } from "../documentation/signals";
import type { DocsLinkReport } from "../documentation/links";
import { BROKEN_LINK_PENALTY, COVERAGE_PASS, FRESHNESS_BANDS, LANGUAGE_RATINGS, SITE_WEIGHT, STALE_RATING } from "../documentation/rules";

export const DOCUMENTATION_CHECK_IDS = ["documentation", "docspublished", "docsfreshness", "docslanguage"] as const;

const REFERENCE_URL = "https://standard.publiccode.net/criteria/document-the-code.html";
const DAY_MS = 24 * 60 * 60 * 1000;

export interface DocumentationInput {
  signals: DocumentationSignals;
  /** The sites and links visited this run; null when they were not checked */
  links: DocsLinkReport | null;
  publiccode?: PublicCodeData | null;
  /** Documentation addresses given as scan settings */
  documentationLocations?: string[];
  declarations?: Declarations;
  /** The newest release that is not a draft or a pre-release */
  lastRelease?: { tag: string; publishedAt: string } | null;
  /** The repository's homepage on the forge */
  homepage?: string | null;
  /** The repository, to recognise its own site */
  repo?: RepoName;
}

function value(answerId: string | null): number {
  if (answerId === "met") return 1;
  if (answerId === "partly") return 0.5;
  return 0;
}

function round(rating: number): number {
  return Math.round(rating * 100) / 100;
}

function toRating(share: number): number {
  return 0.5 + 5 * Math.min(1, Math.max(0, share));
}

function statusOf(rating: number, pass: number, warn: number): CheckStatus {
  if (rating >= pass) return "pass";
  return rating >= warn ? "warn" : "fail";
}

function measured(answerId: string, evidence: string[]): Measurement {
  return { answerId, confidence: "measured", evidence };
}

function signal(answerId: string, evidence: string[]): Measurement {
  return { answerId, confidence: "partial", evidence };
}

function assess(questionId: string, measurement: Measurement | undefined, declarations: Declarations | undefined): DocumentationQuestionResult {
  const question = findQuestion(DOCS, questionId)!;
  const declared = declarations ? getAnswer(declarations, DOCS_FRAMEWORK_ID, questionId) : undefined;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { level, text, ...rest } = assessRequirement(question, measurement, declared);
  return { ...rest, title: question.title };
}

function frameworkAnswers(checkId: string, questions: DocumentationQuestionResult[]): MeasuredAnswer[] {
  return questions.flatMap((question) =>
    question.measured
      ? [
          {
            frameworkId: DOCS_FRAMEWORK_ID,
            questionId: question.id,
            answerId: question.measured.answerId,
            evidence: [],
            checkId,
            rationale: `${question.measured.confidence === "measured" ? "Measured" : "Partly measured"}: ${question.measured.evidence.join(" ")}`,
            confidence: question.measured.confidence,
          },
        ]
      : []
  );
}

function applicable(questions: DocumentationQuestionResult[]): DocumentationQuestionResult[] {
  return questions.filter((question) => question.answerId !== ANSWER_NOT_APPLICABLE);
}

function sourceNote(questions: DocumentationQuestionResult[]): string {
  const declared = questions.filter((question) => question.provenance === "declared").length;
  const contradictions = questions.filter((question) => question.contradiction).length;
  const parts = [
    ...(declared > 0 ? [`${declared} declared in declarations.yml`] : []),
    ...(contradictions > 0 ? [`${contradictions} declaration${contradictions === 1 ? "" : "s"} contradicted by the measurement, which counts`] : []),
  ];
  return parts.length > 0 ? ` ${parts.join("; ")}.` : "";
}

function evidenceOf(questions: DocumentationQuestionResult[]): string[] {
  return questions.flatMap((question) => [
    ...(question.measured?.evidence ?? []).map((item) => `${question.title}: ${item}`),
    ...(question.declared && !question.declared.expired ? question.declared.evidence.map((item) => `${question.title} (declared): ${item}`) : []),
  ]);
}

function base(id: string, title: string, description: string, part: DocumentationPartResult["part"]) {
  return { id, title, description, referenceUrl: REFERENCE_URL, part };
}

function notApplicableResult(
  head: ReturnType<typeof base>,
  questions: DocumentationQuestionResult[],
  extra: Partial<DocumentationPartResult> = {}
): CheckResult {
  const { part, ...rest } = head;
  return {
    ...rest,
    status: "info",
    notApplicable: true,
    message: "Not applicable: every question of this part is declared not applicable.",
    evidence: [],
    docs: { part, questions, ...extra },
    frameworkAnswers: frameworkAnswers(head.id, questions),
  };
}

/** The documentation site addresses a scan visits: publiccode.yml, the scan settings, the repository, the homepage and declared evidence. */
export function docsSiteCandidates(input: Omit<DocumentationInput, "links" | "lastRelease">): string[] {
  const fromPubliccode = (input.publiccode?.descriptions ?? []).flatMap((description) => (description.documentation ? [description.documentation] : []));
  const declared = input.declarations ? getAnswer(input.declarations, DOCS_FRAMEWORK_ID, DOCS_SITE_QUESTION) : undefined;
  const fromDeclaration = declared && !declared.expired ? declared.evidence.map((item) => item.url) : [];
  const homepage = input.homepage && (isDocsSiteUrl(input.homepage) || (input.repo && isOwnSite(input.homepage, input.repo))) ? [input.homepage] : [];
  return [
    ...new Set(
      [...fromPubliccode, ...(input.documentationLocations ?? []), ...input.signals.siteUrls, ...homepage, ...fromDeclaration]
        .map((url) => url.trim().replace(/\/+$/, ""))
        .filter((url) => /^https?:\/\//i.test(url))
    ),
  ];
}

function coverageResult(input: DocumentationInput): CheckResult {
  const { signals } = input;
  const apiDocs = (input.publiccode?.descriptions ?? []).flatMap((description) =>
    description.apiDocumentation ? [`publiccode.yml apiDocumentation: ${description.apiDocumentation}`] : []
  );
  const questions = DOC_KINDS.map((kind) => {
    const evidence = [...signals.kinds[kind], ...(kind === "api" ? apiDocs : [])];
    return assess(
      docsQuestionId("coverage", kind),
      evidence.length > 0 ? measured("met", evidence) : signal("not-met", [`No ${kindLabel(DOC_KIND_TITLES[kind])} found in the repository.`]),
      input.declarations
    );
  });
  const head = base("documentation", "Documentation coverage", "The documentation covers installation, administration, use, the API, the architecture, contributing and changes.", "coverage");
  const counted = applicable(questions);
  const extra = { signals };
  if (counted.length === 0) return notApplicableResult(head, questions, extra);
  const share = counted.reduce((sum, question) => sum + value(question.answerId), 0) / counted.length;
  const rating = toRating(share);
  const found = counted.filter((question) => question.answerId === "met" || question.answerId === "partly");
  const missing = counted.filter((question) => !found.includes(question));
  const { part, ...rest } = head;
  return {
    ...rest,
    status: share >= COVERAGE_PASS ? "pass" : "warn",
    rating: round(rating),
    message:
      `${found.length} of ${counted.length} kinds of documentation (${Math.round(share * 100)}%)` +
      `${found.length > 0 ? `: ${found.map((question) => kindLabel(question.title)).join(", ")}` : ""}.` +
      `${missing.length > 0 ? ` Missing: ${missing.map((question) => kindLabel(question.title)).join(", ")}.` : ""}` +
      ` ${signals.docFiles} documentation file${signals.docFiles === 1 ? "" : "s"}` +
      `${signals.generators.length > 0 ? `, built with ${signals.generators.map((item) => item.replace(/^.*\(([^)]+)\)$/, "$1")).join(", ")}` : ""}.` +
      sourceNote(questions),
    // The documentation locations of the scan settings stay plain lines: the check form reads them back from here.
    evidence: [...evidenceOf(questions), ...(input.documentationLocations ?? []).filter((url) => /^https?:\/\//i.test(url))],
    docs: { part, questions, ...extra },
    frameworkAnswers: frameworkAnswers(head.id, questions),
  };
}

function publishedResult(input: DocumentationInput): CheckResult {
  const { signals, links } = input;
  const candidates = docsSiteCandidates(input);
  const visited = links?.sites ?? [];
  const answering = visited.filter((site) => site.outcome === "ok" || site.outcome === "refused");
  let siteMeasurement: Measurement;
  if (answering.length > 0) {
    siteMeasurement = measured("met", answering.map((site) => `${site.url} answers (${site.detail})`));
  } else if (visited.length > 0) {
    siteMeasurement = measured("not-met", visited.map((site) => `${site.url} does not answer (${site.detail})`));
  } else if (signals.docFiles > 0) {
    siteMeasurement = signal("partly", [
      candidates.length > 0 ? `The site was not visited: ${candidates.join(", ")}.` : "No documentation site found; the documentation is readable in the repository only.",
    ]);
  } else {
    siteMeasurement = signal("not-met", ["No documentation site and no documentation files found."]);
  }
  const questions = [assess(DOCS_SITE_QUESTION, siteMeasurement, input.declarations)];
  const external = links?.links ?? [];
  const ok = external.filter((link) => link.outcome === "ok").length;
  const brokenExternal = external.filter((link) => link.outcome === "broken");
  const counted = ok + brokenExternal.length + signals.internalLinks;
  const broken = brokenExternal.length + signals.brokenInternalLinks.length;
  const share = counted > 0 ? broken / counted : null;
  const linkHealth = { counted, broken, share };
  const head = base("docspublished", "Documentation published and working", "The documentation is published on a site that answers, and the links in it work.", "published");
  const site = applicable(questions)[0];
  const linkScore = share === null ? null : Math.max(0, 1 - BROKEN_LINK_PENALTY * share);
  const extra = { links, linkHealth };
  if (!site && linkScore === null) return notApplicableResult(head, questions, extra);
  const score = !site ? linkScore! : linkScore === null ? value(site.answerId) : SITE_WEIGHT * value(site.answerId) + (1 - SITE_WEIGHT) * linkScore;
  const rating = toRating(score);
  const notCounted = external.filter((link) => link.outcome === "refused" || link.outcome === "unreachable").length;
  const siteText = !site
    ? "The site is declared not applicable."
    : site.answerId === "met"
      ? `Documentation site answers${site.provenance === "declared" ? " (declared)" : `: ${answering.map((item) => item.url).join(", ")}`}.`
      : site.answerId === "partly"
        ? "No documentation site; the documentation is readable in the repository only."
        : visited.length > 0
          ? `Documentation site does not answer: ${visited.map((item) => `${item.url} (${item.detail})`).join(", ")}.`
          : "No documentation site.";
  const linkText =
    share === null
      ? " No links to check."
      : ` ${broken} of ${counted} links broken (${Math.round(share * 100)}%): ${external.length} external links checked, ${signals.internalLinks} links within the repository.` +
        `${notCounted > 0 ? ` ${notCounted} external links refused the checker or did not answer in time; they do not count.` : ""}`;
  const { part, ...rest } = head;
  return {
    ...rest,
    status: statusOf(rating, 3.5, 2),
    rating: round(rating),
    message: `${siteText}${linkText}${sourceNote(questions)}`,
    evidence: [
      ...evidenceOf(questions),
      ...brokenExternal.map((link) => `Broken link: ${link.url} (${link.detail})`),
      ...signals.brokenInternalLinks.map((link) => `Broken link in the repository: ${link}`),
    ],
    docs: { part, questions, ...extra },
    frameworkAnswers: frameworkAnswers(head.id, questions),
  };
}

/** The freshness rating of documentation that lags `lagDays` behind the code; null lag means no change in the window. */
export function freshnessRating(lagDays: number | null, changedSinceRelease: boolean): number {
  if (changedSinceRelease) return 5.5;
  if (lagDays === null) return STALE_RATING;
  return FRESHNESS_BANDS.find(([days]) => lagDays <= days)?.[1] ?? STALE_RATING;
}

const DECLARED_FRESHNESS: Record<string, number> = { met: 5.5, partly: 3, "not-met": 0.5 };

function freshnessResult(input: DocumentationInput): CheckResult {
  const { signals } = input;
  const history = signals.history;
  const release = input.lastRelease ?? null;
  let measurement: Measurement | undefined;
  let measuredRating: number | null = null;
  let freshness: DocumentationPartResult["freshness"];
  if (history && signals.docFiles > 0 && history.lastCodeChange) {
    const lagDays =
      history.lastDocsChange === null
        ? null
        : Math.max(0, Math.floor((Date.parse(history.lastCodeChange) - Date.parse(history.lastDocsChange)) / DAY_MS));
    const sinceRelease = !!release && history.lastDocsChange !== null && Date.parse(history.lastDocsChange) >= Date.parse(release.publishedAt);
    measuredRating = freshnessRating(lagDays, sinceRelease);
    freshness = { lastDocsChange: history.lastDocsChange, lastCodeChange: history.lastCodeChange, lastRelease: release, lagDays };
    const evidence = [
      history.lastDocsChange
        ? `Documentation last changed ${history.lastDocsChange.slice(0, 10)}, code ${history.lastCodeChange.slice(0, 10)}${lagDays !== null ? ` (${lagDays} days apart)` : ""}.`
        : `Documentation did not change since ${history.windowStart ?? "the start of the history"}; code last changed ${history.lastCodeChange.slice(0, 10)}.`,
      ...(release ? [`Last release ${release.tag} on ${release.publishedAt.slice(0, 10)}${sinceRelease ? "; the documentation changed after it" : ""}.`] : []),
    ];
    measurement = measured(measuredRating >= 4.5 ? "met" : measuredRating >= 2.5 ? "partly" : "not-met", evidence);
  }
  const questions = [assess(DOCS_FRESHNESS_QUESTION, measurement, input.declarations)];
  const head = base("docsfreshness", "Documentation freshness", "The documentation keeps up with the code: it changed since the last release, or soon after the last change to the code.", "freshness");
  const { part, ...rest } = head;
  const question = questions[0];
  if (question.answerId === ANSWER_NOT_APPLICABLE) return notApplicableResult(head, questions, { freshness });
  if (question.answerId === null) {
    return {
      ...rest,
      status: "info",
      message: `Not measured: ${signals.docFiles === 0 ? "the repository has no documentation files" : (signals.historyError ?? "the history could not be read")}.`,
      evidence: [],
      docs: { part, questions, freshness },
      frameworkAnswers: [],
    };
  }
  const rating = question.provenance === "declared" ? DECLARED_FRESHNESS[question.answerId] ?? 0.5 : measuredRating!;
  const text =
    question.provenance === "declared"
      ? `Declared ${question.answerId === "met" ? "up to date" : question.answerId === "partly" ? "partly up to date" : "not up to date"} in declarations.yml.`
      : (question.measured?.evidence ?? []).join(" ");
  return {
    ...rest,
    status: statusOf(rating, 3.5, 2),
    rating: round(rating),
    message: `${text}${sourceNote(questions)}`,
    evidence: evidenceOf(questions),
    docs: { part, questions, freshness },
    frameworkAnswers: frameworkAnswers(head.id, questions),
  };
}

function languageResult(input: DocumentationInput): CheckResult {
  const { signals } = input;
  const descriptions = (input.publiccode?.descriptions ?? []).map((description) => description.language.toLowerCase());
  const described = (code: string) => descriptions.some((language) => language === code || language.startsWith(`${code}-`));
  const measure = (code: "nl" | "en", name: string): Measurement =>
    signals.languages[code].length > 0
      ? measured("met", signals.languages[code])
      : described(code)
        ? signal("partly", [`No ${name} documentation found; publiccode.yml has a ${name} description.`])
        : signal("not-met", [`No ${name} documentation found.`]);
  const questions = [
    assess(DOCS_DUTCH_QUESTION, measure("nl", "Dutch"), input.declarations),
    assess(DOCS_ENGLISH_QUESTION, measure("en", "English"), input.declarations),
  ];
  const head = base("docslanguage", "Documentation language", "The documentation is available in Dutch, the language of the municipalities that use it, and in English.", "language");
  const [nl, en] = questions;
  const counted = applicable(questions);
  if (counted.length === 0) return notApplicableResult(head, questions);
  const answer = (question: DocumentationQuestionResult) => (question.answerId === "met" || question.answerId === "partly" ? question.answerId : "not-met");
  const rating =
    counted.length === 2 ? LANGUAGE_RATINGS[answer(nl)][answer(en)] : toRating(value(counted[0].answerId));
  const label = (question: DocumentationQuestionResult) =>
    question.answerId === ANSWER_NOT_APPLICABLE
      ? "not applicable"
      : question.answerId === "met"
        ? "available"
        : question.answerId === "partly"
          ? "a description only"
          : "not found";
  const { part, ...rest } = head;
  return {
    ...rest,
    status: statusOf(rating, 3.5, 1.5),
    rating: round(rating),
    message: `Dutch: ${label(nl)}. English: ${label(en)}.${sourceNote(questions)}`,
    evidence: evidenceOf(questions),
    docs: { part, questions },
    frameworkAnswers: frameworkAnswers(head.id, questions),
  };
}

/** The four documentation criteria of a scan. */
export function checkDocumentationQuality(input: DocumentationInput): CheckResult[] {
  return [coverageResult(input), publishedResult(input), freshnessResult(input), languageResult(input)];
}

/** The documentation signals stored by an earlier analysis of the same commit, if any. */
export function storedDocumentationSignals(results: CheckResult[] | null | undefined): DocumentationSignals | null {
  return (results ?? []).find((result) => result.id === "documentation")?.docs?.signals ?? null;
}
