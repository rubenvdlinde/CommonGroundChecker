/**
 * The sovereignty of a component in a few numbers, for lists and the matrix:
 * the overall SEAL, the SEAL of each objective with where its answers come
 * from, and how many answers were measured, declared or unknown. Read from the
 * sov-1 to sov-8 results of an analysis, so the backend list and the static
 * index can give it without the full results.
 */
import { CSF, csfLimitsSeal } from "../frameworks/csf";

/** ANSWER_NOT_APPLICABLE of ../declarations, kept here so lists do not load the declarations validator. */
const ANSWER_NOT_APPLICABLE = "not-applicable";

/** What a matrix cell is based on: any declared answer, else any measured answer, else nothing. */
export type CellMarker = "declared" | "measured" | "unknown";

export interface ObjectiveSummary {
  /** Null when no question that can lower the SEAL is answered (not assessed, `applicable` > 0) or every question was declared not applicable (`applicable` 0) */
  seal: number | null;
  marker: CellMarker;
  measured: number;
  declared: number;
  unknown: number;
  /** Answered questions among the applicable ones: the SEAL's coverage */
  answered: number;
  /** Questions not declared not applicable */
  applicable: number;
}

export interface SovereigntySummary {
  /** The lowest SEAL of the assessed objectives; null when an objective is missing or none is assessed */
  seal: number | null;
  /** By objective id, for example "SOV-6" */
  objectives: Record<string, ObjectiveSummary>;
  measured: number;
  declared: number;
  unknown: number;
  /** Answered questions among the applicable ones, over all objectives */
  answered: number;
  applicable: number;
}

/** How many questions count (not declared not applicable) and how many of those are answered. */
export interface Coverage {
  answered: number;
  applicable: number;
}

/** The coverage of a list of questions. */
export function coverageOf(questions: Array<{ answerId: string | null }>): Coverage {
  const applicable = questions.filter((question) => question.answerId !== ANSWER_NOT_APPLICABLE);
  return { answered: applicable.filter((question) => question.answerId !== null).length, applicable: applicable.length };
}

/** "not-applicable", "not-assessed" or "assessed". */
export function objectiveState(objective: Pick<ObjectiveSummary, "seal" | "applicable">): "assessed" | "not-assessed" | "not-applicable" {
  if (objective.seal !== null) return "assessed";
  return objective.applicable > 0 ? "not-assessed" : "not-applicable";
}

/** "SEAL-2, 20 of 48 answered", or "SEAL ?" with the coverage when nothing is assessed. */
export function sealCoverageText(seal: number | null, coverage: { answered: number; applicable: number } | null | undefined): string {
  const level = seal === null ? "SEAL ?" : `SEAL-${seal}`;
  return coverage && coverage.applicable > 0 ? `${level}, ${coverage.answered} of ${coverage.applicable} answered` : level;
}

export const OBJECTIVE_IDS = CSF.objectives.map((objective) => objective.id);

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isSeal(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 4;
}

/** The summary of an analysis's results; null when it has no sovereignty criteria. */
export function sovereigntySummaryOf(results: unknown): SovereigntySummary | null {
  if (!Array.isArray(results)) return null;
  const objectives: Record<string, ObjectiveSummary> = {};
  for (const item of results) {
    if (!isObject(item) || !isObject(item.sovereignty)) continue;
    const objective = item.sovereignty;
    if (typeof objective.objectiveId !== "string" || !(isSeal(objective.seal) || objective.seal === null)) continue;
    const questions = Array.isArray(objective.questions) ? objective.questions.filter(isObject) : [];
    const count = (...kinds: string[]) => questions.filter((question) => kinds.includes(String(question.provenance))).length;
    const measured = count("measured", "partial");
    const declared = count("declared");
    const withAnswers = questions.some((question) => "answerId" in question);
    // Without answer ids an objective stored without a SEAL was not applicable.
    const applicable =
      withAnswers || objective.seal !== null ? questions.filter((question) => question.answerId !== ANSWER_NOT_APPLICABLE) : [];
    const answered = applicable.filter((question) =>
      withAnswers ? typeof question.answerId === "string" : question.provenance !== "unknown"
    ).length;
    // Read from the questions, so results stored when an unanswered question was SEAL-0 get the current rule.
    const seal = withAnswers ? lowestAnswered(applicable) : isSeal(objective.seal) ? objective.seal : null;
    objectives[objective.objectiveId] = {
      seal,
      marker: declared > 0 ? "declared" : measured > 0 ? "measured" : "unknown",
      measured,
      declared,
      unknown: count("unknown"),
      answered,
      applicable: applicable.length,
    };
  }
  return summaryOf(objectives);
}

