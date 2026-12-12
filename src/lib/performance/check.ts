import type { CheckResult } from "../types";
import { ratingToStars } from "../stars";
import { PASS_RATING, WARN_RATING, overallErrorRate, peakOperations, ratePerformance } from "./rating";
import type { BenchmarkRun, PerformanceFile } from "./types";
import { ratedOperations } from "./matrix";
import { describeNextcloudConfig } from "./nextcloudConfig";
import { BENCHMARK_RUNNER_VERSION, BENCHMARK_VALID_DAYS, RATED_VUS } from "./version";

export const PERFORMANCE_CHECK_ID = "performance";

const DAY_MS = 24 * 60 * 60 * 1000;

const BASE = {
  id: PERFORMANCE_CHECK_ID,
  title: "Performance benchmark",
  description:
    `Response time and errors of the component's API under a reproducible load: the component started from its own deployment, a fixed dataset, fixed resource limits, 1, 10, 50 and 100 virtual users, and a capacity figure. Rated on the p95 latency per operation at ${RATED_VUS} virtual users and the share of failed requests up to that level; the heavier levels and the capacity are shown, not rated.`,
  referenceUrl: "/docs/performance",
} as const;

export interface PerformanceCheckOptions {
  /** The commit the scan reads */
  commit: string | null;
  now: Date;
  runnerVersion?: string;
}

function notMeasured(message: string, run?: BenchmarkRun): CheckResult {
  return { ...BASE, status: "info", message: `Not measured: ${message}`, evidence: [], ...(run ? { performance: run } : {}) };
}

/**
 * performance.json as stored, or null when it is absent, empty, not JSON or
 * holds no list of runs: a run that crashed while writing it leaves such a
 * file, and it then counts as no benchmark at all.
 */
export function parsePerformanceFile(text: string | null | undefined): PerformanceFile | null {
  if (!text || !text.trim()) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const runs = (parsed as { runs?: unknown }).runs;
  if (!Array.isArray(runs) || !runs.every((run) => run !== null && typeof run === "object" && !Array.isArray(run))) return null;
  return parsed as PerformanceFile;
}

/** The newest run of the current runner version with Nextcloud's default settings, or null; a run with a feature flag set never counts. */
export function currentRun(file: PerformanceFile | null | undefined, runnerVersion = BENCHMARK_RUNNER_VERSION): BenchmarkRun | null {
  return file?.runs.find((run) => run.runnerVersion === runnerVersion && !(run.nextcloudConfig && run.nextcloudConfig.length > 0)) ?? null;
}

function shortCommit(commit: string): string {
  return commit.slice(0, 7);
}

/**
 * The performance criterion from the stored benchmarks. A run counts when the
 * current runner measured it, of the scanned commit or, for another commit, at
 * most BENCHMARK_VALID_DAYS ago. Anything else is not measured: shown with the
 * reason and left out of every rating, never counted as 0.
 */
export function checkPerformance(file: PerformanceFile | null | undefined, options: PerformanceCheckOptions): CheckResult {
  const runnerVersion = options.runnerVersion ?? BENCHMARK_RUNNER_VERSION;
  if (!file || file.runs.length === 0) return notMeasured("no benchmark has run for this repository yet.");
  const run = currentRun(file, runnerVersion);
  if (!run) {
    return notMeasured(
      `the last benchmark ran with runner ${file.runs[0].runnerVersion}; only runs of runner ${runnerVersion} count.`
    );
  }
  if (run.notMeasured) return notMeasured(run.notMeasured, run);

  const sameCommit = options.commit !== null && run.commit === options.commit;
  const ageDays = (options.now.getTime() - Date.parse(run.measuredAt)) / DAY_MS;
  if (!sameCommit && !(ageDays <= BENCHMARK_VALID_DAYS)) {
    return notMeasured(
      `the last benchmark measured commit ${shortCommit(run.commit)} on ${run.measuredAt.slice(0, 10)}, more than ${BENCHMARK_VALID_DAYS} days ago and not the scanned commit.`,
      run
    );
  }

  // The rating reads the levels up to RATED_VUS; the heavier levels are shown, not rated.
  const operations = ratedOperations(run.operations);
  const rated = ratePerformance({ operations });
  if (!rated) return notMeasured("the benchmark measured no operation.", run);

  const peak = peakOperations(operations);
  const status = rated.rating >= PASS_RATING ? "pass" : rated.rating >= WARN_RATING ? "warn" : "fail";
  const scenario = run.scenario ? `${run.scenario.title}${run.scenario.generic ? " (generic)" : ""}` : "unknown scenario";
  const commitNote = sameCommit ? "" : ` Measured on commit ${shortCommit(run.commit)}, not the scanned commit.`;
  return {
    ...BASE,
    status,
    rating: rated.rating,
    starRating: ratingToStars(rated.rating),
    aspectRatings: { "response-time": rated.responseTime, "error-rate": rated.errorRate },
    message:
      `${scenario}, ${run.dataset?.objects ?? 0} objects, ${peak[0]?.vus ?? 0} virtual users: ` +
      peak.map((stats) => `${stats.operation} p95 ${Math.round(stats.p95Ms)} ms`).join(", ") +
      `; ${(overallErrorRate(operations) * 100).toFixed(2)}% of the requests up to ${RATED_VUS} virtual users failed.${commitNote}`,
    evidence: peak.map(
      (stats) =>
        `${stats.operation}: p50 ${Math.round(stats.p50Ms)} ms, p95 ${Math.round(stats.p95Ms)} ms, p99 ${Math.round(stats.p99Ms)} ms, ${stats.throughput.toFixed(1)} req/s, ${(stats.errorRate * 100).toFixed(2)}% failed`
    ),
    performance: run,
  };
}

/** Keeps the newest run per runner version, commit and Nextcloud settings, newest first, at most `keep` runs. */
export function addRun(file: PerformanceFile | null | undefined, run: BenchmarkRun, keep = 10): PerformanceFile {
  // A run with Nextcloud settings and a default run of the same commit are kept side by side.
  const settings = (entry: BenchmarkRun) => describeNextcloudConfig(entry.nextcloudConfig);
  const others = (file?.runs ?? []).filter(
    (existing) => !(existing.runnerVersion === run.runnerVersion && existing.commit === run.commit && settings(existing) === settings(run))
  );
  const runs = [run, ...others].sort((a, b) => b.measuredAt.localeCompare(a.measuredAt)).slice(0, keep);
  return { schemaVersion: 1, runs };
}
