/**
 * Benchmarks components and writes performance.json next to their scan data.
 *
 *   npm run benchmark -- --only URL [--only URL]... [--data DIR] [--work DIR]
 *       [--objects N] [--warmup S] [--duration S] [--vus 1,10,50,100] [--ref REF]
 *       [--project-prefix NAME] [--keep] [--no-rate] [--no-capacity] [--results DIR]
 *       [--nextcloud-config "system:<key>=<value>:<type> app:<appid>:<key>=<value> ..."] [--lean-entry]
 *   npm run benchmark -- --list          prints the repository URLs of config/repositories.yml as JSON
 *   npm run benchmark -- --apply-only    rates every latest.json in --data again from its performance.json
 *   npm run benchmark -- --plan [--only URL]...   says per repository how it would be started and loaded, starting nothing
 *   npm run benchmark -- --baseline-compose PROJECT --app-dir DIR --work DIR
 *       writes the runner's Nextcloud compose file for OpenRegister from DIR (and its opcache.ini) to
 *       DIR/<PROJECT>.compose.yml in --work and prints its path, for the workflow's baseline job
 *   npm run benchmark -- --apply-nextcloud-config PROJECT --nextcloud-config "..." --work DIR
 *       sets the Nextcloud settings in that running Nextcloud with occ, for the workflow's baseline job;
 *       prints them in words, exit 2 when one fails
 *   npm run benchmark -- --resolve-ref URL --ref REF
 *       prints the branch, tag or commit (7 to 40 hex characters) REF names in that repository as
 *       JSON {ref, commit}, or an empty line when it has none; for the workflow's baseline job
 *   npm run benchmark -- --apply-lean-entry PROJECT --work DIR
 *       puts OpenRegister's documented lean entry (Apache rule, switches, preflight) into that running
 *       Nextcloud, for the workflow's baseline job; prints it in words, exit 2 when it cannot
 *   npm run benchmark -- --check-levers PROJECT --work DIR
 *       disables the apps the runner disables in that running Nextcloud and checks every deployment
 *       lever; prints the levers, exit 2 when one is not in effect
 *
 * With --ref, each component is measured at that ref (refs/..., a branch or
 * tag name matched exactly, or a commit SHA of 7 to 40 hex characters, an
 * exact branch or tag name winning over a SHA) when it has it, else at its
 * usual commit, and the result says why; a dependency app such as OpenRegister
 * follows the ref when it has it. A ref that no component and no dependency
 * has stops the run.
 *
 * With --lean-entry, an OpenRegister-based component is measured through
 * OpenRegister's documented lean entry (docs/Installation/lean-api-entry.md):
 * the Apache rule in the root .htaccess, the switches, the preflight
 * conditions, and the load on the v2 objects path. The run records it as a
 * deployment variant, which is never graded; it stops when most answers do not
 * carry an X-OpenRegister-Entry header.
 *
 * For each repository: check out the scanned commit (from the data directory's
 * latest.json, else the default branch; main for a Conduction app that
 * ConductionNL/.github fleet-apps.json lists as developing on main), start it from its own deployment (a
 * Nextcloud app in a pinned Nextcloud, after the Nextcloud apps it depends on
 * at the commit their own latest scan used, else the repository's compose
 * file, built at that commit), with the same CPU and memory limits for every
 * service, wait until the API answers, seed --objects objects through the
 * API, and run k6 inside the component's network: a warm-up that is left out,
 * then --duration seconds per number of virtual users, then the capacity
 * steps (the same operation mix at a fixed arrival rate per step, until a step
 * misses the bar; --no-capacity skips them). After the load the runner reads
 * every container's OOM kills, restarts and logged limits. The run is stored in
 * <data>/repositories/<host>/<owner>/<repo>/performance.json and, unless
 * --no-rate, the performance criterion and the ratings in latest.json are
 * updated. With --results DIR the run goes to DIR/repositories/... instead and
 * nothing is rated, so a reference run on another component's machine never
 * replaces the reference's own result. A component that cannot be started or has no scenario is stored
 * as not measured, with the reason. Everything it started is removed again
 * unless --keep. Needs Docker with compose; nothing runs on the host but git.
 * Exit codes: 0 done (also with components not measured), 2 could not run.
 */
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { findOpenApiFiles } from "../../src/lib/checkers/openapi";
import { addRun, checkPerformance, parsePerformanceFile } from "../../src/lib/performance/check";
import { overallErrorRate } from "../../src/lib/performance/rating";
import {
  DEFAULT_LIMITS,
  DEPENDENCY_APPS,
  NEXTCLOUD_IMAGE,
  NEXTCLOUD_DB_IMAGE,
  NEXTCLOUD_REDIS_IMAGE,
  NEXTCLOUD_PGBOUNCER_IMAGE,
  NEXTCLOUD_DISABLED_APPS,
  cachingMismatches,
  leverMismatches,
  nextcloudLeversDetail,
  opcacheIni,
  dockerArch,
  lscpuModelName,
  manifestArchitectures,
  sourceBuildFor,
  upstreamRepoFor,
  type SourceBuild,
  chooseDeployment,
  composeOverride,
  freeSubnets,
  nextcloudCompose,
  occFailureReason,
  pickApiService,
  requiredNextcloudApps,
  type ComposeConfig,
  type DeploymentChoice,
} from "../../src/lib/performance/deployment";
import { droppedIterations, parseEntryCounts, parseK6Summary, parseMemoryMb, parsePhase, parseReasonSlotCounts } from "../../src/lib/performance/k6Summary";
import {
  APDEX_T_MS,
  CAPACITY_STEPS,
  CAPACITY_STEP_SECONDS,
  PHASE_PAUSE_SECONDS,
  capacityFrom,
  capacityVus,
  cpuInWindow,
  describeCapacity,
  hostBusyBetween,
  judgeStep,
  namedCauses,
  parseContainerStates,
  parseCpuPercent,
  parseOomKills,
  parseProcStat,
  phaseWindows,
  scanLogForLimits,
  scenariosStart,
  type CpuSample,
} from "../../src/lib/performance/matrix";
import { describeServerLimits, parseApacheMpm, parsePgbouncerLimits } from "../../src/lib/performance/serverLimits";
import {
  appObjectTarget,
  findAppRegisterConfigs,
  findLiveRegister,
  listItems,
  objectCandidates,
  registerConfigCandidates,
  type LiveRegister,
  type LiveSchema,
  type ObjectCandidate,
  type RejectedSchema,
} from "../../src/lib/performance/appObjects";
import { chooseScenario, genericReadFailed, splitProbedEndpoints, type ScenarioAuth, type ScenarioChoice, type SkippedEndpoint } from "../../src/lib/performance/scenarios";
import type { BenchmarkLoad, BenchmarkRun, CapacityResult, CapacityStep, LevelStats, LogLimitEvent, MachineInfo, RunLimits } from "../../src/lib/performance/types";
import { BENCHMARK_RUNNER_VERSION, DEFAULT_LOAD, DEFAULT_OBJECTS, K6_VERSION } from "../../src/lib/performance/version";
import { normalizeRepositoryUrl, repositoryDataDir, repositoryPath } from "../../src/lib/staticSite/config";
import { withPerformanceResult } from "../../src/lib/performance/apply";
import { authSecrets, composerAuth, credentialsFromSetupConfiguration, describeAuth, parseAppPassword } from "../../src/lib/performance/credentials";
import { Redactor } from "../../src/lib/performance/redact";
import {
  JWT_CONSUMER_NAME,
  JWT_SECRET_BYTES,
  countSessionKeys,
  describeNextcloudAuth,
  jwtConsumerAuth,
  jwtConsumerRequest,
  jwtProbeFailure,
  signHs256Jwt,
  usesJwtConsumer,
} from "../../src/lib/performance/consumer";
import { classifyRequestedRef, fetchSaysCommitAbsent, parseRevParse, refCandidates, refHoldersVerdict } from "../../src/lib/performance/refs";
import { FLEET_APPS_URL, chooseBenchmarkRef, parseFleetMainBranch, requestedRefNotUsed } from "../../src/lib/performance/branchChoice";
import { describeNextcloudConfig, occArgs, parseNextcloudConfig, type NextcloudConfigEntry } from "../../src/lib/performance/nextcloudConfig";
import {
  LEAN_ENTRY_SCENARIOS,
  LEAN_ENTRY_SWITCHES,
  LEAN_ENTRY_VARIANT,
  compareV1V2,
  describeEntryCounts,
  leanRewriteRule,
  describeLeanOperation,
  entryTag,
  leanVerdict,
  mainReason,
  notApplicableLabel,
  parseReasonLog,
  reasonCounts,
  splitHttpResponse,
  trustedDomainListed,
  withLeanRule,
  type LeanEntryRecord,
} from "../../src/lib/performance/leanEntry";
import type { LatestFile } from "../../src/lib/staticSite/records";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const K6_IMAGE = `grafana/k6:${K6_VERSION}`;
const CURL_IMAGE = "curlimages/curl:8.11.1";
const COMPOSER_IMAGE = "composer:2.8.12";
const DATASET_SEED = "cgc-benchmark-1";
const HEALTH_TIMEOUT_SECONDS = 900;
const PROBE_TIMEOUT_MS = 60_000;
const COMPOSER_TIMEOUT_MS = 1_200_000;
const OCC_TIMEOUT_MS = 600_000;
const COMPOSE_UP_TIMEOUT_MS = 600_000;
const NO_RUN = 2;
/** The Nextcloud admin login the runner installs; the load uses an app password of this account instead. */
const NEXTCLOUD_ADMIN = { user: "admin", password: "admin" };

/** Every secret the runner holds; whatever it logs or stores goes through it first. */
const redactor = new Redactor().addEnvironment(process.env);

export interface BenchmarkArgs {
  mode: "run" | "list" | "apply" | "plan" | "baseline-compose" | "check-levers" | "apply-nextcloud-config" | "apply-lean-entry" | "resolve-ref";
  /** The compose project of --baseline-compose and --check-levers */
  project: string | null;
  /** The OpenRegister checkout --baseline-compose mounts */
  appDir: string | null;
  only: string[];
  data: string;
  /** Where performance.json goes instead of the data directory, which is then only read; nothing is rated */
  results: string | null;
  work: string;
  objects: number;
  load: BenchmarkLoad;
  ref: string | null;
  prefix: string;
  keep: boolean;
  rate: boolean;
  /** Run the capacity steps after the levels */
  capacity: boolean;
  /** Nextcloud settings to apply before the load; a Nextcloud app only */
  nextcloudConfig: NextcloudConfigEntry[];
  /** Measure an OpenRegister-based component through OpenRegister's documented lean entry */
  leanEntry: boolean;
}

export function parseBenchmarkArgs(argv: string[]): BenchmarkArgs {
  const args: BenchmarkArgs = {
    mode: "run",
    project: null,
    appDir: null,
    only: [],
    data: "data",
    results: null,
    work: path.join(os.tmpdir(), "cgc-benchmark"),
    objects: DEFAULT_OBJECTS,
    load: { ...DEFAULT_LOAD, vus: [...DEFAULT_LOAD.vus] },
    ref: null,
    prefix: "benchmark",
    keep: false,
    rate: true,
    capacity: true,
    nextcloudConfig: [],
    leanEntry: false,
  };
  const value = (i: number, flag: string): string => {
    const v = argv[i + 1];
    if (v === undefined || v.startsWith("--")) throw new Error(`${flag} needs a value`);
    return v;
  };
  const whole = (raw: string, flag: string, min: number): number => {
    const n = Number(raw);
    if (!Number.isInteger(n) || n < min) throw new Error(`${flag} needs a whole number of ${min} or more`);
    return n;
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--only") args.only.push(value(i++, a));
    else if (a === "--data") args.data = value(i++, a);
    else if (a === "--results") args.results = value(i++, a);
    else if (a === "--work") args.work = value(i++, a);
    else if (a === "--objects") args.objects = whole(value(i++, a), a, 0);
    else if (a === "--warmup") args.load.warmupSeconds = whole(value(i++, a), a, 0);
    else if (a === "--duration") args.load.durationSeconds = whole(value(i++, a), a, 10);
    else if (a === "--vus") args.load.vus = value(i++, a).split(",").map((v) => whole(v, a, 1));
    else if (a === "--ref") args.ref = value(i++, a);
    else if (a === "--project-prefix") args.prefix = value(i++, a).replace(/[^a-z0-9-]/g, "");
    else if (a === "--keep") args.keep = true;
    else if (a === "--no-rate") args.rate = false;
    else if (a === "--no-capacity") args.capacity = false;
    else if (a === "--nextcloud-config") {
      // An empty value (the workflow input left blank) means the defaults.
      const raw = argv[i + 1] ?? "";
      i += 1;
      args.nextcloudConfig = parseNextcloudConfig(raw);
    } else if (a === "--resolve-ref") {
      args.mode = "resolve-ref";
      args.only.push(value(i++, a));
    } else if (a === "--lean-entry") args.leanEntry = true;
    else if (a === "--apply-lean-entry") {
      args.mode = "apply-lean-entry";
      args.project = value(i++, a);
    } else if (a === "--apply-nextcloud-config") {
      args.mode = "apply-nextcloud-config";
      args.project = value(i++, a);
    }
    else if (a === "--list") args.mode = "list";
    else if (a === "--apply-only") args.mode = "apply";
    else if (a === "--plan") args.mode = "plan";
    else if (a === "--baseline-compose") {
      args.mode = "baseline-compose";
      args.project = value(i++, a);
    } else if (a === "--check-levers") {
      args.mode = "check-levers";
      args.project = value(i++, a);
    } else if (a === "--app-dir") args.appDir = value(i++, a);
    else throw new Error(`unknown argument ${a}`);
  }
  if (args.mode === "run" && args.only.length === 0) throw new Error("give at least one --only URL");
  if (args.mode === "baseline-compose" && !args.appDir) throw new Error("--baseline-compose needs --app-dir");
  if (args.capacity) args.load.capacity = { steps: [...CAPACITY_STEPS], stepSeconds: CAPACITY_STEP_SECONDS };
  return args;
}

