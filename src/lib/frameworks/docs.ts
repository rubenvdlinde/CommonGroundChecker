/**
 * The documentation of a component as a framework of the declarations
 * mechanism: four parts (coverage, published, freshness, language), each a
 * few questions a component meets, partly meets or does not meet.
 *
 * The checker measures every question from the repository, its history and
 * the documentation site. A supplier whose documentation lives elsewhere,
 * such as a separate repository or portal, declares it in the docs section of
 * declarations.yml with evidence links. A measurement that finds the
 * documentation is the answer and wins over a declaration; a measurement that
 * finds nothing is a signal, so a declaration counts there.
 */
import { SFPC_ANSWERS } from "./sfpc";
import type { Framework } from "./types";

export const DOCS_FRAMEWORK_ID = "docs";

/** The version of this question set; it changes when a question is added, removed or reworded. */
export const DOCS_FRAMEWORK_VERSION = "2026.4";

export type DocsPart = "coverage" | "published" | "freshness" | "language";

/** The kinds of documentation the coverage part looks for, in the order they are shown. */
export const DOC_KINDS = [
  "install",
  "administration",
  "user",
  "api",
  "architecture",
  "contributing",
  "changelog",
] as const;

export type DocKind = (typeof DOC_KINDS)[number];

export const DOC_KIND_TITLES: Record<DocKind, string> = {
  install: "Installation and deployment",
  administration: "Administration and configuration",
  user: "User guide",
  api: "API reference",
  architecture: "Architecture and design",
  contributing: "Contributing",
  changelog: "Changelog",
};

const KIND_TEXT: Record<DocKind, string> = {
  install: "The documentation explains how to install and deploy the component.",
  administration: "The documentation explains how to administer and configure the component.",
  user: "The documentation explains how to use the component, for its users.",
  api: "The documentation has an API reference: an OpenAPI or Swagger document, or reference pages.",
  architecture: "The documentation describes the architecture and design of the component.",
  contributing: "The documentation explains how to contribute.",
  changelog: "The documentation has a changelog or release notes.",
};

/** "User guide" as "user guide", "API reference" unchanged. */
export function kindLabel(title: string): string {
  return /^[A-Z][a-z]/.test(title) ? title.charAt(0).toLowerCase() + title.slice(1) : title;
}

/** "coverage.install" */
export function docsQuestionId(part: DocsPart, key: string): string {
  return `${part}.${key}`;
}

export const DOCS_SITE_QUESTION = docsQuestionId("published", "site");
export const DOCS_FRESHNESS_QUESTION = docsQuestionId("freshness", "current");
export const DOCS_DUTCH_QUESTION = docsQuestionId("language", "nl");
export const DOCS_ENGLISH_QUESTION = docsQuestionId("language", "en");

export const DOCS: Framework = {
  id: DOCS_FRAMEWORK_ID,
  name: "Documentation",
  version: DOCS_FRAMEWORK_VERSION,
  description:
    "What the Common Ground Checker measures of a component's documentation: which kinds exist, whether it is published and its links work, whether it keeps up with the code, and whether it is available in Dutch and English. A question is met, partly met or not met.",
  docsHref: "/docs/declarations",
  sources: [
    {
      title: "Documentation criteria of the Common Ground Checker",
      publisher: "Common Ground Checker",
      url: "https://github.com/Hugo-ter-Doest/CommonGroundChecker",
      published: "2026-12-09",
    },
  ],
  idNote: "A question id is <part>.<key>, for example coverage.install.",
  terms: { objective: "part", question: "question" },
  levels: [],
  objectives: [
    {
      id: "coverage",
      title: "Coverage",
      description: "Which kinds of documentation exist.",
      weight: 0.25,
    },
    {
      id: "published",
      title: "Published and working",
      description: "The documentation is published, its site answers and its links work.",
      weight: 0.25,
    },
    {
      id: "freshness",
      title: "Freshness",
      description: "The documentation changes with the code.",
      weight: 0.25,
    },
    {
      id: "language",
      title: "Language",
      description: "The documentation is available in Dutch, the language of the municipalities that use it, and in English.",
      weight: 0.25,
    },
  ],
  questions: [
    ...DOC_KINDS.map((kind) => ({
      id: docsQuestionId("coverage", kind),
      objectiveId: "coverage",
      title: DOC_KIND_TITLES[kind],
      text: KIND_TEXT[kind],
      answers: SFPC_ANSWERS,
      maxPoints: 2,
      measurability: "measurable" as const,
    })),
    {
      id: DOCS_SITE_QUESTION,
      objectiveId: "published",
      title: "Documentation site",
      text: "The documentation is published on a site that answers. Name the site as evidence: the checker then visits it.",
      answers: SFPC_ANSWERS,
      maxPoints: 2,
      measurability: "measurable",
    },
    {
      id: DOCS_FRESHNESS_QUESTION,
      objectiveId: "freshness",
      title: "Up to date",
      text: "The documentation changed since the last release, or within three months of the last change to the code.",
      answers: SFPC_ANSWERS,
      maxPoints: 2,
      measurability: "measurable",
    },
    {
      id: DOCS_DUTCH_QUESTION,
      objectiveId: "language",
      title: "Dutch",
      text: "The documentation is available in Dutch.",
      answers: SFPC_ANSWERS,
      maxPoints: 2,
      measurability: "measurable",
    },
    {
      id: DOCS_ENGLISH_QUESTION,
      objectiveId: "language",
      title: "English",
      text: "The documentation is available in English.",
      answers: SFPC_ANSWERS,
      maxPoints: 2,
      measurability: "measurable",
    },
  ],
};
