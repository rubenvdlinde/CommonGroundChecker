import type { BenchmarkLimits } from "./types";

/** The Nextcloud the runner installs a Nextcloud app in: an exact tag, released 13 November 2026. */
export const NEXTCLOUD_IMAGE = "nextcloud:34.0.6-apache";
/** Its database, also an exact tag. */
export const NEXTCLOUD_DB_IMAGE = "postgres:16.16-alpine";
/** Redis for Nextcloud's distributed cache and file locking, as the admin manual recommends for production; an exact tag. */
export const NEXTCLOUD_REDIS_IMAGE = "redis:7.4.9-alpine";
/**
 * The caching the runner's Nextcloud runs with, the admin manual's production
 * setup: APCu for the local cache (the image's apcu.config.php, with
 * apc.enable_cli on so occ works), Redis for the distributed cache and for
 * file locking (the image's redis.config.php, switched on by REDIS_HOST).
 */
export const NEXTCLOUD_CACHING = { "memcache.local": "\\OC\\Memcache\\APCu", "memcache.distributed": "\\OC\\Memcache\\Redis", "memcache.locking": "\\OC\\Memcache\\Redis" };

/**
 * PgBouncer in front of Postgres, an exact tag published for linux/amd64 and
 * linux/arm64 (Docker Hub, checked 12 December 2026).
 */
export const NEXTCLOUD_PGBOUNCER_IMAGE = "edoburu/pgbouncer:v1.26.1-p0";
/**
 * Transaction pooling: a server connection is held for one transaction only.
 * Nextcloud's pdo_pgsql prepares statements on the server under names of its
 * own; PgBouncer (1.21 and later) tracks those per client when
 * max_prepared_statements is above 0, and PHP 8.5 in the Nextcloud 34 image,
 * built against libpq 17, closes them with the protocol's Close message,
 * which PgBouncer also tracks, instead of a DEALLOCATE statement it would not.
 */
export const NEXTCLOUD_PGBOUNCER = { poolMode: "transaction", maxPreparedStatements: 200, defaultPoolSize: 20, maxClientConn: 500 };
/** OPcache sizes the runner's Nextcloud runs with, above the image's defaults (128 MB, 10000 files, 32 MB). */
export const NEXTCLOUD_OPCACHE = { memoryConsumption: 256, maxAcceleratedFiles: 50000, internedStringsBuffer: 64 };
/** Where the runner's OPcache settings are mounted: after the image's opcache-recommended.ini, so they win. */
export const NEXTCLOUD_OPCACHE_INI_PATH = "/usr/local/etc/php/conf.d/zz-cgc-opcache.ini";
/** Shipped apps the runner disables, so no request runs their hooks. */
export const NEXTCLOUD_DISABLED_APPS = ["firstrunwizard"];

/** The ini file with the OPcache settings the image has no environment variable for. */
export function opcacheIni(): string {
  return [
    `opcache.max_accelerated_files=${NEXTCLOUD_OPCACHE.maxAcceleratedFiles}`,
    `opcache.interned_strings_buffer=${NEXTCLOUD_OPCACHE.internedStringsBuffer}`,
    "",
  ].join("\n");
}

/** The deployment levers in words, for deployment.detail. */
export function nextcloudLeversDetail(): string {
  return [
    `${NEXTCLOUD_DISABLED_APPS.join(", ")} disabled`,
    `PgBouncer (${NEXTCLOUD_PGBOUNCER_IMAGE}) in front of Postgres, ${NEXTCLOUD_PGBOUNCER.poolMode} pooling, max_prepared_statements ${NEXTCLOUD_PGBOUNCER.maxPreparedStatements}, default_pool_size ${NEXTCLOUD_PGBOUNCER.defaultPoolSize}`,
    `OPcache ${NEXTCLOUD_OPCACHE.memoryConsumption} MB, max_accelerated_files ${NEXTCLOUD_OPCACHE.maxAcceleratedFiles}, interned strings ${NEXTCLOUD_OPCACHE.internedStringsBuffer} MB`,
  ].join(", ");
}