function log(message: string) {
  process.stdout.write(`${new Date().toISOString().slice(11, 19)} ${redactor.redact(message)}\n`);
}

interface Run {
  code: number;
  stdout: string;
  stderr: string;
}

interface RunOptions {
  cwd?: string;
  env?: Record<string, string>;
  /** Kill the command after this many milliseconds; it then exits with 124 */
  timeoutMs?: number;
}

function run(command: string, args: string[], options: RunOptions = {}): Promise<Run> {
  return new Promise((resolve) => {
    const child = spawn(command, args, { cwd: options.cwd, env: { ...process.env, ...options.env }, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const timer = options.timeoutMs
      ? setTimeout(() => {
          timedOut = true;
          child.kill("SIGKILL");
        }, options.timeoutMs)
      : null;
    child.stdout.on("data", (chunk) => (stdout += String(chunk)));
    child.stderr.on("data", (chunk) => (stderr += String(chunk)));
    child.on("error", (error) => resolve({ code: 127, stdout, stderr: `${stderr}\n${error.message}` }));
    child.on("close", (code, signal) => {
      if (timer) clearTimeout(timer);
      if (timedOut) resolve({ code: 124, stdout, stderr: `${stderr}\ntimed out after ${Math.round(options.timeoutMs! / 1000)} s` });
      else resolve({ code: code ?? (signal === "SIGBUS" ? 135 : 1), stdout, stderr });
    });
  });
}

/** Docker's CLI has crashed with SIGBUS on this kind of host: such a crash is retried once after a minute. */
async function docker(args: string[], options: RunOptions = {}): Promise<Run> {
  const first = await run("docker", args, options);
  if (first.code !== 135 && first.code !== 139) return first;
  log(`docker ${args[0]} crashed (exit ${first.code}); retrying once in 60 s`);
  await new Promise((resolve) => setTimeout(resolve, 60_000));
  return run("docker", args, options);
}

async function must(result: Promise<Run>, what: string): Promise<string> {
  const done = await result;
  if (done.code !== 0) {
    const lines = redactor.redact(`${done.stderr}\n${done.stdout}`).split("\n").filter((line) => line.trim() && !/obsolete/.test(line));
    throw new Error(`${what} failed (exit ${done.code}): ${lines.slice(-6).join(" ").slice(-600)}`);
  }
  return done.stdout;
}

async function machineInfo(): Promise<MachineInfo> {
  const version = await docker(["version", "--format", "{{.Server.Version}}"]);
  // On arm64, /proc/cpuinfo (which Node reads) names no model; lscpu does.
  const nodeModel = os.cpus()[0]?.model.trim();
  const cpuModel = nodeModel && nodeModel !== "unknown" ? nodeModel : lscpuModelName((await run("lscpu", [])).stdout) ?? "unknown";
  return {
    cpuModel,
    cpus: os.cpus().length,
    memoryMb: Math.round(os.totalmem() / 1024 / 1024),
    os: `${os.type()} ${os.release()}`,
    docker: version.code === 0 ? version.stdout.trim() : "unknown",
    k6: K6_IMAGE.split(":")[1],
    loadAverage: Math.round(os.loadavg()[0] * 10) / 10,
  };
}

/** The head of the default branch. */
async function resolveHead(url: string): Promise<{ ref: string | null; commit: string }> {
  const out = await must(run("git", ["ls-remote", url, "HEAD"]), "git ls-remote");
  const commit = out.trim().split(/\s+/)[0];
  if (!commit) throw new Error(`HEAD not found in ${url}`);
  return { ref: null, commit };
}

/**
 * Whether a repository holds a commit, and its full SHA. A full SHA is
 * fetched on its own (shallow, no blobs); "not our ref" means the repository
 * does not hold it. A short SHA is looked up in a treeless clone, which holds
 * every commit of its branches and tags. Throws on any other failure, so a
 * network error never passes for an absent commit.
 */
async function commitInRepository(url: string, sha: string): Promise<string | null> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "cgc-ref-"));
  try {
    if (sha.length === 40) {
      await must(run("git", ["init", "-q"], { cwd: dir }), "git init");
      const fetched = await run("git", ["fetch", "-q", "--depth", "1", "--filter=blob:none", url, sha], { cwd: dir, timeoutMs: COMPOSER_TIMEOUT_MS });
      if (fetched.code !== 0) {
        if (fetchSaysCommitAbsent(fetched.stderr)) return null;
        throw new Error(`git fetch ${sha} from ${url} failed (exit ${fetched.code}): ${fetched.stderr.trim().slice(-300)}`);
      }
      return parseRevParse((await run("git", ["rev-parse", "--verify", "FETCH_HEAD^{commit}"], { cwd: dir })).stdout);
    }
    await must(run("git", ["clone", "-q", "--bare", "--filter=tree:0", url, dir], { timeoutMs: COMPOSER_TIMEOUT_MS }), `git clone ${url}`);
    const parsed = await run("git", ["rev-parse", "--verify", "-q", `${sha}^{commit}`], { cwd: dir });
    return parsed.code === 0 ? parseRevParse(parsed.stdout) : null;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const resolvedRefs = new Map<string, Promise<{ ref: string; commit: string } | null>>();

/**
 * The commit of a requested ref in one repository: a branch or tag of exactly
 * that name first (refs/..., or a bare name as refs/heads/<name> then
 * refs/tags/<name>), then, for 7 to 40 hex characters, the commit with that
 * SHA when the repository holds it; null when it has neither. A commit is
 * recorded with its full SHA. Answers are kept per repository and ref.
 */
function resolveRef(url: string, ref: string): Promise<{ ref: string; commit: string } | null> {
  const key = `${url} ${ref}`;
  let found = resolvedRefs.get(key);
  if (!found) {
    found = (async () => {
      const names = refCandidates(ref).flatMap((name) => [name, `${name}^{}`]);
      const listed = await must(run("git", ["ls-remote", url, ...names]), "git ls-remote");
      const kind = classifyRequestedRef(listed, ref);
      if (kind.kind === "name") return { ref: kind.ref, commit: kind.commit };
      if (kind.kind === "none") return null;
      const commit = await commitInRepository(url, kind.sha);
      return commit ? { ref: commit, commit } : null;
    })();
    resolvedRefs.set(key, found);
  }
  return found;
}

async function checkout(url: string, commit: string, dir: string): Promise<string[]> {
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  await must(run("git", ["init", "-q"], { cwd: dir }), "git init");
  await must(run("git", ["fetch", "-q", "--depth", "1", url, commit], { cwd: dir }), "git fetch");
  await must(run("git", ["checkout", "-q", "FETCH_HEAD"], { cwd: dir }), "git checkout");
  return (await must(run("git", ["ls-files"], { cwd: dir }), "git ls-files")).split("\n").filter(Boolean);
}

async function readText(file: string): Promise<string | null> {
  try {
    return await readFile(file, "utf-8");
  } catch {
    return null;
  }
}

function parseJson(text: string | null): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function parseDocument(text: string | null): unknown {
  if (!text) return null;
  try {
    return yaml.load(text);
  } catch {
    return null;
  }
}

/** Credentials from the repository's own development configuration (django-setup-configuration files). */
async function credentialsFor(
  choice: ScenarioChoice,
  read: (file: string) => Promise<string | null>,
  tree: string[],
  nextcloud: boolean
): Promise<ScenarioAuth | null> {
  // The runner installs Nextcloud with this admin login itself, and swaps the password for an app password once it runs.
  if (nextcloud) return { type: "basic", ...NEXTCLOUD_ADMIN };
  const files = tree.filter((file) => /setup_configuration\/[^/]+\.ya?ml$/.test(file) && !/oidc/i.test(file));
  const documents = await Promise.all(files.map(async (file) => parseDocument(await read(file))));
  return credentialsFromSetupConfiguration(choice.scenario.id, documents);
}

/** Environment the runner adds: no outgoing notifications, so a run never reaches a service outside the network. */
function extraEnvironment(choice: ScenarioChoice, config: ComposeConfig, apiService: string): Record<string, Record<string, string>> {
  if (choice.scenario.id !== "zgw-zaken" && choice.scenario.id !== "klantinteracties-partijen") return {};
  const image = config.services[apiService]?.image;
  const env: Record<string, Record<string, string>> = {};
  for (const [name, service] of Object.entries(config.services)) {
    if (name === apiService || (image && service.image === image)) env[name] = { NOTIFICATIONS_DISABLED: "true" };
  }
  return env;
}

/** Subnets every Docker network on the host uses, so the runner can pick free ones. */
async function usedSubnets(): Promise<string[]> {
  const ids = (await docker(["network", "ls", "-q"])).stdout.split("\n").filter(Boolean);
  if (ids.length === 0) return [];
  const out = await docker(["network", "inspect", "--format", "{{range .IPAM.Config}}{{.Subnet}} {{end}}", ...ids]);
  return out.stdout.split(/\s+/).filter(Boolean);
}

async function projectContainers(project: string): Promise<string[]> {
  const out = await docker(["ps", "-q", "--filter", `label=com.docker.compose.project=${project}`]);
  return out.stdout.split("\n").filter(Boolean);
}

/** Memory of every container of the project together, in MB. */
async function memoryMb(project: string): Promise<number | null> {
  const containers = await projectContainers(project);
  if (containers.length === 0) return null;
  const out = await docker(["stats", "--no-stream", "--format", "{{.MemUsage}}", ...containers]);
  if (out.code !== 0) return null;
  return Math.round(out.stdout.split("\n").filter(Boolean).reduce((sum, line) => sum + parseMemoryMb(line), 0));
}

/** One request from inside the network; a login goes to curl through the environment, never on the command line. */
async function httpStatus(network: string, url: string, auth?: string, headers: string[] = []): Promise<{ status: number; body: string }> {
  const out = await docker([
    "run", "--rm", "--network", network, ...(auth ? ["-e", "CGC_LOGIN"] : []), CURL_IMAGE, "-s", "-m", "10",
    ...(auth ? ["--variable", "%CGC_LOGIN", "--expand-user", "{{CGC_LOGIN}}"] : []),
    ...headers.flatMap((header) => ["-H", header]),
    "-H", "Host: " + new URL(url).host, "-w", "\n%{http_code}", url,
  ], { timeoutMs: PROBE_TIMEOUT_MS, env: auth ? { CGC_LOGIN: auth } : {} });
  const lines = out.stdout.trimEnd().split("\n");
  return { status: Number(lines.pop()) || 0, body: lines.join("\n") };
}

/** Polls test until it holds; a probe that hangs counts against the deadline, so a stuck start gives up in time. */
async function waitFor(what: string, test: () => Promise<boolean>, timeoutSeconds = HEALTH_TIMEOUT_SECONDS): Promise<void> {
  const deadline = Date.now() + timeoutSeconds * 1000;
  while (Date.now() < deadline) {
    let timer: NodeJS.Timeout | undefined;
    const expired = new Promise<boolean>((resolve) => (timer = setTimeout(() => resolve(false), Math.max(0, deadline - Date.now()))));
    const ok = await Promise.race([test().catch(() => false), expired]);
    clearTimeout(timer);
    if (ok) return;
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  throw new Error(`${what} did not happen within ${timeoutSeconds} s`);
}

interface Started {
  project: string;
  network: string;
  baseUrl: string;
  startupSeconds: number;
  deployment: NonNullable<BenchmarkRun["deployment"]>;
  /** The login the load uses when the deployment made one, such as an OpenRegister JWT consumer or a Nextcloud app password */
  auth?: ScenarioAuth;
  /** The login for the scenario's setup when it differs from the load's, such as the app password that creates a schema */
  setupAuth?: ScenarioAuth;
  /** How the load logs in, for performance.json, when the deployment made the login */
  authDescription?: string;
  /** Counts the PHP sessions the deployment holds, where it keeps them in Redis */
  sessions?: () => Promise<number | null>;
  /** The server limits in effect (worker counts, memory_limit, pool sizes), in words */
  serverLimits?: () => Promise<string>;
  /** The lean entry as set up, when the run measures it */
  lean?: Omit<LeanEntryRecord, "probe" | "entryCounts" | "leanShare" | "deviations">;
  down: () => Promise<void>;
}

/**
 * composer install as the host user, with a composer cache kept in the work
 * directory between runs; with GITHUB_TOKEN set, composer downloads from
 * GitHub with it instead of anonymously; with CGC_COMPOSER_SOURCE=1 it clones
 * the packages with git and calls no GitHub API. The token reaches the container only
 * through the environment (COMPOSER_AUTH), never on the command line.
 */
async function composerInstall(appId: string, dir: string, project: string, cacheDir: string): Promise<void> {
  if (!existsSync(path.join(dir, "composer.json"))) return;
  log(`composer install --no-dev for ${appId}`);
  await mkdir(cacheDir, { recursive: true });
  // CGC_COMPOSER_SOURCE=1: git clones only, no token and no GitHub API call, so a benchmark never spends the API budget of the token it runs under.
  const token = process.env.CGC_COMPOSER_SOURCE === "1" ? undefined : process.env.GITHUB_TOKEN;
  const auth = token ? composerAuth(token) : null;
  redactor.add(token, auth);
  const install = (withAuth: boolean, prefer: "--prefer-dist" | "--prefer-source") =>
    docker([
      "run", "--rm", "--name", `${project}-composer`, "-u", `${process.getuid?.() ?? 0}:${process.getgid?.() ?? 0}`,
      "-e", "COMPOSER_HOME=/composer", "-e", `COMPOSER_PROCESS_TIMEOUT=${COMPOSER_TIMEOUT_MS / 1000}`,
      ...(withAuth ? ["-e", "COMPOSER_AUTH"] : []), "-v", `${cacheDir}:/composer`, "-v", `${dir}:/app`, "-w", "/app", COMPOSER_IMAGE,
      "install", "--no-dev", "--no-interaction", "--no-progress", prefer, "--ignore-platform-reqs",
    ], { timeoutMs: COMPOSER_TIMEOUT_MS, env: withAuth && auth ? { COMPOSER_AUTH: auth } : {} });
  if (auth) {
    const first = await install(true, "--prefer-dist");
    if (first.code === 0) return;
    log(`composer install with the GitHub token failed for ${appId} (exit ${first.code}); retrying without it from git sources`);
  }
  // Without a token, git clones of the public packages avoid the anonymous GitHub API limit.
  await must(install(false, auth || process.env.CGC_COMPOSER_SOURCE === "1" ? "--prefer-source" : "--prefer-dist"), `composer install for ${appId}`);
}

interface DependencyCheckout {
  appId: string;
  dir: string;
  commit: string;
  ref: string | null;
}

/**
 * Checks out each dependency app at a pinned commit: with --ref, the ref when
 * the dependency has a branch or tag of exactly that name (so a branch of
 * OpenRegister is measured under the apps on it too); else the commit the data
 * directory's latest scan of it used, else the head of its default branch.
 * A checkout of that commit with its composer install done is shared by the
 * runs of every app that needs it.
 */
async function checkoutDependencies(appIds: string[], args: BenchmarkArgs, project: string): Promise<DependencyCheckout[]> {
  const out: DependencyCheckout[] = [];
  for (const appId of appIds) {
    const { repoUrl } = DEPENDENCY_APPS[appId];
    const dataDir = path.join(path.resolve(args.data), repositoryDataDir(repositoryPath(repoUrl)));
    const latest = parseJson(await readText(path.join(dataDir, "latest.json"))) as LatestFile | null;
    // The dependency follows a requested ref (a branch, tag or commit) when it has it, else its usual commit.
    const pinned = await pickCommit(repoUrl, args.ref, latest);
    const dir = path.join(path.resolve(args.work), "dependencies", `${appId}-${pinned.commit.slice(0, 12)}`);
    const label = `dependency ${appId} at ${pinned.commit.slice(0, 12)}${pinned.ref ? ` (${pinned.ref})` : ""}`;
    if (existsSync(path.join(dir, "vendor", "autoload.php")) || (existsSync(path.join(dir, "appinfo")) && !existsSync(path.join(dir, "composer.json")))) {
      log(`${label}: reusing the checkout`);
    } else {
      log(`${label}: checking out`);
      await checkout(repoUrl, pinned.commit, dir);
      await composerInstall(appId, dir, project, path.join(path.resolve(args.work), "composer-cache"));
    }
    out.push({ appId, dir, commit: pinned.commit, ref: pinned.ref });
  }
  return out;
}

let fleetMainBranch: Promise<Set<string> | null> | null = null;

/** The apps ConductionNL/.github fleet-apps.json lists as developing on main, read once per process; null when unreadable. */
function mainBranchApps(): Promise<Set<string> | null> {
  fleetMainBranch ??= (async () => {
    try {
      const response = await fetch(FLEET_APPS_URL, { signal: AbortSignal.timeout(PROBE_TIMEOUT_MS) });
      const parsed = response.ok ? parseFleetMainBranch(await response.json()) : null;
      log(parsed ? `fleet-apps.json: main-branch apps ${[...parsed].join(", ")}` : `fleet-apps.json unreadable (HTTP ${response.status})`);
      return parsed;
    } catch (error) {
      log(`fleet-apps.json unreadable: ${(error as Error).message}`);
      return null;
    }
  })();
  return fleetMainBranch;
}

/**
 * The commit to measure and why: a requested --ref, main for a main-branch
 * app, the commit of the latest scan, or the default branch's head.
 */
async function pickCommit(url: string, requestedRef: string | null, latest: LatestFile | null): Promise<{ ref: string | null; commit: string; reason: string; requested: boolean }> {
  const scanned = latest?.analysis.scannedCommit ? { ref: latest.analysis.scannedRef ?? null, commit: latest.analysis.scannedCommit } : null;
  const choice = chooseBenchmarkRef({ url, requestedRef, scanned, mainBranchApps: await mainBranchApps() });
  if (choice.source === "requested") {
    const found = await resolveRef(url, choice.ref);
    if (found) return { ...found, reason: choice.reason, requested: true };
    // A component that lacks the requested ref is measured as it would be without one, and says why.
    const fallback = await pickCommit(url, null, latest);
    return { ...fallback, reason: requestedRefNotUsed(choice.ref, fallback.reason), requested: false };
  }
  if (choice.source === "fleet-main-branch") {
    const found = await resolveRef(url, choice.ref);
    if (found) return { ...found, reason: choice.reason, requested: false };
    log(`${url} has no branch main; falling back to its scan`);
  }
  if (scanned) return { ...scanned, reason: chooseBenchmarkRef({ url, requestedRef: null, scanned, mainBranchApps: new Set() }).reason, requested: false };
  return { ...(await resolveHead(url)), reason: "the head of the default branch: no scan of it yet", requested: false };
}

/** Sets each Nextcloud setting with occ, one argument per part; throws with occ's reason when one fails. */
async function applyNextcloudConfig(project: string, entries: NextcloudConfigEntry[], workDir: string): Promise<void> {
  const output: string[] = [];
  for (const entry of entries) {
    const result = await occ(project, occArgs(entry));
    output.push(`occ ${occArgs(entry).join(" ")}: exit ${result.code} ${result.stdout.trim()} ${result.stderr.trim()}`);
    if (result.code !== 0) {
      await writeFile(path.join(workDir, "occ-nextcloud-config.log"), redactor.redact(output.join("\n")));
      throw new NotMeasured(`the Nextcloud setting ${describeNextcloudConfig([entry])} could not be set: ${redactor.redact(occFailureReason(`${result.stderr}\n${result.stdout}`))}`);
    }
  }
  await writeFile(path.join(workDir, "occ-nextcloud-config.log"), redactor.redact(output.join("\n")));
  if (entries.length > 0) log(`Nextcloud config: ${describeNextcloudConfig(entries)}`);
}

/** Where the runner mounts Nextcloud apps, as Nextcloud serves them: /custom_apps. */
const APPS_URL_DIR = "custom_apps";

/**
 * Puts OpenRegister's documented lean entry into a running Nextcloud: the
 * Apache rule in front of the root .htaccess (written by www-data through PHP,
 * the content in the environment), the switches, and the preflight conditions
 * of the minimal boot (lean.php present, the Host the load sends listed
 * literally in trusted_domains, a writable data directory). Throws NotMeasured
 * when one cannot be met.
 */
async function setupLeanEntry(project: string, workDir: string, host: string): Promise<NonNullable<Started["lean"]>> {
  const container = `${project}-nextcloud`;
  const output: string[] = [];
  const leanPhp = await docker(["exec", container, "test", "-f", `/var/www/html/${APPS_URL_DIR}/openregister/lean.php`]);
  output.push(`lean.php: exit ${leanPhp.code}`);
  if (leanPhp.code !== 0) {
    await writeFile(path.join(workDir, "lean-entry.log"), output.join("\n"));
    throw new NotMeasured(`the lean entry cannot be set up: this OpenRegister commit has no lean.php (/var/www/html/${APPS_URL_DIR}/openregister/lean.php).`);
  }
  const current = await docker(["exec", container, "cat", "/var/www/html/.htaccess"], { timeoutMs: PROBE_TIMEOUT_MS });
  const htaccess = withLeanRule(current.stdout, APPS_URL_DIR);
  const written = await docker(
    ["exec", "-e", "CGC_HTACCESS", "-u", "www-data", container, "php", "-r", 'exit(file_put_contents("/var/www/html/.htaccess", getenv("CGC_HTACCESS")) === false ? 1 : 0);'],
    { timeoutMs: PROBE_TIMEOUT_MS, env: { CGC_HTACCESS: htaccess } }
  );
  output.push(`.htaccess: read exit ${current.code}, write exit ${written.code} ${written.stderr.trim()}`);
  if (current.code !== 0 || written.code !== 0) {
    await writeFile(path.join(workDir, "lean-entry.log"), output.join("\n"));
    throw new NotMeasured("the lean entry cannot be set up: the root .htaccess could not be read or written.");
  }
  await applyNextcloudConfig(project, LEAN_ENTRY_SWITCHES, workDir);
  const trusted = await occ(project, ["config:system:get", "trusted_domains"]);
  let trustedDomain = `${host} listed`;
  if (!trustedDomainListed(trusted.stdout, host)) {
    const index = trusted.stdout.split("\n").filter((line) => line.trim()).length;
    const added = await occ(project, ["config:system:set", "trusted_domains", String(index), `--value=${host}`]);
    trustedDomain = `${host} added (exit ${added.code})`;
  }
  const dataDir = (await occ(project, ["config:system:get", "datadirectory"])).stdout.trim();
  const writable = dataDir ? (await docker(["exec", "-u", "www-data", container, "test", "-w", dataDir])).code === 0 : null;
  output.push(`trusted_domains: ${trusted.stdout.trim().replace(/\n/g, ", ")}; ${trustedDomain}`, `datadirectory ${dataDir || "unreadable"}: writable ${writable}`);
  await writeFile(path.join(workDir, "lean-entry.log"), redactor.redact(output.join("\n")));
  if (writable === false) throw new NotMeasured(`the lean entry cannot be set up: the data directory ${dataDir} is not writable for www-data.`);
  log(`lean entry: rule in .htaccess, ${describeNextcloudConfig(LEAN_ENTRY_SWITCHES)}, ${trustedDomain}, data directory writable ${writable}`);
  return {
    name: LEAN_ENTRY_VARIANT,
    rule: leanRewriteRule(APPS_URL_DIR),
    switches: LEAN_ENTRY_SWITCHES.map((entry) => `occ ${occArgs(entry).join(" ")}`),
    preflight: { leanPhp: true, trustedDomain, dataDirWritable: writable, fullStackRequest: "not yet" },
  };
}

/** A GET with a bearer token from the environment, with the response headers (curl -i). */
async function httpBearerHeaders(network: string, url: string, token: string): Promise<{ status: number; headers: Record<string, string>; body: string }> {
  const out = await docker([
    "run", "--rm", "--network", network, "-e", "CGC_BEARER", CURL_IMAGE, "-s", "-i", "-m", "30",
    "--variable", "%CGC_BEARER", "--expand-header", "Authorization: Bearer {{CGC_BEARER}}",
    "-H", "Accept: application/json", "-H", "Host: " + new URL(url).host, url,
  ], { timeoutMs: PROBE_TIMEOUT_MS, env: { CGC_BEARER: token } });
  return splitHttpResponse(out.stdout);
}

/** occ app:enable; on failure the whole output is kept in the work directory and the reason is the exception message. */
async function enableApp(project: string, appId: string, workDir: string): Promise<void> {
  const result = await docker(["exec", "-u", "www-data", `${project}-nextcloud`, "php", "occ", "app:enable", "--force", appId], {
    timeoutMs: OCC_TIMEOUT_MS,
  });
  await writeFile(path.join(workDir, `occ-enable-${appId}.log`), redactor.redact(`exit ${result.code}\n${result.stdout}\n${result.stderr}`));
  if (result.code !== 0) {
    const reason = redactor.redact(occFailureReason(`${result.stderr}\n${result.stdout}`));
    log(`occ app:enable ${appId} failed (exit ${result.code}): ${reason}`);
    throw new NotMeasured(`the deployment did not start: occ app:enable ${appId} failed (exit ${result.code}): ${reason}`);
  }
}

/**
 * Turns Nextcloud's rate limiter off: the seed and every virtual user run as
 * one user, so a per-user limit such as 300 creates a minute would answer 429
 * and time the limiter instead of the component.
 */
async function disableRateLimiter(project: string, workDir: string): Promise<void> {
  const result = await docker(
    ["exec", "-u", "www-data", `${project}-nextcloud`, "php", "occ", "config:system:set", "ratelimit.protection.enabled", "--value=false", "--type=boolean"],
    { timeoutMs: OCC_TIMEOUT_MS }
  );
  await writeFile(path.join(workDir, "occ-ratelimit.log"), redactor.redact(`exit ${result.code}\n${result.stdout}\n${result.stderr}`));
  if (result.code !== 0) throw new NotMeasured(`the deployment did not start: occ could not turn the rate limiter off (exit ${result.code}).`);
}

/**
 * Checks that the instance caches as intended (APCu local, Redis distributed
 * and locking), so every Nextcloud app is measured on the production setup
 * and not on a fallback the image chose.
 */
async function checkCaching(project: string, workDir: string): Promise<void> {
  const found: Record<string, string | null> = {};
  const output: string[] = [];
  for (const key of ["memcache.local", "memcache.distributed", "memcache.locking"]) {
    const result = await docker(["exec", "-u", "www-data", `${project}-nextcloud`, "php", "occ", "config:system:get", key], { timeoutMs: OCC_TIMEOUT_MS });
    found[key] = result.code === 0 ? result.stdout.trim() : null;
    output.push(`${key}: exit ${result.code} ${result.stdout.trim()} ${result.stderr.trim()}`);
  }
  await writeFile(path.join(workDir, "occ-caching.log"), redactor.redact(output.join("\n")));
  const wrong = cachingMismatches(found);
  if (wrong.length > 0) throw new NotMeasured(`the deployment did not start as intended: ${wrong.join("; ")}.`);
  log(`caching: ${Object.entries(found).map(([key, value]) => `${key} ${value}`).join(", ")}`);
}

/**
 * Creates an app password for the admin account once per run, so the load
 * logs in with a token as an API client should: Nextcloud then checks the
 * token instead of hashing the login password, and creates no session token
 * per request. The login password reaches occ through NC_PASS in the
 * environment.
 */
async function createAppPassword(project: string, workDir: string): Promise<ScenarioAuth> {
  const result = await docker(
    ["exec", "-e", "NC_PASS", "-u", "www-data", `${project}-nextcloud`, "php", "occ", "user:add-app-password", "--password-from-env", "--name", "cgc-benchmark", NEXTCLOUD_ADMIN.user],
    { timeoutMs: OCC_TIMEOUT_MS, env: { NC_PASS: NEXTCLOUD_ADMIN.password } }
  );
  const token = parseAppPassword(result.stdout);
  redactor.add(token);
  await writeFile(path.join(workDir, "occ-app-password.log"), redactor.redact(`exit ${result.code}\n${result.stdout}\n${result.stderr}`));
  if (result.code !== 0 || !token) {
    throw new NotMeasured(`the deployment did not start: occ user:add-app-password failed (exit ${result.code}); see occ-app-password.log.`);
  }
  return { type: "basic", user: NEXTCLOUD_ADMIN.user, password: token };
}

/** occ inside the Nextcloud container, as www-data. */
function occ(project: string, args: string[]): Promise<Run> {
  return docker(["exec", "-u", "www-data", `${project}-nextcloud`, "php", "occ", ...args], { timeoutMs: OCC_TIMEOUT_MS });
}

/** Disables the shipped apps the runner does not want in the request path (NEXTCLOUD_DISABLED_APPS). */
async function disableApps(project: string, workDir: string): Promise<void> {
  const output: string[] = [];
  for (const app of NEXTCLOUD_DISABLED_APPS) {
    const result = await occ(project, ["app:disable", app]);
    output.push(`app:disable ${app}: exit ${result.code} ${result.stdout.trim()} ${result.stderr.trim()}`);
  }
  await writeFile(path.join(workDir, "occ-disable.log"), redactor.redact(output.join("\n")));
}

/**
 * Reads every deployment lever back from the running instance (apps
 * disabled, the database behind PgBouncer in the intended pool mode with
 * traffic through it, the OPcache sizes PHP loaded) and stops the run when one
 * is not in effect.
 */
async function checkLevers(project: string, workDir: string): Promise<void> {
  const admin = (command: string) =>
    docker(
      ["exec", "-e", "PGPASSWORD", `${project}-db`, "psql", "-h", "pgbouncer", "-U", "nextcloud", "-d", "pgbouncer", "-A", "-F", "|", "-P", "footer=off", "-c", command],
      { timeoutMs: PROBE_TIMEOUT_MS, env: { PGPASSWORD: "nextcloud" } }
    );
  const php = `echo json_encode(array_combine($k = ["opcache.enable", "opcache.memory_consumption", "opcache.max_accelerated_files", "opcache.interned_strings_buffer"], array_map("ini_get", $k)));`;
  const [appList, dbhost, config, pools, opcache] = await Promise.all([
    occ(project, ["app:list", "--output=json"]),
    occ(project, ["config:system:get", "dbhost"]),
    admin("SHOW CONFIG"),
    admin("SHOW POOLS"),
    docker(["exec", "-u", "www-data", `${project}-nextcloud`, "php", "-r", php], { timeoutMs: PROBE_TIMEOUT_MS }),
  ]);
  const found = {
    appList: appList.stdout,
    dbhost: dbhost.stdout,
    pgbouncerConfig: config.stdout,
    pgbouncerPools: pools.stdout,
    opcache: opcache.stdout,
  };
  await writeFile(
    path.join(workDir, "levers.log"),
    redactor.redact(
      [
        `dbhost: exit ${dbhost.code} ${dbhost.stdout.trim()}`,
        `SHOW CONFIG: exit ${config.code}\n${config.stdout}${config.stderr}`,
        `SHOW POOLS: exit ${pools.code}\n${pools.stdout}${pools.stderr}`,
        `opcache: exit ${opcache.code} ${opcache.stdout.trim()} ${opcache.stderr.trim()}`,
        `app:list: exit ${appList.code}\n${appList.stdout.slice(0, 4000)}`,
      ].join("\n")
    )
  );
  const wrong = leverMismatches(found);
  if (wrong.length > 0) throw new NotMeasured(`the deployment did not start as intended: ${wrong.join("; ")}.`);
  log(`levers: ${nextcloudLeversDetail()}; checked (dbhost ${dbhost.stdout.trim()}, opcache ${opcache.stdout.trim()})`);
}

/** A request from inside the network with a body; the body goes to curl through the environment, never on the command line. */
async function httpPost(network: string, url: string, auth: string, body: string): Promise<{ status: number; body: string }> {
  const out = await docker([
    "run", "--rm", "--network", network, "-e", "CGC_LOGIN", "-e", "CGC_BODY", CURL_IMAGE, "-s", "-m", "30",
    "--variable", "%CGC_LOGIN", "--expand-user", "{{CGC_LOGIN}}", "--variable", "%CGC_BODY", "--expand-data", "{{CGC_BODY}}",
    "-H", "OCS-APIRequest: true", "-H", "Accept: application/json", "-H", "Content-Type: application/json",
    "-H", "Host: " + new URL(url).host, "-w", "\n%{http_code}", url,
  ], { timeoutMs: PROBE_TIMEOUT_MS, env: { CGC_LOGIN: auth, CGC_BODY: body } });
  const lines = out.stdout.trimEnd().split("\n");
  return { status: Number(lines.pop()) || 0, body: lines.join("\n") };
}

/** A GET with a bearer token from the environment; also answers the probe container's own address. */
async function httpBearer(network: string, url: string, token: string): Promise<{ status: number; body: string; address: string }> {
  const out = await docker([
    "run", "--rm", "--network", network, "-e", "CGC_BEARER", CURL_IMAGE, "-s", "-m", "30",
    "--variable", "%CGC_BEARER", "--expand-header", "Authorization: Bearer {{CGC_BEARER}}",
    "-H", "Accept: application/json", "-H", "Host: " + new URL(url).host, "-w", "\n%{local_ip}\n%{http_code}", url,
  ], { timeoutMs: PROBE_TIMEOUT_MS, env: { CGC_BEARER: token } });
  const lines = out.stdout.trimEnd().split("\n");
  const status = Number(lines.pop()) || 0;
  const address = lines.pop() ?? "";
  return { status, body: lines.join("\n"), address };
}

/**
 * Creates the OpenRegister JWT consumer the load logs in with (one call with
 * the app password) and proves OpenRegister checks its tokens: one signed
 * with the secret is accepted, one signed with another secret is refused.
 * The refusal counts as a failed login for the probe's address in Nextcloud's
 * brute-force protection, which is reset again so no later request is slowed.
 * Returns the login, or the reason the consumer cannot be used.
 */
async function createJwtConsumer(project: string, network: string, appPassword: ScenarioAuth, workDir: string): Promise<{ auth: ScenarioAuth } | { reason: string }> {
  if (appPassword.type !== "basic") return { reason: "no app password to create the consumer with" };
  const secret = randomBytes(JWT_SECRET_BYTES).toString("hex");
  redactor.add(secret);
  const api = "http://nextcloud/index.php/apps/openregister/api";
  const created = await httpPost(network, `${api}/consumers`, `${appPassword.user}:${appPassword.password}`, JSON.stringify(jwtConsumerRequest(secret, NEXTCLOUD_ADMIN.user)));
  const now = Math.floor(Date.now() / 1000);
  const good = created.status === 201 || created.status === 200
    ? await httpBearer(network, `${api}/registers?_limit=1`, signHs256Jwt(JWT_CONSUMER_NAME, secret, now))
    : null;
  const wrong = good ? await httpBearer(network, `${api}/registers?_limit=1`, signHs256Jwt(JWT_CONSUMER_NAME, randomBytes(JWT_SECRET_BYTES).toString("hex"), now)) : null;
  const reset = wrong?.address ? await occ(project, ["security:bruteforce:reset", wrong.address]) : null;
  await writeFile(
    path.join(workDir, "jwt-consumer.log"),
    redactor.redact(
      [
        `POST /consumers: HTTP ${created.status} ${created.body.slice(0, 600)}`,
        good ? `GET /registers with the consumer's JWT: HTTP ${good.status} ${good.body.slice(0, 300)}` : "",
        wrong ? `GET /registers with a JWT signed with another secret from ${wrong.address}: HTTP ${wrong.status} ${wrong.body.slice(0, 300)}` : "",
        reset ? `security:bruteforce:reset ${wrong?.address}: exit ${reset.code} ${reset.stdout.trim()} ${reset.stderr.trim()}` : "",
      ].filter(Boolean).join("\n")
    )
  );
  if (!good || !wrong) return { reason: `POST /index.php/apps/openregister/api/consumers answered HTTP ${created.status}: ${redactor.redact(created.body).replace(/\s+/g, " ").slice(0, 200)}` };
  const failure = jwtProbeFailure(good, wrong);
  if (failure) return { reason: redactor.redact(failure) };
  if (reset && reset.code !== 0) return { reason: `occ security:bruteforce:reset failed (exit ${reset.code}) after the refused probe` };
  return { auth: jwtConsumerAuth(secret) };
}

/** The PHP sessions Nextcloud holds in Redis, or null when they cannot be counted. */
async function sessionKeys(project: string): Promise<number | null> {
  const result = await docker(["exec", `${project}-redis`, "redis-cli", "--scan", "--pattern", "PHPREDIS_SESSION:*"], { timeoutMs: PROBE_TIMEOUT_MS });
  return result.code === 0 ? countSessionKeys(result.stdout) : null;
}

/**
 * The limits the Nextcloud deployment runs with, read from the running
 * containers: Apache's MPM settings as the image ships them, PHP's
 * memory_limit, PgBouncer's pool sizes and Postgres' max_connections.
 */
async function readServerLimits(project: string, workDir: string): Promise<string> {
  const env = { PGPASSWORD: "nextcloud" };
  const [apacheV, mpmConf, memory, pgbouncer, maxConnections] = await Promise.all([
    docker(["exec", `${project}-nextcloud`, "apache2ctl", "-V"], { timeoutMs: PROBE_TIMEOUT_MS }),
    docker(["exec", `${project}-nextcloud`, "sh", "-c", "cat /etc/apache2/mods-enabled/mpm_*.conf"], { timeoutMs: PROBE_TIMEOUT_MS }),
    docker(["exec", "-u", "www-data", `${project}-nextcloud`, "php", "-r", 'echo ini_get("memory_limit");'], { timeoutMs: PROBE_TIMEOUT_MS }),
    docker(["exec", "-e", "PGPASSWORD", `${project}-db`, "psql", "-h", "pgbouncer", "-U", "nextcloud", "-d", "pgbouncer", "-A", "-F", "|", "-P", "footer=off", "-c", "SHOW CONFIG"], { timeoutMs: PROBE_TIMEOUT_MS, env }),
    docker(["exec", "-e", "PGPASSWORD", `${project}-db`, "psql", "-U", "nextcloud", "-d", "nextcloud", "-At", "-c", "SHOW max_connections"], { timeoutMs: PROBE_TIMEOUT_MS, env }),
  ]);
  await writeFile(
    path.join(workDir, "server-limits.log"),
    redactor.redact(
      [
        `apache2ctl -V: exit ${apacheV.code}\n${apacheV.stdout}${apacheV.stderr}`,
        `mpm_*.conf: exit ${mpmConf.code}\n${mpmConf.stdout}${mpmConf.stderr}`,
        `memory_limit: exit ${memory.code} ${memory.stdout} ${memory.stderr}`,
        `SHOW CONFIG: exit ${pgbouncer.code}\n${pgbouncer.stdout}${pgbouncer.stderr}`,
        `max_connections: exit ${maxConnections.code} ${maxConnections.stdout} ${maxConnections.stderr}`,
      ].join("\n")
    )
  );
  const mpm = parseApacheMpm(apacheV.stdout, mpmConf.stdout);
  return describeServerLimits({
    mpm: mpm.mpm,
    mpmDirectives: mpm.directives,
    phpMemoryLimit: memory.code === 0 ? memory.stdout.trim() : null,
    pgbouncer: parsePgbouncerLimits(pgbouncer.stdout),
    postgresMaxConnections: maxConnections.code === 0 ? maxConnections.stdout.trim() : null,
  });
}

/**
 * The limits the run ran into: per container of the project (also stopped
 * ones) whether it was OOM-killed, how many processes its cgroup killed for
 * memory, its restarts, whether it stopped during the load, and the limits its
 * log names from the start of the load on.
 */
async function readRunLimits(project: string, loadStartMs: number, levels: LevelStats[], workDir: string): Promise<RunLimits> {
  const ids = (await docker(["ps", "-aq", "--no-trunc", "--filter", `label=com.docker.compose.project=${project}`])).stdout.split("\n").filter(Boolean);
  if (ids.length === 0) return { containers: [], logEvents: [], causes: namedCauses([], [], levels) };
  const oomKillEvents: Record<string, number | null> = {};
  for (const id of ids) {
    // cgroup v2 with the systemd driver (GitHub's runners), else the cgroupfs layout.
    const events = (await readText(`/sys/fs/cgroup/system.slice/docker-${id}.scope/memory.events`)) ?? (await readText(`/sys/fs/cgroup/docker/${id}/memory.events`));
    oomKillEvents[id] = events === null ? null : parseOomKills(events);
  }
  const inspected = await docker(["inspect", ...ids]);
  const containers = parseContainerStates(inspected.stdout, loadStartMs, oomKillEvents);
  const logEvents: LogLimitEvent[] = [];
  const since = new Date(loadStartMs).toISOString();
  const logLines: string[] = [];
  for (const container of containers) {
    const logs = await docker(["logs", "--since", since, container.name], { timeoutMs: PROBE_TIMEOUT_MS });
    const found = scanLogForLimits(container.name, redactor.redact(`${logs.stdout}\n${logs.stderr}`));
    logEvents.push(...found);
    logLines.push(`${container.name}: ${JSON.stringify(container)} ${found.map((event) => `${event.limit} x${event.count}`).join(", ")}`);
  }
  await writeFile(path.join(workDir, "run-limits.log"), logLines.join("\n"));
  return { containers, logEvents, causes: namedCauses(containers, logEvents, levels) };
}

async function startNextcloudApp(
  appId: string,
  dir: string,
  workDir: string,
  project: string,
  choice: ScenarioChoice,
  dependencies: DependencyCheckout[],
  nextcloudConfig: NextcloudConfigEntry[] = [],
  leanEntry = false
): Promise<Started> {
  await composerInstall(appId, dir, project, path.join(path.dirname(workDir), "composer-cache"));
  const composeFile = path.join(workDir, "nextcloud.compose.yml");
  const [subnet] = freeSubnets(await usedSubnets(), project, 1);
  const opcacheFile = path.join(workDir, "opcache.ini");
  await writeFile(opcacheFile, opcacheIni(), { mode: 0o644 });
  await writeFile(composeFile, nextcloudCompose(appId, dir, project, DEFAULT_LIMITS, subnet, dependencies, opcacheFile));
  const compose = (args: string[], options: RunOptions = {}) => docker(["compose", "-p", project, "-f", composeFile, ...args], options);
  const network = `${project}-default`;
  const down = async () => void (await compose(["down", "-v", "--remove-orphans"], { timeoutMs: COMPOSE_UP_TIMEOUT_MS }));
  const started = Date.now();
  let auth: ScenarioAuth | undefined;
  let setupAuth: ScenarioAuth | undefined;
  let authDescription: string | undefined;
  let lean: Started["lean"];
  try {
    await must(compose(["up", "-d"], { timeoutMs: COMPOSE_UP_TIMEOUT_MS }), "docker compose up");
    await waitFor("Nextcloud installation", async () => /"installed":true/.test((await httpStatus(network, "http://nextcloud/status.php")).body));
    await disableRateLimiter(project, workDir);
    await checkCaching(project, workDir);
    await disableApps(project, workDir);
    for (const dep of dependencies) await enableApp(project, dep.appId, workDir);
    await enableApp(project, appId, workDir);
    await applyNextcloudConfig(project, nextcloudConfig, workDir);
    if (leanEntry) lean = await setupLeanEntry(project, workDir, "nextcloud");
    const health = `http://nextcloud${choice.scenario.healthPath}`;
    await waitFor(`${health} to answer`, async () => choice.scenario.healthStatus.includes((await httpStatus(network, health)).status));
    await checkLevers(project, workDir);
    setupAuth = await createAppPassword(project, workDir);
    auth = setupAuth;
    authDescription = describeNextcloudAuth(false, NEXTCLOUD_ADMIN.user);
    if (usesJwtConsumer(choice.scenario.id)) {
      const consumer = await createJwtConsumer(project, network, setupAuth, workDir);
      if ("auth" in consumer) {
        auth = consumer.auth;
        authDescription = describeNextcloudAuth(true, NEXTCLOUD_ADMIN.user);
      } else {
        if (lean) throw new NotMeasured(`the lean entry serves consumer JWTs only, and the OpenRegister JWT consumer cannot be used: ${consumer.reason}`);
        log(`the OpenRegister JWT consumer cannot carry the load, falling back to the app password: ${consumer.reason}`);
        authDescription = describeNextcloudAuth(false, NEXTCLOUD_ADMIN.user, consumer.reason);
      }
    }
    // The consumer's probe was a normal OpenRegister request after every app was enabled: it records the listener manifest.
    if (lean) lean.preflight.fullStackRequest = "GET /index.php/apps/openregister/api/registers with the consumer JWT after the apps were enabled (the consumer probe)";
  } catch (error) {
    await down();
    throw error;
  }
  return {
    project,
    network,
    baseUrl: "http://nextcloud",
    startupSeconds: Math.round((Date.now() - started) / 1000),
    deployment: {
      path: "nextcloud-app",
      detail: `${NEXTCLOUD_IMAGE} with ${NEXTCLOUD_DB_IMAGE}, APCu local cache, Redis (${NEXTCLOUD_REDIS_IMAGE}) distributed cache and file locking, ${nextcloudLeversDetail()}, app ${appId} from the checkout (composer install --no-dev), enabled with occ, rate limiter off${
        dependencies.length > 0
          ? ` after ${dependencies.map((dep) => `${dep.appId} ${dep.ref ? `${dep.ref} ` : ""}${dep.commit.slice(0, 12)}`).join(", ")}`
          : ""
      }${nextcloudConfig.length > 0 ? `, Nextcloud config: ${describeNextcloudConfig(nextcloudConfig)}` : ""}${
        lean ? `, ${LEAN_ENTRY_VARIANT}: ${lean.rule.join(" / ")} in the root .htaccess; ${lean.switches.join("; ")}` : ""
      }`,
      images: [NEXTCLOUD_IMAGE, NEXTCLOUD_DB_IMAGE, NEXTCLOUD_PGBOUNCER_IMAGE, NEXTCLOUD_REDIS_IMAGE],
    },
    auth,
    setupAuth,
    authDescription,
    sessions: () => sessionKeys(project),
    serverLimits: () => readServerLimits(project, workDir),
    ...(lean ? { lean } : {}),
    down,
  };
}

async function startCompose(file: string, dir: string, workDir: string, project: string, choice: ScenarioChoice, commit: string): Promise<Started> {
  const composePath = path.join(dir, file);
  const config = JSON.parse(
    await must(docker(["compose", "-p", project, "-f", composePath, "config", "--format", "json"], { cwd: path.dirname(composePath) }), "docker compose config")
  ) as ComposeConfig;
  const api = pickApiService(config);
  if (!api) throw new NotMeasured(`no service in ${file} publishes a port the API could be on.`);

  // Built services get an image name of their own, so sibling services that share the image run the commit's build.
  const renamed: Record<string, string> = {};
  for (const [name, service] of Object.entries(config.services)) {
    if (service.build !== undefined && service.image) {
      renamed[service.image] = `${project}-${name.replace(/[^a-z0-9-]/gi, "-")}:${commit.slice(0, 12)}`.toLowerCase();
    }
  }
  const images = Object.fromEntries(
    Object.entries(config.services).flatMap(([name, service]) =>
      service.image && renamed[service.image] ? [[name, renamed[service.image]]] : []
    )
  );
  // Every pulled image must have a build for this machine's architecture; emulation would time the emulator.
  const arch = dockerArch(process.arch);
  const builds: Record<string, UpstreamBuild> = {};
  for (const [name, service] of Object.entries(config.services)) {
    if (images[name] || !service.image) continue;
    const inspected = await docker(["manifest", "inspect", "--verbose", service.image], { timeoutMs: PROBE_TIMEOUT_MS });
    if (inspected.code !== 0) {
      log(`could not read the manifest of ${service.image} (exit ${inspected.code}); pulling it as it is`);
      continue;
    }
    let architectures: string[] = [];
    try {
      architectures = manifestArchitectures(JSON.parse(inspected.stdout));
    } catch {
      continue;
    }
    if (architectures.includes(arch)) continue;
    const source = await upstreamSource(service.image, workDir);
    if (!source) {
      throw new NotMeasured(`no ${arch} image: service ${name} runs ${service.image}, which is published for ${architectures.join(", ") || "no linux architecture"} only, and the runner does not emulate.`);
    }
    builds[name] = source;
    images[name] = `${project}-${name.replace(/[^a-z0-9-]/gi, "-")}-source:${arch}`.toLowerCase();
    log(`${service.image} has no ${arch} image; building it from ${source.repo} ${source.dir}${source.substitution ? ` (${source.substitution})` : ""}`);
  }
  const overrideFile = path.join(workDir, "benchmark.override.yml");
  const networkNames = Object.keys(config.networks ?? {}).sort();
  const free = freeSubnets(await usedSubnets(), project, networkNames.length);
  const subnets = Object.fromEntries(networkNames.map((name, index) => [name, free[index]]));
  await writeFile(
    overrideFile,
    composeOverride(config, project, DEFAULT_LIMITS, { environment: extraEnvironment(choice, config, api.service), images, subnets })
  );

  const compose = (args: string[]) =>
    docker(["compose", "-p", project, "-f", composePath, "-f", overrideFile, ...args], { cwd: path.dirname(composePath) });
  const down = async () => {
    await compose(["down", "-v", "--remove-orphans"]);
    for (const image of new Set([...Object.values(renamed), ...Object.keys(builds).map((name) => images[name])])) await docker(["image", "rm", image]);
  };
  const networkKey = Object.keys(config.services[api.service].networks ?? {})[0] ?? "default";
  const network = `${project}-${networkKey}`;
  try {
    // Each upstream image is built on its own first, so a failure there is not hidden behind the compose build it would cancel.
    for (const [name, source] of Object.entries(builds)) {
      log(`building ${source.image} for ${arch} from ${source.repo} ${source.dir}`);
      await logged(docker(["build", "-t", images[name], path.join(source.checkout, source.dir)], { timeoutMs: COMPOSE_UP_TIMEOUT_MS }), workDir, `build-${name}.log`, `docker build of ${source.image}`);
    }
    if (Object.keys(renamed).length > 0) {
      log(`building ${Object.keys(renamed).length} image(s) at ${commit.slice(0, 12)}`);
      await logged(compose(["build", ...Object.keys(config.services).filter((name) => config.services[name].build !== undefined)]), workDir, "compose-build.log", "docker compose build");
    }
    const toPull = Object.keys(config.services).filter((name) => !images[name]);
    if (toPull.length > 0) await logged(compose(["pull", "--quiet", ...toPull]), workDir, "compose-pull.log", "docker compose pull");
  } catch (error) {
    await down();
    throw new NotMeasured(`the deployment in ${file} could not be built or pulled: ${(error as Error).message.slice(0, 1500)}`);
  }
  const baseUrl = `http://${api.service}:${api.port}`;
  const started = Date.now();
  try {
    await must(compose(["up", "-d"]), "docker compose up");
    const health = `${baseUrl}${choice.scenario.healthPath}`;
    await waitFor(`${health} to answer`, async () => choice.scenario.healthStatus.includes((await httpStatus(network, health)).status));
  } catch (error) {
    await down();
    throw new NotMeasured(`the deployment in ${file} did not become healthy: ${(error as Error).message.slice(0, 300)}`);
  }
  const listed = await compose(["images", "--format", "json"]);
  let imageList: string[] = [];
  try {
    imageList = (JSON.parse(listed.stdout) as Array<{ Repository: string; Tag: string; ID: string }>).map(
      (image) => `${image.Repository}:${image.Tag}@${image.ID.replace(/^sha256:/, "").slice(0, 12)}`
    );
  } catch {
    // An older compose prints no JSON; the images are then not listed.
  }
  return {
    project,
    network,
    baseUrl,
    startupSeconds: Math.round((Date.now() - started) / 1000),
    deployment: {
      path: "repository-compose",
      detail: `${file} from the repository, services with a build section built at the commit${
        Object.keys(builds).length > 0
          ? `, ${Object.entries(builds).map(([name, source]) => `${name} built for ${arch} from ${source.repo} ${source.dir} at ${source.commit.slice(0, 12)} (${source.image} has no ${arch} image${source.substitution ? `; ${source.substitution}` : ""})`).join(", ")}`
          : ""
      }, API on ${api.service}:${api.port}, ${arch}`,
      images: [...new Set(imageList)].sort(),
    },
    down,
  };
}

class NotMeasured extends Error {}

/**
 * Runs a docker command and keeps its whole output, redacted, in the work
 * directory (the logs artifact); on failure the error carries the last lines
 * that say why.
 */
async function logged(result: Promise<Run>, workDir: string, logFile: string, what: string): Promise<string> {
  const done = await result;
  const output = redactor.redact(`exit ${done.code}\n${done.stdout}\n${done.stderr}`);
  await writeFile(path.join(workDir, logFile), output);
  if (done.code !== 0) {
    const lines = output.split("\n").filter((line) => line.trim() && !/obsolete/.test(line));
    const errors = lines.filter((line) => /error|failed|denied|not found|no such/i.test(line));
    const why = (errors.length > 0 ? errors : lines).slice(-12).join(" ").slice(-1200);
    throw new Error(`${what} failed (exit ${done.code}), see ${logFile}: ${why}`);
  }
  return done.stdout;
}

type UpstreamBuild = SourceBuild & { checkout: string; commit: string };

/** The upstream Dockerfile directory for an image, from a fresh clone of its repository; null when the runner knows none. */
async function upstreamSource(image: string, workDir: string): Promise<UpstreamBuild | null> {
  const repo = upstreamRepoFor(image);
  if (!repo) return null;
  const checkout = path.join(workDir, "upstream", repo.replace(/^https?:\/\//, "").replace(/[^A-Za-z0-9]+/g, "-"));
  await rm(checkout, { recursive: true, force: true });
  await must(run("git", ["clone", "-q", "--depth", "1", repo, checkout]), `git clone ${repo}`);
  const dirs = (await must(run("git", ["ls-tree", "-d", "--name-only", "HEAD"], { cwd: checkout }), "git ls-tree")).split("\n").filter(Boolean);
  const chosen = sourceBuildFor(image, dirs);
  if (!chosen) return null;
  const commit = (await must(run("git", ["rev-parse", "HEAD"], { cwd: checkout }), "git rev-parse")).trim();
  return { ...chosen, checkout, commit };
}

/**
 * Calls each endpoint of a generic read once before the load and logs what
 * it answers. Nothing is seeded for a generic read, so only the endpoints that
 * answer 2xx with JSON holding data are loaded; when none does, the load would
 * time errors, empty answers or a proxy or login page: the run is not measured.
 */
async function probeGenericRead(
  url: string,
  started: Started,
  paths: string[],
  auth: ScenarioAuth
): Promise<{ load: string[]; skipped: SkippedEndpoint[] }> {
  const basic = auth.type === "basic" ? `${auth.user}:${auth.password}` : undefined;
  const headers = auth.type === "basic" ? ["OCS-APIRequest: true", "Accept: application/json"] : ["Accept: application/json"];
  const answers: Array<{ path: string; status: number; body: string }> = [];
  for (const endpoint of paths) {
    const answer = await httpStatus(started.network, `${started.baseUrl}${endpoint}`, basic, headers);
    answers.push({ path: endpoint, ...answer });
    log(`${url}: probe ${endpoint}: HTTP ${answer.status}, ${answer.body.length} bytes: ${answer.body.replace(/\s+/g, " ").slice(0, 120)}`);
  }
  if (answers.length > 0 && answers.every((answer) => answer.status === 401 || answer.status === 403)) {
    throw new NotMeasured(
      auth.type === "none"
        ? `every endpoint of the generic read answered ${[...new Set(answers.map((answer) => answer.status))].join("/")} and the repository's development configuration (setup_configuration) has no API credential (a token or a ZGW client) to log in with.`
        : `every endpoint of the generic read answered ${[...new Set(answers.map((answer) => answer.status))].join("/")} with the credential from the repository's development configuration (${describeAuth(auth)}).`
    );
  }
  const split = splitProbedEndpoints(answers);
  if (split.load.length === 0) {
    throw new NotMeasured(
      `no endpoint of the generic read answered 2xx with JSON holding data (${split.skipped.map((skip) => `${skip.path}: ${skip.reason}`).join(", ")}); nothing is seeded for a generic read, so the run would time errors or empty answers.`
    );
  }
  for (const skip of split.skipped) log(`${url}: leaving ${skip.path} out of the load: ${skip.reason}`);
  return split;
}

/**
 * The schemas of the app's own register the seed can use, read from
 * OpenRegister after the app is enabled: the register its configuration
 * defines, imported by the app on enable, and that register's schemas as
 * OpenRegister holds them, so fragments merged at import time count.
 */
async function appObjectCandidates(
  url: string,
  started: Started,
  register: NonNullable<ScenarioChoice["register"]>,
  auth: ScenarioAuth
): Promise<{ candidates: ObjectCandidate[]; rejected: RejectedSchema[] }> {
  const basic = auth.type === "basic" ? `${auth.user}:${auth.password}` : undefined;
  const headers = ["OCS-APIRequest: true", "Accept: application/json"];
  const api = `${started.baseUrl}/index.php/apps/openregister/api`;
  const get = async (endpoint: string): Promise<unknown> => {
    const answer = await httpStatus(started.network, `${api}${endpoint}`, basic, headers);
    if (answer.status !== 200) throw new Error(`GET ${endpoint}: HTTP ${answer.status} ${answer.body.slice(0, 200)}`);
    return JSON.parse(answer.body) as unknown;
  };
  const registers = listItems(await get("/registers?_limit=1000")) as LiveRegister[];
  const live = findLiveRegister(registers, register.slug);
  if (!live) {
    throw new NotMeasured(
      `the app did not import its register ${register.slug} (${register.config}) into OpenRegister on enable; OpenRegister holds ${registers.map((entry) => entry.slug).join(", ") || "no registers"}.`
    );
  }
  const schemas = listItems(await get(`/registers/${live.id}/schemas`)) as LiveSchema[];
  const found = objectCandidates(live, schemas);
  log(`${url}: register ${register.slug} (id ${live.id}) has ${schemas.length} schemas; candidates ${found.candidates.map((c) => `${c.schemaSlug} (${c.propertyCount} properties, search on ${c.searchField})`).join(", ") || "none"}`);
  for (const skip of found.rejected) log(`${url}: schema ${skip.schema} left out: ${skip.reason}`);
  if (found.candidates.length === 0) {
    throw new NotMeasured(`no schema of the register ${register.slug} has required properties the runner can generate (${found.rejected.map((r) => `${r.schema}: ${r.reason}`).join("; ").slice(0, 600)}).`);
  }
  return found;
}

interface K6Result {
  summary: unknown;
  peakMb: number | null;
  /** k6's CPU and the host's while it ran */
  cpu: CpuSample[];
  /** When the scenarios began (the end of setup), epoch ms; null when the log does not say */
  scenariosStartMs: number | null;
  /** k6's own output, for the lines the script logs (such as the lean reason slots) */
  log: string;
}

/** Samples the k6 container's CPU (docker stats) and the host's (/proc/stat) about once a second until stopped. */
function sampleCpu(container: string): { stop: () => Promise<CpuSample[]> } {
  const samples: CpuSample[] = [];
  let sampling = true;
  const loop = (async () => {
    let previous = parseProcStat((await readText("/proc/stat")) ?? "");
    while (sampling) {
      const stats = await docker(["stats", "--no-stream", "--format", "{{.CPUPerc}}", container], { timeoutMs: 15_000 });
      const now = parseProcStat((await readText("/proc/stat")) ?? "");
      samples.push({
        at: Date.now(),
        k6Cores: stats.code === 0 ? parseCpuPercent(stats.stdout) : null,
        hostBusy: previous && now ? hostBusyBetween(previous, now) : null,
      });
      previous = now;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  })();
  return {
    stop: async () => {
      sampling = false;
      await loop;
      return samples;
    },
  };
}

async function k6(started: Started, workDir: string, env: Record<string, string>, label: string): Promise<K6Result> {
  const outDir = path.join(workDir, `k6-${label}`);
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });
  const name = `${started.project}-k6-${label}`;
  const variables = { ...env, BASE_URL: started.baseUrl, SEED: DATASET_SEED };
  let peakMb: number | null = null;
  let sampling = true;
  const sampler = (async () => {
    while (sampling) {
      const mb = await memoryMb(started.project);
      if (mb !== null) peakMb = Math.max(peakMb ?? 0, mb);
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  })();
  const cpu = sampleCpu(name);
  // 2 GB: up to 400 virtual users in a capacity step.
  const result = await docker([
    "run", "--rm", "--name", name, "--network", started.network, "--cpus", "2", "--memory", "2g",
    "-u", `${process.getuid?.() ?? 0}`,
    "-v", `${path.join(HERE, "k6")}:/scripts:ro`, "-v", `${outDir}:/out`,
    // Values go through the environment, so a login never appears on the command line.
    ...Object.keys(variables).flatMap((key) => ["-e", key]),
    K6_IMAGE, "run", "--quiet", "--no-color", "--summary-export=/out/export.json", "/scripts/main.js",
  ], { env: variables });
  sampling = false;
  await sampler;
  const cpuSamples = await cpu.stop();
  await writeFile(path.join(workDir, `k6-${label}.log`), redactor.redact(`${result.stdout}\n${result.stderr}`));
  // k6 can fail to run handleSummary on a loaded host; the summary export then still has the figures.
  const summary = (await readText(path.join(outDir, "summary.json"))) ?? (await readText(path.join(outDir, "export.json")));
  if (!summary) throw new Error(`k6 ${label} wrote no summary (exit ${result.code}): ${redactor.redact(result.stderr).trim().slice(-600)}`);
  const output = `${result.stdout}\n${result.stderr}`;
  return { summary: JSON.parse(summary), peakMb, cpu: cpuSamples, scenariosStartMs: scenariosStart(output), log: output };
}

/**
 * The capacity steps: the operation mix at a fixed arrival rate per step,
 * CAPACITY_STEPS from low to high, each its own k6 run, until a step misses
 * the bar. Each step creates objects with numbers of its own.
 */
async function capacitySteps(url: string, started: Started, workDir: string, common: Record<string, string>, ctx: string, operations: number): Promise<CapacityResult> {
  const steps: CapacityStep[] = [];
  for (const [index, target] of CAPACITY_STEPS.entries()) {
    const vus = capacityVus(target, operations);
    const result = await k6(
      started,
      workDir,
      {
        ...common,
        MODE: "rate",
        CTX: ctx,
        RATE: String(target),
        DURATION: String(CAPACITY_STEP_SECONDS),
        PRE_VUS: String(vus.preAllocated),
        MAX_VUS: String(vus.max),
        CREATE_OFFSET: String((100 + index) * 1_000_000),
        ...(started.lean ? { LEAN_ENTRY: "1" } : {}),
      },
      `rate${target}`
    );
    const phase = `rate${target}`;
    const stats = parsePhase(result.summary, phase, CAPACITY_STEP_SECONDS);
    if (!stats) {
      log(`${url}: capacity step ${target} req/s measured no request; stopping the steps`);
      break;
    }
    const start = result.scenariosStartMs;
    const k6Cpu = start !== null ? cpuInWindow(result.cpu, start, start + CAPACITY_STEP_SECONDS * 1000) : undefined;
    const step = judgeStep(target, { ...stats, ...(k6Cpu ? { k6Cpu } : {}) }, droppedIterations(result.summary, phase));
    steps.push(step);
    log(
      `${url}: capacity step ${target} req/s: reached ${step.throughput} req/s, worst p95 ${Math.round(step.worstOperationP95Ms)} ms, ${(step.errorRate * 100).toFixed(2)}% errors, ${step.droppedIterations} dropped, k6 ${k6Cpu?.meanCores ?? "?"} cores: ${step.passed ? "passed" : `broke on ${step.broke.join(", ")}`}`
    );
    if (!step.passed) break;
    await new Promise((resolve) => setTimeout(resolve, PHASE_PAUSE_SECONDS * 1000));
  }
  return capacityFrom(steps);
}

interface Plan {
  deployment?: Exclude<DeploymentChoice, { path: null }>;
  /** Nextcloud apps to install and enable before the app */
  dependencies?: string[];
  choice?: ScenarioChoice;
  auth?: ScenarioAuth;
  scenario?: NonNullable<BenchmarkRun["scenario"]>;
  notMeasured: string | null;
}

/** How the runner would start and load a repository, or why it cannot, from its file tree. */
async function planFor(tree: string[], read: (file: string) => Promise<string | null>): Promise<Plan> {
  const deployment = chooseDeployment(tree, tree.includes("appinfo/info.xml") ? await read("appinfo/info.xml") : null);
  const openApiFiles = await Promise.all(
    findOpenApiFiles(tree).slice(0, 25).map(async (file) => ({ path: file, document: parseDocument(await read(file)) }))
  );
  const appId = deployment.path === "nextcloud-app" ? deployment.appId : null;
  const registerConfigs = appId
    ? findAppRegisterConfigs(
        await Promise.all(registerConfigCandidates(tree).map(async (file) => ({ path: file, document: parseJson(await read(file)) }))),
        appId
      )
    : [];
  const choice = chooseScenario(openApiFiles, appId, registerConfigs);
  if (deployment.path === null) return { notMeasured: deployment.reason };
  const dependencies =
    deployment.path === "nextcloud-app"
      ? requiredNextcloudApps(await read("appinfo/info.xml"), tree.includes("src/manifest.json") ? await read("src/manifest.json") : null, deployment.appId)
      : [];
  // The app's own register lives in OpenRegister, also when the app declares OpenRegister optional.
  if (choice?.register && !dependencies.includes("openregister")) dependencies.unshift("openregister");
  const unknown = dependencies.filter((dep) => !DEPENDENCY_APPS[dep]);
  if (unknown.length > 0) {
    return { dependencies, notMeasured: `the app needs the Nextcloud app(s) ${unknown.join(", ")}, which the runner cannot install.` };
  }
  if (!choice) return { notMeasured: "the repository has no OpenAPI file to derive a scenario from." };
  const scenario = { id: choice.scenario.id, version: choice.scenario.version, title: choice.scenario.title, generic: choice.scenario.generic };
  const auth = await credentialsFor(choice, read, tree, deployment.path === "nextcloud-app");
  if (!auth) {
    return { scenario, notMeasured: `no API credentials for the ${choice.scenario.title} scenario in the repository's development configuration.` };
  }
  return { deployment, dependencies, choice, auth, scenario, notMeasured: null };
}

/** --plan: the deployment and scenario per repository from a blobless clone, without starting anything. */
async function planOnly(urls: string[], work: string): Promise<void> {
  for (const url of urls) {
    const dir = path.join(work, "plan", url.replace(/^https?:\/\//, "").replace(/[^A-Za-z0-9]+/g, "-"));
    await rm(dir, { recursive: true, force: true });
    const cloned = await run("git", ["clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", url, dir]);
    if (cloned.code !== 0) {
      process.stdout.write(`${JSON.stringify({ url, error: cloned.stderr.trim().slice(-200) })}\n`);
      continue;
    }
    const tree = (await run("git", ["ls-tree", "-r", "--name-only", "HEAD"], { cwd: dir })).stdout.split("\n").filter(Boolean);
    const read = async (file: string) => {
      const out = await run("git", ["show", `HEAD:${file}`], { cwd: dir });
      return out.code === 0 ? out.stdout : null;
    };
    const plan = await planFor(tree, read);
    process.stdout.write(
      `${JSON.stringify({
        url,
        deployment: plan.deployment ? (plan.deployment.path === "nextcloud-app" ? `nextcloud-app ${plan.deployment.appId}` : `compose ${plan.deployment.file}`) : null,
        dependencies: plan.dependencies ?? [],
        scenario: plan.scenario?.id ?? null,
        register: plan.choice?.register ?? null,
        notMeasured: plan.notMeasured,
      })}\n`
    );
    await rm(dir, { recursive: true, force: true });
  }
}

async function benchmark(url: string, args: BenchmarkArgs, machine: MachineInfo): Promise<BenchmarkRun> {
  const repoPath = repositoryPath(url);
  const dataDir = path.join(path.resolve(args.data), repositoryDataDir(repoPath));
  const latest = parseJson(await readText(path.join(dataDir, "latest.json"))) as LatestFile | null;
  const resolved = await pickCommit(url, args.ref, latest);
  if (args.ref && !resolved.requested) log(`${url} has no ref ${args.ref}; measuring ${resolved.ref ?? "the scanned commit"} ${resolved.commit.slice(0, 12)}`);
  log(`${url}: measuring ${resolved.ref ?? "commit"} ${resolved.commit.slice(0, 12)}: ${resolved.reason}`);
  const slug = `${repoPath.owner}-${repoPath.repo}`.toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 40);
  const project = `${args.prefix}-${slug}`;
  const workDir = path.join(path.resolve(args.work), slug);
  const dir = path.join(workDir, "checkout");
  await mkdir(workDir, { recursive: true });
  const base: BenchmarkRun = {
    schemaVersion: 1,
    runnerVersion: BENCHMARK_RUNNER_VERSION,
    repoUrl: url,
    ref: resolved.ref,
    ...(args.ref ? { requestedRef: args.ref } : {}),
    refReason: resolved.reason,
    ...(process.env.GITHUB_RUN_ID ? { runId: process.env.GITHUB_RUN_ID } : {}),
    commit: resolved.commit,
    measuredAt: new Date().toISOString(),
    notMeasured: null,
    scenario: null,
    deployment: null,
    dataset: null,
    limits: DEFAULT_LIMITS,
    load: args.load,
    machine,
    startupSeconds: null,
    memory: null,
    operations: [],
  };
  const notMeasured = (reason: string, extra: Partial<BenchmarkRun> = {}): BenchmarkRun => ({ ...base, ...extra, notMeasured: reason });

  log(`${url} at ${resolved.commit.slice(0, 12)}: checking out`);
  const tree = await checkout(url, resolved.commit, dir);
  const plan = await planFor(tree, (file) => readText(path.join(dir, file)));
  if (plan.notMeasured) return notMeasured(plan.notMeasured, plan.scenario ? { scenario: plan.scenario } : {});
  const { deployment, choice, auth, scenario, dependencies } = plan as Required<Plan>;
  const nextcloudConfig = deployment.path === "nextcloud-app" ? args.nextcloudConfig : [];
  if (args.nextcloudConfig.length > 0 && nextcloudConfig.length === 0) log(`${url}: not a Nextcloud app; the Nextcloud config does not apply`);
  if (nextcloudConfig.length > 0) base.nextcloudConfig = nextcloudConfig;
  const leanEntry = args.leanEntry && deployment.path === "nextcloud-app" && LEAN_ENTRY_SCENARIOS.includes(choice.scenario.id);
  if (args.leanEntry && !leanEntry) log(`${url}: does not load OpenRegister's objects API; the lean entry does not apply`);
  log(`${url}: ${deployment.path}${dependencies.length > 0 ? ` needing ${dependencies.join(", ")}` : ""}, scenario ${choice.scenario.id} (${choice.reason})`);

  let started: Started;
  try {
    started = deployment.path === "nextcloud-app"
      ? await startNextcloudApp(deployment.appId, dir, workDir, project, choice, await checkoutDependencies(dependencies, args, project), nextcloudConfig, leanEntry)
      : await startCompose(deployment.file, dir, workDir, project, choice, resolved.commit);
  } catch (error) {
    if (error instanceof NotMeasured) return notMeasured(error.message, { scenario });
    return notMeasured(`the deployment did not start: ${(error as Error).message.slice(0, 400)}`, { scenario });
  }
  log(`${url}: up in ${started.startupSeconds} s`);
  const login = started.auth ?? auth;
  const setupLogin = started.setupAuth ?? login;
  redactor.add(...authSecrets(login), ...authSecrets(setupLogin));
  const authUsed = started.authDescription ?? describeAuth(login);
  log(`${url}: logging in with ${authUsed}`);
  try {
    const probed = choice.scenario.generic ? await probeGenericRead(url, started, choice.paths ?? [], login) : null;
    const appObjects = choice.register ? await appObjectCandidates(url, started, choice.register, setupLogin) : null;
    const common = {
      SCENARIO: choice.scenario.id,
      AUTH: JSON.stringify(login),
      // The scenario's setup (a schema and register, a probe object) uses the app password: OpenRegister admits a consumer token on its public API routes only.
      ...(setupLogin !== login ? { SETUP_AUTH: JSON.stringify(setupLogin) } : {}),
      OBJECTS: String(choice.scenario.generic ? 0 : args.objects),
      OPERATIONS: JSON.stringify(choice.scenario.operations),
      PATHS: JSON.stringify(probed?.load ?? choice.paths ?? []),
    };
    log(`${url}: seeding ${common.OBJECTS} objects`);
    const seed = await k6(started, workDir, { ...common, MODE: "seed", CANDIDATES: JSON.stringify(appObjects?.candidates ?? []) }, "seed");
    const seeded = parseK6Summary(seed.summary, []);
    if (seeded.setupData === null) {
      throw new NotMeasured(
        choice.register
          ? "no candidate schema of the app's register accepted a generated object; see the k6 log of the seed run."
          : "the scenario setup failed; see the k6 log of the seed run."
      );
    }
    const target = choice.register && appObjects ? appObjectTarget(seeded.setupData, choice.register.config, appObjects.rejected) : null;
    if (target) log(`${url}: objects go into ${target.register}/${target.schema}, search on ${target.searchField}`);
    if (seeded.seedErrorRate !== null && seeded.seedErrorRate > 0.01) {
      throw new NotMeasured(`seeding failed: ${(seeded.seedErrorRate * 100).toFixed(1)}% of the create requests failed.`);
    }
    let leanProbe: LeanEntryRecord["probe"] | null = null;
    if (started.lean && login.type === "zgw-jwt" && seeded.setupData && typeof seeded.setupData === "object") {
      const ctx = seeded.setupData as { register?: unknown; schema?: unknown };
      const token = signHs256Jwt(login.clientId, login.secret, Math.floor(Date.now() / 1000));
      const v1 = await httpBearerHeaders(started.network, `${started.baseUrl}/index.php/apps/openregister/api/objects/${String(ctx.register)}/${String(ctx.schema)}?_limit=5`, token);
      const v2 = await httpBearerHeaders(started.network, `${started.baseUrl}/apps/openregister/api/v2/objects/${String(ctx.register)}/${String(ctx.schema)}?_limit=5`, token);
      leanProbe = {
        difference: compareV1V2(v1, v2),
        v2Entry: entryTag(v2.headers["x-openregister-entry"]),
        v2Reason: v2.headers["x-openregister-lean-reason"]?.trim().slice(0, 80) || null,
      };
      log(`${url}: lean probe: v1 HTTP ${v1.status}, v2 HTTP ${v2.status} with X-OpenRegister-Entry ${leanProbe.v2Entry}${leanProbe.v2Reason ? ` (reason: ${leanProbe.v2Reason})` : ""}; ${leanProbe.difference ?? "same status and body shape"}`);
      // full: lean.php is reached and hands this app's requests to the full stack on purpose; the run goes on and says so.
      if (leanProbe.v2Entry === "full") log(`${url}: ${notApplicableLabel(leanProbe.v2Reason ?? "no reason header")}; the load measures the full stack through v2`);
      if (leanProbe.difference) throw new NotMeasured(`the lean entry answers differently from v1: ${leanProbe.difference}.`);
      if (leanProbe.v2Entry === "none") {
        throw new NotMeasured(
          `the lean entry did not take effect: the v2 probe answered without X-OpenRegister-Entry, so the request did not reach lean.php (the Apache rule) or lean.php fell back (a switch or a preflight condition); see lean-entry.log and occ-nextcloud-config.log.`
        );
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 10_000));
    const atRestMb = await memoryMb(started.project);
    const sessionsBefore = started.sessions ? await started.sessions() : null;
    log(`${url}: load, ${args.load.warmupSeconds} s warm-up then ${args.load.durationSeconds} s at ${args.load.vus.join(" and ")} virtual users`);
    const load = await k6(
      started,
      workDir,
      {
        ...common,
        MODE: "load",
        CTX: JSON.stringify(seeded.setupData),
        WARMUP: String(args.load.warmupSeconds),
        DURATION: String(args.load.durationSeconds),
        VUS: JSON.stringify(args.load.vus),
        APDEX_T_MS: String(APDEX_T_MS),
        ...(started.lean ? { LEAN_ENTRY: "1" } : {}),
      },
      "load"
    );
    const sessionsAfter = started.sessions ? await started.sessions() : null;
    if (started.sessions) {
      log(
        `${url}: Nextcloud sessions in Redis (PHPREDIS_SESSION:*): ${sessionsBefore ?? "unknown"} before the load, ${sessionsAfter ?? "unknown"} after it${
          sessionsBefore !== null && sessionsAfter !== null && sessionsAfter > sessionsBefore ? `; the load created ${sessionsAfter - sessionsBefore}` : ""
        }`
      );
    }
    const measured = parseK6Summary(load.summary, args.load.vus, args.load.durationSeconds);
    let deploymentVariant: LeanEntryRecord | null = null;
    if (started.lean) {
      const entryCounts = parseEntryCounts(load.summary);
      const reasons = reasonCounts(parseReasonSlotCounts(load.summary), parseReasonLog(load.log));
      const verdict = leanVerdict(entryCounts, reasons);
      log(`${url}: X-OpenRegister-Entry per operation: ${Object.entries(entryCounts).map(([operation, count]) => describeLeanOperation(operation, count!, reasons)).join("; ") || "none counted"}`);
      if (verdict.deviations.length > 0) log(`${url}: not as the guide says: ${verdict.deviations.join("; ")}`);
      if (!verdict.inEffect && !verdict.notApplicable) {
        throw new NotMeasured(
          `the lean entry did not take effect: ${verdict.leanShare === null ? "no answer was counted" : `${Math.round(verdict.leanShare * 100)}% of the answers carried X-OpenRegister-Entry`} (${describeEntryCounts(entryCounts)}); the probe before the load answered ${leanProbe?.v2Entry ?? "nothing"}, so lean.php fell back under load (a switch or a preflight condition); see lean-entry.log.`
        );
      }
      const applicable = !verdict.notApplicable;
      if (!applicable) log(`${url}: ${notApplicableLabel(mainReason(reasons))}: ${Math.round((verdict.fullShare ?? 0) * 100)}% of the answers were full`);
      deploymentVariant = {
        ...started.lean,
        probe: leanProbe ?? { difference: null, v2Entry: "not probed" },
        applicable,
        ...(applicable ? {} : { notApplicableReason: mainReason(reasons) }),
        entryCounts,
        reasons,
        leanShare: verdict.leanShare,
        deviations: verdict.deviations,
      };
    }
    const failed = measured.operations.length > 0 ? overallErrorRate(measured.operations) : 0;
    if (choice.scenario.generic && genericReadFailed(failed)) {
      throw new NotMeasured(
        `${Math.round(failed * 100)}% of the requests of the generic read failed, so the runner cannot tell speed from a missing login or a wrong path; see the k6 log.`
      );
    }
    const loadStartMs = load.scenariosStartMs ?? Date.now();
    const windows = phaseWindows(loadStartMs, args.load.warmupSeconds, args.load.durationSeconds, args.load.vus);
    const levels: LevelStats[] = [];
    for (const count of args.load.vus) {
      const stats = parsePhase(load.summary, `vus${count}`, args.load.durationSeconds);
      const window = windows.find((entry) => entry.phase === `vus${count}`);
      if (!stats) continue;
      const k6Cpu = load.scenariosStartMs !== null && window ? cpuInWindow(load.cpu, window.start, window.end) : undefined;
      levels.push({ ...stats, vus: count, ...(k6Cpu ? { k6Cpu } : {}) });
      log(
        `${url}: ${count} VUs: ${stats.throughput} req/s, p95 ${Math.round(stats.p95Ms)} ms, ${(stats.errorRate * 100).toFixed(2)}% errors, ${stats.serverErrors} 5xx, halves ${stats.stability.firstHalf}/${stats.stability.secondHalf} req/s, k6 ${k6Cpu?.meanCores ?? "?"} cores${k6Cpu?.suspect ? " (suspect)" : ""}`
      );
    }
    let capacity: CapacityResult | null = null;
    if (args.capacity) {
      await new Promise((resolve) => setTimeout(resolve, PHASE_PAUSE_SECONDS * 1000));
      log(`${url}: capacity steps of ${CAPACITY_STEP_SECONDS} s from ${CAPACITY_STEPS[0]} req/s`);
      capacity = await capacitySteps(url, started, workDir, common, JSON.stringify(seeded.setupData), choice.scenario.operations.length);
      log(`${url}: capacity ${describeCapacity(capacity)}`);
    }
    const runLimits = await readRunLimits(started.project, loadStartMs, levels, workDir);
    for (const cause of runLimits.causes) log(`${url}: limit: ${cause}`);
    const serverLimits = started.serverLimits ? await started.serverLimits() : null;
    if (serverLimits) log(`${url}: server limits ${serverLimits}`);
    return {
      ...base,
      scenario,
      deployment: serverLimits ? { ...started.deployment, detail: `${started.deployment.detail}; ${serverLimits}` } : started.deployment,
      auth: authUsed,
      ...(probed && probed.skipped.length > 0 ? { skippedEndpoints: probed.skipped } : {}),
      dataset: { objects: Number(common.OBJECTS), seed: DATASET_SEED },
      ...(target ? { target } : {}),
      startupSeconds: started.startupSeconds,
      memory: atRestMb !== null && load.peakMb !== null ? { atRestMb, underLoadMb: load.peakMb } : null,
      ...(started.sessions ? { sessions: { beforeLoad: sessionsBefore, afterLoad: sessionsAfter } } : {}),
      operations: measured.operations,
      levels,
      capacity,
      runLimits,
      ...(deploymentVariant ? { deploymentVariant } : {}),
    };
  } catch (error) {
    return notMeasured(error instanceof NotMeasured ? error.message : `the benchmark failed: ${(error as Error).message.slice(0, 400)}`, {
      scenario,
      deployment: started.deployment,
      auth: authUsed,
      startupSeconds: started.startupSeconds,
    });
  } finally {
    if (!args.keep) {
      log(`${url}: removing the containers`);
      await started.down();
    }
  }
}

async function main(argv: string[]): Promise<number> {
  let args: BenchmarkArgs;
  try {
    args = parseBenchmarkArgs(argv);
  } catch (error) {
    process.stderr.write(`benchmark: ${(error as Error).message}\n`);
    return NO_RUN;
  }
  if (args.mode === "list") {
    process.stdout.write(`${JSON.stringify(await listedRepositories())}\n`);
    return 0;
  }
  if (args.mode === "plan") {
    const urls = args.only.length > 0 ? args.only.map(normalizeRepositoryUrl) : await listedRepositories();
    await planOnly(urls, path.resolve(args.work));
    return 0;
  }
  if (args.mode === "apply") {
    await applyAll(path.resolve(args.data));
    return 0;
  }
  if (args.mode === "baseline-compose" && args.project && args.appDir) {
    const work = path.resolve(args.work);
    await mkdir(work, { recursive: true });
    const opcacheFile = path.join(work, "opcache.ini");
    await writeFile(opcacheFile, opcacheIni(), { mode: 0o644 });
    const composeFile = path.join(work, `${args.project}.compose.yml`);
    await writeFile(composeFile, nextcloudCompose("openregister", path.resolve(args.appDir), args.project, DEFAULT_LIMITS, undefined, [], opcacheFile));
    process.stdout.write(`${composeFile}\n`);
    return 0;
  }
  if (args.mode === "apply-nextcloud-config" && args.project) {
    const work = path.resolve(args.work);
    await mkdir(work, { recursive: true });
    try {
      await applyNextcloudConfig(args.project, args.nextcloudConfig, work);
    } catch (error) {
      process.stderr.write(`benchmark: ${(error as Error).message}\n`);
      return NO_RUN;
    }
    process.stdout.write(`${describeNextcloudConfig(args.nextcloudConfig)}\n`);
    return 0;
  }
  if (args.mode === "resolve-ref") {
    // For the workflow's baseline: the branch, tag or commit --ref names in one repository, as JSON, or an empty line when it has none.
    if (!args.ref) {
      process.stderr.write("benchmark: --resolve-ref needs --ref\n");
      return NO_RUN;
    }
    const found = await resolveRef(normalizeRepositoryUrl(args.only[0]), args.ref);
    process.stdout.write(`${found ? JSON.stringify(found) : ""}\n`);
    return 0;
  }
  if (args.mode === "apply-lean-entry" && args.project) {
    const work = path.resolve(args.work);
    await mkdir(work, { recursive: true });
    try {
      const lean = await setupLeanEntry(args.project, work, "nextcloud");
      process.stdout.write(`${JSON.stringify(lean)}\n`);
    } catch (error) {
      process.stderr.write(`benchmark: ${(error as Error).message}\n`);
      return NO_RUN;
    }
    return 0;
  }
  if (args.mode === "check-levers" && args.project) {
    const work = path.resolve(args.work);
    await mkdir(work, { recursive: true });
    try {
      await disableApps(args.project, work);
      await checkLevers(args.project, work);
    } catch (error) {
      process.stderr.write(`benchmark: ${(error as Error).message} See levers.log in ${work}.\n`);
      return NO_RUN;
    }
    process.stdout.write(`${nextcloudLeversDetail()}\n`);
    return 0;
  }
  if ((await run("docker", ["compose", "version"])).code !== 0) {
    process.stderr.write("benchmark: needs docker with the compose plugin\n");
    return NO_RUN;
  }
  if (args.ref) {
    // A ref no component and no dependency app has would quietly measure every usual commit instead.
    const repos = [...new Set([...args.only.map(normalizeRepositoryUrl), ...Object.values(DEPENDENCY_APPS).map((dep) => dep.repoUrl)])];
    const results = [];
    for (const repo of repos) results.push({ repo, found: await resolveRef(repo, args.ref) });
    const verdict = refHoldersVerdict(args.ref, results);
    if (verdict.stop) {
      process.stderr.write(`benchmark: ${verdict.message}\n`);
      return NO_RUN;
    }
    log(verdict.message);
  }
  for (const raw of args.only) {
    const url = normalizeRepositoryUrl(raw);
    const repoPath = repositoryPath(url);
    const dataDir = path.join(path.resolve(args.results ?? args.data), repositoryDataDir(repoPath));
    let result: BenchmarkRun;
    try {
      result = await benchmark(url, args, await machineInfo());
    } catch (error) {
      log(`${url}: could not run: ${(error as Error).message}`);
      continue;
    }
    const file = path.join(dataDir, "performance.json");
    const previous = parsePerformanceFile(await readText(file));
    await mkdir(dataDir, { recursive: true });
    const next = addRun(previous, result);
    await writeFile(file, redactor.redact(`${JSON.stringify(next, null, 1)}\n`));
    log(`${url}: ${result.notMeasured ? `not measured: ${result.notMeasured}` : result.operations.map((o) => `${o.operation}@${o.vus} p95 ${Math.round(o.p95Ms)} ms`).join(", ")}`);
    if (args.rate && !args.results) await applyTo(dataDir, url);
  }
  return 0;
}

/** The repository URLs of config/repositories.yml. */
async function listedRepositories(): Promise<string[]> {
  const config = yaml.load(await readFile(path.join(HERE, "../../config/repositories.yml"), "utf-8")) as {
    repositories?: Array<{ url: string }>;
  };
  return (config.repositories ?? []).map((entry) => normalizeRepositoryUrl(entry.url));
}

/** Rates latest.json in a repository's data directory again with the performance criterion from its performance.json. */
async function applyTo(dataDir: string, label: string): Promise<void> {
  const latestFile = path.join(dataDir, "latest.json");
  const latest = parseJson(await readText(latestFile)) as LatestFile | null;
  const file = parsePerformanceFile(await readText(path.join(dataDir, "performance.json")));
  if (!latest || !file) return;
  const criterion = checkPerformance(file, { commit: latest.analysis.scannedCommit ?? null, now: new Date() });
  const rated = withPerformanceResult(latest, criterion);
  await writeFile(latestFile, `${JSON.stringify(rated, null, 1)}\n`);
  log(`${label}: latest.json rated ${latest.analysis.rating ?? "none"} -> ${rated.analysis.rating ?? "none"} (Performance ${rated.analysis.categoryRatings.Performance ?? "not measured"})`);
}

/** applyTo for every repository directory under <data>/repositories that has a performance.json. */
async function applyAll(dataRoot: string): Promise<void> {
  const out = await run("find", [path.join(dataRoot, "repositories"), "-name", "performance.json"]);
  for (const file of out.stdout.split("\n").filter(Boolean).sort()) {
    await applyTo(path.dirname(file), path.relative(dataRoot, path.dirname(file)));
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2))
    .then((code) => process.exit(code))
    .catch((error: unknown) => {
      process.stderr.write(`benchmark: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
      process.exit(NO_RUN);
    });
}
