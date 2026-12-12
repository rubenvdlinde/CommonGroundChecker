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
}

/** performance.json in a repository's data directory: the latest run per runner version, newest first. */
export interface PerformanceFile {
  schemaVersion: 1;
  runs: BenchmarkRun[];
}
