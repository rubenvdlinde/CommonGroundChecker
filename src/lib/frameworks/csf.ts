/**
 * The EU Cloud Sovereignty Framework (CSF) as data: eight objectives with the
 * weights of the June 2026 calculator, the 48 questions of that calculator with
 * their fixed answers, points and SEAL levels, and per question how far the
 * checker can measure it.
 *
 * The questions, answers, points, levels and weights are extracted from the
 * Commission's calculator by scripts/frameworks/extract-csf.py into
 * csf.calculator.json; run it again when a new calculator is published. The
 * measurability is the checker's own judgement and lives here.
 */
import calculator from "./csf.calculator.json";
import { CSF_MEASURES } from "./csf.measures";
import type { Framework, FrameworkLevel, Measurability } from "./types";

export const CSF_FRAMEWORK_ID = "csf";

/** SEAL levels, Sovereignty Effective Assurance Levels, as the framework defines them. */
export const SEAL_LEVELS: FrameworkLevel[] = [
  {
    id: "SEAL-0",
    value: 0,
    title: "No sovereignty",
    description:
      "Service, technology or operations under exclusive control of non-EU third parties, governed entirely in non-EU jurisdictions.",
  },
  {
    id: "SEAL-1",
    value: 1,
    title: "Jurisdictional sovereignty",
    description:
      "EU law formally applies, with limited practical enforceability. Service, technology or operations under exclusive control of non-EU third parties.",
  },
  {
    id: "SEAL-2",
    value: 2,
    title: "Data sovereignty",
    description:
      "EU law applicable and enforceable, with material non-EU dependencies remaining. Indirect control of non-EU third parties.",
  },
  {
    id: "SEAL-3",
    value: 3,
    title: "Technological sovereignty",
    description:
      "EU law applicable and enforceable. EU actors exercise meaningful but not full influence. Marginal control of non-EU third parties.",
  },
  {
    id: "SEAL-4",
    value: 4,
    title: "Full digital sovereignty",
    description: "Complete EU control, subject only to EU law, with no critical non-EU dependencies.",
  },
];

const MEASURABLE = ["4.1", "4.5", "5.5", "5.6", "5.7", "6.1", "6.3", "6.4", "7.5", "7.6", "7.7"];
const PARTLY = [
  "1.1", "1.3", "1.6", "1.8", "2.3", "2.4", "2.5", "2.6", "3.1", "3.2", "3.3", "3.5", "4.2", "4.3", "5.4", "6.2",
  "7.2", "7.4",
];

/**
 * How far a scan of the public repository can answer a question: fully or
 * mostly (measurable), with a signal but not the answer (partly), or not at
 * all (declaration). Questions not listed are declaration only.
 */
export function csfMeasurability(questionId: string): Measurability {
  const row = questionId.replace(/^SOV-/, "");
  if (MEASURABLE.includes(row)) return "measurable";
  if (PARTLY.includes(row)) return "partly";
  return "declaration";
}

/**
 * Whether an answer to the question can lower the SEAL. In the calculator nine
 * questions give every answer SEAL 4; they add points but never set a SEAL.
 */
export function csfLimitsSeal(questionId: string): boolean {
  return calculator.questions.find((question) => question.id === questionId)?.limitsSeal !== false;
}

export const CSF: Framework = {
  id: CSF_FRAMEWORK_ID,
  name: "EU Cloud Sovereignty Framework",
  version: "2026-06",
  description:
    "The European Commission's framework to assess how sovereign a cloud or digital service is: 48 questions in eight objectives, each answer worth points and a SEAL level from 0 to 4.",
  docsHref: "/docs/declarations",
  sources: [
    {
      title: "Cloud Sovereignty Framework, version 1.2.1",
      publisher: "European Commission",
      url: "https://commission.europa.eu/document/download/09579818-64a6-4dd5-9577-446ab6219113_en",
      published: "2025-10-27",
    },
    {
      title: "Cloud Sovereignty Framework, Implementation guidance",
      publisher: "European Commission",
      url: "https://commission.europa.eu/document/download/2ad80a48-166f-4c77-a513-80c53ca2a128_en",
      published: "2026-06-01",
    },
    {
      title: calculator.source.title,
      publisher: calculator.source.publisher,
      url: calculator.source.url,
      published: calculator.source.published,
    },
  ],
  idNote:
    "The Commission publishes no question ids. SOV-<objective>.<row> follows the row numbers of the June 2026 calculator, and the answer ids 1 to 5 follow the order of its answers.",
  levels: SEAL_LEVELS,
  objectives: calculator.objectives,
  questions: calculator.questions.map((question) => ({
    ...question,
    measurability: csfMeasurability(question.id),
    ...(CSF_MEASURES[question.id] ? { measures: CSF_MEASURES[question.id] } : {}),
  })),
};

/** SHA-256 of the calculator file the data was extracted from. */
export const CSF_CALCULATOR_SHA256 = calculator.source.sha256;
