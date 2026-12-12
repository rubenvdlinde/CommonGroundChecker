import type { LeanEntryRecord } from "./leanEntry";
import type { NextcloudConfigEntry } from "./nextcloudConfig";

/** The operations a benchmark scenario measures. */
export type BenchmarkOperation = "list" | "search" | "read" | "create";

export const BENCHMARK_OPERATIONS: BenchmarkOperation[] = ["list", "search", "read", "create"];

/** How the runner started the component. */
export type DeploymentPath = "nextcloud-app" | "repository-compose" | "published-image";

/** Latency, throughput and errors of one operation at one number of virtual users. */
export interface OperationStats {
  operation: BenchmarkOperation;
  /** Virtual users that ran at the same time */
  vus: number;
  requests: number;
  /** Requests per second over the measured period */
  throughput: number;
  /** Share of requests that failed (status 400 or above, or no response), 0 to 1 */
  errorRate: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
}

/** The machine a benchmark ran on, so a reader can judge whether two runs compare. */
export interface MachineInfo {
  cpuModel: string;
  cpus: number;
  memoryMb: number;
  os: string;
  docker: string;
  k6: string;
  /** The host's 1-minute load average when the run started; other work on the host slows a run down */
  loadAverage?: number;
}

/** The resource limits every service of the deployment ran under. */
export interface BenchmarkLimits {
  /** CPUs per service */
  cpus: number;
  /** Memory per service, in MB */
  memoryMb: number;
}

export interface BenchmarkLoad {
  /** Seconds of load before the measured periods, left out of every figure */
  warmupSeconds: number;
  /** Seconds per measured period */
  durationSeconds: number;
  /** Virtual users per measured period, in the order they ran */
  vus: number[];
  /** The capacity steps after the levels: target request rates (req/s over the whole operation mix) and seconds per step */
  capacity?: { steps: number[]; stepSeconds: number };
}

/** k6's own CPU use during a period, read from its container; k6 shares the machine with the component. */
export interface LoadGeneratorCpu {
  /** Mean CPU of the k6 container in cores over the period, null when no sample fell in it */
  meanCores: number | null;
  peakCores: number | null;
  /** Mean busy share of every CPU of the host over the period, 0 to 1 */
  hostBusy: number | null;
  /** True when k6 itself may have limited the load (see K6_SUSPECT in matrix.ts) */
  suspect: boolean;
}

/** Every request of one period together: one level of virtual users or one capacity step. */
export interface PhaseStats {
  /** The k6 phase tag, such as vus50 or rate40 */
  phase: string;
  requests: number;
  /** Requests per second over the period, every operation together */
  throughput: number;
  /** Share of failed requests (status 400 or above, or no response), 0 to 1 */
  errorRate: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  /** The highest p95 of the operations on their own */
  worstOperationP95Ms: number;
  /** Responses with a 5xx status */
  serverErrors: number;
  /** Responses with a 4xx status */
  clientErrors: number;
  /** Requests without a response: a timeout or a refused connection */
  noResponse: number;
  /** Requests per Apdex zone (T in APDEX_T_MS): satisfied at most T, tolerating at most 4T, frustrated slower or failed */
  apdexCounts: { satisfied: number; tolerating: number; frustrated: number };
  /** req/s in the first and the second half of the period; unstable when the second half drops clearly */
  stability: { firstHalf: number; secondHalf: number; change: number | null; unstable: boolean | null };
  k6Cpu?: LoadGeneratorCpu;
}

/** One level of virtual users, every operation together. */
export interface LevelStats extends PhaseStats {
  vus: number;
}

/** Why a capacity step did not count. */
export type CapacityBreak = "p95" | "errors" | "rate";

/** One step of the stepped arrival rate. */
export interface CapacityStep extends PhaseStats {
  /** The request rate asked for, req/s over the whole operation mix */
  targetRate: number;
  /** Iterations k6 could not start because every virtual user was busy */
  droppedIterations: number;
  passed: boolean;
  /** Why it did not count, every reason that applies; empty when it passed */
  broke: CapacityBreak[];
}

