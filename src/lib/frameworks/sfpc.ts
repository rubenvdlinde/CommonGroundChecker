/**
 * The Standard for Public Code of the Foundation for Public Code as data:
 * sixteen criteria, each with its requirements and their RFC 2119 level
 * (MUST, SHOULD or MAY), and per requirement how far the checker can measure it.
 *
 * The criteria and requirements are extracted from the release tag of the
 * Standard's repository by scripts/frameworks/extract-sfpc.py into
 * sfpc.standard.json; run it again when a new version is released. The
 * measurability is the checker's own judgement and lives here.
 *
 * As a framework of the declarations mechanism, a criterion is an objective
 * and a requirement is a question with three answers: met, partly met and not met.
 */
import standard from "./sfpc.standard.json";
import { SFPC_MEASURES } from "./sfpc.measures";
import type { Framework, FrameworkAnswer, Measurability, RequirementKeyword } from "./types";

export const SFPC_FRAMEWORK_ID = "sfpc";

export const SFPC_ANSWER_MET = "met";
export const SFPC_ANSWER_PARTLY = "partly";
export const SFPC_ANSWER_NOT_MET = "not-met";

/** The answers to every requirement, worst first. */
export const SFPC_ANSWERS: FrameworkAnswer[] = [
  { id: SFPC_ANSWER_NOT_MET, text: "Not met", points: 0 },
  { id: SFPC_ANSWER_PARTLY, text: "Partly met", points: 1 },
  { id: SFPC_ANSWER_MET, text: "Met", points: 2 },
];

/**
 * How much a requirement weighs in its criterion's compliance. A MUST weighs
 * three times a SHOULD; a MAY is shown but does not count.
 */
export const SFPC_LEVEL_WEIGHTS: Record<RequirementKeyword, number> = { MUST: 3, SHOULD: 1, MAY: 0 };

/** Requirements the checker measures from the repository, its forge or the other criteria. */
const MEASURABLE = [
  "code-in-the-open.3",
  "welcome-contributors.1",
  "welcome-contributors.2",
  "welcome-contributors.3",
  "welcome-contributors.6",
  "welcome-contributors.8",
  "make-the-codebase-reusable-and-portable.3",
  "make-the-codebase-reusable-and-portable.7",
  "make-contributing-easy.1",
  "make-contributing-easy.2",
  "make-contributing-easy.4",
  "make-contributing-easy.5",
  "maintain-version-control.4",
  "maintain-version-control.6",
  "require-review-of-contributions.1",
  "document-the-code.2",
  "document-the-code.8",
  "use-continuous-integration.1",
  "use-continuous-integration.2",
  "use-continuous-integration.3",
  "use-continuous-integration.4",
  "use-continuous-integration.5",
  "use-continuous-integration.7",
  "publish-with-an-open-license.1",
  "publish-with-an-open-license.2",
  "publish-with-an-open-license.3",
  "publish-with-an-open-license.5",
  "make-the-codebase-findable.2",
  "make-the-codebase-findable.8",
  "use-a-coherent-style.1",
  "use-a-coherent-style.2",
  "document-codebase-maturity.1",
  "document-codebase-maturity.2",
  "document-codebase-maturity.4",
  "document-codebase-maturity.5",
  "document-codebase-maturity.6",
];

/** Requirements the checker sees a signal for, not the answer; a declaration overrides it. */
const PARTLY = [
  "code-in-the-open.1",
  "code-in-the-open.4",
  "make-the-codebase-reusable-and-portable.1",
  "make-the-codebase-reusable-and-portable.2",
  "make-the-codebase-reusable-and-portable.5",
  "make-the-codebase-reusable-and-portable.6",
  "make-the-codebase-reusable-and-portable.10",
  "welcome-contributors.5",
  "welcome-contributors.7",
  "make-contributing-easy.3",
  "maintain-version-control.1",
  "maintain-version-control.5",
  "require-review-of-contributions.5",
  "require-review-of-contributions.7",
  "require-review-of-contributions.8",
  "document-codebase-objectives.1",
  "document-the-code.1",
  "document-the-code.3",
  "document-the-code.4",
  "document-the-code.5",
  "document-the-code.7",
  "use-plain-english.1",
  "use-plain-english.2",
  "use-plain-english.7",
  "use-plain-english.8",
  "use-open-standards.1",
  "use-open-standards.3",
  "use-open-standards.6",
  "use-continuous-integration.6",
  "use-continuous-integration.9",
  "publish-with-an-open-license.4",
  "make-the-codebase-findable.3",
  "make-the-codebase-findable.4",
  "make-the-codebase-findable.7",
  "make-the-codebase-findable.9",
  "use-a-coherent-style.3",
  "use-a-coherent-style.4",
];

/**
 * How far a scan can answer a requirement: measured (measurable), a signal
 * that a declaration overrides (partly), or not at all (declaration).
 */
export function sfpcMeasurability(requirementId: string): Measurability {
  if (MEASURABLE.includes(requirementId)) return "measurable";
  if (PARTLY.includes(requirementId)) return "partly";
  return "declaration";
}

/** The weight of a requirement in its criterion. */
export function requirementWeight(level: RequirementKeyword | undefined): number {
  return level ? SFPC_LEVEL_WEIGHTS[level] : 0;
}

export interface SfpcCriterionData {
  id: string;
  order: number;
  title: string;
  description: string;
  url: string;
}

export const SFPC_CRITERIA_DATA: SfpcCriterionData[] = standard.criteria;

export const SFPC: Framework = {
  id: SFPC_FRAMEWORK_ID,
  name: "Standard for Public Code",
  version: standard.version,
  description:
    "The Foundation for Public Code's standard for public code: sixteen criteria, each a list of requirements at the level MUST, SHOULD or MAY. A requirement is met, partly met or not met.",
  docsHref: "/docs/declarations",
  sources: [
    {
      title: standard.source.title,
      publisher: standard.source.publisher,
      url: standard.source.url,
      published: standard.source.published,
    },
    {
      title: `Source of the Standard, release tag ${standard.source.tag}`,
      publisher: standard.source.publisher,
      url: `${standard.source.repository}/tree/${standard.source.tag}/criteria`,
      published: standard.source.published,
    },
  ],
  idNote:
    "The Standard numbers no requirements. <criterion>.<n> is the n-th requirement in the list of the criterion, as released.",
  terms: { objective: "criterion", question: "requirement" },
  levels: [],
  objectives: standard.criteria.map((criterion) => ({
    id: criterion.id,
    title: criterion.title,
    description: criterion.description,
    weight: 1 / standard.criteria.length,
  })),
  questions: standard.requirements.map((requirement) => ({
    id: requirement.id,
    objectiveId: requirement.criterionId,
    title: requirement.text,
    text: requirement.text,
    answers: SFPC_ANSWERS,
    maxPoints: 2,
    measurability: sfpcMeasurability(requirement.id),
    ...(SFPC_MEASURES[requirement.id] ? { measures: SFPC_MEASURES[requirement.id] } : {}),
    level: requirement.level as RequirementKeyword,
  })),
};

/** The release the requirements were extracted from. */
export const SFPC_SOURCE = standard.source;