/** A psql table printed with -A -F '|' and a header line, as records; the footer and empty lines are skipped. */
export function parsePsqlTable(output: string): Array<Record<string, string>> {
  const lines = output.split("\n").map((line) => line.trimEnd()).filter((line) => line && !/^\(\d+ rows?\)$/.test(line));
  if (lines.length === 0) return [];
  const header = lines[0].split("|");
  return lines.slice(1).map((line) => {
    const cells = line.split("|");
    return Object.fromEntries(header.map((name, index) => [name, cells[index] ?? ""]));
  });
}

/** What the running instance found for each lever, as the runner reads it after start. */
export interface LeverReadings {
  /** occ app:list --output=json */
  appList: string;
  /** occ config:system:get dbhost */
  dbhost: string;
  /** SHOW CONFIG on PgBouncer's admin console */
  pgbouncerConfig: string;
  /** SHOW POOLS on PgBouncer's admin console */
  pgbouncerPools: string;
  /** JSON of ini_get for the OPcache settings, as PHP in the Nextcloud container loads them */
  opcache: string;
}

/** The levers that are not in effect, as "what: found (expected)"; empty when the instance runs as intended. */
export function leverMismatches(found: LeverReadings): string[] {
  const wrong: string[] = [];
  let enabled: Record<string, unknown> | null = null;
  try {
    enabled = (JSON.parse(found.appList) as { enabled?: Record<string, unknown> }).enabled ?? null;
  } catch {
    enabled = null;
  }
  if (!enabled) wrong.push(`app list: unreadable (${found.appList.trim().slice(0, 80) || "no output"})`);
  else for (const app of NEXTCLOUD_DISABLED_APPS) if (app in enabled) wrong.push(`${app}: enabled (expected disabled)`);

  if (!/^pgbouncer(:\d+)?$/.test(found.dbhost.trim())) wrong.push(`dbhost: ${found.dbhost.trim() || "not set"} (expected pgbouncer)`);
  const config = Object.fromEntries(parsePsqlTable(found.pgbouncerConfig).map((row) => [row.key, row.value]));
  if (config.pool_mode !== NEXTCLOUD_PGBOUNCER.poolMode) wrong.push(`PgBouncer pool_mode: ${config.pool_mode ?? "unreadable"} (expected ${NEXTCLOUD_PGBOUNCER.poolMode})`);
  if (config.max_prepared_statements !== String(NEXTCLOUD_PGBOUNCER.maxPreparedStatements)) {
    wrong.push(`PgBouncer max_prepared_statements: ${config.max_prepared_statements ?? "unreadable"} (expected ${NEXTCLOUD_PGBOUNCER.maxPreparedStatements})`);
  }
  // Server connections stay pooled for server_idle_timeout (10 minutes) after use, so right after start they show Nextcloud's traffic.
  const servers = parsePsqlTable(found.pgbouncerPools)
    .filter((row) => row.database === "nextcloud")
    .reduce((sum, row) => sum + ["sv_active", "sv_idle", "sv_used", "sv_tested", "sv_login"].reduce((n, key) => n + (Number(row[key]) || 0), 0), 0);
  if (servers === 0) wrong.push("PgBouncer: no server connection to the nextcloud database, so Nextcloud does not go through it");

  let opcache: Record<string, unknown> = {};
  try {
    opcache = JSON.parse(found.opcache) as Record<string, unknown>;
  } catch {
    opcache = {};
  }
  const expected: Record<string, number> = {
    "opcache.memory_consumption": NEXTCLOUD_OPCACHE.memoryConsumption,
    "opcache.max_accelerated_files": NEXTCLOUD_OPCACHE.maxAcceleratedFiles,
    "opcache.interned_strings_buffer": NEXTCLOUD_OPCACHE.internedStringsBuffer,
  };
  if (opcache["opcache.enable"] !== "1") wrong.push(`opcache.enable: ${String(opcache["opcache.enable"] ?? "unreadable")} (expected 1)`);
  for (const [key, value] of Object.entries(expected)) {
    if (opcache[key] !== String(value)) wrong.push(`${key}: ${String(opcache[key] ?? "unreadable")} (expected ${value})`);
  }
  return wrong;
}