/** The lowest SEAL of the answered questions that can lower it; null when none carries one. */
function lowestAnswered(questions: Array<Record<string, unknown>>): number | null {
  const seals = questions.flatMap((question) =>
    typeof question.answerId === "string" && isSeal(question.seal) && csfLimitsSeal(String(question.id)) ? [question.seal] : []
  );
  return seals.length > 0 ? Math.min(...seals) : null;
}

function summaryOf(objectives: Record<string, ObjectiveSummary>): SovereigntySummary | null {
  const found = Object.values(objectives);
  if (found.length === 0) return null;
  const complete = OBJECTIVE_IDS.every((id) => objectives[id]);
  const assessed = found.flatMap((objective) => (objective.seal === null ? [] : [objective.seal]));
  const total = (key: "measured" | "declared" | "unknown" | "answered" | "applicable") =>
    found.reduce((sum, objective) => sum + objective[key], 0);
  return {
    seal: complete && assessed.length > 0 ? Math.min(...assessed) : null,
    objectives,
    measured: total("measured"),
    declared: total("declared"),
    unknown: total("unknown"),
    answered: total("answered"),
    applicable: total("applicable"),
  };
}

/** A stored summary read back from JSON; null for anything that is not one. */
export function parseSovereigntySummary(value: unknown): SovereigntySummary | null {
  if (!isObject(value) || !isObject(value.objectives)) return null;
  const objectives: Record<string, ObjectiveSummary> = {};
  for (const [id, raw] of Object.entries(value.objectives)) {
    if (!isObject(raw) || !(isSeal(raw.seal) || raw.seal === null)) continue;
    const marker = raw.marker === "declared" || raw.marker === "measured" ? raw.marker : "unknown";
    const number = (key: string, fallback = 0) => (typeof raw[key] === "number" ? (raw[key] as number) : fallback);
    const measured = number("measured");
    const declared = number("declared");
    const unknown = number("unknown");
    objectives[id] = {
      seal: isSeal(raw.seal) ? raw.seal : null,
      marker,
      measured,
      declared,
      unknown,
      answered: number("answered", measured + declared),
      applicable: number("applicable", measured + declared + unknown),
    };
  }
  const summary = summaryOf(objectives);
  return summary ? { ...summary, seal: isSeal(value.seal) ? value.seal : null } : {
    seal: null,
    objectives,
    measured: 0,
    declared: 0,
    unknown: 0,
    answered: 0,
    applicable: 0,
  };
}

/** The target profile: a minimum SEAL per objective, 0 when the objective has no target. */
export type TargetProfile = Record<string, number>;

/** Reads `?sov-1=2&sov-6=3` into a target profile; values outside 0 to 4 are ignored. */
export function parseTargetProfile(get: (key: string) => string | null | undefined): TargetProfile {
  return Object.fromEntries(
    OBJECTIVE_IDS.flatMap((id) => {
      const value = Number(get(id.toLowerCase()));
      return Number.isInteger(value) && value >= 1 && value <= 4 ? [[id, value]] : [];
    })
  );
}

/** The query string of a target profile, objectives without a target left out. */
export function targetProfileQuery(profile: TargetProfile, extra: Record<string, string> = {}): string {
  const params = new URLSearchParams();
  for (const id of OBJECTIVE_IDS) if ((profile[id] ?? 0) > 0) params.set(id.toLowerCase(), String(profile[id]));
  for (const [key, value] of Object.entries(extra)) params.set(key, value);
  return params.toString();
}

/** The objectives where a component falls short of the target; empty when it meets it. Without a summary every target is missed. */
export function shortfalls(summary: SovereigntySummary | null, profile: TargetProfile): string[] {
  return OBJECTIVE_IDS.filter((id) => {
    if ((profile[id] ?? 0) <= 0) return false;
    const objective = summary?.objectives[id];
    if (objective && objectiveState(objective) === "not-applicable") return false;
    return (objective?.seal ?? -1) < profile[id];
  });
}

/** Whether a component meets every target of the profile. */
export function meetsTarget(summary: SovereigntySummary | null, profile: TargetProfile): boolean {
  return shortfalls(summary, profile).length === 0;
}
