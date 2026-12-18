import type { BenchmarkRun, LevelStats, OperationStats } from "@/lib/performance/types";
import { BENCHMARK_RUNNER_VERSION } from "@/lib/performance/version";

export function stats(operation: OperationStats["operation"], vus: number, p95Ms: number, errorRate = 0, requests = 1000): OperationStats {
  return { operation, vus, requests, throughput: requests / 60, errorRate, p50Ms: p95Ms / 2, p95Ms, p99Ms: p95Ms * 1.5 };
}

/** One level of virtual users, every operation together, with the Apdex counts the grade reads. */
export function level(vus: number, apdexCounts = { satisfied: 800, tolerating: 150, frustrated: 50 }): LevelStats {
  const requests = apdexCounts.satisfied + apdexCounts.tolerating + apdexCounts.frustrated;
  return {
    vus,
    phase: `vus${vus}`,
    requests,
    throughput: requests / 60,
    errorRate: 0,
    p50Ms: 50,
    p95Ms: 300,
    p99Ms: 500,
    worstOperationP95Ms: 400,
    serverErrors: 0,
    clientErrors: 0,
    noResponse: 0,
    apdexCounts,
    stability: { firstHalf: 10, secondHalf: 10, change: 0, unstable: false },
  };
}

export function run(overrides: Partial<BenchmarkRun> = {}): BenchmarkRun {
  return {
    schemaVersion: 1,
    runnerVersion: BENCHMARK_RUNNER_VERSION,
    repoUrl: "https://github.com/example/api",
    ref: "main",
    commit: "a".repeat(40),
    measuredAt: "2026-12-09T08:00:00.000Z",
    notMeasured: null,
    scenario: { id: "zgw-zaken", version: "1", title: "ZGW Zaken API", generic: false },
    deployment: { path: "repository-compose", detail: "docker-compose.yml", images: [] },
    dataset: { objects: 1000, seed: "cgc-benchmark-1" },
    limits: { cpus: 2, memoryMb: 2048 },
    load: { warmupSeconds: 30, durationSeconds: 60, vus: [1, 10] },
    machine: null,
    startupSeconds: 40,
    memory: { atRestMb: 500, underLoadMb: 900 },
    operations: [
      stats("list", 1, 40),
      stats("search", 1, 80),
      stats("read", 1, 20),
      stats("create", 1, 90),
      stats("list", 10, 100),
      stats("search", 10, 200),
      stats("read", 10, 500),
      stats("create", 10, 1000),
    ],
    levels: [level(1), level(10), level(50, { satisfied: 100, tolerating: 300, frustrated: 600 }), level(100, { satisfied: 50, tolerating: 150, frustrated: 800 })],
    ...overrides,
  };
}
