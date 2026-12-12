/**
 * The server limits a Nextcloud deployment runs with, as read from the
 * running containers: Apache's MPM and its worker settings, PHP's
 * memory_limit, PgBouncer's pool sizes and Postgres' max_connections. They
 * are recorded in deployment.detail so a result shows where the ceilings are;
 * the runner does not tune them.
 */
import { parsePsqlTable } from "./deployment";

const MPM_DIRECTIVES = [
  "StartServers",
  "MinSpareServers",
  "MaxSpareServers",
  "ServerLimit",
  "MaxRequestWorkers",
  "MaxConnectionsPerChild",
  "ThreadsPerChild",
  "MinSpareThreads",
  "MaxSpareThreads",
];

/** The MPM `apache2ctl -V` names, and the worker directives of the enabled mpm_*.conf of that MPM. */
export function parseApacheMpm(apacheV: string, mpmConf: string): { mpm: string | null; directives: Record<string, string> } {
  const mpm = /^Server MPM:\s*(\S+)/m.exec(apacheV)?.[1]?.toLowerCase() ?? null;
  const directives: Record<string, string> = {};
  // Only the block of the MPM in use counts; a file without IfModule blocks counts as a whole.
  const blocks = [...mpmConf.matchAll(/<IfModule\s+mpm_(\w+)_module>([\s\S]*?)<\/IfModule>/gi)];
  const text = blocks.length > 0 ? blocks.filter((block) => !mpm || block[1].toLowerCase() === mpm).map((block) => block[2]).join("\n") : mpmConf;
  for (const line of text.split("\n")) {
    const match = /^\s*(\w+)\s+(\d+)\s*$/.exec(line);
    if (match && MPM_DIRECTIVES.includes(match[1])) directives[match[1]] = match[2];
  }
  return { mpm, directives };
}

/** The pool settings of PgBouncer's SHOW CONFIG that bound concurrency. */
export const PGBOUNCER_LIMIT_KEYS = [
  "pool_mode",
  "default_pool_size",
  "min_pool_size",
  "reserve_pool_size",
  "max_client_conn",
  "max_db_connections",
  "max_user_connections",
  "query_wait_timeout",
];

/** PgBouncer's pool settings from SHOW CONFIG printed by psql -A -F '|'. */
export function parsePgbouncerLimits(showConfig: string): Record<string, string> {
  const config = Object.fromEntries(parsePsqlTable(showConfig).map((row) => [row.key, row.value]));
  return Object.fromEntries(PGBOUNCER_LIMIT_KEYS.filter((key) => config[key] !== undefined).map((key) => [key, config[key]]));
}

export interface ServerLimits {
  mpm: string | null;
  mpmDirectives: Record<string, string>;
  phpMemoryLimit: string | null;
  pgbouncer: Record<string, string>;
  postgresMaxConnections: string | null;
}

function pairs(values: Record<string, string>): string {
  return Object.entries(values)
    .map(([key, value]) => `${key} ${value}`)
    .join(", ");
}

/** The limits in words for deployment.detail; a value the runner could not read says so. */
export function describeServerLimits(limits: ServerLimits): string {
  const apache = limits.mpm
    ? `Apache MPM ${limits.mpm}${Object.keys(limits.mpmDirectives).length > 0 ? ` (${pairs(limits.mpmDirectives)})` : " (settings unreadable)"}`
    : "Apache MPM unreadable";
  const pgbouncer = Object.keys(limits.pgbouncer).length > 0 ? `PgBouncer ${pairs(limits.pgbouncer)}` : "PgBouncer pool settings unreadable";
  return [
    `in effect, not tuned: ${apache}`,
    `PHP memory_limit ${limits.phpMemoryLimit || "unreadable"}`,
    pgbouncer,
    `Postgres max_connections ${limits.postgresMaxConnections || "unreadable"}`,
  ].join(", ");
}
