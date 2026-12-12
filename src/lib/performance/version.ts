/**
 * Version of the benchmark runner (scripts/benchmark) and its load profile.
 * Raise it when the runner, the limits, the load or a threshold changes:
 * only runs with the same runner version count and compare.
 */
export const BENCHMARK_RUNNER_VERSION = "1.3.0";

/** A benchmark of an earlier commit still counts this many days: a weekly run plus a day. */
export const BENCHMARK_VALID_DAYS = 8;

/** The load every run uses unless the runner is told otherwise. */
export const DEFAULT_LOAD = { warmupSeconds: 30, durationSeconds: 60, vus: [1, 10, 50, 100] };

/**
 * The level of virtual users the published rating reads. The levels above it
 * are measured and shown for every component, but do not enter the rating.
 */
export const RATED_VUS = 10;

/** Objects created before the load, the same for every component of a scenario. */
export const DEFAULT_OBJECTS = 1000;

/** The k6 release the runner uses, as the grafana/k6 image tag. */
export const K6_VERSION = "1.4.2";