/** Every service runs under these limits, so runs of different components compare. */
export const DEFAULT_LIMITS: BenchmarkLimits = { cpus: 2, memoryMb: 2048 };

const COMPOSE_NAMES = ["docker-compose.yml", "docker-compose.yaml", "compose.yml", "compose.yaml"];

/** The compose file the runner starts: at the root, else in docker/. */
export function findComposeFile(tree: string[]): string | null {
  for (const dir of ["", "docker/"]) {
    const found = COMPOSE_NAMES.map((name) => `${dir}${name}`).find((file) => tree.includes(file));
    if (found) return found;
  }
  return null;
}

/** The app id in a Nextcloud app's appinfo/info.xml, or null. */
export function nextcloudAppId(infoXml: string | null): string | null {
  if (!infoXml) return null;
  return /<info[\s>][\s\S]*?<id>\s*([a-z0-9_]+)\s*<\/id>/i.exec(infoXml)?.[1] ?? null;
}

/** Nextcloud apps the runner can install as a dependency: the repository it checks out. */
export const DEPENDENCY_APPS: Record<string, { repoUrl: string }> = {
  openregister: { repoUrl: "https://github.com/ConductionNL/openregister" },
};

/**
 * The Nextcloud apps an app needs installed first. app-info.xsd has no element
 * for an app dependency, so it is read from where the apps declare it: the
 * `dependencies` list of src/manifest.json, `<app>` elements or "App
 * dependency: X" prose in info.xml's `<dependencies>`, and "**Requires:**"
 * links to the App Store in the description.
 */
export function requiredNextcloudApps(infoXml: string | null, manifestJson: string | null, appId: string | null = null): string[] {
  const found = new Set<string>();
  const add = (name: string) => {
    const id = name.trim().toLowerCase();
    if (/^[a-z0-9_]+$/.test(id)) found.add(id);
  };
  if (manifestJson) {
    try {
      const deps = (JSON.parse(manifestJson) as { dependencies?: unknown }).dependencies;
      if (Array.isArray(deps)) deps.filter((dep): dep is string => typeof dep === "string").forEach(add);
    } catch {
      // An unreadable manifest declares nothing.
    }
  }
  if (infoXml) {
    const block = /<dependencies>([\s\S]*?)<\/dependencies>/i.exec(infoXml)?.[1] ?? "";
    for (const match of block.matchAll(/<app(?:\s[^>]*)?>\s*([A-Za-z0-9_]+)\s*<\/app>/gi)) add(match[1]);
    for (const match of block.matchAll(/App dependency(?:\s*\([^)]*\))?\s*:\s*([A-Za-z][A-Za-z0-9_]*)/gi)) add(match[1]);
    for (const match of infoXml.matchAll(/\*\*Requires:\*\*([^\n]*)/g)) {
      for (const link of match[1].matchAll(/apps\.nextcloud\.com\/apps\/([a-z0-9_]+)/g)) add(link[1]);
    }
  }
  if (appId) found.delete(appId);
  return [...found].sort();
}

/** The caching settings that differ from NEXTCLOUD_CACHING, as "key: found (expected)"; empty when the instance runs as intended. */
export function cachingMismatches(found: Record<string, string | null>): string[] {
  return Object.entries(NEXTCLOUD_CACHING)
    .filter(([key, expected]) => (found[key] ?? "").trim().replace(/^\\+/, "") !== expected.replace(/^\\+/, ""))
    .map(([key, expected]) => `${key}: ${found[key]?.trim() || "not set"} (expected ${expected})`);
}

/** The lines of a failed occ command that say why: the message, without the stack trace. */
export function occFailureReason(output: string): string {
  const lines = output
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !/^#\d+ /.test(line) && !/^(Stack trace|Exception trace|thrown in)\b/i.test(line) && !/^\{main\}$/.test(line));
  return lines.slice(0, 3).join(" ").slice(0, 400) || "no output";
}

