import type { CheckResult } from "../types";
import { ratingToStars } from "../stars";
import { LOAD_GRADE_VUS, RESPONSE_TIME_VUS, gradePerformance, type ApdexResult, type PerformanceGrade } from "./grade";
import { PASS_RATING, WARN_RATING } from "./rating";
import type { BenchmarkRun, PerformanceFile } from "./types";
import { describeSetup, isDefaultSetup } from "./setup";
import { BENCHMARK_RUNNER_VERSION, BENCHMARK_VALID_DAYS } from "./version";

export const PERFORMANCE_CHECK_ID = "performance";

const DAY_MS = 24 * 60 * 60 * 1000;

const BASE = {
  id: PERFORMANCE_CHECK_ID,
  title: "Performance benchmark",
  description:
    `Response time and load of the component's API under a reproducible load: the component started from its own deployment, a fixed dataset, fixed resource limits, 1, 10, 50 and 100 virtual users, and a capacity figure. Graded in stars on the p95 of each operation at ${RESPONSE_TIME_VUS} virtual user and the Apdex of every request at ${LOAD_GRADE_VUS} virtual users, from the default setup only; the heavier levels and the capacity are shown, not graded.`,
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

/** The newest run of the current runner version on the default setup, or null; a run with Nextcloud settings or a deployment variant (the lean entry) never counts. */
export function currentRun(file: PerformanceFile | null | undefined, runnerVersion = BENCHMARK_RUNNER_VERSION): BenchmarkRun | null {
  return file?.runs.find((run) => run.runnerVersion === runnerVersion && isDefaultSetup(run)) ?? null;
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

  const grade = gradePerformance(run);
  if (!grade || grade.overall === null) {
    return {
      ...BASE,
      status: "info",
      message: `Not graded: ${gradeGap(grade)}`,
      evidence: [],
      performance: run,
    };
  }

  const overall = grade.overall;
  const status = overall >= PASS_RATING ? "pass" : overall >= WARN_RATING ? "warn" : "fail";
  const commitNote = sameCommit ? "" : ` Measured on commit ${shortCommit(run.commit)}, not the scanned commit.`;
  return {
    ...BASE,
    status,
    rating: overall,
    starRating: ratingToStars(overall),
    aspectRatings: {
      grade: overall,
      "response-time": grade.responseTime ?? overall,
      load: grade.load ?? overall,
    },
    message: `${gradeSentence(run, grade)}${commitNote}`,
    evidence: gradeEvidence(run, grade),
    performance: run,
  };
}

/** Why a measured run has no grade: it lacks the operations at 1 user, or predates the Apdex levels. */
function gradeGap(grade: PerformanceGrade | null): string {
  if (!grade || grade.responseTime === null) {
    return `the benchmark has no operation measured at ${RESPONSE_TIME_VUS} virtual user, so its figures are shown without a grade.`;
  }
  return `this benchmark ran before the grade existed (no Apdex at ${LOAD_GRADE_VUS} virtual users), so its figures are shown without a grade until the next benchmark.`;
}

function apdexText(result: ApdexResult | null): string {
  return result ? `${result.index.toFixed(2)}${result.smallSample ? "*" : ""} ${result.rating}` : "no requests";
}

/** The scenario as the reader sees it: a generic read says it reads lists only. */
export function scenarioText(run: BenchmarkRun): string {
  if (!run.scenario) return "unknown scenario";
  const measured = [...new Set(run.operations.map((stats) => stats.operation))].join(", ");
  const generic = run.scenario.generic ? `, generic: no standard API, only the operations it can read (${measured})` : "";
  return `${run.scenario.title}${generic}`;
}

/** The one-line result of a graded run. */
function gradeSentence(run: BenchmarkRun, grade: PerformanceGrade): string {
  const operations = Object.entries(grade.responseTimeByOperation)
    .map(([operation, entry]) => `${operation} p95 ${Math.round(entry!.p95Ms)} ms`)
    .join(", ");
  const capacity = run.capacity
    ? `; capacity ${run.capacity.reqPerSecond === null ? "none reached" : `${run.capacity.reqPerSecond} req/s`}, shown, not graded`
    : "";
  return (
    `Grade ${grade.overall} of 5. Scenario: ${scenarioText(run)}, ${run.dataset?.objects ?? 0} objects. ` +
    `Response time ${grade.responseTime} at ${RESPONSE_TIME_VUS} virtual user (${operations}); ` +
    `load ${grade.load}, Apdex ${apdexText(grade.loadApdex)} at ${LOAD_GRADE_VUS} virtual users${capacity}.`
  );
}

/** The graded and ungraded figures, one line each. */
function gradeEvidence(run: BenchmarkRun, grade: PerformanceGrade): string[] {
  const lines = Object.entries(grade.responseTimeByOperation).map(
    ([operation, entry]) => `${operation} at ${RESPONSE_TIME_VUS} virtual user: p95 ${Math.round(entry!.p95Ms)} ms, ${entry!.stars} stars`
  );
  lines.push(`Load at ${LOAD_GRADE_VUS} virtual users: Apdex ${apdexText(grade.loadApdex)}, ${grade.load} stars`);
  for (const entry of grade.stressApdex) lines.push(`Stress at ${entry.vus} virtual users, not graded: Apdex ${apdexText(entry.apdex)}`);
  if (run.capacity) {
    lines.push(
      `Capacity, not graded: ${run.capacity.reqPerSecond === null ? "no step passed" : `${run.capacity.reqPerSecond} req/s`}${run.capacity.brokeAt === null ? "" : `, broke at ${run.capacity.brokeAt} req/s`}`
    );
  }
  return lines;
}

/** Keeps the newest run per runner version, commit and setup, newest first, at most `keep` runs. */
export function addRun(file: PerformanceFile | null | undefined, run: BenchmarkRun, keep = 10): PerformanceFile {
  // A run with Nextcloud settings or a deployment variant and a default run of the same commit are kept side by side.
  const settings = (entry: BenchmarkRun) => describeSetup(entry);
  const others = (file?.runs ?? []).filter(
    (existing) => !(existing.runnerVersion === run.runnerVersion && existing.commit === run.commit && settings(existing) === settings(run))
  );
  const runs = [run, ...others].sort((a, b) => b.measuredAt.localeCompare(a.measuredAt)).slice(0, keep);
  return { schemaVersion: 1, runs };
}

/**
 * Two versions of one performance.json together, for runs that stored their
 * results at the same time: every run of either, once (a run is the same run
 * when its runId, commit and measuredAt match), newest first, at most `keep`.
 * Unlike addRun nothing is replaced, so a default run and a lean run of the
 * same commit stored by two parallel workflow runs both stay.
 */
export function mergePerformanceFiles(a: PerformanceFile | null | undefined, b: PerformanceFile | null | undefined, keep = 10): PerformanceFile {
  const seen = new Set<string>();
  const runs: BenchmarkRun[] = [];
  for (const run of [...(a?.runs ?? []), ...(b?.runs ?? [])]) {
    const key = `${run.runId ?? ""}|${run.commit}|${run.measuredAt}`;
    if (seen.has(key)) continue;
    seen.add(key);
    runs.push(run);
  }
  return { schemaVersion: 1, runs: runs.sort((x, y) => y.measuredAt.localeCompare(x.measuredAt)).slice(0, keep) };
}
