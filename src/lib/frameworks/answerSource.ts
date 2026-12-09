/**
 * Where an answer comes from, in the same words for every framework: measured
 * from the repository, a signal from it, declared by the supplier, unknown or
 * declared not applicable. Used for the question lists on About and for the
 * provenance of each answer on a component page.
 */
import type { AnswerProvenance } from "../types";
import type { Framework, FrameworkObjective, Measurability } from "./types";

export type QuestionType = "measured" | "signal" | "declared";
export type AnswerSource = QuestionType | "unknown" | "not-applicable";

const NOT_APPLICABLE = "not-applicable";

/** What a scan can do with a question, as the type the reader sees. */
export const QUESTION_TYPES: Record<Measurability, QuestionType> = {
  measurable: "measured",
  partly: "signal",
  declaration: "declared",
};

export const SOURCE_LABELS: Record<AnswerSource, string> = {
  measured: "measured",
  signal: "signal",
  declared: "declared",
  unknown: "unknown",
  "not-applicable": "not applicable",
};

/** The label of a question type in a list of questions: a declared question is declared only. */
export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  measured: "measured",
  signal: "signal",
  declared: "declared only",
};

export type TypeCounts = Record<QuestionType, number>;

/** How many of the questions are measured, give a signal or are declared only. */
export function questionTypeCounts(questions: Framework["questions"]): TypeCounts {
  const counts: TypeCounts = { measured: 0, signal: 0, declared: 0 };
  for (const question of questions) counts[QUESTION_TYPES[question.measurability]] += 1;
  return counts;
}

export interface ListedQuestion {
  id: string;
  title: string;
  type: QuestionType;
  /** What the checker looks at; set for measured and signal questions */
  measures?: string;
}

export interface ObjectiveQuestions {
  objective: FrameworkObjective;
  counts: TypeCounts;
  questions: ListedQuestion[];
}

/** Every question of a framework with its type and what is measured, grouped by objective. */
export function questionList(framework: Framework): ObjectiveQuestions[] {
  return framework.objectives.map((objective) => {
    const questions = framework.questions.filter((question) => question.objectiveId === objective.id);
    return {
      objective,
      counts: questionTypeCounts(questions),
      questions: questions.map((question) => ({
        id: question.id,
        title: question.title,
        type: QUESTION_TYPES[question.measurability],
        ...(question.measures ? { measures: question.measures } : {}),
      })),
    };
  });
}

/** The parts of a scanned answer that say where it comes from. */
export interface ScannedAnswer {
  answerId: string | null;
  provenance: AnswerProvenance;
  measured: { answerId: string; confidence: "measured" | "partial"; evidence: string[] } | null;
  declared: { answerId: string; evidence: string[]; expired: boolean } | null;
}

/** Where the answer that counts comes from. */
export function answerSourceOf(answer: Pick<ScannedAnswer, "answerId" | "provenance">): AnswerSource {
  if (answer.answerId === NOT_APPLICABLE) return "not-applicable";
  if (answer.provenance === "partial") return "signal";
  return answer.provenance;
}

export type SourceCounts = Record<AnswerSource, number>;

export function answerSourceCounts(answers: Pick<ScannedAnswer, "answerId" | "provenance">[]): SourceCounts {
  const counts: SourceCounts = { measured: 0, signal: 0, declared: 0, unknown: 0, "not-applicable": 0 };
  for (const answer of answers) counts[answerSourceOf(answer)] += 1;
  return counts;
}

/** One line of provenance: "measured: <answer>", "signal: <answer>" or "declared: <answer> (evidence to follow)". */
export interface ProvenanceLine {
  source: QuestionType;
  text: string;
  evidence: string[];
}

/**
 * The provenance of a scanned answer, one line per source it has: what was
 * measured or signalled, and what was declared. `label` turns an answer id
 * into its text. An unknown answer without either gives no lines.
 */
export function provenanceLines(answer: ScannedAnswer, label: (answerId: string) => string): ProvenanceLine[] {
  const lines: ProvenanceLine[] = [];
  const { measured, declared } = answer;
  if (measured) {
    lines.push({
      source: measured.confidence === "measured" ? "measured" : "signal",
      text: label(measured.answerId),
      evidence: measured.evidence,
    });
  }
  if (declared) {
    const counts = answer.provenance === "declared";
    const state = declared.expired
      ? "expired, does not count"
      : declared.evidence.length === 0
        ? "evidence to follow"
        : `${declared.evidence.length} evidence ${declared.evidence.length === 1 ? "link" : "links"}`;
    lines.push({
      source: "declared",
      text: `${label(declared.answerId)} (${state})`,
      evidence: counts ? declared.evidence : [],
    });
  }
  return lines;
}
