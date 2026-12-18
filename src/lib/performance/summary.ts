import { PERFORMANCE_CHECK_ID } from "./check";
import { RESPONSE_TIME_VUS } from "./grade";
import { comparisonKey } from "./rating";
import type { BenchmarkOperation, BenchmarkRun } from "./types";

/** What lists and compare show of a performance result. */
export interface PerformanceSummary {
  /** The grade in stars (0 to 5), or null when not measured or not graded */
  rating: number | null;
  /** Why it was not measured, or null when it was */
  notMeasured: string | null;
  scenarioId: string | null;
  /** p95 latency per operation at the level the grade reads (RESPONSE_TIME_VUS) */
  p95Ms: Partial<Record<BenchmarkOperation, number>>;
  measuredAt: string | null;
  /** Runs with the same key compare like for like */
  comparisonKey: string | null;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The summary of an analysis's performance result; null when it has none. */
export function performanceSummaryOf(results: unknown): PerformanceSummary | null {
  if (!Array.isArray(results)) return null;
  const result = results.find((item) => isObject(item) && item.id === PERFORMANCE_CHECK_ID) as
    | { rating?: unknown; message?: unknown; performance?: BenchmarkRun }
    | undefined;
  if (!result) return null;
  const run = result.performance;
  const rated = typeof result.rating === "number";
  const p95Ms: Partial<Record<BenchmarkOperation, number>> = {};
  if (rated && run) for (const stats of run.operations.filter((entry) => entry.vus === RESPONSE_TIME_VUS)) p95Ms[stats.operation] = Math.round(stats.p95Ms);
  return {
    rating: rated ? (result.rating as number) : null,
    notMeasured: rated ? null : String(result.message ?? "Not measured").replace(/^Not measured: /, ""),
    scenarioId: run?.scenario?.id ?? null,
    p95Ms,
    measuredAt: run?.measuredAt ?? null,
    comparisonKey: rated && run ? comparisonKey(run) : null,
  };
}

/** A stored summary read back from JSON; null for anything that is not one. */
export function parsePerformanceSummary(value: unknown): PerformanceSummary | null {
  if (!isObject(value)) return null;
  const text = (key: string) => (typeof value[key] === "string" ? (value[key] as string) : null);
  const p95Ms: Partial<Record<BenchmarkOperation, number>> = {};
  if (isObject(value.p95Ms)) {
    for (const [operation, ms] of Object.entries(value.p95Ms)) {
      if (typeof ms === "number") p95Ms[operation as BenchmarkOperation] = ms;
    }
  }
  return {
    rating: typeof value.rating === "number" ? value.rating : null,
    notMeasured: text("notMeasured"),
    scenarioId: text("scenarioId"),
    p95Ms,
    measuredAt: text("measuredAt"),
    comparisonKey: text("comparisonKey"),
  };
}

/** The list filter values: any, measured, or measured with a rating of 3.5 or more. */
export type PerformanceFilter = "measured" | "good";

export function parsePerformanceFilter(value: string | undefined | null): PerformanceFilter | null {
  return value === "measured" || value === "good" ? value : null;
}

/** The rating at which the list filter calls a component fast. */
export const GOOD_PERFORMANCE_RATING = 3.5;

export function matchesPerformanceFilter(summary: PerformanceSummary | null | undefined, filter: PerformanceFilter | null): boolean {
  if (!filter) return true;
  const rating = summary?.rating ?? null;
  if (rating === null) return false;
  return filter === "measured" || rating >= GOOD_PERFORMANCE_RATING;
}
