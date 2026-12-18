import { describeNextcloudConfig } from "./nextcloudConfig";
import type { BenchmarkOperation, BenchmarkRun, OperationStats } from "./types";

/*
 * The functions up to ratePerformance are the rating the published criterion
 * used before the grade (grade.ts); they stay for reading older results and
 * are no longer used for what the site publishes. comparisonKey and likeForLike
 * below are still current.
 */

/**
 * p95 latency at the highest load (ms) and the rating it gets, fastest first.
 * Anchored on the response-time limits of Nielsen (0.1 s feels instant, 1 s
 * keeps the flow of thought) and the 200 ms many API guidelines aim for:
 * 100 ms or less 5.5, 200 ms 4.5, 500 ms 3, 1 s 1.5, 2 s or more 0.5.
 * Between anchors the rating runs linearly with the logarithm of the latency.
 */
export const LATENCY_ANCHORS: Array<[ms: number, rating: number]> = [
  [100, 5.5],
  [200, 4.5],
  [500, 3],
  [1000, 1.5],
  [2000, 0.5],
];

/**
 * Share of failed requests and the rating it gets: none 5.5, 0.1% 4.5, 1% 3,
 * 5% 1.5, 10% or more 0.5, linear between anchors.
 */
export const ERROR_RATE_ANCHORS: Array<[rate: number, rating: number]> = [
  [0, 5.5],
  [0.001, 4.5],
  [0.01, 3],
  [0.05, 1.5],
  [0.1, 0.5],
];

/** Weights of the two rated aspects in the Performance category. */
export const RESPONSE_TIME_WEIGHT = 3;
export const ERROR_RATE_WEIGHT = 1;

/** A criterion rating at or above this passes; at or above WARN_RATING it warns. */
export const PASS_RATING = 3.5;
export const WARN_RATING = 1.5;

function interpolate(value: number, anchors: Array<[number, number]>, scale: (v: number) => number): number {
  const [first, ...rest] = anchors;
  if (value <= first[0]) return first[1];
  let previous = first;
  for (const anchor of rest) {
    if (value <= anchor[0]) {
      const share = (scale(value) - scale(previous[0])) / (scale(anchor[0]) - scale(previous[0]));
      return previous[1] + share * (anchor[1] - previous[1]);
    }
    previous = anchor;
  }
  return previous[1];
}

function round(value: number): number {
  return Math.round((value + Number.EPSILON) * 10) / 10;
}

/** The rating of a p95 latency in milliseconds. */
export function latencyRating(p95Ms: number): number {
  return round(interpolate(Math.max(0, p95Ms), LATENCY_ANCHORS, Math.log10));
}

/** The rating of a share of failed requests. */
export function errorRateRating(rate: number): number {
  return round(interpolate(Math.max(0, rate), ERROR_RATE_ANCHORS, (v) => v));
}

/** The operations measured at the highest number of virtual users, which the rating reads. */
export function peakOperations(operations: OperationStats[]): OperationStats[] {
  const peak = Math.max(0, ...operations.map((stats) => stats.vus));
  return operations.filter((stats) => stats.vus === peak);
}

/** The share of failed requests over every measured period. */
export function overallErrorRate(operations: OperationStats[]): number {
  const requests = operations.reduce((sum, stats) => sum + stats.requests, 0);
  if (requests === 0) return 0;
  return operations.reduce((sum, stats) => sum + stats.errorRate * stats.requests, 0) / requests;
}

export interface PerformanceRating {
  /** Mean of the latency ratings of the operations at peak load */
  responseTime: number;
  errorRate: number;
  /** The two together, response time weighing 3 and errors 1 */
  rating: number;
  /** Latency rating per operation at peak load */
  byOperation: Partial<Record<BenchmarkOperation, number>>;
}

/** Rates a measured run; null when it measured no operation. */
export function ratePerformance(run: Pick<BenchmarkRun, "operations">): PerformanceRating | null {
  const peak = peakOperations(run.operations);
  if (peak.length === 0) return null;
  const byOperation: Partial<Record<BenchmarkOperation, number>> = {};
  for (const stats of peak) byOperation[stats.operation] = latencyRating(stats.p95Ms);
  const values = Object.values(byOperation) as number[];
  const responseTime = round(values.reduce((sum, value) => sum + value, 0) / values.length);
  const errorRate = errorRateRating(overallErrorRate(run.operations));
  const rating = round(
    (responseTime * RESPONSE_TIME_WEIGHT + errorRate * ERROR_RATE_WEIGHT) / (RESPONSE_TIME_WEIGHT + ERROR_RATE_WEIGHT)
  );
  return { responseTime, errorRate, rating, byOperation };
}

/** What two runs must share to be compared: scenario and version, dataset, limits, load and runner. */
export function comparisonKey(run: BenchmarkRun): string | null {
  if (run.notMeasured || !run.scenario || !run.dataset) return null;
  return [
    run.runnerVersion,
    `${run.scenario.id}@${run.scenario.version}`,
    run.dataset.objects,
    `${run.limits.cpus}cpu/${run.limits.memoryMb}mb`,
    `${run.load.warmupSeconds}+${run.load.durationSeconds}s@${run.load.vus.join(",")}`,
    // A run with Nextcloud settings (a feature flag) compares only with runs of the same settings.
    ...(run.nextcloudConfig && run.nextcloudConfig.length > 0 ? [`config:${describeNextcloudConfig(run.nextcloudConfig)}`] : []),
    // A run with a deployment variant (the lean entry) compares only with runs of the same variant.
    ...(run.deploymentVariant ? [`variant:${run.deploymentVariant.name}`] : []),
  ].join("|");
}

/** True when two runs measured the same thing under the same conditions. */
export function likeForLike(a: BenchmarkRun, b: BenchmarkRun): boolean {
  const key = comparisonKey(a);
  return key !== null && key === comparisonKey(b);
}
