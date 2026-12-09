import type { BenchmarkLimits } from "./types";

/** The Nextcloud the runner installs a Nextcloud app in: an exact tag, released 13 November 2026. */
export const NEXTCLOUD_IMAGE = "nextcloud:34.0.6-apache";
/** Its database, also an exact tag. */
export const NEXTCLOUD_DB_IMAGE = "postgres:16.16-alpine";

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

/** The compose file for a Nextcloud app: the pinned Nextcloud and database, the app mounted from the checkout. */
export function nextcloudCompose(
  appId: string,
  appDir: string,
  project: string,
  limits: BenchmarkLimits,
  subnet?: string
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
    "  nextcloud:",
    `    image: ${NEXTCLOUD_IMAGE}`,
    `    container_name: ${quote(`${project}-nextcloud`)}`,
    ...limit,
    "    depends_on: [db]",
    "    environment:",
    "      POSTGRES_HOST: db",
    "      POSTGRES_DB: nextcloud",
    "      POSTGRES_USER: nextcloud",
    "      POSTGRES_PASSWORD: nextcloud",
    "      NEXTCLOUD_ADMIN_USER: admin",
    "      NEXTCLOUD_ADMIN_PASSWORD: admin",
    "      NEXTCLOUD_TRUSTED_DOMAINS: nextcloud",
    "    volumes:",
    `      - ${quote(`${appDir}:/var/www/html/custom_apps/${appId}`)}`,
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
