/**
 * The load matrix: the levels of virtual users, the capacity figure from a
 * stepped arrival rate, the stability of a level, k6's own CPU use, and the
 * limits the run ran into (OOM kills, restarts, connection limits, 5xx).
 * Everything here is measured and shown; none of it enters the rating, which
 * reads the operations at RATED_VUS only.
 */
import type {
  CapacityBreak,
  CapacityResult,
  CapacityStep,
  ContainerState,
  LevelStats,
  LoadGeneratorCpu,
  LogLimitEvent,
  OperationStats,
  PhaseStats,
} from "./types";
import { RATED_VUS } from "./version";

/**
 * Target request rates of the capacity steps, req/s over the whole operation
 * mix, lowest first. Multiples of 4, so the four operations of one iteration
 * run a whole number of times per second; each step about 1.25 to 1.5 times
 * the one before, so the figure is known to within a step. The runner stops
 * at the first step that does not pass; 400 req/s is the hard cap, far above
 * what one service on 2 CPUs answers today.
 */
export const CAPACITY_STEPS = [4, 8, 12, 16, 24, 32, 40, 50, 60, 80, 100, 120, 160, 200, 240, 320, 400];
/** The Apdex threshold T in ms the k6 script counts zones with (APDEX_T_MS); tolerating runs to 4T. */
export const APDEX_T_MS = 200;

/** Seconds per capacity step. */
export const CAPACITY_STEP_SECONDS = 30;
/** A step passes when the p95 of every operation stays under this. */
export const CAPACITY_P95_LIMIT_MS = 1000;
/** A step passes when fewer requests than this share fail. */
export const CAPACITY_ERROR_LIMIT = 0.01;
/** A step passes when the rate reached is at least this share of the target. */
export const CAPACITY_MIN_ACHIEVED = 0.95;
/**
 * Seconds of one iteration (four requests) the virtual users of a step are
 * sized for. At the bar an iteration takes under 4 s, so twice that leaves
 * room; a step that still runs out of virtual users is far past the bar and
 * fails on its rate.
 */
export const CAPACITY_ITERATION_SECONDS = 8;
/** The most virtual users a capacity step may start. */
export const CAPACITY_MAX_VUS = 400;

/** The bar of a capacity step in words. */
export const CAPACITY_BAR = `p95 of every operation under ${CAPACITY_P95_LIMIT_MS} ms, under ${CAPACITY_ERROR_LIMIT * 100}% errors, at least ${CAPACITY_MIN_ACHIEVED * 100}% of the target rate reached`;

/**
 * A level is unstable when its req/s in the second half is this share or more
 * below the first half. Run-to-run noise of a steady level stays within a few
 * percent; a drop of 15% means the component slows down while the load holds
 * (a queue filling, memory or connections running out).
 */
export const STABILITY_DROP = 0.15;
/** Fewer requests than this in a half leave the stability unjudged. */
export const STABILITY_MIN_REQUESTS = 20;

/** CPUs of the k6 container (docker run --cpus). */
export const K6_CPUS = 2;
/**
 * When k6 may have limited the load itself: its mean CPU over the period at
 * 80% or more of its quota, or the host's CPUs 95% or more busy while k6
 * used at least one core (k6 then competes with the component for the four
 * cores). A suspect level is shown and marked, not dropped.
 */
export const K6_SUSPECT = { quotaShare: 0.8, hostBusy: 0.95, coresWhenHostBusy: 1 };

/** The operations the published rating reads: those at RATED_VUS virtual users and below. */
export function ratedOperations(operations: OperationStats[]): OperationStats[] {
  return operations.filter((stats) => stats.vus <= RATED_VUS);
}

