import { BENCHMARK_OPERATIONS, type BenchmarkOperation, type OperationStats } from "./types";

type MetricValues = Record<string, number>;

/** The tags of a submetric name such as `http_req_duration{phase:vus10,op:list}`. */
function submetric(name: string): { metric: string; tags: Record<string, string> } | null {
  const match = /^([a-z_]+)\{(.+)\}$/.exec(name);
  if (!match) return null;
  const tags: Record<string, string> = {};
  for (const pair of match[2].split(",")) {
    const [key, ...value] = pair.split(":");
    tags[key.trim()] = value.join(":").trim();
  }
  return { metric: match[1], tags };
}

export interface ParsedK6Summary {
  operations: OperationStats[];
  /** What the scenario's setup returned, or null when it did not finish */
  setupData: unknown;
  /** For a seed run: the share of create requests that failed */
  seedErrorRate: number | null;
}

/**
 * Reads the summary scripts/benchmark/k6/main.js writes: per number of
 * virtual users and operation the duration percentiles, the request count and
 * the failed share. Throughput is the count over the measured period.
 */
export function parseK6Summary(raw: unknown, vus: number[], durationSeconds = 0): ParsedK6Summary {
  const summary = (raw ?? {}) as { metrics?: Record<string, { values?: MetricValues }>; setup_data?: unknown };
  const metrics = summary.metrics ?? {};
  const values = (metric: string, tags: Record<string, string>): MetricValues | null => {
    for (const [name, entry] of Object.entries(metrics)) {
      const parsed = submetric(name);
      if (
        parsed?.metric === metric &&
        Object.keys(tags).length === Object.keys(parsed.tags).length &&
        Object.entries(tags).every(([key, value]) => parsed.tags[key] === value)
      ) {
        // handleSummary nests the figures under `values`; --summary-export puts them on the metric itself.
        return entry.values ?? (entry as unknown as MetricValues);
      }
    }
    return null;
  };

  const operations: OperationStats[] = [];
  for (const count of vus) {
    for (const operation of BENCHMARK_OPERATIONS as BenchmarkOperation[]) {
      const tags = { phase: `vus${count}`, op: operation };
      const duration = values("http_req_duration", tags);
      const requests = values("http_reqs", tags)?.count ?? 0;
      if (!duration || requests === 0) continue;
      operations.push({
        operation,
        vus: count,
        requests,
        throughput: durationSeconds > 0 ? Math.round((requests / durationSeconds) * 100) / 100 : 0,
        errorRate: values("http_req_failed", tags)?.rate ?? 0,
        p50Ms: round(duration["p(50)"] ?? duration.med ?? 0),
        p95Ms: round(duration["p(95)"] ?? 0),
        p99Ms: round(duration["p(99)"] ?? 0),
      });
    }
  }
  const seed = values("http_req_failed", { op: "create" });
  return {
    operations,
    setupData: summary.setup_data === undefined ? null : summary.setup_data,
    seedErrorRate: seed ? seed.rate ?? null : null,
  };
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

/** MB of the used part of a `docker stats` MemUsage such as "512.3MiB / 2GiB". */
export function parseMemoryMb(usage: string): number {
  const match = /([\d.]+)\s*([KMGT]i?B|B)/i.exec(usage.split("/")[0] ?? "");
  if (!match) return 0;
  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const factor: Record<string, number> = {
    b: 1 / 1024 / 1024,
    kib: 1 / 1024,
    kb: 1 / 1024,
    mib: 1,
    mb: 1,
    gib: 1024,
    gb: 1024,
    tib: 1024 * 1024,
    tb: 1024 * 1024,
  };
  return value * (factor[unit] ?? 0);
}
