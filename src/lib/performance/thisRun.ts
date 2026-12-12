/**
 * Which stored result belongs to a workflow run. A benchmark job keeps the
 * results branch checked out, so a job that stops before measuring (another
 * CPU, a failure) still holds the performance.json an earlier run left. A
 * summary shows a result only when the run that measured it is this run; an
 * earlier result is shown apart, never as this run's row or grade.
 */
import type { BenchmarkRun, PerformanceFile } from "./types";

export interface EarlierResult {
  runId: string | null;
  measuredAt: string;
  commit: string;
  ref: string | null;
}

export type ThisRunResult =
  | { measured: true; run: BenchmarkRun }
  | { measured: false; reason: string; earlier: EarlierResult | null };

/**
 * The stored run this workflow run measured; otherwise why not
 * (the runner had another CPU, or the job failed or timed out) and the newest
 * earlier result, if any.
 */
export function thisRunResult(
  file: PerformanceFile | null,
  runId: string,
  runner: { cpuModel?: string | null } | null,
  expectedCpuModel: string | null
): ThisRunResult {
  // Any run of this workflow run counts, not only the newest: a parallel run may have stored a newer one beside it.
  const ours = file?.runs.find((run) => run.runId === runId) ?? null;
  if (ours) return { measured: true, run: ours };
  const newest = file?.runs[0] ?? null;
  const cpu = runner?.cpuModel ?? null;
  const reason =
    expectedCpuModel && cpu && cpu !== expectedCpuModel
      ? `CPU guard: the job got a ${cpu} runner, not ${expectedCpuModel}`
      : "the job failed or timed out before it measured";
  const earlier = newest ? { runId: newest.runId ?? null, measuredAt: newest.measuredAt, commit: newest.commit, ref: newest.ref } : null;
  return { measured: false, reason, earlier };
}

/** An earlier result in words, such as "run 4896..., 2026-12-12, main 2fa5dca7fd8c". */
export function describeEarlier(earlier: EarlierResult | null): string {
  if (!earlier) return "none";
  return `run ${earlier.runId ?? "unknown"}, ${earlier.measuredAt.slice(0, 10)}, ${earlier.ref ?? "scanned commit"} ${earlier.commit.slice(0, 12)}`;
}