/** Virtual users a capacity step starts with and may grow to. */
export function capacityVus(targetRate: number, operations: number): { preAllocated: number; max: number } {
  const iterations = targetRate / Math.max(operations, 1);
  const max = Math.min(CAPACITY_MAX_VUS, Math.max(10, Math.ceil(iterations * CAPACITY_ITERATION_SECONDS)));
  const preAllocated = Math.min(max, Math.max(5, Math.ceil(iterations * 2)));
  return { preAllocated, max };
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/** req/s in each half of a period and whether the second half drops clearly. */
export function stabilityOf(firstHalfRequests: number, secondHalfRequests: number, durationSeconds: number): PhaseStats["stability"] {
  const half = durationSeconds / 2;
  const firstHalf = half > 0 ? round(firstHalfRequests / half, 2) : 0;
  const secondHalf = half > 0 ? round(secondHalfRequests / half, 2) : 0;
  if (firstHalfRequests < STABILITY_MIN_REQUESTS || half <= 0) return { firstHalf, secondHalf, change: null, unstable: null };
  const change = round((secondHalfRequests - firstHalfRequests) / firstHalfRequests, 3);
  return { firstHalf, secondHalf, change, unstable: change <= -STABILITY_DROP };
}

/** Why a capacity step does not count; empty when it passes. */
export function stepBreaks(targetRate: number, stats: Pick<PhaseStats, "throughput" | "errorRate" | "worstOperationP95Ms">): CapacityBreak[] {
  const broke: CapacityBreak[] = [];
  if (stats.worstOperationP95Ms >= CAPACITY_P95_LIMIT_MS) broke.push("p95");
  if (stats.errorRate >= CAPACITY_ERROR_LIMIT) broke.push("errors");
  if (stats.throughput < targetRate * CAPACITY_MIN_ACHIEVED) broke.push("rate");
  return broke;
}

/** A measured step with its verdict. */
export function judgeStep(targetRate: number, stats: PhaseStats, droppedIterations: number): CapacityStep {
  const broke = stepBreaks(targetRate, stats);
  return { ...stats, targetRate, droppedIterations, passed: broke.length === 0, broke };
}

/**
 * The capacity figure from the steps in the order they ran: the target of the
 * highest step that passed before the first that did not, and that first
 * failing step with its reasons.
 */
export function capacityFrom(steps: CapacityStep[]): CapacityResult {
  let reqPerSecond: number | null = null;
  let brokeAt: number | null = null;
  let broke: CapacityBreak[] = [];
  for (const step of steps) {
    if (!step.passed) {
      brokeAt = step.targetRate;
      broke = step.broke;
      break;
    }
    reqPerSecond = step.targetRate;
  }
  return { reqPerSecond, brokeAt, broke, bar: CAPACITY_BAR, steps };
}

const BREAK_WORDS: Record<CapacityBreak, string> = {
  p95: `p95 of an operation at ${CAPACITY_P95_LIMIT_MS} ms or more`,
  errors: `${CAPACITY_ERROR_LIMIT * 100}% or more errors`,
  rate: `less than ${CAPACITY_MIN_ACHIEVED * 100}% of the target rate reached`,
};

/** The capacity in words, such as "40 req/s; broke at 50 req/s: p95 of an operation at 1000 ms or more (p95 1234 ms)". */
export function describeCapacity(capacity: CapacityResult | null | undefined): string {
  if (!capacity) return "not measured";
  const figure = capacity.reqPerSecond === null ? "below the first step" : `${capacity.reqPerSecond} req/s`;
  if (capacity.brokeAt === null) {
    return capacity.steps.length === 0 ? "not measured" : `${figure} (every step passed up to the cap)`;
  }
  const step = capacity.steps.find((entry) => entry.targetRate === capacity.brokeAt);
  const detail = step
    ? ` (reached ${round(step.throughput, 1)} req/s, worst p95 ${Math.round(step.worstOperationP95Ms)} ms, ${round(step.errorRate * 100, 2)}% errors${step.droppedIterations > 0 ? `, ${step.droppedIterations} iterations dropped` : ""})`
    : "";
  return `${figure}; broke at ${capacity.brokeAt} req/s: ${capacity.broke.map((reason) => BREAK_WORDS[reason]).join(", ")}${detail}`;
}

/** One CPU sample taken while k6 ran. */
export interface CpuSample {
  /** Epoch milliseconds */
  at: number;
  /** CPU of the k6 container in cores, null when docker stats gave none */
  k6Cores: number | null;
  /** Busy share of every host CPU since the previous sample, null for the first */
  hostBusy: number | null;
}

/** Cores of a docker stats CPUPerc such as "153.20%" (100% is one core); null when unreadable. */
export function parseCpuPercent(value: string): number | null {
  const match = /([\d.]+)\s*%/.exec(value);
  return match ? round(Number(match[1]) / 100, 3) : null;
}

/** The idle and total jiffies of the first line of /proc/stat; null when unreadable. */
export function parseProcStat(text: string): { idle: number; total: number } | null {
  const line = text.split("\n").find((entry) => /^cpu\s/.test(entry));
  if (!line) return null;
  const fields = line.trim().split(/\s+/).slice(1, 9).map(Number);
  if (fields.length < 4 || fields.some((value) => !Number.isFinite(value))) return null;
  const idle = fields[3] + (fields[4] ?? 0);
  return { idle, total: fields.reduce((sum, value) => sum + value, 0) };
}

/** Busy share of the host between two /proc/stat readings; null when nothing passed. */
export function hostBusyBetween(before: { idle: number; total: number }, after: { idle: number; total: number }): number | null {
  const total = after.total - before.total;
  if (total <= 0) return null;
  return round(1 - (after.idle - before.idle) / total, 3);
}

/** Whether k6 may have limited the load, from its mean CPU and the host's. */
export function k6Suspect(meanCores: number | null, hostBusy: number | null): boolean {
  if (meanCores === null) return false;
  if (meanCores >= K6_CPUS * K6_SUSPECT.quotaShare) return true;
  return hostBusy !== null && hostBusy >= K6_SUSPECT.hostBusy && meanCores >= K6_SUSPECT.coresWhenHostBusy;
}

/** k6's CPU over a period, from the samples taken inside it. */
export function cpuInWindow(samples: CpuSample[], start: number, end: number): LoadGeneratorCpu {
  const inside = samples.filter((sample) => sample.at >= start && sample.at <= end);
  const cores = inside.map((sample) => sample.k6Cores).filter((value): value is number => value !== null);
  const busy = inside.map((sample) => sample.hostBusy).filter((value): value is number => value !== null);
  const meanCores = cores.length > 0 ? round(cores.reduce((sum, value) => sum + value, 0) / cores.length, 2) : null;
  const peakCores = cores.length > 0 ? round(Math.max(...cores), 2) : null;
  const hostBusy = busy.length > 0 ? round(busy.reduce((sum, value) => sum + value, 0) / busy.length, 3) : null;
  return { meanCores, peakCores, hostBusy, suspect: k6Suspect(meanCores, hostBusy) };
}

/** Pause between the periods of scripts/benchmark/k6/main.js, in seconds. */
export const PHASE_PAUSE_SECONDS = 5;

/**
 * The periods of a load run as main.js schedules them after its setup: a
 * warm-up, then each level of virtual users, with a pause between.
 */
export function phaseWindows(startMs: number, warmupSeconds: number, durationSeconds: number, vus: number[]): Array<{ phase: string; start: number; end: number }> {
  const windows = [{ phase: "warmup", start: startMs, end: startMs + warmupSeconds * 1000 }];
  let offset = warmupSeconds + PHASE_PAUSE_SECONDS;
  for (const count of vus) {
    windows.push({ phase: `vus${count}`, start: startMs + offset * 1000, end: startMs + (offset + durationSeconds) * 1000 });
    offset += durationSeconds + PHASE_PAUSE_SECONDS;
  }
  return windows;
}

/** The epoch milliseconds main.js logs when its setup ends and the periods begin; null when absent. */
export function scenariosStart(k6Log: string): number | null {
  const match = /cgc-scenarios-start (\d{12,})/.exec(k6Log);
  return match ? Number(match[1]) : null;
}

/** `docker inspect` output as the containers' states; stoppedDuringLoad compares the stop time with the load's start. */
export function parseContainerStates(inspectJson: string, loadStartMs: number, oomKillEvents: Record<string, number | null> = {}): ContainerState[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(inspectJson);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.map((entry) => {
    const item = entry as { Id?: string; Name?: string; RestartCount?: number; State?: { OOMKilled?: boolean; Status?: string; ExitCode?: number; FinishedAt?: string } };
    const state = item.State ?? {};
    const finished = Date.parse(state.FinishedAt ?? "");
    const status = state.Status ?? "unknown";
    return {
      name: (item.Name ?? "").replace(/^\//, ""),
      oomKilled: state.OOMKilled === true,
      oomKillEvents: oomKillEvents[item.Id ?? ""] ?? null,
      restarts: item.RestartCount ?? 0,
      status,
      exitCode: state.ExitCode ?? 0,
      stoppedDuringLoad: status !== "running" && Number.isFinite(finished) && finished >= loadStartMs,
    };
  });
}

/** The oom_kill count of a cgroup v2 memory.events file; null when it has none. */
export function parseOomKills(memoryEvents: string): number | null {
  const match = /^oom_kill\s+(\d+)/m.exec(memoryEvents);
  return match ? Number(match[1]) : null;
}

/** Log lines that name a limit, per kind of limit. */
export const LOG_LIMITS: Array<{ limit: string; pattern: RegExp }> = [
  { limit: "Postgres connection limit", pattern: /too many connections|too many clients already|remaining connection slots are reserved/i },
  { limit: "PgBouncer client limit", pattern: /no more connections allowed/i },
  { limit: "PgBouncer pool wait timeout", pattern: /query_wait_timeout|client_login_timeout|pooler error/i },
  { limit: "Apache MaxRequestWorkers reached", pattern: /AH00161|reached MaxRequestWorkers/i },
  { limit: "PHP memory_limit exhausted", pattern: /Allowed memory size of \d+ bytes exhausted/i },
  { limit: "uWSGI listen queue full", pattern: /listen queue of socket .* full/i },
  { limit: "nginx worker_connections exhausted", pattern: /worker_connections are not enough/i },
  { limit: "Out of memory", pattern: /out of memory|oom-kill|cannot allocate memory/i },
];

/** The limits a container's log names, one entry per kind with its count and first line. */
export function scanLogForLimits(container: string, log: string): LogLimitEvent[] {
  const found = new Map<string, LogLimitEvent>();
  for (const line of log.split("\n")) {
    for (const { limit, pattern } of LOG_LIMITS) {
      if (!pattern.test(line)) continue;
      const entry = found.get(limit);
      if (entry) entry.count += 1;
      else found.set(limit, { container, limit, count: 1, example: line.trim().slice(0, 200) });
    }
  }
  return [...found.values()];
}

/** Every limit the run ran into, in words: containers killed or restarted, limits in the logs, 5xx and lost requests per level. */
export function namedCauses(containers: ContainerState[], logEvents: LogLimitEvent[], levels: Array<Pick<LevelStats, "vus" | "serverErrors" | "noResponse">>): string[] {
  const causes: string[] = [];
  for (const container of containers) {
    if (container.oomKilled) causes.push(`${container.name} was killed for memory (OOMKilled)`);
    if (container.oomKillEvents) causes.push(`${container.name}: ${container.oomKillEvents} process(es) killed for memory (cgroup oom_kill)`);
    if (container.restarts > 0) causes.push(`${container.name} restarted ${container.restarts} time(s)`);
    if (container.stoppedDuringLoad) causes.push(`${container.name} stopped during the load (${container.status}, exit ${container.exitCode})`);
  }
  for (const event of logEvents) causes.push(`${event.container}: ${event.limit}, ${event.count} log line(s), first: ${event.example}`);
  for (const level of levels) {
    if (level.serverErrors > 0) causes.push(`${level.serverErrors} 5xx response(s) at ${level.vus} VUs`);
    if (level.noResponse > 0) causes.push(`${level.noResponse} request(s) without a response (timeout or refused) at ${level.vus} VUs`);
  }
  return causes;
}