export type DeploymentChoice =
  | { path: "nextcloud-app"; appId: string }
  | { path: "repository-compose"; file: string }
  | { path: null; reason: string };

/**
 * How the runner starts a component: a Nextcloud app in a pinned Nextcloud,
 * else the repository's own compose file. A repository with neither is not
 * measured: a Dockerfile or image alone does not say which database,
 * settings and credentials the component needs.
 */
export function chooseDeployment(tree: string[], infoXml: string | null): DeploymentChoice {
  const appId = tree.includes("appinfo/info.xml") ? nextcloudAppId(infoXml) : null;
  if (appId) return { path: "nextcloud-app", appId };
  const file = findComposeFile(tree);
  if (file) return { path: "repository-compose", file };
  return {
    path: null,
    reason: tree.some((file) => /(^|\/)Dockerfile$/.test(file))
      ? "the repository has a Dockerfile but no compose file, so the runner does not know which database, settings and credentials the component needs."
      : "the repository has no compose file and is not a Nextcloud app, so there is no deployment the runner can start.",
  };
}

/** A service of `docker compose config --format json`. */
export interface ComposeService {
  image?: string;
  build?: unknown;
  ports?: Array<{ target?: number; published?: string | number }>;
  networks?: Record<string, unknown> | null;
  labels?: Record<string, string>;
}

export interface ComposeConfig {
  services: Record<string, ComposeService>;
  networks?: Record<string, unknown>;
}

const API_SERVICE_NAMES = ["web", "web.local", "app", "api", "backend", "server"];

/** The service that serves the API and its container port: a usual name first, else the first built service with a port. */
export function pickApiService(config: ComposeConfig): { service: string; port: number } | null {
  const entries = Object.entries(config.services ?? {});
  const withPort = entries.filter(([, service]) => (service.ports ?? []).some((port) => typeof port.target === "number"));
  const chosen =
    withPort.find(([name]) => API_SERVICE_NAMES.includes(name)) ??
    withPort.find(([, service]) => service.build !== undefined) ??
    withPort[0];
  if (!chosen) return null;
  const port = chosen[1].ports!.find((entry) => typeof entry.target === "number")!.target!;
  return { service: chosen[0], port };
}

function quote(value: string): string {
  return JSON.stringify(value);
}

/**
 * The override the runner adds to a repository's compose file: the same
 * limits for every service, no ports on the host (the load generator runs in
 * the project's network), container and network names under the project so
 * runs never collide, and per service extra environment and another image name.
 */
