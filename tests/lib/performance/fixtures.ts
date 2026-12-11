import type { BenchmarkRun, OperationStats } from "@/lib/performance/types";
import { BENCHMARK_RUNNER_VERSION } from "@/lib/performance/version";

export function stats(operation: OperationStats["operation"], vus: number, p95Ms: number, errorRate = 0, requests = 1000): OperationStats {
  return { operation, vus, requests, throughput: requests / 60, errorRate, p50Ms: p95Ms / 2, p95Ms, p99Ms: p95Ms * 1.5 };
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
      stats("read", 1, 20),
      stats("list", 10, 100),
      stats("search", 10, 200),
      stats("read", 10, 500),
      stats("create", 10, 1000),
    ],
    ...overrides,
  };
}
