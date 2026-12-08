/**
 * The sovereignty of a component in a few numbers, for lists and the matrix:
 * the overall SEAL, the SEAL of each objective with where its answers come
 * from, and how many answers were measured, declared or unknown. Read from the
 * sov-1 to sov-8 results of an analysis, so the backend list and the static
 * index can give it without the full results.
 */
import { CSF } from "../frameworks/csf";

/** What a matrix cell is based on: any declared answer, else any measured answer, else nothing. */
export type CellMarker = "declared" | "measured" | "unknown";

export interface ObjectiveSummary {
  /** Null when the objective does not apply: every question was declared not applicable */
  seal: number | null;
  marker: CellMarker;
  measured: number;
  declared: number;
  unknown: number;
}

export interface SovereigntySummary {
  /** The lowest objective SEAL; null when an objective is missing */
  seal: number | null;
  /** By objective id, for example "SOV-6" */
  objectives: Record<string, ObjectiveSummary>;
  measured: number;
  declared: number;
  unknown: number;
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
    objectives[objective.objectiveId] = {
      seal: isSeal(objective.seal) ? objective.seal : null,
      marker: declared > 0 ? "declared" : measured > 0 ? "measured" : "unknown",
      measured,
      declared,
      unknown: count("unknown"),
    };
  }
  const found = Object.values(objectives);
  if (found.length === 0) return null;
  const complete = OBJECTIVE_IDS.every((id) => objectives[id]);
  const applicable = found.flatMap((objective) => (objective.seal === null ? [] : [objective.seal]));
  return {
    seal: complete && applicable.length > 0 ? Math.min(...applicable) : null,
    objectives,
    measured: found.reduce((sum, objective) => sum + objective.measured, 0),
    declared: found.reduce((sum, objective) => sum + objective.declared, 0),
    unknown: found.reduce((sum, objective) => sum + objective.unknown, 0),
  };
}

/** A stored summary read back from JSON; null for anything that is not one. */
export function parseSovereigntySummary(value: unknown): SovereigntySummary | null {
  if (!isObject(value) || !isObject(value.objectives)) return null;
  const objectives: Record<string, ObjectiveSummary> = {};
  for (const [id, raw] of Object.entries(value.objectives)) {
    if (!isObject(raw) || !(isSeal(raw.seal) || raw.seal === null)) continue;
    const marker = raw.marker === "declared" || raw.marker === "measured" ? raw.marker : "unknown";
    const number = (key: string) => (typeof raw[key] === "number" ? (raw[key] as number) : 0);
    objectives[id] = { seal: isSeal(raw.seal) ? raw.seal : null, marker, measured: number("measured"), declared: number("declared"), unknown: number("unknown") };
  }
  const number = (key: string) => (typeof value[key] === "number" ? (value[key] as number) : 0);
  return {
    seal: isSeal(value.seal) ? value.seal : null,
    objectives,
    measured: number("measured"),
    declared: number("declared"),
    unknown: number("unknown"),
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
    if (objective && objective.seal === null) return false;
    return (objective?.seal ?? -1) < profile[id];
  });
}

/** Whether a component meets every target of the profile. */
export function meetsTarget(summary: SovereigntySummary | null, profile: TargetProfile): boolean {
  return shortfalls(summary, profile).length === 0;
}