export function composeOverride(
  config: ComposeConfig,
  project: string,
  limits: BenchmarkLimits,
  options: {
    environment?: Record<string, Record<string, string>>;
    images?: Record<string, string>;
    /** A subnet per network, for a Docker host whose default address pools are used up */
    subnets?: Record<string, string>;
  } = {}
): string {
  const lines = ["services:"];
  for (const name of Object.keys(config.services ?? {}).sort()) {
    lines.push(`  ${quote(name)}:`);
    lines.push(`    container_name: ${quote(`${project}-${name.replace(/[^a-zA-Z0-9_.-]/g, "-")}`)}`);
    const image = options.images?.[name];
    if (image) lines.push(`    image: ${quote(image)}`);
    lines.push(`    cpus: ${limits.cpus}`);
    lines.push(`    mem_limit: ${limits.memoryMb}m`);
    lines.push("    ports: !reset []");
    const env = options.environment?.[name];
    if (env && Object.keys(env).length > 0) {
      lines.push("    environment:");
      for (const [key, value] of Object.entries(env).sort()) lines.push(`      ${key}: ${quote(value)}`);
    }
  }
  const networks = Object.keys(config.networks ?? {}).sort();
  if (networks.length > 0) {
    lines.push("networks:");
    for (const name of networks) {
      lines.push(`  ${quote(name)}:`);
      lines.push(`    name: ${quote(`${project}-${name}`)}`);
      const subnet = options.subnets?.[name];
      if (subnet) lines.push("    ipam:", "      config:", `        - subnet: ${quote(subnet)}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

/**
 * The compose file for a Nextcloud app: the pinned Nextcloud, database behind
 * PgBouncer and Redis, the app and its dependency apps mounted from their
 * checkouts, and the OPcache settings (environment and opcacheIniFile, the
 * file opcacheIni() writes).
 */
export function nextcloudCompose(
  appId: string,
  appDir: string,
  project: string,
  limits: BenchmarkLimits,
  subnet?: string,
  dependencies: Array<{ appId: string; dir: string }> = [],
  opcacheIniFile?: string
): string {
  const limit = [`    cpus: ${limits.cpus}`, `    mem_limit: ${limits.memoryMb}m`];
  return [
    "services:",
    "  db:",
    `    image: ${NEXTCLOUD_DB_IMAGE}`,
    `    container_name: ${quote(`${project}-db`)}`,
    ...limit,
    "    environment:",
    "      POSTGRES_DB: nextcloud",
    "      POSTGRES_USER: nextcloud",
    "      POSTGRES_PASSWORD: nextcloud",
    // Nextcloud's installer creates a database role of its own; PgBouncer looks its password up through auth_query as nextcloud.
    "  pgbouncer:",
    `    image: ${NEXTCLOUD_PGBOUNCER_IMAGE}`,
    `    container_name: ${quote(`${project}-pgbouncer`)}`,
    ...limit,
    "    depends_on: [db]",
    "    environment:",
    "      DB_HOST: db",
    "      DB_USER: nextcloud",
    "      DB_PASSWORD: nextcloud",
    "      AUTH_TYPE: scram-sha-256",
    "      AUTH_USER: nextcloud",
    "      ADMIN_USERS: nextcloud",
    `      POOL_MODE: ${NEXTCLOUD_PGBOUNCER.poolMode}`,
    `      MAX_PREPARED_STATEMENTS: "${NEXTCLOUD_PGBOUNCER.maxPreparedStatements}"`,
    `      DEFAULT_POOL_SIZE: "${NEXTCLOUD_PGBOUNCER.defaultPoolSize}"`,
    `      MAX_CLIENT_CONN: "${NEXTCLOUD_PGBOUNCER.maxClientConn}"`,
    "  redis:",
    `    image: ${NEXTCLOUD_REDIS_IMAGE}`,
    `    container_name: ${quote(`${project}-redis`)}`,
    ...limit,
    "  nextcloud:",
    `    image: ${NEXTCLOUD_IMAGE}`,
    `    container_name: ${quote(`${project}-nextcloud`)}`,
    ...limit,
    "    depends_on: [pgbouncer, redis]",
    "    environment:",
    "      REDIS_HOST: redis",
    "      POSTGRES_HOST: pgbouncer",
    `      PHP_OPCACHE_MEMORY_CONSUMPTION: "${NEXTCLOUD_OPCACHE.memoryConsumption}"`,
    "      POSTGRES_DB: nextcloud",
    "      POSTGRES_USER: nextcloud",
    "      POSTGRES_PASSWORD: nextcloud",
    "      NEXTCLOUD_ADMIN_USER: admin",
    "      NEXTCLOUD_ADMIN_PASSWORD: admin",
    "      NEXTCLOUD_TRUSTED_DOMAINS: nextcloud",
    "    volumes:",
    `      - ${quote(`${appDir}:/var/www/html/custom_apps/${appId}`)}`,
    ...dependencies.map((dep) => `      - ${quote(`${dep.dir}:/var/www/html/custom_apps/${dep.appId}`)}`),
    ...(opcacheIniFile ? [`      - ${quote(`${opcacheIniFile}:${NEXTCLOUD_OPCACHE_INI_PATH}:ro`)}`] : []),
    "networks:",
    "  default:",
    `    name: ${quote(`${project}-default`)}`,
    ...(subnet ? ["    ipam:", "      config:", `        - subnet: ${quote(subnet)}`] : []),
    "",
  ].join("\n");
}

/**
 * Free /24 subnets in 10.247.0.0/16, as many as asked, starting at a place
 * derived from the project name so parallel runs rarely pick the same one.
 */
export function freeSubnets(used: string[], project: string, count: number): string[] {
  const taken = new Set(used.map((subnet) => subnet.trim()));
  let start = 0;
  for (const char of project) start = (start * 31 + char.charCodeAt(0)) % 250;
  const found: string[] = [];
  for (let step = 0; step < 250 && found.length < count; step += 1) {
    const subnet = `10.247.${(start + step) % 250}.0/24`;
    if (!taken.has(subnet)) found.push(subnet);
  }
  return found;
}

/** Docker's name for the architecture Node reports, such as arm64 for arm64 and amd64 for x64. */
export function dockerArch(nodeArch: string): string {
  return ({ x64: "amd64", arm64: "arm64", arm: "arm", ia32: "386" } as Record<string, string>)[nodeArch] ?? nodeArch;
}

/** The linux architectures of `docker manifest inspect --verbose` output: one descriptor or a list of them. */
export function manifestArchitectures(verbose: unknown): string[] {
  const entries = Array.isArray(verbose) ? verbose : [verbose];
  const found = new Set<string>();
  for (const entry of entries) {
    const platform = (entry as { Descriptor?: { platform?: { architecture?: unknown; os?: unknown } } } | null)?.Descriptor?.platform;
    if (platform && platform.os === "linux" && typeof platform.architecture === "string") found.add(platform.architecture);
  }
  return [...found].sort();
}

/** Where an image's own Dockerfile lives upstream, for an image without a build for this machine's architecture. */
export interface SourceBuild {
  /** Git repository of the image's Dockerfiles */
  repo: string;
  /** Directory of the Dockerfile to build */
  dir: string;
  /** The image the build stands in for */
  image: string;
  /** Set when the directory is not the image's own version: what differs */
  substitution: string | null;
}

/**
 * The upstream Dockerfile an image without a build for this machine's
 * architecture can be built from, given the directories the upstream
 * repository holds now. Only images whose Dockerfile builds on any
 * architecture are known: postgis/postgis, whose Dockerfiles install
 * PostGIS from the PostgreSQL apt repository. When the image's own version
 * is no longer in the repository (old Dockerfiles pin package versions the
 * apt repository has dropped), the newest PostGIS for the same PostgreSQL
 * major stands in, and the substitution is named. Null for any other image,
 * which is then not measured rather than emulated.
 */
const POSTGIS_IMAGE = /^(?:docker\.io\/)?postgis\/postgis:(\d+)-(\d+)\.(\d+)$/;

/** The git repository holding an image's own Dockerfiles, for the images sourceBuildFor knows; null otherwise. */
export function upstreamRepoFor(image: string): string | null {
  return POSTGIS_IMAGE.test(image) ? "https://github.com/postgis/docker-postgis" : null;
}

export function sourceBuildFor(image: string, upstreamDirs: string[]): SourceBuild | null {
  const postgis = POSTGIS_IMAGE.exec(image);
  const repo = upstreamRepoFor(image);
  if (!postgis || !repo) return null;
  const [, pg, major, minor] = postgis;
  const own = `${pg}-${major}.${minor}`;
  if (upstreamDirs.includes(own)) return { repo, dir: own, image, substitution: null };
  const sameMajor = upstreamDirs
    .map((dir) => /^(\d+)-(\d+)\.(\d+)$/.exec(dir))
    .filter((match): match is RegExpExecArray => match !== null && match[1] === pg && match[2] === major)
    .sort((a, b) => Number(b[3]) - Number(a[3]));
  if (sameMajor.length === 0) return null;
  const dir = sameMajor[0][0];
  return { repo, dir, image, substitution: `PostgreSQL ${pg} with PostGIS ${major}.${sameMajor[0][3]} instead of ${major}.${minor}, which upstream no longer builds` };
}

/** The "Model name" line of lscpu, such as Neoverse-N2 on an arm64 host whose /proc/cpuinfo names no model; null without one. */
export function lscpuModelName(lscpu: string): string | null {
  const match = /^Model name:\s*(.+)$/m.exec(lscpu);
  const name = match?.[1].trim();
  return name && name !== "-" ? name : null;
}
