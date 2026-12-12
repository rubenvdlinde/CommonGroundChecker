import { LEAN_REASON_SLOTS, type EntryCounts } from "./leanEntry";
import { stabilityOf } from "./matrix";
import { BENCHMARK_OPERATIONS, type BenchmarkOperation, type OperationStats, type PhaseStats } from "./types";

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
type Lookup = (metric: string, tags: Record<string, string>) => MetricValues | null;

/** Finds a submetric of a k6 summary by its exact tags, in any order. */
function lookup(raw: unknown): Lookup {
  const summary = (raw ?? {}) as { metrics?: Record<string, { values?: MetricValues }> };
  const metrics = summary.metrics ?? {};
  return (metric, tags) => {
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
}

/** Each operation's figures in one phase (vus10, rate40, ...), with vus as given. */
function phaseOperations(values: Lookup, phase: string, vus: number, durationSeconds: number): OperationStats[] {
  const operations: OperationStats[] = [];
  for (const operation of BENCHMARK_OPERATIONS as BenchmarkOperation[]) {
    const tags = { phase, op: operation };
    const duration = values("http_req_duration", tags);
    const requests = values("http_reqs", tags)?.count ?? 0;
    if (!duration || requests === 0) continue;
    operations.push({
      operation,
      vus,
      requests,
      throughput: durationSeconds > 0 ? Math.round((requests / durationSeconds) * 100) / 100 : 0,
      errorRate: values("http_req_failed", tags)?.rate ?? 0,
      p50Ms: round(duration["p(50)"] ?? duration.med ?? 0),
      p95Ms: round(duration["p(95)"] ?? 0),
      p99Ms: round(duration["p(99)"] ?? 0),
    });
  }
  return operations;
}

/** The operations of one capacity step, such as phase rate40. */
export function parseStepOperations(raw: unknown, phase: string, durationSeconds: number): OperationStats[] {
  return phaseOperations(lookup(raw), phase, 0, durationSeconds);
}

/**
 * Every request of one phase together: rate, percentiles, errors split into
 * 5xx, 4xx and no response, req/s per half, and the worst operation's p95.
 * Null when the phase has no request.
 */
export function parsePhase(raw: unknown, phase: string, durationSeconds: number): PhaseStats | null {
  const values = lookup(raw);
  const requests = values("http_reqs", { phase })?.count ?? 0;
  const duration = values("http_req_duration", { phase });
  if (!duration || requests === 0) return null;
  const count = (tags: Record<string, string>, metric = "cgc_failures") => values(metric, { phase, ...tags })?.count ?? 0;
  const operations = phaseOperations(values, phase, 0, durationSeconds);
  return {
    phase,
    requests,
    throughput: durationSeconds > 0 ? Math.round((requests / durationSeconds) * 100) / 100 : 0,
    errorRate: values("http_req_failed", { phase })?.rate ?? 0,
    p50Ms: round(duration["p(50)"] ?? duration.med ?? 0),
    p95Ms: round(duration["p(95)"] ?? 0),
    p99Ms: round(duration["p(99)"] ?? 0),
    worstOperationP95Ms: Math.max(0, ...operations.map((stats) => stats.p95Ms)),
    serverErrors: count({ class: "5xx" }),
    clientErrors: count({ class: "4xx" }),
    noResponse: count({ class: "none" }),
    apdexCounts: {
      satisfied: count({ zone: "s" }, "cgc_apdex"),
      tolerating: count({ zone: "t" }, "cgc_apdex"),
      frustrated: count({ zone: "f" }, "cgc_apdex"),
    },
    stability: stabilityOf(count({ half: "1" }, "http_reqs"), count({ half: "2" }, "http_reqs"), durationSeconds),
  };
}

/** Answers per operation by their X-OpenRegister-Entry header, from a run with the lean entry. */
export function parseEntryCounts(raw: unknown): EntryCounts {
  const values = lookup(raw);
  const counts: EntryCounts = {};
  for (const operation of BENCHMARK_OPERATIONS) {
    const count = (entry: string) => values("cgc_entry", { op: operation, entry })?.count ?? 0;
    const found = { leanMinimal: count("lean-minimal"), lean: count("lean"), full: count("full"), none: count("none") };
    if (found.leanMinimal + found.lean + found.full + found.none > 0) counts[operation] = found;
  }
  return counts;
}

/** Answers per operation and X-OpenRegister-Lean-Reason slot (0 to slots - 1, and none), from a run with the lean entry. */
export function parseReasonSlotCounts(raw: unknown, slots = LEAN_REASON_SLOTS): Partial<Record<BenchmarkOperation, Record<string, number>>> {
  const values = lookup(raw);
  const out: Partial<Record<BenchmarkOperation, Record<string, number>>> = {};
  for (const operation of BENCHMARK_OPERATIONS) {
    const counts: Record<string, number> = {};
    for (const slot of [...Array.from({ length: slots }, (_, index) => String(index)), "none"]) {
      const count = values("cgc_lean_reason", { op: operation, slot })?.count ?? 0;
      if (count > 0) counts[slot] = count;
    }
    if (Object.keys(counts).length > 0) out[operation] = counts;
  }
  return out;
}

/** Iterations k6 dropped in a scenario because every virtual user was busy. */
export function droppedIterations(raw: unknown, scenario: string): number {
  return lookup(raw)("dropped_iterations", { scenario })?.count ?? 0;
}

export function parseK6Summary(raw: unknown, vus: number[], durationSeconds = 0): ParsedK6Summary {
  const summary = (raw ?? {}) as { setup_data?: unknown };
  const values = lookup(raw);
  const operations = vus.flatMap((count) => phaseOperations(values, `vus${count}`, count, durationSeconds));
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