/** The highest request rate the component kept up under the bar. */
export interface CapacityResult {
  /** req/s of the highest step that passed, null when no step passed */
  reqPerSecond: number | null;
  /** The target of the first step that did not pass, null when every step passed up to the cap */
  brokeAt: number | null;
  broke: CapacityBreak[];
  /** The bar in words, such as "p95 of every operation under 1000 ms, under 1% errors, at least 95% of the target rate" */
  bar: string;
  steps: CapacityStep[];
}

/** What a container went through during the run. */
export interface ContainerState {
  name: string;
  oomKilled: boolean;
  /** oom_kill events in the container's cgroup: also a worker killed while the container lived on; null when unreadable */
  oomKillEvents: number | null;
  restarts: number;
  status: string;
  exitCode: number;
  /** True when the container stopped after the load began */
  stoppedDuringLoad: boolean;
}

/** A limit a container's log names, counted from the start of the load. */
export interface LogLimitEvent {
  container: string;
  /** The limit, such as "Postgres connection limit" */
  limit: string;
  count: number;
  /** The first matching line, shortened */
  example: string;
}

/** The limits the run ran into, read from the containers after the load. */
export interface RunLimits {
  containers: ContainerState[];
  logEvents: LogLimitEvent[];
  /** Every limit in words, for the summary */
  causes: string[];
}

/** One benchmark of one repository at one commit. */
export interface BenchmarkRun {
  schemaVersion: 1;
  /** Version of scripts/benchmark; only runs with the same runner version compare */
  runnerVersion: string;
  repoUrl: string;
  /** The ref measured: the requested one when the repository has it, else the scanned ref (null for a default branch head) */
  ref: string | null;
  /** The ref the run was asked to measure (--ref), also when this repository does not have it */
  requestedRef?: string;
  /** Why this ref was measured: requested, main for a main-branch app, the latest scan, or the default branch */
  refReason?: string;
  /** The workflow run (GITHUB_RUN_ID) that measured it; a summary shows a result only for its own run */
  runId?: string;
  /** Nextcloud settings applied before the load (a feature flag); absent or empty for a default run */
  nextcloudConfig?: NextcloudConfigEntry[];
  /** A deployment variant beside the default, such as OpenRegister's documented lean entry; never graded */
  deploymentVariant?: LeanEntryRecord;
  commit: string;
  measuredAt: string;
  /** Set when the component could not be benchmarked; every figure below is then absent */
  notMeasured: string | null;
  scenario: {
    id: string;
    version: string;
    title: string;
    /** True for the generic read scenario of a component without a standard API */
    generic: boolean;
  } | null;
  deployment: {
    path: DeploymentPath;
    /** What the runner started: the compose file, the Nextcloud image and app, or the image */
    detail: string;
    /** The images that ran, with their digest where known */
    images: string[];
  } | null;
  /** How the load logged in, without the secret, such as "Nextcloud app password (HTTP Basic, OCS-APIRequest)" */
  auth?: string;
  /** Endpoints of a generic read the probe left out of the load, with the reason */
  skippedEndpoints?: Array<{ path: string; status: number; reason: string }>;
  dataset: { objects: number; seed: string } | null;
  /** For a Nextcloud app on OpenRegister: the register and schema the objects went into, and the rule that chose them */
  target?: {
    register: string;
    schema: string;
    /** The string property the search operation filters on */
    searchField: string;
    /** The configuration file the register comes from */
    config: string;
    rule: string;
    /** Schemas the rule passed over, with the reason */
    skippedSchemas: Array<{ schema: string; reason: string }>;
  };
  limits: BenchmarkLimits;
  load: BenchmarkLoad;
  machine: MachineInfo | null;
  /** Seconds from starting the containers to the first healthy answer */
  startupSeconds: number | null;
  /** Memory of every container together, in MB */
  memory: { atRestMb: number; underLoadMb: number } | null;
  /** For a Nextcloud app: the PHP sessions in Redis right before and right after the load; a token login creates none */
  sessions?: { beforeLoad: number | null; afterLoad: number | null };
  operations: OperationStats[];
  /** Per level of virtual users, every operation together */
  levels?: LevelStats[];
  /** The capacity figure from the stepped arrival rate */
  capacity?: CapacityResult | null;
  /** OOM kills, restarts, connection limits and the like the run ran into */
  runLimits?: RunLimits | null;
}

/** performance.json in a repository's data directory: the latest run per runner version, newest first. */
export interface PerformanceFile {
  schemaVersion: 1;
  runs: BenchmarkRun[];
}
